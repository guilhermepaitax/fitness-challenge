# ROADMAP — Fitness Challenge

App de gestão de competição fitness. Stack: React + Vite + TS + shadcn/ui + Tailwind + TanStack Router + Context API + Zod + React Hook Form + Recharts + LocalStorage.

Skills de apoio:

- `grill-with-docs` — sharpen termos em `CONTEXT.md` + ADRs quando justificado
- `frontend-design` — direção estética bold, tipografia distinta, motion, composição espacial; aplicada em toda criação de UI (layout, páginas, componentes)

---

## Etapa 0 — Setup Base

- [x] Invocar **frontend-design** para definir direção estética (tom, paleta, tipografia, motion language) — registrar em `DESIGN.md`
- [x] Inicializar Vite + React + TS (manter `pnpm`)
- [x] Instalar Tailwind v4 e configurar
- [x] Rodar `shadcn init` (dark mode default, tema fitness conforme `DESIGN.md`)
- [x] Importar fontes distintas (display + body) conforme direção estética — evitar Inter/Roboto/Arial
- [x] Configurar CSS variables centralizadas (cores, espaçamentos, radii, sombras)
- [x] Path alias `@/*` → `src/*` (tsconfig + vite.config)
- [x] Instalar deps: `react-hook-form`, `zod`, `@hookform/resolvers`, `recharts`, `@tanstack/react-router`, `lucide-react`, `clsx`, `tailwind-merge`, `sonner`
- [x] Instalar dev deps: `vitest`, `@testing-library/react`, `jsdom`
- [x] Criar estrutura de pastas: `components/`, `pages/`, `layouts/`, `hooks/`, `store/`, `services/`, `algorithms/`, `types/`, `lib/`, `validators/`
- [x] Configurar scripts `dev`, `build`, `test`, `lint` no `package.json`

---

## Etapa 1 — Modelo de Domínio + Tipos

- [x] `src/types/participant.ts`: `Participant`, `BodyAssessment`, `BodyMeasurements`, `ParticipantGoal`
- [x] `src/validators/participant.ts`: schemas Zod espelhando tipos
- [x] Invocar **grill-with-docs** para definir glossário
- [x] `CONTEXT.md` na raiz: termos canônicos (Participante, Avaliação, Antes/Depois, Objetivo, Score, Evolução)

---

## Etapa 2 — Storage (LocalStorage)

- [x] `src/services/storage.ts` com chave versionada `fc:storage_v1`
- [x] CRUD: `getAll`, `getById`, `create`, `update`, `remove`, `clear`
- [x] Tratar parse error / dados corrompidos
- [x] Helpers de serialização datas

---

## Etapa 3 — Estado Global (Context API)

- [x] `src/store/ParticipantsContext.tsx` — provider
- [x] `src/hooks/useParticipants.ts` — hook de consumo
- [x] Load on mount + persist on change (sincroniza storage)
- [x] Ações: `addParticipant`, `updateAfterAssessment`, `removeParticipant`, `updateParticipant`

---

## Etapa 4 — Algoritmo de Evolução (CORE)

- [x] `src/algorithms/score.ts`
  - [x] `computeFatLossScore(before, after, goal)`
  - [x] `computeMuscleGainScore(before, after, goal)`
  - [x] `computeMeasurementsScore(before, after, goal)`
  - [x] `computeHealthScore(before, after)` (água, metabolismo, visceral)
  - [x] `computeFinalScore(participant): number` (0–100)
- [x] Normalização proporcional (Δ%), não absoluta
- [x] Penalidades: perda muscular, perda hídrica extrema, queda metabólica, ganho visceral
- [x] Pesos diferentes por `goal`
- [x] `src/algorithms/score.test.ts` (vitest): LOSE_WEIGHT bom/ruim, GAIN_MASS bom/ruim, edge cases (sem `after`, zeros, valores extremos), determinismo
- [x] Invocar **grill-with-docs** para pesos e fórmulas
- [x] Criado `docs/adr/0001-ponderacao-score.md`

