"use client";

import React, { ReactNode } from "react";
import { AlertCircle, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { removeToken } from "@/lib/auth";
import { useRouter } from "next/navigation";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorType: "auth" | "network" | "general";
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorType: "general",
    };
  }

  static getDerivedStateFromError(error: Error): State {
    // Determine error type
    let errorType: "auth" | "network" | "general" = "general";

    if (error.message.includes("401") || error.message.includes("Unauthorized")) {
      errorType = "auth";
    } else if (
      error.message.includes("404") ||
      error.message.includes("Network")
    ) {
      errorType = "network";
    }

    return {
      hasError: true,
      error,
      errorType,
    };
  }

  handleLogout = () => {
    removeToken();
    window.location.href = "/login";
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-muted/30">
          <div className="max-w-md w-full space-y-6">
            <div className="flex justify-center">
              <div className="rounded-full bg-red-100 p-4">
                <AlertCircle className="w-8 h-8 text-red-600" />
              </div>
            </div>

            <div className="text-center space-y-2">
              <h1 className="text-2xl font-bold">
                {this.state.errorType === "auth"
                  ? "Session Expired"
                  : this.state.errorType === "network"
                    ? "Connection Error"
                    : "Something Went Wrong"}
              </h1>
              <p className="text-muted-foreground">
                {this.state.errorType === "auth"
                  ? "Your account was removed or your session is no longer valid. Please log in again."
                  : this.state.errorType === "network"
                    ? "Unable to connect to the server. Please check your connection and try again."
                    : "An unexpected error occurred. Please try again or contact support."}
              </p>
            </div>

            {this.state.error && (
              <div className="bg-red-50 dark:bg-red-950 rounded-lg p-3 text-sm">
                <p className="text-red-600 dark:text-red-400 font-mono break-words">
                  {this.state.error.message}
                </p>
              </div>
            )}

            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => window.location.reload()}
                className="flex-1"
              >
                Retry
              </Button>
              {this.state.errorType === "auth" && (
                <Button
                  onClick={this.handleLogout}
                  className="flex-1 bg-red-600 hover:bg-red-700"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Login Again
                </Button>
              )}
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
