/**
 * 선분의 내분점(고1, 공통수학2 평면좌표). 2022 개정은 내분만 다룬다(외분 없음).
 * 흐름: 수직선 위의 내분점 → 좌표평면(좌표마다 같은 비) → 중점 → 삼각형의 무게중심.
 * 위젯: SectionPointDivider(segment / triangle), TriangleMidCentroid(왜?)
 */
import type { Lesson } from "@/content/types";
import type { SectionPointDividerState } from "@/widgets/SectionPointDivider";

const div = (s: unknown): SectionPointDividerState | null => (s && typeof s === "object" && "p" in s && "m" in s && "hit" in s ? (s as SectionPointDividerState) : null);

const lesson: Lesson = {
  conceptId: "h1-section-point",

  hook: {
    title: "둘 사이 어디쯤에서 만날까요?",
    md: `두 친구가 각자 집 A, B에서 출발해 곧은 길 위에서 만나기로 했어요. 한 친구가 자전거를 타서 2배 빠르다면, 만나는 곳은 한가운데가 아니에요. A에서 잰 거리와 B에서 잰 거리의 비가 $2 : 1$인 곳이에요.

선분 AB 위의 점 P가 그런 곳이에요. 비 $m : n$을 바꾸고 두 끝점을 끌어 보세요. P의 좌표는 어떤 규칙으로 정해질까요?`,
    widget: { widget: "SectionPointDivider", params: { a: [-4, -2], b: [5, 4], m: 2, n: 1, showCoord: false } },
  },

  steps: [
    {
      id: "on-number-line",
      title: "수직선 위에서 나누기",
      blocks: [
        {
          type: "text",
          md: "먼저 $x$축 위의 선분이에요. $\\mathrm{A}(-5)$, $\\mathrm{B}(4)$이고 점 P가 선분 AB를 $m : n$으로 나눠요. $m$과 $n$을 바꾸며 P의 좌표 계산을 지켜보세요. $m$은 어느 점의 좌표에 곱해지나요?",
        },
        {
          type: "widget",
          widget: "SectionPointDivider",
          params: { a: [-5, 0], b: [4, 0], m: 2, n: 1, view: [-6, 6, -3, 3], lock: ["shadow"] },
          caption: "m을 키우면 P는 A와 B 가운데 어느 쪽으로 가까워지나요?",
        },
        {
          type: "callout",
          tone: "idea",
          title: "내분과 내분점",
          md: `선분 AB 위의 점 P에 대하여 $\\overline{\\mathrm{AP}} : \\overline{\\mathrm{PB}} = m : n$ ($m > 0$, $n > 0$)일 때, 점 P는 선분 AB를 $m : n$으로 **내분**한다고 하고, 점 P를 **내분점**이라고 해요.

수직선 위의 두 점 $\\mathrm{A}(x_1)$, $\\mathrm{B}(x_2)$를 이은 선분 AB를 $m : n$으로 내분하는 점 P의 좌표는 $\\frac{mx_2 + nx_1}{m + n}$이에요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "수직선 위의 두 점 $\\mathrm{A}(1)$, $\\mathrm{B}(7)$에 대하여 선분 AB를 $2 : 1$로 내분하는 점의 좌표는 얼마일까요?",
            answer: 5,
            hints: ["$m = 2$는 B의 좌표에, $n = 1$은 A의 좌표에 곱해요.", "$\\frac{2 \\times 7 + 1 \\times 1}{2 + 1}$을 계산해요."],
            explain: "$\\frac{2 \\times 7 + 1 \\times 1}{2 + 1} = \\frac{15}{3} = 5$예요. A에서 4, B에서 2만큼 떨어져 있어 $4 : 2 = 2 : 1$이 맞아요.",
          },
        },
      ],
    },
    {
      id: "on-plane",
      title: "좌표평면 위에서 나누기",
      blocks: [
        {
          type: "text",
          md: "비스듬한 선분은 어떨까요? 세 점 A, P, B에서 좌표축에 내린 **그림자**를 보세요. 선분이 $m : n$으로 나뉘면 $x$축 위의 그림자도, $y$축 위의 그림자도 똑같이 $m : n$으로 나뉘어요.",
        },
        {
          type: "widget",
          widget: "SectionPointDivider",
          params: { a: [-4, -2], b: [5, 4], m: 2, n: 1, shadow: true },
          caption: "끝점을 어디로 옮겨도 두 축 위의 그림자가 같은 비로 나뉘나요?",
        },
        {
          type: "callout",
          tone: "idea",
          title: "좌표평면 위의 내분점",
          md: `두 점 $\\mathrm{A}(x_1, y_1)$, $\\mathrm{B}(x_2, y_2)$를 이은 선분 AB를 $m : n$ ($m > 0$, $n > 0$)으로 내분하는 점 P의 좌표는

$\\left( \\frac{mx_2 + nx_1}{m + n},\\ \\frac{my_2 + ny_1}{m + n} \\right)$

이에요. $x$좌표와 $y$좌표를 따로, 같은 방법으로 구해요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "두 점 $\\mathrm{A}(-1, 2)$, $\\mathrm{B}(5, -4)$에 대하여 선분 AB를 $1 : 2$로 내분하는 점의 좌표는 무엇일까요?",
            choices: ["$(3, -2)$", "$(1, 0)$", "$(2, -1)$", "$(0, 1)$"],
            answer: 1,
            hints: ["$m = 1$은 B의 좌표에, $n = 2$는 A의 좌표에 곱해요.", "$x$좌표는 $\\frac{1 \\times 5 + 2 \\times (-1)}{1 + 2}$예요."],
            explain: "$x$좌표는 $\\frac{1 \\times 5 + 2 \\times (-1)}{3} = 1$, $y$좌표는 $\\frac{1 \\times (-4) + 2 \\times 2}{3} = 0$이에요. 답은 $(1, 0)$이에요. $(3, -2)$는 $2 : 1$로 내분하는 점이에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "$m$을 A의 좌표에 곱하는 실수가 가장 잦아요. $m : n$에서 $m$은 **A 쪽 선분 AP**의 몫이지만, 곱하는 좌표는 **반대쪽 B**예요. 비와 좌표를 엇갈려 곱한다고 기억해요. 또 $1 : 2$로 내분하는 점과 $2 : 1$로 내분하는 점은 서로 다른 점이에요.",
        },
      ],
    },
    {
      id: "midpoint",
      title: "한가운데: 중점",
      blocks: [
        {
          type: "text",
          md: "$m = n$이면 P는 선분의 한가운데, 곧 **중점**이에요. 공식에 $m = n = 1$을 넣으면 두 좌표를 더해 2로 나눈 값이 돼요.",
        },
        {
          type: "math",
          tex: "\\left( \\frac{x_1 + x_2}{2},\\ \\frac{y_1 + y_2}{2} \\right)",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "점 $\\mathrm{A}(-3, 4)$는 고정되어 있어요. 점 B를 옮겨 선분 AB의 중점 P가 과녁 $(1, 1)$에 오게 해 보세요.",
            widget: "SectionPointDivider",
            params: { a: [-3, 4], b: [3, 2], m: 1, n: 1, target: [1, 1], lock: ["a", "m", "n", "shadow"], showCoord: false },
            goal: (s) => {
              const g = div(s);
              return !!g && g.hit && g.m === g.n;
            },
            hints: ["A에서 과녁까지 간 만큼을 과녁에서 한 번 더 가면 B예요.", "B의 좌표를 $(x, y)$로 놓으면 $\\frac{-3 + x}{2} = 1$, $\\frac{4 + y}{2} = 1$이에요."],
            explain: "$\\frac{-3 + x}{2} = 1$에서 $x = 5$, $\\frac{4 + y}{2} = 1$에서 $y = -2$예요. B를 $(5, -2)$에 놓으면 중점이 $(1, 1)$이에요. A에서 과녁까지 오른쪽으로 4, 아래로 3 갔으니 같은 만큼 한 번 더 간 곳이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "중점의 좌표는 두 끝점의 좌표의 **평균**이에요. 중점과 한 끝점을 알면 다른 끝점도 거꾸로 구할 수 있어요.",
        },
      ],
    },
    {
      id: "centroid",
      title: "삼각형의 무게중심",
      blocks: [
        {
          type: "text",
          md: "중학교에서 삼각형의 무게중심 G는 중선을 꼭짓점으로부터 $2 : 1$로 나눈다고 배웠어요. 이제 이것을 좌표로 옮겨요. 변 BC의 중점 M을 구하고, 선분 AM을 $2 : 1$로 내분하면 G예요. 꼭짓점을 끌며 G의 좌표 계산을 보세요.",
        },
        {
          type: "widget",
          widget: "SectionPointDivider",
          params: { mode: "triangle", a: [-3, 5], b: [-4, -2], c: [4, 0] },
          caption: "G의 x좌표는 세 꼭짓점의 x좌표로 어떻게 계산되나요?",
        },
        {
          type: "reveal",
          label: "식으로 확인하기",
          blocks: [
            {
              type: "text",
              md: "변 BC의 중점 M의 $x$좌표는 $\\frac{x_2 + x_3}{2}$예요. 선분 AM을 $2 : 1$로 내분하는 점 G의 $x$좌표는 다음과 같아요. $y$좌표도 같은 방법으로 구해요.",
            },
            {
              type: "math",
              tex: "\\begin{gathered} \\frac{2 \\times \\frac{x_2 + x_3}{2} + 1 \\times x_1}{2 + 1} \\\\ = \\frac{x_1 + x_2 + x_3}{3} \\end{gathered}",
            },
          ],
        },
        {
          type: "callout",
          tone: "idea",
          title: "삼각형의 무게중심의 좌표",
          md: `세 점 $\\mathrm{A}(x_1, y_1)$, $\\mathrm{B}(x_2, y_2)$, $\\mathrm{C}(x_3, y_3)$을 꼭짓점으로 하는 삼각형 ABC의 무게중심 G의 좌표는

$\\left( \\frac{x_1 + x_2 + x_3}{3},\\ \\frac{y_1 + y_2 + y_3}{3} \\right)$

이에요. 세 꼭짓점의 좌표의 평균이에요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "세 점 $\\mathrm{A}(1, 5)$, $\\mathrm{B}(-2, -1)$, $\\mathrm{C}(7, 2)$를 꼭짓점으로 하는 삼각형 ABC의 무게중심의 좌표는 무엇일까요?",
            choices: ["$(3, 3)$", "$(2, 2)$", "$(6, 6)$", "$\\left(\\frac{5}{2}, \\frac{1}{2}\\right)$"],
            answer: 1,
            hints: ["세 $x$좌표의 합과 세 $y$좌표의 합을 각각 3으로 나눠요."],
            explain: "$x$좌표는 $\\frac{1 + (-2) + 7}{3} = 2$, $y$좌표는 $\\frac{5 + (-1) + 2}{3} = 2$예요. 무게중심은 $(2, 2)$예요.",
          },
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-cross",
      question: "왜 m을 A가 아니라 B의 좌표에 곱해요?",
      answer: [
        {
          type: "text",
          md: "$m$이 커지면 선분 AP가 길어져요. 그러면 P는 A에서 멀어지고 **B에 가까워져요**. P의 좌표가 B의 좌표를 더 많이 닮아야 하니, 큰 수 $m$이 B의 좌표에 붙어요. $m : n = 100 : 1$이면 P는 거의 B예요.",
        },
      ],
      children: [
        {
          id: "why-derive",
          question: "식으로는 어떻게 나와요?",
          answer: [
            {
              type: "text",
              md: "$x_1 < x_2$일 때 P의 좌표를 $x$라 하면 $\\overline{\\mathrm{AP}} = x - x_1$, $\\overline{\\mathrm{PB}} = x_2 - x$예요. $(x - x_1) : (x_2 - x) = m : n$이니 비례식의 성질에서 $n(x - x_1) = m(x_2 - x)$예요. 정리하면 $(m + n)x = mx_2 + nx_1$이에요. $x_1 > x_2$일 때도 같은 결과가 나와요.",
            },
          ],
          leadsTo: "e6-proportion",
        },
        {
          id: "why-distribution",
          question: "초등학교 때 배운 비례배분과 같은 거예요?",
          answer: [
            {
              type: "text",
              md: "네. A에서 B까지 가는 길 $x_2 - x_1$을 $m : n$으로 비례배분하면 앞부분은 전체의 $\\frac{m}{m + n}$이에요. 그래서 P의 좌표는 $x_1 + \\frac{m}{m + n}(x_2 - x_1)$이에요. 이것을 통분해 정리하면 $\\frac{mx_2 + nx_1}{m + n}$과 같아요.",
            },
          ],
          leadsTo: "e6-proportional-distribution",
        },
      ],
    },
    {
      id: "why-separate",
      question: "왜 x좌표와 y좌표를 따로 구해도 돼요?",
      answer: [
        {
          type: "text",
          md: "세 점 A, P, B에서 $x$축에 수선을 내리면 세 수선은 서로 평행해요. 평행선 사이에 낀 선분의 길이의 비는 같으니, $x$축 위의 그림자도 $m : n$으로 나뉘어요. $y$축에 대해서도 마찬가지예요. 그래서 수직선의 공식을 좌표마다 한 번씩 쓰면 돼요.",
        },
      ],
      leadsTo: "m2-parallel-line-ratio",
    },
    {
      id: "why-two-to-one",
      question: "무게중심은 왜 중선을 2 : 1로 나눠요?",
      answer: [
        {
          type: "text",
          md: "두 중선이 만나는 점과 두 변의 중점을 이으면 닮은 삼각형이 생기고, 닮음비가 $2 : 1$이에요. 삼각형의 모양을 바꿔도 이 비는 변하지 않아요. 꼭짓점을 끌어 확인해 보세요.",
        },
        { type: "widget", widget: "TriangleMidCentroid", params: { mode: "centroid", medians: 3 } },
      ],
      leadsTo: "m2-midpoint-centroid",
    },
    {
      id: "why-average",
      question: "중점과 무게중심은 왜 좌표의 '평균'이에요?",
      answer: [
        {
          type: "text",
          md: "중점은 두 끝점을 똑같은 무게로 섞은 자리이고, 무게중심은 세 꼭짓점을 똑같은 무게로 섞은 자리이기 때문이에요. 내분점은 무게가 다른 평균이에요. $2 : 1$로 내분하는 점은 B의 좌표를 2번, A의 좌표를 1번 더해 3으로 나눈 것이에요.",
        },
      ],
      children: [
        {
          id: "why-balance",
          question: "'무게'라는 말이 진짜 무게와 관계가 있어요?",
          answer: [
            {
              type: "callout",
              tone: "story",
              md: "있어요. 가벼운 막대의 A 쪽 끝에 1 kg, B 쪽 끝에 2 kg인 추를 달면 막대는 B에 더 가까운 곳에서 균형을 잡아요. 그 자리가 바로 선분 AB를 $2 : 1$로 내분하는 점이에요. 무거운 쪽으로 끌려간다고 생각하면 $m$이 B의 좌표에 붙는 것도 자연스러워요.",
            },
          ],
          leadsTo: "e6-average",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "line-section",
      title: "수직선 위의 내분점",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "수직선 위의 두 점 $\\mathrm{A}(-2)$, $\\mathrm{B}(8)$에 대하여 선분 AB를 $3 : 2$로 내분하는 점의 좌표는 얼마일까요?",
        answer: 4,
        hints: ["$\\frac{3 \\times 8 + 2 \\times (-2)}{3 + 2}$를 계산해요."],
        explain: "$\\frac{3 \\times 8 + 2 \\times (-2)}{5} = \\frac{20}{5} = 4$예요. A에서 6, B에서 4만큼 떨어져 있어 $6 : 4 = 3 : 2$예요.",
      },
    },
    {
      id: "plane-section",
      title: "좌표평면 위의 내분점",
      level: 1,
      question: {
        kind: "choice",
        prompt: "두 점 $\\mathrm{A}(2, -3)$, $\\mathrm{B}(-4, 9)$에 대하여 선분 AB를 $2 : 1$로 내분하는 점의 좌표는 무엇일까요?",
        choices: ["$(0, 1)$", "$(-1, 3)$", "$(-2, 5)$", "$(-2, 3)$"],
        answer: 2,
        hints: ["$x$좌표는 $\\frac{2 \\times (-4) + 1 \\times 2}{3}$이에요."],
        explain: "$x$좌표는 $\\frac{2 \\times (-4) + 1 \\times 2}{3} = -2$, $y$좌표는 $\\frac{2 \\times 9 + 1 \\times (-3)}{3} = 5$예요. 답은 $(-2, 5)$예요. $(0, 1)$은 $1 : 2$로 내분하는 점, $(-1, 3)$은 중점이에요.",
      },
    },
    {
      id: "find-ratio",
      title: "비 찾기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "두 점 $\\mathrm{A}(-5, -4)$, $\\mathrm{B}(5, 1)$은 고정되어 있어요. $m$과 $n$을 바꿔 내분점 P가 과녁 $(1, -1)$에 오게 해 보세요.",
        widget: "SectionPointDivider",
        params: { a: [-5, -4], b: [5, 1], m: 1, n: 1, target: [1, -1], lock: ["a", "b", "shadow"], showCoord: false },
        goal: (s) => {
          const g = div(s);
          return !!g && g.hit;
        },
        hints: ["A에서 과녁까지, 과녁에서 B까지 $x$좌표가 각각 얼마나 변하는지 세어 봐요.", "$x$좌표는 A에서 과녁까지 6, 과녁에서 B까지 4만큼 변해요."],
        explain: "$x$좌표의 변화가 $6 : 4 = 3 : 2$예요. $m = 3$, $n = 2$로 놓으면 P의 좌표는 $\\left(\\frac{3 \\times 5 + 2 \\times (-5)}{5}, \\frac{3 \\times 1 + 2 \\times (-4)}{5}\\right) = (1, -1)$이에요.",
      },
    },
    {
      id: "centroid-unknowns",
      title: "무게중심에서 거꾸로",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "세 점 $\\mathrm{A}(a, 2)$, $\\mathrm{B}(1, b)$, $\\mathrm{C}(4, -3)$을 꼭짓점으로 하는 삼각형 ABC의 무게중심이 $\\mathrm{G}(2, 1)$일 때, $a + b$의 값은 얼마일까요?",
        answer: 5,
        hints: ["$\\frac{a + 1 + 4}{3} = 2$, $\\frac{2 + b + (-3)}{3} = 1$로 식을 세워요."],
        explain: "$a + 5 = 6$에서 $a = 1$이고, $b - 1 = 3$에서 $b = 4$예요. $a + b = 5$예요.",
      },
    },
    {
      id: "centroid-to-origin",
      title: "무게중심을 원점으로",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "두 꼭짓점 $\\mathrm{A}(-3, 4)$, $\\mathrm{B}(-2, -3)$은 고정되어 있어요. 꼭짓점 C를 옮겨 삼각형 ABC의 무게중심 G가 원점(과녁)에 오게 해 보세요.",
        widget: "SectionPointDivider",
        params: { mode: "triangle", a: [-3, 4], b: [-2, -3], c: [3, -4], target: [0, 0], lock: ["a", "b", "shadow"], showCoord: false },
        goal: (s) => {
          const g = div(s);
          return !!g && g.mode === "triangle" && g.hit;
        },
        hints: ["무게중심이 원점이면 세 $x$좌표의 합도, 세 $y$좌표의 합도 0이에요.", "$-3 + (-2) + x = 0$, $4 + (-3) + y = 0$을 풀어요."],
        explain: "$-5 + x = 0$에서 $x = 5$, $1 + y = 0$에서 $y = -1$이에요. C를 $(5, -1)$에 놓으면 무게중심이 $\\left(\\frac{0}{3}, \\frac{0}{3}\\right) = (0, 0)$이에요.",
      },
    },
    {
      id: "parallelogram-vertex",
      title: "평행사변형의 네 번째 꼭짓점",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "평행사변형 ABCD의 세 꼭짓점이 $\\mathrm{A}(-1, 2)$, $\\mathrm{B}(1, -2)$, $\\mathrm{C}(6, 1)$이에요. 꼭짓점 D의 $x$좌표와 $y$좌표의 합은 얼마일까요?",
        answer: 9,
        hints: ["평행사변형의 두 대각선은 서로를 이등분해요.", "대각선 AC의 중점과 대각선 BD의 중점이 같아요."],
        explain: "대각선 AC의 중점은 $\\left(\\frac{-1 + 6}{2}, \\frac{2 + 1}{2}\\right) = \\left(\\frac{5}{2}, \\frac{3}{2}\\right)$이에요. $\\mathrm{D}(x, y)$라 하면 대각선 BD의 중점도 같으니 $\\frac{1 + x}{2} = \\frac{5}{2}$, $\\frac{-2 + y}{2} = \\frac{3}{2}$이에요. $x = 4$, $y = 5$이고 합은 9예요.",
      },
    },
  ],
};

export default lesson;
