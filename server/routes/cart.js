import express from "express";
import Cart from "../models/Cart.js";
import Product from "../models/Product.js";
import { requireUser } from "../middleware/auth.js";
import { isValidId } from "../utils/isValidId.js";
import { toInt } from "../utils/validators.js";
import { calculateShipping, MAX_QUANTITY_PER_LINE } from "../utils/pricing.js";

const router = express.Router();

// every cart route needs a logged-in shopper
router.use(requireUser);

async function getOrCreateCart(userId) {
  let cart = await Cart.findOne({ userId });
  if (!cart) cart = await Cart.create({ userId, items: [] });
  return cart;
}

// Cart documents only store productId + quantity + size. Prices and
// names are looked up live here, so an item always reflects the
// product's current price rather than a stale copy.
async function serializeCart(cart) {
  const ids = cart.items.map((i) => i.productId);
  const products = await Product.find({ _id: { $in: ids } });
  const byId = new Map(products.map((p) => [p._id.toString(), p]));

  const items = [];
  let subtotal = 0;

  for (const line of cart.items) {
    const p = byId.get(line.productId.toString());
    if (!p || p.status !== 1) continue; // product deleted/hidden since it was added

    const lineTotal = p.price * line.quantity;
    subtotal += lineTotal;

    items.push({
      productId: p._id,
      name: p.name,
      image: p.image,
      price: p.price,
      size: line.size,
      quantity: line.quantity,
      stock: p.stock,
      lineTotal,
    });
  }

  // shipping + total come from here so the cart page, the checkout
  // page and the saved order can never disagree
  const shipping = calculateShipping(subtotal);

  return {
    items,
    subtotal,
    shipping,
    total: subtotal + shipping,
    count: items.reduce((n, i) => n + i.quantity, 0),
  };
}

// the most a shopper may hold on one cart line: the per-line cap,
// or whatever is actually in stock if that is lower
function maxAllowed(product) {
  return Math.min(MAX_QUANTITY_PER_LINE, product.stock);
}

// a product with sizes needs one of them chosen; one without must not get a size
function sizeIsValid(product, size) {
  if (product.sizes.length === 0) return size === "";
  return product.sizes.includes(size);
}

/* =====================================================
   GET /api/cart
===================================================== */

router.get("/", async (req, res) => {
  try {
    const cart = await getOrCreateCart(req.session.userId);
    res.json(await serializeCart(cart));
  } catch (err) {
    console.error("cart get:", err);
    res.status(500).json({ error: "Could not load cart." });
  }
});

/* =====================================================
   POST /api/cart/items      add (or bump) a line
===================================================== */

router.post("/items", async (req, res) => {
  const productId = req.body.productId;
  const size = typeof req.body.size === "string" ? req.body.size : "";
  const quantity = toInt(req.body.quantity ?? 1, {
    min: 1,
    max: MAX_QUANTITY_PER_LINE,
  });

  if (!isValidId(productId)) {
    return res.status(400).json({ error: "Invalid product." });
  }

  if (quantity === null) {
    return res.status(400).json({
      error: `Quantity must be a whole number from 1 to ${MAX_QUANTITY_PER_LINE}.`,
    });
  }

  try {
    const product = await Product.findOne({ _id: productId, status: 1 });

    if (!product) {
      return res.status(404).json({ error: "Product not found." });
    }

    if (product.stock <= 0) {
      return res.status(400).json({ error: "This product is out of stock." });
    }

    if (!sizeIsValid(product, size)) {
      return res.status(400).json({ error: "Please choose a valid size." });
    }

    const cart = await getOrCreateCart(req.session.userId);
    const existing = cart.items.find(
      (i) => i.productId.toString() === productId && i.size === size
    );

    const wanted = (existing?.quantity || 0) + quantity;
    const allowed = maxAllowed(product);

    if (wanted > allowed) {
      return res.status(400).json({
        error:
          allowed < MAX_QUANTITY_PER_LINE
            ? `Only ${product.stock} of "${product.name}" in stock.`
            : `You can add at most ${MAX_QUANTITY_PER_LINE} of one item.`,
      });
    }

    if (existing) {
      existing.quantity = wanted;
    } else {
      cart.items.push({ productId, quantity, size });
    }

    await cart.save();
    res.status(201).json(await serializeCart(cart));
  } catch (err) {
    console.error("cart add:", err);
    res.status(500).json({ error: "Could not add to cart." });
  }
});

/* =====================================================
   PUT /api/cart/items/:productId     change quantity
===================================================== */

router.put("/items/:productId", async (req, res) => {
  const { productId } = req.params;
  const size = typeof req.body.size === "string" ? req.body.size : "";
  const quantity = toInt(req.body.quantity, {
    min: 1,
    max: MAX_QUANTITY_PER_LINE,
  });

  if (!isValidId(productId)) {
    return res.status(400).json({ error: "Invalid product." });
  }

  if (quantity === null) {
    return res.status(400).json({
      error: `Quantity must be a whole number from 1 to ${MAX_QUANTITY_PER_LINE}.`,
    });
  }

  try {
    const cart = await getOrCreateCart(req.session.userId);
    const item = cart.items.find(
      (i) => i.productId.toString() === productId && i.size === size
    );

    if (!item) {
      return res.status(404).json({ error: "Item not in cart." });
    }

    const product = await Product.findOne({ _id: productId, status: 1 });

    if (!product) {
      return res.status(404).json({ error: "Product not found." });
    }

    if (quantity > product.stock) {
      return res.status(400).json({
        error: `Only ${product.stock} of "${product.name}" in stock.`,
      });
    }

    item.quantity = quantity;
    await cart.save();
    res.json(await serializeCart(cart));
  } catch (err) {
    console.error("cart update:", err);
    res.status(500).json({ error: "Could not update cart." });
  }
});

/* =====================================================
   DELETE /api/cart/items/:productId   remove a line
===================================================== */

router.delete("/items/:productId", async (req, res) => {
  const { productId } = req.params;
  const size = typeof req.query.size === "string" ? req.query.size : "";

  if (!isValidId(productId)) {
    return res.status(400).json({ error: "Invalid product." });
  }

  try {
    const cart = await getOrCreateCart(req.session.userId);
    cart.items = cart.items.filter(
      (i) => !(i.productId.toString() === productId && i.size === size)
    );

    await cart.save();
    res.json(await serializeCart(cart));
  } catch (err) {
    console.error("cart remove:", err);
    res.status(500).json({ error: "Could not remove item." });
  }
});

/* =====================================================
   DELETE /api/cart      empty the whole cart
===================================================== */

router.delete("/", async (req, res) => {
  try {
    const cart = await getOrCreateCart(req.session.userId);
    cart.items = [];
    await cart.save();
    res.json(await serializeCart(cart));
  } catch (err) {
    console.error("cart clear:", err);
    res.status(500).json({ error: "Could not clear cart." });
  }
});

export default router;
