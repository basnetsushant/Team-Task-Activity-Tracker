"use client";
import { useState, useEffect } from "react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldGroup, FieldLabel } from "../ui/field";
import { Input } from "../ui/input";
import { useForm } from "react-hook-form";
import { taskFormSchema, TaskFormValues } from "@/lib/validations/task";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "../ui/button";
import { Task } from "@/types";
import { tasksApi, type TaskPayload } from "@/lib/api";
import { toast } from "sonner";

const selectClass =
  "flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs";

export default function TaskForm({
  projectId,
  task,
  children,
  open,
  onOpenChange,
  onSuccess,
}: {
  projectId: string;
  task?: Task;
  children?: React.ReactElement;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  onSuccess?: () => void;
}) {
  const [error, setError] = useState<string | null>(null);
  const [users, setUsers] = useState<
    { id: string; name: string; email: string }[]
  >([]);

  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = open !== undefined;
  const actualOpen = isControlled ? open : internalOpen;
  const setActualOpen = (value: boolean) => {
    if (isControlled) onOpenChange?.(value);
    else setInternalOpen(value);
  };

  // Get assignee email if task has an assignee
  const assigneeEmail = task?.assignee?.email ?? "";

  const defaults = (t?: Task) => ({
    title: t?.title ?? "",
    description: t?.description ?? "",
    status: t?.status ?? "TODO",
    priority: t?.priority ?? "MEDIUM",
    due_date: t?.due_date ? t.due_date.slice(0, 10) : "",
    assignee_id: assigneeEmail,
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: defaults(task),
  });

  async function onSubmit(data: TaskFormValues) {
    setError(null);
    try {
      const payload: TaskPayload = {
        title: data.title,
        description: data.description || undefined,
        status: data.status,
        priority: data.priority,
        ...(data.due_date
          ? { due_date: new Date(data.due_date).toISOString() }
          : {}),
        ...(data.assignee_id ? { assignee_id: data.assignee_id } : {}),
      };

      if (task) {
        await tasksApi.update(projectId, task.id, payload);
        toast.success("Task updated successfully.", {
          position: "top-center",
        });
      } else {
        await tasksApi.create(projectId, payload);
        toast.success("Task created successfully.", {
          position: "top-center",
        });
      }

      reset();
      setActualOpen(false);
      onSuccess?.();
    } catch (err: any) {
      setError(err.response?.data?.message ?? "Something went wrong");
    }
  }

  return (
    <Dialog
      open={actualOpen}
      onOpenChange={(o) => {
        setActualOpen(o);
        if (o) {
          reset(defaults(task));
        }
      }}
    >
      {children && <DialogTrigger render={children} />}

      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{task ? "Edit task" : "Create a new task"}</DialogTitle>
          <DialogDescription>
            {task
              ? "Update the details of this task."
              : "Add a task to this project."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)}>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="task-title">Title</FieldLabel>
              <Input
                id="task-title"
                placeholder="e.g. Design a login screen"
                {...register("title")}
              />
              {errors.title && (
                <p className="text-sm text-red-500">{errors.title.message}</p>
              )}
            </Field>
            <Field>
              <FieldLabel htmlFor="task-description">Description</FieldLabel>
              <Input
                id="task-description"
                placeholder="Write a description..."
                {...register("description")}
              />
              {errors.description && (
                <p className="text-sm text-red-500">
                  {errors.description.message}
                </p>
              )}
            </Field>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Field>
                <FieldLabel htmlFor="task-status">Status</FieldLabel>
                <select
                  id="task-status"
                  className={selectClass}
                  {...register("status")}
                >
                  <option value="TODO">Todo</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="DONE">Done</option>
                </select>
              </Field>

              <Field>
                <FieldLabel htmlFor="task-priority">Priority</FieldLabel>
                <select
                  id="task-priority"
                  className={selectClass}
                  {...register("priority")}
                >
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                </select>
              </Field>

              <Field>
                <FieldLabel htmlFor="task-due">Due date</FieldLabel>
                <Input
                  id="task-due"
                  type="date"
                  {...register("due_date")}
                />
              </Field>
            </div>

            <Field>
              <FieldLabel htmlFor="task-assignee">
                Assign To (optional)
              </FieldLabel>
              <Input
                id="task-assignee"
                type="email"
                placeholder="user@example.com"
                {...register("assignee_id")}
              />
              <p className="text-xs text-muted-foreground mt-1">
                Enter the email of the user to assign this task
              </p>
              {errors.assignee_id && (
                <p className="text-sm text-red-500">
                  {errors.assignee_id.message}
                </p>
              )}
            </Field>
          </FieldGroup>
          {error && <p className="text-sm text-red-500">{error}</p>}

          <DialogFooter className="mt-5">
            <DialogClose render={<Button variant="outline">Cancel</Button>} />
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-green-600 hover:bg-green-700"
            >
              {isSubmitting
                ? task
                  ? "Saving..."
                  : "Creating..."
                : task
                  ? "Save Changes"
                  : "Create Task"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
