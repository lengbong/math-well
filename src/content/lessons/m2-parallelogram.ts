/**
 * 평행사변형의 성질(중2 삼각형과 사각형의 성질).
 * 위젯: ParallelogramQuadExplorer(꼭짓점을 끌어 변·각·대각선의 성질과 평행사변형이 되는 조건을 살핀다)
 */
import type { Lesson } from "@/content/types";
import type { ParallelogramQuadExplorerState } from "@/widgets/ParallelogramQuadExplorer";

const quad = (s: unknown): ParallelogramQuadExplorerState | null => (s && typeof s === "object" && "isPara" in s ? (s as ParallelogramQuadExplorerState) : null);

const lesson: Lesson = {
  conceptId: "m2-parallelogram",

  hook: {
    title: "기울어도 나란한 틀",
    comic: [
      {
        scene: "street",
        narration: "주차장 차단기가 올라가요",
        actors: [{ who: "harin", mood: "surprised", pose: "point" }, { who: "doyun", mood: "happy" }],
        prop: { item: "car", label: "주차장" },
        lines: [
          { who: "harin", text: "올라가는 동안에도 두 막대가 끝까지 나란하네?" },
          { who: "doyun", text: "막대 네 개로 된 틀이 통째로 기울어지는 거야." },
        ],
      },
      {
        scene: "street",
        actors: [{ who: "minseo", mood: "neutral", pose: "point" }, { who: "harin", mood: "thinking", pose: "think" }],
        lines: [
          { who: "minseo", text: "막대 길이는 그대로고 다 같이 기울지? 그러니 네 각은 늘 서로 같아." },
          { who: "harin", text: "그런데 틀이 기울면 왜 어떤 각은 더 뾰족해 보이지?" },
        ],
      },
      {
        scene: "street",
        actors: [{ who: "minseo", mood: "surprised" }, { who: "doyun", mood: "thinking" }],
        lines: [{ who: "doyun", text: "네 각이 다 같은 게 아니라면, 기울여도 늘 같은 각은 어디와 어디일까?" }],
      },
    ],
    md: `아래는 **두 쌍의 대변이 각각 평행한 사각형**, 곧 평행사변형이에요. 꼭짓점을 끌어 이리저리 기울여 보며, 모양이 바뀌어도 변하지 않는 것을 찾아보세요.`,
    widget: { widget: "ParallelogramQuadExplorer", params: { mode: "para", show: ["sides", "angles"], lock: ["diagonals"] } },
  },

  steps: [
    {
      id: "sides-angles",
      title: "대변의 길이와 대각의 크기",
      blocks: [
        {
          type: "text",
          md: `사각형 ABCD를 기호로 $\\square ABCD$라고 써요. 서로 마주 보는 변을 **대변**, 마주 보는 각을 **대각**이라고 해요. 평행사변형은 $\\overline{AB} \\parallel \\overline{DC}$, $\\overline{AD} \\parallel \\overline{BC}$인 사각형이에요.

꼭짓점을 옮기며 네 변의 길이와 네 각의 크기를 보세요.`,
        },
        {
          type: "widget",
          widget: "ParallelogramQuadExplorer",
          params: { mode: "para", A: [-1, 2], B: [-3, -2], C: [2, -2], show: ["sides", "angles"], lock: ["diagonals"] },
          caption: "어느 변끼리 길이가 같고, 어느 각끼리 크기가 같나요? 이웃한 두 각을 더하면 얼마인가요?",
        },
        { type: "anim", anim: "M2ParallelogramHalfTurn", caption: "대각선 AC로 나눈 두 삼각형 가운데 하나를 반 바퀴 돌리면 무엇끼리 포개지는지 보세요." },
        {
          type: "check",
          key: "sides-angles.3",
          question: {
            kind: "numeric",
            prompt: "평행사변형 ABCD에서 $\\angle A = 110^\\circ$예요. $\\angle B$는 몇 도일까요?",
            answer: 70,
            unit: "°",
            hints: ["$\\angle A$와 $\\angle B$는 대각이 아니라 이웃한 각이에요.", "$\\overline{AD} \\parallel \\overline{BC}$일 때 이웃한 두 각을 더하면 얼마였나요?"],
            explain: "대각의 크기가 같으니 $\\angle A = \\angle C$, $\\angle B = \\angle D$이고 네 각의 합이 $360^\\circ$예요. 그래서 $\\angle A + \\angle B = 180^\\circ$, $\\angle B = 180^\\circ - 110^\\circ = 70^\\circ$예요.",
          },
        },
        {
          type: "text",
          md: `그림에서 두 삼각형이 꼭 포개진 까닭은 대각선 하나로 설명돼요. 대각선 AC를 그으면 $\\triangle ABC$와 $\\triangle CDA$에서

- $\\angle BAC = \\angle DCA$ ($\\overline{AB} \\parallel \\overline{DC}$의 엇각)
- $\\angle BCA = \\angle DAC$ ($\\overline{AD} \\parallel \\overline{BC}$의 엇각)
- $\\overline{AC}$는 공통

이므로 ASA 합동이에요. 그래서 $\\overline{AB} = \\overline{CD}$, $\\overline{BC} = \\overline{DA}$이고 $\\angle B = \\angle D$예요.`,
        },
        {
          type: "callout",
          tone: "idea",
          title: "평행사변형의 성질 ①, ②",
          md: "평행사변형은 **두 쌍의 대변의 길이가 각각 같고, 두 쌍의 대각의 크기가 각각 같아요.** 이웃한 두 각의 크기의 합은 $180^\\circ$예요.",
        },
      ],
    },
    {
      id: "diagonals",
      title: "두 대각선은 서로를 이등분해요",
      blocks: [
        {
          type: "text",
          md: "두 대각선이 만나는 점을 O라고 해요. O에서 네 꼭짓점까지의 길이를 비교해 보세요. 평행사변형을 아무리 기울여도 변하지 않는 관계가 있어요.",
        },
        {
          type: "widget",
          widget: "ParallelogramQuadExplorer",
          params: { mode: "para", show: ["diagonals"], lock: ["diagonals"] },
          caption: "OA와 OC, OB와 OD를 비교해 보세요. OA와 OB도 같은가요?",
        },
        {
          type: "text",
          md: "$\\triangle OAB$와 $\\triangle OCD$에서 $\\overline{AB} = \\overline{CD}$이고, 그 양 끝각은 평행선의 엇각이라 각각 같아요. ASA 합동이므로 $\\overline{OA} = \\overline{OC}$, $\\overline{OB} = \\overline{OD}$예요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "평행사변형 ABCD의 두 대각선이 점 O에서 만나요. $\\overline{AC} = 10\\text{ cm}$, $\\overline{BD} = 14\\text{ cm}$일 때 $\\overline{OA} + \\overline{OB}$는 몇 cm일까요?",
            answer: 12,
            unit: "cm",
            hints: ["O는 두 대각선 각각의 중점이에요."],
            explain: "$\\overline{OA} = 10 \\div 2 = 5$, $\\overline{OB} = 14 \\div 2 = 7$이므로 합은 12 cm예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          title: "두 대각선의 길이가 같다는 뜻이 아니에요",
          md: "'서로를 이등분한다'는 각 대각선이 **반으로 나뉜다**는 뜻이에요. $\\overline{OA} = \\overline{OC}$이고 $\\overline{OB} = \\overline{OD}$이지만, $\\overline{OA}$와 $\\overline{OB}$는 보통 달라요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "평행사변형의 성질 ③",
          md: "평행사변형의 **두 대각선은 서로를 이등분해요.**",
        },
      ],
    },
    {
      id: "conditions",
      title: "평행사변형이 되는 조건",
      blocks: [
        {
          type: "text",
          md: "이번에는 거꾸로예요. 네 꼭짓점을 마음대로 옮길 수 있는 사각형에서, 어떤 조건이 맞으면 평행사변형이 될까요? 아래 점검표의 다섯 줄이 켜지고 꺼지는 것을 지켜보세요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "꼭짓점 D만 옮겨서 $\\square ABCD$를 평행사변형으로 만들어 보세요. 그 순간 점검표는 어떻게 되나요?",
            widget: "ParallelogramQuadExplorer",
            params: { mode: "free", A: [-2, 2], B: [-4, -2], C: [2, -2], D: [3, 0.5], show: ["conditions"], lock: ["A", "B", "C"] },
            goal: (s) => !!quad(s)?.isPara,
            hints: ["변 AD가 변 BC와 평행하려면 D의 높이는 A와 같아야 해요.", "B에서 C까지 오른쪽으로 6칸이에요. A에서 D까지도 똑같이 가 보세요."],
            explain: "D가 (4, 2)에 오면 평행사변형이 되고, 그 순간 다섯 줄이 **한꺼번에** 켜져요. 다섯 조건 가운데 하나만 확인해도 나머지가 모두 따라온다는 뜻이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "평행사변형이 되는 조건",
          md: `다음 중 어느 하나를 만족하는 사각형은 평행사변형이에요.

- 두 쌍의 대변이 각각 평행해요(뜻).
- 두 쌍의 대변의 길이가 각각 같아요.
- 두 쌍의 대각의 크기가 각각 같아요.
- 두 대각선이 서로를 이등분해요.
- 한 쌍의 대변이 평행하고 그 길이가 같아요.`,
        },
      ],
    },
    {
      id: "not-enough",
      title: "비슷하지만 안 되는 조건",
      blocks: [
        {
          type: "text",
          md: "마지막 조건은 **같은** 한 쌍의 대변이 평행하면서 길이도 같아야 해요. 평행한 쌍과 길이가 같은 쌍이 서로 다르면 어떻게 될까요? 직접 만들어 확인해 보세요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "**한 쌍의 대변은 평행하고, 다른 한 쌍의 대변은 길이가 같은데** 평행사변형은 아닌 사각형을 만들어 보세요.",
            widget: "ParallelogramQuadExplorer",
            params: { mode: "free", A: [-2, 2], B: [-4, -2], C: [2, -2], D: [4, 2], show: ["sides", "conditions"], lock: ["diagonals"] },
            goal: (s) => {
              const t = quad(s);
              return !!t && !t.isPara && ((t.par[0] && !t.par[1] && t.eq[1]) || (t.par[1] && !t.par[0] && t.eq[0]));
            },
            hints: ["변 AD와 변 BC는 평행하게 둔 채로 꼭짓점 하나만 옆으로 옮겨 보세요.", "좌우가 대칭인 사다리꼴을 떠올려 보세요. 양쪽 비스듬한 변의 길이가 같아요."],
            explain: "예를 들어 D를 (0, 2)로 옮기면 $\\overline{AD} \\parallel \\overline{BC}$이고 $\\overline{AB} = \\overline{DC}$이지만, 좌우 대칭인 사다리꼴이 될 뿐 평행사변형은 아니에요.",
          },
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$\\square ABCD$가 **항상** 평행사변형이 되는 조건은 무엇일까요?",
            choices: [
              "$\\overline{AD} \\parallel \\overline{BC}$, $\\overline{AB} = \\overline{DC}$",
              "$\\overline{AD} \\parallel \\overline{BC}$, $\\overline{AD} = \\overline{BC}$",
              "$\\overline{AB} = \\overline{BC}$, $\\overline{CD} = \\overline{DA}$",
              "$\\angle A = \\angle B$, $\\angle C = \\angle D$",
            ],
            answer: 1,
            hints: ["평행한 변과 길이가 같은 변이 같은 쌍인지 보세요.", "셋째와 넷째 보기는 '대변', '대각'끼리 비교한 것인지 확인해 보세요."],
            explain: "둘째 보기는 한 쌍의 대변 AD, BC가 평행하고 길이도 같아요. 첫째는 평행한 쌍과 길이가 같은 쌍이 달라요. 셋째는 대변이 아니라 이웃한 변끼리 같고(연 모양일 수 있어요), 넷째는 대각이 아니라 이웃한 각끼리 같아요(좌우 대칭인 사다리꼴일 수 있어요).",
          },
        },
        {
          type: "callout",
          tone: "warn",
          title: "'한 쌍'은 같은 쌍이에요",
          md: "'한 쌍의 대변이 평행하고 **그** 길이가 같다'에서 '그'를 놓치면 안 돼요. 평행한 변과 길이가 같은 변이 서로 다른 쌍이면 좌우 대칭인 사다리꼴이 될 수 있어요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-diagonal",
      question: "평행사변형의 성질을 증명할 때 왜 대각선을 그어요?",
      answer: [
        {
          type: "text",
          md: "우리가 가진 증명 도구는 삼각형의 합동이에요. 사각형에는 그대로 쓸 수 없으니 대각선을 그어 **삼각형 두 개**로 나눠요. 그러면 평행선이 만드는 엇각이 삼각형의 각이 되고, 대각선은 두 삼각형의 공통인 변이 돼요.",
        },
      ],
      children: [
        {
          id: "why-alternate-angles",
          question: "평행하면 엇각의 크기가 왜 같았죠?",
          answer: [
            {
              type: "text",
              md: "평행한 두 직선이 다른 한 직선과 만날 때 동위각의 크기가 같고, 맞꼭지각의 크기도 같아서 엇각의 크기가 같아요. 대각선이 바로 평행한 두 변을 가로지르는 그 직선이에요.",
            },
            { type: "widget", widget: "ParallelTransversal", params: { l: 0, m: 0, n: 60, select: "c", show: "alternate" }, caption: "두 직선이 평행할 때 엇각을 비교해 보세요." },
          ],
          leadsTo: "m1-parallel-lines",
        },
      ],
    },
    {
      id: "why-equal-sides-parallel",
      question: "대변의 길이만 같게 했는데 왜 저절로 평행해져요?",
      answer: [
        {
          type: "text",
          md: "$\\overline{AB} = \\overline{CD}$, $\\overline{BC} = \\overline{DA}$인 사각형에 대각선 AC를 그으면 $\\triangle ABC$와 $\\triangle CDA$는 세 변의 길이가 각각 같아 SSS 합동이에요. 그러면 $\\angle BAC = \\angle DCA$이고, 이 둘은 엇각이에요. 엇각의 크기가 같으니 $\\overline{AB} \\parallel \\overline{DC}$예요. 같은 방법으로 $\\overline{AD} \\parallel \\overline{BC}$도 나와요.",
        },
      ],
      children: [
        {
          id: "why-alternate-then-parallel",
          question: "엇각의 크기가 같으면 평행하다는 것도 배웠나요?",
          answer: [
            {
              type: "text",
              md: "네. 평행선의 성질은 거꾸로도 성립해요. 두 직선이 한 직선과 만날 때 동위각이나 엇각의 크기가 같으면 그 두 직선은 평행해요.",
            },
          ],
          leadsTo: "m1-parallel-lines",
        },
      ],
    },
    {
      id: "why-same-pair",
      question: "한 쌍은 평행하고 다른 한 쌍은 길이가 같은 것, 이건 왜 안 돼요?",
      answer: [
        {
          type: "text",
          md: "같은 쌍일 때를 먼저 볼게요. $\\overline{AD} \\parallel \\overline{BC}$, $\\overline{AD} = \\overline{BC}$이면 대각선 AC에 대하여 $\\overline{AD} = \\overline{CB}$, $\\angle DAC = \\angle BCA$(엇각), $\\overline{AC}$는 공통이에요. 각이 두 변 사이에 **끼어 있어서** SAS 합동이 돼요.\n\n다른 쌍일 때, 곧 $\\overline{AD} \\parallel \\overline{BC}$, $\\overline{AB} = \\overline{DC}$이면 같은 것은 $\\overline{AB} = \\overline{CD}$, $\\overline{AC}$ 공통, $\\angle DAC = \\angle BCA$예요. 각이 끼어 있지 않아요.",
        },
      ],
      children: [
        {
          id: "why-ssa-again",
          question: "각이 끼어 있지 않으면 왜 문제예요?",
          answer: [
            {
              type: "text",
              md: "두 변과 끼이지 않은 각이 같을 때는 삼각형이 두 가지로 생길 수 있어서 합동이라고 할 수 없어요. 그 '두 가지' 가운데 하나가 평행사변형이고, 다른 하나가 좌우 대칭인 사다리꼴이에요.",
            },
          ],
          leadsTo: "m1-triangle-congruence",
        },
      ],
    },
    {
      id: "why-stays-parallel",
      question: "차단기나 건조대는 기울어져도 왜 계속 평행해요?",
      answer: [
        {
          type: "text",
          md: "막대는 휘거나 늘어나지 않으니 기울어져도 네 변의 **길이**는 그대로예요. 마주 보는 막대끼리 길이가 같게 만들었으니, 어떤 각도에서든 '두 쌍의 대변의 길이가 각각 같은 사각형'이에요. 그러면 언제나 평행사변형이고, 마주 보는 막대는 늘 평행해요.",
        },
      ],
      children: [
        {
          id: "why-quadrilateral-wobbles",
          question: "삼각형 틀은 안 움직이는데 사각형 틀은 왜 기울어져요?",
          answer: [
            {
              type: "text",
              md: "세 변의 길이가 정해지면 삼각형은 하나로 정해져요(SSS). 하지만 네 변의 길이가 정해져도 사각형은 하나로 정해지지 않아서 각이 자유롭게 변해요. 움직여야 하는 차단기에는 이 성질이 딱 맞고, 움직이면 안 되는 책장에는 대각선 막대를 덧대 삼각형으로 만들어요.",
            },
          ],
          leadsTo: "m1-triangle-congruence",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "neighbor-angle",
      title: "이웃한 각",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "평행사변형 ABCD에서 $\\angle A = 65^\\circ$예요. $\\angle D$는 몇 도일까요?",
        answer: 115,
        unit: "°",
        hints: ["$\\angle A$와 $\\angle D$는 이웃한 각이에요."],
        explain: "평행사변형에서 이웃한 두 각의 크기의 합은 $180^\\circ$이므로 $\\angle D = 180^\\circ - 65^\\circ = 115^\\circ$예요.",
      },
    },
    {
      id: "perimeter",
      title: "둘레의 길이",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "평행사변형 ABCD에서 $\\overline{AB} = 5\\text{ cm}$, $\\overline{BC} = 8\\text{ cm}$예요. 둘레의 길이는 몇 cm일까요?",
        answer: 26,
        unit: "cm",
        hints: ["대변의 길이는 서로 같아요."],
        explain: "$\\overline{CD} = \\overline{AB} = 5$, $\\overline{DA} = \\overline{BC} = 8$이므로 둘레는 $2 \\times (5 + 8) = 26\\text{ (cm)}$예요.",
      },
    },
    {
      id: "diagonal-triangle",
      title: "대각선이 만든 삼각형",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "평행사변형 ABCD의 두 대각선이 점 O에서 만나요. $\\overline{AC} = 12\\text{ cm}$, $\\overline{BD} = 16\\text{ cm}$, $\\overline{AB} = 9\\text{ cm}$일 때 $\\triangle OAB$의 둘레의 길이는 몇 cm일까요?",
        figure: {
          anim: "M2FigDiagonalTriangle",
          alt: "왼쪽 위부터 시계 반대 방향으로 A, B, C, D인 평행사변형이에요. 두 대각선 AC와 BD가 점 O에서 만나요. 왼쪽 변 AB는 9 cm, 대각선 AC는 12 cm, 대각선 BD는 16 cm예요. 삼각형 OAB가 칠해져 있고 물음표가 표시돼 있어요.",
        },
        answer: 23,
        unit: "cm",
        hints: ["$\\overline{OA}$와 $\\overline{OB}$는 각각 어느 대각선의 절반인가요?"],
        explain: "$\\overline{OA} = 12 \\div 2 = 6$, $\\overline{OB} = 16 \\div 2 = 8$이므로 둘레는 $6 + 8 + 9 = 23\\text{ (cm)}$예요.",
      },
    },
    {
      id: "fourth-vertex",
      title: "네 번째 꼭짓점",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "세 꼭짓점 A, B, C는 고정되어 있어요. 꼭짓점 D를 옮겨 $\\square ABCD$를 평행사변형으로 만들어 보세요.",
        widget: "ParallelogramQuadExplorer",
        params: { mode: "free", A: [-1, 3], B: [-4, -1], C: [1, -2], D: [3, 0], show: ["sides"], lock: ["A", "B", "C"] },
        goal: (s) => !!quad(s)?.isPara,
        hints: ["변 AD는 변 BC와 평행하고 길이도 같아야 해요.", "B에서 C로 갈 때 오른쪽으로 5칸, 아래로 1칸 가요. A에서 똑같이 가 보세요."],
        explain: "B에서 C까지는 오른쪽으로 5칸, 아래로 1칸이에요. A(−1, 3)에서 똑같이 가면 D는 (4, 2)예요. 그러면 변 AD와 변 BC가 평행하고 길이가 같아서 평행사변형이 돼요.",
      },
    },
    {
      id: "not-a-condition",
      title: "조건이 아닌 것",
      level: 2,
      question: {
        kind: "choice",
        prompt: "$\\square ABCD$의 두 대각선이 만나는 점을 O라고 할 때, 평행사변형이 되는 조건이 **아닌** 것은 무엇일까요?",
        choices: [
          "$\\overline{AB} = \\overline{DC}$, $\\overline{AD} = \\overline{BC}$",
          "$\\overline{OA} = \\overline{OC}$, $\\overline{OB} = \\overline{OD}$",
          "$\\overline{OA} = \\overline{OB}$, $\\overline{OC} = \\overline{OD}$",
          "$\\angle A = \\angle C$, $\\angle B = \\angle D$",
        ],
        answer: 2,
        hints: ["'두 대각선이 서로를 이등분한다'를 기호로 쓰면 어떻게 되나요?"],
        explain: "두 대각선이 서로를 이등분한다는 것은 $\\overline{OA} = \\overline{OC}$, $\\overline{OB} = \\overline{OD}$예요. 셋째 보기처럼 $\\overline{OA} = \\overline{OB}$, $\\overline{OC} = \\overline{OD}$이면 좌우 대칭인 사다리꼴일 수 있어서 평행사변형이라고 할 수 없어요.",
      },
    },
    {
      id: "angle-bisector",
      title: "각의 이등분선이 지나가면",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "평행사변형 ABCD에서 $\\overline{AB} = 6\\text{ cm}$, $\\overline{AD} = 9\\text{ cm}$예요. $\\angle A$의 이등분선이 변 BC와 만나는 점을 E라고 할 때, $\\overline{EC}$의 길이는 몇 cm일까요?",
        figure: {
          anim: "M2FigParallelogramBisector",
          alt: "왼쪽 위부터 시계 반대 방향으로 A, B, C, D인 평행사변형이에요. 왼쪽 변 AB는 6 cm, 위쪽 변 AD는 9 cm예요. 꼭짓점 A에서 각 A를 똑같이 둘로 나누는 선분이 아래쪽 변 BC 위의 점 E까지 그어져 있고, 선분 EC에 물음표가 표시돼 있어요.",
        },
        answer: 3,
        unit: "cm",
        hints: [
          "$\\overline{AD} \\parallel \\overline{BC}$이므로 $\\angle DAE$와 크기가 같은 엇각이 있어요.",
          "$\\triangle ABE$에서 크기가 같은 두 각을 찾으면 어떤 삼각형인지 알 수 있어요.",
        ],
        explain: "$\\overline{AD} \\parallel \\overline{BC}$이므로 $\\angle AEB = \\angle DAE$(엇각)이고, 이등분선이라 $\\angle DAE = \\angle BAE$예요. 그래서 $\\triangle ABE$는 $\\angle BAE = \\angle BEA$인 이등변삼각형이고 $\\overline{BE} = \\overline{AB} = 6$이에요. $\\overline{BC} = \\overline{AD} = 9$이므로 $\\overline{EC} = 9 - 6 = 3\\text{ (cm)}$예요.",
      },
    },
  ],

  outro: [
    {
      scene: "street",
      actors: [{ who: "minseo", mood: "surprised", pose: "think" }],
      prop: { anim: "M2ParallelogramHalfTurn" },
      lines: [{ who: "minseo", text: "네 각이 다 같은 게 아니었네. 반\u00a0바퀴 돌리니 마주 보는 각끼리 겹쳐!" }],
    },
    {
      scene: "street",
      actors: [{ who: "harin", mood: "happy" }, { who: "doyun", mood: "proud", pose: "point" }],
      lines: [
        { who: "harin", text: "뾰족한 각은 맞은편의 뾰족한 각이랑 짝이었구나." },
        { who: "doyun", text: "막대 길이도 마주 보는 것끼리 같아. 기울여도 이건 그대로야!" },
      ],
    },
  ],
  summary: {
    picture: { anim: "M2ParallelogramHalfTurn" },
    line: "평행사변형은 대변의 길이, 대각의 크기가 각각 같고 두 대각선은 서로를 이등분해요.",
  },
};

export default lesson;
