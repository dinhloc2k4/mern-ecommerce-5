import React, { useState } from "react";
import { Link, useLocation, useNavigate, Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  LayoutDashboard,
  Package,
  FolderTree,
  ShoppingCart,
  Users,
  Mail,
  Star,
  LogOut,
  Menu,
  X,
  ArrowLeft, // Thêm icon ArrowLeft cho nút quay lại
} from "lucide-react";

// AdminLayout không nhận props (children) vì nó dùng <Outlet />
const AdminLayout = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const menuItems = [
    {
      name: "Dashboard",
      path: "/admin",
      icon: LayoutDashboard,
    },
    {
      name: "Sản phẩm",
      path: "/admin/products",
      icon: Package,
    },
    {
      name: "Danh mục",
      path: "/admin/categories",
      icon: FolderTree,
    },
    {
      name: "Đơn hàng",
      path: "/admin/orders",
      icon: ShoppingCart,
    },
    {
      name: "Người dùng",
      path: "/admin/users",
      icon: Users,
    },
    {
      name: "Liên hệ",
      path: "/admin/contacts",
      icon: Mail,
    },
    {
      name: "Đánh giá",
      path: "/admin/reviews",
      icon: Star,
    },
  ];

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? "w-64" : "w-20"
        } bg-gradient-to-b from-gray-900 to-gray-800 text-white transition-all duration-300 flex flex-col flex-shrink-0`}
      >
        {/* Logo & Toggle */}
        <div className="p-4 flex items-center justify-between border-b border-gray-700">
          {sidebarOpen && (
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-red-600 rounded-lg flex items-center justify-center font-bold text-xl">
                A
              </div>
              <span className="font-bold text-lg">Admin Panel</span>
            </div>
          )}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className={`p-2 hover:bg-gray-700 rounded-lg transition ${
              !sidebarOpen ? "mx-auto" : ""
            }`}
          >
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {/* Menu Items */}
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            // Kiểm tra xem path hiện tại có khớp chính xác hoặc bắt đầu bằng path của menu item không (đối với /admin/products)
            const isActive =
              location.pathname === item.path ||
              (item.path !== "/admin" &&
                location.pathname.startsWith(item.path));

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                  isActive
                    ? "bg-red-600 text-white shadow-lg"
                    : "text-gray-300 hover:bg-gray-700 hover:text-white"
                } ${!sidebarOpen ? "justify-center" : ""}`}
              >
                <Icon size={20} />
                {sidebarOpen && (
                  <span className="font-medium">{item.name}</span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* User Info & Logout */}
        <div className="p-4 border-t border-gray-700">
          <div
            className={`flex items-center gap-3 mb-3 ${
              !sidebarOpen ? "justify-center" : ""
            }`}
          >
            <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center font-bold flex-shrink-0">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            {sidebarOpen && (
              <div className="flex-1 min-w-0">
                <p className="font-semibold truncate">{user?.name}</p>
                <p className="text-xs text-gray-400 truncate">{user?.email}</p>
              </div>
            )}
          </div>

          <button
            onClick={handleLogout}
            className={`w-full flex items-center gap-3 px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg transition ${
              !sidebarOpen ? "justify-center" : ""
            }`}
            title={!sidebarOpen ? "Đăng xuất" : ""}
          >
            <LogOut size={20} />
            {sidebarOpen && <span>Đăng xuất</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        {/* Top Bar */}
        <header className="bg-white shadow-sm sticky top-0 z-10">
          <div className="px-6 py-4 flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-800">
              {menuItems.find((item) => item.path === location.pathname)
                ?.name || "Admin Panel"}
            </h1>
            <div className="flex items-center gap-4">
              {/* NÚT QUAY LẠI DASHBOARD */}
              {location.pathname !== "/admin" && (
                <Link
                  to="/admin"
                  className="flex items-center gap-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm font-medium"
                >
                  <ArrowLeft size={18} />
                  Quay lại Dashboard
                </Link>
              )}
              <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm font-semibold">
                👑 Admin
              </span>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="p-6">
          {/* SỬ DỤNG OUTLET ĐỂ RENDER CÁC TRANG CON ADMIN */}
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
