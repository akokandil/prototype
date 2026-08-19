import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Search, ShoppingCart } from "lucide-react";
import { EmptyState } from "@/components/shared/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { getSettingsSync, ordersApi } from "@/services/api";
import { formatCurrency, formatDate } from "@/lib/format";
import type { Order, OrderStatus } from "@/types";

export const Route = createFileRoute("/admin/orders")({
  component: AdminOrders,
});

const statuses: OrderStatus[] = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

const statusVariant: Record<OrderStatus, "default" | "secondary" | "destructive" | "outline"> = {
  pending: "outline",
  confirmed: "secondary",
  processing: "secondary",
  shipped: "default",
  delivered: "default",
  cancelled: "destructive",
};

function AdminOrders() {
  const queryClient = useQueryClient();
  const currency = getSettingsSync().currencySymbol;
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [viewing, setViewing] = useState<Order | null>(null);

  const orders = useQuery({ queryKey: ["admin", "orders"], queryFn: () => ordersApi.list() });

  const statusMutation = useMutation({
    mutationFn: ({ id, next }: { id: string; next: OrderStatus }) => ordersApi.setStatus(id, next),
    onSuccess: () => {
      toast.success("Order status updated");
      queryClient.invalidateQueries({ queryKey: ["admin", "orders"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });

  const rows = useMemo(() => {
    let list = orders.data ?? [];
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (o) =>
          o.number.toLowerCase().includes(q) ||
          o.customerName.toLowerCase().includes(q) ||
          o.customerEmail.toLowerCase().includes(q),
      );
    }
    if (status !== "all") list = list.filter((o) => o.status === status);
    return list;
  }, [orders.data, search, status]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl">Orders</h1>
        <p className="mt-1 text-sm text-muted-foreground">Track and fulfil every customer order.</p>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative min-w-56 flex-1">
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by order number, name or email"
            aria-label="Search orders"
            className="pl-9"
          />
        </div>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-48" aria-label="Filter by status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {statuses.map((s) => (
              <SelectItem key={s} value={s} className="capitalize">
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {orders.isLoading ? (
        <Skeleton className="h-80 w-full rounded-xl" />
      ) : rows.length === 0 ? (
        <EmptyState icon={ShoppingCart} title="No orders yet" description="Orders will appear here as they come in." />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Payment</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="font-medium">{order.number}</TableCell>
                  <TableCell>
                    <div>{order.customerName}</div>
                    <div className="text-xs text-muted-foreground">{order.customerEmail}</div>
                  </TableCell>
                  <TableCell>{formatDate(order.createdAt)}</TableCell>
                  <TableCell>{formatCurrency(order.total, currency)}</TableCell>
                  <TableCell className="uppercase">{order.paymentMethod}</TableCell>
                  <TableCell>
                    <Select
                      value={order.status}
                      onValueChange={(next) => statusMutation.mutate({ id: order.id, next: next as OrderStatus })}
                    >
                      <SelectTrigger className="w-36" aria-label={`Status for ${order.number}`}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {statuses.map((s) => (
                          <SelectItem key={s} value={s} className="capitalize">
                            {s}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" onClick={() => setViewing(order)}>
                      View
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={!!viewing} onOpenChange={(open) => !open && setViewing(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Order {viewing?.number}</DialogTitle>
            <DialogDescription>
              {viewing ? `Placed ${formatDate(viewing.createdAt)}` : null}
            </DialogDescription>
          </DialogHeader>
          {viewing ? (
            <div className="space-y-4 text-sm">
              <div className="flex items-center gap-2">
                <Badge variant={statusVariant[viewing.status]} className="capitalize">
                  {viewing.status}
                </Badge>
                <Badge variant="outline" className="uppercase">
                  {viewing.paymentMethod}
                </Badge>
              </div>
              <div className="rounded-lg border border-border p-3">
                <div className="font-medium">{viewing.customerName}</div>
                <div className="text-muted-foreground">{viewing.customerEmail}</div>
                <div className="text-muted-foreground">{viewing.customerPhone}</div>
                <div className="mt-2 text-muted-foreground">
                  {viewing.shippingAddress}, {viewing.city}, {viewing.country}
                </div>
              </div>
              <div className="space-y-2">
                {viewing.items.map((item, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <img src={item.image} alt="" className="size-12 rounded-md object-cover" />
                    <div className="flex-1">
                      <div>{item.name}</div>
                      <div className="text-xs text-muted-foreground">
                        Qty {item.quantity}
                        {item.variants
                          ? ` · ${Object.entries(item.variants)
                              .map(([k, v]) => `${k}: ${v}`)
                              .join(", ")}`
                          : ""}
                      </div>
                    </div>
                    <div>{formatCurrency(item.price * item.quantity, currency)}</div>
                  </div>
                ))}
              </div>
              <div className="space-y-1 border-t border-border pt-3">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span>{formatCurrency(viewing.subtotal, currency)}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Shipping</span>
                  <span>{formatCurrency(viewing.shipping, currency)}</span>
                </div>
                <div className="flex justify-between font-medium">
                  <span>Total</span>
                  <span>{formatCurrency(viewing.total, currency)}</span>
                </div>
              </div>
              {viewing.notes ? <p className="text-muted-foreground">Notes: {viewing.notes}</p> : null}
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
