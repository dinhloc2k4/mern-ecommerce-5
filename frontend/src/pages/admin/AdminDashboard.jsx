import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Package,
  ShoppingCart,
  DollarSign,
  Users,
  Star,
  Mail,
  TrendingUp,
  AlertTriangle,
} from "lucide-react";
import api from "../../components/services/api";
import Loading from "../../components/common/Loading";

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const { data } = await api.get("/admin/stats");
      setStats(data);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching stats:", error);
      setLoading(false);
    }
  };

  if (loading) return <Loading />;

  if (!stats) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-600">Không thể tải dữ liệu thống kê</p>
      </div>
    );
  }

  const formatVND = (amount) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-6 text-white">
        <h1 className="text-3xl font-bold mb-2">
          Chào mừng trở lại, Admin! 👋
        </h1>
        <p className="text-blue-100">
          Đây là tổng quan về hoạt động của cửa hàng
        </p>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Sản phẩm */}
        <Link
          to="/admin/products"
          className="bg-white rounded-xl shadow-md p-6 hover:shadow-xl transition group"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center group-hover:bg-blue-200 transition">
              <Package className="text-blue-600" size={24} />
            </div>
            <span className="text-2xl font-bold text-gray-800">
              {stats.products.total}
            </span>
          </div>
          <h3 className="text-gray-600 font-semibold mb-2">Tổng sản phẩm</h3>
          <div className="flex items-center gap-4 text-sm">
            <span className="text-green-600">
              ✓ {stats.products.active} hoạt động
            </span>
          </div>
        </Link>

        {/* Đơn hàng */}
        <Link
          to="/admin/orders"
          className="bg-white rounded-xl shadow-md p-6 hover:shadow-xl transition group"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center group-hover:bg-purple-200 transition">
              <ShoppingCart className="text-purple-600" size={24} />
            </div>
            <span className="text-2xl font-bold text-gray-800">
              {stats.orders.total}
            </span>
          </div>
          <h3 className="text-gray-600 font-semibold mb-2">Tổng đơn hàng</h3>
          <div className="flex items-center gap-4 text-sm">
            <span className="text-yellow-600">
              ⏳ {stats.orders.pending} chờ xử lý
            </span>
          </div>
        </Link>

        {/* Doanh thu */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <DollarSign className="text-green-600" size={24} />
            </div>
            <TrendingUp className="text-green-500" size={20} />
          </div>
          <h3 className="text-gray-600 font-semibold mb-2">Doanh thu</h3>
          <p className="text-2xl font-bold text-gray-800 mb-2">
            {formatVND(stats.revenue.total)}
          </p>
          <p className="text-sm text-gray-500">
            Tháng này: {formatVND(stats.revenue.thisMonth)}
          </p>
        </div>

        {/* Người dùng */}
        <Link
          to="/admin/users"
          className="bg-white rounded-xl shadow-md p-6 hover:shadow-xl transition group"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center group-hover:bg-orange-200 transition">
              <Users className="text-orange-600" size={24} />
            </div>
            <span className="text-2xl font-bold text-gray-800">
              {stats.users.total}
            </span>
          </div>
          <h3 className="text-gray-600 font-semibold mb-2">Người dùng</h3>
          <div className="flex items-center gap-4 text-sm">
            <span className="text-green-600">
              +{stats.users.newThisMonth} mới
            </span>
          </div>
        </Link>
      </div>

      {/* Secondary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Đánh giá */}
        <Link
          to="/admin/reviews"
          className="bg-white rounded-xl shadow-md p-6 hover:shadow-xl transition"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
              <Star className="text-yellow-600" size={24} />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">
                {stats.reviews.total}
              </p>
              <p className="text-gray-600">Tổng đánh giá</p>
            </div>
          </div>
          {stats.reviews.pending > 0 && (
            <div className="mt-4 px-3 py-2 bg-yellow-50 rounded-lg">
              <p className="text-sm text-yellow-700 font-medium">
                ⚠️ {stats.reviews.pending} đánh giá chờ duyệt
              </p>
            </div>
          )}
        </Link>

        {/* Liên hệ */}
        <Link
          to="/admin/contacts"
          className="bg-white rounded-xl shadow-md p-6 hover:shadow-xl transition"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
              <Mail className="text-red-600" size={24} />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">
                {stats.contacts.total}
              </p>
              <p className="text-gray-600">Liên hệ</p>
            </div>
          </div>
          {stats.contacts.new > 0 && (
            <div className="mt-4 px-3 py-2 bg-red-50 rounded-lg">
              <p className="text-sm text-red-700 font-medium">
                📧 {stats.contacts.new} liên hệ mới
              </p>
            </div>
          )}
        </Link>

        {/* Cảnh báo tồn kho */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <AlertTriangle className="text-orange-600" size={24} />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-800">
                {stats.products.lowStock}
              </p>
              <p className="text-gray-600">Sắp hết hàng</p>
            </div>
          </div>
          {stats.products.outOfStock > 0 && (
            <div className="mt-4 px-3 py-2 bg-red-50 rounded-lg">
              <p className="text-sm text-red-700 font-medium">
                🚫 {stats.products.outOfStock} hết hàng
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Charts and Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Selling Products */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
            <TrendingUp size={20} className="text-blue-600" />
            Sản phẩm bán chạy
          </h3>
          <div className="space-y-4">
            {stats.topSellingProducts.map((product, index) => (
              <div
                key={product._id}
                className="flex items-center gap-4 p-3 rounded-lg hover:bg-gray-50 transition"
              >
                <span className="text-2xl font-bold text-gray-400">
                  #{index + 1}
                </span>
                <img
                  src={product.image || "/placeholder.png"}
                  alt={product.name}
                  className="w-12 h-12 object-cover rounded"
                  onError={(e) => {
                    e.target.src = "/placeholder.png";
                  }}
                />
                <div className="flex-1">
                  <p className="font-semibold text-gray-800">{product.name}</p>
                  <p className="text-sm text-gray-500">
                    {product.brand?.name || "N/A"}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-green-600">
                    {product.sold} đã bán
                  </p>
                  <p className="text-sm text-gray-500">
                    {formatVND(product.price)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Orders */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
            <ShoppingCart size={20} className="text-purple-600" />
            Đơn hàng gần đây
          </h3>
          <div className="space-y-4">
            {stats.recentOrders.map((order) => (
              <div
                key={order._id}
                className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition"
              >
                <div>
                  <p className="font-semibold text-gray-800">
                    #{order._id.slice(-6)}
                  </p>
                  <p className="text-sm text-gray-500">
                    {order.user?.name || "Guest"}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-gray-800">
                    {formatVND(order.totalAmount)}
                  </p>
                  <span
                    className={`text-xs px-2 py-1 rounded-full ${
                      order.status === "delivered"
                        ? "bg-green-100 text-green-700"
                        : order.status === "cancelled"
                        ? "bg-red-100 text-red-700"
                        : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {order.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Daily Revenue Chart */}
      {stats.revenue.daily && stats.revenue.daily.length > 0 && (
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-xl font-bold mb-4">Doanh thu 7 ngày gần đây</h3>
          <div className="space-y-3">
            {stats.revenue.daily.map((day) => (
              <div key={day._id} className="flex items-center gap-4">
                <span className="text-sm text-gray-600 w-24">{day._id}</span>
                <div className="flex-1 h-8 bg-gray-100 rounded-lg overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-end px-3 text-white text-sm font-semibold"
                    style={{
                      width: `${
                        (day.revenue /
                          Math.max(
                            ...stats.revenue.daily.map((d) => d.revenue)
                          )) *
                        100
                      }%`,
                    }}
                  >
                    {formatVND(day.revenue)}
                  </div>
                </div>
                <span className="text-sm text-gray-500 w-16 text-right">
                  {day.count} đơn
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
