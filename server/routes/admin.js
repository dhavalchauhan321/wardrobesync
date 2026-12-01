import express from "express";
import bcrypt from "bcryptjs";
import Admin from "../models/Admin.js";
import User from "../models/User.js";
import Clothes from "../models/Clothes.js";
import Outfit from "../models/Outfit.js";
import Gallery from "../models/Gallery.js";
import Product from "../models/Product.js";
import Order from "../models/Order.js";
import { requireAdmin } from "../middleware/auth.js";
import { isValidId } from "../utils/isValidId.js";
import { upload } from "../middleware/upload.js";
import { escapeRegex, queryString } from "../utils/escapeRegex.js";
import { toInt } from "../utils/validators.js";
import {
  clearAdminSession,
  regenerateKeeping,
} from "../utils/sessionHelpers.js";

const router = express.Router();

/* =====================================================
   POST /api/admin/login         (admin_login.php)
===================================================== */

router.post("/login", async (req, res) => {
  const username = (req.body.username || "").trim();
  const password = req.body.password || "";

  if (!username || !password) {
    return res
      .status(400)
      .json({ error: "Please enter username and password." });
  }

  try {
    const admin = await Admin.findOne({ username });

    const generic = "Invalid username or password.";

    if (!admin) {
      return res.status(401).json({ error: generic });
    }

    if (admin.status !== 1) {
      return res.status(403).json({ error: "Admin account is inactive." });
    }

    const ok = await bcrypt.compare(password, admin.password);

    if (!ok) {
      return res.status(401).json({ error: generic });
    }

    // keep a shopper login (if any) alive in the same browser
    regenerateKeeping(req, ["userId", "username"], (err) => {
      if (err) {
        console.error("admin session regenerate:", err);
        return res.status(500).json({ error: "Login failed." });
      }

      req.session.adminId = admin._id.toString();
      req.session.adminUsername = admin.username;

      res.json({ adminId: admin._id, adminUsername: admin.username });
    });
  } catch (err) {
    console.error("admin login:", err);
    res.status(500).json({ error: "Login failed." });
  }
});

/* =====================================================
   POST /api/admin/logout        (admin_logout.php)
===================================================== */

router.post("/logout", (req, res) => {
  // only ends the admin login; a shopper login in this browser stays
  clearAdminSession(req, () => {
    if (!req.session) res.clearCookie("ws.sid");
    res.json({ success: true });
  });
});

/* =====================================================
   GET /api/admin/me
===================================================== */

router.get("/me", (req, res) => {
  if (!req.session?.adminId) {
    return res.json({ session: null });
  }

  res.json({
    session: {
      adminId: req.session.adminId,
      adminUsername: req.session.adminUsername,
    },
  });
});

// everything below requires an admin session
router.use(requireAdmin);

/* =====================================================
   GET /api/admin/stats          (admin_dashboard.php)
===================================================== */

router.get("/stats", async (req, res) => {
  try {
    const [
      activeUsers,
      activeClothes,
      savedOutfits,
      galleryItems,
      activeProducts,
      totalOrders,
      revenueAgg,
    ] = await Promise.all([
      User.countDocuments({ status: 1 }),
      Clothes.countDocuments({ status: 1 }),
      Outfit.countDocuments({ status: 1 }),
      Gallery.countDocuments({ status: 1 }),
      Product.countDocuments({ status: 1 }),
      Order.countDocuments(),
      Order.aggregate([
        { $match: { status: { $ne: "Cancelled" } } },
        { $group: { _id: null, total: { $sum: "$total" } } },
      ]),
    ]);

    res.json({
      activeUsers,
      activeClothes,
      savedOutfits,
      galleryItems,
      activeProducts,
      totalOrders,
      revenue: revenueAgg[0]?.total || 0,
    });
  } catch (err) {
    console.error("admin stats:", err);
    res.status(500).json({ error: "Could not load stats." });
  }
});

/* =====================================================
   USERS                         (admin_users.php)
===================================================== */

