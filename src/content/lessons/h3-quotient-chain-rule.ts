/**
 * 몫의 미분법과 합성함수의 미분법(고3 미적분II, 여러 가지 미분법).
 * 그림 언어 1(합성함수): 미분계수 = "작은 흔들림이 기계를 지나면 몇 배로 늘어나는가(늘림 배율)".
 *   주황 막대 = x의 작은 변화, 파랑 막대 = 속 기계 g를 지난 변화, 보라 막대 = 겉 기계 f를 지난 변화. 배율은 곱해진다.
 * 그림 언어 2(몫): 분수 꼴 q = f/g는 "넓이가 f(주황), 가로가 g(초록)인 직사각형의 세로(분홍)".
 *   늘어난 넓이 = 파란 오른쪽 띠 + 분홍 위쪽 띠 + 작은 모서리.
 * 흐름: 배율(미분계수 다시 보기) → 기계 두 대 = 배율의 곱 → 겉미분 × 속미분 → 넓이 직사각형으로 몫의 미분법 → 1/g와 음의 지수
 * 위젯: H3DiffMethodStretchChain, H3DiffMethodQuotientRect
 */
import type { Lesson } from "@/content/types";
import type { H3DiffMethodStretchChainState } from "@/widgets/H3DiffMethodStretchChain";
import type { H3DiffMethodQuotientRectState } from "@/widgets/H3DiffMethodQuotientRect";

const stretch = (s: unknown): H3DiffMethodStretchChainState | null =>
  s && typeof s === "object" && "d1" in s && "d2" in s ? (s as H3DiffMethodStretchChainState) : null;
const rect = (s: unknown): H3DiffMethodQuotientRectState | null =>
  s && typeof s === "object" && "rightStrip" in s && "slope" in s ? (s as H3DiffMethodQuotientRectState) : null;

