import React, { useState, useEffect } from "react";
import { orderAPI, reviewAPI } from "../components/services/api";
import { useToast } from "../context/ToastContext";
import { formatVND } from "../utils/formatCurrency";
import Loading from "../components/common/Loading";
import { useLocation, useNavigate } from "react-router-dom";

// Component Form đánh giá
const ReviewModal = ({ order, product, onClose, onSuccess }) => {
  const { success, warning } = useToast();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return warning("Vui lòng nhập nhận xét");

    setLoading(true);
    try {
      const productId = product.product?._id || product.product || product._id;

      await reviewAPI.create({
        product: productId,
        rating,
        comment,
      });

      await orderAPI.markAsReviewed(order._id);

      success("✅ Đã gửi đánh giá thành công!");
      onSuccess();
      onClose();
    } catch (err) {
      console.error("Lỗi submit review:", err);
      warning(err.response?.data?.message || "Gửi đánh giá thất bại");
    } finally {
      setLoading(false);
    }
  };

  const getProductInfo = () => {
    return {
      name:
        product.productName ||
        product.product?.name ||
        product.name ||
        "Sản phẩm",
      image:
        product.productImage ||
        product.product?.image ||
        product.image ||
        product.product?.colors?.[0]?.images?.[0] ||
        "/placeholder-80.png",
      price: product.price || product.product?.price || 0,
    };
  };

  const productInfo = getProductInfo();

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-lg w-full p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold">Đánh giá sản phẩm</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl"
          >
            ×
          </button>
        </div>

        <div className="mb-4 p-3 bg-gray-50 rounded-lg flex items-center gap-3">
          <img
            src={productInfo.image}
            alt={productInfo.name}
            className="w-16 h-16 object-cover rounded"
            onError={(e) => {
              e.target.src = "/placeholder-80.png";
            }}
          />
          <div>
            <p className="font-semibold">{productInfo.name}</p>
            <p className="text-red-600 font-bold">
              {formatVND(productInfo.price)}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block font-medium mb-2">
              Đánh giá của bạn: <span className="text-red-500">*</span>
            </label>
            <div className="flex gap-2">
              {[5, 4, 3, 2, 1].map((r) => (
                <label
                  key={r}
                  className="flex items-center gap-1 cursor-pointer hover:bg-gray-100 px-3 py-2 rounded-lg transition"
                >
                  <input
                    type="radio"
                    value={r}
                    checked={rating === r}
                    onChange={(e) => setRating(parseInt(e.target.value))}
                    className="w-4 h-4"
                  />
                  <span className="font-semibold">{r}</span>
                  <span className="text-yellow-400">★</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block font-medium mb-2">
              Nhận xét: <span className="text-red-500">*</span>
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Chia sẻ trải nghiệm của bạn về sản phẩm này..."
              className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-blue-500"
              rows={5}
              required
            />
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 border rounded-lg font-semibold hover:bg-gray-50 transition"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400 transition"
            >
              {loading ? "Đang gửi..." : "Gửi đánh giá"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Component chính
const OrderHistory = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewModal, setReviewModal] = useState(null);
  const [highlightedOrderId, setHighlightedOrderId] = useState(null);
  const { warning } = useToast();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    fetchOrders();

    // Lấy orderId từ URL query parameter
    const params = new URLSearchParams(location.search);
    const orderId = params.get("orderId");
    if (orderId) {
      setHighlightedOrderId(orderId);
      // Scroll đến đơn hàng sau khi render
      setTimeout(() => {
        const element = document.getElementById(`order-${orderId}`);
        if (element) {
          element.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }, 500);
    }
    // eslint-disable-next-line
  }, [location.search]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const { data } = await orderAPI.getMyOrders();
      setOrders(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Lỗi tải đơn hàng:", error);
      warning("Không thể tải lịch sử đơn hàng");
    } finally {
      setLoading(false);
    }
  };

  const getStatusInfo = (status) => {
    const statusMap = {
      pending: { label: "Chờ xử lý", color: "bg-yellow-100 text-yellow-800" },
      processing: { label: "Đang xử lý", color: "bg-blue-100 text-blue-800" },
      shipped: { label: "Đang giao", color: "bg-purple-100 text-purple-800" },
      delivered: { label: "Đã giao", color: "bg-green-100 text-green-800" },
      cancelled: { label: "Đã hủy", color: "bg-red-100 text-red-800" },
    };
    return statusMap[status] || statusMap.pending;
  };

  const getPaymentMethodLabel = (method) =>
    method === "cod" ? "Thanh toán khi nhận hàng" : "Thanh toán MoMo";

  const getShippingMethodLabel = (method) => {
    const map = {
      gojek: "GoJek - Giao nhanh",
      "tiet-kiem": "Giao tiết kiệm",
      "toc-do": "Giao tốc độ",
    };
    return map[method] || method;
  };

  const getProductDisplay = (item) => {
    const name = item.productName || item.product?.name || "Sản phẩm";
    const image =
      item.productImage ||
      item.product?.image ||
      item.product?.colors?.[0]?.images?.[0] ||
      "/placeholder-80.png";
    const brand =
      item.productBrandName ||
      item.product?.brand?.name ||
      item.product?.brand ||
      "";
    return { name, image, brand };
  };

  const clearHighlight = () => {
    navigate("/orders", { replace: true });
    setHighlightedOrderId(null);
  };

  if (loading) return <Loading />;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold">Lịch sử đơn hàng</h1>
          {highlightedOrderId && (
            <button
              onClick={clearHighlight}
              className="text-sm text-blue-600 hover:text-blue-800 underline"
            >
              Xem tất cả đơn hàng
            </button>
          )}
        </div>

        {orders.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-lg shadow">
            <div className="text-6xl mb-4">📦</div>
            <h2 className="text-2xl font-bold mb-4">Chưa có đơn hàng nào</h2>
            <p className="text-gray-600 mb-6">
              Bạn chưa có đơn hàng nào. Hãy bắt đầu mua sắm ngay!
            </p>
            <a
              href="/products"
              className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
            >
              Mua sắm ngay
            </a>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => {
              const statusInfo = getStatusInfo(order.status);
              const isHighlighted = highlightedOrderId === order._id;

              return (
                <div
                  key={order._id}
                  id={`order-${order._id}`}
                  className={`bg-white rounded-lg shadow overflow-hidden transition-all duration-300 ${
                    isHighlighted ? "ring-4 ring-blue-500 shadow-2xl" : ""
                  }`}
                >
                  {/* Banner highlight */}
                  {isHighlighted && (
                    <div className="bg-blue-500 text-white px-6 py-2 text-sm font-semibold flex items-center justify-between">
                      <span>🎯 Đơn hàng bạn vừa xem</span>
                      <button
                        onClick={clearHighlight}
                        className="text-white hover:text-gray-200"
                      >
                        ✕
                      </button>
                    </div>
                  )}

                  {/* Header đơn hàng */}
                  <div className="bg-gray-50 px-6 py-4 border-b">
                    <div className="flex flex-wrap justify-between items-center gap-4">
                      <div>
                        <p className="text-sm text-gray-600">Mã đơn hàng</p>
                        <p className="font-semibold">#{order._id.slice(-8)}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Ngày đặt</p>
                        <p className="font-semibold">
                          {new Date(order.createdAt).toLocaleDateString(
                            "vi-VN"
                          )}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Tổng tiền</p>
                        <p className="font-bold text-red-600 text-xl">
                          {formatVND(order.totalAmount)}
                        </p>
                      </div>
                      <div>
                        <span
                          className={`inline-block px-4 py-2 rounded-full text-sm font-semibold ${statusInfo.color}`}
                        >
                          {statusInfo.label}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Chi tiết đơn hàng */}
                  <div className="p-6">
                    <h3 className="font-semibold mb-4">Sản phẩm đã đặt:</h3>
                    <div className="space-y-3 mb-6">
                      {order.products.map((item, index) => {
                        const { name, image, brand } = getProductDisplay(item);

                        return (
                          <div
                            key={`${order._id}-${index}`}
                            className="flex items-center gap-4 pb-3 border-b"
                          >
                            <img
                              src={image}
                              alt={name}
                              className="w-20 h-20 object-cover rounded"
                              onError={(e) => {
                                e.target.src = "/placeholder-80.png";
                              }}
                            />
                            <div className="flex-1">
                              <p className="font-semibold">{name}</p>

                              {brand && (
                                <p className="text-sm text-gray-500">
                                  Hãng: {brand}
                                </p>
                              )}

                              <p className="text-sm text-gray-600">
                                Số lượng: {item.quantity}
                              </p>

                              {item.color && (
                                <p className="text-sm text-gray-600">
                                  Màu: {item.color}
                                </p>
                              )}
                            </div>

                            <div className="text-right">
                              <p className="font-semibold text-red-600">
                                {formatVND(item.price * item.quantity)}
                              </p>

                              {order.status === "delivered" &&
                                !order.hasReviewed && (
                                  <button
                                    onClick={() =>
                                      setReviewModal({ order, product: item })
                                    }
                                    className="mt-2 text-sm bg-blue-600 text-white px-4 py-1 rounded hover:bg-blue-700 transition"
                                  >
                                    ⭐ Đánh giá
                                  </button>
                                )}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Thông tin giao hàng */}
                    <div className="grid md:grid-cols-2 gap-6 mt-6 pt-6 border-t">
                      <div>
                        <h3 className="font-semibold mb-2">
                          📍 Địa chỉ giao hàng
                        </h3>
                        <p className="text-gray-700">
                          <strong>{order.shippingAddress.fullName}</strong>
                        </p>
                        <p className="text-gray-600">
                          {order.shippingAddress.phone}
                        </p>
                        <p className="text-gray-600">
                          {order.shippingAddress.street}
                          {order.shippingAddress.ward &&
                            `, ${order.shippingAddress.ward}`}
                          , {order.shippingAddress.district}
                          <br />
                          {order.shippingAddress.city}
                        </p>
                      </div>

                      <div>
                        <h3 className="font-semibold mb-2">
                          🚚 Phương thức vận chuyển
                        </h3>
                        <p className="text-gray-700">
                          {getShippingMethodLabel(order.shippingMethod)}
                        </p>
                        <p className="text-gray-600">
                          Phí vận chuyển: {formatVND(order.shippingFee || 0)}
                        </p>

                        <h3 className="font-semibold mt-4 mb-2">
                          💳 Thanh toán
                        </h3>
                        <p className="text-gray-700">
                          {getPaymentMethodLabel(order.paymentMethod)}
                        </p>
                      </div>
                    </div>

                    {order.notes && (
                      <div className="mt-4 p-3 bg-gray-50 rounded">
                        <p className="text-sm text-gray-600">
                          <strong>Ghi chú:</strong> {order.notes}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
        {reviewModal && (
          <ReviewModal
            order={reviewModal.order}
            product={reviewModal.product}
            onClose={() => setReviewModal(null)}
            onSuccess={fetchOrders}
          />
        )}
      </div>
    </div>
  );
};

export default OrderHistory;
