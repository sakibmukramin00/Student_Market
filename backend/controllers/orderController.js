
import mongoose from "mongoose";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// ================= SEND LIVE ORDER NOTIFICATION =================

function sendOrderNotification(req, order) {
  const io = req.app.get("io");

  if (!io || !order?.buyer) {
    return;
  }

  io.to(`user:${String(order.buyer)}`).emit(
    "orderStatusUpdated",
    {
      orderId: String(order._id),
      orderStatus: order.orderStatus,
      message: `Your order status is now ${order.orderStatus}`,
      updatedAt: new Date()
    }
  );
}

// ================= CREATE ORDER =================

export const createOrder = asyncHandler(async (req, res) => {
  const {
    productId,
    quantity,
    shippingAddress,
    phone,
    paymentMethod
  } = req.body;

  if (
    !productId ||
    !quantity ||
    typeof shippingAddress !== "string" ||
    !shippingAddress.trim() ||
    typeof phone !== "string" ||
    !phone.trim()
  ) {
    return res.status(400).json({
      message: "সব তথ্য পূরণ করুন"
    });
  }

  if (!mongoose.Types.ObjectId.isValid(productId)) {
    return res.status(400).json({
      message: "Invalid Product ID"
    });
  }

  const qty = Number(quantity);

  if (!Number.isInteger(qty) || qty < 1) {
    return res.status(400).json({
      message: "সঠিক Quantity দিন"
    });
  }

  const allowedPayments = [
    "Cash on Delivery",
    "Manual"
  ];

  const selectedPayment =
    paymentMethod || "Cash on Delivery";

  if (!allowedPayments.includes(selectedPayment)) {
    return res.status(400).json({
      message: "Invalid Payment Method"
    });
  }

  const product = await Product.findById(productId);

  if (!product) {
    return res.status(404).json({
      message: "Product পাওয়া যায়নি"
    });
  }

  if (String(product.seller) === String(req.user._id)) {
    return res.status(400).json({
      message: "নিজের Product নিজে Order করতে পারবেন না"
    });
  }

  if (
    product.status !== "Available" ||
    product.stock < qty
  ) {
    return res.status(400).json({
      message: "পর্যাপ্ত Stock নেই"
    });
  }

  const subtotal = Number(product.price) * qty;

  const order = await Order.create({
    buyer: req.user._id,
    seller: product.seller,

    products: [
      {
        product: product._id,
        productName: product.productName,
        image: product.images?.[0] || "",
        quantity: qty,
        unitPrice: product.price
      }
    ],

    shippingAddress: shippingAddress.trim(),
    phone: phone.trim(),
    subtotal,
    deliveryCharge: 0,
    totalAmount: subtotal,
    paymentMethod: selectedPayment,
    orderStatus: "Pending"
  });

  res.status(201).json({
    message: "Order তৈরি হয়েছে। Admin Confirmation-এর অপেক্ষায় আছে।",
    order
  });
});

// ================= CUSTOMER MY ORDERS =================

export const myOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({
    buyer: req.user._id
  })
    .populate("seller", "fullName email")
    .populate("products.product", "productName images")
    .sort({ createdAt: -1 });

  res.json({
    total: orders.length,
    orders
  });
});

// ================= SELLER MY ORDERS =================

export const sellerOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({
    seller: req.user._id
  })
    .populate("buyer", "fullName email")
    .populate("products.product", "productName images")
    .sort({ createdAt: -1 });

  res.json({
    total: orders.length,
    orders
  });
});

// ================= ADMIN ALL ORDERS =================

export const allOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find()
    .populate("buyer", "fullName email")
    .populate("seller", "fullName email")
    .populate("products.product", "productName images")
    .sort({ createdAt: -1 });

  res.json({
    total: orders.length,
    orders
  });
});

// ================= RESTORE STOCK =================

async function restoreStock(updatedProducts) {
  for (const item of updatedProducts) {
    await Product.updateOne(
      { _id: item.productId },
      {
        $inc: {
          stock: item.quantity
        },
        $set: {
          status: "Available"
        }
      }
    );
  }
}

// ================= ADMIN UPDATE ORDER STATUS =================

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { orderStatus } = req.body;
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({
      message: "Invalid Order ID"
    });
  }

  const allowedStatuses = [
    "Confirmed",
    "Cancelled",
    "Shipped",
    "Delivered"
  ];

  if (!allowedStatuses.includes(orderStatus)) {
    return res.status(400).json({
      message: "Invalid Order Status"
    });
  }

  const order = await Order.findById(id);

  if (!order) {
    return res.status(404).json({
      message: "Order পাওয়া যায়নি"
    });
  }

  // ================= CONFIRM ORDER =================

  if (orderStatus === "Confirmed") {
    if (order.orderStatus !== "Pending") {
      return res.status(400).json({
        message: "শুধু Pending Order Confirm করা যাবে"
      });
    }

    const updatedProducts = [];

    for (const item of order.products) {
      const updatedProduct = await Product.findOneAndUpdate(
        {
          _id: item.product,
          status: "Available",
          stock: {
            $gte: item.quantity
          }
        },
        {
          $inc: {
            stock: -item.quantity
          }
        },
        {
          new: true
        }
      );

      if (!updatedProduct) {
        await restoreStock(updatedProducts);

        return res.status(400).json({
          message: `${item.productName} এর পর্যাপ্ত Stock নেই`
        });
      }

      updatedProducts.push({
        productId: item.product,
        quantity: item.quantity
      });

      if (updatedProduct.stock === 0) {
        await Product.updateOne(
          { _id: updatedProduct._id },
          {
            $set: {
              status: "Sold"
            }
          }
        );
      }
    }

    const confirmedOrder = await Order.findOneAndUpdate(
      {
        _id: order._id,
        orderStatus: "Pending"
      },
      {
        $set: {
          orderStatus: "Confirmed"
        }
      },
      {
        new: true
      }
    );

    if (!confirmedOrder) {
      await restoreStock(updatedProducts);

      return res.status(400).json({
        message: "Order Status পরিবর্তন করা যায়নি"
      });
    }

    // Send Live Notification
    sendOrderNotification(req, confirmedOrder);

    return res.json({
      message: "Order Confirmed হয়েছে এবং Stock Update হয়েছে",
      order: confirmedOrder
    });
  }

  // ================= CANCEL / REJECT ORDER =================

  if (orderStatus === "Cancelled") {
    if (order.orderStatus !== "Pending") {
      return res.status(400).json({
        message: "শুধু Pending Order Reject করা যাবে"
      });
    }
  }

  // ================= SHIP ORDER =================

  if (orderStatus === "Shipped") {
    if (order.orderStatus !== "Confirmed") {
      return res.status(400).json({
        message: "প্রথমে Order Confirm করতে হবে"
      });
    }
  }

  // ================= DELIVER ORDER =================

  if (orderStatus === "Delivered") {
    if (order.orderStatus !== "Shipped") {
      return res.status(400).json({
        message: "প্রথমে Order Shipped করতে হবে"
      });
    }
  }

  // ================= UPDATE STATUS =================

  const updatedOrder = await Order.findOneAndUpdate(
    {
      _id: order._id,
      orderStatus: order.orderStatus
    },
    {
      $set: {
        orderStatus
      }
    },
    {
      new: true
    }
  );

  if (!updatedOrder) {
    return res.status(400).json({
      message: "Order Status পরিবর্তন করা যায়নি"
    });
  }

  // Send Live Notification
  sendOrderNotification(req, updatedOrder);

  res.json({
    message: `Order ${orderStatus} হয়েছে`,
    order: updatedOrder
  });
});
