/**
 * 벡터의 내적(고3 기하).
 * 레슨 내내 쓰는 그림: 그림자. 파란 화살표 a의 직선에 수직으로 빛을 비추면 주황 화살표 b의 그림자(초록)가 생긴다.
 * a·b = |a| × (그림자의 부호 있는 길이) = |a||b|cos θ. 반대쪽 그림자는 음수, 수직이면 그림자가 점이 되어 0.
 * 위젯: H3VecShadowDot
 */
import type { Lesson } from "@/content/types";
import type { H3VecShadowDotState } from "@/widgets/H3VecShadowDot";

const st = (s: unknown): H3VecShadowDotState | null => (s && typeof s === "object" && "dot" in s && "shadow" in s ? (s as H3VecShadowDotState) : null);

const A = (t: string) => `\\textcolor{#2563eb}{${t}}`;
const B = (t: string) => `\\textcolor{#d97706}{${t}}`;
const G = (t: string) => `\\textcolor{#059669}{${t}}`;
const va = A("\\vec{a}");
const vb = B("\\vec{b}");

const lesson: Lesson = {
  conceptId: "h3-dot-product",

  hook: {
    title: "비스듬히 끄는 썰매",
    md: "아래에서 파란 화살표는 썰매가 가는 방향, 주황 화살표는 줄이 당기는 힘이에요. 해가 바로 위에서 비춘다고 생각하고, 주황 끝점을 끌어 초록 그림자가 어떻게 바뀌는지 보세요.",
    widget: { widget: "H3VecShadowDot", params: { a: [4, 0], b: [3, 3], lock: ["a"], showComp: false } },
    comic: [
      {
        scene: "outdoors",
        narration: "눈 쌓인 들판",
        actors: [{ who: "junho", mood: "happy", pose: "point" }, { who: "harin" }],
        lines: [
          { who: "junho", text: "썰매에 짐도 실었겠다, 줄로 끌고 간다! 영차!" },
          { who: "harin", text: "썰매는 땅을 따라 가는데, 줄은 비스듬히 위로 당기네." },
        ],
        prop: { item: "box" },
      },
      {
        scene: "outdoors",
        actors: [{ who: "minseo", mood: "neutral", pose: "point" }, { who: "doyun", mood: "neutral", pose: "think" }],
        lines: [
          { who: "minseo", text: "당긴 힘은 줄을 타고 다 썰매로\u00a0가. 전부 앞으로 보내는 데 쓰여." },
          { who: "doyun", text: "위로 들리는 힘도 있잖아. 앞으로는 딱 절반 아닐까?" },
        ],
      },
      {
        scene: "outdoors",
        actors: [{ who: "harin", mood: "thinking", pose: "think" }, { who: "junho", mood: "surprised" }],
        lines: [{ who: "harin", text: "비스듬히 당긴 힘 가운데 썰매를 앞으로 보내는 몫은 어떻게 잴까?" }],
      },
    ],
  },

  steps: [
    {
      id: "shadow",
      title: "그림자에 길이를 곱하기",
      blocks: [
        {
          type: "widget",
          widget: "H3VecShadowDot",
          params: { a: [4, 0], b: [2, 3], lock: ["a"] },
          caption: "주황 끝점을 끌어 보세요. 초록 그림자가 길수록 내적은 어떻게 되나요?",
        },
        {
          type: "anim",
          anim: "H3SledShadowDot",
          caption: "썰매를 끄는 줄의 그림자가 어떻게 생기고, 줄의 각에 따라 어떻게 달라지는지 보세요.",
        },
        {
          type: "check",
          key: "shadow.see",
          question: {
            kind: "choice",
            prompt: "그림의 $\\vec{b}$에서 끝점만 **똑바로 위로** 더 끌어 올렸어요. 화살표는 더 길어지고 더 세워졌어요. 내적 $\\vec{a} \\cdot \\vec{b}$는 어떻게 될까요?",
            choices: ["커져요", "작아져요", "그대로예요"],
            answer: 2,
            hints: ["빛은 위에서 똑바로 내려와요. 끝점이 똑바로 위로 올라가면 초록 그림자의 끝은 어디인가요?", "내적은 $|\\vec{a}|$에 그림자 길이를 곱한 수예요. 둘 가운데 달라진 것이 있나요?"],
            explain: "끝점이 똑바로 위로 올라가면 그림자는 그대로예요. $|\\vec{a}|$도 그대로이니 내적도 그대로예요. 위로 더 당긴 몫은 그림자에 나타나지 않아요.",
          },
        },
        {
          type: "text",
          md: `그림자를 식으로 써 볼게요. 주황 화살표 $${vb}$를 파란 화살표 $${va}$의 직선 위로 수직으로 비추면 초록 그림자가 생겨요. 그 길이는 직각삼각형에서 **빗변 × cos**이라 $${G("|\\vec{b}|\\cos\\theta")}$예요($\\theta$는 두 화살표가 벌어진 각).

이 그림자 길이에 파란 화살표의 길이를 곱한 수를 $${va}$와 $${vb}$의 **내적**이라 하고 $\\vec{a} \\cdot \\vec{b}$로 써요. '두 화살표가 같은 쪽을 얼마나 함께 가는지'를 재는 수예요.`,
        },
        { type: "math", tex: `\\vec{a}\\cdot\\vec{b} = ${A("|\\vec{a}|")}\\,${G("|\\vec{b}|\\cos\\theta")}` },
        {
          type: "check",
          key: "shadow.3",
          question: {
            kind: "numeric",
            prompt: "$|\\vec{a}| = 3$, $|\\vec{b}| = 4$이고 두 벡터가 이루는 각이 $60^\\circ$일 때 $\\vec{a} \\cdot \\vec{b}$는 얼마일까요?",
            answer: 6,
            hints: ["먼저 그림자 길이 $|\\vec{b}|\\cos 60^\\circ$를 구해요. $\\cos 60^\\circ = \\frac{1}{2}$이에요.", "그림자 길이는 $2$예요. 여기에 $|\\vec{a}|$를 곱해요."],
            explain: "그림자 길이는 $4 \\times \\frac{1}{2} = 2$이고, $\\vec{a} \\cdot \\vec{b} = 3 \\times 2 = 6$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$\\vec{a} \\cdot \\vec{b} = |\\vec{a}||\\vec{b}|\\cos\\theta$ ($0^\\circ \\le \\theta \\le 180^\\circ$). 내적의 결과는 화살표가 아니라 **수**예요.",
        },
      ],
    },
    {
      id: "sign",
      title: "그림자가 반대쪽이면 음수",
      blocks: [
        {
          type: "widget",
          widget: "H3VecShadowDot",
          params: { a: [3, 1], b: [1, 3] },
          caption: "주황 화살표를 빙 돌려 보세요. 사잇각이 90°보다 커지면 그림자와 내적은 어떻게 되나요? 딱 90°일 때는요?",
        },
        {
          type: "text",
          md: `사잇각이 **예각**이면 그림자가 파란 화살표 쪽에 생겨 내적이 양수예요. **둔각**이면 그림자가 반대쪽으로 넘어가서 내적이 **음수**예요. $\\cos\\theta$가 음수가 되기 때문이에요.

딱 **직각**이면 그림자가 한 점으로 쪼그라들어 길이가 0, 내적도 0이에요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$|\\vec{a}| = 2$, $|\\vec{b}| = 3$이고 두 벡터가 이루는 각이 $120^\\circ$일 때 $\\vec{a} \\cdot \\vec{b}$는 얼마일까요?",
            answer: -3,
            hints: ["둔각이라 그림자가 반대쪽으로 생겨요. 부호를 먼저 생각해요.", "$\\cos 120^\\circ = -\\frac{1}{2}$이에요."],
            explain: "$2 \\times 3 \\times \\cos 120^\\circ = 6 \\times \\left(-\\frac{1}{2}\\right) = -3$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "예각 ⟹ $\\vec{a} \\cdot \\vec{b} > 0$, 직각 ⟹ $\\vec{a} \\cdot \\vec{b} = 0$, 둔각 ⟹ $\\vec{a} \\cdot \\vec{b} < 0$.",
        },
      ],
    },
    {
      id: "components",
      title: "성분으로 계산하기",
      blocks: [
        {
          type: "widget",
          widget: "H3VecShadowDot",
          params: { a: [3, 1], b: [1, 2], showComp: true },
          caption: "두 끝점을 끌어 보세요. 그림자로 구한 값과 성분으로 구한 값(보라)이 늘 같나요?",
        },
        {
          type: "text",
          md: `각도를 몰라도 성분만 알면 내적을 구할 수 있어요. **가로끼리 곱하고, 세로끼리 곱해서 더하면** 돼요. 위젯의 두 값이 언제나 같은 것을 확인해 보세요(왜 같은지는 '왜?'에 있어요).

공간벡터는 성분이 하나 더 있으니 곱도 하나 더 더해요.`,
        },
        { type: "math", tex: "\\vec{a}\\cdot\\vec{b} = a_1 b_1 + a_2 b_2" },
        { type: "math", tex: "\\vec{a}\\cdot\\vec{b} = a_1 b_1 + a_2 b_2 + a_3 b_3" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$\\vec{a} = (2, -1)$, $\\vec{b} = (3, 4)$일 때 $\\vec{a} \\cdot \\vec{b}$는 얼마일까요?",
            answer: 2,
            hints: ["가로끼리: $2 \\times 3$, 세로끼리: $(-1) \\times 4$예요.", "두 곱을 더해요."],
            explain: "$2 \\times 3 + (-1) \\times 4 = 6 - 4 = 2$예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          title: "내적은 성분을 늘어놓지 않아요",
          md: "$(2, -1) \\cdot (3, 4)$를 $(6, -4)$로 쓰면 틀려요. 성분끼리 곱한 것을 **모두 더해 수 하나**로 만들어야 해요.",
        },
      ],
    },
    {
      id: "angle",
      title: "내적으로 각도 구하기",
      blocks: [
        {
          type: "widget",
          widget: "H3VecShadowDot",
          params: { a: [3, 1], b: [1, 2], showComp: true },
          caption: "지금 사잇각은 45°예요. 내적과 두 길이로 이 각을 거꾸로 구할 수 있을까요?",
        },
        {
          type: "text",
          md: `두 식 $\\vec{a} \\cdot \\vec{b} = |\\vec{a}||\\vec{b}|\\cos\\theta$와 $a_1 b_1 + a_2 b_2$를 같다고 놓으면 각도를 계산할 수 있어요.

$\\vec{a} = (3, 1)$, $\\vec{b} = (1, 2)$이면 내적은 $3 + 2 = 5$, 길이는 $\\sqrt{10}$, $\\sqrt{5}$예요. $\\cos\\theta = \\frac{5}{\\sqrt{50}} = \\frac{1}{\\sqrt{2}}$이니 $\\theta = 45^\\circ$예요.

자기 자신과의 내적은 사잇각이 $0^\\circ$라 $\\vec{a} \\cdot \\vec{a} = |\\vec{a}|^2$이에요. 길이를 내적으로 다룰 수 있어요.`,
        },
        { type: "math", tex: "\\cos\\theta = \\frac{\\vec{a}\\cdot\\vec{b}}{|\\vec{a}||\\vec{b}|}" },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$\\vec{a} = (2, 0)$, $\\vec{b} = (-1, \\sqrt{3})$가 이루는 각의 크기는 얼마일까요?",
            choices: ["$120^\\circ$", "$60^\\circ$", "$150^\\circ$", "$30^\\circ$"],
            hints: ["내적은 $2 \\times (-1) + 0 \\times \\sqrt{3}$이에요. 음수니까 둔각이에요.", "$|\\vec{b}| = \\sqrt{1 + 3} = 2$예요. $\\cos\\theta = \\frac{-2}{2 \\times 2}$예요."],
            answer: 0,
            explain: "내적 $-2$, 길이 $2$와 $2$이므로 $\\cos\\theta = -\\frac{1}{2}$, $\\theta = 120^\\circ$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$\\cos\\theta = \\dfrac{\\vec{a} \\cdot \\vec{b}}{|\\vec{a}||\\vec{b}|}$, 그리고 $\\vec{a} \\cdot \\vec{a} = |\\vec{a}|^2$.",
        },
      ],
    },
    {
      id: "perpendicular",
      title: "수직 = 내적이 0",
      blocks: [
        {
          type: "check",
          key: "perpendicular.2",
          question: {
            kind: "puzzle",
            prompt: "주황 끝점을 옮겨 $\\vec{b}$를 $\\vec{a} = (2, 1)$에 수직으로 만들어 보세요($\\vec{b}$는 영벡터가 아니어야 해요). 그때 성분으로 계산한 값은 얼마인가요?",
            widget: "H3VecShadowDot",
            params: { a: [2, 1], b: [2, 3], showComp: true, lock: ["a"] },
            goal: (s) => {
              const t = st(s);
              return !!t && t.perpendicular && t.a[0] === 2 && t.a[1] === 1;
            },
            hints: ["$2b_1 + 1 \\cdot b_2 = 0$이 되어야 해요.", "$b_1 = 1$이면 $b_2$는 얼마일까요?"],
            explain: "$2b_1 + b_2 = 0$이면 돼요. 예: $\\vec{b} = (1, -2)$, $(-1, 2)$, $(-2, 4)$. 가로·세로를 바꾸고 한쪽 부호를 뒤집으면 수직이에요.",
          },
        },
        {
          type: "text",
          md: "영벡터가 아닌 두 벡터가 수직이면 그림자가 점이 되어 내적이 0이에요. 거꾸로 내적이 0이면 수직이에요. 그래서 각도기 없이 **성분 계산만으로 수직인지** 알 수 있어요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "$\\vec{a} \\ne \\vec{0}$, $\\vec{b} \\ne \\vec{0}$일 때 $\\vec{a} \\perp \\vec{b} \\iff \\vec{a} \\cdot \\vec{b} = 0$. 공간에서도 똑같아요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-shadow",
      question: "왜 그림자 길이가 |b|cos θ예요?",
      answer: [
        {
          type: "text",
          md: "주황 화살표, 빛줄기(점선), 그림자가 직각삼각형을 만들어요. 주황 화살표가 빗변이고 그림자가 각 $\\theta$의 이웃변이에요. 코사인은 '이웃변 ÷ 빗변'이니 이웃변 = 빗변 × $\\cos\\theta$예요.",
        },
      ],
      children: [
        {
          id: "why-shadow-cos",
          question: "코사인이 뭐였죠?",
          answer: [
            {
              type: "text",
              md: "직각삼각형에서 한 예각 $\\theta$에 대해 $\\cos\\theta = \\frac{\\text{이웃변}}{\\text{빗변}}$이었어요(중3 삼각비). 각이 같으면 삼각형 크기와 상관없이 이 비가 같아요.",
            },
          ],
          leadsTo: "m3-trig-ratio",
        },
      ],
    },
    {
      id: "why-negative",
      question: "길이를 곱했는데 왜 음수가 나와요?",
      answer: [
        {
          type: "text",
          md: "그림자 길이에 '어느 쪽인지'를 부호로 붙였기 때문이에요. 파란 화살표 쪽이면 $+$, 반대쪽이면 $-$예요. 썰매로 치면 줄을 뒤로 당기는 셈이라, 앞으로 가는 데 오히려 방해가 돼요.",
        },
      ],
      children: [
        {
          id: "why-negative-cos",
          question: "둔각의 cos은 왜 음수예요?",
          answer: [
            {
              type: "text",
              md: "고2에서 삼각함수를 원 위의 점으로 정의했어요. 각 $\\theta$만큼 돈 점의 $x$좌표가 $\\cos\\theta$예요. $90^\\circ$를 넘으면 점이 $y$축 왼쪽으로 넘어가서 $x$좌표가 음수가 돼요. 그림자가 반대쪽으로 넘어가는 것과 같아요.",
            },
          ],
          leadsTo: "h2-trig-function",
        },
      ],
    },
    {
      id: "why-components",
      question: "왜 a₁b₁ + a₂b₂가 |a||b|cos θ와 같아요?",
      answer: [
        {
          type: "text",
          md: "두 화살표를 같은 점에서 그리면 끝점끼리 이은 $\\vec{a} - \\vec{b}$와 함께 삼각형이 생겨요. 이 삼각형에 코사인법칙을 쓰면 $|\\vec{a} - \\vec{b}|^2 = |\\vec{a}|^2 + |\\vec{b}|^2 - 2|\\vec{a}||\\vec{b}|\\cos\\theta$예요.",
        },
      ],
      children: [
        {
          id: "why-components-expand",
          question: "그다음은 어떻게 해요?",
          answer: [
            {
              type: "text",
              md: "왼쪽을 성분으로 펼치면 $(a_1 - b_1)^2 + (a_2 - b_2)^2 = (a_1^2 + a_2^2) + (b_1^2 + b_2^2) - 2(a_1 b_1 + a_2 b_2)$예요. 오른쪽과 비교하면 $|\\vec{a}||\\vec{b}|\\cos\\theta = a_1 b_1 + a_2 b_2$가 나와요.",
            },
          ],
          leadsTo: "h2-sine-cosine-law",
        },
      ],
    },
    {
      id: "why-learn",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "물리에서 힘이 한 **일**은 힘의 화살표와 물체가 움직인 화살표의 내적이에요. 썰매 줄의 힘 가운데 그림자만큼만 일을 해요. 3D 게임에서는 빛의 방향과 면의 방향의 내적으로 면의 밝기를 정해요.",
        },
      ],
      children: [
        {
          id: "why-learn-similar",
          question: "추천 시스템에도 쓴다는데요?",
          answer: [
            {
              type: "text",
              md: "음악 취향을 (발라드 점수, 힙합 점수, …) 같은 성분으로 적으면 사람마다 화살표가 하나씩 생겨요. 두 화살표의 $\\cos\\theta$가 1에 가까울수록 같은 방향, 곧 취향이 비슷한 사람이에요. 이 값을 '코사인 유사도'라고 해요.",
            },
          ],
          leadsTo: "h3-vector-components",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "warmup-def",
      title: "몸풀기: 길이와 각으로",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$|\\vec{a}| = 2$, $|\\vec{b}| = 5$이고 두 벡터가 이루는 각이 $60^\\circ$일 때 $\\vec{a} \\cdot \\vec{b}$는 얼마일까요?",
        answer: 5,
        hints: ["그림자 길이는 $5 \\cos 60^\\circ$예요.", "$\\cos 60^\\circ = \\frac{1}{2}$이에요."],
        explain: "$2 \\times 5 \\times \\frac{1}{2} = 5$예요.",
      },
    },
    {
      id: "warmup-comp",
      title: "몸풀기: 성분으로",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$\\vec{a} = (3, -2)$, $\\vec{b} = (4, 1)$일 때 $\\vec{a} \\cdot \\vec{b}$는 얼마일까요?",
        answer: 10,
        hints: ["가로끼리 곱하고 세로끼리 곱해요.", "$3 \\times 4 + (-2) \\times 1$이에요."],
        explain: "$12 - 2 = 10$이에요.",
      },
    },
    {
      id: "minus-six",
      title: "내적을 −6으로",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "파란 화살표 $\\vec{a} = (3, 0)$은 그대로 두고, 주황 끝점을 옮겨 $\\vec{a} \\cdot \\vec{b} = -6$이 되게 해 보세요.",
        widget: "H3VecShadowDot",
        params: { a: [3, 0], b: [2, 3], lock: ["a"] },
        goal: (s) => {
          const t = st(s);
          return !!t && t.dot === -6 && t.a[0] === 3 && t.a[1] === 0;
        },
        hints: ["내적이 음수이려면 그림자가 파란 화살표의 반대쪽, 곧 왼쪽에 생겨야 해요.", "$|\\vec{a}| = 3$이니 그림자 길이는 $-2$여야 해요."],
        explain: "$3 \\times b_1 + 0 \\times b_2 = -6$에서 $b_1 = -2$예요. 주황 끝점의 $x$좌표가 $-2$이면 높이와 상관없이 돼요. 그림자가 왼쪽으로 2만큼 생기는 곳이에요.",
      },
    },
    {
      id: "find-k",
      title: "수직이 되는 k",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "두 벡터 $\\vec{a} = (1, 2)$, $\\vec{b} = (k, 3)$이 서로 수직일 때 $k$의 값은 얼마일까요?",
        answer: -6,
        hints: ["수직이면 내적이 0이에요.", "$1 \\times k + 2 \\times 3 = 0$이에요."],
        explain: "$k + 6 = 0$에서 $k = -6$이에요.",
      },
    },
    {
      id: "boss-length",
      title: "보스: 길이에서 내적 찾기",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$|\\vec{a}| = 3$, $|\\vec{b}| = 2$, $|\\vec{a} + \\vec{b}| = \\sqrt{19}$일 때 $\\vec{a} \\cdot \\vec{b}$의 값은 얼마일까요?",
        answer: 3,
        hints: ["$|\\vec{a} + \\vec{b}|^2 = (\\vec{a} + \\vec{b}) \\cdot (\\vec{a} + \\vec{b})$로 펼쳐요.", "$|\\vec{a}|^2 + 2\\vec{a} \\cdot \\vec{b} + |\\vec{b}|^2 = 19$예요."],
        explain: "$9 + 2\\vec{a} \\cdot \\vec{b} + 4 = 19$에서 $\\vec{a} \\cdot \\vec{b} = 3$이에요. (이때 $\\cos\\theta = \\frac{3}{6} = \\frac{1}{2}$, 두 벡터가 이루는 각은 $60^\\circ$예요.)",
      },
    },
    {
      id: "boss-space-angle",
      title: "보스: 공간에서 각도",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "공간벡터 $\\vec{a} = (1, 2, -1)$, $\\vec{b} = (2, 1, 1)$이 이루는 각의 크기는 몇 도일까요?",
        answer: 60,
        unit: "°",
        hints: ["내적은 $1 \\times 2 + 2 \\times 1 + (-1) \\times 1$이에요.", "두 벡터의 크기는 모두 $\\sqrt{6}$이에요. $\\cos\\theta = \\frac{3}{6}$이에요."],
        explain: "$\\vec{a} \\cdot \\vec{b} = 3$, $|\\vec{a}| = |\\vec{b}| = \\sqrt{6}$이므로 $\\cos\\theta = \\frac{3}{6} = \\frac{1}{2}$, $\\theta = 60^\\circ$예요.",
      },
    },
  ],

  outro: [
    {
      scene: "outdoors",
      actors: [{ who: "minseo", mood: "surprised" }, { who: "doyun", mood: "happy", pose: "point" }],
      lines: [
        { who: "minseo", text: "전부가 아니었네. 위에서 비춘 그림자만큼만 앞으로 가는 데 쓰여." },
        { who: "doyun", text: "늘 절반인 것도 아니야. 줄을 눕힐수록 그림자가 길어지거든." },
      ],
    },
    {
      scene: "outdoors",
      actors: [{ who: "harin", mood: "happy" }, { who: "junho", mood: "happy", pose: "cheer" }],
      lines: [
        { who: "harin", text: "그림자 길이에 가는 쪽 화살표의 길이를 곱한 수, 그게 내적이구나." },
        { who: "junho", text: "그럼 난 줄을 더 눕혀서 끌래!" },
      ],
    },
  ],

  summary: {
    picture: { anim: "H3SledShadowDot" },
    tex: "\\begin{gathered} \\begin{aligned} \\vec{a}\\cdot\\vec{b} &= |\\vec{a}||\\vec{b}|\\cos\\theta \\\\ &= a_1 b_1 + a_2 b_2 \\end{aligned} \\\\ (0^\\circ \\le \\theta \\le 180^\\circ) \\end{gathered}",
    line: "내적은 한 화살표의 길이에 다른 화살표의 그림자 길이를 곱한 수예요.",
  },
};

export default lesson;
