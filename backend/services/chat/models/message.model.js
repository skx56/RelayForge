import mongoose from "mongoose";
const schema = new mongoose.Schema(
  {
    conversationId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      index: true,
    },
    role: { type: String, enum: ["user", "assistant"], required: true },
    content: String,
    agent: String,
    images: [String],
    files: mongoose.Schema.Types.Mixed,
    attachment: String,
  },
  { timestamps: true },
);
export default mongoose.model("Message", schema);
