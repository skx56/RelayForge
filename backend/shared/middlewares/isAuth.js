import { redis } from "../config/db.js";
import User from "../../services/auth/models/user.model.js";
export async function isAuth(req, res, next) {
  const id = req.cookies.session;
  const uid = id && (await redis.get("session-" + id));
  req.user = uid && (await User.findById(uid));
  if (!req.user) return res.status(401).json({ message: "Please sign in" });
  if (req.user.planExpiresAt && req.user.planExpiresAt <= new Date()) {
    await User.updateOne(
      { _id: req.user._id, planExpiresAt: { $lte: new Date() } },
      {
        $set: { plan: "free", credits: 100, totalCredits: 100 },
        $unset: { planExpiresAt: 1 },
      },
    );
    req.user = await User.findById(uid);
  }
  next();
}
