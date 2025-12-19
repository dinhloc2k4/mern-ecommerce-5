const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please add a category name"],
      unique: true,
      trim: true,
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
    },
    description: {
      type: String,
      required: [true, "Please add a description"],
    },
    icon: {
      type: String,
      default: "📦",
    },
    image: {
      type: String,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Helper function to convert Vietnamese to slug
const vietnameseToSlug = (str) => {
  // Remove Vietnamese accents
  str = str.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  // Replace đ/Đ
  str = str.replace(/đ/g, "d").replace(/Đ/g, "D");
  // Convert to lowercase and replace spaces with hyphens
  str = str
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
  return str;
};

// Generate slug before saving
categorySchema.pre("save", function (next) {
  if (this.isModified("name") || !this.slug) {
    this.slug = vietnameseToSlug(this.name);
  }
  next();
});

module.exports = mongoose.model("Category", categorySchema);
