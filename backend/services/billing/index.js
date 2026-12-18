import { Router } from "express";
import { serve } from "../../shared/server.js";
import { isAuth } from "../../shared/middlewares/isAuth.js";
import {
  createOrder,
  verifyPayment,
} from "./controllers/billing.controller.js";
import { PLANS } from "./config/Plans.js";
await serve(
  8004,
  Router()
    .use(isAuth)
    .get("/plans", (req, res) => res.json(PLANS))
    .post("/create-order", createOrder)
    .post("/verify-payment", verifyPayment),
);
