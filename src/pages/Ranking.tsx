import { Link } from "@tanstack/react-router";
import { ChevronRight, Plus, Trophy } from "lucide-react";
import { useMemo } from "react";
import { EvolutionDelta } from "@/components/EvolutionDelta";
import { RankBadge } from "@/components/RankBadge";
import { useParticipants } from "@/hooks/useParticipants";
import { cn } from "@/lib/utils";
import { rankParticipants, type RankedEntry } from "@/algorithms/ranking";
import type { Participant } from "@/types/participant";

const GOAL_LABEL: Record<Participant["goal"], string> = {
  LOSE_WEIGHT: "Perder peso",
  GAIN_MASS: "Ganhar massa",
};

export function Ranking() {
  const { participants, loading } = useParticipants();
  const ranked = useMemo(() => rankParticipants(participants), [participants]);

  const podium = ranked.slice(0, 3);
  const rest = ranked.slice(3);

  return (
    <div className="space-y-12">
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <span className="font-mono text-label uppercase tracking-[0.2em] text-subtle-foreground">
            ── Pódio · 2026/01
          </span>
          <h1 className="mt-3 font-display text-display-xl tracking-[-0.035em] leading-[0.95]">
            Ranking
          </h1>
        </div>
        <p className="text-body text-muted-foreground max-w-sm">
          Score determinístico 0–100 por participante finalizado. Ordem
          inegociável.
        </p>
      </header>

      {loading ? (
        <p className="text-muted-foreground">Carregando…</p>
      ) : ranked.length === 0 ? (
        <EmptyState hasParticipants={participants.length > 0} />
      ) : (
        <div className="space-y-12">
          <ul className="border-t border-border">
            {podium.map((entry, i) => (
              <PodiumRow key={entry.participant.id} entry={entry} position={i + 1} />
            ))}
          </ul>
          {rest.length > 0 && (
            <ul className="border-t border-border">
              {rest.map((entry, i) => (
                <DenseRow
                  key={entry.participant.id}
                  entry={entry}
                  position={i + 4}
                />
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

function PodiumRow({ entry, position }: { entry: RankedEntry; position: number }) {
  const { participant: p, score, delta } = entry;
  const isLeader = position === 1;
  return (
    <li
      className="animate-in fade-in slide-in-from-bottom-2 duration-(--duration-entry) fill-mode-both"
      style={{ animationDelay: `${(position - 1) * 80}ms` }}
    >
      <Link
        to="/participantes/$id"
        params={{ id: p.id }}
        className={cn(
          "group grid grid-cols-12 items-center gap-4 px-4 py-8 border-b border-border transition-colors duration-(--duration-base) hover:bg-surface/40",
          isLeader && "border-l-2 border-l-accent",
        )}
      >
        <div className="col-span-2 lg:col-span-1 flex items-center gap-3">
          <RankBadge position={position} size="lg" />
        </div>
        <div className="col-span-5 lg:col-span-5">
          <div className="font-display text-display-lg group-hover:text-accent transition-colors duration-(--duration-base) leading-none">
            {p.name}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center px-2.5 py-1 rounded-full border border-border-strong text-body-sm">
              {GOAL_LABEL[p.goal]}
            </span>
            <EvolutionDelta pct={delta.pct} favorable={delta.favorable} />
          </div>
        </div>
        <div className="col-span-4 lg:col-span-5 flex items-baseline justify-end gap-3">
          <span
            className={cn(
              "font-display tabular-nums leading-none",
              isLeader ? "text-display-2xl text-accent" : "text-display-xl",
            )}
          >
            {score.toString().padStart(2, "0")}
          </span>
          <span className="font-mono text-label text-subtle-foreground">
            / 100
          </span>
        </div>
        <div className="col-span-1 flex justify-end">
          <ChevronRight
            className="size-4 text-subtle-foreground group-hover:text-accent group-hover:translate-x-1 transition-all duration-(--duration-base)"
            strokeWidth={1.5}
          />
        </div>
      </Link>
    </li>
  );
}

function DenseRow({ entry, position }: { entry: RankedEntry; position: number }) {
  const { participant: p, score, delta } = entry;
  return (
    <li
      className="animate-in fade-in slide-in-from-bottom-2 duration-(--duration-entry) fill-mode-both"
      style={{ animationDelay: `${(position - 1) * 60}ms` }}
    >
      <Link
        to="/participantes/$id"
        params={{ id: p.id }}
        className="group grid grid-cols-12 items-center gap-4 px-4 py-6 border-b border-border transition-colors duration-(--duration-base) hover:bg-surface/40"
      >
        <div className="col-span-2 lg:col-span-1">
          <RankBadge position={position} size="sm" />
        </div>
        <div className="col-span-5 lg:col-span-5">
          <div className="font-display text-heading-md group-hover:text-accent transition-colors duration-(--duration-base)">
            {p.name}
          </div>
          <div className="mt-1 font-mono text-label text-subtle-foreground tabular-nums">
            {GOAL_LABEL[p.goal]}
          </div>
        </div>
        <div className="hidden lg:flex col-span-3 justify-start">
          <EvolutionDelta pct={delta.pct} favorable={delta.favorable} />
        </div>
        <div className="col-span-4 lg:col-span-2 flex items-baseline justify-end gap-2">
          <span className="font-display text-heading-xl tabular-nums leading-none">
            {score.toString().padStart(2, "0")}
          </span>
          <span className="font-mono text-label text-subtle-foreground">
            /100
          </span>
        </div>
        <div className="col-span-1 flex justify-end">
          <ChevronRight
            className="size-4 text-subtle-foreground group-hover:text-accent group-hover:translate-x-1 transition-all duration-(--duration-base)"
            strokeWidth={1.5}
          />
        </div>
      </Link>
    </li>
  );
}

function EmptyState({ hasParticipants }: { hasParticipants: boolean }) {
  return (
    <div className="border border-dashed border-border-strong rounded-lg px-10 py-20 text-center">
      <div className="inline-flex items-center justify-center size-12 rounded-full bg-accent-muted text-accent mb-6">
        <Trophy className="size-5" strokeWidth={1.75} />
      </div>
      <div className="font-mono text-label uppercase tracking-[0.2em] text-subtle-foreground">
        00 finalistas
      </div>
      <div className="mt-4 font-display text-heading-xl">
        {hasParticipants ? "Aguardando avaliações finais." : "Pódio vazio."}
      </div>
      <p className="mt-3 text-body text-muted-foreground max-w-md mx-auto">
        {hasParticipants
          ? "Conclua a avaliação final dos participantes para revelar o pódio."
          : "Cadastre participantes e registre as avaliações finais para iniciar o ranking."}
      </p>
      <Link
        to={hasParticipants ? "/participantes" : "/participantes/novo"}
        className="mt-8 inline-flex items-center gap-2 bg-accent text-accent-foreground px-5 py-2.5 rounded-md font-medium hover:bg-accent/90 transition-colors duration-(--duration-base)"
      >
        {hasParticipants ? (
          <>Ver participantes</>
        ) : (
          <>
            <Plus className="size-4" strokeWidth={2.25} />
            Começar
          </>
        )}
      </Link>
    </div>
  );
}
