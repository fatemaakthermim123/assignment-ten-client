"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Spinner } from "@/components/ui/spinner";
import { useAuth } from "../context/AuthContext";
import { authFetch } from "../lib/api";
import { authClient } from "../lib/auth-client";

type Role = "customer" | "manager" | "admin";

type RoleGuardProps = {
  role: Role;
  children: ReactNode;
};

function dashboardFor(role: string): string {
  return role === "manager"
    ? "/manager/dashboard"
    : role === "admin"
      ? "/admin/dashboard"
      : "/customer/dashboard";
}

export default function RoleGuard({ role, children }: RoleGuardProps) {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    async function checkAccountStatus() {
      const response = await authFetch("/api/me");
      if (response.status === 403) {
        await authClient.signOut();
        toast.error("Your account is deactivated");
        router.replace("/login");
      }
    }

    void checkAccountStatus();
  }, [router]);

  useEffect(() => {
    if (loading) {
      return;
    }

    if (!user) {
      router.replace("/login");
      return;
    }

    if (user.role !== role) {
      router.replace(dashboardFor(user.role));
    }
  }, [loading, user, role, router]);

  if (loading || !user || user.role !== role) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <Spinner className="size-8" />
      </div>
    );
  }

  return <>{children}</>;
}
