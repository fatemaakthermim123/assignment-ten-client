"use client";

import { useState } from "react";
import { Leaf, Menu, ShoppingCart } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useAuth } from "../context/AuthContext";

const guestLinks = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/login", label: "Login" },
  { href: "/register", label: "Register" },
];

export default function Navbar() {
  const pathname = usePathname();
  const { user, loading, logout } = useAuth();
  const [sheetOpen, setSheetOpen] = useState(false);
  const cartCount = 0;

  const dashboardHref =
    user?.role === "manager"
      ? "/manager/dashboard"
      : user?.role === "admin"
        ? "/admin/dashboard"
        : "/customer/dashboard";

  const links = user
    ? [
        { href: "/", label: "Home" },
        { href: "/shop", label: "Shop" },
        { href: dashboardHref, label: "Dashboard" },
      ]
    : guestLinks;

  const linkClass = (href: string) =>
    pathname === href
      ? "text-primary underline decoration-2 underline-offset-8"
      : "text-deepgreen hover:text-primary";

  const showCart = !user || user.role === "customer";
  const cartHref = user ? "/customer/cart" : "/login";

  return (
    <header className="sticky top-0 z-50 w-full px-4 pt-4">
      <nav className="mx-auto flex h-14 max-w-7xl items-center justify-between rounded-xl border border-primary/50 bg-white px-5 shadow-sm">
        <Link href="/" className="flex items-center gap-2">
          <span className="relative flex size-6 items-center justify-center">
            <Leaf className="absolute left-0 size-4 rotate-[-35deg] fill-[#8BC34A] text-[#8BC34A]" />
            <Leaf className="absolute right-0 size-4 rotate-[35deg] fill-[#2E7D32] text-[#2E7D32]" />
          </span>
          <span className="text-xl font-bold tracking-tight">
            <span className="text-success">Green</span>
            <span className="text-[#173B27]">Basket</span>
          </span>
        </Link>

        {!loading && (
          <div className="flex items-center gap-5">
            <ul className="hidden items-center gap-8 text-sm font-medium md:flex">
              {links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={linkClass(link.href)}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>

            {showCart && (
              <Link
                href={cartHref}
                aria-label="Cart"
                className="relative text-deepgreen hover:text-primary"
              >
                <ShoppingCart className="size-5" />
                <Badge className="absolute -top-2 -right-2 h-4 min-w-4 justify-center rounded-full px-0 text-[10px]">
                  {cartCount}
                </Badge>
              </Link>
            )}

            {user && (
              <DropdownMenu>
                <DropdownMenuTrigger
                  aria-label="Account menu"
                  className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <Avatar className="size-8">
                    {user.image ? (
                      <AvatarImage src={user.image} alt={user.name} />
                    ) : null}
                    <AvatarFallback className="bg-primary/10 text-sm font-bold text-deepgreen">
                      {user.name.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>{user.name}</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={logout}>Logout</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}

            <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Open menu"
                className="md:hidden"
                onClick={() => setSheetOpen(true)}
              >
                <Menu className="size-5 text-deepgreen" />
              </Button>
              <SheetContent side="right" className="w-64">
                <SheetHeader>
                  <SheetTitle>Menu</SheetTitle>
                </SheetHeader>
                <ul className="mt-6 flex flex-col gap-4 text-sm font-medium">
                  {links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className={linkClass(link.href)}
                        onClick={() => setSheetOpen(false)}
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </SheetContent>
            </Sheet>
          </div>
        )}
      </nav>
    </header>
  );
}
