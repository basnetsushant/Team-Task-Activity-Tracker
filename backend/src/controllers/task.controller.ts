import type { Request, Response } from "express";
import { taskQuerySchema, taskSchema } from "../validators/task.validator.js";
import { getAllTasks, newTask } from "../services/task.service.js";

// Reusable error handler for task-specific errors
const handleTaskError = (error: unknown, res: Response, context: string) => {
  if (error instanceof Error && error.message === "PROJECT_NOT_FOUND") {
    return res
      .status(404)
      .json({ success: false, message: "Project not found" });
  }
  if (error instanceof Error && error.message === "TASK_NOT_FOUND") {
    return res.status(404).json({ success: false, message: "Task not found" });
  }
  if (error instanceof Error && error.message === "FORBIDDEN") {
    return res.status(403).json({ success: false, message: "Access denied" });
  }
  console.error(`${context} error:`, error);
  return res
    .status(500)
    .json({ success: false, message: "Internal server error" });
};

export const createTask = async (req: Request, res: Response) => {
  try {
    const projectId = req.params["projectId"] as string;
    const userId = req.user!.userId;

    const { success, data, error } = taskSchema.safeParse(req.body);

    if (!success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: error.flatten().fieldErrors,
      });
    }

    const task = await newTask(data, projectId, userId);

    return res.status(201).json({
      success: true,
      message: "Task created successfully",
      data: task,
    });
  } catch (error) {
    return handleTaskError(error, res, "Create task");
  }
};

export const getTasks = async (req: Request, res: Response) => {
  try {
    const projectId = req.params["projectId"] as string;

    const { success, data: query, error } = taskQuerySchema.safeParse(req.query);
    if (!success) {
      return res.status(400).json({
        success: false,
        message: "Invalid query parameters",
        errors: error.flatten().fieldErrors,
      });
    }

    const result = await getAllTasks(projectId, req.user!.userId, query);

    return res.status(200).json({
      success: true,
      message: "Tasks fetched successfully",
      data: result,
    });
  } catch (error) {
    return handleTaskError(error, res, "Fetch tasks");
  }
};
export const getTask = async (req: Request, res: Response) => {};
export const updateTask = async (req: Request, res: Response) => {};
export const deleteTask = async (req: Request, res: Response) => {};
