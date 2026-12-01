// Dashboard page — shows list of user's projects
// Protected by middleware + dashboard layout

import ProjectCard from "@/components/projects/ProjectCard";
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
import { Plus } from "lucide-react";

export default function DashboardPage() {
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
          <Input placeholder="search projects..." />
          <Button className="bg-green-600 hover:bg-green-700">
            <Plus /> New Project
          </Button>
        </div>
      </div>

      {/* ProjectList component goes here */}
      <ProjectCard />
    </div>
  );
}
