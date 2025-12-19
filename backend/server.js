const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const connectDB = require("./config/db");
const { errorHandler } = require("./middleware/errorMiddleware");

// Routes
const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/productRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const brandRoutes = require("./routes/brandRoutes");
const orderRoutes = require("./routes/orderRoutes");
const userRoutes = require("./routes/userRoutes");
const path = require("path");
const adminRoutes = require("./routes/adminRoutes");
dotenv.config();
connectDB();

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/brands", brandRoutes); // MỚI
app.use("/api/orders", orderRoutes);
app.use("/api/users", userRoutes);
app.use("/api/admin", adminRoutes);
// serve uploads statically
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/api/reviews", require("./routes/reviewRoutes"));
app.use("/api/contacts", require("./routes/contactRoutes"));

// mount upload routes
const uploadRoutes = require("./routes/uploadRoutes");
app.use("/api/uploads", uploadRoutes);
// Health check
app.get("/", (req, res) => {
  res.json({ message: "Tech Store API is running..." });
});

// Error Handler
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