const lesson: Lesson = {
  conceptId: "h3-quotient-chain-rule",

  hook: {
    title: "페달 한 바퀴에 몇 m?",
    comic: [
      {
        scene: "street",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "harin", mood: "neutral" }],
        lines: [
          { who: "doyun", text: "페달을 1바퀴 돌리면 뒷바퀴는 3바퀴 돌아." },
          { who: "harin", text: "뒷바퀴가 1바퀴 돌면 자전거는 2\u00a0m 나아간대." },
        ],
        prop: { item: "bicycle" },
      },
      {
        scene: "street",
        actors: [{ who: "junho", mood: "happy", pose: "point" }],
        lines: [{ who: "junho", text: "그럼 $3 + 2$니까 5\u00a0m! 5\u00a0m 앞에 깃발을 세우고 페달을 딱 1바퀴 돌려 볼게." }],
        prop: { item: "flag", label: "5 m" },
      },
      {
        scene: "street",
        narration: "페달을 딱 1바퀴 돌렸더니",
        actors: [{ who: "junho", mood: "surprised" }, { who: "harin", mood: "thinking", pose: "think" }],
        lines: [
          { who: "junho", text: "어? 깃발을 지나쳐 버렸어!" },
          { who: "harin", text: "바퀴 수랑 m를 왜 더했어? 더해도 되는 거야?" },
        ],
        prop: { item: "bicycle" },
      },
      {
        scene: "street",
        actors: [{ who: "minseo", mood: "thinking", pose: "point" }, { who: "doyun", mood: "neutral" }],
        lines: [{ who: "minseo", text: "그럼 페달을 1바퀴 돌리면 자전거는 정확히 몇\u00a0m 가는 걸까?" }],
      },
    ],
    md: "아래 막대에서 주황(페달), 파랑(뒷바퀴), 보라(나아간 거리) 막대를 비교해 보세요. 보라 막대에 파란 막대가 몇 개, 주황 막대가 몇 개 들어가나요?",
    widget: { widget: "H3DiffMethodStretchChain", params: { mode: "chain", inner: "3x", outer: "2x", x: 1, xRange: [0, 3, 1], lockH: true } },
  },

  steps: [
    {
      id: "stretch-factor",
      title: "미분계수 = 늘림 배율",
      blocks: [
        {
          type: "widget",
          widget: "H3DiffMethodStretchChain",
          params: { mode: "single", outer: "x2", x: 1, xRange: [-2, 2, 0.5] },
          caption: "x = 1에서 h를 1 → 0.5 → 0.1 → … 로 점점 작게 해 보세요. 보라 막대는 주황 막대의 몇 배에 다가가나요?",
        },
        {
          type: "text",
          md: "기계 $f(x) = x^2$에 넣는 수를 주황 막대 $h$만큼 바꾸면, 나오는 수는 보라 막대만큼 바뀌어요. $h$를 작게 할수록 보라 막대는 주황 막대의 **딱 2배**에 다가가요.\n\n이 '몇 배'가 바로 미적분Ⅰ에서 배운 **미분계수** $f'(1) = 2$예요. 곡선을 크게 확대하면 직선처럼 보이고, 그 직선의 기울기가 '늘림 배율'인 셈이에요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "미분계수 $f'(a)$는 **$a$ 근처의 아주 작은 흔들림이 몇 배로 늘어나는가**(늘림 배율)예요.\n$\\dfrac{\\Delta y}{\\Delta x}$에서 $\\Delta x \\to 0$일 때 다가가는 값이에요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "기계 $f(x) = x^2$에서 $x = 3$ 근처의 늘림 배율 $f'(3)$은 얼마일까요? (위 막대에서 $x$를 옮겨 확인해도 좋아요.)",
            answer: 6,
            hints: ["$x^2$을 미분하면 $2x$예요.", "$2x$에 $x = 3$을 넣어요."],
            explain: "$f'(x) = 2x$이니 $f'(3) = 6$이에요. $x = 3$ 근처의 작은 흔들림은 6배로 늘어나요.",
          },
        },
      ],
    },
    {
      id: "two-machines",
      title: "기계 두 대: 배율을 곱해요",
      blocks: [
        {
          type: "widget",
          widget: "H3DiffMethodStretchChain",
          params: { mode: "chain", inner: "x2", outer: "x3", x: 1, xRange: [-2, 2, 0.5], hIndex: 2 },
          caption: "h를 0.1에서 더 작게(0.001까지) 해 보세요. 파란 막대에 주황 막대가 몇 개, 보라 막대에 파란 막대가 몇 개 들어가나요?",
        },
        {
          type: "anim",
          anim: "H3ChainZoomLines",
          caption: "수직선 세 줄을 같은 축척으로 확대해요. 흔들림이 몇 배로 늘어나는지 지켜보세요.",
        },
        {
          type: "check",
          key: "two-machines.4",
          question: {
            kind: "numeric",
            prompt: "같은 기계($u = x^2$, $y = u^3$)에서 $x = 2$일 때를 생각해요. 파랑 배율 $\\frac{du}{dx}$는 4이고 $u = 4$예요. 보라 배율 $\\frac{dy}{du} = 3u^2$은 48이에요. 전체 배율 $\\frac{dy}{dx}$는 얼마일까요?",
            answer: 192,
            hints: ["두 배율을 곱해요.", "$48 \\times 4$를 계산해요."],
            explain: "$\\frac{dy}{dx} = 48 \\times 4 = 192$예요. $y = x^6$을 바로 미분해도 $6 \\times 2^5 = 192$로 같아요.",
          },
        },
        {
          type: "text",
          md: "$x = 1$일 때의 그림으로 정리해 봐요. $x$가 속 기계 $g$($u = x^2$)를 지나면 흔들림이 **2배**(파란 막대 = 주황 2개), 그 $u$가 겉 기계 $f$($y = u^3$)를 지나면 다시 **3배**(보라 막대 = 파랑 3개)가 돼요.\n\n그러니 보라 막대에는 주황 막대가 $3 \\times 2 = 6$개 들어가요. 2배로 늘린 것을 다시 3배로 늘리면 처음의 6배예요.",
        },
        {
          type: "text",
          md: "확인해 볼까요? $y = (x^2)^3 = x^6$이니 $y' = 6x^5$이고, $x = 1$이면 6이에요. 막대에서 본 것과 같아요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "합성함수의 미분법",
          md: "$y = f(u)$, $u = g(x)$이면 전체 배율은 두 배율의 **곱**이에요.\n$\\dfrac{dy}{dx} = \\dfrac{dy}{du} \\times \\dfrac{du}{dx}$",
        },
      ],
    },
    {
      id: "outer-times-inner",
      title: "겉미분 × 속미분",
      blocks: [
        {
          type: "widget",
          widget: "H3DiffMethodStretchChain",
          params: { mode: "chain", inner: "2x+1", outer: "x5", x: 0, xRange: [-1, 0.25, 0.25], hIndex: 2 },
          caption: "x = 0에서 h를 가장 작게 해 보세요. 파랑 배율은 x를 옮겨도 늘 같은가요?",
        },
        {
          type: "text",
          md: "$y = (2x + 1)^5$은 속 기계 $u = 2x + 1$(파랑 배율은 늘 **2**)과 겉 기계 $y = u^5$(보라 배율 **$5u^4$**)을 이은 거예요.\n\n보라 배율은 **속 기계에서 나온 수 $u$**에서 재요. 그래서 $5u^4$의 $u$ 자리에 $2x + 1$을 다시 넣어요.",
        },
        { type: "math", tex: "y' = 5(2x+1)^{4} \\times 2" },
        {
          type: "callout",
          tone: "idea",
          md: "$\\{f(g(x))\\}' = f'(g(x))\\,g'(x)$\n**겉 함수를 미분**(속은 덩어리째 그대로 두고)한 뒤 **속 함수의 미분을 곱해요.**",
        },
        {
          type: "callout",
          tone: "warn",
          md: "$(2x + 1)^5$을 미분해 $5(2x + 1)^4$에서 멈추면 안 돼요. 그건 보라 배율만 본 거예요. 파랑 배율 2를 곱해야 전체 배율이에요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$y = (3x - 1)^4$에서 $x = 1$일 때 $y'$의 값은 얼마일까요?",
            answer: 96,
            hints: ["겉미분은 $4(3x - 1)^3$, 속미분은 3이에요.", "$x = 1$이면 $3x - 1 = 2$예요."],
            explain: "$y' = 4(3x - 1)^3 \\times 3 = 12(3x - 1)^3$이에요. $x = 1$이면 $12 \\times 2^3 = 96$이에요.",
          },
        },
      ],
    },
    {
      id: "area-rectangle",
      title: "분수 꼴 함수: 넓이 = 가로 × 세로",
      blocks: [
        {
          type: "widget",
          widget: "H3DiffMethodQuotientRect",
          params: { num: "x2", den: "x+1", x: 1, xRange: [0.5, 3, 0.25] },
          caption: "x를 1에 두고 h를 줄여 보세요. 늘어난 넓이는 파란 띠와 분홍 띠로 어떻게 나뉘나요?",
        },
        {
          type: "text",
          md: "$q(x) = \\frac{x^2}{x+1}$처럼 분수 꼴인 함수는 **넓이가 $f(x) = x^2$(주황)이고 가로가 $g(x) = x + 1$(초록)인 직사각형의 세로**(분홍)로 볼 수 있어요. 넓이 ÷ 가로 = 세로니까요.\n\n$x$가 조금 늘면 넓이가 $\\Delta f$만큼 늘어요. 그 넓이는 **파란 오른쪽 띠**(세로 $q$ × 늘어난 가로 $\\Delta g$)와 **분홍 위쪽 띠**(가로 $g$ × 늘어난 세로 $\\Delta q$), 그리고 아주 작은 모서리로 나뉘어요.",
        },
        { type: "math", tex: "\\Delta f \\approx q\\,\\Delta g + g\\,\\Delta q" },
        {
          type: "text",
          md: "양변을 $h$로 나누고 $h \\to 0$이면 모서리는 사라지고 $f' = q\\,g' + g\\,q'$가 돼요. 이것을 $q'$에 대해 풀고 $q = \\frac{f}{g}$를 넣으면 몫의 미분법이 나와요.",
        },
        { type: "math", tex: "q' = \\frac{f'g - fg'}{g^{2}}" },
        {
          type: "callout",
          tone: "idea",
          title: "몫의 미분법",
          md: "$g(x) \\ne 0$일 때 $\\left\\{\\dfrac{f(x)}{g(x)}\\right\\}' = \\dfrac{f'(x)g(x) - f(x)g'(x)}{\\{g(x)\\}^2}$\n분자는 '**위를 미분 × 아래** − **위 × 아래를 미분**', 분모는 '아래의 제곱'이에요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$q(x) = \\frac{x^2}{x+1}$일 때 $q'(2)$의 값은 얼마일까요? (위 그림에서 $x = 2$, $h$를 가장 작게 하면 확인할 수 있어요.)",
            answer: 8 / 9,
            hints: ["$f = x^2$, $f' = 2x$, $g = x + 1$, $g' = 1$이에요.", "분자는 $2x(x + 1) - x^2 \\times 1$, 분모는 $(x+1)^2$이에요."],
            explain: "$q'(x) = \\frac{2x(x+1) - x^2}{(x+1)^2} = \\frac{x^2 + 2x}{(x+1)^2}$이에요. $x = 2$이면 $\\frac{4 + 4}{9} = \\frac{8}{9}$이에요.",
          },
        },
      ],
    },
    {
      id: "one-over-g",
      title: "넓이가 1로 정해지면: 1/g의 미분",
      blocks: [
        {
          type: "widget",
          widget: "H3DiffMethodQuotientRect",
          params: { num: "1", den: "x", x: 1, xRange: [0.5, 3, 0.25] },
          caption: "넓이가 늘 1이에요. 가로가 늘면 세로는 어떻게 되나요? 파란 띠와 빨간 점선 띠의 넓이를 비교해 보세요.",
        },
        {
          type: "text",
          md: "넓이가 1로 정해져 있으니 늘어난 넓이 $\\Delta f$는 0이에요. 가로가 늘어 생긴 **파란 띠**만큼, 세로가 줄어 **빨간 점선 띠**(와 그 옆의 작은 모서리)가 잘려 나가요. 그래서 세로 $\\frac{1}{x}$의 배율은 음수예요.\n\n몫의 미분법에서 $f = 1$, $f' = 0$을 넣으면 돼요.",
        },
        { type: "math", tex: "\\left(\\frac{1}{g}\\right)' = -\\frac{g'}{g^{2}}" },
        { type: "math", tex: "\\left(\\frac{1}{x}\\right)' = -\\frac{1}{x^{2}}" },
        {
          type: "text",
          md: "같은 방법으로 $\\left(\\frac{1}{x^n}\\right)' = -\\frac{nx^{n-1}}{x^{2n}} = -\\frac{n}{x^{n+1}}$이에요. $x^{-n}$으로 쓰면 $(x^{-n})' = -nx^{-n-1}$이라서, 지수가 음의 정수여도 **'지수를 앞으로 내리고 지수를 1 줄이는'** 규칙이 그대로 맞아요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "$n$이 정수이면 $(x^n)' = nx^{n-1}$이에요. 음의 정수 지수도 양의 정수 지수와 같은 규칙을 따라요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$y = \\frac{1}{x^3}$의 도함수는 무엇일까요?",
            choices: ["$-\\frac{3}{x^4}$", "$\\frac{3}{x^2}$", "$-\\frac{1}{3x^2}$", "$-\\frac{3}{x^2}$"],
            answer: 0,
            hints: ["$\\frac{1}{x^3} = x^{-3}$이에요.", "지수 $-3$을 앞으로 내리고 지수를 1 줄이면 $-4$가 돼요."],
            explain: "$(x^{-3})' = -3x^{-4} = -\\frac{3}{x^4}$이에요. 몫의 미분법으로도 $-\\frac{3x^2}{x^6} = -\\frac{3}{x^4}$이에요.",
          },
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-use",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "세상의 변화는 여러 단계로 이어져 있어요. 풍선에 바람을 넣으면 시간에 따라 반지름이 늘고, 반지름에 따라 부피가 늘어요. 그러면 \"시간에 따라 부피는 얼마나 빨리 늘까?\"는 두 배율의 곱으로 바로 구해요.\n\n인공지능이 학습할 때 쓰는 **역전파**(오차를 줄이려고 각 값을 얼마나 고칠지 계산하는 방법)도 합성함수의 미분법을 거듭 쓰는 거예요.",
        },
      ],
      children: [
        {
          id: "why-backprop",
          question: "인공지능은 어떻게 미분을 써요?",
          answer: [
            {
              type: "text",
              md: "인공 신경망은 수많은 기계(함수)를 길게 이어 붙인 거예요. 맨 끝의 오차가 맨 앞의 값 하나에 얼마나 민감한지 알려면, 끝에서부터 거꾸로 오면서 **각 기계의 배율을 차례로 곱해요.** 그래서 '거꾸로 전한다'는 뜻의 역전파라고 불러요.",
            },
          ],
          leadsTo: "h1-composite-function",
        },
      ],
    },
    {
      id: "why-multiply",
      question: "배율은 왜 더하지 않고 곱해요?",
      answer: [
        {
          type: "text",
          md: "사진을 2배로 확대한 다음, 그 사진을 다시 3배로 확대하면 처음의 $2 + 3 = 5$배가 아니라 $2 \\times 3 = 6$배예요. 두 번째 기계는 **이미 늘어난 흔들림**을 다시 늘리니까요. 막대 그림에서 보라 막대가 파랑 3개, 파랑 하나가 주황 2개로 되어 있던 것과 같아요.",
        },
      ],
      children: [
        {
          id: "why-factor-is-derivative",
          question: "배율이 왜 미분계수와 같아요?",
          answer: [
            {
              type: "text",
              md: "배율 $\\frac{\\Delta y}{\\Delta x}$는 두 점을 잇는 직선의 기울기, 곧 평균변화율이에요. $\\Delta x$를 0에 가깝게 하면 이 값이 다가가는 극한이 미분계수 $f'(a)$였어요. 그래서 '아주 작은 흔들림의 배율'이 곧 미분계수예요.",
            },
          ],
          leadsTo: "h2-derivative-coefficient",
        },
      ],
    },
    {
      id: "why-not-divide",
      question: "f/g를 미분하면 그냥 f′/g′ 아니에요?",
      answer: [
        {
          type: "text",
          md: "아니에요. $\\frac{x^2}{x}$는 $x$이니 미분하면 1이에요. 그런데 $\\frac{f'}{g'} = \\frac{2x}{1} = 2x$로 계산하면 틀려요.\n\n직사각형 그림으로 보면, 넓이(위)가 늘 때 **가로(아래)도 함께 늘어서** 세로는 넓이만큼 늘지 못해요. 그 빼야 할 몫이 분자의 '$- fg'$'예요.",
        },
      ],
      children: [
        {
          id: "why-product-rule",
          question: "분자의 순서(어느 쪽을 빼는지)가 헷갈려요.",
          answer: [
            {
              type: "text",
              md: "**곱의 미분법** $(fg)' = f'g + fg'$(미적분Ⅰ)을 떠올려요. 몫의 미분법의 분자는 이것과 모양이 같은데 가운데만 빼기예요. 순서가 헷갈리면 $\\frac{1}{x}$로 확인해요. 가로가 늘면 세로는 줄어야 하니 $\\left(\\frac{1}{x}\\right)'$은 음수가 나와야 하고, $\\frac{0 \\cdot x - 1 \\cdot 1}{x^2} = -\\frac{1}{x^2}$이 맞아요.",
            },
          ],
          leadsTo: "h2-derivative",
        },
      ],
    },
    {
      id: "why-inner",
      question: "속미분은 왜 곱해요? 겉만 미분하면 안 돼요?",
      answer: [
        {
          type: "text",
          md: "직접 펼쳐서 확인해 봐요. $(2x + 1)^2 = 4x^2 + 4x + 1$을 미분하면 $8x + 4$예요. 겉만 미분한 $2(2x + 1) = 4x + 2$는 그 **절반**이에요. 빠진 2가 바로 속 기계 $2x + 1$의 배율(파랑 막대)이에요.",
        },
      ],
      children: [
        {
          id: "why-u-name",
          question: "중간에 u라는 새 문자를 써도 돼요?",
          answer: [
            {
              type: "text",
              md: "돼요. $u$는 속 기계에서 나와 겉 기계로 들어가는 **중간 정거장의 수**에 붙인 이름일 뿐이에요. 합성함수 $f(g(x))$에서 $g(x)$를 한 덩어리로 보고 $u$라고 부르면, 겉 기계는 $y = f(u)$라는 익숙한 함수가 돼요.",
            },
          ],
          leadsTo: "h1-composite-function",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "warm-bars",
      title: "막대 세기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "늘림 배율 막대에서 파란 막대에 주황 막대가 **2개**, 보라 막대에 파란 막대가 **5개** 들어가요. 보라 막대에는 주황 막대가 몇 개 들어갈까요?",
        answer: 10,
        hints: ["파란 막대 하나가 주황 막대 2개예요.", "파란 막대 5개에는 주황 막대가 $5 \\times 2$개예요."],
        explain: "보라 = 파랑 5개 = 주황 $5 \\times 2 = 10$개예요. 전체 배율은 두 배율의 곱 $\\frac{dy}{du} \\times \\frac{du}{dx} = 5 \\times 2 = 10$이에요.",
      },
    },
    {
      id: "warm-chain",
      title: "겉 그리고 속",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$y = (2x + 1)^3$에서 $x = 0$일 때 $y'$의 값은 얼마일까요?",
        answer: 6,
        hints: ["겉 기계 $u^3$의 배율은 $3u^2$, 속 기계 $2x + 1$의 배율은 2예요.", "$x = 0$이면 $u = 1$이에요."],
        explain: "$y' = 3(2x + 1)^2 \\times 2$이고, $x = 0$이면 $3 \\times 1 \\times 2 = 6$이에요.",
      },
    },
    {
      id: "find-32",
      title: "배율 32를 만들어라",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "속 기계 $u = x^2$, 겉 기계 $y = u^2$를 이었어요. $x$를 옮겨 **전체 배율 $\\frac{dy}{dx}$가 32**가 되게 해 보세요. ($h$를 가장 작게 하면 정확한 배율이 보여요.)",
        widget: "H3DiffMethodStretchChain",
        params: { mode: "chain", inner: "x2", outer: "x2", x: 1, xRange: [-2, 2.5, 0.5], hIndex: 2 },
        goal: (s) => {
          const m = stretch(s);
          return !!m && m.mode === "chain" && Math.abs(m.d - 32) < 1e-9;
        },
        hints: ["파랑 배율은 $2x$, 보라 배율은 $2u = 2x^2$이에요.", "전체 배율은 $2x^2 \\times 2x = 4x^3$이에요. $4x^3 = 32$가 되는 $x$는?"],
        explain: "전체 배율은 $2u \\times 2x = 2x^2 \\times 2x = 4x^3$이에요. $4x^3 = 32$이면 $x^3 = 8$, $x = 2$예요. 실제로 $y = x^4$이니 $y' = 4x^3$과 같아요.",
      },
    },
    {
      id: "still-height",
      title: "세로가 멈추는 순간",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "넓이가 $x$, 가로가 $x^2 + 1$인 직사각형이에요. 세로는 $\\frac{x}{x^2 + 1}$이에요. $x$를 옮겨 **세로의 변화율이 0**(세로가 순간적으로 멈춤)이 되게 해 보세요.",
        widget: "H3DiffMethodQuotientRect",
        params: { num: "x", den: "x2+1", x: 2, xRange: [0.25, 2.5, 0.25], hIndex: 3 },
        goal: (s) => {
          const m = rect(s);
          return !!m && m.qStill && m.x > 0;
        },
        hints: ["몫의 미분법의 분자 $f'g - fg'$이 0이 되어야 해요.", "$1 \\times (x^2 + 1) - x \\times 2x = 1 - x^2$이에요."],
        explain: "$q'(x) = \\frac{1 \\cdot (x^2 + 1) - x \\cdot 2x}{(x^2 + 1)^2} = \\frac{1 - x^2}{(x^2 + 1)^2}$이에요. $x > 0$에서 이 값이 0이 되는 것은 $x = 1$일 때예요. 이때 늘어난 넓이가 모두 오른쪽 띠로 가서 세로가 멈춰요.",
      },
    },
    {
      id: "tan-derivative",
      title: "탄젠트의 미분",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$\\tan x = \\frac{\\sin x}{\\cos x}$에 몫의 미분법을 써서 $(\\tan x)'$을 구한 뒤, $x = \\frac{\\pi}{4}$에서의 값을 구해 보세요.",
        answer: 2,
        hints: ["$(\\sin x)' = \\cos x$, $(\\cos x)' = -\\sin x$예요.", "분자는 $\\cos x \\cdot \\cos x - \\sin x \\cdot (-\\sin x) = \\cos^2 x + \\sin^2 x = 1$이에요."],
        explain: "$(\\tan x)' = \\frac{\\cos^2 x + \\sin^2 x}{\\cos^2 x} = \\frac{1}{\\cos^2 x}$예요. $\\cos\\frac{\\pi}{4} = \\frac{\\sqrt{2}}{2}$이니 $\\cos^2\\frac{\\pi}{4} = \\frac{1}{2}$, 따라서 값은 2예요.",
      },
    },
    {
      id: "boss-both",
      title: "몫 안에 합성",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$f(x) = \\frac{(2x - 1)^3}{x}$일 때 $f'(1)$의 값은 얼마일까요?",
        answer: 5,
        hints: ["분자 $(2x - 1)^3$의 미분은 합성함수의 미분법으로 $3(2x - 1)^2 \\times 2$예요.", "$x = 1$에서 분자는 1, 분자의 미분은 6, 분모는 1, 분모의 미분은 1이에요."],
        explain: "몫의 미분법으로 $f'(x) = \\frac{6(2x - 1)^2 \\cdot x - (2x - 1)^3 \\cdot 1}{x^2}$이에요. $x = 1$을 넣으면 $\\frac{6 \\cdot 1 - 1}{1} = 5$예요.",
      },
    },
  ],
  outro: [
    {
      scene: "street",
      actors: [{ who: "junho", mood: "happy" }, { who: "doyun", mood: "happy" }],
      lines: [
        { who: "junho", text: "뒷바퀴가 1바퀴에 2\u00a0m씩 3바퀴 도니까 $3 \\times 2 = 6$\u00a0m였네." },
        { who: "doyun", text: "기어를 바꿔 3이 바뀌면, 곱도 그만큼 바뀌겠다." },
      ],
      prop: { item: "flag", label: "6 m" },
    },
    {
      scene: "street",
      actors: [{ who: "minseo", mood: "happy", pose: "point" }, { who: "harin", mood: "happy" }],
      lines: [
        { who: "minseo", text: "함수도 똑같아. 기계를 이으면 배율을 곱해." },
        { who: "harin", text: "그래서 겉미분에 속미분을 꼭 곱하는 거였구나!" },
      ],
    },
  ],
  summary: {
    picture: { anim: "H3ChainZoomLines" },
    tex: "\\begin{gathered} \\{f(g(x))\\}' = f'(g(x))\\,g'(x) \\\\ \\left(\\frac{f}{g}\\right)' = \\frac{f'g - fg'}{g^{2}} \\ (g \\ne 0) \\end{gathered}",
    line: "기계를 이으면 배율을 곱해요(겉미분 × 속미분). 분수 꼴은 몫의 미분법으로 미분해요.",
  },
};

export default lesson;
