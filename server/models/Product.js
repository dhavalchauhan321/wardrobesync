import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    category: { type: String, required: true }, // Top, Bottom, Dress, Shoes, Accessory
    gender: { type: String, default: "Unisex" },
    price: { type: Number, required: true, min: 0 },
    sizes: { type: [String], default: [] },
    color: { type: String, default: "" },
    image: { type: String, default: "" },
    stock: { type: Number, default: 0, min: 0 },
    status: { type: Number, default: 1 }, // soft delete, same convention as Clothes
  },
  { timestamps: true }
);

// speeds up admin_products search + shop free-text search
productSchema.index({
  name: "text",
  category: "text",
  color: "text",
  gender: "text",
  description: "text",
});

export default mongoose.model("Product", productSchema);
