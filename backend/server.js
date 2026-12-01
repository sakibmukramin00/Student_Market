
import "dotenv/config";
import express from "express";
import http from "http";
import cors from "cors";
import morgan from "morgan";
import { Server } from "socket.io";

import { connectDB, disconnectDB } from "./config/db.js";

import jwt from "jsonwebtoken";
import User from "./models/User.js";
import Message from "./models/Message.js";
import Conversation from "./models/Conversation.js";

import authRoutes from "./routes/authRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import cartRoutes from "./routes/cartRoutes.js";
import wishlistRoutes from "./routes/wishlistRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";
import conversationRoutes from "./routes/conversationRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";

import { notFound, errorHandler } from "./middleware/error.js";

// Express App
const app = express();
const server = http.createServer(app);

// Socket.IO Setup
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    methods: ["GET", "POST"]
  }
});

// Make Socket.IO available in controllers
app.set("io", io);

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173"
}));

app.use(express.json({ limit: "2mb" }));
app.use(morgan("dev"));

app.use("/uploads", express.static("uploads"));

// Health Check
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    database: "connected"
  });
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/wishlist", wishlistRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/conversations", conversationRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/admin", adminRoutes);

// Error Handling
app.use(notFound);
app.use(errorHandler);

// Socket Authentication
io.use(async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token;

    if (!token) {
      return next(new Error("Unauthorized"));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    socket.user = await User.findById(decoded.id).select("_id");

    if (!socket.user) {
      return next(new Error("Unauthorized"));
    }

    next();
  } catch (error) {
    next(new Error("Unauthorized"));
  }
});

// Socket Connection
io.on("connection", (socket) => {

  console.log("Socket connected:", String(socket.user._id));

  // Every user joins their own private room
  const userRoom = `user:${String(socket.user._id)}`;
  socket.join(userRoom);

  // Join Chat Conversation
  socket.on("joinConversation", async (id) => {
    try {
      const conversation = await Conversation.findOne({
        _id: id,
        participants: socket.user._id
      });

      if (conversation) {
        socket.join(String(id));
      }
    } catch (error) {
      console.error("Join conversation error:", error.message);
    }
  });

  // Send Chat Message
  socket.on("sendMessage", async ({ conversationId, message }) => {
    try {
      const conversation = await Conversation.findOne({
        _id: conversationId,
        participants: socket.user._id
      });

      if (!conversation || !message?.trim()) {
        return;
      }

      const newMessage = await Message.create({
        conversation: conversation._id,
        sender: socket.user._id,
        message: message.trim()
      });

      conversation.lastMessage = newMessage.message;
      await conversation.save();

      io.to(String(conversation._id)).emit("newMessage", newMessage);

    } catch (error) {
      console.error("Send message error:", error.message);
    }
  });

  socket.on("disconnect", () => {
    console.log("Socket disconnected:", String(socket.user._id));
  });

});

// Start Server
const port = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectDB();

    server.listen(port, () => {
      console.log(`API running on port ${port}`);
    });

  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
}

startServer();

// Graceful Shutdown
async function shutdown() {
  console.log("Shutting down server...");

  io.close();

  server.close(async () => {
    await disconnectDB();
    process.exit(0);
  });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
