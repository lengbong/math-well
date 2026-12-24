/**
 * 정적분과 급수(고3, 미적분II).
 * 그림 비유: "넓이 = 잘게 자른 막대 넓이의 합". 레슨 내내 같은 그림을 쓴다:
 *   초록 막대, 막대 폭 Δx = 청록, 막대 높이 f(x_k) = 주황, 곡선 위로 삐져나온 조각 = 빨강, 실제 넓이 = 파란 바탕.
 * 흐름: 막대 4개로 어림 → 가늘게 자를수록 틈(빨간 기둥)이 사라짐 → 막대 합을 Σ로 쓰고 극한 → 구분구적법 = 정적분
 *   → 거꾸로 급수를 막대 그림(정적분)으로 읽기.
 * 위젯: H3IntegUseStripSum, H3IntegUseSeriesReader
 */
import type { Lesson } from "@/content/types";
import type { H3IntegUseStripSumState } from "@/widgets/H3IntegUseStripSum";
import type { H3IntegUseSeriesReaderState } from "@/widgets/H3IntegUseSeriesReader";

const strip = (s: unknown): H3IntegUseStripSumState | null =>
  s && typeof s === "object" && "n" in s && "rule" in s && "gap" in s ? (s as H3IntegUseStripSumState) : null;
const reader = (s: unknown): H3IntegUseSeriesReaderState | null =>
  s && typeof s === "object" && "match" in s && "ta" in s && "tb" in s ? (s as H3IntegUseSeriesReaderState) : null;

