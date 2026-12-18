import express from "express";
import cookieParser from "cookie-parser";
import { connectDb } from "./config/db.js";
export async function serve(port, routes) {
  await connectDb();
  const app = express();
  app.get("/healthz", async (req, res) => {
    const { redis } = await import("./config/db.js");
    await redis.ping();
    res.json({ ok: true });
  });
  app.use(cookieParser(), express.json({ limit: "2mb" }), routes);
  app.use((error, req, res, next) => {
    if (error.code === "LIMIT_FILE_SIZE")
      return res.status(413).json({ message: "File exceeds 8 MiB" });
    console.error(error.name, error.code || error.status);
    if (res.headersSent) return next(error);
    res.status(error.status || 500).json({
      message: error.expose
        ? error.message
        : "Service unavailable. Check the server configuration.",
    });
  });
  app.listen(port, process.env.BIND_HOST || "127.0.0.1", () =>
    console.log("Listening on", port),
  );
}
export function fail(status, message) {
  throw Object.assign(new Error(message), { status, expose: true });
}
