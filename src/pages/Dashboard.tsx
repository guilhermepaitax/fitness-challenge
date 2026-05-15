import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Plus } from "lucide-react";
import { useMemo } from "react";
import { EvolutionDelta } from "@/components/EvolutionDelta";
import { MetricCard } from "@/components/MetricCard";
import { RankBadge } from "@/components/RankBadge";
import { useParticipants } from "@/hooks/useParticipants";
import {
  bestEvolution,
  rankParticipants,
  type RankedEntry,
} from "@/algorithms/ranking";

export function Dashboard() {
  const { participants } = useParticipants();
  const total = participants.length;
  const withAfter = participants.filter((p) => p.after).length;
  const pending = total - withAfter;

  const ranked = useMemo(() => rankParticipants(participants), [participants]);
  const winner = ranked[0] ?? null;
  const evolution = useMemo(() => bestEvolution(participants), [participants]);

  if (total === 0) {
    return (
      <div className="space-y-16">
        <DashboardHeader />
        <EmptyState />
      </div>
    );
  }

  return (
    <div className="space-y-16">
      <DashboardHeader />

      <section className="grid gap-px bg-border border border-border lg:grid-cols-12">
        <div className="lg:col-span-3">
          <MetricCard
            label="Participantes"
            value={total.toString().padStart(2, "0")}
          />
        </div>
        <div className="lg:col-span-3">
          <MetricCard
            label="Finalizados"
            value={withAfter.toString().padStart(2, "0")}
            caption={
              pending > 0
                ? `${pending.toString().padStart(2, "0")} aguardando avaliação final`
                : "Temporada encerrada"
            }
          />
        </div>
        <div className="lg:col-span-6">
          {winner ? (
            <Link
              to="/comparacao/$id"
              params={{ id: winner.participant.id }}
              className="block h-full group"
            >
              <MetricCard
                accent
                interactive
                label="Vencedor parcial"
                value={winner.score.toString().padStart(2, "0")}
                caption={
                  <span className="flex items-center justify-between gap-4">
                    <span className="font-display text-heading-lg text-foreground">
                      {winner.participant.name}
                    </span>
                    <ArrowUpRight
                      className="size-4 text-subtle-foreground group-hover:text-accent group-hover:translate-x-1 transition-all duration-(--duration-base)"
                      strokeWidth={1.75}
                    />
                  </span>
                }
              />
            </Link>
          ) : (
            <MetricCard
              accent
              label="Vencedor parcial"
              value="—"
              caption="Conclua avaliações finais para revelar o líder."
            />
          )}
        </div>
      </section>

      {evolution && (
        <section className="grid gap-px bg-border border border-border lg:grid-cols-12">
          <div className="lg:col-span-12">
            <MetricCard
              tone="success"
              label="Melhor evolução"
              value={
                <span className="flex flex-wrap items-baseline gap-6">
                  <span>{evolution.participant.name}</span>
                  <EvolutionDelta
                    pct={evolution.delta.pct}
                    favorable={evolution.delta.favorable}
                    className="text-heading-xl"
                  />
                </span>
              }
              caption={
                evolution.participant.goal === "LOSE_WEIGHT"
                  ? "Maior queda relativa de gordura corporal."
                  : "Maior ganho relativo de massa muscular."
              }
            />
          </div>
        </section>
      )}

      {ranked.length > 0 && (
        <section>
          <div className="flex items-baseline justify-between border-b border-border pb-4">
            <h2 className="font-display text-heading-xl">Top 3</h2>
            <Link
              to="/ranking"
              className="font-mono text-label uppercase tracking-[0.2em] text-subtle-foreground hover:text-accent transition-colors duration-(--duration-base) inline-flex items-center gap-2"
            >
              Ranking completo
              <ArrowUpRight className="size-3.5" strokeWidth={2} />
            </Link>
          </div>
          <ul>
            {ranked.slice(0, 3).map((entry, i) => (
              <MiniRow key={entry.participant.id} entry={entry} position={i + 1} />
            ))}
          </ul>
        </section>
      )}

      {pending > 0 && (
        <section className="border-t border-border pt-10">
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-heading-xl">Próximos passos</h2>
            <span className="font-mono text-label uppercase tracking-[0.2em] text-subtle-foreground">
              {pending.toString().padStart(2, "0")} pendente
              {pending > 1 ? "s" : ""}
            </span>
          </div>
          <p className="mt-4 text-body text-muted-foreground max-w-2xl">
            Registre as avaliações finais para consolidar o ranking definitivo.
          </p>
          <Link
            to="/participantes"
            className="mt-8 inline-flex items-center gap-2 bg-accent text-accent-foreground px-6 py-3 rounded-md font-medium hover:bg-accent/90 transition-colors duration-(--duration-base)"
          >
            Ver participantes
            <ArrowUpRight className="size-4" strokeWidth={2} />
          </Link>
        </section>
      )}
    </div>
  );
}

