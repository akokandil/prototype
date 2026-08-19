import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Check, Star, Trash2, X } from "lucide-react";
import { EmptyState } from "@/components/shared/EmptyState";
import { StarRating } from "@/components/shared/StarRating";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getProductsSync, reviewsApi } from "@/services/api";
import { formatDate } from "@/lib/format";
import type { ReviewStatus } from "@/types";

export const Route = createFileRoute("/admin/reviews")({
  component: AdminReviews,
});

function AdminReviews() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState("all");
  const products = getProductsSync();

  const reviews = useQuery({ queryKey: ["admin", "reviews"], queryFn: () => reviewsApi.list() });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["admin", "reviews"] });
    queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    queryClient.invalidateQueries({ queryKey: ["reviews"] });
  };

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: ReviewStatus }) => reviewsApi.setStatus(id, status),
    onSuccess: () => {
      toast.success("Review moderated");
      invalidate();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => reviewsApi.remove(id),
    onSuccess: () => {
      toast.success("Review deleted");
      invalidate();
    },
  });

  const rows = useMemo(() => {
    const list = reviews.data ?? [];
    return filter === "all" ? list : list.filter((r) => r.status === filter);
  }, [reviews.data, filter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl">Reviews</h1>
          <p className="mt-1 text-sm text-muted-foreground">Approve or reject customer reviews before they go live.</p>
        </div>
        <Select value={filter} onValueChange={setFilter}>
          <SelectTrigger className="w-44" aria-label="Filter reviews">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All reviews</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {reviews.isLoading ? (
        <Skeleton className="h-72 w-full rounded-xl" />
      ) : rows.length === 0 ? (
        <EmptyState icon={Star} title="No reviews here" description="Nothing to moderate with this filter." />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {rows.map((review) => (
            <article key={review.id} className="rounded-xl border border-border bg-card p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-medium">{review.title}</h2>
                  <p className="text-xs text-muted-foreground">
                    {review.customerName} · {products.find((p) => p.id === review.productId)?.name ?? "Product"} ·{" "}
                    {formatDate(review.createdAt)}
                  </p>
                </div>
                <Badge
                  variant={
                    review.status === "approved"
                      ? "secondary"
                      : review.status === "rejected"
                        ? "destructive"
                        : "outline"
                  }
                  className="capitalize"
                >
                  {review.status}
                </Badge>
              </div>
              <div className="mt-2">
                <StarRating rating={review.rating} size="sm" />
              </div>
              <p className="mt-3 text-sm text-muted-foreground">{review.comment}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={review.status === "approved"}
                  onClick={() => statusMutation.mutate({ id: review.id, status: "approved" })}
                >
                  <Check className="size-4" /> Approve
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={review.status === "rejected"}
                  onClick={() => statusMutation.mutate({ id: review.id, status: "rejected" })}
                >
                  <X className="size-4" /> Reject
                </Button>
                <Button size="sm" variant="ghost" onClick={() => deleteMutation.mutate(review.id)}>
                  <Trash2 className="size-4 text-destructive" /> Delete
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
