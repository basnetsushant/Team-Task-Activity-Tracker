import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware.js";
import { getAssignedTasksHandler } from "../controllers/task.controller.js";

// Assigned tasks route
// Mounted at /api/tasks — NOT nested under a project
const router = Router();

router.get("/assigned", authenticate, getAssignedTasksHandler);

export default router;
