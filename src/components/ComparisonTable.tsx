import { cn } from "@/lib/utils";
import { EvolutionDelta } from "@/components/EvolutionDelta";
import type { MetricDiff } from "@/lib/comparison-helpers";

function SectionHeader({ title }: { title: string }) {
  return (
    <tr className="border-b border-border">
      <th
        colSpan={5}
        className="px-3 py-2 text-left font-mono text-label uppercase tracking-[0.14em] text-subtle-foreground"
      >
        {title}
      </th>
    </tr>
  );
}

function DiffRow({ diff }: { diff: MetricDiff }) {
  const toneClass =
    diff.tone === "success"
      ? "text-success"
      : diff.tone === "danger"
        ? "text-danger"
        : "text-muted-foreground";

  const sign = diff.delta > 0 ? "+" : diff.delta < 0 ? "−" : "";
  const absDelta = Math.abs(diff.delta);

  return (
    <tr className="border-b border-border/40 transition-colors hover:bg-surface-elevated/40">
      <td className="px-3 py-2.5 text-body font-body text-foreground">
        {diff.label}
      </td>
      <td className="px-3 py-2.5 text-right font-mono text-mono tabular-nums text-muted-foreground">
        {diff.before.toFixed(1)}
      </td>
      <td className="px-3 py-2.5 text-right font-mono text-mono tabular-nums text-foreground">
        {diff.after.toFixed(1)}
      </td>
      <td className={cn("px-3 py-2.5 text-right font-mono text-mono tabular-nums", toneClass)}>
        {sign}
        {absDelta.toFixed(1)}
      </td>
      <td className="px-3 py-2.5 text-right">
        <EvolutionDelta pct={diff.deltaPct} favorable={diff.favorable} />
      </td>
    </tr>
  );
}

interface Props {
  measurementDiffs: MetricDiff[];
  assessmentDiffs: MetricDiff[];
  className?: string;
}

export function ComparisonTable({ measurementDiffs, assessmentDiffs, className }: Props) {
  const compositionKeys = [
    "weight",
    "bmi",
    "bodyFatPercent",
    "bodyFatWeight",
    "skeletalMusclePercent",
    "skeletalMuscleWeight",
    "muscleMass",
    "visceralFat",
    "waterPercent",
    "waterWeight",
  ];
  const metabolismKeys = ["metabolism"];

  const composition = assessmentDiffs.filter((d) => compositionKeys.includes(d.key));
  const metabolism = assessmentDiffs.filter((d) => metabolismKeys.includes(d.key));

  return (
    <div className={cn("overflow-x-auto rounded-lg border border-border bg-surface", className)}>
      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-border-strong">
            <th className="px-3 py-2.5 font-mono text-label uppercase tracking-[0.14em] text-subtle-foreground">
              Métrica
            </th>
            <th className="px-3 py-2.5 text-right font-mono text-label uppercase tracking-[0.14em] text-subtle-foreground">
              Antes
            </th>
            <th className="px-3 py-2.5 text-right font-mono text-label uppercase tracking-[0.14em] text-subtle-foreground">
              Depois
            </th>
            <th className="px-3 py-2.5 text-right font-mono text-label uppercase tracking-[0.14em] text-subtle-foreground">
              Δ
            </th>
            <th className="px-3 py-2.5 text-right font-mono text-label uppercase tracking-[0.14em] text-subtle-foreground">
              Δ%
            </th>
          </tr>
        </thead>
        <tbody>
          <SectionHeader title="Medidas (cm)" />
          {measurementDiffs.map((d) => (
            <DiffRow key={d.key} diff={d} />
          ))}
          <SectionHeader title="Composição Corporal" />
          {composition.map((d) => (
            <DiffRow key={d.key} diff={d} />
          ))}
          <SectionHeader title="Metabolismo" />
          {metabolism.map((d) => (
            <DiffRow key={d.key} diff={d} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
