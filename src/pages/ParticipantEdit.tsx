import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useParams, useNavigate, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { ArrowLeft } from "lucide-react";
import { participantUpdateSchema } from "@/validators/participant";
import type { ParticipantUpdateInput } from "@/types/participant";
import { useParticipants } from "@/hooks/useParticipants";
import { ParticipantForm } from "@/components/ParticipantForm";

export function ParticipantEdit() {
  const { id } = useParams({ from: "/participantes/$id/editar" });
  const navigate = useNavigate();
  const { participants, updateParticipant } = useParticipants();

  const participant = participants.find((p) => p.id === id);

  const form = useForm<ParticipantUpdateInput>({
    resolver: zodResolver(participantUpdateSchema),
    defaultValues: participant
      ? {
          name: participant.name,
          age: participant.age,
          gender: participant.gender,
          height: participant.height,
          goal: participant.goal,
          before: participant.before,
        }
      : undefined,
    mode: "onSubmit",
  });

  if (!participant) {
    return (
      <div className="space-y-6">
        <h1 className="font-display text-display-lg">Participante não encontrado</h1>
        <Link to="/participantes" className="text-accent hover:underline">
          ← Voltar para a lista
        </Link>
      </div>
    );
  }

  const onSubmit = (data: ParticipantUpdateInput) => {
    try {
      const updated = updateParticipant(id, data);
      toast.success("Participante atualizado", {
        description: `${updated.name} foi editado com sucesso.`,
      });
      navigate({ to: "/participantes/$id", params: { id } });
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
            onClick={() =>
              navigate({ to: "/participantes/$id", params: { id } })
            }
            className="inline-flex items-center gap-2 font-mono text-label uppercase tracking-[0.18em] text-subtle-foreground hover:text-foreground transition-colors mb-4"
          >
            <ArrowLeft className="size-3.5" strokeWidth={2} />
            voltar
          </button>
          <h1 className="font-display text-display-xl tracking-[-0.035em] leading-[0.95]">
            Editar
            <br />
            <span className="text-accent">{participant.name}.</span>
          </h1>
        </div>
        <p className="font-mono text-label uppercase tracking-[0.2em] text-subtle-foreground max-w-xs">
          Alterar dados pessoais, objetivo ou avaliação inicial
        </p>
      </header>

      <FormProvider {...form}>
        <ParticipantForm
          form={form}
          mode="edit"
          onSubmit={onSubmit}
          onCancel={() =>
            navigate({ to: "/participantes/$id", params: { id } })
          }
          submitLabel="Salvar alterações"
        />
      </FormProvider>
    </div>
  );
}
