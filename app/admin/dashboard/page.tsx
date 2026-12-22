"use client";

import { Suspense, useEffect, useState } from "react";
import {
  CircleCheck,
  Clock,
  DollarSign,
  Package,
  ShoppingBag,
  Store,
  UserCog,
  Users,
  type LucideIcon,
} from "lucide-react";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  XAxis,
  YAxis,
} from "recharts";

import { authFetch } from "../../../lib/api";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { Skeleton } from "@/components/ui/skeleton";

type StatusChartItem = { status: string; count: number };
type StatusChartDatum = StatusChartItem & { fill: string };
type RevenueByDayItem = { date: string; revenue: number };

type AdminDashboardResponse = {
  success: boolean;
  totalCustomers: number;
  totalStoreManagers: number;
  totalStores: number;
  totalProducts: number;
  totalOrders: number;
  pendingOrders: number;
  deliveredOrders: number;
  totalRevenue: number;
  statusChart: StatusChartItem[];
  revenueByDay: RevenueByDayItem[];
};

type StatCard = {
  title: string;
  value: number;
  description: string;
  icon: LucideIcon;
  isCurrency: boolean;
  cardClassName: string;
  iconClassName: string;
  titleClassName: string;
  descriptionClassName: string;
  valueClassName: string;
};

const STATUS_CHART_COLORS: Record<string, string> = {
  Pending: "#F57C00",
  Confirmed: "#FBC02D",
  Processing: "#FBC02D",
  "Ready for Delivery": "#FBC02D",
  "Out for Delivery": "#FBC02D",
  Delivered: "#2E7D32",
  Cancelled: "#D84343",
};

const FALLBACK_CHART_COLOR = "#202820";

const STATUS_CHART_CONFIG: ChartConfig = {
  count: { label: "Orders", color: "#2E7D32" },
};

const REVENUE_CHART_CONFIG: ChartConfig = {
  revenue: { label: "Revenue", color: "#2E7D32" },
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
      <h1 className="mb-8 text-3xl font-bold text-deepgreen">Admin Dashboard</h1>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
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
      <div className="mb-6 mt-8 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Skeleton className="h-80 w-full rounded-xl" />
        <Skeleton className="h-80 w-full rounded-xl" />
      </div>
    </main>
  );
}

function DashboardError({ retry }: { retry: () => void }) {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10">
      <h1 className="mb-8 text-3xl font-bold text-deepgreen">Admin Dashboard</h1>
      <div className="flex flex-col items-center gap-4 rounded-xl border py-16 text-center">
        <p className="text-muted-foreground">Failed to load dashboard.</p>
        <Button variant="outline" onClick={retry}>
          Retry
        </Button>
      </div>
    </main>
  );
}

function StatusBarChart({ data }: { data: StatusChartDatum[] }) {
  return (
    <Card className="shadow-sm">
      <CardHeader>
        <CardTitle>Orders by Status</CardTitle>
        <CardDescription>Count of orders in each status.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={STATUS_CHART_CONFIG} className="h-64 w-full">
          <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis
              dataKey="status"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={32}
              allowDecimals={false}
            />
            <ChartTooltip content={<ChartTooltipContent />} />
            <Bar dataKey="count" radius={[4, 4, 0, 0]}>
              {data.map((item) => (
                <Cell key={item.status} fill={item.fill} />
              ))}
            </Bar>
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}

function RevenueLineChart({ data }: { data: RevenueByDayItem[] }) {
  return (
    <Card className="shadow-sm">
      <CardHeader>
        <CardTitle>Revenue by Day</CardTitle>
        <CardDescription>Daily revenue over the reported period.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={REVENUE_CHART_CONFIG} className="h-64 w-full">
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
            <ChartTooltip
              content={
                <ChartTooltipContent
                  labelFormatter={(value) => formatDay(String(value))}
                />
              }
            />
            <Line
              type="monotone"
              dataKey="revenue"
              stroke="var(--color-revenue)"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4 }}
            />
          </LineChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}

