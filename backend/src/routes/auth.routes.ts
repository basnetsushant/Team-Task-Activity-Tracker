import { Router } from "express";
import { login, register } from "../controllers/auth.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);

// router.get("/projects", authenticate, getProjects);

export default router;
