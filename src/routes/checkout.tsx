import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { CreditCard, Loader2, ShoppingBag, Truck, Wallet } from "lucide-react";
import { StorefrontLayout } from "@/components/storefront/StorefrontLayout";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { customersApi, getSettingsSync, ordersApi } from "@/services/api";
import { formatCurrency } from "@/lib/format";
import { useCart } from "@/store/cart";
import type { PaymentMethod } from "@/types";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [
      { title: "Checkout — Alcove" },
      { name: "description", content: "Complete your Alcove order with secure, flexible payment options." },
      { property: "og:title", content: "Checkout — Alcove" },
      { property: "og:description", content: "Complete your Alcove order in a few steps." },
    ],
  }),
  component: CheckoutPage,
});

const checkoutSchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name").max(100),
  email: z.string().trim().email("Enter a valid email address").max(255),
  phone: z.string().trim().min(6, "Enter a valid phone number").max(30),
  address: z.string().trim().min(5, "Enter your shipping address").max(200),
  city: z.string().trim().min(2, "Enter your city").max(80),
  country: z.string().trim().min(2, "Enter your country").max(80),
});

type CheckoutValues = z.infer<typeof checkoutSchema>;

const paymentMethods: { value: PaymentMethod; label: string; hint: string; icon: typeof CreditCard }[] = [
  { value: "card", label: "Credit / debit card", hint: "Processed on delivery of a payment provider", icon: CreditCard },
  { value: "paypal", label: "PayPal", hint: "Redirect flow ready to connect", icon: Wallet },
  { value: "cod", label: "Cash on delivery", hint: "Pay the courier when it arrives", icon: Truck },
];

function CheckoutPage() {
  const navigate = useNavigate();
  const settings = getSettingsSync();
  const currency = settings.currencySymbol;
  const { items, subtotal, shipping, total, clear } = useCart();
  const [payment, setPayment] = useState<PaymentMethod>("card");
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: { name: "", email: "", phone: "", address: "", city: "", country: "" },
  });

  const onSubmit = async (values: CheckoutValues) => {
    setSubmitting(true);
    try {
      const customer = await customersApi.upsertByEmail({
        name: values.name,
        email: values.email,
        phone: values.phone,
        city: values.city,
        country: values.country,
      });

      const order = await ordersApi.create({
        customerId: customer.id,
        customerName: values.name,
        customerEmail: values.email,
        customerPhone: values.phone,
        shippingAddress: values.address,
        city: values.city,
        country: values.country,
        items: items.map((i) => ({
          productId: i.productId,
          name: i.name,
          image: i.image,
          price: i.price,
          quantity: i.quantity,
          variants: i.variants,
        })),
        subtotal,
        shipping,
        total,
        paymentMethod: payment,
      });

      clear();
      toast.success(`Order ${order.number} placed`);
      navigate({ to: "/order/$id", params: { id: order.id } });
    } catch {
      toast.error("We couldn't place your order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <StorefrontLayout>
        <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6">
          <EmptyState
            icon={ShoppingBag}
            title="Nothing to check out"
            description="Add a product to your cart first."
            action={
              <Button asChild>
                <Link to="/products">Browse products</Link>
              </Button>
            }
          />
        </div>
      </StorefrontLayout>
    );
  }

  return (
    <StorefrontLayout>
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <h1 className="text-4xl">Checkout</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Shipping worldwide · Free over {formatCurrency(settings.freeShippingThreshold, currency)}
        </p>

        <form onSubmit={form.handleSubmit(onSubmit)} className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
          <div className="space-y-8">
            <section className="rounded-xl border border-border bg-card p-6">
              <h2 className="text-lg">Contact & shipping</h2>
              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <Field label="Full name" id="name" error={form.formState.errors.name?.message}>
                  <Input id="name" autoComplete="name" {...form.register("name")} />
                </Field>
                <Field label="Email" id="email" error={form.formState.errors.email?.message}>
                  <Input id="email" type="email" autoComplete="email" {...form.register("email")} />
                </Field>
                <Field label="Phone" id="phone" error={form.formState.errors.phone?.message}>
                  <Input id="phone" autoComplete="tel" {...form.register("phone")} />
                </Field>
                <Field label="City" id="city" error={form.formState.errors.city?.message}>
                  <Input id="city" autoComplete="address-level2" {...form.register("city")} />
                </Field>
                <div className="sm:col-span-2">
                  <Field label="Shipping address" id="address" error={form.formState.errors.address?.message}>
                    <Input id="address" autoComplete="street-address" {...form.register("address")} />
                  </Field>
                </div>
                <Field label="Country" id="country" error={form.formState.errors.country?.message}>
                  <Input id="country" autoComplete="country-name" {...form.register("country")} />
                </Field>
              </div>
            </section>

            <section className="rounded-xl border border-border bg-card p-6">
              <h2 className="text-lg">Payment method</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Payment capture is stubbed — the order is recorded and a provider can be connected later.
              </p>
              <RadioGroup
                value={payment}
                onValueChange={(v) => setPayment(v as PaymentMethod)}
                className="mt-5 space-y-3"
              >
                {paymentMethods.map((method) => (
                  <Label
                    key={method.value}
                    htmlFor={method.value}
                    className="flex cursor-pointer items-center gap-3 rounded-lg border border-border p-4 transition-colors hover:border-primary/50 has-[button[data-state=checked]]:border-primary"
                  >
                    <RadioGroupItem value={method.value} id={method.value} />
                    <method.icon className="size-4 text-muted-foreground" />
                    <span className="flex flex-col">
                      <span className="text-sm font-medium">{method.label}</span>
                      <span className="text-xs text-muted-foreground">{method.hint}</span>
                    </span>
                  </Label>
                ))}
              </RadioGroup>
            </section>
          </div>

          <aside className="h-fit rounded-xl border border-border bg-card p-6">
            <h2 className="text-lg">Order summary</h2>
            <ul className="mt-4 space-y-3">
              {items.map((item, index) => (
                <li key={index} className="flex items-center gap-3">
                  <img src={item.image} alt="" loading="lazy" className="size-12 rounded-md object-cover" />
                  <div className="flex-1 text-sm">
                    <div className="line-clamp-1">{item.name}</div>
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
                <dd>{formatCurrency(subtotal, currency)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Shipping</dt>
                <dd>{shipping === 0 ? "Free" : formatCurrency(shipping, currency)}</dd>
              </div>
            </dl>
            <Separator className="my-4" />
            <div className="flex justify-between text-base font-medium">
              <span>Total</span>
              <span>{formatCurrency(total, currency)}</span>
            </div>
            <Button type="submit" size="lg" className="mt-6 w-full" disabled={submitting}>
              {submitting ? <Loader2 className="size-4 animate-spin" /> : null}
              Place order
            </Button>
          </aside>
        </form>
      </div>
    </StorefrontLayout>
  );
}

function Field({
  label,
  id,
  error,
  children,
}: {
  label: string;
  id: string;
  error?: string | undefined;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error ? (
        <p className="text-xs text-destructive" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
