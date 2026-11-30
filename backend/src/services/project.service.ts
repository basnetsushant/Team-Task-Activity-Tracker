import prisma from "../config/database.js";
import type { ProjectInput } from "../validators/project.validator.js";

export const newProject = async (data: ProjectInput, userId: string) => {
  const { name, description } = data;
  const project = await prisma.project.create({
    data: {
      name: name,
      description: description,
      owner_id: userId,
    },
  });

  return project;
};

export const getAllProjects = async (userId: string) => {
  const projects = await prisma.project.findMany({
    where: {
      owner_id: userId,
    },
  });
  return projects;
};

export const getProjectById = async (id: string, userId: string) => {
  const project = await prisma.project.findUnique({
    where: {
      id,
    },
  });

  if (!project) {
    throw new Error("PROJECT_NOT_FOUND");
  }
  if (project.owner_id !== userId) {
    throw new Error("FORBIDDEN");
  }

  return project;
};
