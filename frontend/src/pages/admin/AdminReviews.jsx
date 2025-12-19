import React, { useState, useEffect } from "react";
import { Star, Check, X } from "lucide-react";
import { useToast } from "../../context/ToastContext";
import { useConfirm } from "../../components/common/ConfirmModal";
import api from "../../components/services/api";

const AdminReviews = () => {
  const { success, error } = useToast();
  const { confirm } = useConfirm();

  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("pending");
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    total: 0,
  });

  useEffect(() => {
    fetchReviews();
    // eslint-disable-next-line
  }, [filter]);

  const fetchReviews = async (page = 1) => {
    setLoading(true);
    try {
      const { data } = await api.get("/reviews/admin/all", {
        params: { status: filter, page, limit: 20 },
      });
      console.log("📝 Reviews data:", data); // Debug
      setReviews(data.reviews || []);
      setPagination({
        currentPage: data.currentPage || 1,
        totalPages: data.totalPages || 1,
        total: data.total || 0,
      });
    } catch (err) {
      console.error("Lỗi tải reviews:", err);
      error("Không thể tải danh sách đánh giá");
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (reviewId) => {
    const confirmed = await confirm({
      title: "Duyệt đánh giá",
      message: "Bạn có chắc muốn duyệt đánh giá này?",
      type: "success",
      confirmText: "Duyệt",
      cancelText: "Hủy",
    });
    if (!confirmed) return;

    try {
      await api.put(`/reviews/${reviewId}/status`, { status: "approved" });
      success("Đã duyệt đánh giá");
      fetchReviews(pagination.currentPage);
    } catch (err) {
      console.error("Lỗi duyệt review:", err);
      error("Có lỗi xảy ra");
    }
  };

  const handleReject = async (reviewId) => {
    const confirmed = await confirm({
      title: "Từ chối đánh giá",
      message: "Bạn có chắc muốn từ chối đánh giá này?",
      type: "warning",
      confirmText: "Từ chối",
      cancelText: "Hủy",
    });
    if (!confirmed) return;

    try {
      await api.put(`/reviews/${reviewId}/status`, { status: "rejected" });
      success("Đã từ chối đánh giá");
      fetchReviews(pagination.currentPage);
    } catch (err) {
      console.error("Lỗi từ chối review:", err);
      error("Có lỗi xảy ra");
    }
  };

  const handleDelete = async (reviewId) => {
    const confirmed = await confirm({
      title: "Xóa đánh giá",
      message: "Hành động này không thể hoàn tác. Bạn có chắc muốn xóa?",
      type: "danger",
      confirmText: "Xóa",
      cancelText: "Hủy",
    });
    if (!confirmed) return;

    try {
      await api.delete(`/reviews/${reviewId}`);
      success("Đã xóa đánh giá");
      fetchReviews(pagination.currentPage);
    } catch (err) {
      console.error("Lỗi xóa review:", err);
      error("Có lỗi xảy ra");
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: "bg-yellow-100 text-yellow-700",
      approved: "bg-green-100 text-green-700",
      rejected: "bg-red-100 text-red-700",
    };
    const labels = {
      pending: "Chờ duyệt",
      approved: "Đã duyệt",
      rejected: "Từ chối",
    };
    return (
      <span
        className={`px-3 py-1 rounded-full text-xs font-semibold ${badges[status]}`}
      >
        {labels[status]}
      </span>
    );
  };

  // ✅ HÀM LẤY THÔNG TIN SẢN PHẨM AN TOÀN & CHI TIẾT HƠN
  const getProductInfo = (review) => {
    console.log("🔍 Review product:", review.product); // Debug

    const product = review.product || {};

    // Lấy tên sản phẩm
    const name = product.name || "Sản phẩm đã xóa";

    // ✅ LẤY ẢNH THEO THỨ TỰ ƯU TIÊN
    let image = "/placeholder-product.png";

    if (product.image) {
      // Ưu tiên field 'image' chính
      image = product.image;
    } else if (
      product.colors &&
      Array.isArray(product.colors) &&
      product.colors.length > 0
    ) {
      // Lấy từ colors array
      const firstColor = product.colors[0];
      if (
        firstColor &&
        firstColor.images &&
        Array.isArray(firstColor.images) &&
        firstColor.images.length > 0
      ) {
        image = firstColor.images[0];
      }
    } else if (
      product.images &&
      Array.isArray(product.images) &&
      product.images.length > 0
    ) {
      // Fallback: field 'images' (nếu có)
      image = product.images[0];
    }

    return { name, image };
  };

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">
        Quản lý đánh giá
      </h1>

      {/* Filter Tabs */}
      <div className="bg-white rounded-lg shadow mb-6">
        <div className="flex border-b">
          {["pending", "approved", "rejected", ""].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-6 py-3 font-medium transition-colors ${
                filter === status
                  ? "text-blue-600 border-b-2 border-blue-600"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              {status === "" && "Tất cả"}
              {status === "pending" && "Chờ duyệt"}
              {status === "approved" && "Đã duyệt"}
              {status === "rejected" && "Từ chối"}
            </button>
          ))}
        </div>
      </div>

      {/* Reviews List */}
      <div className="bg-white rounded-lg shadow">
        {loading ? (
          <div className="text-center py-12">Đang tải...</div>
        ) : reviews.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            Không có đánh giá nào
          </div>
        ) : (
          <div className="divide-y">
            {reviews.map((review) => {
              const { name, image } = getProductInfo(review);

              return (
                <div
                  key={review._id}
                  className="p-6 hover:bg-gray-50 flex justify-between"
                >
                  <div className="flex-1">
                    {/* Product Info */}
                    <div className="flex items-center gap-3 mb-3">
                      <img
                        src={image}
                        alt={name}
                        className="w-16 h-16 object-cover rounded border"
                        onError={(e) => {
                          console.error("❌ Image load failed:", e.target.src);
                          e.target.src = "/placeholder-product.png";
                        }}
                      />
                      <div>
                        <h3 className="font-semibold text-gray-900">{name}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <div className="flex">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                size={16}
                                className={`${
                                  i < review.rating
                                    ? "fill-yellow-400 text-yellow-400"
                                    : "text-gray-300"
                                }`}
                              />
                            ))}
                          </div>
                          {review.isVerifiedPurchase && (
                            <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">
                              ✓ Đã mua hàng
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* User Info */}
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-semibold">
                        {review.user?.name?.charAt(0).toUpperCase() || "U"}
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">
                          {review.user?.name || "User"}
                        </div>
                        <div className="text-sm text-gray-500">
                          {review.user?.email || ""}
                        </div>
                      </div>
                    </div>

                    {/* Review Content */}
                    <p className="text-gray-700 mb-3">{review.comment}</p>

                    {/* Review Images */}
                    {review.images && review.images.length > 0 && (
                      <div className="flex gap-2 mb-3 flex-wrap">
                        {review.images.map((img, idx) => (
                          <img
                            key={idx}
                            src={img}
                            alt={`Review ${idx + 1}`}
                            className="w-20 h-20 object-cover rounded border hover:scale-110 transition-transform cursor-pointer"
                            onError={(e) => {
                              e.target.src = "/placeholder-80.png";
                            }}
                          />
                        ))}
                      </div>
                    )}

                    {/* Date & Status */}
                    <div className="flex items-center gap-3 text-sm text-gray-500">
                      <span>
                        {new Date(review.createdAt).toLocaleString("vi-VN")}
                      </span>
                      <span>•</span>
                      {getStatusBadge(review.status)}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col gap-2 ml-4">
                    {review.status === "pending" && (
                      <>
                        <button
                          onClick={() => handleApprove(review._id)}
                          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors"
                        >
                          <Check size={18} />
                          Duyệt
                        </button>
                        <button
                          onClick={() => handleReject(review._id)}
                          className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
                        >
                          <X size={18} />
                          Từ chối
                        </button>
                      </>
                    )}

                    <button
                      onClick={() => handleDelete(review._id)}
                      className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700 transition-colors"
                    >
                      <X size={18} />
                      Xóa
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="flex justify-center items-center gap-2 p-4 border-t">
            <button
              onClick={() => fetchReviews(pagination.currentPage - 1)}
              disabled={pagination.currentPage === 1}
              className="px-4 py-2 border rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Trước
            </button>
            <span className="text-gray-600">
              Trang {pagination.currentPage} / {pagination.totalPages}
            </span>
            <button
              onClick={() => fetchReviews(pagination.currentPage + 1)}
              disabled={pagination.currentPage === pagination.totalPages}
              className="px-4 py-2 border rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Sau
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminReviews;
