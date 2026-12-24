/**
 * 최대공약수와 최소공배수(중1). 타일 깔기(빈틈없이 덮는 가장 큰 정사각형)와 버스 시간표(다시 함께 떠나는 때)로 뜻을 먼저 만진다.
 * 그다음 레슨 내내 쓰는 그림은 소인수 구슬 벤 다이어그램: 보라 원 = 첫째 수(가 버스와 같은 색), 파란 원 = 둘째 수(나 버스와 같은 색).
 * 양쪽에 똑같이 있는 구슬을 가운데로 모으면 가운데의 곱이 최대공약수, 구슬을 모두(가운데는 한 번만) 곱하면 최소공배수.
 */
import type { Lesson } from "@/content/types";
import type { GcdSquareTilerState } from "@/widgets/GcdSquareTiler";
import type { PrimeFactorVennState } from "@/widgets/PrimeFactorVenn";

const tiler = (s: unknown): GcdSquareTilerState | null =>
  s && typeof s === "object" && "fits" in s && "s" in s ? (s as GcdSquareTilerState) : null;
const venn = (s: unknown): PrimeFactorVennState | null =>
  s && typeof s === "object" && "middle" in s && "complete" in s ? (s as PrimeFactorVennState) : null;

const lesson: Lesson = {
  conceptId: "m1-gcd-lcm",

  hook: {
    title: "다시 함께 떠나는 버스",
    comic: [
      {
        scene: "street",
        narration: "버스 정류장",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "junho", mood: "surprised" }],
        prop: { item: "bus", count: 2, label: "가 버스 · 나 버스" },
        lines: [
          { who: "doyun", text: "가\u00a0버스는 6분마다, 나\u00a0버스는 8분마다 떠나." },
          { who: "junho", text: "어, 방금 둘이 같이 출발했어!" },
        ],
      },
      {
        scene: "street",
        actors: [{ who: "minseo", mood: "happy", pose: "point" }, { who: "junho", mood: "worried" }],
        lines: [
          { who: "minseo", text: "$6 \\times 8 = 48$이니까 48분 뒤에 다시 함께 떠나." },
          { who: "junho", text: "그 전엔 한 번도 안 만난다고? 너무 긴데." },
        ],
      },
      {
        scene: "street",
        actors: [{ who: "minseo", mood: "thinking", pose: "think" }, { who: "pago", pose: "peek", mood: "neutral" }],
        lines: [{ who: "pago", text: "두 버스가 다시 함께 떠나는 건 정말 48분 뒤일까요?" }],
      },
    ],
    md: "아래 시간표에서 두 버스가 다시 함께 떠나는 때를 찾아보세요. 간격을 바꿔 가며 짐작해 봐도 좋아요.",
    widget: { widget: "LcmBusTimeline", params: { a: 6, b: 8, span: 60 } },
  },

  steps: [
    {
      id: "common-divisor",
      title: "공약수와 최대공약수",
      blocks: [
        {
          type: "text",
          md: "가로 24cm, 세로 18cm인 바닥에 정사각형 타일을 **빈틈없이** 깔려고 해요. 타일 한 변이 몇 cm일 때 딱 맞을까요?",
        },
        {
          type: "widget",
          widget: "GcdSquareTiler",
          params: { W: 24, H: 18, s: 4 },
          caption: "딱 맞는 크기를 모두 찾아보세요. 가장 큰 것은 몇 cm인가요?",
        },
        {
          type: "text",
          md: `타일 한 변은 24도, 18도 나누어떨어지게 해야 해요. 이렇게 두 수의 **공통인 약수**를 **공약수**라고 하고, 공약수 가운데 가장 큰 수를 **최대공약수**라고 해요.

24와 18의 공약수는 1, 2, 3, 6이고 최대공약수는 6이에요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "12와 30의 공약수는 모두 몇 개일까요?",
            answer: 4,
            unit: "개",
            hints: ["12의 약수와 30의 약수를 각각 써 보세요.", "12의 약수: 1, 2, 3, 4, 6, 12"],
            explain: "30의 약수는 1, 2, 3, 5, 6, 10, 15, 30이에요. 둘 다에 있는 1, 2, 3, 6으로 4개예요. 최대공약수는 6이고, 공약수는 모두 6의 약수예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "두 수의 **공약수는 최대공약수의 약수**예요. 24와 18의 공약수 1, 2, 3, 6은 모두 최대공약수 6의 약수예요.",
        },
      ],
    },
    {
      id: "gcd-by-primes",
      title: "소인수분해로 최대공약수 구하기",
      blocks: [
        {
          type: "text",
          md: "수가 커지면 약수를 다 쓰기 힘들어요. 이번엔 두 수를 소인수 구슬로 쪼개 놓았어요. **보라 원**은 12, **파란 원**은 18이에요. 양쪽에 똑같이 있는 구슬을 눌러 **가운데 겹친 곳**으로 모아 보세요.",
        },
        {
          type: "widget",
          widget: "PrimeFactorVenn",
          params: { A: 12, B: 18 },
          caption: "짝을 하나 모을 때마다 ‘가운데의 곱’이 어떻게 바뀌나요? 더 모을 짝이 없을 때 그 값은?",
        },
        {
          type: "math",
          tex: "\\begin{array}{rl} 12 &= 2^{2} \\times 3 \\\\ 18 &= 2 \\times 3^{2} \\\\ \\hline (\\text{최대공약수}) &= 2 \\times 3 = 6 \\end{array}",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$36 = 2^{2} \\times 3^{2}$과 $60 = 2^{2} \\times 3 \\times 5$의 최대공약수를 구해 보세요.",
            answer: 12,
            hints: ["두 수에 **공통인 소인수**는 무엇인가요?", "공통인 소인수마다 지수가 **작거나 같은 쪽**을 골라요."],
            explain: "공통인 소인수는 2와 3이에요. 2는 둘 다 $2^{2}$, 3은 $3^{2}$과 $3$ 가운데 작은 쪽인 $3$을 골라 $2^{2} \\times 3 = 12$예요. 5는 36에 없으니 넣지 않아요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "**최대공약수** = 공통인 소인수를 모두 곱한 것. 지수가 다르면 **작거나 같은 쪽**을 골라요.",
        },
      ],
    },
    {
      id: "coprime",
      title: "서로소",
      blocks: [
        {
          type: "widget",
          widget: "PrimeFactorVenn",
          params: { A: 8, B: 15 },
          caption: "8과 15는 가운데로 모을 짝이 있나요? 그때 ‘가운데의 곱’은 얼마예요?",
        },
        {
          type: "text",
          md: "보라 원의 구슬(2, 2, 2)과 파란 원의 구슬(3, 5)이 하나도 같지 않아요. 가운데가 텅 비어서 가운데의 곱, 곧 최대공약수가 **1**이에요. 이렇게 최대공약수가 1인 두 자연수를 **서로소**라고 해요. 두 수를 바꿔 서로소인 다른 짝도 찾아보세요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "다음 가운데 두 수가 **서로소**인 것은 어느 것일까요?",
            choices: ["9와 21", "14와 35", "8과 15", "12와 26"],
            answer: 2,
            hints: ["두 수를 동시에 나누는 1이 아닌 수가 있는지 찾아보세요.", "$8 = 2^{3}$, $15 = 3 \\times 5$"],
            explain: "9와 21은 3, 14와 35는 7, 12와 26은 2로 함께 나누어떨어져요. $8 = 2^{3}$과 $15 = 3 \\times 5$는 공통인 소인수가 없어 최대공약수가 1이니 서로소예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "서로소인 두 수가 꼭 소수일 필요는 없어요. 8과 15는 둘 다 합성수지만 서로소예요. 서로소는 **두 수 사이의 관계**를 말해요.",
        },
      ],
    },
    {
      id: "common-multiple",
      title: "공배수와 최소공배수",
      blocks: [
        {
          type: "text",
          md: "다시 버스로 돌아가요. **보라 점**은 가 버스가 떠나는 시각(6, 12, 18, …), **파란 점**은 나 버스가 떠나는 시각(8, 16, 24, …)이에요. 두 점이 위아래로 나란히 서는 **연한 주황 띠**가 함께 떠나는 때예요.",
        },
        {
          type: "widget",
          widget: "LcmBusTimeline",
          params: { a: 6, b: 8, span: 60 },
          caption: "연한 주황 띠는 몇 분마다 나오나요? 간격을 4분, 10분으로 바꿔 보세요.",
        },
        {
          type: "anim",
          anim: "M1LcmBusDepartures",
          caption: "두 버스가 처음 다시 함께 떠나는 때와 그다음 때를 보세요.",
        },
        {
          type: "check",
          key: "common-multiple.3",
          question: {
            kind: "numeric",
            prompt: "4의 배수와 10의 배수를 작은 것부터 차례로 늘어놓을 때, 처음으로 겹치는 수는 무엇일까요?",
            answer: 20,
            hints: ["4의 배수와 10의 배수를 차례로 써 보세요.", "시간표에서 간격을 4분, 10분으로 바꿔 확인해도 돼요."],
            explain: "4의 배수 4, 8, 12, 16, **20**, …와 10의 배수 10, **20**, …에서 처음 겹치는 수가 20이에요. 4와 10의 최소공배수는 20이에요. $4 \\times 10 = 40$보다 빨리 만나요.",
          },
        },
        {
          type: "text",
          md: "보라 점의 시각은 6의 배수, 파란 점의 시각은 8의 배수예요. 연한 주황 띠처럼 두 수의 공통인 배수를 **공배수**, 그 가운데 가장 작은 수(첫 연한 주황 띠)를 **최소공배수**라고 해요. 6과 8의 공배수는 24, 48, 72, …이고 최소공배수는 24예요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "두 수의 **공배수는 최소공배수의 배수**예요. 6과 8이 함께 출발하는 시각 24, 48, 72, …는 모두 24의 배수예요.",
        },
      ],
    },
    {
      id: "lcm-by-primes",
      title: "소인수분해로 최소공배수 구하기",
      blocks: [
        {
          type: "text",
          md: "이번엔 짝을 다 모은 뒤 **보라 원과 파란 원에 있는 구슬을 모두** 곱해 보세요. 가운데 겹친 곳의 구슬은 한 번만 세요.",
        },
        {
          type: "widget",
          widget: "PrimeFactorVenn",
          params: { A: 12, B: 18 },
          caption: "짝을 하나도 안 모았을 때와 다 모았을 때, ‘모두의 곱’은 어떻게 달라지나요?",
        },
        {
          type: "math",
          tex: "\\begin{array}{rl} 12 &= 2^{2} \\times 3 \\\\ 18 &= 2 \\times 3^{2} \\\\ \\hline (\\text{최소공배수}) &= 2^{2} \\times 3^{2} = 36 \\end{array}",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$36 = 2^{2} \\times 3^{2}$과 $60 = 2^{2} \\times 3 \\times 5$의 최소공배수를 구해 보세요.",
            answer: 180,
            hints: ["두 수에 나오는 소인수를 **모두** 써요.", "소인수마다 지수가 **크거나 같은 쪽**을 골라요."],
            explain: "소인수 2, 3, 5를 모두 쓰고 지수는 큰 쪽을 골라 $2^{2} \\times 3^{2} \\times 5 = 180$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "**최소공배수** = 공통인 소인수와 공통이 아닌 소인수를 모두 곱한 것. 지수가 다르면 **크거나 같은 쪽**을 골라요.",
        },
        {
          type: "callout",
          tone: "warn",
          md: "두 수를 그냥 곱하면 공배수이긴 하지만 최소공배수가 아닐 수 있어요. $12 \\times 18 = 216$은 공통인 구슬 $2 \\times 3$을 두 번 센 값이라 최소공배수 36의 6배예요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-min-exponent",
      question: "최대공약수는 왜 지수가 작은 쪽을 골라요?",
      answer: [
        {
          type: "text",
          md: "$12 = 2^{2} \\times 3$과 $18 = 2 \\times 3^{2}$을 볼게요. 공약수는 18을 나누어야 하는데 18에는 2가 **하나뿐**이에요. 그러니 공약수에는 2를 하나까지만 넣을 수 있어요. 3도 12에 하나뿐이니 하나까지예요. 두 수가 모두 가진 만큼, 곧 **적은 쪽만큼**만 쓸 수 있어요.",
        },
      ],
      children: [
        {
          id: "why-max-exponent",
          question: "그럼 최소공배수는 왜 큰 쪽이에요?",
          answer: [
            {
              type: "text",
              md: "공배수는 12로도 18로도 나누어떨어져야 해요. 12로 나누어떨어지려면 $2^{2}$이 들어 있어야 하고, 18로 나누어떨어지려면 $3^{2}$이 들어 있어야 해요. 둘 다 만족시키려면 **많은 쪽만큼** 넣어야 해요. 그보다 더 넣으면 공배수이긴 하지만 가장 작지는 않아요.",
            },
          ],
          leadsTo: "m1-prime-factorization",
        },
        {
          id: "why-divisor-of-gcd",
          question: "왜 공약수는 모두 최대공약수의 약수예요?",
          answer: [
            {
              type: "text",
              md: "공약수는 두 수가 **함께 가진 구슬**로만 만들 수 있어요. 그런데 함께 가진 구슬을 빠짐없이 다 모은 것이 최대공약수예요. 그러니 공약수는 최대공약수의 구슬 가운데 일부를 골라 곱한 것, 곧 최대공약수의 약수예요.",
            },
            { type: "widget", widget: "PrimeFactorVenn", params: { A: 24, B: 36 }, caption: "짝을 하나씩 모으며 가운데의 곱이 어떤 수들을 거치는지 보세요." },
          ],
        },
      ],
    },
    {
      id: "why-not-product",
      question: "두 수를 곱하면 최소공배수 아니에요?",
      answer: [
        {
          type: "text",
          md: "곱한 수는 **공배수**는 맞아요. 하지만 가장 작은 공배수가 아닐 수 있어요. $6 \\times 8 = 48$인데, 6과 8은 함께 가진 구슬 2가 있어서 48은 그 2를 두 번 센 값이에요. 2를 한 번만 세면 $48 \\div 2 = 24$, 이것이 최소공배수예요.",
        },
      ],
      children: [
        {
          id: "why-coprime-product",
          question: "그럼 곱이 바로 최소공배수일 때도 있어요?",
          answer: [
            {
              type: "text",
              md: "있어요. 두 수가 **서로소**일 때예요. 함께 가진 구슬이 없으니 두 번 세는 구슬도 없어요. 4와 9는 서로소라서 최소공배수가 $4 \\times 9 = 36$이에요.",
            },
          ],
        },
        {
          id: "why-gcd-times-lcm",
          question: "최대공약수와 최소공배수를 곱하면 무엇이 돼요?",
          answer: [
            {
              type: "text",
              md: `두 수의 곱과 같아요. 12와 18을 구슬로 보면 가운데(함께 가진 것)는 2, 3이고, 12만의 것은 2, 18만의 것은 3이에요.

- 12 × 18 = (2 × 3 × **2**) × (2 × 3 × **3**)
- 최대공약수 × 최소공배수 = (2 × 3) × (2 × 3 × **2** × **3**) = 6 × 36

양쪽 다 가운데 구슬 2, 3을 두 번, 12만의 구슬 2와 18만의 구슬 3을 한 번씩 곱했으니 값이 같아요. $6 \\times 36 = 216 = 12 \\times 18$`,
            },
          ],
        },
      ],
    },
    {
      id: "why-coprime-prime",
      question: "서로소면 둘 다 소수여야 해요?",
      answer: [
        {
          type: "text",
          md: "아니에요. 서로소는 '함께 나누어떨어지게 하는 수가 1뿐'이라는 **두 수 사이의 관계**예요. 8과 9는 둘 다 합성수지만 서로소예요. 반대로 3과 3은 둘 다 소수인데 최대공약수가 3이라서 서로소가 아니에요.",
        },
      ],
      children: [
        {
          id: "why-neighbors-coprime",
          question: "이웃한 두 자연수는 늘 서로소예요?",
          answer: [
            {
              type: "text",
              md: "네. 두 수를 함께 나누는 수가 있다면 두 수의 **차**도 나누어야 해요. 이웃한 두 자연수의 차는 1이니, 함께 나누는 수는 1뿐이에요. 그래서 8과 9, 14와 15처럼 이웃한 수는 늘 서로소예요.",
            },
          ],
          leadsTo: "e6-divisors-multiples",
        },
      ],
    },
    {
      id: "why-use",
      question: "최대공약수와 최소공배수는 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "무엇을 **남김없이 똑같이 나누거나**(최대공약수), 서로 다른 주기가 **다시 맞아떨어지는 때**를 찾을 때(최소공배수) 써요. 타일 깔기, 모둠 나누기, 톱니바퀴, 버스 시간표가 모두 그래요.",
        },
        {
          type: "callout",
          tone: "story",
          title: "13년, 17년마다 나타나는 매미",
          md: "북아메리카에는 땅속에서 **13년** 또는 **17년**을 지낸 뒤 한꺼번에 나오는 매미가 있어요. 한 가지 설명은 이래요. 천적이 예를 들어 4년마다 많아진다면, 12년 주기 매미는 매번 천적과 만나지만(12와 4의 최소공배수 12) 17년 주기 매미는 68년에 한 번 만나요(17과 4의 최소공배수 68). 주기가 소수이면 다른 주기와 잘 겹치지 않아요.",
        },
      ],
      children: [
        {
          id: "why-gears",
          question: "톱니바퀴에서는 어떻게 써요?",
          answer: [
            {
              type: "text",
              md: "톱니 12개짜리와 18개짜리 톱니바퀴가 맞물려 돌 때, 처음 맞물린 톱니끼리 다시 만나려면 톱니가 12와 18의 공배수만큼 지나가야 해요. 처음 다시 만나는 것은 최소공배수인 36개가 지나갔을 때, 곧 작은 바퀴가 3바퀴, 큰 바퀴가 2바퀴 돌았을 때예요.",
            },
          ],
          leadsTo: "e6-divisors-multiples",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "gcd-24-40",
      title: "최대공약수 구하기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "24와 40의 최대공약수를 구해 보세요.",
        answer: 8,
        hints: ["$24 = 2^{3} \\times 3$, $40 = 2^{3} \\times 5$", "공통인 소인수만 골라요."],
        explain: "공통인 소인수는 2이고, 지수는 둘 다 3이라 $2^{3} = 8$이에요.",
      },
    },
    {
      id: "lcm-6-15",
      title: "최소공배수 구하기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "6과 15의 최소공배수를 구해 보세요.",
        answer: 30,
        hints: ["$6 = 2 \\times 3$, $15 = 3 \\times 5$", "소인수를 모두 쓰되, 공통인 3은 한 번만 써요."],
        explain: "$2 \\times 3 \\times 5 = 30$이에요. $6 \\times 15 = 90$은 3을 두 번 센 값이에요.",
      },
    },
    {
      id: "biggest-tile",
      title: "가장 큰 공약수 찾기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "가로 48 cm, 세로 36 cm인 직사각형 바닥을 빈틈없이 채우는 정사각형 타일의 한 변의 길이(cm)는 48과 36의 공약수예요. 타일 한 변을 바꿔 가며 **가장 큰 공약수**를 찾아보세요.",
        widget: "GcdSquareTiler",
        params: { W: 48, H: 36, s: 4 },
        goal: (s) => {
          const t = tiler(s);
          return !!t && t.W === 48 && t.H === 36 && t.fits && t.s === 12;
        },
        hints: ["정사각형이 딱 맞으려면 한 변이 48과 36을 모두 나누어떨어지게 해야 해요.", "딱 맞는 크기 가운데 가장 큰 것은 48과 36의 무엇일까요?"],
        explain: "$48 = 2^{4} \\times 3$, $36 = 2^{2} \\times 3^{2}$의 최대공약수는 $2^{2} \\times 3 = 12$예요. 한 변이 12 cm이면 가로 4개, 세로 3개로 딱 맞아요. 12보다 큰 공약수는 없어요.",
      },
    },
    {
      id: "paper-squares",
      title: "최대공약수로 나눈 몫",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "84와 60을 두 수의 **최대공약수**로 각각 나누었어요. 이때 나온 두 몫을 곱하면 얼마일까요?",
        answer: 35,
        hints: ["먼저 84와 60을 소인수분해해서 최대공약수를 구해요.", "최대공약수로 나눈 두 몫은 더 이상 공통인 소인수가 없어요."],
        explain: "$84 = 2^{2} \\times 3 \\times 7$, $60 = 2^{2} \\times 3 \\times 5$의 최대공약수는 12예요. $84 \\div 12 = 7$, $60 \\div 12 = 5$이니 $7 \\times 5 = 35$예요. 공통인 소인수를 모두 덜어 냈으니 몫 7과 5는 서로소예요.",
      },
    },
    {
      id: "find-b",
      title: "오른쪽 수를 찾아라",
      level: 3,
      question: {
        kind: "puzzle",
        prompt: "왼쪽 수는 12예요. 두 수의 **최대공약수가 6, 최소공배수가 36**이 되도록 오른쪽 수를 바꾸고, 짝지을 구슬을 모두 가운데로 모아 확인해 보세요.",
        widget: "PrimeFactorVenn",
        params: { A: 12, B: 10, max: 100, lock: ["A"] },
        goal: (s) => {
          const v = venn(s);
          return !!v && v.A === 12 && v.gcd === 6 && v.lcm === 36 && v.complete;
        },
        hints: ["최대공약수가 6이면 오른쪽 수에는 2와 3이 꼭 들어 있어요.", "최소공배수 $36 = 2^{2} \\times 3^{2}$에서 $3^{2}$은 12에 없으니 오른쪽 수가 가져와야 해요. 그런데 2는 오른쪽 수에 몇 개까지 있어도 될까요?"],
        explain:
          "오른쪽 수에는 2와 3이 있어야 하고(최대공약수 6), $3^{2}$이 있어야 해요(최소공배수의 $3^{2}$). 그런데 2가 2개 있으면 최대공약수가 12가 되어 버려요. 그래서 오른쪽 수는 $2 \\times 3^{2} = 18$이에요. 확인: $6 \\times 36 = 216 = 12 \\times 18$",
      },
    },
    {
      id: "count-common-divisors",
      title: "공약수는 모두 몇 개",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "48과 72의 **공약수**는 모두 몇 개일까요?",
        answer: 8,
        unit: "개",
        hints: ["공약수를 하나씩 찾지 않아도 돼요. 공약수는 모두 최대공약수의 약수예요.", "최대공약수를 소인수분해하면 약수의 개수를 셀 수 있어요."],
        explain: "$48 = 2^{4} \\times 3$, $72 = 2^{3} \\times 3^{2}$의 최대공약수는 $2^{3} \\times 3 = 24$예요. 공약수는 24의 약수이고, 24의 약수는 1, 2, 3, 4, 6, 8, 12, 24로 $(3 + 1) \\times (1 + 1) = 8$개예요.",
      },
    },
  ],

  outro: [
    {
      scene: "street",
      actors: [{ who: "minseo", mood: "surprised" }, { who: "junho", mood: "happy", pose: "point" }],
      prop: { item: "clock", label: "24분 뒤" },
      lines: [
        { who: "minseo", text: "24분에 먼저 만나네. 48분은 두\u00a0번째였어." },
        { who: "junho", text: "6분씩\u00a04번, 8분씩\u00a03번! 어쩐지 길더라." },
      ],
    },
    {
      scene: "street",
      actors: [{ who: "doyun", mood: "happy" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "doyun", text: "그럼 공배수 가운데 가장 작은 걸 찾아야 했구나." },
        { who: "pago", text: "네, 그 24가 6과 8의 **최소공배수**예요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "M1LcmBusDepartures" },
    line: "공약수 중 가장 큰 수는 최대공약수, 공배수 중 가장 작은 수는 최소공배수예요.",
  },
};

export default lesson;
