import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { PackageSearch, Search, SlidersHorizontal } from "lucide-react";
import { StorefrontLayout } from "@/components/storefront/StorefrontLayout";
import { ProductCard } from "@/components/storefront/ProductCard";
import { EmptyState } from "@/components/shared/EmptyState";
import { Reveal } from "@/components/shared/Reveal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { categoriesApi, getSettingsSync, productsApi, type ProductQuery } from "@/services/api";

export const Route = createFileRoute("/products/")({
  head: () => ({
    meta: [
      { title: "Shop all products — Alcove" },
      {
        name: "description",
        content:
          "Browse the full Alcove catalogue: lighting, ceramics, bags, drinkware and desk accessories. Filter by category, price and rating.",
      },
      { property: "og:title", content: "Shop all products — Alcove" },
      { property: "og:description", content: "Filter the full Alcove catalogue by category, price and rating." },
    ],
  }),
  component: ProductsPage,
});

const PAGE_SIZE = 6;

function ProductsPage() {
  const settings = getSettingsSync();
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [categoryId, setCategoryId] = useState("all");
  const [priceRange, setPriceRange] = useState<number[]>([0, 250]);
  const [minRating, setMinRating] = useState("0");
  const [sort, setSort] = useState<NonNullable<ProductQuery["sort"]>>("newest");
  const [page, setPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    setPage(1);
  }, [debounced, categoryId, minRating, sort, priceRange[0], priceRange[1]]);

  const categories = useQuery({ queryKey: ["categories"], queryFn: () => categoriesApi.list() });

  const query = useQuery({
    queryKey: ["products", { debounced, categoryId, priceRange, minRating, sort, page }],
    queryFn: () =>
      productsApi.list({
        search: debounced,
        categoryId,
        minPrice: priceRange[0] ?? 0,
        maxPrice: priceRange[1] ?? 250,

        minRating: Number(minRating),
        sort,
        page,
        pageSize: PAGE_SIZE,
      }),
    placeholderData: keepPreviousData,
  });

  const resetFilters = () => {
    setSearch("");
    setCategoryId("all");
    setPriceRange([0, 250]);
    setMinRating("0");
    setSort("newest");
  };

  const filters = (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="category">Category</Label>
        <Select value={categoryId} onValueChange={setCategoryId}>
          <SelectTrigger id="category" className="w-full">
            <SelectValue placeholder="All categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            {categories.data?.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-3">
        <Label>
          Price: {settings.currencySymbol}
          {priceRange[0]} – {settings.currencySymbol}
          {priceRange[1]}
        </Label>
        <Slider min={0} max={250} step={5} value={priceRange} onValueChange={setPriceRange} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="rating">Minimum rating</Label>
        <Select value={minRating} onValueChange={setMinRating}>
          <SelectTrigger id="rating" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="0">Any rating</SelectItem>
            <SelectItem value="4">4 stars & up</SelectItem>
            <SelectItem value="4.5">4.5 stars & up</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Button variant="ghost" className="w-full" onClick={resetFilters}>
        Reset filters
      </Button>
    </div>
  );

  return (
    <StorefrontLayout>
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <Reveal variant="fade">
          <p className="eyebrow">Catalogue</p>
          <h1 className="mt-2 text-4xl">All products</h1>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">
            {query.data?.total ?? 0} pieces available. Everything ships within 24 hours.
          </p>
        </Reveal>

        <div className="mt-8 grid gap-8 lg:grid-cols-[240px_1fr]">
          <aside className="space-y-4">
            <div className="relative">
              <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products"
                aria-label="Search products"
                className="pl-9"
              />
            </div>
            <Button
              variant="outline"
              className="w-full lg:hidden"
              onClick={() => setFiltersOpen((v) => !v)}
            >
              <SlidersHorizontal className="size-4" />
              {filtersOpen ? "Hide filters" : "Show filters"}
            </Button>
            <div className={filtersOpen ? "block" : "hidden lg:block"}>{filters}</div>
          </aside>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-sm text-muted-foreground">
                Page {query.data?.page ?? 1} of {query.data?.pageCount ?? 1}
              </span>
              <Select value={sort} onValueChange={(v) => setSort(v as NonNullable<ProductQuery["sort"]>)}>
                <SelectTrigger className="w-[190px]" aria-label="Sort products">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest</SelectItem>
                  <SelectItem value="popular">Most popular</SelectItem>
                  <SelectItem value="rating">Highest rated</SelectItem>
                  <SelectItem value="price-asc">Price: low to high</SelectItem>
                  <SelectItem value="price-desc">Price: high to low</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="mt-6">
              {query.isLoading ? (
                <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="space-y-3">
                      <Skeleton className="aspect-square w-full rounded-xl" />
                      <Skeleton className="h-4 w-2/3" />
                      <Skeleton className="h-4 w-1/3" />
                    </div>
                  ))}
                </div>
              ) : query.isError ? (
                <EmptyState
                  icon={PackageSearch}
                  title="Could not load products"
                  description="Something went wrong while fetching the catalogue."
                  action={<Button onClick={() => query.refetch()}>Try again</Button>}
                />
              ) : (query.data?.items.length ?? 0) === 0 ? (
                <EmptyState
                  icon={PackageSearch}
                  title="No products match your filters"
                  description="Try widening the price range or clearing the search."
                  action={
                    <Button variant="outline" onClick={resetFilters}>
                      Reset filters
                    </Button>
                  }
                />
              ) : (
                <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {query.data?.items.map((product, i) => (
                    <Reveal key={product.id} delay={(i % PAGE_SIZE) * 70}>
                      <ProductCard product={product} currency={settings.currencySymbol} />
                    </Reveal>
                  ))}
                </div>
              )}
            </div>

            {(query.data?.pageCount ?? 1) > 1 ? (
              <div className="mt-10 flex items-center justify-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  Previous
                </Button>
                {Array.from({ length: query.data?.pageCount ?? 1 }).map((_, i) => (
                  <Button
                    key={i}
                    size="sm"
                    variant={page === i + 1 ? "default" : "outline"}
                    onClick={() => setPage(i + 1)}
                  >
                    {i + 1}
                  </Button>
                ))}
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= (query.data?.pageCount ?? 1)}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </StorefrontLayout>
  );
}
