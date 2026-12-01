import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, trim: true },
    email: { type: String, required: true, unique: true, trim: true },
    password: { type: String, required: true }, // bcrypt hash
    status: { type: Number, default: 1 }, // 1 = active, 0 = deactivated
  },
  { timestamps: true } // gives us createdAt / updatedAt for free
);

export default mongoose.model("User", userSchema);
