import prisma from "../config/database.js";
import type { TaskInput, TaskQuery } from "../validators/task.validator.js";

export const newTask = async (
  data: TaskInput,
  projectId: string,
  userId: string,
) => {
  const { title, description, priority, status, assignee_id, due_date } = data;

  const project = await prisma.project.findUnique({ where: { id: projectId } });
  if (!project) throw new Error("PROJECT_NOT_FOUND");
  if (project.owner_id !== userId) throw new Error("FORBIDDEN");

  const task = await prisma.task.create({
    data: {
      title,
      description: description ?? null,
      priority,
      status,
      assignee_id: assignee_id ?? null,
      due_date: due_date ? new Date(due_date) : null,
      project_id: projectId,
    },
  });

  return task;
};

export const getAllTasks = async (
  projectId: string,
  userId: string,
  query: TaskQuery,
) => {
  const project = await prisma.project.findUnique({ where: { id: projectId } });
  if (!project) throw new Error("PROJECT_NOT_FOUND");
  if (project.owner_id !== userId) throw new Error("FORBIDDEN");

  const { status, priority, search, page, limit } = query;

  const where = {
    project_id: projectId,
    ...(status && { status }),
    ...(priority && { priority }),
    ...(search && {
      title: { contains: search, mode: "insensitive" as const },
    }),
  };

  const [tasks, total] = await Promise.all([
    prisma.task.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { created_at: "desc" },
    }),
    prisma.task.count({ where }),
  ]);

  return {
    tasks,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
};
