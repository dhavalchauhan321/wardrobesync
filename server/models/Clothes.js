import mongoose from "mongoose";

const clothesSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    clothingName: { type: String, required: true, trim: true },
    category: { type: String, required: true },
    color: { type: String, default: "" },
    gender: { type: String, default: "Unisex" },
    size: { type: String, default: "" },
    season: { type: String, default: "" },
    occasion: { type: String, default: "" },
    image: { type: String, default: "" },
    status: { type: Number, default: 1 }, // soft delete, same as the PHP version
  },
  { timestamps: true }
);

// speeds up admin_clothes.php's free-text search across these fields
clothesSchema.index({
  clothingName: "text",
  category: "text",
  color: "text",
  gender: "text",
  season: "text",
  occasion: "text",
});

export default mongoose.model("Clothes", clothesSchema);
