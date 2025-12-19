const express = require("express");
const router = express.Router();
const {
  createContact,
  getMyContacts,
  getContactById,
  getAllContacts,
  updateContactStatus,
  respondToContact,
  deleteContact,
  getContactStats,
} = require("../controllers/contactController");
const { protect, admin } = require("../middleware/authMiddleware");

// Public route
router.post("/", createContact);

// Protected routes
router.get("/my-contacts", protect, getMyContacts);
router.get("/:id", protect, getContactById);

// Admin routes
router.get("/admin/all", protect, admin, getAllContacts);
router.get("/admin/stats", protect, admin, getContactStats);
router.put("/:id/status", protect, admin, updateContactStatus);
router.post("/:id/respond", protect, admin, respondToContact);
router.delete("/:id", protect, admin, deleteContact);

module.exports = router;
