// Dashboard page — shows list of user's projects
// Protected by middleware + dashboard layout
"use client";
import ProjectCard from "@/components/projects/ProjectCard";
import ProjectForm from "@/components/projects/ProjectForm";
import { Button } from "@/components/ui/button";
import { projectsApi, tasksApi } from "@/lib/api";
import { Project, Task } from "@/types";
import { Plus } from "lucide-react";
import { useEffect, useState } from "react";

export default function DashboardPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totalTasks, setTotalTasks] = useState(0);
  const [pending, setPending] = useState(0);
  const [completed, setCompleted] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);
  const refresh = () => setRefreshKey((k) => k + 1);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const [projectsRes, tasksRes, doneRes] = await Promise.all([
          projectsApi.list(),
          tasksApi.listAll({ limit: 5, page: 1 }),
          tasksApi.listAll({ status: "DONE", limit: 1, page: 1 }),
        ]);
        const total = tasksRes.data.data.total;
        const done = doneRes.data.data.total;

        setProjects(projectsRes.data.data);
        setTasks(tasksRes.data.data.tasks);
        setTotalTasks(total);
        setCompleted(done);
        setPending(total - done);
      } catch (err: any) {
        setError(err.response?.data?.message ?? "Failed to load dashboard");
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, [refreshKey]);

  return (
    <div>
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Good Morning, Sushant</h1>
          <p className="text-muted-foreground">
            Here's an overview of your projects and tasks.
          </p>
        </div>
        <div className="flex gap-3">
          {/* <Input placeholder="search projects..." /> */}
          <ProjectForm onSuccess={refresh}>
            <Button className="bg-green-600 hover:bg-green-700">
              <Plus /> New Project
            </Button>
          </ProjectForm>
        </div>
      </div>
      {error && <p className="text-sm text-red-500">{error}</p>}
      {loading ? (
        <p>Loading...</p>
      ) : (
        <ProjectCard
          projects={projects}
          tasks={tasks}
          totalTasks={totalTasks}
          completed={completed}
          pending={pending}
        />
      )}
    </div>
  );
}
