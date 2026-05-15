# DESIGN — Fitness Challenge

Direção estética da aplicação. Fonte única de verdade para tipografia, cor, motion, composição. Toda UI consulta este doc.

---

## Tom

**Editorial atlético — premium dark, ritmo confiante, sem clichê fitness.**

- Não academia de bairro. Não SaaS genérico. Não dashboard cinza.
- Referências: editoriais de revista esportiva, ranking broadcast (F1/Olympics), tipografia de pôster, leaderboards minimalistas.
- Emoção alvo: respeito pelo esforço. Transformação visível. Competição justa.
- Anti-referências: gradientes purple/white, ícones flat coloridos, cards arredondados genéricos, "wellness" pastel.

---

## Paleta (OKLCH)

Dark default. Background quase preto com viés quente. Acento elétrico único + sinais semânticos.

```css
@theme {
  /* Neutros — base do dark */
  --color-background:        oklch(0.14 0.005 60);   /* near-black warm */
  --color-surface:           oklch(0.18 0.006 60);   /* card */
  --color-surface-elevated:  oklch(0.22 0.008 60);   /* hover/raised */
  --color-border:            oklch(0.28 0.008 60);
  --color-border-strong:     oklch(0.40 0.010 60);

  --color-foreground:        oklch(0.96 0.005 90);   /* warm white */
  --color-muted-foreground:  oklch(0.65 0.008 80);
  --color-subtle-foreground: oklch(0.48 0.008 75);

  /* Acento — laranja-elétrico, único protagonista */
  --color-accent:            oklch(0.74 0.18 55);    /* signal orange */
  --color-accent-foreground: oklch(0.14 0.005 60);
  --color-accent-muted:      oklch(0.74 0.18 55 / 0.12);

  /* Semânticos */
  --color-success:           oklch(0.72 0.17 145);   /* evolution green */
  --color-success-muted:     oklch(0.72 0.17 145 / 0.14);
  --color-danger:            oklch(0.62 0.22 25);    /* regression red */
  --color-danger-muted:      oklch(0.62 0.22 25 / 0.14);
  --color-warning:           oklch(0.80 0.16 85);

  /* Medal — ranking 1/2/3 */
  --color-gold:              oklch(0.82 0.14 85);
  --color-silver:            oklch(0.78 0.01 80);
  --color-bronze:            oklch(0.62 0.12 55);

  --color-ring:              oklch(0.74 0.18 55 / 0.55);
}
```

**Regra de uso:** 80% neutros, 15% acento laranja em CTAs/highlights/números-chave, 5% sinais (verde/vermelho/medalha). Nunca pintar grandes áreas de acento.

---

## Tipografia

Duas famílias. Contraste editorial.

- **Display — Space Grotesk** (500/600/700): números, hero, ranking position, score, medidas. Geometria com personalidade.
- **Body — Geist Sans** (400/500/600): UI, labels, parágrafo, formulários.
- **Mono — Geist Mono** (400/500): tabelas numéricas Δ, código se aplicável.

### Escala

```
display-2xl  72/72   Space Grotesk 600  tracking -0.04em
display-xl   56/56   Space Grotesk 600  tracking -0.035em
display-lg   40/44   Space Grotesk 600  tracking -0.03em
heading-xl   28/32   Space Grotesk 600  tracking -0.02em
heading-lg   22/28   Space Grotesk 600  tracking -0.015em
heading-md   17/24   Space Grotesk 600  tracking -0.01em
body-lg      16/24   Geist Sans 400
body         14/20   Geist Sans 400
body-sm      13/18   Geist Sans 400
label        12/16   Geist Sans 500     tracking 0.04em uppercase
mono         13/18   Geist Mono 500     tracking -0.01em (números tabulares)
```

**Números tabulares:** `font-variant-numeric: tabular-nums` em toda tabela/ranking/scoreboard.

**Não usar:** Inter, Roboto, Arial, system fonts, Open Sans, Poppins.

---

## Motion

**CSS-first.** Sem libs no MVP (Motion lib reservada para Etapas 8+ se necessário).

### Tokens

```css
--ease-out-quart:  cubic-bezier(0.25, 1, 0.5, 1);
--ease-out-expo:   cubic-bezier(0.16, 1, 0.3, 1);
--ease-in-out:     cubic-bezier(0.65, 0, 0.35, 1);

--duration-fast:   140ms;
--duration-base:   220ms;
--duration-slow:   420ms;
--duration-entry:  640ms;
```

### Patterns

