import mongoose from "mongoose";
const schema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      index: true,
    },
    title: { type: String, default: "New Chat" },
  },
  { timestamps: true },
);
export default mongoose.model("Conversation", schema);
