import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Search, Users } from "lucide-react";
import { EmptyState } from "@/components/shared/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { customersApi, getSettingsSync, ordersApi } from "@/services/api";
import { formatCurrency, formatDate } from "@/lib/format";
import type { Customer } from "@/types";

export const Route = createFileRoute("/admin/customers")({
  component: AdminCustomers,
});

function AdminCustomers() {
  const queryClient = useQueryClient();
  const currency = getSettingsSync().currencySymbol;
  const [search, setSearch] = useState("");
  const [viewing, setViewing] = useState<Customer | null>(null);

  const customers = useQuery({ queryKey: ["admin", "customers"], queryFn: () => customersApi.list() });
  const orders = useQuery({ queryKey: ["admin", "orders"], queryFn: () => ordersApi.list() });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: Customer["status"] }) =>
      customersApi.setStatus(id, status),
    onSuccess: () => {
      toast.success("Customer updated");
      queryClient.invalidateQueries({ queryKey: ["admin", "customers"] });
    },
  });

  const rows = useMemo(() => {
    const list = customers.data ?? [];
    if (!search.trim()) return list;
    const q = search.toLowerCase();
    return list.filter((c) => c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q));
  }, [customers.data, search]);

  const ordersFor = (customerId: string) => (orders.data ?? []).filter((o) => o.customerId === customerId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl">Customers</h1>
        <p className="mt-1 text-sm text-muted-foreground">Everyone who has ordered or signed up.</p>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search customers"
          aria-label="Search customers"
          className="pl-9"
        />
      </div>

      {customers.isLoading ? (
        <Skeleton className="h-80 w-full rounded-xl" />
      ) : rows.length === 0 ? (
        <EmptyState icon={Users} title="No customers found" description="Customers appear after their first order." />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Orders</TableHead>
                <TableHead>Spent</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((customer) => {
                const theirOrders = ordersFor(customer.id);
                const spent = theirOrders
                  .filter((o) => o.status !== "cancelled")
                  .reduce((sum, o) => sum + o.total, 0);
                return (
                  <TableRow key={customer.id}>
                    <TableCell className="font-medium">{customer.name}</TableCell>
                    <TableCell>
                      <div>{customer.email}</div>
                      <div className="text-xs text-muted-foreground">{customer.phone}</div>
                    </TableCell>
                    <TableCell>
                      {customer.city}, {customer.country}
                    </TableCell>
                    <TableCell>{theirOrders.length}</TableCell>
                    <TableCell>{formatCurrency(spent, currency)}</TableCell>
                    <TableCell>
                      <Badge variant={customer.status === "active" ? "secondary" : "destructive"} className="capitalize">
                        {customer.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="space-x-1 text-right">
                      <Button variant="ghost" size="sm" onClick={() => setViewing(customer)}>
                        View
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          statusMutation.mutate({
                            id: customer.id,
                            status: customer.status === "active" ? "disabled" : "active",
                          })
                        }
                      >
                        {customer.status === "active" ? "Disable" : "Enable"}
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={!!viewing} onOpenChange={(open) => !open && setViewing(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{viewing?.name}</DialogTitle>
          </DialogHeader>
          {viewing ? (
            <div className="space-y-4 text-sm">
              <div className="rounded-lg border border-border p-3 text-muted-foreground">
                <div>{viewing.email}</div>
                <div>{viewing.phone}</div>
                <div>
                  {viewing.city}, {viewing.country}
                </div>
                <div>Customer since {formatDate(viewing.createdAt)}</div>
              </div>
              <div>
                <h3 className="mb-2 font-medium">Order history</h3>
                {ordersFor(viewing.id).length === 0 ? (
                  <p className="text-muted-foreground">No orders yet.</p>
                ) : (
                  <ul className="space-y-2">
                    {ordersFor(viewing.id).map((order) => (
                      <li key={order.id} className="flex justify-between rounded-lg border border-border p-3">
                        <span>
                          {order.number}
                          <span className="ml-2 text-xs text-muted-foreground capitalize">{order.status}</span>
                        </span>
                        <span>{formatCurrency(order.total, currency)}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
