const express = require("express");
const cors = require("cors");
require("dotenv").config();
const http = require("http");
const { Server } = require("socket.io");

const connectDB = require("./config/db");
const userRoutes = require("./routes/userRoutes");
const productRoutes = require("./routes/productRoutes");
const messageRoutes = require("./routes/messageRoutes");

const app = express();

// =======================
// 🔥 Connect Database
// =======================
connectDB();

// =======================
// 🔥 Middleware
// =======================
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json());

// =======================
// 🔥 API Routes
// =======================
app.use("/api/users", userRoutes);
app.use("/api/products", productRoutes);

// =======================
// 🔥 Test Route
// =======================
app.get("/", (req, res) => {
  res.send("Campus Marketplace API is running 🚀");
});

// =======================
// 🔥 Create HTTP Server
// =======================
const server = http.createServer(app);

// =======================
// 🔥 Setup Socket.io
// =======================
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"],
  },
});

// =======================
// 🔥 Socket Logic
// =======================
io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  // Join room based on productId
  socket.on("joinRoom", (productId) => {
    socket.join(productId);
    console.log("User joined product room:", productId);
  });

  // Real-time message broadcast
  socket.on("sendMessage", (data) => {
    console.log("Real-time message:", data);

    // Broadcast to everyone in this product room except sender
    socket.to(data.product).emit("receiveMessage", data);
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

// =======================
// 🔥 Inject io into message routes
// =======================
app.use(
  "/api/messages",
  (req, res, next) => {
    req.io = io;
    next();
  },
  messageRoutes
);

// =======================
// 🔥 Start Server
// =======================
const PORT = process.env.PORT || 5001;

server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});