const Review = require("../models/Review");
const Product = require("../models/Product");
const Order = require("../models/Order");
const mongoose = require("mongoose");

// @desc    Tạo đánh giá mới
// @route   POST /api/reviews
// @access  Private
exports.createReview = async (req, res) => {
  try {
    const { product, rating, comment, images } = req.body;

    // Kiểm tra xem đã đánh giá chưa
    const existingReview = await Review.findOne({
      product,
      user: req.user._id,
    });

    if (existingReview) {
      return res
        .status(400)
        .json({ message: "Bạn đã đánh giá sản phẩm này rồi" });
    }

    // ✅ FIX: Sửa field từ "orderItems.product" -> "products.product"
    const hasOrdered = await Order.findOne({
      user: req.user._id,
      "products.product": product,
      status: "delivered",
    });

    const review = await Review.create({
      product,
      user: req.user._id,
      rating,
      comment,
      images: images || [],
      isVerifiedPurchase: !!hasOrdered,
    });

    // Cập nhật rating trung bình của sản phẩm
    await updateProductRating(product);

    const populatedReview = await Review.findById(review._id).populate(
      "user",
      "name email"
    );

    res.status(201).json(populatedReview);
  } catch (error) {
    console.error("❌ CREATE REVIEW ERROR:", error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Lấy danh sách đánh giá của sản phẩm
// @route   GET /api/reviews/product/:productId
// @access  Public
exports.getProductReviews = async (req, res) => {
  try {
    const { productId } = req.params;
    const { status = "approved", page = 1, limit = 10, rating } = req.query;

    const query = { product: productId };

    if (status) {
      query.status = status;
    }

    if (rating) {
      query.rating = parseInt(rating);
    }

    const reviews = await Review.find(query)
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const count = await Review.countDocuments(query);

    res.json({
      reviews,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      total: count,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Lấy thống kê rating của sản phẩm
// @route   GET /api/reviews/product/:productId/stats
// @access  Public
exports.getProductRatingStats = async (req, res) => {
  try {
    const { productId } = req.params;

    // Validate ObjectId trước khi query
    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ message: "Invalid product ID" });
    }

    const stats = await Review.aggregate([
      {
        $match: {
          product: new mongoose.Types.ObjectId(productId),
          status: "approved",
        },
      },
      {
        $group: {
          _id: "$rating",
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: -1 } },
    ]);

    const totalReviews = await Review.countDocuments({
      product: productId,
      status: "approved",
    });

    // Tính trung bình rating
    const avg = await Review.aggregate([
      {
        $match: {
          product: new mongoose.Types.ObjectId(productId),
          status: "approved",
        },
      },
      {
        $group: {
          _id: null,
          average: { $avg: "$rating" },
        },
      },
    ]);

    res.json({
      stats,
      totalReviews,
      averageRating: avg[0]?.average || 0,
    });
  } catch (error) {
    console.error("Rating Stats Error:", error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Cập nhật đánh giá
// @route   PUT /api/reviews/:id
// @access  Private
exports.updateReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({ message: "Không tìm thấy đánh giá" });
    }

    if (review.user.toString() !== req.user._id.toString()) {
      return res
        .status(403)
        .json({ message: "Không có quyền sửa đánh giá này" });
    }

    const { rating, comment, images } = req.body;

    review.rating = rating || review.rating;
    review.comment = comment || review.comment;
    review.images = images || review.images;
    review.status = "pending"; // Reset về pending khi sửa

    await review.save();
    await updateProductRating(review.product);

    res.json(review);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Check if user purchased product
// @route   GET /api/reviews/product/:productId/has-purchased
// @access  Private
exports.checkUserPurchase = async (req, res) => {
  try {
    const { productId } = req.params;

    // ✅ FIX: Sửa field từ "orderItems.product" -> "products.product"
    const hasPurchased = await Order.findOne({
      user: req.user._id,
      "products.product": productId,
      status: "delivered",
    });

    res.json({ purchased: !!hasPurchased });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Xóa đánh giá
// @route   DELETE /api/reviews/:id
// @access  Private
exports.deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({ message: "Không tìm thấy đánh giá" });
    }

    if (
      review.user.toString() !== req.user._id.toString() &&
      !req.user.isAdmin
    ) {
      return res
        .status(403)
        .json({ message: "Không có quyền xóa đánh giá này" });
    }

    const productId = review.product;
    await review.deleteOne();
    await updateProductRating(productId);

    res.json({ message: "Đã xóa đánh giá" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Admin: Duyệt/từ chối đánh giá
// @route   PUT /api/reviews/:id/status
// @access  Private/Admin
exports.updateReviewStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({ message: "Không tìm thấy đánh giá" });
    }

    review.status = status;
    await review.save();

    // ✅ Cập nhật rating sau khi duyệt
    await updateProductRating(review.product);

    res.json(review);
  } catch (error) {
    console.error("❌ UPDATE REVIEW STATUS ERROR:", error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Admin: Lấy tất cả đánh giá
// @route   GET /api/reviews/admin/all
// @access  Private/Admin
exports.getAllReviews = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;

    const query = {};
    if (status) {
      query.status = status;
    }

    // ✅ FIX: Populate đầy đủ thông tin product (bao gồm colors.images)
    const reviews = await Review.find(query)
      .populate("user", "name email")
      .populate({
        path: "product",
        select: "name image colors images",
      })
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const count = await Review.countDocuments(query);

    res.json({
      reviews,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      total: count,
    });
  } catch (error) {
    console.error("❌ GET ALL REVIEWS ERROR:", error);
    res.status(500).json({ message: error.message });
  }
};

// ✅ FIX: Sửa mongoose.Types.ObjectId (không có "new")
async function updateProductRating(productId) {
  try {
    const result = await Review.aggregate([
      {
        $match: {
          product: new mongoose.Types.ObjectId(productId),
          status: "approved",
        },
      },
      {
        $group: {
          _id: null,
          avgRating: { $avg: "$rating" },
          numReviews: { $sum: 1 },
        },
      },
    ]);

    const product = await Product.findById(productId);

    if (product) {
      if (result.length > 0) {
        product.rating = result[0].avgRating;
        product.numReviews = result[0].numReviews;
      } else {
        product.rating = 0;
        product.numReviews = 0;
      }
      await product.save();
    }
  } catch (error) {
    console.error("❌ UPDATE PRODUCT RATING ERROR:", error);
  }
}
