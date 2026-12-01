
import { Router } from "express";
import {
  dashboardStats,
  adminProducts,
  adminDeleteProduct,
  adminUsers,
  toggleUserBlock,
  adminOrders,
  updateOrderStatus,
  adminReports
} from "../controllers/adminController.js";

import { protect, adminOnly } from "../middleware/auth.js";

const r = Router();

// Dashboard Statistics
r.get("/stats", protect, adminOnly, dashboardStats);

// Product Management
r.get("/products", protect, adminOnly, adminProducts);
r.delete("/products/:id", protect, adminOnly, adminDeleteProduct);

// User Management
r.get("/users", protect, adminOnly, adminUsers);
r.patch("/users/:id/block", protect, adminOnly, toggleUserBlock);

// Order Management
r.get("/orders", protect, adminOnly, adminOrders);
r.patch("/orders/:id/status", protect, adminOnly, updateOrderStatus);

// Report Management
r.get("/reports", protect, adminOnly, adminReports);

export default r;
