/**
 * 무리식과 무리함수(고1 공통수학2, 유리함수와 무리함수).
 * 그림 언어: y = x²(x ≥ 0)를 y = x 거울(주황 점선)에 비친 곡선. 시작점(주황 점)에서 한쪽으로만 뻗고,
 * 정의역 = 초록 띠, 치역 = 파란 띠.
 * 흐름: 거울에 비친 반쪽 포물선 → 근호 안은 0 이상(정의역) → 시작점째 옮기기 → 뻗는 네 방향 → 무리식의 계산(분모의 유리화)
 * 위젯: FuncInverseMirror(kind "sq"), FuncRootCurveShifter, SquareDiffCutter(중3 제곱의 차 그림을 다시 씀)
 */
import type { Lesson } from "@/content/types";
import type { FuncRootCurveShifterState } from "@/widgets/FuncRootCurveShifter";

const root = (s: unknown): FuncRootCurveShifterState | null =>
  s && typeof s === "object" && "dir" in s && "throughMarks" in s && "s" in s ? (s as FuncRootCurveShifterState) : null;

const lesson: Lesson = {
  conceptId: "h1-irrational-function",

  hook: {
    title: "넓이가 네 배면 한 변은?",
    comic: [
      {
        scene: "outdoors",
        narration: "학교 텃밭",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "minseo", mood: "neutral", pose: "stand" }],
        prop: { item: "ruler", label: "한 변 2 m" },
        lines: [
          { who: "doyun", text: "정사각형 텃밭을 4\u00a0m²에서 16\u00a0m²로, 네\u00a0배로 늘린대." },
          { who: "minseo", text: "지금 한\u00a0변은 2\u00a0m야. 2 × 2 = 4니까." },
        ],
      },
      {
        scene: "outdoors",
        actors: [{ who: "minseo", mood: "thinking", pose: "point" }, { who: "doyun", mood: "thinking", pose: "think" }],
        lines: [
          { who: "minseo", text: "넓이가 네\u00a0배면 한\u00a0변도 네\u00a0배, 2 × 4 = 8\u00a0m야." },
          { who: "doyun", text: "8\u00a0m는 너무 길어 보이는데. 난 4\u00a0m 같아." },
        ],
      },
      {
        scene: "outdoors",
        actors: [{ who: "harin", mood: "thinking", pose: "think" }],
        lines: [
          { who: "harin", text: "넓이를 네\u00a0배로 하면 한\u00a0변은 몇\u00a0배가 될까? 왜 그럴까?" },
        ],
      },
    ],
    md: "곡선 위의 파란 점을 오른쪽으로 끌면서 초록 막대(넓이 $x$)와 파란 막대(한 변 $y = \\sqrt{x}$)를 비교해 보세요. 넓이가 1, 4, 9, 16일 때 한 변은 얼마인가요?",
    widget: { widget: "FuncRootCurveShifter", params: { lock: true, probe: true, probeX: 1, bands: false, ghost: false, view: [-1, 17, -1, 5] } },
  },

  steps: [
    {
      id: "mirror-of-square",
      title: "반쪽 포물선을 거울에 비추면",
      blocks: [
        {
          type: "widget",
          widget: "FuncInverseMirror",
          params: { kind: "sq", px: 1, fullToggle: true, view: [-3, 5, -3, 5] },
          caption: "P를 끌고 '접기'를 끝까지 밀어 보세요. 그다음 'x < 0 쪽도 그리기'를 켜고 다시 접어 보세요. 무엇이 달라지나요?",
        },
        {
          type: "anim",
          anim: "H1IrrationalGardenSide",
          caption: "텃밭의 넓이와 한 변을 점으로 찍어 이어 보세요. 넓이가 네 배가 될 때 한 변은 몇 배인지도 보세요.",
        },
        {
          type: "check",
          key: "mirror-of-square.see",
          question: {
            kind: "numeric",
            prompt: "$4\\text{ m}^2$ 텃밭을 넓이가 **25배**인 $100\\text{ m}^2$ 텃밭으로 늘리면, 한 변은 몇 배가 될까요?",
            answer: 5,
            unit: "배",
            hints: ["$100\\text{ m}^2$ 정사각형의 한 변은 몇 m일까요?", "처음 한 변 $2$ m와 비교해요."],
            explain: "$10 \\times 10 = 100$이라 새 텃밭의 한 변은 10 m예요. 처음 2 m의 5배예요. 넓이가 25배여도 한 변은 5배예요.",
          },
        },
        {
          type: "text",
          md: "그림의 곡선 $y = \\sqrt{x}$는 어디서 왔을까요? $y = x^2$에서 $x \\ge 0$인 반쪽만 쓰면 일대일대응이라 역함수가 있어요. 거울 $y = x$에 비추면 $P(2, 4)$가 $P'(4, 2)$로 가요. \"제곱해서 4가 되는 양수는 2\", 곧 $\\sqrt{4} = 2$예요.\n\n포물선 전체를 비추면 옆으로 누운 곡선이 되어 세로선과 두 번 만나요. 함수가 아니에요. 그래서 반쪽만 써요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "무리함수 y = √x",
          md: "$y = \\sqrt{x}$는 $y = x^2$ $(x \\ge 0)$의 **역함수**예요. 그래프는 반쪽 포물선을 직선 $y = x$에 대하여 대칭이동한 곡선이고, 정의역은 $\\{x \\mid x \\ge 0\\}$, 치역은 $\\{y \\mid y \\ge 0\\}$이에요.",
        },
        {
          type: "check",
          key: "mirror-of-square.3",
          question: {
            kind: "numeric",
            prompt: "$y = x^2$ $(x \\ge 0)$의 그래프가 점 $(3, 9)$를 지나요. $y = \\sqrt{x}$의 그래프 위의 점 $(9, b)$에서 $b$의 값은 얼마일까요?",
            answer: 3,
            hints: ["거울에 비치면 좌표가 맞바뀌어요."],
            explain: "$(3, 9)$를 직선 $y = x$에 비추면 $(9, 3)$이에요. 실제로 $\\sqrt{9} = 3$이에요.",
          },
        },
      ],
    },
    {
      id: "inside-root",
      title: "근호 안은 0 이상",
      blocks: [
        {
          type: "widget",
          widget: "FuncRootCurveShifter",
          params: { p: 2, q: 0, lock: ["dir", "q"] },
          caption: "주황 시작점을 좌우로 끌어 보세요. 초록 띠(그릴 수 있는 x)는 어디서 시작하나요?",
        },
        {
          type: "text",
          md: "$\\sqrt{x - 2}$에서 근호($\\sqrt{\\ }$) 안의 $x - 2$가 음수이면 값이 없어요. 제곱해서 음수가 되는 실수는 없으니까요. 그래서 $x - 2 \\ge 0$, 곧 $x \\ge 2$일 때만 그래프가 있어요.\n\n$\\sqrt{x - 2}$처럼 근호 안에 문자가 있고 유리식으로 고칠 수 없는 식을 **무리식**, $y$가 $x$에 대한 무리식인 함수를 **무리함수**라 해요. 정의역을 따로 말하지 않으면 늘 \"근호 안 $\\ge 0$\"인 실수 전체로 봐요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "무리함수 $y = \\sqrt{ax + b}$의 정의역은 근호 안이 0 이상인 $x$, 곧 $\\{x \\mid ax + b \\ge 0\\}$이에요. 근호 안이 0이 되는 곳이 그래프의 **시작점**이에요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "무리함수 $y = \\sqrt{6 - 2x}$의 정의역에 속하는 **자연수**는 모두 몇 개일까요?",
            answer: 3,
            unit: "개",
            hints: ["$6 - 2x \\ge 0$을 풀어요.", "$x \\le 3$인 자연수를 세요."],
            explain: "$6 - 2x \\ge 0$에서 $x \\le 3$이에요. 이 가운데 자연수는 1, 2, 3으로 3개예요. $x = 4$를 넣으면 $\\sqrt{-2}$가 되어 값이 없어요.",
          },
        },
      ],
    },
    {
      id: "shift",
      title: "시작점째 옮기기",
      blocks: [
        {
          type: "widget",
          widget: "FuncRootCurveShifter",
          params: { lock: ["dir"] },
          caption: "주황 시작점을 끌어 보세요. 시작점의 좌표와 식의 두 수는 어떻게 이어져 있나요?",
        },
        {
          type: "text",
          md: "흐린 점선이 $y = \\sqrt{x}$예요. 시작점을 오른쪽으로 $p$, 위로 $q$만큼 옮기면 곡선도 모양 그대로 따라와요. 포물선, 유리함수 곡선을 옮길 때와 똑같아요.\n\n시작점이 $(p, q)$로 가니 초록 띠는 $x \\ge p$, 파란 띠는 $y \\ge q$가 돼요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "$y = \\sqrt{x - p} + q$의 그래프는 $y = \\sqrt{x}$의 그래프를 $x$축의 방향으로 $p$만큼, $y$축의 방향으로 $q$만큼 평행이동한 것이에요. 시작점은 $(p, q)$, 정의역은 $\\{x \\mid x \\ge p\\}$, 치역은 $\\{y \\mid y \\ge q\\}$예요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$y = \\sqrt{x + 1} - 2$의 그래프의 시작점은 어디일까요?",
            choices: ["$(1, -2)$", "$(-1, 2)$", "$(-1, -2)$", "$(1, 2)$"],
            answer: 2,
            hints: ["근호 안이 0이 되는 $x$를 찾아요.", "그때 $y$는 $\\sqrt{0} - 2$예요."],
            explain: "$x + 1 = 0$에서 $x = -1$이고, 그때 $y = 0 - 2 = -2$예요. 시작점은 $(-1, -2)$예요. $x + 1 = x - (-1)$이니 왼쪽으로 1, 아래로 2만큼 옮긴 거예요.",
          },
        },
      ],
    },
    {
      id: "four-directions",
      title: "뻗는 네 방향",
      blocks: [
        {
          type: "widget",
          widget: "FuncRootCurveShifter",
          params: { lock: ["p", "q"] },
          caption: "네 방향을 하나씩 골라 보세요. 식에서 −가 붙는 자리가 어떻게 달라지나요?",
        },
        {
          type: "text",
          md: "근호 **안에** $-$가 붙으면($\\sqrt{-x}$) 근호 안이 0 이상이려면 $x \\le 0$이어야 하니 곡선이 **왼쪽**으로 뻗어요. $y$축에 대하여 대칭이동한 모양이에요.\n\n근호 **앞에** $-$가 붙으면($-\\sqrt{x}$) 값이 모두 0 이하라 곡선이 **아래**로 뻗어요. $x$축에 대하여 대칭이동한 모양이에요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "$y = \\sqrt{ax}$, $y = -\\sqrt{ax}$에서 **$a$의 부호는 좌우**(양수면 오른쪽, 음수면 왼쪽), **근호 앞의 부호는 위아래**(+면 위, −면 아래)를 정해요. 여기에 평행이동을 더하면 $y = \\pm\\sqrt{a(x - p)} + q$예요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$y = -\\sqrt{-x}$의 그래프는 $y = \\sqrt{x}$의 그래프를 어떻게 옮긴 것일까요?",
            choices: ["$x$축에 대하여 대칭이동", "$y$축에 대하여 대칭이동", "원점에 대하여 대칭이동", "직선 $y = x$에 대하여 대칭이동"],
            answer: 2,
            hints: ["안의 $-$는 좌우를, 앞의 $-$는 위아래를 뒤집어요.", "좌우와 위아래를 모두 뒤집으면?"],
            explain: "안의 $-$로 $y$축 대칭, 앞의 $-$로 $x$축 대칭을 함께 하면 원점에 대하여 대칭이동한 것이에요. 곡선이 원점에서 왼쪽 아래로 뻗어요.",
          },
        },
      ],
    },
    {
      id: "rationalize",
      title: "무리식의 계산: 분모의 유리화",
      blocks: [
        {
          type: "widget",
          widget: "SquareDiffCutter",
          params: { a: 5, b: 3 },
          caption: "중3 때 본 그림이에요. 조각을 옮겨 (A + B)(A − B) = A² − B²를 다시 확인해 보세요.",
        },
        {
          type: "text",
          md: "무리식도 수처럼 계산해요. 특히 분모에 근호가 있으면 이 넓이 그림의 공식으로 근호를 없애요. 큰 정사각형의 한 변을 $A = \\sqrt{x + 1}$, 작은 것을 $B = \\sqrt{x}$라 하면 $A^2 - B^2 = (x + 1) - x = 1$이에요.\n\n그래서 분모 $A + B$에 $A - B$를 위아래로 곱하면 분모가 1이 돼요.",
        },
        { type: "math", tex: "\\frac{1}{\\sqrt{x+1} + \\sqrt{x}} = \\frac{\\sqrt{x+1} - \\sqrt{x}}{(x+1) - x}" },
        { type: "math", tex: "= \\sqrt{x+1} - \\sqrt{x}" },
        {
          type: "callout",
          tone: "idea",
          md: "분모가 $\\sqrt{a} + \\sqrt{b}$ 꼴이면 분자와 분모에 $\\sqrt{a} - \\sqrt{b}$를 곱해 $(\\sqrt{a})^2 - (\\sqrt{b})^2 = a - b$로 만들어요. 이것을 **분모의 유리화**라 해요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$\\frac{2}{\\sqrt{x + 2} + \\sqrt{x}}$의 분모를 유리화한 것은 무엇일까요?",
            choices: ["$\\sqrt{x + 2} + \\sqrt{x}$", "$\\sqrt{x + 2} - \\sqrt{x}$", "$2\\sqrt{x + 2} - 2\\sqrt{x}$", "$\\frac{2}{2x + 2}$"],
            answer: 1,
            hints: ["분자와 분모에 $\\sqrt{x + 2} - \\sqrt{x}$를 곱해요.", "분모는 $(x + 2) - x = 2$가 돼요."],
            explain: "분모는 $(\\sqrt{x + 2})^2 - (\\sqrt{x})^2 = 2$, 분자는 $2(\\sqrt{x + 2} - \\sqrt{x})$예요. 2로 약분하면 $\\sqrt{x + 2} - \\sqrt{x}$예요.",
          },
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-use",
      question: "무리함수는 이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "'천천히 커지는' 관계가 많아요. 정사각형의 넓이가 4배가 되어도 한 변은 2배예요. 공을 떨어뜨리면 땅에 닿기까지 걸리는 시간은 높이의 제곱근에 비례해서, 높이 5 m에서 약 1초라면 높이 20 m에서는 약 2초예요. 높이가 4배인데 시간은 2배예요.",
        },
      ],
      children: [
        {
          id: "why-slow",
          question: "√x는 왜 갈수록 천천히 커져요?",
          answer: [
            {
              type: "text",
              md: "$y = x^2$은 갈수록 **빨리** 커지는 곡선(가팔라지는 곡선)이에요. 거울 $y = x$에 비추면 가로와 세로가 맞바뀌니, 가파른 곳은 **완만한** 곳이 돼요. 그래서 $\\sqrt{x}$는 $x$가 1 → 4 → 9로 크게 늘어야 $y$가 1 → 2 → 3으로 하나씩 커져요.",
            },
          ],
          leadsTo: "m3-square-root",
        },
      ],
    },
    {
      id: "why-nonnegative",
      question: "근호 안은 왜 0 이상이어야 해요?",
      answer: [
        {
          type: "text",
          md: "$\\sqrt{a}$는 \"제곱해서 $a$가 되는 0 이상의 수\"예요. 그런데 어떤 실수를 제곱해도 0 이상이라, 제곱해서 $-4$가 되는 실수는 없어요. 그래서 실수의 세계에서는 근호 안이 음수이면 값이 없어요.",
        },
      ],
      children: [
        {
          id: "why-square-nonnegative",
          question: "실수를 제곱하면 왜 늘 0 이상이에요?",
          answer: [
            {
              type: "text",
              md: "양수 × 양수는 양수, 음수 × 음수도 양수, 0 × 0은 0이에요. 제곱은 같은 수끼리 곱하는 것이라 부호가 같아서, 결과가 음수가 될 수 없어요.",
            },
          ],
          leadsTo: "m1-integer-mul-div",
        },
      ],
    },
    {
      id: "why-half",
      question: "√x의 그래프는 왜 반쪽뿐이에요? 포물선은 양쪽인데요.",
      answer: [
        {
          type: "text",
          md: "$\\sqrt{x}$는 제곱근 가운데 **양수인 것 하나**만 가리키기로 약속한 기호예요. 그래서 $y$가 음수인 아래쪽 반은 없어요. 아래쪽 반은 $y = -\\sqrt{x}$의 그래프예요. 두 반쪽을 합친 옆으로 누운 곡선은 세로선과 두 번 만나니 함수가 아니에요.",
        },
      ],
      children: [
        {
          id: "why-sqrt4",
          question: "√4는 2와 −2 둘 다 아니에요?",
          answer: [
            {
              type: "text",
              md: "4의 **제곱근**은 2와 $-2$ 두 개예요. 하지만 기호 $\\sqrt{4}$는 그 가운데 양수인 2만 뜻하고, $-2$는 $-\\sqrt{4}$로 써요. 그래야 $\\sqrt{x}$가 값 하나를 내놓는 함수가 돼요.",
            },
          ],
          leadsTo: "m3-square-root",
        },
      ],
    },
    {
      id: "why-minus-inside",
      question: "근호 안에 −가 붙으면 왜 왼쪽으로 뻗어요?",
      answer: [
        {
          type: "text",
          md: "$y = \\sqrt{-x}$에서 근호 안 $-x$가 0 이상이려면 $x \\le 0$이어야 해요. 그리고 $x = -4$일 때의 값 $\\sqrt{4} = 2$가 원래 $x = 4$일 때의 값과 같아요. 곧 원래 곡선을 $y$축을 거울로 좌우만 뒤집은 것이에요.",
        },
      ],
      children: [
        {
          id: "why-reflect-rule",
          question: "x 대신 −x를 넣으면 왜 y축 대칭이에요?",
          answer: [
            {
              type: "text",
              md: "점 $(a, b)$를 $y$축에 대하여 대칭이동하면 $(-a, b)$예요. 원래 곡선 위에서 $x = a$일 때 $y = b$였다면, 새 곡선에서는 $x = -a$일 때 $y = b$가 되어야 해요. $x$ 자리에 $-x$를 넣으면 꼭 그렇게 돼요.",
            },
          ],
          leadsTo: "h1-figure-transform",
        },
      ],
    },
    {
      id: "why-rationalize",
      question: "분모의 근호는 왜 굳이 없애요?",
      answer: [
        {
          type: "text",
          md: "분모에 근호가 있으면 값을 어림하거나 다른 식과 더하기가 불편해요. $\\frac{1}{\\sqrt{2}}$보다 $\\frac{\\sqrt{2}}{2}$가 $1.414 \\div 2$로 계산하기 쉽죠. 무리식에서도 $\\sqrt{x + 1} - \\sqrt{x}$처럼 고치면 $x$가 커질 때의 모습을 보기 쉬워져요.",
        },
      ],
      children: [
        {
          id: "why-rationalize-numbers",
          question: "1/√2와 √2/2가 정말 같은 수예요?",
          answer: [
            {
              type: "text",
              md: "분자와 분모에 같은 수 $\\sqrt{2}$를 곱했을 뿐이라 값은 그대로예요. $\\frac{1}{\\sqrt{2}} = \\frac{1 \\times \\sqrt{2}}{\\sqrt{2} \\times \\sqrt{2}} = \\frac{\\sqrt{2}}{2}$이고, $\\sqrt{2} \\times \\sqrt{2} = 2$라서 분모의 근호가 사라져요. 분수에서 분자와 분모에 같은 수를 곱해도 크기가 같은 것과 같은 원리예요.",
            },
          ],
          leadsTo: "m3-radical-mul-div",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "warm-value",
      title: "곡선 위의 값",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$y = \\sqrt{x + 3} - 1$의 그래프에서 $x = 6$일 때 $y$의 값은 얼마일까요?",
        answer: 2,
        hints: ["근호 안은 $6 + 3 = 9$예요."],
        explain: "$\\sqrt{6 + 3} - 1 = \\sqrt{9} - 1 = 3 - 1 = 2$예요.",
      },
    },
    {
      id: "move-start",
      title: "시작점 옮기기",
      level: 1,
      question: {
        kind: "puzzle",
        prompt: "시작점을 옮겨 곡선 $y = \\sqrt{x - p} + q$가 초록 점 두 개 $(2, 1)$, $(6, 3)$을 모두 지나게 해 보세요.",
        widget: "FuncRootCurveShifter",
        params: { lock: ["dir"], marks: [[2, 1], [6, 3]], showEquation: false },
        goal: (s) => {
          const m = root(s);
          return !!m && m.throughMarks;
        },
        hints: ["곡선은 시작점에서 출발해 오른쪽 위로 뻗어요. 두 점 가운데 왼쪽 아래 점이 시작점이 될 수 있을까요?", "시작점을 $(2, 1)$에 두면 $x = 6$일 때 $\\sqrt{4} + 1$이에요."],
        explain: "시작점을 $(2, 1)$에 두면 $y = \\sqrt{x - 2} + 1$이고, $x = 6$에서 $\\sqrt{4} + 1 = 3$이라 두 점을 모두 지나요.",
      },
    },
    {
      id: "left-down",
      title: "왼쪽 아래로 뻗는 곡선",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "시작점이 $(-1, 3)$이고 초록 점 $(-5, 1)$을 지나는 무리함수의 그래프를 만들어 보세요. 방향도 골라야 해요.",
        widget: "FuncRootCurveShifter",
        params: { marks: [[-5, 1]], showEquation: false },
        goal: (s) => {
          const m = root(s);
          return !!m && m.p === -1 && m.q === 3 && m.throughMarks;
        },
        hints: ["초록 점은 시작점보다 왼쪽에, 그리고 아래에 있어요.", "$y = -\\sqrt{-(x + 1)} + 3$에 $x = -5$를 넣어 봐요."],
        explain: "초록 점이 시작점의 왼쪽 아래에 있으니 ↙ 방향, 곧 $y = -\\sqrt{-(x + 1)} + 3$이에요. $x = -5$이면 $-\\sqrt{4} + 3 = 1$이라 맞아요.",
      },
    },
    {
      id: "inverse-value",
      title: "역함수의 값",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "함수 $f(x) = \\sqrt{x - 1}$ $(x \\ge 1)$의 역함수를 $g$라 할 때, $g(3)$의 값은 얼마일까요?",
        answer: 10,
        hints: ["$g(3) = a$이면 $f(a) = 3$이에요.", "$\\sqrt{a - 1} = 3$이면 $a - 1 = 9$예요."],
        explain: "$g(3) = a$라 하면 $f(a) = \\sqrt{a - 1} = 3$이에요. 양변을 제곱하면 $a - 1 = 9$, $a = 10$이에요. 실제로 역함수를 구하면 $g(x) = x^2 + 1$ $(x \\ge 0)$이고 $g(3) = 10$이에요.",
      },
    },
    {
      id: "boss-find-abc",
      title: "시작점으로 식 되찾기",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "무리함수 $y = \\sqrt{ax + b} + c$의 그래프가 점 $(-2, 1)$에서 시작하고 점 $(0, 3)$을 지나요. 상수 $a$, $b$, $c$에 대하여 $a + b + c$의 값은 얼마일까요?",
        answer: 7,
        hints: ["시작점이 $(-2, 1)$이니 $y = \\sqrt{a(x + 2)} + 1$로 놓을 수 있어요.", "$(0, 3)$을 넣으면 $\\sqrt{2a} + 1 = 3$이에요."],
        explain: "시작점이 $(-2, 1)$이니 $y = \\sqrt{a(x + 2)} + 1$이에요. $(0, 3)$을 넣으면 $\\sqrt{2a} = 2$, $2a = 4$, $a = 2$예요. $y = \\sqrt{2x + 4} + 1$이니 $b = 4$, $c = 1$이고 $a + b + c = 7$이에요. $a > 0$이라 오른쪽으로 뻗어 $(0, 3)$을 지나는 것도 맞아요.",
      },
    },
  ],

  outro: [
    {
      scene: "outdoors",
      actors: [{ who: "minseo", mood: "surprised", pose: "stand" }, { who: "doyun", mood: "happy", pose: "point" }],
      prop: { item: "paper", label: "√16 = 4" },
      lines: [
        { who: "minseo", text: "16\u00a0m²면 한\u00a0변은 4\u00a0m구나. 네\u00a0배가 아니라 두\u00a0배였어." },
        { who: "doyun", text: "8\u00a0m였으면 넓이가 64\u00a0m²였을 거야." },
      ],
    },
    {
      scene: "outdoors",
      actors: [{ who: "harin", mood: "happy", pose: "point" }, { who: "minseo", mood: "happy", pose: "stand" }],
      lines: [
        { who: "harin", text: "4\u00a0m² 텃밭 네\u00a0개를 붙이면 한\u00a0변에 두\u00a0개씩이구나!" },
        { who: "minseo", text: "넓이를 늘려도 한\u00a0변은 천천히 길어지는 게 $y = \\sqrt{x}$야." },
      ],
    },
  ],

  summary: {
    picture: { anim: "H1IrrationalGardenSide" },
    tex: "y = \\sqrt{x - p} + q",
    line: "$y = x^2$ $(x \\ge 0)$의 역함수 $y = \\sqrt{x}$를 옮긴 곡선이에요. 시작점은 $(p, q)$예요.",
  },
};

export default lesson;
