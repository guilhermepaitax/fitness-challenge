import { useEffect } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { BodyMeasurementsFields } from "./BodyMeasurementsFields";

type NumField = {
  key: string;
  label: string;
  unit?: string;
  step?: string;
};

const COMPOSITION: NumField[] = [
  { key: "weight", label: "Peso", unit: "kg", step: "0.1" },
  { key: "bodyFatPercent", label: "Gordura", unit: "%", step: "0.1" },
  { key: "bodyFatWeight", label: "Massa de gordura", unit: "kg", step: "0.1" },
  { key: "skeletalMusclePercent", label: "Músculo esq.", unit: "%", step: "0.1" },
  { key: "skeletalMuscleWeight", label: "Massa esq.", unit: "kg", step: "0.1" },
  { key: "muscleMass", label: "Massa muscular", unit: "kg", step: "0.1" },
];

const HEALTH: NumField[] = [
  { key: "waterPercent", label: "Água", unit: "%", step: "0.1" },
  { key: "waterWeight", label: "Massa de água", unit: "kg", step: "0.1" },
  { key: "metabolism", label: "Metabolismo", unit: "kcal", step: "1" },
  { key: "visceralFat", label: "Gordura visc.", unit: "", step: "0.1" },
];

export function BodyAssessmentFields({
  name,
  heightFieldName,
}: {
  name: string;
  heightFieldName?: string;
}) {
  const { control, setValue } = useFormContext();

  const weight = useWatch({ control, name: `${name}.weight` });
  const height = useWatch({
    control,
    name: heightFieldName ?? "__no_height__",
  });

  useEffect(() => {
    const w = typeof weight === "number" ? weight : NaN;
    const h = typeof height === "number" ? height : NaN;
    if (Number.isFinite(w) && Number.isFinite(h) && h > 0) {
      const bmi = w / (h * h);
      setValue(`${name}.bmi`, Math.round(bmi * 10) / 10, {
        shouldValidate: false,
        shouldDirty: true,
      });
    }
  }, [weight, height, name, setValue]);

  return (
    <div className="space-y-12">
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <FormField
          control={control}
          name={`${name}.date`}
          render={({ field }) => (
            <FormItem className="lg:col-span-2">
              <FormLabel className="font-mono text-label uppercase tracking-[0.12em] text-subtle-foreground">
                Data
              </FormLabel>
              <FormControl>
                <Input type="date" {...field} value={field.value ?? ""} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={control}
          name={`${name}.bmi`}
          render={({ field }) => (
            <FormItem className="lg:col-span-2">
              <FormLabel className="font-mono text-label uppercase tracking-[0.12em] text-subtle-foreground">
                IMC
                <span className="ml-2 text-accent normal-case tracking-normal">
                  auto
                </span>
              </FormLabel>
              <FormControl>
                <Input
                  type="number"
                  readOnly
                  className="bg-surface/50 cursor-not-allowed font-mono tabular-nums"
                  {...field}
                  value={field.value ?? ""}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      <Section title="Composição" fields={COMPOSITION} name={name} />
      <Section title="Hidratação · saúde" fields={HEALTH} name={name} />

      <div>
        <div className="font-mono text-label uppercase tracking-[0.18em] text-subtle-foreground mb-6">
          ── Medidas (cm)
        </div>
        <BodyMeasurementsFields name={`${name}.measurements`} />
      </div>
    </div>
  );
}

function Section({
  title,
  fields,
  name,
}: {
  title: string;
  fields: NumField[];
  name: string;
}) {
  const { control } = useFormContext();
  return (
    <div>
      <div className="font-mono text-label uppercase tracking-[0.18em] text-subtle-foreground mb-4">
        ── {title}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {fields.map((f) => (
          <FormField
            key={f.key}
            control={control}
            name={`${name}.${f.key}`}
            render={({ field }) => (
              <FormItem>
                <FormLabel className="font-mono text-label uppercase tracking-[0.12em] text-subtle-foreground">
                  {f.label}
                  {f.unit && (
                    <span className="ml-1 lowercase text-subtle-foreground/60">
                      {f.unit}
                    </span>
                  )}
                </FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    step={f.step ?? "0.1"}
                    inputMode="decimal"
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
        ))}
      </div>
    </div>
  );
}
