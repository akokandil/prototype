import { createFileRoute, Link } from "@tanstack/react-router";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { StorefrontLayout } from "@/components/storefront/StorefrontLayout";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useCart } from "@/store/cart";
import { getSettingsSync } from "@/services/api";
import { formatCurrency } from "@/lib/format";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "Your cart — Alcove" },
      { name: "description", content: "Review the items in your Alcove cart before checking out." },
      { property: "og:title", content: "Your cart — Alcove" },
      { property: "og:description", content: "Review your Alcove cart and proceed to checkout." },
    ],
  }),
  component: CartPage,
});

function CartPage() {
  const { items, subtotal, shipping, total, setQuantity, removeItem, itemKey, freeShippingThreshold } =
    useCart();
  const currency = getSettingsSync().currencySymbol;

  return (
    <StorefrontLayout>
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <h1 className="text-4xl">Your cart</h1>

        {items.length === 0 ? (
          <div className="mt-10">
            <EmptyState
              icon={ShoppingBag}
              title="Your cart is empty"
              description="Browse the collection and add something you'll use every day."
              action={
                <Button asChild>
                  <Link to="/products">Start shopping</Link>
                </Button>
              }
            />
          </div>
        ) : (
          <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px]">
            <ul className="space-y-4">
              {items.map((item) => {
                const key = itemKey(item);
                return (
                  <li
                    key={key}
                    className="flex gap-4 rounded-xl border border-border bg-card p-4 sm:items-center"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      loading="lazy"
                      className="size-24 shrink-0 rounded-lg object-cover"
                    />
                    <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <Link
                          to="/products/$slug"
                          params={{ slug: item.slug }}
                          className="font-medium transition-colors hover:text-accent"
                        >
                          {item.name}
                        </Link>
                        {item.variants ? (
                          <p className="text-xs text-muted-foreground">
                            {Object.entries(item.variants)
                              .map(([k, v]) => `${k}: ${v}`)
                              .join(" · ")}
                          </p>
                        ) : null}
                        <p className="mt-1 text-sm text-muted-foreground">
                          {formatCurrency(item.price, currency)} each
                        </p>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="flex items-center rounded-md border border-border">
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Decrease quantity of ${item.name}`}
                            onClick={() => setQuantity(key, item.quantity - 1)}
                          >
                            <Minus className="size-4" />
                          </Button>
                          <span className="w-8 text-center text-sm">{item.quantity}</span>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Increase quantity of ${item.name}`}
                            onClick={() => setQuantity(key, item.quantity + 1)}
                          >
                            <Plus className="size-4" />
                          </Button>
                        </div>
                        <span className="w-20 text-right font-medium">
                          {formatCurrency(item.price * item.quantity, currency)}
                        </span>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Remove ${item.name}`}
                          onClick={() => {
                            removeItem(key);
                            toast.success(`${item.name} removed from cart`);
                          }}
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            <aside className="h-fit rounded-xl border border-border bg-card p-6">
              <h2 className="text-lg">Order summary</h2>
              <dl className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Subtotal</dt>
                  <dd>{formatCurrency(subtotal, currency)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Shipping</dt>
                  <dd>{shipping === 0 ? "Free" : formatCurrency(shipping, currency)}</dd>
                </div>
              </dl>
              {shipping > 0 ? (
                <p className="mt-2 text-xs text-muted-foreground">
                  Add {formatCurrency(freeShippingThreshold - subtotal, currency)} more for free shipping.
                </p>
              ) : null}
              <Separator className="my-4" />
              <div className="flex justify-between text-base font-bold">
                <span>Total</span>
                <span className="text-success">{formatCurrency(total, currency)}</span>
              </div>
              <Button asChild size="lg" className="mt-6 w-full">
                <Link to="/checkout">Proceed to checkout</Link>
              </Button>
              <Button asChild variant="ghost" className="mt-2 w-full">
                <Link to="/products">Continue shopping</Link>
              </Button>
            </aside>
          </div>
        )}
      </div>
    </StorefrontLayout>
  );
}
