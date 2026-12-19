import type { ReactNode } from "react";
import DashboardShell from "../../components/DashboardShell";
import RoleGuard from "../../components/RoleGuard";

const links = [
  { href: "/admin/dashboard", label: "Dashboard" },
  { href: "/admin/managers", label: "Manage Managers" },
  { href: "/admin/transactions", label: "Transactions" },
  { href: "/admin/profile", label: "My Profile" },
];

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <RoleGuard role="admin">
      <DashboardShell links={links}>{children}</DashboardShell>
    </RoleGuard>
  );
}
