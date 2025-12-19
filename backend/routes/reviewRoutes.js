const express = require("express");
const router = express.Router();
const {
  createReview,
  getProductReviews,
  getProductRatingStats,
  updateReview,
  deleteReview,
  updateReviewStatus,
  getAllReviews,
  checkUserPurchase,
} = require("../controllers/reviewController");
const { protect, admin } = require("../middleware/authMiddleware");
// ----------------------------------------------------------------------
// Public routes — ĐẶT ROUTE DÀI LÊN TRÊN
router.get("/product/:productId/has-purchased", protect, checkUserPurchase);
router.get("/product/:productId/stats", getProductRatingStats);
// ----------------------------------------------------------------------
// Route chung đặt CUỐI
router.get("/product/:productId", getProductReviews);
// ----------------------------------------------------------------------
// Protected routes
router.post("/", protect, createReview);
router.put("/:id", protect, updateReview);
router.delete("/:id", protect, deleteReview);
// ----------------------------------------------------------------------
// Admin routes
router.get("/admin/all", protect, admin, getAllReviews);
router.put("/:id/status", protect, admin, updateReviewStatus);

module.exports = router;
