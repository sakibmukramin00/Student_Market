
import { Router } from "express";

import {
  listProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  getMyProducts
} from "../controllers/productController.js";

import { protect } from "../middleware/auth.js";
import upload from "../middleware/upload.js";

const r = Router();

r.get("/", listProducts);

// Seller নিজের Product দেখবে
r.get("/my-products", protect, getMyProducts);

r.get("/:id", getProduct);

r.post("/", protect, upload.array("images", 5), createProduct);

r.put("/:id", protect, upload.array("images", 5), updateProduct);

r.delete("/:id", protect, deleteProduct);

export default r;
