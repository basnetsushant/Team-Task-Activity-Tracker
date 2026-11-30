import type { Request, Response } from "express";
import { projectSchema } from "../validators/project.validator.js";
import {
  getAllProjects,
  getProjectById,
  newProject,
} from "../services/project.service.js";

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
    console.error("Create project error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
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
    console.error("Fetch project error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
export const getProject = async (req: Request, res: Response) => {
  try {
    const id = req.params.id;
    const project = await getProjectById(id, req.user!.userId);

    return res.status(200).json({
      success: true,
      message: "Project fetched successfully",
      data: project,
    });
  } catch (error) {
    console.error("Fetch project error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
export const updateProject = async (req: Request, res: Response) => {};
export const deleteProject = async (req: Request, res: Response) => {};