- **Page entry — staggered reveal:** filhos diretos do main entram com `translateY(8px) → 0`, `opacity 0 → 1`, `duration-entry`, `ease-out-expo`, stagger `60ms` por filho via `animation-delay`.
- **Hover (cards/buttons):** `transform`, `border-color`, `background` em `duration-base ease-out-quart`. Sem scale > 1.02. Sem shadow growth dramático.
- **Score reveal (ranking):** número conta de 0 → final em `duration-slow`, easing `ease-out-expo`. CSS `@property --score` + `transition`.
- **Bar chart bars (comparação):** width 0% → valor, stagger `40ms`, `duration-slow ease-out-expo`.
- **Toast (sonner):** entry slide-in 200ms, exit fade 150ms.

`prefers-reduced-motion: reduce` → desliga stagger, mantém só fade 100ms.

---

## Composição Espacial

- **Grid 12 col**, gap 24px desktop, 16px mobile.
- **Assimetria intencional:** dashboard quebra grid (ex.: ranking ocupa 7 col, métrica vencedor 5 col com altura distinta).
- **Densidade controlada:** cards respiram (padding 24–32px), mas listas/tabelas densas (line-height 20px, padding-y 12px) — contraste editorial.
- **Hierarquia tipográfica > divisores:** evitar `border` quando `space-y-12` resolve. Bordas só quando agrupam funcionalmente.
- **Números grandes** como herói visual em cards de métrica (display-xl/display-2xl). Label `uppercase tracking-wide` acima, valor abaixo.
- **Sidebar** estreita 240px, denso, ícones lucide stroke 1.5, label uppercase.

---

## Radii, Sombras, Borders

```css
--radius-sm: 4px;
--radius-md: 8px;
--radius-lg: 12px;
--radius-xl: 16px;

--shadow-soft:    0 1px 0 0 oklch(1 0 0 / 0.04) inset, 0 8px 24px -12px oklch(0 0 0 / 0.5);
--shadow-raised:  0 1px 0 0 oklch(1 0 0 / 0.06) inset, 0 16px 40px -16px oklch(0 0 0 / 0.6);
```

- **Borders sutis** (`--color-border`) em cards. `--color-border-strong` para divisores semânticos.
- **Inset highlight** no topo (1px branco 4–6%) dá sensação de material sólido sob luz — não shadow puro.
- Bordas em ranking: `border-l-2` na linha do líder, cor `--color-accent`.

---

## Atmosfera & Detalhes

- **Grain overlay** sutil no background do app (`background-image: url(noise.svg)` opacity 0.025) — quebra digital chapado.
- **Linhas de medição** decorativas em headings de página (1px `--color-border-strong`, alinhada à baseline do título display).
- **Numeração ordinal** no ranking em display-xl com `font-feature-settings: 'tnum'` e cor `--color-subtle-foreground`, exceto top-3 (gold/silver/bronze).
- **Indicador de evolução:** seta + Δ% inline, cor success/danger, mono font.
- **Skeleton states** com shimmer linear-gradient sutil, não pulse genérico.

---

## Feedback semântico

- **Verde (`--color-success`)** = evolução positiva relativa ao `goal` (ex.: LOSE_WEIGHT + perdeu gordura).
- **Vermelho (`--color-danger`)** = regressão relativa ao `goal`.
- **Neutro** = mudança não significativa (Δ < 1%).
- Nunca usar verde/vermelho para perda/ganho de peso absoluto sem cruzar com `goal`.

---

## Do / Don't

✅ Display gigante para números (score, medidas, ranking position)
✅ Acento laranja escasso, intencional, só em pontos focais
✅ Tabular nums em todo dado numérico
✅ Stagger entry no page load
✅ Asymmetric grid no dashboard

❌ Gradientes purple/blue
❌ Cards uniformes em grid 4-col simétrico
❌ Ícones coloridos preenchidos
❌ Border-radius full (`rounded-full`) exceto em avatares e medalhas
❌ Shadow puffy/glow
❌ Inter, Roboto, Poppins, system-ui
❌ Pulse genérico em loading

---

## Aplicação por etapa

- **Etapa 5 (layout):** sidebar dark + topbar minimal, page entry stagger.
- **Etapa 8 (dashboard):** assimetria, números heróicos, top-3 com medal colors.
- **Etapa 9 (ranking):** scoreboard editorial — numeração ordinal display-xl, line-leader accent border, Δ% inline mono.
- **Etapa 10 (comparação):** bar charts com stagger, tabela Δ mono, destaque visual das maiores transformações.
- **Etapa 11 (polimento):** revisão completa contra este doc.
