import mongoose from "mongoose";

const gallerySchema = new mongoose.Schema(
  {
    imageUrl: { type: String, required: true },
    description: { type: String, default: "" },
    status: { type: Number, default: 1 },
  },
  { timestamps: true }
);

export default mongoose.model("Gallery", gallerySchema);
