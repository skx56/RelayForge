import { Router } from "express";
import { isAuth } from "../../../shared/middlewares/isAuth.js";
import {
  saveMessage,
  createConversation,
  getConversations,
  getMessages,
  deleteConversation,
} from "../controllers/chat.controller.js";
export default Router()
  .use(isAuth)
  .post("/save-message", saveMessage)
  .get("/get-conversations", getConversations)
  .post("/create-conversation", createConversation)
  .get("/get-messages/:id", getMessages)
  .delete("/delete-conversation/:id", deleteConversation);
