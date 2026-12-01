
import User from "../models/User.js";
import Product from "../models/Product.js";
import Order from "../models/Order.js";
import Report from "../models/Report.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// Dashboard Statistics
export const dashboardStats = asyncHandler(async (req, res) => {
  const [users, products, orders, reports, pendingOrders] =
    await Promise.all([
      User.countDocuments({ role: "student" }),
      Product.countDocuments(),
      Order.countDocuments(),
      Report.countDocuments(),
      Order.countDocuments({ orderStatus: "Pending" })
    ]);

  res.json({
    users,
    products,
    orders,
    reports,
    pendingOrders
  });
});

// All Products
export const adminProducts = asyncHandler(async (req, res) => {
  const products = await Product.find()
    .populate("seller", "fullName email")
    .populate("category", "name")
    .sort({ createdAt: -1 });

  res.json(products);
});

// Delete Product
export const adminDeleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    return res.status(404).json({ message: "Product not found" });
  }

  await product.deleteOne();

  res.json({ message: "Product deleted successfully" });
});

// All Users
export const adminUsers = asyncHandler(async (req, res) => {
  const users = await User.find({ role: "student" })
    .select("-password")
    .sort({ createdAt: -1 });

  res.json(users);
});

// Block / Unblock User
export const toggleUserBlock = asyncHandler(async (req, res) => {
  const user = await User.findOne({
    _id: req.params.id,
    role: "student"
  });

  if (!user) {
    return res.status(404).json({ message: "Student not found" });
  }

  user.isBlocked = !user.isBlocked;
  await user.save();

  res.json({
    message: user.isBlocked ? "User blocked" : "User unblocked",
    isBlocked: user.isBlocked
  });
});

// All Orders
export const adminOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find()
    .populate("buyer", "fullName email")
    .populate("seller", "fullName email")
    .sort({ createdAt: -1 });

  res.json(orders);
});

// Update Order Status
export const updateOrderStatus = asyncHandler(async (req, res) => {
  const allowed = [
    "Pending",
    "Confirmed",
    "Shipped",
    "Delivered",
    "Cancelled"
  ];

  const { orderStatus } = req.body;

  if (!allowed.includes(orderStatus)) {
    return res.status(400).json({ message: "Invalid order status" });
  }

  const order = await Order.findByIdAndUpdate(
    req.params.id,
    { orderStatus },
    { new: true, runValidators: true }
  );

  if (!order) {
    return res.status(404).json({ message: "Order not found" });
  }

  res.json(order);
});

// All Reports
export const adminReports = asyncHandler(async (req, res) => {
  const reports = await Report.find()
    .populate("reporter", "fullName email")
    .populate("product")
    .sort({ createdAt: -1 });

  res.json(reports);
});
