import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware.js";
import { getAssignedTasksHandler, getUserTasks } from "../controllers/task.controller.js";

// All-tasks routes (across every project owned by the user)
// Mounted at /api/tasks — NOT nested under a project
const router = Router();

router.get("/", authenticate, getUserTasks);
router.get("/assigned", authenticate, getAssignedTasksHandler);

export default router;
