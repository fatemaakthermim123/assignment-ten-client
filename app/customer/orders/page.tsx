"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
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
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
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

type PaymentStatus = "unpaid" | "paid" | "failed";
type OrderStatus =
  | "Pending"
  | "Confirmed"
  | "Processing"
  | "Ready for Delivery"
  | "Out for Delivery"
  | "Delivered"
  | "Cancelled";

type Order = {
  _id: string;
  orderNumber: string;
  storeName: string;
  createdAt: string;
  totalAmount: number;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  items: { name: string }[];
};

type OrdersResponse = {
  success: boolean;
  items: Order[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

const PAGE_SIZE = 10;
const STATUS_OPTIONS = [
  "All",
  "Pending",
  "Confirmed",
  "Processing",
  "Ready for Delivery",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
] as const;
type StatusFilter = (typeof STATUS_OPTIONS)[number];

const ORDER_STATUS_CLASSES: Record<OrderStatus, string> = {
  Pending: "bg-amber-100 text-amber-800",
  Confirmed: "bg-sky-100 text-sky-800",
  Processing: "bg-indigo-100 text-indigo-800",
  "Ready for Delivery": "bg-teal-100 text-teal-800",
  "Out for Delivery": "bg-blue-100 text-blue-800",
  Delivered: "bg-green-100 text-green-800",
  Cancelled: "bg-red-100 text-red-800",
};

function canCancel(order: Order): boolean {
  return order.orderStatus === "Pending" && order.paymentStatus !== "paid";
}

function PaymentBadge({ status }: { status: PaymentStatus }) {
  const variant =
    status === "paid" ? "default" : status === "failed" ? "destructive" : "secondary";
  const label = status === "paid" ? "Paid" : status === "failed" ? "Failed" : "Unpaid";
  return <Badge variant={variant}>{label}</Badge>;
}

function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return (
    <Badge variant="outline" className={ORDER_STATUS_CLASSES[status]}>
      {status}
    </Badge>
  );
}

function ItemsText({ items }: { items: { name: string }[] }) {
  const names = items.map((item) => item.name).join(", ");
  return <span className="text-muted-foreground">{names || "-"}</span>;
}

function LoadingTable() {
  return (
    <div className="hidden md:block">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Order</TableHead>
            <TableHead>Store</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Total</TableHead>
            <TableHead>Payment</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Items</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {Array.from({ length: 5 }, (_, index) => (
            <TableRow key={index}>
              {Array.from({ length: 8 }, (_, cell) => (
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

export default function CustomerOrdersPage() {
  const [items, setItems] = useState<Order[]>([]);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<StatusFilter>("All");
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [cancelling, setCancelling] = useState<Order | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadOrders() {
      setLoading(true);
      const params = new URLSearchParams({
        page: String(page),
        limit: String(PAGE_SIZE),
      });
      if (status !== "All") {
        params.set("orderStatus", status);
      }

      try {
        const response = await authFetch(`/api/customer/orders?${params.toString()}`, {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error("Failed to load orders");
        }
        const data = (await response.json()) as OrdersResponse;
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

    void loadOrders();
    return () => controller.abort();
  }, [page, status, retry]);

  async function confirmCancel(): Promise<void> {
    if (!cancelling || isCancelling) {
      return;
    }

    setIsCancelling(true);
    try {
      const response = await authFetch(
        `/api/customer/orders/${cancelling._id}/cancel`,
        { method: "PATCH" },
      );
      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as {
          message?: string;
        };
        throw new Error(data.message ?? "Failed to cancel order");
      }

      toast.success("Order cancelled");
      setCancelling(null);
      setRetry((value) => value + 1);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to cancel order");
    } finally {
      setIsCancelling(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-3xl font-bold text-deepgreen">My Orders</h1>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Status</span>
          <NativeSelect
            value={status}
            aria-label="Filter by order status"
            onChange={(event) => {
              setStatus(event.target.value as StatusFilter);
              setPage(1);
            }}
          >
            {STATUS_OPTIONS.map((option) => (
              <NativeSelectOption key={option} value={option}>
                {option}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>
      </div>

      {loading ? (
        <>
          <LoadingTable />
          <LoadingCards />
        </>
      ) : error ? (
        <p className="py-10 text-center text-sm text-muted-foreground">
          Failed to load orders.
        </p>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-xl border py-16 text-center">
          <p className="text-lg font-medium">No orders yet</p>
          <Button render={<Link href="/shop" />}>Shop Now</Button>
        </div>
      ) : (
        <>
          <div className="hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order</TableHead>
                  <TableHead>Store</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((order) => (
                  <TableRow key={order.orderNumber}>
                    <TableCell className="font-medium">{order.orderNumber}</TableCell>
                    <TableCell>{order.storeName}</TableCell>
                    <TableCell>
                      {new Date(order.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell>{order.totalAmount.toFixed(2)}</TableCell>
                    <TableCell>
                      <PaymentBadge status={order.paymentStatus} />
                    </TableCell>
                    <TableCell>
                      <OrderStatusBadge status={order.orderStatus} />
                    </TableCell>
                    <TableCell>
                      <ItemsText items={order.items} />
                    </TableCell>
                    <TableCell>
                      {canCancel(order) && (
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => setCancelling(order)}
                        >
                          Cancel
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="space-y-3 md:hidden">
            {items.map((order) => (
              <Card key={order.orderNumber}>
                <CardContent className="flex flex-col gap-2 py-4">
                  <p className="font-medium">{order.orderNumber}</p>
                  <p className="text-sm text-muted-foreground">{order.storeName}</p>
                  <div className="flex flex-wrap items-center gap-2">
                    <PaymentBadge status={order.paymentStatus} />
                    <OrderStatusBadge status={order.orderStatus} />
                  </div>
                  <p className="text-sm">
                    {new Date(order.createdAt).toLocaleDateString()} · Total:{" "}
                    {order.totalAmount.toFixed(2)}
                  </p>
                  <ItemsText items={order.items} />
                  {canCancel(order) && (
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => setCancelling(order)}
                    >
                      Cancel
                    </Button>
                  )}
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
        open={cancelling !== null}
        onOpenChange={(open) => {
          if (!open && !isCancelling) {
            setCancelling(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel order</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to cancel order {cancelling?.orderNumber}?
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isCancelling}>
              Keep order
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={isCancelling}
              onClick={() => void confirmCancel()}
            >
              {isCancelling ? "Cancelling..." : "Cancel order"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
}
