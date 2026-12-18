import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { X } from "lucide-react";
import api from "../utils/axios";
import { getCurrentUser } from "../features/getCurrentUser";
async function loadCheckout() {
  if (window.Razorpay) return;
  await new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = resolve;
    script.onerror = () => reject(new Error("Checkout unavailable"));
    document.head.appendChild(script);
  });
}
export default function BillingDrawer({ close }) {
  const user = useSelector((s) => s.user),
    dispatch = useDispatch();
  const [plans, setPlans] = useState({}),
    [error, setError] = useState("");
  useEffect(() => {
    api
      .get("/billing/plans")
      .then(({ data }) => setPlans(data))
      .catch(() => setError("Plans unavailable"));
  }, []);
  async function buy(plan) {
    try {
      setError("");
      const {
        data: { order, key },
      } = await api.post("/billing/create-order", { plan });
      await loadCheckout();
      new window.Razorpay({
        order_id: order.id,
        key,
        amount: order.amount,
        currency: "INR",
        name: "RelayForge",
        prefill: { email: user.email, name: user.name },
        handler: async (payment) => {
          try {
            await api.post("/billing/verify-payment", payment);
            await dispatch(getCurrentUser());
            close();
          } catch {
            setError("Could not verify payment. Keep the order ID " + order.id);
          }
        },
      }).open();
    } catch (e) {
      setError(e.response?.data?.message || e.message);
    }
  }
  return (
    <div className="overlay drawer">
      <section>
        <header>
          <strong>Billing</strong>
          <button onClick={close} aria-label="Close billing">
            <X />
          </button>
        </header>
        <h1>{user.plan} Plan</h1>
        <div>
          {user.credits} / {user.totalCredits} credits
        </div>
        <progress
          className="w-full accent-violet-600"
          value={user.credits}
          max={user.totalCredits}
        />
        {Object.entries(plans).map(([id, p]) => (
          <section key={id}>
            <strong>
              {p.name} · ₹{p.amount}
            </strong>
            {p.credits} credits for {p.validity} days
            <button className="primary" onClick={() => buy(id)}>
              Upgrade
            </button>
          </section>
        ))}
        <em>Test checkout only. Upgrading replaces the current balance.</em>
        <p role="alert">{error}</p>
      </section>
    </div>
  );
}
