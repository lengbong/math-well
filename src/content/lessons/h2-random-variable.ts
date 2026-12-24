/**
 * 이산확률변수와 확률분포 — 고2 확률과 통계.
 * 그림 비유(레슨 내내 같다): 확률 막대 시소. 확률변수의 값(파랑)이 시소 판 위의 자리이고,
 * 그 값이 나올 확률만큼 분홍 블록을 쌓는다(블록 높이의 합 = 1). 시소가 수평이 되는 주황 받침점이 평균(기댓값),
 * 받침점에서 떨어진 거리(보라 화살표)의 제곱을 확률만큼 평균 낸 것이 분산이다.
 * 단계: 결과에 수 붙이기 → 확률의 합은 1 → 받침점 = 기댓값 → 흩어진 정도 = 분산 → 모든 값 바꾸기(aX+b).
 * 위젯: H2StatsBalanceBeam(새로 만듦)
 */
import type { Lesson } from "@/content/types";
import type { H2StatsBalanceState } from "@/widgets/H2StatsBalanceBeam";

const bal = (s: unknown): H2StatsBalanceState | null => (s && typeof s === "object" && (s as { kind?: string }).kind === "balance" ? (s as H2StatsBalanceState) : null);

const TWO = [
  { label: "앞앞", x: 2 },
  { label: "앞뒤", x: 1 },
  { label: "뒤앞", x: 1 },
  { label: "뒤뒤", x: 0 },
];
const THREE = ["앞앞앞", "앞앞뒤", "앞뒤앞", "뒤앞앞", "앞뒤뒤", "뒤앞뒤", "뒤뒤앞", "뒤뒤뒤"].map((label) => ({
  label,
  x: [...label].filter((c) => c === "앞").length,
}));

