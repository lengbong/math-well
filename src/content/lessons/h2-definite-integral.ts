/**
 * 정적분(고2, 미적분Ⅰ).
 * 그림 비유: "잘게 자른 막대로 넓이 재기". 곡선 아래 넓이를 주황 막대로 어림하고, 오른쪽 끝을 밀면 넓이가 쌓인다.
 * 쌓이는 빠르기(새로 붙는 얇은 막대의 높이)가 f(x)라서, 넓이 함수는 f의 부정적분이고 넓이 = F(b) − F(a).
 * 색: 곡선과 x축 위 넓이 파랑(function), x축 아래 넓이 빨강(bad), 막대·접선 주황(gold), 쌓인 넓이 S(x) 보라(algebra).
 * 흐름: 막대로 어림 → 넓이에 이름(∫) → 넓이 함수의 기울기 = f(x) → F(b) − F(a)로 계산 → x축 아래는 음수로.
 * 위젯: H2IntegralStripArea
 */
import type { Lesson } from "@/content/types";
import type { H2IntegralStripAreaState } from "@/widgets/H2IntegralStripArea";

const strip = (s: unknown): H2IntegralStripAreaState | null =>
  s && typeof s === "object" && "exact" in s && "b" in s ? (s as H2IntegralStripAreaState) : null;

