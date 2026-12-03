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

import { Plus } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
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

  const filtered = projects.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()),
  );

  const fetchProjects = async () => {
    try {
      const response = await projectsApi.list();
      setProjects(response.data.data);
    } catch (err: any) {
      setError(err.response?.data?.message ?? "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchProjects();
  }, []);

  async function handleDelete(id: string) {
    await projectsApi.delete(id);
    fetchProjects();
  }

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
            placeholder="search projects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <ProjectForm>
            <Button className="bg-green-600 hover:bg-green-700">
              <Plus /> New Project
            </Button>
          </ProjectForm>
        </div>
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <Card className="mt-5">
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
                        <CardTitle className="text-lg">
                          {project.name}
                        </CardTitle>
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
                          <DropdownMenuContent>
                            <DropdownMenuGroup>
                              <Link href={`/projects/${project.id}`}>
                                <DropdownMenuItem>
                                  <Eye /> View
                                </DropdownMenuItem>
                              </Link>

                              <DropdownMenuItem>
                                <PenLine /> Edit
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                className="text-red-600"
                                onClick={() => handleDelete(project.id)}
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
                <ProjectForm>
                  <Button className="bg-green-600 hover:bg-green-700 mt-2">
                    <Plus /> New Project
                  </Button>
                </ProjectForm>
              </p>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
