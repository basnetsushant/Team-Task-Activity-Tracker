"use client";
import LoginForm from "@/components/auth/LoginForm";
import RegisterForm from "@/components/auth/RegisterForm";
import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-muted/30">
      <Card className="w-full max-w-md p-6">
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-green-600 text-xl font-bold text-white">
              T
            </div>
            <span className="text-xl font-bold tracking-tight">
              Task Tracker
            </span>
          </div>

          {/* Welcome message */}
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold">Welcome Back</h1>
            <p className="text-sm text-muted-foreground">
              Login to manage your team's projects.
            </p>
          </div>

          {/* Login / Register tabs */}
          <Tabs
            defaultValue="login"
            className="w-full"
          >
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login">Login</TabsTrigger>
              <TabsTrigger value="register">Register</TabsTrigger>
            </TabsList>

            <LoginForm />

            {/* Register form */}
            <RegisterForm />
          </Tabs>
        </div>
      </Card>
    </div>
  );
}