router.get("/users", async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });

    res.json(
      users.map((u) => ({
        id: u._id,
        username: u.username,
        email: u.email,
        status: u.status,
        createdAt: u.createdAt.toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }),
      }))
    );
  } catch (err) {
    console.error("admin users:", err);
    res.status(500).json({ error: "Could not load users." });
  }
});

router.put("/users/:id/status", async (req, res) => {
  const status = Number(req.body.status);

  if (!isValidId(req.params.id) || ![0, 1].includes(status)) {
    return res.status(400).json({ error: "Invalid request." });
  }

  try {
    await User.findByIdAndUpdate(req.params.id, { status });
    res.json({ success: true });
  } catch (err) {
    console.error("admin user status:", err);
    res.status(500).json({ error: "Could not update user." });
  }
});

/* =====================================================
   CLOTHES                       (admin_clothes.php)
===================================================== */

router.get("/clothes", async (req, res) => {
  const search = queryString(req.query.search);

  try {
    let query = {};

    if (search) {
      // case-insensitive partial match across every searchable
      // field, mirroring the original's multi-column LIKE search
      const re = new RegExp(escapeRegex(search), "i");
      query = {
        $or: [
          { clothingName: re },
          { category: re },
          { color: re },
          { gender: re },
          { season: re },
          { occasion: re },
        ],
      };
    }

    const clothes = await Clothes.find(query)
      .populate("userId", "username")
      .sort({ createdAt: -1 });

    res.json(
      clothes.map((c) => ({
        id: c._id,
        clothingName: c.clothingName,
        category: c.category,
        color: c.color,
        gender: c.gender,
        size: c.size,
        season: c.season,
        occasion: c.occasion,
        image: c.image,
        status: c.status,
        userId: c.userId?._id,
        username: c.userId?.username,
      }))
    );
  } catch (err) {
    console.error("admin clothes:", err);
    res.status(500).json({ error: "Could not load clothes." });
  }
});

router.put("/clothes/:id/status", async (req, res) => {
  const status = Number(req.body.status);

  if (!isValidId(req.params.id) || ![0, 1].includes(status)) {
    return res.status(400).json({ error: "Invalid request." });
  }

  try {
    await Clothes.findByIdAndUpdate(req.params.id, { status });
    res.json({ success: true });
  } catch (err) {
    console.error("admin clothes status:", err);
    res.status(500).json({ error: "Could not update item." });
  }
});

router.post("/clothes", async (req, res) => {
  const {
    userId,
    clothingName,
    category,
    color,
    gender,
    size,
    season,
    occasion,
    image,
  } = req.body;

  if (!clothingName?.trim() || !category?.trim() || !userId) {
    return res
      .status(400)
      .json({ error: "User, clothing name and category are required." });
  }

  if (!isValidId(userId)) {
    return res.status(400).json({ error: "That user does not exist." });
  }

  try {
    const user = await User.findById(userId);

    if (!user) {
      return res.status(400).json({ error: "That user does not exist." });
    }

    const doc = await Clothes.create({
      userId,
      clothingName: clothingName.trim(),
      category,
      color,
      gender,
      size,
      season,
      occasion,
      image,
      status: 1,
    });

    res.status(201).json({ id: doc._id });
  } catch (err) {
    console.error("admin clothes create:", err);
    res.status(500).json({ error: "Could not add clothing item." });
  }
});

/* =====================================================
   GALLERY                       (admin_gallery.php)
===================================================== */

router.get("/gallery", async (req, res) => {
  try {
    const gallery = await Gallery.find().sort({ createdAt: -1 });

    res.json(
      gallery.map((g) => ({
        id: g._id,
        imageUrl: g.imageUrl,
        description: g.description,
        status: g.status,
      }))
    );
  } catch (err) {
    console.error("admin gallery:", err);
    res.status(500).json({ error: "Could not load gallery." });
  }
});

router.post("/gallery", async (req, res) => {
  const imageUrl = (req.body.imageUrl || "").trim();
  const description = (req.body.description || "").trim();

  if (!imageUrl) {
    return res.status(400).json({ error: "Image URL is required." });
  }

  try {
    const doc = await Gallery.create({ imageUrl, description, status: 1 });
    res.status(201).json({ id: doc._id });
  } catch (err) {
    console.error("admin gallery create:", err);
    res.status(500).json({ error: "Could not add image." });
  }
});

