import axios from "axios";
import { getToken, removeToken } from "./auth";
import { ApiResponse, User, Project, Task, PaginatedTasks } from "@/types";

// Task write payload — sent to create/update endpoints
export interface TaskPayload {
  title: string;
  description?: string;
  status?: "TODO" | "IN_PROGRESS" | "DONE";
  priority?: "LOW" | "MEDIUM" | "HIGH";
  due_date?: string; // ISO datetime string
  assignee_id?: string;
}

// 1. Create axios instance with base URL
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api",
});

// 2. Request interceptor — attach token to every request
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 3. Response interceptor — handle 401 (Unauthorized) errors globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // If 401 Unauthorized, user's session is invalid (account deleted, token expired, etc.)
    if (error.response?.status === 401) {
      removeToken();
      // Redirect to unauthorized page
      // if (typeof window !== "undefined") {
      //   window.location.href = "/unauthorized";
      // }
    }
    return Promise.reject(error);
  },
);

//  Auth API
export const authApi = {
  login: function (body: { email: string; password: string }) {
    return api.post<ApiResponse<{ token: string }>>("/auth/login", body);
  },

  register: (body: { name: string; email: string; password: string }) =>
    api.post<ApiResponse<{ token: string }>>("/auth/register", body),

  logout: () => api.post<ApiResponse<null>>("/auth/logout"),
};

//  Profile API
export const profileApi = {
  get: () => api.get<ApiResponse<User>>("/profile"),

  update: (body: { name?: string; email?: string }) =>
    api.patch<ApiResponse<User>>("/profile", body),

  changePassword: (body: { currentPassword: string; newPassword: string }) =>
    api.post<ApiResponse<null>>("/profile/change-password", body),
};

//  Projects API
export const projectsApi = {
  list: () => api.get<ApiResponse<Project[]>>("/projects"),

  create: (body: { name: string; description?: string }) =>
    api.post<ApiResponse<Project>>("/projects", body),

  update: (id: string, body: { name?: string; description?: string }) =>
    api.patch<ApiResponse<Project>>(`/projects/${id}`, body),

  delete: (id: string) => api.delete<ApiResponse<null>>(`/projects/${id}`),

  get: (id: string) => api.get<ApiResponse<Project>>(`/projects/${id}`),
};

//  Tasks API ──
export const tasksApi = {
  // All tasks across the user's projects (dashboard + My Tasks page)
  listAll: (params?: {
    status?: string;
    priority?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) => api.get<ApiResponse<PaginatedTasks>>("/tasks", { params }),

  // All tasks assigned to the current user
  listAssigned: (params?: {
    status?: string;
    priority?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) => api.get<ApiResponse<PaginatedTasks>>("/tasks/assigned", { params }),

  list: (
    projectId: string,
    params?: {
      status?: string;
      priority?: string;
      search?: string;
      page?: number;
      limit?: number;
    },
  ) =>
    api.get<ApiResponse<PaginatedTasks>>(`/projects/${projectId}/tasks`, {
      params,
    }),

  create: (projectId: string, body: TaskPayload) =>
    api.post<ApiResponse<Task>>(`/projects/${projectId}/tasks`, body),

  update: (projectId: string, taskId: string, body: Partial<TaskPayload>) =>
    api.patch<ApiResponse<Task>>(
      `/projects/${projectId}/tasks/${taskId}`,
      body,
    ),

  delete: (projectId: string, taskId: string) =>
    api.delete<ApiResponse<null>>(`/projects/${projectId}/tasks/${taskId}`),
};
