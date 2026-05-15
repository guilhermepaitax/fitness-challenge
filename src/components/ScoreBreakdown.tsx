import { cn } from "@/lib/utils";
import { clamp } from "@/algorithms/score";
import type { ScoreBreakdown as ScoreBreakdownType } from "@/algorithms/score";

function SubScoreBar({
  label,
  value,
  colorClass,
}: {
  label: string;
  value: number;
  colorClass: string;
}) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <span className="font-mono text-label uppercase tracking-[0.12em] text-muted-foreground">
          {label}
        </span>
        <span className="font-mono text-mono tabular-nums text-foreground">
          {Math.round(value)}
        </span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-border">
        <div
          className={cn("h-full rounded-full", colorClass)}
          style={{
            width: `${clamp(value, 0, 100)}%`,
            transition: "width 640ms cubic-bezier(0.16, 1, 0.3, 1)",
          }}
        />
      </div>
    </div>
  );
}

interface Props {
  breakdown: ScoreBreakdownType;
  className?: string;
}

export function ScoreBreakdown({ breakdown, className }: Props) {
  return (
    <div className={cn("space-y-6 rounded-lg border border-border bg-surface p-5", className)}>
      <div className="space-y-1">
        <span className="font-mono text-label uppercase tracking-[0.2em] text-subtle-foreground">
          Score Final
        </span>
        <div className="font-display text-display-xl tracking-[-0.035em] text-accent">
          {breakdown.final}
        </div>
      </div>

      <div className="space-y-4">
        <SubScoreBar label="Perda de Gordura" value={breakdown.fatLoss} colorClass="bg-success" />
        <SubScoreBar label="Ganho Muscular" value={breakdown.muscleGain} colorClass="bg-accent" />
        <SubScoreBar label="Medidas" value={breakdown.measurements} colorClass="bg-warning" />
        <SubScoreBar label="Saúde" value={breakdown.health} colorClass="bg-foreground/60" />
      </div>
    </div>
  );
}
