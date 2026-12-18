import { Router } from "express";
import { download } from "../utils/downloads.js";
import multer from "multer";
import { isAuth } from "../../../shared/middlewares/isAuth.js";
import { runAgent } from "../controllers/agent.controller.js";
const upload = multer({
  limits: { fileSize: 8 * 1024 * 1024, files: 1, fields: 4 },
});
export default Router()
  .use(isAuth)
  .get("/download/:id", download)
  .post("/chat", upload.single("file"), runAgent);
