import { Router } from "express";
import { login, logout, register } from "../controllers/auth.controller.js";
import { rateLimitMiddleware } from "../middlewares/rateLimit.middleware.js";
import { authenticate } from "../middlewares/auth.middleware.js";

const router = Router();

// Rate limited — max 10 requests per IP per 15 minutes
router.post("/register", rateLimitMiddleware, register);
router.post("/login", rateLimitMiddleware, login);
router.post("/logout", authenticate, logout);

export default router;
