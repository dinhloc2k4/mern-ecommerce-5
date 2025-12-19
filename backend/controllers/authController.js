const jwt = require("jsonwebtoken");
const User = require("../models/User");

// ✅ Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || "30d",
  });
};

// ======================================================
// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
// ======================================================
exports.register = async (req, res) => {
  try {
    const { name, email, password, phone, address } = req.body;

    // Validate input
    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Vui lòng nhập đầy đủ thông tin",
      });
    }

    // Check if user exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({
        message: "Email đã được sử dụng",
      });
    }

    // Create user
    const user = await User.create({
      name,
      email,
      password,
      phone,
      address,
      role: "user", // Mặc định là user
    });

    if (user) {
      console.log("✅ New user registered:", user.email);

      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        avatar: user.avatar,
        token: generateToken(user._id),
      });
    }
  } catch (error) {
    console.error("❌ Register error:", error);
    res.status(400).json({
      message: error.message || "Đăng ký thất bại",
    });
  }
};

// ======================================================
// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
// ======================================================
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        message: "Vui lòng nhập email và mật khẩu",
      });
    }

    // ✅ QUAN TRỌNG: Phải dùng .select("+password")
    // vì schema có select: false
    const user = await User.findOne({ email }).select("+password");

    if (!user) {
      return res.status(401).json({
        message: "Email hoặc mật khẩu không đúng",
      });
    }

    // Check password
    const isMatch = await user.matchPassword(password);

    if (!isMatch) {
      return res.status(401).json({
        message: "Email hoặc mật khẩu không đúng",
      });
    }

    // ✅ Login success
    console.log("✅ User logged in:", user.email, "| Role:", user.role);

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      avatar: user.avatar,
      address: user.address,
      token: generateToken(user._id),
    });
  } catch (error) {
    console.error("❌ Login error:", error);
    res.status(500).json({
      message: "Đăng nhập thất bại",
    });
  }
};

// ======================================================
// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
// ======================================================
exports.getMe = async (req, res) => {
  try {
    // ✅ FIX: Dùng req.user._id thay vì req.user.id
    // Vì MongoDB ObjectId field là _id (có underscore)
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        message: "Không tìm thấy người dùng",
      });
    }

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      avatar: user.avatar,
      address: user.address,
      createdAt: user.createdAt,
    });
  } catch (error) {
    console.error("❌ GetMe error:", error);
    res.status(500).json({
      message: "Lỗi server",
    });
  }
};

// ======================================================
// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
// ======================================================
exports.updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        message: "Không tìm thấy người dùng",
      });
    }

    // Update fields
    user.name = req.body.name || user.name;
    user.phone = req.body.phone || user.phone;
    user.avatar = req.body.avatar || user.avatar;

    if (req.body.address) {
      user.address = {
        street: req.body.address.street || user.address?.street,
        ward: req.body.address.ward || user.address?.ward,
        district: req.body.address.district || user.address?.district,
        city: req.body.address.city || user.address?.city,
        postalCode: req.body.address.postalCode || user.address?.postalCode,
      };
    }

    // Update password if provided
    if (req.body.password) {
      user.password = req.body.password; // Pre-save hook will hash it
    }

    const updatedUser = await user.save();

    console.log("✅ Profile updated for:", updatedUser.email);

    res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      phone: updatedUser.phone,
      role: updatedUser.role,
      avatar: updatedUser.avatar,
      address: updatedUser.address,
    });
  } catch (error) {
    console.error("❌ Update profile error:", error);
    res.status(400).json({
      message: error.message || "Cập nhật thất bại",
    });
  }
};
