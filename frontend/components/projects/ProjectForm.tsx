"use client";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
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
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { Textarea } from "../ui/textarea";
import { ReactElement, useState } from "react";
import {
  projectFormSchema,
  ProjectFormValues,
} from "@/lib/validations/project";
import { projectsApi } from "@/lib/api";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Project } from "@/types";
import { toast } from "sonner";

interface ProjectFormProps {
  project?: Project; // present = edit mode
  children?: ReactElement; // trigger button (create mode)
  open?: boolean; // controlled open (edit mode)
  onOpenChange?: (open: boolean) => void;
  onSuccess?: () => void;
}

export default function ProjectForm({
  project,
  children,
  open,
  onOpenChange,
  onSuccess,
}: ProjectFormProps) {
  const [error, setError] = useState<string | null>(null);
  const [internalOpen, setInternalOpen] = useState(false);

  const isControlled = open !== undefined;
  const actualOpen = isControlled ? open : internalOpen;
  const setActualOpen = (value: boolean) => {
    if (isControlled) onOpenChange?.(value);
    else setInternalOpen(value);
  };

  const defaults = (p?: Project) => ({
    name: p?.name ?? "",
    description: p?.description ?? "",
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProjectFormValues>({
    resolver: zodResolver(projectFormSchema),
    defaultValues: defaults(project),
  });

  async function onSubmit(data: ProjectFormValues) {
    setError(null);
    try {
      if (project) {
        await projectsApi.update(project.id, {
          name: data.name,
          description: data.description || undefined,
        });
        toast.success("Project updated successfully.", {
          position: "top-center",
        });
      } else {
        await projectsApi.create({
          name: data.name,
          description: data.description || undefined,
        });
        toast.success("Project Created successfully.", {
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
        if (o) reset(defaults(project));
      }}
    >
      {children && <DialogTrigger render={children} />}

      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>
            {project ? "Edit project" : "Create a new project"}
          </DialogTitle>
          <DialogDescription>
            {project
              ? "Update your project details."
              : "Add a new project by providing its title and description."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)}>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="project-name">Name</FieldLabel>
              <Input
                id="project-name"
                placeholder="Enter project name"
                {...register("name")}
              />
              {errors.name && (
                <p className="text-sm text-red-500">{errors.name.message}</p>
              )}
            </Field>

            <Field>
              <FieldLabel htmlFor="project-description">Description</FieldLabel>
              <Textarea
                id="project-description"
                placeholder="Write a description..."
                {...register("description")}
              />
              {errors.description && (
                <p className="text-sm text-red-500">
                  {errors.description.message}
                </p>
              )}
            </Field>

            {error && <p className="text-sm text-red-500">{error}</p>}
          </FieldGroup>

          <DialogFooter className="mt-5">
            <DialogClose render={<Button variant="outline">Cancel</Button>} />
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-green-600 hover:bg-green-700"
            >
              {isSubmitting
                ? project
                  ? "Saving..."
                  : "Creating..."
                : project
                  ? "Save Changes"
                  : "Create Project"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
