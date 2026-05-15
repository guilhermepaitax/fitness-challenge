import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Legend,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { cn } from "@/lib/utils";

interface RadarPoint {
  metric: string;
  before: number;
  after: number;
  beforeRaw: number;
  afterRaw: number;
  unit: string;
}

interface Props {
  data: RadarPoint[];
  className?: string;
}

function CustomTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string; payload: RadarPoint }>;
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  const point = payload[0].payload;
  return (
    <div className="rounded-md border border-border bg-surface px-3 py-2 shadow-soft">
      <p className="mb-1 font-mono text-label uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <div className="space-y-0.5">
        <div className="flex items-center gap-2 font-mono text-mono">
          <span className="inline-block size-2 rounded-sm bg-[var(--color-subtle-foreground)]" />
          <span className="text-muted-foreground">Antes:</span>
          <span className="text-foreground">
            {point.beforeRaw.toFixed(1)} {point.unit}
          </span>
        </div>
        <div className="flex items-center gap-2 font-mono text-mono">
          <span className="inline-block size-2 rounded-sm bg-[var(--color-accent)]" />
          <span className="text-muted-foreground">Depois:</span>
          <span className="text-foreground">
            {point.afterRaw.toFixed(1)} {point.unit}
          </span>
        </div>
      </div>
    </div>
  );
}

export function ComparisonBodyChart({ data, className }: Props) {
  return (
    <div className={cn("w-full", className)}>
      <ResponsiveContainer width="100%" height={420}>
        <RadarChart cx="50%" cy="50%" outerRadius="65%" data={data}>
          <PolarGrid stroke="var(--color-border)" />
          <PolarAngleAxis
            dataKey="metric"
            tick={{
              fill: "var(--color-muted-foreground)",
              fontSize: 11,
              fontFamily: "Geist Sans, sans-serif",
            }}
          />
          <PolarRadiusAxis tick={false} axisLine={false} />
          <Radar
            name="Antes"
            dataKey="before"
            stroke="var(--color-subtle-foreground)"
            strokeOpacity={0.8}
            fill="var(--color-subtle-foreground)"
            fillOpacity={0.1}
            animationDuration={640}
          />
          <Radar
            name="Depois"
            dataKey="after"
            stroke="var(--color-accent)"
            strokeOpacity={1}
            fill="var(--color-accent)"
            fillOpacity={0.2}
            animationDuration={640}
            animationBegin={120}
          />
          <Legend
            wrapperStyle={{ fontFamily: "Geist Sans, sans-serif", fontSize: 12 }}
            formatter={(value: string) => (
              <span className="text-muted-foreground">{value}</span>
            )}
          />
          <Tooltip content={<CustomTooltip />} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
