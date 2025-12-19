import React, { useState, useEffect } from "react";
import {
  productAPI,
  categoryAPI,
  brandAPI,
} from "../../components/services/api";
import { uploadImage } from "../../components/services/upload";
import { useToast } from "../../context/ToastContext";
import { useConfirm } from "../../components/common/ConfirmModal";
import Loading from "../../components/common/Loading";

const slugify = (text) =>
  text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]+/g, "");

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const { success, error, warning, info } = useToast();
  const { confirm } = useConfirm();

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    category: "",
    brand: "",
    colors: [],
    slug: "",
    categorySlug: "",
  });

  const commonColors = [
    "vàng",
    "đen",
    "trắng",
    "xanh",
    "đỏ",
    "cam",
    "tím",
    "hồng",
    "nâu",
    "xám",
  ];

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [productsRes, categoriesRes, brandsRes] = await Promise.all([
        productAPI.getAll({}),
        categoryAPI.getAll(),
        brandAPI.getAll(),
      ]);
      setProducts(productsRes.data.products || []);
      setCategories(categoriesRes.data || []);
      setBrands(brandsRes.data || []);
      setLoading(false);
    } catch (err) {
      error("❌ Không thể tải dữ liệu!");
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "price") {
      if (value === "" || /^\d*\.?\d*$/.test(value))
        setFormData({ ...formData, [name]: value });
    } else if (name === "category") {
      const cat = categories.find((c) => c._id === value);
      setFormData({
        ...formData,
        category: value,
        categorySlug: cat ? slugify(cat.name) : "",
      });
    } else if (name === "name") {
      setFormData({ ...formData, name: value, slug: slugify(value) });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const addColor = () =>
    setFormData({
      ...formData,
      colors: [...formData.colors, { color: "", quantity: 0, images: [] }],
    });

  const removeColor = (idx) => {
    const newColors = [...formData.colors];
    newColors.splice(idx, 1);
    setFormData({ ...formData, colors: newColors });
  };

  const handleColorChange = (idx, field, value) => {
    const newColors = [...formData.colors];
    newColors[idx][field] = value;
    setFormData({ ...formData, colors: newColors });
  };

  const validateForm = () => {
    if (!formData.name.trim())
      return warning("⚠️ Tên sản phẩm không được để trống!");
    if (!formData.category) return warning("⚠️ Vui lòng chọn danh mục!");
    if (!formData.brand) return warning("⚠️ Vui lòng chọn thương hiệu!");
    if (!formData.price || parseFloat(formData.price) <= 0)
      return warning("⚠️ Giá sản phẩm phải lớn hơn 0!");
    if (formData.colors.length === 0)
      return warning("⚠️ Vui lòng thêm ít nhất 1 màu!");

    for (let c of formData.colors) {
      if (!c.color.trim()) return warning("⚠️ Tên màu không được để trống!");
      if (c.quantity <= 0)
        return warning(`⚠️ Số lượng cho màu ${c.color} phải > 0!`);
      if (!c.images || c.images.length === 0)
        return warning(`⚠️ Vui lòng thêm ít nhất 1 ảnh cho màu ${c.color}!`);
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      const totalStock = formData.colors.reduce(
        (sum, c) => sum + parseInt(c.quantity),
        0
      );

      const submitData = {
        ...formData,
        price: parseFloat(formData.price),
        stock: totalStock,
      };

      if (editingProduct) {
        await productAPI.update(editingProduct._id, submitData);
        success("✅ Cập nhật sản phẩm thành công!");
      } else {
        await productAPI.create(submitData);
        success("✅ Thêm sản phẩm thành công!");
      }

      setShowForm(false);
      setEditingProduct(null);
      setFormData({
        name: "",
        description: "",
        price: "",
        category: "",
        brand: "",
        colors: [],
        slug: "",
        categorySlug: "",
      });

      fetchData();
    } catch (err) {
      error(err.response?.data?.message || "❌ Thao tác thất bại!");
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description,
      price: product.price.toString(),
      category: product.category?._id || product.category || "",
      brand: product.brand?._id || product.brand || "",
      colors:
        product.colors?.map((c) => ({
          color: c.color,
          quantity: c.quantity,
          images: c.images || [],
        })) || [],
      slug: product.slug || slugify(product.name),
      categorySlug: product.category ? slugify(product.category.name) : "",
    });

    setShowForm(true);
    info("✏️ Đang chỉnh sửa sản phẩm...");
  };

  const handleDelete = async (product) => {
    const confirmed = await confirm({
      title: "Xóa sản phẩm",
      message: `Bạn có chắc muốn xóa "${product.name}"?`,
      confirmText: "Xóa",
      cancelText: "Hủy",
      type: "danger",
    });
    if (!confirmed) return;

    try {
      await productAPI.delete(product._id);
      success("🗑️ Đã xóa sản phẩm!");
      fetchData();
    } catch (err) {
      error(err.response?.data?.message || "❌ Xóa thất bại!");
    }
  };

  if (loading) return <Loading />;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-bold">Quản Lý Sản Phẩm</h1>

        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition font-semibold shadow-lg"
          >
            + Thêm Sản Phẩm
          </button>
        )}
      </div>

      {/* FORM THÊM / SỬA */}
      {showForm && (
        <div className="bg-white rounded-lg shadow-md p-6 mb-8 border-l-4 border-blue-600">
          <h2 className="text-2xl font-bold mb-6">
            {editingProduct ? "✏️ Chỉnh sửa sản phẩm" : "➕ Thêm sản phẩm mới"}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Tên – Danh mục – Thương hiệu – Giá */}
            <div className="grid md:grid-cols-2 gap-4">
              {/* Tên */}
              <div>
                <label className="block mb-2 font-medium text-gray-700">
                  Tên sản phẩm *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border rounded-md"
                  placeholder="Nhập tên sản phẩm"
                  required
                />
              </div>

              {/* Danh mục */}
              <div>
                <label className="block mb-2 font-medium text-gray-700">
                  Danh mục *
                </label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border rounded-md"
                  required
                >
                  <option value="">Chọn danh mục</option>
                  {categories.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Thương hiệu */}
              <div>
                <label className="block mb-2 font-medium text-gray-700">
                  Thương hiệu *
                </label>
                <select
                  name="brand"
                  value={formData.brand}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border rounded-md"
                  required
                >
                  <option value="">Chọn thương hiệu</option>
                  {brands.map((b) => (
                    <option key={b._id} value={b._id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Giá */}
              <div>
                <label className="block mb-2 font-medium text-gray-700">
                  Giá (VNĐ) *
                </label>
                <input
                  type="text"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border rounded-md"
                  placeholder="0"
                  required
                />
              </div>
            </div>

            {/* Mô tả */}
            <div>
              <label className="block mb-2 font-medium text-gray-700">
                Mô tả *
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows="3"
                className="w-full px-3 py-2 border rounded-md"
                placeholder="Nhập mô tả sản phẩm"
                required
              />
            </div>

            {/* Màu sắc */}
            <div>
              <label className="block mb-2 font-medium text-gray-700">
                Màu sắc & Hình ảnh *
              </label>

              {formData.colors.map((c, idx) => (
                <div
                  key={idx}
                  className="p-3 border rounded-md mb-4 flex flex-col md:flex-row gap-3 items-center"
                >
                  {/* Tên màu */}
                  <input
                    type="text"
                    value={c.color}
                    list={`color-options-${idx}`}
                    onChange={(e) =>
                      handleColorChange(idx, "color", e.target.value)
                    }
                    className="w-32 px-2 py-1 border rounded-md"
                    placeholder="Màu"
                  />
                  <datalist id={`color-options-${idx}`}>
                    {commonColors.map((color) => (
                      <option key={color} value={color} />
                    ))}
                  </datalist>

                  {/* Số lượng */}
                  <input
                    type="number"
                    min="0"
                    value={c.quantity}
                    onChange={(e) =>
                      handleColorChange(idx, "quantity", e.target.value)
                    }
                    className="w-24 px-2 py-1 border rounded-md"
                    placeholder="SL"
                  />

                  {/* Upload ảnh */}
                  <input
                    type="file"
                    multiple
                    onChange={async (e) => {
                      const files = Array.from(e.target.files);
                      const uploaded = [];

                      for (let f of files) {
                        const url = await uploadImage(f);
                        uploaded.push(url);
                      }

                      const newColors = [...formData.colors];
                      newColors[idx].images = [
                        ...(newColors[idx].images || []),
                        ...uploaded,
                      ];

                      setFormData({ ...formData, colors: newColors });
                    }}
                  />

                  {/* Preview ảnh */}
                  <div className="flex gap-2 flex-wrap">
                    {c.images?.map((img, i) => (
                      <img
                        key={i}
                        src={img}
                        alt={c.color}
                        className="w-16 h-16 object-cover border rounded"
                      />
                    ))}
                  </div>

                  {/* Preview màu */}
                  <div
                    style={{
                      backgroundColor: c.color,
                      width: 24,
                      height: 24,
                      borderRadius: "50%",
                      border: "1px solid #ccc",
                    }}
                  ></div>

                  <button
                    type="button"
                    onClick={() => removeColor(idx)}
                    className="text-red-500 text-xl"
                  >
                    ✕
                  </button>
                </div>
              ))}

              <button
                type="button"
                onClick={addColor}
                className="bg-gray-200 px-3 py-1 rounded-md"
              >
                + Thêm màu
              </button>
            </div>

            {/* BUTTON */}
            <div className="flex gap-4 pt-4">
              <button
                type="submit"
                className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition font-semibold"
              >
                {editingProduct ? "💾 Lưu thay đổi" : "➕ Thêm sản phẩm"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingProduct(null);
                  setFormData({
                    name: "",
                    description: "",
                    price: "",
                    category: "",
                    brand: "",
                    colors: [],
                    slug: "",
                    categorySlug: "",
                  });
                }}
                className="flex-1 bg-gray-300 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-400 transition"
              >
                ✕ Hủy
              </button>
            </div>
          </form>
        </div>
      )}

      {/* BẢNG SẢN PHẨM */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-blue-600 text-white">
              <tr>
                <th className="px-6 py-4">Tên sản phẩm</th>
                <th className="px-6 py-4">Thương hiệu</th>
                <th className="px-6 py-4">Danh mục</th>
                <th className="px-6 py-4">Giá</th>
                <th className="px-6 py-4">Tồn kho</th>
                <th className="px-6 py-4">Màu sắc</th>
                <th className="px-6 py-4">Hành động</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-200">
              {products.map((p) => (
                <tr key={p._id} className="hover:bg-gray-50 transition">
                  <td className="px-6 py-4">{p.name}</td>
                  <td className="px-6 py-4">{p.brand?.name || "N/A"}</td>
                  <td className="px-6 py-4">{p.category?.name || "N/A"}</td>
                  <td className="px-6 py-4">
                    {p.price.toLocaleString("vi-VN")}₫
                  </td>
                  <td className="px-6 py-4">{p.stock}</td>

                  <td className="px-6 py-4">
                    {p.colors?.map((c, i) => (
                      <div key={i} className="flex items-center gap-2 mb-1">
                        <div
                          style={{ backgroundColor: c.color }}
                          className="w-5 h-5 rounded-full border"
                        />
                        <span>{c.quantity}</span>
                      </div>
                    ))}
                  </td>

                  <td className="px-6 py-4 flex gap-2">
                    <button
                      onClick={() => handleEdit(p)}
                      className="bg-yellow-500 text-white px-4 py-2 rounded-lg hover:bg-yellow-600"
                    >
                      ✏️ Sửa
                    </button>

                    <button
                      onClick={() => handleDelete(p)}
                      className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600"
                    >
                      🗑️ Xóa
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {products.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              Không có sản phẩm nào.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminProducts;
