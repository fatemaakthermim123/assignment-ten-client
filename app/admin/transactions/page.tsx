"use client";

import { useEffect, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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

type TransactionStatus = "paid" | "unpaid" | "failed";

type Transaction = {
  transactionId: string | null;
  orderNumber: string;
  customerName: string;
  amount: number;
  method: string;
  status: TransactionStatus;
  createdAt: string;
};

type TransactionsResponse = {
  success: boolean;
  items: Transaction[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

const PAGE_SIZE = 10;

const STATUS_OPTIONS = {
  All: "All",
  paid: "Paid",
  unpaid: "Unpaid",
  failed: "Failed",
} as const;
type StatusFilter = keyof typeof STATUS_OPTIONS;

const STATUS_CLASSES: Record<TransactionStatus, string> = {
  paid: "bg-green-100 text-green-800",
  unpaid: "bg-amber-100 text-amber-800",
  failed: "bg-red-100 text-red-800",
};

function StatusBadge({ status }: { status: TransactionStatus }) {
  return (
    <Badge variant="outline" className={STATUS_CLASSES[status]}>
      <span className="capitalize">{status}</span>
    </Badge>
  );
}

function LoadingTable() {
  return (
    <div className="hidden md:block">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Transaction ID</TableHead>
            <TableHead>Order Number</TableHead>
            <TableHead>Customer</TableHead>
            <TableHead>Amount</TableHead>
            <TableHead>Method</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Date</TableHead>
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

export default function AdminTransactionsPage() {
  const [items, setItems] = useState<Transaction[]>([]);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<StatusFilter>("All");
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadTransactions() {
      setLoading(true);
      const params = new URLSearchParams({
        page: String(page),
        limit: String(PAGE_SIZE),
      });
      if (status !== "All") {
        params.set("status", status);
      }

      try {
        const response = await authFetch(
          `/api/admin/transactions?${params.toString()}`,
          { signal: controller.signal },
        );
        if (!response.ok) {
          throw new Error("Failed to load transactions");
        }
        const data = (await response.json()) as TransactionsResponse;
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

    void loadTransactions();
    return () => controller.abort();
  }, [page, status]);

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-3xl font-bold text-deepgreen">Transactions</h1>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Status</span>
          <Select
            items={STATUS_OPTIONS}
            value={status}
            onValueChange={(value) => {
              setStatus(
                typeof value === "string" && value in STATUS_OPTIONS
                  ? (value as StatusFilter)
                  : "All",
              );
              setPage(1);
            }}
          >
            <SelectTrigger className="w-36" aria-label="Filter by status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(Object.keys(STATUS_OPTIONS) as StatusFilter[]).map((value) => (
                <SelectItem key={value} value={value}>
                  {STATUS_OPTIONS[value]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {loading ? (
        <>
          <LoadingTable />
          <LoadingCards />
        </>
      ) : error ? (
        <p className="py-10 text-center text-sm text-muted-foreground">
          Failed to load transactions.
        </p>
      ) : items.length === 0 ? (
        <div className="rounded-xl border py-16 text-center text-muted-foreground">
          No transactions available
        </div>
      ) : (
        <>
          <div className="hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Transaction ID</TableHead>
                  <TableHead>Order Number</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((transaction, index) => (
                  <TableRow key={`${transaction.transactionId ?? "unpaid"}-${index}`}>
                    <TableCell className="font-medium">
                      {transaction.transactionId ?? "—"}
                    </TableCell>
                    <TableCell>{transaction.orderNumber}</TableCell>
                    <TableCell>{transaction.customerName}</TableCell>
                    <TableCell>{transaction.amount.toFixed(2)}</TableCell>
                    <TableCell className="capitalize">{transaction.method}</TableCell>
                    <TableCell>
                      <StatusBadge status={transaction.status} />
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {new Date(transaction.createdAt).toLocaleDateString()}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="space-y-3 md:hidden">
            {items.map((transaction, index) => (
              <Card key={`${transaction.transactionId ?? "unpaid"}-${index}`}>
                <CardContent className="flex flex-col gap-2 py-4">
                  <p className="font-medium">{transaction.orderNumber}</p>
                  <p className="text-sm text-muted-foreground">
                    {transaction.customerName}
                  </p>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
                    <span>Transaction: {transaction.transactionId ?? "—"}</span>
                    <span>Amount: {transaction.amount.toFixed(2)}</span>
                    <span className="capitalize">Method: {transaction.method}</span>
                  </div>
                  <StatusBadge status={transaction.status} />
                  <p className="text-sm text-muted-foreground">
                    {new Date(transaction.createdAt).toLocaleDateString()}
                  </p>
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
    </main>
  );
}
