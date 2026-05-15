import { useParams, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Calendar, Target } from "lucide-react";
import { useParticipants } from "@/hooks/useParticipants";
import { computeScoreBreakdown } from "@/algorithms/score";
import {
  buildMeasurementDiffs,
  buildAssessmentDiffs,
  getTopTransformations,
} from "@/lib/comparison-helpers";
import { ComparisonBarChart } from "@/components/ComparisonBarChart";
import { ComparisonBodyChart } from "@/components/ComparisonBodyChart";
import { ComparisonTable } from "@/components/ComparisonTable";
import { ComparisonHighlights } from "@/components/ComparisonHighlights";
import { ScoreBreakdown } from "@/components/ScoreBreakdown";
import { cn } from "@/lib/utils";

export function Comparison() {
  const { id } = useParams({ from: "/comparacao/$id" });
  const { participants } = useParticipants();
  const participant = participants.find((p) => p.id === id);

  if (!participant) {
    return (
      <div className="space-y-6">
        <h1 className="font-display text-display-lg">Participante não encontrado</h1>
        <Link
          to="/participantes"
          className="inline-flex items-center gap-2 text-accent hover:underline"
        >
          <ArrowLeft className="size-4" strokeWidth={2} />
          Voltar para a lista
        </Link>
      </div>
    );
  }

  const hasAfter = Boolean(participant.after);

  if (!hasAfter) {
    return (
      <div className="mx-auto max-w-xl space-y-8 text-center">
        <div className="space-y-3">
          <span className="font-mono text-label uppercase tracking-[0.2em] text-subtle-foreground">
            ── Comparação
          </span>
          <h1 className="font-display text-display-xl tracking-[-0.035em]">
            {participant.name}
          </h1>
        </div>
        <p className="text-body-lg text-muted-foreground">
          A avaliação final ainda não foi registrada. Para visualizar a comparação,
          complete o cadastro da avaliação final.
        </p>
        <Link
          to="/participantes/$id/avaliacao-final"
          params={{ id: participant.id }}
          className="inline-flex items-center gap-2 rounded-md bg-accent px-4 py-2.5 font-mono text-label uppercase tracking-[0.14em] text-accent-foreground transition-colors hover:bg-accent/90"
        >
          Registrar avaliação final
          <ArrowRight className="size-4" strokeWidth={2} />
        </Link>
      </div>
    );
  }

  const before = participant.before;
  const after = participant.after!;
  const goal = participant.goal;
  const breakdown = computeScoreBreakdown(participant);

  const measurementDiffs = buildMeasurementDiffs(before, after, goal);
  const assessmentDiffs = buildAssessmentDiffs(before, after, goal);
  const topDiffs = getTopTransformations(measurementDiffs, assessmentDiffs);

  const barData = measurementDiffs.map((d) => ({
    name: d.label,
    before: d.before,
    after: d.after,
  }));

  const radarMetrics = [
    { key: "weight", label: "Peso", unit: "kg" },
    { key: "bodyFatPercent", label: "% Gordura", unit: "%" },
    { key: "skeletalMuscleWeight", label: "Músc. Esq.", unit: "kg" },
    { key: "muscleMass", label: "Massa Musc.", unit: "kg" },
    { key: "waterPercent", label: "% Água", unit: "%" },
    { key: "visceralFat", label: "Visceral", unit: "" },
    { key: "metabolism", label: "Metabolismo", unit: "kcal" },
  ];

  const radarData = radarMetrics.map((m) => {
    const b = (before as never)[m.key] as number;
    const a = (after as never)[m.key] as number;
    const max = Math.max(b, a) * 1.05 || 1;
    return {
      metric: m.label,
      before: (b / max) * 100,
      after: (a / max) * 100,
      beforeRaw: b,
      afterRaw: a,
      unit: m.unit,
    };
  });

  const goalLabel = goal === "LOSE_WEIGHT" ? "Perda de Peso" : "Ganho de Massa";
  const goalClass =
    goal === "LOSE_WEIGHT"
      ? "border-success/30 bg-success-muted text-success"
      : "border-accent/30 bg-accent-muted text-accent";

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-8 space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono text-label uppercase tracking-[0.2em] text-subtle-foreground">
              ── Comparação Antes/Depois
            </span>
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded border px-2 py-0.5 font-mono text-[11px] uppercase tracking-wider",
                goalClass
              )}
            >
              <Target className="size-3" strokeWidth={2} />
              {goalLabel}
            </span>
          </div>
          <h1 className="font-display text-display-xl tracking-[-0.035em]">
            {participant.name}
          </h1>
          <div className="flex flex-wrap items-center gap-4 font-mono text-mono text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="size-3.5" strokeWidth={2} />
              Antes · {before.date}
            </span>
            <span className="text-subtle-foreground">→</span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="size-3.5" strokeWidth={2} />
              Depois · {after.date}
            </span>
          </div>
        </div>
        <div className="lg:col-span-4 lg:text-right">
          <Link
            to="/participantes/$id"
            params={{ id: participant.id }}
            className="inline-flex items-center gap-2 text-subtle-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-4" strokeWidth={2} />
            Voltar ao perfil
          </Link>
        </div>
      </div>

      {/* Score + Radar */}
      <div className="grid gap-6 lg:grid-cols-12">
        {breakdown && (
          <div className="lg:col-span-4">
            <ScoreBreakdown breakdown={breakdown} />
          </div>
        )}
        <div className="lg:col-span-8">
          <div className="rounded-lg border border-border bg-surface p-4">
            <h2 className="mb-1 font-mono text-label uppercase tracking-[0.14em] text-subtle-foreground">
              Perfil Corporal
            </h2>
            <ComparisonBodyChart data={radarData} />
          </div>
        </div>
      </div>

      {/* BarChart Medidas */}
      <div className="rounded-lg border border-border bg-surface p-4">
        <h2 className="mb-1 font-mono text-label uppercase tracking-[0.14em] text-subtle-foreground">
          Medidas (cm)
        </h2>
        <ComparisonBarChart data={barData} />
      </div>

      {/* Table + Highlights */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <h2 className="mb-3 font-mono text-label uppercase tracking-[0.14em] text-subtle-foreground">
            Detalhamento
          </h2>
          <ComparisonTable
            measurementDiffs={measurementDiffs}
            assessmentDiffs={assessmentDiffs}
          />
        </div>
        <div className="lg:col-span-4">
          <h2 className="mb-3 font-mono text-label uppercase tracking-[0.14em] text-subtle-foreground">
            Maiores Transformações
          </h2>
          <ComparisonHighlights diffs={topDiffs} />
        </div>
      </div>
    </div>
  );
}
