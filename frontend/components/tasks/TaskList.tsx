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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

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
import { Spinner } from "../ui/spinner";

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
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [deleting, setDeleting] = useState<Task | null>(null);
  const [editing, setEditing] = useState<Task | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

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

        const data = response.data.data;
        setTasks(data.tasks);
        setTotal(data.total);
        setTotalPages(data.totalPages);
      } catch (error: any) {
        setError(error.response?.data?.message ?? "Failed to load tasks");
      } finally {
        setLoading(false);
      }
    };
    fetchTasks();
  }, [projectId, page, status, priority, debouncedSearch, refreshKey]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    setPage(1);
  }, [status, priority, debouncedSearch]);

  const hasFilters = status !== "" || priority !== "" || debouncedSearch !== "";

  async function handleDelete() {
    if (!deleting) return;
    setIsDeleting(true);
    try {
      await tasksApi.delete(projectId, deleting.id);
    } catch (err: any) {
      setError(err.response?.data?.message ?? "Failed to delete task");
    } finally {
      setDeleting(null);
      setIsDeleting(false);
    }
    setRefreshKey((k) => k + 1);
  }

  return (
    <div>
      {/* Error alert */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950 mb-6">
          <div className="flex gap-3">
            <div className="text-red-600 dark:text-red-400 flex-shrink-0">⚠️</div>
            <div className="flex-1">
              <h3 className="font-semibold text-red-900 dark:text-red-100">
                Failed to Load Project
              </h3>
              <p className="text-sm text-red-700 dark:text-red-300 mt-1">
                {error}
              </p>
              <p className="text-xs text-red-600 dark:text-red-400 mt-2">
                Try refreshing the page or contact support if the problem persists.
              </p>
            </div>
          </div>
        </div>
      )}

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
        {!error && project && (
          <TaskForm
            projectId={projectId}
            onSuccess={() => setRefreshKey((k) => k + 1)}
          >
            <Button className="bg-green-600 hover:bg-green-700">
              <Plus /> New Task
            </Button>
          </TaskForm>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 mt-6">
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
        {total === 0 ? (
          ""
        ) : (
          <span className="text-sm text-muted-foreground">
            {total} task{total === 1 ? "" : "s"}
          </span>
        )}
      </div>

      {/* Task table */}
      {loading ? (
        <div className="flex flex-col items-center justify-center text-center py-20">
          <Spinner className="w-6 h-6 mb-4" />
          <p className="text-sm text-muted-foreground">Loading tasks...</p>
        </div>
      ) : tasks.length > 0 ? (
        <div className="overflow-x-auto rounded-lg border mt-4">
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
              {tasks.map((task) => (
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
                          <DropdownMenuItem onClick={() => setEditing(task)}>
                            <PenLine /> Edit
                          </DropdownMenuItem>

                          <DropdownMenuSeparator />

                          <DropdownMenuItem
                            variant="destructive"
                            onClick={() => setDeleting(task)}
                          >
                            <Trash /> Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>

                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>{task.title}</DialogTitle>

                      <DialogDescription>{task.description}</DialogDescription>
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
              ))}
            </TableBody>
          </Table>
        </div>
      ) : (
        <p className="py-8 text-center text-sm text-muted-foreground">
          {hasFilters
            ? "No tasks match your filters."
            : "No tasks yet. Create the first one!"}
        </p>
      )}
      {totalPages > 0 && (
        <div className="mt-4 flex items-center justify-between m-5">
          <span className="text-sm text-muted-foreground">
            Page {page} of {totalPages}
          </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}
      <AlertDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this task?</AlertDialogTitle>
            <AlertDialogDescription>
              "{deleting?.title}" will be permanently removed from this project.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={isDeleting}
              className="bg-red-600 hover:bg-red-700"
              onClick={handleDelete}
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {editing && (
        <TaskForm
          projectId={projectId}
          task={editing}
          open={!!editing}
          onOpenChange={(o) => !o && setEditing(null)}
          onSuccess={() => {
            setEditing(null);
            setRefreshKey((k) => k + 1);
          }}
        />
      )}
    </div>
  );
}
