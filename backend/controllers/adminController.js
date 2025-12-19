const Order = require("../models/Order");
const Product = require("../models/Product");
const User = require("../models/User");
const Contact = require("../models/Contact");
const Review = require("../models/Review");

// ==================== Admin Dashboard Stats ====================
exports.getDashboardStats = async (req, res) => {
  try {
    // Sản phẩm
    const totalProducts = await Product.countDocuments();
    const activeProducts = await Product.countDocuments({ isActive: true });
    const lowStockProducts = await Product.countDocuments({
      stock: { $lte: 10 },
      isActive: true,
    });
    const outOfStockProducts = await Product.countDocuments({
      stock: 0,
      isActive: true,
    });

    // Đơn hàng
    const totalOrders = await Order.countDocuments();
    const pendingOrders = await Order.countDocuments({ status: "pending" });
    const processingOrders = await Order.countDocuments({
      status: "processing",
    });
    const shippedOrders = await Order.countDocuments({ status: "shipped" });
    const deliveredOrders = await Order.countDocuments({ status: "delivered" });
    const cancelledOrders = await Order.countDocuments({ status: "cancelled" });

    // Doanh thu
    const revenueData = await Order.aggregate([
      { $match: { status: "delivered" } },
      { $group: { _id: null, totalRevenue: { $sum: "$totalAmount" } } },
    ]);
    const totalRevenue = revenueData[0]?.totalRevenue || 0;

    const startOfMonth = new Date(
      new Date().getFullYear(),
      new Date().getMonth(),
      1
    );
    const monthRevenueData = await Order.aggregate([
      { $match: { status: "delivered", createdAt: { $gte: startOfMonth } } },
      { $group: { _id: null, monthRevenue: { $sum: "$totalAmount" } } },
    ]);
    const monthRevenue = monthRevenueData[0]?.monthRevenue || 0;

    // Người dùng
    const totalUsers = await User.countDocuments();
    const adminUsers = await User.countDocuments({ role: "admin" });
    const regularUsers = await User.countDocuments({ role: "user" });
    const newUsersThisMonth = await User.countDocuments({
      createdAt: { $gte: startOfMonth },
    });

    // Đánh giá
    const totalReviews = await Review.countDocuments();
    const pendingReviews = await Review.countDocuments({ status: "pending" });
    const approvedReviews = await Review.countDocuments({ status: "approved" });
    const rejectedReviews = await Review.countDocuments({ status: "rejected" });

    // Liên hệ
    const totalContacts = await Contact.countDocuments();
    const newContacts = await Contact.countDocuments({ status: "new" });
    const inProgressContacts = await Contact.countDocuments({
      status: "in-progress",
    });
    const resolvedContacts = await Contact.countDocuments({
      status: "resolved",
    });

    // Top 5 sản phẩm bán chạy
    const topSellingProducts = await Product.find({ isActive: true })
      .sort({ sold: -1 })
      .limit(5)
      .select("name sold price image")
      .populate("brand", "name");

    // 5 đơn hàng gần đây
    const recentOrders = await Order.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate("user", "name email")
      .select("_id totalAmount status createdAt");

    // Doanh thu 7 ngày gần đây
    const last7Days = new Date();
    last7Days.setDate(last7Days.getDate() - 7);

    const dailyRevenue = await Order.aggregate([
      { $match: { status: "delivered", createdAt: { $gte: last7Days } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          revenue: { $sum: "$totalAmount" },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.json({
      products: {
        total: totalProducts,
        active: activeProducts,
        lowStock: lowStockProducts,
        outOfStock: outOfStockProducts,
      },
      orders: {
        total: totalOrders,
        pending: pendingOrders,
        processing: processingOrders,
        shipped: shippedOrders,
        delivered: deliveredOrders,
        cancelled: cancelledOrders,
      },
      revenue: {
        total: totalRevenue,
        thisMonth: monthRevenue,
        daily: dailyRevenue,
      },
      users: {
        total: totalUsers,
        admin: adminUsers,
        regular: regularUsers,
        newThisMonth: newUsersThisMonth,
      },
      reviews: {
        total: totalReviews,
        pending: pendingReviews,
        approved: approvedReviews,
        rejected: rejectedReviews,
      },
      contacts: {
        total: totalContacts,
        new: newContacts,
        inProgress: inProgressContacts,
        resolved: resolvedContacts,
      },
      topSellingProducts,
      recentOrders,
    });
  } catch (error) {
    console.error("❌ Error getting dashboard stats:", error);
    res.status(500).json({ message: error.message });
  }
};

// ==================== Quản lý Users ====================
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password");
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ==================== Quản lý Orders ====================
exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find().populate("user", "name email");
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ==================== Quản lý Products ====================
exports.getAllProducts = async (req, res) => {
  try {
    const products = await Product.find().populate("brand", "name");
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ==================== Quản lý Contacts ====================
exports.getAllContacts = async (req, res) => {
  try {
    const contacts = await Contact.find();
    res.json(contacts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ==================== Quản lý Reviews ====================
exports.getAllReviews = async (req, res) => {
  try {
    const reviews = await Review.find()
      .populate("user", "name")
      .populate("product", "name");
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
