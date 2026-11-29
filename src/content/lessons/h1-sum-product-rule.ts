/**
 * 합의 법칙과 곱의 법칙 — 공통수학1 경우의 수의 첫 개념.
 * 중2에서 센 경우의 수(m2-counting)를 두 법칙으로 정리한다: 합의 법칙 → 곱의 법칙 → 약수의 개수 → 두 법칙을 함께.
 * 위젯: CaseTreeBuilder(수형도), SampleSpaceGrid(두 주사위 표), PrimePowerDivisorTable(약수 표) — 모두 기존 위젯 재사용
 */
import type { Lesson } from "@/content/types";
import type { CaseTreeState } from "@/widgets/CaseTreeBuilder";
import type { SampleSpaceGridState } from "@/widgets/SampleSpaceGrid";
import type { PrimePowerDivisorTableState } from "@/widgets/PrimePowerDivisorTable";

const tree = (s: unknown): CaseTreeState | null =>
  s && typeof s === "object" && "leaves" in s && "counts" in s ? (s as CaseTreeState) : null;
const grid = (s: unknown): SampleSpaceGridState | null =>
  s && typeof s === "object" && "a" in s && "b" in s && "total" in s ? (s as SampleSpaceGridState) : null;
const table = (s: unknown): PrimePowerDivisorTableState | null =>
  s && typeof s === "object" && "count" in s && "n" in s ? (s as PrimePowerDivisorTableState) : null;

/** 주사위 A의 눈 x, 주사위 B의 눈 y가 조건에 맞는 칸 번호(행×6+열) */
const diceCells = (pred: (x: number, y: number) => boolean) => {
  const out: number[] = [];
  for (let x = 1; x <= 6; x++) for (let y = 1; y <= 6; y++) if (pred(x, y)) out.push((x - 1) * 6 + (y - 1));
  return out;
};
const sameSet = (got: number[], want: number[]) => got.length === want.length && want.every((i) => got.includes(i));

const LUNCH = [
  { name: "삼각김밥", options: ["참치", "불고기", "김치", "전주"] },
  { name: "컵라면", options: ["매운맛", "순한맛", "짜장"] },
  { name: "음료", options: ["물", "주스"] },
];

