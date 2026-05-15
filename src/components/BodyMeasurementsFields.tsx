import { useFormContext } from "react-hook-form";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";

type Group = { title: string; fields: { key: string; label: string }[] };

const GROUPS: Group[] = [
  {
    title: "Tronco",
    fields: [
      { key: "neck", label: "Pescoço" },
      { key: "shoulder", label: "Ombro" },
      { key: "chest", label: "Peito" },
      { key: "waist", label: "Cintura" },
      { key: "hip", label: "Quadril" },
      { key: "glutes", label: "Glúteo" },
    ],
  },
  {
    title: "Membros superiores",
    fields: [
      { key: "leftArm", label: "Braço esq." },
      { key: "rightArm", label: "Braço dir." },
    ],
  },
  {
    title: "Membros inferiores",
    fields: [
      { key: "leftThigh", label: "Coxa esq." },
      { key: "rightThigh", label: "Coxa dir." },
      { key: "leftCalf", label: "Pant. esq." },
      { key: "rightCalf", label: "Pant. dir." },
    ],
  },
];

export function BodyMeasurementsFields({ name }: { name: string }) {
  const { control } = useFormContext();

  return (
    <div className="space-y-8">
      {GROUPS.map((group) => (
        <div key={group.title}>
          <div className="font-mono text-label uppercase tracking-[0.18em] text-subtle-foreground mb-4">
            ── {group.title}
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {group.fields.map((f) => (
              <FormField
                key={f.key}
                control={control}
                name={`${name}.${f.key}`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-mono text-label uppercase tracking-[0.12em] text-subtle-foreground">
                      {f.label}
                      <span className="ml-1 lowercase text-subtle-foreground/60">cm</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.1"
                        inputMode="decimal"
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
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
