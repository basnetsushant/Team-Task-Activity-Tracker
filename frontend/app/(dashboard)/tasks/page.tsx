import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EllipsisVertical, Eye, PenLine, Plus, Trash } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import ProjectForm from "@/components/projects/ProjectForm";

// Task dummy data
const tasks = [
  {
    id: 1,
    title: "Design Landing Page",
    project: "Website Redesign",
    priority: "High",
    status: "In Progress",
    dueDate: "Dec 03, 2026",
    // icon:
  },
  {
    id: 2,
    title: "Create Login API",
    project: "Mobile App Development",
    priority: "High",
    status: "Pending",
    dueDate: "Dec 05, 2026",
    // icon:
  },
  {
    id: 3,
    title: "Prepare Social Media Posts",
    project: "Marketing Campaign",
    priority: "Medium",
    status: "Completed",
    dueDate: "Nov 28, 2026",
    // icon:
  },
  {
    id: 4,
    title: "Implement Charts",
    project: "Dashboard Analytics",
    priority: "Medium",
    status: "In Progress",
    dueDate: "Dec 08, 2026",
    // icon:
  },
  {
    id: 5,
    title: "Fix Mobile Navigation",
    project: "Website Redesign",
    priority: "Low",
    status: "Pending",
    dueDate: "Dec 10, 2026",
    // icon:
  },
];
export default function TasksPage() {
  return (
    <div>
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Your Tasks</h1>
          <p className="text-muted-foreground">
            Manage Tasks across your projects.
          </p>
        </div>
        {/* <div className="flex gap-3">
          <Input placeholder="search tasks..." />
          <ProjectForm>
            <Button className="bg-green-600 hover:bg-green-700">
              <Plus /> Add Task
            </Button>
          </ProjectForm>
        </div> */}
      </div>

      {/* ProjectList component goes here */}
      <Card className="mt-5">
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
                  <TableHead>Due Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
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

                    <TableCell>{task.dueDate}</TableCell>

                    <TableCell className="text-right">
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
