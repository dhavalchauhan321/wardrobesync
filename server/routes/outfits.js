import express from "express";
import Outfit from "../models/Outfit.js";
import Clothes from "../models/Clothes.js";
import { requireUser } from "../middleware/auth.js";
import { isValidId } from "../utils/isValidId.js";

const router = express.Router();

router.use(requireUser);

function serialize(doc) {
  return {
    id: doc._id,
    title: doc.title,
    isFavorite: doc.isFavorite,
    status: doc.status,
    createdAt: doc.createdAt,
    items: doc.items.map((i) => ({
      slot: i.slot,
      clothesId: i.clothesId,
      clothingName: i.clothingName,
      color: i.color,
      image: i.image,
    })),
  };
}

/* =====================================================
   GET /api/outfits              (my_outfits.php)
===================================================== */

router.get("/", async (req, res) => {
  try {
    const outfits = await Outfit.find({
      userId: req.session.userId,
      status: 1,
    }).sort({ createdAt: -1 });

    res.json(outfits.map(serialize));
  } catch (err) {
    console.error("outfits list:", err);
    res.status(500).json({ error: "Could not load outfits." });
  }
});

/* =====================================================
   GET /api/outfits/favourites   (favourites.php)
===================================================== */

router.get("/favourites", async (req, res) => {
  try {
    const outfits = await Outfit.find({
      userId: req.session.userId,
      status: 1,
      isFavorite: 1,
    }).sort({ createdAt: -1 });

    res.json(outfits.map(serialize));
  } catch (err) {
    console.error("favourites list:", err);
    res.status(500).json({ error: "Could not load favourites." });
  }
});

/* =====================================================
   POST /api/outfits             (save_outfit.php)

   Confirms every referenced clothes id really belongs to
   this user before saving, then snapshots each item's
   name/color/image into the outfit document.
===================================================== */

router.post("/", async (req, res) => {
  const title = (req.body.title || "").trim() || "My Outfit";
  const items = Array.isArray(req.body.items) ? req.body.items : [];

  if (items.length === 0) {
    return res.status(400).json({ error: "Outfit has no items." });
  }

  const ids = items.map((i) => i.clothesId);

  if (ids.some((id) => !isValidId(id))) {
    return res.status(400).json({ error: "Invalid outfit items." });
  }

  try {
    const owned = await Clothes.find({
      _id: { $in: ids },
      userId: req.session.userId,
      status: 1,
    });

    if (owned.length !== ids.length) {
      return res
        .status(400)
        .json({ error: "One or more items are not in your wardrobe." });
    }

    const byId = new Map(owned.map((c) => [c._id.toString(), c]));

    const outfitItems = items.map((item) => {
      const cloth = byId.get(item.clothesId);
      return {
        clothesId: cloth._id,
        slot: item.slot || "top",
        clothingName: cloth.clothingName,
        color: cloth.color,
        image: cloth.image,
      };
    });

    const outfit = await Outfit.create({
      userId: req.session.userId,
      title: title.slice(0, 200),
      items: outfitItems,
      isFavorite: 0,
      status: 1,
    });

    res.status(201).json({ id: outfit._id });
  } catch (err) {
    console.error("outfit save:", err);
    res.status(500).json({ error: "Could not save outfit." });
  }
});

/* =====================================================
   PUT /api/outfits/:id/favourite   (my_outfits.php?fav=)
   Toggles, matching the original behaviour.
===================================================== */

router.put("/:id/favourite", async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ error: "Invalid id." });
  }

  try {
    const outfit = await Outfit.findOne({
      _id: req.params.id,
      userId: req.session.userId,
      status: 1,
    });

    if (!outfit) {
      return res.status(404).json({ error: "Outfit not found." });
    }

    outfit.isFavorite = outfit.isFavorite ? 0 : 1;
    await outfit.save();

    res.json({ success: true });
  } catch (err) {
    console.error("favourite toggle:", err);
    res.status(500).json({ error: "Could not update favourite." });
  }
});

/* =====================================================
   DELETE /api/outfits/:id/favourite  (favourites.php?remove=)
   Removes from favourites without deleting the outfit.
===================================================== */

router.delete("/:id/favourite", async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ error: "Invalid id." });
  }

  try {
    await Outfit.findOneAndUpdate(
      { _id: req.params.id, userId: req.session.userId, status: 1 },
      { isFavorite: 0 }
    );

    res.json({ success: true });
  } catch (err) {
    console.error("favourite remove:", err);
    res.status(500).json({ error: "Could not update favourite." });
  }
});

/* =====================================================
   DELETE /api/outfits/:id       (my_outfits.php?delete=)
   Soft delete.
===================================================== */

router.delete("/:id", async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ error: "Invalid id." });
  }

  try {
    const result = await Outfit.findOneAndUpdate(
      { _id: req.params.id, userId: req.session.userId },
      { status: 0 }
    );

    if (!result) {
      return res.status(404).json({ error: "Outfit not found." });
    }

    res.json({ success: true });
  } catch (err) {
    console.error("outfit delete:", err);
    res.status(500).json({ error: "Could not remove outfit." });
  }
});

export default router;
