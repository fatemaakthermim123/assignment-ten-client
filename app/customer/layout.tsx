import type { ReactNode } from "react";
import DashboardShell from "../../components/DashboardShell";
import RoleGuard from "../../components/RoleGuard";

const links = [
  { href: "/customer/dashboard", label: "Dashboard" },
  { href: "/customer/cart", label: "My Cart" },
  { href: "/customer/checkout", label: "Checkout" },
  { href: "/customer/orders", label: "My Orders" },
  { href: "/customer/profile", label: "My Profile" },
];

export default function CustomerLayout({ children }: { children: ReactNode }) {
  return (
    <RoleGuard role="customer">
      <DashboardShell links={links}>{children}</DashboardShell>
    </RoleGuard>
  );
}
