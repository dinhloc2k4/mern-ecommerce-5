const express = require("express");
const router = express.Router();
const {
  getDashboardStats,
  getAllUsers,
  getAllOrders,
  getAllProducts,
  getAllContacts,
  getAllReviews,
} = require("../controllers/adminController");

const { protect, admin } = require("../middleware/authMiddleware");

// ==================== Admin Dashboard ====================
router.get("/stats", protect, admin, getDashboardStats);

// ==================== Quản lý Users ====================
router.get("/users", protect, admin, getAllUsers);

// ==================== Quản lý Orders ====================
router.get("/orders", protect, admin, getAllOrders);

// ==================== Quản lý Products ====================
router.get("/products", protect, admin, getAllProducts);

// ==================== Quản lý Contacts ====================
router.get("/contacts", protect, admin, getAllContacts);

// ==================== Quản lý Reviews ====================
router.get("/reviews", protect, admin, getAllReviews);

module.exports = router;
