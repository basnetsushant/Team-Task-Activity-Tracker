import prisma from "../config/database.js";
import type {
  TaskInput,
  TaskQuery,
  UpdateTaskInput,
} from "../validators/task.validator.js";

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

export const getTaskById = async (
  projectId: string,
  taskId: string,
  userId: string,
) => {
  const project = await prisma.project.findUnique({ where: { id: projectId } });
  if (!project) throw new Error("PROJECT_NOT_FOUND");
  if (project.owner_id !== userId) throw new Error("FORBIDDEN");
  const task = await prisma.task.findUnique({
    where: {
      id: taskId,
    },
  });
  if (!task) throw new Error("TASK_NOT_FOUND");

  return task;
};
export const editTask = async (
  projectId: string,
  taskId: string,
  data: UpdateTaskInput,
  userId: string,
) => {
  //   const { assignee_id, description, due_date, priority, status, title } = data;

  const project = await prisma.project.findUnique({ where: { id: projectId } });
  if (!project) throw new Error("PROJECT_NOT_FOUND");
  if (project.owner_id !== userId) throw new Error("FORBIDDEN");

  const task = await prisma.task.findUnique({ where: { id: taskId } });
  if (!task) throw new Error("TASK_NOT_FOUND");
  if (task.project_id !== projectId) throw new Error("TASK_NOT_FOUND");

  const updatedTask = await prisma.task.update({
    where: {
      id: taskId,
    },
    data: {
      ...(data.title !== undefined && { title: data.title }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.assignee_id !== undefined && { assignee_id: data.assignee_id }),
      ...(data.due_date !== undefined && { due_date: new Date(data.due_date) }),
      ...(data.status !== undefined && { status: data.status }),
      ...(data.priority !== undefined && { priority: data.priority }),
    },
  });

  return updatedTask;
};

export const removeTask = async (
  projectId: string,
  taskId: string,
  userId: string,
) => {
  const project = await prisma.project.findUnique({ where: { id: projectId } });
  if (!project) throw new Error("PROJECT_NOT_FOUND");
  if (project.owner_id !== userId) throw new Error("FORBIDDEN");

  const task = await prisma.task.findUnique({ where: { id: taskId } });
  if (!task) throw new Error("TASK_NOT_FOUND");
  if (task.project_id !== projectId) throw new Error("TASK_NOT_FOUND");

  await prisma.task.delete({
    where: {
      id: taskId,
    },
  });
};
