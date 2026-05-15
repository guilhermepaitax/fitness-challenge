import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  Cell,
} from "recharts";
import { cn } from "@/lib/utils";

interface DataPoint {
  name: string;
  before: number;
  after: number;
}

interface Props {
  data: DataPoint[];
  className?: string;
}

function CustomTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-md border border-border bg-surface px-3 py-2 shadow-soft">
      <p className="mb-1 font-mono text-label uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <div className="space-y-0.5">
        {payload.map((p) => (
          <div key={p.name} className="flex items-center gap-2 font-mono text-mono">
            <span
              className="inline-block size-2 rounded-sm"
              style={{ background: p.color }}
            />
            <span className="text-muted-foreground">{p.name}:</span>
            <span className="text-foreground">{p.value.toFixed(1)} cm</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ComparisonBarChart({ data, className }: Props) {
  return (
    <div className={cn("w-full", className)}>
      <ResponsiveContainer width="100%" height={420}>
        <BarChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
          <XAxis
            dataKey="name"
            tick={{ fill: "var(--color-muted-foreground)", fontSize: 12, fontFamily: "Geist Sans, sans-serif" }}
            axisLine={{ stroke: "var(--color-border)" }}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: "var(--color-muted-foreground)", fontSize: 12, fontFamily: "Geist Mono, monospace" }}
            axisLine={false}
            tickLine={false}
            unit=" cm"
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: "var(--color-surface-elevated)", opacity: 0.4 }} />
          <Legend
            wrapperStyle={{ fontFamily: "Geist Sans, sans-serif", fontSize: 12 }}
            formatter={(value: string) => (
              <span className="text-muted-foreground">{value === "before" ? "Antes" : "Depois"}</span>
            )}
          />
          <Bar
            dataKey="before"
            name="before"
            fill="var(--color-subtle-foreground)"
            fillOpacity={0.35}
            radius={[4, 4, 0, 0]}
            animationDuration={420}
            animationBegin={0}
          />
          <Bar
            dataKey="after"
            name="after"
            fill="var(--color-accent)"
            fillOpacity={0.85}
            radius={[4, 4, 0, 0]}
            animationDuration={420}
            animationBegin={40}
          >
            {data.map((_entry, index) => (
              <Cell key={`cell-${index}`} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
