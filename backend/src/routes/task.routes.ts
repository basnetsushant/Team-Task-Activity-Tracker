import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware.js";
import {
  createTask,
  deleteTask,
  getTask,
  getTasks,
  updateTask,
} from "../controllers/task.controller.js";

// mergeParams: true is required so this router can access
// :projectId from the parent route defined in app.ts
const router = Router({ mergeParams: true });

router.post("/", authenticate, createTask);
router.get("/", authenticate, getTasks);
router.get("/:id", authenticate, getTask);
router.patch("/:id", authenticate, updateTask);
router.delete("/:id", authenticate, deleteTask);

export default router;
