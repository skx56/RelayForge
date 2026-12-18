import mongoose from "mongoose";
const userSchema = new mongoose.Schema(
  {
    uid: { type: String, required: true, unique: true },
    name: String,
    email: String,
    avatar: String,
    totalCredits: { type: Number, default: 100 },
    planExpiresAt: Date,
    creditedOrders: { type: [String], select: false },
    credits: { type: Number, default: 100 },
    plan: { type: String, default: "free" },
  },
  { timestamps: true },
);
export default mongoose.model("User", userSchema);
