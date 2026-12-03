import prisma from "../config/database.js";
import redis from "../config/redis.js";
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
  // Get all matching keys then delete them all
  const keys = await redis.keys(`tasks:${projectId}:${userId}:*`);
  if (keys.length > 0) await redis.del(...keys);
  await invalidateAllTasksCache(userId);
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

  // Check cache first
  const cacheKey = `tasks:${projectId}:${userId}:${status ?? ""}:${priority ?? ""}:${search ?? ""}:${page}:${limit}`;

  const cached = await redis.get(cacheKey);
  if (cached) {
    return JSON.parse(cached);
  }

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

  const result = {
    tasks,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };

  // Store in cache for 60 seconds
  await redis.setex(cacheKey, 120, JSON.stringify(result));
  return result;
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

  // Get all matching keys then delete them all
  const keys = await redis.keys(`tasks:${projectId}:${userId}:*`);
  if (keys.length > 0) await redis.del(...keys);
  await invalidateAllTasksCache(userId);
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

  // Get all matching keys then delete them all
  const keys = await redis.keys(`tasks:${projectId}:${userId}:*`);
  if (keys.length > 0) await redis.del(...keys);
  await invalidateAllTasksCache(userId);
};

// All tasks across every project owned by the user
// Used by the dashboard + My Tasks page
export const getAllUserTasks = async (userId: string, query: TaskQuery) => {
  const { status, priority, search, page, limit } = query;

  // Cache-aside, same pattern as getAllTasks but namespaced under "all"
  const cacheKey = `tasks:all:${userId}:${status ?? ""}:${priority ?? ""}:${search ?? ""}:${page}:${limit}`;

  const cached = await redis.get(cacheKey);
  if (cached) {
    return JSON.parse(cached);
  }

  // Filter: task's project must belong to the logged-in user
  const where = {
    project: { owner_id: userId },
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
      include: {
        project: { select: { id: true, name: true } },
      },
    }),
    prisma.task.count({ where }),
  ]);

  const result = {
    tasks,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };

  await redis.setex(cacheKey, 120, JSON.stringify(result));
  return result;
};

// Invalidate the "all tasks" cache for a user
// Called from newTask / editTask / removeTask
export const invalidateAllTasksCache = async (userId: string) => {
  const keys = await redis.keys(`tasks:all:${userId}:*`);
  if (keys.length > 0) await redis.del(...keys);
};