function DashboardContent({ dashboard }: { dashboard: AdminDashboardResponse }) {
  const statusData: StatusChartDatum[] = dashboard.statusChart.map((item) => ({
    status: item.status,
    count: item.count,
    fill: STATUS_CHART_COLORS[item.status] ?? FALLBACK_CHART_COLOR,
  }));

  const cards: StatCard[] = [
    {
      title: "Total Customers",
      value: dashboard.totalCustomers,
      description: "Registered customers",
      icon: Users,
      isCurrency: false,
      cardClassName: "border-blue-200 bg-blue-50",
      iconClassName: "bg-blue-100 text-blue-600",
      titleClassName: "text-blue-900",
      descriptionClassName: "text-blue-800/70",
      valueClassName: "text-blue-950",
    },
    {
      title: "Total Store Managers",
      value: dashboard.totalStoreManagers,
      description: "Managers on the platform",
      icon: UserCog,
      isCurrency: false,
      cardClassName: "border-violet-200 bg-violet-50",
      iconClassName: "bg-violet-100 text-violet-600",
      titleClassName: "text-violet-900",
      descriptionClassName: "text-violet-800/70",
      valueClassName: "text-violet-950",
    },
    {
      title: "Total Stores",
      value: dashboard.totalStores,
      description: "Active stores",
      icon: Store,
      isCurrency: false,
      cardClassName: "border-orange-200 bg-orange-50",
      iconClassName: "bg-orange-100 text-orange-600",
      titleClassName: "text-orange-900",
      descriptionClassName: "text-orange-800/70",
      valueClassName: "text-orange-950",
    },
    {
      title: "Total Products",
      value: dashboard.totalProducts,
      description: "Products listed",
      icon: Package,
      isCurrency: false,
      cardClassName: "border-sky-200 bg-sky-50",
      iconClassName: "bg-sky-100 text-sky-600",
      titleClassName: "text-sky-900",
      descriptionClassName: "text-sky-800/70",
      valueClassName: "text-sky-950",
    },
    {
      title: "Total Orders",
      value: dashboard.totalOrders,
      description: "All orders placed",
      icon: ShoppingBag,
      isCurrency: false,
      cardClassName: "border-blue-200 bg-blue-50",
      iconClassName: "bg-blue-100 text-blue-600",
      titleClassName: "text-blue-900",
      descriptionClassName: "text-blue-800/70",
      valueClassName: "text-blue-950",
    },
    {
      title: "Pending Orders",
      value: dashboard.pendingOrders,
      description: "Awaiting fulfillment",
      icon: Clock,
      isCurrency: false,
      cardClassName: "border-amber-200 bg-amber-50",
      iconClassName: "bg-amber-100 text-amber-600",
      titleClassName: "text-amber-900",
      descriptionClassName: "text-amber-800/70",
      valueClassName: "text-amber-950",
    },
    {
      title: "Delivered Orders",
      value: dashboard.deliveredOrders,
      description: "Orders delivered",
      icon: CircleCheck,
      isCurrency: false,
      cardClassName: "border-green-200 bg-green-50",
      iconClassName: "bg-green-100 text-green-700",
      titleClassName: "text-green-900",
      descriptionClassName: "text-green-800/70",
      valueClassName: "text-green-950",
    },
    {
      title: "Total Revenue",
      value: dashboard.totalRevenue,
      description: "Revenue from paid orders",
      icon: DollarSign,
      isCurrency: true,
      cardClassName: "border-emerald-200 bg-emerald-50",
      iconClassName: "bg-emerald-100 text-emerald-700",
      titleClassName: "text-emerald-900",
      descriptionClassName: "text-emerald-800/70",
      valueClassName: "text-emerald-950",
    },
  ];

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10">
      <h1 className="mb-8 text-3xl font-bold text-deepgreen">Admin Dashboard</h1>

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Card
              key={card.title}
              className={`gap-0 border py-4 shadow-sm ring-0 ${card.cardClassName}`}
            >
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
                <div className={`text-3xl font-bold tracking-tight ${card.valueClassName}`}>
                  {card.isCurrency ? card.value.toFixed(2) : card.value}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <StatusBarChart data={statusData} />
        <RevenueLineChart data={dashboard.revenueByDay} />
      </div>
    </main>
  );
}

function DashboardPageContent() {
  const [dashboard, setDashboard] = useState<AdminDashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadDashboard() {
      setLoading(true);
      try {
        const response = await authFetch("/api/admin/dashboard", {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error("Failed to load dashboard");
        }
        const data = (await response.json()) as AdminDashboardResponse;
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

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardPageContent />
    </Suspense>
  );
}
