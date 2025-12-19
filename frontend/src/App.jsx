// frontend/src/App.jsx (ĐÃ CẬP NHẬT)

import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Outlet,
  useLocation,
} from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import { ToastProvider } from "./context/ToastContext";
import { ConfirmProvider } from "./components/common/ConfirmModal";

// Components
import Navbar from "./components/common/Navbar";
import Footer from "./components/common/Footer";
import AdminLayout from "./components/common/AdminLayout"; // Đã sửa đường dẫn theo cấu trúc bạn cung cấp

// Pages
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Products from "./pages/Products";
import ProductDetails from "./pages/ProductDetails";
import CartPage from "./pages/CartPage";
import Checkout from "./pages/Checkout";
import OrderHistory from "./pages/OrderHistory";
import ContactPage from "./pages/ContactPage";
import UserProfile from "./pages/UserProfile";

// Admin Pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminProducts from "./pages/admin/AdminProducts";
import AdminCategories from "./pages/admin/AdminCategories";
import AdminOrders from "./pages/admin/AdminOrders";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminContacts from "./pages/admin/AdminContacts";
import AdminReviews from "./pages/admin/AdminReviews";

// Utils
import ProtectedRoute from "./utils/ProtectedRoute";
import AdminRoute from "./utils/AdminRoute";

// ⭐ COMPONENT LAYOUT MẶC ĐỊNH MỚI (để bọc Navbar/Footer)
const DefaultLayout = () => {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-grow">
        <Outlet /> {/* Hiển thị nội dung trang (Home, Products, Cart...) */}
      </main>
      <Footer />
    </div>
  );
};

function App() {
  // LƯU Ý: Đảm bảo bạn đã di chuyển AdminLayout từ components/layout/ sang components/common/
  return (
    <Router>
      <AuthProvider>
        <CartProvider>
          <ToastProvider>
            <ConfirmProvider>
              <Routes>
                {/* ==================== LAYOUT NGƯỜI DÙNG THÔNG THƯỜNG ==================== */}
                {/* Định tuyến lồng, sử dụng DefaultLayout để render Navbar/Footer */}
                <Route element={<DefaultLayout />}>
                  {/* Public Routes */}
                  <Route path="/" element={<Home />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="/products" element={<Products />} />
                  <Route path="/contacts" element={<ContactPage />} />
                  <Route
                    path="/products/:categorySlug"
                    element={<Products />}
                  />
                  <Route
                    path="/products/:categorySlug/:productSlug"
                    element={<ProductDetails />}
                  />
                  <Route path="/cart" element={<CartPage />} />

                  {/* Protected Routes */}
                  <Route
                    path="/checkout"
                    element={
                      <ProtectedRoute>
                        <Checkout />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/profile"
                    element={
                      <ProtectedRoute>
                        <UserProfile />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/orders"
                    element={
                      <ProtectedRoute>
                        <OrderHistory />
                      </ProtectedRoute>
                    }
                  />
                </Route>

                {/* ==================== ADMIN ROUTES (Admin Layout) ==================== */}
                {/* Lớp 1: AdminRoute để bảo vệ truy cập (Kiểm tra user.role === 'admin') */}
                <Route path="/admin" element={<AdminRoute />}>
                  {/* Lớp 2: AdminLayout để cung cấp Sidebar và Header riêng */}
                  <Route element={<AdminLayout />}>
                    <Route index element={<AdminDashboard />} /> {/* /admin */}
                    <Route path="products" element={<AdminProducts />} />
                    <Route path="categories" element={<AdminCategories />} />
                    <Route path="orders" element={<AdminOrders />} />
                    <Route path="users" element={<AdminUsers />} />
                    <Route path="contacts" element={<AdminContacts />} />
                    <Route path="reviews" element={<AdminReviews />} />
                  </Route>
                </Route>

                {/* 404 Page (Giữ nguyên, không nằm trong layout nào) */}
                <Route
                  path="*"
                  element={
                    <div className="container mx-auto px-4 py-20 text-center">
                      <h1 className="text-6xl font-bold mb-4">404</h1>
                      <p className="text-2xl text-gray-600">Page not found</p>
                    </div>
                  }
                />
              </Routes>
            </ConfirmProvider>
          </ToastProvider>
        </CartProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
