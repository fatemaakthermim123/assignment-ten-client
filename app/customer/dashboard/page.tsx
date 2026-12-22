"use client";

import { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { CircleCheck, CircleX, Clock, ShoppingBag, type LucideIcon } from "lucide-react";
import { authFetch } from "../../../lib/api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ChartContainer, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { Cell, Pie, PieChart, Sector, Tooltip as RechartsTooltip } from "recharts";
import type { PieSectorDataItem } from "recharts/types/polar/Pie";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";

type StatusChartItem = { status: string; count: number };

type StatusChartDatum = StatusChartItem & { fill: string };

type RecentOrder = {
  orderNumber: string;
  totalAmount: number;
  orderStatus: string;
  createdAt: Date;
  storeName: string;
};

type CustomerDashboardResponse = {
  success: boolean;
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  statusChart: StatusChartItem[];
  recentOrders: RecentOrder[];
};

type StatCard = {
  title: string;
  value: number;
  description: string;
  icon: LucideIcon;
  cardClassName: string;
  iconClassName: string;
  titleClassName: string;
  descriptionClassName: string;
  valueClassName: string;
};

const ORDER_STATUS_CLASSES: Record<string, string> = {
  Pending: "bg-primary/10 text-primary border-primary/20",
  Confirmed: "bg-secondary/10 text-secondary border-secondary/20",
  Processing: "bg-secondary/10 text-secondary border-secondary/20",
  "Ready for Delivery": "bg-secondary/10 text-secondary border-secondary/20",
  "Out for Delivery": "bg-secondary/10 text-secondary border-secondary/20",
  Delivered: "bg-success/10 text-success border-success/20",
  Cancelled: "bg-destructive/10 text-destructive border-destructive/20",
};
const CHART_COLORS: Record<string, string> = {
  Pending: "#F57C00",              // কমলা
  Confirmed: "#FBC02D",            // হলুদ
  Processing: "#1E88E5",           // নীল
  "Ready for Delivery": "#8E24AA", // বেগুনি
  "Out for Delivery": "#00ACC1",   // ফিরোজা
  Delivered: "#2E7D32",            // সবুজ
  Cancelled: "#D84343",            // লাল
};

const FALLBACK_CHART_COLOR = "#202820";

const CHART_CONFIG: ChartConfig = {
  Pending: { label: "Pending", color: CHART_COLORS.Pending },
  Confirmed: { label: "Confirmed", color: CHART_COLORS.Confirmed },
  Processing: { label: "Processing", color: CHART_COLORS.Processing },
  Delivered: { label: "Delivered", color: CHART_COLORS.Delivered },
  Cancelled: { label: "Cancelled", color: CHART_COLORS.Cancelled },
};

function formatDate(value: Date | string): string {
  return new Date(value).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function StatusBadge({ status }: { status: string }) {
  return (
    <Badge variant="outline" className={ORDER_STATUS_CLASSES[status] ?? ""}>
      {status}
    </Badge>
  );
}

function StatusPieChart({ data }: { data: StatusChartDatum[] }) {
  return (
    <Card className="shadow-sm">
      <CardHeader>
        <CardTitle>Orders by Status</CardTitle>
        <CardDescription>Distribution of your orders across statuses.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center justify-center gap-10 sm:flex-row">
        <ChartContainer config={CHART_CONFIG} className="aspect-square h-[260px] w-[260px] shrink-0">
          <PieChart>
            <RechartsTooltip content={<ChartTooltipContent nameKey="status" hideLabel />} />
            <Pie
              data={data}
              dataKey="count"
              nameKey="status"
              outerRadius="85%"
              stroke="#FFFFFF"
              strokeWidth={2}
              activeShape={(props: PieSectorDataItem) => (
                <Sector {...props} outerRadius={(props.outerRadius ?? 0) + 10} />
              )}
            >
              {data.map((item) => (
                <Cell key={item.status} fill={item.fill} className="cursor-pointer outline-none" />
              ))}
            </Pie>
          </PieChart>
        </ChartContainer>
        <ul className="grid w-full max-w-[280px] gap-2" aria-label="Order status legend">
          {data.map((item) => (
            <li
              key={item.status}
              className="flex items-center justify-between gap-4 rounded-lg border border-border/70 bg-muted/50 px-3 py-2 text-sm"
            >
              <span className="flex items-center gap-2.5">
                <span
                  className="size-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: item.fill }}
                  aria-hidden="true"
                />
                <span className="text-muted-foreground">{item.status}</span>
              </span>
              <span className="font-semibold tabular-nums text-foreground">{item.count}</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

function DashboardSkeleton() {
  return (
    <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-10">
      <h1 className="mb-8 text-3xl font-bold text-deepgreen">Customer Dashboard</h1>
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Card key={index} className="h-32">
            <CardHeader className="flex flex-row items-start justify-between gap-3">
              <div className="space-y-2">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-3 w-36" />
              </div>
              <Skeleton className="size-10 rounded-xl" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-8 w-16" />
            </CardContent>
          </Card>
        ))}
      </div>
      <Skeleton className="mb-6 h-80 w-full rounded-xl" />
      <Skeleton className="h-72 w-full rounded-xl" />
    </div>
  );
}

function DashboardError({ retry }: { retry: () => void }) {
  return (
    <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-10">
      <h1 className="mb-8 text-3xl font-bold text-deepgreen">Customer Dashboard</h1>
      <div className="flex flex-col items-center gap-4 rounded-xl border py-16 text-center">
        <p className="text-muted-foreground">Failed to load dashboard.</p>
        <Button variant="outline" onClick={retry}>
          Retry
        </Button>
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-10">
      <h1 className="mb-8 text-3xl font-bold text-deepgreen">Customer Dashboard</h1>
      <Empty>
        <EmptyHeader>
          <EmptyTitle>No orders yet</EmptyTitle>
          <EmptyDescription>
            You have not placed any orders yet. Start shopping to see your dashboard here.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    </div>
  );
}

function DashboardContent({ dashboard }: { dashboard: CustomerDashboardResponse }) {
  const cards: StatCard[] = [
    {
      title: "Total Orders",
      value: dashboard.totalOrders,
      description: "All orders placed",
      icon: ShoppingBag,
      cardClassName: "border-blue-200 bg-blue-50",
      iconClassName: "bg-blue-100 text-blue-600",
      titleClassName: "text-blue-900",
      descriptionClassName: "text-blue-800/70",
      valueClassName: "text-blue-950",
    },
    {
      title: "Pending",
      value: dashboard.pendingOrders,
      description: "Orders awaiting fulfillment",
      icon: Clock,
      cardClassName: "border-orange-200 bg-orange-50",
      iconClassName: "bg-orange-100 text-orange-600",
      titleClassName: "text-orange-900",
      descriptionClassName: "text-orange-800/70",
      valueClassName: "text-orange-950",
    },
    {
      title: "Completed",
      value: dashboard.completedOrders,
      description: "Orders delivered",
      icon: CircleCheck,
      cardClassName: "border-green-200 bg-green-50",
      iconClassName: "bg-green-100 text-green-700",
      titleClassName: "text-green-900",
      descriptionClassName: "text-green-800/70",
      valueClassName: "text-green-950",
    },
    {
      title: "Cancelled",
      value: dashboard.cancelledOrders,
      description: "Orders cancelled",
      icon: CircleX,
      cardClassName: "border-red-200 bg-red-50",
      iconClassName: "bg-red-100 text-red-600",
      titleClassName: "text-red-900",
      descriptionClassName: "text-red-800/70",
      valueClassName: "text-red-950",
    },
  ];

  const chartData: StatusChartDatum[] = dashboard.statusChart.map((item) => ({
    status: item.status,
    count: item.count,
    fill: CHART_COLORS[item.status] ?? FALLBACK_CHART_COLOR,
  }));

  return (
    <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-10">
      <h1 className="mb-8 text-3xl font-bold text-deepgreen">Customer Dashboard</h1>

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.title} className={`gap-0 border py-4 shadow-sm ring-0 ${card.cardClassName}`}>
              <CardHeader className="flex flex-row items-start justify-between gap-2 px-4 pb-2">
                <div className="min-w-0 space-y-1">
                  <CardTitle className={`text-base font-semibold leading-snug ${card.titleClassName}`}>
                    {card.title}
                  </CardTitle>
                  <CardDescription className={`text-xs leading-relaxed ${card.descriptionClassName}`}>
                    {card.description}
                  </CardDescription>
                </div>
                <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${card.iconClassName}`}>
                  <Icon className="size-5" aria-hidden="true" />
                </span>
              </CardHeader>
              <CardContent className="px-4">
                <div className={`text-3xl font-bold tracking-tight ${card.valueClassName}`}>{card.value}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="mb-6">
        <StatusPieChart data={chartData} />
      </div>

      <Card className="shadow-sm">
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
          <CardTitle>Recent Orders</CardTitle>
          <Link
            href="/customer/orders"
            className="text-sm font-medium text-primary underline-offset-4 transition-colors hover:text-primary/80 hover:underline"
          >
            View all
          </Link>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order #</TableHead>
                <TableHead className="text-left">Store</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-left">Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {dashboard.recentOrders.map((order) => (
                <TableRow key={order.orderNumber}>
                  <TableCell className="font-medium">{order.orderNumber}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{order.storeName}</TableCell>
                  <TableCell className="text-right font-medium">{order.totalAmount.toFixed(2)}</TableCell>
                  <TableCell>
                    <StatusBadge status={order.orderStatus} />
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{formatDate(order.createdAt)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

function DashboardPageContent() {
  const [dashboard, setDashboard] = useState<CustomerDashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadDashboard() {
      setLoading(true);
      try {
        const response = await authFetch("/api/customer/dashboard", {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error("Failed to load dashboard");
        }
        const data = (await response.json()) as CustomerDashboardResponse;
        if (!controller.signal.aborted) {
          setDashboard(data);
          setError(false);
        }
      } catch {
        if (!controller.signal.aborted) {
          setDashboard(null);
          setError(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadDashboard();
    return () => controller.abort();
  }, [retry]);

  if (loading) {
    return <DashboardSkeleton />;
  }
  if (error) {
    return <DashboardError retry={() => setRetry((value) => value + 1)} />;
  }
  if (!dashboard) {
    return <DashboardSkeleton />;
  }
  if (dashboard.recentOrders.length === 0) {
    return <EmptyState />;
  }
  return <DashboardContent dashboard={dashboard} />;
}

export default function CustomerDashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardPageContent />
    </Suspense>
  );
}








