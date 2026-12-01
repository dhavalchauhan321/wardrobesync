import express from "express";
import Clothes from "../models/Clothes.js";
import { requireUser } from "../middleware/auth.js";
import { isValidId } from "../utils/isValidId.js";
import { upload } from "../middleware/upload.js";
import { cleanText } from "../utils/validators.js";

const router = express.Router();

router.use(requireUser);

function serialize(doc) {
  return {
    id: doc._id,
    clothingName: doc.clothingName,
    category: doc.category,
    color: doc.color,
    gender: doc.gender,
    size: doc.size,
    season: doc.season,
    occasion: doc.occasion,
    image: doc.image,
    status: doc.status,
  };
}

/* =====================================================
   GET /api/clothes              (wardrobe.php)
===================================================== */

router.get("/", async (req, res) => {
  try {
    const items = await Clothes.find({
      userId: req.session.userId,
      status: 1,
    }).sort({ createdAt: -1 });

    res.json(items.map(serialize));
  } catch (err) {
    console.error("clothes list:", err);
    res.status(500).json({ error: "Could not load wardrobe." });
  }
});

/* =====================================================
   POST /api/clothes/upload-image
   Lets a shopper upload a photo of a wardrobe item (multipart
   form, field name "image"). Returns the URL to store on the item.
===================================================== */

router.post("/upload-image", (req, res) => {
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

/* =====================================================
   POST /api/clothes             (add_clothes.php)
===================================================== */

router.post("/", async (req, res) => {
  const {
    clothingName,
    category,
    color,
    gender,
    size,
    season,
    occasion,
    image,
  } = req.body;

  if (!clothingName?.trim() || !category?.trim()) {
    return res
      .status(400)
      .json({ error: "Clothing name and category are required." });
  }

  try {
    const doc = await Clothes.create({
      userId: req.session.userId,
      clothingName: cleanText(clothingName, 100),
      category: cleanText(category, 50),
      color: cleanText(color, 50),
      gender: cleanText(gender, 20) || "Unisex",
      size: cleanText(size, 20),
      season: cleanText(season, 30),
      occasion: cleanText(occasion, 30),
      image: cleanText(image, 500),
      status: 1,
    });

    res.status(201).json({ id: doc._id });
  } catch (err) {
    console.error("clothes create:", err);
    res.status(500).json({ error: "Could not add clothing item." });
  }
});

/* =====================================================
   PUT /api/clothes/:id          (edit_clothes.php)
===================================================== */

router.put("/:id", async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ error: "Invalid id." });
  }

  const {
    clothingName,
    category,
    color,
    gender,
    size,
    season,
    occasion,
    image,
  } = req.body;

  if (!clothingName?.trim() || !category?.trim()) {
    return res
      .status(400)
      .json({ error: "Clothing name and category are required." });
  }

  try {
    /*
      `userId: req.session.userId` in the filter is the important
      part: without it, anyone could edit anyone else's items by
      guessing an id.
    */
    const result = await Clothes.findOneAndUpdate(
      // status: 1 so a soft-deleted item can't be edited back to life
      { _id: req.params.id, userId: req.session.userId, status: 1 },
      {
        clothingName: cleanText(clothingName, 100),
        category: cleanText(category, 50),
        color: cleanText(color, 50),
        gender: cleanText(gender, 20) || "Unisex",
        size: cleanText(size, 20),
        season: cleanText(season, 30),
        occasion: cleanText(occasion, 30),
        image: cleanText(image, 500),
      }
    );

    if (!result) {
      return res.status(404).json({ error: "Item not found." });
    }

    res.json({ success: true });
  } catch (err) {
    console.error("clothes update:", err);
    res.status(500).json({ error: "Could not update clothing item." });
  }
});

/* =====================================================
   DELETE /api/clothes/:id       (delete_clothes.php)
   Soft delete — sets status = 0, same as the original.
===================================================== */

router.delete("/:id", async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ error: "Invalid id." });
  }

  try {
    const result = await Clothes.findOneAndUpdate(
      { _id: req.params.id, userId: req.session.userId, status: 1 },
      { status: 0 }
    );

    if (!result) {
      return res.status(404).json({ error: "Item not found." });
    }

    res.json({ success: true });
  } catch (err) {
    console.error("clothes delete:", err);
    res.status(500).json({ error: "Could not remove clothing item." });
  }
});

export default router;
