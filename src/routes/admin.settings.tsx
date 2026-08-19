import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { settingsApi } from "@/services/api";
import type { StoreSettings } from "@/types";

export const Route = createFileRoute("/admin/settings")({
  component: AdminSettings,
});

function AdminSettings() {
  const queryClient = useQueryClient();
  const settings = useQuery({ queryKey: ["settings"], queryFn: () => settingsApi.get() });
  const [form, setForm] = useState<StoreSettings | null>(null);

  useEffect(() => {
    if (settings.data) setForm(settings.data);
  }, [settings.data]);

  const saveMutation = useMutation({
    mutationFn: (patch: StoreSettings) => settingsApi.update(patch),
    onSuccess: () => {
      toast.success("Settings saved");
      queryClient.invalidateQueries({ queryKey: ["settings"] });
    },
    onError: () => toast.error("Could not save settings"),
  });

  if (!form) return <Skeleton className="h-96 w-full rounded-xl" />;

  const set = <K extends keyof StoreSettings>(key: K, value: StoreSettings[K]) =>
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl">Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Store identity, contact details, shipping rules and SEO — all editable without code.
        </p>
      </div>

      <form
        className="space-y-6"
        onSubmit={(e) => {
          e.preventDefault();
          if (form.storeName.trim().length < 2) {
            toast.error("Store name is required");
            return;
          }
          saveMutation.mutate(form);
        }}
      >
        <section className="space-y-4 rounded-xl border border-border bg-card p-5">
          <h2 className="text-lg">Store identity</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="storeName">Store name</Label>
              <Input id="storeName" value={form.storeName} onChange={(e) => set("storeName", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="tagline">Tagline</Label>
              <Input id="tagline" value={form.tagline} onChange={(e) => set("tagline", e.target.value)} />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                rows={3}
                value={form.description}
                onChange={(e) => set("description", e.target.value)}
              />
            </div>
          </div>
        </section>

        <section className="space-y-4 rounded-xl border border-border bg-card p-5">
          <h2 className="text-lg">Contact</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="contactEmail">Email</Label>
              <Input
                id="contactEmail"
                type="email"
                value={form.contactEmail}
                onChange={(e) => set("contactEmail", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="phone">Phone</Label>
              <Input id="phone" value={form.phone} onChange={(e) => set("phone", e.target.value)} />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="address">Address</Label>
              <Input id="address" value={form.address} onChange={(e) => set("address", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="instagram">Instagram</Label>
              <Input
                id="instagram"
                value={form.socials.instagram}
                onChange={(e) => set("socials", { ...form.socials, instagram: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="twitter">Twitter</Label>
              <Input
                id="twitter"
                value={form.socials.twitter}
                onChange={(e) => set("socials", { ...form.socials, twitter: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="facebook">Facebook</Label>
              <Input
                id="facebook"
                value={form.socials.facebook}
                onChange={(e) => set("socials", { ...form.socials, facebook: e.target.value })}
              />
            </div>
          </div>
        </section>

        <section className="space-y-4 rounded-xl border border-border bg-card p-5">
          <h2 className="text-lg">Currency & shipping</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="currency">Currency code</Label>
              <Input id="currency" value={form.currency} onChange={(e) => set("currency", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="currencySymbol">Currency symbol</Label>
              <Input
                id="currencySymbol"
                value={form.currencySymbol}
                onChange={(e) => set("currencySymbol", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="shippingFlatRate">Flat shipping rate</Label>
              <Input
                id="shippingFlatRate"
                type="number"
                min={0}
                step="0.01"
                value={form.shippingFlatRate}
                onChange={(e) => set("shippingFlatRate", Number(e.target.value))}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="freeShippingThreshold">Free shipping over</Label>
              <Input
                id="freeShippingThreshold"
                type="number"
                min={0}
                step="0.01"
                value={form.freeShippingThreshold}
                onChange={(e) => set("freeShippingThreshold", Number(e.target.value))}
              />
            </div>
          </div>
        </section>

        <section className="space-y-4 rounded-xl border border-border bg-card p-5">
          <h2 className="text-lg">SEO</h2>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="seoTitle">Meta title</Label>
              <Input id="seoTitle" value={form.seoTitle} onChange={(e) => set("seoTitle", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="seoDescription">Meta description</Label>
              <Textarea
                id="seoDescription"
                rows={2}
                value={form.seoDescription}
                onChange={(e) => set("seoDescription", e.target.value)}
              />
            </div>
          </div>
        </section>

        <Button type="submit" disabled={saveMutation.isPending}>
          {saveMutation.isPending ? <Loader2 className="size-4 animate-spin" /> : null}
          Save settings
        </Button>
      </form>
    </div>
  );
}
