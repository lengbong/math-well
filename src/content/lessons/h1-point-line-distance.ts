/**
 * 점과 직선 사이의 거리(고1, 공통수학2 직선의 방정식).
 * 흐름: 가장 짧은 길은 수선 → 수선의 발을 구해 직접 계산 → 공식 → 분자와 분모의 뜻(세로로 잰 길이) → 평행한 두 직선 사이의 거리.
 * 위젯: PointLineShortestPath
 */
import type { Lesson } from "@/content/types";
import type { PointLineShortestPathState } from "@/widgets/PointLineShortestPath";

const path = (s: unknown): PointLineShortestPathState | null => (s && typeof s === "object" && "isFoot" in s && "value" in s && "den" in s ? (s as PointLineShortestPathState) : null);

const lesson: Lesson = {
  conceptId: "h1-point-line-distance",

  hook: {
    title: "해안까지 가장 빨리",
    md: `바다 위의 배 P에서 곧게 뻗은 해안선까지 가장 빨리 닿으려면 어디를 향해야 할까요? 해안선 위의 점은 끝없이 많고, 어디를 향하느냐에 따라 가는 길이가 달라요.

직선 위의 점 Q를 끌어 선분 PQ의 길이가 가장 짧아지는 곳을 찾아보세요. 그 자리에서 선분 PQ와 직선은 어떤 각을 이루나요?`,
    widget: { widget: "PointLineShortestPath", params: { line: [1, -2, 0], P: [3, -1], q: -8, formula: false, lock: ["P", "drop"] } },
  },

  steps: [
    {
      id: "shortest-is-perpendicular",
      title: "가장 짧은 길은 수선이에요",
      blocks: [
        {
          type: "text",
          md: "점 P에서 직선 $l$에 내린 수선의 발을 H라고 해요. 직선 위의 다른 점 Q를 잡으면 삼각형 PHQ는 직각삼각형이고, 선분 PQ가 빗변이에요. 빗변은 늘 다른 변보다 길어요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "점 $\\mathrm{P}(3, 3)$과 직선 $x + y - 2 = 0$이 있어요. 직선 위의 점 Q를 옮겨 선분 PQ의 길이가 가장 짧아지게 해 보세요.",
            widget: "PointLineShortestPath",
            params: { line: [1, 1, -2], P: [3, 3], q: -5, formula: false, lock: ["P", "drop"] },
            goal: (s) => {
              const g = path(s);
              return !!g && g.Q != null && g.isFoot;
            },
            hints: ["길이가 줄어드는 쪽으로 Q를 계속 옮겨요. 다시 늘어나기 시작하면 지나친 거예요.", "선분 PQ가 직선과 수직이 되는 곳이에요."],
            explain: "Q가 $(1, 1)$에 오면 선분 PQ가 직선과 수직이 되고 길이가 가장 짧아요. 그 길이는 $\\sqrt{(3 - 1)^2 + (3 - 1)^2} = 2\\sqrt{2}$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "점과 직선 사이의 거리",
          md: "점 P에서 직선 $l$에 내린 수선의 발을 H라 할 때, 선분 PH의 길이를 **점 P와 직선 $l$ 사이의 거리**라고 해요. 점 P와 직선 위의 점을 이은 선분 가운데 가장 짧은 것의 길이예요.",
        },
      ],
    },
    {
      id: "by-foot",
      title: "수선의 발을 구해 계산하기",
      blocks: [
        {
          type: "text",
          md: "지금까지 배운 것만으로도 이 거리를 구할 수 있어요. 점 $\\mathrm{P}(3, -1)$과 직선 $l: x - 2y = 0$으로 해 봐요.",
        },
        {
          type: "text",
          md: `- $l$의 기울기가 $\\frac{1}{2}$이니, P를 지나고 $l$에 수직인 직선은 $y + 1 = -2(x - 3)$, 곧 $y = -2x + 5$예요.
- 두 직선의 교점이 수선의 발이에요. $x - 2(-2x + 5) = 0$에서 $x = 2$, $y = 1$이니 $\\mathrm{H}(2, 1)$이에요.
- $\\overline{\\mathrm{PH}} = \\sqrt{(3 - 2)^2 + (-1 - 1)^2} = \\sqrt{5}$예요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "같은 방법으로 점 $\\mathrm{P}(0, 5)$와 직선 $y = 2x$ 사이의 거리를 구하면 얼마일까요?",
            choices: ["$5$", "$\\sqrt{5}$", "$2\\sqrt{5}$", "$\\frac{5}{2}$"],
            answer: 1,
            hints: ["P를 지나고 기울기가 $-\\frac{1}{2}$인 직선의 방정식을 세워요.", "$y = -\\frac{1}{2}x + 5$와 $y = 2x$의 교점을 구해요."],
            explain: "수선은 $y = -\\frac{1}{2}x + 5$예요. $2x = -\\frac{1}{2}x + 5$에서 $x = 2$, $y = 4$이니 수선의 발은 $(2, 4)$예요. 거리는 $\\sqrt{(0 - 2)^2 + (5 - 4)^2} = \\sqrt{5}$예요.",
          },
        },
        {
          type: "text",
          md: "수직인 직선, 교점, 두 점 사이의 거리까지 세 번을 계산했어요. 매번 이렇게 하기는 번거로워요. 이 과정을 문자로 한 번만 해 두면 공식이 돼요.",
        },
      ],
    },
    {
      id: "formula",
      title: "공식 하나로",
      blocks: [
        {
          type: "text",
          md: "직선 $3x + 4y - 5 = 0$이에요. 점 P를 끌면 공식에 넣은 계산이 따라 바뀌어요. 분자에는 무엇이, 분모에는 무엇이 들어가나요? P가 직선 위에 오면 값은 얼마인가요?",
        },
        {
          type: "widget",
          widget: "PointLineShortestPath",
          params: { line: [3, 4, -5], P: [3, 4], noQ: true, lock: ["drop"] },
          caption: "분모는 점 P를 옮겨도 변하지 않아요. 왜 그럴까요?",
        },
        {
          type: "callout",
          tone: "idea",
          title: "점과 직선 사이의 거리",
          md: `점 $(x_1, y_1)$과 직선 $ax + by + c = 0$ 사이의 거리는

$\\frac{|ax_1 + by_1 + c|}{\\sqrt{a^2 + b^2}}$

이에요. 분자는 직선의 방정식의 좌변에 점의 좌표를 넣은 값의 절댓값이에요. 특히 원점과 직선 사이의 거리는 $\\frac{|c|}{\\sqrt{a^2 + b^2}}$이에요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "점 $(2, -1)$과 직선 $3x - 4y + 5 = 0$ 사이의 거리는 얼마일까요?",
            answer: 3,
            hints: ["분자는 $|3 \\times 2 - 4 \\times (-1) + 5|$예요.", "분모는 $\\sqrt{3^2 + (-4)^2}$이에요."],
            explain: "$\\frac{|3 \\times 2 - 4 \\times (-1) + 5|}{\\sqrt{3^2 + (-4)^2}} = \\frac{|6 + 4 + 5|}{5} = \\frac{15}{5} = 3$이에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "직선이 $y = 2x + 1$처럼 주어지면 그대로 넣을 수 없어요. 먼저 **한쪽을 0으로** 만들어 $2x - y + 1 = 0$으로 고친 다음 $a = 2$, $b = -1$, $c = 1$을 읽어요. 분자의 절댓값 기호와 분모의 근호를 빠뜨리는 실수도 잦아요.",
        },
      ],
    },
    {
      id: "meaning",
      title: "분자와 분모는 무엇을 뜻할까요?",
      blocks: [
        {
          type: "text",
          md: "점 P에서 **세로로** 곧장 직선까지 가면 점 V에 닿아요. 이 길이 PV는 가장 짧은 길 PH보다 길어요. 그런데 삼각형 PVH는 P를 어디로 옮겨도 **모양이 같아요**. 직선의 기울어진 정도만으로 모양이 정해지기 때문이에요.",
        },
        {
          type: "widget",
          widget: "PointLineShortestPath",
          params: { line: [1, -2, 0], P: [3, -1], noQ: true, drop: true },
          caption: "P를 옮기면 삼각형 PVH의 크기는 변해요. 모양(세 변의 길이의 비)도 변하나요?",
        },
        {
          type: "callout",
          tone: "idea",
          md: `- 세로로 잰 길이는 $\\overline{\\mathrm{PV}} = \\frac{|ax_1 + by_1 + c|}{|b|}$예요. 분자가 여기서 나와요.
- 삼각형 PVH는 직선의 기울기를 나타내는 직각삼각형(옆으로 $|b|$, 위로 $|a|$, 빗변 $\\sqrt{a^2 + b^2}$)과 닮았어요. 그래서 $\\overline{\\mathrm{PH}} = \\overline{\\mathrm{PV}} \\times \\frac{|b|}{\\sqrt{a^2 + b^2}}$이에요.

둘을 곱하면 $|b|$가 약분되고 공식이 남아요.`,
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "직선 $3x + 4y = 0$이 있어요. 점 P를 옮겨 직선까지의 거리가 정확히 2가 되는 자리에 놓아 보세요.",
            widget: "PointLineShortestPath",
            params: { line: [3, 4, 0], P: [-3, -4], noQ: true, formula: false, lock: ["drop"] },
            goal: (s) => {
              const g = path(s);
              return !!g && g.value * g.value === 4 * g.den;
            },
            hints: ["분모는 $\\sqrt{3^2 + 4^2} = 5$예요. 분자가 얼마여야 할까요?", "$|3x + 4y| = 10$이 되는 격자점을 찾아요."],
            explain: "거리가 2이려면 $\\frac{|3x + 4y|}{5} = 2$, 곧 $|3x + 4y| = 10$이어야 해요. $(2, 1)$은 $3 \\times 2 + 4 \\times 1 = 10$이라 조건에 맞아요. $(-2, -1)$, $(-2, 4)$, $(6, -2)$ 같은 자리도 돼요.",
          },
        },
      ],
    },
    {
      id: "parallel-lines",
      title: "평행한 두 직선 사이의 거리",
      blocks: [
        {
          type: "text",
          md: "평행한 두 직선 $x - 2y + 4 = 0$과 $x - 2y - 1 = 0$이에요. 점 P는 아래쪽 직선 위에서만 움직여요. P를 옮기며 위쪽 직선까지의 거리를 보세요.",
        },
        {
          type: "widget",
          widget: "PointLineShortestPath",
          params: { line: [1, -2, 4], onLine2: -1, P: [5, 2], noQ: true, lock: ["drop"] },
          caption: "P를 어디로 옮겨도 거리가 같은가요?",
        },
        {
          type: "callout",
          tone: "idea",
          md: "평행한 두 직선 사이의 거리는 어디서 재도 같아요. 그래서 **한 직선 위에서 계산하기 쉬운 점을 하나** 골라, 그 점과 다른 직선 사이의 거리를 구하면 돼요. $x$절편이나 $y$절편을 고르면 편해요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "평행한 두 직선 $3x + 4y - 2 = 0$, $3x + 4y + 8 = 0$ 사이의 거리는 얼마일까요?",
            answer: 2,
            hints: ["앞 직선 위의 점을 하나 골라요. 예를 들어 $(2, -1)$이 앞 직선 위에 있어요.", "점 $(2, -1)$과 직선 $3x + 4y + 8 = 0$ 사이의 거리를 구해요."],
            explain: "점 $(2, -1)$은 $3 \\times 2 + 4 \\times (-1) - 2 = 0$이라 앞 직선 위에 있어요. 이 점과 뒤 직선 사이의 거리는 $\\frac{|3 \\times 2 + 4 \\times (-1) + 8|}{\\sqrt{3^2 + 4^2}} = \\frac{10}{5} = 2$예요.",
          },
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-perpendicular-shortest",
      question: "왜 수선이 가장 짧아요?",
      answer: [
        {
          type: "text",
          md: "직선 위에서 수선의 발 H가 아닌 점 Q를 잡으면 삼각형 PHQ는 $\\angle \\mathrm{H} = 90°$인 직각삼각형이에요. 피타고라스 정리에서 $\\overline{\\mathrm{PQ}}^2 = \\overline{\\mathrm{PH}}^2 + \\overline{\\mathrm{HQ}}^2$이니 $\\overline{\\mathrm{PQ}}$는 $\\overline{\\mathrm{PH}}$보다 늘 길어요. Q가 H에서 멀어질수록 더 길어져요.",
        },
      ],
      children: [
        {
          id: "why-foot",
          question: "수선의 발이 정확히 뭐였죠?",
          answer: [
            {
              type: "text",
              md: "직선 밖의 점에서 직선에 수선을 그었을 때, 수선과 직선이 만나는 점이에요. 중학교 1학년에서 점과 직선 사이의 거리를 이 점까지의 거리로 정했어요. 고등학교에서는 그 거리를 좌표로 계산해요.",
            },
          ],
          leadsTo: "m1-points-lines-angles",
        },
        {
          id: "why-hypotenuse",
          question: "빗변이 가장 긴 변이라는 건 왜 그래요?",
          answer: [
            {
              type: "text",
              md: "빗변의 길이의 제곱은 나머지 두 변의 길이의 제곱의 합이에요. 양수를 더했으니 어느 한 변의 길이의 제곱보다 커요. 제곱이 더 크면 길이도 더 길어요.",
            },
          ],
          leadsTo: "m2-pythagorean",
        },
      ],
    },
    {
      id: "why-formula",
      question: "공식은 어떻게 나온 거예요?",
      answer: [
        {
          type: "text",
          md: "$b \\neq 0$일 때 P에서 세로로 내려 직선과 만나는 점을 $\\mathrm{V}(x_1, y_{\\mathrm{V}})$라 해요. V는 직선 위의 점이니 $ax_1 + by_{\\mathrm{V}} + c = 0$이에요. 이것을 $ax_1 + by_1 + c$에서 빼면 $b(y_1 - y_{\\mathrm{V}})$가 남아요. 그래서 세로로 잰 길이는 $\\overline{\\mathrm{PV}} = |y_1 - y_{\\mathrm{V}}| = \\frac{|ax_1 + by_1 + c|}{|b|}$예요.",
        },
        {
          type: "text",
          md: "직선의 기울기가 $-\\frac{a}{b}$이니 직선을 따라 옆으로 $|b|$ 가면 위아래로 $|a|$만큼 변하고, 그 빗변은 $\\sqrt{a^2 + b^2}$이에요. 삼각형 PVH는 이 삼각형과 닮았고, $\\overline{\\mathrm{PV}}$가 빗변, $\\overline{\\mathrm{PH}}$가 옆으로 $|b|$인 변에 대응해요.",
        },
        {
          type: "math",
          tex: "\\overline{\\mathrm{PH}} = \\frac{|ax_1 + by_1 + c|}{|b|} \\times \\frac{|b|}{\\sqrt{a^2 + b^2}}",
        },
      ],
      children: [
        {
          id: "why-similar",
          question: "두 삼각형이 왜 닮았어요?",
          answer: [
            {
              type: "text",
              md: "둘 다 직각삼각형이에요. 그리고 기울기 삼각형에서 빗변(직선)과 세로 변이 이루는 각은, 삼각형 PVH에서 직선 VH와 세로 선분 PV가 이루는 $\\angle \\mathrm{V}$와 크기가 같아요. 같은 직선과 세로선이 만나 생긴 각이기 때문이에요. 두 쌍의 대응각의 크기가 같으니 닮은 삼각형이에요.",
            },
          ],
          leadsTo: "m2-triangle-similarity",
        },
        {
          id: "why-textbook-way",
          question: "교과서는 다른 방법으로 유도하던데요?",
          answer: [
            {
              type: "text",
              md: "교과서는 보통 수선의 발 $\\mathrm{H}(x_2, y_2)$를 놓고, 직선 PH가 주어진 직선에 수직이라는 조건과 H가 직선 위에 있다는 조건을 써서 $\\overline{\\mathrm{PH}}$를 계산해요. 두 번째 단계에서 숫자로 했던 일을 문자로 하는 거예요. 길은 달라도 같은 공식에 닿아요.",
            },
          ],
          leadsTo: "h1-parallel-perpendicular",
        },
      ],
    },
    {
      id: "why-not-zero",
      question: "직선의 방정식에 넣으면 0이 되는 것 아니에요? 왜 분자가 0이 아니에요?",
      answer: [
        {
          type: "text",
          md: "0이 되는 것은 **직선 위의 점**을 넣었을 때뿐이에요. 직선 밖의 점을 넣으면 0이 아닌 값이 나오고, 점이 직선에서 멀어질수록 그 절댓값이 커져요. 부호는 점이 직선의 어느 쪽에 있는지를 알려 줘요. 공식은 이 값을 $\\sqrt{a^2 + b^2}$으로 나눠 진짜 거리로 고쳐 줘요.",
        },
      ],
      children: [
        {
          id: "why-divide",
          question: "왜 꼭 나눠야 해요? 넣은 값이 그냥 거리면 안 돼요?",
          answer: [
            {
              type: "text",
              md: "$x + 2y - 3 = 0$과 $2x + 4y - 6 = 0$은 같은 직선이에요. 그런데 같은 점을 넣으면 뒤의 식에서 값이 2배로 나와요. 식을 어떻게 썼느냐에 따라 값이 달라지니 그대로는 거리가 될 수 없어요. $\\sqrt{a^2 + b^2}$도 똑같이 2배가 되므로, 나누면 식의 모양과 상관없이 같은 거리가 나와요.",
            },
          ],
          leadsTo: "h1-line-equation",
        },
      ],
    },
    {
      id: "why-vertical-line",
      question: "y축에 평행한 직선에도 공식을 쓸 수 있어요?",
      answer: [
        {
          type: "text",
          md: "쓸 수 있어요. 직선 $x = 3$은 $x - 3 = 0$이니 $a = 1$, $b = 0$, $c = -3$이에요. 공식에 넣으면 $\\frac{|x_1 - 3|}{\\sqrt{1}} = |x_1 - 3|$이에요. 가로로 떨어진 거리 그대로예요. 수직선 위의 두 점 사이의 거리와 같은 꼴이에요.",
        },
      ],
      leadsTo: "m1-absolute-value",
    },
    {
      id: "why-useful",
      question: "이 공식은 어디에 써요?",
      answer: [
        {
          type: "callout",
          tone: "story",
          md: "좌표로 삼각형의 넓이를 구할 때 써요. 한 변을 밑변으로 잡으면, 높이는 나머지 꼭짓점과 그 변을 품은 직선 사이의 거리예요. 다음 단원에서는 원의 중심과 직선 사이의 거리를 반지름과 견주어 원과 직선이 만나는지를 판단해요.",
        },
      ],
      leadsTo: "h1-distance-points",
    },
  ],

  challenges: [
    {
      id: "basic-formula",
      title: "공식에 넣기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "점 $(1, 2)$와 직선 $4x + 3y + 5 = 0$ 사이의 거리는 얼마일까요?",
        answer: 3,
        hints: ["분자는 $|4 \\times 1 + 3 \\times 2 + 5|$, 분모는 $\\sqrt{4^2 + 3^2}$이에요."],
        explain: "$\\frac{|4 + 6 + 5|}{\\sqrt{16 + 9}} = \\frac{15}{5} = 3$이에요.",
      },
    },
    {
      id: "from-origin",
      title: "원점에서",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "원점과 직선 $5x - 12y + 26 = 0$ 사이의 거리는 얼마일까요?",
        answer: 2,
        hints: ["원점을 넣으면 분자에는 $|c|$만 남아요.", "$\\sqrt{5^2 + (-12)^2}$을 계산해요."],
        explain: "$\\frac{|26|}{\\sqrt{25 + 144}} = \\frac{26}{13} = 2$예요.",
      },
    },
    {
      id: "find-foot",
      title: "수선의 발 찾기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "점 $\\mathrm{P}(4, 3)$과 직선 $2x + y - 4 = 0$이 있어요. 직선 위의 점 Q를 옮겨 선분 PQ의 길이가 가장 짧아지게 해 보세요.",
        widget: "PointLineShortestPath",
        params: { line: [2, 1, -4], P: [4, 3], q: 6, formula: false, lock: ["P", "drop"] },
        goal: (s) => {
          const g = path(s);
          return !!g && g.Q != null && g.isFoot;
        },
        hints: ["길이가 줄어드는 쪽으로 옮기다가 다시 늘어나기 직전에 멈춰요.", "가장 짧은 길이는 $\\frac{|2 \\times 4 + 3 - 4|}{\\sqrt{2^2 + 1^2}}$이에요. 약 3.13이에요."],
        explain: "가장 짧은 길이는 점과 직선 사이의 거리 $\\frac{|8 + 3 - 4|}{\\sqrt{5}} = \\frac{7}{\\sqrt{5}} = \\frac{7\\sqrt{5}}{5}$, 약 3.13이에요. 그때 Q는 수선의 발 $\\left(\\frac{6}{5}, \\frac{8}{5}\\right)$이고 선분 PQ는 직선과 수직이에요.",
      },
    },
    {
      id: "slope-intercept-form",
      title: "y = mx + n 꼴로 주어질 때",
      level: 2,
      question: {
        kind: "choice",
        prompt: "점 $(3, 1)$과 직선 $y = 2x + 1$ 사이의 거리는 얼마일까요?",
        choices: ["$\\frac{6\\sqrt{5}}{5}$", "$\\frac{6}{5}$", "$\\frac{8\\sqrt{5}}{5}$", "$6$"],
        answer: 0,
        hints: ["직선을 $2x - y + 1 = 0$으로 고쳐요.", "$\\frac{|2 \\times 3 - 1 + 1|}{\\sqrt{2^2 + (-1)^2}}$을 계산하고 분모를 유리화해요."],
        explain: "$2x - y + 1 = 0$으로 고치면 $\\frac{|6 - 1 + 1|}{\\sqrt{5}} = \\frac{6}{\\sqrt{5}} = \\frac{6\\sqrt{5}}{5}$예요. $y$의 계수를 $+1$로 잘못 읽으면 $\\frac{8\\sqrt{5}}{5}$가 나와요.",
      },
    },
    {
      id: "distance-three",
      title: "거리가 3인 자리",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "직선 $3x - 4y = 0$이 있어요. 점 P를 옮겨 직선까지의 거리가 정확히 3이 되는 자리에 놓아 보세요.",
        widget: "PointLineShortestPath",
        params: { line: [3, -4, 0], P: [2, -1], noQ: true, formula: false, lock: ["drop"] },
        goal: (s) => {
          const g = path(s);
          return !!g && g.value * g.value === 9 * g.den;
        },
        hints: ["분모는 5예요. 분자 $|3x - 4y|$가 얼마여야 할까요?", "$|3x - 4y| = 15$가 되는 격자점을 찾아요. $y = 0$인 점부터 살펴봐요."],
        explain: "$\\frac{|3x - 4y|}{5} = 3$이니 $|3x - 4y| = 15$예요. $(5, 0)$은 $3 \\times 5 = 15$라 조건에 맞아요. $(-5, 0)$, $(1, -3)$, $(-1, 3)$ 같은 자리도 돼요.",
      },
    },
    {
      id: "triangle-area",
      title: "좌표로 구하는 삼각형의 넓이",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "세 점 $\\mathrm{A}(1, 5)$, $\\mathrm{B}(-2, -1)$, $\\mathrm{C}(4, 1)$을 꼭짓점으로 하는 삼각형 ABC의 넓이는 얼마일까요?",
        answer: 15,
        hints: ["변 BC를 밑변으로 잡아요. 밑변의 길이는 두 점 사이의 거리예요.", "높이는 점 A와 직선 BC 사이의 거리예요. 직선 BC의 방정식은 $x - 3y - 1 = 0$이에요."],
        explain: "$\\overline{\\mathrm{BC}} = \\sqrt{6^2 + 2^2} = 2\\sqrt{10}$이에요. 직선 BC는 기울기가 $\\frac{1}{3}$이고 B를 지나니 $y + 1 = \\frac{1}{3}(x + 2)$, 곧 $x - 3y - 1 = 0$이에요. 점 A와 이 직선 사이의 거리는 $\\frac{|1 - 15 - 1|}{\\sqrt{10}} = \\frac{15}{\\sqrt{10}}$이에요. 넓이는 $\\frac{1}{2} \\times 2\\sqrt{10} \\times \\frac{15}{\\sqrt{10}} = 15$예요.",
      },
    },
  ],
};

export default lesson;
