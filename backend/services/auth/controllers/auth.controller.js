import { initializeApp, cert } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { randomUUID } from "node:crypto";
import User from "../models/user.model.js";
import { redis } from "../../../shared/config/db.js";
import { fail } from "../../../shared/server.js";
const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
initializeApp(
  serviceAccount ? { credential: cert(JSON.parse(serviceAccount)) } : undefined,
);
const ttl = 7 * 24 * 3600;
export async function login(req, res) {
  let profile;
  if (
    process.env.DEMO_MODE === "true" &&
    process.env.NODE_ENV !== "production" &&
    req.body.demo
  ) {
    profile = { uid: "demo", name: "Virtual Code", email: "demo@example.test" };
  } else {
    profile = await getAuth()
      .verifyIdToken(req.body.token)
      .catch(() => fail(401, "Invalid Google token"));
  }
  const { uid, name, email, picture } = profile;
  const user = await User.findOneAndUpdate(
    { uid },
    { $set: { name, email, avatar: picture } },
    { upsert: true, returnDocument: "after" },
  );
  const sessionId = randomUUID();
  await redis.set("session-" + sessionId, String(user._id), "EX", ttl);
  res
    .cookie("session", sessionId, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: ttl * 1000,
    })
    .json(user);
}
export async function logout(req, res) {
  await redis.del("session-" + req.cookies.session);
  res.clearCookie("session").json({ message: "Logged out" });
}
export const getCurrentUser = (req, res) => res.json(req.user);
