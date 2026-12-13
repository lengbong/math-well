/**
 * 부등식과 그 성질(중2).
 * InequalitySolutionRay로 '해가 수 하나가 아니라 범위'임을 보고,
 * InequalityFlipLine으로 양변에 같은 수를 더하고·빼고·곱하고·나눌 때 언제 부등호 방향이 바뀌는지 찾는다.
 */
import type { Lesson } from "@/content/types";
import type { InequalityFlipState } from "@/widgets/InequalityFlipLine";

const flip = (s: unknown): InequalityFlipState | null =>
  s && typeof s === "object" && "flipped" in s && "ra" in s ? (s as InequalityFlipState) : null;

const lesson: Lesson = {
  conceptId: "m2-inequality",

  hook: {
    title: "답이 하나가 아닌 문제",
    comic: [
      {
        scene: "park",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "harin", mood: "happy" }],
        prop: { item: "ruler", label: "키 $120$ cm 이상" },
        lines: [
          { who: "doyun", text: "이 롤러코스터는 키 $120$\u00a0cm 이상만 탈\u00a0수\u00a0있대." },
          { who: "harin", text: "우리 다 재 보자!" },
        ],
      },
      {
        scene: "park",
        actors: [{ who: "junho", mood: "proud", pose: "point" }, { who: "minseo", mood: "worried" }],
        lines: [
          { who: "junho", text: "방정식이랑 같잖아. 답은 딱 $120$\u00a0cm 하나지!" },
          { who: "minseo", text: "난 $135$\u00a0cm인데, 그럼 나는 못\u00a0타?" },
        ],
      },
      {
        scene: "park",
        actors: [{ who: "harin", mood: "thinking", pose: "think" }, { who: "pago", pose: "peek", mood: "neutral" }],
        lines: [
          { who: "harin", text: "탈 수 있는 키는 몇 개나 되는\u00a0거야?" },
          { who: "pago", text: "여러 수를 하나씩 넣어 보며 조건에 맞는지 가려 볼까요?" },
        ],
      },
    ],
    md: "방정식의 답은 딱 맞는 수 하나였어요. 아래에서 $x$에 여러 수를 넣어 $2x + 1 > 7$이 참인지 가려 보세요.",
    widget: { widget: "InequalitySolutionRay", params: { mode: "test", inequality: "2x + 1 > 7", min: -2, max: 9, x: 0 } },
  },

  steps: [
    {
      id: "inequality-signs",
      title: "부등호로 나타내기",
      blocks: [
        {
          type: "text",
          md: `부등호 $<$, $>$, $\\le$, $\\ge$를 써서 두 수나 식의 크기를 견준 식을 **부등식**이라고 해요. 등식처럼 부등호의 왼쪽을 **좌변**, 오른쪽을 **우변**, 둘을 합쳐 **양변**이라고 해요.

- $a > b$ : $a$는 $b$보다 크다(초과)
- $a < b$ : $a$는 $b$보다 작다(미만)
- $a \\ge b$ : $a$는 $b$보다 크거나 같다(이상, 작지 않다)
- $a \\le b$ : $a$는 $b$보다 작거나 같다(이하, 크지 않다)`,
        },
        {
          type: "widget",
          widget: "InequalitySolutionRay",
          params: { mode: "mark", showInequality: false, min: -5, max: 5, boundary: 0, dir: "right", closed: false },
          caption: "'x는 −1 이상'과 'x는 −1 초과'를 차례로 만들어 보세요. ●와 ○는 무엇이 다른가요?",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "\"$x$의 3배에서 2를 뺀 값은 10보다 **크지 않다**\"를 부등식으로 나타내면 무엇일까요?",
            choices: ["$3x - 2 < 10$", "$3x - 2 \\le 10$", "$3x - 2 > 10$", "$3x - 2 \\ge 10$"],
            answer: 1,
            hints: ["'크지 않다'는 '작다'와 같은 말일까요? 10과 같은 경우는 어느 쪽에 들어갈까요?"],
            explain: "'크지 않다'는 작거나 같다는 뜻이에요. 그래서 $3x - 2 \\le 10$이에요. 같은 경우를 빼먹고 $<$로 쓰지 않도록 조심해요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "부등식",
          md: "부등호를 써서 수나 식의 대소 관계를 나타낸 식이 **부등식**이에요. '이상·이하'처럼 경계의 수가 들어가면 $\\ge$, $\\le$를, '초과·미만'처럼 들어가지 않으면 $>$, $<$를 써요.",
        },
      ],
    },
    {
      id: "solution-of-inequality",
      title: "부등식의 해",
      blocks: [
        {
          type: "text",
          md: "$x$에 수를 넣으면 부등식은 참이 되기도 하고 거짓이 되기도 해요. 점을 끌어 여러 수를 넣어 보세요. 넣어 본 수마다 수직선 아래에 흔적이 남아요.",
        },
        {
          type: "widget",
          widget: "InequalitySolutionRay",
          params: { mode: "test", inequality: "3x - 2 <= 7", min: -3, max: 8, x: 6 },
          caption: "참인 수(●)와 거짓인 수(×)는 어디에서 갈리나요? 경계의 수는 참인가요?",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$x$의 값이 $-1, 0, 1, 2$일 때, 부등식 $3x + 1 \\ge 4$의 해는 모두 몇 개일까요?",
            answer: 2,
            unit: "개",
            hints: ["네 수를 하나씩 좌변에 넣어 값을 구해 보세요.", "좌변의 값은 차례로 $-2, 1, 4, 7$이에요. 4 이상인 것은요?"],
            explain: "좌변의 값은 $x = -1$일 때 $-2$, $0$일 때 $1$, $1$일 때 $4$, $2$일 때 $7$이에요. $4 \\ge 4$와 $7 \\ge 4$가 참이라서 해는 $x = 1, 2$의 2개예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "부등식의 해",
          md: "부등식을 참이 되게 하는 미지수의 값을 그 부등식의 **해**라 하고, 해를 모두 구하는 것을 **부등식을 푼다**고 해요. 방정식과 달리 해가 한쪽으로 죽 이어진 **범위**가 돼요.",
        },
      ],
    },
    {
      id: "add-subtract",
      title: "양변에 같은 수를 더하거나 빼면",
      blocks: [
        {
          type: "text",
          md: "등식은 양변에 같은 수를 더하거나 빼도 그대로 성립했어요. 부등식은 어떨까요? 위 수직선의 두 수에 똑같이 수를 더해 아래 수직선으로 보내 보세요. 음수를 더하면 빼는 것과 같아요.",
        },
        {
          type: "widget",
          widget: "InequalityFlipLine",
          params: { a: -1, b: 3, op: "add", k: 2, lock: ["op"] },
          caption: "더하는 수를 −3부터 3까지 바꿔 보세요. 두 선이 서로 엇갈리는 때가 있나요?",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$a < b$일 때, $a - 5$와 $b - 5$의 크기를 바르게 견준 것은 무엇일까요?",
            choices: ["$a - 5 < b - 5$", "$a - 5 > b - 5$", "$a - 5 = b - 5$", "알 수 없다"],
            answer: 0,
            hints: ["두 점이 함께 왼쪽으로 5칸씩 옮겨 가요. 좌우 순서가 바뀔까요?"],
            explain: "양변에서 같은 수를 빼면 두 수가 수직선 위에서 같은 방향으로 같은 거리만큼 옮겨 가요. 순서는 그대로라서 $a - 5 < b - 5$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "부등식의 양변에 같은 수를 **더하거나 빼도** 부등호의 방향은 바뀌지 않아요. $a < b$이면 $a + c < b + c$, $a - c < b - c$예요.",
        },
      ],
    },
    {
      id: "multiply-divide",
      title: "양변에 같은 수를 곱하거나 나누면",
      blocks: [
        {
          type: "text",
          md: "이번에는 곱하기와 나누기예요. 먼저 양수를 곱하거나 나눠 보고, 그다음 **음수**로 바꿔 보세요. 두 선에 무슨 일이 생기나요?",
        },
        {
          type: "widget",
          widget: "InequalityFlipLine",
          params: { a: 1, b: 3, op: "mul", k: 2 },
          caption: "계산할 수를 2, 3, −1, −2로 바꿔 보세요. 언제 두 선이 엇갈리나요? 그때 결과의 좌우는 어떻게 되나요?",
        },
        {
          type: "anim",
          anim: "M2NumberLineFlip",
          caption: "$2 < 4$의 양변에 양수 $2$를, 그다음 음수 $-1$을 곱할 때 두 점이 어떻게 움직이는지 지켜보세요.",
        },
        {
          type: "check",
          key: "multiply-divide.2",
          question: {
            kind: "puzzle",
            prompt: "$1 < 3$의 양변에 같은 계산을 해서 $-3 > -9$를 만들어 보세요.",
            widget: "InequalityFlipLine",
            params: { a: 1, b: 3, op: "mul", k: 2, lock: ["a", "b"] },
            goal: (s) => {
              const f = flip(s);
              return !!f && f.flipped && f.ra === -3 && f.rb === -9;
            },
            hints: ["1이 $-3$이 되려면 어떤 수를 곱해야 할까요?", "부등호 방향이 바뀌었으니 음수를 곱했을 거예요."],
            explain: "양변에 $-3$을 곱하면 $1 \\times (-3) = -3$, $3 \\times (-3) = -9$예요. $-3$은 $-9$보다 오른쪽에 있어서 $-3 > -9$, 부등호 방향이 바뀌어요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "부등식의 성질",
          md: `① 양변에 같은 수를 더하거나 빼도 부등호의 방향은 **그대로**
② 양변에 같은 **양수**를 곱하거나 나누어도 부등호의 방향은 **그대로**
③ 양변에 같은 **음수**를 곱하거나 나누면 부등호의 방향이 **바뀐다**`,
        },
        {
          type: "callout",
          tone: "warn",
          md: "방향이 바뀌는 것은 음수를 **곱하거나 나눌 때**뿐이에요. 음수를 더하거나 뺄 때는 바뀌지 않아요. $2 < 5$의 양변에 $-3$을 더하면 $-1 < 2$로 방향이 그대로예요.",
        },
      ],
    },
    {
      id: "use-properties",
      title: "성질을 이어 쓰기",
      blocks: [
        {
          type: "text",
          md: "$a < b$일 때 $-2a + 1$과 $-2b + 1$ 중 어느 쪽이 클까요? 성질을 한 번에 하나씩 써요. 먼저 양변에 $-2$를 곱하고, 그다음 1을 더해요.",
        },
        {
          type: "widget",
          widget: "InequalityFlipLine",
          params: { a: 1, b: 3, op: "mul", k: -2 },
          caption: "두 수를 다른 수로 바꿔도 −2를 곱한 결과의 방향은 늘 같은가요?",
        },
        {
          type: "math",
          tex: "\\begin{aligned} a &< b \\\\ -2a &> -2b && (\\text{양변} \\times (-2),\\ \\text{방향이 바뀜}) \\\\ -2a + 1 &> -2b + 1 && (\\text{양변} + 1,\\ \\text{방향 그대로}) \\end{aligned}",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$x < 3$일 때 $2x - 1$의 값의 범위는 $2x - 1 < \\square$예요. $\\square$에 알맞은 수를 구해 보세요.",
            answer: 5,
            hints: ["먼저 양변에 2를 곱해요. 방향이 바뀔까요?", "$2x < 6$이에요. 이제 양변에서 1을 빼요."],
            explain: "$x < 3$의 양변에 2를 곱하면 $2x < 6$(양수라 그대로), 양변에서 1을 빼면 $2x - 1 < 5$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "복잡한 식의 대소도 **곱하기(나누기) → 더하기(빼기)** 순서로 성질을 하나씩 쓰면 알 수 있어요. 음수를 곱하거나 나누는 순간에만 방향을 바꿔요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-negative-flips",
      question: "왜 음수를 곱하면 부등호 방향이 바뀌어요?",
      answer: [
        {
          type: "text",
          md: "수직선에서 생각해 봐요. $-1$을 곱하면 모든 수가 0을 기준으로 **반대편**으로 넘어가요. 오른쪽에 있던 큰 수일수록 왼쪽으로 더 멀리 가요. 그래서 $2 < 4$였던 두 수가 $-2 > -4$가 돼요. 좌우가 뒤집히니 부등호도 뒤집혀요.",
        },
        {
          type: "widget",
          widget: "InequalityFlipLine",
          params: { a: 2, b: 4, op: "mul", k: -1, lock: ["op", "k"] },
          caption: "두 점을 이리저리 끌어 보세요. 두 선이 엇갈리지 않는 경우가 있나요?",
        },
      ],
      children: [
        {
          id: "why-mirror",
          question: "−1을 곱하면 왜 0의 반대편으로 가요?",
          answer: [
            {
              type: "text",
              md: "어떤 수에 $-1$을 곱하면 절댓값은 그대로이고 부호만 바뀌어요. 0에서 떨어진 거리는 같은데 방향이 반대라는 뜻이에요. $3$은 $-3$으로, $-2$는 $2$로 가요.",
            },
          ],
          leadsTo: "m1-integer-mul-div",
          children: [
            {
              id: "why-negative-order",
              question: "음수끼리는 왜 절댓값이 클수록 작아요?",
              answer: [
                {
                  type: "text",
                  md: "수직선에서 왼쪽에 있는 수가 더 작은 수예요. 음수는 절댓값이 클수록 0에서 왼쪽으로 더 멀리 있어요. 그래서 $-4$는 $-2$보다 작아요.",
                },
              ],
              leadsTo: "m1-absolute-value",
            },
          ],
        },
      ],
    },
    {
      id: "why-equation-different",
      question: "등식은 음수를 곱해도 그대로인데, 부등식은 왜 달라요?",
      answer: [
        {
          type: "text",
          md: "등식 $a = b$는 두 수가 수직선의 **같은 점**에 있다는 뜻이에요. 같은 점은 0의 반대편으로 넘겨도 여전히 같은 점이에요. 부등식 $a < b$는 **서로 다른 두 점**의 좌우 순서를 말해요. 반대편으로 넘기면 순서가 뒤바뀌어요.",
        },
      ],
      leadsTo: "m1-equation-and-solution",
      children: [
        {
          id: "why-times-zero",
          question: "양변에 0을 곱하면 어떻게 돼요?",
          answer: [
            {
              type: "text",
              md: "$2 < 5$의 양변에 0을 곱하면 양쪽 모두 0이 되어 $0 = 0$이에요. 크기 차이가 사라져서 부등호를 쓸 수 없어요. 그래서 부등식의 성질은 **양수**와 **음수**를 곱하는 경우만 말해요.",
            },
            {
              type: "widget",
              widget: "InequalityFlipLine",
              params: { a: 2, b: 4, op: "mul", k: 0, lock: ["op"] },
              caption: "0을 곱하면 두 선이 어디에서 만나나요?",
            },
          ],
        },
      ],
    },
    {
      id: "why-le-true",
      question: "≤는 '작거나 같다'인데, 3 ≤ 3도 참이에요?",
      answer: [
        {
          type: "text",
          md: "네, 참이에요. $a \\le b$는 '$a < b$ **또는** $a = b$'라는 뜻이라, 둘 중 하나만 맞아도 참이에요. $3 \\le 3$은 같아서 참이고, $3 \\le 5$는 작아서 참이에요.",
        },
      ],
      children: [
        {
          id: "why-not-greater",
          question: "'크지 않다'는 왜 <가 아니라 ≤예요?",
          answer: [
            {
              type: "text",
              md: "'크지 않다'는 '크다'만 아니면 된다는 말이에요. 두 수를 견주면 크다, 같다, 작다 셋 중 하나인데, 그중 '크다'를 빼면 **같다와 작다**가 남아요. 그래서 $\\le$예요. 마찬가지로 '작지 않다'는 $\\ge$예요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-many-solutions",
      question: "부등식의 해는 왜 이렇게 많아요?",
      answer: [
        {
          type: "text",
          md: "방정식은 양변이 **딱 같아지는** 순간을 찾아요. 그런 수는 보통 하나예요. 부등식은 한쪽이 **더 큰** 경우를 모두 찾아요. 경계를 넘어선 수는 전부 조건에 맞으니 해가 끝없이 많아요.",
        },
      ],
      leadsTo: "m1-equation-and-solution",
      children: [
        {
          id: "why-how-to-answer",
          question: "해를 다 쓸 수 없는데 답은 어떻게 써요?",
          answer: [
            {
              type: "text",
              md: "하나하나 쓰는 대신 $x > 3$처럼 **범위**로 써요. 이것도 부등식이에요. 부등식을 푼다는 것은 복잡한 부등식을 $x > 3$처럼 가장 간단한 부등식으로 바꾸는 일이에요. 그 방법은 다음 개념 '일차부등식의 풀이'에서 배워요.",
            },
          ],
        },
      ],
    },
  ],

  challenges: [
    {
      id: "write-inequality",
      title: "문장을 부등식으로",
      level: 1,
      question: {
        kind: "choice",
        prompt: "\"$x$에 5를 더한 값은 $x$의 2배보다 **작지 않다**\"를 부등식으로 나타내면 무엇일까요?",
        choices: ["$x + 5 > 2x$", "$x + 5 < 2x$", "$x + 5 \\ge 2x$", "$x + 5 \\le 2x$"],
        answer: 2,
        hints: ["'작지 않다'는 크거나 같다는 뜻이에요."],
        explain: "'작지 않다'는 '크거나 같다'예요. 그래서 $x + 5 \\ge 2x$예요.",
      },
    },
    {
      id: "property-check",
      title: "성질 가려내기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "$a > b$일 때, 다음 중 **옳지 않은** 것은 무엇일까요?",
        choices: ["$a + 3 > b + 3$", "$a - 2 > b - 2$", "$-a > -b$", "$\\frac{a}{4} > \\frac{b}{4}$"],
        answer: 2,
        hints: ["양변에 음수를 곱하거나 나눈 것을 찾아보세요."],
        explain: "$-a$, $-b$는 양변에 $-1$을 곱한 것이라 방향이 바뀌어 $-a < -b$가 돼요. 나머지는 더하기, 빼기, 양수로 나누기라서 방향이 그대로예요.",
      },
    },
    {
      id: "flip-puzzle",
      title: "뒤집어 만들기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "$-4 < 2$의 양변에 같은 계산을 해서 $2 > -1$을 만들어 보세요.",
        widget: "InequalityFlipLine",
        params: { a: -4, b: 2, op: "add", k: 1, lock: ["a", "b"] },
        goal: (s) => {
          const f = flip(s);
          return !!f && f.flipped && f.ra === 2 && f.rb === -1;
        },
        hints: ["방향이 바뀌었으니 음수를 곱하거나 나눴어요.", "$-4$가 2가 되려면 어떤 수로 나눠야 할까요?"],
        explain: "양변을 $-2$로 나누면 $(-4) \\div (-2) = 2$, $2 \\div (-2) = -1$이에요. 음수로 나눴으니 방향이 바뀌어 $2 > -1$이에요.",
      },
    },
    {
      id: "count-solutions",
      title: "해 세기",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$x$의 값이 $-2, -1, 0, 1, 2$일 때, 부등식 $5 - 2x > 3$의 해는 모두 몇 개일까요?",
        answer: 3,
        unit: "개",
        hints: ["다섯 수를 하나씩 넣어 좌변의 값을 구해 보세요.", "좌변의 값은 차례로 $9, 7, 5, 3, 1$이에요."],
        explain: "좌변의 값은 차례로 $9, 7, 5, 3, 1$이에요. 3보다 큰 것은 $9, 7, 5$라서 해는 $x = -2, -1, 0$의 3개예요. $x = 1$일 때는 $3 > 3$이 거짓이에요.",
      },
    },
    {
      id: "reverse-reasoning",
      title: "거꾸로 되짚기",
      level: 3,
      question: {
        kind: "choice",
        prompt: "$-3a + 1 \\ge -3b + 1$일 때, $a$와 $b$의 대소 관계로 옳은 것은 무엇일까요?",
        choices: ["$a < b$", "$a \\le b$", "$a > b$", "$a \\ge b$"],
        answer: 1,
        hints: ["먼저 양변에서 1을 빼요.", "$-3a \\ge -3b$의 양변을 $-3$으로 나누면 방향이 어떻게 될까요?"],
        explain: "양변에서 1을 빼면 $-3a \\ge -3b$이고, 양변을 음수 $-3$으로 나누면 방향이 바뀌어 $a \\le b$예요. 등호는 그대로 남아요.",
      },
    },
    {
      id: "range-of-expression",
      title: "식의 값의 범위",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$-1 \\le x < 2$일 때, $A = -2x + 3$의 값의 범위는 $p < A \\le q$예요. $p + q$의 값을 구해 보세요.",
        answer: 4,
        hints: ["각 변에 $-2$를 곱하면 부등호 방향이 모두 바뀌어요.", "$-4 < -2x \\le 2$예요. 이제 각 변에 3을 더해요."],
        explain: "$-1 \\le x < 2$의 각 변에 $-2$를 곱하면 $2 \\ge -2x > -4$, 곧 $-4 < -2x \\le 2$예요. 각 변에 3을 더하면 $-1 < A \\le 5$라서 $p = -1$, $q = 5$이고 $p + q = 4$예요.",
      },
    },
  ],

  outro: [
    {
      scene: "park",
      actors: [{ who: "junho", mood: "surprised" }, { who: "harin", mood: "happy", pose: "point" }],
      prop: { item: "paper", label: "$x \\ge 120$" },
      lines: [
        { who: "junho", text: "$120$\u00a0cm만이 아니라 $121$\u00a0cm도, $135.5$\u00a0cm도 다\u00a0되네." },
        { who: "harin", text: "탈 수 있는 키는 셀 수 없이 많아. $120$\u00a0cm 이상 전부야!" },
      ],
    },
    {
      scene: "park",
      actors: [{ who: "minseo", mood: "happy", pose: "cheer" }, { who: "pago", mood: "proud" }],
      lines: [{ who: "pago", text: "맞아요. 부등식의 해는 수 하나가 아니라 죽 이어진 범위예요." }],
    },
  ],
  summary: {
    picture: { anim: "M2NumberLineFlip" },
    tex: "\\begin{gathered} a < b \\Rightarrow a + c < b + c \\\\ a < b,\\ c > 0 \\Rightarrow ac < bc \\\\ a < b,\\ c < 0 \\Rightarrow ac > bc \\end{gathered}",
    line: "부등식의 해는 범위예요. 음수를 곱하거나 나눌 때만 부등호 방향이 바뀌어요.",
  },
};

export default lesson;
