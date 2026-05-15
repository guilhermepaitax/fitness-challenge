import {
  Flame,
  Dumbbell,
  Droplets,
  Zap,
  Scale,
  Ruler,
  Trophy,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { MetricDiff } from "@/lib/comparison-helpers";

function metricIcon(key: string) {
  if (["bodyFatPercent", "bodyFatWeight", "visceralFat"].includes(key)) return Flame;
  if (["skeletalMusclePercent", "skeletalMuscleWeight", "muscleMass"].includes(key))
    return Dumbbell;
  if (["waterPercent", "waterWeight"].includes(key)) return Droplets;
  if (key === "metabolism") return Zap;
  if (key === "weight") return Scale;
  if (key === "bmi") return Ruler;
  return Ruler;
}

interface Props {
  diffs: MetricDiff[];
  className?: string;
}

export function ComparisonHighlights({ diffs, className }: Props) {
  if (diffs.length === 0) return null;

  return (
    <div className={cn("space-y-3", className)}>
      {diffs.map((d, i) => {
        const Icon = metricIcon(d.key);
        const isTop = i === 0;
        const toneClass =
          d.tone === "success"
            ? "text-success"
            : d.tone === "danger"
              ? "text-danger"
              : "text-muted-foreground";

        const absPct = Math.abs(d.deltaPct);
        const sign = d.deltaPct > 0 ? "+" : d.deltaPct < 0 ? "−" : "";

        return (
          <div
            key={d.key}
            className={cn(
              "rounded-lg border bg-surface p-4 transition-colors hover:bg-surface-elevated",
              isTop ? "border-accent" : "border-border"
            )}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Icon
                  className={cn("size-4", toneClass)}
                  strokeWidth={2}
                />
                <span className="font-mono text-label uppercase tracking-[0.14em] text-muted-foreground">
                  {d.label}
                </span>
              </div>
              {isTop && (
                <span className="inline-flex items-center gap-1 rounded-sm bg-accent-muted px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-accent">
                  <Trophy className="size-3" strokeWidth={2} />
                  Maior
                </span>
              )}
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="font-mono text-mono tabular-nums text-muted-foreground">
                {d.before.toFixed(1)}
              </span>
              <span className="text-subtle-foreground">→</span>
              <span className="font-mono text-mono tabular-nums text-foreground">
                {d.after.toFixed(1)}
              </span>
            </div>
            <div className={cn("mt-1 font-display text-display-lg tracking-[-0.03em]", toneClass)}>
              {sign}
              {absPct.toFixed(1)}%
            </div>
          </div>
        );
      })}
    </div>
  );
}
