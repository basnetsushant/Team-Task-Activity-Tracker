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

  // If assignee_id is provided, resolve it to a UUID
  let resolvedAssigneeId: string | null = null;
  if (assignee_id) {
    // Check if it's already a UUID or if it's an email
    const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(assignee_id);
    
    if (isUUID) {
      resolvedAssigneeId = assignee_id;
    } else {
      // Assume it's an email, look up the user
      const user = await prisma.user.findUnique({
        where: { email: assignee_id },
      });
      if (!user) throw new Error("USER_NOT_FOUND");
      resolvedAssigneeId = user.id;
    }
  }

  const task = await prisma.task.create({
    data: {
      title,
      description: description ?? null,
      priority,
      status,
      assignee_id: resolvedAssigneeId ?? null,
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
  const project = await prisma.project.findUnique({ where: { id: projectId } });
  if (!project) throw new Error("PROJECT_NOT_FOUND");

  const task = await prisma.task.findUnique({ where: { id: taskId } });
  if (!task) throw new Error("TASK_NOT_FOUND");
  if (task.project_id !== projectId) throw new Error("TASK_NOT_FOUND");

  // Permission check: user must be project owner OR task assignee
  const isOwner = project.owner_id === userId;
  const isAssignee = task.assignee_id === userId;

  if (!isOwner && !isAssignee) {
    throw new Error("FORBIDDEN");
  }

  // Assignees can only update status, not other fields
  if (isAssignee && !isOwner) {
    // Only allow status updates for assignees
    const allowedFields = Object.keys(data);
    const disallowedFields = allowedFields.filter(
      (field) => field !== "status",
    );
    if (disallowedFields.length > 0) {
      throw new Error("FORBIDDEN");
    }
  }

  // If assignee_id is provided, resolve it to a UUID
  let resolvedAssigneeId: string | undefined;
  if (data.assignee_id !== undefined) {
    if (data.assignee_id === null || data.assignee_id === "") {
      resolvedAssigneeId = null as any;
    } else {
      // Check if it's already a UUID or if it's an email
      const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(data.assignee_id);
      
      if (isUUID) {
        resolvedAssigneeId = data.assignee_id;
      } else {
        // Assume it's an email, look up the user
        const user = await prisma.user.findUnique({
          where: { email: data.assignee_id },
        });
        if (!user) throw new Error("USER_NOT_FOUND");
        resolvedAssigneeId = user.id;
      }
    }
  }

  const updatedTask = await prisma.task.update({
    where: {
      id: taskId,
    },
    data: {
      ...(data.title !== undefined && { title: data.title }),
      ...(data.description !== undefined && { description: data.description }),
      ...(resolvedAssigneeId !== undefined && { assignee_id: resolvedAssigneeId }),
      ...(data.due_date !== undefined && { due_date: new Date(data.due_date) }),
      ...(data.status !== undefined && { status: data.status }),
      ...(data.priority !== undefined && { priority: data.priority }),
    },
    include: {
      assignee: { select: { id: true, name: true, email: true } },
      project: { select: { id: true, name: true } },
    },
  });

  // Invalidate cache for both project owner and all affected assignees
  const keys = await redis.keys(`tasks:${projectId}:${project.owner_id}:*`);
  if (keys.length > 0) await redis.del(...keys);
  await invalidateAllTasksCache(project.owner_id);

  // Invalidate cache for previous assignee
  if (task.assignee_id) {
    await invalidateAssignedTasksCache(task.assignee_id);
  }

  // Invalidate cache for new assignee
  if (updatedTask.assignee_id && updatedTask.assignee_id !== task.assignee_id) {
    await invalidateAssignedTasksCache(updatedTask.assignee_id);
  }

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

// All tasks assigned to the user (across all projects owned by any user)
export const getAssignedTasks = async (userId: string, query: TaskQuery) => {
  const { status, priority, search, page, limit } = query;

  const cacheKey = `assigned_tasks:${userId}:${status ?? ""}:${priority ?? ""}:${search ?? ""}:${page}:${limit}`;

  const cached = await redis.get(cacheKey);
  if (cached) {
    return JSON.parse(cached);
  }

  const where = {
    assignee_id: userId,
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
        assignee: { select: { id: true, name: true, email: true } },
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

// Invalidate assigned tasks cache for a user
export const invalidateAssignedTasksCache = async (userId: string) => {
  const keys = await redis.keys(`assigned_tasks:${userId}:*`);
  if (keys.length > 0) await redis.del(...keys);
};
