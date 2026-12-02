import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ArrowRight, CalendarCheck } from "lucide-react";
import Link from "next/link";
import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import ProjectForm from "@/components/projects/ProjectForm";

export default function ProfilePage() {
  return (
    <div>
      <h1 className="text-2xl font-bold">Profile</h1>
      <p className="text-muted-foreground">
        Manage your account information and preferences.
      </p>
      <Card className="mt-5 w-xl">
        <CardHeader className="flex justify-between gap-4 items-center ">
          <div className="flex items-center justify-center gap-3">
            <Avatar size="lg">
              <AvatarImage src="https://github.com/shadcn.png" />
              <AvatarFallback>CN</AvatarFallback>
            </Avatar>
            <div>
              <CardTitle className="font-semibold text-xl">
                Sushant Basnet
              </CardTitle>
              <CardDescription className="font-medium">
                admin@gmail.com
              </CardDescription>
            </div>
          </div>

          <Button
            className="bg-green-600 hover:bg-green-700"
            disabled
          >
            Change Photo
          </Button>
        </CardHeader>
        <Separator />
        <CardContent className="mb-5">
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="fieldgroup-name">Name</FieldLabel>
              <Input
                id="fieldgroup-name"
                placeholder="Jordan Lee"
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="fieldgroup-email">Email</FieldLabel>
              <Input
                id="fieldgroup-email"
                type="email"
                placeholder="name@example.com"
              />
              {/* <FieldDescription>
                We&apos;ll send updates to this address.
              </FieldDescription> */}
            </Field>
            <div className="flex items-center gap-3">
              <CalendarCheck size={30} />
              <div className="flex flex-col gap-1">
                <Label>Account Created:</Label>
                <Badge
                  variant="outline"
                  className={"border-green-500 text-green-600 p-3"}
                >
                  {"Apr, 24, 2026"}
                </Badge>
              </div>
            </div>

            <Field orientation="horizontal">
              <Button
                type="submit"
                className="bg-green-600 hover:bg-green-700"
              >
                Save Changes
              </Button>
            </Field>
          </FieldGroup>
        </CardContent>
      </Card>
    </div>
  );
}
