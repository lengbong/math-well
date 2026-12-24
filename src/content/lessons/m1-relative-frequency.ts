/**
 * 상대도수와 그 그래프 — 중1 자료의 정리와 해석.
 * 그림 하나로 끝까지: 6학년 띠그래프. 인원이 달라도 두 집단을 **같은 길이의 띠(전체 = 1)**로 맞춰 나눠 칠하면,
 * 계급이 차지하는 길이가 상대도수다(BandPieGraph 두 띠). 꺾은선 그래프(RelativeFrequencyCompare)에서는
 * 우리 반 = 청록 실선, 1학년 전체 = 분홍 점선이고, 세로축을 '상대도수'로 바꾸는 것이 띠 길이를 맞추는 일이다.
 * 위젯: BandPieGraph(띠 두 개로 견주기), RelativeFrequencyCompare(인원이 다른 두 집단을 도수 ↔ 상대도수로 번갈아 보고, 한 집단의 도수를 직접 바꾼다).
 */
import type { Lesson } from "@/content/types";
import type { RelativeFrequencyState } from "@/widgets/RelativeFrequencyCompare";

const st = (s: unknown): RelativeFrequencyState | null =>
  s && typeof s === "object" && "a" in s && "b" in s && "view" in s ? (s as RelativeFrequencyState) : null;

/** 두 집단의 상대도수가 모든 계급에서 같은지(곱셈 교차로 비교해 오차가 없다) */
const sameShape = (s: unknown) => {
  const m = st(s);
  if (!m || m.a.total <= 0 || m.b.total <= 0 || m.a.freqs.length !== m.b.freqs.length) return false;
  return m.a.freqs.every((f, i) => f * m.b.total === m.b.freqs[i] * m.a.total);
};

