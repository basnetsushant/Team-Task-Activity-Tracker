import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { EllipsisVertical, Eye, PenLine, Trash } from "lucide-react";
import Link from "next/link";
import { Project } from "@/types";

interface ProjectGridItemProps {
  project: Project;
  onEdit: (project: Project) => void;
  onDelete: (project: Project) => void;
}

export function ProjectGridItem({
  project,
  onEdit,
  onDelete,
}: ProjectGridItemProps) {
  return (
    <Card className="transition-shadow duration-200 hover:shadow-sm">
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
            <DropdownMenuTrigger>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Project actions"
              >
                <EllipsisVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onClick={() =>
                  (window.location.href = `/projects/${project.id}`)
                }
              >
                <Eye /> View
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onEdit(project)}>
                <PenLine /> Edit
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                variant="destructive"
                onClick={() => onDelete(project)}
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
  );
}
