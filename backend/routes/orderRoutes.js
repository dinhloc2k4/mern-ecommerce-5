const express = require("express");
const router = express.Router();
const {
  createOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
  markOrderAsReviewed,
} = require("../controllers/orderController");
const { protect, admin } = require("../middleware/authMiddleware");

// ====================================================
// ✅ QUAN TRỌNG: THỨ TỰ ROUTE
// Các route cụ thể phải đứng TRƯỚC route động /:id
// ====================================================

// 1. User tạo đơn hàng
router.post("/", protect, createOrder);

// 2. User lấy đơn hàng của mình (phải đứng trước /:id)
router.get("/myorders", protect, getMyOrders);

// 3. Admin lấy tất cả đơn hàng (phải đứng trước /:id)
router.get("/admin/all", protect, admin, getAllOrders);

// 4. Admin cập nhật trạng thái đơn hàng
router.put("/:id/status", protect, admin, updateOrderStatus);

// 5. User đánh dấu đã review
router.put("/:id/reviewed", protect, markOrderAsReviewed);

// 6. Lấy chi tiết 1 đơn hàng (phải để CUỐI CÙNG)
router.get("/:id", protect, getOrderById);

module.exports = router;
