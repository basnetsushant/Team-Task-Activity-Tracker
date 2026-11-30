import type { Request, Response } from "express";
import {
  projectSchema,
  updateProjectSchema,
} from "../validators/project.validator.js";
import {
  editProject,
  getAllProjects,
  getProjectById,
  newProject,
  removeProject,
} from "../services/project.service.js";

// reusable error handler
const handleProjectError = (error: unknown, res: Response, context: string) => {
  if (error instanceof Error && error.message === "PROJECT_NOT_FOUND") {
    return res
      .status(404)
      .json({ success: false, message: "Project not found" });
  }
  if (error instanceof Error && error.message === "FORBIDDEN") {
    return res.status(403).json({ success: false, message: "Access denied" });
  }
  console.error(`${context} error:`, error);
  return res
    .status(500)
    .json({ success: false, message: "Internal server error" });
};

export const createProject = async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const { success, data, error } = projectSchema.safeParse(req.body);

    if (!success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: error.flatten().fieldErrors,
      });
    }

    const project = await newProject(data, userId);

    return res.status(201).json({
      success: true,
      message: "Project created successfully",
      data: project,
    });
  } catch (error) {
    return handleProjectError(error, res, "Create project");
  }
};

export const getProjects = async (req: Request, res: Response) => {
  try {
    const projects = await getAllProjects(req.user!.userId);

    return res.status(200).json({
      success: true,
      message: "Projects fetched successfully",
      data: projects,
    });
  } catch (error) {
    return handleProjectError(error, res, "Fetch projects");
  }
};

export const getProject = async (req: Request, res: Response) => {
  try {
    const id = req.params["id"] as string;
    const project = await getProjectById(id, req.user!.userId);

    return res.status(200).json({
      success: true,
      message: "Project fetched successfully",
      data: project,
    });
  } catch (error) {
    return handleProjectError(error, res, "Fetch project");
  }
};

export const updateProject = async (req: Request, res: Response) => {
  try {
    const id = req.params["id"] as string;
    const { success, data, error } = updateProjectSchema.safeParse(req.body);

    if (!success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: error.flatten().fieldErrors,
      });
    }

    const project = await editProject(id, data, req.user!.userId);

    return res.status(200).json({
      success: true,
      message: "Project updated successfully",
      data: project,
    });
  } catch (error) {
    return handleProjectError(error, res, "Update project");
  }
};

export const deleteProject = async (req: Request, res: Response) => {
  try {
    const id = req.params["id"] as string;
    await removeProject(id, req.user!.userId);

    return res.status(200).json({
      success: true,
      message: "Project deleted successfully",
    });
  } catch (error) {
    return handleProjectError(error, res, "Delete project");
  }
};