router.put("/gallery/:id", async (req, res) => {
  const imageUrl = (req.body.imageUrl || "").trim();
  const description = (req.body.description || "").trim();

  if (!isValidId(req.params.id) || !imageUrl) {
    return res.status(400).json({ error: "Invalid request." });
  }

  try {
    await Gallery.findByIdAndUpdate(req.params.id, { imageUrl, description });
    res.json({ success: true });
  } catch (err) {
    console.error("admin gallery update:", err);
    res.status(500).json({ error: "Could not update image." });
  }
});

router.put("/gallery/:id/status", async (req, res) => {
  const status = Number(req.body.status);

  if (!isValidId(req.params.id) || ![0, 1].includes(status)) {
    return res.status(400).json({ error: "Invalid request." });
  }

  try {
    await Gallery.findByIdAndUpdate(req.params.id, { status });
    res.json({ success: true });
  } catch (err) {
    console.error("admin gallery status:", err);
    res.status(500).json({ error: "Could not update image." });
  }
});

/* =====================================================
   OUTFITS                       (admin_outfits.php)
===================================================== */

router.get("/outfits", async (req, res) => {
  try {
    const outfits = await Outfit.find()
      .populate("userId", "username")
      .sort({ createdAt: -1 });

    res.json(
      outfits.map((o) => ({
        id: o._id,
        title: o.title,
        status: o.status,
        createdAt: o.createdAt.toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }),
        username: o.userId?.username || "Unknown",
        itemNames: o.items.map((i) => i.clothingName).join(", "),
      }))
    );
  } catch (err) {
    console.error("admin outfits:", err);
    res.status(500).json({ error: "Could not load outfits." });
  }
});

router.put("/outfits/:id/status", async (req, res) => {
  const status = Number(req.body.status);

  if (!isValidId(req.params.id) || ![0, 1].includes(status)) {
    return res.status(400).json({ error: "Invalid request." });
  }

  try {
    await Outfit.findByIdAndUpdate(req.params.id, { status });
    res.json({ success: true });
  } catch (err) {
    console.error("admin outfit status:", err);
    res.status(500).json({ error: "Could not update outfit." });
  }
});

/* =====================================================
   PRODUCTS                      (admin_products.php)
===================================================== */

function serializeProduct(p) {
  return {
    id: p._id,
    name: p.name,
    description: p.description,
    category: p.category,
    gender: p.gender,
    price: p.price,
    sizes: p.sizes,
    color: p.color,
    image: p.image,
    stock: p.stock,
    status: p.status,
  };
}

router.get("/products", async (req, res) => {
  const search = queryString(req.query.search);

  try {
    let query = {};

    if (search) {
      const re = new RegExp(escapeRegex(search), "i");
      query = {
        $or: [{ name: re }, { category: re }, { color: re }, { gender: re }],
      };
    }

    const products = await Product.find(query).sort({ createdAt: -1 });
    res.json(products.map(serializeProduct));
  } catch (err) {
    console.error("admin products:", err);
    res.status(500).json({ error: "Could not load products." });
  }
});

/*
  POST /api/admin/products/upload-image
  Accepts a single file under the "image" field (multipart/form-data),
  saves it to server/uploads, and hands back the URL to store on the
  product (the /uploads path is served as static files in server.js).
  Kept separate from the create/update routes below so the admin UI
  can upload the file first, then submit the rest of the form as JSON.
*/
router.post("/products/upload-image", (req, res) => {
  upload.single("image")(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: err.message || "Upload failed." });
    }

    if (!req.file) {
      return res.status(400).json({ error: "No image file received." });
    }

    res.status(201).json({ url: `/uploads/${req.file.filename}` });
  });
});

