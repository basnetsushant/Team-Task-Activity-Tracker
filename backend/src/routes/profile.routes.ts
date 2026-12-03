import { Router } from "express";
import {
  getProfile,
  patchProfile,
  changePasswordHandler,
} from "../controllers/profile.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";

const router = Router();

router.get("/", authenticate, getProfile);
router.patch("/", authenticate, patchProfile);
router.post("/change-password", authenticate, changePasswordHandler);

export default router;
