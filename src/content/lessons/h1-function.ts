/**
 * 함수와 일대일대응(고1, 공통수학2 함수).
 * 2022 개정: 대응으로서의 함수, 정의역·공역·치역, 서로 같은 함수, 일대일함수·일대일대응·항등함수·상수함수.
 * 위젯: FunctionMachineTester(중2 함수 기계 되짚기), SetMappingArrows(화살표로 대응 잇기), GraphPlotter(그래프로 판별)
 */
import type { Lesson } from "@/content/types";
import type { SetMappingArrowsState } from "@/widgets/SetMappingArrows";

const arrows = (s: unknown): SetMappingArrowsState | null =>
  s && typeof s === "object" && "pairs" in s && "isFunction" in s ? (s as SetMappingArrowsState) : null;

const lesson: Lesson = {
  conceptId: "h1-function",

  hook: {
    title: "사물함 배정표",
    md: `새 학기 첫날, 학생마다 사물함을 **하나씩** 정해 줘요. 한 학생에게 사물함이 두 개 적혀 있거나 하나도 없으면 배정표로 쓸 수 없어요. 반대로 두 학생이 한 사물함을 같이 쓰는 것은, 불편해도 배정표로는 말이 돼요.

중학교에서는 "$x$의 값이 정해지면 $y$의 값이 하나씩 정해지는 관계"를 함수라고 했어요. 아래 기계 두 대 가운데 어느 쪽이 함수였는지 떠올려 보세요. 이번에는 이 생각을 **집합과 화살표**로 다시 써 볼 거예요.`,
    widget: { widget: "FunctionMachineTester", params: { rules: [{ kind: "remainder", m: 3 }, { kind: "absolute" }], x: 1, xRange: [0, 6] } },
  },

  steps: [
    {
      id: "correspondence",
      title: "대응과 함수",
      blocks: [
        {
          type: "text",
          md: "집합 $X$의 원소에 집합 $Y$의 원소를 짝 지어 주는 것을 $X$에서 $Y$로의 **대응**이라고 해요. 아래에서 $X$의 원소를 누르고 $Y$의 원소를 눌러 화살표를 이어 보세요. 어떤 때 '함수예요'가 뜨나요?",
        },
        {
          type: "widget",
          widget: "SetMappingArrows",
          params: { xs: [1, 2, 3], ys: ["a", "b", "c", "d"], verdict: "function" },
          caption: "화살표 3개로 함수가 아닌 대응을 만들 수 있나요? 화살표 2개로 함수를 만들 수 있나요?",
        },
        {
          type: "callout",
          tone: "idea",
          title: "함수",
          md: "집합 $X$의 **각 원소에** 집합 $Y$의 원소가 **오직 하나씩** 대응할 때, 이 대응을 $X$에서 $Y$로의 **함수**라 하고 기호로 $f : X \\to Y$와 같이 나타내요. $X$의 원소 가운데 화살표가 없는 것도, 화살표가 둘인 것도 있으면 안 돼요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$X = \\{1, 2, 3\\}$, $Y = \\{a, b, c\\}$일 때, 다음 중 $X$에서 $Y$로의 함수인 대응은 무엇일까요?",
            choices: [
              "$1 \\to a$, $2 \\to b$",
              "$1 \\to a$, $1 \\to b$, $2 \\to c$, $3 \\to c$",
              "$1 \\to b$, $2 \\to b$, $3 \\to b$",
              "$1 \\to a$, $2 \\to b$, $2 \\to c$, $3 \\to a$",
            ],
            answer: 2,
            hints: ["$X$의 원소 1, 2, 3에서 나가는 화살표의 개수를 하나씩 세어 봐요."],
            explain: "세 번째 대응은 1, 2, 3에서 화살표가 하나씩 나가요. 모두 $b$로 가도 괜찮아요. 첫 번째는 3에서 나가는 화살표가 없고, 두 번째는 1에서, 네 번째는 2에서 화살표가 두 개 나가요.",
          },
        },
      ],
    },
    {
      id: "domain-range",
      title: "정의역, 공역, 치역",
      blocks: [
        {
          type: "text",
          md: "함수 $f : X \\to Y$에서 $X$를 **정의역**, $Y$를 **공역**이라고 해요. $x$에 대응하는 $Y$의 원소가 함숫값 $f(x)$이고, 함숫값 전체의 집합 $\\{f(x) \\mid x \\in X\\}$를 **치역**이라고 해요. 아래 함수에서 화살표를 옮기며 치역이 어떻게 달라지는지 보세요.",
        },
        {
          type: "widget",
          widget: "SetMappingArrows",
          params: { xs: [1, 2, 3, 4], ys: ["a", "b", "c", "d"], pairs: [[0, 0], [1, 0], [2, 2], [3, 3]], verdict: "function" },
          caption: "화살표를 받지 못한 Y의 원소가 있어도 함수인가요? 치역을 원소 하나짜리로 만들어 보세요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "치역은 공역의 **부분집합**이에요. 공역은 '화살표가 갈 수 있는 곳', 치역은 '실제로 화살표가 간 곳'이에요. 정의역이나 공역을 따로 말하지 않으면, 정의역은 함숫값이 정의되는 실수 전체의 집합으로, 공역은 실수 전체의 집합으로 생각해요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "정의역이 $X = \\{-1, 0, 1, 2\\}$인 함수 $f(x) = x^2$의 치역의 원소는 모두 몇 개일까요?",
            answer: 3,
            unit: "개",
            hints: ["네 원소의 함숫값을 하나씩 구해요.", "같은 값은 한 번만 세요."],
            explain: "$f(-1) = 1$, $f(0) = 0$, $f(1) = 1$, $f(2) = 4$예요. 치역은 $\\{0, 1, 4\\}$로 원소가 3개예요.",
          },
        },
        {
          type: "reveal",
          label: "더 알아보기: 서로 같은 함수",
          blocks: [
            {
              type: "text",
              md: "두 함수 $f$, $g$의 정의역과 공역이 각각 같고, 정의역의 모든 원소 $x$에서 $f(x) = g(x)$이면 두 함수는 **서로 같다**고 하고 $f = g$로 나타내요. 정의역이 $\\{-1, 0, 1\\}$이면 $f(x) = x$와 $g(x) = x^3$은 식이 달라도 서로 같은 함수예요. 세 원소에서 함숫값이 모두 같으니까요.",
            },
          ],
        },
      ],
    },
    {
      id: "one-to-one",
      title: "일대일함수와 일대일대응",
      blocks: [
        {
          type: "text",
          md: "사물함 이야기로 돌아가요. 두 학생이 한 사물함을 같이 쓰지 않게 배정하고 싶어요. 아래에서 화살표를 이으며 '일대일함수'와 '일대일대응'이 각각 언제 뜨는지 찾아보세요.",
        },
        {
          type: "widget",
          widget: "SetMappingArrows",
          params: { xs: [1, 2, 3], ys: ["a", "b", "c", "d"], pairs: [[0, 0], [1, 0], [2, 1]] },
          caption: "일대일함수로 바꿔 보세요. 이 두 집합으로 일대일대응도 만들 수 있나요?",
        },
        {
          type: "callout",
          tone: "idea",
          md: `함수 $f : X \\to Y$에서

- 정의역의 임의의 두 원소 $x_1$, $x_2$에 대하여 $x_1 \\neq x_2$이면 $f(x_1) \\neq f(x_2)$일 때, $f$를 **일대일함수**라고 해요.
- 일대일함수이고 **치역과 공역이 같을** 때, $f$를 **일대일대응**이라고 해요.`,
        },
        {
          type: "widget",
          widget: "SetMappingArrows",
          params: { xs: [1, 2, 3], ys: ["a", "b", "c"], pairs: [[0, 1], [1, 1], [2, 2]] },
          caption: "원소가 3개씩일 때, 일대일함수인데 일대일대응이 아닌 함수를 만들 수 있나요?",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$X = \\{1, 2, 3\\}$, $Y = \\{4, 5, 6, 7\\}$일 때, 함수 $f : X \\to Y$, $f(x) = x + 3$에 대한 설명으로 옳은 것은 무엇일까요?",
            choices: ["일대일함수도 일대일대응도 아니에요", "일대일함수이지만 일대일대응은 아니에요", "일대일대응이에요", "함수가 아니에요"],
            answer: 1,
            hints: ["함숫값 $f(1)$, $f(2)$, $f(3)$을 구해 치역을 써 봐요.", "치역과 공역 $Y$가 같은지 견줘 봐요."],
            explain: "$f(1) = 4$, $f(2) = 5$, $f(3) = 6$으로 모두 달라서 일대일함수예요. 그런데 치역 $\\{4, 5, 6\\}$이 공역 $\\{4, 5, 6, 7\\}$과 달라서 일대일대응은 아니에요.",
          },
        },
      ],
    },
    {
      id: "identity-constant",
      title: "항등함수와 상수함수",
      blocks: [
        {
          type: "text",
          md: "이번에는 정의역과 공역이 같은 집합이에요. 모든 원소를 **자기 자신**에게 보내 보세요. 그다음에는 모든 원소를 **한 원소**에 보내 보세요. 각각 이름이 떠요.",
        },
        {
          type: "widget",
          widget: "SetMappingArrows",
          params: { xs: [1, 2, 3], ys: [1, 2, 3], pairs: [[0, 1], [1, 2], [2, 0]] },
          caption: "항등함수는 일대일대응인가요? 상수함수는요?",
        },
        {
          type: "callout",
          tone: "idea",
          md: `- 정의역과 공역이 같고, 정의역의 각 원소 $x$에 그 자신 $x$가 대응하는 함수 $f(x) = x$를 **항등함수**라고 해요.
- 정의역의 모든 원소 $x$에 공역의 단 하나의 원소 $c$가 대응하는 함수 $f(x) = c$를 **상수함수**라고 해요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "집합 $X = \\{1, 2, 3\\}$에 대하여 $X$에서 $X$로의 상수함수는 모두 몇 개일까요?",
            answer: 3,
            unit: "개",
            hints: ["모든 원소가 가는 한 곳을 어디로 정할 수 있나요?"],
            explain: "모든 원소를 1로 보내는 함수, 2로 보내는 함수, 3으로 보내는 함수로 3개예요. 상수함수의 치역은 원소가 하나뿐이에요.",
          },
        },
      ],
    },
    {
      id: "graph-test",
      title: "그래프로 가려내기",
      blocks: [
        {
          type: "text",
          md: "정의역이 실수 전체이면 화살표를 다 그릴 수 없어요. 그 대신 순서쌍 $(x, f(x))$ 전체의 집합, 곧 **함수의 그래프**를 좌표평면에 그려요. 아래는 $y = ax^2$의 그래프예요. $y$축에 평행한 직선과 $x$축에 평행한 직선을 머릿속으로 그어 보세요.",
        },
        {
          type: "widget",
          widget: "GraphPlotter",
          params: { mode: "quadratic", a: 1, aRange: [-2, 2, 0.5], tableX: [-2, -1, 0, 1, 2] },
          caption: "표에서 x가 다른데 y가 같은 칸이 있나요? 그러면 일대일함수일까요?",
        },
        {
          type: "callout",
          tone: "idea",
          md: `- **함수의 그래프**는 $y$축에 평행한 직선 $x = a$($a$는 정의역의 원소)와 언제나 **한 점**에서 만나요.
- **일대일함수의 그래프**는 치역의 각 원소 $k$에 대하여 $x$축에 평행한 직선 $y = k$와도 **한 점**에서만 만나요.

$y = x^2$은 직선 $y = 1$과 두 점에서 만나니 일대일함수가 아니에요. $y = 2x + 1$은 일대일함수이고, 공역이 실수 전체이면 일대일대응이에요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "두 집합 $X = \\{x \\mid -1 \\le x \\le 3\\}$, $Y = \\{y \\mid 1 \\le y \\le 9\\}$에 대하여 함수 $f : X \\to Y$, $f(x) = ax + b$ $(a > 0)$가 일대일대응이에요. $a$의 값은 얼마일까요?",
            answer: 2,
            hints: ["$a > 0$이면 $x$가 커질 때 $f(x)$도 커져요. 정의역의 양 끝은 치역의 어느 끝으로 갈까요?", "$f(-1) = 1$, $f(3) = 9$를 연립해요."],
            explain: "일대일대응이려면 치역이 $Y$와 같아야 해요. $a > 0$이니 $f(-1) = 1$, $f(3) = 9$예요. $-a + b = 1$, $3a + b = 9$에서 $4a = 8$, $a = 2$, $b = 3$이에요.",
          },
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-codomain",
      question: "치역이 있는데 왜 공역을 따로 둬요?",
      answer: [
        {
          type: "text",
          md: "공역은 함수를 **정할 때 미리 정하는 무대**이고, 치역은 함숫값을 **다 구해 봐야 아는 결과**예요. $f(x) = x^2 - 4x + 7$의 함숫값이 실수라는 것은 바로 알지만, 치역이 $\\{y \\mid y \\ge 3\\}$이라는 것은 계산해야 알 수 있어요. 그래서 먼저 넉넉한 공역을 정해 두고 치역은 나중에 구해요.",
        },
      ],
      children: [
        {
          id: "why-codomain-matters",
          question: "공역이 달라지면 뭐가 달라져요?",
          answer: [
            {
              type: "text",
              md: "일대일대응인지가 달라져요. $f(x) = x + 3$을 $\\{1, 2, 3\\}$에서 $\\{4, 5, 6\\}$으로의 함수로 보면 일대일대응이에요. 공역을 $\\{4, 5, 6, 7\\}$로 잡으면 7이 남아서 일대일대응이 아니에요. 같은 식이라도 무대가 다르면 다른 함수예요.",
            },
          ],
          leadsTo: "h1-set",
        },
      ],
    },
    {
      id: "why-many-to-one",
      question: "서로 다른 x가 같은 y로 가도 왜 함수예요?",
      answer: [
        {
          type: "text",
          md: "함수의 조건은 **$X$ 쪽**만 봐요. $X$의 원소마다 갈 곳이 하나로 정해졌는지만 따져요. 두 학생이 한 사물함을 같이 써도 '누가 어느 사물함인지'는 분명해요. 곤란한 것은 한 학생의 사물함이 둘이거나 없을 때뿐이에요.",
        },
      ],
      children: [
        {
          id: "why-name-one-to-one",
          question: "그럼 같은 y로 가지 않는 함수는 왜 따로 이름을 붙여요?",
          answer: [
            {
              type: "text",
              md: "**거꾸로 되돌릴 수 있기** 때문이에요. 사물함마다 주인이 한 명씩이면, 사물함 번호만 보고 주인을 찾을 수 있어요. 두 명이 같이 쓰면 누구인지 하나로 정해지지 않아요. 일대일대응은 뒤에서 배울 역함수가 있기 위한 조건이에요.",
            },
          ],
          leadsTo: "m2-function-concept",
        },
      ],
    },
    {
      id: "why-two-names",
      question: "일대일함수와 일대일대응은 뭐가 달라요?",
      answer: [
        {
          type: "text",
          md: "일대일함수는 \"겹치지 않는다\"만 말해요. 일대일대응은 거기에 \"공역에 남는 원소가 없다\"까지 말해요. 학생 3명에게 사물함 4개를 겹치지 않게 주면 일대일함수이지만, 사물함 하나가 비니 일대일대응은 아니에요.",
        },
      ],
      children: [
        {
          id: "why-same-size",
          question: "두 집합의 원소의 개수가 같으면 어떻게 돼요?",
          answer: [
            {
              type: "text",
              md: "원소의 개수가 같은 유한집합 사이에서는 일대일함수이면 저절로 일대일대응이에요. 학생 3명이 사물함 3개를 겹치지 않게 쓰면 빈 사물함이 남을 수 없으니까요. 그래서 일대일대응이 있으면 두 유한집합의 원소의 개수가 같아요. 물건을 하나씩 짝 지어 세는 것이 바로 이 생각이에요.",
            },
          ],
          leadsTo: "h1-set",
        },
      ],
    },
    {
      id: "why-constant-is-function",
      question: "모든 x가 한 곳으로 가는 상수함수도 함수예요?",
      answer: [
        {
          type: "text",
          md: "네. $X$의 원소마다 갈 곳이 하나로 정해져 있으니 함수의 조건을 다 지켜요. 그래프로는 $x$축에 평행한 직선 $y = c$예요. 어느 $x$에서 세로로 선을 그어도 한 점에서 만나요.",
        },
      ],
      children: [
        {
          id: "why-vertical-line-not",
          question: "그럼 y축에 평행한 직선 x = 2는 왜 함수의 그래프가 아니에요?",
          answer: [
            {
              type: "text",
              md: "$x = 2$ 하나에 $y$의 값이 끝없이 많이 대응하기 때문이에요. 그리고 $x \\neq 2$인 곳에서는 대응하는 $y$가 없어요. 화살표로 말하면 원소 2에서만 화살표가 무수히 나가는 꼴이라 함수가 아니에요.",
            },
          ],
          leadsTo: "m2-linear-function-graph",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "pick-function",
      title: "함수인 대응 고르기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "$X = \\{-1, 0, 1\\}$, $Y = \\{0, 1, 2\\}$일 때, 다음 중 $X$에서 $Y$로의 함수가 **아닌** 것은 무엇일까요?",
        choices: ["$f(x) = x + 1$", "$f(x) = x^2$", "$f(x) = |x| + 1$", "$f(x) = 2x$"],
        answer: 3,
        hints: ["세 원소의 함숫값이 모두 $Y$ 안에 있는지 확인해요."],
        explain: "$f(x) = 2x$이면 $f(-1) = -2$인데 $-2$는 $Y$의 원소가 아니에요. $-1$에 대응하는 $Y$의 원소가 없으니 함수가 아니에요. 나머지는 함숫값이 차례로 $\\{0, 1, 2\\}$, $\\{1, 0, 1\\}$, $\\{2, 1, 2\\}$로 모두 $Y$ 안에 있어요.",
      },
    },
    {
      id: "range-sum",
      title: "치역 구하기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "정의역이 $X = \\{-2, -1, 0, 1, 2\\}$인 함수 $f(x) = |x| + 1$의 치역의 모든 원소의 합은 얼마일까요?",
        answer: 6,
        hints: ["함숫값을 모두 구한 뒤 같은 값은 한 번만 써요."],
        explain: "$f(\\pm 2) = 3$, $f(\\pm 1) = 2$, $f(0) = 1$이니 치역은 $\\{1, 2, 3\\}$이에요. 합은 $1 + 2 + 3 = 6$이에요.",
      },
    },
    {
      id: "injective-not-bijective",
      title: "겹치지 않지만 남는다",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "화살표를 이어 $X$에서 $Y$로의 **일대일함수**를 만들어 보세요. 단, $a$는 치역의 원소가 아니어야 해요.",
        widget: "SetMappingArrows",
        params: { xs: [1, 2, 3], ys: ["a", "b", "c", "d"] },
        goal: (s) => {
          const m = arrows(s);
          return !!m && m.oneToOne && !m.range.includes("a");
        },
        hints: ["$X$의 세 원소에서 화살표가 하나씩 나가야 해요.", "$a$를 뺀 $b$, $c$, $d$에 겹치지 않게 보내요."],
        explain: "1, 2, 3을 $b$, $c$, $d$에 하나씩 겹치지 않게 보내면 돼요. 서로 다른 원소의 함숫값이 다르니 일대일함수이고, 치역 $\\{b, c, d\\}$가 공역과 달라 일대일대응은 아니에요.",
      },
    },
    {
      id: "bijection-with-conditions",
      title: "조건에 맞는 일대일대응",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "$X = \\{1, 2, 3, 4\\}$에서 $X$로의 **일대일대응** $f$를 만들어 보세요. 조건: $f(1) = 3$, $f(3) = 1$이고 $f(2) \\neq 2$예요.",
        widget: "SetMappingArrows",
        params: { xs: [1, 2, 3, 4], ys: [1, 2, 3, 4], pairs: [[0, 0], [1, 1]] },
        goal: (s) => {
          const m = arrows(s);
          if (!m || !m.bijection) return false;
          const to = (i: number) => m.pairs.find((q) => q[0] === i)?.[1];
          return to(0) === 2 && to(2) === 0 && to(1) !== 1;
        },
        hints: ["처음에 이어져 있는 화살표는 다시 눌러 지울 수 있어요.", "1과 3이 쓰이고 나면 2와 4가 갈 수 있는 곳은 2와 4뿐이에요."],
        explain: "$f(1) = 3$, $f(3) = 1$이면 남은 함숫값은 2와 4예요. $f(2) \\neq 2$이니 $f(2) = 4$, $f(4) = 2$예요.",
      },
    },
    {
      id: "linear-bijection",
      title: "양 끝을 맞춰라",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "두 집합 $X = \\{x \\mid 0 \\le x \\le 2\\}$, $Y = \\{y \\mid -1 \\le y \\le 5\\}$에 대하여 함수 $f : X \\to Y$, $f(x) = ax + b$ $(a < 0)$가 일대일대응이에요. $a + b$의 값은 얼마일까요?",
        answer: 2,
        hints: ["$a < 0$이면 $x$가 커질 때 $f(x)$는 작아져요.", "$f(0) = 5$, $f(2) = -1$이에요."],
        explain: "$a < 0$이니 $f(0) = 5$, $f(2) = -1$이어야 치역이 $Y$와 같아요. $b = 5$, $2a + 5 = -1$에서 $a = -3$이에요. 따라서 $a + b = 2$예요.",
      },
    },
    {
      id: "count-bijections",
      title: "일대일대응 세기",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "집합 $X = \\{1, 2, 3, 4\\}$에 대하여 $X$에서 $X$로의 일대일대응 $f$ 가운데 $f(1) \\neq 1$인 것은 모두 몇 개일까요?",
        answer: 18,
        unit: "개",
        hints: ["먼저 일대일대응 전체의 개수를 구해요. 1이 갈 곳을 정하고, 2가 갈 곳을 정하고, …", "전체에서 $f(1) = 1$인 것의 개수를 빼요."],
        explain: "일대일대응은 1, 2, 3, 4를 겹치지 않게 보내는 것이니 $4 \\times 3 \\times 2 \\times 1 = 24$개예요. $f(1) = 1$이면 나머지 2, 3, 4를 $\\{2, 3, 4\\}$에 겹치지 않게 보내니 $3 \\times 2 \\times 1 = 6$개예요. 따라서 $24 - 6 = 18$개예요.",
      },
    },
  ],
};

export default lesson;