const lesson: Lesson = {
  conceptId: "h3-riemann-sum",

  hook: {
    title: "자로 잴 수 없는 넓이를 막대로",
    comic: [
      {
        scene: "park",
        narration: "휘어진 잔디밭",
        actors: [{ who: "doyun", mood: "thinking", pose: "point" }, { who: "junho", mood: "happy" }],
        prop: { item: "paper", label: "$y = x^2$" },
        lines: [
          { who: "doyun", text: "잔디밭 가장자리가 $y = x^2$ 곡선이야. $0$부터 $1$까지 넓이는?" },
          { who: "junho", text: "휘었으면 자르면 되지! 네모난 막대 4개로 자를게." },
        ],
      },
      {
        scene: "park",
        actors: [{ who: "junho", mood: "proud" }, { who: "harin", mood: "thinking", pose: "point" }],
        prop: { anim: "H3RiemannRedTower", t: 0 },
        lines: [
          { who: "junho", text: "다 더하면 $0.469$! 삐져나온\u00a0건 반올림한 셈 치자." },
          { who: "harin", text: "빨간 데는 잔디밭이 아닌데 왜 넣어? 꽤 많아 보여." },
        ],
      },
      {
        scene: "park",
        actors: [{ who: "minseo", mood: "neutral", pose: "point" }, { who: "pago", mood: "thinking", pose: "peek" }],
        lines: [
          { who: "minseo", text: "높이를 왼쪽 끝에서 재면 $0.219$야. 두 값이 두 배도 넘게 달라." },
          { who: "pago", text: "막대를 한없이 가늘게 자르면, 막대 넓이의 합은 어떤 수에 다가갈까요?" },
        ],
      },
    ],
    md: "곡선 $y = x^2$ 아래 파란 땅을 초록 막대로 잘랐어요. 막대 개수를 늘리며 막대 넓이의 합이 어디로 다가가는지 보세요.",
    widget: { widget: "H3IntegUseStripSum", params: { fn: "x2", a: 0, b: 1, n: 4, nMax: 50, showExact: false, showSigma: false, lock: ["a", "b", "rule"] } },
  },

  steps: [
    {
      id: "rough-bars",
      title: "막대 4개로 넓이 어림하기",
      blocks: [
        {
          type: "text",
          md: "$0 \\le x \\le 1$을 똑같이 4칸으로 나누고, 칸마다 초록 막대를 세웠어요. 막대 **폭**(청록)은 모두 $\\frac{1}{4}$이고, 막대 **높이**(주황)는 막대 오른쪽 끝에서 잰 곡선의 높이예요. '오른쪽 끝'과 '왼쪽 끝'을 바꿔 보세요.",
        },
        {
          type: "widget",
          widget: "H3IntegUseStripSum",
          params: { fn: "x2", a: 0, b: 1, n: 4, showExact: false, showSigma: false, lock: ["n", "a", "b"] },
          caption: "오른쪽 끝으로 재면 빨간 조각이 곡선 위로 삐져나와요. 왼쪽 끝으로 재면 어떻게 되나요?",
        },
        {
          type: "text",
          md: "오른쪽 끝으로 잰 막대들은 곡선 위로 **삐져나와서**(빨강) 실제 넓이보다 커요. 왼쪽 끝으로 재면 막대가 곡선 아래에 **모자라서**(파란 바탕이 보여요) 실제 넓이보다 작아요.\n\n오른쪽 끝 막대 넓이를 더하면 $\\frac{1}{4} \\times \\left(\\frac{1}{16} + \\frac{4}{16} + \\frac{9}{16} + \\frac{16}{16}\\right) = \\frac{30}{64} \\approx 0.469$예요. 진짜 넓이는 왼쪽 끝 합 $\\frac{14}{64} \\approx 0.219$와 이 값 사이에 있어요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "휘어진 땅의 넓이는 직사각형 막대 넓이의 합으로 **어림**할 수 있어요. 막대 하나의 넓이 = (높이) × (폭)이에요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$0 \\le x \\le 1$을 **2칸**으로 나누고 오른쪽 끝에서 높이를 재면, 곡선 $y = x^2$ 아래 막대 2개의 넓이의 합은 얼마일까요?",
            answer: 5 / 8,
            hints: ["막대 폭은 $\\frac{1}{2}$, 오른쪽 끝은 $x = \\frac{1}{2}$과 $x = 1$이에요.", "높이는 $\\left(\\frac{1}{2}\\right)^2 = \\frac{1}{4}$과 $1^2 = 1$이에요."],
            explain: "막대 넓이는 $\\frac{1}{2} \\times \\frac{1}{4} = \\frac{1}{8}$과 $\\frac{1}{2} \\times 1 = \\frac{1}{2}$이에요. 더하면 $\\frac{1}{8} + \\frac{4}{8} = \\frac{5}{8}$이에요.",
          },
        },
      ],
    },
    {
      id: "thin-bars",
      title: "가늘게 자를수록 틈이 사라져요",
      blocks: [
        {
          type: "text",
          md: "오른쪽 끝 막대에는 있고 왼쪽 끝 막대에는 없는 부분이 **빨간 조각**이에요. 위젯은 그 빨간 조각들을 오른쪽으로 옮겨 한 줄로 쌓아 놓았어요. 막대 개수 $n$을 늘려 보세요.",
        },
        {
          type: "widget",
          widget: "H3IntegUseStripSum",
          params: { fn: "x2", a: 0, b: 1, n: 4, nMax: 50, tower: true, showSigma: false, lock: ["a", "b"] },
          caption: "빨간 기둥의 높이는 늘 얼마인가요? 폭은 n이 커질수록 어떻게 되나요?",
        },
        {
          type: "text",
          md: "쌓은 빨간 기둥은 높이가 늘 $f(1) - f(0) = 1$이고, 폭이 막대 하나의 폭 $\\frac{1}{n}$이에요. 그래서 두 합의 차이는 $1 \\times \\frac{1}{n} = \\frac{1}{n}$이고, $n$이 커질수록 0에 다가가요.\n\n실제 넓이는 늘 두 합 사이에 끼어 있으니, 두 합이 서로 붙으면 둘 다 실제 넓이에 다가갈 수밖에 없어요.",
        },
        {
          type: "anim",
          anim: "H3RiemannRedTower",
          caption: "빨간 기둥의 높이와 폭을 보세요. 막대를 늘리면 수직선의 두 합은 어디로 모이나요?",
        },
        {
          type: "check",
          key: "thin-bars.see",
          question: {
            kind: "numeric",
            prompt: "곡선만 $y = 3x^2$으로 바꾸고, $0 \\le x \\le 1$을 막대 6개로 나눴어요. (오른쪽 끝 막대 합) − (왼쪽 끝 막대 합)은 얼마일까요?",
            answer: 0.5,
            hints: ["빨간 기둥의 높이는 곡선이 처음부터 끝까지 올라간 높이예요. 이번에도 1일까요?", "기둥의 폭은 막대 하나의 폭 $\\frac{1}{6}$이에요."],
            explain: "곡선이 0에서 3까지 올라가니 빨간 기둥은 높이 3, 폭 $\\frac{1}{6}$이에요. 두 합의 차이는 $3 \\times \\frac{1}{6} = 0.5$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "막대를 한없이 가늘게(막대 개수 $n$을 한없이 크게) 하면, 막대 넓이의 합은 높이를 어디서 쟀든 **실제 넓이**에 다가가요.",
        },
        {
          type: "check",
          key: "thin-bars.4",
          question: {
            kind: "numeric",
            prompt: "$y = x^2$, $0 \\le x \\le 1$을 막대 10개로 나눌 때, (오른쪽 끝 막대 합) − (왼쪽 끝 막대 합)은 얼마일까요?",
            answer: 0.1,
            hints: ["빨간 조각을 모아 쌓은 기둥을 떠올려요. 높이는 $f(1) - f(0)$이에요.", "기둥의 폭은 막대 하나의 폭과 같아요."],
            explain: "빨간 기둥은 높이 $f(1) - f(0) = 1$, 폭 $\\frac{1}{10}$이라서 차이는 $1 \\times \\frac{1}{10} = 0.1$이에요.",
          },
        },
      ],
    },
    {
      id: "sigma-limit",
      title: "막대 합을 Σ로 쓰고 끝까지 보내기",
      blocks: [
        {
          type: "text",
          md: "이제 막대 넓이의 합을 식으로 써 봐요. 막대가 $n$개이면 폭(청록)은 $\\frac{1}{n}$이고, $k$번째 막대의 오른쪽 끝은 $x = \\frac{k}{n}$이라 높이(주황)는 $\\left(\\frac{k}{n}\\right)^2$이에요. $n$을 늘리며 아래 값 표시줄의 식과 값을 보세요.",
        },
        {
          type: "widget",
          widget: "H3IntegUseStripSum",
          params: { fn: "x2", a: 0, b: 1, n: 5, nMax: 100, lock: ["a", "b", "rule"] },
          caption: "식의 모양은 n이 바뀌어도 그대로예요. 막대 합 − 실제 넓이는 어떻게 되나요?",
        },
        {
          type: "text",
          md: "$\\Sigma$(시그마)는 '$k = 1$부터 $n$까지 모두 더하기' 기호예요. 주황 높이 × 청록 폭을 모두 더하면:",
        },
        { type: "math", tex: "S_n = \\sum_{k=1}^{n} \\left(\\frac{k}{n}\\right)^{2} \\times \\frac{1}{n} = \\frac{1}{n^{3}}\\sum_{k=1}^{n} k^{2}" },
        {
          type: "text",
          md: "고2에서 배운 $\\sum_{k=1}^{n} k^2 = \\frac{n(n+1)(2n+1)}{6}$을 넣어요.",
        },
        { type: "math", tex: "S_n = \\frac{(n+1)(2n+1)}{6n^{2}}" },
        {
          type: "text",
          md: "분자를 전개하면 $(n+1)(2n+1) = 2n^2 + 3n + 1$이라, $S_n = \\frac{1}{3} + \\frac{1}{2n} + \\frac{1}{6n^2}$이에요. 뒤의 두 조각이 위젯의 '막대 합 − 실제 넓이'예요.\n\n$n$을 한없이 크게 하면 그 두 조각은 0에 다가가요. 그래서 $\\lim_{n\\to\\infty} S_n = \\frac{1}{3}$이고, 이것이 파란 땅의 넓이예요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$S_n = \\frac{(n+1)(2n+1)}{6n^2}$에서 $n = 10$일 때의 값(막대 10개의 넓이 합)은 얼마일까요? 위젯에서 막대를 10개로 맞춰 확인해도 좋아요.",
            answer: 0.385,
            hints: ["$n = 10$을 넣으면 $\\frac{11 \\times 21}{6 \\times 100}$이에요."],
            explain: "$\\frac{11 \\times 21}{600} = \\frac{231}{600} = 0.385$예요. 실제 넓이 $\\frac{1}{3} \\approx 0.333$보다 조금 커요(오른쪽 끝 막대가 삐져나오니까요).",
          },
        },
        {
          type: "callout",
          tone: "history",
          md: "기원전 3세기 그리스의 아르키메데스는 포물선과 직선으로 둘러싸인 넓이를, 도형을 점점 잘게 나눠 채우는 방법으로 구했어요. 잘게 잘라 더한다는 생각은 이렇게 오래되었어요.",
        },
      ],
    },
    {
      id: "riemann-definite",
      title: "구분구적법: 막대 합의 극한 = 정적분",
      blocks: [
        {
          type: "text",
          md: "이번에는 보라 슬라이더로 구간의 양 끝 $a$, $b$도 바꿔 보세요. 어떤 구간이든 막대 합이 실제 넓이(정적분 값)에 다가가는지 보세요.",
        },
        {
          type: "widget",
          widget: "H3IntegUseStripSum",
          params: { fn: "x2", a: 1, b: 3, n: 4, nMax: 100, lock: ["rule"], abRange: [0, 3] },
          caption: "구간을 바꾸면 Σ 식의 어느 부분이 바뀌나요?",
        },
        {
          type: "text",
          md: "구간 $a \\le x \\le b$를 $n$칸으로 나누면 막대 폭은 $\\Delta x = \\frac{b - a}{n}$(청록), $k$번째 막대의 오른쪽 끝은 $x_k = a + k\\Delta x$예요. 높이 $f(x_k)$(주황) × 폭 $\\Delta x$를 모두 더해 극한을 보내면 넓이, 곧 정적분이에요.",
        },
        { type: "math", tex: "\\lim_{n\\to\\infty}\\sum_{k=1}^{n} f(x_k)\\,\\Delta x = \\int_{a}^{b} f(x)\\,dx" },
        {
          type: "callout",
          tone: "idea",
          title: "구분구적법",
          md: "도형을 잘게 나눠(구분) 넓이를 쌓아(구적) 그 합의 극한으로 넓이를 구하는 방법을 **구분구적법**이라고 해요. 그 극한값이 바로 정적분이고, 정적분 값은 고2에서 배운 대로 $F(b) - F(a)$로 계산해요($F$는 $f$의 부정적분).",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$\\int_{1}^{3} x^2\\,dx$를 구분구적법으로 나타낸 것은 무엇일까요?",
            choices: [
              "$\\lim_{n\\to\\infty}\\sum_{k=1}^{n} \\frac{2}{n}\\left(1 + \\frac{2k}{n}\\right)^{2}$",
              "$\\lim_{n\\to\\infty}\\sum_{k=1}^{n} \\frac{1}{n}\\left(1 + \\frac{2k}{n}\\right)^{2}$",
              "$\\lim_{n\\to\\infty}\\sum_{k=1}^{n} \\frac{2}{n}\\left(\\frac{2k}{n}\\right)^{2}$",
              "$\\lim_{n\\to\\infty}\\sum_{k=1}^{n} \\frac{3}{n}\\left(1 + \\frac{3k}{n}\\right)^{2}$",
            ],
            answer: 0,
            hints: ["폭은 $\\Delta x = \\frac{3 - 1}{n}$이에요.", "$k$번째 오른쪽 끝은 $x_k = 1 + k\\Delta x$예요."],
            explain: "$\\Delta x = \\frac{2}{n}$, $x_k = 1 + \\frac{2k}{n}$이니 $\\sum \\frac{2}{n}\\left(1 + \\frac{2k}{n}\\right)^2$의 극한이에요. 셋째 보기는 시작점이 0이라 $\\int_0^2 x^2\\,dx$예요.",
          },
        },
      ],
    },
    {
      id: "read-series",
      title: "거꾸로: 급수를 막대 그림으로 읽기",
      blocks: [
        {
          type: "text",
          md: "이번에는 반대로, 급수(무한히 더하는 식)가 먼저 주어져요. 이 급수가 **어느 구간의 막대 합**인지 찾으면 정적분으로 바꿔 계산할 수 있어요. 보라 슬라이더로 $a$와 $b$를 옮겨 내 막대 합의 식(청록 폭, 주황 높이)을 목표 급수와 똑같이 만들어 보세요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "목표 급수 $\\lim_{n\\to\\infty}\\sum_{k=1}^{n} \\frac{2}{n}\\left(1 + \\frac{2k}{n}\\right)^{2}$와 똑같은 막대 합이 되게 구간을 맞춰 보세요.",
            widget: "H3IntegUseSeriesReader",
            params: { fn: "x2", targetA: 1, targetB: 3, a: 0, b: 1, range: [0, 4] },
            goal: (s) => {
              const g = reader(s);
              return !!g && g.fn === "x2" && g.match;
            },
            hints: ["청록 폭 $\\frac{2}{n}$은 $\\frac{b - a}{n}$이에요. 구간의 길이 $b - a$는 얼마인가요?", "괄호 안 맨 앞의 1은 첫 막대가 시작하는 곳 $a$예요."],
            explain: "폭 $\\frac{2}{n}$에서 $b - a = 2$, 괄호 안 $1 + \\frac{2k}{n}$에서 시작점 $a = 1$이에요. 그래서 $a = 1$, $b = 3$이고 급수는 $\\int_1^3 x^2\\,dx = \\frac{27 - 1}{3} = \\frac{26}{3}$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "급수 읽기",
          md: "- 맨 앞의 폭 $\\frac{(\\text{수})}{n}$ → 구간의 길이 $b - a$\n- $f(\\ \\cdot\\ )$ 안에서 $k$가 없는 수 → 시작점 $a$\n\n가장 자주 나오는 모양은 $\\lim_{n\\to\\infty}\\sum_{k=1}^{n} \\frac{1}{n} f\\!\\left(\\frac{k}{n}\\right) = \\int_{0}^{1} f(x)\\,dx$예요.",
        },
        {
          type: "callout",
          tone: "warn",
          md: "폭과 안쪽의 간격이 맞아야 해요. $\\sum \\frac{1}{n}\\left(1 + \\frac{2k}{n}\\right)^2$은 막대 폭 $\\frac{1}{n}$과 간격 $\\frac{2}{n}$이 달라요. 이때는 $\\frac{1}{n} = \\frac{1}{2} \\times \\frac{2}{n}$로 고쳐 $\\frac{1}{2}\\int_1^3 x^2\\,dx$로 읽어요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-rectangles",
      question: "왜 하필 직사각형으로 잘라요?",
      answer: [
        {
          type: "text",
          md: "직사각형은 넓이를 (가로) × (세로)로 바로 구할 수 있는 가장 쉬운 도형이에요. 휘어진 땅은 바로 못 구하지만, 직사각형 여러 개로 바꾸면 덧셈만 하면 돼요. 직사각형이 가늘수록 삐져나오거나 모자란 조각이 작아져요.",
        },
      ],
      children: [
        {
          id: "why-any-height",
          question: "높이를 왼쪽 끝에서 재든 오른쪽 끝에서 재든 왜 같은 값이 나와요?",
          answer: [
            {
              type: "text",
              md: "$y = x^2$처럼 오른쪽으로 갈수록 계속 커지는 함수에서는, 두 합의 차이가 빨간 기둥 하나(높이 $f(b) - f(a)$, 폭 $\\frac{b - a}{n}$)라서 $n$이 커지면 0에 다가가요. 실제 넓이는 두 합 사이에 끼어 있으니, 둘 다 같은 값(실제 넓이)으로 다가가요. 막대 안의 다른 곳에서 재도 그 값은 두 합 사이에 있어서 마찬가지예요.\n\n오르내리는 함수도 계속 커지는 구간과 계속 작아지는 구간으로 나눠 보면 같은 이유로 성립해요.",
            },
          ],
          leadsTo: "h3-sequence-limit",
        },
      ],
    },
    {
      id: "why-infinity",
      question: "막대를 아주 많이(1억 개) 쓰면 되지, 왜 극한까지 가야 해요?",
      answer: [
        {
          type: "text",
          md: "막대가 1억 개여도 삐져나온 조각이 아주 조금 남아 있어서 '어림값'이에요. $n$을 한없이 크게 할 때 막대 합이 다가가는 **하나의 값**(극한값)을 잡아야 정확한 넓이가 돼요. $y = x^2$에서는 그 값이 정확히 $\\frac{1}{3}$이에요.",
        },
      ],
      children: [
        {
          id: "why-infinite-sum",
          question: "무한히 많은 것을 더하면 무한히 커지지 않아요?",
          answer: [
            {
              type: "text",
              md: "막대 개수는 늘지만 막대 하나하나는 그만큼 가늘어져요. $y = x^2$의 막대는 높이가 모두 1 이하이고 폭을 다 더하면 1이라, 막대 합은 몇 개를 쓰든 1을 넘지 못해요. 반씩 채워지는 컵처럼, 끝없이 더해도 일정한 값에 다가갈 수 있어요.",
            },
          ],
          leadsTo: "h3-series",
        },
      ],
    },
    {
      id: "why-sigma-formula",
      question: "$\\sum k^2 = \\frac{n(n+1)(2n+1)}{6}$은 어디서 나왔어요?",
      answer: [
        {
          type: "text",
          md: "고2 '여러 가지 수열의 합'에서 배운 공식이에요. $n = 3$이면 $1 + 4 + 9 = 14$이고, 공식도 $\\frac{3 \\times 4 \\times 7}{6} = 14$예요. 막대 높이가 $k^2$ 꼴이라 이 공식이 필요했어요.",
        },
      ],
      leadsTo: "h2-sigma",
    },
    {
      id: "why-antiderivative",
      question: "넓이를 막대로 구했는데, 왜 $F(b) - F(a)$로 계산해도 같아요?",
      answer: [
        {
          type: "text",
          md: "$0$부터 $x$까지의 넓이를 $S(x)$라 해요. $x$를 아주 조금 $h$만큼 늘리면 늘어난 넓이는 폭 $h$, 높이 약 $f(x)$인 가는 막대 하나예요. 그래서 $\\frac{S(x + h) - S(x)}{h}$는 $f(x)$에 다가가고, $S'(x) = f(x)$예요. 넓이 함수가 $f$의 부정적분이라 넓이 = $F(b) - F(a)$예요.",
        },
      ],
      leadsTo: "h2-definite-integral",
      children: [
        {
          id: "why-derivative-area",
          question: "부정적분이 뭐였죠?",
          answer: [
            {
              type: "text",
              md: "부정적분은 '미분하면 $f(x)$가 되는 함수'를 뜻해요. 미분을 거꾸로 한 것이에요. 예를 들어 $\\left(\\frac{x^3}{3}\\right)' = x^2$이니 $\\frac{x^3}{3}$은 $x^2$의 부정적분이고, $\\int_0^1 x^2\\,dx = \\frac{1}{3} - 0 = \\frac{1}{3}$이 막대로 구한 값과 같아요.",
            },
          ],
          leadsTo: "h2-antiderivative",
        },
      ],
    },
    {
      id: "why-use",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "'잘게 잘라 더한다'는 생각 하나로 넓이, 부피, 움직인 거리, 물탱크에 찬 물의 양처럼 쌓이는 양을 모두 계산할 수 있어요. 다음 레슨에서 이 막대를 얇은 판과 짧은 선분으로 바꿔 부피와 길이도 구해요.",
        },
      ],
      children: [
        {
          id: "why-computer",
          question: "컴퓨터도 정말 이렇게 계산해요?",
          answer: [
            {
              type: "text",
              md: "네. 부정적분을 식으로 구하기 어려운 함수는 컴퓨터가 구간을 아주 많이 잘라 막대(또는 사다리꼴) 넓이를 더하는 방법으로 정적분 값을 어림해요. 이런 방법을 수치적분이라고 해요.",
            },
          ],
        },
      ],
    },
  ],

  challenges: [
    {
      id: "line-bars",
      title: "직선 아래 막대 4개",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "직선 $y = x$ 아래, $0 \\le x \\le 2$를 4칸으로 똑같이 나누고 **오른쪽 끝**에서 높이를 잰 막대 4개의 넓이의 합은 얼마일까요?",
        answer: 2.5,
        hints: ["막대 폭은 $\\frac{2}{4} = \\frac{1}{2}$이에요.", "오른쪽 끝은 $x = \\frac{1}{2}, 1, \\frac{3}{2}, 2$이고 높이도 같은 값이에요."],
        explain: "$\\frac{1}{2} \\times \\left(\\frac{1}{2} + 1 + \\frac{3}{2} + 2\\right) = \\frac{1}{2} \\times 5 = 2.5$예요. 실제 넓이(삼각형) $\\frac{1}{2} \\times 2 \\times 2 = 2$보다 커요. 막대가 직선 위로 삐져나오니까요.",
      },
    },
    {
      id: "bar-width",
      title: "막대 하나의 폭",
      level: 1,
      question: {
        kind: "choice",
        prompt: "구간 $1 \\le x \\le 3$을 똑같이 $n$칸으로 나눌 때, 막대 하나의 폭 $\\Delta x$는 무엇일까요?",
        choices: ["$\\frac{1}{n}$", "$\\frac{2}{n}$", "$\\frac{3}{n}$", "$\\frac{n}{2}$"],
        answer: 1,
        hints: ["구간 전체의 길이는 $3 - 1$이에요. 그것을 $n$조각으로 나눠요."],
        explain: "구간의 길이 $3 - 1 = 2$를 $n$등분하니 $\\Delta x = \\frac{2}{n}$이에요.",
      },
    },
    {
      id: "gap-under-001",
      title: "오차 0.01 아래로",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "$y = x^2$, $0 \\le x \\le 1$에서 오른쪽 끝 막대 합과 실제 넓이의 차이가 **0.01보다 작아지는 가장 작은 막대 개수** $n$을 찾아 맞춰 보세요.",
        widget: "H3IntegUseStripSum",
        params: { fn: "x2", a: 0, b: 1, n: 10, nMax: 80, showSigma: false, lock: ["a", "b", "rule"] },
        goal: (s) => {
          const g = strip(s);
          return !!g && g.fn === "x2" && g.rule === "right" && g.a === 0 && g.b === 1 && g.n === 51;
        },
        hints: [
          "막대를 늘리며 '막대 합 − 실제 넓이'가 0.01을 지나가는 곳을 찾아요.",
          "$S_n - \\frac{1}{3} = \\frac{(n+1)(2n+1)}{6n^2} - \\frac{1}{3} = \\frac{1}{2n} + \\frac{1}{6n^2}$이에요. $n = 50$이면 0.01보다 조금 커요.",
        ],
        explain: "차이는 $\\frac{1}{2n} + \\frac{1}{6n^2}$이에요. $n = 50$이면 $0.01 + \\frac{1}{15000} \\approx 0.01007 > 0.01$, $n = 51$이면 약 $0.00987 < 0.01$이라 가장 작은 $n$은 51이에요.",
      },
    },
    {
      id: "read-sqrt",
      title: "제곱근 급수 읽기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "목표 급수 $\\lim_{n\\to\\infty}\\sum_{k=1}^{n} \\frac{3}{n}\\sqrt{1 + \\frac{3k}{n}}$가 나타내는 구간을 찾아, 내 막대 합이 목표 급수와 같아지게 해 보세요.",
        widget: "H3IntegUseSeriesReader",
        params: { fn: "sqrt", targetA: 1, targetB: 4, a: 0, b: 1, range: [0, 5] },
        goal: (s) => {
          const g = reader(s);
          return !!g && g.fn === "sqrt" && g.match;
        },
        hints: ["맨 앞의 폭 $\\frac{3}{n}$에서 구간의 길이 $b - a$를 읽어요.", "$\\sqrt{\\ }$ 안에서 $k$가 없는 수가 시작점 $a$예요."],
        explain: "$b - a = 3$, $a = 1$이니 구간은 $1 \\le x \\le 4$예요. 급수의 값은 $\\int_1^4 \\sqrt{x}\\,dx = \\left[\\frac{2}{3}x^{\\frac{3}{2}}\\right]_1^4 = \\frac{2}{3}(8 - 1) = \\frac{14}{3}$이에요.",
      },
    },
    {
      id: "series-value",
      title: "급수의 값 구하기",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$\\lim_{n\\to\\infty}\\sum_{k=1}^{n} \\frac{1}{n}\\left(1 + \\frac{k}{n}\\right)^{2}$의 값은 얼마일까요?",
        answer: 7 / 3,
        hints: ["폭 $\\frac{1}{n}$에서 $b - a = 1$, 괄호 안의 1에서 $a = 1$이에요.", "$\\int_1^2 x^2\\,dx$를 계산해요."],
        explain: "구간 $1 \\le x \\le 2$의 막대 합이니 $\\int_1^2 x^2\\,dx = \\frac{8 - 1}{3} = \\frac{7}{3}$이에요. ($\\int_0^1 (1 + x)^2\\,dx$로 읽어도 같은 값이에요.)",
      },
    },
    {
      id: "harmonic-ln2",
      title: "보스: 분수의 합",
      level: 3,
      question: {
        kind: "choice",
        prompt: "$\\lim_{n\\to\\infty}\\left(\\frac{1}{n+1} + \\frac{1}{n+2} + \\cdots + \\frac{1}{2n}\\right)$의 값은 무엇일까요?",
        choices: ["$1$", "$\\frac{1}{2}$", "$\\ln 2$", "$\\ln 3$"],
        answer: 2,
        hints: [
          "$\\frac{1}{n+k}$을 $\\frac{1}{n} \\times \\frac{1}{1 + \\frac{k}{n}}$으로 바꿔 보세요.",
          "폭 $\\frac{1}{n}$, 높이 $\\frac{1}{1 + \\frac{k}{n}}$인 막대 합이에요. 시작점은 1이고 구간의 길이는 1이에요.",
        ],
        explain: "$\\sum_{k=1}^{n} \\frac{1}{n+k} = \\sum_{k=1}^{n} \\frac{1}{n} \\cdot \\frac{1}{1 + \\frac{k}{n}}$이니 $\\int_1^2 \\frac{1}{x}\\,dx = \\ln 2 - \\ln 1 = \\ln 2$예요. 항 $n$개가 모두 $\\frac{1}{2n}$ 이상, $\\frac{1}{n}$ 미만이라 합은 늘 $\\frac{1}{2}$ 이상 1 미만이고, 그 사이의 $\\ln 2 \\approx 0.693$에 다가가요.",
      },
    },
  ],

  outro: [
    {
      scene: "park",
      actors: [{ who: "harin", mood: "happy" }, { who: "junho", mood: "surprised", pose: "point" }],
      lines: [
        { who: "junho", text: "반올림으로 넘길 게 아니었네. 가늘게 자르니까 빨간 기둥이 실처럼 얇아졌어!" },
        { who: "harin", text: "왼쪽에서 재든 오른쪽에서 재든 같은 수로 모이고." },
      ],
    },
    {
      scene: "park",
      actors: [{ who: "minseo", mood: "happy" }, { who: "doyun", mood: "surprised", pose: "cheer" }],
      lines: [
        { who: "minseo", text: "그 수가 $\\int_0^1 x^2\\,dx = \\frac{1}{3}$이야. 막대 합의 극한이 정적분이고." },
        { who: "doyun", text: "휘어진 잔디밭 넓이가 딱 $\\frac{1}{3}$로 떨어지다니!" },
      ],
    },
  ],
  summary: {
    picture: { anim: "H3RiemannRedTower" },
    tex: "\\begin{gathered}\\lim_{n\\to\\infty}\\sum_{k=1}^{n} f(x_k)\\,\\Delta x \\\\ = \\int_{a}^{b} f(x)\\,dx \\\\ \\left(\\Delta x = \\frac{b - a}{n},\\ x_k = a + k\\Delta x\\right)\\end{gathered}",
    line: "막대를 한없이 가늘게 하면 막대 넓이의 합이 넓이로 모이고, 그 극한이 정적분이에요.",
  },
};

export default lesson;
