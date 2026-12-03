"use client";
import { useCallback, useEffect, useState } from "react";
import { Task, PaginatedTasks } from "@/types";
import { tasksApi } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Search, Edit2 } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const LIMIT = 10;

const selectClass =
  "h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs";

export default function AssignedTasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [newStatus, setNewStatus] = useState<"TODO" | "IN_PROGRESS" | "DONE">(
    "TODO",
  );
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 400);
    return () => clearTimeout(timer);
  }, [search]);

  // Fetch assigned tasks
  useEffect(() => {
    const run = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await tasksApi.listAssigned({
          status: status || undefined,
          priority: priority || undefined,
          search: debouncedSearch || undefined,
          page,
          limit: LIMIT,
        });
        const data: PaginatedTasks = res.data.data;
        setTasks(data.tasks);
        setTotal(data.total);
        setTotalPages(data.totalPages);
      } catch (err: any) {
        setError(err.response?.data?.message ?? "Failed to load tasks");
      } finally {
        setLoading(false);
      }
    };
    run();
  }, [page, status, priority, debouncedSearch]);

  useEffect(() => {
    setPage(1);
  }, [status, priority, debouncedSearch]);

  const hasFilters = status !== "" || priority !== "" || debouncedSearch !== "";

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setNewStatus(task.status);
    setStatusError(null);
    setEditModalOpen(true);
  };

  const handleUpdateStatus = async () => {
    if (!editingTask) return;
    setIsUpdatingStatus(true);
    setStatusError(null);

    try {
      await tasksApi.update(editingTask.project_id, editingTask.id, {
        status: newStatus,
      });
      setEditModalOpen(false);
      setEditingTask(null);
      handleTaskSuccess();
    } catch (err: any) {
      setStatusError(err.response?.data?.message ?? "Failed to update status");
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleTaskSuccess = () => {
    const fetchTasks = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await tasksApi.listAssigned({
          status: status || undefined,
          priority: priority || undefined,
          search: debouncedSearch || undefined,
          page,
          limit: LIMIT,
        });
        const data: PaginatedTasks = res.data.data;
        setTasks(data.tasks);
        setTotal(data.total);
        setTotalPages(data.totalPages);
      } catch (err: any) {
        setError(err.response?.data?.message ?? "Failed to load tasks");
      } finally {
        setLoading(false);
      }
    };
    fetchTasks();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">My Assigned Tasks</h1>
        <p className="text-muted-foreground">
          Tasks assigned to you across all projects.
        </p>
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
          aria-label="Filter by status"
          className={selectClass}
          value={status}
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

        {total > 0 && (
          <span className="text-sm text-muted-foreground">
            {total} task{total === 1 ? "" : "s"}
          </span>
        )}
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950">
          <div className="flex gap-3">
            <div className="text-red-600 dark:text-red-400">⚠️</div>
            <div className="flex-1">
              <h3 className="font-semibold text-red-900 dark:text-red-100">
                Failed to Load Assigned Tasks
              </h3>
              <p className="text-sm text-red-700 dark:text-red-300 mt-1">
                {error}
              </p>
              <p className="text-xs text-red-600 dark:text-red-400 mt-2">
                Try refreshing the page or contact support if the problem
                persists.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tasks table */}
      {loading ? (
        <div className="flex flex-col items-center justify-center text-center py-20">
          <Spinner className="w-6 h-6 mb-4" />
          <p className="text-sm text-muted-foreground">Loading tasks...</p>
        </div>
      ) : tasks.length > 0 ? (
        <div className="overflow-x-auto rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Task</TableHead>
                <TableHead>Project</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {tasks.map((task) => (
                <TableRow key={task.id}>
                  <TableCell>
                    <p className="font-semibold">{task.title}</p>
                    {task.description && (
                      <p className="text-xs text-muted-foreground line-clamp-1">
                        {task.description}
                      </p>
                    )}
                  </TableCell>

                  <TableCell className="font-medium">
                    {task.project?.name ?? "—"}
                  </TableCell>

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

                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEditTask(task)}
                      className="gap-1"
                    >
                      <Edit2 className="size-4" />
                      Edit
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : (
        <p className="py-8 text-center text-sm text-muted-foreground">
          {hasFilters
            ? "No tasks match your filters."
            : "No tasks assigned to you yet."}
        </p>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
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

      {/* Status Update Dialog */}
      {editingTask && (
        <AlertDialog
          open={editModalOpen}
          onOpenChange={setEditModalOpen}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Update Task Status</AlertDialogTitle>
              <AlertDialogDescription>
                <div className="space-y-3 mt-4">
                  <div>
                    <p className="font-semibold text-foreground">
                      {editingTask.title}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {editingTask.project?.name}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm font-medium block mb-2">
                      New Status
                    </label>
                    <select
                      className={selectClass}
                      value={newStatus}
                      onChange={(e) =>
                        setNewStatus(
                          e.target.value as "TODO" | "IN_PROGRESS" | "DONE",
                        )
                      }
                    >
                      <option value="TODO">Todo</option>
                      <option value="IN_PROGRESS">In Progress</option>
                      <option value="DONE">Done</option>
                    </select>
                  </div>
                  {statusError && (
                    <p className="text-sm text-red-500">{statusError}</p>
                  )}
                </div>
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={isUpdatingStatus}>
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={handleUpdateStatus}
                disabled={isUpdatingStatus}
                className="bg-green-600 hover:bg-green-700"
              >
                {isUpdatingStatus ? "Updating..." : "Update Status"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </div>
  );
}
