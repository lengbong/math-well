/**
 * 유리식과 유리함수(고1 공통수학2, 유리함수와 무리함수).
 * 그림 언어: 점근선(주황 점선)으로 끝없이 다가가는 곡선(파랑). 유리식 계산은 분수 막대(파랑 1/x, 초록 1/(x+1), 주황 = 남는 조각).
 * 흐름: 점근선 → 유리식의 계산 → 점근선째 옮기기 y = k/(x − p) + q → k의 부호와 크기 → 분수 꼴을 표준형으로
 * 위젯: FuncRationalAsymptote(점근선 교점 끌기·걷는 점), FuncRationalBarSplit(분수 막대)
 */
import type { Lesson } from "@/content/types";
import type { FuncRationalAsymptoteState } from "@/widgets/FuncRationalAsymptote";
import type { FuncRationalBarSplitState } from "@/widgets/FuncRationalBarSplit";

const rat = (s: unknown): FuncRationalAsymptoteState | null =>
  s && typeof s === "object" && "k" in s && "gapY" in s ? (s as FuncRationalAsymptoteState) : null;
const bars = (s: unknown): FuncRationalBarSplitState | null =>
  s && typeof s === "object" && "mode" in s && "value" in s ? (s as FuncRationalBarSplitState) : null;

const lesson: Lesson = {
  conceptId: "h1-rational-function",

  hook: {
    title: "피자를 나눌수록",
    comic: [
      {
        scene: "classroom",
        narration: "시험 끝난 날",
        actors: [
          { who: "doyun", mood: "happy", pose: "cheer" },
          { who: "minseo", mood: "thinking", pose: "think" },
        ],
        lines: [
          { who: "doyun", text: "피자 4판 시켰어! 다\u00a0같이 똑같이 나눠 먹자." },
          { who: "minseo", text: "2명이면 2판씩, 8명이면 반\u00a0판씩이네." },
        ],
        prop: { item: "pizza", count: 4, label: "4판" },
      },
      {
        scene: "classroom",
        actors: [
          { who: "junho", mood: "proud", pose: "point" },
          { who: "harin", mood: "thinking", pose: "think" },
        ],
        lines: [
          { who: "junho", text: "1000명이 오면 한\u00a0사람\u00a0몫은 결국 0판이겠다!" },
          { who: "harin", text: "부스러기라도 받잖아. 왜 0판이야?" },
        ],
      },
      {
        scene: "classroom",
        actors: [
          { who: "doyun", mood: "surprised", pose: "stand" },
          { who: "pago", mood: "thinking", pose: "peek" },
        ],
        lines: [
          { who: "doyun", text: "0판이면 피자 4판은 어디로 사라지는데?" },
          { who: "pago", text: "사람이 끝없이 늘어나면 한\u00a0사람의 몫은 0판이 될까요?" },
        ],
      },
    ],
    md: "곡선 위의 파란 점을 오른쪽으로 멀리 끌어 보세요. 사람 수 $x$가 커질 때 한\u00a0사람의 몫 $y = \\frac{4}{x}$는 어떻게 되나요?",
    widget: { widget: "FuncRationalAsymptote", params: { k: 4, lock: true, walker: true, walkerX: 2, view: [-1, 11, -1, 5] } },
  },

  steps: [
    {
      id: "asymptote",
      title: "닿을 듯 닿지 않는 선",
      blocks: [
        {
          type: "widget",
          widget: "FuncRationalAsymptote",
          params: { k: 2, lock: ["p", "q"], walker: true, walkerX: 1 },
          caption: "파란 점을 오른쪽 끝까지 끌어 보세요. 주황 막대(가로 점선까지 거리)는 0이 되나요? 점을 y축 쪽으로 끌면 어떻게 되나요?",
        },
        {
          type: "text",
          md: "중학교에서 배운 반비례 $y = \\frac{k}{x}$의 그래프예요. 점이 오른쪽으로 갈수록 주황 막대가 짧아지지만 **0이 되지는 않아요.** 분자가 0이 아닌 2라서, $x$가 아무리 커져도 $\\frac{2}{x}$는 0이 될 수 없거든요.\n\n반대로 $y$축 쪽으로 가면 곡선이 끝없이 위로 솟아요. $x = 0$에서는 값이 아예 없어요.",
        },
        {
          type: "anim",
          anim: "H1RationalShareArea",
          caption: "피자 4판의 몫을 기둥으로 세워 사람 수만큼 붙였어요. 기둥이 낮아질 때 넓이를 지켜보세요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "점근선",
          md: "곡선이 어떤 직선에 **한없이 가까워지지만 만나지는 않을 때**, 그 직선을 곡선의 **점근선**이라 해요. $y = \\frac{k}{x}$의 그래프의 점근선은 $x$축($y = 0$)과 $y$축($x = 0$)이에요.",
        },
        {
          type: "check",
          key: "asymptote.3",
          question: {
            kind: "numeric",
            prompt: "$y = \\frac{6}{x}$에서 $x = 600$일 때 $y$의 값은 얼마일까요?",
            answer: 0.01,
            hints: ["6을 600으로 나눠요."],
            explain: "$\\frac{6}{600} = \\frac{1}{100} = 0.01$이에요. $x$축에 아주 가깝지만 0은 아니에요. $x$가 더 커져도 마찬가지예요.",
          },
        },
      ],
    },
    {
      id: "rational-expression",
      title: "유리식: 분수 꼴의 식",
      blocks: [
        {
          type: "widget",
          widget: "FuncRationalBarSplit",
          params: { mode: "diff", x: 2 },
          caption: "x를 바꿔 보세요. 파랑에서 초록을 뺀 주황 조각은 맨 아래 막대의 몇 칸과 같나요?",
        },
        {
          type: "text",
          md: "$\\frac{4}{x}$, $\\frac{1}{x + 1}$처럼 **(다항식) ÷ (다항식)의 분수 꼴로 나타낸 식**을 유리식이라 해요. 막대에서 칸 수였던 $x$가 분모에 들어간 것뿐이라, 유리식은 분수와 똑같은 규칙으로 계산해요.\n\n막대에서 본 것을 식으로 쓰면, 분모를 $x(x + 1)$로 통분(분모를 같게 맞추기)해서 빼는 거예요.",
        },
        { type: "math", tex: "\\frac{1}{x} - \\frac{1}{x+1} = \\frac{(x+1) - x}{x(x+1)}" },
        { type: "math", tex: "= \\frac{1}{x(x+1)}" },
        {
          type: "callout",
          tone: "idea",
          title: "유리식",
          md: "두 다항식 $A$, $B$($B \\ne 0$)로 $\\frac{A}{B}$ 꼴로 나타낸 식을 **유리식**이라 해요. $2x + 1 = \\frac{2x + 1}{1}$처럼 다항식도 유리식이고, 분모에 문자가 있는 $\\frac{1}{x}$ 같은 식은 **다항식이 아닌 유리식**이에요. 덧셈·뺄셈은 통분해서, 곱셈·나눗셈은 분수처럼 분자끼리·분모끼리 계산하고 약분해요.",
        },
        {
          type: "callout",
          tone: "warn",
          md: "유리식에서는 **분모를 0으로 만드는 $x$는 넣을 수 없어요.** $\\frac{1}{x(x + 1)}$에는 $x = 0$과 $x = -1$을 넣을 수 없어요. 약분해서 식이 간단해져도 처음에 안 되던 값은 여전히 안 돼요.\n\n그래서 $y = \\frac{1}{x}$처럼 $y$가 $x$에 대한 유리식인 함수, 곧 **유리함수**의 정의역을 따로 말하지 않으면 **분모를 0으로 만들지 않는 실수 전체**로 봐요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$\\frac{1}{x - 1} - \\frac{1}{x + 1}$을 계산한 뒤, $x = 3$일 때의 값을 구해 보세요.",
            answer: 1 / 4,
            hints: ["분모를 $(x - 1)(x + 1)$로 통분해요.", "분자는 $(x + 1) - (x - 1) = 2$예요."],
            explain: "$\\frac{(x + 1) - (x - 1)}{(x - 1)(x + 1)} = \\frac{2}{(x - 1)(x + 1)}$이에요. $x = 3$을 넣으면 $\\frac{2}{2 \\times 4} = \\frac{1}{4}$이에요. 처음 식에 바로 넣어도 $\\frac{1}{2} - \\frac{1}{4} = \\frac{1}{4}$로 같아요.",
          },
        },
      ],
    },
    {
      id: "shift",
      title: "점근선째 옮기기",
      blocks: [
        {
          type: "widget",
          widget: "FuncRationalAsymptote",
          params: { k: 2, domain: true },
          caption: "주황 점(점근선 교점)을 끌어 보세요. 곡선과 두 점선이 한 몸처럼 움직이나요? 식의 어느 수가 바뀌나요?",
        },
        {
          type: "text",
          md: "흐린 점선은 원래의 $y = \\frac{2}{x}$예요. 교점을 오른쪽으로 $p$만큼, 위로 $q$만큼 옮기면 곡선도 **모양 그대로** 같이 옮겨 가요. 이차함수의 포물선을 옮길 때와 같아요.\n\n식에서는 $x$ 자리에 $x - p$가 들어가고, 뒤에 $q$가 붙어요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "y = k/(x − p) + q의 그래프",
          md: "$y = \\frac{k}{x - p} + q$의 그래프는 $y = \\frac{k}{x}$의 그래프를 $x$축의 방향으로 $p$만큼, $y$축의 방향으로 $q$만큼 평행이동한 곡선이에요.\n- 점근선: 직선 $x = p$, $y = q$\n- 정의역: $\\{x \\mid x \\ne p\\}$, 치역: $\\{y \\mid y \\ne q\\}$",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$y = \\frac{3}{x + 2} - 1$의 그래프의 점근선은 무엇일까요?",
            choices: ["$x = 2$, $y = 1$", "$x = -2$, $y = -1$", "$x = 2$, $y = -1$", "$x = -2$, $y = 1$"],
            answer: 1,
            hints: ["$x + 2 = x - (-2)$이에요.", "분모를 0으로 만드는 $x$가 세로 점근선이에요."],
            explain: "$\\frac{3}{x + 2} - 1 = \\frac{3}{x - (-2)} + (-1)$이니 $p = -2$, $q = -1$이에요. 점근선은 $x = -2$, $y = -1$이에요. $x = -2$에서 분모가 0이 되는 것과도 맞아요.",
          },
        },
      ],
    },
    {
      id: "k-sign",
      title: "k가 정하는 것",
      blocks: [
        {
          type: "widget",
          widget: "FuncRationalAsymptote",
          params: { k: 1, p: 1, q: 1, lock: ["p", "q"] },
          caption: "k를 양수에서 음수로 바꿔 보세요. 곡선이 교점의 어느 쪽에 생기나요? k를 크게 하면요?",
        },
        {
          type: "text",
          md: "주황 점선 두 개가 좌표평면을 네 칸으로 나눠요. $k > 0$이면 곡선이 교점의 **오른쪽 위와 왼쪽 아래** 칸에, $k < 0$이면 **왼쪽 위와 오른쪽 아래** 칸에 생겨요.\n\n$k$의 크기가 클수록 곡선이 교점에서 **멀리** 떨어져요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "$y = \\frac{k}{x - p} + q$에서 **$p$, $q$는 점근선의 자리**를, **$k$는 곡선이 놓이는 칸(부호)과 교점에서 떨어진 정도(크기)**를 정해요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$y = -\\frac{2}{x - 1} + 3$의 그래프가 **지나지 않는** 사분면은 어디일까요?",
            choices: ["제1사분면", "제2사분면", "제3사분면", "제4사분면"],
            answer: 2,
            hints: ["점근선은 $x = 1$, $y = 3$이고 $k < 0$이라 교점의 왼쪽 위와 오른쪽 아래에 곡선이 있어요.", "$x = 0$, $x = -1$, $x = 2$를 넣어 점을 몇 개 찍어 봐요."],
            explain: "왼쪽 위 곡선은 $x < 1$에서 $y > 3$이라 제1·2사분면을 지나요. 오른쪽 아래 곡선은 $x > 1$에서 $y < 3$이고, $x$가 1에 가까우면 $y$가 끝없이 작아지니 제1·4사분면을 지나요. $x < 0$, $y < 0$인 제3사분면은 지나지 않아요.",
          },
        },
      ],
    },
    {
      id: "standard-form",
      title: "분수 꼴을 표준형으로",
      blocks: [
        {
          type: "widget",
          widget: "FuncRationalAsymptote",
          params: { k: 3, p: 1, q: 2, form: "both" },
          caption: "교점과 k를 바꿔 보며 '분수 하나로' 칩을 보세요. 분자의 x 앞의 수는 어느 점근선과 같나요?",
        },
        {
          type: "text",
          md: "$y = \\frac{2x + 1}{x - 1}$처럼 주어지면 점근선이 바로 안 보여요. 분자를 분모로 나눠 보면 돼요. $2x + 1 = 2(x - 1) + 3$이니 몫은 2, 나머지는 3이에요.\n\n몫 2가 **가로 점근선의 높이**, 나머지 3이 **$k$**가 돼요. $\\frac{7}{3} = 2 + \\frac{1}{3}$처럼 대분수로 고치는 것과 같아요.",
        },
        { type: "math", tex: "\\frac{2x + 1}{x - 1} = 2 + \\frac{3}{x - 1}" },
        {
          type: "callout",
          tone: "idea",
          md: "$y = \\frac{ax + b}{cx + d}$ 꼴은 분자를 분모로 나누어 $y = \\frac{k}{x - p} + q$ 꼴로 고치면 점근선과 모양이 보여요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$y = \\frac{3x + 5}{x + 1}$의 그래프의 두 점근선이 만나는 점을 $(p, q)$라 할 때 $p + q$의 값은 얼마일까요?",
            answer: 2,
            hints: ["$3x + 5 = 3(x + 1) + 2$로 나눠 봐요.", "$y = \\frac{2}{x + 1} + 3$이에요."],
            explain: "$3x + 5 = 3(x + 1) + 2$이니 $y = \\frac{2}{x + 1} + 3$이에요. 점근선은 $x = -1$, $y = 3$이고 $p + q = -1 + 3 = 2$예요.",
          },
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-use",
      question: "유리함수는 이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "정해진 양을 나눌 때 늘 나와요. 일 12시간짜리를 $x$명이 나눠 하면 한 사람이 $\\frac{12}{x}$시간, 120 km를 시속 $x$ km로 가면 $\\frac{120}{x}$시간이 걸려요. 사람을 아무리 늘려도 0시간은 안 되는 것이 바로 점근선이에요.\n\n이렇게 '끝없이 가까워진다'를 다루는 생각은 고2·고3의 **극한**으로 이어져요.",
        },
      ],
      children: [
        {
          id: "why-vs-inverse-proportion",
          question: "중학교 반비례랑 뭐가 달라요?",
          answer: [
            {
              type: "text",
              md: "반비례 $y = \\frac{a}{x}$는 가장 단순한 유리함수예요. 유리함수는 그것을 옮기거나($\\frac{k}{x - p} + q$), 분자·분모가 일차식인 꼴 등으로 넓힌 것이에요. 모양의 바탕은 반비례 곡선 그대로예요.",
            },
          ],
          leadsTo: "m1-inverse-proportion",
        },
      ],
    },
    {
      id: "why-never-touch",
      question: "곡선은 왜 점근선에 절대 닿지 않아요?",
      answer: [
        {
          type: "text",
          md: "$y = \\frac{k}{x - p} + q$가 가로 점근선에 닿으려면 $\\frac{k}{x - p} = 0$이어야 해요. 그런데 분수가 0이 되려면 분자가 0이어야 하고, $k \\ne 0$이니 불가능해요. 세로 점근선 $x = p$에서는 분모가 0이 되어 값이 아예 없어요.",
        },
      ],
      children: [
        {
          id: "why-no-zero-denominator",
          question: "분모가 0이면 왜 값이 없어요?",
          answer: [
            {
              type: "text",
              md: "$\\frac{3}{0}$이 어떤 수 $c$라면 $0 \\times c = 3$이어야 해요. 그런데 0에 무엇을 곱해도 0이라 그런 $c$가 없어요. 그래서 0으로 나누는 것은 정하지 않아요.",
            },
          ],
          leadsTo: "m1-integer-mul-div",
        },
      ],
    },
    {
      id: "why-minus-p",
      question: "x − p인데 왜 오른쪽으로 p만큼 가요? 빼면 왼쪽 아니에요?",
      answer: [
        {
          type: "text",
          md: "원래 곡선에서 $x = 1$일 때 일어나던 일이 이제는 $x - p = 1$, 곧 $x = p + 1$일 때 일어나요. 모든 일이 $p$만큼 **늦게**, 즉 오른쪽에서 일어나니 그래프가 오른쪽으로 가요. 분모가 0이 되는 자리도 $x = 0$에서 $x = p$로 옮겨 가요.",
        },
      ],
      children: [
        {
          id: "why-same-as-parabola",
          question: "포물선을 옮길 때도 이랬던 것 같아요.",
          answer: [
            {
              type: "text",
              md: "맞아요. $y = a(x - p)^2 + q$도 같은 이유로 오른쪽으로 $p$, 위로 $q$만큼 옮긴 거예요. 어떤 그래프든 $x$ 대신 $x - p$, $y$ 대신 $y - q$를 넣으면 같은 방향으로 옮겨져요.",
            },
          ],
          leadsTo: "m3-quadratic-translation",
        },
      ],
    },
    {
      id: "why-common-denominator",
      question: "유리식도 왜 분수처럼 통분해서 더해요?",
      answer: [
        {
          type: "text",
          md: "유리식에 $x$ 대신 수를 넣으면 그냥 분수가 돼요. 어떤 수를 넣어도 맞는 계산이 되려면 분수의 계산 규칙을 그대로 따라야 해요. 그래서 분모가 다르면 같게 맞춘(통분한) 뒤에 분자끼리 더해요.",
        },
      ],
      children: [
        {
          id: "why-common-denominator-numbers",
          question: "분수는 왜 분모를 같게 맞춰야 더할 수 있어요?",
          answer: [
            {
              type: "text",
              md: "$\\frac{1}{2}$은 '반으로 자른 조각 하나', $\\frac{1}{3}$은 '셋으로 자른 조각 하나'라 조각 크기가 달라요. 둘 다 여섯으로 자른 조각으로 바꾸면 $\\frac{3}{6} + \\frac{2}{6} = \\frac{5}{6}$처럼 같은 크기끼리 셀 수 있어요.",
            },
          ],
          leadsTo: "e6-reduce-common-denominator",
        },
      ],
    },
    {
      id: "why-divide",
      question: "분수 꼴 식을 왜 굳이 나눗셈으로 고쳐요?",
      answer: [
        {
          type: "text",
          md: "$\\frac{2x + 1}{x - 1}$에는 $x$가 위아래에 다 있어서 $x$가 커질 때 어떻게 되는지 잘 안 보여요. $2 + \\frac{3}{x - 1}$로 고치면 \"$x$가 커질수록 $\\frac{3}{x - 1}$은 0에 가까워지니 $y$는 2에 가까워진다\"가 한눈에 보여요.",
        },
      ],
      children: [
        {
          id: "why-poly-division",
          question: "분자를 분모로 나누는 건 어떻게 해요?",
          answer: [
            {
              type: "text",
              md: "수의 나눗셈처럼 몫과 나머지를 구해요. $2x + 1$을 $x - 1$로 나누면 몫이 2, 나머지가 3이고 $2x + 1 = 2(x - 1) + 3$이에요. 다항식의 나눗셈을 쓰면 더 복잡한 식도 같은 방법으로 나눌 수 있어요.",
            },
          ],
          leadsTo: "h1-polynomial-operations",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "read-asymptotes",
      title: "점근선 읽기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "$y = \\frac{2}{x - 3} + 1$의 그래프의 점근선은 무엇일까요?",
        choices: ["$x = 3$, $y = 1$", "$x = -3$, $y = 1$", "$x = 3$, $y = 2$", "$x = 1$, $y = 3$"],
        answer: 0,
        hints: ["분모를 0으로 만드는 $x$를 찾아요.", "뒤에 더해진 수가 가로 점근선의 높이예요."],
        explain: "$x = 3$에서 분모가 0이 되니 세로 점근선은 $x = 3$, 뒤에 더한 1이 가로 점근선 $y = 1$이에요.",
      },
    },
    {
      id: "value-on-curve",
      title: "곡선 위의 점",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$y = \\frac{3}{x - 1} + 2$의 그래프에서 $x = 4$일 때 $y$의 값은 얼마일까요?",
        answer: 3,
        hints: ["$x - 1 = 3$이에요."],
        explain: "$\\frac{3}{4 - 1} + 2 = 1 + 2 = 3$이에요.",
      },
    },
    {
      id: "pass-the-ring",
      title: "점근선과 한 점",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "점근선이 $x = 1$, $y = 1$이고 초록 점 $(2, 4)$를 지나는 유리함수의 그래프를 만들어 보세요.",
        widget: "FuncRationalAsymptote",
        params: { k: 1, p: 0, q: 0, showEquation: false, marks: [[2, 4]] },
        goal: (s) => {
          const m = rat(s);
          return !!m && m.p === 1 && m.q === 1 && m.throughMarks;
        },
        hints: ["먼저 주황 점을 $(1, 1)$로 옮겨요.", "$y = \\frac{k}{x - 1} + 1$에 $x = 2$, $y = 4$를 넣으면 $k$가 나와요."],
        explain: "점근선이 $x = 1$, $y = 1$이니 $y = \\frac{k}{x - 1} + 1$이에요. $(2, 4)$를 지나니 $4 = \\frac{k}{1} + 1$, $k = 3$이에요.",
      },
    },
    {
      id: "telescope",
      title: "조각 모으기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "막대 위의 조각 $\\frac{1}{1 \\times 2}, \\frac{1}{2 \\times 3}, \\frac{1}{3 \\times 4}, \\cdots$를 차례로 모아요. 합이 **$\\frac{9}{10}$**이 되도록 조각 수를 맞춰 보세요.",
        widget: "FuncRationalBarSplit",
        params: { mode: "sum", n: 1 },
        goal: (s) => {
          const m = bars(s);
          return !!m && m.mode === "sum" && m.value[0] * 10 === m.value[1] * 9;
        },
        hints: ["조각 하나 $\\frac{1}{k(k + 1)}$은 $\\frac{1}{k} - \\frac{1}{k + 1}$이에요.", "조각 $n$개를 모으면 가운데가 모두 지워지고 $1 - \\frac{1}{n + 1}$만 남아요."],
        explain: "$\\frac{1}{k(k + 1)} = \\frac{1}{k} - \\frac{1}{k + 1}$이라 $n$개를 더하면 $1 - \\frac{1}{n + 1} = \\frac{n}{n + 1}$이에요. 이것이 $\\frac{9}{10}$이려면 $n = 9$예요. 남은 회색 조각이 $\\frac{1}{10}$이에요.",
      },
    },
    {
      id: "boss-find-abc",
      title: "점근선으로 식 되찾기",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "유리함수 $y = \\frac{ax + b}{x + c}$의 그래프의 점근선이 $x = 2$, $y = 3$이고, 그래프가 점 $(3, 5)$를 지나요. 상수 $a$, $b$, $c$에 대하여 $a + b + c$의 값은 얼마일까요?",
        answer: -3,
        hints: ["점근선이 $x = 2$, $y = 3$이니 $y = \\frac{k}{x - 2} + 3$으로 놓아요.", "$(3, 5)$를 넣어 $k$를 구한 뒤 분수 하나로 합쳐요."],
        explain: "$y = \\frac{k}{x - 2} + 3$에 $(3, 5)$를 넣으면 $5 = k + 3$, $k = 2$예요. $y = \\frac{2}{x - 2} + 3 = \\frac{3(x - 2) + 2}{x - 2} = \\frac{3x - 4}{x - 2}$이니 $a = 3$, $b = -4$, $c = -2$이고 $a + b + c = -3$이에요.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [
        { who: "junho", mood: "surprised", pose: "stand" },
        { who: "pago", mood: "happy", pose: "peek" },
      ],
      lines: [
        { who: "junho", text: "1000명이면 0.004판! 아무리 작아도 0판은 아니네." },
        { who: "pago", text: "맞아요. 몫은 0에 한없이 가까워질 뿐이에요." },
      ],
      prop: { item: "paper", label: "4 ÷ 1000 = 0.004" },
    },
    {
      scene: "classroom",
      actors: [
        { who: "doyun", mood: "happy", pose: "point" },
        { who: "minseo", mood: "proud", pose: "stand" },
      ],
      lines: [
        { who: "doyun", text: "사람 수와 몫을 곱하면 늘\u00a04판이니까 몫이 0일 수는 없구나." },
        { who: "minseo", text: "그래서 $x$축이 점근선이야. 닿을 듯 닿지 않아." },
      ],
    },
  ],

  summary: {
    picture: { anim: "H1RationalShareArea" },
    tex: "y = \\frac{k}{x - p} + q \\quad (k \\ne 0)",
    line: "$y = \\frac{k}{x - p} + q$의 그래프는 두 점근선 $x = p$, $y = q$에 한없이 다가가요.",
  },
};

export default lesson;
