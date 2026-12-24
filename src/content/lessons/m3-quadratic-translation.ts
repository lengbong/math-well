/**
 * 이차함수 y = a(x − p)² + q의 그래프(중3, 이차함수와 그 그래프).
 * 흐름: y축 방향 평행이동(중2 직선과 이어서) → x축 방향 평행이동(왜 x − p인가) → 두 방향 함께 → 모양은 a가 정한다.
 * 위젯: ParabolaShifter, LineShiftIntercepts(중2 되짚기)
 */
import type { Lesson } from "@/content/types";
import type { ParabolaShifterState } from "@/widgets/ParabolaShifter";

const shifter = (s: unknown): ParabolaShifterState | null =>
  s && typeof s === "object" && "p" in s && "q" in s && "throughMarks" in s ? (s as ParabolaShifterState) : null;

const lesson: Lesson = {
  conceptId: "m3-quadratic-translation",

  hook: {
    title: "물줄기를 옮기면",
    comic: [
      {
        scene: "park",
        narration: "분수대 앞에서",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "minseo", mood: "thinking" }],
        lines: [
          { who: "doyun", text: "노즐을 오른쪽으로 2\u00a0m 옮긴대. 물줄기\u00a0모양은 그대로래." },
          { who: "minseo", text: "꼭대기를 원점에 두면 지금 물줄기는 $y = -x^2$이야." },
        ],
      },
      {
        scene: "classroom",
        narration: "교실로 돌아와서",
        actors: [{ who: "harin", mood: "happy", pose: "point" }, { who: "junho", mood: "thinking", pose: "think" }],
        prop: { item: "paper", label: "$y = -(x + 2)^2$" },
        lines: [
          { who: "harin", text: "오른쪽은 수가 커지는 쪽이잖아. $x$에 2를 더하면 돼!" },
          { who: "junho", text: "어? 새 꼭대기 $x = 2$를 넣으니까 0이 아니라 $-16$인데?" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "doyun", mood: "thinking", pose: "think" }, { who: "harin", mood: "worried" }],
        lines: [{ who: "doyun", text: "괄호\u00a0안을 어떻게 써야 $x = 2$가 꼭대기가 될까?" }],
      },
    ],
    md: "아래에서 파란 꼭짓점을 오른쪽으로 2만큼 끌어 보세요. 식의 괄호 안은 어떻게 바뀌나요?",
    widget: { widget: "ParabolaShifter", params: { a: -1, lock: ["a"], p: 0, q: 0 } },
  },

  steps: [
    {
      id: "shift-y",
      title: "y축의 방향으로 옮기기",
      blocks: [
        {
          type: "text",
          md: "점선은 $y = x^2$의 그래프예요. 꼭짓점을 위아래로 끌어 보세요. 금색 화살표는 점선 위의 점이 어디로 옮겨 갔는지 보여 줘요. 화살표의 길이가 자리마다 같은가요?",
        },
        {
          type: "widget",
          widget: "ParabolaShifter",
          params: { a: 1, lock: ["a", "p"], arrows: [-2, -1, 1, 2] },
          caption: "q = 3일 때 식은 어떻게 되나요? 꼭짓점은 어디로 갔나요?",
        },
        {
          type: "reveal",
          label: "중2 때 직선을 옮기던 것과 비교하기",
          blocks: [
            {
              type: "widget",
              widget: "LineShiftIntercepts",
              params: { a: 2, b: 0, lock: ["a"], showIntercepts: false, arrows: [-2, -1, 1, 2] },
              caption: "y = 2x에 b를 더하면 모든 점이 똑같이 b만큼 움직였어요. 포물선도 마찬가지예요.",
            },
          ],
        },
        {
          type: "callout",
          tone: "idea",
          title: "y = ax² + q의 그래프",
          md: "이차함수 $y = ax^2 + q$의 그래프는 $y = ax^2$의 그래프를 **$y$축의 방향으로 $q$만큼 평행이동**한 포물선이에요. 꼭짓점은 $(0, q)$, 축은 $y$축($x = 0$)이에요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "이차함수 $y = -x^2$의 그래프를 $y$축의 방향으로 4만큼 평행이동한 그래프의 꼭짓점의 좌표는 무엇일까요?",
            choices: ["$(4, 0)$", "$(0, 4)$", "$(0, -4)$", "$(-4, 0)$"],
            answer: 1,
            hints: ["$y = -x^2$의 꼭짓점은 원점이에요. 위로 4만큼 옮기면 어디인가요?"],
            explain: "평행이동한 그래프는 $y = -x^2 + 4$이고, 꼭짓점은 원점 $(0, 0)$을 위로 4만큼 옮긴 $(0, 4)$예요.",
          },
        },
      ],
    },
    {
      id: "shift-x",
      title: "x축의 방향으로 옮기기",
      blocks: [
        {
          type: "text",
          md: "이번에는 꼭짓점을 옆으로 끌어 보세요. 오른쪽으로 2만큼 옮기면 식이 $y = (x - 2)^2$이 돼요. **오른쪽**인데 왜 $-2$일까요? 금색 점 Q를 끌며 Q가 점선의 어느 점에서 왔는지 값 표시줄로 확인해 보세요.",
        },
        {
          type: "widget",
          widget: "ParabolaShifter",
          params: { a: 1, lock: ["a", "q"], p: 2, probe: true, probeX: 3, arrows: [] },
          caption: "새 그래프의 x = 3에서의 높이는 점선의 x = 몇에서의 높이와 같은가요?",
        },
        {
          type: "anim",
          anim: "M3ParabolaShiftTable",
          caption: "새 그래프의 높이는 원래 그래프의 어느 $x$에서 왔나요? 표의 두 $x$ 칸을 견줘 보세요.",
        },
        {
          type: "check",
          key: "shift-x.see",
          question: {
            kind: "numeric",
            prompt: "이번에는 $y = x^2$의 그래프를 **왼쪽**으로 3만큼 옮겼어요. 새 그래프의 $x = 4$에서의 높이는, 원래 그래프의 $x$가 얼마일 때의 높이와 같을까요?",
            answer: 7,
            hints: ["새 그래프의 점은 원래 그래프의 점이 왼쪽으로 3만큼 간 거예요.", "거꾸로 원래 자리로 돌아가려면 어느 쪽으로 몇 칸 가야 하나요?"],
            explain: "새 그래프의 점은 원래 점에서 왼쪽으로 3만큼 간 것이에요. 그러니 $x = 4$의 높이는 오른쪽으로 3만큼 되돌아간 원래 그래프의 $x = 7$에서 왔어요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "y = a(x − p)²의 그래프",
          md: "이차함수 $y = a(x - p)^2$의 그래프는 $y = ax^2$의 그래프를 **$x$축의 방향으로 $p$만큼 평행이동**한 포물선이에요. 꼭짓점은 $(p, 0)$, 축은 직선 $x = p$예요. 새 그래프의 $x$에서의 높이는 원래 그래프의 $x - p$에서의 높이와 같기 때문이에요.",
        },
        {
          type: "check",
          key: "shift-x.3",
          question: {
            kind: "choice",
            prompt: "이차함수 $y = 3x^2$의 그래프를 $x$축의 방향으로 $-1$만큼 평행이동한 그래프의 식은 무엇일까요?",
            choices: ["$y = 3(x - 1)^2$", "$y = 3(x + 1)^2$", "$y = 3x^2 - 1$", "$y = 3x^2 + 1$"],
            answer: 1,
            hints: ["$y = 3(x - p)^2$에 $p = -1$을 넣어요."],
            explain: "$p = -1$이니 $y = 3\\{x - (-1)\\}^2 = 3(x + 1)^2$이에요. 왼쪽으로 1만큼 옮겨져 꼭짓점이 $(-1, 0)$이 돼요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "$y = (x + 2)^2$을 보고 '오른쪽으로 2'라고 하기 쉬워요. $x + 2 = 0$이 되는 $x = -2$에서 가장 낮으니, 꼭짓점은 $(-2, 0)$이고 **왼쪽**으로 2만큼 옮긴 거예요. 괄호 안이 0이 되는 $x$가 꼭짓점의 $x$좌표예요.",
        },
      ],
    },
    {
      id: "shift-both",
      title: "두 방향으로 함께",
      blocks: [
        {
          type: "text",
          md: "이제 꼭짓점을 어디로든 끌 수 있어요. 굵은 금색 화살표가 원점에서 꼭짓점까지 간 길이에요. 다른 점들의 화살표와 비교해 보세요.",
        },
        {
          type: "widget",
          widget: "ParabolaShifter",
          params: { a: 1, lock: ["a"], p: 0, q: 0, arrows: [-1, 1, 2] },
          caption: "꼭짓점을 (2, −3)으로 옮기면 식은 어떻게 되나요? 축은요?",
        },
        {
          type: "callout",
          tone: "idea",
          title: "y = a(x − p)² + q의 그래프",
          md: `이차함수 $y = a(x - p)^2 + q$의 그래프는 $y = ax^2$의 그래프를 $x$축의 방향으로 $p$만큼, $y$축의 방향으로 $q$만큼 평행이동한 포물선이에요.

- 꼭짓점의 좌표: $(p, q)$
- 축의 방정식: $x = p$`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "이차함수 $y = \\frac{1}{2}(x + 4)^2 - 1$의 그래프의 축의 방정식은 무엇일까요?",
            choices: ["$x = 4$", "$x = -4$", "$y = -1$", "$x = -1$"],
            answer: 1,
            hints: ["$y = a(x - p)^2 + q$ 꼴로 보면 $p$는 얼마인가요?"],
            explain: "$y = \\frac{1}{2}\\{x - (-4)\\}^2 - 1$이니 $p = -4$, $q = -1$이에요. 꼭짓점은 $(-4, -1)$이고 축의 방정식은 $x = -4$예요.",
          },
        },
      ],
    },
    {
      id: "shape-stays",
      title: "모양은 a가 정해요",
      blocks: [
        {
          type: "text",
          md: "이번에는 $a$도 바꿀 수 있어요. $p$, $q$는 그래프의 **자리**를, $a$는 그래프의 **모양**(볼록한 방향과 폭)을 바꿔요. 점선 $y = ax^2$도 $a$와 함께 바뀌는 것을 보세요.",
        },
        {
          type: "widget",
          widget: "ParabolaShifter",
          params: { a: 1, p: 1, q: -2, arrows: [] },
          caption: "꼭짓점을 옮겨도 폭은 그대로인가요? a를 바꾸면 무엇이 바뀌나요?",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "꼭짓점과 $a$를 조절해 이차함수 $y = -(x - 2)^2 + 3$의 그래프를 만들어 보세요. (식은 가려 두었어요.)",
            widget: "ParabolaShifter",
            params: { a: 1, p: 0, q: 0, showEquation: false, arrows: [] },
            goal: (s) => {
              const g = shifter(s);
              return !!g && g.a === -1 && g.p === 2 && g.q === 3;
            },
            hints: ["꼭짓점의 좌표는 $(p, q)$예요.", "$a = -1$이면 볼록한 방향은 어느 쪽인가요?"],
            explain: "$y = -(x - 2)^2 + 3$은 $a = -1$, $p = 2$, $q = 3$이에요. 꼭짓점을 $(2, 3)$으로 옮기고 $a$를 $-1$로 하면 위로 볼록한 포물선이 돼요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "평행이동은 모든 점을 같은 방향으로 같은 거리만큼 옮기니 **모양과 폭은 변하지 않아요**. 그래서 $y = a(x - p)^2 + q$의 그래프는 $y = ax^2$의 그래프와 모양이 같고, $a$가 같은 포물선끼리는 평행이동하여 완전히 겹칠 수 있어요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-minus-p",
      question: "오른쪽으로 옮기는데 왜 x − p예요? +p가 아니고요?",
      answer: [
        {
          type: "text",
          md: "오른쪽으로 2만큼 옮긴 그래프에서 $x = 5$의 높이는 원래 그래프에서 **2만큼 왼쪽**인 $x = 3$의 높이예요. 그래서 새 그래프의 높이를 구하려면 $x$에서 2를 **빼서** 원래 그래프에 넣어야 해요. 그 결과가 $y = (x - 2)^2$이에요.",
        },
      ],
      children: [
        {
          id: "why-q-plus",
          question: "그럼 y축 방향은 왜 그냥 +q예요? 둘이 달라 보여요.",
          answer: [
            {
              type: "text",
              md: "$y = a(x - p)^2 + q$를 $y - q = a(x - p)^2$으로 바꿔 써 보세요. $x$ 자리에는 $x - p$, $y$ 자리에는 $y - q$가 들어가 있어요. 사실 두 방향 모두 '**빼기**'예요. $y$를 홀로 남기려고 $q$를 넘겨서 $+q$로 보일 뿐이에요.",
            },
          ],
          leadsTo: "m2-linear-function-graph",
        },
      ],
    },
    {
      id: "why-shape-same",
      question: "왜 평행이동해도 포물선의 모양이 그대로예요?",
      answer: [
        {
          type: "text",
          md: "평행이동은 그래프 위의 **모든 점**을 같은 방향으로 같은 거리만큼 옮겨요. 점과 점 사이의 거리와 방향이 그대로이니 곡선의 휜 정도와 폭도 그대로예요. 위젯의 금색 화살표들이 모두 같은 길이, 같은 방향인 것을 확인해 보세요.",
        },
      ],
      children: [
        {
          id: "why-cannot-change-a",
          question: "y = x²을 옮겨서 y = 2(x − 1)²을 만들 수 있나요?",
          answer: [
            {
              type: "text",
              md: "만들 수 없어요. $y = 2(x - 1)^2$은 $y = 2x^2$을 옮긴 것이라 $y = x^2$보다 폭이 좁아요. 옮기기만 해서는 폭이 바뀌지 않으니, $a$가 다른 두 포물선은 평행이동으로 겹칠 수 없어요.",
            },
          ],
          leadsTo: "m3-quadratic-function",
        },
      ],
    },
    {
      id: "why-axis-x-p",
      question: "축이 왜 x = p예요?",
      answer: [
        {
          type: "text",
          md: "$y = ax^2$의 그래프의 축은 $y$축, 곧 직선 $x = 0$이에요. 그래프를 $x$축의 방향으로 $p$만큼 옮기면 축도 함께 옮겨져 직선 $x = p$가 돼요. $y$축의 방향으로 옮기는 것은 세로선인 축을 바꾸지 않아요.",
        },
      ],
      children: [
        {
          id: "why-axis-equation-x",
          question: "축의 방정식은 왜 'y = …'가 아니라 'x = …'예요?",
          answer: [
            {
              type: "text",
              md: "축은 꼭짓점을 지나는 **세로**선이에요. 세로선 위의 점은 $y$좌표는 제각각이지만 $x$좌표는 모두 $p$로 같아요. 그래서 이 직선을 '$x = p$'라고 나타내요.",
            },
          ],
          leadsTo: "m1-coordinate-plane",
        },
      ],
    },
    {
      id: "why-vertex-enough",
      question: "꼭짓점만 알면 식을 바로 쓸 수 있어요?",
      answer: [
        {
          type: "text",
          md: "꼭짓점 $(p, q)$만으로는 $y = a(x - p)^2 + q$에서 $a$가 정해지지 않아요. 꼭짓점이 같아도 폭이 다른 포물선이 끝없이 많거든요. 그래프가 지나는 **점 하나**를 더 알면 그 좌표를 넣어 $a$를 구할 수 있어요.",
        },
      ],
      leadsTo: "m2-linear-function-expression",
    },
  ],

  challenges: [
    {
      id: "read-vertex",
      title: "꼭짓점 읽기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "이차함수 $y = 2(x - 1)^2 + 3$의 그래프의 꼭짓점의 좌표는 무엇일까요?",
        choices: ["$(1, 3)$", "$(-1, 3)$", "$(1, -3)$", "$(3, 1)$"],
        answer: 0,
        hints: ["$y = a(x - p)^2 + q$의 꼭짓점은 $(p, q)$예요."],
        explain: "$p = 1$, $q = 3$이니 꼭짓점은 $(1, 3)$이에요.",
      },
    },
    {
      id: "p-plus-q",
      title: "평행이동한 식",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "이차함수 $y = -x^2$의 그래프를 $x$축의 방향으로 2만큼, $y$축의 방향으로 $-5$만큼 평행이동한 그래프의 식이 $y = -(x - p)^2 + q$일 때, $p + q$의 값은 얼마일까요?",
        answer: -3,
        hints: ["$x$축의 방향으로 옮긴 양이 $p$, $y$축의 방향으로 옮긴 양이 $q$예요."],
        explain: "$p = 2$, $q = -5$이니 식은 $y = -(x - 2)^2 - 5$이고, $p + q = 2 + (-5) = -3$이에요.",
      },
    },
    {
      id: "puzzle-two-marks",
      title: "두 초록 점을 지나게",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "$y = \\frac{1}{2}x^2$의 그래프를 평행이동하여 두 초록 점 $(0, 1)$과 $(4, 1)$을 모두 지나게 해 보세요.",
        widget: "ParabolaShifter",
        params: { a: 0.5, lock: ["a"], p: 0, q: 0, marks: [[0, 1], [4, 1]], arrows: [] },
        goal: (s) => {
          const g = shifter(s);
          return !!g && g.a === 0.5 && g.throughMarks;
        },
        hints: ["두 초록 점은 높이가 같아요. 포물선의 축은 두 점의 어디를 지나야 할까요?", "축이 $x = 2$이면 꼭짓점의 $y$좌표는 $\\frac{1}{2}(0 - 2)^2 + q = 1$에서 구해요."],
        explain: "높이가 같은 두 점은 축에 대칭이니 축은 두 점의 가운데인 $x = 2$예요. $1 = \\frac{1}{2}(0 - 2)^2 + q = 2 + q$에서 $q = -1$이에요. 꼭짓점을 $(2, -1)$로 옮기면 $y = \\frac{1}{2}(x - 2)^2 - 1$이 두 점을 지나요.",
      },
    },
    {
      id: "find-q",
      title: "지나는 점으로 q 구하기",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "이차함수 $y = 3(x - 2)^2 + q$의 그래프가 점 $(3, 1)$을 지날 때, $q$의 값은 얼마일까요?",
        answer: -2,
        hints: ["$x = 3$, $y = 1$을 식에 넣어요."],
        explain: "$1 = 3(3 - 2)^2 + q = 3 + q$이니 $q = -2$예요.",
      },
    },
    {
      id: "y-axis-meet",
      title: "y축과 만나는 점",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$y = -2x^2$의 그래프를 평행이동하였더니 꼭짓점이 $(1, 4)$가 되었어요. 이 그래프가 $y$축과 만나는 점의 $y$좌표는 얼마일까요?",
        answer: 2,
        hints: ["평행이동해도 $a$는 그대로예요. 식을 $y = a(x - p)^2 + q$ 꼴로 써요.", "$y$축 위의 점은 $x$좌표가 0이에요."],
        explain: "식은 $y = -2(x - 1)^2 + 4$예요. $x = 0$을 넣으면 $y = -2 \\times 1 + 4 = 2$예요.",
      },
    },
    {
      id: "vertex-to-vertex",
      title: "꼭짓점에서 꼭짓점으로",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$y = 2(x + 1)^2 - 3$의 그래프를 $x$축의 방향으로 $m$만큼, $y$축의 방향으로 $n$만큼 평행이동하였더니 $y = 2(x - 2)^2 + 1$의 그래프가 되었어요. $m + n$의 값은 얼마일까요?",
        answer: 7,
        hints: ["두 그래프의 꼭짓점을 각각 구해요.", "꼭짓점이 $(-1, -3)$에서 $(2, 1)$로 옮겨 갔어요. 가로로, 세로로 얼마씩 움직였나요?"],
        explain: "꼭짓점이 $(-1, -3)$에서 $(2, 1)$로 옮겨 갔으니 $m = 2 - (-1) = 3$, $n = 1 - (-3) = 4$예요. $m + n = 7$이에요.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [{ who: "harin", mood: "surprised" }, { who: "junho", mood: "happy", pose: "point" }],
      prop: { item: "paper", label: "$y = -(x - 2)^2$" },
      lines: [
        { who: "harin", text: "빼야 했구나! 그래야 $x = 2$에서 괄호 안이 $0$이 돼." },
        { who: "junho", text: "아까 $-16$이 나온 까닭을 알겠다." },
      ],
    },
    {
      scene: "park",
      narration: "다시 분수대 앞에서",
      actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "doyun", text: "그럼 왼쪽으로 2\u00a0m 옮기면 $y = -(x + 2)^2$이겠네." },
        { who: "pago", text: "맞아요. 괄호 안이 $0$이 되는 $x$가 꼭짓점의 $x$좌표예요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "M3ParabolaShiftTable" },
    tex: "\\begin{gathered} y = a(x - p)^2 + q \\\\ \\text{꼭짓점 } (p, q),\\; \\text{축 } x = p \\end{gathered}",
    line: "$y = a(x - p)^2 + q$의 그래프는 $y = ax^2$의 그래프를 $x$축 방향으로 $p$, $y$축 방향으로 $q$만큼 옮긴 거예요.",
  },
};

export default lesson;
