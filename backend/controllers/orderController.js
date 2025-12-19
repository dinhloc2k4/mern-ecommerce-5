const Order = require("../models/Order");
const Product = require("../models/Product");

// ======================================================
// 1. TẠO ĐƠN HÀNG
// ======================================================
exports.createOrder = async (req, res) => {
  try {
    const { products, shippingAddress, shippingMethod, paymentMethod, notes } =
      req.body;

    if (!products || products.length === 0) {
      return res
        .status(400)
        .json({ message: "Không có sản phẩm trong đơn hàng" });
    }

    if (
      !shippingAddress ||
      !shippingAddress.fullName ||
      !shippingAddress.phone ||
      !shippingAddress.street ||
      !shippingAddress.district ||
      !shippingAddress.city
    ) {
      return res
        .status(400)
        .json({ message: "Vui lòng nhập đầy đủ thông tin giao hàng" });
    }

    let subtotal = 0;
    const orderProducts = [];

    for (let item of products) {
      const product = await Product.findById(item.product).populate(
        "brand",
        "name"
      );

      if (!product) {
        return res.status(404).json({
          message: `Không tìm thấy sản phẩm với ID: ${item.product}`,
        });
      }

      if (product.stock < item.quantity) {
        return res.status(400).json({
          message: `Sản phẩm "${product.name}" chỉ còn ${product.stock} trong kho`,
        });
      }

      subtotal += product.price * item.quantity;

      // ✅ LƯU SNAPSHOT - Lấy ảnh đầu tiên từ màu được chọn hoặc màu đầu tiên
      let productImage = product.image || "/placeholder-product.png";

      if (item.color && product.colors && product.colors.length > 0) {
        const selectedColor = product.colors.find((c) => c.name === item.color);
        if (
          selectedColor &&
          selectedColor.images &&
          selectedColor.images.length > 0
        ) {
          productImage = selectedColor.images[0];
        } else if (
          product.colors[0].images &&
          product.colors[0].images.length > 0
        ) {
          productImage = product.colors[0].images[0];
        }
      } else if (
        product.colors &&
        product.colors.length > 0 &&
        product.colors[0].images &&
        product.colors[0].images.length > 0
      ) {
        productImage = product.colors[0].images[0];
      }

      orderProducts.push({
        product: product._id,
        quantity: item.quantity,
        price: product.price,
        color: item.color || "",
        // ✅ THÊM SNAPSHOT FIELDS
        productName: product.name,
        productImage: productImage,
        productBrandName: product.brand ? product.brand.name : "",
      });
    }

    const shippingFees = {
      gojek: 30000,
      "tiet-kiem": 15000,
      "toc-do": 50000,
    };

    const shippingFee = shippingFees[shippingMethod] || 15000;
    const totalAmount = subtotal + shippingFee;

    const order = await Order.create({
      user: req.user._id,
      products: orderProducts,
      subtotal,
      shippingFee,
      totalAmount,
      shippingAddress,
      shippingMethod,
      paymentMethod,
      notes: notes || "",
      paymentStatus: "pending",
    });

    // Cập nhật stock và sold
    for (let item of products) {
      const product = await Product.findById(item.product);
      if (product) {
        product.stock -= item.quantity;
        product.sold = (product.sold || 0) + item.quantity;
        await product.save();
      }
    }

    console.log("✅ Order created:", order._id);

    res.status(201).json({
      success: true,
      message: "Đặt hàng thành công!",
      order,
    });
  } catch (error) {
    console.error("❌ LỖI TẠO ĐƠN HÀNG:", error.message);
    res.status(400).json({ message: error.message });
  }
};

// ======================================================
// 2. GET /api/orders/myorders - ĐƠN HÀNG USER
// ======================================================
exports.getMyOrders = async (req, res) => {
  try {
    console.log("🔍 getMyOrders called for user:", req.user?._id);

    if (!req.user || !req.user._id) {
      return res.status(401).json({
        message: "Người dùng chưa xác thực",
      });
    }

    const orders = await Order.find({ user: req.user._id })
      .populate({
        path: "products.product",
        select: "name image price colors brand",
        populate: { path: "brand", select: "name" },
      })
      .sort({ createdAt: -1 });

    console.log(`✅ Found ${orders.length} orders for user ${req.user._id}`);

    res.json(orders);
  } catch (error) {
    console.error("❌ LỖI GET MY ORDERS:", error);
    console.error("Error stack:", error.stack);
    res.status(500).json({
      message: "Lỗi Server khi lấy đơn hàng của tôi",
      error: error.message,
    });
  }
};

// ======================================================
// 3. GET /api/orders/:id - LẤY ĐƠN HÀNG CHI TIẾT
// ======================================================
exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate("user", "name email")
      .populate({
        path: "products.product",
        select: "name image price colors brand",
        populate: { path: "brand", select: "name" },
      });

    if (!order) {
      return res.status(404).json({ message: "Không tìm thấy đơn hàng" });
    }

    if (
      order.user._id.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res
        .status(401)
        .json({ message: "Không có quyền truy cập đơn hàng này" });
    }

    res.json(order);
  } catch (error) {
    console.error("❌ LỖI GET ORDER BY ID:", error);
    res.status(500).json({ message: "Lỗi Server khi lấy đơn hàng" });
  }
};

// ======================================================
// 4. GET /api/orders/admin/all - ADMIN LẤY TẤT CẢ ĐƠN HÀNG
// ======================================================
exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find({})
      .populate("user", "id name email")
      .populate({
        path: "products.product",
        select: "name image price colors brand",
        populate: { path: "brand", select: "name" },
      })
      .sort({ createdAt: -1 });

    console.log(`✅ Admin fetched ${orders.length} orders`);
    res.json(orders);
  } catch (error) {
    console.error("❌ LỖI GET ALL ORDERS:", error);
    res.status(500).json({ message: "Lỗi Server khi lấy tất cả đơn hàng" });
  }
};

// ======================================================
// 5. UPDATE TRẠNG THÁI ĐƠN HÀNG
// ======================================================
exports.updateOrderStatus = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order)
      return res.status(404).json({ message: "Không tìm thấy đơn hàng" });

    order.status = req.body.status || order.status;

    if (order.status === "delivered" && !order.deliveredAt) {
      order.deliveredAt = Date.now();
    }

    const updated = await order.save();

    console.log(`✅ Order ${order._id} status updated to:`, order.status);
    res.json(updated);
  } catch (error) {
    console.error("❌ LỖI UPDATE ORDER STATUS:", error);
    res
      .status(500)
      .json({ message: "Lỗi Server khi cập nhật trạng thái đơn hàng" });
  }
};

// ======================================================
// 6. ĐÁNH DẤU ĐÃ REVIEW
// ======================================================
exports.markOrderAsReviewed = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order)
      return res.status(404).json({ message: "Không tìm thấy đơn hàng" });

    if (order.user.toString() !== req.user._id.toString()) {
      return res
        .status(401)
        .json({ message: "Bạn không có quyền đánh dấu đơn hàng này" });
    }

    order.hasReviewed = true;
    const updated = await order.save();

    console.log(`✅ Order ${order._id} marked as reviewed`);
    res.json(updated);
  } catch (error) {
    console.error("❌ LỖI MARK AS REVIEWED:", error);
    res.status(500).json({ message: "Lỗi Server khi đánh dấu đã đánh giá" });
  }
};
