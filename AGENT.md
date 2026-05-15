## Visão Geral

Este projeto tem como objetivo criar uma aplicação web para gerenciamento e cálculo de resultados de uma competição fitness, utilizando **ReactJS + Vite** com o template inicial do **shadcn/ui**.

A aplicação deve permitir registrar os dados físicos e corporais dos participantes no início e no final do desafio, calcular automaticamente a evolução individual de cada participante e gerar um ranking final justo, considerando objetivos diferentes entre os competidores.

---

# Stack Tecnológica

- ReactJS
- Vite
- TypeScript
- shadcn/ui
- TailwindCSS
- React Hook Form
- Zod
- Zustand ou Context API para estado global
- Recharts para gráficos e visualizações
- LocalStorage inicialmente (sem backend no MVP)

---

# Objetivo do Sistema

O sistema deve:

- Permitir cadastrar participantes
- Registrar métricas corporais do “Antes” e “Depois”
- Permitir definir o objetivo do participante:
  - `Perder peso`
  - `Ganhar massa`

- Calcular automaticamente a evolução individual
- Gerar um ranking geral da competição
- Definir automaticamente o vencedor
- Exibir relatórios comparativos e métricas visuais

---

# Estrutura Principal da Aplicação

## Participantes

Cada participante deve possuir:

```ts
type ParticipantGoal = "LOSE_WEIGHT" | "GAIN_MASS";

interface Participant {
  id: string;
  name: string;
  age: number;
  gender: "MALE" | "FEMALE";
  height: number;

  goal: ParticipantGoal;

  before: BodyAssessment;
  after?: BodyAssessment;
}
```

---

# Estrutura das Avaliações Corporais

```ts
interface BodyAssessment {
  date: string;

  weight: number;
  bmi: number;

  bodyFatPercent: number;
  bodyFatWeight: number;

  skeletalMusclePercent: number;
  skeletalMuscleWeight: number;

  muscleMass: number;

  visceralFat: number;

  waterPercent: number;
  waterWeight: number;

  metabolism: number;

  measurements: BodyMeasurements;
}
```

---

# Estrutura das Medidas

```ts
interface BodyMeasurements {
  waist: number;
  hip: number;
  glutes: number;
  neck: number;
  shoulder: number;
  chest: number;

  leftArm: number;
  rightArm: number;

  leftThigh: number;
  rightThigh: number;

  leftCalf: number;
  rightCalf: number;
}
```

---

# Exemplo de Participante

```json
{
  "name": "Gabriely",
  "age": 22,
  "gender": "FEMALE",
  "height": 1.5,
  "goal": "LOSE_WEIGHT",
  "before": {
    "weight": 56,
    "bmi": 24.9,
    "bodyFatPercent": 33.6,
    "bodyFatWeight": 18.8,
    "skeletalMusclePercent": 35.7,
    "skeletalMuscleWeight": 20,
    "muscleMass": 35.1,
    "visceralFat": 4.5,
    "waterPercent": 49.3,
    "waterWeight": 27.6,
    "metabolism": 1170.1,
    "measurements": {
      "waist": 76,
      "hip": 91,
      "glutes": 100,
      "neck": 29,
      "shoulder": 105,
      "chest": 90,
      "leftArm": 29,
      "rightArm": 28,
      "leftThigh": 49,
      "rightThigh": 49,
      "leftCalf": 33,
      "rightCalf": 34
    }
  }
}
```

---

# Regras do Algoritmo de Evolução

O sistema NÃO deve usar apenas perda ou ganho de peso para definir o vencedor.

O cálculo deve considerar evolução corporal inteligente baseada no objetivo do participante.

---

# Objetivo: Perder Peso

Participantes com foco em emagrecimento devem receber pontuação positiva para:

- Redução de gordura corporal (%)
- Redução do peso de gordura
- Redução de gordura visceral
- Redução de medidas como cintura e quadril
- Manutenção ou ganho de massa muscular
- Manutenção metabólica

Devem perder pontuação caso:

- Percam massa muscular
- Percam muita água corporal
- Tenham redução extrema de metabolismo

---

# Objetivo: Ganhar Massa

Participantes com foco em hipertrofia devem receber pontuação positiva para:

- Ganho de massa muscular
- Ganho de massa esquelética
- Aumento saudável de peso
- Aumento de medidas musculares
- Redução ou controle de gordura corporal

Devem perder pontuação caso:

- Ganhem gordura excessiva
- Aumentem gordura visceral
- Percam definição corporal

---

# Sistema de Pontuação

Criar um algoritmo baseado em score ponderado.

Exemplo:

```ts
finalScore =
  muscleGainScore * 0.35 +
  fatLossScore * 0.35 +
  measurementsScore * 0.2 +
  healthScore * 0.1;
```

O algoritmo deve:

- Normalizar diferenças entre participantes
- Evitar favorecer apenas quem perdeu mais peso
- Considerar proporcionalidade corporal
- Ser justo para objetivos diferentes
- Produzir um score final de 0 a 100

---

# Ranking Final

A aplicação deve gerar:

- Ranking geral
- Score final
- Percentual de evolução
- Destaques individuais
- Comparação visual antes/depois

---

# Funcionalidades da Interface

## Dashboard

Tela inicial contendo:

- Total de participantes
- Participantes finalizados
- Ranking atual
- Melhor evolução
- Cards de métricas

---

## Cadastro de Participantes

Formulário completo para:

- Dados pessoais
- Objetivo
- Avaliação inicial

---

## Atualização Final

Permitir adicionar:

- Avaliação final
- Medidas finais
- Observações opcionais

---

## Tela de Ranking

Exibir:

- Ranking ordenado
- Score final
- Evolução percentual
- Comparação visual
- Medalhas e destaque do vencedor

---

## Tela de Comparação

Comparação lado a lado:

- Antes vs Depois
- Gráficos
- Evolução das métricas
- Mudanças corporais

---

# Requisitos Técnicos

## Código

- Código fortemente tipado com TypeScript
- Componentização reutilizável
- Separação clara entre:
  - UI
  - regras de negócio
  - algoritmos
  - storage

- Não acoplar cálculos diretamente aos componentes React

---

# Estrutura Recomendada

```txt
src/
  components/
  pages/
  layouts/
  hooks/
  store/
  services/
  algorithms/
  types/
  lib/
  validators/
```

---

# Regras de UI/UX

- Interface moderna
- Dark mode por padrão
- Visual fitness premium
- Layout responsivo
- Uso extensivo de cards e gráficos
- Feedback visual de evolução:
  - verde para melhora
  - vermelho para piora

- Utilizar componentes do shadcn/ui

---

# Regras Importantes

- O sistema deve aceitar participantes com objetivos diferentes
- O cálculo deve ser justo independentemente do peso inicial
- O algoritmo deve priorizar evolução corporal saudável
- O vencedor deve ser definido pela melhor transformação proporcional
- Todos os cálculos devem ser determinísticos e reproduzíveis

---

# Possíveis Evoluções Futuras

- Backend com Supabase
- Login/autenticação
- Upload de fotos antes/depois
- IA para análise corporal
- Exportação PDF
- Compartilhamento social
- Histórico de desafios
- Categorias por gênero
- Dashboard administrativo

---

# Objetivo Final do Projeto

Criar uma experiência moderna e visualmente atrativa para acompanhar desafios fitness, permitindo comparar evoluções corporais de forma inteligente e justa, indo além da simples perda de peso.
