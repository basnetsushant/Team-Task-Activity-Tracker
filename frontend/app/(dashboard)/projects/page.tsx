"use client";
import ProjectForm from "@/components/projects/ProjectForm";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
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
import { Plus } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { EllipsisVertical, Eye, PenLine, Trash } from "lucide-react";
import { useEffect, useState } from "react";
import { projectsApi } from "@/lib/api";
import { Project } from "@/types";
import Link from "next/link";

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Project | null>(null);
  const [deleting, setDeleting] = useState<Project | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const filtered = projects.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()),
  );

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const response = await projectsApi.list();
      setProjects(response.data.data);
    } catch (err: any) {
      setError(err.response?.data?.message ?? "Failed to load projects");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, [refreshKey]);

  async function handleDelete() {
    if (!deleting) return;
    setIsDeleting(true);
    try {
      await projectsApi.delete(deleting.id);
    } catch (err: any) {
      setError(err.response?.data?.message ?? "Failed to delete project");
    } finally {
      setIsDeleting(false);
      setDeleting(null);
    }
    setRefreshKey((k) => k + 1);
  }

  const refresh = () => setRefreshKey((k) => k + 1);

  return (
    <div>
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">My Projects</h1>
          <p className="text-muted-foreground">
            Manage your projects and track progress.
          </p>
        </div>
        <div className="flex gap-3">
          <Input
            placeholder="Search projects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <ProjectForm onSuccess={refresh}>
            <Button className="bg-green-600 hover:bg-green-700">
              <Plus /> New Project
            </Button>
          </ProjectForm>
        </div>
      </div>

      {error && <p className="mt-2 text-sm text-red-500">{error}</p>}

      {loading ? (
        <p className="mt-6 text-center text-sm text-muted-foreground">
          Loading...
        </p>
      ) : (
        <Card className="mt-5">
          <CardContent className="mb-5">
            {filtered.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {filtered.map((project) => (
                  <Card
                    key={project.id}
                    className="transition-shadow duration-200 hover:shadow-sm"
                  >
                    <CardHeader>
                      <CardTitle className="text-lg">
                        <Link
                          href={`/projects/${project.id}`}
                          className="hover:text-green-700 hover:underline"
                        >
                          {project.name}
                        </Link>
                      </CardTitle>

                      <CardDescription className="min-h-10">
                        {project.description}
                      </CardDescription>

                      <CardAction>
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            render={
                              <Button
                                variant="ghost"
                                size="icon"
                                aria-label="Project actions"
                              >
                                <EllipsisVertical className="h-4 w-4" />
                              </Button>
                            }
                          />
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => window.location.href = `/projects/${project.id}`}>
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
              <div className="py-8 text-center text-sm text-muted-foreground">
                <p>
                  {search ? "No projects match your search." : "No projects yet."}
                </p>
                {!search && (
                  <div className="mt-3">
                    <ProjectForm onSuccess={refresh}>
                      <Button className="bg-green-600 hover:bg-green-700">
                        <Plus /> New Project
                      </Button>
                    </ProjectForm>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Edit dialog */}
      {editing && (
        <ProjectForm
          project={editing}
          open={!!editing}
          onOpenChange={(o) => !o && setEditing(null)}
          onSuccess={() => {
            setEditing(null);
            refresh();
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
