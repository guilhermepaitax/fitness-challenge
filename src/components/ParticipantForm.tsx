import type { UseFormReturn } from "react-hook-form";
import { ArrowRight } from "lucide-react";
import type { ParticipantCreateInput, ParticipantUpdateInput, ParticipantGoal } from "@/types/participant";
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

type ParticipantFormProps = {
  form: UseFormReturn<ParticipantCreateInput | ParticipantUpdateInput>;
  mode: "create" | "edit";
  onSubmit: (data: ParticipantCreateInput | ParticipantUpdateInput) => void;
  onCancel: () => void;
  submitLabel: string;
};

export function ParticipantForm({
  form,
  mode,
  onSubmit,
  onCancel,
  submitLabel,
}: ParticipantFormProps) {
  const goal = form.watch("goal");

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-16 pb-24">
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
                        e.target.value === "" ? undefined : e.target.valueAsNumber,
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
                <Select value={field.value} onValueChange={field.onChange}>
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
                  Altura{" "}
                  <span className="lowercase text-subtle-foreground/60">m</span>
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
                        e.target.value === "" ? undefined : e.target.valueAsNumber,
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

      <SectionShell ordinal="02" title="Objetivo" subtitle="Direção do desafio">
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
                      active ? "bg-accent border-accent" : "border-border-strong",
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
            {mode === "create"
              ? "Pronto para iniciar a temporada?"
              : "Salvar alterações?"}
          </div>
          <div className="flex items-center gap-3">
            <Button type="button" variant="ghost" onClick={onCancel}>
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={form.formState.isSubmitting}
              className="bg-accent text-accent-foreground hover:bg-accent/90"
            >
              {submitLabel}
              <ArrowRight className="size-4" strokeWidth={2} />
            </Button>
          </div>
        </div>
      </div>
    </form>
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
