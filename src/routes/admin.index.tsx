import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CheckCircle2, Clock, DollarSign, Mail, Package, ShoppingCart, Star, Users } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { dashboardApi, getSettingsSync } from "@/services/api";
import { formatCurrency } from "@/lib/format";

export const Route = createFileRoute("/admin/")({
  component: AdminOverview,
});

function StatCard({
  label,
  value,
  icon: Icon,
  hint,
}: {
  label: string;
  value: string | number;
  icon: typeof Package;
  hint?: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">{label}</span>
        <Icon className="size-4 text-muted-foreground" />
      </div>
      <div className="mt-3 font-display text-3xl">{value}</div>
      {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

function AdminOverview() {
  const currency = getSettingsSync().currencySymbol;
  const stats = useQuery({ queryKey: ["dashboard"], queryFn: () => dashboardApi.stats() });

  if (stats.isLoading || !stats.data) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className="h-28 rounded-xl" />
        ))}
      </div>
    );
  }

  const s = stats.data;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl">Dashboard</h1>
        <p className="mt-1 text-sm text-muted-foreground">A snapshot of how the store is performing.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Revenue" value={formatCurrency(s.totalRevenue, currency)} icon={DollarSign} hint="Excludes cancelled orders" />
        <StatCard label="Orders" value={s.totalOrders} icon={ShoppingCart} />
        <StatCard label="Products" value={s.totalProducts} icon={Package} />
        <StatCard label="Customers" value={s.totalCustomers} icon={Users} />
        <StatCard label="Pending orders" value={s.pendingOrders} icon={Clock} hint="Awaiting fulfilment" />
        <StatCard label="Completed orders" value={s.completedOrders} icon={CheckCircle2} />
        <StatCard label="Unread messages" value={s.unreadMessages} icon={Mail} />
        <StatCard label="Reviews to moderate" value={s.pendingReviews} icon={Star} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-lg">Revenue, last 14 days</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={s.revenueByDay}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="date" fontSize={11} stroke="var(--color-muted-foreground)" />
                <YAxis fontSize={11} stroke="var(--color-muted-foreground)" />
                <Tooltip
                  contentStyle={{
                    background: "var(--color-card)",
                    border: "1px solid var(--color-border)",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
                <Line type="monotone" dataKey="revenue" stroke="var(--color-chart-1)" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-lg">Best-selling products</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={s.bestSellers} layout="vertical" margin={{ left: 24 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" horizontal={false} />
                <XAxis type="number" fontSize={11} stroke="var(--color-muted-foreground)" />
                <YAxis type="category" dataKey="name" width={140} fontSize={11} stroke="var(--color-muted-foreground)" />
                <Tooltip
                  contentStyle={{
                    background: "var(--color-card)",
                    border: "1px solid var(--color-border)",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="sales" fill="var(--color-chart-1)" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card p-5">
        <h2 className="text-lg">Orders by status</h2>
        <div className="mt-4 flex flex-wrap gap-3">
          {s.ordersByStatus.map((row) => (
            <Badge key={row.status} variant="secondary" className="capitalize">
              {row.status}: {row.count}
            </Badge>
          ))}
        </div>
      </div>
    </div>
  );
}
