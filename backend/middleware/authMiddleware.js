const jwt = require("jsonwebtoken");
const User = require("../models/User");

// ✅ MIDDLEWARE BẢO VỆ ROUTE - YÊU CẦU ĐĂNG NHẬP
exports.protect = async (req, res, next) => {
  let token;

  // Kiểm tra header Authorization
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    token = req.headers.authorization.split(" ")[1];
  }

  // Kiểm tra token có tồn tại không
  if (!token) {
    return res.status(401).json({
      message: "Không có quyền truy cập, vui lòng đăng nhập",
    });
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // ✅ FIX: Không dùng .select("-password") vì schema đã có select: false
    // Chỉ cần tìm user bình thường, password sẽ tự động bị loại bỏ
    req.user = await User.findById(decoded.id);

    if (!req.user) {
      return res.status(401).json({
        message: "Người dùng không tồn tại",
      });
    }

    console.log(
      "✅ User authenticated:",
      req.user.email,
      "| Role:",
      req.user.role
    );
    next();
  } catch (error) {
    console.error("❌ Auth error:", error.message);

    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({ message: "Token không hợp lệ" });
    }

    if (error.name === "TokenExpiredError") {
      return res
        .status(401)
        .json({ message: "Token đã hết hạn, vui lòng đăng nhập lại" });
    }

    return res.status(401).json({
      message: "Xác thực thất bại, token không hợp lệ",
    });
  }
};

// ✅ MIDDLEWARE KIỂM TRA ADMIN - Dùng field "role"
exports.admin = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    console.log("✅ Admin access granted for:", req.user.email);
    next();
  } else {
    console.log(
      "❌ Admin access denied for:",
      req.user?.email || "unknown",
      "| Role:",
      req.user?.role || "none"
    );
    res.status(403).json({
      message: "Chỉ admin mới có quyền truy cập",
    });
  }
};
