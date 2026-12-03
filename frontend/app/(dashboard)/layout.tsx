"use client";
import { Suspense } from "react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getToken } from "@/lib/auth";
import {
  Sidebar,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import AppSidebar from "@/components/layout/AppSidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();

  // Check if user has a valid token on mount
  useEffect(() => {
    if (!getToken()) {
      router.replace("/login");
    }
  }, [router]);

  // Don't render anything while checking auth
  if (typeof window !== "undefined" && !getToken()) {
    return null;
  }

  return (
    <SidebarProvider>
      <div className="flex h-screen w-full">
        <Suspense fallback={null}>
          <AppSidebar />
        </Suspense>
        <div className="flex flex-1 flex-col overflow-hidden">
          {/* Top bar with sidebar toggle for mobile */}
          <header className="sticky top-0 z-40 flex h-16 items-center border-b bg-background px-4 md:px-6">
            <SidebarTrigger className="md:hidden" />{" "}
          </header>
          <main className="flex-1 overflow-y-auto p-4 md:p-6 pb-20 lg:pb-6">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
