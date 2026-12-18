import Conversation from "../models/conversation.model.js";
import Message from "../models/message.model.js";
import { redis } from "../../../shared/config/db.js";
import { fail } from "../../../shared/server.js";
export async function ownedConversation(id, userId) {
  if (!/^[a-f0-9]{24}$/i.test(id)) fail(400, "Invalid conversation");
  const conversation = await Conversation.findOne({ _id: id, userId });
  if (!conversation) fail(404, "Conversation not found");
  return conversation;
}
export const createConversation = async (req, res) =>
  res.status(201).json(await Conversation.create({ userId: req.user._id }));
export const getConversations = async (req, res) =>
  res.json(
    await Conversation.find({ userId: req.user._id }).sort({ updatedAt: -1 }),
  );
export async function getMessages(req, res) {
  const { _id } = await ownedConversation(req.params.id, req.user._id);
  res.json(await Message.find({ conversationId: _id }).sort({ _id: 1 }));
}
export async function deleteConversation(req, res) {
  const conversation = await ownedConversation(req.params.id, req.user._id);
  await conversation.deleteOne();
  await Message.deleteMany({ conversationId: conversation._id });
  await redis.del("memory:" + conversation._id);
  res.sendStatus(204);
}
export async function saveMessage(req, res) {
  const { conversationId, prompt, attachment, assistant } = req.body;
  const conversation = await ownedConversation(conversationId, req.user._id);
  const user = { conversationId, role: "user", content: prompt, attachment };
  const [, message] = await Message.insertMany([
    user,
    { ...assistant, conversationId, role: "assistant" },
  ]);
  if (conversation.title === "New Chat")
    conversation.title = prompt.trim().slice(0, 50);
  conversation.updatedAt = new Date();
  await conversation.save();
  res.json({ conversation, message });
}
