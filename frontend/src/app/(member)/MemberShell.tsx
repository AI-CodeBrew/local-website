"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { MemberNavbar } from "@/components/layout/MemberNavbar";
import { MemberLayout } from "@/components/layout/MemberLayout";

export function MemberShell({ children }: { children: React.ReactNode }) {
  const { isLoggedIn, authReady } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (authReady && !isLoggedIn) {
      // Come back to this page after signing in (e.g. a product opened from the home page search).
      const next = window.location.pathname + window.location.search;
      router.replace(`/login?next=${encodeURIComponent(next)}`);
    }
  }, [authReady, isLoggedIn, router]);

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-muted-foreground text-sm">
        Loading…
      </div>
    );
  }

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-muted-foreground text-sm">
        Redirecting…
      </div>
    );
  }

  return (
    <>
      <MemberNavbar />
      <MemberLayout>{children}</MemberLayout>
    </>
  );
}
