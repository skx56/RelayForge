import User from "../../auth/models/user.model.js";
import { fail } from "../../../shared/server.js";
export const COST = {
  chat: 1,
  search: 5,
  coding: 10,
  pdf: 10,
  ppt: 10,
  image: 10,
  imageAnalyzer: 5,
  pdfRag: 5,
};
export async function deductCredits(userId, agent) {
  if (userId && process.env.DEMO_MODE === "true" && process.env.OLLAMA_MODEL)
    return async () => {};
  const cost = COST[agent];
  const result = await User.updateOne(
    { _id: userId, credits: { $gte: cost } },
    { $inc: { credits: -cost } },
  );
  if (!result.modifiedCount) fail(402, "Insufficient credits");
  return () => User.updateOne({ _id: userId }, { $inc: { credits: cost } });
}