const lesson: Lesson = {
  conceptId: "h2-random-variable",

  hook: {
    title: "이 게임, 해 볼 만할까?",
    md: "아래 시소 판에는 앞면의 개수 0, 1, 2(파랑)가 있고, 그 개수가 나올 확률만큼 분홍 블록이 쌓여 있어요. 주황 받침점은 어디쯤에 있나요?",
    widget: { widget: "H2StatsBalanceBeam", params: { values: [0, 1, 2], den: 4, counts: [1, 2, 1], fulcrum: "mean", name: "X", table: false, meanLabel: "받침점의 자리" } },

    comic: [
      {
        scene: "street",
        narration: "학교 축제 부스",
        actors: [
          { who: "clerk", name: "부스 선배", mood: "happy", pose: "point" },
          { who: "doyun", mood: "happy" },
        ],
        prop: { item: "coin", count: 2 },
        lines: [
          { who: "clerk", text: "동전 2개를 던져서 앞면 하나에 500원! 참가비는 600원이야." },
          { who: "doyun", text: "앞면이 2개면 1000원이네." },
        ],
      },
      {
        scene: "street",
        actors: [
          { who: "junho", mood: "happy", pose: "cheer" },
          { who: "harin", mood: "surprised", pose: "point" },
        ],
        lines: [
          { who: "junho", text: "앞면 2개면 400원 남아! 많이 하면 그게 쌓여서 결국 이득이지." },
          { who: "harin", text: "잠깐, 앞면이 없으면 600원 잃는 판도 쌓이잖아?" },
        ],
      },
      {
        scene: "street",
        actors: [
          { who: "harin", mood: "thinking", pose: "think" },
          { who: "pago", mood: "neutral", pose: "point" },
        ],
        lines: [
          { who: "pago", text: "남는 판도 잃는 판도 있다면, 한 판에 상금을 평균 얼마씩 받는\u00a0셈일까요?" },
        ],
      },
    ],
  },

  steps: [
    {
      id: "attach-number",
      title: "결과마다 수를 붙여요",
      blocks: [
        {
          type: "text",
          md: "동전 2개를 던진 결과는 '앞앞, 앞뒤, 뒤앞, 뒤뒤' 네 가지이고, 모두 확률이 $\\frac{1}{4}$로 같아요. 우리가 궁금한 건 결과 그 자체가 아니라 **앞면이 몇 개인지**예요. 결과 카드마다 앞면의 개수를 붙여 보세요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "결과 카드 네 장을 각각 **앞면의 개수** 칸에 놓아 보세요. 카드 한 장이 블록 하나($\\frac{1}{4}$)가 돼요.",
            widget: "H2StatsBalanceBeam",
            params: { values: [0, 1, 2], den: 4, outcomes: TWO, fulcrum: "none", name: "X", slotLabel: "앞면 {x}개", table: false },
            goal: (s) => {
              const b = bal(s);
              return !!b && b.den === 4 && b.values.length === 3 && b.placedAll && b.wrong === 0;
            },
            hints: ["'앞앞'은 앞면이 2개예요. 그럼 어느 칸에 놓을까요?", "'앞뒤'와 '뒤앞'은 순서는 달라도 앞면의 개수가 같아요."],
            explain: "앞앞 → 2, 앞뒤·뒤앞 → 1, 뒤뒤 → 0이에요. 그래서 1 칸에는 블록이 2개($\\frac{2}{4} = \\frac{1}{2}$), 0과 2 칸에는 1개씩($\\frac{1}{4}$) 쌓여요.",
          },
        },
        {
          type: "text",
          md: "이렇게 결과마다 수 하나를 붙여 주는 것을 **확률변수**라고 하고, 보통 대문자 $X$로 써요. 여기서는 $X$ = 앞면의 개수이고, $X$가 가질 수 있는 값(파랑)은 0, 1, 2예요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "**확률변수** $X$: 일어날 수 있는 결과마다 수를 하나씩 붙인 것.\n0, 1, 2처럼 값이 하나하나 **떨어져 있어 셀 수 있으면** **이산확률변수**라고 해요. $X$가 2일 확률은 $\\mathrm{P}(X = 2) = \\frac{1}{4}$처럼 써요.",
        },
      ],
    },
    {
      id: "sum-is-one",
      title: "블록을 다 합치면 1",
      blocks: [
        {
          type: "text",
          md: "동전 **3개**를 던질 때 앞면의 개수 $X$의 확률을 블록으로 쌓았어요. 블록 한 칸은 $\\frac{1}{8}$이에요. 그런데 $X = 2$ 칸이 비어 있어요. 오른쪽 '확률의 합'을 보며 채워 보세요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "$X = 2$ 칸의 블록 수를 바꿔 **확률의 합이 1**이 되게 해 보세요.",
            widget: "H2StatsBalanceBeam",
            params: { values: [0, 1, 2, 3], den: 8, counts: [1, 3, 0, 1], edit: [2], fulcrum: "none", yMax: 0.5 },
            goal: (s) => {
              const b = bal(s);
              return !!b && b.den === 8 && b.values.length === 4 && b.counts[2] === 3 && b.sumIsOne;
            },
            hints: ["지금 블록은 모두 몇 개인가요? 8개가 되어야 해요."],
            explain: "블록은 1 + 3 + 1 = 5개 있으니 3개가 더 있어야 8개, 곧 확률의 합 1이 돼요. 그래서 $\\mathrm{P}(X = 2) = \\frac{3}{8}$이에요. '앞앞뒤, 앞뒤앞, 뒤앞앞'의 세 결과예요.",
          },
        },
        {
          type: "text",
          md: "$X$의 값과 그 값이 나올 확률을 짝지어 놓은 것을 $X$의 **확률분포**라고 해요. 위젯 아래의 표처럼 쓴 것을 **확률분포표**라고 해요. 어떤 결과든 반드시 하나는 일어나니, 블록을 모두 합치면 늘 1이에요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "확률분포에서 각 확률은 $0 \\le \\mathrm{P}(X = x) \\le 1$이고, 모두 더하면 **1**이에요.\n표에 모르는 확률이 하나 있으면 '합이 1'로 찾을 수 있어요.",
        },
      ],
    },
    {
      id: "balance-point",
      title: "시소가 수평이 되는 곳 = 기댓값",
      blocks: [
        {
          type: "text",
          md: "이번에는 $X$가 1, 2, 3, 4이고 확률이 $\\frac{1}{10}, \\frac{2}{10}, \\frac{3}{10}, \\frac{4}{10}$예요. 큰 값 쪽에 블록이 더 많아요. 받침점을 어디에 두어야 시소가 수평이 될까요?",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "주황 받침점을 끌어 시소를 **수평**으로 만들어 보세요.",
            widget: "H2StatsBalanceBeam",
            params: { values: [1, 2, 3, 4], den: 10, counts: [1, 2, 3, 4], fulcrum: "drag", fulcrumAt: 1, xMin: 0, xMax: 5, table: false },
            goal: (s) => {
              const b = bal(s);
              return !!b && b.den === 10 && b.values.length === 4 && b.balanced && b.fulcrum === 3;
            },
            hints: ["시소가 기운 쪽으로 받침점을 옮겨 보세요.", "블록이 많은 4 쪽으로 가야 하지만, 4까지 가면 반대로 기울어요."],
            explain: "받침점이 3일 때 수평이에요. 값에 확률을 곱해 더하면 $1 \\times \\frac{1}{10} + 2 \\times \\frac{2}{10} + 3 \\times \\frac{3}{10} + 4 \\times \\frac{4}{10} = \\frac{30}{10} = 3$이에요.",
          },
        },
        {
          type: "anim",
          anim: "H2StatsBalanceMean",
          caption: "결과 10개를 쌓은 시소에서, 결과의 평균과 값 × 확률의 합이 왜 같은지 보세요.",
        },
        {
          type: "check",
          key: "balance-point.see",
          question: {
            kind: "numeric",
            prompt: "이번에는 같은 정도로 나오는 결과 10개 중 1이 2개, 2가 5개, 3이 2개, 4가 1개예요. 시소가 수평이 되는 받침점은 어디일까요?",
            answer: 2.2,
            hints: ["블록 하나는 확률 $\\frac{1}{10}$이에요.", "값 × 확률을 모두 더해요."],
            explain: "$1 \\times \\frac{2}{10} + 2 \\times \\frac{5}{10} + 3 \\times \\frac{2}{10} + 4 \\times \\frac{1}{10} = \\frac{22}{10} = 2.2$예요.",
          },
        },
        {
          type: "text",
          md: "이렇게 시소가 수평이 되는 받침점이 $X$의 **평균**이에요. 기댓값이라고도 하고 $\\mathrm{E}(X)$로 써요. 계산은 '**값(파랑) × 확률(분홍)**'을 모두 더하면 돼요.",
        },
        {
          type: "math",
          tex: "\\mathrm{E}(X) = x_1p_1 + x_2p_2 + \\cdots + x_np_n",
        },
        {
          type: "check",
          key: "balance-point.4",
          question: {
            kind: "numeric",
            prompt: "복권 한 장의 상금은 0원(확률 0.7), 1000원(확률 0.2), 5000원(확률 0.1)이에요. 상금의 기댓값은 몇 원일까요?",
            answer: 700,
            unit: "원",
            hints: ["상금마다 '상금 × 확률'을 구해 더해요."],
            explain: "$0 \\times 0.7 + 1000 \\times 0.2 + 5000 \\times 0.1 = 0 + 200 + 500 = 700$원이에요. 복권 값이 700원보다 비싸면 여러 장 살수록 손해를 봐요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$\\mathrm{E}(X) = \\sum$ (값 × 확률). 그림으로는 **확률 막대 시소의 받침점**이에요.\n중학교 때 평균 = (변량의 합) ÷ (개수)였죠? 기댓값은 값마다 '나오는 비율'만큼 무게를 준 평균이에요.",
        },
      ],
    },
    {
      id: "spread",
      title: "받침점에서 얼마나 흩어졌나: 분산",
      blocks: [
        {
          type: "widget",
          widget: "H2StatsBalanceBeam",
          params: { values: [0, 1, 2], den: 4, counts: [1, 2, 1], fulcrum: "mean", spread: true, edit: true, yMax: 0.8 },
          caption: "블록을 양 끝(0과 2)으로 옮겨 보세요. 받침점은 그대로인데 보라 화살표와 분산은 어떻게 되나요?",
        },
        {
          type: "text",
          md: "보라 화살표는 받침점(평균)에서 각 값까지의 거리, 곧 **편차**예요. 중학교에서 배운 대로 편차를 제곱해 평균을 내면 분산이에요. 다만 이번에는 값마다 **확률만큼** 무게를 줘요.",
        },
        {
          type: "math",
          tex: "\\mathrm{V}(X) = \\sum (x - m)^2 \\times \\mathrm{P}(X = x)",
        },
        {
          type: "text",
          md: "여기서 $m = \\mathrm{E}(X)$예요. 분산의 양의 제곱근 $\\sigma(X) = \\sqrt{\\mathrm{V}(X)}$를 **표준편차**라고 해요. 계산은 $\\mathrm{V}(X) = \\mathrm{E}(X^2) - \\{\\mathrm{E}(X)\\}^2$으로 해도 같아요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "동전 2개를 던질 때 앞면의 개수 $X$(블록 1, 2, 1개)의 분산 $\\mathrm{V}(X)$를 구해 보세요.",
            answer: 1 / 2,
            hints: ["평균은 1이에요. 편차는 −1, 0, 1이에요.", "(편차)² × 확률을 모두 더해요."],
            explain: "$(-1)^2 \\times \\frac{1}{4} + 0^2 \\times \\frac{2}{4} + 1^2 \\times \\frac{1}{4} = \\frac{1}{2}$이에요. 표준편차는 $\\sqrt{\\frac{1}{2}} = \\frac{\\sqrt{2}}{2} \\approx 0.71$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "블록이 받침점 **가까이** 모여 있으면 분산이 작고, **멀리** 퍼져 있으면 커요. 평균이 같아도 분산은 다를 수 있어요.",
        },
      ],
    },
    {
      id: "transform",
      title: "모든 값을 a배 하고 b를 더하면",
      blocks: [
        {
          type: "widget",
          widget: "H2StatsBalanceBeam",
          params: { values: [0, 1, 2], den: 4, counts: [1, 2, 1], fulcrum: "mean", spread: true, transform: true, xMin: -4, xMax: 10, name: "Y", yMax: 0.7 },
          caption: "b를 바꾸면 시소 전체가 옆으로 옮겨 가요. a를 2, 3으로 바꾸면 받침점과 보라 화살표는 어떻게 되나요?",
        },
        {
          type: "text",
          md: "$X$의 모든 값에 $b$를 더하면 블록이 통째로 옆으로 옮겨 가요. 받침점도 $b$만큼 옮겨 가지만 퍼진 정도는 그대로예요. 모든 값을 $a$배 하면 받침점은 $a$배가 되고, 화살표(편차)도 $a$배가 돼요.",
        },
        {
          type: "math",
          tex: "\\mathrm{E}(aX+b) = a\\mathrm{E}(X) + b",
        },
        {
          type: "math",
          tex: "\\mathrm{V}(aX+b) = a^2\\mathrm{V}(X)",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "도입의 게임에서 앞면의 개수를 $X$라 하면, 실제로 남는 돈은 $Y = 500X - 600$(원)이에요. $\\mathrm{E}(Y)$는 몇 원일까요?",
            answer: -100,
            unit: "원",
            hints: ["$\\mathrm{E}(X)$는 시소의 받침점 1이에요.", "$\\mathrm{E}(aX+b) = a\\mathrm{E}(X) + b$를 써요."],
            explain: "$\\mathrm{E}(Y) = 500 \\times 1 - 600 = -100$원이에요. 한 번 할 때마다 평균 100원씩 손해를 보는 게임이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$\\mathrm{E}(aX + b) = a\\mathrm{E}(X) + b$, $\\mathrm{V}(aX + b) = a^2\\mathrm{V}(X)$, $\\sigma(aX + b) = |a|\\sigma(X)$\n더하기 $b$는 시소를 **옮기기만** 하고, 곱하기 $a$는 시소를 **늘려요**.",
        },
        {
          type: "callout",
          tone: "warn",
          md: "$\\mathrm{V}(aX + b)$에는 $b$가 없어요. 모두 똑같이 $b$만큼 옮기면 서로 떨어진 거리는 그대로이기 때문이에요. 또 $a$가 아니라 $a^2$을 곱해요. 거리를 제곱해서 재기 때문이에요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-weighted",
      question: "왜 값에 확률을 곱해서 더하면 평균이 돼요?",
      answer: [
        {
          type: "text",
          md: "게임을 100번 한다고 생각해 보세요. 앞면 0개는 약 25번, 1개는 약 50번, 2개는 약 25번 나와요. 평균을 내면 $\\frac{0 \\times 25 + 1 \\times 50 + 2 \\times 25}{100}$이고, 이것은 $0 \\times \\frac{1}{4} + 1 \\times \\frac{1}{2} + 2 \\times \\frac{1}{4}$과 같아요. 확률은 '나오는 비율'이니까요.",
        },
      ],
      children: [
        {
          id: "why-balance-mean",
          question: "그게 왜 시소의 받침점과 같아요?",
          answer: [
            {
              type: "text",
              md: "시소는 (무게 × 받침점까지의 거리)가 양쪽에서 같을 때 수평이 돼요. 받침점을 $m$이라 하면 $\\sum (x - m) \\times p = 0$이어야 해요. 이 식을 풀면 $m = \\sum x \\times p$, 곧 기댓값이에요.",
            },
          ],
          leadsTo: "m1-representative-values",
        },
      ],
    },
    {
      id: "why-not-possible",
      question: "기댓값이 실제로 나올 수 없는 값이어도 돼요?",
      answer: [
        {
          type: "text",
          md: "네. 주사위 한 개를 던져 나온 눈의 기댓값은 $\\frac{1 + 2 + \\cdots + 6}{6} = 3.5$인데, 3.5라는 눈은 없어요. 기댓값은 한 번의 결과를 맞히는 값이 아니라 **여러 번 했을 때의 평균**이에요.",
        },
      ],
      children: [
        {
          id: "why-many-times",
          question: "그럼 많이 하면 정말 평균이 기댓값에 가까워져요?",
          answer: [
            {
              type: "text",
              md: "네. 시행 횟수를 늘릴수록 각 값이 나오는 상대도수가 확률에 가까워지기 때문에, 평균도 기댓값에 가까워져요. 몇 번만 하면 많이 다를 수 있어요.",
            },
          ],
          leadsTo: "m1-relative-frequency",
        },
      ],
    },
    {
      id: "why-square",
      question: "분산은 왜 거리를 제곱해요? 그냥 더하면 안 돼요?",
      answer: [
        {
          type: "text",
          md: "편차에 확률을 곱해 그냥 더하면 **항상 0**이에요. 받침점이 수평이 되는 곳이 평균이니, 왼쪽(음수)과 오른쪽(양수)이 딱 비기거든요. 그래서 부호를 없애려고 제곱해요.",
        },
      ],
      children: [
        {
          id: "why-sqrt",
          question: "그럼 표준편차는 왜 다시 제곱근을 씌워요?",
          answer: [
            {
              type: "text",
              md: "제곱하면 단위도 제곱이 돼요(원 → 원²). 제곱근을 씌우면 원래 값과 같은 단위로 돌아와서 '평균에서 대략 이만큼 떨어져 있다'고 읽을 수 있어요.",
            },
          ],
          leadsTo: "m3-dispersion",
        },
      ],
    },
    {
      id: "why-sum-one",
      question: "확률을 다 더하면 왜 꼭 1이에요?",
      answer: [
        {
          type: "text",
          md: "확률변수의 값들은 일어날 수 있는 결과를 **빠짐없이, 겹치지 않게** 나눈 것이에요. 그 결과들이 모인 것이 표본공간 전체이고, 표본공간 전체의 확률은 1이에요.",
        },
      ],
      children: [
        {
          id: "why-sum-not-one",
          question: "합이 1이 안 되면 어떻게 돼요?",
          answer: [
            {
              type: "text",
              md: "어떤 값을 빠뜨렸거나, 한 결과를 두 값에 겹쳐 셌다는 뜻이에요. 결과마다 수가 꼭 하나씩 붙었는지 다시 확인해요.",
            },
          ],
          leadsTo: "h2-probability-def",
        },
      ],
    },
    {
      id: "why-learn",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "복권이나 게임이 평균적으로 이득인지 판단할 수 있어요. 보험 회사는 사고가 날 확률과 보상금으로 보험금의 기댓값을 계산해 보험료를 정해요. 분산은 '결과가 얼마나 들쭉날쭉한지', 곧 위험의 크기를 알려 줘요.",
        },
      ],
      children: [
        {
          id: "why-same-mean",
          question: "기댓값이 같으면 두 게임은 똑같아요?",
          answer: [
            {
              type: "text",
              md: "아니에요. 늘 500원을 받는 게임과, 반반의 확률로 0원 또는 1000원을 받는 게임은 기댓값이 둘 다 500원이에요. 하지만 둘째 게임은 분산이 커서 결과가 들쭉날쭉해요.",
            },
          ],
          leadsTo: "m2-probability",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "three-coins",
      title: "동전 세 개",
      level: 1,
      question: {
        kind: "puzzle",
        prompt: "동전 3개를 던진 결과 8가지를 **앞면의 개수** 칸에 모두 놓아 확률분포를 만들어 보세요.",
        widget: "H2StatsBalanceBeam",
        params: { values: [0, 1, 2, 3], den: 8, outcomes: THREE, fulcrum: "none", yMax: 0.5 },
        goal: (s) => {
          const b = bal(s);
          return !!b && b.den === 8 && b.values.length === 4 && b.placedAll && b.wrong === 0;
        },
        hints: ["카드마다 '앞'이 몇 번 들어 있는지 세어요.", "다 놓았는데 '?'가 붙은 카드가 있으면 그 카드의 앞면 개수를 다시 세어요."],
        explain: "0개 1장, 1개 3장, 2개 3장, 3개 1장이라서 확률분포는 $\\frac{1}{8}, \\frac{3}{8}, \\frac{3}{8}, \\frac{1}{8}$이에요. 합은 1이에요.",
      },
    },
    {
      id: "missing-prob",
      title: "빠진 확률",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "확률변수 $X$가 0, 1, 2의 값을 갖고, $\\mathrm{P}(X = 0) = \\frac{1}{5}$, $\\mathrm{P}(X = 2) = \\frac{2}{5}$예요. $\\mathrm{P}(X = 1)$은 얼마일까요?",
        answer: 2 / 5,
        hints: ["블록을 모두 합치면 1이에요."],
        explain: "$1 - \\frac{1}{5} - \\frac{2}{5} = \\frac{2}{5}$예요.",
      },
    },
    {
      id: "variance-coins",
      title: "동전 세 개의 분산",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$X$의 확률분포가 $\\mathrm{P}(X = 0) = \\frac{1}{8}$, $\\mathrm{P}(X = 1) = \\frac{3}{8}$, $\\mathrm{P}(X = 2) = \\frac{3}{8}$, $\\mathrm{P}(X = 3) = \\frac{1}{8}$일 때, $\\mathrm{V}(X)$를 구해 보세요.",
        answer: 3 / 4,
        hints: ["좌우가 대칭이라 받침점(평균)은 가운데예요.", "$\\mathrm{V}(X) = \\mathrm{E}(X^2) - \\{\\mathrm{E}(X)\\}^2$을 써도 돼요."],
        explain: "$\\mathrm{E}(X) = \\frac{3}{2}$이고, $\\mathrm{E}(X^2) = \\frac{0 + 3 + 12 + 9}{8} = 3$이에요. 그래서 $\\mathrm{V}(X) = 3 - \\frac{9}{4} = \\frac{3}{4}$이에요.",
      },
    },
    {
      id: "fixed-fulcrum",
      title: "받침점에 맞춰 쌓기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "받침점이 2에 고정되어 있어요. 블록 10개를 다시 쌓아 시소를 **수평**으로 만들어 보세요. 블록은 모두 10개(확률의 합 1)여야 해요.",
        widget: "H2StatsBalanceBeam",
        params: { values: [0, 1, 2, 3, 4], den: 10, counts: [4, 2, 2, 1, 1], edit: true, fulcrum: "fixed", fulcrumAt: 2, yMax: 0.5 },
        goal: (s) => {
          const b = bal(s);
          return !!b && b.den === 10 && b.values.length === 5 && b.fulcrum === 2 && b.sumIsOne && b.balanced;
        },
        hints: ["지금은 왼쪽(0 쪽)이 무거워요. 0의 블록을 줄이고 오른쪽에 더해 보세요.", "2에서 같은 거리만큼 떨어진 두 값(예: 0과 4)에 블록을 같은 수만큼 두면 서로 비겨요."],
        explain: "예를 들어 블록을 1, 2, 4, 2, 1개로 쌓으면 $\\frac{0 + 2 + 8 + 6 + 4}{10} = 2$라서 수평이에요. 평균이 2가 되는 쌓기는 여러 가지예요.",
      },
    },
    {
      id: "boss-transform",
      title: "Y = 2X − 1의 분산",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "확률변수 $X$의 확률분포가 $\\mathrm{P}(X = k) = \\frac{k}{10}$ $(k = 1, 2, 3, 4)$예요. $Y = 2X - 1$일 때 $\\mathrm{V}(Y)$를 구해 보세요.",
        answer: 4,
        hints: ["먼저 $\\mathrm{E}(X)$와 $\\mathrm{E}(X^2)$를 구해요.", "$\\mathrm{V}(aX + b) = a^2\\mathrm{V}(X)$예요. $-1$은 시소를 옮기기만 해요."],
        explain: "$\\mathrm{E}(X) = \\frac{1 + 4 + 9 + 16}{10} = 3$, $\\mathrm{E}(X^2) = \\frac{1 + 8 + 27 + 64}{10} = 10$이라 $\\mathrm{V}(X) = 10 - 9 = 1$이에요. 그래서 $\\mathrm{V}(Y) = 2^2 \\times 1 = 4$예요.",
      },
    },
  ],

  outro: [
    {
      scene: "street",
      actors: [
        { who: "junho", mood: "worried", pose: "think" },
        { who: "harin", mood: "thinking", pose: "point" },
      ],
      lines: [
        { who: "junho", text: "받침점이 1이니까 앞면은 평균\u00a01개, 상금은 평균\u00a0500원…" },
        { who: "harin", text: "참가비가 600원이니 한\u00a0판에 평균 100원씩 손해네." },
      ],
    },
    {
      scene: "street",
      actors: [
        { who: "junho", mood: "surprised" },
        { who: "pago", mood: "proud" },
      ],
      lines: [
        { who: "junho", text: "1000원 받는 판만 봤어. 확률만큼 무게를 줘야 하는구나." },
        { who: "pago", text: "맞아요. 값 × 확률을 모두 더한 기댓값이 여러 판의 평균이에요." },
      ],
    },
  ],

  summary: {
    picture: { anim: "H2StatsBalanceMean" },
    tex: "\\begin{aligned} \\mathrm{E}(X) &= x_1p_1 + \\cdots + x_np_n \\\\ \\mathrm{V}(X) &= \\mathrm{E}(X^2) - \\{\\mathrm{E}(X)\\}^2 \\end{aligned}",
    line: "값 × 확률을 모두 더하면 시소의 받침점, 곧 평균이에요. 받침점에서 흩어진 정도가 분산이에요.",
  },
};

export default lesson;
