"use client";
import LoginForm from "@/components/auth/LoginForm";
import { Card } from "@/components/ui/card";
import Link from "next/link";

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

          <LoginForm />

          {/* Switch to register */}
          <p className="text-sm text-center text-muted-foreground">
            Don&apos;t have an account?{" "}
            <Link
              href="/register"
              className="font-semibold text-green-600 hover:underline"
            >
              Register
            </Link>
          </p>
        </div>
      </Card>
    </div>
  );
}
