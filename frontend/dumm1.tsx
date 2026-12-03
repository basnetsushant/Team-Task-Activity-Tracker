"use client";
import { useCallback, useEffect, useState } from "react";
import { Task, PaginatedTasks, Project } from "@/types";
import { projectsApi, tasksApi } from "@/lib/api";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { EllipsisVertical, PenLine, Plus, Search, Trash } from "lucide-react";
import TaskForm from "@/components/tasks/TaskForm";

const LIMIT = 10;

const selectClass =
  "h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs";

export default function TaskList({ projectId }: { projectId: string }) {
  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<Task | null>(null);

  const fetchProject = useCallback(async () => {
    try {
      const res = await projectsApi.get(projectId);
      setProject(res.data.data);
    } catch (err: any) {
      setError(err.response?.data?.message ?? "Failed to load project");
    }
  }, [projectId]);

  const fetchTasks = useCallback(
    async (opts?: { resetPage?: boolean }) => {
      const currentPage = opts?.resetPage ? 1 : page;
      setLoading(true);
      setError(null);
      try {
        const res = await tasksApi.list(projectId, {
          status: status || undefined,
          priority: priority || undefined,
          search: search || undefined,
          page: currentPage,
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
    },
    [projectId, page, status, priority, search],
  );

  // Initial load of project info
  useEffect(() => {
    fetchProject();
  }, [fetchProject]);

  // Re-fetch tasks whenever filters or page change
  // (search is debounced via the separate effect below)
  const [debouncedSearch, setDebouncedSearch] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 400);
    return () => clearTimeout(timer);
  }, [search]);

  // Use debouncedSearch in fetch — simplest: keep it in a ref-less wrapper
  useEffect(() => {
    const run = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await tasksApi.list(projectId, {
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
  }, [projectId, page, status, priority, debouncedSearch]);

  // Reset to page 1 whenever filters change
  useEffect(() => {
    setPage(1);
  }, [status, priority, debouncedSearch]);

  async function handleDelete(taskId: string) {
    try {
      await tasksApi.delete(projectId, taskId);
      fetchTasks();
    } catch (err: any) {
      setError(err.response?.data?.message ?? "Failed to delete task");
    }
  }

  const hasFilters = status !== "" || priority !== "" || debouncedSearch !== "";

  return (
    <div className="space-y-6">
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
        <TaskForm
          projectId={projectId}
          onSuccess={() => fetchTasks({ resetPage: true })}
        >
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
        //left
        <span className="text-sm text-muted-foreground">
          {total} task{total === 1 ? "" : "s"}
        </span>
      </div>
      //left
      {error && <p className="text-sm text-red-500">{error}</p>}
      {/* Tasks table */}
      {loading ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          Loading tasks...
        </p>
      ) : tasks.length > 0 ? (
        <div className="overflow-x-auto rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Task</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead className="w-10" />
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
                          onClick={() => handleDelete(task.id)}
                        >
                          <Trash /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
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
            : "No tasks yet. Create the first one!"}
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
      {/* Edit dialog — rendered once, opened by setting `editing` */}
      {editing && (
        <TaskForm
          projectId={projectId}
          task={editing}
          open={!!editing}
          onOpenChange={(o) => !o && setEditing(null)}
          onSuccess={() => {
            setEditing(null);
            fetchTasks();
          }}
        />
      )}
    </div>
  );
}
