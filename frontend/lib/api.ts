// Central API client — all backend calls go through here
// Automatically attaches Authorization header when token exists

import { getToken } from "./auth";
import type {
  ApiResponse,
  PaginatedTasks,
  Project,
  Task,
  User,
} from "@/types";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api";

// Base fetch wrapper — handles auth header and error parsing
async function request<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getToken();

  const res = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const json = await res.json();

  if (!res.ok) {
    throw json; // throws ApiError shape — catch in components
  }

  return json as T;
}

// ─── Auth ──────────────────────────────────────────────────────────────────

export const authApi = {
  register: (data: { name: string; email: string; password: string }) =>
    request<ApiResponse<User>>("/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  login: (data: { email: string; password: string }) =>
    request<{ success: boolean; message: string; token: string }>(
      "/auth/login",
      { method: "POST", body: JSON.stringify(data) },
    ),

  logout: () =>
    request<ApiResponse<null>>("/auth/logout", { method: "POST" }),
};

// ─── Profile ───────────────────────────────────────────────────────────────

export const profileApi = {
  get: () => request<ApiResponse<User>>("/profile"),
};

// ─── Projects ──────────────────────────────────────────────────────────────

export const projectsApi = {
  list: () => request<ApiResponse<Project[]>>("/projects"),

  get: (id: string) => request<ApiResponse<Project>>(`/projects/${id}`),

  create: (data: { name: string; description?: string }) =>
    request<ApiResponse<Project>>("/projects", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  update: (id: string, data: { name?: string; description?: string }) =>
    request<ApiResponse<Project>>(`/projects/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  delete: (id: string) =>
    request<ApiResponse<null>>(`/projects/${id}`, { method: "DELETE" }),
};

// ─── Tasks ─────────────────────────────────────────────────────────────────

export type TaskQueryParams = {
  status?: string;
  priority?: string;
  search?: string;
  page?: number;
  limit?: number;
};

export const tasksApi = {
  list: (projectId: string, params: TaskQueryParams = {}) => {
    const query = new URLSearchParams();
    if (params.status) query.set("status", params.status);
    if (params.priority) query.set("priority", params.priority);
    if (params.search) query.set("search", params.search);
    if (params.page) query.set("page", String(params.page));
    if (params.limit) query.set("limit", String(params.limit));

    const qs = query.toString();
    return request<ApiResponse<PaginatedTasks>>(
      `/projects/${projectId}/tasks${qs ? `?${qs}` : ""}`,
    );
  },

  get: (projectId: string, taskId: string) =>
    request<ApiResponse<Task>>(`/projects/${projectId}/tasks/${taskId}`),

  create: (projectId: string, data: Partial<Task>) =>
    request<ApiResponse<Task>>(`/projects/${projectId}/tasks`, {
      method: "POST",
      body: JSON.stringify(data),
    }),

  update: (projectId: string, taskId: string, data: Partial<Task>) =>
    request<ApiResponse<Task>>(`/projects/${projectId}/tasks/${taskId}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  delete: (projectId: string, taskId: string) =>
    request<ApiResponse<null>>(`/projects/${projectId}/tasks/${taskId}`, {
      method: "DELETE",
    }),
};
