import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { MoveRight } from "lucide-react";
import Link from "next/link";

export default function ProjectCard() {
  return (
    <div>
      <div className="flex gap-3 flex-wrap justify-between items-center">
        <Card className="mt-10 w-xs">
          <CardHeader>
            <CardTitle className="text-3xl font-semibold">3</CardTitle>
            <CardDescription className="">Total Projects</CardDescription>
          </CardHeader>
        </Card>
        <Card className="mt-10 w-xs">
          <CardHeader>
            <CardTitle className="text-3xl font-semibold">8</CardTitle>
            <CardDescription className="">Total Tasks</CardDescription>
          </CardHeader>
        </Card>
        <Card className="mt-10 w-xs">
          <CardHeader>
            <CardTitle className="text-3xl font-semibold">5</CardTitle>
            <CardDescription className="">Completed</CardDescription>
          </CardHeader>
        </Card>
        <Card className="mt-10 w-xs">
          <CardHeader>
            <CardTitle className="text-3xl font-semibold">3</CardTitle>
            <CardDescription className="">Pending</CardDescription>
          </CardHeader>
        </Card>
      </div>
      <Card className="mt-10">
        <CardHeader>
          <CardTitle>Card Title</CardTitle>
          <CardDescription>Card Description</CardDescription>

          <CardAction>
            <Link
              href={"/projects"}
              className="flex gap-2 items-center text-green-500 hover:text-green-600"
            >
              <h1>View all</h1>
              <MoveRight />
            </Link>
          </CardAction>
        </CardHeader>
        <CardContent>
          <p>Card Content</p>
        </CardContent>
        <CardFooter>
          <p>Card Footer</p>
        </CardFooter>
      </Card>
    </div>
  );
}
