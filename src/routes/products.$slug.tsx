import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { Check, ChevronLeft, Minus, PackageSearch, Plus, Truck } from "lucide-react";
import { StorefrontLayout } from "@/components/storefront/StorefrontLayout";
import { ProductCard } from "@/components/storefront/ProductCard";
import { StarRating } from "@/components/shared/StarRating";
import { EmptyState } from "@/components/shared/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { getSettingsSync, productsApi, reviewsApi } from "@/services/api";
import { formatCurrency, formatDate } from "@/lib/format";
import { useCart } from "@/store/cart";
import type { Product } from "@/types";

export const Route = createFileRoute("/products/$slug")({
  head: ({ params }) => {
    const title = params.slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
    return {
      meta: [
        { title: `${title} — Alcove` },
        { name: "description", content: `${title}: specifications, reviews and availability at Alcove.` },
        { property: "og:title", content: `${title} — Alcove` },
        { property: "og:description", content: `${title} at Alcove. Free shipping over $120.` },
      ],
    };
  },
  component: ProductDetailPage,
});

function ProductDetailPage() {
  const { slug } = Route.useParams();
  const settings = getSettingsSync();
  const navigate = useNavigate();
  const { addItem } = useCart();

  const productQuery = useQuery({ queryKey: ["product", slug], queryFn: () => productsApi.bySlug(slug) });
  const product = productQuery.data ?? null;

  if (productQuery.isLoading) {
    return (
      <StorefrontLayout>
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2">
          <Skeleton className="aspect-square w-full rounded-2xl" />
          <div className="space-y-4">
            <Skeleton className="h-10 w-2/3" />
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-11 w-full" />
          </div>
        </div>
      </StorefrontLayout>
    );
  }

  if (!product) {
    return (
      <StorefrontLayout>
        <div className="mx-auto max-w-3xl px-4 py-24 sm:px-6">
          <EmptyState
            icon={PackageSearch}
            title="Product not found"
            description="This product may have been removed or unpublished."
            action={
              <Button asChild>
                <Link to="/products">Back to shop</Link>
              </Button>
            }
          />
        </div>
      </StorefrontLayout>
    );
  }

  return (
    <ProductDetail
      key={product.id}
      product={product}
      currency={settings.currencySymbol}
      onAdd={addItem}
      onBuyNow={() => navigate({ to: "/checkout" })}
    />
  );
}

interface DetailProps {
  product: Product;
  currency: string;
  onAdd: (product: Product, quantity: number, variants?: Record<string, string>) => void;
  onBuyNow: () => void;
}

