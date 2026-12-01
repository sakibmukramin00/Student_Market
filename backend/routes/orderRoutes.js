
import { Router } from "express";

import {
  createOrder,
  myOrders,
  sellerOrders,
  allOrders,
  updateOrderStatus
} from "../controllers/orderController.js";

import {
  protect,
  adminOnly
} from "../middleware/auth.js";

const r = Router();

// Customer Order তৈরি করবে
r.post("/", protect, createOrder);

// Customer নিজের Order দেখবে
r.get("/my-orders", protect, myOrders);

// Seller নিজের Order দেখবে
r.get("/seller/my-orders", protect, sellerOrders);

// Admin সব Order দেখবে
r.get("/admin/all", protect, adminOnly, allOrders);

// Admin Order Status পরিবর্তন করবে
r.put("/admin/:id/status", protect, adminOnly, updateOrderStatus);

export default r;
