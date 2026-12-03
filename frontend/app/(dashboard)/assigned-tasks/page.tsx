"use client";
import { useEffect, useState } from "react";
import { Task, PaginatedTasks } from "@/types";
import { tasksApi } from "@/lib/api";
import { formatDate } from "@/lib/utils";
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
import { Edit2, Search } from "lucide-react";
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
import { StatusBadge } from "@/components/common/StatusBadge";
import { PriorityBadge } from "@/components/common/PriorityBadge";
import { ErrorAlert } from "@/components/common/ErrorAlert";
import { useDebounce } from "@/hooks/useDebounce";
import {
  LIMIT,
  SELECT_CLASS,
  STATUS_OPTIONS,
  PRIORITY_OPTIONS,
} from "@/lib/constants";
import { toast } from "sonner";

export default function AssignedTasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [newStatus, setNewStatus] = useState<"TODO" | "IN_PROGRESS" | "DONE">(
    "TODO",
  );
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);

  const debouncedSearch = useDebounce(search);

  useEffect(() => {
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
        const { tasks: data, total, totalPages } = res.data.data;
        setTasks(data);
        setTotal(total);
        setTotalPages(totalPages);
      } catch (err: any) {
        setError(err.response?.data?.message ?? "Failed to load tasks");
      } finally {
        setLoading(false);
      }
    };
    fetchTasks();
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
      toast.success("Task status updated successfully.", {
        position: "top-center",
      });
      setEditModalOpen(false);
      setEditingTask(null);

      setLoading(true);
      const res = await tasksApi.listAssigned({
        status: status || undefined,
        priority: priority || undefined,
        search: debouncedSearch || undefined,
        page,
        limit: LIMIT,
      });
      const { tasks: data, total, totalPages } = res.data.data;
      setTasks(data);
      setTotal(total);
      setTotalPages(totalPages);
      setLoading(false);
    } catch (err: any) {
      setStatusError(err.response?.data?.message ?? "Failed to update status");
      setIsUpdatingStatus(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">My Assigned Tasks</h1>
        <p className="text-muted-foreground">
          Tasks assigned to you across all projects.
        </p>
      </div>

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
          className={SELECT_CLASS}
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">All statuses</option>
          {STATUS_OPTIONS.map((opt) => (
            <option
              key={opt.value}
              value={opt.value}
            >
              {opt.label}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by priority"
          className={SELECT_CLASS}
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
        >
          <option value="">All priorities</option>
          {PRIORITY_OPTIONS.map((opt) => (
            <option
              key={opt.value}
              value={opt.value}
            >
              {opt.label}
            </option>
          ))}
        </select>

        {total > 0 && (
          <span className="text-sm text-muted-foreground">
            {total} task{total === 1 ? "" : "s"}
          </span>
        )}
      </div>

      {error && (
        <ErrorAlert
          title="Failed to Load Assigned Tasks"
          message={error}
        />
      )}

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
                    <PriorityBadge
                      priority={task.priority as "LOW" | "MEDIUM" | "HIGH"}
                    />
                  </TableCell>

                  <TableCell>
                    <StatusBadge
                      status={task.status as "TODO" | "IN_PROGRESS" | "DONE"}
                    />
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
                      className={SELECT_CLASS}
                      value={newStatus}
                      onChange={(e) =>
                        setNewStatus(
                          e.target.value as "TODO" | "IN_PROGRESS" | "DONE",
                        )
                      }
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option
                          key={opt.value}
                          value={opt.value}
                        >
                          {opt.label}
                        </option>
                      ))}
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
