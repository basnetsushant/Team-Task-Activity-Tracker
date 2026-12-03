"use client";

import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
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
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

import {
  ArrowRight,
  EllipsisVertical,
  Eye,
  PenLine,
  Plus,
  Trash,
} from "lucide-react";
import Link from "next/link";
import { Badge } from "../ui/badge";
import { Project, Task } from "@/types";
import ProjectForm from "./ProjectForm";
import { formatDate } from "@/lib/utils";
import { useState } from "react";
import { projectsApi } from "@/lib/api";

export default function ProjectCard({
  projects,
  tasks,
  totalTasks,
  completed,
  pending,
  onRefresh,
}: {
  projects: Project[];
  tasks: Task[];
  totalTasks: number;
  completed: number;
  pending: number;
  onRefresh: () => void;
}) {
  const [editing, setEditing] = useState<Project | null>(null);
  const [deleting, setDeleting] = useState<Project | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleDelete() {
    if (!deleting) return;
    setIsDeleting(true);
    try {
      await projectsApi.delete(deleting.id);
      onRefresh();
    } catch (err: any) {
      console.error("Failed to delete project:", err);
    } finally {
      setIsDeleting(false);
      setDeleting(null);
    }
  }
  const summary = [
    {
      title: "Total Projects",
      value: projects.length,
      description: "Projects you're working on",
    },
    {
      title: "Total Tasks",
      value: totalTasks,
      description: "Tasks across all projects",
    },
    {
      title: "Completed",
      value: completed,
      description: "Tasks successfully completed",
    },
    {
      title: "Pending",
      value: pending,
      description: "Tasks waiting for completion",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 mt-6">
        {summary.map((item) => (
          <Card
            key={item.title}
            className="transition-shadow duration-200 hover:shadow-sm"
          >
            <CardHeader>
              <CardTitle className="text-3xl font-bold">{item.value}</CardTitle>
              <CardDescription className="text-sm font-medium">
                {item.title}
              </CardDescription>
              <p className="text-xs text-muted-foreground">
                {item.description}
              </p>
            </CardHeader>
          </Card>
        ))}
      </div>

      {/* Projects Section */}
      <Card>
        <CardHeader>
          <CardTitle className="text-xl font-semibold">Your Projects</CardTitle>

          <CardDescription>
            Track the progress of your ongoing projects.
          </CardDescription>

          <CardAction>
            <Link
              href="/projects"
              className="flex items-center gap-2 text-sm font-medium text-green-600 hover:text-green-700"
            >
              View all
              <ArrowRight className="size-4" />
            </Link>
          </CardAction>
        </CardHeader>

        <CardContent className="mb-5">
          {projects && projects.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {projects.map((project) => (
                <Card
                  key={project.id}
                  className="transition-shadow duration-200 hover:shadow-sm"
                >
                  <CardHeader>
                    <Link href={`/projects/${project.id}`}>
                      <CardTitle className="text-lg">{project.name}</CardTitle>
                    </Link>
                    <CardDescription className="min-h-10">
                      {project.description}
                    </CardDescription>

                    <CardAction>
                      <DropdownMenu>
                        <DropdownMenuTrigger>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label="Open actions"
                          >
                            <EllipsisVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuGroup>
                            <DropdownMenuItem
                              onClick={() =>
                                (window.location.href = `/projects/${project.id}`)
                              }
                            >
                              <Eye /> View
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => setEditing(project)}
                            >
                              <PenLine /> Edit
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              variant="destructive"
                              onClick={() => setDeleting(project)}
                            >
                              <Trash /> Delete
                            </DropdownMenuItem>
                          </DropdownMenuGroup>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </CardAction>
                  </CardHeader>

                  <CardFooter className="flex justify-between border-t pt-4">
                    <span className="text-sm text-muted-foreground">
                      {project._count?.tasks ?? 0} Tasks
                    </span>
                  </CardFooter>
                </Card>
              ))}
            </div>
          ) : (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No projects found.
              <ProjectForm onSuccess={onRefresh}>
                <Button className="bg-green-600 hover:bg-green-700 mt-2">
                  <Plus /> New Project
                </Button>
              </ProjectForm>
            </p>
          )}
        </CardContent>
      </Card>

      {/* Tasks Section */}
      <Card>
        <CardHeader>
          <CardTitle className="text-xl font-semibold">Recent Tasks</CardTitle>

          <CardDescription>
            Keep track of your latest tasks and deadlines.
          </CardDescription>

          <CardAction>
            <Link
              href="/assigned-tasks"
              className="flex items-center gap-2 text-sm font-medium text-green-600 hover:text-green-700"
            >
              View all
              <ArrowRight className="size-4" />
            </Link>
          </CardAction>
        </CardHeader>

        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableCaption>A list of your recent tasks.</TableCaption>

              <TableHeader>
                <TableRow>
                  <TableHead>Task</TableHead>
                  <TableHead>Project</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Due Date</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {tasks.map((task) => (
                  <TableRow key={task.id}>
                    <TableCell className="font-semibold">
                      {task.title}
                    </TableCell>

                    <TableCell className="font-medium">
                      {task.project?.name}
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

                    <TableCell className="text-right whitespace-nowrap">
                      {formatDate(task.due_date)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Edit dialog */}
      {editing && (
        <ProjectForm
          project={editing}
          open={!!editing}
          onOpenChange={(o) => !o && setEditing(null)}
          onSuccess={() => {
            setEditing(null);
            onRefresh();
          }}
        />
      )}

      {/* Delete confirmation */}
      <AlertDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this project?</AlertDialogTitle>
            <AlertDialogDescription>
              &ldquo;{deleting?.name}&rdquo; and all its tasks will be
              permanently deleted. This cannot be undone.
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
    </div>
  );
}
