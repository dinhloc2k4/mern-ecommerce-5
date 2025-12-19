import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";
import { orderAPI } from "../components/services/api";
import { formatVND } from "../utils/formatCurrency";

const InputGroup = ({
  label,
  name,
  value,
  onChange,
  placeholder,
  required,
  error,
  type = "text",
}) => (
  <div>
    <label className="block text-sm font-medium mb-1">
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    <input
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      required={required}
      className={`w-full px-3 py-2 border rounded-lg focus:ring-2 ${
        error
          ? "border-red-500 focus:ring-red-500"
          : "border-gray-300 focus:ring-blue-500"
      }`}
    />
    {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
  </div>
);

const Checkout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { cartItems, getCartTotal, clearCart } = useCart();
  const { success, error, info } = useToast();

  const [loading, setLoading] = useState(false);
  const [buyNowItem, setBuyNowItem] = useState(null);
  const [validationError, setValidationError] = useState({});

  const params = new URLSearchParams(location.search);
  const productId = params.get("product");
  const buyNow = params.get("buyNow") === "true";

  const [shippingAddress, setShippingAddress] = useState({
    fullName: "",
    phone: "",
    street: "",
    ward: "",
    district: "",
    city: "",
    postalCode: "",
  });
  const [shippingMethod, setShippingMethod] = useState("tiet-kiem");
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [notes, setNotes] = useState("");

  const shippingFees = { gojek: 30000, "tiet-kiem": 15000, "toc-do": 50000 };

  // Load Buy Now product
  useEffect(() => {
    if (buyNow && productId) {
      const loadProduct = async () => {
        try {
          const res = await fetch(
            `http://localhost:5000/api/products/id/${productId}`
          );
          if (!res.ok) throw new Error("Không thể tải sản phẩm");
          const data = await res.json();
          setBuyNowItem({
            _id: data._id,
            name: data.name,
            price: data.price,
            image: data.image || "https://via.placeholder.com/150",
            selectedColor: data.colors?.[0]?.color || "",
            quantity: 1,
            brandName: data.brand?.name || "",
          });
        } catch {
          error("Không thể tải sản phẩm");
        }
      };
      loadProduct();
    }
  }, [buyNow, productId]);

  useEffect(() => {
    if (!buyNow && cartItems.length === 0) navigate("/cart");
  }, [cartItems, buyNow, navigate]);

  const handleChange = (e) => {
    setShippingAddress({ ...shippingAddress, [e.target.name]: e.target.value });
    setValidationError({ ...validationError, [e.target.name]: "" });
  };

  const validateShippingAddress = () => {
    const errors = {};
    let isValid = true;
    const requiredFields = {
      fullName: "Họ và tên",
      phone: "Số điện thoại",
      street: "Địa chỉ",
      district: "Quận/Huyện",
      city: "Tỉnh/Thành phố",
    };
    for (const key in requiredFields) {
      if (!shippingAddress[key]?.trim()) {
        errors[key] = `${requiredFields[key]} không được để trống.`;
        isValid = false;
      }
    }
    if (shippingAddress.phone && !/^\d{10,11}$/.test(shippingAddress.phone)) {
      errors.phone = "Số điện thoại không hợp lệ (10–11 số)";
      isValid = false;
    }
    setValidationError(errors);
    return isValid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateShippingAddress()) {
      error("Vui lòng nhập đầy đủ thông tin.");
      return;
    }
    setLoading(true);
    info("⏳ Đang xử lý đơn hàng...");

    try {
      const items = buyNow
        ? [
            {
              product: buyNowItem._id,
              quantity: 1,
              color: buyNowItem.selectedColor,
            },
          ]
        : cartItems.map((i) => ({
            product: i._id,
            quantity: i.quantity,
            color: i.selectedColor || i.color || "",
          }));

      await orderAPI.create({
        products: items,
        shippingAddress,
        shippingMethod,
        paymentMethod,
        notes,
      });
      if (!buyNow) clearCart();
      success("🎉 Đặt hàng thành công!");
      setTimeout(() => navigate("/orders"), 1200);
    } catch {
      error("❌ Đặt hàng thất bại.");
    } finally {
      setLoading(false);
    }
  };

  const getSubtotal = () => (buyNow ? buyNowItem?.price || 0 : getCartTotal());
  const itemsToShow = buyNow ? (buyNowItem ? [buyNowItem] : []) : cartItems;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-6xl">
        <h1 className="text-3xl font-bold mb-6">Thanh toán</h1>
        <div className="grid lg:grid-cols-3 gap-6">
          {/* LEFT FORM */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-xl font-bold mb-4">📦 Thông tin giao hàng</h2>
              <form id="shipping-form" className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <InputGroup
                    label="Họ và tên"
                    name="fullName"
                    required
                    value={shippingAddress.fullName}
                    onChange={handleChange}
                    error={validationError.fullName}
                    placeholder="Nguyễn Văn A"
                  />
                  <InputGroup
                    label="Số điện thoại"
                    name="phone"
                    required
                    type="tel"
                    value={shippingAddress.phone}
                    onChange={handleChange}
                    error={validationError.phone}
                    placeholder="0123456789"
                  />
                </div>
                <InputGroup
                  label="Địa chỉ (Số nhà, đường)"
                  name="street"
                  required
                  value={shippingAddress.street}
                  onChange={handleChange}
                  error={validationError.street}
                  placeholder="123 Nguyễn Văn Linh"
                />
                <div className="grid md:grid-cols-3 gap-4">
                  <InputGroup
                    label="Phường/Xã"
                    name="ward"
                    value={shippingAddress.ward}
                    onChange={handleChange}
                    error={validationError.ward}
                    placeholder="Phường 1"
                  />
                  <InputGroup
                    label="Quận/Huyện"
                    name="district"
                    required
                    value={shippingAddress.district}
                    onChange={handleChange}
                    error={validationError.district}
                    placeholder="Quận 1"
                  />
                  <InputGroup
                    label="Tỉnh/Thành phố"
                    name="city"
                    required
                    value={shippingAddress.city}
                    onChange={handleChange}
                    error={validationError.city}
                    placeholder="TP. HCM"
                  />
                </div>
                <textarea
                  name="notes"
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ghi chú thêm..."
                  className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </form>
            </div>

            {/* Shipping & Payment */}
            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-xl font-bold mb-4">
                🚚 Phương thức vận chuyển
              </h2>
              {["gojek", "tiet-kiem", "toc-do"].map((type) => (
                <label
                  key={type}
                  className="flex items-center gap-3 p-3 border rounded-lg mb-2 cursor-pointer hover:bg-gray-50"
                >
                  <input
                    type="radio"
                    name="shippingMethod"
                    value={type}
                    checked={shippingMethod === type}
                    onChange={(e) => setShippingMethod(e.target.value)}
                  />
                  <div className="flex-1 font-semibold">
                    {type === "gojek" && "GoJek - Giao nhanh"}
                    {type === "tiet-kiem" && "Giao tiết kiệm"}
                    {type === "toc-do" && "Giao tốc độ"}
                  </div>
                  <div className="font-bold text-blue-600">
                    {formatVND(shippingFees[type])}
                  </div>
                </label>
              ))}
            </div>

            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-xl font-bold mb-4">💳 Thanh toán</h2>
              <label className="flex gap-3 p-3 border rounded-lg mb-2 cursor-pointer">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="cod"
                  checked={paymentMethod === "cod"}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                />
                <div>Thanh toán khi nhận hàng (COD)</div>
              </label>
              <label className="flex gap-3 p-3 border rounded-lg cursor-pointer">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="momo"
                  checked={paymentMethod === "momo"}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                />
                <div>Thanh toán qua MoMo</div>
              </label>
            </div>

            <button
              onClick={handleSubmit}
              disabled={loading}
              className="w-full bg-red-600 text-white py-4 rounded-lg text-lg font-semibold hover:bg-red-700 transition disabled:bg-gray-400"
            >
              {loading ? "⏳ Đang xử lý..." : "✅ Đặt hàng"}
            </button>
          </div>

          {/* RIGHT SUMMARY */}
          <div className="bg-white p-6 rounded-lg shadow sticky top-4 h-fit">
            <h2 className="text-xl font-bold mb-4">Đơn hàng của bạn</h2>
            <div className="max-h-60 overflow-y-auto space-y-3 mb-4">
              {itemsToShow.map((item) => (
                <div key={item._id} className="flex gap-3 text-sm">
                  <img
                    src={item.image || "https://via.placeholder.com/80"}
                    className="w-16 h-16 rounded object-cover"
                  />
                  <div className="flex-1">
                    <p className="font-semibold">{item.name}</p>
                    {item.brandName && (
                      <p className="text-gray-500 text-xs">
                        Hãng: {item.brandName}
                      </p>
                    )}
                    {item.selectedColor && (
                      <p className="text-gray-500 text-xs">
                        Màu: {item.selectedColor}
                      </p>
                    )}
                    <p className="text-gray-600">SL: {item.quantity}</p>
                  </div>
                  <p className="font-semibold text-red-600">
                    {formatVND(item.price * item.quantity)}
                  </p>
                </div>
              ))}
            </div>

            <div className="border-t pt-4 space-y-2">
              <div className="flex justify-between">
                <span>Tạm tính</span>
                <span className="font-semibold">
                  {formatVND(getSubtotal())}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Phí vận chuyển</span>
                <span className="font-semibold text-blue-600">
                  {formatVND(shippingFees[shippingMethod])}
                </span>
              </div>
              <div className="flex justify-between text-xl font-bold border-t pt-2">
                <span>Tổng cộng</span>
                <span className="text-red-600">
                  {formatVND(getSubtotal() + shippingFees[shippingMethod])}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
