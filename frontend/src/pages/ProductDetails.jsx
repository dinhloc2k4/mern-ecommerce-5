import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { productAPI, reviewAPI } from "../components/services/api";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";
import Loading from "../components/common/Loading";
import { formatVND } from "../utils/formatCurrency";

// ReviewList Component
const ReviewList = ({ productId, refresh }) => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const { warning } = useToast();

  useEffect(() => {
    fetchReviews();
  }, [productId, refresh]);

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const res = await reviewAPI.getByProduct(productId);
      setReviews(res.data.reviews || []);
    } catch (err) {
      warning("Không thể tải danh sách đánh giá");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Đang tải đánh giá...</div>;
  if (!reviews.length)
    return <div className="text-gray-500">Chưa có đánh giá nào</div>;

  return (
    <div className="space-y-4">
      {reviews.map((r) => (
        <div key={r._id} className="border p-4 rounded-lg bg-gray-50">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className="font-semibold">
                {r.user?.name || "Người dùng"}
              </div>
              {r.isVerifiedPurchase && (
                <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">
                  ✓ Đã mua hàng
                </span>
              )}
            </div>
            <div className="text-sm text-gray-500">
              {new Date(r.createdAt).toLocaleDateString("vi-VN")}
            </div>
          </div>
          <div className="flex items-center mb-2">
            {[...Array(5)].map((_, i) => (
              <span
                key={i}
                className={`text-lg ${
                  i < r.rating ? "text-yellow-400" : "text-gray-300"
                }`}
              >
                ★
              </span>
            ))}
          </div>
          <div className="text-gray-700">{r.comment}</div>
        </div>
      ))}
    </div>
  );
};

// ReviewForm Component
const ReviewForm = ({ productId, onReviewSubmitted }) => {
  const { success, warning } = useToast();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return warning("Vui lòng nhập bình luận");

    setLoading(true);
    try {
      await reviewAPI.create({ product: productId, rating, comment });
      success("Đã gửi đánh giá thành công!");
      setRating(5);
      setComment("");
      onReviewSubmitted();
    } catch (err) {
      warning(err.response?.data?.message || "Gửi đánh giá thất bại");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-blue-50 p-4 rounded-lg space-y-4"
    >
      <h3 className="font-bold text-lg">Viết đánh giá của bạn</h3>
      <div>
        <label className="block font-medium mb-2">Đánh giá của bạn:</label>
        <div className="flex gap-2">
          {[5, 4, 3, 2, 1].map((r) => (
            <label key={r} className="flex items-center gap-1 cursor-pointer">
              <input
                type="radio"
                value={r}
                checked={rating === r}
                onChange={(e) => setRating(parseInt(e.target.value))}
                className="w-4 h-4"
              />
              <span>{r} ⭐</span>
            </label>
          ))}
        </div>
      </div>
      <div>
        <label className="block font-medium mb-2">Nhận xét:</label>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Chia sẻ trải nghiệm của bạn về sản phẩm..."
          className="w-full border rounded-lg p-3 focus:ring-2 focus:ring-blue-500"
          rows={4}
          required
        />
      </div>
      <button
        type="submit"
        disabled={loading}
        className="w-full bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400 transition"
      >
        {loading ? "Đang gửi..." : "Gửi đánh giá"}
      </button>
    </form>
  );
};

