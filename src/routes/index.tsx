import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Leaf, PackageCheck, RefreshCcw, ShieldCheck } from "lucide-react";
import heroImage from "@/assets/hero.jpg";
import { StorefrontLayout } from "@/components/storefront/StorefrontLayout";
import { ProductCard } from "@/components/storefront/ProductCard";
import { StarRating } from "@/components/shared/StarRating";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getSettingsSync, productsApi } from "@/services/api";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Alcove — Considered objects for everyday life" },
      {
        name: "description",
        content:
          "Shop warm, well-made lighting, ceramics, bags and tech accessories. Free shipping over $120, 30-day returns.",
      },
      { property: "og:title", content: "Alcove — Considered objects for everyday life" },
      {
        property: "og:description",
        content: "Warm, well-made objects for the home, the desk and the road.",
      },
    ],
  }),
  component: HomePage,
});

const reasons = [
  { icon: Leaf, title: "Small-batch makers", body: "Every piece is sourced from independent studios we visit in person." },
  { icon: PackageCheck, title: "Fast worldwide shipping", body: "Dispatched within 24 hours, tracked to your door in 3–6 days." },
  { icon: RefreshCcw, title: "30-day easy returns", body: "Changed your mind? Send it back, we cover the return label." },
  { icon: ShieldCheck, title: "Two-year guarantee", body: "If something fails through normal use, we repair or replace it." },
];

const testimonials = [
  {
    name: "Hannah Reid",
    location: "Bristol, UK",
    rating: 5,
    quote: "Everything arrived beautifully packed. The lamp is the nicest object in my flat.",
  },
  {
    name: "Priya Nair",
    location: "Pune, IN",
    rating: 5,
    quote: "Fast shipping, and the mugs feel far more expensive than they were.",
  },
  {
    name: "Marcus Lee",
    location: "Oakland, US",
    rating: 4,
    quote: "Support answered within an hour on a Sunday. Rare these days.",
  },
];

function ProductGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="space-y-3">
          <Skeleton className="aspect-square w-full rounded-xl" />
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-4 w-1/3" />
        </div>
      ))}
    </div>
  );
}

function HomePage() {
  const settings = getSettingsSync();
  const featured = useQuery({ queryKey: ["products", "featured"], queryFn: () => productsApi.featured(4) });
  const topRated = useQuery({ queryKey: ["products", "top-rated"], queryFn: () => productsApi.topRated(4) });

  return (
    <StorefrontLayout>
      {/* Hero */}
      <section className="hero-gradient">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 md:grid-cols-2 md:py-24">
          <div>
            <p className="eyebrow">{settings.tagline}</p>
            <h1 className="mt-4 text-4xl leading-[1.05] sm:text-5xl md:text-6xl">
              Objects that make an ordinary day feel considered.
            </h1>
            <p className="mt-5 max-w-md text-base text-muted-foreground">
              A tightly edited collection of lighting, ceramics, bags and desk pieces — sourced from small
              studios and shipped worldwide from our workshop.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link to="/products">
                  Shop the collection
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/contact">Talk to us</Link>
              </Button>
            </div>
            <p className="mt-6 text-xs text-muted-foreground">
              Free shipping over {settings.currencySymbol}
              {settings.freeShippingThreshold} · 30-day returns
            </p>
          </div>

          <div className="relative overflow-hidden rounded-2xl shadow-[var(--shadow-lift)]">
            <img
              src={heroImage}
              alt="Sunlit living room corner styled with a ceramic lamp and linen throw"
              width={1600}
              height={1200}
              className="size-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Featured */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Handpicked</p>
            <h2 className="mt-2 text-3xl">Featured this season</h2>
          </div>
          <Button asChild variant="ghost" className="hidden sm:inline-flex">
            <Link to="/products">
              View all <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
        <div className="mt-8">
          {featured.isLoading ? (
            <ProductGridSkeleton />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featured.data?.map((product) => (
                <ProductCard key={product.id} product={product} currency={settings.currencySymbol} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Promo banner */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-primary px-6 py-10 text-primary-foreground sm:flex-row sm:items-center sm:px-10">
          <div>
            <p className="text-xs tracking-[0.18em] uppercase opacity-80">Limited offer</p>
            <h2 className="mt-2 text-3xl text-primary-foreground">Take 15% off your first order</h2>
            <p className="mt-2 max-w-lg text-sm opacity-90">
              Use code <span className="font-medium">ALCOVE15</span> at checkout. Valid on everything in the
              shop, including the new ceramics.
            </p>
          </div>
          <Button asChild size="lg" variant="secondary">
            <Link to="/products">Claim the offer</Link>
          </Button>
        </div>
      </section>

      {/* Top rated */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div>
          <p className="eyebrow">Loved by customers</p>
          <h2 className="mt-2 text-3xl">Best rated right now</h2>
        </div>
        <div className="mt-8">
          {topRated.isLoading ? (
            <ProductGridSkeleton />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {topRated.data?.map((product) => (
                <ProductCard key={product.id} product={product} currency={settings.currencySymbol} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Why choose us */}
      <section className="border-y border-border bg-secondary/40">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 className="text-3xl">Why choose {settings.storeName}?</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {reasons.map((reason) => (
              <div key={reason.title} className="rounded-xl border border-border bg-card p-6">
                <span className="flex size-10 items-center justify-center rounded-full bg-accent text-accent-foreground">
                  <reason.icon className="size-5" />
                </span>
                <h3 className="mt-4 text-lg">{reason.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{reason.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <p className="eyebrow">Reviews</p>
        <h2 className="mt-2 text-3xl">What customers say</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {testimonials.map((t) => (
            <figure key={t.name} className="rounded-xl border border-border bg-card p-6">
              <StarRating rating={t.rating} size="md" />
              <blockquote className="mt-4 text-sm leading-relaxed text-foreground">“{t.quote}”</blockquote>
              <figcaption className="mt-4 text-sm text-muted-foreground">
                <span className="font-medium text-foreground">{t.name}</span> · {t.location}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>
    </StorefrontLayout>
  );
}
