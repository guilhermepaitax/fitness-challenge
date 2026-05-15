import { ArrowDown, ArrowUp, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

type EvolutionDeltaProps = {
  pct: number;
  favorable: boolean;
  className?: string;
};

export function EvolutionDelta({ pct, favorable, className }: EvolutionDeltaProps) {
  const abs = Math.abs(pct);
  const neutral = abs < 1;
  const tone = neutral
    ? "text-subtle-foreground"
    : favorable
      ? "text-success"
      : "text-danger";

  const Icon = neutral ? Minus : pct > 0 ? ArrowUp : ArrowDown;
  const sign = pct > 0 ? "+" : pct < 0 ? "−" : "";
  const value = `${sign}${abs.toFixed(1)}%`;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 font-mono tabular-nums",
        tone,
        className,
      )}
    >
      <Icon className="size-3.5" strokeWidth={2} />
      {value}
    </span>
  );
}