// Main Component
const ProductDetails = () => {
  const { categorySlug, productSlug } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { success, warning } = useToast();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedColor, setSelectedColor] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [activeTab, setActiveTab] = useState("description");
  const [reviewRefresh, setReviewRefresh] = useState(0);
  const [stats, setStats] = useState(null);
  const [hasPurchased, setHasPurchased] = useState(false);

  useEffect(() => {
    fetchProduct();
  }, [categorySlug, productSlug]);

  const fetchProduct = async () => {
    setLoading(true);
    try {
      const res = await productAPI.getBySlug(categorySlug, productSlug);
      const data = res.data;
      if (!data) throw new Error("Không tìm thấy sản phẩm");

      setProduct(data);
      setSelectedColor(data.colors?.[0]?.color || "");
      setQuantity(1);
      setCurrentImageIndex(0);

      fetchRelatedByCategory(data._id, data.categorySlug);
      fetchStats(data._id);
      checkPurchase(data._id);
    } catch (err) {
      console.error(err);
      setProduct(null);
    } finally {
      setLoading(false);
    }
  };
  // Lưu sản phẩm đã xem gần đây
  const saveRecentlyViewed = (product) => {
    const viewed = JSON.parse(localStorage.getItem("recentlyViewed")) || [];

    const filtered = viewed.filter((p) => p._id !== product._id);

    const updated = [
      {
        _id: product._id,
        name: product.name,
        price: product.price,
        image:
          product.colors?.[0]?.images?.[0] ||
          product.image ||
          "https://via.placeholder.com/150",
        slug: product.slug,
        categorySlug: product.categorySlug,
      },
      ...filtered,
    ].slice(0, 6);

    localStorage.setItem("recentlyViewed", JSON.stringify(updated));
  };

  const fetchRelatedByCategory = async (productId, catSlug) => {
    if (!catSlug) return;
    try {
      const res = await productAPI.getAll({ category: catSlug });
      const allSameCategory = res.data.products || [];
      const filtered = allSameCategory.filter((p) => p._id !== productId);
      setRelated(filtered.slice(0, 10));
    } catch (err) {
      console.error("Lỗi tải sản phẩm liên quan:", err);
    }
  };

  const fetchStats = async (productId) => {
    try {
      const res = await reviewAPI.getStats(productId);
      setStats(res.data);
    } catch (err) {
      console.error("Không thể tải thống kê đánh giá:", err);
    }
  };

  const checkPurchase = async (productId) => {
    try {
      const res = await reviewAPI.hasPurchased(productId);
      setHasPurchased(res.data.purchased);
    } catch (err) {
      setHasPurchased(false);
    }
  };

  if (loading) return <Loading />;

  if (!product)
    return (
      <div className="text-center py-20">
        <h2 className="text-xl font-bold mb-4">Không tìm thấy sản phẩm</h2>
        <button
          className="text-blue-600 underline"
          onClick={() => navigate("/products")}
        >
          ← Quay lại
        </button>
      </div>
    );

  const colorData = product?.colors?.find((c) => c.color === selectedColor);
  const currentImages = colorData?.images || [product?.image];
  const currentImage = currentImages[currentImageIndex] || product?.image;

  const handleColorChange = (colorHex) => {
    setSelectedColor(colorHex);
    setQuantity(1);
    setCurrentImageIndex(0);
  };

  const handleQuantityChange = (value) => {
    const num = parseInt(value);
    if (!num || num < 1) return setQuantity(1);
    const stock = colorData?.quantity || 0;
    if (num > stock) {
      warning(`⚠️ Chỉ còn ${stock} sản phẩm.`);
      return setQuantity(stock);
    }
    setQuantity(num);
  };

  const handleAddToCart = () => {
    if (!selectedColor) return warning("⚠️ Hãy chọn màu!");
    const item = {
      _id: product._id,
      name: product.name,
      price: product.price,
      color: selectedColor,
      quantity,
      image: currentImage,
    };
    addToCart(item, quantity);
    success(`🛒 Đã thêm ${quantity} × ${product.name}`);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-6">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Thông tin sản phẩm */}
        <div className="grid md:grid-cols-2 gap-8 bg-white p-6 rounded-xl shadow">
          {/* Ảnh */}
          <div>
            <div className="relative group">
              <img
                src={currentImage}
                alt={product.name}
                className="w-full h-96 object-contain rounded-lg"
              />
              {currentImages.length > 1 && (
                <>
                  <button
                    onClick={() =>
                      setCurrentImageIndex((prev) =>
                        prev === 0 ? currentImages.length - 1 : prev - 1
                      )
                    }
                    className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition"
                  >
                    ←
                  </button>
                  <button
                    onClick={() =>
                      setCurrentImageIndex((prev) =>
                        prev === currentImages.length - 1 ? 0 : prev + 1
                      )
                    }
                    className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition"
                  >
                    →
                  </button>
                </>
              )}
            </div>

            {currentImages.length > 1 && (
              <div className="flex gap-2 mt-4 overflow-x-auto">
                {currentImages.map((img, idx) => (
                  <img
                    key={idx}
                    src={img}
                    alt={`${product.name} ${idx + 1}`}
                    onClick={() => setCurrentImageIndex(idx)}
                    className={`w-20 h-20 object-cover rounded cursor-pointer border-2 ${
                      idx === currentImageIndex
                        ? "border-blue-500"
                        : "border-gray-300"
                    }`}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Thông tin */}
          <div>
            <h1 className="text-3xl font-bold mb-2">{product.name}</h1>
            {product.brand && (
              <p className="text-gray-600 mb-2">
                Thương hiệu:{" "}
                <span className="font-semibold">{product.brand.name}</span>
              </p>
            )}

            {/* HIỂN THỊ LƯỢT BÁN + ĐÁNH GIÁ */}
            <div className="flex items-center gap-4 mb-4">
              <div className="flex items-center gap-1">
                <span className="text-yellow-400 text-xl">★</span>
                <span className="font-semibold">
                  {product.rating?.toFixed(1) || "0.0"}
                </span>
                <span className="text-gray-500">
                  ({product.numReviews || 0} đánh giá)
                </span>
              </div>
              <div className="border-l pl-4">
                <span className="text-gray-700">
                  🔥 Đã bán:{" "}
                  <span className="font-bold">{product.sold || 0}</span>
                </span>
              </div>
            </div>

            <p className="text-3xl text-red-600 font-bold mb-4">
              {formatVND(product.price)}
            </p>

            <p className="text-gray-700 mb-4">{product.description}</p>

            {product.colors?.length > 0 && (
              <div className="mb-4">
                <p className="font-semibold mb-2">Màu sắc:</p>
                <div className="flex gap-2 flex-wrap">
                  {product.colors.map((c) => (
                    <button
                      key={c.color}
                      onClick={() => handleColorChange(c.color)}
                      className={`px-4 py-2 border rounded-lg flex items-center gap-2 ${
                        selectedColor === c.color
                          ? "border-blue-500 bg-blue-50"
                          : "border-gray-300"
                      }`}
                    >
                      <span
                        className="w-6 h-6 rounded-full border"
                        style={{ backgroundColor: c.color }}
                      />
                      {c.color}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <p className="mb-4">
              Còn lại:{" "}
              <span className="font-bold">{colorData?.quantity || 0}</span>
            </p>

            <div className="flex items-center gap-3 mb-4">
              <button
                onClick={() => handleQuantityChange(quantity - 1)}
                className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300"
              >
                -
              </button>
              <input
                type="text"
                value={quantity}
                onChange={(e) => handleQuantityChange(e.target.value)}
                className="w-20 text-center border rounded-lg py-2"
              />
              <button
                onClick={() => handleQuantityChange(quantity + 1)}
                className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300"
              >
                +
              </button>
            </div>

            <button
              onClick={handleAddToCart}
              className="w-full bg-red-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-red-700 transition"
            >
              🛒 Thêm vào giỏ hàng
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow mt-8">
          <div className="flex border-b">
            {["description", "reviews"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-8 py-4 font-semibold ${
                  activeTab === tab
                    ? "text-blue-600 border-b-2 border-blue-600"
                    : "text-gray-600"
                }`}
              >
                {tab === "description" && "Mô tả"}
                {tab === "reviews" && `Đánh giá (${stats?.totalReviews || 0})`}
              </button>
            ))}
          </div>

          <div className="p-6">
            {activeTab === "description" && (
              <div className="prose max-w-none">
                <p className="text-gray-700">{product.description}</p>
              </div>
            )}

            {activeTab === "reviews" && (
              <div className="space-y-6">
                {stats && (
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="flex items-center gap-4 mb-2">
                      <div className="text-4xl font-bold text-yellow-500">
                        {stats.averageRating?.toFixed(1) || "0.0"}
                      </div>
                      <div>
                        <div className="flex items-center">
                          {[...Array(5)].map((_, i) => (
                            <span
                              key={i}
                              className={`text-2xl ${
                                i < Math.round(stats.averageRating)
                                  ? "text-yellow-400"
                                  : "text-gray-300"
                              }`}
                            >
                              ★
                            </span>
                          ))}
                        </div>
                        <p className="text-gray-600">
                          {stats.totalReviews} đánh giá
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {hasPurchased ? (
                  <ReviewForm
                    productId={product._id}
                    onReviewSubmitted={() =>
                      setReviewRefresh((prev) => prev + 1)
                    }
                  />
                ) : (
                  <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg text-center">
                    <p className="text-yellow-800 font-semibold">
                      Bạn cần mua sản phẩm để được đánh giá
                    </p>
                  </div>
                )}

                <ReviewList productId={product._id} refresh={reviewRefresh} />
              </div>
            )}
          </div>
        </div>

        {/* Sản phẩm liên quan */}
        {related.length > 0 && (
          <div className="mt-10">
            <h2 className="text-2xl font-bold mb-4">Sản phẩm liên quan</h2>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {related.map((item) => (
                <div
                  key={item._id}
                  onClick={() =>
                    navigate(`/products/${item.categorySlug}/${item.slug}`)
                  }
                  className="bg-white rounded-lg shadow hover:shadow-lg cursor-pointer transition p-3"
                >
                  <img
                    src={item.image || item.colors?.[0]?.images?.[0]}
                    alt={item.name}
                    className="w-full h-32 object-cover rounded mb-2"
                  />
                  <p className="font-medium line-clamp-2 text-sm">
                    {item.name}
                  </p>
                  <p className="text-red-600 font-bold">
                    {formatVND(item.price)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductDetails;
