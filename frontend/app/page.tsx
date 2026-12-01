"use client";

// Root page — redirects to dashboard on mount
// Using client-side redirect to avoid Next.js prerender conflict

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function RootPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/dashboard");
  }, [router]);

  return null;
}