function DashboardHeader() {
  return (
    <header className="grid gap-8 lg:grid-cols-12 items-end">
      <div className="lg:col-span-8">
        <span className="font-mono text-label uppercase tracking-[0.2em] text-subtle-foreground">
          ── Visão geral · 2026/01
        </span>
        <h1 className="mt-4 font-display text-display-2xl tracking-[-0.04em] leading-[0.92]">
          Disciplina,
          <br />
          <span className="text-accent italic">mensurada.</span>
        </h1>
      </div>
      <div className="lg:col-span-4 lg:text-right">
        <p className="text-body-lg text-muted-foreground max-w-sm lg:ml-auto">
          Cada gota de suor convertida em delta percentual. Score determinístico,
          ranking inegociável.
        </p>
      </div>
    </header>
  );
}

function MiniRow({ entry, position }: { entry: RankedEntry; position: number }) {
  const { participant: p, score, delta } = entry;
  return (
    <li
      className="animate-in fade-in slide-in-from-bottom-2 duration-(--duration-entry) fill-mode-both"
      style={{ animationDelay: `${(position - 1) * 60}ms` }}
    >
      <Link
        to="/participantes/$id"
        params={{ id: p.id }}
        className="group grid grid-cols-12 items-center gap-4 py-5 border-b border-border transition-colors duration-(--duration-base) hover:bg-surface/40"
      >
        <div className="col-span-2 lg:col-span-1">
          <RankBadge position={position} size="sm" />
        </div>
        <div className="col-span-5 lg:col-span-6">
          <div className="font-display text-heading-md group-hover:text-accent transition-colors duration-(--duration-base)">
            {p.name}
          </div>
        </div>
        <div className="hidden lg:flex col-span-3">
          <EvolutionDelta pct={delta.pct} favorable={delta.favorable} />
        </div>
        <div className="col-span-5 lg:col-span-2 flex items-baseline justify-end gap-2">
          <span className="font-display text-heading-xl tabular-nums leading-none">
            {score.toString().padStart(2, "0")}
          </span>
          <span className="font-mono text-label text-subtle-foreground">
            /100
          </span>
        </div>
      </Link>
    </li>
  );
}

function EmptyState() {
  return (
    <div className="border border-dashed border-border-strong rounded-lg px-10 py-20 text-center">
      <div className="font-mono text-label uppercase tracking-[0.2em] text-subtle-foreground">
        00 participantes
      </div>
      <div className="mt-4 font-display text-display-lg">Pista vazia.</div>
      <p className="mt-3 text-body text-muted-foreground max-w-md mx-auto">
        Cadastre o primeiro participante para iniciar a temporada.
      </p>
      <Link
        to="/participantes/novo"
        className="mt-8 inline-flex items-center gap-2 bg-accent text-accent-foreground px-5 py-2.5 rounded-md font-medium hover:bg-accent/90 transition-colors duration-(--duration-base)"
      >
        <Plus className="size-4" strokeWidth={2.25} />
        Começar
      </Link>
    </div>
  );
}
