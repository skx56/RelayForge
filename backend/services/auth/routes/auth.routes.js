import { Router } from "express";
import {
  login,
  logout,
  getCurrentUser,
} from "../controllers/auth.controller.js";
import { isAuth } from "../../../shared/middlewares/isAuth.js";
export default Router()
  .post("/login", login)
  .post("/logout", logout)
  .get("/me", isAuth, getCurrentUser);
