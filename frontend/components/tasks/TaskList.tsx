"use client";

import { projectsApi, tasksApi } from "@/lib/api";
import { Project, Task } from "@/types";
import { useEffect, useState } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { EllipsisVertical, PenLine, Plus, Search, Trash } from "lucide-react";

import { Badge } from "../ui/badge";
import { formatDate } from "@/lib/utils";
import { Button } from "../ui/button";
import TaskForm from "./TaskForm";
import { Input } from "../ui/input";

const selectClass =
  "h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs ";

export default function TaskList({ projectId }: { projectId: string }) {
  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    const fetchProject = async () => {
      try {
        const response = await projectsApi.get(projectId);
        setProject(response.data.data);
      } catch (error: any) {
        setError(error.response?.data?.message ?? "Failed to load project");
      }
    };
    fetchProject();
  }, [projectId]);

  useEffect(() => {
    const fetchTasks = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await tasksApi.list(projectId, {
          status: status || undefined,
          priority: priority || undefined,
          search: debouncedSearch || undefined,
          page,
          limit: 10,
        });

        setTasks(response.data.data.tasks);
      } catch (error: any) {
        setError(error.response?.data?.message ?? "Failed to load tasks");
      } finally {
        setLoading(false);
      }
    };
    fetchTasks();
  }, [projectId, page, status, priority, debouncedSearch]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    setPage(1);
  }, [status, priority, debouncedSearch]);

  return (
    <div>
      {/* Header */}
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold">
            {project ? project.name : "Project"}
          </h1>
          <p className="text-muted-foreground">
            {project?.description ?? "Tasks for this project."}
          </p>
        </div>
        <TaskForm>
          <Button className="bg-green-600 hover:bg-green-700">
            <Plus /> New Task
          </Button>
        </TaskForm>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
          <Input
            placeholder="Search tasks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-56 pl-8"
          />
        </div>
        <select
          value={status}
          aria-label="Filter by status"
          className={selectClass}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">All statuses</option>
          <option value="TODO">Todo</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="DONE">Done</option>
        </select>

        <select
          aria-label="Filter by priority"
          className={selectClass}
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
        >
          <option value="">All priorities</option>
          <option value="LOW">Low</option>
          <option value="MEDIUM">Medium</option>
          <option value="HIGH">High</option>
        </select>
      </div>

      {/* Task table */}
      {loading ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          Loading tasks...
        </p>
      ) : tasks.length > 0 ? (
        <div className="overflow-x-auto rounded-lg border mt-10">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted">
                <TableHead>Task</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead className="w-10">Actions</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="text-center"
                  >
                    Loading tasks...
                  </TableCell>
                </TableRow>
              ) : error ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="text-center text-red-500"
                  >
                    {error}
                  </TableCell>
                </TableRow>
              ) : tasks.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="text-center"
                  >
                    No tasks found.
                  </TableCell>
                </TableRow>
              ) : (
                tasks.map((task) => (
                  <Dialog key={task.id}>
                    <TableRow>
                      <DialogTrigger
                        render={
                          <TableCell className="cursor-pointer">
                            <p className="font-semibold">{task.title}</p>
                          </TableCell>
                        }
                      />

                      <DialogTrigger
                        render={
                          <TableCell className="cursor-pointer">
                            <p className="text-sm">{task.description}</p>
                          </TableCell>
                        }
                      />

                      <TableCell>
                        <Badge
                          variant="outline"
                          className={
                            task.priority === "HIGH"
                              ? "border-red-500 text-red-600"
                              : task.priority === "MEDIUM"
                                ? "border-yellow-500 text-yellow-600"
                                : "border-green-500 text-green-600"
                          }
                        >
                          {task.priority}
                        </Badge>
                      </TableCell>

                      <TableCell>
                        <Badge
                          variant="outline"
                          className={
                            task.status === "DONE"
                              ? "border-green-500 text-green-600"
                              : task.status === "IN_PROGRESS"
                                ? "border-blue-500 text-blue-600"
                                : "border-yellow-500 text-yellow-600"
                          }
                        >
                          {task.status}
                        </Badge>
                      </TableCell>

                      <TableCell className="whitespace-nowrap text-sm">
                        {formatDate(task.due_date)}
                      </TableCell>

                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            render={
                              <Button
                                variant="ghost"
                                size="icon"
                                aria-label="Task actions"
                              >
                                <EllipsisVertical className="h-4 w-4" />
                              </Button>
                            }
                          />

                          <DropdownMenuContent align="end">
                            <DropdownMenuItem>
                              <PenLine /> Edit
                            </DropdownMenuItem>

                            <DropdownMenuSeparator />

                            <DropdownMenuItem variant="destructive">
                              <Trash /> Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>

                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>{task.title}</DialogTitle>

                        <DialogDescription>
                          {task.description}
                        </DialogDescription>
                      </DialogHeader>

                      <div className="space-x-4 flex justify-between items-center">
                        <div>
                          <p className="text-sm font-medium">Priority</p>
                          <Badge
                            variant="outline"
                            className={
                              task.priority === "HIGH"
                                ? "border-red-500 text-red-600"
                                : task.priority === "MEDIUM"
                                  ? "border-yellow-500 text-yellow-600"
                                  : "border-green-500 text-green-600"
                            }
                          >
                            {task.priority}
                          </Badge>
                        </div>

                        <div>
                          <p className="text-sm font-medium">Status</p>
                          <Badge
                            variant="outline"
                            className={
                              task.status === "DONE"
                                ? "border-green-500 text-green-600"
                                : task.status === "IN_PROGRESS"
                                  ? "border-blue-500 text-blue-600"
                                  : "border-yellow-500 text-yellow-600"
                            }
                          >
                            {task.status}
                          </Badge>
                        </div>

                        <div>
                          <p className="text-sm font-medium">Due Date</p>
                          <p className="text-sm text-muted-foreground">
                            {formatDate(task.due_date)}
                          </p>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      ) : (
        <p className="py-8 text-center text-sm text-muted-foreground">yoo</p>
      )}
    </div>
  );
}
