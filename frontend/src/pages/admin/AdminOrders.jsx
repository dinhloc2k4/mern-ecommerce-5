import React, { useState, useEffect } from "react";
import { orderAPI } from "../../components/services/api";
import { useToast } from "../../context/ToastContext";
import { useConfirm } from "../../components/common/ConfirmModal";
import Loading from "../../components/common/Loading";

// Chuẩn hóa đường dẫn ảnh
const getFinalImageUrl = (path) => {
  if (!path || path.startsWith("http"))
    return path || "/placeholder-product.png";
  if (path.startsWith("/uploads/")) return path;
  return `/uploads/${path}`;
};

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("");

  const { success, error } = useToast();
  const { confirm } = useConfirm();

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const { data } = await orderAPI.getAllOrders();
      setOrders(Array.isArray(data) ? data : []);
      setLoading(false);
    } catch (err) {
      error("Không thể tải danh sách đơn hàng");
      setLoading(false);
    }
  };

  const handleStatusChange = async (order, newStatus) => {
    const ok = await confirm({
      title: "Cập nhật trạng thái đơn hàng",
      message: `Bạn có chắc muốn đổi trạng thái đơn #${order._id.slice(
        -6
      )} thành "${newStatus}"?`,
      confirmText: "Cập nhật",
      cancelText: "Hủy",
      type: "warning",
    });

    if (!ok) return;

    try {
      await orderAPI.updateStatus(order._id, newStatus);
      success(`Trạng thái đã đổi thành ${newStatus}!`);
      fetchOrders();
    } catch (err) {
      error(err.response?.data?.message || "Cập nhật thất bại");
    }
  };

  // Color + icon cho trạng thái
  const getStatusColor = (status) =>
    ({
      pending: "bg-yellow-100 text-yellow-800 border-yellow-300",
      processing: "bg-blue-100 text-blue-800 border-blue-300",
      shipped: "bg-purple-100 text-purple-800 border-purple-300",
      delivered: "bg-green-100 text-green-800 border-green-300",
      cancelled: "bg-red-100 text-red-800 border-red-300",
    }[status] || "bg-gray-100 text-gray-800 border-gray-300");

  const getStatusIcon = (status) =>
    ({
      pending: "⏳",
      processing: "⚙️",
      shipped: "🚚",
      delivered: "✅",
      cancelled: "❌",
    }[status] || "📦");

  const filteredOrders = filterStatus
    ? orders.filter((o) => o.status === filterStatus)
    : orders;

  if (loading) return <Loading />;

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Tiêu đề */}
      <h1 className="text-4xl font-bold mb-8 text-gray-900 flex items-center gap-3">
        📝 Quản lý đơn hàng
      </h1>

      {/* Bộ lọc */}
      <div className="mb-8 bg-white p-5 rounded-xl shadow border border-gray-100">
        <label className="font-semibold text-lg text-gray-700 mr-3">
          Lọc theo trạng thái:
        </label>
        <select
          className="px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 hover:border-blue-500 focus:ring-2 focus:ring-blue-500 transition"
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="">Tất cả đơn hàng ({orders.length})</option>
          <option value="pending">
            ⏳ Chờ xử lý ({orders.filter((o) => o.status === "pending").length})
          </option>
          <option value="processing">
            ⚙️ Đang xử lý (
            {orders.filter((o) => o.status === "processing").length})
          </option>
          <option value="shipped">
            🚚 Đã gửi hàng (
            {orders.filter((o) => o.status === "shipped").length})
          </option>
          <option value="delivered">
            ✅ Đã giao ({orders.filter((o) => o.status === "delivered").length})
          </option>
          <option value="cancelled">
            ❌ Đã hủy ({orders.filter((o) => o.status === "cancelled").length})
          </option>
        </select>
      </div>

      {/* Không có đơn */}
      {filteredOrders.length === 0 && (
        <div className="text-center py-20 bg-white rounded-xl shadow border border-gray-100">
          <div className="text-6xl mb-4">📦</div>
          <h2 className="text-2xl font-bold text-gray-700 mb-2">
            Không có đơn hàng nào
          </h2>
          <p className="text-gray-500">Vui lòng kiểm tra lại bộ lọc.</p>
        </div>
      )}

      {/* Danh sách đơn */}
      <div className="space-y-8">
        {filteredOrders.map((order) => (
          <div
            key={order._id}
            className="bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden hover:ring-4 hover:ring-blue-100 transition"
          >
            {/* Header */}
            <div className="bg-blue-600 text-white px-6 py-4 flex justify-between items-center">
              <div>
                <p className="text-sm opacity-80">Mã đơn</p>
                <p className="text-xl font-extrabold tracking-wider">
                  #{order._id.slice(-8).toUpperCase()}
                </p>
              </div>

              <div className="text-right">
                <p className="text-sm opacity-80">Ngày đặt</p>
                <p className="font-semibold">
                  {new Date(order.createdAt).toLocaleDateString("vi-VN")}
                </p>
              </div>

              <div className="text-right border-l border-white/40 pl-4">
                <p className="text-sm opacity-80">Tổng cộng</p>
                <p className="text-3xl font-bold text-yellow-300">
                  {order.totalAmount.toLocaleString()}₫
                </p>
              </div>
            </div>

            {/* Nội dung */}
            <div className="p-6">
              {/* Thông tin + địa chỉ */}
              <div className="grid lg:grid-cols-3 gap-6 mb-6 pb-6 border-b">
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                  <h3 className="font-bold text-lg text-blue-700 mb-2">
                    👤 Khách hàng
                  </h3>
                  <p className="font-semibold">
                    {order.user?.name || "Khách Vãng Lai"}
                  </p>
                  <p className="text-gray-600 text-sm">
                    {order.user?.email || "Không email"}
                  </p>
                </div>

                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 lg:col-span-2">
                  <h3 className="font-bold text-lg text-gray-700 mb-2">
                    📍 Địa chỉ giao hàng
                  </h3>
                  <p className="text-gray-700 leading-relaxed">
                    <strong>{order.shippingAddress.fullName}</strong>
                    <br />
                    SĐT: {order.shippingAddress.phone}
                    <br />
                    {order.shippingAddress.street}
                    <br />
                    Phường {order.shippingAddress.ward}, Quận{" "}
                    {order.shippingAddress.district},{" "}
                    {order.shippingAddress.city}
                  </p>
                </div>
              </div>

              {/* Sản phẩm */}
              <h3 className="text-xl font-bold mb-4 text-gray-800">
                🛍️ Danh sách sản phẩm ({order.products.length})
              </h3>

              <div className="space-y-4">
                {order.products.map((item, i) => {
                  const p = item.product || {};
                  const name =
                    p.name || item.productName || "Sản phẩm không rõ";
                  const rawImg =
                    p.image ||
                    item.productImage ||
                    p.colors?.[0]?.images?.[0] ||
                    "/placeholder-product.png";
                  const finalImg = getFinalImageUrl(rawImg);
                  const brand =
                    p.brand?.name || p.brand || item.productBrandName || "";

                  return (
                    <div
                      key={i}
                      className="flex justify-between p-4 bg-white border rounded-lg shadow-sm"
                    >
                      <div className="flex gap-4">
                        <div className="w-16 h-16 relative">
                          <img
                            className="w-full h-full object-cover rounded border"
                            src={finalImg}
                            alt={name}
                            onError={(e) =>
                              (e.target.src = "/placeholder-product.png")
                            }
                          />
                          <div className="absolute top-0 right-0 bg-red-500 text-white text-xs px-2 rounded-full translate-x-1 -translate-y-1">
                            {item.quantity}x
                          </div>
                        </div>

                        <div>
                          <p className="font-semibold">{name}</p>
                          <p className="text-sm text-gray-600">
                            Màu:{" "}
                            <span className="font-medium">
                              {item.color || "N/A"}
                            </span>
                          </p>
                          {brand && (
                            <p className="text-xs text-gray-500">
                              Hãng: {brand}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="text-right">
                        <p className="font-bold text-lg text-green-600">
                          {(item.price * item.quantity).toLocaleString()}₫
                        </p>
                        <p className="text-gray-500 text-sm">
                          ({item.price.toLocaleString()}₫/sp)
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Quản lý trạng thái */}
              <div className="mt-6 pt-6 border-t flex flex-wrap items-center justify-between gap-4">
                <label className="font-bold text-lg text-gray-700">
                  ⚙️ Trạng thái:
                </label>

                <span
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border-2 font-bold shadow-inner ${getStatusColor(
                    order.status
                  )}`}
                >
                  <span>{getStatusIcon(order.status)}</span>
                  {order.status.toUpperCase()}
                </span>

                {["delivered", "cancelled"].includes(order.status) ? (
                  <p className="text-gray-500 italic">
                    🚫 Không thể thay đổi trạng thái sau khi đã giao / hủy.
                  </p>
                ) : (
                  <select
                    className="px-4 py-2 border-2 border-blue-500 rounded-lg bg-blue-50 cursor-pointer focus:ring-4 focus:ring-blue-200 transition"
                    defaultValue=""
                    onChange={(e) =>
                      e.target.value &&
                      handleStatusChange(order, e.target.value)
                    }
                  >
                    <option value="" disabled>
                      🔄 Đổi trạng thái...
                    </option>
                    <option value="pending">⏳ Chờ xử lý</option>
                    <option value="processing">⚙️ Đang xử lý</option>
                    <option value="shipped">🚚 Đã gửi hàng</option>
                    <option value="delivered">✅ Đã giao</option>
                    <option value="cancelled">❌ Đã hủy</option>
                  </select>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminOrders;
