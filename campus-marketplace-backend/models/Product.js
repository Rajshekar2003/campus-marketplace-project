const express = require("express");
const router = express.Router();
const Product = require("../models/Product");
const protect = require("../middleware/authMiddleware");

const upload = require("../middleware/uploadMiddleware");
const cloudinary = require("../config/cloudinary");

// =======================
// 🛒 Create Product
// =======================
router.post("/", protect, upload.single("image"), async (req, res) => {
  try {
    const { name, description, price } = req.body;

    if (!name || !description || !price) {
      return res.status(400).json({ message: "Please fill all fields" });
    }

    let imageUrl = "";

    if (req.file) {
      const result = await cloudinary.uploader.upload(
        `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`,
        { folder: "campus-marketplace" }
      );
      imageUrl = result.secure_url;
    }

    const product = await Product.create({
      name,
      description,
      price,
      image: imageUrl,
      seller: req.user._id,
      isSold: false,
    });

    res.status(201).json(product);
  } catch (error) {
    console.error("CREATE PRODUCT ERROR:", error);
    res.status(500).json({ message: error.message });
  }
});

// =======================
// 📦 Mark Product As Sold
// MUST BE ABOVE "/:id"
// =======================
router.put("/:id/sold", protect, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product)
      return res.status(404).json({ message: "Product not found" });

    if (product.seller.toString() !== req.user._id.toString())
      return res.status(401).json({ message: "Not authorized" });

    product.isSold = true;
    product.soldTo = req.body.buyerId || null;

    await product.save();

    res.json({ message: "Product marked as sold" });
  } catch (error) {
    console.error("MARK SOLD ERROR:", error);
    res.status(500).json({ message: error.message });
  }
});

// =======================
// 📦 Get My Products
// =======================
router.get("/my-products", protect, async (req, res) => {
  try {
    const products = await Product.find({
      seller: req.user._id,
    }).sort({ createdAt: -1 });

    res.json(products);
  } catch (error) {
    console.error("MY PRODUCTS ERROR:", error);
    res.status(500).json({ message: error.message });
  }
});

// =======================
// 🔎 Get All Products
// =======================
router.get("/", async (req, res) => {
  try {
    const products = await Product.find()
      .populate("seller", "name email")
      .sort({ createdAt: -1 });

    res.json(products);
  } catch (error) {
    console.error("GET PRODUCTS ERROR:", error);
    res.status(500).json({ message: error.message });
  }
});

// =======================
// 📄 Get Single Product
// =======================
router.get("/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate("seller", "name email");

    if (!product)
      return res.status(404).json({ message: "Product not found" });

    res.json(product);
  } catch (error) {
    console.error("GET PRODUCT ERROR:", error);
    res.status(500).json({ message: error.message });
  }
});

// =======================
// ✏️ Update Product
// =======================
router.put("/:id", protect, upload.single("image"), async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product)
      return res.status(404).json({ message: "Product not found" });

    if (product.seller.toString() !== req.user._id.toString())
      return res.status(401).json({ message: "Not authorized" });

    let imageUrl = product.image;

    if (req.file) {
      const result = await cloudinary.uploader.upload(
        `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`,
        { folder: "campus-marketplace" }
      );
      imageUrl = result.secure_url;
    }

    product.name = req.body.name || product.name;
    product.description = req.body.description || product.description;
    product.price = req.body.price || product.price;
    product.image = imageUrl;

    const updatedProduct = await product.save();

    res.json(updatedProduct);
  } catch (error) {
    console.error("UPDATE PRODUCT ERROR:", error);
    res.status(500).json({ message: error.message });
  }
});

// =======================
// 🗑 Delete Product
// =======================
router.delete("/:id", protect, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product)
      return res.status(404).json({ message: "Product not found" });

    if (product.seller.toString() !== req.user._id.toString())
      return res.status(401).json({ message: "Not authorized" });

    await product.deleteOne();

    res.json({ message: "Product deleted successfully" });
  } catch (error) {
    console.error("DELETE PRODUCT ERROR:", error);
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;