function parseProductBody(body) {
  const { name, description, category, gender, price, sizes, color, image, stock } =
    body;

  if (!name?.trim() || !category?.trim() || price === undefined || price === "") {
    return { error: "Name, category and price are required." };
  }

  const numericPrice = Number(price);

  if (!Number.isFinite(numericPrice) || numericPrice < 0) {
    return { error: "Price must be a positive number." };
  }

  // blank stock means 0; anything else must be a whole number >= 0
  const numericStock =
    stock === undefined || stock === "" || stock === null ? 0 : toInt(stock, { min: 0 });

  if (numericStock === null) {
    return { error: "Stock must be a whole number, 0 or more." };
  }

  return {
    data: {
      name: name.trim().slice(0, 150),
      description: String(description || "").slice(0, 2000),
      category,
      gender: gender || "Unisex",
      price: numericPrice,
      sizes: Array.isArray(sizes)
        ? sizes.map((s) => String(s).trim()).filter(Boolean)
        : (sizes || "")
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
      color: color || "",
      image: image || "",
      stock: numericStock,
    },
  };
}

router.post("/products", async (req, res) => {
  const { data, error } = parseProductBody(req.body);

  if (error) {
    return res.status(400).json({ error });
  }

  try {
    const doc = await Product.create({ ...data, status: 1 });

    res.status(201).json({ id: doc._id });
  } catch (err) {
    console.error("admin product create:", err);
    res.status(500).json({ error: "Could not add product." });
  }
});

router.put("/products/:id", async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ error: "Invalid id." });
  }

  const { data, error } = parseProductBody(req.body);

  if (error) {
    return res.status(400).json({ error });
  }

  try {
    // runValidators: findByIdAndUpdate skips schema rules (min: 0 on
    // stock/price) unless told to run them
    const result = await Product.findByIdAndUpdate(req.params.id, data, {
      runValidators: true,
    });

    if (!result) {
      return res.status(404).json({ error: "Product not found." });
    }

    res.json({ success: true });
  } catch (err) {
    console.error("admin product update:", err);
    res.status(500).json({ error: "Could not update product." });
  }
});

router.put("/products/:id/status", async (req, res) => {
  const status = Number(req.body.status);

  if (!isValidId(req.params.id) || ![0, 1].includes(status)) {
    return res.status(400).json({ error: "Invalid request." });
  }

  try {
    await Product.findByIdAndUpdate(req.params.id, { status });
    res.json({ success: true });
  } catch (err) {
    console.error("admin product status:", err);
    res.status(500).json({ error: "Could not update product." });
  }
});

/* =====================================================
   ORDERS                        (admin_orders.php)
===================================================== */

router.get("/orders", async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("userId", "username email")
      .sort({ createdAt: -1 });

    res.json(
      orders.map((o) => ({
        id: o._id,
        username: o.userId?.username || "Unknown",
        email: o.userId?.email || "",
        items: o.items,
        subtotal: o.subtotal,
        shipping: o.shipping,
        total: o.total,
        shippingAddress: o.shippingAddress,
        paymentMethod: o.paymentMethod,
        status: o.status,
        createdAt: o.createdAt.toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }),
      }))
    );
  } catch (err) {
    console.error("admin orders:", err);
    res.status(500).json({ error: "Could not load orders." });
  }
});

router.put("/orders/:id/status", async (req, res) => {
  const { status } = req.body;
  const allowed = ["Placed", "Shipped", "Delivered", "Cancelled"];

  if (!isValidId(req.params.id) || !allowed.includes(status)) {
    return res.status(400).json({ error: "Invalid request." });
  }

  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ error: "Order not found." });
    }

    if (order.status === status) {
      return res.json({ success: true });
    }

    // A cancelled order has already had its stock returned, so it
    // can't be reopened (that would need the stock taken out again).
    if (order.status === "Cancelled") {
      return res
        .status(400)
        .json({ error: "A cancelled order can't be changed." });
    }

    // Cancelling puts the reserved stock back on the shelf.
    if (status === "Cancelled") {
      await Promise.all(
        order.items.map((it) =>
          Product.updateOne(
            { _id: it.productId },
            { $inc: { stock: it.quantity } }
          )
        )
      );
    }

    order.status = status;
    await order.save();

    res.json({ success: true });
  } catch (err) {
    console.error("admin order status:", err);
    res.status(500).json({ error: "Could not update order." });
  }
});

export default router;
