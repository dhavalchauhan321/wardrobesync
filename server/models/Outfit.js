import mongoose from "mongoose";

/*
  In the MySQL version, an outfit's pieces lived in a separate
  outfit_items join table. MongoDB is document-oriented, so the
  natural shape is to embed the items directly in the outfit —
  one read gets the whole outfit, no join needed.

  Each item keeps a `clothesId` reference (so admin tooling could
  trace back to the original wardrobe item) plus a denormalized
  snapshot of clothingName/color/image at the time the outfit was
  saved. That snapshot matters: if the user later edits or deletes
  that wardrobe item, their saved outfit still shows what it looked
  like when they saved it, instead of breaking or changing.
*/

const outfitItemSchema = new mongoose.Schema(
  {
    clothesId: { type: mongoose.Schema.Types.ObjectId, ref: "Clothes" },
    slot: { type: String, required: true }, // top | bottom | shoes | accessory | dress
    clothingName: String,
    color: String,
    image: String,
  },
  { _id: false }
);

const outfitSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: { type: String, default: "My Outfit" },
    items: { type: [outfitItemSchema], default: [] },
    isFavorite: { type: Number, default: 0 },
    status: { type: Number, default: 1 },
  },
  { timestamps: true }
);

export default mongoose.model("Outfit", outfitSchema);
