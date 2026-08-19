import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, PackageSearch } from "lucide-react";
import { StorefrontLayout } from "@/components/storefront/StorefrontLayout";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { getSettingsSync, ordersApi } from "@/services/api";
import { formatCurrency, formatDate } from "@/lib/format";

export const Route = createFileRoute("/order/$id")({
  head: () => ({
    meta: [
      { title: "Order confirmation — Alcove" },
      { name: "description", content: "Your Alcove order confirmation and delivery summary." },
      { property: "og:title", content: "Order confirmation — Alcove" },
      { property: "og:description", content: "Thanks for your order at Alcove." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: OrderConfirmationPage,
});

function OrderConfirmationPage() {
  const { id } = Route.useParams();
  const currency = getSettingsSync().currencySymbol;
  const order = useQuery({ queryKey: ["order", id], queryFn: () => ordersApi.byId(id) });

  return (
    <StorefrontLayout>
      <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        {order.isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-10 w-2/3" />
            <Skeleton className="h-40 w-full" />
          </div>
        ) : !order.data ? (
          <EmptyState
            icon={PackageSearch}
            title="Order not found"
            description="We couldn't find that order reference."
            action={
              <Button asChild>
                <Link to="/products">Back to shop</Link>
              </Button>
            }
          />
        ) : (
          <div>
            <div className="flex items-center gap-3">
              <CheckCircle2 className="size-8 text-primary" />
              <h1 className="text-4xl">Thank you!</h1>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">
              Order <span className="font-medium text-foreground">{order.data.number}</span> was placed on{" "}
              {formatDate(order.data.createdAt)}. A confirmation is on its way to{" "}
              {order.data.customerEmail}.
            </p>

            <div className="mt-8 rounded-xl border border-border bg-card p-6">
              <h2 className="text-lg">Order summary</h2>
              <ul className="mt-4 space-y-3">
                {order.data.items.map((item, i) => (
                  <li key={i} className="flex items-center gap-3">
                    <img src={item.image} alt="" loading="lazy" className="size-12 rounded-md object-cover" />
                    <div className="flex-1 text-sm">
                      <div>{item.name}</div>
                      <div className="text-xs text-muted-foreground">Qty {item.quantity}</div>
                    </div>
                    <span className="text-sm">{formatCurrency(item.price * item.quantity, currency)}</span>
                  </li>
                ))}
              </ul>
              <Separator className="my-4" />
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Subtotal</dt>
                  <dd>{formatCurrency(order.data.subtotal, currency)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Shipping</dt>
                  <dd>
                    {order.data.shipping === 0 ? "Free" : formatCurrency(order.data.shipping, currency)}
                  </dd>
                </div>
                <div className="flex justify-between text-base font-medium text-foreground">
                  <dt>Total</dt>
                  <dd>{formatCurrency(order.data.total, currency)}</dd>
                </div>
              </dl>
              <Separator className="my-4" />
              <div className="text-sm text-muted-foreground">
                <div className="font-medium text-foreground">Shipping to</div>
                <p className="mt-1">
                  {order.data.customerName}
                  <br />
                  {order.data.shippingAddress}
                  <br />
                  {order.data.city}, {order.data.country}
                </p>
              </div>
            </div>

            <Button asChild className="mt-8">
              <Link to="/products">Continue shopping</Link>
            </Button>
          </div>
        )}
      </div>
    </StorefrontLayout>
  );
}
