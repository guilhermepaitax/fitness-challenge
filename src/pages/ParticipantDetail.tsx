import { useState } from "react";
import { useParams, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useParticipants } from "@/hooks/useParticipants";
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog";

export function ParticipantDetail() {
  const { id } = useParams({ from: "/participantes/$id" });
  const navigate = useNavigate();
  const { participants, removeParticipant } = useParticipants();
  const [open, setOpen] = useState(false);

  const participant = participants.find((p) => p.id === id);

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

  const hasAfter = Boolean(participant.after);

  const handleRemove = () => {
    try {
      removeParticipant(id);
      toast.success("Participante removido", {
        description: `${participant.name} foi excluído da temporada.`,
      });
      setOpen(false);
      navigate({ to: "/participantes" });
    } catch (err) {
      toast.error("Falha ao remover", {
        description: err instanceof Error ? err.message : "Tente novamente.",
      });
    }
  };

  return (
    <div className="space-y-12">
      <header>
        <span className="font-mono text-label uppercase tracking-[0.2em] text-subtle-foreground">
          ── Participante · {participant.id.slice(0, 8)}
        </span>
        <h1 className="mt-3 font-display text-display-xl tracking-[-0.035em]">
          {participant.name}
        </h1>
      </header>

      <section className="flex flex-wrap items-center gap-4">
        {hasAfter ? (
          <>
            <Link
              to="/comparacao/$id"
              params={{ id: participant.id }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-border-strong hover:border-accent hover:text-accent transition-colors font-mono text-label uppercase tracking-[0.14em]"
            >
              Ver comparação
              <ArrowRight className="size-4" strokeWidth={2} />
            </Link>
            <span className="font-mono text-label uppercase tracking-[0.18em] text-subtle-foreground">
              Avaliação final · {participant.after?.date}
            </span>
          </>
        ) : (
          <Link
            to="/participantes/$id/avaliacao-final"
            params={{ id: participant.id }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-accent text-accent-foreground hover:bg-accent/90 transition-colors font-mono text-label uppercase tracking-[0.14em]"
          >
            Registrar avaliação final
            <ArrowRight className="size-4" strokeWidth={2} />
          </Link>
        )}

        <div className="ml-auto flex items-center gap-3">
          <Link
            to="/participantes/$id/editar"
            params={{ id: participant.id }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-border-strong hover:border-accent hover:text-accent transition-colors font-mono text-label uppercase tracking-[0.14em]"
          >
            <Pencil className="size-4" strokeWidth={2} />
            Editar
          </Link>

          <AlertDialog open={open} onOpenChange={setOpen}>
            <AlertDialogTrigger asChild>
              <button className="inline-flex items-center gap-2 px-4 py-2 rounded-md text-destructive hover:bg-destructive/10 transition-colors font-mono text-label uppercase tracking-[0.14em]">
                <Trash2 className="size-4" strokeWidth={2} />
                Remover
              </button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Remover participante</AlertDialogTitle>
                <AlertDialogDescription>
                  Isso vai excluir permanentemente os dados de{" "}
                  <strong>{participant.name}</strong> e removê-lo do
                  ranking.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel onClick={() => setOpen(false)}>
                  Cancelar
                </AlertDialogCancel>
                <AlertDialogAction onClick={handleRemove}>
                  Remover
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </section>

      <p className="text-body-lg text-muted-foreground max-w-xl">
        Detalhe completo entra em cena na Etapa 7+. Para já, painel mínimo
        enquanto algoritmo de score amadurece.
      </p>
    </div>
  );
}
