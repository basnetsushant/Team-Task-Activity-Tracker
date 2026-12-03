
import { useState, type ReactElement } from "react";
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
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { Textarea } from "../ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { taskFormSchema, TaskFormValues } from "@/lib/validations/task";
import { Task } from "@/types";
import { tasksApi, type TaskPayload } from "@/lib/api";

interface TaskFormProps {
  projectId: string;
  /** Present = edit mode */
  task?: Task;
  /** Trigger element (create mode only — leave out when controlled) */
  children?: ReactElement;
  /** Controlled open state (edit mode) */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Called after successful create/update */
  onSuccess?: () => void;
}

const selectClass =
  "flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs";

export default function TaskForm({
  projectId,
  task,
  children,
  open,
  onOpenChange,
  onSuccess,
}: TaskFormProps) {
  const isControlled = open !== undefined;
  const [internalOpen, setInternalOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const actualOpen = isControlled ? open : internalOpen;
  const setActualOpen = (value: boolean) => {
    if (isControlled) onOpenChange?.(value);
    else setInternalOpen(value);
  };

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: {
      title: task?.title ?? "",
      description: task?.description ?? "",
      status: task?.status ?? "TODO",
      priority: task?.priority ?? "MEDIUM",
      due_date: task?.due_date ? task.due_date.slice(0, 10) : "",
    },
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
      };

      if (task) {
        await tasksApi.update(projectId, task.id, payload);
      } else {
        await tasksApi.create(projectId, payload);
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
          reset({
            title: task?.title ?? "",
            description: task?.description ?? "",
            status: task?.status ?? "TODO",
            priority: task?.priority ?? "MEDIUM",
            due_date: task?.due_date ? task.due_date.slice(0, 10) : "",
          });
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
                placeholder="e.g. Design the login screen"
                {...register("title")}
              />
              {errors.title && (
                <p className="text-sm text-red-500">{errors.title.message}</p>
              )}
            </Field>

            <Field>
              <FieldLabel htmlFor="task-description">Description</FieldLabel>
              <Textarea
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

            {error && <p className="text-sm text-red-500">{error}</p>}
          </FieldGroup>

          <DialogFooter className="mt-6">
            <DialogClose render={<Button variant="outline">Cancel</Button>} />
            <Button
              type="submit"
              className="bg-green-600 hover:bg-green-700"
              disabled={isSubmitting}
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
