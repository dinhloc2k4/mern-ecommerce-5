const Product = require("../models/Product");

// ======================================================================
//  GET ALL PRODUCTS
// ======================================================================
exports.getAllProducts = async (req, res) => {
  try {
    const {
      search,
      category,
      brand,
      price,
      sort,
      page = 1,
      limit = 12,
    } = req.query;

    const pageNum = Number(page) || 1;
    const limitNum = Number(limit) || 12;

    let query = { isActive: true };

    // Search by name
    if (search) query.name = { $regex: search, $options: "i" };

    // Filter by category
    const mongoose = require("mongoose");
    const Category = require("../models/Category");

    if (category) {
      if (mongoose.Types.ObjectId.isValid(category)) {
        // Nếu FE gửi categoryId → OK
        query.category = category;
      } else {
        // Nếu FE gửi slug (vd: laptop, dien-thoai)
        const cat = await Category.findOne({ slug: category });
        if (!cat) {
          return res.json({ products: [], total: 0 });
        }
        query.category = cat._id;
      }
    }

    // Filter by brand
    if (brand) query.brand = brand;

    // Price filter
    if (price) {
      switch (price) {
        case "duoi-2tr":
          query.price = { $lt: 2000000 };
          break;
        case "2-5tr":
          query.price = { $gte: 2000000, $lte: 5000000 };
          break;
        case "5-10tr":
          query.price = { $gte: 5000000, $lte: 10000000 };
          break;
        case "tren-10tr":
          query.price = { $gt: 10000000 };
          break;
      }
    }

    // Sort options
    let sortQuery = { createdAt: -1 }; // default newest
    if (sort === "price-asc") sortQuery = { price: 1 };
    if (sort === "price-desc") sortQuery = { price: -1 };
    if (sort === "best-seller") sortQuery = { sold: -1 };
    if (sort === "newest") sortQuery = { createdAt: -1 };

    // Query products
    const products = await Product.find(query)
      .populate("category", "name slug icon")
      .populate("brand", "name slug logo")
      .sort(sortQuery)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum);

    const count = await Product.countDocuments(query);

    res.json({
      products,
      totalPages: Math.ceil(count / limitNum),
      currentPage: pageNum,
      total: count,
    });
  } catch (error) {
    console.error("❌ GET ALL PRODUCTS ERROR:", error);
    res.status(500).json({ message: error.message });
  }
};

// ======================================================================
//  GET PRODUCT BY ID
// ======================================================================
exports.getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate("category", "name slug icon description")
      .populate("brand", "name slug logo description");

    if (!product) return res.status(404).json({ message: "Product not found" });

    res.json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ======================================================================
//  GET PRODUCT BY SLUG
// ======================================================================
exports.getProductBySlug = async (req, res) => {
  try {
    const { categorySlug, productSlug } = req.params;

    const product = await Product.findOne({
      slug: productSlug,
    })
      .populate("category", "name slug icon")
      .populate("brand", "name slug logo");

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ======================================================================
//  GET RELATED PRODUCTS
// ======================================================================
exports.getRelatedProducts = async (req, res) => {
  try {
    const product = await Product.findById(req.params.productId);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    const related = await Product.find({
      category: product.category,
      _id: { $ne: product._id },
    })
      .limit(10)
      .populate("brand", "name logo slug");

    res.json(related);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ======================================================================
//  CREATE PRODUCT
// ======================================================================
exports.createProduct = async (req, res) => {
  try {
    const product = await Product.create(req.body);
    await product.populate("category brand");
    res.status(201).json(product);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// ======================================================================
//  UPDATE PRODUCT
// ======================================================================
exports.updateProduct = async (req, res) => {
  try {
    const updated = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate("category brand");

    if (!updated) return res.status(404).json({ message: "Product not found" });

    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// ======================================================================
//  DELETE PRODUCT
// ======================================================================
exports.deleteProduct = async (req, res) => {
  try {
    const removed = await Product.findByIdAndDelete(req.params.id);

    if (!removed) return res.status(404).json({ message: "Product not found" });

    res.json({ message: "Product removed successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ======================================================================
//  TOP SELLING PRODUCTS
// ======================================================================
exports.getTopSellingProducts = async (req, res) => {
  try {
    const products = await Product.find({ isActive: true })
      .sort({ sold: -1 })
      .limit(10);

    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ======================================================================
//  BEST SELLERS
// ======================================================================
exports.getBestSellers = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 8;

    const products = await Product.find({
      isActive: true,
      stock: { $gt: 0 },
    })
      .populate("category", "name slug icon")
      .populate("brand", "name slug logo")
      .sort({ sold: -1 })
      .limit(limit);

    if (products.length < limit) {
      const remainingCount = limit - products.length;
      const productIds = products.map((p) => p._id);

      const newProducts = await Product.find({
        isActive: true,
        _id: { $nin: productIds },
      })
        .populate("category", "name slug icon")
        .populate("brand", "name slug logo")
        .sort({ createdAt: -1 })
        .limit(remainingCount);

      return res.json([...products, ...newProducts]);
    }

    res.json(products);
  } catch (error) {
    console.error("❌ GET BEST SELLERS ERROR:", error);
    res.status(500).json({ message: error.message });
  }
};
