import { cn } from "@/lib/utils";

type Size = "sm" | "lg";

type RankBadgeProps = {
  position: number;
  size?: Size;
  className?: string;
};

const SIZE_CLASS: Record<Size, string> = {
  sm: "text-heading-xl",
  lg: "text-display-xl",
};

function colorFor(position: number): string {
  if (position === 1) return "text-gold";
  if (position === 2) return "text-silver";
  if (position === 3) return "text-bronze";
  return "text-subtle-foreground";
}

export function RankBadge({ position, size = "sm", className }: RankBadgeProps) {
  return (
    <span
      className={cn(
        "font-display tabular-nums leading-none",
        SIZE_CLASS[size],
        colorFor(position),
        className,
      )}
    >
      {position.toString().padStart(2, "0")}
    </span>
  );
}
