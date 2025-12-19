import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import { categoryAPI } from "../../components/services/api";

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const { getCartCount } = useCart();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [categories, setCategories] = useState([]);
  const [showUserMenu, setShowUserMenu] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await categoryAPI.getAll();
      setCategories(res.data || []);
    } catch (err) {
      console.error("Failed to fetch categories", err);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/");
    setShowUserMenu(false);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/products?search=${searchTerm}`);
    }
  };

  return (
    <>
      {/* Top Bar */}
      <div className="bg-red-600 text-white text-sm">
        <div className="container mx-auto px-4 py-2 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <span>📍 Ho Chi Minh City</span>
            <span>📞 Hotline: 1900-xxxx</span>
          </div>
          <div className="flex items-center gap-4">
            {user ? (
              <>
                <span>👋 Xin Chào, {user.name}</span>
                {isAdmin && (
                  <Link to="/admin" className="hover:underline">
                    🔧 Admin
                  </Link>
                )}
                <button onClick={handleLogout} className="hover:underline">
                  Đăng xuất
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="hover:underline">
                  Đăng nhập
                </Link>
                <Link to="/register" className="hover:underline">
                  Đăng ký
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <nav className="bg-gradient-to-r from-red-600 to-red-500 text-white shadow-lg sticky top-0 z-50">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2">
            <div className="bg-white text-red-600 px-3 py-2 rounded-lg font-bold text-xl">
              🛒 MERN-ECOMMERCE
            </div>
          </Link>

          <form onSubmit={handleSearch} className="flex-1 max-w-2xl">
            <div className="relative">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Tìm kiếm sản phẩm..."
                className="w-full px-4 py-2 rounded-full text-gray-800 focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
              <button
                type="submit"
                className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-yellow-400 text-red-600 px-4 py-1 rounded-full hover:bg-yellow-500 font-semibold"
              >
                Tìm kiếm
              </button>
            </div>
          </form>

          <div className="flex items-center gap-6">
            {user && (
              <div className="relative">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex flex-col items-center hover:text-yellow-300 transition"
                >
                  <span className="text-2xl">👤</span>
                  <span className="text-xs">{user.name}</span>
                </button>

                {/* Dropdown Menu */}
                {showUserMenu && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl py-2 text-gray-800 z-50">
                    <Link
                      to="/profile"
                      onClick={() => setShowUserMenu(false)}
                      className="flex items-center gap-3 px-4 py-2 hover:bg-gray-100 transition"
                    >
                      <span>👤</span>
                      <span>Hồ sơ của tôi</span>
                    </Link>
                    <Link
                      to="/orders"
                      onClick={() => setShowUserMenu(false)}
                      className="flex items-center gap-3 px-4 py-2 hover:bg-gray-100 transition"
                    >
                      <span>📦</span>
                      <span>Đơn hàng</span>
                    </Link>
                    <Link
                      to="/contacts"
                      onClick={() => setShowUserMenu(false)}
                      className="flex items-center gap-3 px-4 py-2 hover:bg-gray-100 transition"
                    >
                      <span>📧</span>
                      <span>Liên hệ</span>
                    </Link>
                    <hr className="my-2" />
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-3 px-4 py-2 hover:bg-gray-100 transition w-full text-left text-red-600"
                    >
                      <span>🚪</span>
                      <span>Đăng xuất</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            <Link
              to="/orders"
              className="flex flex-col items-center hover:text-yellow-300 transition"
            >
              <span className="text-2xl">📦</span>
              <span className="text-xs">Lịch Sử</span>
            </Link>

            <Link
              to="/cart"
              className="flex flex-col items-center hover:text-yellow-300 transition relative"
            >
              <span className="text-2xl">🛒</span>
              <span className="text-xs">Giỏ hàng</span>
              {getCartCount() > 0 && (
                <span className="absolute -top-1 -right-1 bg-yellow-400 text-red-600 text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                  {getCartCount()}
                </span>
              )}
            </Link>
          </div>
        </div>
      </nav>

      {/* Category Menu */}
      <div className="bg-white border-b shadow-sm">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-6 py-3 overflow-x-auto">
            <Link
              to="/products"
              className="text-gray-700 hover:text-red-600 font-semibold whitespace-nowrap flex items-center gap-2"
            >
              <span>🏠</span> Tất cả sản phẩm
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat._id}
                to={`/products/${cat.slug}`}
                className="text-gray-700 hover:text-red-600 font-semibold whitespace-nowrap flex items-center gap-2"
              >
                <span>{cat.icon || "📦"}</span> {cat.name}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </>
  );
};

export default Navbar;
