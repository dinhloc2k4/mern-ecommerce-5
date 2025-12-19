import React, { useState, useEffect } from "react";
import { userAPI } from "../../components/services/api";
import { useToast } from "../../context/ToastContext";
import { useConfirm } from "../../components/common/ConfirmModal";
import Loading from "../../components/common/Loading";

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingUser, setEditingUser] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    role: "user",
  });

  const { success, error, info, warning } = useToast();
  const { confirm } = useConfirm();

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const { data } = await userAPI.getAll();
      setUsers(data || []);
      setLoading(false);
    } catch (err) {
      error("Không thể tải danh sách người dùng!");
      setLoading(false);
    }
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    setFormData({
      name: user.name,
      email: user.email,
      role: user.role,
    });
    setShowEditModal(true);
    info("✏️ Đang chỉnh sửa người dùng…");
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await userAPI.update(editingUser._id, formData);
      success("✅ Cập nhật người dùng thành công!");
      setShowEditModal(false);
      setEditingUser(null);
      fetchUsers();
    } catch (err) {
      error(err.response?.data?.message || "Cập nhật thất bại!");
    }
  };

  const handleDelete = async (user) => {
    if (user.role === "admin") {
      warning("⚠️ Không thể xóa tài khoản quản trị!");
      return;
    }

    const confirmed = await confirm({
      title: "Xóa người dùng",
      message: `Bạn có chắc chắn muốn xóa người dùng "${user.name}"? Hành động này không thể hoàn tác.`,
      confirmText: "Xóa",
      cancelText: "Hủy",
      type: "danger",
    });

    if (confirmed) {
      try {
        await userAPI.delete(user._id);
        success("🗑️ Xóa người dùng thành công!");
        fetchUsers();
      } catch (err) {
        error(err.response?.data?.message || "Xóa thất bại!");
      }
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold mb-8">Quản lý người dùng</h1>

      {/* Thống kê */}
      <div className="grid md:grid-cols-4 gap-6 mb-8">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg p-6 shadow-lg">
          <p className="text-sm opacity-90">Tổng người dùng</p>
          <p className="text-3xl font-bold">{users.length}</p>
        </div>

        <div className="bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-lg p-6 shadow-lg">
          <p className="text-sm opacity-90">Quản trị viên</p>
          <p className="text-3xl font-bold">
            {users.filter((u) => u.role === "admin").length}
          </p>
        </div>

        <div className="bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg p-6 shadow-lg">
          <p className="text-sm opacity-90">Người dùng thường</p>
          <p className="text-3xl font-bold">
            {users.filter((u) => u.role === "user").length}
          </p>
        </div>

        <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg p-6 shadow-lg">
          <p className="text-sm opacity-90">Tạo mới hôm nay</p>
          <p className="text-3xl font-bold">0</p>
        </div>
      </div>

      {/* Bảng người dùng */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gradient-to-r from-purple-600 to-purple-500 text-white">
              <tr>
                <th className="px-6 py-4 text-left text-xs uppercase font-semibold">
                  Người dùng
                </th>
                <th className="px-6 py-4 text-left text-xs uppercase font-semibold">
                  Email
                </th>
                <th className="px-6 py-4 text-left text-xs uppercase font-semibold">
                  Vai trò
                </th>
                <th className="px-6 py-4 text-left text-xs uppercase font-semibold">
                  Ngày tham gia
                </th>
                <th className="px-6 py-4 text-left text-xs uppercase font-semibold">
                  Hành động
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-200">
              {users.map((user) => (
                <tr key={user._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-full flex items-center justify-center font-bold">
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">
                          {user.name}
                        </p>
                        <p className="text-sm text-gray-500">
                          ID: {user._id.slice(-6)}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-6 py-4">{user.email}</td>

                  <td className="px-6 py-4">
                    <span
                      className={`px-3 py-1 text-xs font-bold rounded-full ${
                        user.role === "admin"
                          ? "bg-purple-100 text-purple-800 border border-purple-300"
                          : "bg-blue-100 text-blue-800 border border-blue-300"
                      }`}
                    >
                      {user.role === "admin" ? "👑 Quản trị" : "👤 Người dùng"}
                    </span>
                  </td>

                  <td className="px-6 py-4">
                    {new Date(user.createdAt).toLocaleDateString("vi-VN")}
                  </td>

                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(user)}
                        className="bg-yellow-500 text-white px-4 py-2 rounded-lg hover:bg-yellow-600 transition shadow"
                      >
                        ✏️ Sửa
                      </button>

                      <button
                        onClick={() => handleDelete(user)}
                        disabled={user.role === "admin"}
                        className="bg-red-500 disabled:bg-gray-300 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg hover:bg-red-600 transition shadow"
                      >
                        🗑️ Xóa
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {users.length === 0 && (
          <div className="text-center py-12 text-gray-600">
            Không có người dùng nào.
          </div>
        )}
      </div>

      {/* Modal sửa user */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl">
            <div className="bg-purple-600 text-white p-6 rounded-t-2xl">
              <h2 className="text-2xl font-bold">Chỉnh sửa người dùng</h2>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="text-sm">Họ và tên</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full border px-3 py-2 rounded-lg"
                  required
                />
              </div>

              <div>
                <label className="text-sm">Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full border px-3 py-2 rounded-lg"
                  required
                />
              </div>

              <div>
                <label className="text-sm">Vai trò</label>
                <select
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  className="w-full border px-3 py-2 rounded-lg"
                >
                  <option value="user">👤 Người dùng</option>
                  <option value="admin">👑 Quản trị</option>
                </select>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-purple-600 text-white py-3 rounded-lg"
                >
                  💾 Lưu thay đổi
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowEditModal(false);
                    setEditingUser(null);
                  }}
                  className="flex-1 bg-gray-200 py-3 rounded-lg"
                >
                  ✕ Hủy
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUsers;
