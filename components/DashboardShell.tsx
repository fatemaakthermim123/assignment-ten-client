"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Leaf, LogOut, Menu } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useAuth } from "../context/AuthContext";
import { authClient } from "../lib/auth-client";

type DashboardLink = {
  href: string;
  label: string;
};

type DashboardShellProps = {
  links: DashboardLink[];
  children: ReactNode;
};

export default function DashboardShell({ links, children }: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useAuth();
  const [sheetOpen, setSheetOpen] = useState(false);

  async function handleLogout() {
    await authClient.signOut();
    router.replace("/login");
  }

  const sidebar = (onNavigate?: () => void) => (
    <div className="flex h-full min-h-0 flex-col bg-deepgreen text-white">
      <Link
        href="/"
        onClick={onNavigate}
        className="flex items-center gap-2 px-6 py-6 pr-12"
      >
        <span className="relative flex size-6 items-center justify-center">
          <Leaf className="absolute left-0 size-4 rotate-[-35deg] fill-[#8BC34A] text-[#8BC34A]" />
          <Leaf className="absolute right-0 size-4 rotate-[35deg] fill-[#8BC34A] text-[#8BC34A]" />
        </span>
        <span className="text-xl font-bold tracking-tight">GreenBasket</span>
      </Link>

      <nav className="flex flex-1 flex-col gap-1 px-3">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            onClick={onNavigate}
            className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              pathname === link.href
                ? "bg-white/10 text-primary"
                : "text-white/80 hover:bg-white/10 hover:text-white"
            }`}
          >
            {link.label}
          </Link>
        ))}
      </nav>

      <div className="border-t border-white/20 px-6 py-5">
        {user && (
          <div className="flex items-center gap-3">
            <Avatar className="size-9">
              {user.image ? (
                <AvatarImage src={user.image} alt={user.name} />
              ) : null}
              <AvatarFallback className="bg-white/10 text-sm font-bold text-white">
                {user.name.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <span className="truncate text-sm font-medium">{user.name}</span>
          </div>
        )}
        <Button
          variant="ghost"
          className="mt-4 w-full justify-start text-white hover:bg-white/10 hover:text-white"
          onClick={handleLogout}
        >
          <LogOut className="size-4" />
          Logout
        </Button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen w-full">
      <aside className="hidden w-64 shrink-0 md:block">{sidebar()}</aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-3 bg-deepgreen px-4 py-3 md:hidden">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Open menu"
            className="text-white hover:bg-white/10 hover:text-white"
            onClick={() => setSheetOpen(true)}
          >
            <Menu className="size-5" />
          </Button>
          <span className="text-lg font-bold text-white">GreenBasket</span>
        </div>

        <main className="w-full flex-1">{children}</main>
      </div>

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent side="left" className="w-64 border-0 p-0">
          <SheetHeader className="sr-only">
            <SheetTitle>Menu</SheetTitle>
          </SheetHeader>
          {sidebar(() => setSheetOpen(false))}
        </SheetContent>
      </Sheet>
    </div>
  );
}
