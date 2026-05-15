import { useParams, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useParticipants } from "@/hooks/useParticipants";

export function ParticipantDetail() {
  const { id } = useParams({ from: "/participantes/$id" });
  const { participants } = useParticipants();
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

      <p className="text-body-lg text-muted-foreground max-w-xl">
        Detalhe completo entra em cena na Etapa 7+. Para já, painel mínimo enquanto
        algoritmo de score amadurece.
      </p>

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
      </section>
    </div>
  );
}
