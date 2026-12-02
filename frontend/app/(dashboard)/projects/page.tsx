import ProjectForm from "@/components/projects/ProjectForm";
import { Badge } from "@/components/ui/badge";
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
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@/components/ui/progress";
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

export default function ProjectsPage() {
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
    {
      id: 4,
      title: "CRM Integration",
      description: "Integrate a CRM system to manage customer relationships.",
      progress: 30,
      tasks: 10,
      status: "In Progress",
    },
    {
      id: 5,
      title: "E-commerce Platform",
      description: "Develop an online shopping platform with secure payments.",
      progress: 60,
      tasks: 15,
      status: "In Progress",
    },
    {
      id: 6,
      title: "SEO Optimization",
      description: "Improve website rankings and organic search traffic.",
      progress: 100,
      tasks: 7,
      status: "Completed",
    },
    {
      id: 7,
      title: "Customer Portal",
      description: "Create a self-service portal for customers.",
      progress: 20,
      tasks: 9,
      status: "In Progress",
    },
    {
      id: 8,
      title: "Cloud Migration",
      description: "Move existing infrastructure and services to the cloud.",
      progress: 55,
      tasks: 14,
      status: "In Progress",
    },
    {
      id: 9,
      title: "Brand Identity Design",
      description: "Create a new brand identity, logo, and visual guidelines.",
      progress: 100,
      tasks: 5,
      status: "Completed",
    },
    {
      id: 10,
      title: "Admin Dashboard",
      description: "Build an interactive dashboard for business management.",
      progress: 85,
      tasks: 11,
      status: "In Progress",
    },
    {
      id: 11,
      title: "Payment Gateway Integration",
      description: "Integrate secure online payment methods into the platform.",
      progress: 40,
      tasks: 8,
      status: "In Progress",
    },
    {
      id: 12,
      title: "Inventory Management",
      description: "Develop a system to track products and stock levels.",
      progress: 0,
      tasks: 13,
      status: "Pending",
    },
    {
      id: 13,
      title: "Social Media Management",
      description: "Manage social media content and audience engagement.",
      progress: 100,
      tasks: 6,
      status: "Completed",
    },
    {
      id: 14,
      title: "AI Chatbot Development",
      description: "Develop an AI-powered chatbot for customer support.",
      progress: 65,
      tasks: 12,
      status: "In Progress",
    },
    {
      id: 15,
      title: "Database Optimization",
      description: "Improve database performance, queries, and reliability.",
      progress: 10,
      tasks: 7,
      status: "In Progress",
    },
    {
      id: 16,
      title: "Employee Management System",
      description:
        "Build a platform to manage employee records and attendance.",
      progress: 0,
      tasks: 16,
      status: "Pending",
    },
    {
      id: 17,
      title: "Email Automation",
      description: "Set up automated email workflows and notifications.",
      progress: 90,
      tasks: 8,
      status: "In Progress",
    },
    {
      id: 18,
      title: "Security Enhancement",
      description:
        "Improve application security and implement access controls.",
      progress: 100,
      tasks: 10,
      status: "Completed",
    },
    {
      id: 19,
      title: "Analytics Integration",
      description: "Integrate analytics tools to monitor business performance.",
      progress: 25,
      tasks: 9,
      status: "In Progress",
    },
    {
      id: 20,
      title: "Learning Management System",
      description:
        "Develop an online platform for courses and student learning.",
      progress: 0,
      tasks: 14,
      status: "Pending",
    },
  ];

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
          <Input placeholder="search projects..." />
          <ProjectForm>
            <Button className="bg-green-600 hover:bg-green-700">
              <Plus /> New Project
            </Button>
          </ProjectForm>
        </div>
      </div>

      <Card className="mt-5" >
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
    </div>
  );
}
