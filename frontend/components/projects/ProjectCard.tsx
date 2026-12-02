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
  ArrowRight,
  EllipsisVertical,
  Eye,
  PenLine,
  Trash,
} from "lucide-react";
import Link from "next/link";
import { Progress, ProgressLabel, ProgressValue } from "../ui/progress";
import { Badge } from "../ui/badge";

// Summary data
const summary = [
  {
    title: "Total Projects",
    value: 4,
    description: "Projects you're working on",
  },
  {
    title: "Total Tasks",
    value: 8,
    description: "Tasks across all projects",
  },
  {
    title: "Completed",
    value: 5,
    description: "Tasks successfully completed",
  },
  {
    title: "Pending",
    value: 3,
    description: "Tasks waiting for completion",
  },
];

// Project dummy data
const projects = [
  {
    id: 1,
    title: "Website Redesign",
    description: "Improve the company website design and user experience.",
    progress: 75,
    tasks: 8,
    status: "In Progress",
  },
  {
    id: 2,
    title: "Mobile App Development",
    description: "Build a mobile application for Android and iOS.",
    progress: 45,
    tasks: 12,
    status: "In Progress",
  },
  {
    id: 3,
    title: "Marketing Campaign",
    description: "Plan and launch the upcoming digital marketing campaign.",
    progress: 100,
    tasks: 6,
    status: "Completed",
  },
];

// Task dummy data
const tasks = [
  {
    id: 1,
    title: "Design Landing Page",
    project: "Website Redesign",
    priority: "High",
    status: "In Progress",
    dueDate: "Dec 03, 2026",
  },
  {
    id: 2,
    title: "Create Login API",
    project: "Mobile App Development",
    priority: "High",
    status: "Pending",
    dueDate: "Dec 05, 2026",
  },
  {
    id: 3,
    title: "Prepare Social Media Posts",
    project: "Marketing Campaign",
    priority: "Medium",
    status: "Completed",
    dueDate: "Nov 28, 2026",
  },
  {
    id: 4,
    title: "Implement Charts",
    project: "Dashboard Analytics",
    priority: "Medium",
    status: "In Progress",
    dueDate: "Dec 08, 2026",
  },
  {
    id: 5,
    title: "Fix Mobile Navigation",
    project: "Website Redesign",
    priority: "Low",
    status: "Pending",
    dueDate: "Dec 10, 2026",
  },
];

// const menu = [
//   { title: "View", url: "/dashboard", icon: Eye },
//   { title: "Edit", url: "/projects", icon: PenLine },
//   { title: "Delete", url: "/tasks", icon: Trash },
// ];

export default function ProjectCard() {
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
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {projects.map((project) => (
              <Card
                key={project.id}
                className="transition-shadow duration-200 hover:shadow-sm"
              >
                <CardHeader>
                  <CardTitle className="text-lg">{project.title}</CardTitle>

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
                          <DropdownMenuItem>
                            <Eye /> View
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <PenLine /> Edit
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className={"text-red-600"}>
                            <Trash /> Delete
                          </DropdownMenuItem>
                        </DropdownMenuGroup>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </CardAction>
                </CardHeader>

                <CardContent>
                  <Progress
                    value={project.progress}
                    className="w-full"
                  >
                    <ProgressLabel>Project progress</ProgressLabel>
                    <ProgressValue />
                  </Progress>
                </CardContent>

                <CardFooter className="flex justify-between border-t pt-4">
                  <span className="text-sm text-muted-foreground">
                    {project.tasks} Tasks
                  </span>

                  <Badge
                    variant="outline"
                    className={
                      project.status === "Completed"
                        ? "border-green-500 text-green-600"
                        : "border-blue-500 text-blue-600"
                    }
                  >
                    {project.status}
                  </Badge>
                </CardFooter>
              </Card>
            ))}
          </div>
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
              href="/tasks"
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
                      {task.project}
                    </TableCell>

                    <TableCell>
                      <Badge
                        variant="outline"
                        className={
                          task.priority === "High"
                            ? "border-red-500 text-red-600"
                            : task.priority === "Medium"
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
                          task.status === "Completed"
                            ? "border-green-500 text-green-600"
                            : task.status === "In Progress"
                              ? "border-blue-500 text-blue-600"
                              : "border-yellow-500 text-yellow-600"
                        }
                      >
                        {task.status}
                      </Badge>
                    </TableCell>

                    <TableCell className="text-right whitespace-nowrap">
                      {task.dueDate}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
