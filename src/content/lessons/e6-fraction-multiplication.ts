/**
 * 기초 다지기: 분수의 곱셈(초5 내용을 다시 확인하는 초6).
 * 한 가지 그림을 끝까지 쓴다: 정사각형 한 판(케이크 한 판 = 1).
 * - 주황 = 곱해지는 수(가로 띠, 남은 케이크), 보라 = 곱한 결과(진하게 겹친 칸, 먹은 부분), 파랑 = 곱하는 수(세로 띠).
 * - '(분수)의 (분수)' = 남은 주황을 다시 똑같이 잘라 몇 층을 먹기(E6BasicNumCakeCutter).
 *   가로 선을 판 전체로 늘리면 한 판이 '분모 × 분모'칸, 보라가 '분자 × 분자'칸이 된다.
 * 위젯: E6BasicNumCakeCutter(케이크 두 번 자르기), FractionAreaGrid(가로 × 세로 넓이판)
 * 움직이는 그림: E6CakeCutTwice(도입의 케이크 3/4의 2/3 — 가로 선을 판 전체로 늘려 12칸 중 6칸 = 1/2)
 */
import type { Lesson } from "@/content/types";
import type { FractionAreaGridState } from "@/widgets/FractionAreaGrid";

const grid = (s: unknown): FractionAreaGridState | null =>
  s && typeof s === "object" && "num" in s && "den" in s ? (s as FractionAreaGridState) : null;

