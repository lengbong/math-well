/**
 * 이차함수 y = ax² + bx + c의 그래프(중3, 이차함수와 그 그래프).
 * 흐름: y = a(x − p)² + q를 펼치면 일반형 → 거꾸로 완전제곱식으로 고쳐 꼭짓점 찾기(짧게 되짚기)
 *       → y축과 만나는 점과 짝점으로 축 찾기 → 그래프 그리기 → 그래프에서 a, b, c의 부호 읽기.
 * 위젯: ParabolaShifter(form both), ParabolaCoeffReader
 */
import type { Lesson } from "@/content/types";
import type { ParabolaShifterState } from "@/widgets/ParabolaShifter";
import type { ParabolaCoeffReaderState } from "@/widgets/ParabolaCoeffReader";

const shifter = (s: unknown): ParabolaShifterState | null =>
  s && typeof s === "object" && "p" in s && "q" in s && "throughMarks" in s ? (s as ParabolaShifterState) : null;
const coeffs = (s: unknown): ParabolaCoeffReaderState | null =>
  s && typeof s === "object" && "a" in s && "b" in s && "c" in s && "p" in s && "q" in s ? (s as ParabolaCoeffReaderState) : null;

const lesson: Lesson = {
  conceptId: "m3-quadratic-general-form",

  hook: {
    title: "물로켓은 어디서 가장 높을까요?",
    comic: [
      {
        scene: "sports",
        narration: "운동장에서 물로켓 쏘기",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "harin", mood: "thinking" }],
        prop: { item: "bottle", label: "물로켓" },
        lines: [
          { who: "doyun", text: "물로켓이 날아간 길을 식으로 나타냈대." },
          { who: "harin", text: "가장 높이 올라간 곳은 몇\u00a0m일까?" },
        ],
      },
      {
        scene: "classroom",
        narration: "교실로 돌아와서",
        actors: [{ who: "minseo", mood: "thinking", pose: "point" }, { who: "harin", mood: "thinking", pose: "think" }],
        prop: { item: "paper", label: "$y = -x^2 + 4x + 1$" },
        lines: [
          { who: "minseo", text: "$y = a(x - p)^2 + q$처럼 끝\u00a0수가 꼭대기야. 1\u00a0m." },
          { who: "harin", text: "$x = 1$만 넣어도 4\u00a0m인데? 4\u00a0m 아니야?" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "junho", mood: "worried" }, { who: "minseo", mood: "thinking" }],
        lines: [{ who: "junho", text: "$x$를 다 넣어 볼 순 없잖아. 꼭대기를 바로 찾는 법 없어?" }],
      },
    ],
    md: "쏜 곳에서 옆으로 $x$ m 갔을 때 높이가 $y$ m예요. 아래에서 $a$, $b$, $c$를 바꿔 보며 꼭짓점이 어떻게 움직이는지 살펴보세요.",
    widget: { widget: "ParabolaCoeffReader", params: { a: -1, b: 4, c: 1, pair: false, vertexForm: false, view: [-3, 7, -4, 7] } },
  },

  steps: [
    {
      id: "unfold",
      title: "펼치면 일반형이 돼요",
      blocks: [
        {
          type: "text",
          md: "꼭짓점을 끌어 $y = 2(x - p)^2 + q$의 그래프를 옮겨 보세요. 아래 줄은 이 식을 전개해 $y = ax^2 + bx + c$ 꼴로 펼친 식이에요. 꼭짓점이 움직일 때 $b$와 $c$가 어떻게 바뀌나요? $a$는요?",
        },
        {
          type: "widget",
          widget: "ParabolaShifter",
          params: { a: 2, lock: ["a"], p: 1, q: 3, form: "both", arrows: [], view: [-6, 6, -6, 7] },
          caption: "꼭짓점이 (1, 3)일 때 펼친 식은 y = 2x² − 4x + 5예요. 꼭짓점을 옮겨도 x²의 계수는 그대로인가요?",
        },
        {
          type: "math",
          tex: "\\begin{aligned} y &= 2(x - 1)^2 + 3 \\\\ &= 2(x^2 - 2x + 1) + 3 \\\\ &= 2x^2 - 4x + 5 \\end{aligned}",
        },
        {
          type: "callout",
          tone: "idea",
          md: "$y = a(x - p)^2 + q$를 전개하면 $y = ax^2 + bx + c$ 꼴이 돼요. 거꾸로 생각하면 **모든 이차함수 $y = ax^2 + bx + c$의 그래프는 $y = ax^2$의 그래프를 평행이동한 포물선**이에요. 꼭짓점을 찾으려면 식을 다시 $y = a(x - p)^2 + q$ 꼴로 고치면 돼요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$y = (x - 3)^2 - 2$를 전개하여 $y = x^2 + bx + c$ 꼴로 나타낼 때, $c$의 값은 얼마일까요?",
            answer: 7,
            hints: ["$(x - 3)^2 = x^2 - 6x + 9$예요."],
            explain: "$y = x^2 - 6x + 9 - 2 = x^2 - 6x + 7$이니 $c = 7$이에요.",
          },
        },
      ],
    },
    {
      id: "complete-square",
      title: "거꾸로: 완전제곱식으로 고치기",
      blocks: [
        {
          type: "text",
          md: "완전제곱식을 만드는 방법은 이미 배웠어요. $x$의 계수의 절반을 제곱하여 더하고 빼요. $x^2$의 계수가 1이 아니면 먼저 $x^2$항과 $x$항을 $a$로 묶어요.",
        },
        {
          type: "math",
          tex: "\\begin{aligned} y &= x^2 - 4x + 1 \\\\ &= (x^2 - 4x + 4 - 4) + 1 \\\\ &= (x - 2)^2 - 3 \\end{aligned}",
        },
        {
          type: "math",
          tex: "\\begin{aligned} y &= 2x^2 + 8x + 5 \\\\ &= 2(x^2 + 4x) + 5 \\\\ &= 2(x^2 + 4x + 4 - 4) + 5 \\\\ &= 2(x + 2)^2 - 8 + 5 \\\\ &= 2(x + 2)^2 - 3 \\end{aligned}",
        },
        {
          type: "text",
          md: "아래에서 $a$, $b$, $c$를 바꾸면 고친 식과 꼭짓점이 바로 나와요. 위의 두 예를 직접 만들어 확인해 보세요.",
        },
        {
          type: "widget",
          widget: "ParabolaCoeffReader",
          params: { a: 1, b: -4, c: 1, pair: false, bRange: [-8, 8, 1] },
          caption: "c만 바꾸면 꼭짓점은 어느 쪽으로 움직이나요? b를 바꾸면요?",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "이차함수 $y = x^2 + 6x + 4$의 그래프의 꼭짓점의 $y$좌표는 얼마일까요?",
            answer: -5,
            hints: ["$x$의 계수 6의 절반은 3이에요. $3^2 = 9$를 더하고 빼요."],
            explain: "$y = (x^2 + 6x + 9 - 9) + 4 = (x + 3)^2 - 5$예요. 꼭짓점은 $(-3, -5)$이니 $y$좌표는 $-5$예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "$y = 2x^2 + 8x + 5$를 $2(x^2 + 4x + 4) + 5 - 4$로 고치면 틀려요. 괄호 안에 더한 4는 앞의 2가 곱해져 실제로는 **8**이 더해진 것이라 $8$을 빼야 해요. 괄호 안에서 더하고 빼면 이런 실수를 줄일 수 있어요.",
        },
        {
          type: "reveal",
          label: "더 알아보기: 문자로 한 번에 고치면",
          blocks: [
            {
              type: "math",
              tex: "\\begin{gathered} y = ax^2 + bx + c \\\\ = a\\left(x + \\frac{b}{2a}\\right)^2 - \\frac{b^2 - 4ac}{4a} \\end{gathered}",
            },
            {
              type: "text",
              md: "그래서 꼭짓점은 $\\left(-\\frac{b}{2a},\\ -\\frac{b^2 - 4ac}{4a}\\right)$예요. 외우기보다 위처럼 직접 고치는 편이 실수가 적어요.",
            },
          ],
        },
      ],
    },
    {
      id: "axis-from-pair",
      title: "y축과 만나는 점으로 축 찾기",
      blocks: [
        {
          type: "text",
          md: "$x = 0$을 넣으면 $y = c$이니, 그래프는 점 $(0, c)$에서 $y$축과 만나요. 포물선은 축에 대칭이라 같은 높이 $c$에 **짝점**(금색 고리)이 하나 더 있어요. $b$를 바꾸며 축이 두 점의 어디를 지나는지 보세요.",
        },
        {
          type: "widget",
          widget: "ParabolaCoeffReader",
          params: { a: 1, b: -4, c: 2, vertexForm: false },
          caption: "a = 1, b = −4일 때 짝점의 x좌표는 얼마인가요? a = 2로 바꾸면요?",
        },
        {
          type: "anim",
          anim: "M3RocketPairAxis",
          caption: "물로켓이 높이 $1$인 두 점을 지나요. 축은 두 점의 어디를 지나나요?",
        },
        {
          type: "check",
          key: "axis-from-pair.4",
          question: {
            kind: "numeric",
            prompt: "이차함수 $y = 2x^2 - 12x + 7$의 그래프의 축의 방정식이 $x = k$일 때, $k$의 값은 얼마일까요?",
            answer: 3,
            hints: ["$y = 7$이 되는 두 $x$의 값을 구해 가운데를 찾아도 되고, 완전제곱식으로 고쳐도 돼요."],
            explain: "$2x^2 - 12x = 0$에서 $2x(x - 6) = 0$, $x = 0$ 또는 $x = 6$이에요. 두 점의 가운데인 $x = 3$이 축이에요. 완전제곱식으로 고치면 $y = 2(x - 3)^2 - 11$이라 같은 답이 나와요.",
          },
        },
        {
          type: "text",
          md: "같은 일을 문자로 해 보면 축의 식이 한 번에 나와요.",
        },
        {
          type: "math",
          tex: "\\begin{gathered} ax^2 + bx + c = c \\\\ x(ax + b) = 0 \\\\ x = 0 \\ \\text{또는}\\ x = -\\frac{b}{a} \\end{gathered}",
        },
        {
          type: "callout",
          tone: "idea",
          md: "$y = ax^2 + bx + c$의 그래프는 $y$축과 점 $(0, c)$에서 만나요. 높이가 $c$인 두 점 $x = 0$, $x = -\\frac{b}{a}$의 한가운데를 축이 지나니, 축의 방정식은 $x = -\\frac{b}{2a}$예요.",
        },
      ],
    },
    {
      id: "draw",
      title: "일반형의 그래프 그리기",
      blocks: [
        {
          type: "text",
          md: `$y = ax^2 + bx + c$의 그래프는 이렇게 그려요.

1. $y = a(x - p)^2 + q$ 꼴로 고쳐 꼭짓점 $(p, q)$를 찾아요.
2. $a$의 부호로 볼록한 방향을 정해요.
3. $y$축과 만나는 점 $(0, c)$를 지나도록 포물선을 그려요.`,
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "꼭짓점과 $a$를 조절해 이차함수 $y = -x^2 - 2x + 3$의 그래프를 만들어 보세요. (식은 가려 두었어요.)",
            widget: "ParabolaShifter",
            params: { a: 1, p: 0, q: 0, showEquation: false, ghost: false, arrows: [], qRange: [-5, 5, 1] },
            goal: (s) => {
              const g = shifter(s);
              return !!g && g.a === -1 && g.p === -1 && g.q === 4;
            },
            hints: ["먼저 $x^2$항과 $x$항을 $-1$로 묶어요: $y = -(x^2 + 2x) + 3$", "괄호 안에 1을 더하고 빼면 $y = -(x + 1)^2 + 1 + 3$이에요."],
            explain: "$y = -(x^2 + 2x + 1 - 1) + 3 = -(x + 1)^2 + 4$예요. 꼭짓점은 $(-1, 4)$이고 $a = -1$이라 위로 볼록해요. $x = 0$이면 $y = 3$이니 점 $(0, 3)$을 지나는지도 확인해 보세요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "일반형의 그래프도 결국 꼭짓점, 볼록한 방향, $y$축과 만나는 점 세 가지로 그려요. $c$는 고치지 않아도 바로 보이니 그래프를 확인하는 데 좋아요.",
        },
      ],
    },
    {
      id: "read-signs",
      title: "그래프로 a, b, c의 부호 읽기",
      blocks: [
        {
          type: "text",
          md: "$a$, $b$, $c$를 바꾸며 값 표시줄의 '부호'와 '축의 위치'를 비교해 보세요. 특히 $a$와 $b$의 부호가 같을 때와 다를 때 축은 각각 $y$축의 어느 쪽에 있나요?",
        },
        {
          type: "widget",
          widget: "ParabolaCoeffReader",
          params: { a: 1, b: 2, c: -2, signs: true, vertexForm: false },
          caption: "a > 0인 채로 b의 부호를 바꿔 보세요. 그다음 a < 0으로 바꾸고 다시 해 보세요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: `- $a$: 아래로 볼록하면 $a > 0$, 위로 볼록하면 $a < 0$
- $c$: $y$축과 만나는 점이 $x$축보다 위에 있으면 $c > 0$, 아래에 있으면 $c < 0$
- $b$: 축 $x = -\\frac{b}{2a}$가 $y$축의 왼쪽에 있으면 $a$와 $b$는 **같은 부호**, 오른쪽에 있으면 **다른 부호**예요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "이차함수 $y = ax^2 + bx + c$의 그래프가 아래로 볼록하고, 축이 $y$축의 오른쪽에 있으며, $y$축과 $x$축보다 아래에서 만나요. $a$, $b$, $c$의 부호로 옳은 것은 무엇일까요?",
            choices: ["$a > 0$, $b > 0$, $c < 0$", "$a > 0$, $b < 0$, $c < 0$", "$a < 0$, $b > 0$, $c < 0$", "$a > 0$, $b < 0$, $c > 0$"],
            answer: 1,
            hints: ["축이 $y$축의 오른쪽이면 $-\\frac{b}{2a} > 0$이에요. $a > 0$이면 $b$는요?"],
            explain: "아래로 볼록하니 $a > 0$이에요. 축 $x = -\\frac{b}{2a} > 0$이고 $a > 0$이니 $b < 0$이에요. $y$축과 $x$축 아래에서 만나니 $c < 0$이에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "'$b > 0$이면 축이 왼쪽'이라고 외우면 틀릴 때가 있어요. 축의 위치는 $-\\frac{b}{2a}$로 정해지니 **$a$의 부호와 함께** 봐야 해요. $y = -x^2 + 2x$는 $b > 0$이지만 축이 $x = 1$로 오른쪽에 있어요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-complete-square",
      question: "왜 굳이 완전제곱식으로 고쳐야 해요?",
      answer: [
        {
          type: "text",
          md: "$y = ax^2 + bx + c$ 꼴에서는 그래프가 $y = ax^2$을 어디로 옮긴 것인지 보이지 않아요. $y = a(x - p)^2 + q$ 꼴로 고치면 '$x$축의 방향으로 $p$, $y$축의 방향으로 $q$만큼'이 식에 그대로 드러나요. 그래서 꼭짓점과 축을 바로 읽을 수 있어요.",
        },
      ],
      children: [
        {
          id: "why-add-and-subtract",
          question: "완전제곱식을 만들 때 왜 같은 수를 더했다가 또 빼요?",
          answer: [
            {
              type: "text",
              md: "$x^2 - 4x$에 4를 더해야 $(x - 2)^2$이 돼요. 하지만 4만 더하면 식의 값이 달라지니 바로 4를 빼서 0을 더한 것과 같게 만들어요. 식의 값은 그대로 두고 **모양만** 바꾸는 방법이에요.",
            },
          ],
          leadsTo: "m3-perfect-square",
        },
      ],
    },
    {
      id: "why-c-is-y-intercept",
      question: "왜 c만 보면 y축과 만나는 점을 알 수 있어요?",
      answer: [
        {
          type: "text",
          md: "$y$축 위의 점은 $x$좌표가 0이에요. $x = 0$을 넣으면 $ax^2$과 $bx$가 모두 0이 되어 $y = c$만 남아요. 그래서 그래프는 늘 점 $(0, c)$에서 $y$축과 만나요. 일차함수의 $y$절편이 $b$였던 것과 같은 까닭이에요.",
        },
      ],
      leadsTo: "m2-linear-function-graph",
    },
    {
      id: "why-axis-formula",
      question: "축이 왜 x = −b/(2a)예요?",
      answer: [
        {
          type: "text",
          md: "$y = c$가 되는 $x$는 $x = 0$과 $x = -\\frac{b}{a}$ 두 개예요. 포물선은 축에 대칭이라 높이가 같은 두 점의 **한가운데**에 축이 있어요. 0과 $-\\frac{b}{a}$의 가운데는 $-\\frac{b}{2a}$예요.",
        },
      ],
      children: [
        {
          id: "why-x-ax-b",
          question: "x(ax + b) = 0에서 왜 x = 0 또는 ax + b = 0이에요?",
          answer: [
            {
              type: "text",
              md: "두 수를 곱해서 0이 되려면 둘 중 적어도 하나가 0이어야 해요. 그래서 $x = 0$이거나 $ax + b = 0$, 곧 $x = -\\frac{b}{a}$예요. 이차방정식을 인수분해로 풀 때 쓴 성질이에요.",
            },
          ],
          leadsTo: "m3-quadratic-equation",
        },
        {
          id: "why-midpoint",
          question: "높이가 같은 두 점의 가운데가 왜 꼭 축이에요?",
          answer: [
            {
              type: "text",
              md: "포물선은 축을 접는 선으로 접으면 꼭 겹쳐요. 그래서 높이가 같은 두 점은 축에서 같은 거리만큼 양쪽에 떨어져 있어요. 축에서 같은 거리에 있는 두 수의 가운데가 바로 축의 위치예요.",
            },
          ],
          leadsTo: "m3-quadratic-translation",
        },
      ],
    },
    {
      id: "why-b-alone",
      question: "왜 b의 부호만으로는 축이 어느 쪽인지 몰라요?",
      answer: [
        {
          type: "text",
          md: "축은 $x = -\\frac{b}{2a}$예요. 같은 $b = 2$라도 $a = 1$이면 축은 $x = -1$(왼쪽), $a = -1$이면 $x = 1$(오른쪽)이에요. 나눗셈의 부호는 두 수의 부호에 따라 정해지니, $a$와 $b$를 함께 봐야 해요.",
        },
      ],
      leadsTo: "m1-integer-mul-div",
    },
  ],

  challenges: [
    {
      id: "vertex-y",
      title: "꼭짓점의 y좌표",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "이차함수 $y = x^2 - 2x + 5$의 그래프의 꼭짓점의 $y$좌표는 얼마일까요?",
        answer: 4,
        hints: ["$x$의 계수 $-2$의 절반을 제곱한 수를 더하고 빼요."],
        explain: "$y = (x^2 - 2x + 1 - 1) + 5 = (x - 1)^2 + 4$이니 꼭짓점은 $(1, 4)$이고 $y$좌표는 4예요.",
      },
    },
    {
      id: "axis-k",
      title: "축의 방정식",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "이차함수 $y = 3x^2 - 6x + 2$의 그래프의 축의 방정식이 $x = k$일 때, $k$의 값은 얼마일까요?",
        answer: 1,
        hints: ["$x^2$항과 $x$항을 3으로 묶어 완전제곱식으로 고쳐요."],
        explain: "$y = 3(x^2 - 2x) + 2 = 3(x^2 - 2x + 1 - 1) + 2 = 3(x - 1)^2 - 1$이에요. 축의 방정식은 $x = 1$이니 $k = 1$이에요.",
      },
    },
    {
      id: "puzzle-vertex-1-2",
      title: "꼭짓점이 (1, 2)인 포물선",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "$a$, $b$, $c$를 조절해 **위로 볼록**하고 꼭짓점이 $(1, 2)$인 포물선을 만들어 보세요.",
        widget: "ParabolaCoeffReader",
        params: { a: 1, b: 0, c: 0, vertex: false, vertexForm: false, pair: false },
        goal: (s) => {
          const g = coeffs(s);
          return !!g && g.a < 0 && Math.abs(g.p - 1) < 1e-9 && Math.abs(g.q - 2) < 1e-9;
        },
        hints: ["위로 볼록하려면 $a < 0$이어야 해요. 먼저 $a = -1$로 해 봐요.", "$y = -(x - 1)^2 + 2$를 전개하면 $b$와 $c$를 알 수 있어요."],
        explain: "예를 들어 $a = -1$이면 $y = -(x - 1)^2 + 2 = -x^2 + 2x + 1$이니 $b = 2$, $c = 1$이에요. $a = -2$로 하면 $y = -2(x - 1)^2 + 2 = -2x^2 + 4x$도 돼요.",
      },
    },
    {
      id: "b-plus-c",
      title: "꼭짓점으로 b, c 구하기",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "이차함수 $y = x^2 + bx + c$의 그래프의 꼭짓점이 $(-2, 1)$일 때, $b + c$의 값은 얼마일까요?",
        answer: 9,
        hints: ["꼭짓점을 알면 $y = (x - p)^2 + q$ 꼴로 바로 쓸 수 있어요.", "$y = (x + 2)^2 + 1$을 전개해요."],
        explain: "$y = (x + 2)^2 + 1 = x^2 + 4x + 5$이니 $b = 4$, $c = 5$이고 $b + c = 9$예요.",
      },
    },
    {
      id: "signs-second-quadrant",
      title: "꼭짓점이 제2사분면에",
      level: 3,
      question: {
        kind: "choice",
        prompt: "이차함수 $y = ax^2 + bx + c$의 그래프가 위로 볼록하고, 꼭짓점이 제2사분면 위에 있으며, $y$축과 $x$축보다 위에서 만나요. $a$, $b$, $c$의 부호로 옳은 것은 무엇일까요?",
        choices: ["$a < 0$, $b < 0$, $c > 0$", "$a < 0$, $b > 0$, $c > 0$", "$a > 0$, $b < 0$, $c > 0$", "$a < 0$, $b > 0$, $c < 0$"],
        answer: 0,
        hints: ["제2사분면의 점은 $x$좌표가 음수예요. 축은 $y$축의 어느 쪽인가요?", "축이 $y$축의 왼쪽이면 $a$와 $b$는 같은 부호예요."],
        explain: "위로 볼록하니 $a < 0$이에요. 꼭짓점이 제2사분면에 있으니 축 $x = -\\frac{b}{2a} < 0$이고, 축이 $y$축의 왼쪽이라 $b$는 $a$와 같은 부호인 $b < 0$이에요. $y$축과 $x$축 위에서 만나니 $c > 0$이에요.",
      },
    },
    {
      id: "vertex-on-x-axis",
      title: "꼭짓점이 x축 위에",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "이차함수 $y = 2x^2 - 8x + k$의 그래프의 꼭짓점이 $x$축 위에 있을 때, 상수 $k$의 값은 얼마일까요?",
        answer: 8,
        hints: ["꼭짓점이 $x$축 위에 있으면 꼭짓점의 $y$좌표는 얼마인가요?", "$y = 2(x^2 - 4x) + k$에서 괄호 안을 완전제곱식으로 만들어요."],
        explain: "$y = 2(x^2 - 4x + 4 - 4) + k = 2(x - 2)^2 - 8 + k$예요. 꼭짓점 $(2, k - 8)$이 $x$축 위에 있으니 $k - 8 = 0$, $k = 8$이에요.",
      },
    },
  ],
  outro: [
    {
      scene: "sports",
      actors: [{ who: "minseo", mood: "surprised" }, { who: "harin", mood: "happy", pose: "point" }],
      prop: { item: "paper", label: "$x(-x + 4) = 0$" },
      lines: [
        { who: "minseo", text: "끝의 1은 쏘는 높이였어. 다시 1\u00a0m인 곳은 $x = 4$야." },
        { who: "harin", text: "그 한가운데 $x = 2$에서 $y = 5$! 4\u00a0m보다 높네." },
      ],
    },
    {
      scene: "classroom",
      narration: "교실로 돌아와서",
      actors: [{ who: "junho", mood: "happy", pose: "point" }, { who: "pago", mood: "proud" }],
      prop: { item: "paper", label: "$y = -(x - 2)^2 + 5$" },
      lines: [
        { who: "junho", text: "완전제곱식으로 고쳐도 꼭짓점이 $(2, 5)$네!" },
        { who: "pago", text: "맞아요. 높이가 같은 두 점의 한가운데에 축이 있어요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "M3RocketPairAxis" },
    tex: "\\begin{gathered} y = ax^2 + bx + c \\\\ \\text{축 } x = -\\frac{b}{2a} \\end{gathered}",
    line: "$y = ax^2 + bx + c$의 그래프도 $y = ax^2$의 그래프를 옮긴 포물선이에요. 축은 높이가 $c$인 두\u00a0점의 한가운데예요.",
  },
};

export default lesson;
