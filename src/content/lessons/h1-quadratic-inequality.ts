/**
 * 이차부등식(고1, 공통수학1).
 * 그림 비유: "x축 = 수면". 포물선이 x축 위로 떠 있는 곳은 초록(> 0), 물에 잠긴 곳은 빨강(< 0).
 *   그 색이 x축에 그림자로 떨어지고, 그림 아래 '해' 띠로 옮겨진다. 연립이면 두 띠가 겹친 금색 띠가 해.
 * 흐름: 넣은 값의 부호 = 위·아래 → 그림자 읽기(부호와 끝점) → 식에서 그림 만들기(인수분해, −1 곱하기)
 *       → x축에 닿거나 떨어질 때(D ≤ 0) → 연립이차부등식.
 * 위젯: QuadIneqShadowStrip
 */
import type { Lesson } from "@/content/types";
import type { QuadIneqShadowStripState } from "@/widgets/QuadIneqShadowStrip";

const strip = (s: unknown): QuadIneqShadowStripState | null =>
  s && typeof s === "object" && "sol" in s && "sign" in s && "p" in s && "q" in s ? (s as QuadIneqShadowStripState) : null;

const lesson: Lesson = {
  conceptId: "h1-quadratic-inequality",

  hook: {
    title: "손해 보지 않는 떡볶이 값은?",
    comic: [
      {
        scene: "shop",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "minseo", mood: "neutral" }],
        prop: { item: "bill", label: "$y = -x^2 + 6x - 5$" },
        lines: [
          { who: "doyun", text: "떡볶이를 $x$천 원에 팔면 하루 이익이 $y$만 원이래." },
          { who: "minseo", text: "2천 원에 팔면 3만 원이 남네." },
        ],
      },
      {
        scene: "shop",
        actors: [{ who: "doyun", mood: "proud", pose: "cheer" }, { who: "minseo", mood: "worried", pose: "point" }],
        lines: [
          { who: "doyun", text: "비쌀수록 하나에 더 남잖아. 9천 원 받자!" },
          { who: "minseo", text: "잠깐, 9를 넣으면 $-32$야. 32만 원 손해인데?" },
        ],
      },
      {
        scene: "shop",
        actors: [{ who: "doyun", mood: "surprised" }, { who: "pago", mood: "thinking", pose: "peek" }],
        lines: [
          { who: "doyun", text: "비싸게 받았는데 손해라고?" },
          { who: "pago", text: "이익이 나는 값은 얼마부터 얼마까지일까요?" },
        ],
      },
    ],
    md: "검은 점을 끌어 값을 2천 원, 6천 원으로 정해 보세요. 막대가 초록이면 이익, 빨강이면 손해예요.",
    widget: {
      widget: "QuadIneqShadowStrip",
      params: { a: -1, p: 3, q: 4, sign: ">", lock: ["a", "vertex", "sign"], probe: true, probeX: 2, view: [-1, 7, -6, 6] },
    },
  },

  steps: [
    {
      id: "above-below",
      title: "x축 위는 초록, 아래는 빨강",
      blocks: [
        {
          type: "text",
          md: "$x$축을 **수면**이라고 생각해 봐요. 포물선 $y = x^2 - 2x - 3$이 수면 위로 떠 있는 곳은 초록, 물에 잠긴 곳은 빨강으로 칠했어요.\n\n검은 점(넣어 볼 $x$)을 $x$축을 따라 끌어 보세요. 세로 막대는 그 $x$를 식에 넣은 값, 곧 그 자리의 높이예요.",
        },
        {
          type: "widget",
          widget: "QuadIneqShadowStrip",
          params: { a: 1, p: 1, q: -4, sign: ">", lock: ["a", "vertex", "sign"], probe: true, probeX: 0, view: [-4, 6, -5, 6] },
          caption: "x = 0, 2, 4를 넣어 보세요. 막대가 초록인 곳과 빨강인 곳은 x축의 어느 부분인가요?",
        },
        {
          type: "text",
          md: "막대가 초록이면 식의 값이 양수, 빨강이면 음수예요. 그래서 '$x^2 - 2x - 3 > 0$인 $x$'를 찾는 일은 '포물선이 $x$축보다 위에 있는 곳의 $x$'를 찾는 일과 같아요. 색이 바뀌는 경계는 포물선이 $x$축과 만나는 점이에요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "그림에 이름 붙이기",
          md: "- $ax^2 + bx + c > 0$ ⇔ 그래프가 $x$축보다 **위**(초록)\n- $ax^2 + bx + c < 0$ ⇔ 그래프가 $x$축보다 **아래**(빨강)\n- 경계 ⇔ 그래프가 $x$축과 만나는 점(방정식 $ax^2 + bx + c = 0$의 해)",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$x^2 - 2x - 3$에 $x = 4$를 넣은 값은 0보다 클까요, 작을까요?",
            choices: ["0보다 커요", "0과 같아요", "0보다 작아요"],
            answer: 0,
            hints: ["검은 점을 $x = 4$로 옮겨 막대의 색을 보거나, 직접 계산해 보세요."],
            explain: "$4^2 - 2 \\times 4 - 3 = 16 - 8 - 3 = 5$로 0보다 커요. 그림에서도 $x = 4$에서는 포물선이 $x$축 위(초록)에 있어요.",
          },
        },
      ],
    },
    {
      id: "read-shadow",
      title: "그림자를 읽어 해를 쓰기",
      blocks: [
        {
          type: "text",
          md: "이번에는 부등호를 직접 골라 보세요. 고른 쪽 색만 진해지고, 그림 아래 '해' 띠에 그 구간이 그림자처럼 떨어져요.",
        },
        {
          type: "widget",
          widget: "QuadIneqShadowStrip",
          params: { a: 1, p: 1, q: -4, sign: "<", lock: ["a", "vertex"], view: [-4, 6, -5, 6] },
          caption: "> 0과 ≥ 0은 그림에서 무엇이 다른가요? 경계의 점을 잘 보세요.",
        },
        {
          type: "text",
          md: "$x^2 - 2x - 3 = (x + 1)(x - 3)$이라 경계는 $x = -1$과 $x = 3$이에요. '$< 0$'은 빨강 구간이니 $-1 < x < 3$, '$> 0$'은 초록 구간이니 $x < -1$ 또는 $x > 3$이에요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "$a > 0$이고 방정식 $ax^2 + bx + c = 0$의 두 근이 $\\alpha < \\beta$이면\n\n- $ax^2 + bx + c > 0$의 해: $x < \\alpha$ 또는 $x > \\beta$ (두 근의 **바깥쪽**)\n- $ax^2 + bx + c < 0$의 해: $\\alpha < x < \\beta$ (두 근의 **안쪽**)",
        },
        {
          type: "callout",
          tone: "warn",
          md: "$\\ge$, $\\le$에는 경계의 점도 들어가요(채운 점). $>$, $<$에는 경계가 빠져요(빈 점). 경계에서는 식의 값이 0이기 때문이에요. 그래서 $x^2 - 2x - 3 \\le 0$의 해는 $-1 \\le x \\le 3$이에요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$x^2 - 2x - 3 < 0$을 만족하는 정수 $x$는 모두 몇 개일까요?",
            answer: 3,
            hints: ["해는 $-1 < x < 3$이에요. 끝점은 들어가나요?"],
            explain: "해가 $-1 < x < 3$이라 끝점 $-1$과 3은 빠져요. 정수는 0, 1, 2로 3개예요.",
          },
        },
      ],
    },
    {
      id: "make-shadow",
      title: "식에서 그림을 만들기",
      blocks: [
        {
          type: "text",
          md: "식만 주어지면 그림을 떠올려요. 인수분해로 경계(x축과 만나는 점)를 찾고, $x^2$ 앞의 수로 볼록한 방향을 정하면 그림자가 보여요. 아래에서 꼭짓점을 끌어 직접 만들어 보세요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "꼭짓점을 끌어 포물선을 $y = x^2 - 4x + 3$의 그래프로 만들어 보세요. 그러면 $x^2 - 4x + 3 \\le 0$의 해가 아래 띠에 나타나요.",
            widget: "QuadIneqShadowStrip",
            params: { a: 1, p: 0, q: -1, sign: "<=", lock: ["a", "sign"], view: [-3, 6, -5, 6] },
            goal: (s) => {
              const g = strip(s);
              return !!g && g.a === 1 && g.p === 2 && g.q === -1;
            },
            hints: ["$x^2 - 4x + 3 = (x - 1)(x - 3)$이니 포물선은 $x$축과 $x = 1$, $x = 3$에서 만나요.", "꼭짓점은 두 점의 한가운데 $x = 2$에 있어요. 높이는 $x = 2$를 넣어 구해요."],
            explain: "$x^2 - 4x + 3 = (x - 2)^2 - 1$이라 꼭짓점은 $(2, -1)$이에요. 그림자를 읽으면 $x^2 - 4x + 3 \\le 0$의 해는 $1 \\le x \\le 3$이에요.",
          },
        },
        {
          type: "anim",
          anim: "H1FlipSignSameShadow",
          caption: "이익 식의 양변에 $-1$을 곱해 봐요. 그래프와 부등호는 어떻게 바뀌나요?",
        },
        {
          type: "check",
          key: "make-shadow.3",
          question: {
            kind: "numeric",
            prompt: "$-x^2 + 4x - 3 > 0$을 만족하는 정수 $x$의 값은 얼마일까요?",
            answer: 2,
            hints: ["양변에 $-1$을 곱하면 $x^2 - 4x + 3 < 0$이에요. 부등호 방향이 바뀌었어요."],
            explain: "$x^2 - 4x + 3 < 0$, 곧 $(x - 1)(x - 3) < 0$의 해는 $1 < x < 3$이에요. 이 범위의 정수는 2 하나예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "$x^2$ 앞이 음수인 부등식, 예를 들어 $-x^2 + 4x - 3 > 0$은 양변에 $-1$을 곱해 $x^2 - 4x + 3 < 0$으로 바꿔 풀면 편해요. **음수를 곱하면 부등호의 방향이 바뀌는 것**을 잊지 마세요.",
        },
      ],
    },
    {
      id: "no-touch",
      title: "x축에 닿기만 하거나 떨어져 있을 때",
      blocks: [
        {
          type: "text",
          md: "꼭짓점을 위로 끌어 포물선이 $x$축에 딱 닿게, 그다음 $x$축에서 떨어지게 해 보세요. 부등호를 바꿔 가며 그림자가 어떻게 바뀌는지 보세요.",
        },
        {
          type: "widget",
          widget: "QuadIneqShadowStrip",
          params: { a: 1, p: 1, q: -2, sign: ">", lock: ["a"], view: [-4, 6, -5, 6] },
          caption: "꼭짓점이 x축에 닿을 때(높이 0) > 0, ≥ 0, < 0, ≤ 0의 해를 차례로 읽어 보세요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "$a > 0$일 때\n\n- **x축에 한 점 $\\alpha$에서 닿으면**($D = 0$): $> 0$ → $x \\ne \\alpha$인 모든 실수, $\\ge 0$ → 모든 실수, $< 0$ → 해가 없어요, $\\le 0$ → $x = \\alpha$\n- **x축과 떨어져 있으면**($D < 0$): $> 0$, $\\ge 0$ → 모든 실수, $< 0$, $\\le 0$ → 해가 없어요",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "이차부등식 $x^2 + 2x + 5 > 0$의 해는 무엇일까요?",
            choices: ["모든 실수", "해가 없어요", "$x \\ne -1$인 모든 실수", "$x > -1$"],
            answer: 0,
            hints: ["완전제곱식으로 고쳐 포물선이 $x$축과 만나는지 봐요."],
            explain: "$x^2 + 2x + 5 = (x + 1)^2 + 4$라 가장 낮은 곳의 높이가 4예요. 포물선 전체가 $x$축 위(초록)에 떠 있으니 해는 모든 실수예요.",
          },
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "이차부등식 $(x - 2)^2 \\le 0$의 해는 무엇일까요?",
            choices: ["모든 실수", "해가 없어요", "$x = 2$", "$x \\ne 2$인 모든 실수"],
            answer: 2,
            hints: ["포물선 $y = (x - 2)^2$은 $x$축에 한 점에서 닿아요. 높이가 0 이하인 곳은 어디뿐인가요?"],
            explain: "$(x - 2)^2$은 0보다 작아질 수 없고, $x = 2$일 때만 0이에요. 그래서 '$\\le 0$'을 만족하는 것은 $x = 2$ 하나예요.",
          },
        },
      ],
    },
    {
      id: "system",
      title: "연립이차부등식: 두 그림자가 겹치는 곳",
      blocks: [
        {
          type: "text",
          md: "부등식 두 개를 **동시에** 만족해야 할 때는 두 그림자를 겹쳐요. 첫째 띠는 $x^2 - 2x - 3 \\le 0$의 해(빨강), 둘째 띠는 $x^2 - 4 > 0$의 해(보라), 맨 아래 금색 띠가 둘이 겹친 곳이에요.",
        },
        {
          type: "widget",
          widget: "QuadIneqShadowStrip",
          params: {
            a: 1,
            p: 1,
            q: -4,
            sign: "<=",
            lock: ["a", "vertex", "sign"],
            probe: true,
            probeX: 0,
            second: { tex: "x^2 - 4 > 0", intervals: [[null, -2, false, false], [2, null, false, false]] },
            view: [-4, 6, -5, 6],
          },
          caption: "검은 점을 금색 띠 안으로 옮겨 보세요. 금색 띠 밖의 x는 어느 부등식을 만족하지 못하나요?",
        },
        { type: "math", tex: "\\begin{cases} x^2 - 2x - 3 \\le 0 \\\\ x^2 - 4 > 0 \\end{cases}" },
        {
          type: "text",
          md: "첫째는 $(x + 1)(x - 3) \\le 0$에서 $-1 \\le x \\le 3$, 둘째는 $(x + 2)(x - 2) > 0$에서 $x < -2$ 또는 $x > 2$예요. 둘이 겹치는 곳은 $2 < x \\le 3$이에요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "연립부등식의 해는 각 부등식의 해를 수직선 위에 그려 **겹치는 부분**이에요. 끝점은 두 부등식 모두에서 들어갈 때만 채운 점이에요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "위 연립부등식을 만족하는 정수 $x$의 값은 얼마일까요?",
            answer: 3,
            hints: ["해는 $2 < x \\le 3$이에요. 2는 들어가나요?"],
            explain: "$2 < x \\le 3$에서 2는 빠지고 3은 들어가요. 정수는 3 하나예요.",
          },
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-graph",
      question: "왜 이차부등식은 그래프로 풀어요? 일차부등식처럼 계산하면 안 돼요?",
      answer: [
        {
          type: "text",
          md: "일차부등식은 $x$를 한쪽으로 모으고 나누면 끝났어요. 이차식은 $x^2$과 $x$가 함께 있어서 그렇게 모을 수 없어요. 게다가 이차식의 부호는 구간마다 바뀌어요. '어디서 바뀌는지'와 '어느 쪽이 양수인지'를 한눈에 보여 주는 것이 그래프예요.",
        },
      ],
      children: [
        {
          id: "why-linear-ineq",
          question: "일차부등식은 어떻게 풀었죠?",
          answer: [
            {
              type: "text",
              md: "등식처럼 이항해서 $x$를 한쪽으로 모으고, 양변을 $x$의 계수로 나눠요. 음수로 나눌 때만 부등호 방향을 바꿔요. 예: $-2x + 1 > 5$ → $-2x > 4$ → $x < -2$. 해는 수직선에 그려요.",
            },
          ],
          leadsTo: "m2-linear-inequality",
        },
      ],
    },
    {
      id: "why-x2-lt-4",
      question: "x² < 4는 왜 x < 2가 아니에요?",
      answer: [
        {
          type: "text",
          md: "$x = -3$은 $x < 2$를 만족하지만 $(-3)^2 = 9$라서 4보다 커요. 음수도 제곱하면 커질 수 있기 때문이에요. 그림으로 보면 $y = x^2 - 4$가 $x$축 아래(빨강)인 곳은 $-2 < x < 2$예요.",
        },
      ],
      children: [
        {
          id: "why-negative-square",
          question: "음수를 제곱하면 왜 양수예요?",
          answer: [
            {
              type: "text",
              md: "$(-3)^2 = (-3) \\times (-3)$이고, 음수 × 음수 = 양수예요. 그래서 $-3$을 제곱해도 3을 제곱한 것과 같은 9가 나와요. $x^2 < 4$에서 $x$가 왼쪽으로 너무 멀리 가도 안 되는 까닭이에요.",
            },
          ],
          leadsTo: "m1-integer-mul-div",
        },
      ],
    },
    {
      id: "why-flip",
      question: "x² 앞이 음수이면 왜 −1을 곱해서 풀어요?",
      answer: [
        {
          type: "text",
          md: "위로 볼록한 그림을 그려 바로 읽어도 돼요. 다만 $x^2$ 앞을 양수로 바꾸면 늘 아래로 볼록한 그림 하나로 생각할 수 있어 실수가 줄어요. 이때 부등호의 방향을 꼭 바꿔야 해요.",
        },
      ],
      children: [
        {
          id: "why-negative-flip",
          question: "음수를 곱하면 왜 부등호 방향이 바뀌어요?",
          answer: [
            {
              type: "text",
              md: "$2 < 3$에 $-1$을 곱하면 $-2$와 $-3$인데, 수직선에서 $-2$가 더 오른쪽이라 $-2 > -3$이에요. 음수를 곱하면 수직선이 0을 중심으로 뒤집혀서 크기 순서가 반대가 돼요.",
            },
          ],
          leadsTo: "m2-inequality",
        },
      ],
    },
    {
      id: "why-equal-dot",
      question: "≥와 >는 그림에서 어떻게 달라요?",
      answer: [
        {
          type: "text",
          md: "경계의 점에서는 포물선이 $x$축 위에 있으니 식의 값이 0이에요. '$\\ge 0$'은 0도 포함하니 경계가 해에 들어가고(채운 점), '$> 0$'은 0을 빼니 경계가 빠져요(빈 점).",
        },
      ],
      children: [
        {
          id: "why-system-ends",
          question: "연립부등식에서는 끝점을 어떻게 정해요?",
          answer: [
            {
              type: "text",
              md: "겹친 부분의 끝점이 해에 들어가려면 그 점이 **두 부등식을 모두** 만족해야 해요. 한쪽이라도 빈 점이면 겹친 곳에서도 빈 점이에요. 위의 예에서 $x = 2$는 $x^2 - 4 > 0$을 만족하지 않아 빠졌어요.",
            },
          ],
          leadsTo: "h1-linear-inequality-system",
        },
      ],
    },
    {
      id: "why-use",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "'얼마부터 얼마까지면 괜찮은가'를 찾을 때 써요. 손해 보지 않는 가격의 범위, 공이 일정 높이보다 높이 떠 있는 동안, 정해진 넓이 이상이 되는 길이의 범위 같은 것이요. 하나의 답이 아니라 **범위**가 필요한 문제예요.",
        },
      ],
      children: [
        {
          id: "why-above-height",
          question: "공이 3 m보다 높이 있는 동안은 어떻게 구해요?",
          answer: [
            {
              type: "text",
              md: "공의 높이가 $y = -x^2 + 4x$이면 $-x^2 + 4x > 3$을 풀어요. 정리하면 $x^2 - 4x + 3 < 0$, 곧 $1 < x < 3$이에요. 그림으로는 포물선이 직선 $y = 3$보다 위에 있는 곳이에요. 앞 레슨의 '높이 차이'와 같은 생각이에요.",
            },
          ],
          leadsTo: "h1-quadratic-eq-function",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "int-count",
      title: "정수 해 세기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "이차부등식 $x^2 - 5x + 4 < 0$을 만족하는 정수 $x$는 모두 몇 개일까요?",
        answer: 2,
        hints: ["$x^2 - 5x + 4 = (x - 1)(x - 4)$예요. 경계는 어디인가요?", "'$< 0$'은 두 근의 안쪽이에요. 끝점은 빠져요."],
        explain: "$(x - 1)(x - 4) < 0$의 해는 $1 < x < 4$예요. 정수는 2, 3으로 2개예요.",
      },
    },
    {
      id: "outside",
      title: "바깥쪽일까, 안쪽일까",
      level: 1,
      question: {
        kind: "choice",
        prompt: "이차부등식 $(x + 1)(x - 3) > 0$의 해는 무엇일까요?",
        choices: ["$-1 < x < 3$", "$x < -1$ 또는 $x > 3$", "$x < -3$ 또는 $x > 1$", "$-3 < x < 1$"],
        answer: 1,
        hints: ["포물선 $y = (x + 1)(x - 3)$은 $x$축과 $x = -1$, $x = 3$에서 만나고 아래로 볼록해요.", "'$> 0$'은 초록, 곧 $x$축 위인 곳이에요."],
        explain: "경계는 $x = -1$과 $x = 3$이고 아래로 볼록하니, $x$축 위(초록)는 두 근의 바깥쪽이에요. 해는 $x < -1$ 또는 $x > 3$이에요.",
      },
    },
    {
      id: "build-outside",
      title: "그림자 만들기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "꼭짓점과 부등호를 바꿔 아래 '해' 띠가 **$x \\le 0$ 또는 $x \\ge 4$**가 되게 만들어 보세요.",
        widget: "QuadIneqShadowStrip",
        params: { a: 1, p: 0, q: -1, sign: ">", lock: ["a"], view: [-3, 7, -6, 6] },
        goal: (s) => {
          const g = strip(s);
          if (!g || g.sol.length !== 2) return false;
          const [u, v] = g.sol;
          return u.lo === null && u.hi === 0 && u.incHi && v.lo === 4 && v.hi === null && v.incLo;
        },
        hints: ["경계가 $x = 0$과 $x = 4$가 되도록 포물선을 옮겨요. 꼭짓점은 두 경계의 한가운데에 있어요.", "해가 바깥쪽이고 끝점이 들어가야 해요. 어떤 부등호를 골라야 할까요?"],
        explain: "경계 0, 4를 지나는 포물선은 $y = x(x - 4) = (x - 2)^2 - 4$이니 꼭짓점은 $(2, -4)$예요. 바깥쪽(초록)이면서 끝점이 들어가야 하니 부등호는 '$\\ge$'예요. 곧 $x^2 - 4x \\ge 0$의 해가 $x \\le 0$ 또는 $x \\ge 4$예요.",
      },
    },
    {
      id: "all-real-k",
      title: "늘 떠 있게 하기",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "이차부등식 $x^2 + 2x + k > 0$이 모든 실수 $x$에 대해 성립하도록 하는 정수 $k$의 최솟값은 얼마일까요?",
        answer: 2,
        hints: ["모든 $x$에서 0보다 크려면 포물선 전체가 $x$축 위에 떠 있어야 해요. $x$축과 만나면 안 돼요.", "판별식 $D = 4 - 4k$가 어떤 조건이어야 할까요?"],
        explain: "포물선이 $x$축과 만나지 않아야 하니 $D = 4 - 4k < 0$, 곧 $k > 1$이에요. $k = 1$이면 $(x + 1)^2 > 0$이라 $x = -1$에서 성립하지 않아요. 그래서 정수 $k$의 최솟값은 2예요.",
      },
    },
    {
      id: "system-count",
      title: "연립이차부등식",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "연립부등식 $x^2 - 3x - 10 \\le 0$, $x^2 - 3x > 0$을 동시에 만족하는 정수 $x$는 모두 몇 개일까요?",
        answer: 4,
        hints: ["$x^2 - 3x - 10 = (x + 2)(x - 5)$, $x^2 - 3x = x(x - 3)$이에요.", "각각의 해를 수직선에 그리고 겹치는 부분을 찾아요. 끝점을 조심해요."],
        explain: "첫째의 해는 $-2 \\le x \\le 5$, 둘째의 해는 $x < 0$ 또는 $x > 3$이에요. 겹치는 부분은 $-2 \\le x < 0$ 또는 $3 < x \\le 5$이고, 정수는 $-2, -1, 4, 5$로 4개예요.",
      },
    },
    {
      id: "coef-from-sol",
      title: "해에서 식 거꾸로 만들기",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "이차부등식 $x^2 + ax + b < 0$의 해가 $-2 < x < 3$일 때, $a + b$의 값은 얼마일까요? (단, $a$, $b$는 상수)",
        answer: -7,
        hints: ["해가 두 근의 안쪽이니, 포물선 $y = x^2 + ax + b$는 $x$축과 $x = -2$, $x = 3$에서 만나요.", "그런 식은 $(x + 2)(x - 3)$이에요. 전개해 보세요."],
        explain: "$x^2$의 계수가 1이고 경계가 $-2$, 3이니 $x^2 + ax + b = (x + 2)(x - 3) = x^2 - x - 6$이에요. $a = -1$, $b = -6$이라 $a + b = -7$이에요.",
      },
    },
  ],
  outro: [
    {
      scene: "shop",
      actors: [{ who: "minseo", mood: "happy", pose: "point" }, { who: "doyun", mood: "happy" }],
      lines: [
        { who: "minseo", text: "양변에 $-1$을 곱하면\n$x^2 - 6x + 5 < 0$이야." },
        { who: "doyun", text: "$(x - 1)(x - 5) < 0$이니까\n$1 < x < 5$구나!" },
      ],
    },
    {
      scene: "shop",
      actors: [{ who: "doyun", mood: "happy" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "doyun", text: "비싸다고 더 남는 게 아니었네. 3천 원쯤 받자." },
        { who: "pago", text: "맞아요. 1천 원과 5천 원 사이에서만 이익이 나요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "H1FlipSignSameShadow" },
    tex: "\\begin{gathered} (x - \\alpha)(x - \\beta) < 0 \\\\ \\iff \\alpha < x < \\beta \\quad (\\alpha < \\beta) \\end{gathered}",
    line: "이차부등식의 해는 포물선이 $x$축보다 위나 아래인 곳이에요. 음수를 곱하면 부등호도 뒤집어요.",
  },
};

export default lesson;
