"use client";

import { Suspense, useEffect, useState } from "react";
import { AlertTriangle, CircleCheck, Clock, DollarSign, Package, PackageCheck, PackageX, ShoppingBag, type LucideIcon } from "lucide-react";
import { CartesianGrid, Cell, Line, LineChart, Pie, PieChart, Sector, XAxis, YAxis } from "recharts";
import type { PieSectorDataItem } from "recharts/types/polar/Pie";
import { authFetch } from "../../../lib/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { Skeleton } from "@/components/ui/skeleton";

type StatusChartItem = { status: string; count: number };
type StatusChartDatum = StatusChartItem & { fill: string };
type SalesByDayItem = { date: string; sales: number };
type LowStockProduct = { name: string; stock: number };

type ManagerDashboardResponse = {
  success: boolean;
  totalProducts: number;
  available: number;
  lowStock: number;
  outOfStock: number;
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  totalSales: number;
  statusChart: StatusChartItem[];
  salesByDay: SalesByDayItem[];
  lowStockProducts: LowStockProduct[];
};

const STATUS_CHART_COLORS: Record<string, string> = {
  Pending: "#F57C00",
  Confirmed: "#FBC02D",
  Processing: "#1E88E5",
  "Ready for Delivery": "#8E24AA",
  "Out for Delivery": "#00ACC1",
  Delivered: "#2E7D32",
  Cancelled: "#D84343",
};

const FALLBACK_CHART_COLOR = "#202820";

const STATUS_CHART_CONFIG: ChartConfig = {
  count: { label: "Orders", color: "#2E7D32" },
};

const SALES_CHART_CONFIG: ChartConfig = {
  sales: { label: "Sales", color: "#2E7D32" },
};

function formatDay(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function DashboardSkeleton() {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10">
      <h1 className="mb-8 text-3xl font-bold text-deepgreen">Manager Dashboard</h1>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <Skeleton key={index} className="h-32 w-full rounded-xl" />
        ))}
      </div>
      <div className="mb-6 mt-8 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Skeleton className="h-80 w-full rounded-xl" />
        <Skeleton className="h-80 w-full rounded-xl" />
      </div>
      <Skeleton className="h-64 w-full rounded-xl" />
    </main>
  );
}

function DashboardError({ retry }: { retry: () => void }) {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10">
      <h1 className="mb-8 text-3xl font-bold text-deepgreen">Manager Dashboard</h1>
      <div className="flex flex-col items-center gap-4 rounded-xl border py-16 text-center">
        <p className="text-muted-foreground">Failed to load dashboard.</p>
        <Button variant="outline" onClick={retry}>Retry</Button>
      </div>
    </main>
  );
}

