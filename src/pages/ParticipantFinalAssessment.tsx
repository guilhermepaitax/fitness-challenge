import { BodyAssessmentFields } from "@/components/BodyAssessmentFields";
import { Button } from "@/components/ui/button";
import { useParticipants } from "@/hooks/useParticipants";
import type { BodyAssessment, Participant } from "@/types/participant";
import { bodyAssessmentSchema } from "@/validators/participant";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate, useParams } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";
import { useState } from "react";
import { FormProvider, useForm, useFormContext } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

const formSchema = z.object({
  height: z.number().positive(),
  after: bodyAssessmentSchema,
});

type FormShape = z.infer<typeof formSchema>;

const todayISO = () => new Date().toISOString().slice(0, 10);

const GOAL_LABEL: Record<string, string> = {
  LOSE_WEIGHT: "Perder peso",
  GAIN_MASS: "Ganhar massa",
};

export function ParticipantFinalAssessment() {
  const { id } = useParams({ from: "/participantes/$id/avaliacao-final" });
  const { participants } = useParticipants();
  const participant = participants.find((p) => p.id === id);

  if (!participant) {
    return (
      <div className="space-y-6">
        <h1 className="font-display text-display-lg">
          Participante não encontrado
        </h1>
        <Link to="/participantes" className="text-accent hover:underline">
          ← Voltar para a lista
        </Link>
      </div>
    );
  }

  return <FinalAssessmentForm participant={participant} />;
}

