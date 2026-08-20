import { Link } from "@tanstack/react-router";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StarRating } from "@/components/shared/StarRating";
import { formatCurrency } from "@/lib/format";
import type { Product } from "@/types";

export function ProductCard({ product, currency = "$" }: { product: Product; currency?: string }) {
  const outOfStock = product.stock <= 0;

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-lift)]">
      <Link
        to="/products/$slug"
        params={{ slug: product.slug }}
        className="relative block aspect-square overflow-hidden bg-white"
      >
        <img
          src={product.images[0]}
          alt={product.name}
          loading="lazy"
          width={900}
          height={900}
          className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
        />
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.bestSeller ? <Badge>Best seller</Badge> : null}
          {product.compareAtPrice ? <Badge variant="destructive">Sale</Badge> : null}
        </div>
        {outOfStock ? (
          <div className="absolute inset-0 flex items-center justify-center bg-background/70">
            <Badge variant="secondary">Out of stock</Badge>
          </div>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-lg leading-tight font-medium">
            <Link
              to="/products/$slug"
              params={{ slug: product.slug }}
              className="transition-colors hover:text-accent"
            >
              {product.name}
            </Link>
          </h3>
          <div className="text-right">
            <div className="font-bold text-success">{formatCurrency(product.price, currency)}</div>
            {product.compareAtPrice ? (
              <div className="text-xs text-destructive/80 line-through">
                {formatCurrency(product.compareAtPrice, currency)}
              </div>
            ) : null}
          </div>
        </div>

        <p className="line-clamp-2 text-sm text-muted-foreground">{product.shortDescription}</p>

        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <StarRating rating={product.rating} />
          <span>
            {product.rating.toFixed(1)} · {product.reviewCount} reviews
          </span>
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 pt-3">
          <span className={outOfStock ? "text-xs text-destructive" : "text-xs text-muted-foreground"}>
            {outOfStock ? "Sold out" : product.stock <= 10 ? `Only ${product.stock} left` : "In stock"}
          </span>
          <Button asChild size="sm" variant="secondary">
            <Link to="/products/$slug" params={{ slug: product.slug }}>
              View details
            </Link>
          </Button>
        </div>
      </div>
    </article>
  );
}
