import "dotenv/config";
import mongoose from "mongoose";
import Redis from "ioredis";
export const redis = new Redis(
  process.env.REDIS_URL || "redis://localhost:6379",
);
export const connectDb = () =>
  mongoose.connect(
    process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/relayforge",
  );
