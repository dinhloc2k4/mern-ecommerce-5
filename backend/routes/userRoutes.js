const express = require("express");
const router = express.Router();
const {
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
  getMyProfile,
  updateMyProfile,
} = require("../controllers/userController");
const { protect, admin } = require("../middleware/authMiddleware");

// User profile routes (PHẢI ĐẶT TRƯỚC /:id)
router.get("/profile/me", protect, getMyProfile);
router.put("/profile/me", protect, updateMyProfile);
router.post("/favorites", protect, toggleFavorite);
router.get("/favorites", protect, getFavorites);

// Admin routes
router.get("/", protect, admin, getUsers);

router
  .route("/:id")
  .get(protect, admin, getUserById)
  .put(protect, admin, updateUser)
  .delete(protect, admin, deleteUser);

module.exports = router;
