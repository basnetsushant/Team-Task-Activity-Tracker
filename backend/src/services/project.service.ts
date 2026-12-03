import prisma from "../config/database.js";
import type { ProjectInput } from "../validators/project.validator.js";

type UpdateProjectInput = {
  name?: string | undefined;
  description?: string | undefined;
};

export const newProject = async (data: ProjectInput, userId: string) => {
  const { name, description } = data;
  const project = await prisma.project.create({
    data: {
      name,
      description: description ?? null,
      owner_id: userId,
    },
  });

  return project;
};

export const getAllProjects = async (userId: string) => {
const projects = await prisma.project.findMany({
  where: { owner_id: userId },
  include: {
    _count: {
      select: { tasks: true },   
    },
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

export const editProject = async (
  id: string,
  data: UpdateProjectInput,
  userId: string,
) => {
  const { name, description } = data;
  await getProjectById(id, userId);
  const updatedProject = await prisma.project.update({
    where: { id },
    data: {
      ...(data.name !== undefined && { name: data.name }),
      ...(data.description !== undefined && { description: data.description }),
    },
  });
  return updatedProject;
};

export const removeProject = async (id: string, userId: string) => {
  await getProjectById(id, userId);
  await prisma.project.delete({
    where: {
      id,
    },
  });
};
