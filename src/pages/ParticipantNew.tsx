import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { ArrowLeft } from "lucide-react";
import { participantCreateSchema } from "@/validators/participant";
import type { ParticipantCreateInput } from "@/types/participant";
import { useParticipants } from "@/hooks/useParticipants";
import { ParticipantForm } from "@/components/ParticipantForm";

const todayISO = () => new Date().toISOString().slice(0, 10);

export function ParticipantNew() {
  const navigate = useNavigate();
  const { addParticipant } = useParticipants();

  const form = useForm<ParticipantCreateInput>({
    resolver: zodResolver(participantCreateSchema),
    defaultValues: {
      name: "",
      gender: undefined as unknown as "MALE",
      goal: undefined as unknown as "LOSE_WEIGHT",
      before: {
        date: todayISO(),
        measurements: {} as never,
      } as never,
    } as never,
    mode: "onSubmit",
  });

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
    <div className="space-y-16">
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

      <FormProvider {...form}>
        <ParticipantForm
          form={form}
          mode="create"
          onSubmit={onSubmit}
          onCancel={() => navigate({ to: "/participantes" })}
          submitLabel="Cadastrar participante"
        />
      </FormProvider>
    </div>
  );
}
