import React, { useState, useEffect } from "react";
import { User, Package, Mail, Edit2, Save, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { orderAPI, contactAPI, userAPI } from "../components/services/api";
import { formatVND } from "../utils/formatCurrency";
import { useNavigate } from "react-router-dom";

const UserProfile = () => {
  const { user, checkAuth } = useAuth();
  const { success, error } = useToast();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("info"); // info, orders, contacts
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  // User info state
  const [userInfo, setUserInfo] = useState({
    name: "",
    email: "",
    phone: "",
  });

  // Orders state
  const [orders, setOrders] = useState([]);

  // Contacts state
  const [contacts, setContacts] = useState([]);

  useEffect(() => {
    if (user) {
      setUserInfo({
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
      });
      if (activeTab === "orders") fetchOrders();
      if (activeTab === "contacts") fetchContacts();
    }
  }, [user, activeTab]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const { data } = await orderAPI.getMyOrders();
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching orders:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchContacts = async () => {
    setLoading(true);
    try {
      const { data } = await contactAPI.getMyContacts();
      setContacts(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching contacts:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfile = async () => {
    try {
      await userAPI.updateMyProfile(userInfo);
      success("✅ Cập nhật thông tin thành công!");
      setIsEditing(false);
      await checkAuth(); // Reload user data
    } catch (err) {
      error(err.response?.data?.message || "Có lỗi xảy ra");
    }
  };

  const handleOrderClick = (orderId) => {
    navigate(`/orders?orderId=${orderId}`);
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: "bg-yellow-100 text-yellow-700",
      processing: "bg-blue-100 text-blue-700",
      shipped: "bg-purple-100 text-purple-700",
      delivered: "bg-green-100 text-green-700",
      cancelled: "bg-red-100 text-red-700",
    };
    const labels = {
      pending: "Chờ xử lý",
      processing: "Đang xử lý",
      shipped: "Đang giao",
      delivered: "Đã giao",
      cancelled: "Đã hủy",
    };
    return (
      <span
        className={`px-3 py-1 rounded-full text-xs font-semibold ${badges[status]}`}
      >
        {labels[status]}
      </span>
    );
  };

  const getContactStatusBadge = (status) => {
    const badges = {
      new: "bg-blue-100 text-blue-700",
      "in-progress": "bg-yellow-100 text-yellow-700",
      resolved: "bg-green-100 text-green-700",
      closed: "bg-gray-100 text-gray-700",
    };
    const labels = {
      new: "Mới",
      "in-progress": "Đang xử lý",
      resolved: "Đã giải quyết",
      closed: "Đã đóng",
    };
    return (
      <span
        className={`px-3 py-1 rounded-full text-xs font-semibold ${badges[status]}`}
      >
        {labels[status]}
      </span>
    );
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600">Vui lòng đăng nhập để xem hồ sơ</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-3xl font-bold">
              {user.name?.charAt(0).toUpperCase() || "U"}
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{user.name}</h1>
              <p className="text-gray-600">{user.email}</p>
              {user.role === "admin" && (
                <span className="inline-block mt-2 px-3 py-1 bg-red-100 text-red-700 text-xs font-semibold rounded-full">
                  👑 Admin
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-md mb-6">
          <div className="flex border-b">
            <button
              onClick={() => setActiveTab("info")}
              className={`flex items-center gap-2 px-6 py-4 font-semibold transition-colors ${
                activeTab === "info"
                  ? "text-blue-600 border-b-2 border-blue-600"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              <User size={20} />
              Thông tin cá nhân
            </button>
            <button
              onClick={() => setActiveTab("orders")}
              className={`flex items-center gap-2 px-6 py-4 font-semibold transition-colors ${
                activeTab === "orders"
                  ? "text-blue-600 border-b-2 border-blue-600"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              <Package size={20} />
              Lịch sử đơn hàng
            </button>
            <button
              onClick={() => setActiveTab("contacts")}
              className={`flex items-center gap-2 px-6 py-4 font-semibold transition-colors ${
                activeTab === "contacts"
                  ? "text-blue-600 border-b-2 border-blue-600"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              <Mail size={20} />
              Liên hệ của tôi
            </button>
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {/* THÔNG TIN CÁ NHÂN */}
            {activeTab === "info" && (
              <div className="max-w-2xl">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold">Thông tin cá nhân</h2>
                  {!isEditing ? (
                    <button
                      onClick={() => setIsEditing(true)}
                      className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                    >
                      <Edit2 size={18} />
                      Chỉnh sửa
                    </button>
                  ) : (
                    <div className="flex gap-2">
                      <button
                        onClick={handleUpdateProfile}
                        className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                      >
                        <Save size={18} />
                        Lưu
                      </button>
                      <button
                        onClick={() => {
                          setIsEditing(false);
                          setUserInfo({
                            name: user.name || "",
                            email: user.email || "",
                            phone: user.phone || "",
                          });
                        }}
                        className="flex items-center gap-2 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
                      >
                        <X size={18} />
                        Hủy
                      </button>
                    </div>
                  )}
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Họ và tên
                    </label>
                    <input
                      type="text"
                      value={userInfo.name}
                      onChange={(e) =>
                        setUserInfo({ ...userInfo, name: e.target.value })
                      }
                      disabled={!isEditing}
                      className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email
                    </label>
                    <input
                      type="email"
                      value={userInfo.email}
                      disabled
                      className="w-full px-4 py-2 border rounded-lg bg-gray-100 cursor-not-allowed"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Email không thể thay đổi
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Số điện thoại
                    </label>
                    <input
                      type="text"
                      value={userInfo.phone}
                      onChange={(e) =>
                        setUserInfo({ ...userInfo, phone: e.target.value })
                      }
                      disabled={!isEditing}
                      className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                      placeholder="Nhập số điện thoại"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* LỊCH SỬ ĐỠN HÀNG */}
            {activeTab === "orders" && (
              <div>
                <h2 className="text-2xl font-bold mb-6">Lịch sử đơn hàng</h2>
                {loading ? (
                  <div className="text-center py-12">Đang tải...</div>
                ) : orders.length === 0 ? (
                  <div className="text-center py-20">
                    <Package size={64} className="mx-auto text-gray-300 mb-4" />
                    <h3 className="text-xl font-semibold mb-2">
                      Chưa có đơn hàng nào
                    </h3>
                    <p className="text-gray-600 mb-6">
                      Bạn chưa có đơn hàng nào. Hãy bắt đầu mua sắm ngay!
                    </p>
                    <a
                      href="/products"
                      className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition"
                    >
                      Mua sắm ngay
                    </a>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {orders.slice(0, 5).map((order) => (
                      <div
                        key={order._id}
                        onClick={() => handleOrderClick(order._id)}
                        className="border rounded-lg p-4 hover:shadow-md transition cursor-pointer"
                      >
                        <div className="flex items-center justify-between mb-3">
                          <div>
                            <p className="text-sm text-gray-600">Mã đơn hàng</p>
                            <p className="font-semibold">
                              #{order._id.slice(-8)}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm text-gray-600">Tổng tiền</p>
                            <p className="font-bold text-red-600 text-lg">
                              {formatVND(order.totalAmount)}
                            </p>
                          </div>
                          {getStatusBadge(order.status)}
                        </div>
                        <div className="text-sm text-gray-600">
                          Ngày đặt:{" "}
                          {new Date(order.createdAt).toLocaleDateString(
                            "vi-VN"
                          )}
                        </div>
                        <div className="mt-2 text-sm">
                          {order.products.length} sản phẩm
                        </div>
                      </div>
                    ))}
                    {orders.length > 5 && (
                      <div className="text-center">
                        <button
                          onClick={() => navigate("/orders")}
                          className="inline-block text-blue-600 hover:underline font-semibold"
                        >
                          Xem tất cả đơn hàng →
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* LIÊN HỆ CỦA TÔI */}
            {activeTab === "contacts" && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold">Liên hệ của tôi</h2>
                  <a
                    href="/contacts"
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                  >
                    + Gửi liên hệ mới
                  </a>
                </div>

                {loading ? (
                  <div className="text-center py-12">Đang tải...</div>
                ) : contacts.length === 0 ? (
                  <div className="text-center py-20">
                    <Mail size={64} className="mx-auto text-gray-300 mb-4" />
                    <h3 className="text-xl font-semibold mb-2">
                      Chưa có liên hệ nào
                    </h3>
                    <p className="text-gray-600 mb-6">
                      Bạn chưa gửi yêu cầu liên hệ nào. Hãy liên hệ nếu cần hỗ
                      trợ!
                    </p>
                    <a
                      href="/contacts"
                      className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition"
                    >
                      Gửi liên hệ ngay
                    </a>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {contacts.map((contact) => (
                      <div
                        key={contact._id}
                        className="border rounded-lg overflow-hidden hover:shadow-md transition"
                      >
                        <div className="bg-gray-50 px-4 py-3 flex items-center justify-between">
                          <div>
                            <h3 className="font-bold text-lg">
                              {contact.subject}
                            </h3>
                            <p className="text-sm text-gray-600">
                              {new Date(contact.createdAt).toLocaleString(
                                "vi-VN"
                              )}
                            </p>
                          </div>
                          {getContactStatusBadge(contact.status)}
                        </div>

                        <div className="p-4">
                          <div className="mb-3">
                            <p className="text-sm font-semibold text-gray-600 mb-1">
                              Nội dung liên hệ:
                            </p>
                            <p className="text-gray-800 bg-gray-50 p-3 rounded">
                              {contact.message}
                            </p>
                          </div>

                          {/* Phản hồi từ Admin */}
                          {contact.response ? (
                            <div className="mt-4 p-4 bg-green-50 border-l-4 border-green-500 rounded">
                              <div className="flex items-center gap-2 mb-2">
                                <span className="text-green-700 font-bold">
                                  ✓ Phản hồi từ quản trị viên
                                </span>
                              </div>
                              <p className="text-gray-800 mb-2">
                                {contact.response.message}
                              </p>
                              <div className="text-sm text-gray-600">
                                Phản hồi bởi:{" "}
                                <span className="font-semibold">
                                  {contact.response.respondedBy?.name ||
                                    "Admin"}
                                </span>{" "}
                                -{" "}
                                {new Date(
                                  contact.response.respondedAt
                                ).toLocaleString("vi-VN")}
                              </div>
                            </div>
                          ) : (
                            <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded text-center">
                              <p className="text-yellow-800 text-sm">
                                ⏳ Chúng tôi đang xem xét yêu cầu của bạn
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