const lesson: Lesson = {
  conceptId: "h1-sum-product-rule",

  hook: {
    title: "편의점 점심, 몇 가지로 고를 수 있을까?",
    md: `편의점에 삼각김밥이 4종류, 컵라면이 3종류, 음료가 2종류 있어요. 돈이 모자라 **하나만** 살 때와, 세 가지를 **하나씩 모두** 살 때 고르는 방법의 수는 얼마나 다를까요?

중학교에서는 이런 것을 하나하나 세었어요. 이제 두 가지 법칙으로 정리해요. 먼저 짐작해 보고, 아래에서 단계를 하나씩 펼쳐 보세요.`,
    widget: { widget: "CaseTreeBuilder", params: { stages: LUNCH, depth: 0 } },
  },

  steps: [
    {
      id: "sum-rule",
      title: "합의 법칙: 동시에 일어나지 않으면 더해요",
      blocks: [
        {
          type: "text",
          md: "서로 다른 주사위 두 개를 던질 때, 두 눈의 수의 합이 **5의 배수**인 경우를 세어 볼게요. 합은 2부터 12까지이니 5의 배수는 5와 10뿐이에요. 합이 5인 사건과 합이 10인 사건은 **동시에 일어나지 않아요**.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "**합이 5**인 칸을 모두 분홍으로, **합이 10**인 칸을 모두 파랑으로 칠해 보세요. '칠할 사건'을 바꿔 가며 칠해요.",
            widget: "SampleSpaceGrid",
            params: {
              events: 2,
              eventNames: ["합이 5", "합이 10"],
              cellLabel: "sum",
              labelChoices: ["pair", "sum"],
              showProbability: false,
              headerSelect: false,
            },
            goal: (s) => {
              const g = grid(s);
              return !!g && sameSet(g.a, diceCells((x, y) => x + y === 5)) && sameSet(g.b, diceCells((x, y) => x + y === 10));
            },
            hints: ["칸에 적힌 합을 보고 5인 칸을 먼저 찾아요. 비스듬한 한 줄로 늘어서 있어요.", "합이 10이 되려면 두 눈이 모두 4 이상이어야 해요."],
            explain:
              "합이 5인 경우는 (1, 4), (2, 3), (3, 2), (4, 1)의 4가지, 합이 10인 경우는 (4, 6), (5, 5), (6, 4)의 3가지예요. 겹치는 칸이 없으니 합이 5의 배수인 경우의 수는 $4 + 3 = 7$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "합의 법칙",
          md: "두 사건 $A$, $B$가 **동시에 일어나지 않을 때**, 사건 $A$와 사건 $B$가 일어나는 경우의 수가 각각 $m$, $n$이면\n사건 $A$ **또는** 사건 $B$가 일어나는 경우의 수는 $m + n$이에요.\n셋 이상의 사건에서도 어느 둘도 동시에 일어나지 않으면 똑같이 더해요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "자연수 $x$, $y$에 대하여 $x + y \\le 4$를 만족시키는 순서쌍 $(x, y)$의 개수를 구해 보세요.",
            answer: 6,
            unit: "개",
            hints: ["$x + y$의 값이 될 수 있는 것은 2, 3, 4예요. 값마다 따로 세어요.", "$x + y = 4$이면 $(1, 3)$, $(2, 2)$, $(3, 1)$이에요."],
            explain: "$x + y = 2$인 것은 1개, $x + y = 3$인 것은 2개, $x + y = 4$인 것은 3개예요. 세 경우는 동시에 일어나지 않으니 $1 + 2 + 3 = 6$개예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "겹치는 경우가 있으면 그냥 더하면 안 돼요. 1부터 20까지의 자연수 중 2의 배수는 10개, 3의 배수는 6개예요. 하지만 6, 12, 18은 양쪽에 다 들어 있어요. '2의 배수 또는 3의 배수'는 $10 + 6 - 3 = 13$개예요.",
        },
      ],
    },
    {
      id: "product-rule",
      title: "곱의 법칙: 잇달아 일어나면 곱해요",
      blocks: [
        {
          type: "text",
          md: "삼각김밥을 고르고, **그 각각에 대하여** 컵라면을 고르고, 또 음료를 골라요. 가짓수를 바꿔 가며 가지 끝이 몇 개가 되는지 보세요.",
        },
        {
          type: "widget",
          widget: "CaseTreeBuilder",
          params: { stages: LUNCH, counts: [3, 2, 2], editable: true, depth: 2 },
          caption: "삼각김밥을 한 종류 늘리면 가지 끝은 몇 개 늘어나나요? 음료를 한 종류 늘리면요?",
        },
        {
          type: "callout",
          tone: "idea",
          title: "곱의 법칙",
          md: "사건 $A$가 일어나는 경우의 수가 $m$이고, **그 각각에 대하여** 사건 $B$가 일어나는 경우의 수가 $n$일 때,\n두 사건 $A$, $B$가 **잇달아**(동시에) 일어나는 경우의 수는 $m \\times n$이에요.\n셋 이상의 사건이 잇달아 일어날 때도 똑같이 곱해요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$(a + b)(x + y + z)$를 전개하면 항은 모두 몇 개일까요?",
            answer: 6,
            unit: "개",
            hints: ["전개식의 항 하나는 앞 괄호에서 하나, 뒤 괄호에서 하나를 골라 곱한 것이에요.", "$a$를 고르면 $ax$, $ay$, $az$가 생겨요."],
            explain: "앞 괄호에서 고르는 방법 2가지 각각에 대하여 뒤 괄호에서 고르는 방법이 3가지예요. 곱한 결과가 모두 달라 동류항이 없으니 항은 $2 \\times 3 = 6$개예요.",
          },
        },
        {
          type: "callout",
          tone: "story",
          title: "편의점의 답",
          md: "하나만 사는 방법은 합의 법칙으로 $4 + 3 + 2 = 9$가지예요. 하나씩 모두 사는 방법은 곱의 법칙으로 $4 \\times 3 \\times 2 = 24$가지예요.",
        },
      ],
    },
    {
      id: "divisor-count",
      title: "약수의 개수도 곱의 법칙",
      blocks: [
        {
          type: "text",
          md: "$72 = 2^3 \\times 3^2$의 약수는 $2^a \\times 3^b$ 꼴이에요. $2$의 지수 $a$를 0, 1, 2, 3 중에서 고르고, 그 각각에 대하여 $3$의 지수 $b$를 0, 1, 2 중에서 골라요. 표의 칸 하나가 약수 하나예요.",
        },
        {
          type: "widget",
          widget: "PrimePowerDivisorTable",
          params: { a: 3, b: 2, maxExp: 4, lock: ["squares"] },
          caption: "지수를 바꾸면 표의 가로줄과 세로줄이 어떻게 달라지나요? 칸의 수는 무엇과 무엇의 곱인가요?",
        },
        {
          type: "callout",
          tone: "idea",
          md: "자연수 $N$이 $N = p^a \\times q^b$($p$, $q$는 서로 다른 소수)으로 소인수분해될 때, $N$의 약수의 개수는 $(a + 1)(b + 1)$이에요. 지수를 고르는 방법이 0부터 세어서 각각 $a + 1$가지, $b + 1$가지이기 때문이에요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "지수를 바꿔서 **약수가 정확히 10개**인 수를 만들어 보세요.",
            widget: "PrimePowerDivisorTable",
            params: { a: 2, b: 1, maxExp: 4, lock: ["squares"] },
            goal: (s) => {
              const t = table(s);
              return !!t && t.count === 10;
            },
            hints: ["표의 칸이 10개가 되어야 해요. 10은 어떤 두 수의 곱인가요?", "가로 2칸, 세로 5칸이면 돼요. 지수는 칸 수보다 1 작아요."],
            explain: "$10 = 5 \\times 2$이니 지수가 4와 1이면 돼요. $2^4 \\times 3 = 48$의 약수는 $(4 + 1)(1 + 1) = 10$개예요. $2 \\times 3^4 = 162$도 돼요.",
          },
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$108$의 약수의 개수를 구해 보세요.",
            answer: 12,
            unit: "개",
            hints: ["먼저 108을 소인수분해해요.", "$108 = 2^2 \\times 3^3$이에요."],
            explain: "$108 = 2^2 \\times 3^3$이니 약수의 개수는 $(2 + 1)(3 + 1) = 12$개예요.",
          },
        },
      ],
    },
    {
      id: "together",
      title: "두 법칙을 함께 쓰기",
      blocks: [
        {
          type: "text",
          md: "집에서 학교까지 가는 길이 3가지, 학교에서 도서관까지 가는 길이 2가지 있어요. 집에서 도서관으로 바로 가는 길도 2가지 있어요. 집에서 도서관까지 가는 방법은 몇 가지일까요?\n\n학교를 거치는 방법은 **잇달아** 고르니 $3 \\times 2 = 6$가지예요. 바로 가는 방법 2가지는 이것과 **동시에 일어나지 않으니** 더해요.",
        },
        { type: "math", tex: "3 \\times 2 + 2 = 8" },
        {
          type: "callout",
          tone: "idea",
          md: "하나의 결과를 만드는 데 **둘 다** 정해야 하면 곱하고, **경우를 나누어** 한쪽만 일어나면 더해요. 복잡한 문제는 먼저 겹치지 않게 경우를 나누고(합), 경우마다 단계를 따라 곱해요(곱).",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "100원짜리 동전 2개, 50원짜리 동전 1개, 10원짜리 동전 3개가 있어요. 이 동전의 일부 또는 전부를 써서 값을 치르는 방법은 모두 몇 가지일까요? (0원을 내는 것은 빼요.)",
            answer: 23,
            unit: "가지",
            hints: ["100원짜리를 내는 방법은 0개, 1개, 2개의 3가지예요.", "세 종류의 동전을 각각 몇 개 낼지 잇달아 정해요. 마지막에 하나도 내지 않는 경우를 빼요."],
            explain: "100원짜리는 0~2개의 3가지, 50원짜리는 0~1개의 2가지, 10원짜리는 0~3개의 4가지로 낼 수 있어요. $3 \\times 2 \\times 4 = 24$가지 중 하나도 내지 않는 1가지를 빼면 23가지예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "곱의 법칙은 앞에서 무엇을 골랐든 **다음 단계의 가짓수가 같을 때** 쓸 수 있어요. 가짓수가 달라지면 수형도를 그리거나 경우를 나누어 더해야 해요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-not-simultaneous",
      question: "합의 법칙에는 왜 '동시에 일어나지 않을 때'라는 조건이 붙어요?",
      answer: [
        {
          type: "text",
          md: "동시에 일어나는 경우가 있으면 그 경우를 **두 번 세게 되기** 때문이에요. 경우의 수는 빠짐없이, 그리고 겹치지 않게 세어야 해요. 두 사건이 겹치지 않을 때만 따로 센 것을 그대로 더할 수 있어요.",
        },
      ],
      children: [
        {
          id: "why-overlap-subtract",
          question: "그럼 겹칠 때는 어떻게 세요?",
          answer: [
            {
              type: "text",
              md: "더한 다음 **두 번 센 만큼 빼요**. 사건 $A$가 $m$가지, 사건 $B$가 $n$가지, 둘이 동시에 일어나는 경우가 $l$가지이면 $A$ 또는 $B$가 일어나는 경우의 수는 $m + n - l$이에요. 겹치는 것이 없으면 $l = 0$이라 합의 법칙이 돼요.",
            },
          ],
          leadsTo: "m2-counting",
        },
      ],
    },
    {
      id: "why-multiply",
      question: "잇달아 일어나면 왜 곱해요?",
      answer: [
        {
          type: "text",
          md: "곱셈은 **같은 크기의 묶음이 몇 개인지** 세는 계산이에요. 수형도에서 첫 단계의 가지 $m$개마다 다음 가지가 똑같이 $n$개씩 달려요. $n$개짜리 묶음이 $m$개이니 가지 끝은 $m \\times n$개예요.",
        },
      ],
      children: [
        {
          id: "why-uneven",
          question: "가지마다 다음 가짓수가 다르면 어떻게 해요?",
          answer: [
            {
              type: "text",
              md: "그때는 곱셈 한 번으로 셀 수 없어요. 가짓수가 같은 것끼리 **경우를 나누어** 각각 곱하고, 마지막에 합의 법칙으로 더해요. 예를 들어 세 자리 짝수를 셀 때 일의 자리가 0인 경우와 아닌 경우를 나누는 것이 그런 방법이에요.",
            },
          ],
          leadsTo: "m2-counting",
        },
      ],
    },
    {
      id: "why-plus-one",
      question: "약수의 개수는 왜 지수에 1을 더해서 곱해요?",
      answer: [
        {
          type: "text",
          md: "$2^3$의 약수는 $1, 2, 2^2, 2^3$의 4개예요. 지수를 0, 1, 2, 3 중에서 고르는 것이라 3가지가 아니라 **4가지**예요. 1을 더하는 것은 지수 0, 곧 그 소인수를 하나도 쓰지 않는 경우를 세는 거예요.",
        },
      ],
      children: [
        {
          id: "why-divisor-form",
          question: "약수가 꼭 2^a × 3^b 꼴이어야 하는 이유는요?",
          answer: [
            {
              type: "text",
              md: "어떤 수의 약수는 그 수의 소인수만 가질 수 있고, 각 소인수를 원래 수보다 더 많이 가질 수도 없어요. 그래서 $2^3 \\times 3^2$의 약수는 2를 0~3번, 3을 0~2번 곱한 수뿐이에요. 소인수분해가 한 가지로만 된다는 사실이 그 바탕이에요.",
            },
          ],
          leadsTo: "m1-prime-factorization",
        },
      ],
    },
    {
      id: "why-which-rule",
      question: "더할지 곱할지 헷갈릴 때는 어떻게 구별해요?",
      answer: [
        {
          type: "text",
          md: "결과 **하나**를 떠올려 보세요. 그 결과에 두 가지가 **모두 들어 있으면** 곱해요(김밥 하나와 라면 하나). 둘 중 **한쪽만 들어 있으면** 더해요(김밥 하나 또는 라면 하나). '또는', '그리고'라는 낱말보다 결과의 모습을 보는 편이 틀리지 않아요.",
        },
      ],
      children: [
        {
          id: "why-or-but-multiply",
          question: "'동시에'는 꼭 같은 시각이라는 뜻이에요?",
          answer: [
            {
              type: "text",
              md: "아니에요. 두 사건이 **모두 일어난다**는 뜻이에요. 김밥을 먼저 고르고 한참 뒤에 라면을 골라도 곱의 법칙을 써요. 그래서 고등학교에서는 '잇달아 일어나는'이라는 말을 함께 써요.",
            },
          ],
        },
      ],
    },
  ],

  challenges: [
    {
      id: "to-busan",
      title: "부산 가는 방법",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "서울에서 부산까지 가는 교통편으로 기차가 5편, 고속버스가 4편, 비행기가 3편 있어요. 이 가운데 **한 편**을 골라 타고 가는 경우의 수를 구해 보세요.",
        answer: 12,
        unit: "가지",
        hints: ["기차를 타면서 동시에 버스를 탈 수는 없어요."],
        explain: "세 사건은 어느 둘도 동시에 일어나지 않으니 합의 법칙으로 $5 + 4 + 3 = 12$가지예요.",
      },
    },
    {
      id: "dice-and-coin",
      title: "주사위 둘과 동전 하나",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "서로 다른 주사위 두 개와 동전 한 개를 동시에 던질 때 일어나는 모든 경우의 수를 구해 보세요.",
        answer: 72,
        unit: "가지",
        hints: ["주사위 하나의 결과 각각에 대하여 다른 주사위의 결과가 6가지예요."],
        explain: "곱의 법칙으로 $6 \\times 6 \\times 2 = 72$가지예요.",
      },
    },
    {
      id: "divisors-360",
      title: "360의 약수",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$360$의 약수의 개수를 구해 보세요.",
        answer: 24,
        unit: "개",
        hints: ["$360 = 2^3 \\times 3^2 \\times 5$예요.", "소인수가 셋이어도 지수를 잇달아 고르는 것은 같아요."],
        explain: "$360 = 2^3 \\times 3^2 \\times 5$이니 2의 지수 4가지, 3의 지수 3가지, 5의 지수 2가지를 잇달아 골라요. $4 \\times 3 \\times 2 = 24$개예요.",
      },
    },
    {
      id: "smallest-twelve",
      title: "약수가 12개인 가장 작은 수",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "$2^a \\times 3^b$ 꼴의 수 가운데 약수가 **12개**인 것은 여러 개예요. 그중 **가장 작은 수**를 만들어 보세요.",
        widget: "PrimePowerDivisorTable",
        params: { a: 1, b: 1, maxExp: 5, lock: ["squares"] },
        goal: (s) => {
          const t = table(s);
          return !!t && t.count === 12 && t.n === 72;
        },
        hints: ["$(a + 1)(b + 1) = 12$가 되는 짝을 모두 찾아요. $12 = 6 \\times 2 = 4 \\times 3 = 3 \\times 4 = 2 \\times 6$이에요.", "수를 작게 하려면 큰 지수를 작은 소수 2에 주는 편이 좋아요. 하지만 너무 몰아주면 오히려 커져요."],
        explain: "지수의 짝은 $(5, 1)$, $(3, 2)$, $(2, 3)$, $(1, 5)$예요. 차례로 $96$, $72$, $108$, $486$이니 가장 작은 수는 $2^3 \\times 3^2 = 72$예요.",
      },
    },
    {
      id: "lunch-eighteen",
      title: "열여덟 가지 점심",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "편의점 사장님이 되어 보세요. 삼각김밥, 컵라면, 음료를 하나씩 고르는 방법이 **정확히 18가지**가 되게 종류의 수를 정해 보세요.",
        widget: "CaseTreeBuilder",
        params: { stages: LUNCH, counts: [2, 2, 1], editable: true, depthControl: false },
        goal: (s) => {
          const t = tree(s);
          return !!t && t.counts.length === 3 && t.leaves === 18;
        },
        hints: ["세 수를 곱해서 18이 되어야 해요.", "$18 = 3 \\times 3 \\times 2$예요. 음료는 2종류까지만 있어요."],
        explain: "경우의 수는 (삼각김밥) × (컵라면) × (음료)예요. 삼각김밥 3종류, 컵라면 3종류, 음료 2종류이면 $3 \\times 3 \\times 2 = 18$가지예요.",
      },
    },
    {
      id: "equation-triples",
      title: "방정식의 자연수 해",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "자연수 $x$, $y$, $z$에 대하여 방정식 $x + 2y + 3z = 10$을 만족시키는 순서쌍 $(x, y, z)$의 개수를 구해 보세요.",
        answer: 4,
        unit: "개",
        hints: ["계수가 가장 큰 $z$의 값에 따라 경우를 나누어요.", "$z = 1$이면 $x + 2y = 7$이에요. $y$를 1부터 차례로 넣어 보세요."],
        explain: "$z = 1$이면 $x + 2y = 7$이고 $(x, y)$는 $(5, 1)$, $(3, 2)$, $(1, 3)$의 3개예요. $z = 2$이면 $x + 2y = 4$이고 $(2, 1)$의 1개예요. $z = 3$이면 $x + 2y = 1$이라 자연수 해가 없어요. 합의 법칙으로 $3 + 1 = 4$개예요.",
      },
    },
  ],
};

export default lesson;
