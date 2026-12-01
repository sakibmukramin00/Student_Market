
import Product from "../models/Product.js";
import slugify from "slugify";
import { asyncHandler } from "../utils/asyncHandler.js";

// ================= IMAGE URL =================

function getUploadedImageUrls(req) {
  return (req.files || []).map((file) => {
    return `${req.protocol}://${req.get("host")}/uploads/products/${file.filename}`;
  });
}

// ================= LIST PRODUCTS =================

export const listProducts = asyncHandler(async (req, res) => {
  const {
    q,
    category,
    condition,
    location,
    minPrice,
    maxPrice,
    page = 1,
    limit = 12
  } = req.query;

  const filter = { status: "Available" };

  if (q) filter.$text = { $search: q };
  if (category) filter.category = category;
  if (condition) filter.condition = condition;
  if (location) filter.location = new RegExp(location, "i");

  if (minPrice || maxPrice) {
    filter.price = {
      $gte: Number(minPrice || 0),
      ...(maxPrice ? { $lte: Number(maxPrice) } : {})
    };
  }

  const p = Math.max(1, Number(page));
  const l = Math.min(50, Math.max(1, Number(limit)));

  const [items, total] = await Promise.all([
    Product.find(filter)
      .populate("seller", "fullName university profileImage")
      .populate("category", "name")
      .sort({ createdAt: -1 })
      .skip((p - 1) * l)
      .limit(l),

    Product.countDocuments(filter)
  ]);

  res.json({
    items,
    page: p,
    pages: Math.ceil(total / l),
    total
  });
});

// ================= SELLER MY PRODUCTS =================

export const getMyProducts = asyncHandler(async (req, res) => {
  const products = await Product.find({
    seller: req.user._id
  })
    .populate("category", "name")
    .populate("seller", "fullName university")
    .sort({ createdAt: -1 });

  res.json({
    total: products.length,
    products
  });
});

// ================= GET SINGLE PRODUCT =================

export const getProduct = asyncHandler(async (req, res) => {
  const p = await Product.findByIdAndUpdate(
    req.params.id,
    { $inc: { views: 1 } },
    { new: true }
  )
    .populate("seller", "fullName university")
    .populate("category", "name");

  if (!p) {
    return res.status(404).json({
      message: "Product not found"
    });
  }

  res.json(p);
});

// ================= CREATE PRODUCT =================

export const createProduct = asyncHandler(async (req, res) => {
  const images = getUploadedImageUrls(req);

  const stock = Number(req.body.stock);
  const price = Number(req.body.price);

  if (!req.body.productName?.trim()) {
    return res.status(400).json({
      message: "Product name is required"
    });
  }

  if (!req.body.category) {
    return res.status(400).json({
      message: "Category is required"
    });
  }

  if (!Number.isFinite(price) || price < 0) {
    return res.status(400).json({
      message: "Valid product price is required"
    });
  }

  if (
    req.body.stock === undefined ||
    req.body.stock === "" ||
    !Number.isInteger(stock) ||
    stock < 1
  ) {
    return res.status(400).json({
      message: "Valid quantity is required. Minimum quantity is 1"
    });
  }

  if (images.length === 0) {
    return res.status(400).json({
      message: "At least one product image is required"
    });
  }

  const data = {
    productName: req.body.productName,
    description: req.body.description,
    category: req.body.category,
    price,
    stock,
    condition: req.body.condition,
    location: req.body.location || "Dhaka",
    seller: req.user._id,
    images,
    status: "Available",
    slug: `${slugify(req.body.productName, {
      lower: true,
      strict: true
    })}-${Date.now()}`
  };

  const p = await Product.create(data);

  res.status(201).json({
    message: "Product created successfully",
    product: p
  });
});

// ================= UPDATE PRODUCT =================

export const updateProduct = asyncHandler(async (req, res) => {
  const p = await Product.findById(req.params.id);

  if (!p) {
    return res.status(404).json({
      message: "Product not found"
    });
  }

  if (
    String(p.seller) !== String(req.user._id) &&
    req.user.role !== "admin"
  ) {
    return res.status(403).json({
      message: "Forbidden"
    });
  }

  if (req.body.stock !== undefined) {
    const stock = Number(req.body.stock);

    if (
      req.body.stock === "" ||
      !Number.isInteger(stock) ||
      stock < 0
    ) {
      return res.status(400).json({
        message: "Valid stock quantity is required"
      });
    }

    p.stock = stock;

    if (stock === 0) {
      p.status = "Sold";
    } else if (p.status === "Sold") {
      p.status = "Available";
    }
  }

  if (req.body.price !== undefined) {
    const price = Number(req.body.price);

    if (!Number.isFinite(price) || price < 0) {
      return res.status(400).json({
        message: "Valid price is required"
      });
    }

    p.price = price;
  }

  const allowedFields = [
    "productName",
    "description",
    "category",
    "condition",
    "location"
  ];

  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      p[field] = req.body[field];
    }
  });

  if (req.body.productName) {
    p.slug = `${slugify(req.body.productName, {
      lower: true,
      strict: true
    })}-${Date.now()}`;
  }

  const newImages = getUploadedImageUrls(req);

  if (newImages.length > 0) {
    p.images = [...p.images, ...newImages];
  }

  await p.save();

  res.json({
    message: "Product updated successfully",
    product: p
  });
});

// ================= DELETE PRODUCT =================

export const deleteProduct = asyncHandler(async (req, res) => {
  const p = await Product.findById(req.params.id);

  if (!p) {
    return res.status(404).json({
      message: "Product not found"
    });
  }

  if (
    String(p.seller) !== String(req.user._id) &&
    req.user.role !== "admin"
  ) {
    return res.status(403).json({
      message: "Forbidden"
    });
  }

  await p.deleteOne();

  res.json({
    message: "Product deleted successfully"
  });
});
