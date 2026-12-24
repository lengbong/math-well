/**
 * 부정적분(고2, 미적분Ⅰ).
 * 그림 비유: "기울기 표지판을 따라 걷는 길". 점마다 '여기서는 이만큼 기울어요' 표지판(f(x))이 서 있고,
 * 표지판을 그대로 따라가는 곡선이 부정적분 F(x)다. 출발점을 위아래로 옮겨도 같은 표지판을 따라가므로 +C가 붙는다.
 * 색: 기울기 f(x)·표지판 파랑(function), 곡선 F(x) 보라(algebra), F를 미분한 것과 적분상수 C 주황(gold), 지나야 할 점 초록.
 * 흐름: 미분을 거꾸로(2x → x²) → 길이 여럿(+C) → xⁿ의 부정적분 → 합·상수배 → 한 점을 지나는 길 고르기.
 * 위젯: H2IntegralSlopeTrail
 */
import type { Lesson } from "@/content/types";
import type { H2IntegralSlopeTrailState } from "@/widgets/H2IntegralSlopeTrail";

const trail = (s: unknown): H2IntegralSlopeTrailState | null =>
  s && typeof s === "object" && "F" in s && "match" in s ? (s as H2IntegralSlopeTrailState) : null;

const lesson: Lesson = {
  conceptId: "h2-antiderivative",

  hook: {
    title: "기울기 표지판만 남은 산길",
    comic: [
      {
        scene: "outdoors",
        narration: "등산 동아리 답사",
        actors: [{ who: "doyun", mood: "worried" }, { who: "harin", mood: "neutral", pose: "point" }],
        prop: { item: "map" },
        lines: [
          { who: "doyun", text: "산길 지도를 받았는데 높이가 하나도 안 적혀 있어." },
          { who: "harin", text: "'여기선 이만큼 기울어요' 표지판만 잔뜩 있네. 왜 높이는 안 적었지?" },
        ],
      },
      {
        scene: "outdoors",
        actors: [{ who: "harin", mood: "happy" }, { who: "minseo", mood: "thinking", pose: "think" }],
        lines: [
          { who: "harin", text: "아, 표지판만 따라 걸으면 길은 하나로 정해지니까 필요 없나 봐!" },
          { who: "minseo", text: "어디서 출발하는지는 안 적혀 있는데…" },
        ],
      },
      {
        scene: "outdoors",
        actors: [{ who: "junho", mood: "neutral", pose: "point" }, { who: "harin", mood: "surprised" }],
        lines: [{ who: "junho", text: "더 높은 데서 출발해도 표지판대로 걸을 수 있나? 그런 길은 몇\u00a0개야?" }],
      },
    ],
    md: "아래 파란 짧은 선이 표지판이고, 보라 곡선은 표지판을 따라 걸은 길이에요. 주황 출발점을 위아래로 끌어 보세요.",
    widget: {
      widget: "H2IntegralSlopeTrail",
      params: { f: [0, 1], C: -1, cRange: [-3, 3, 0.5], view: [-3, 3, -3, 5] },
    },
  },

  steps: [
    {
      id: "reverse",
      title: "미분을 거꾸로 하기",
      blocks: [
        {
          type: "text",
          md: "미분은 곡선을 보고 '여기서는 얼마나 기울었나'를 구하는 것이었어요. 이번에는 거꾸로, **기울기만 알 때 곡선을 찾아요.** 위쪽 무대의 **파란 직선**이 '$x$에서의 기울기'예요.",
        },
        {
          type: "widget",
          widget: "H2IntegralSlopeTrail",
          params: { mode: "build", f: [0, 2], terms: [2], kRange: [-2, 3, 0.5], k: { "2": 0.5 }, lock: ["C"], view: [-3, 3, -2, 7], slopeView: [-6, 6] },
          caption: "x²의 계수를 몇으로 하면 주황 점선이 파란 직선과 딱 겹치나요? 그때 보라 곡선은 아래 표지판을 따라가나요?",
        },
        {
          type: "text",
          md: "파란 직선은 $x = 1$에서는 2, $x = 2$에서는 4만큼 기울라고 알려 줘요. **주황 점선**은 슬라이더로 만든 **보라 곡선**의 기울기예요.\n\n$x^2$의 계수가 1일 때 겹쳐요. 미분에서 배운 대로 $(x^2)' = 2x$이니까요. 이때 아래 무대의 보라 곡선 $y = x^2$은 파란 표지판을 하나도 어기지 않고 따라가요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "그림에 이름 붙이기",
          md: "미분하면 $f(x)$가 되는 함수 $F(x)$, 곧 $F'(x) = f(x)$인 $F(x)$를 $f(x)$의 **부정적분**이라고 해요. 그림으로는 '파란 표지판을 그대로 따라가는 보라 곡선'이에요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "미분하면 $3x^2$이 되는 함수는 무엇일까요?",
            choices: ["$x^3$", "$6x$", "$3x^3$", "$x^2$"],
            answer: 0,
            hints: ["보기의 함수를 하나씩 미분해 보세요. $x^n$을 미분하면 $nx^{n-1}$이에요."],
            explain: "$(x^3)' = 3x^2$이에요. $6x$는 $3x^2$을 미분한 것이고, $(3x^3)' = 9x^2$, $(x^2)' = 2x$예요.",
          },
        },
      ],
    },
    {
      id: "plus-c",
      title: "길은 하나가 아니에요: 적분상수 C",
      blocks: [
        {
          type: "text",
          md: "기울기가 $2x$인 표지판이에요. 흐린 보라 곡선들은 보라 곡선을 위아래로 옮긴 것이에요. 주황 출발점을 끌어 보라 곡선을 위아래로 옮겨 보세요.",
        },
        {
          type: "widget",
          widget: "H2IntegralSlopeTrail",
          params: { f: [0, 2], C: 0, cRange: [-3, 3, 0.5], ghosts: true, view: [-3, 3, -3, 7] },
          caption: "보라 곡선을 어디로 옮겨도 표지판을 따라가나요? 같은 세로줄의 표지판은 어떻게 생겼나요?",
        },
        {
          type: "anim",
          anim: "H2AntiderivParallelTrails",
          caption: "높이가 다른 두 점에서 같은 표지판을 따라 걸어요. 두 길과 한 세로줄의 표지판을 견주어 보세요.",
        },
        {
          type: "check",
          key: "plus-c.see",
          question: {
            kind: "numeric",
            prompt: "이번에는 점 $(-2, 9)$에서 출발해 같은 표지판을 따라 걸어요. $x = 0$을 지날 때 길의 높이는 얼마일까요?",
            answer: 5,
            hints: ["그림의 위쪽 길 $y = x^2$은 $x = -2$일 때 높이 4에서 출발했어요. $x = 0$을 지날 때 높이는 얼마였나요?", "출발점이 높아진 만큼 길도 통째로 올라가요."],
            explain: "$(-2, 4)$에서 출발한 길 $y = x^2$은 $x = 0$에서 높이가 0이에요. 출발점이 4에서 9로 5만큼 높아졌으니 길 전체가 5만큼 올라가요. 그래서 이 길은 $y = x^2 + 5$이고, $x = 0$에서 높이는 5예요.",
          },
        },
        {
          type: "text",
          md: "같은 세로줄(같은 $x$)의 표지판은 높이와 상관없이 **모두 평행**해요. 기울기는 $x$에만 달려 있으니까요. 그래서 길을 통째로 위아래로 옮겨도 표지판을 그대로 따라가요.\n\n식으로는 $x^2 + 1$, $x^2 - 3$처럼 상수를 더한 것이에요. 상수를 미분하면 0이라서 $(x^2 + C)' = 2x$예요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "$F(x)$가 $f(x)$의 부정적분 하나이면, 모든 부정적분은 $F(x) + C$ 꼴이에요. 이것을 $\\int f(x)\\,dx = F(x) + C$로 쓰고, $C$를 **적분상수**라고 해요. 부정적분을 구하는 것을 '**적분한다**'고 해요. $\\int$은 '인테그럴'이라고 읽어요.",
        },
        { type: "math", tex: "\\int 2x\\,dx = x^2 + C" },
        {
          type: "callout",
          tone: "warn",
          md: "부정적분을 쓸 때 $+ C$를 빼먹지 마세요. $\\int 2x\\,dx = x^2$이라고만 쓰면, 표지판을 따라가는 길 가운데 **하나만** 말한 셈이에요.",
        },
        {
          type: "check",
          key: "plus-c.6",
          question: {
            kind: "choice",
            prompt: "다음 중 $2x$의 부정적분이 **아닌** 것은 무엇일까요?",
            choices: ["$x^2 + 7$", "$x^2 - \\frac{1}{2}$", "$x^2$", "$2x^2 + 1$"],
            answer: 3,
            hints: ["보기를 하나씩 미분해서 $2x$가 되는지 확인해 보세요."],
            explain: "$x^2 + 7$, $x^2 - \\frac{1}{2}$, $x^2$은 미분하면 모두 $2x$예요. 그런데 $(2x^2 + 1)' = 4x$라서 $2x$의 부정적분이 아니에요. 그림으로는 표지판보다 두 배 가파르게 올라가는 길이에요.",
          },
        },
      ],
    },
    {
      id: "power",
      title: "xⁿ의 부정적분: 지수는 하나 올리고, 그 수로 나누기",
      blocks: [
        {
          type: "widget",
          widget: "H2IntegralSlopeTrail",
          params: { mode: "build", f: [0, 0, 1], terms: [3], kRange: [-1, 1, 1 / 6], k: { "3": 1 }, lock: ["C"], view: [-3, 3, -4, 5], slopeView: [-3, 9] },
          caption: "이번에는 기울기가 f(x) = x²(파란 곡선)이에요. x³의 계수를 줄여 주황 점선을 파란 곡선에 겹쳐 보세요. 계수가 얼마일 때 겹치나요?",
        },
        {
          type: "text",
          md: "처음의 $x^3$은 미분하면 $3x^2$이라, 주황 점선이 파란 곡선보다 3배나 높았어요. $x^3$의 계수가 $\\frac{1}{3}$일 때 겹쳐요. $\\left(\\frac{1}{3}x^3\\right)' = \\frac{1}{3} \\times 3x^2 = x^2$이니까요. 미분할 때 내려온 지수 3을 미리 3으로 나눠 두는 거예요.\n\n- $\\int 1\\,dx = x + C$\n- $\\int x\\,dx = \\frac{1}{2}x^2 + C$\n- $\\int x^2\\,dx = \\frac{1}{3}x^3 + C$\n- $\\int x^3\\,dx = \\frac{1}{4}x^4 + C$",
        },
        {
          type: "callout",
          tone: "idea",
          md: "$n$이 0 또는 자연수일 때\n\n$\\int x^n\\,dx = \\dfrac{1}{n+1}x^{n+1} + C$\n\n미분은 '지수를 앞으로 내리고 하나 빼기', 부정적분은 거꾸로 '**지수를 하나 올리고, 올린 지수로 나누기**'예요.",
        },
        {
          type: "check",
          key: "power.4",
          question: {
            kind: "numeric",
            prompt: "$\\int x^4\\,dx = a x^5 + C$일 때, $a$의 값은 얼마일까요?",
            answer: 1 / 5,
            hints: ["지수를 하나 올리면 5예요. 그다음은?", "$x^5$을 미분하면 $5x^4$이에요. $x^4$이 되려면 몇 배를 해야 할까요?"],
            explain: "$\\int x^4\\,dx = \\frac{1}{5}x^5 + C$이에요. 확인: $\\left(\\frac{1}{5}x^5\\right)' = \\frac{1}{5} \\times 5x^4 = x^4$. 그래서 $a = \\frac{1}{5}$이에요.",
          },
        },
      ],
    },
    {
      id: "sum",
      title: "여러 항은 하나씩 따로",
      blocks: [
        {
          type: "widget",
          widget: "H2IntegralSlopeTrail",
          params: { mode: "build", f: [1, 2, 3], terms: [3, 2, 1], kRange: [-2, 2, 0.5], lock: ["C"], view: [-2.5, 2, -4, 5], slopeView: [-3, 12], fieldStep: 0.5 },
          caption: "기울기가 f(x) = 3x² + 2x + 1처럼 여러 항이에요. 세 계수를 하나씩 맞춰 주황 점선을 파란 곡선과 겹쳐 보세요. 어느 슬라이더가 어느 항을 맡나요?",
        },
        {
          type: "text",
          md: "세 계수가 모두 1일 때 겹쳐요. $x^3$ 슬라이더는 $3x^2$을, $x^2$ 슬라이더는 $2x$를, $x$ 슬라이더는 $1$을 맡아요. 미분을 항마다 따로 했던 것처럼, 거꾸로도 **항마다 따로** 하면 돼요.",
        },
        { type: "math", tex: "\\int (3x^2 + 2x + 1)\\,dx" },
        { type: "math", tex: "= x^3 + x^2 + x + C" },
        {
          type: "callout",
          tone: "idea",
          md: "- 상수배: $\\int k f(x)\\,dx = k\\int f(x)\\,dx$ ($k$는 0이 아닌 상수)\n- 합·차: $\\int \\{f(x) \\pm g(x)\\}\\,dx = \\int f(x)\\,dx \\pm \\int g(x)\\,dx$\n\n적분상수는 항마다 따로 붙이지 않고 맨 끝에 $C$ 하나로 모아 써요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$\\int (6x^2 - 4x + 5)\\,dx = ax^3 + bx^2 + cx + C$일 때, $a + b + c$의 값은 얼마일까요?",
            answer: 5,
            hints: ["항마다 '지수를 하나 올리고, 올린 지수로 나누기'를 해요.", "$6x^2 \\to 2x^3$, $-4x \\to -2x^2$, $5 \\to 5x$"],
            explain: "$\\int (6x^2 - 4x + 5)\\,dx = 2x^3 - 2x^2 + 5x + C$라서 $a = 2$, $b = -2$, $c = 5$이고 $a + b + c = 5$예요.",
          },
        },
      ],
    },
    {
      id: "through-point",
      title: "한 점을 지나는 길 고르기",
      blocks: [
        {
          type: "text",
          md: "표지판만으로는 길이 하나로 정해지지 않았어요. 그런데 '이 길은 점 $(3, 4)$를 지나요'라고 알려 주면 어떨까요? 기울기가 $f(x) = 2x - 2$인 표지판에서 해 봐요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "주황 출발점(또는 $C$ 슬라이더)으로 보라 곡선을 위아래로 옮겨, 속이 빈 점 $(3, 4)$를 지나게 해 보세요.",
            widget: "H2IntegralSlopeTrail",
            params: { f: [-2, 2], C: 0, cRange: [-3, 4, 0.5], target: [3, 4], view: [-1.5, 4, -3, 6] },
            goal: (s) => {
              const g = trail(s);
              return !!g && g.through === true;
            },
            hints: ["보라 곡선이 점보다 아래에 있으면 출발점을 위로 올려요.", "$F(x) = x^2 - 2x + C$에서 $F(3) = 4$가 되는 $C$를 찾아요."],
            explain: "$\\int (2x - 2)\\,dx = x^2 - 2x + C$이고, $F(3) = 9 - 6 + C = 3 + C = 4$이니 $C = 1$이에요. 곡선은 $y = x^2 - 2x + 1$이에요.",
          },
        },
        { type: "math", tex: "F(x) = x^2 - 2x + C" },
        { type: "math", tex: "F(3) = 3 + C = 4 \\Rightarrow C = 1" },
        {
          type: "callout",
          tone: "idea",
          md: "부정적분 $F(x) + C$ 가운데 하나를 고르려면 **한 점의 값**(예: $F(3) = 4$)이 있으면 돼요. 그 값을 넣어 $C$를 구해요.",
        },
        {
          type: "callout",
          tone: "story",
          md: "자동차의 속도는 위치를 미분한 것이에요. 그래서 속도를 적분하면 위치가 나와요. 속도 기록만으로는 '어디서 출발했는지'가 빠져 있어서 $+C$가 남고, '처음에 어디 있었는지' 하나만 알면 지금 위치가 정해져요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-plus-c",
      question: "왜 꼭 + C를 붙여요?",
      answer: [
        {
          type: "text",
          md: "상수는 미분하면 0이에요. 그래서 $x^2$, $x^2 + 1$, $x^2 - 5$는 미분하면 모두 $2x$예요. '미분하면 $2x$가 되는 함수'가 하나가 아니라 이렇게 끝없이 많아서, 그 전부를 한꺼번에 $x^2 + C$로 나타내요.",
        },
      ],
      children: [
        {
          id: "why-const-zero",
          question: "상수를 미분하면 왜 0이에요?",
          answer: [
            {
              type: "text",
              md: "$y = 5$의 그래프는 높이가 늘 5인 가로 직선이에요. 어디서 재도 기울기가 0이죠. 미분은 기울기를 구하는 것이라 상수를 미분하면 0이에요.",
            },
          ],
          leadsTo: "h2-derivative",
        },
        {
          id: "why-only-c",
          question: "C를 더한 것 말고, 미분하면 2x가 되는 전혀 다른 함수는 없어요?",
          answer: [
            {
              type: "text",
              md: "없어요. 두 함수 $F$, $G$를 미분한 것이 같으면 $(F - G)' = 0$이에요. 기울기가 어디서나 0인 함수는 평평한 직선, 곧 상수뿐이에요(평균값 정리로 증명해요). 그래서 $F - G = C$, 곧 $G = F + C$ 꼴밖에 없어요.",
            },
          ],
          leadsTo: "h2-tangent-line",
        },
      ],
    },
    {
      id: "why-power-rule",
      question: "왜 지수를 하나 올리고 그 수로 나눠요?",
      answer: [
        {
          type: "text",
          md: "미분하면 $x^{n+1}$이 $(n+1)x^n$이 돼요. 지수 $n+1$이 앞으로 내려와 곱해지죠. 그 곱해진 $(n+1)$을 미리 나눠 두면 미분했을 때 딱 $x^n$만 남아요.",
        },
        { type: "math", tex: "\\left(\\frac{x^{n+1}}{n+1}\\right)' = \\frac{(n+1)x^n}{n+1} = x^n" },
      ],
      children: [
        {
          id: "why-derivative-rule",
          question: "xⁿ을 미분하면 왜 nxⁿ⁻¹이에요?",
          answer: [
            {
              type: "text",
              md: "예를 들어 $x^2$은 한 변이 $x$인 정사각형의 넓이예요. 변을 조금 $h$만큼 늘리면 넓이는 $x \\times h$인 띠 두 개만큼(그리고 아주 작은 $h^2$만큼) 늘어나요. 그래서 늘어나는 빠르기가 $2x$예요. $x^3$도 같은 방법으로 정육면체에 얇은 판 세 장이 붙어 $3x^2$이 돼요.",
            },
          ],
          leadsTo: "h2-derivative",
        },
      ],
    },
    {
      id: "why-symbol",
      question: "∫ 기호와 dx는 뭐예요?",
      answer: [
        {
          type: "text",
          md: "$\\int$은 라틴어 '숨마(summa, 합)'의 첫 글자 S를 길게 늘인 모양이에요. 1675년 무렵 독일의 수학자 라이프니츠가 처음 썼어요. $dx$는 '$x$에 대해 적분한다'는 표시예요. $\\int f(x)\\,dx$를 '인테그럴 $f(x)$ 디엑스'라고 읽어요.",
        },
      ],
      children: [
        {
          id: "why-sum-letter",
          question: "미분을 거꾸로 하는 건데, 왜 '합'의 S를 써요?",
          answer: [
            {
              type: "text",
              md: "다음 레슨 '정적분'에서 볼 거예요. 곡선 아래 넓이를 얇은 막대로 잘게 잘라 **더하면**, 그 넓이가 바로 부정적분으로 계산된다는 놀라운 사실이 있어요. '잘게 잘라 더하기'와 '미분을 거꾸로 하기'가 같은 일이라서 합의 기호를 써요. 수열에서 합을 $\\sum$로 나타낸 것과 비슷한 생각이에요.",
            },
          ],
          leadsTo: "h2-sigma",
        },
      ],
    },
    {
      id: "why-order",
      question: "적분하고 미분하면 원래대로 돌아와요? 미분하고 적분하면요?",
      answer: [
        {
          type: "text",
          md: "적분한 다음 미분하면 원래 함수로 돌아와요: $\\dfrac{d}{dx}\\int f(x)\\,dx = f(x)$. $C$는 미분하면 사라지니까요.\n\n미분한 다음 적분하면 $+C$가 생겨요: $\\int f'(x)\\,dx = f(x) + C$. 미분할 때 상수가 사라져 버려서, 되돌릴 때 원래 상수가 무엇이었는지 알 수 없기 때문이에요.",
        },
      ],
      leadsTo: "h2-derivative",
    },
    {
      id: "why-use",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "'얼마나 빨리 변하는지'만 알 때 '원래 양'을 되찾는 데 써요. 속도로 위치를, 물이 들어오는 빠르기로 물통의 물의 양을, 인구가 느는 빠르기로 인구를 구할 수 있어요. 처음 값 하나만 더 알면 $C$까지 정해져요. 다음 레슨에서는 이것으로 곡선 아래 넓이를 계산해요.",
        },
      ],
      children: [
        {
          id: "why-velocity",
          question: "속도를 적분하면 왜 위치가 돼요?",
          answer: [
            {
              type: "text",
              md: "위치 $x(t)$를 시각 $t$로 미분한 것이 속도 $v(t)$였어요. 곧 위치는 '미분하면 속도가 되는 함수'이니, 속도의 부정적분이에요. 예를 들어 $v(t) = 2t$이면 위치는 $t^2 + C$이고, 처음 위치($t = 0$일 때)가 $C$예요.",
            },
          ],
          leadsTo: "h2-derivative-application",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "build-cube",
      title: "표지판을 따라가는 곡선 만들기",
      level: 1,
      question: {
        kind: "puzzle",
        prompt: "기울기 표지판이 $f(x) = 3x^2$이에요. $x^3$의 계수 슬라이더로 보라 곡선을 만들어, 주황 점선 $F'(x)$가 파란 곡선과 겹치게 해 보세요.",
        widget: "H2IntegralSlopeTrail",
        params: { mode: "build", f: [0, 0, 3], terms: [3], kRange: [-2, 2, 0.5], lock: ["C"], view: [-2.5, 2.5, -4, 5], slopeView: [-3, 12] },
        goal: (s) => {
          const g = trail(s);
          return !!g && g.match;
        },
        hints: ["처음에는 계수가 0이라 보라 곡선이 납작해요. 계수를 조금씩 올려 보세요.", "미분하면 $3x^2$이 되는 함수는 무엇일까요?"],
        explain: "$(x^3)' = 3x^2$이라서 $x^3$의 계수가 1일 때 겹쳐요. $\\int 3x^2\\,dx = x^3 + C$예요.",
      },
    },
    {
      id: "integrate-4x3",
      title: "부정적분 고르기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "$\\int 4x^3\\,dx$는 무엇일까요?",
        choices: ["$x^4 + C$", "$12x^2 + C$", "$4x^4 + C$", "$\\frac{1}{4}x^4 + C$"],
        answer: 0,
        hints: ["지수를 하나 올리면 4예요. 그다음 올린 지수 4로 나눠요.", "보기를 미분해서 $4x^3$이 되는 것을 찾아도 돼요."],
        explain: "$4 \\times \\frac{1}{4}x^4 = x^4$이라 $\\int 4x^3\\,dx = x^4 + C$예요. 확인: $(x^4)' = 4x^3$. $12x^2$은 $4x^3$을 미분한 것이에요.",
      },
    },
    {
      id: "find-f2",
      title: "한 점으로 C 정하기",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "함수 $F(x)$가 $F'(x) = 6x^2 - 2x$, $F(1) = 4$를 만족할 때, $F(2)$의 값은 얼마일까요?",
        answer: 15,
        hints: ["먼저 $F(x) = \\int (6x^2 - 2x)\\,dx$를 $C$를 넣어 구해요.", "$F(1) = 4$에 넣어 $C$를 정한 뒤 $x = 2$를 넣어요."],
        explain: "$F(x) = 2x^3 - x^2 + C$예요. $F(1) = 2 - 1 + C = 4$이니 $C = 3$이에요. 그래서 $F(2) = 16 - 4 + 3 = 15$예요.",
      },
    },
    {
      id: "shift-through",
      title: "점을 지나는 길",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "기울기 표지판이 $f(x) = x^2 - 1$이에요. 보라 곡선 $y = \\frac{1}{3}x^3 - x + C$를 위아래로 옮겨 점 $(3, 5)$를 지나게 해 보세요.",
        widget: "H2IntegralSlopeTrail",
        params: { f: [-1, 0, 1], C: 0, cRange: [-3, 3, 0.5], target: [3, 5], view: [-2.5, 3.5, -4, 7] },
        goal: (s) => {
          const g = trail(s);
          return !!g && g.through === true;
        },
        hints: ["$C = 0$일 때 곡선은 $x = 3$에서 높이가 얼마인가요? 점보다 위인가요, 아래인가요?", "$F(3) = 9 - 3 + C = 5$를 풀어요."],
        explain: "$F(3) = \\frac{1}{3} \\times 27 - 3 + C = 6 + C = 5$이니 $C = -1$이에요. 출발점을 원점에서 한 칸 내리면 돼요.",
      },
    },
    {
      id: "curve-two-points",
      title: "두 점을 지나는 곡선",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "곡선 $y = F(x)$ 위의 점 $(x, F(x))$에서의 접선의 기울기가 $3x^2 - 4x + k$이고, 이 곡선이 두 점 $(0, 2)$, $(2, 8)$을 지나요. $F(3)$의 값은 얼마일까요? (단, $k$는 상수)",
        answer: 20,
        hints: ["접선의 기울기가 $F'(x)$예요. $F(x) = \\int (3x^2 - 4x + k)\\,dx$를 구해요.", "$F(0) = 2$로 $C$를, $F(2) = 8$로 $k$를 구해요."],
        explain: "$F(x) = x^3 - 2x^2 + kx + C$예요. $F(0) = C = 2$이고, $F(2) = 8 - 8 + 2k + 2 = 2k + 2 = 8$이니 $k = 3$이에요. 그래서 $F(3) = 27 - 18 + 9 + 2 = 20$이에요.",
      },
    },
    {
      id: "diff-then-int",
      title: "미분하고 적분하기",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "함수 $f(x)$가 $f(x) = \\int \\left\\{ \\dfrac{d}{dx}(x^3 - 2x) \\right\\} dx$이고 $f(0) = 1$일 때, $f(2)$의 값은 얼마일까요?",
        answer: 5,
        hints: ["미분한 다음 적분하면 원래 함수에 무엇이 붙나요?", "$f(x) = x^3 - 2x + C$예요. $f(0) = 1$로 $C$를 구해요."],
        explain: "$\\int \\left\\{ \\frac{d}{dx}(x^3 - 2x) \\right\\} dx = x^3 - 2x + C$예요. $f(0) = C = 1$이니 $f(x) = x^3 - 2x + 1$이고, $f(2) = 8 - 4 + 1 = 5$예요.",
      },
    },
  ],

  outro: [
    {
      scene: "outdoors",
      actors: [{ who: "harin", mood: "surprised" }, { who: "junho", mood: "happy", pose: "cheer" }],
      lines: [
        { who: "harin", text: "같은 세로줄의 표지판이 다 평행하니까, 길은 하나가 아니라 끝없이 많네!" },
        { who: "junho", text: "높은 데서 출발하든 낮은 데서 출발하든 모양은 똑같아." },
      ],
    },
    {
      scene: "outdoors",
      actors: [{ who: "minseo", mood: "happy", pose: "point" }, { who: "doyun", mood: "happy" }],
      prop: { item: "map" },
      lines: [
        { who: "minseo", text: "그래서 부정적분 끝에 $+ C$를 붙여. 지나는 점 하나만 알면 $C$가 정해지고." },
        { who: "doyun", text: "그럼 지도에 높이 하나만 적어\u00a0두면 되겠다!" },
      ],
    },
  ],
  summary: {
    picture: { anim: "H2AntiderivParallelTrails" },
    tex: "\\begin{gathered} \\int x^n\\,dx = \\dfrac{1}{n+1}x^{n+1} + C \\\\ (n = 0, 1, 2, \\cdots) \\end{gathered}",
    line: "미분하면 $f(x)$가 되는 함수가 부정적분이에요. 위아래로 옮겨도 미분은 같아서 $+ C$를 붙여요.",
  },
};

export default lesson;
