import { Link } from "@tanstack/react-router";
import { Plus, ChevronRight } from "lucide-react";
import { useParticipants } from "@/hooks/useParticipants";
import type { Participant } from "@/types/participant";

const GOAL_LABEL: Record<Participant["goal"], string> = {
  LOSE_WEIGHT: "Perder peso",
  GAIN_MASS: "Ganhar massa",
};

const GENDER_LABEL: Record<Participant["gender"], string> = {
  MALE: "M",
  FEMALE: "F",
};

export function ParticipantsList() {
  const { participants, loading } = useParticipants();

  return (
    <div className="space-y-12">
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <span className="font-mono text-label uppercase tracking-[0.2em] text-subtle-foreground">
            ── Elenco da temporada
          </span>
          <h1 className="mt-3 font-display text-display-xl tracking-[-0.035em] leading-[0.95]">
            Participantes
          </h1>
        </div>
        <Link
          to="/participantes/novo"
          className="inline-flex items-center gap-2 bg-accent text-accent-foreground px-5 py-2.5 rounded-md font-medium hover:bg-accent/90 transition-colors"
        >
          <Plus className="size-4" strokeWidth={2.25} />
          Novo participante
        </Link>
      </header>

      {loading ? (
        <p className="text-muted-foreground">Carregando…</p>
      ) : participants.length === 0 ? (
        <EmptyState />
      ) : (
        <ul className="border-t border-border">
          {participants.map((p, i) => (
            <li key={p.id}>
              <Link
                to="/participantes/$id"
                params={{ id: p.id }}
                className="group grid grid-cols-12 items-center gap-4 px-2 py-6 border-b border-border hover:bg-surface/40 transition-colors"
              >
                <span className="col-span-1 font-mono text-label tabular-nums text-subtle-foreground">
                  {(i + 1).toString().padStart(2, "0")}
                </span>
                <div className="col-span-5 lg:col-span-4">
                  <div className="font-display text-heading-md group-hover:text-accent transition-colors">
                    {p.name}
                  </div>
                  <div className="mt-1 font-mono text-label text-subtle-foreground tabular-nums">
                    {p.age}a · {GENDER_LABEL[p.gender]} · {p.height.toFixed(2)}m
                  </div>
                </div>
                <div className="col-span-4 lg:col-span-3">
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full border border-border-strong text-body-sm">
                    {GOAL_LABEL[p.goal]}
                  </span>
                </div>
                <div className="hidden lg:block col-span-3 font-mono text-label text-subtle-foreground tabular-nums">
                  {p.after ? "Avaliação completa" : "Aguardando avaliação final"}
                </div>
                <div className="col-span-2 lg:col-span-1 flex justify-end">
                  <ChevronRight
                    className="size-4 text-subtle-foreground group-hover:text-accent group-hover:translate-x-1 transition-all"
                    strokeWidth={1.5}
                  />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="border border-dashed border-border-strong rounded-lg px-10 py-20 text-center">
      <div className="font-mono text-label uppercase tracking-[0.2em] text-subtle-foreground">
        00 participantes
      </div>
      <div className="mt-4 font-display text-heading-xl">Pista vazia.</div>
      <p className="mt-3 text-body text-muted-foreground max-w-md mx-auto">
        Cadastre o primeiro participante para iniciar a temporada.
      </p>
      <Link
        to="/participantes/novo"
        className="mt-8 inline-flex items-center gap-2 bg-accent text-accent-foreground px-5 py-2.5 rounded-md font-medium hover:bg-accent/90 transition-colors"
      >
        <Plus className="size-4" strokeWidth={2.25} />
        Começar
      </Link>
    </div>
  );
}
