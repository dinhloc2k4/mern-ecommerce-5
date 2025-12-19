const express = require("express");
const router = express.Router();

const {
  createProduct,
  updateProduct,
  deleteProduct,
  getAllProducts,
  getProductById,
  getProductBySlug,
  getRelatedProducts,
  getTopSellingProducts,
  getBestSellers,
} = require("../controllers/productController");

// PUBLIC ROUTES
router.get("/", getAllProducts);
router.get("/related/:productId", getRelatedProducts);
router.get("/id/:id", getProductById);
router.get("/top-selling", getTopSellingProducts);
router.get("/best-sellers", getBestSellers);

// SLUG ROUTE MUST BE LAST
router.get("/:categorySlug/:productSlug", getProductBySlug);

// ADMIN
router.post("/", createProduct);
router.put("/id/:id", updateProduct);
router.delete("/id/:id", deleteProduct);

module.exports = router;
