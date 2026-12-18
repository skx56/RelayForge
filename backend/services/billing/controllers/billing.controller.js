import Razorpay from "razorpay";
import { createHmac, timingSafeEqual } from "node:crypto";
import { PLANS } from "../config/Plans.js";
import Payment from "../models/payment.model.js";
import User from "../../auth/models/user.model.js";
import { fail } from "../../../shared/server.js";
function client() {
  const { RAZORPAY_KEY_ID: key_id, RAZORPAY_KEY_SECRET: key_secret } =
    process.env;
  if (
    !key_id?.startsWith("rzp_test_") ||
    !key_secret ||
    process.env.DEMO_MODE === "true"
  )
    fail(
      503,
      "Configure Razorpay test keys and disable demo mode to use checkout.",
    );
  return new Razorpay({ key_id, key_secret });
}
export async function createOrder(req, res) {
  const { plan } = req.body;
  if (typeof plan !== "string" || !Object.hasOwn(PLANS, plan))
    fail(400, "Invalid plan");
  const selected = PLANS[plan];
  const order = await client().orders.create({
    amount: selected.amount * 100,
    currency: "INR",
  });
  await Payment.create({
    userId: req.user._id,
    plan,
    orderId: order.id,
    amount: order.amount,
    credits: selected.credits,
  });
  res.json({ order, key: process.env.RAZORPAY_KEY_ID });
}
export async function verifyPayment(req, res) {
  const {
    razorpay_order_id: orderId,
    razorpay_payment_id: paymentId,
    razorpay_signature: signature,
  } = req.body;
  if (
    ![orderId, paymentId, signature].every(
      (v) => typeof v === "string" && v.length > 0,
    )
  )
    fail(400, "Incomplete payment");
  const razorpay = client();
  const order = await Payment.findOne({ orderId, userId: req.user._id });
  if (!order) fail(404, "Unknown order");
  const digest = createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(order.orderId + "|" + paymentId)
    .digest();
  if (
    !/^[a-f0-9]{64}$/i.test(signature) ||
    !timingSafeEqual(digest, Buffer.from(signature, "hex"))
  )
    fail(400, "Invalid signature");
  const payment = await razorpay.payments.fetch(paymentId);
  if (
    payment.status !== "captured" ||
    payment.order_id !== orderId ||
    payment.currency !== "INR" ||
    Number(payment.amount) !== order.amount
  )
    fail(409, "Payment has not been confirmed");
  await User.updateOne(
    { _id: req.user._id, creditedOrders: { $ne: orderId } },
    {
      $addToSet: { creditedOrders: orderId },
      $set: {
        plan: order.plan,
        totalCredits: order.credits,
        credits: order.credits,
        planExpiresAt: new Date(
          Date.now() + PLANS[order.plan].validity * 86400000,
        ),
      },
    },
  );
  await Payment.updateOne({ orderId }, { $set: { paymentId, status: "paid" } });
  res.json({ verified: true });
}
