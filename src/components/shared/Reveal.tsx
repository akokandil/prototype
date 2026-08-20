import type { CSSProperties, ReactNode } from "react";
import { useScrollReveal } from "@/hooks/use-scroll-reveal";
import { cn } from "@/lib/utils";

type RevealVariant = "up" | "scale" | "fade";

interface RevealProps {
  children: ReactNode;
  /** Visual style of the reveal animation. Default "up". */
  variant?: RevealVariant;
  /** Delay in ms — use with RevealGroup for staggered children. */
  delay?: number;
  className?: string | undefined;
}

const variantClass: Record<RevealVariant, string> = {
  up: "reveal",
  scale: "reveal-scale",
  fade: "reveal-fade",
};

/** Fades + slides an element in the first time it enters the viewport. */
export function Reveal({ children, variant = "up", delay = 0, className }: RevealProps) {
  const { ref, visible } = useScrollReveal<HTMLDivElement>();
  const style: CSSProperties | undefined = delay ? { transitionDelay: `${delay}ms` } : undefined;

  return (
    <div ref={ref} className={cn(variantClass[variant], visible && "reveal-visible", className)} style={style}>
      {children}
    </div>
  );
}

/**
 * Wraps a list of items (e.g. product cards) so each one reveals slightly
 * after the previous one — a subtle staggered entrance.
 */
export function RevealGroup({
  children,
  variant = "up",
  staggerMs = 90,
  className,
  itemClassName,
}: {
  children: ReactNode[];
  variant?: RevealVariant;
  staggerMs?: number;
  className?: string | undefined;
  itemClassName?: string | undefined;
}) {
  return (
    <div className={className}>
      {children.map((child, index) => (
        // eslint-disable-next-line react/no-array-index-key
        <Reveal key={index} variant={variant} delay={index * staggerMs} className={itemClassName}>
          {child}
        </Reveal>
      ))}
    </div>
  );
}
