const mongoose = require("mongoose");

const productColorSchema = new mongoose.Schema({
  color: { type: String, required: true },
  quantity: { type: Number, required: true, min: 0, default: 0 },
  images: [{ type: String }],
});

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please add a product name"],
      trim: true,
    },
    slug: { type: String, required: true, unique: true, lowercase: true },
    categorySlug: { type: String, required: true, lowercase: true },
    description: { type: String, required: [true, "Please add a description"] },
    price: { type: Number, required: [true, "Please add a price"], min: 0 },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "Please add a category"],
    },
    brand: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Brand",
      required: [true, "Please add a brand"],
    },
    colors: [productColorSchema],
    stock: { type: Number, default: 0 },
    image: { type: String }, // fallback image
    sold: { type: Number, default: 0 },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    numReviews: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Pre-save hook
productSchema.pre("save", async function (next) {
  // Generate slug from product name
  if (this.isModified("name")) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^\w\s-]/g, "")
      .replace(/\s+/g, "-");
  }

  // Calculate total stock from colors
  if (this.colors && this.colors.length > 0) {
    this.stock = this.colors.reduce(
      (total, color) => total + (color.quantity || 0),
      0
    );
  }

  // Set fallback image from first color
  if (!this.image && this.colors && this.colors.length > 0) {
    const firstColorWithImage = this.colors.find(
      (c) => c.images && c.images.length > 0
    );
    if (firstColorWithImage) {
      this.image = firstColorWithImage.images[0];
    }
  }

  // Populate categorySlug from Category collection
  if (this.isModified("category") || !this.categorySlug) {
    const Category = mongoose.model("Category");
    const categoryDoc = await Category.findById(this.category);
    if (categoryDoc) {
      this.categorySlug =
        categoryDoc.slug ||
        categoryDoc.name
          .toLowerCase()
          .replace(/[^\w\s-]/g, "")
          .replace(/\s+/g, "-");
    }
  }

  next();
});

module.exports = mongoose.model("Product", productSchema);