const lesson: Lesson = {
  conceptId: "h2-definite-integral",

  hook: {
    title: "한쪽이 휘어진 꽃밭의 넓이",
    comic: [
      {
        scene: "park",
        narration: "학교 꽃밭 가꾸기",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "junho", mood: "worried" }],
        prop: { item: "paper", label: "$y = x^2$" },
        lines: [
          { who: "doyun", text: "꽃밭에 깔 흙을 사려면 넓이를 알아야 해. 가로는 $3\\text{ m}$야." },
          { who: "junho", text: "근데 한\u00a0변이 $y = x^2$ 모양으로 휘어서 넓이 공식이 없잖아!" },
        ],
      },
      {
        scene: "park",
        actors: [{ who: "minseo", mood: "neutral", pose: "point" }, { who: "doyun", mood: "thinking" }],
        prop: { item: "paper", label: "$3 \\times 9 \\div 2$" },
        lines: [
          { who: "minseo", text: "끝 높이를 재니 $9\\text{ m}$야. 삼각형으로 보면 $3 \\times 9 \\div 2 = 13.5$가 돼." },
          { who: "doyun", text: "곡선은 빗변보다 안쪽으로 휘었는데, 그만큼 사면 흙이 남지 않을까?" },
        ],
      },
      {
        scene: "park",
        actors: [{ who: "minseo", mood: "thinking", pose: "think" }, { who: "harin", mood: "happy" }],
        lines: [{ who: "harin", text: "얇은 막대로 잘게 잘라 더하면 어때? 넓이는 어떤 수에 가까워질까?" }],
      },
    ],
    md: "주황 막대의 수를 늘리며 막대 넓이의 합을 지켜보세요. 정말 삼각형처럼 $13.5$가 될까요?",
    widget: {
      widget: "H2IntegralStripArea",
      params: { f: [0, 0, 1], a: 0, b: 3, lock: ["a", "b"], n: 3, rule: "mid", exact: false },
    },
  },

  steps: [
    {
      id: "strips",
      title: "막대로 어림하기",
      blocks: [
        {
          type: "text",
          md: "곡선 $y = x^2$과 $x$축 사이, $x = 0$부터 $x = 3$까지의 넓이를 막대로 어림해 봐요. 막대의 폭은 모두 같고, 높이는 막대의 한 곳에서 곡선의 높이를 재서 정해요.",
        },
        {
          type: "widget",
          widget: "H2IntegralStripArea",
          params: { f: [0, 0, 1], a: 0, b: 3, lock: ["a", "b"], n: 4, rule: "right", exact: false },
          caption: "막대 수를 늘려 보세요. 오른쪽 끝·왼쪽 끝·가운데로 바꿀 때 넓이 합은 어떻게 달라지나요?",
        },
        {
          type: "text",
          md: "'오른쪽 끝 높이'로 재면 막대가 곡선 위로 삐져나오고, '왼쪽 끝 높이'로 재면 모자라요.\n\n막대 수를 늘릴수록 삐져나온 조각과 모자란 조각이 가늘어져요. 그래서 세 방법의 넓이 합이 모두 **한 수**로 모여요. 진짜 넓이는 '모자란 합'과 '삐져나온 합' 사이에 끼어 있으니, 그 모이는 수가 바로 진짜 넓이예요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "막대를 아주 많이 자르면, 막대 넓이의 합은 어떤 자연수에 가까워지나요?",
            answer: 9,
            hints: ["막대 수를 60개로 해 보세요.", "'가운데 높이'로 재면 가장 빨리 다가가요. 왼쪽 끝과 오른쪽 끝 합의 사이에 있는 수를 찾아요."],
            explain: "막대 60개일 때 왼쪽 끝 합은 약 8.78, 오른쪽 끝 합은 약 9.23, 가운데 합은 약 8.999예요. 모두 9로 모여요. 곧 넓이는 9 ㎡예요. 이 레슨 끝에서 계산으로 확인해요.",
          },
        },
      ],
    },
    {
      id: "name",
      title: "넓이에 이름 붙이기: 정적분",
      blocks: [
        {
          type: "text",
          md: "이번에는 곧은 선 $y = x + 1$이에요. $x = 0$부터 $x = 2$까지 파랗게 칠한 부분은 사다리꼴이라, 막대 없이도 넓이를 알 수 있어요.",
        },
        {
          type: "widget",
          widget: "H2IntegralStripArea",
          params: { f: [1, 1], a: 0, b: 2, lock: ["a", "b"], n: 0, strips: false, integral: false, view: [-0.5, 3, -0.5, 4] },
          caption: "파란 사다리꼴의 윗변·아랫변·높이는 각각 얼마인가요? 값 표시줄의 넓이와 맞는지 보세요.",
        },
        {
          type: "text",
          md: "사다리꼴의 두 밑변은 $x = 0$, $x = 2$에서 곡선의 높이인 1과 3이고, 높이(가로 폭)는 2예요.",
        },
        { type: "math", tex: "\\frac{(1 + 3) \\times 2}{2} = 4" },
        {
          type: "callout",
          tone: "idea",
          title: "그림에 이름 붙이기",
          md: "$x = a$부터 $x = b$까지 $f(x) \\ge 0$일 때, 곡선 $y = f(x)$와 $x$축 사이의 파란 넓이를 **정적분**이라 하고 이렇게 써요.\n\n$\\int_a^b f(x)\\,dx$\n\n$a$를 아래끝, $b$를 위끝이라고 해요. $\\int$은 '잘게 잘라 더하기'(라틴어 summa(합)의 S), $f(x)\\,dx$는 '높이 $f(x)$ × 아주 얇은 폭' 막대 하나를 떠올리면 돼요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$\\int_0^4 3\\,dx$의 값은 얼마일까요? (그래프 $y = 3$을 떠올려 보세요.)",
            answer: 12,
            hints: ["$y = 3$은 높이가 3인 가로 직선이에요. $x = 0$부터 $x = 4$까지 칠하면 어떤 도형인가요?"],
            explain: "가로 4, 세로 3인 직사각형이라 넓이는 $4 \\times 3 = 12$예요. 그래서 $\\int_0^4 3\\,dx = 12$예요.",
          },
        },
      ],
    },
    {
      id: "accumulate",
      title: "넓이를 밀어 보기: 쌓이는 빠르기는 f(x)",
      blocks: [
        {
          type: "text",
          md: "넓이를 한 번에 구하지 말고, **쌓이는 모습**을 지켜봐요. 왼쪽 끝은 $x = 0$에 두고, 오른쪽 끝 $x$를 밀면서 쌓이는 넓이를 $S(x)$라고 해요. 아래쪽 무대의 **보라 그래프**가 $S(x)$예요.",
        },
        {
          type: "widget",
          widget: "H2IntegralStripArea",
          params: { f: [1, 1], a: 0, b: 1, lock: ["a"], mode: "accumulate", ends: [0, 3, 0.25], view: [-0.5, 3.5, -0.5, 5], sView: [-0.5, 8] },
          caption: "오른쪽 끝을 밀어 보세요. 진한 주황 막대가 높을 때 보라 그래프는 빨리 오르나요? 값 표시줄의 '늘어난 넓이 ÷ 0.001'과 '그 자리의 높이'를 비교해 보세요.",
        },
        {
          type: "text",
          md: "오른쪽 끝을 아주 조금($h$) 밀면, 새로 붙는 조각은 높이 $f(x)$, 폭 $h$인 얇은 막대(진한 주황)와 거의 같아요. 그래서 넓이는 $f(x) \\times h$만큼 늘어나고, 늘어나는 빠르기, 곧 $S(x)$의 순간변화율(주황 접선의 기울기)은 $f(x)$예요. 값 표시줄에서도 '0.001만큼 밀 때 늘어난 넓이 ÷ 0.001'이 '그 자리의 높이'와 거의 같았지요? 더 조금 밀수록 더 가까워져요.",
        },
        { type: "math", tex: "S'(x) = f(x)" },
        {
          type: "callout",
          tone: "idea",
          md: "넓이 함수 $S(x) = \\int_a^x f(t)\\,dt$를 미분하면 $f(x)$예요. 곧 **넓이 함수는 $f(x)$의 부정적분**이에요. (적분하는 변수를 $t$로 쓴 것은, 오른쪽 끝 $x$와 헷갈리지 않게 하려는 것뿐이에요.)",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$\\dfrac{d}{dx}\\int_0^x (t^2 + 5)\\,dt$는 무엇일까요?",
            choices: ["$x^2 + 5$", "$\\frac{1}{3}x^3 + 5x$", "$2x$", "$0$"],
            answer: 0,
            hints: ["넓이 함수를 미분하면 '그 자리의 높이'가 돼요."],
            explain: "넓이 함수 $\\int_0^x f(t)\\,dt$를 미분하면 $f(x)$예요. 그래서 $x^2 + 5$예요. 실제로 $\\int_0^x (t^2 + 5)\\,dt = \\frac{1}{3}x^3 + 5x$이고, 이것을 미분하면 $x^2 + 5$예요.",
          },
        },
      ],
    },
    {
      id: "ftc",
      title: "F(b) − F(a)로 계산하기",
      blocks: [
        {
          type: "text",
          md: "처음의 꽃밭으로 돌아가요. 막대 60개로 어림한 넓이와, 부정적분으로 계산한 값을 나란히 놓아 봐요. $x^2$의 부정적분 하나는 $F(x) = \\frac{1}{3}x^3$이에요.",
        },
        {
          type: "widget",
          widget: "H2IntegralStripArea",
          params: { f: [0, 0, 1], a: 0, b: 3, lock: ["a", "b"], n: 60, rule: "mid", formula: true },
          caption: "값 표시줄의 F(b) − F(a)와 막대 60개의 넓이 합을 비교해 보세요.",
        },
        { type: "math", tex: "\\int_0^3 x^2\\,dx = \\Big[\\tfrac{1}{3}x^3\\Big]_0^3" },
        { type: "math", tex: "= \\tfrac{1}{3}\\cdot 27 - 0 = 9" },
        {
          type: "anim",
          anim: "H2DefIntAreaRise",
          caption: "꽃밭 넓이가 쌓이는 모습과 아래 $F$의 그래프를 나란히 보세요. 무엇과 무엇이 같은 수로 자라나요?",
        },
        {
          type: "check",
          key: "ftc.see",
          question: {
            kind: "numeric",
            prompt: "같은 꽃밭에서 $x = 1$부터 $x = 3$까지만 흙을 깔아요. 흙을 깔 넓이는 몇 ㎡일까요?",
            answer: 26 / 3,
            unit: "㎡",
            hints: ["끝이 $x = 1$에서 $x = 3$까지 가는 동안 $F$는 얼마나 올랐을까요?", "$F(3) = 9$이고 $F(1) = \\frac{1}{3}$이에요."],
            explain: "$F$가 $x = 1$에서 $x = 3$까지 오른 높이라서 $F(3) - F(1) = 9 - \\frac{1}{3} = \\frac{26}{3}$이에요. 전체 넓이 9에서 $x = 0$부터 $x = 1$까지의 넓이 $\\frac{1}{3}$을 뺀 것과 같아요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "넓이는 왜 $F$가 오른 높이와 같을까요? 넓이 함수 $S(x)$는 $f(x)$의 부정적분이라 $S(x) = F(x) + C$ 꼴이에요. 시작점에서는 넓이가 0, 곧 $S(a) = 0$이라 $C = -F(a)$이고, $x = b$까지의 넓이는 $S(b) = F(b) - F(a)$예요. 정리하면 $F(x)$가 $f(x)$의 한 부정적분일 때\n\n$\\int_a^b f(x)\\,dx = \\Big[F(x)\\Big]_a^b = F(b) - F(a)$\n\n어떤 부정적분을 골라도 $C$는 빼면서 사라지니 $C = 0$인 것을 쓰면 돼요. 막대를 끝없이 자르지 않고도 넓이가 정확히 나와요.",
        },
        {
          type: "callout",
          tone: "history",
          md: "넓이를 구하는 것과 접선(미분)을 구하는 것이 서로 거꾸로라는 사실을 17세기에 뉴턴과 라이프니츠가 각자 알아냈어요. 이것을 **미적분의 기본정리**라고 불러요. 그전에는 넓이 하나를 구할 때마다 도형에 맞춘 기발한 방법이 따로 필요했어요.",
        },
        {
          type: "check",
          key: "ftc.6",
          question: {
            kind: "numeric",
            prompt: "$\\int_1^2 3x^2\\,dx$의 값은 얼마일까요?",
            answer: 7,
            hints: ["$3x^2$의 부정적분 하나는 $x^3$이에요.", "$F(2) - F(1)$을 계산해요."],
            explain: "$\\int_1^2 3x^2\\,dx = \\Big[x^3\\Big]_1^2 = 8 - 1 = 7$이에요.",
          },
        },
      ],
    },
    {
      id: "signed",
      title: "x축 아래는 빼요",
      blocks: [
        {
          type: "check",
          key: "signed.1",
          question: {
            kind: "puzzle",
            prompt: "직선 $y = x - 1$은 $x < 1$에서 $x$축 **아래**에 있어요(빨강). 오른쪽 끝 $b$를 옮기며 값 표시줄의 정적분 값을 보고, $\\int_0^b (x - 1)\\,dx = 0$이 되게 해 보세요. (파란 넓이와 빨간 넓이가 같아지는 곳이에요.)",
            widget: "H2IntegralStripArea",
            params: { f: [-1, 1], a: 0, b: 3, lock: ["a"], ends: [0.5, 4, 0.5], n: 0, strips: false, view: [-0.5, 4.5, -2, 3.5] },
            goal: (s) => {
              const g = strip(s);
              return !!g && g.b > 0 && Math.abs(g.exact) < 1e-9;
            },
            hints: ["빨간 삼각형의 넓이는 $\\frac{1}{2}$이에요. 파란 삼각형의 넓이도 $\\frac{1}{2}$이 되는 $b$를 찾아요.", "$\\Big[\\frac{1}{2}x^2 - x\\Big]_0^b = \\frac{1}{2}b^2 - b = 0$을 풀어 보세요."],
            explain: "$\\int_0^b (x - 1)\\,dx = \\frac{1}{2}b^2 - b = \\frac{1}{2}b(b - 2)$이니 $b = 2$예요. 이때 빨간 삼각형과 파란 삼각형의 넓이가 모두 $\\frac{1}{2}$이라 서로 지워져요.",
          },
        },
        {
          type: "text",
          md: "곡선이 $x$축 아래에 있는 곳에서는 쌓이는 높이 $f(x)$가 음수라서, 오른쪽 끝을 밀어도 넓이 함수가 오히려 **줄어들어요.** 그래서 $f(x)$의 부호와 상관없이 정적분은 $F(b) - F(a)$로 정하고, 빨간 부분은 **음수로** 세어져요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "정적분은 '**부호 있는 넓이**'예요. $x$축 위는 더하고 아래는 빼요. 그리고 $\\int_a^b f(x)\\,dx = F(b) - F(a)$에서 바로 이런 성질이 나와요.\n\n- $\\int_a^a f(x)\\,dx = 0$\n- $\\int_b^a f(x)\\,dx = -\\int_a^b f(x)\\,dx$\n- $\\int_a^c f(x)\\,dx = \\int_a^b f(x)\\,dx + \\int_b^c f(x)\\,dx$",
        },
        {
          type: "callout",
          tone: "warn",
          md: "정적분 값이 0이라고 넓이가 0인 것은 아니에요. 위의 경우 실제로 칠해진 넓이는 $\\frac{1}{2} + \\frac{1}{2} = 1$이에요. '진짜 넓이'를 구하는 방법은 다음 레슨 '정적분의 활용'에서 다뤄요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-c-cancels",
      question: "F(b) − F(a)를 할 때 왜 +C를 안 붙여요?",
      answer: [
        {
          type: "text",
          md: "붙여도 결과가 같아서예요. $\\{F(b) + C\\} - \\{F(a) + C\\} = F(b) - F(a)$로 $C$가 빼면서 사라져요. 그래서 계산이 가장 쉬운 $C = 0$인 부정적분을 써요.",
        },
      ],
      children: [
        {
          id: "why-which-F",
          question: "부정적분이 여러 개인데 어느 것을 골라도 돼요?",
          answer: [
            {
              type: "text",
              md: "네. 부정적분끼리는 상수만큼만 달라요(위아래로 평행이동한 곡선들). 두 점의 높이 차이 $F(b) - F(a)$는 곡선을 위아래로 옮겨도 그대로예요.",
            },
          ],
          leadsTo: "h2-antiderivative",
        },
      ],
    },
    {
      id: "why-area-derivative",
      question: "넓이를 미분하면 왜 원래 함수가 돼요?",
      answer: [
        {
          type: "text",
          md: "오른쪽 끝을 $h$만큼 밀면 넓이가 $S(x + h) - S(x)$만큼 늘어요. 이 조각은 높이가 거의 $f(x)$, 폭이 $h$인 얇은 막대예요. 그래서 평균변화율 $\\dfrac{S(x + h) - S(x)}{h}$는 거의 $\\dfrac{f(x) \\times h}{h} = f(x)$이고, $h$를 0에 한없이 가깝게 하면 정확히 $f(x)$가 돼요.",
        },
      ],
      children: [
        {
          id: "why-limit",
          question: "'h를 0에 한없이 가깝게 한다'는 게 무슨 뜻이에요?",
          answer: [
            {
              type: "text",
              md: "$h$를 0.1, 0.01, 0.001처럼 점점 작게 할 때 평균변화율이 다가가는 값을 보는 거예요. $h$가 작을수록 얇은 조각의 위쪽 끝이 평평해져서 '높이 $f(x)$인 막대'와 차이가 없어져요. 이렇게 구한 순간변화율이 미분계수였어요.",
            },
          ],
          leadsTo: "h2-derivative-coefficient",
        },
      ],
    },
    {
      id: "why-negative",
      question: "넓이가 어떻게 음수가 돼요?",
      answer: [
        {
          type: "text",
          md: "넓이 자체는 늘 0 이상이에요. 정적분은 넓이에 **부호**를 붙인 값이에요. $x$축 아래에서는 막대 높이 $f(x)$가 음수라서 '높이 × 폭'이 음수가 되고, 그만큼 빼는 셈이에요. 예를 들어 속도가 음수(뒤로 감)이면 그 정적분은 '뒤로 간 만큼'을 음수로 세어요.",
        },
      ],
      children: [
        {
          id: "why-reverse-limits",
          question: "위끝이 아래끝보다 작으면요? ∫₃¹ 같은 것도 돼요?",
          answer: [
            {
              type: "text",
              md: "돼요. 정의대로 $F(1) - F(3)$을 계산하면 $\\int_1^3$의 부호를 바꾼 값이 나와요. 오른쪽에서 왼쪽으로 쓸어 가며 쌓으면 넓이가 거꾸로 세어진다고 생각하면 돼요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-infinite-strips",
      question: "막대를 끝없이 잘게 자르면 정말 정확한 값이 나와요?",
      answer: [
        {
          type: "text",
          md: "네. 막대 수를 늘리면 막대 넓이의 합이 정적분 값에 한없이 가까워져요. 위 꽃밭에서 막대 $n$개의 합을 식으로 쓰면 $\\sum$(합의 기호)가 나오고, $n$을 한없이 크게 할 때의 값이 9예요. 이 계산은 3학년 미적분Ⅱ에서 정확히 다뤄요. 지금은 그 값을 $F(b) - F(a)$로 바로 구할 수 있다는 것이 핵심이에요.",
        },
      ],
      leadsTo: "h2-sigma",
    },
    {
      id: "why-use",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "'잘게 잘라 더하기'가 필요한 곳 어디에나 써요. 휘어진 땅의 넓이, 속도로부터 이동 거리, 물이 들어오는 빠르기로부터 들어온 물의 양, 전력으로부터 쓴 전기 에너지 같은 것이요. 모두 '높이 × 아주 얇은 폭'을 더한 것이라 정적분 하나로 계산해요.",
        },
      ],
      children: [
        {
          id: "why-water",
          question: "물이 들어오는 빠르기로 물의 양을 어떻게 구해요?",
          answer: [
            {
              type: "text",
              md: "1분마다 들어오는 물이 $f(t)$ L라면, 아주 짧은 시간 $h$분 동안 들어오는 물은 거의 $f(t) \\times h$ L예요. 이 얇은 막대를 처음부터 끝까지 더하면 $\\int f(t)\\,dt$예요. 빠르기가 늘 3 L이면 10분 동안 $3 \\times 10 = 30$ L로, 직사각형 넓이와 같아요.",
            },
          ],
          leadsTo: "h2-antiderivative",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "triangle-b",
      title: "넓이가 4가 되는 곳",
      level: 1,
      question: {
        kind: "puzzle",
        prompt: "직선 $y = 2x$ 아래, $x = 0$부터 $x = b$까지의 넓이가 4가 되도록 오른쪽 끝 $b$를 옮겨 보세요.",
        widget: "H2IntegralStripArea",
        params: { f: [0, 2], a: 0, b: 1, lock: ["a", "n", "rule"], ends: [0.5, 3, 0.5], n: 0, strips: false, view: [-0.5, 3.5, -0.5, 7] },
        goal: (s) => {
          const g = strip(s);
          return !!g && Math.abs(g.exact - 4) < 1e-9;
        },
        hints: ["칠한 부분은 삼각형이에요. 밑변이 $b$이면 높이는 얼마일까요?", "넓이는 $\\frac{1}{2} \\times b \\times 2b = b^2$이에요."],
        explain: "삼각형의 밑변은 $b$, 높이는 $2b$라서 넓이는 $b^2$이에요. 계산으로도 $\\int_0^b 2x\\,dx = \\Big[x^2\\Big]_0^b = b^2$이에요. $b^2 = 4$이니 $b = 2$예요.",
      },
    },
    {
      id: "trapezoid",
      title: "사다리꼴 넓이",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$\\int_1^3 2x\\,dx$의 값은 얼마일까요? (직선 $y = 2x$ 아래, $x = 1$부터 $x = 3$까지의 넓이예요.)",
        answer: 8,
        hints: ["$y = 2x$의 그래프에서 $x = 1$, $x = 3$일 때 높이는 2와 6이에요. 사다리꼴 넓이로 구해도 돼요.", "$2x$의 부정적분 하나는 $x^2$이에요."],
        explain: "$\\int_1^3 2x\\,dx = \\Big[x^2\\Big]_1^3 = 9 - 1 = 8$이에요. 사다리꼴로도 $\\frac{(2 + 6) \\times 2}{2} = 8$이에요.",
      },
    },
    {
      id: "poly-0-2",
      title: "다항함수의 정적분",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$\\int_0^2 (3x^2 - 2x + 1)\\,dx$의 값은 얼마일까요?",
        answer: 6,
        hints: ["먼저 부정적분 하나 $F(x)$를 구해요. 항마다 '지수를 하나 올리고, 올린 지수로 나누기'.", "$F(x) = x^3 - x^2 + x$예요."],
        explain: "$\\int_0^2 (3x^2 - 2x + 1)\\,dx = \\Big[x^3 - x^2 + x\\Big]_0^2 = (8 - 4 + 2) - 0 = 6$이에요.",
      },
    },
    {
      id: "cancel-out",
      title: "지워지는 넓이",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "곡선 $y = x^2 - 2x$에서 오른쪽 끝 $b$를 옮겨 $\\int_0^b (x^2 - 2x)\\,dx = 0$이 되게 해 보세요. ($b > 0$)",
        widget: "H2IntegralStripArea",
        params: { f: [0, -2, 1], a: 0, b: 2, lock: ["a"], ends: [0.5, 4, 0.5], n: 0, strips: false, view: [-0.5, 4.5, -1.5, 4] },
        goal: (s) => {
          const g = strip(s);
          return !!g && g.b > 0 && Math.abs(g.exact) < 1e-9;
        },
        hints: ["$b = 2$까지는 모두 빨강(음수)이에요. 파란 부분이 빨간 부분만큼 생기려면 더 오른쪽으로 가야 해요.", "$\\Big[\\frac{1}{3}x^3 - x^2\\Big]_0^b = \\frac{1}{3}b^3 - b^2 = 0$을 풀어 보세요."],
        explain: "$\\int_0^b (x^2 - 2x)\\,dx = \\frac{1}{3}b^3 - b^2 = \\frac{1}{3}b^2(b - 3)$이니 $b = 3$이에요. 빨간 넓이 $\\frac{4}{3}$와 파란 넓이 $\\frac{4}{3}$이 서로 지워져요.",
      },
    },
    {
      id: "constant-inside",
      title: "식 안에 숨은 정적분",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "다항함수 $f(x)$가 모든 실수 $x$에 대하여 $f(x) = 3x^2 - 2x\\int_0^1 f(t)\\,dt$를 만족할 때, $f(2)$의 값은 얼마일까요?",
        answer: 10,
        hints: ["$\\int_0^1 f(t)\\,dt$는 $x$와 상관없는 **수**예요. $k$라고 놓아 보세요.", "$f(x) = 3x^2 - 2kx$를 0부터 1까지 적분한 값이 다시 $k$예요."],
        explain: "$k = \\int_0^1 f(t)\\,dt$라 하면 $f(x) = 3x^2 - 2kx$예요. $k = \\int_0^1 (3t^2 - 2kt)\\,dt = 1 - k$이니 $k = \\frac{1}{2}$이에요. 그래서 $f(x) = 3x^2 - x$이고 $f(2) = 12 - 2 = 10$이에요.",
      },
    },
    {
      id: "area-function-eq",
      title: "넓이 함수 식에서 거꾸로",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "다항함수 $f(x)$와 상수 $a$가 모든 실수 $x$에 대하여 $\\int_1^x f(t)\\,dt = x^3 - 2x^2 + a$를 만족할 때, $a + f(2)$의 값은 얼마일까요?",
        answer: 5,
        hints: ["$x = 1$을 넣으면 왼쪽은 $\\int_1^1 f(t)\\,dt = 0$이에요.", "양변을 $x$로 미분하면 왼쪽은 $f(x)$예요."],
        explain: "$x = 1$을 넣으면 $0 = 1 - 2 + a$라서 $a = 1$이에요. 양변을 미분하면 $f(x) = 3x^2 - 4x$라서 $f(2) = 12 - 8 = 4$예요. 그래서 $a + f(2) = 5$예요.",
      },
    },
  ],

  outro: [
    {
      scene: "park",
      actors: [{ who: "minseo", mood: "surprised" }, { who: "harin", mood: "happy", pose: "point" }],
      prop: { item: "paper", label: "$F(3) - F(0)$" },
      lines: [
        { who: "minseo", text: "잘게 자를수록 $13.5$가 아니라 $9$에 모였어. 안쪽으로 휜 만큼 작았구나." },
        { who: "harin", text: "$F(x) = \\frac{1}{3}x^3$으로 구한 $F(3) - F(0)$도 딱 $9$야!" },
      ],
    },
    {
      scene: "park",
      actors: [{ who: "doyun", mood: "happy", pose: "cheer" }, { who: "minseo", mood: "happy" }],
      lines: [
        { who: "doyun", text: "그럼 흙은 $9$\u00a0㎡를 덮을 만큼 사면 되겠다!" },
        { who: "minseo", text: "넓이가 $f(x)$의 높이로 쌓이니까, $F$가 오른 높이로 잴 수 있구나." },
      ],
    },
  ],
  summary: {
    picture: { anim: "H2DefIntAreaRise" },
    tex: "\\begin{gathered} \\int_a^b f(x)\\,dx = F(b) - F(a) \\\\ (F'(x) = f(x)) \\end{gathered}",
    line: "넓이는 높이 $f(x)$로 쌓여서 $F$가 오른 높이 $F(b) - F(a)$와 같아요. $x$축 아래는 빼요.",
  },
};

export default lesson;