function StatusPieChart({ data }: { data: StatusChartDatum[] }) {
  return (
    <Card className="shadow-sm">
      <CardHeader>
        <CardTitle>Orders by Status</CardTitle>
        <CardDescription>Count of orders in each status.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-4">
        <ChartContainer config={STATUS_CHART_CONFIG} className="aspect-square h-60 w-60">
          <PieChart>
            <ChartTooltip content={<ChartTooltipContent nameKey="status" hideLabel />} />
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
        <ul className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-sm">
          {data.map((item) => (
            <li key={item.status} className="flex items-center gap-2">
              <span className="size-2.5 rounded-full" style={{ backgroundColor: item.fill }} />
              <span className="text-muted-foreground">{item.status}</span>
              <span className="font-semibold">{item.count}</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

function SalesLineChart({ data }: { data: SalesByDayItem[] }) {
  return (
    <Card className="shadow-sm">
      <CardHeader>
        <CardTitle>Sales by Day</CardTitle>
        <CardDescription>Daily sales over the reported period.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={SALES_CHART_CONFIG} className="h-64 w-full">
          <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={(value) => formatDay(String(value))}
            />
            <YAxis tickLine={false} axisLine={false} width={48} />
            <ChartTooltip content={<ChartTooltipContent labelFormatter={(value) => formatDay(String(value))} />} />
            <Line type="monotone" dataKey="sales" stroke="var(--color-sales)" strokeWidth={3} dot={{ r: 3 }} activeDot={{ r: 6 }} />
          </LineChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}

function LowStockProducts({ products }: { products: LowStockProduct[] }) {
  return (
    <Card className="shadow-sm">
      <CardHeader>
        <CardTitle>Low Stock Products</CardTitle>
        <CardDescription>Products that need restocking.</CardDescription>
      </CardHeader>
      <CardContent>
        {!Array.isArray(products) ? (
          <p className="text-sm text-destructive">Product list was not received from the server.</p>
        ) : products.length === 0 ? (
          <p className="text-sm text-muted-foreground">No low-stock products.</p>
        ) : (
          <ul className="divide-y">
            {products.map((product, index) => (
              <li key={`${product.name}-${index}`} className="flex items-center justify-between gap-4 py-2">
                <span className="truncate font-medium">{product.name}</span>
                <Badge variant="outline" className="shrink-0 border-amber-200 bg-amber-50 text-amber-800">
                  {product.stock} left
                </Badge>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

function DashboardContent({ dashboard }: { dashboard: ManagerDashboardResponse }) {
  const statusData: StatusChartDatum[] = dashboard.statusChart.map((item) => ({
    status: item.status,
    count: item.count,
    fill: STATUS_CHART_COLORS[item.status] ?? FALLBACK_CHART_COLOR,
  }));

  const blue = "border-blue-200 bg-blue-50 text-blue-900";
  const green = "border-green-200 bg-green-50 text-green-900";

  const cards: { title: string; value: number | string; description: string; icon: LucideIcon; color: string }[] = [
    { title: "Total Products", value: dashboard.totalProducts, description: "Products in your catalog", icon: Package, color: blue },
    { title: "Available", value: dashboard.available, description: "Ready to order", icon: PackageCheck, color: green },
    { title: "Low Stock", value: dashboard.lowStock, description: "Running low on inventory", icon: AlertTriangle, color: "border-amber-200 bg-amber-50 text-amber-900" },
    { title: "Out of Stock", value: dashboard.outOfStock, description: "Need restocking", icon: PackageX, color: "border-red-200 bg-red-50 text-red-900" },
    { title: "Total Orders", value: dashboard.totalOrders, description: "All orders received", icon: ShoppingBag, color: blue },
    { title: "Pending Orders", value: dashboard.pendingOrders, description: "Awaiting fulfillment", icon: Clock, color: "border-orange-200 bg-orange-50 text-orange-900" },
    { title: "Completed Orders", value: dashboard.completedOrders, description: "Fulfilled orders", icon: CircleCheck, color: green },
    { title: "Total Sales", value: dashboard.totalSales.toFixed(2), description: "Revenue from orders", icon: DollarSign, color: "border-emerald-200 bg-emerald-50 text-emerald-900" },
  ];

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10">
      <h1 className="mb-8 text-3xl font-bold text-deepgreen">Manager Dashboard</h1>

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.title} className={`gap-2 border px-4 py-4 shadow-sm ring-0 ${card.color}`}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold">{card.title}</p>
                  <p className="text-xs opacity-70">{card.description}</p>
                </div>
                <Icon className="size-6 shrink-0" aria-hidden="true" />
              </div>
              <p className="text-3xl font-bold">{card.value}</p>
            </Card>
          );
        })}
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <StatusPieChart data={statusData} />
        <SalesLineChart data={dashboard.salesByDay} />
      </div>

      <LowStockProducts products={dashboard.lowStockProducts} />
    </main>
  );
}

function DashboardPageContent() {
  const [dashboard, setDashboard] = useState<ManagerDashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadDashboard() {
      setLoading(true);
      try {
        const response = await authFetch("/api/manager/dashboard", { signal: controller.signal });
        if (!response.ok) {
          throw new Error("Failed to load dashboard");
        }
        const data = (await response.json()) as ManagerDashboardResponse;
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

    void loadDashboard();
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
  return <DashboardContent dashboard={dashboard} />;
}

export default function ManagerDashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardPageContent />
    </Suspense>
  );
}