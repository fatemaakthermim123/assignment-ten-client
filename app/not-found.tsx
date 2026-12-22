"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useAuth } from "../context/AuthContext";

function dashboardHref(role: string): string {
  return role === "manager"
    ? "/manager/dashboard"
    : role === "admin"
      ? "/admin/dashboard"
      : "/customer/dashboard";
}

export default function NotFound() {
  const { user } = useAuth();

  return (
    <div className="flex min-h-[70vh] flex-1 flex-col items-center justify-center gap-4 bg-background px-4 text-center text-foreground">
      <p className="text-7xl font-extrabold tracking-tight text-primary sm:text-8xl">
        404
      </p>
      <h1 className="text-2xl font-bold text-deepgreen">Page not found</h1>
      <div className="flex flex-wrap justify-center gap-3">
        <Button type="button" render={<Link href="/" />}>
          Go Home
        </Button>
        {user && (
          <Button
            type="button"
            variant="outline"
            render={<Link href={dashboardHref(user.role)} />}
          >
            Go to Dashboard
          </Button>
        )}
      </div>
    </div>
  );
}
