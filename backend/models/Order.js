const mongoose = require("mongoose");

const orderProductSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    // ✅ THÊM SNAPSHOT FIELDS - Lưu thông tin tại thời điểm đặt hàng
    productName: { type: String },
    productImage: { type: String },
    productBrandName: { type: String },

    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
    price: {
      type: Number,
      required: true,
    },
    color: {
      type: String,
    },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    products: [orderProductSchema],

    shippingAddress: {
      fullName: { type: String, required: true },
      phone: { type: String, required: true },
      street: { type: String, required: true },
      ward: { type: String },
      district: { type: String, required: true },
      city: { type: String, required: true },
    },

    shippingMethod: {
      type: String,
      enum: ["gojek", "tiet-kiem", "toc-do"],
      default: "tiet-kiem",
      required: true,
    },
    shippingFee: {
      type: Number,
      default: 0,
    },

    paymentMethod: {
      type: String,
      enum: ["cod", "momo"],
      default: "cod",
      required: true,
    },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed"],
      default: "pending",
    },
    momoTransactionId: String,

    subtotal: {
      type: Number,
      required: true,
      min: 0,
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },

    status: {
      type: String,
      enum: ["pending", "processing", "shipped", "delivered", "cancelled"],
      default: "pending",
    },

    notes: String,

    // ✅ FLAG để kiểm tra đã review chưa
    hasReviewed: {
      type: Boolean,
      default: false,
    },

    deliveredAt: Date,
    cancelledAt: Date,
  },
  {
    timestamps: true,
  }
);

orderSchema.methods.calculateShippingFee = function () {
  const fees = {
    gojek: 30000,
    "tiet-kiem": 15000,
    "toc-do": 50000,
  };
  return fees[this.shippingMethod] || 15000;
};

orderSchema.pre("save", function (next) {
  if (this.isModified("shippingMethod")) {
    this.shippingFee = this.calculateShippingFee();
    this.totalAmount = this.subtotal + this.shippingFee;
  }
  next();
});

module.exports = mongoose.model("Order", orderSchema);
