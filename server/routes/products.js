import express from "express";
import Product from "../models/Product.js";
import { isValidId } from "../utils/isValidId.js";
import { escapeRegex, queryString } from "../utils/escapeRegex.js";

const router = express.Router();

function serialize(doc) {
  return {
    id: doc._id,
    name: doc.name,
    description: doc.description,
    category: doc.category,
    gender: doc.gender,
    price: doc.price,
    sizes: doc.sizes,
    color: doc.color,
    image: doc.image,
    stock: doc.stock,
  };
}

/* =====================================================
   GET /api/products         (shop.php — catalog + filters)
   Public: no login needed to browse.
===================================================== */

router.get("/", async (req, res) => {
  // coerce to plain strings: ?category[$ne]=x must not reach Mongo as an operator
  const category = queryString(req.query.category);
  const gender = queryString(req.query.gender);
  const search = queryString(req.query.search);
  const sort = queryString(req.query.sort);

  try {
    const query = { status: 1 };

    if (category) query.category = category;
    if (gender) query.gender = gender;

    if (search) {
      const re = new RegExp(escapeRegex(search), "i");
      query.$or = [
        { name: re },
        { category: re },
        { color: re },
        { description: re },
      ];
    }

    let cursor = Product.find(query);

    if (sort === "price_asc") cursor = cursor.sort({ price: 1 });
    else if (sort === "price_desc") cursor = cursor.sort({ price: -1 });
    else if (sort === "name") cursor = cursor.sort({ name: 1 });
    else cursor = cursor.sort({ createdAt: -1 });

    const products = await cursor;
    res.json(products.map(serialize));
  } catch (err) {
    console.error("products list:", err);
    res.status(500).json({ error: "Could not load products." });
  }
});

/* =====================================================
   GET /api/products/:id     (product detail page)
===================================================== */

router.get("/:id", async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ error: "Invalid product id." });
  }

  try {
    const product = await Product.findOne({ _id: req.params.id, status: 1 });

    if (!product) {
      return res.status(404).json({ error: "Product not found." });
    }

    res.json(serialize(product));
  } catch (err) {
    console.error("product get:", err);
    res.status(500).json({ error: "Could not load product." });
  }
});

export default router;