const lesson: Lesson = {
  conceptId: "e6-fraction-multiplication",

  hook: {
    title: "남은 케이크의 3분의 2",
    comic: [
      {
        scene: "kitchen",
        narration: "생일 파티 다음 날",
        actors: [{ who: "doyun", mood: "happy" }, { who: "parent", name: "아빠", mood: "happy" }],
        prop: { item: "cake", label: "남은 케이크 $\\frac{3}{4}$" },
        lines: [
          { who: "doyun", text: "파티하고 케이크가 $\\frac{3}{4}$ 남았어요." },
          { who: "parent", text: "남은 것의 $\\frac{2}{3}$는 오늘 우리 가족이 먹자." },
        ],
      },
      {
        scene: "kitchen",
        actors: [{ who: "junho", mood: "proud", pose: "point" }, { who: "minseo", mood: "thinking", pose: "think" }],
        lines: [
          { who: "junho", text: "그럼 가족은 케이크의 $\\frac{2}{3}$를 먹는 거네!" },
          { who: "minseo", text: "한 판이 아니라 남은 것의 $\\frac{2}{3}$인데?" },
        ],
      },
      {
        scene: "kitchen",
        actors: [{ who: "harin", mood: "thinking", pose: "think" }, { who: "pago", pose: "peek", mood: "thinking" }],
        lines: [{ who: "pago", text: "가족이 먹는 건 한\u00a0판의 얼마일까요? $\\frac{2}{3}$보다 많을까요, 적을까요?" }],
      },
    ],
    md: "아래 정사각형이 케이크 한 판, **주황**이 남은 $\\frac{3}{4}$이에요. ②를 눌러 주황만 다시 3층으로 잘라 2층(**보라**)을 먹으면, 보라는 한 판의 얼마쯤일까요?",
    widget: { widget: "E6BasicNumCakeCutter", params: { a: 3, b: 4, c: 2, d: 3, stage: 1, lock: ["a", "b", "c", "d"] } },
  },

  steps: [
    {
      id: "times-natural",
      title: "(분수) × (자연수): 같은 양을 여러 번",
      blocks: [
        {
          type: "text",
          md: "정사각형 한 판이 1이에요. 아래에서 가로 **주황** $\\frac{2}{5}$(5조각 중 2조각)짜리 띠를 세로로 3층 쌓아 **보라**로 칠했어요. $\\frac{2}{5}$를 3번 더한 것, 곧 $\\frac{2}{5} \\times 3$이에요.",
        },
        {
          type: "widget",
          widget: "FractionAreaGrid",
          params: { a: 2, b: 5, c: 3, d: 1, maxY: 3, lock: ["d"] },
          caption: "진한 칸은 모두 몇 개인가요? 한 칸의 크기는 얼마인가요? 층 수를 바꿔 보세요.",
        },
        { type: "math", tex: "\\begin{aligned} \\frac{2}{5} \\times 3 &= \\frac{2}{5} + \\frac{2}{5} + \\frac{2}{5} \\\\ &= \\frac{2 \\times 3}{5} = \\frac{6}{5} = 1\\frac{1}{5} \\end{aligned}" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$\\frac{3}{8} \\times 4$를 계산해 보세요.",
            answer: 3 / 2,
            hints: ["$\\frac{3}{8}$을 4번 더한 것과 같아요.", "분자에 4를 곱하고, 약분할 수 있으면 약분해요."],
            explain: "$\\frac{3}{8} \\times 4 = \\frac{3 \\times 4}{8} = \\frac{12}{8} = \\frac{3}{2} = 1\\frac{1}{2}$이에요. 처음에 8과 4를 4로 약분해 $\\frac{3}{2}$으로 계산해도 돼요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "(분수) × (자연수)는 **분자에 자연수를 곱해요**. 보라 칸 한 칸의 크기($\\frac{1}{5}$, 분모)는 그대로이고 칸 수만 늘어나요.",
        },
      ],
    },
    {
      id: "natural-times",
      title: "(자연수) × (분수): ~의 몇 분의 몇",
      blocks: [
        {
          type: "text",
          md: "이번에는 판 3개를 옆으로 이었어요(**주황** 가로 3). 판마다 아래에서 $\\frac{2}{3}$만큼(**파랑** 세로)을 칠하면 **보라**가 돼요. '3의 $\\frac{2}{3}$', 곧 $3 \\times \\frac{2}{3}$예요.",
        },
        {
          type: "widget",
          widget: "FractionAreaGrid",
          params: { a: 3, b: 1, c: 2, d: 3, maxX: 3, lock: ["b"] },
          caption: "진한 부분을 모으면 정사각형 몇 개가 되나요? 세로를 바꿔 보세요. 세로가 1보다 작으면 넓이는 가로 3보다 어떻게 되나요?",
        },
        { type: "math", tex: "3 \\times \\frac{2}{3} = \\frac{3 \\times 2}{3} = \\frac{6}{3} = 2" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$12 \\times \\frac{3}{4}$을 계산해 보세요.",
            answer: 9,
            hints: ["12의 $\\frac{3}{4}$이에요. 먼저 12의 $\\frac{1}{4}$은 얼마인가요?", "12의 $\\frac{1}{4}$은 3이에요. 그 3배는?"],
            explain: "12의 $\\frac{1}{4}$은 $12 \\div 4 = 3$이고, $\\frac{3}{4}$은 그 3배인 **9**예요. 식으로는 $\\frac{12 \\times 3}{4} = \\frac{36}{4} = 9$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "1보다 작은 분수를 곱하면 결과가 **처음 수보다 작아져요**. '12의 $\\frac{3}{4}$'은 12의 일부니까요. 곱셈이라고 늘 커지는 것은 아니에요.",
        },
      ],
    },
    {
      id: "frac-times-frac",
      title: "(분수) × (분수): 남은 것을 또 자르기",
      blocks: [
        {
          type: "text",
          md: "케이크가 $\\frac{2}{3}$(**주황**) 남았는데, **남은 것의** $\\frac{3}{4}$(**보라**)을 먹었어요. ①→②→③을 차례로 눌러 보세요.",
        },
        {
          type: "widget",
          widget: "E6BasicNumCakeCutter",
          params: { a: 2, b: 3, c: 3, d: 4, stage: 1 },
          caption: "③에서 가로 선을 판 전체로 늘리면 한 판은 몇 칸이 되나요? 보라는 몇 칸인가요? 조각 수를 바꿔 보세요.",
        },
        { type: "anim", anim: "E6CakeCutTwice", caption: "도입의 케이크(남은 $\\frac{3}{4}$의 $\\frac{2}{3}$)예요. 가로 선을 판 전체로 늘리면 몇 칸이 되는지 보세요." },
        {
          type: "text",
          md: "위젯의 케이크도 같은 방법으로 세어 봐요. 한 판이 세로로 3조각, 가로로 4층이라 $3 \\times 4 = 12$칸이에요. 보라는 주황 2조각 안의 3층이라 $2 \\times 3 = 6$칸이에요. 도입의 케이크와 자르는 순서가 반대여도 먹은 것은 똑같이 한 판의 $\\frac{6}{12}$이에요.",
        },
        { type: "math", tex: "\\frac{2}{3} \\times \\frac{3}{4} = \\frac{2 \\times 3}{3 \\times 4} = \\frac{6}{12} = \\frac{1}{2}" },
        {
          type: "check",
          key: "frac-times-frac.4",
          question: {
            kind: "numeric",
            prompt: "$\\frac{2}{5} \\times \\frac{3}{4}$을 기약분수로 나타내 보세요.",
            answer: 3 / 10,
            hints: ["분자끼리, 분모끼리 곱해요.", "$\\frac{6}{20}$을 약분해 보세요."],
            explain: "$\\frac{2}{5} \\times \\frac{3}{4} = \\frac{2 \\times 3}{5 \\times 4} = \\frac{6}{20} = \\frac{3}{10}$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "분수의 곱셈",
          md: "**분자는 분자끼리, 분모는 분모끼리** 곱해요. 분모끼리의 곱은 '한 판을 몇 칸으로 나누었는지', 분자끼리의 곱은 '그중 보라가 몇 칸인지'예요.\n'~의'는 곱셈이에요. '$\\frac{2}{3}$의 $\\frac{3}{4}$'은 $\\frac{2}{3} \\times \\frac{3}{4}$이에요.",
        },
      ],
    },
    {
      id: "mixed",
      title: "대분수의 곱셈",
      blocks: [
        {
          type: "text",
          md: "이번에는 **주황** 가로가 판 하나 반, 곧 $1\\frac{1}{2}$이에요. 반쪽 조각으로 세면 3조각이라 $\\frac{3}{2}$이에요. 여기에 세로 $\\frac{2}{3}$(**파랑**)을 곱해요.",
        },
        {
          type: "widget",
          widget: "FractionAreaGrid",
          params: { a: 3, b: 2, c: 2, d: 3, maxX: 2 },
          caption: "가로가 1보다 길어요. 보라 칸을 모으면 정사각형 몇 개가 되나요?",
        },
        { type: "math", tex: "1\\frac{1}{2} \\times \\frac{2}{3} = \\frac{3}{2} \\times \\frac{2}{3} = \\frac{6}{6} = 1" },
        {
          type: "callout",
          tone: "warn",
          md: "대분수끼리 곱할 때 자연수는 자연수끼리, 분수는 분수끼리 곱하면 틀려요.\n$2\\frac{1}{4} \\times 1\\frac{1}{3}$을 $2 \\times 1 + \\frac{1}{4} \\times \\frac{1}{3} = 2\\frac{1}{12}$로 하면 안 돼요. 넓이판에서 빠뜨린 칸이 생기거든요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$2\\frac{1}{4} \\times 1\\frac{1}{3}$을 계산해 보세요.",
            answer: 3,
            hints: ["두 대분수를 먼저 가분수로 바꿔요.", "$\\frac{9}{4} \\times \\frac{4}{3}$에서 약분할 수 있는 것을 찾아보세요."],
            explain: "$2\\frac{1}{4} = \\frac{9}{4}$, $1\\frac{1}{3} = \\frac{4}{3}$예요. $\\frac{9}{4} \\times \\frac{4}{3} = \\frac{36}{12} = 3$이에요. 곱하기 전에 4끼리, 9와 3을 약분하면 $\\frac{3}{1} \\times \\frac{1}{1} = 3$으로 더 빨라요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "대분수의 곱셈은 **가분수로 바꾸고 → 약분할 수 있으면 약분하고 → 분자끼리·분모끼리 곱해요**.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-multiply-dens",
      question: "덧셈은 분모를 그대로 두는데, 곱셈은 왜 분모끼리 곱해요?",
      answer: [
        {
          type: "text",
          md: "덧셈은 **같은 크기의 조각을 모으는 일**이라 조각 크기(분모)가 바뀌지 않아요. 곱셈은 조각을 **다시 잘게 자르는 일**이에요. 가로로 3등분, 세로로 4등분하면 한 칸이 $\\frac{1}{12}$이 되듯, 분모가 곱해져요.",
        },
      ],
      children: [
        {
          id: "why-add-common",
          question: "덧셈에서는 왜 분모를 같게 맞춰야 해요?",
          answer: [
            {
              type: "text",
              md: "조각 크기가 같아야 '몇 조각'을 그냥 더할 수 있어서예요. $\\frac{1}{2} + \\frac{1}{3}$은 큰 조각 1개와 작은 조각 1개라 2조각이라고 말할 수 없어요. 통분해서 $\\frac{3}{6} + \\frac{2}{6} = \\frac{5}{6}$로 계산해요.",
            },
          ],
          leadsTo: "e6-reduce-common-denominator",
        },
      ],
    },
    {
      id: "why-smaller",
      question: "곱했는데 왜 더 작아져요?",
      answer: [
        {
          type: "text",
          md: "1보다 작은 분수를 곱하는 것은 '그것의 **일부**'를 구하는 일이에요. 12의 $\\frac{3}{4}$은 12를 넷으로 나눈 것 중 셋이라 12보다 작아요. 케이크 그림에서도 보라 부분은 늘 주황 부분 안에 들어 있어서 주황보다 작아요.",
        },
      ],
      children: [
        {
          id: "why-when-bigger",
          question: "그럼 곱해서 커지는 때는 언제예요?",
          answer: [
            {
              type: "text",
              md: "**1보다 큰 수**를 곱할 때예요. $6 \\times 1\\frac{1}{2} = 9$처럼요. 곱하는 수가 1보다 크면 커지고, 1보다 작으면 작아지고, 1이면 그대로예요.",
            },
          ],
          children: [
            {
              id: "why-times-one",
              question: "1을 곱하면 왜 그대로예요?",
              answer: [
                {
                  type: "text",
                  md: "'6의 1배'는 6 한 개, 곧 6 그대로예요. 넓이판에서 세로를 1로 하면 가로 띠 전체가 진해져서 넓이가 가로 길이와 같아져요. $\\frac{3}{3}$, $\\frac{4}{4}$처럼 크기가 1인 분수를 곱해도 마찬가지예요.",
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: "why-cancel-first",
      question: "왜 곱하기 전에 약분해도 돼요?",
      answer: [
        {
          type: "text",
          md: "$\\frac{2}{3} \\times \\frac{9}{10} = \\frac{2 \\times 9}{3 \\times 10}$처럼 결국 **하나의 분수**가 돼요. 분자 쪽의 9와 분모 쪽의 3이 함께 3으로 나누어떨어지니, 그 분수를 약분하는 것과 같아요. 어느 분수에 있든 분자와 분모의 공약수면 약분할 수 있어요.",
        },
      ],
      children: [
        {
          id: "why-cancel-after",
          question: "곱하고 나서 약분해도 답이 같아요?",
          answer: [
            {
              type: "text",
              md: "같아요. $\\frac{18}{30}$을 6으로 약분하면 $\\frac{3}{5}$, 먼저 약분해서 $\\frac{1}{1} \\times \\frac{3}{5}$으로 해도 $\\frac{3}{5}$이에요. 먼저 약분하면 곱할 수가 작아져 계산이 편할 뿐이에요.",
            },
          ],
          leadsTo: "e6-reduce-common-denominator",
        },
      ],
    },
    {
      id: "why-of-is-times",
      question: "'~의'가 왜 곱셈이에요?",
      answer: [
        {
          type: "text",
          md: "'6의 $\\frac{1}{3}$'은 6을 똑같이 셋으로 나눈 것 중 하나, 곧 2예요. 그리고 $6 \\times \\frac{1}{3} = \\frac{6}{3} = 2$도 2예요. 자연수에서 '3의 4배'를 $3 \\times 4$로 쓰듯, '몇 배'가 분수일 때도 곱셈으로 써요.",
        },
      ],
      children: [
        {
          id: "why-one-third-share",
          question: "그럼 6의 3분의 1은 6 ÷ 3과 같아요?",
          answer: [
            {
              type: "text",
              md: "네, 같아요. 똑같이 셋으로 나누는 것이 $\\frac{1}{3}$이니까요. 이 생각이 분수의 나눗셈으로 이어져요. '÷3'과 '$\\times \\frac{1}{3}$'이 같다는 것을 기억해 두세요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-use-fraction-times",
      question: "분수의 곱셈은 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "'**~의 몇 분의 몇**'을 구할 때마다 써요. 빵 만드는 법에 밀가루가 $\\frac{3}{4}$컵인데 절반만 만들려면 $\\frac{3}{4}$의 $\\frac{1}{2}$, 곧 $\\frac{3}{4} \\times \\frac{1}{2} = \\frac{3}{8}$컵이 필요해요. 텃밭의 $\\frac{2}{5}$에 채소를 심고 그중 $\\frac{1}{3}$에 상추를 심으면, 상추밭은 텃밭 전체의 $\\frac{2}{15}$예요.",
        },
      ],
      children: [
        {
          id: "why-of-of",
          question: "'~의 ~의'처럼 두 번 나오면요?",
          answer: [
            {
              type: "text",
              md: "케이크를 **세 번** 자르는 것과 같아요. 남은 것을 자르고, 거기서 또 잘라요. 그래서 세 분수를 차례로 곱하면 돼요. $\\frac{1}{2}$의 $\\frac{1}{2}$의 $\\frac{1}{2}$은 $\\frac{1}{2} \\times \\frac{1}{2} \\times \\frac{1}{2} = \\frac{1}{8}$이에요.",
            },
          ],
        },
      ],
    },
  ],

  challenges: [
    {
      id: "five-sixths-3",
      title: "분수 × 자연수",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$\\frac{5}{6} \\times 3$을 계산해 보세요.",
        answer: 5 / 2,
        hints: ["분자에 3을 곱하고 약분해 보세요."],
        explain: "$\\frac{5}{6} \\times 3 = \\frac{15}{6} = \\frac{5}{2} = 2\\frac{1}{2}$이에요.",
      },
    },
    {
      id: "quarter-two-sevenths",
      title: "분수 × 분수",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$\\frac{1}{4} \\times \\frac{2}{7}$를 기약분수로 나타내 보세요.",
        answer: 1 / 14,
        hints: ["분자끼리, 분모끼리 곱해요."],
        explain: "$\\frac{1}{4} \\times \\frac{2}{7} = \\frac{2}{28} = \\frac{1}{14}$이에요.",
      },
    },
    {
      id: "make-half",
      title: "절반 만들기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "가로는 $\\frac{2}{3}$로 정해져 있어요. 세로를 알맞게 바꿔 진한 부분의 넓이가 **정사각형의 절반**($\\frac{1}{2}$)이 되게 해 보세요.",
        widget: "FractionAreaGrid",
        params: { a: 2, b: 3, c: 1, d: 2, lock: ["a", "b"] },
        goal: (s) => {
          const g = grid(s);
          return !!g && g.num > 0 && g.num * 2 === g.den;
        },
        hints: ["$\\frac{2}{3} \\times \\square = \\frac{1}{2}$이 되어야 해요.", "진한 칸 수가 '넓이 1을 나눈 칸'의 절반이 되게 해 보세요. 세로 분모를 4로 해 볼까요?"],
        explain: "$\\frac{2}{3} \\times \\frac{3}{4} = \\frac{6}{12} = \\frac{1}{2}$이에요. 세로가 $\\frac{6}{8}$이어도 크기가 같아서 맞아요.",
      },
    },
    {
      id: "string",
      title: "끈 자르기",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "길이가 $2\\frac{2}{5}$ m인 끈의 $\\frac{5}{6}$를 썼어요. 쓴 끈은 몇 m일까요?",
        answer: 2,
        unit: "m",
        hints: ["$2\\frac{2}{5} \\times \\frac{5}{6}$를 계산해요.", "대분수를 가분수로 바꾸면 $\\frac{12}{5}$예요."],
        explain: "$2\\frac{2}{5} \\times \\frac{5}{6} = \\frac{12}{5} \\times \\frac{5}{6} = \\frac{60}{30} = 2$이니 **2 m**예요.",
      },
    },
    {
      id: "largest-box",
      title: "□에 들어갈 수 있는 가장 큰 수",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$\\frac{1}{\\square} \\times \\frac{1}{3} > \\frac{1}{20}$이 되도록 □ 안에 들어갈 수 있는 자연수 가운데 가장 큰 수는 무엇일까요?",
        answer: 6,
        hints: ["왼쪽을 하나의 분수로 나타내 보세요. 분모는 $\\square \\times 3$이에요.", "분자가 1로 같은 분수는 분모가 작을수록 커요. $\\square \\times 3$이 20보다 작아야 해요."],
        explain: "$\\frac{1}{\\square} \\times \\frac{1}{3} = \\frac{1}{\\square \\times 3}$이에요. 이것이 $\\frac{1}{20}$보다 크려면 $\\square \\times 3 < 20$이어야 해요. $6 \\times 3 = 18$은 되고 $7 \\times 3 = 21$은 안 되니 가장 큰 수는 **6**이에요.",
      },
    },
  ],

  outro: [
    {
      scene: "kitchen",
      actors: [{ who: "junho", mood: "surprised" }, { who: "doyun", mood: "happy" }],
      lines: [
        { who: "junho", text: "한 판의 $\\frac{2}{3}$가 아니라 $\\frac{1}{2}$이었네!" },
        { who: "doyun", text: "12칸 중 6칸, 딱 절반이야." },
      ],
    },
    {
      scene: "kitchen",
      actors: [{ who: "harin", mood: "happy" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "harin", text: "분모끼리, 분자끼리 곱한 거랑 똑같아." },
        { who: "pago", text: "'~의'는 곱셈이에요. 남은\u00a0것의 일부라서 작아졌어요." },
      ],
    },
  ],

  summary: {
    picture: { anim: "E6CakeCutTwice" },
    tex: "\\frac{3}{4} \\times \\frac{2}{3} = \\frac{3 \\times 2}{4 \\times 3} = \\frac{1}{2}",
    line: "'~의 몇 분의 몇'은 곱셈이에요. 분자는 분자끼리, 분모는 분모끼리 곱해요.",
  },
};

export default lesson;