const lesson: Lesson = {
  conceptId: "m1-relative-frequency",

  hook: {
    title: "48명이 8명보다 많은 '편'일까?",
    comic: [
      {
        scene: "classroom",
        narration: "가상의 학교, 등교 시간 조사",
        actors: [{ who: "doyun", mood: "neutral" }, { who: "minseo", mood: "neutral" }],
        lines: [
          { who: "doyun", text: "등교에 30~40분 걸리는 친구가 우리 반에는 8명이래." },
          { who: "minseo", text: "1학년 전체에서는 48명이야." },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "junho", mood: "surprised", pose: "point" }, { who: "minseo", mood: "thinking" }],
        lines: [
          { who: "junho", text: "48명이면 8명의 6배잖아! 1학년 전체가 오래 걸리는 편이지." },
          { who: "minseo", text: "우리 반은 25명, 1학년 전체는 200명인걸." },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "doyun", mood: "thinking", pose: "think" }, { who: "junho", mood: "thinking" }],
        lines: [{ who: "doyun", text: "인원이 이렇게 다른데, 어느\u00a0쪽이 많은 '편'인지 어떻게 견주지?" }],
      },
    ],
    md: "아래는 두 집단을 사람 수(도수)로 겹쳐 그린 그래프예요. 우리 반(실선)을 찾아본 뒤, 세로축을 '상대도수'로 바꿔 보세요.",
    widget: { widget: "RelativeFrequencyCompare", params: { table: false } },
  },

  steps: [
    {
      id: "count-unfair",
      title: "도수로는 견줄 수 없어요",
      blocks: [
        {
          type: "widget",
          widget: "RelativeFrequencyCompare",
          params: { lockView: true, table: false },
          caption: "청록 실선이 우리 반(25명), 분홍 점선이 1학년 전체(200명)예요. 우리 반 꺾은선의 모양이 잘 보이나요? 어느 계급에서든 분홍 점선이 위에 있지 않나요?",
        },
        {
          type: "text",
          md: "도수(사람 수)로 그리니 우리 반 꺾은선은 바닥에 납작하게 깔려 버렸어요. 200명과 25명을 사람 수 그대로 겹치면 늘 200명 쪽이 위에 있어요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "모든 계급에서 1학년 전체의 도수가 우리 반보다 큰 까닭은 무엇일까요?",
            choices: ["1학년 전체 학생들이 등교가 더 오래 걸려서", "1학년 전체의 인원이 훨씬 많아서", "계급의 크기가 달라서", "우리 반 자료가 틀려서"],
            answer: 1,
            hints: ["두 집단의 도수의 총합을 견주어 보세요."],
            explain: "1학년 전체는 200명으로 우리 반 25명의 8배예요. 인원이 많으면 어느 계급이든 도수가 클 수밖에 없어요. 그래서 도수만으로는 '어느 쪽이 그런 학생이 많은 **편**인지' 알 수 없어요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "**도수의 총합이 다른** 두 집단을 도수 그대로 비교하면, 인원이 많은 쪽이 늘 커 보여요. 도수는 '몇 명'은 알려 주지만 '전체 중 얼마만큼'은 알려 주지 않아요.",
        },
      ],
    },
    {
      id: "relative",
      title: "상대도수: 전체에서 차지하는 비율",
      blocks: [
        {
          type: "widget",
          widget: "BandPieGraph",
          params: {
            title: "등교하는 데 걸리는 시간",
            label: "우리 반 25명",
            items: [
              { name: "10~20분", count: 3 },
              { name: "20~30분", count: 6 },
              { name: "30~40분", count: 8 },
              { name: "40~50분", count: 5 },
              { name: "50~60분", count: 3 },
            ],
            compare: {
              label: "1학년 전체 200명",
              items: [
                { name: "10~20분", count: 30 },
                { name: "20~30분", count: 56 },
                { name: "30~40분", count: 48 },
                { name: "40~50분", count: 40 },
                { name: "50~60분", count: 26 },
              ],
            },
            edit: "none",
          },
          caption: "6학년 때 배운 띠그래프예요. 25명도, 200명도 똑같은 길이의 띠 하나로 놓고 계급마다 나눠 칠했어요. '30~40분' 칸은 어느 띠에서 더 긴가요?",
        },
        { type: "anim", anim: "M1RelativeBands" },
        {
          type: "check",
          key: "relative.see",
          question: {
            kind: "choice",
            prompt: "옆 반은 **20명** 가운데 **7명**이 30~40분 걸려요. 띠 길이를 똑같이 맞추면, 옆 반의 30~40분 칸은 1학년 전체(200명 중 48명) 칸보다 어떨까요?",
            choices: ["더 짧아요", "더 길어요", "길이가 같아요"],
            answer: 1,
            hints: ["띠 전체를 1로 보면 칸의 길이는 (칸의 사람 수) ÷ (전체 인원)이에요.", "$7 \\div 20$과 $48 \\div 200$을 소수로 나타내 견줘요."],
            explain: "옆 반은 $7 \\div 20 = 0.35$, 1학년 전체는 $48 \\div 200 = 0.24$라서 옆 반 칸이 더 길어요. 사람 수는 7명으로 훨씬 적어도 전체에서 차지하는 몫은 더 커요.",
          },
        },
        {
          type: "text",
          md: `다시 우리 반과 1학년 전체를 봐요. 띠의 길이를 똑같이 맞추니, 사람 수는 달라도 **전체 가운데 얼마만큼인지**를 견줄 수 있어요. 30~40분 칸은 우리 반이 32%, 1학년 전체가 24%라서 오히려 **우리 반 칸이 더 길어요.**

띠 전체를 1로 보면 32%는 0.32예요. 이렇게 각 계급의 도수를 **도수의 총합으로 나눈 값**, 곧 띠에서 그 계급이 차지하는 몫을 그 계급의 **상대도수**라고 해요.`,
        },
        { type: "math", tex: "(\\text{상대도수}) = \\frac{(\\text{그 계급의 도수})}{(\\text{도수의 총합})}" },
        {
          type: "check",
          key: "relative.3",
          question: {
            kind: "numeric",
            prompt: "우리 반 25명 가운데 등교 시간이 30분 이상 40분 미만인 학생은 8명이에요. 이 계급의 상대도수를 구해 보세요.",
            answer: 0.32,
            hints: ["도수 ÷ 도수의 총합", "$8 \\div 25$를 소수로 나타내요."],
            explain: "$\\frac{8}{25} = 0.32$예요. 1학년 전체는 $\\frac{48}{200} = 0.24$이니, 이 계급은 오히려 **우리 반이 더 많은 편**이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "상대도수는 **0 이상 1 이하**의 수예요. 100을 곱하면 백분율이 돼요. 0.32는 32%, 곧 '100명이라면 32명꼴'이라는 뜻이라서 인원이 다른 집단끼리도 공평하게 견줄 수 있어요.",
        },
      ],
    },
    {
      id: "sum-one",
      title: "상대도수를 모두 더하면",
      blocks: [
        {
          type: "widget",
          widget: "RelativeFrequencyCompare",
          params: { a: { editable: true }, view: "relative" },
          caption: "표에서 우리 반의 −, + 를 눌러 한 계급의 도수만 바꿔 보세요. 다른 계급의 상대도수는 왜 바뀔까요? 맨 아래 합계 칸은 어떻게 되나요?",
        },
        {
          type: "text",
          md: "띠의 길이는 늘 그대로예요. 한 칸이 길어지면 나머지 칸은 그만큼 짧아질 수밖에 없어요. 그래서 한 계급만 늘려도 다른 계급의 상대도수가 함께 작아져요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "우리 반 10~20 계급의 도수를 3명에서 8명으로 늘리면, 30~40 계급(8명)의 상대도수는 어떻게 될까요?",
            choices: ["그대로 0.32예요", "커져요", "작아져요", "0이 돼요"],
            answer: 2,
            hints: ["30~40 계급의 도수는 그대로지만, 도수의 총합은 어떻게 되었나요?"],
            explain: "도수의 총합이 25명에서 30명이 되니 30~40 계급의 상대도수는 $\\frac{8}{30} \\approx 0.27$로 작아져요. 상대도수는 **전체에 대한 비율**이라서 한 계급이 늘면 나머지 계급의 몫은 줄어요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "상대도수의 총합은 **항상 1**이에요. 각 계급이 전체에서 차지하는 비율을 다 모으면 전체 그 자체가 되니까요. 도수의 총합이 25명이든 200명이든 똑같아요.",
        },
        {
          type: "callout",
          tone: "warn",
          md: "상대도수를 반올림해서 쓰면 합이 0.99나 1.01이 되기도 해요. 계산이 틀린 게 아니라 반올림 때문이에요. 원래 값의 합은 정확히 1이에요.",
        },
      ],
    },
    {
      id: "graph",
      title: "상대도수의 분포를 나타낸 그래프",
      blocks: [
        {
          type: "widget",
          widget: "RelativeFrequencyCompare",
          params: { view: "relative" },
          caption: "세로축을 '도수'와 '상대도수'로 번갈아 바꿔 보세요. 상대도수로 보면 청록 실선(우리 반)은 어느 계급에서 분홍 점선(1학년 전체)보다 위에 있나요?",
        },
        {
          type: "text",
          md: `세로축을 상대도수로 바꾸니 납작하던 청록 실선이 일어나서 분홍 점선과 나란히 견줄 수 있게 됐어요. 이렇게 상대도수로 그린 히스토그램이나 도수분포다각형 모양의 그래프를 **상대도수의 분포를 나타낸 그래프**라고 해요.

도수의 총합이 다른 두 집단도 이 그래프로는 **한 그림에 겹쳐** 모양을 견줄 수 있어요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "등교 시간이 **40분 이상**인 학생의 비율이 더 높은 쪽은 어디일까요? 표의 상대도수를 더해 보세요.",
            choices: ["우리 반", "1학년 전체", "똑같아요"],
            answer: 1,
            hints: ["40 이상 50 미만, 50 이상 60 미만 두 계급의 상대도수를 더해요.", "우리 반은 $0.20 + 0.12$, 1학년 전체는 $0.20 + 0.13$이에요."],
            explain: "우리 반은 $0.20 + 0.12 = 0.32$, 1학년 전체는 $0.20 + 0.13 = 0.33$이에요. 1학년 전체가 아주 조금 더 높아요. 도수로는 8명과 66명이라 큰 차이처럼 보였지만, 비율로는 거의 같아요.",
          },
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "1학년 전체 200명 가운데 상대도수가 **0.15**인 계급의 도수는 몇 명일까요?",
            answer: 30,
            unit: "명",
            hints: ["상대도수 = 도수 ÷ 도수의 총합이니, 도수 = 도수의 총합 × 상대도수예요."],
            explain: "$200 \\times 0.15 = 30$(명)이에요. 표의 10~20 계급이 바로 30명이에요.",
          },
        },
      ],
    },
    {
      id: "same-shape",
      title: "모양이 똑같은 분포 만들기",
      blocks: [
        {
          type: "check",
          key: "same-shape.1",
          question: {
            kind: "puzzle",
            prompt: "1학년 전체(200명)의 도수는 20, 50, 60, 40, 30명이에요. 우리 반의 도수를 바꿔서 **모든 계급의 상대도수가 1학년 전체와 같아지게** 만들어 보세요.",
            widget: "RelativeFrequencyCompare",
            params: { a: { freqs: [3, 5, 7, 3, 2], editable: true }, b: { freqs: [20, 50, 60, 40, 30] }, view: "relative" },
            goal: sameShape,
            hints: [
              "1학년 전체의 상대도수는 0.10, 0.25, 0.30, 0.20, 0.15예요.",
              "우리 반이 20명이라면 각 계급은 $20 \\times 0.10$, $20 \\times 0.25$, …명이에요.",
              "20, 50, 60, 40, 30을 모두 같은 수로 나눠 작게 만들어 보세요.",
            ],
            explain:
              "1학년 전체의 도수를 10으로 나누면 2, 5, 6, 4, 3(합 20명)이에요. 상대도수가 $\\frac{2}{20} = \\frac{20}{200} = 0.1$처럼 모든 계급에서 같아요. 4, 10, 12, 8, 6(합 40명)처럼 두 배로 해도 돼요. 꺾은선 두 개가 딱 겹쳐요.",
          },
        },
        {
          type: "text",
          md: "두 꺾은선이 완전히 겹쳤어요. 상대도수가 모든 계급에서 같으면, 인원이 달라도 두 집단의 분포는 **모양이 똑같아요.**",
        },
        {
          type: "callout",
          tone: "idea",
          md: "상대도수의 분포가 같다는 건 **도수가 모두 같은 비율로 커지거나 작아졌다**는 뜻이에요. 6학년 때 배운 '비율이 같은 비'와 같은 생각이에요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-where-use",
      question: "상대도수는 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "크기가 다른 집단을 견줄 때마다 써요. 학교마다 학생 수가 다르고, 지역마다 사람 수가 다르니까요. '찬성이 몇 명'보다 '찬성이 몇 %'를 말하는 여론 조사, 학급별 안경 쓴 학생의 비율 견주기처럼 뉴스와 조사 결과에서 늘 만나요.",
        },
      ],
    },
    {
      id: "why-not-count",
      question: "왜 도수로 비교하면 안 돼요? 8명보다 48명이 많은 건 맞잖아요.",
      answer: [
        {
          type: "text",
          md: "'몇 명이 더 많은가'를 묻는다면 도수로 비교하는 게 맞아요. 하지만 '어느 쪽이 그런 학생이 **많은 편**인가'는 전체 인원과 견준 정도를 묻는 거예요. 25명 중 8명과 200명 중 48명은 기준이 달라서, 같은 기준으로 맞춰야 견줄 수 있어요.",
        },
      ],
      children: [
        {
          id: "why-ratio-again",
          question: "그럼 상대도수는 결국 비율이에요?",
          answer: [
            {
              type: "text",
              md: "맞아요. 상대도수는 **도수의 총합을 기준량**으로, **그 계급의 도수를 비교하는 양**으로 하는 비율이에요. 6학년 때 레모네이드의 진하기를 비율로 견준 것과 똑같은 생각이에요.",
            },
          ],
          leadsTo: "e6-ratio",
        },
      ],
    },
    {
      id: "why-sum-one",
      question: "상대도수를 다 더하면 왜 꼭 1이에요?",
      answer: [
        {
          type: "text",
          md: "상대도수는 모두 같은 수(도수의 총합)로 나눈 분수예요. 분모가 같으니 더하면 분자끼리 더해지고, 분자의 합은 도수의 총합이에요.",
        },
        { type: "math", tex: "\\frac{3}{25} + \\frac{6}{25} + \\frac{8}{25} + \\frac{5}{25} + \\frac{3}{25} = \\frac{25}{25} = 1" },
      ],
      children: [
        {
          id: "why-percent-100",
          question: "백분율로 나타내면 합이 100%겠네요?",
          answer: [
            {
              type: "text",
              md: "네! 상대도수에 100을 곱하면 백분율이니 합은 100%예요. 띠그래프나 원그래프에서 모든 항목의 백분율을 더하면 100%가 되는 것과 같은 이유예요.",
            },
          ],
          leadsTo: "e6-percent",
        },
      ],
    },
    {
      id: "why-same-rel",
      question: "상대도수가 같으면 도수도 같아요?",
      answer: [
        {
          type: "text",
          md: "아니에요. 상대도수 0.2는 25명 중에서는 5명, 200명 중에서는 40명이에요. 상대도수가 같다는 건 **전체에서 차지하는 비율이 같다**는 뜻이지, 사람 수가 같다는 뜻은 아니에요.",
        },
      ],
      children: [
        {
          id: "why-back-to-count",
          question: "상대도수만 알면 도수를 다시 구할 수 있어요?",
          answer: [
            {
              type: "text",
              md: "**도수의 총합도 알면** 구할 수 있어요. (도수) = (도수의 총합) × (상대도수)예요. 비율에 기준량을 곱하면 비교하는 양이 나오는 것과 같아요. 총합을 모르면 상대도수만으로는 몇 명인지 알 수 없어요.",
            },
          ],
          leadsTo: "e6-ratio",
        },
      ],
    },
    {
      id: "why-same-shape",
      question: "상대도수 그래프는 도수분포다각형이랑 모양이 똑같아요?",
      answer: [
        {
          type: "text",
          md: "한 집단만 보면 모양은 똑같아요. 모든 도수를 **같은 수**(도수의 총합)로 나눴으니 높이의 비율이 그대로이고, 세로축 눈금만 바뀌어요. 달라지는 건 두 집단을 겹칠 때예요. 두 집단의 높이가 같은 기준으로 맞춰져서 비로소 공평하게 겹쳐져요.",
        },
      ],
      children: [
        {
          id: "why-area-rel",
          question: "그럼 상대도수 그래프의 넓이는 어떻게 돼요?",
          answer: [
            {
              type: "text",
              md: "도수분포다각형의 넓이는 (계급의 크기) × (도수의 총합)이었어요. 상대도수의 총합은 1이니, 상대도수 그래프의 넓이는 **(계급의 크기) × 1 = 계급의 크기**예요. 계급의 크기가 같으면 인원과 상관없이 넓이가 똑같아요.",
            },
          ],
          leadsTo: "m1-histogram",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "rel-basic",
      title: "상대도수 구하기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "도수의 총합이 40인 도수분포표에서 어떤 계급의 도수가 10이에요. 이 계급의 상대도수를 구해 보세요.",
        answer: 0.25,
        hints: ["도수 ÷ 도수의 총합"],
        explain: "$\\frac{10}{40} = \\frac{1}{4} = 0.25$예요.",
      },
    },
    {
      id: "rel-sum",
      title: "상대도수의 합",
      level: 1,
      question: {
        kind: "choice",
        prompt: "도수의 총합이 37인 도수분포표에서 모든 계급의 상대도수를 더하면 얼마일까요?",
        choices: ["37", "100", "1", "계급의 개수에 따라 달라요"],
        answer: 2,
        hints: ["상대도수는 모두 같은 수로 나눈 분수예요."],
        explain: "도수의 총합이 얼마든 상대도수의 총합은 $\\frac{37}{37} = 1$이에요.",
      },
    },
    {
      id: "count-from-rel",
      title: "몇 명일까요?",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "어느 동아리 50명의 자료에서 상대도수가 0.32인 계급이 있어요. 이 계급의 도수는 몇 명일까요?",
        answer: 16,
        unit: "명",
        hints: ["(도수) = (도수의 총합) × (상대도수)"],
        explain: "$50 \\times 0.32 = 16$(명)이에요.",
      },
    },
    {
      id: "total-from-rel",
      title: "전체는 몇 명?",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "어떤 계급의 도수가 6이고 상대도수가 0.15예요. 도수의 총합은 얼마일까요?",
        answer: 40,
        hints: ["상대도수 = 도수 ÷ 도수의 총합이에요. 거꾸로 생각해 보세요.", "(도수의 총합) = (도수) ÷ (상대도수)"],
        explain: "$6 \\div 0.15 = 40$이에요. 확인: $\\frac{6}{40} = 0.15$예요.",
      },
    },
    {
      id: "which-higher",
      title: "어느 쪽이 많은 편?",
      level: 3,
      question: {
        kind: "choice",
        prompt: `방과 후에 한 시간 넘게 운동하는 학생이 (가) 30명인 반에서 12명, (나) 250명인 학년에서 90명이에요.
한 시간 넘게 운동하는 학생의 **비율이 더 높은** 쪽은 어디일까요?`,
        choices: ["(가)", "(나)", "똑같아요", "인원이 달라서 비교할 수 없어요"],
        answer: 0,
        hints: ["각각의 상대도수를 구해 봐요.", "$\\frac{12}{30}$와 $\\frac{90}{250}$을 소수로 바꿔 보세요."],
        explain: "(가)는 $\\frac{12}{30} = 0.4$, (나)는 $\\frac{90}{250} = 0.36$이에요. 도수는 (나)가 훨씬 크지만 비율은 (가)가 더 높아요. 인원이 달라도 상대도수로 바꾸면 비교할 수 있어요.",
      },
    },
    {
      id: "match-school",
      title: "1학년 전체와 같은 모양",
      level: 3,
      question: {
        kind: "puzzle",
        prompt: "1학년 전체 150명의 도수는 12, 30, 54, 36, 18명이에요. 우리 반의 도수를 바꿔서 **모든 계급의 상대도수가 1학년 전체와 같아지게** 만들어 보세요.",
        widget: "RelativeFrequencyCompare",
        params: { a: { freqs: [3, 6, 8, 5, 3], editable: true }, b: { freqs: [12, 30, 54, 36, 18] }, view: "relative" },
        goal: sameShape,
        hints: ["1학년 전체의 도수 다섯 개를 모두 나눌 수 있는 수를 찾아보세요.", "12, 30, 54, 36, 18의 최대공약수는 6이에요."],
        explain: "모두 6으로 나누면 2, 5, 9, 6, 3(합 25명)이에요. 상대도수가 차례로 0.08, 0.2, 0.36, 0.24, 0.12로 1학년 전체와 같아요. 우리 반도 25명이라, 처음 도수에서 네 계급을 한 명씩만 고치면 돼요.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [{ who: "junho", mood: "surprised" }, { who: "minseo", mood: "happy" }],
      lines: [
        { who: "junho", text: "띠 길이를 맞추니 30~40분 칸은 우리 반이 더 길잖아!" },
        { who: "minseo", text: "8명은 25명 중 0.32, 48명은 200명 중 0.24야." },
      ],
    },
    {
      scene: "classroom",
      actors: [{ who: "doyun", mood: "happy" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "doyun", text: "인원이 달라도 비율로 보면 공평하게 견줄 수 있구나." },
        { who: "pago", text: "도수를 도수의 총합으로 나눈 그 비율이 상대도수예요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "M1RelativeBands" },
    tex: "(\\text{상대도수}) = \\frac{(\\text{그 계급의 도수})}{(\\text{도수의 총합})}",
    line: "상대도수는 전체에서 차지하는 비율이라 인원이 달라도 견줄 수 있고, 합은 1이에요.",
  },
};

export default lesson;
