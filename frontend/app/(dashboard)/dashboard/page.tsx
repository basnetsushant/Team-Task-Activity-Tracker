// Dashboard page — shows list of user's projects + assigned tasks
// Protected by middleware + dashboard layout
"use client";
import ProjectCard from "@/components/projects/ProjectCard";
import ProjectForm from "@/components/projects/ProjectForm";
import { Button } from "@/components/ui/button";
import { projectsApi, tasksApi } from "@/lib/api";
import { Project, Task } from "@/types";
import { ArrowRight, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import Link from "next/link";

export default function DashboardPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [assignedTasks, setAssignedTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totalTasks, setTotalTasks] = useState(0);
  const [pending, setPending] = useState(0);
  const [completed, setCompleted] = useState(0);
  const [totalAssigned, setTotalAssigned] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);
  const [isAuthed, setIsAuthed] = useState(true);
  const refresh = () => setRefreshKey((k) => k + 1);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        // Fetch owned projects & tasks
        const projectsRes = await projectsApi.list();
        const ownedTasksRes = await tasksApi.listAll({ limit: 5, page: 1 });
        const doneTasksRes = await tasksApi.listAll({
          status: "DONE",
          limit: 1,
          page: 1,
        });

        // Fetch assigned tasks
        const assignedTasksRes = await tasksApi.listAssigned({
          limit: 5,
          page: 1,
        });

        const ownedTotal = ownedTasksRes.data.data.total;
        const ownedDone = doneTasksRes.data.data.total;

        setProjects(projectsRes.data.data);
        setTasks(ownedTasksRes.data.data.tasks);
        setAssignedTasks(assignedTasksRes.data.data.tasks);
        setTotalTasks(ownedTotal);
        setTotalAssigned(assignedTasksRes.data.data.total);
        setCompleted(ownedDone);
        setPending(ownedTotal - ownedDone);
      } catch (err: any) {
        if (err.response?.status === 401) {
          setIsAuthed(false);
        }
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

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950">
          <div className="flex gap-3">
            <div className="text-red-600 dark:text-red-400">⚠️</div>
            <div className="flex-1">
              <h3 className="font-semibold text-red-900 dark:text-red-100">
                Failed to Load Dashboard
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

      {loading ? (
        <div className="flex flex-col items-center justify-center text-center py-20">
          <Spinner className="w-6 h-6 mb-4" />
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Owned Projects Section */}
          {projects.length > 0 ? (
            <div>
              <h2 className="text-xl font-bold mb-4">My Projects</h2>
              <ProjectCard
                projects={projects}
                tasks={tasks}
                totalTasks={totalTasks}
                completed={completed}
                pending={pending}
                onRefresh={refresh}
              />
            </div>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>No Projects Yet</CardTitle>
                <CardDescription>
                  You haven't created any projects. Start by creating your first
                  project.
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

          {/* Assigned Tasks Section */}
          {totalAssigned > 0 && (
            <div>
              <h2 className="text-xl font-bold mb-4">Tasks Assigned to Me</h2>
              <Card>
                <CardHeader>
                  <div>
                    <CardTitle>Recent Assignments</CardTitle>
                    <CardDescription>
                      {totalAssigned} task{totalAssigned === 1 ? "" : "s"}{" "}
                      assigned to you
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
