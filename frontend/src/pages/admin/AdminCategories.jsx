import React, { useState, useEffect } from "react";
import { categoryAPI } from "../../components/services/api";
import { useToast } from "../../context/ToastContext";
import { useConfirm } from "../../components/common/ConfirmModal";
import Loading from "../../components/common/Loading";

const AdminCategories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    icon: "📦",
    subcategories: "",
  });

  const { success, error, info } = useToast();
  const { confirm } = useConfirm();

  const iconOptions = [
    "📦",
    "📱",
    "💻",
    "👕",
    "📚",
    "🏠",
    "⚽",
    "💄",
    "🎮",
    "🎧",
    "📷",
    "⌚",
    "🍔",
    "🚗",
    "✈️",
  ];

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const { data } = await categoryAPI.getAll();
      setCategories(data || []);
      setLoading(false);
    } catch (err) {
      error("Không thể tải danh sách danh mục");
      setLoading(false);
    }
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
      const submitData = {
        ...formData,
        subcategories: formData.subcategories
          ? formData.subcategories
              .split(",")
              .map((s) => s.trim())
              .filter((s) => s)
          : [],
      };

      if (editingCategory) {
        await categoryAPI.update(editingCategory._id, submitData);
        success("✅ Cập nhật danh mục thành công!");
      } else {
        await categoryAPI.create(submitData);
        success("✅ Thêm danh mục mới thành công!");
      }

      setShowForm(false);
      setEditingCategory(null);
      resetForm();
      fetchCategories();
    } catch (err) {
      error(err.response?.data?.message || "Thao tác thất bại");
    }
  };

  const handleEdit = (category) => {
    setEditingCategory(category);
    setFormData({
      name: category.name,
      description: category.description,
      icon: category.icon || "📦",
      subcategories: category.subcategories
        ? category.subcategories.join(", ")
        : "",
    });
    setShowForm(true);
    info("📝 Đang chỉnh sửa danh mục...");
  };

  const handleDelete = async (category) => {
    const confirmed = await confirm({
      title: "Xóa Danh Mục",
      message: `Bạn có chắc muốn xóa danh mục "${category.name}"? Tất cả sản phẩm thuộc danh mục này sẽ bị ảnh hưởng.`,
      confirmText: "Xóa",
      cancelText: "Hủy",
      type: "danger",
    });

    if (confirmed) {
      try {
        await categoryAPI.delete(category._id);
        success("🗑️ Xóa danh mục thành công!");
        fetchCategories();
      } catch (err) {
        error(err.response?.data?.message || "Xóa thất bại");
      }
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      icon: "📦",
      subcategories: "",
    });
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingCategory(null);
    resetForm();
  };

  if (loading) return <Loading />;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-bold">Quản lý danh mục</h1>
        {!showForm && (
          <button
            onClick={() => {
              setShowForm(true);
              info("📝 Thêm danh mục mới");
            }}
            className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition font-semibold shadow-lg hover:shadow-xl"
          >
            + Thêm danh mục
          </button>
        )}
      </div>

      {/* Form danh mục */}
      {showForm && (
        <div className="bg-white rounded-lg shadow-md p-6 mb-8 border-l-4 border-green-600">
          <h2 className="text-2xl font-bold mb-6">
            {editingCategory ? "✏️ Chỉnh sửa danh mục" : "➕ Thêm danh mục mới"}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tên danh mục *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500"
                  required
                  placeholder="Nhập tên danh mục"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Biểu tượng *
                </label>
                <select
                  name="icon"
                  value={formData.icon}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500"
                  required
                >
                  {iconOptions.map((icon, i) => (
                    <option key={i} value={icon}>
                      {icon} {icon}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Mô tả *
              </label>
              <textarea
                name="description"
                rows="3"
                value={formData.description}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500"
                required
                placeholder="Nhập mô tả danh mục"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Danh mục con (Không bắt buộc)
              </label>
              <textarea
                name="subcategories"
                rows="2"
                value={formData.subcategories}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500"
                placeholder="Ví dụ: Điện thoại, Laptop, Tablet"
              />
              <p className="text-xs text-gray-500 mt-1">
                Ngăn cách nhiều danh mục con bằng dấu phẩy (,)
              </p>
            </div>

            <div className="flex gap-4 pt-4">
              <button
                type="submit"
                className="flex-1 bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition font-semibold shadow-lg"
              >
                {editingCategory ? "💾 Lưu thay đổi" : "➕ Tạo danh mục"}
              </button>

              <button
                type="button"
                onClick={handleCancel}
                className="flex-1 bg-gray-300 text-gray-700 py-3 rounded-lg hover:bg-gray-400 transition font-semibold"
              >
                ✕ Hủy
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Danh sách danh mục */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map((category) => (
          <div
            key={category._id}
            className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition border-t-4 border-green-500"
          >
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-3">
                <span className="text-4xl">{category.icon}</span>
                <h3 className="text-xl font-bold text-gray-800">
                  {category.name}
                </h3>
              </div>
              <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">
                Đang hoạt động
              </span>
            </div>

            <p className="text-gray-600 mb-4">{category.description}</p>

            {category.subcategories?.length > 0 && (
              <div className="mb-4">
                <p className="text-sm font-semibold text-gray-700 mb-1">
                  Danh mục con:
                </p>
                <div className="flex flex-wrap gap-2">
                  {category.subcategories.map((sub, i) => (
                    <span
                      key={i}
                      className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full"
                    >
                      {sub}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <p className="text-sm text-gray-500 mb-4">
              📅 Tạo ngày:{" "}
              {new Date(category.createdAt).toLocaleDateString("vi-VN")}
            </p>

            <div className="flex gap-2">
              <button
                onClick={() => handleEdit(category)}
                className="flex-1 bg-yellow-500 text-white py-2 rounded-lg hover:bg-yellow-600 transition font-semibold shadow"
              >
                ✏️ Sửa
              </button>
              <button
                onClick={() => handleDelete(category)}
                className="flex-1 bg-red-500 text-white py-2 rounded-lg hover:bg-red-600 transition font-semibold shadow"
              >
                🗑️ Xóa
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Không có danh mục */}
      {categories.length === 0 && (
        <div className="text-center py-20 bg-white rounded-lg shadow-md">
          <div className="text-6xl mb-4">🏷️</div>
          <h2 className="text-2xl font-bold mb-2">Chưa có danh mục nào</h2>
          <p className="text-gray-600 mb-4">
            Hãy thêm danh mục đầu tiên của bạn!
          </p>

          <button
            onClick={() => setShowForm(true)}
            className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition font-semibold shadow"
          >
            + Thêm danh mục
          </button>
        </div>
      )}
    </div>
  );
};

export default AdminCategories;