function FinalAssessmentForm({ participant }: { participant: Participant }) {
  const navigate = useNavigate();
  const { updateAfterAssessment } = useParticipants();
  const [unlocked, setUnlocked] = useState(false);
  const alreadyDone = Boolean(participant.after) && !unlocked;

  const form = useForm<FormShape>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      height: participant.height,
      after: {
        date: todayISO(),
        measurements: {} as never,
      } as never,
    } as never,
    mode: "onSubmit",
  });

  const goToDetail = () =>
    navigate({
      to: "/participantes/$id",
      params: { id: participant.id },
    } as never);

  const onSubmit = (data: FormShape) => {
    try {
      updateAfterAssessment(participant.id, data.after);
      toast.success("Avaliação final registrada", {
        description: `${participant.name} fechou o ciclo.`,
      });
      navigate({
        to: "/comparacao/$id",
        params: { id: participant.id },
      } as never);
    } catch (err) {
      toast.error("Falha ao salvar", {
        description: err instanceof Error ? err.message : "Tente novamente.",
      });
    }
  };

  if (alreadyDone && participant.after) {
    return (
      <div className="space-y-12">
        <Header participant={participant} onBack={goToDetail} />
        <section className="border border-border-strong rounded-lg p-8 bg-surface/40 space-y-6">
          <div className="font-mono text-label uppercase tracking-[0.18em] text-accent">
            ── Avaliação final já registrada
          </div>
          <p className="text-body-lg text-muted-foreground max-w-xl">
            Esse participante fechou o ciclo em{" "}
            <span className="font-mono tabular-nums text-foreground">
              {participant.after.date}
            </span>
            . Refazer sobrescreve o registro atual e recalcula o score.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/comparacao/$id"
              params={{ id: participant.id }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-accent text-accent-foreground hover:bg-accent/90 transition-colors font-mono text-label uppercase tracking-[0.14em]"
            >
              Ver comparação
              <ArrowRight className="size-4" strokeWidth={2} />
            </Link>
            <Button
              type="button"
              variant="ghost"
              onClick={() => setUnlocked(true)}
            >
              <RotateCcw className="size-4" strokeWidth={2} />
              Refazer avaliação
            </Button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-16 pb-24">
        <Header participant={participant} onBack={goToDetail} />

        <SectionShell
          ordinal="01"
          title="Estado inicial"
          subtitle={`Snapshot do marco zero · ${participant.before.date}`}
        >
          <BeforeSnapshot assessment={participant.before} />
        </SectionShell>

        <SectionShell
          ordinal="02"
          title="Coleta pós-desafio"
          subtitle="Estado atual · valores depois do desafio"
        >
          <HiddenHeight />
          <BodyAssessmentFields name="after" heightFieldName="height" />
        </SectionShell>

        <div className="sticky bottom-6 z-20">
          <div className="flex flex-wrap items-center justify-between gap-4 bg-surface-elevated/95 backdrop-blur-md border border-border-strong rounded-lg px-6 py-4 shadow-(--shadow-raised)">
            <div className="font-mono text-label uppercase tracking-[0.18em] text-subtle-foreground">
              Fechar o ciclo de {participant.name}
            </div>
            <div className="flex items-center gap-3">
              <Button type="button" variant="ghost" onClick={goToDetail}>
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={form.formState.isSubmitting}
                className="bg-accent text-accent-foreground hover:bg-accent/90"
              >
                Salvar avaliação
                <ArrowRight className="size-4" strokeWidth={2} />
              </Button>
            </div>
          </div>
        </div>
      </form>
    </FormProvider>
  );
}

function HiddenHeight() {
  const { register } = useFormContext<FormShape>();
  return (
    <input type="hidden" {...register("height", { valueAsNumber: true })} />
  );
}

function Header({
  participant,
  onBack,
}: {
  participant: Pick<Participant, "id" | "name" | "goal">;
  onBack: () => void;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-6">
      <div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 font-mono text-label uppercase tracking-[0.18em] text-subtle-foreground hover:text-foreground transition-colors mb-4"
        >
          <ArrowLeft className="size-3.5" strokeWidth={2} />
          voltar
        </button>
        <h1 className="font-display text-display-xl tracking-[-0.035em] leading-[0.95]">
          Avaliação
          <br />
          <span className="text-accent">final.</span>
        </h1>
      </div>
      <p className="font-mono text-label uppercase tracking-[0.2em] text-subtle-foreground max-w-xs">
        {participant.name} · {GOAL_LABEL[participant.goal] ?? participant.goal}
      </p>
    </header>
  );
}

const SNAPSHOT_FIELDS: {
  key: keyof BodyAssessment;
  label: string;
  unit?: string;
}[] = [
  { key: "weight", label: "Peso", unit: "kg" },
  { key: "bmi", label: "IMC" },
  { key: "bodyFatPercent", label: "Gordura", unit: "%" },
  { key: "skeletalMusclePercent", label: "Músculo esq.", unit: "%" },
  { key: "muscleMass", label: "Massa musc.", unit: "kg" },
  { key: "waterPercent", label: "Água", unit: "%" },
  { key: "metabolism", label: "Metabolismo", unit: "kcal" },
  { key: "visceralFat", label: "Gord. visc." },
];

function BeforeSnapshot({ assessment }: { assessment: BodyAssessment }) {
  return (
    <div className="grid gap-px bg-border rounded-lg overflow-hidden sm:grid-cols-2 lg:grid-cols-4">
      {SNAPSHOT_FIELDS.map((f) => {
        const raw = assessment[f.key];
        const value = typeof raw === "number" ? raw : "—";
        return (
          <div key={f.key} className="bg-surface/60 px-5 py-4">
            <div className="font-mono text-label uppercase tracking-[0.14em] text-subtle-foreground">
              {f.label}
            </div>
            <div className="mt-2 font-mono text-heading-lg tabular-nums text-foreground">
              {value}
              {f.unit && (
                <span className="ml-1 text-body-sm text-subtle-foreground/70 lowercase">
                  {f.unit}
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function SectionShell({
  ordinal,
  title,
  subtitle,
  children,
}: {
  ordinal: string;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="grid gap-8 lg:grid-cols-12 border-t border-border pt-10">
      <div className="lg:col-span-3">
        <div className="font-mono text-display-lg tabular-nums text-subtle-foreground/40 leading-none">
          {ordinal}
        </div>
        <h2 className="mt-4 font-display text-heading-xl tracking-tight">
          {title}
        </h2>
        {subtitle && (
          <p className="mt-2 text-body-sm text-muted-foreground max-w-xs">
            {subtitle}
          </p>
        )}
      </div>
      <div className="lg:col-span-9">{children}</div>
    </section>
  );
}
