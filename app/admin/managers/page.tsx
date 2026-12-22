"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import toast from "react-hot-toast";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { authFetch } from "../../../lib/api";

type Manager = {
  _id: string;
  name: string;
  email: string;
  image: string | null;
  accountStatus: "active" | "inactive";
  createdAt: string;
  storeName: string;
};

type ManagersResponse = {
  success: boolean;
  items: Manager[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

const PAGE_SIZE = 10;

function StatusBadge({ status }: { status: Manager["accountStatus"] }) {
  return (
    <Badge variant={status === "active" ? "default" : "destructive"}>
      {status === "active" ? "Active" : "Inactive"}
    </Badge>
  );
}

function ManagerPhoto({ manager }: { manager: Manager }) {
  return (
    <div className="relative size-10 shrink-0 overflow-hidden rounded-full bg-muted">
      {manager.image ? (
        <Image
          src={manager.image}
          alt={manager.name}
          fill
          unoptimized
          sizes="40px"
          className="object-cover"
        />
      ) : (
        <span className="flex size-full items-center justify-center text-xs font-medium text-muted-foreground">
          {manager.name.charAt(0).toUpperCase()}
        </span>
      )}
    </div>
  );
}

function LoadingTable() {
  return (
    <div className="hidden md:block">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Photo</TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Store</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Joined</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {Array.from({ length: 5 }, (_, index) => (
            <TableRow key={index}>
              {Array.from({ length: 7 }, (_, cell) => (
                <TableCell key={cell}>
                  <Skeleton className="h-4 w-16" />
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function LoadingCards() {
  return (
    <div className="space-y-3 md:hidden">
      {Array.from({ length: 5 }, (_, index) => (
        <Card key={index}>
          <CardContent className="flex flex-col gap-2 py-4">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-4 w-1/3" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default function AdminManagersPage() {
  const [items, setItems] = useState<Manager[]>([]);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [target, setTarget] = useState<Manager | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadManagers() {
      setLoading(true);
      const params = new URLSearchParams({
        page: String(page),
        limit: String(PAGE_SIZE),
      });
      if (search.trim() !== "") {
        params.set("search", search.trim());
      }

      try {
        const response = await authFetch(
          `/api/admin/managers?${params.toString()}`,
          { signal: controller.signal },
        );
        if (!response.ok) {
          throw new Error("Failed to load managers");
        }
        const data = (await response.json()) as ManagersResponse;
        if (!controller.signal.aborted) {
          setItems(data.items);
          setTotalPages(data.totalPages);
          setError(false);
        }
      } catch {
        if (!controller.signal.aborted) {
          setItems([]);
          setTotalPages(0);
          setError(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadManagers();
    return () => controller.abort();
  }, [page, search, retry]);

  async function confirmStatusChange(): Promise<void> {
    if (!target || isUpdating) {
      return;
    }
    const nextStatus = target.accountStatus === "active" ? "inactive" : "active";

    setIsUpdating(true);
    try {
      const response = await authFetch(
        `/api/admin/managers/${target._id}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ accountStatus: nextStatus }),
        },
      );
      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as {
          message?: string;
        };
        throw new Error(data.message ?? "Failed to update manager");
      }

      toast.success(
        nextStatus === "inactive"
          ? "Manager deactivated"
          : "Manager activated",
      );
      setTarget(null);
      setRetry((value) => value + 1);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update manager");
    } finally {
      setIsUpdating(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-3xl font-bold text-deepgreen">Managers</h1>
        <Input
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
          placeholder="Search managers"
          aria-label="Search managers"
          className="sm:w-64"
        />
      </div>

      {loading ? (
        <>
          <LoadingTable />
          <LoadingCards />
        </>
      ) : error ? (
        <p className="py-10 text-center text-sm text-muted-foreground">
          Failed to load managers.
        </p>
      ) : items.length === 0 ? (
        <div className="rounded-xl border py-16 text-center text-muted-foreground">
          No managers found.
        </div>
      ) : (
        <>
          <div className="hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Photo</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Store</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((manager) => (
                  <TableRow key={manager._id}>
                    <TableCell>
                      <ManagerPhoto manager={manager} />
                    </TableCell>
                    <TableCell className="font-medium">{manager.name}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {manager.email}
                    </TableCell>
                    <TableCell>{manager.storeName}</TableCell>
                    <TableCell>
                      <StatusBadge status={manager.accountStatus} />
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {new Date(manager.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant={
                          manager.accountStatus === "active"
                            ? "destructive"
                            : "default"
                        }
                        size="sm"
                        onClick={() => setTarget(manager)}
                      >
                        {manager.accountStatus === "active"
                          ? "Deactivate"
                          : "Activate"}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="space-y-3 md:hidden">
            {items.map((manager) => (
              <Card key={manager._id}>
                <CardContent className="flex flex-col gap-3 py-4">
                  <div className="flex items-center gap-3">
                    <ManagerPhoto manager={manager} />
                    <div className="min-w-0">
                      <p className="truncate font-medium">{manager.name}</p>
                      <p className="truncate text-sm text-muted-foreground">
                        {manager.email}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
                    <span>Store: {manager.storeName}</span>
                    <span>
                      Joined: {new Date(manager.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <StatusBadge status={manager.accountStatus} />
                  <Button
                    variant={
                      manager.accountStatus === "active" ? "destructive" : "default"
                    }
                    size="sm"
                    onClick={() => setTarget(manager)}
                  >
                    {manager.accountStatus === "active" ? "Deactivate" : "Activate"}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          {totalPages > 1 && (
            <Pagination className="mt-10">
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    href="#"
                    aria-disabled={page <= 1}
                    className={page <= 1 ? "pointer-events-none opacity-50" : undefined}
                    onClick={(event) => {
                      event.preventDefault();
                      if (page > 1) {
                        setPage(page - 1);
                      }
                    }}
                  />
                </PaginationItem>

                {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                  (number) => (
                    <PaginationItem key={number}>
                      <PaginationLink
                        href="#"
                        isActive={number === page}
                        onClick={(event) => {
                          event.preventDefault();
                          setPage(number);
                        }}
                      >
                        {number}
                      </PaginationLink>
                    </PaginationItem>
                  ),
                )}

                <PaginationItem>
                  <PaginationNext
                    href="#"
                    aria-disabled={page >= totalPages}
                    className={
                      page >= totalPages ? "pointer-events-none opacity-50" : undefined
                    }
                    onClick={(event) => {
                      event.preventDefault();
                      if (page < totalPages) {
                        setPage(page + 1);
                      }
                    }}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          )}
        </>
      )}

      <AlertDialog
        open={target !== null}
        onOpenChange={(open) => {
          if (!open && !isUpdating) {
            setTarget(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {target?.accountStatus === "active"
                ? "Deactivate manager"
                : "Activate manager"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {target?.accountStatus === "active"
                ? `Are you sure you want to deactivate ${target.name}?`
                : `Are you sure you want to activate ${target?.name}?`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isUpdating}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant={
                target?.accountStatus === "active" ? "destructive" : "default"
              }
              disabled={isUpdating}
              onClick={() => void confirmStatusChange()}
            >
              {isUpdating
                ? "Saving..."
                : target?.accountStatus === "active"
                  ? "Deactivate"
                  : "Activate"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
}
