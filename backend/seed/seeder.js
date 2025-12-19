const mongoose = require("mongoose");
const dotenv = require("dotenv");
const User = require("../models/User");
const Category = require("../models/Category");
const Brand = require("../models/Brand");
const connectDB = require("../config/db");

dotenv.config();
connectDB();

const seedData = async () => {
  try {
    // Check if admin exists
    const adminExists = await User.findOne({ email: "admin@example.com" });

    if (!adminExists) {
      await User.create({
        name: "Admin User",
        email: "admin@example.com",
        password: "admin123",
        role: "admin",
      });
      console.log("✅ Admin user created");
    } else {
      console.log("ℹ️  Admin already exists");
    }

    // Clear and seed categories
    await Category.deleteMany({});
    const categories = await Category.insertMany([
      {
        name: "Điện thoại",
        slug: "dien-thoai",
        description: "Điện thoại thông minh các hãng",
        icon: "📱",
      },
      {
        name: "Laptop",
        slug: "laptop",
        description: "Laptop cho mọi nhu cầu",
        icon: "💻",
      },
      {
        name: "Tablet",
        slug: "tablet",
        description: "Máy tính bảng",
        icon: "📱",
      },
      {
        name: "Phụ kiện di động",
        slug: "phu-kien-di-dong",
        description: "Phụ kiện cho điện thoại",
        icon: "🔌",
      },
      {
        name: "Phụ kiện Laptop & PC",
        slug: "phu-kien-laptop-pc",
        description: "Phụ kiện máy tính",
        icon: "⌨️",
      },
      {
        name: "Thiết bị âm thanh",
        slug: "thiet-bi-am-thanh",
        description: "Tai nghe, loa, âm thanh",
        icon: "🎧",
      },
      {
        name: "Phụ kiện Gaming",
        slug: "phu-kien-gaming",
        description: "Gaming gear",
        icon: "🎮",
      },
      {
        name: "Đồng hồ thông minh",
        slug: "dong-ho-thong-minh",
        description: "Smartwatch",
        icon: "⌚",
      },
    ]);
    console.log("✅ Categories seeded");

    // Clear and seed brands
    await Brand.deleteMany({});
    const brands = await Brand.insertMany([
      {
        name: "Apple",
        slug: "apple",

        description: "Think Different",
      },
      {
        name: "Samsung",
        slug: "samsung",

        description: "Inspire the World",
      },
      {
        name: "Xiaomi",
        slug: "xiaomi",

        description: "Innovation for Everyone",
      },
      {
        name: "OPPO",
        slug: "oppo",

        description: "Camera Phone",
      },
      {
        name: "Vivo",
        slug: "vivo",

        description: "Camera & Music",
      },
      {
        name: "Realme",
        slug: "realme",

        description: "Dare to Leap",
      },
      {
        name: "Dell",
        slug: "dell",

        description: "Technology Solutions",
      },
      {
        name: "HP",
        slug: "hp",

        description: "Tech Takes You Forward",
      },
      {
        name: "Lenovo",
        slug: "lenovo",

        description: "Smarter Technology",
      },
      {
        name: "Asus",
        slug: "asus",

        description: "Inspire Innovation",
      },
      {
        name: "Acer",
        slug: "acer",

        description: "Explore Beyond Limits",
      },
      {
        name: "MSI",
        slug: "msi",
        description: "True Gaming",
      },
      { name: "Sony", slug: "sony", country: "Japan", description: "Be Moved" },
      {
        name: "JBL",
        slug: "jbl",

        description: "Sound That Inspires",
      },
      {
        name: "Logitech",
        slug: "logitech",

        description: "Design for People",
      },
      {
        name: "Razer",
        slug: "razer",

        description: "For Gamers By Gamers",
      },
      {
        name: "SteelSeries",
        slug: "steelseries",

        description: "Pro Gaming Gear",
      },
      {
        name: "Huawei",
        slug: "huawei",

        description: "Make It Possible",
      },
      {
        name: "Microsoft",
        slug: "microsoft",

        description: "Empowering Technology",
      },
      {
        name: "Google",
        slug: "google",

        description: "Helpful Innovation",
      },
    ]);
    console.log("✅ Brands seeded");

    console.log(" Admin Email: admin@example.com");
    console.log(" Password: admin123\n");

    process.exit();
  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  }
};

seedData();
