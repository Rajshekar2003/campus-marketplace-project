const express = require("express");
const router = express.Router();
const Message = require("../models/Message");
const protect = require("../middleware/authMiddleware");

// =======================
// 💬 Send Message
// =======================
router.post("/", protect, async (req, res) => {
  try {
    const { productId, receiverId, text } = req.body;

    if (!productId || !receiverId || !text) {
      return res.status(400).json({ message: "Missing fields" });
    }

    const message = await Message.create({
      product: productId,
      sender: req.user._id,
      receiver: receiverId,
      text,
      isRead: false,
    });

    res.status(201).json(message);
  } catch (error) {
    console.error("SEND MESSAGE ERROR:", error);
    res.status(500).json({ message: error.message });
  }
});

// =======================
// 📥 Get Unread Count
// =======================
router.get("/unread-count", protect, async (req, res) => {
  try {
    const count = await Message.countDocuments({
      receiver: req.user._id,
      isRead: false,
    });

    res.json({ unreadCount: count });
  } catch (error) {
    console.error("UNREAD COUNT ERROR:", error);
    res.status(500).json({ message: error.message });
  }
});

// =======================
// 📥 Get Conversations
// =======================
router.get("/conversations", protect, async (req, res) => {
  try {
    const messages = await Message.find({
      $or: [
        { sender: req.user._id },
        { receiver: req.user._id },
      ],
    })
      .populate("product", "name image")
      .populate("sender", "name")
      .populate("receiver", "name")
      .sort({ createdAt: -1 });

    res.json(messages);
  } catch (error) {
    console.error("GET CONVERSATIONS ERROR:", error);
    res.status(500).json({ message: error.message });
  }
});

// =======================
// 📄 Get Messages By Product
// =======================
router.get("/:productId", protect, async (req, res) => {
  try {
    const messages = await Message.find({
      product: req.params.productId,
      $or: [
        { sender: req.user._id },
        { receiver: req.user._id },
      ],
    })
      .populate("sender", "name")
      .populate("receiver", "name")
      .sort({ createdAt: 1 });

    // 🔥 Mark messages as read
    await Message.updateMany(
      {
        product: req.params.productId,
        receiver: req.user._id,
        isRead: false,
      },
      { isRead: true }
    );

    res.json(messages);
  } catch (error) {
    console.error("GET MESSAGES ERROR:", error);
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;