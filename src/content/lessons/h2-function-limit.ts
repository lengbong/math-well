/**
 * 함수의 극한과 그 성질(고2 미적분I, 함수의 극한과 연속).
 * 그림 언어: x = a의 양쪽에서 다가가는 두 점(왼쪽 초록, 오른쪽 보라). 두 점의 높이가 모이는 곳(주황 점선)이 극한값.
 * 확대 배율을 올리면 그 근처를 크게 본다: "확대할수록 다가가는 점".
 * 흐름: 구멍 난 그래프 → 함숫값과 극한값은 다를 수 있다 → 좌극한·우극한 → 발산 → x → ∞ → 0/0 꼴은 약분해서
 * 위젯: H2LimitApproach, FuncRationalAsymptote(고1, x → ∞에서 걷는 점)
 */
import type { Lesson } from "@/content/types";
import type { H2LimitApproachState } from "@/widgets/H2LimitApproach";

const ap = (s: unknown): H2LimitApproachState | null =>
  s && typeof s === "object" && "plugY" in s && "fn" in s ? (s as H2LimitApproachState) : null;

const lesson: Lesson = {
  conceptId: "h2-function-limit",

  hook: {
    title: "계산기가 '오류'라고 하는 자리",
    comic: [
      {
        scene: "classroom",
        narration: "$f(x) = \\frac{x^2 - 1}{x - 1}$의 값 구하기",
        actors: [{ who: "harin", mood: "surprised" }, { who: "junho", mood: "neutral", pose: "point" }],
        prop: { item: "calculator", label: "$x = 1$ → 오류" },
        lines: [
          { who: "harin", text: "$x = 1$을 넣었더니 계산기가 '오류'래. 왜지?" },
          { who: "junho", text: "분자도 $0$, 분모도 $0$이 되네. $\\frac{0}{0}$이야!" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "doyun", mood: "happy" }, { who: "minseo", mood: "thinking", pose: "point" }],
        prop: { item: "calculator", label: "$0.999$ → $1.999$" },
        lines: [
          { who: "doyun", text: "귤 3개를 3명이 나누면 1개씩이잖아. $\\frac{0}{0}$도 같은 수끼리니까 $1$이겠지." },
          { who: "minseo", text: "그런데 $1$ 바로 옆 $0.999$를 넣으면 $1.999$가 나와." },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "junho", mood: "happy", pose: "cheer" }, { who: "pago", mood: "thinking" }],
        lines: [
          { who: "junho", text: "그럼 $1$에 더 바짝 붙여 보자!" },
          { who: "pago", text: "$1$에 한없이 다가가면, 값은 어디로 모일까요?" },
        ],
      },
    ],
    md: "그래프의 구멍(빈 동그라미)이 $x = 1$이에요. '다가가기'를 오른쪽으로 옮겨 두 점을 구멍 쪽으로 보내 보세요.",
    widget: { widget: "H2LimitApproach", params: { fn: "hole", showLimit: false } },
  },

  steps: [
    {
      id: "hole",
      title: "구멍을 향해 다가가는 두 점",
      blocks: [
        {
          type: "widget",
          widget: "H2LimitApproach",
          params: { fn: "hole" },
          caption: "'다가가기'를 끝까지 옮기고, 확대 배율도 ×10, ×100으로 올려 보세요. 초록 점과 보라 점의 높이는 어느 수에 모이나요?",
        },
        {
          type: "text",
          md: "초록 점은 1보다 작은 쪽(0.9, 0.99, 0.999)에서, 보라 점은 1보다 큰 쪽(1.1, 1.01, 1.001)에서 다가가요. 높이는 1.9, 1.99, 1.999와 2.1, 2.01, 2.001로 **둘 다 2에 한없이 가까워져요.**\n\n확대해서 보아도 똑같아요. 아무리 크게 확대해도 두 점은 주황 점선 $y = 2$를 향해 가요. 정작 $x = 1$에서는 값이 없는데도요.",
        },
        {
          type: "anim",
          anim: "H2LimitNumberLines",
          caption: "넣는 수와 나오는 값을 두 수직선에 놓고, 10배씩 확대하며 화살표 끝을 보세요.",
        },
        {
          type: "check",
          key: "hole.see",
          question: {
            kind: "choice",
            prompt: "그림에서 $f(x)$와 2의 차이는 0.1, 0.01, 0.001로 줄었어요. 이 차이를 **0.0001보다 작게** 하려면 어느 $x$를 넣어야 할까요?",
            choices: ["$x = 1.001$", "$x = 1$", "$x = 1.00005$", "$x = 0.9995$"],
            answer: 2,
            hints: ["화살표가 곧게 내려가니, $f(x)$와 2의 차이는 $x$와 1의 차이와 같아요.", "$x = 1$을 넣으면 어떻게 되었나요?"],
            explain: "$x = 1.00005$를 넣으면 $2.00005$가 나와서 2와의 차이가 0.00005예요. $1.001$이면 차이가 0.001, $0.9995$이면 0.0005라 아직 커요. $x = 1$은 차이가 0이 되는 게 아니라 값이 아예 없어요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "함수의 극한",
          md: "$x$가 $a$가 아니면서 $a$에 한없이 가까워질 때 $f(x)$의 값이 일정한 값 $L$에 한없이 가까워지면, $f(x)$는 $L$에 **수렴**한다고 하고 $L$을 **극한값**(또는 극한)이라 해요. 기호로 이렇게 써요.",
        },
        { type: "math", tex: "\\lim_{x \\to 1} \\frac{x^2 - 1}{x - 1} = 2" },
        {
          type: "check",
          key: "hole.4",
          question: {
            kind: "numeric",
            prompt: "$f(x) = \\frac{x^2 - 4}{x - 2}$에서 $f(1.99)$의 값은 얼마일까요? (계산기를 써도 좋아요)",
            answer: 3.99,
            hints: ["$x^2 - 4 = (x - 2)(x + 2)$예요.", "$x \\ne 2$이면 $f(x) = x + 2$예요."],
            explain: "$x \\ne 2$이면 $\\frac{(x - 2)(x + 2)}{x - 2} = x + 2$이니 $f(1.99) = 3.99$예요. $x$가 2에 다가가면 값은 4에 다가가요.",
          },
        },
      ],
    },
    {
      id: "value-vs-limit",
      title: "함숫값과 극한값은 다를 수 있어요",
      blocks: [
        {
          type: "widget",
          widget: "H2LimitApproach",
          params: { fn: "moved" },
          caption: "이번에는 x = 1에 검은 점 ●이 높이 3에 따로 찍혀 있어요. 두 점의 높이는 3으로 모이나요, 2로 모이나요?",
        },
        {
          type: "text",
          md: "이 함수는 $x \\ne 1$에서는 $x + 1$이고, $x = 1$에서만 값을 3으로 정했어요. 그래서 $f(1) = 3$이에요.\n\n그런데 다가가는 두 점은 검은 점을 쳐다보지 않아요. 높이는 여전히 **2**로 모여요. 극한은 $x = a$ **바로 그 자리가 아니라 그 근처**에서 일어나는 일만 보기 때문이에요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "$\\lim_{x \\to a} f(x)$는 $x = a$에서의 함숫값 $f(a)$와 상관없이 정해져요. $f(a)$가 없어도 극한값은 있을 수 있고, $f(a)$가 있어도 극한값과 다를 수 있어요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "위 함수에서 $\\lim_{x \\to 1} f(x)$와 $f(1)$을 바르게 짝지은 것은 무엇일까요?",
            choices: ["극한값 3, 함숫값 3", "극한값 2, 함숫값 3", "극한값 2, 함숫값 2", "극한값은 없고 함숫값 3"],
            answer: 1,
            hints: ["두 점의 높이가 모이는 곳이 극한값이에요.", "검은 점 ●의 높이가 함숫값이에요."],
            explain: "두 점의 높이는 2로 모이니 $\\lim_{x \\to 1} f(x) = 2$, 검은 점은 높이 3이니 $f(1) = 3$이에요.",
          },
        },
      ],
    },
    {
      id: "one-side",
      title: "왼쪽에서, 오른쪽에서",
      blocks: [
        {
          type: "widget",
          widget: "H2LimitApproach",
          params: { fn: "jump" },
          caption: "두 점을 x = 1로 보내 보세요. 초록 점과 보라 점의 높이가 같은 곳으로 모이나요?",
        },
        {
          type: "text",
          md: "이번에는 그래프가 $x = 1$에서 뚝 끊어져 있어요. 초록 점(왼쪽)의 높이는 **2**로, 보라 점(오른쪽)의 높이는 **0**으로 다가가요.\n\n한쪽에서만 다가갈 때의 극한에도 이름이 있어요. 왼쪽에서 다가가는 것을 **좌극한**, 오른쪽에서 다가가는 것을 **우극한**이라 해요. $1-$는 '1보다 작은 쪽에서', $1+$는 '1보다 큰 쪽에서'라는 뜻이에요.",
        },
        { type: "math", tex: "\\lim_{x \\to 1-} f(x) = 2" },
        { type: "math", tex: "\\lim_{x \\to 1+} f(x) = 0" },
        {
          type: "callout",
          tone: "idea",
          md: "**좌극한과 우극한이 모두 있고 그 값이 같을 때만** 극한값이 있어요. 두 점이 서로 다른 곳으로 가면 '모이는 한 곳'이 없으니 $\\lim_{x \\to 1} f(x)$는 존재하지 않아요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$f(x) = \\begin{cases} x^2 & (x < 2) \\\\ 3x & (x \\ge 2) \\end{cases}$일 때 우극한 $\\lim_{x \\to 2+} f(x)$의 값은 얼마일까요?",
            answer: 6,
            hints: ["2보다 큰 쪽에서는 어느 식을 쓰나요?"],
            explain: "$x > 2$에서는 $f(x) = 3x$이니 우극한은 $3 \\times 2 = 6$이에요. 좌극한은 $2^2 = 4$라서 두 값이 달라, $\\lim_{x \\to 2} f(x)$는 존재하지 않아요.",
          },
        },
      ],
    },
    {
      id: "blow-up",
      title: "한없이 커지는 값: 발산",
      blocks: [
        {
          type: "widget",
          widget: "H2LimitApproach",
          params: { fn: "blow" },
          caption: "두 점을 x = 0으로 보내 보세요. 높이는 어떻게 되나요? 화면 위로 나가면 ▲로 표시돼요.",
        },
        {
          type: "text",
          md: "$f(x) = \\frac{1}{x^2}$에서 $x$가 0에 다가가면 $f(0.1) = 100$, $f(0.01) = 10000$처럼 값이 **끝없이 커져요.** 어느 한 수에 모이지 않아요.\n\n이렇게 수렴하지 않는 것을 **발산**한다고 해요. 특히 값이 한없이 커지면 '양의 무한대로 발산한다'고 하고 기호 $\\infty$(무한대)를 써요. $\\infty$는 수가 아니라 '한없이 커지는 상태'를 나타내는 기호예요.",
        },
        { type: "math", tex: "\\lim_{x \\to 0} \\frac{1}{x^2} = \\infty" },
        {
          type: "callout",
          tone: "warn",
          md: "$\\lim_{x \\to 0} \\frac{1}{x^2} = \\infty$라고 써도 **극한값이 있다는 뜻은 아니에요.** 수렴하지 않고 양의 무한대로 발산한다는 뜻이에요. 값이 한없이 작아지면(음수 쪽으로) '음의 무한대로 발산한다'고 하고 $-\\infty$로 써요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$\\lim_{x \\to 0} \\left(-\\frac{1}{x^2}\\right)$에 대한 설명으로 옳은 것은 무엇일까요?",
            choices: ["0에 수렴해요", "−1에 수렴해요", "양의 무한대로 발산해요", "음의 무한대로 발산해요"],
            answer: 3,
            hints: ["$\\frac{1}{x^2}$은 한없이 커져요. 그 앞에 −가 붙으면요?"],
            explain: "$\\frac{1}{x^2}$이 양의 무한대로 커지니 $-\\frac{1}{x^2}$은 음수 쪽으로 한없이 작아져요. 음의 무한대로 발산하고 $\\lim_{x \\to 0}\\left(-\\frac{1}{x^2}\\right) = -\\infty$로 써요.",
          },
        },
      ],
    },
    {
      id: "to-infinity",
      title: "x가 한없이 커질 때",
      blocks: [
        {
          type: "widget",
          widget: "FuncRationalAsymptote",
          params: { k: 1, p: 0, q: 2, lock: true, ghost: false, walker: true, walkerX: 1, view: [-1, 11, -1, 5] },
          caption: "곡선 위의 파란 점을 오른쪽 끝까지 끌어 보세요. 점의 높이는 어느 수에 다가가나요?",
        },
        {
          type: "text",
          md: "이번에는 $x$를 한 점이 아니라 **오른쪽 끝없이** 보내요. $y = \\frac{1}{x} + 2$에서 $\\frac{1}{x}$은 0에 다가가니 높이는 **2**에 한없이 가까워져요. 기호로 $x \\to \\infty$라고 써요.\n\n이 함수는 $\\frac{2x + 1}{x}$과 같아요. 분자·분모가 둘 다 커지는 꼴은 **분모의 가장 높은 차수의 항으로 분자·분모를 나누면** 다가가는 값이 보여요.",
        },
        { type: "math", tex: "\\lim_{x \\to \\infty} \\frac{2x + 1}{x}" },
        { type: "math", tex: "= \\lim_{x \\to \\infty} \\left(2 + \\frac{1}{x}\\right) = 2" },
        {
          type: "callout",
          tone: "idea",
          md: "$x$가 한없이 커지면 $\\frac{1}{x}$, $\\frac{1}{x^2}$처럼 분모가 커지는 분수는 0에 다가가요. $\\frac{\\infty}{\\infty}$ 꼴은 분모의 최고차항으로 위아래를 나누어 이런 분수를 만들어요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$\\lim_{x \\to \\infty} \\frac{3x - 1}{x + 2}$의 값은 얼마일까요?",
            answer: 3,
            hints: ["분자와 분모를 $x$로 나눠요.", "$\\frac{3 - \\frac{1}{x}}{1 + \\frac{2}{x}}$에서 $\\frac{1}{x}$, $\\frac{2}{x}$는 0에 다가가요."],
            explain: "분자·분모를 $x$로 나누면 $\\frac{3 - \\frac{1}{x}}{1 + \\frac{2}{x}}$이고, $x \\to \\infty$일 때 $\\frac{3 - 0}{1 + 0} = 3$이에요.",
          },
        },
      ],
    },
    {
      id: "zero-over-zero",
      title: "0/0 꼴은 약분해서",
      blocks: [
        {
          type: "widget",
          widget: "H2LimitApproach",
          params: { fn: "hole5" },
          caption: "두 점을 x = 2로 보내 보세요. 구멍의 높이는 얼마인가요? 식을 인수분해하면 그 수가 보일까요?",
        },
        {
          type: "text",
          md: "$x = 2$를 그대로 넣으면 $\\frac{4 + 2 - 6}{2 - 2} = \\frac{0}{0}$이라 계산이 안 돼요. 하지만 극한은 $x \\ne 2$인 곳만 보니까 $x - 2 \\ne 0$이고, **약분해도 돼요.**",
        },
        { type: "math", tex: "\\frac{x^2 + x - 6}{x - 2} = \\frac{(x - 2)(x + 3)}{x - 2} = x + 3" },
        {
          type: "text",
          md: "약분하고 나면 구멍이 메워진 직선 $y = x + 3$이 남아요. 이 직선은 $x = 2$에서 끊기지 않으니 2를 넣으면 돼요: $\\lim_{x \\to 2}(x + 3) = 5$. 위젯의 두 점도 5로 모였지요?",
        },
        {
          type: "callout",
          tone: "idea",
          title: "극한의 성질",
          md: "$\\lim_{x \\to a} f(x) = \\alpha$, $\\lim_{x \\to a} g(x) = \\beta$일 때\n\n- $\\lim (f(x) \\pm g(x)) = \\alpha \\pm \\beta$, $\\lim c f(x) = c\\alpha$($c$는 상수)\n- $\\lim f(x)g(x) = \\alpha\\beta$, $\\lim \\frac{f(x)}{g(x)} = \\frac{\\alpha}{\\beta}$($\\beta \\ne 0$)\n\n그래서 다항식의 극한은 $x = a$를 넣은 값과 같아요. $\\frac{0}{0}$ 꼴만은 먼저 인수분해해서 약분해요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$\\lim_{x \\to 3} \\frac{x^2 - 9}{x - 3}$의 값은 얼마일까요?",
            answer: 6,
            hints: ["$x^2 - 9 = (x - 3)(x + 3)$이에요."],
            explain: "$\\frac{(x - 3)(x + 3)}{x - 3} = x + 3$이니 극한은 $3 + 3 = 6$이에요.",
          },
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-use",
      question: "극한은 이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "자동차의 '바로 그 순간의 속력'을 생각해 봐요. 속력은 (거리) ÷ (시간)인데, 한 순간은 시간이 0이라 $\\frac{0}{0}$이 돼요. 시간을 0.1초, 0.01초, 0.001초로 줄여 가며 **다가가는 값**을 찾는 것이 극한이에요.\n\n이 생각이 곧 배울 **미분**(순간의 변화)과 **적분**(넓이)의 바탕이 돼요.",
        },
      ],
      children: [
        {
          id: "why-not-just-plug",
          question: "그냥 x = a를 넣으면 안 돼요?",
          answer: [
            {
              type: "text",
              md: "넣을 수 있으면 넣어도 돼요. 다항식은 넣은 값이 곧 극한값이에요. 문제는 $\\frac{x^2 - 1}{x - 1}$처럼 넣으면 분모가 0이 되는 경우예요. 0으로는 나눌 수 없으니, 넣는 대신 **근처의 값이 어디로 가는지**를 봐야 해요.",
            },
          ],
          leadsTo: "m1-integer-mul-div",
        },
      ],
    },
    {
      id: "why-never-reach",
      question: "x는 a에 닿지도 않는데 왜 등호(=)를 써요?",
      answer: [
        {
          type: "text",
          md: "$\\lim_{x \\to 1} f(x) = 2$는 \"$f(x) = 2$\"가 아니라 \"**$x$를 1에 다가가게 할 때 $f(x)$가 다가가는 값은 2**\"라는 뜻이에요. 등호는 '다가가는 목적지'가 2라는 것을 말해요. 점이 2에 닿는지는 상관없어요.",
        },
      ],
      children: [
        {
          id: "why-how-close",
          question: "'한없이 가까워진다'는 정확히 무슨 뜻이에요?",
          answer: [
            {
              type: "text",
              md: "\"2와의 거리를 0.01보다 작게 해 줘\"라고 하면, $x$를 1에 충분히 가까이(예를 들어 거리 0.005 안으로) 가져가서 들어줄 수 있다는 뜻이에요. 0.0001이라고 해도, 더 작게 해도 늘 들어줄 수 있어요. 위젯에서 확대 배율을 올려도 두 점이 계속 주황 점선 쪽에 있던 게 바로 이것이에요.",
            },
          ],
          leadsTo: "m1-absolute-value",
        },
      ],
    },
    {
      id: "why-cancel",
      question: "약분할 때 x − 1이 0일 수도 있잖아요. 왜 나눠도 돼요?",
      answer: [
        {
          type: "text",
          md: "극한은 $x \\ne 1$인 값들만 보고 정해져요. 1에 '다가갈' 뿐 1이 되지는 않으니 $x - 1$은 늘 0이 아니에요. 그래서 그 범위에서는 $\\frac{(x - 1)(x + 1)}{x - 1} = x + 1$이 참이고, 극한도 같아요.",
        },
      ],
      children: [
        {
          id: "why-factor",
          question: "약분하려면 인수분해를 어떻게 해요?",
          answer: [
            {
              type: "text",
              md: "$x = a$를 넣어 분자가 0이 되면, 분자는 $(x - a)$를 인수로 가져요(인수정리). 그래서 $x^2 + x - 6$은 $x - 2$로 나누어떨어지고 $(x - 2)(x + 3)$이 돼요. 합이 1, 곱이 −6인 두 수 3, −2를 찾는 방법도 있어요.",
            },
          ],
          leadsTo: "m3-factorization",
        },
      ],
    },
    {
      id: "why-both-sides",
      question: "왜 왼쪽 극한과 오른쪽 극한이 같아야 극한이 있어요?",
      answer: [
        {
          type: "text",
          md: "극한값은 '$x$가 $a$에 어떻게 다가가든 모이는 **한 곳**'이에요. 왼쪽에서 오면 2, 오른쪽에서 오면 0이라면 어느 하나를 고를 수 없어요. 그래서 둘이 같을 때만 그 값을 극한값이라 불러요.",
        },
      ],
      children: [
        {
          id: "why-infinity-not-number",
          question: "그럼 ∞로 가면 극한값이 ∞인 거예요?",
          answer: [
            {
              type: "text",
              md: "아니에요. $\\infty$는 수가 아니라서 '모이는 수'가 될 수 없어요. 그래서 수렴이 아니라 **발산**이라고 해요. 고1 유리함수에서 세로 점근선 근처에서 곡선이 끝없이 솟던 모습이 바로 이것이에요.",
            },
          ],
          leadsTo: "h1-rational-function",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "read-table",
      title: "표에서 읽기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "함수 $f(x)$의 값을 조사했더니 $f(2.9) = 7.9$, $f(2.99) = 7.99$, $f(3.01) = 8.01$, $f(3.1) = 8.1$이었어요. 그래프가 이 흐름을 따른다면 $\\lim_{x \\to 3} f(x)$의 값은 얼마일까요?",
        answer: 8,
        hints: ["왼쪽(2.9, 2.99)과 오른쪽(3.01, 3.1)에서 값이 어디로 다가가나요?"],
        explain: "왼쪽에서는 7.9, 7.99로, 오른쪽에서는 8.1, 8.01로 둘 다 8에 다가가요. 좌극한과 우극한이 모두 8이니 극한값은 8이에요.",
      },
    },
    {
      id: "right-limit",
      title: "오른쪽에서 다가가기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "$f(x) = \\begin{cases} x + 1 & (x < 1) \\\\ x - 1 & (x \\ge 1) \\end{cases}$일 때 $\\lim_{x \\to 1+} f(x)$의 값은 무엇일까요?",
        choices: ["0", "1", "2", "존재하지 않아요"],
        answer: 0,
        hints: ["$1+$는 1보다 큰 쪽에서 다가간다는 뜻이에요. 그쪽 식은 무엇인가요?"],
        explain: "$x > 1$에서는 $f(x) = x - 1$이니 우극한은 $1 - 1 = 0$이에요. (좌극한은 2라서 $\\lim_{x \\to 1} f(x)$는 존재하지 않지만, 우극한은 0으로 있어요.)",
      },
    },
    {
      id: "plug-the-hole",
      title: "구멍 메우기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "그래프의 구멍에 주황 점을 꼭 맞게 끼워 넣어요. '메우기 점의 높이'를 $\\lim_{x \\to 2} \\frac{x^2 + x - 6}{x - 2}$의 값으로 맞춰 보세요.",
        widget: "H2LimitApproach",
        params: { fn: "hole5", plug: true, showLimit: false, plugY: 3, plugRange: [2.5, 7.5, 0.5] },
        goal: (s) => {
          const m = ap(s);
          return !!m && m.fn === "hole5" && m.plugY === 5;
        },
        hints: ["'다가가기'를 끝까지 옮겨 두 점의 높이를 읽어 봐요.", "분자를 $(x - 2)(x + 3)$으로 인수분해해 봐요."],
        explain: "$\\frac{(x - 2)(x + 3)}{x - 2} = x + 3$이니 극한값은 $2 + 3 = 5$예요. 두 점의 높이도 4.999, 5.001처럼 5로 모여요. 주황 점을 높이 5에 두면 구멍이 메워져요.",
      },
    },
    {
      id: "cancel-limit",
      title: "약분해서 구하기",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$\\lim_{x \\to 1} \\frac{x^2 + 2x - 3}{x - 1}$의 값은 얼마일까요?",
        answer: 4,
        hints: ["$x = 1$을 넣으면 $\\frac{0}{0}$이에요. 분자에 $(x - 1)$이 숨어 있어요.", "$x^2 + 2x - 3 = (x - 1)(x + 3)$이에요."],
        explain: "$\\frac{(x - 1)(x + 3)}{x - 1} = x + 3$이니 극한은 $1 + 3 = 4$예요.",
      },
    },
    {
      id: "boss-find-ab",
      title: "극한값으로 계수 찾기",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$\\lim_{x \\to 2} \\frac{x^2 + ax + b}{x - 2} = 5$를 만족하는 상수 $a$, $b$에 대하여 $a + b$의 값은 얼마일까요?",
        answer: -5,
        hints: [
          "$x \\to 2$일 때 분모가 0에 다가가는데 극한값이 있으려면 분자도 0에 다가가야 해요.",
          "$4 + 2a + b = 0$이니 분자는 $(x - 2)(x + c)$ 꼴이에요. 약분하면 극한은 $2 + c$예요.",
        ],
        explain: "분모가 0으로 가는데 극한값이 있으니 분자도 0으로 가야 해요: $4 + 2a + b = 0$. 그러면 분자 $= (x - 2)(x + c)$로 쓸 수 있고, 극한은 $2 + c = 5$에서 $c = 3$이에요. $(x - 2)(x + 3) = x^2 + x - 6$이니 $a = 1$, $b = -6$, $a + b = -5$예요.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [{ who: "doyun", mood: "surprised" }, { who: "harin", mood: "happy", pose: "point" }],
      lines: [
        { who: "doyun", text: "다가가 보니 $1$이 아니라 $2$로 모이네. $\\frac{0}{0}$을 $1$로 치면 안\u00a0됐어." },
        { who: "harin", text: "$x = 1$에선 값이 없는데도 모이는 곳은 있구나!" },
      ],
    },
    {
      scene: "classroom",
      actors: [{ who: "minseo", mood: "happy" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "minseo", text: "왼쪽에서 가도, 오른쪽에서 가도 $2$야." },
        { who: "pago", text: "다가갈 때 모이는 값 $2$, 그게 극한값이에요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "H2LimitNumberLines" },
    tex: "\\lim_{x \\to 1} \\frac{x^2 - 1}{x - 1} = 2",
    line: "$x$가 $a$에 한없이 다가갈 때 $f(x)$가 모이는 값이 극한값이에요. $x = a$에서의 함숫값과는 상관없어요.",
  },
};

export default lesson;
