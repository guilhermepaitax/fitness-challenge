# 0001 — Ponderação do Score

## Contexto

`finalScore` é o eixo do produto: alimenta ranking, dashboard, comparação. Precisa ser determinístico, ponderado por `goal`, e refletir não só o resultado mas o **como** (perder peso queimando músculo não vale tanto quanto perder gordura preservando massa magra). Múltiplas alternativas foram consideradas: peso único global, score relativo entre participantes, score apenas pelo Δ de peso. Todas rejeitadas — pesam mal cenários fisiológicos diferentes ou criam volatilidade entre rodadas.

## Decisão

`finalScore` é média ponderada de quatro Sub-Scores 0–100, com pesos por `goal`:

| Sub-Score | LOSE_WEIGHT | GAIN_MASS |
|-----------|-------------|-----------|
| fatLoss | 45 | 10 |
| muscleGain | 10 | 50 |
| measurements | 25 | 20 |
| health | 20 | 20 |

Cada Sub-Score usa **Target Δ%** mapeado por `clampedLinear(value, target, -target)`: alvo → 100 pts, neutro → 50, oposto → 0. Δ% com `before = 0` retorna 50 (neutro) para evitar divisão por zero.

**Penalidades** subtraem do Sub-Score afetado (não do `finalScore`) — preservam composição transparente do breakdown:

- `skeletalMuscleWeight` Δ% < −2% → `muscleGain` −30
- `waterPercent` Δ < −3 pp → `health` −25
- `metabolism` Δ% < −5% → `health` −20
- `visceralFat` Δ > +1 → `health` −25

`measurements` é média simples dos Δ% das 12 medidas — sem peso extra para cintura/quadril. `finalScore` final é `Math.round(clamp(..., 0, 100))`. Sem `after` → `null`.

## Consequências

- Pesos e targets são exportados de [src/algorithms/score.ts](../../src/algorithms/score.ts) como `const` — qualquer tuning é localizado, mas mudança quebra comparabilidade entre desafios passados. Tratar como contrato.
- Penalidades no Sub-Score (não no final) deixam o breakdown legível: UI mostra exatamente onde o participante perdeu pontos.
- Sem peso extra por medida cintura/quadril: simplifica explicação ao usuário e evita debate sobre antropometria. Aceita-se que um participante com cintura inalterada e braços crescendo no LOSE saia neutro nessa métrica.
