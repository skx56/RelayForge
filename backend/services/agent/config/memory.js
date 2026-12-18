import { redis } from "../../../shared/config/db.js";
import Message from "../../chat/models/message.model.js";
export async function getMemory(conversationId) {
  const cached = await redis.get("memory:" + conversationId);
  if (cached) return JSON.parse(cached);
  const rows = await Message.find({ conversationId })
    .sort({ _id: -1 })
    .limit(20);
  return rows.reverse().map(({ role, content }) => ({ role, content }));
}
export function saveMemory(id, messages) {
  return redis.set(
    "memory:" + id,
    JSON.stringify(messages.slice(-20)),
    "EX",
    86400,
  );
}
