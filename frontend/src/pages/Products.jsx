import React, { useState, useEffect } from "react";
import {
  Link,
  useNavigate,
  useSearchParams,
  useParams,
} from "react-router-dom";
import { productAPI, brandAPI } from "../components/services/api";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";
import { formatVND } from "../utils/formatCurrency";
import Loading from "../components/common/Loading";

const PRODUCTS_PER_PAGE = 8;

const Products = () => {
  const [products, setProducts] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);

  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);

  const { addToCart } = useCart();
  const { success, warning } = useToast();
  const navigate = useNavigate();

  const [searchParams] = useSearchParams();
  const { categorySlug } = useParams();

  // Filter states
  const [priceFilter, setPriceFilter] = useState(
    searchParams.get("price") || ""
  );
  const [brandFilter, setBrandFilter] = useState(
    searchParams.get("brand") || ""
  );
  const [sortBy, setSortBy] = useState(searchParams.get("sort") || "");

  const search = searchParams.get("search") || "";
  const categoryFilter = categorySlug || searchParams.get("category") || "";

  // Init page from URL
  useEffect(() => {
    setCurrentPage(Number(searchParams.get("page")) || 1);
  }, [searchParams]);

  // Load brands
  useEffect(() => {
    const fetchBrands = async () => {
      try {
        const res = await brandAPI.getAll();
        setBrands(res.data || []);
      } catch (err) {
        console.error("Failed to fetch brands", err);
      }
    };
    fetchBrands();
  }, []);

  // Fetch products
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const params = {
          search,
          category: categoryFilter,
          price: priceFilter,
          brand: brandFilter,
          sort: sortBy,
          page: currentPage,
          limit: PRODUCTS_PER_PAGE,
        };

        const res = await productAPI.getAll(params);

        setProducts(res.data.products || []);
        setTotalPages(res.data.totalPages || 1);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [search, categoryFilter, priceFilter, brandFilter, sortBy, currentPage]);

  // Update URL params
  const updateQueryParams = (newParams) => {
    const params = new URLSearchParams(searchParams);
    Object.keys(newParams).forEach((key) => {
      if (newParams[key]) params.set(key, newParams[key]);
      else params.delete(key);
    });
    navigate(`/products?${params.toString()}`);
  };

  // Filter handlers
  const handlePriceChange = (value) => {
    setPriceFilter(value);
    setCurrentPage(1);
    updateQueryParams({ price: value, page: 1 });
  };

  const handleBrandChange = (value) => {
    setBrandFilter(value);
    setCurrentPage(1);
    updateQueryParams({ brand: value, page: 1 });
  };

  const handleSortChange = (value) => {
    setSortBy(value);
    setCurrentPage(1);
    updateQueryParams({ sort: value, page: 1 });
  };

  const handlePageChange = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
    updateQueryParams({ page });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Add to cart
  const handleAddToCart = (product) => {
    const availableColor = product.colors?.find((c) => c.quantity > 0);
    if (!availableColor && product.stock === 0) {
      warning("⚠️ Sản phẩm đã hết hàng!");
      return;
    }

    addToCart(
      {
        _id: product._id,
        name: product.name,
        price: product.price,
        selectedColor: availableColor?.color || "",
        image:
          availableColor?.images?.[0] ||
          product.image ||
          "https://via.placeholder.com/150",
        brandName: product.brand?.name || "",
        quantity: 1,
      },
      1
    );

    success(`🛒 Đã thêm ${product.name} vào giỏ!`);
  };

  // Buy now
  const handleBuyNow = (product) => {
    const availableColor = product.colors?.find((c) => c.quantity > 0);
    if (!availableColor && product.stock === 0) {
      warning("⚠️ Sản phẩm đã hết hàng!");
      return;
    }

    addToCart(
      {
        _id: product._id,
        name: product.name,
        price: product.price,
        selectedColor: availableColor?.color || "",
        image:
          availableColor?.images?.[0] ||
          product.image ||
          "https://via.placeholder.com/150",
        brandName: product.brand?.name || "",
        quantity: 1,
      },
      1
    );

    navigate(`/checkout?product=${product._id}&buyNow=true`);
  };

  if (loading) return <Loading />;

  return (
    <div className="min-h-screen bg-gray-50 py-6">
      <div className="container mx-auto px-4 max-w-7xl">
        <h1 className="text-3xl font-bold mb-6">Danh sách sản phẩm</h1>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow p-4 mb-6 flex flex-wrap gap-4 items-center">
          <select
            value={priceFilter}
            onChange={(e) => handlePriceChange(e.target.value)}
            className="px-3 py-2 border rounded-lg"
          >
            <option value="">Tất cả giá</option>
            <option value="duoi-2tr">Dưới 2 triệu</option>
            <option value="2-5tr">2 - 5 triệu</option>
            <option value="5-10tr">5 - 10 triệu</option>
            <option value="tren-10tr">Trên 10 triệu</option>
          </select>

          <select
            value={brandFilter}
            onChange={(e) => handleBrandChange(e.target.value)}
            className="px-3 py-2 border rounded-lg"
          >
            <option value="">Tất cả hãng</option>
            {brands.map((b) => (
              <option key={b._id} value={b._id}>
                {b.name}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => handleSortChange(e.target.value)}
            className="px-3 py-2 border rounded-lg"
          >
            <option value="">Mặc định</option>
            <option value="newest">Mới nhất</option>
            <option value="best-seller">Bán chạy</option>
            <option value="price-asc">Giá tăng dần</option>
            <option value="price-desc">Giá giảm dần</option>
          </select>
        </div>

        {/* Products */}
        {products.length === 0 ? (
          <p className="text-center py-20 text-gray-500">
            Không tìm thấy sản phẩm
          </p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {products.map((product) => {
              const img =
                product.colors?.[0]?.images?.[0] ||
                product.image ||
                "https://via.placeholder.com/150";

              return (
                <div
                  key={product._id}
                  className="bg-white rounded-lg shadow hover:shadow-lg"
                >
                  <Link
                    to={`/products/${product.category?.slug}/${product.slug}`}
                  >
                    <img
                      src={img}
                      alt={product.name}
                      className="w-full h-48 object-cover"
                    />
                    <div className="p-3">
                      <h3 className="text-sm font-semibold line-clamp-2">
                        {product.name}
                      </h3>
                      <p className="text-red-600 font-bold">
                        {formatVND(product.price)}
                      </p>
                    </div>
                  </Link>

                  <div className="p-3 flex flex-col gap-2">
                    <button
                      onClick={() => handleAddToCart(product)}
                      className="bg-blue-600 text-white py-2 rounded"
                    >
                      Thêm giỏ hàng
                    </button>
                    <button
                      onClick={() => handleBuyNow(product)}
                      className="bg-red-600 text-white py-2 rounded"
                    >
                      Mua ngay
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center mt-10 gap-2">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="px-3 py-2 border rounded disabled:opacity-50"
            >
              ◀
            </button>

            {[...Array(totalPages)].map((_, i) => {
              const page = i + 1;
              return (
                <button
                  key={page}
                  onClick={() => handlePageChange(page)}
                  className={`px-4 py-2 border rounded ${
                    currentPage === page ? "bg-blue-600 text-white" : ""
                  }`}
                >
                  {page}
                </button>
              );
            })}

            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="px-3 py-2 border rounded disabled:opacity-50"
            >
              ▶
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Products;