function ProductDetail({ product, currency, onAdd, onBuyNow }: DetailProps) {
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selected, setSelected] = useState<Record<string, string>>(
    Object.fromEntries(product.variants.map((v) => [v.name, v.options[0] ?? ""])),
  );

  const reviews = useQuery({
    queryKey: ["reviews", product.id],
    queryFn: () => reviewsApi.byProduct(product.id),
  });
  const related = useQuery({
    queryKey: ["related", product.id],
    queryFn: () => productsApi.related(product, 4),
  });

  const outOfStock = product.stock <= 0;

  const handleAdd = () => {
    onAdd(product, quantity, product.variants.length ? selected : undefined);
    toast.success(`${product.name} added to your cart`);
  };

  return (
    <StorefrontLayout>
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <Button asChild variant="ghost" size="sm" className="-ml-2">
          <Link to="/products">
            <ChevronLeft className="size-4" /> Back to shop
          </Link>
        </Button>

        <div className="mt-6 grid gap-10 md:grid-cols-2">
          <div>
            <div className="overflow-hidden rounded-2xl border border-border bg-muted">
              <img
                src={product.images[activeImage]}
                alt={product.name}
                width={900}
                height={900}
                className="aspect-square w-full object-cover"
              />
            </div>
            <div className="mt-3 flex gap-3">
              {product.images.map((image, index) => (
                <button
                  key={image + index}
                  type="button"
                  onClick={() => setActiveImage(index)}
                  aria-label={`View image ${index + 1}`}
                  className={
                    "size-20 overflow-hidden rounded-lg border transition-colors " +
                    (index === activeImage ? "border-accent" : "border-border hover:border-accent/50")
                  }
                >
                  <img src={image} alt="" loading="lazy" className="size-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              {product.bestSeller ? <Badge>Best seller</Badge> : null}
              {product.featured ? <Badge variant="secondary">Featured</Badge> : null}
              <Badge variant={outOfStock ? "destructive" : "outline"}>
                {outOfStock ? "Out of stock" : `${product.stock} in stock`}
              </Badge>
            </div>

            <h1 className="mt-3 text-4xl leading-tight">{product.name}</h1>

            <div className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
              <StarRating rating={product.rating} size="md" />
              <span>
                {product.rating.toFixed(1)} · {product.reviewCount} reviews
              </span>
            </div>

            <div className="mt-5 flex items-end gap-3">
              <span className="text-3xl font-bold text-success">{formatCurrency(product.price, currency)}</span>
              {product.compareAtPrice ? (
                <span className="pb-1 text-sm text-destructive/80 line-through">
                  {formatCurrency(product.compareAtPrice, currency)}
                </span>
              ) : null}
            </div>

            <p className="mt-5 text-sm leading-relaxed text-muted-foreground">{product.description}</p>

            {product.variants.map((variant) => (
              <div key={variant.id} className="mt-6">
                <span className="text-sm font-medium">{variant.name}</span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {variant.options.map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setSelected((prev) => ({ ...prev, [variant.name]: option }))}
                      className={
                        "rounded-full border px-4 py-1.5 text-sm transition-colors " +
                        (selected[variant.name] === option
                          ? "border-accent bg-accent text-accent-foreground"
                          : "border-border hover:border-accent/60")
                      }
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>
            ))}

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <div className="flex items-center rounded-md border border-border">
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Decrease quantity"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                >
                  <Minus className="size-4" />
                </Button>
                <span className="w-10 text-center text-sm">{quantity}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Increase quantity"
                  onClick={() => setQuantity((q) => Math.min(Math.max(1, product.stock), q + 1))}
                >
                  <Plus className="size-4" />
                </Button>
              </div>

              <Button size="lg" disabled={outOfStock} onClick={handleAdd}>
                Add to cart
              </Button>
              <Button
                size="lg"
                variant="outline"
                disabled={outOfStock}
                onClick={() => {
                  handleAdd();
                  onBuyNow();
                }}
              >
                Buy now
              </Button>
            </div>

            <div className="mt-6 flex items-center gap-2 text-xs text-muted-foreground">
              <Truck className="size-4" /> Free delivery on orders over {currency}120 · 30-day returns
            </div>

            <Separator className="my-8" />

            <Tabs defaultValue="specs">
              <TabsList>
                <TabsTrigger value="specs">Specifications</TabsTrigger>
                <TabsTrigger value="reviews">Reviews ({reviews.data?.length ?? 0})</TabsTrigger>
              </TabsList>
              <TabsContent value="specs" className="pt-4">
                {product.specifications.length ? (
                  <dl className="divide-y divide-border rounded-lg border border-border">
                    {product.specifications.map((spec) => (
                      <div key={spec.label} className="flex justify-between gap-4 px-4 py-3 text-sm">
                        <dt className="text-muted-foreground">{spec.label}</dt>
                        <dd className="text-right font-medium">{spec.value}</dd>
                      </div>
                    ))}
                  </dl>
                ) : (
                  <p className="text-sm text-muted-foreground">No specifications listed.</p>
                )}
              </TabsContent>
              <TabsContent value="reviews" className="space-y-4 pt-4">
                {reviews.isLoading ? (
                  <Skeleton className="h-24 w-full" />
                ) : reviews.data?.length ? (
                  reviews.data.map((review) => (
                    <div key={review.id} className="rounded-lg border border-border p-4">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-sm font-medium">{review.customerName}</span>
                        <span className="text-xs text-muted-foreground">{formatDate(review.createdAt)}</span>
                      </div>
                      <StarRating rating={review.rating} className="mt-2" />
                      <p className="mt-2 text-sm font-medium">{review.title}</p>
                      <p className="mt-1 text-sm text-muted-foreground">{review.comment}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground">
                    No reviews yet — be the first to share your thoughts.
                  </p>
                )}
              </TabsContent>
            </Tabs>
          </div>
        </div>

        <section className="mt-20">
          <h2 className="text-2xl">You may also like</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.data?.map((item) => (
              <ProductCard key={item.id} product={item} currency={currency} />
            ))}
          </div>
        </section>

        <div className="mt-12 flex items-center gap-2 rounded-lg border border-border bg-secondary/40 p-4 text-sm text-muted-foreground">
          <Check className="size-4 text-accent" /> Secure checkout · Ready for card, PayPal or cash on
          delivery.
        </div>
      </div>
    </StorefrontLayout>
  );
}
