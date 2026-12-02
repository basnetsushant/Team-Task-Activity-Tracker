// Project detail page — shows tasks for a specific project
// :projectId comes from the URL

export const instant = false;

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;

  return (
    <div>
      {/* TaskList component goes here */}
      <h1 className="text-2xl font-bold">Tasks</h1>
      <p className="text-sm text-muted-foreground">Project: {projectId}</p>
    </div>
  );
}
