import type { ReactNode } from "react";
import DashboardShell from "../../components/DashboardShell";
import RoleGuard from "../../components/RoleGuard";

const links = [
  { href: "/manager/dashboard", label: "Dashboard" },
  { href: "/manager/products", label: "My Store" },
  { href: "/manager/products/add", label: "Add Product" },
  { href: "/manager/orders", label: "Manage Orders" },
  { href: "/manager/profile", label: "My Profile" },
];

export default function ManagerLayout({ children }: { children: ReactNode }) {
  return (
    <RoleGuard role="manager">
      <DashboardShell links={links}>{children}</DashboardShell>
    </RoleGuard>
  );
}
