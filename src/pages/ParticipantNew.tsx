import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { participantCreateSchema } from "@/validators/participant";
import type { ParticipantCreateInput, ParticipantGoal } from "@/types/participant";
import { useParticipants } from "@/hooks/useParticipants";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { BodyAssessmentFields } from "@/components/BodyAssessmentFields";
import { cn } from "@/lib/utils";

const GOAL_OPTIONS: {
  value: ParticipantGoal;
  title: string;
  detail: string;
}[] = [
  {
    value: "LOSE_WEIGHT",
    title: "Perder peso",
    detail: "Foco em redução de gordura preservando músculo e hidratação.",
  },
  {
    value: "GAIN_MASS",
    title: "Ganhar massa",
    detail: "Foco em hipertrofia controlando ganho de visceral e gordura.",
  },
];

const todayISO = () => new Date().toISOString().slice(0, 10);

export function ParticipantNew() {
  const navigate = useNavigate();
  const { addParticipant } = useParticipants();

  const form = useForm<ParticipantCreateInput>({
    resolver: zodResolver(participantCreateSchema),
    defaultValues: {
      name: "",
      // numeric fields left undefined to surface validation errors on submit
      gender: undefined as unknown as "MALE",
      goal: undefined as unknown as ParticipantGoal,
      before: {
        date: todayISO(),
        measurements: {} as never,
      } as never,
    } as never,
    mode: "onSubmit",
  });

  const goal = form.watch("goal");

  const onSubmit = (data: ParticipantCreateInput) => {
    try {
      const created = addParticipant(data);
      toast.success("Participante cadastrado", {
        description: `${created.name} entrou na temporada.`,
      });
      navigate({ to: "/participantes" });
    } catch (err) {
      toast.error("Falha ao salvar", {
        description: err instanceof Error ? err.message : "Tente novamente.",
      });
    }
  };

  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-16 pb-24">
        <header className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <button
              type="button"
              onClick={() => navigate({ to: "/participantes" })}
              className="inline-flex items-center gap-2 font-mono text-label uppercase tracking-[0.18em] text-subtle-foreground hover:text-foreground transition-colors mb-4"
            >
              <ArrowLeft className="size-3.5" strokeWidth={2} />
              voltar
            </button>
            <h1 className="font-display text-display-xl tracking-[-0.035em] leading-[0.95]">
              Novo
              <br />
              <span className="text-accent">participante.</span>
            </h1>
          </div>
          <p className="font-mono text-label uppercase tracking-[0.2em] text-subtle-foreground max-w-xs">
            Avaliação inicial · marco zero do desafio
          </p>
        </header>

        <SectionShell
          ordinal="01"
          title="Dados pessoais"
          subtitle="Identidade do participante"
        >
          <div className="grid gap-6 lg:grid-cols-12">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem className="lg:col-span-6">
                  <FormLabel className="font-mono text-label uppercase tracking-[0.12em] text-subtle-foreground">
                    Nome
                  </FormLabel>
                  <FormControl>
                    <Input placeholder="Ex: Marina Costa" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="age"
              render={({ field }) => (
                <FormItem className="lg:col-span-2">
                  <FormLabel className="font-mono text-label uppercase tracking-[0.12em] text-subtle-foreground">
                    Idade
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min={10}
                      max={120}
                      {...field}
                      value={field.value ?? ""}
                      onChange={(e) =>
                        field.onChange(
                          e.target.value === ""
                            ? undefined
                            : e.target.valueAsNumber,
                        )
                      }
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="gender"
              render={({ field }) => (
                <FormItem className="lg:col-span-2">
                  <FormLabel className="font-mono text-label uppercase tracking-[0.12em] text-subtle-foreground">
                    Gênero
                  </FormLabel>
                  <Select
                    value={field.value}
                    onValueChange={field.onChange}
                  >
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="—" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="MALE">Masculino</SelectItem>
                      <SelectItem value="FEMALE">Feminino</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="height"
              render={({ field }) => (
                <FormItem className="lg:col-span-2">
                  <FormLabel className="font-mono text-label uppercase tracking-[0.12em] text-subtle-foreground">
                    Altura <span className="lowercase text-subtle-foreground/60">m</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.01"
                      min={0}
                      max={2.5}
                      placeholder="1.72"
                      {...field}
                      value={field.value ?? ""}
                      onChange={(e) =>
                        field.onChange(
                          e.target.value === ""
                            ? undefined
                            : e.target.valueAsNumber,
                        )
                      }
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </SectionShell>

        <SectionShell
          ordinal="02"
          title="Objetivo"
          subtitle="Direção do desafio"
        >
          <div className="grid gap-4 md:grid-cols-2">
            {GOAL_OPTIONS.map((opt) => {
              const active = goal === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() =>
                    form.setValue("goal", opt.value, { shouldValidate: true })
                  }
                  className={cn(
                    "text-left p-6 border rounded-lg transition-all duration-[var(--duration-base)] ease-[var(--ease-out-quart)]",
                    active
                      ? "border-accent bg-accent-muted"
                      : "border-border hover:border-border-strong bg-surface/40",
                  )}
                >
                  <div className="flex items-baseline justify-between">
                    <span className="font-display text-heading-lg tracking-tight">
                      {opt.title}
                    </span>
                    <span
                      className={cn(
                        "size-3 rounded-full border-2 transition-colors",
                        active
                          ? "bg-accent border-accent"
                          : "border-border-strong",
                      )}
                    />
                  </div>
                  <p className="mt-3 text-body-sm text-muted-foreground">
                    {opt.detail}
                  </p>
                </button>
              );
            })}
          </div>
          <FormField
            control={form.control}
            name="goal"
            render={() => (
              <FormItem className="mt-3">
                <FormMessage />
              </FormItem>
            )}
          />
        </SectionShell>

        <SectionShell
          ordinal="03"
          title="Avaliação inicial"
          subtitle="Marco zero · valores antes do desafio"
        >
          <BodyAssessmentFields name="before" heightFieldName="height" />
        </SectionShell>

        <div className="sticky bottom-6 z-20">
          <div className="flex flex-wrap items-center justify-between gap-4 bg-surface-elevated/95 backdrop-blur-md border border-border-strong rounded-lg px-6 py-4 shadow-[var(--shadow-raised)]">
            <div className="font-mono text-label uppercase tracking-[0.18em] text-subtle-foreground">
              Pronto para iniciar a temporada?
            </div>
            <div className="flex items-center gap-3">
              <Button
                type="button"
                variant="ghost"
                onClick={() => navigate({ to: "/participantes" })}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={form.formState.isSubmitting}
                className="bg-accent text-accent-foreground hover:bg-accent/90"
              >
                Cadastrar participante
                <ArrowRight className="size-4" strokeWidth={2} />
              </Button>
            </div>
          </div>
        </div>
      </form>
    </FormProvider>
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
