# Fitness Challenge — Context

Glossário canônico do domínio. Fonte de verdade para nomes de tipos, campos, enums e unidades. Toda discussão técnica e UI usa estes termos.

## Language

**Participante** (`Participant`):
Pessoa inscrita no desafio com objetivo declarado e ao menos uma avaliação inicial.
_Avoid_: usuário, atleta, competidor, inscrito.

**Objetivo** (`goal`, `ParticipantGoal`):
Meta corporal do participante. Determina pesos do score. Valores: `LOSE_WEIGHT` | `GAIN_MASS`.
_Avoid_: objective, meta, target.

**Gênero** (`gender`, `Gender`):
`MALE` | `FEMALE`. Usado para futura categorização; não afeta score no MVP.
_Avoid_: sexo, sex.

**Avaliação** (`BodyAssessment`):
Snapshot corporal num momento. Contém peso, composição (gordura/músculo/água), metabolismo, gordura visceral e medidas. Sempre datada.
_Avoid_: medição, exame, evaluation.

**Antes** (`before`):
Avaliação inicial. Obrigatória no cadastro. **Editável posteriormente; alterar a baseline recalcula o score e o ranking.**

**Depois** (`after`):
Avaliação final, opcional até preenchida. Sem `after`, participante não entra no ranking.
_Avoid_: final, end.

**Medidas** (`BodyMeasurements`):
Circunferências corporais em cm: cintura, quadril, glúteo, pescoço, ombro, peito, braços (E/D), coxas (E/D), panturrilhas (E/D).
_Avoid_: perímetros, measurements (PT).

**Score** (`finalScore`):
Pontuação 0–100 inteira que mede evolução do participante ponderada por `goal`. Determinística: mesmos inputs → mesmo output. Composta por 4 **Sub-Scores** com pesos por `goal`. Ver [ADR 0001](docs/adr/0001-ponderacao-score.md).
_Avoid_: pontos, nota, rating.

**Sub-Score**:
Componente individual do `finalScore`. Quatro: `fatLoss`, `muscleGain`, `measurements`, `health`. Cada um 0–100 antes de aplicar pesos.
_Avoid_: parcial, componente.

**Penalidade**:
Dedução fixa aplicada a um **Sub-Score** quando um padrão fisiológico ruim é detectado (perda muscular, queda hídrica, queda metabólica, ganho visceral). Subtrai do Sub-Score, nunca do `finalScore` diretamente. Clamp em 0.
_Avoid_: punição, desconto.

**Target Δ%**:
Variação relativa (Δ% ou Δ absoluto, conforme métrica) que mapeia para 100 pts num Sub-Score sob `clampedLinear`. O valor `-target` mapeia para 0 pts. Δ = 0 mapeia para 50 pts (neutro).
_Avoid_: meta, objetivo (já reservados).

**Evolução**:
Variação entre `before` e `after`. Quando quantificada, usar Δ (absoluto) ou Δ% (relativo).
_Avoid_: progresso, mudança.

**Δ** / **Δ%**:
Δ = `after - before` (mesma unidade do campo). Δ% = `(after - before) / before * 100`. Score usa Δ% para normalização proporcional.

**Ranking**:
Lista de participantes com `after` preenchido, ordenada por `finalScore` desc.

## Convenções

**Unidades**:
- Peso, massa: kg
- Altura: metros (ex.: `1.5`)
- Medidas: cm
- Metabolismo: kcal/dia
- Percentuais (`*Percent`): 0–100 (não 0–1)
- Datas: ISO `YYYY-MM-DD` para `date` de avaliação; ISO datetime para `createdAt`/`updatedAt`

**Naming**:
- `*Percent` → percentual 0–100
- `*Weight` → kg derivado (ex.: `bodyFatWeight` = peso de gordura em kg)
- `before` / `after` → nunca `initial`/`final` nos tipos
- Enums uppercase snake (`LOSE_WEIGHT`)

**Identidade**:
- `id`: UUID v4 (`crypto.randomUUID()`)
- `createdAt`, `updatedAt`: ISO datetime, mantidos pelo storage (Etapa 2). Não vêm do AGENT.md original mas são necessários para sync e auditoria.

## Relationships

- Um **Participante** tem exatamente um **Objetivo**.
- Um **Participante** tem uma **Avaliação Antes** (obrigatória) e zero ou uma **Avaliação Depois**.
- Uma **Avaliação** contém um conjunto de **Medidas**.
- O **Score** de um **Participante** existe apenas quando **Antes** e **Depois** existem.
- O **Ranking** contém somente **Participantes** com **Score** computável.

## Mutabilidade e recálculo

Edições nos campos de um **Participante** refletem imediatamente no **Ranking**, pois o **Score** é computado on-the-fly a partir dos dados brutos:

- **`before`**: alterar a avaliação inicial muda a baseline para todos os cálculos de Δ e Δ%.
- **`after`**: já possui fluxo dedicado de edição ("Refazer avaliação").
- **`goal`**: mudar o objetivo troca os pesos dos Sub-Scores e os Target Δ%, recalculando o **finalScore** por completo.

Não há cache de score nem histórico de versões no MVP.

## Example dialogue

> **Dev:** "O participante sem **Depois** entra no **Ranking** com **Score** parcial?"
> **Produto:** "Não. Sem **Depois**, sem **Score**. Aparece em lista de participantes mas fora do **Ranking**."
>
> **Dev:** "**Δ** de cintura negativa é bom ou ruim?"
> **Produto:** "Depende do **Objetivo**. Para `LOSE_WEIGHT`, redução de cintura é positiva. Para `GAIN_MASS`, neutra ou levemente negativa se acompanhada de perda muscular."

## Flagged ambiguities

- "Peso" sozinho é ambíguo: pode ser `weight` (corpo total), `bodyFatWeight` (gordura), `skeletalMuscleWeight` (músculo esquelético), `waterWeight` (água). Sempre qualificar.
- "Massa muscular" tem dois campos: `skeletalMuscleWeight` (músculo esquelético, kg) e `muscleMass` (massa muscular total, kg). Não são sinônimos — `muscleMass` ≥ `skeletalMuscleWeight`.
- "Objetivo" em UI pode aparecer como "Meta", mas em código sempre `goal`.
