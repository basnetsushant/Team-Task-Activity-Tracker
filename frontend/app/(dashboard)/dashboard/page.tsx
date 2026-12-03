"use client";
import ProjectCard from "@/components/projects/ProjectCard";
import ProjectForm from "@/components/projects/ProjectForm";
import { Button } from "@/components/ui/button";
import { projectsApi, tasksApi } from "@/lib/api";
import { Project, Task } from "@/types";
import { ArrowRight, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import Link from "next/link";
import { ErrorAlert } from "@/components/common/ErrorAlert";
import { StatusBadge } from "@/components/common/StatusBadge";
import { PriorityBadge } from "@/components/common/PriorityBadge";

export default function DashboardPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [assignedTasks, setAssignedTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totalTasks, setTotalTasks] = useState(0);
  const [pending, setPending] = useState(0);
  const [totalAssigned, setTotalAssigned] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);
  const [isAuthed, setIsAuthed] = useState(true);
  const refresh = () => setRefreshKey((k) => k + 1);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const projectsRes = await projectsApi.list();
        const assignedTasksRes = await tasksApi.listAssigned({ limit: 5, page: 1 });

        setProjects(projectsRes.data.data);
        setAssignedTasks(assignedTasksRes.data.data.tasks);
        setTotalAssigned(assignedTasksRes.data.data.total);

        let totalOwnedTasks = 0;
        projectsRes.data.data.forEach((project: Project) => {
          totalOwnedTasks += project._count?.tasks ?? 0;
        });

        setTotalTasks(totalOwnedTasks);
        setPending(totalOwnedTasks);
      } catch (err: any) {
        if (err.response?.status === 401) setIsAuthed(false);
        setError(err.response?.data?.message ?? "Failed to load dashboard");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, [refreshKey]);

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">
            Overview of your projects and assigned tasks.
          </p>
        </div>
        {!error && isAuthed && projects.length > 0 && (
          <div className="flex gap-3">
            <ProjectForm onSuccess={refresh}>
              <Button className="bg-green-600 hover:bg-green-700">
                <Plus /> New Project
              </Button>
            </ProjectForm>
          </div>
        )}
      </div>

      {error && <ErrorAlert title="Failed to Load Dashboard" message={error} />}

      {loading ? (
        <div className="flex flex-col items-center justify-center text-center py-20">
          <Spinner className="w-6 h-6 mb-4" />
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      ) : (
        <div className="space-y-8">
          {projects.length > 0 ? (
            <div>
              <h2 className="text-xl font-bold mb-4">My Projects</h2>
              <ProjectCard
                projects={projects}
                totalTasks={totalTasks}
                completed={0}
                pending={pending}
                onRefresh={refresh}
              />
            </div>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>No Projects Yet</CardTitle>
                <CardDescription>
                  You haven't created any projects. Start by creating your first project.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ProjectForm onSuccess={refresh}>
                  <Button className="bg-green-600 hover:bg-green-700">
                    <Plus /> Create Your First Project
                  </Button>
                </ProjectForm>
              </CardContent>
            </Card>
          )}

          {totalAssigned > 0 && (
            <div>
              <h2 className="text-xl font-bold mb-4">Tasks Assigned to Me</h2>
              <Card>
                <CardHeader>
                  <div>
                    <CardTitle>Recent Assignments</CardTitle>
                    <CardDescription>
                      {totalAssigned} task{totalAssigned === 1 ? "" : "s"} assigned to you
                    </CardDescription>
                  </div>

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
                  <div className="space-y-3">
                    {assignedTasks.map((task) => (
                      <div
                        key={task.id}
                        className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition"
                      >
                        <div className="flex-1">
                          <p className="font-medium">{task.title}</p>
                          <p className="text-sm text-muted-foreground">
                            {task.project?.name}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <PriorityBadge priority={task.priority as "LOW" | "MEDIUM" | "HIGH"} />
                          <StatusBadge status={task.status as "TODO" | "IN_PROGRESS" | "DONE"} />
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
