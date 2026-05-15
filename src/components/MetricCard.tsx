import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Tone = "neutral" | "success" | "danger" | "accent";

type MetricCardProps = {
  label: string;
  value: ReactNode;
  caption?: ReactNode;
  accent?: boolean;
  tone?: Tone;
  interactive?: boolean;
  className?: string;
};

const TONE_TEXT: Record<Tone, string> = {
  neutral: "text-foreground",
  accent: "text-accent",
  success: "text-success",
  danger: "text-danger",
};

export function MetricCard({
  label,
  value,
  caption,
  accent,
  tone,
  interactive,
  className,
}: MetricCardProps) {
  const effectiveTone: Tone = tone ?? (accent ? "accent" : "neutral");
  const valueSizeClass = accent ? "text-display-2xl" : "text-display-xl";

  return (
    <div
      className={cn(
        "relative h-full bg-background border border-border p-8 lg:p-10 transition-colors duration-(--duration-base)",
        accent && "border-l-2 border-l-accent",
        interactive && "hover:border-border-strong",
        className,
      )}
    >
      <div className="font-mono text-label uppercase tracking-[0.2em] text-subtle-foreground">
        {label}
      </div>
      <div
        className={cn(
          "mt-6 font-display tabular-nums leading-none",
          valueSizeClass,
          TONE_TEXT[effectiveTone],
        )}
      >
        {value}
      </div>
      {caption && (
        <div className="mt-4 text-body-sm text-muted-foreground">{caption}</div>
      )}
    </div>
  );
}
