import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { productAPI } from "../components/services/api";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";

import banner1 from "../assets/banners/1.png";
import banner2 from "../assets/banners/2.png";
import banner3 from "../assets/banners/3.png";
import banner4 from "../assets/banners/4.png";

const Home = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentBanner, setCurrentBanner] = useState(0);

  const { addToCart } = useCart();
  const { success, warning } = useToast();
  const navigate = useNavigate();

  const bannerImages = [
    [banner1, banner2],
    [banner3, banner4],
  ];

  useEffect(() => {
    fetchFeaturedProducts();
  }, []);

  const fetchFeaturedProducts = async () => {
    try {
      // ✅ GỌI ENDPOINT BEST SELLERS (backend đã sort theo sold giảm dần, top 8)
      const { data } = await productAPI.getBestSellers();

      setFeaturedProducts(data || []);

      console.log(
        "🔥 Best Selling Products:",
        (data || []).map((p) => ({
          name: p.name,
          sold: p.sold || 0,
          stock: p.stock || 0,
          price: p.price || 0,
        }))
      );
    } catch (error) {
      console.error("❌ Error fetching best sellers:", error);
      warning("Không thể tải sản phẩm bán chạy");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentBanner((prev) => (prev + 1) % bannerImages.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const prevBanner = () => {
    setCurrentBanner(
      (prev) => (prev - 1 + bannerImages.length) % bannerImages.length
    );
  };
  const nextBanner = () => {
    setCurrentBanner((prev) => (prev + 1) % bannerImages.length);
  };

  const formatVND = (value) =>
    new Intl.NumberFormat("vi-VN").format(value) + " ₫";

  // ✅ Format số đã bán (1000 -> 1k, 1500 -> 1.5k)
  const formatSold = (num) => {
    if (!num || num === 0) return "0";
    if (num >= 1000) {
      return (num / 1000).toFixed(1).replace(/\.0$/, "") + "k";
    }
    return num.toString();
  };

  const handleAddToCart = (product) => {
    const availableColor = product.colors?.find((c) => c.quantity > 0);

    if (!availableColor && product.stock === 0) {
      warning("⚠️ Sản phẩm đã hết hàng!");
      return;
    }

    const productWithColor = {
      ...product,
      selectedColor: availableColor?.color || "",
      image: availableColor?.images?.[0] || product.image,
    };

    addToCart(productWithColor);
    success(`🛒 Đã thêm ${product.name} vào giỏ!`);
  };

  return (
    <div className="min-h-screen">
      {/* Banner Slider */}
      <div className="container mx-auto px-4 mb-8 relative">
        <div className="relative overflow-hidden rounded-xl shadow-md h-48 md:h-64 lg:h-80 flex">
          <div
            className="flex transition-transform duration-700 ease-in-out"
            style={{
              transform: `translateX(-${currentBanner * 100}%)`,
              width: `${bannerImages.length * 100}%`,
            }}
          >
            {bannerImages.map((slide, idx) => (
              <div key={idx} className="flex w-full gap-2 flex-shrink-0">
                {slide.map((img, i) => (
                  <img
                    key={i}
                    src={img}
                    alt={`Banner ${idx * 2 + i + 1}`}
                    className="w-1/2 h-full object-cover rounded"
                  />
                ))}
              </div>
            ))}
          </div>

          <button
            onClick={prevBanner}
            className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 text-white px-3 py-1 rounded-full hover:bg-black/70 transition z-10"
          >
            &#10094;
          </button>
          <button
            onClick={nextBanner}
            className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 text-white px-3 py-1 rounded-full hover:bg-black/70 transition z-10"
          >
            &#10095;
          </button>

          <div className="absolute bottom-2 w-full flex justify-center gap-2">
            {bannerImages.map((_, idx) => (
              <span
                key={idx}
                className={`w-3 h-3 rounded-full transition-all cursor-pointer ${
                  currentBanner === idx ? "bg-white scale-125" : "bg-white/50"
                }`}
                onClick={() => setCurrentBanner(idx)}
              ></span>
            ))}
          </div>
        </div>
      </div>

      {/* Sản phẩm bán chạy */}
      <div className="container mx-auto px-4 py-8">
        <h2 className="text-3xl font-bold mb-6">🔥 Sản phẩm bán chạy</h2>

        {loading ? (
          <div className="text-center py-20">Đang tải...</div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {featuredProducts.map((product) => {
              const productImage =
                product.colors?.[0]?.images?.[0] || product.image;

              const categorySlug =
                product.category?.slug || product.categorySlug || "unknown";

              return (
                <div
                  key={product._id}
                  className="product-card bg-white rounded-xl shadow-md overflow-hidden hover:scale-105 transform transition"
                >
                  <Link
                    to={`/products/${categorySlug}/${product.slug}`}
                    className="block"
                  >
                    <div className="relative w-full h-32 md:h-40 flex items-center justify-center bg-gray-100">
                      {productImage ? (
                        <img
                          src={productImage}
                          alt={product.name}
                          className="max-w-full max-h-full object-contain"
                        />
                      ) : (
                        <span className="text-gray-500">Chưa có hình ảnh</span>
                      )}

                      {/* ✅ Badge "Đã bán" - Góc trên phải */}
                      {product.sold > 0 && (
                        <div className="absolute top-2 right-2 bg-red-500 text-white px-2 py-1 rounded-full text-xs font-bold shadow-md">
                          🔥 Đã bán {formatSold(product.sold)}
                        </div>
                      )}

                      {/* Badge "Hết hàng" nếu stock = 0 */}
                      {product.stock === 0 && (
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                          <span className="bg-gray-800 text-white px-3 py-1 rounded-full text-sm font-semibold">
                            Hết hàng
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="p-3">
                      <h3 className="font-semibold text-sm mb-2 line-clamp-2">
                        {product.name}
                      </h3>

                      <div className="flex items-center justify-between mb-2">
                        <p className="text-red-600 font-bold text-lg">
                          {formatVND(product.price || 0)}
                        </p>

                        {/* ✅ Hiển thị rating nếu có */}
                        {product.rating > 0 && (
                          <div className="flex items-center gap-1">
                            <span className="text-yellow-400">⭐</span>
                            <span className="text-sm font-semibold">
                              {product.rating.toFixed(1)}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* ✅ Thông tin tồn kho + đã bán */}
                      <div className="flex items-center justify-between text-xs text-gray-500 mb-2">
                        <span>
                          Kho: {product.stock > 0 ? product.stock : "Hết"}
                        </span>
                        {product.sold > 0 && (
                          <span className="text-red-600 font-semibold">
                            Đã bán: {formatSold(product.sold)}
                          </span>
                        )}
                      </div>
                    </div>
                  </Link>

                  {/* Nút thao tác */}
                  <div className="px-3 pb-3 flex flex-col gap-2">
                    <button
                      onClick={() => handleAddToCart(product)}
                      disabled={product.stock === 0}
                      className={`py-2 rounded-lg font-semibold transition ${
                        product.stock === 0
                          ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                          : "bg-blue-600 text-white hover:bg-blue-700"
                      }`}
                    >
                      {product.stock === 0 ? "🚫 Hết hàng" : "🛒 Thêm vào giỏ"}
                    </button>

                    <button
                      onClick={() =>
                        navigate(`/checkout?product=${product._id}&buyNow=true`)
                      }
                      disabled={product.stock === 0}
                      className={`py-2 rounded-lg font-semibold transition ${
                        product.stock === 0
                          ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                          : "bg-red-600 text-white hover:bg-red-700"
                      }`}
                    >
                      {product.stock === 0 ? "🚫 Hết hàng" : "⚡ Mua ngay"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
