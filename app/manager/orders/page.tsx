"use client";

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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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

type OrderItem = {
  name: string;
  unit: string;
  price: number;
  discountPrice: number | null;
  quantity: number;
};

type Order = {
  _id: string;
  orderNumber: string;
  customerName: string;
  createdAt: string;
  totalAmount: number;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  items: OrderItem[];
  deliveryAddress: { name: string; phone: string; address: string };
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

const STATUS_FLOW: readonly OrderStatus[] = [
  "Pending",
  "Confirmed",
  "Processing",
  "Ready for Delivery",
  "Out for Delivery",
  "Delivered",
];
const CANCELLABLE: readonly OrderStatus[] = [
  "Pending",
  "Confirmed",
  "Processing",
  "Ready for Delivery",
];

function nextStatus(status: OrderStatus): OrderStatus | null {
  const index = STATUS_FLOW.indexOf(status);
  return index !== -1 && index + 1 < STATUS_FLOW.length
    ? STATUS_FLOW[index + 1]
    : null;
}

function canCancel(status: OrderStatus): boolean {
  return CANCELLABLE.includes(status);
}

function OrderActions({
  order,
  disabled,
  onAdvance,
  onCancel,
}: {
  order: Order;
  disabled: boolean;
  onAdvance: (order: Order, status: OrderStatus) => void;
  onCancel: (order: Order) => void;
}) {
  const next = nextStatus(order.orderStatus);
  return (
    <div className="flex flex-wrap items-center gap-2">
      {next && (
        <Button
          size="sm"
          disabled={disabled}
          onClick={() => onAdvance(order, next)}
        >
          Mark as {next}
        </Button>
      )}
      {canCancel(order.orderStatus) && (
        <Button
          variant="destructive"
          size="sm"
          disabled={disabled}
          onClick={() => onCancel(order)}
        >
          Cancel Order
        </Button>
      )}
    </div>
  );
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

function LoadingTable() {
  return (
    <div className="hidden md:block">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Order</TableHead>
            <TableHead>Customer</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Total</TableHead>
            <TableHead>Payment</TableHead>
            <TableHead>Status</TableHead>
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

function DetailsDialog({
  order,
  onClose,
}: {
  order: Order | null;
  onClose: () => void;
}) {
  return (
    <Dialog open={order !== null} onOpenChange={(open) => {
      if (!open) {
        onClose();
      }
    }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Order {order?.orderNumber}</DialogTitle>
          <DialogDescription>Items and delivery information.</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <p className="font-medium">Items</p>
            {order?.items.map((item, index) => {
              const unitPrice =
                item.discountPrice !== null && item.discountPrice < item.price
                  ? item.discountPrice
                  : item.price;
              return (
                <div
                  key={`${item.name}-${index}`}
                  className="flex justify-between gap-3 text-sm"
                >
                  <span>
                    {item.name} × {item.quantity}
                  </span>
                  <span>{(unitPrice * item.quantity).toFixed(2)}</span>
                </div>
              );
            })}
          </div>

          <div className="space-y-1 border-t pt-4 text-sm">
            <p className="font-medium">Delivery address</p>
            <p>{order?.deliveryAddress.name}</p>
            <p>{order?.deliveryAddress.phone}</p>
            <p>{order?.deliveryAddress.address}</p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function ManagerOrdersPage() {
  const [items, setItems] = useState<Order[]>([]);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<StatusFilter>("All");
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [details, setDetails] = useState<Order | null>(null);
  const [cancelling, setCancelling] = useState<Order | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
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
        const response = await authFetch(`/api/manager/orders?${params.toString()}`, {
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

  async function updateStatus(
    order: Order,
    next: OrderStatus,
    successMessage: string,
  ): Promise<boolean> {
    if (isUpdating) {
      return false;
    }

    setIsUpdating(true);
    try {
      const response = await authFetch(
        `/api/manager/orders/${order._id}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ status: next }),
        },
      );
      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as {
          message?: string;
        };
        throw new Error(data.message ?? "Failed to update order");
      }

      toast.success(successMessage);
      setRetry((value) => value + 1);
      return true;
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update order");
      return false;
    } finally {
      setIsUpdating(false);
    }
  }

  async function confirmCancel(): Promise<void> {
    if (!cancelling || isUpdating) {
      return;
    }
    const cancelled = await updateStatus(
      cancelling,
      "Cancelled",
      "Order cancelled",
    );
    if (cancelled) {
      setCancelling(null);
    }
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-3xl font-bold text-deepgreen">Orders</h1>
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
        <div className="rounded-xl border py-16 text-center text-lg font-medium">
          No orders yet
        </div>
      ) : (
        <>
          <div className="hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((order) => (
                  <TableRow key={order.orderNumber}>
                    <TableCell className="font-medium">{order.orderNumber}</TableCell>
                    <TableCell>{order.customerName}</TableCell>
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
                      <div className="flex flex-wrap items-center gap-2">
                        <OrderActions
                          order={order}
                          disabled={isUpdating}
                          onAdvance={(target, next) => {
                            void updateStatus(target, next, `Order marked ${next}`);
                          }}
                          onCancel={setCancelling}
                        />
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setDetails(order)}
                        >
                          Details
                        </Button>
                      </div>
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
                  <p className="text-sm text-muted-foreground">{order.customerName}</p>
                  <div className="flex flex-wrap items-center gap-2">
                    <PaymentBadge status={order.paymentStatus} />
                    <OrderStatusBadge status={order.orderStatus} />
                  </div>
                  <p className="text-sm">
                    {new Date(order.createdAt).toLocaleDateString()} · Total:{" "}
                    {order.totalAmount.toFixed(2)}
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <OrderActions
                      order={order}
                      disabled={isUpdating}
                      onAdvance={(target, next) => {
                        void updateStatus(target, next, `Order marked ${next}`);
                      }}
                      onCancel={setCancelling}
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setDetails(order)}
                    >
                      Details
                    </Button>
                  </div>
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

      <DetailsDialog order={details} onClose={() => setDetails(null)} />

      <AlertDialog
        open={cancelling !== null}
        onOpenChange={(open) => {
          if (!open && !isUpdating) {
            setCancelling(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel order</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to cancel order {cancelling?.orderNumber}?
              Stock will be restored for this paid order.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isUpdating}>
              Keep order
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={isUpdating}
              onClick={() => void confirmCancel()}
            >
              {isUpdating ? "Cancelling..." : "Cancel order"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
}
