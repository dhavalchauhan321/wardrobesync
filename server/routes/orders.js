import express from "express";
import Cart from "../models/Cart.js";
import Product from "../models/Product.js";
import Order from "../models/Order.js";
import { requireUser } from "../middleware/auth.js";
import { isValidId } from "../utils/isValidId.js";
import { cleanText } from "../utils/validators.js";
import { calculateShipping, PAYMENT_METHODS } from "../utils/pricing.js";

const router = express.Router();

router.use(requireUser);

const REQUIRED_ADDRESS_FIELDS = [
  "fullName",
  "phone",
  "addressLine",
  "city",
  "state",
  "zip",
];

const PHONE_RE = /^[0-9+\-\s()]{7,20}$/;
const ZIP_RE = /^[A-Za-z0-9\- ]{3,10}$/;

// Only the six known fields are kept, trimmed and length-limited —
// anything else a client sends is dropped.
function cleanAddress(raw) {
  const address = {};
  for (const key of REQUIRED_ADDRESS_FIELDS) {
    address[key] = cleanText(raw?.[key], key === "addressLine" ? 250 : 100);
  }
  return address;
}

// Put stock back for lines that were already reserved when a later
// step fails, so a failed checkout never leaves stock stuck.
async function releaseStock(reserved) {
  await Promise.all(
    reserved.map((it) =>
      Product.updateOne({ _id: it.productId }, { $inc: { stock: it.quantity } })
    )
  );
}

function serialize(doc) {
  return {
    id: doc._id,
    items: doc.items,
    subtotal: doc.subtotal,
    shipping: doc.shipping,
    total: doc.total,
    shippingAddress: doc.shippingAddress,
    paymentMethod: doc.paymentMethod,
    status: doc.status,
    createdAt: doc.createdAt,
  };
}

/* =====================================================
   GET /api/orders            (my_orders.php)
===================================================== */

router.get("/", async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.session.userId }).sort({
      createdAt: -1,
    });

    res.json(orders.map(serialize));
  } catch (err) {
    console.error("orders list:", err);
    res.status(500).json({ error: "Could not load orders." });
  }
});

/* =====================================================
   GET /api/orders/:id
===================================================== */

router.get("/:id", async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ error: "Invalid id." });
  }

  try {
    const order = await Order.findOne({
      _id: req.params.id,
      userId: req.session.userId,
    });

    if (!order) {
      return res.status(404).json({ error: "Order not found." });
    }

    res.json(serialize(order));
  } catch (err) {
    console.error("order get:", err);
    res.status(500).json({ error: "Could not load order." });
  }
});

/* =====================================================
   POST /api/orders           (checkout.php)

   Mock checkout: no real payment gateway. This turns the
   caller's current cart into an Order document, decrements
   stock, and empties the cart — same as a real checkout,
   minus actually charging a card.
===================================================== */

router.post("/", async (req, res) => {
  const shippingAddress = cleanAddress(req.body.shippingAddress);
  const paymentMethod = req.body.paymentMethod || "Cash on Delivery";

  if (REQUIRED_ADDRESS_FIELDS.some((key) => !shippingAddress[key])) {
    return res
      .status(400)
      .json({ error: "Please complete the full shipping address." });
  }

  if (!PHONE_RE.test(shippingAddress.phone)) {
    return res.status(400).json({ error: "Please enter a valid phone number." });
  }

  if (!ZIP_RE.test(shippingAddress.zip)) {
    return res
      .status(400)
      .json({ error: "Please enter a valid ZIP / postal code." });
  }

  if (!PAYMENT_METHODS.includes(paymentMethod)) {
    return res.status(400).json({ error: "Invalid payment method." });
  }

  const reserved = [];

  try {
    const cart = await Cart.findOne({ userId: req.session.userId });

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ error: "Your cart is empty." });
    }

    const ids = cart.items.map((i) => i.productId);
    const products = await Product.find({ _id: { $in: ids }, status: 1 });
    const byId = new Map(products.map((p) => [p._id.toString(), p]));

    const items = [];
    let subtotal = 0;

    for (const line of cart.items) {
      const p = byId.get(line.productId.toString());
      if (!p) continue; // product removed from the catalog since it was added

      const lineTotal = p.price * line.quantity;
      subtotal += lineTotal;

      items.push({
        productId: p._id,
        name: p.name,
        price: p.price,
        image: p.image,
        size: line.size,
        quantity: line.quantity,
      });
    }

    if (items.length === 0) {
      return res
        .status(400)
        .json({ error: "Your cart items are no longer available." });
    }

    /*
      Reserve stock BEFORE creating the order, one atomic update per
      line: "subtract only if enough is left". If two shoppers race for
      the last item, exactly one update matches and the other is told
      it sold out — stock can never go below zero.
    */
    for (const item of items) {
      const result = await Product.updateOne(
        { _id: item.productId, status: 1, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } }
      );

      if (result.modifiedCount !== 1) {
        await releaseStock(reserved);
        return res.status(400).json({
          error: `Sorry, "${item.name}" no longer has enough stock. Please update your cart.`,
        });
      }

      reserved.push(item);
    }

    const shipping = calculateShipping(subtotal);
    const total = subtotal + shipping;

    const order = await Order.create({
      userId: req.session.userId,
      items,
      subtotal,
      shipping,
      total,
      shippingAddress,
      paymentMethod,
      status: "Placed",
    });

    cart.items = [];
    await cart.save();

    res.status(201).json(serialize(order));
  } catch (err) {
    console.error("order create:", err);

    try {
      await releaseStock(reserved);
    } catch (rollbackErr) {
      console.error("stock rollback failed:", rollbackErr);
    }

    res.status(500).json({ error: "Could not place order." });
  }
});

export default router;