---

## Etapa 5 — Layout + Rotas

- [x] Aplicar **frontend-design**: layout assimétrico, motion de entrada (staggered), composição espacial bold
- [x] `src/layouts/AppLayout.tsx` (sidebar + topbar dark, fitness premium)
- [x] TanStack Router setup (`src/router.tsx`)
- [x] Rotas:
  - [x] `/` — Dashboard
  - [x] `/participantes` — lista
  - [x] `/participantes/novo` — cadastro
  - [x] `/participantes/$id` — detalhe
  - [x] `/participantes/$id/avaliacao-final` — preencher `after`
  - [x] `/ranking` — ranking
  - [x] `/comparacao/$id` — comparação visual

---

## Etapa 6 — Cadastro de Participante

- [x] `src/pages/ParticipantNew.tsx` com `react-hook-form` + `zodResolver`
- [x] Seções: Dados pessoais → Objetivo → Avaliação inicial
- [x] `src/components/BodyAssessmentFields.tsx` reutilizável
- [x] `src/components/BodyMeasurementsFields.tsx` reutilizável
- [x] Cálculo automático de IMC (a partir de peso/altura)
- [x] Toast de sucesso + redirect para lista

---

## Etapa 7 — Avaliação Final

- [x] `src/pages/ParticipantFinalAssessment.tsx`
- [x] Reusa `BodyAssessmentFields`
- [x] Validar: só permite se `before` existir
- [x] Mostrar `before` ao lado como referência

---

## Etapa 8 — Dashboard

- [ ] `src/pages/Dashboard.tsx`
- [ ] Cards: total participantes, finalizados, melhor evolução, vencedor parcial
- [ ] Top 3 mini-ranking
- [ ] `src/components/MetricCard.tsx` reutilizável
- [ ] Empty state quando 0 participantes

---

## Etapa 9 — Ranking

- [ ] `src/pages/Ranking.tsx`
- [ ] Lista ordenada por `finalScore` desc
- [ ] Medalhas 1º/2º/3º + destaque vencedor
- [ ] Score, evolução %, objetivo
- [ ] Feedback verde/vermelho por métrica
- [ ] Filtrar quem ainda não tem `after`

---

## Etapa 10 — Comparação Antes/Depois

- [x] `src/pages/Comparison.tsx`
- [x] BarChart Recharts: medidas antes vs depois
- [x] RadarChart: métricas corporais
- [x] Tabela diff (antes / depois / Δ / Δ%)
- [x] Cores verde/vermelho conforme `goal`
- [x] Destaque das maiores transformações

---

## Etapa 11 — Polimento UI/UX

- [ ] Revisão final com **frontend-design**: cada tela checada contra DESIGN.md (tipografia, motion, atmosfera, diferenciação)
- [ ] Eliminar qualquer aesthetic AI-genérico (gradientes purple/white, fontes system)
- [ ] Responsividade (mobile-first)
- [ ] Loading/empty/error states em todas as páginas
- [ ] Confirmação destrutiva (remover participante) — `AlertDialog`
- [ ] Toasts (`sonner`)
- [ ] Animações suaves
- [ ] Tema fitness premium consolidado (palette, tipografia)
- [ ] Ícones `lucide-react` consistentes

---

## Etapa 12 — Verificação Final

- [ ] `pnpm build` sem erros TS
- [ ] `pnpm test` — todos verdes
- [ ] Smoke test: 3 participantes (objetivos mistos), `before` + `after`, conferir ranking
- [ ] Determinismo: mesmos inputs → mesmo score
- [ ] Persistência: reload mantém dados
- [ ] Lighthouse / acessibilidade básica

---

## Evoluções Futuras (fora do MVP)

- [ ] Backend Supabase
- [ ] Autenticação
- [ ] Upload de fotos antes/depois
- [ ] Exportação PDF
- [ ] Histórico de desafios
- [ ] Categorias por gênero
- [ ] Dashboard administrativo
