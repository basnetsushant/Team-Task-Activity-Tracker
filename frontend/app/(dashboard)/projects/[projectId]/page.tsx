// Project detail page — shows tasks for a specific project
// :projectId comes from the URL

import TaskList from "@/components/tasks/TaskList";

export const instant = false;

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;

  return (
    <div>
      <TaskList projectId={projectId} />
    </div>
  );
}
