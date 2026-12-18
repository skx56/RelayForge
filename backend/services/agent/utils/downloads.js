import { randomUUID } from "node:crypto";
import { redis } from "../../../shared/config/db.js";
import { hosted } from "../config/local.js";
import { uploadToS3 } from "./uploadToS3.js";
export async function saveDownload(userId, buffer, extension, type) {
  if (hosted && process.env.AWS_BUCKET_NAME)
    return uploadToS3(buffer, extension, type);
  const id = randomUUID();
  await redis.set(
    "download:" + userId + ":" + id,
    JSON.stringify({
      type,
      extension,
      data: Buffer.from(buffer).toString("base64"),
    }),
    "EX",
    600,
  );
  const path = "/agent/download/" + id;
  return {
    content:
      "[Download " +
      extension.toUpperCase() +
      "](" +
      path +
      ")\n\nLink expires in 10 minutes.",
    images: type.startsWith("image/") ? [path] : [],
  };
}
export async function download(req, res) {
  const raw = await redis.get("download:" + req.user._id + ":" + req.params.id);
  if (!raw)
    return res.status(404).json({ message: "File unavailable or expired" });
  const { type, extension, data } = JSON.parse(raw);
  res
    .set({
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
      "Content-Disposition":
        'attachment; filename="RelayForge.' + extension + '"',
    })
    .type(type)
    .send(Buffer.from(data, "base64"));
}
