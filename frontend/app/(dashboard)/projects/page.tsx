"use client";
import ProjectForm from "@/components/projects/ProjectForm";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Plus, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { projectsApi } from "@/lib/api";
import { Project } from "@/types";
import { Spinner } from "@/components/ui/spinner";
import { ErrorAlert } from "@/components/common/ErrorAlert";
import { ConfirmDeleteDialog } from "@/components/common/ConfirmDeleteDialog";
import { ProjectGridItem } from "@/components/projects/ProjectGridItem";
import { toast } from "sonner";

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Project | null>(null);
  const [deleting, setDeleting] = useState<Project | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [isAuthed, setIsAuthed] = useState(true);

  const filtered = projects.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()),
  );

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const response = await projectsApi.list();
      setProjects(response.data.data);
      setIsAuthed(true);
    } catch (err: any) {
      if (err.response?.status === 401) {
        setIsAuthed(false);
      }
      setError(err.response?.data?.message ?? "Failed to load projects");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, [refreshKey]);

  const handleDelete = async () => {
    if (!deleting) return;
    setIsDeleting(true);
    try {
      await projectsApi.delete(deleting.id);
      toast.success("Project deleted successfully.", {
        position: "top-center",
      });
      setRefreshKey((k) => k + 1);
    } catch (err: any) {
      setError(err.response?.data?.message ?? "Failed to delete project");
    } finally {
      setIsDeleting(false);
      setDeleting(null);
    }
  };

  const refresh = () => setRefreshKey((k) => k + 1);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">My Projects</h1>
          <p className="text-muted-foreground">
            Manage your projects and track progress.
          </p>
        </div>
        {!error && isAuthed && (
          <div className="flex gap-3">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
              <Input
                placeholder="Search projects..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-56 pl-8"
              />
            </div>
            <ProjectForm onSuccess={refresh}>
              <Button className="bg-green-600 hover:bg-green-700">
                <Plus /> New Project
              </Button>
            </ProjectForm>
          </div>
        )}
      </div>

      {error && (
        <ErrorAlert
          title="Failed to Load Projects"
          message={error}
        />
      )}

      {loading ? (
        <div className="flex flex-col items-center justify-center text-center py-20">
          <Spinner className="w-6 h-6 mb-4" />
          <p className="text-muted-foreground">Loading projects...</p>
        </div>
      ) : (
        <Card>
          <CardContent className="pt-6">
            {filtered.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3 mb-5">
                {filtered.map((project) => (
                  <ProjectGridItem
                    key={project.id}
                    project={project}
                    onEdit={setEditing}
                    onDelete={setDeleting}
                  />
                ))}
              </div>
            ) : (
              <div className="py-8 text-center text-sm text-muted-foreground">
                <p>
                  {search
                    ? "No projects match your search."
                    : "No projects yet."}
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

      <ConfirmDeleteDialog
        itemName={deleting?.name || ""}
        description={`"${deleting?.name}" and all its tasks will be permanently deleted. This cannot be undone.`}
        open={!!deleting}
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}
