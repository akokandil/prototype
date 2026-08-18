import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface StarRatingProps {
  rating: number;
  size?: "sm" | "md" | "lg";
  className?: string;
  onChange?: (value: number) => void;
}

const sizes = { sm: "size-3.5", md: "size-4", lg: "size-5" };

export function StarRating({ rating, size = "sm", className, onChange }: StarRatingProps) {
  return (
    <div className={cn("flex items-center gap-0.5", className)} aria-label={`Rated ${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((value) =>
        onChange ? (
          <button
            key={value}
            type="button"
            onClick={() => onChange(value)}
            aria-label={`Set rating to ${value}`}
            className="rounded-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <Star
              className={cn(
                sizes[size],
                value <= Math.round(rating) ? "fill-primary text-primary" : "text-muted-foreground/40",
              )}
            />
          </button>
        ) : (
          <Star
            key={value}
            className={cn(
              sizes[size],
              value <= Math.round(rating) ? "fill-primary text-primary" : "text-muted-foreground/30",
            )}
          />
        ),
      )}
    </div>
  );
}
