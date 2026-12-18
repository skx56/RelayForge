import mongoose from "mongoose";
export default mongoose.model(
  "Payment",
  new mongoose.Schema(
    {
      userId: mongoose.Schema.Types.ObjectId,
      orderId: { type: String, unique: true },
      paymentId: String,
      amount: Number,
      credits: Number,
      plan: String,
      status: { type: String, default: "created" },
    },
    { timestamps: true },
  ),
);
