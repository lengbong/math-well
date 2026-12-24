/**
 * 두 점 사이의 거리(고1 공통수학2, 평면좌표).
 * 레슨 내내 쓰는 그림: 두 점 사이에 그린 "계단" — 주황 가로, 보라 세로, 초록 빗변(= 거리).
 * 거리는 늘 이 계단의 지름길이고, 피타고라스 정리(중2)가 그 길이를 알려 준다.
 * 위젯: CoordLineDistance(pair: 두 점 끌기 + 세 변 위 정사각형 / axisPoint: x축 위 점 P로 같은 거리 찾기)
 */
import type { Lesson } from "@/content/types";
import type { CoordLineDistanceState } from "@/widgets/CoordLineDistance";

const st = (s: unknown): CoordLineDistanceState | null => (s && typeof s === "object" && "mode" in s ? (s as CoordLineDistanceState) : null);

const lesson: Lesson = {
  conceptId: "h1-distance-points",

  hook: {
    title: "걸어가는 길과 드론의 길",
    comic: [
      {
        scene: "street",
        narration: "바둑판처럼 길이 난 동네",
        actors: [{ who: "minseo", mood: "neutral", pose: "point" }, { who: "doyun", mood: "happy" }],
        prop: { item: "map", label: "가로 4칸 · 세로 3칸" },
        lines: [
          { who: "minseo", text: "우리 집에서 학교까지는 가로 4칸, 세로 3칸을 걸어." },
          { who: "doyun", text: "그럼 내 드론을 띄워 보자. 학교까지 곧장 날아가!" },
        ],
      },
      {
        scene: "street",
        actors: [{ who: "doyun", mood: "neutral", pose: "point" }, { who: "minseo", mood: "thinking" }],
        prop: { item: "phone", label: "드론 조종" },
        lines: [
          { who: "doyun", text: "옆으로 4칸, 위로 3칸 가는 건 똑같으니까 드론도 7칸 나는 거지." },
          { who: "minseo", text: "모퉁이를 한\u00a0번도 안 도는데 7칸일까?" },
        ],
      },
      {
        scene: "street",
        actors: [{ who: "doyun", mood: "thinking", pose: "think" }, { who: "pago", mood: "neutral" }],
        lines: [{ who: "pago", text: "곧장 날아간 거리는 4와\u00a03으로 어떻게 구할까요?" }],
      },
    ],
    md: "아래 그림에서 집은 A, 학교는 B, **초록 선**이 드론의 길이에요. 두 점을 끌어 계단의 모양을 바꿔 보며 초록 선의 길이를 짐작해 보세요.",
    widget: { widget: "CoordLineDistance", params: { A: [1, 1], B: [5, 4], formula: false } },
  },

  steps: [
    {
      id: "same-row",
      title: "같은 줄 위의 두 점: 칸 세기",
      blocks: [
        {
          type: "widget",
          widget: "CoordLineDistance",
          params: { A: [-1, 2], B: [5, 2], view: [-3, 7, -2, 5] },
          caption: "B를 A와 같은 높이에서 좌우로 옮겨 보세요. 초록 선의 길이는 몇 칸인가요?",
        },
        {
          type: "text",
          md: `두 점이 **같은 가로줄**에 있으면 거리는 그냥 칸 수예요. 칸 수는 큰 $x$좌표에서 작은 $x$좌표를 빼면 나와요. 위 그림에서 $5 - (-1) = 6$칸이에요.

빼는 순서를 거꾸로 하면 $-6$이 나와요. 거리는 음수가 될 수 없으니 **절댓값**, 곧 부호를 떼고 크기만 본 수 $|x_2 - x_1|$로 써요. 같은 세로줄이면 $|y_2 - y_1|$이에요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "두 점 A$(-2, 3)$, B$(4, 3)$ 사이의 거리는 얼마일까요?",
            answer: 6,
            hints: ["두 점의 $y$좌표가 같아요. 같은 가로줄 위에 있어요.", "$-2$에서 $4$까지 수직선에서 몇 칸인지 세어 봐요."],
            explain: "같은 가로줄이니 가로 칸만 세면 돼요. $|4 - (-2)| = 6$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "같은 가로줄의 두 점: 거리 $= |x_2 - x_1|$ (주황 가로 칸 수)\n같은 세로줄의 두 점: 거리 $= |y_2 - y_1|$ (보라 세로 칸 수)",
        },
      ],
    },
    {
      id: "stairs",
      title: "비스듬한 두 점: 계단의 지름길",
      blocks: [
        {
          type: "widget",
          widget: "CoordLineDistance",
          params: { A: [1, 1], B: [5, 4], view: [-3, 9, -4, 9] },
          caption: "'세 변 위에 정사각형 그리기'를 켜 보세요. 주황과 보라 정사각형의 넓이를 더하면 무엇과 같아지나요?",
        },
        {
          type: "text",
          md: `두 점이 비스듬하면 가로(주황)와 세로(보라)로 **계단**을 그려요. 그러면 초록 선을 빗변으로 하는 **직각삼각형**이 생겨요.

중2에서 배운 **피타고라스 정리**가 여기서 일해요. 직각을 낀 두 변 위의 정사각형 넓이를 더하면 빗변 위의 정사각형 넓이가 돼요. 그림에서 $16 + 9 = 25$이고, 넓이가 25인 정사각형의 한 변은 5예요. 드론은 **5칸**을 날아요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "두 점 A$(1, -1)$, B$(6, 11)$ 사이의 거리는 얼마일까요?",
            answer: 13,
            hints: ["가로 칸 수와 세로 칸 수를 먼저 세어요. 가로는 $6 - 1$, 세로는 $11 - (-1)$이에요.", "가로², 세로²을 더한 값은 어떤 수의 제곱인가요?"],
            explain: "가로 $5$칸, 세로 $12$칸이에요. $5^2 + 12^2 = 25 + 144 = 169 = 13^2$이므로 거리는 $13$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "(거리)$^2$ = (가로 칸)$^2$ + (세로 칸)$^2$\n초록 정사각형 = 주황 정사각형 + 보라 정사각형",
        },
      ],
    },
    {
      id: "formula",
      title: "그림에 이름 붙이기: 거리 공식",
      blocks: [
        {
          type: "widget",
          widget: "CoordLineDistance",
          params: { A: [-3, 2], B: [2, -1], view: [-5, 5, -4, 5] },
          caption: "음수 좌표에서도 계단을 그려 보세요. 값 표시줄의 식에 좌표가 어떻게 들어가나요?",
        },
        {
          type: "anim",
          anim: "H1DistanceStairs",
          caption: "계단의 가로·세로를 축으로 옮기면 칸 수가 어떻게 읽히는지 보세요.",
        },
        {
          type: "check",
          key: "formula.see",
          question: {
            kind: "choice",
            prompt: "두 점 C$(-1, 4)$, D$(5, 2)$ 사이에도 그림처럼 계단을 그렸어요. 두 점 사이의 거리를 나타낸 식은 무엇일까요?",
            choices: ["$\\sqrt{4^2 + 2^2}$", "$6 + 2$", "$\\sqrt{6^2 + 2^2}$", "$\\sqrt{6^2 + 6^2}$"],
            answer: 2,
            hints: ["가로를 $x$축으로 내려요. $-1$부터 $5$까지는 몇 칸인가요?", "세로를 $y$축으로 옮기면 $2$부터 $4$까지예요. 거리는 이 계단의 빗변이에요."],
            explain: "가로는 $5 - (-1) = 6$칸, 세로는 $2$부터 $4$까지 $2$칸이에요. 거리는 계단의 빗변이라 $\\sqrt{6^2 + 2^2}$이에요. $6 + 2$는 계단을 따라 걸은 길이예요.",
          },
        },
        {
          type: "text",
          md: `이제 그림의 각 부분에 기호로 이름을 붙여요. 두 점을 A$(x_1, y_1)$, B$(x_2, y_2)$라 하면

- 주황 가로 칸 수 $= x_2 - x_1$
- 보라 세로 칸 수 $= y_2 - y_1$

제곱하면 음수도 양수가 되니, 절댓값을 쓰지 않아도 돼요.`,
        },
        { type: "math", tex: "\\overline{AB} = \\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}" },
        {
          type: "text",
          md: "특히 원점 O와 점 P$(x, y)$ 사이의 거리는 계단이 원점에서 시작하니 $\\overline{OP} = \\sqrt{x^2 + y^2}$이에요.",
        },
        {
          type: "check",
          key: "formula.4",
          question: {
            kind: "choice",
            prompt: "두 점 A$(-2, 1)$, B$(1, -3)$ 사이의 거리는 무엇일까요?",
            choices: ["$5$", "$7$", "$\\sqrt{7}$", "$\\sqrt{5}$"],
            answer: 0,
            hints: ["가로 칸은 $1 - (-2)$, 세로 칸은 $-3 - 1$이에요.", "$3^2 + (-4)^2$을 계산해요."],
            explain: "$\\sqrt{(1 - (-2))^2 + (-3 - 1)^2} = \\sqrt{9 + 16} = \\sqrt{25} = 5$예요. 세로 칸이 $-4$로 나와도 제곱하면 $16$이에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          title: "제곱근과 제곱",
          md: `- **제곱근을 쪼개기**: $\\sqrt{9 + 16}$은 $\\sqrt{9} + \\sqrt{16} = 7$이 아니에요. 그건 걸어가는 길(가로 + 세로)이에요. 먼저 더하고 나중에 제곱근을 씌워요.
- **좌표를 따로 제곱하기**: $(x_2 - x_1)^2$ 대신 $x_2^2 - x_1^2$으로 계산하면 안 돼요. **빼서 칸 수를 먼저** 구하고 제곱해요.`,
        },
      ],
    },
    {
      id: "equidistant",
      title: "두 점에서 같은 거리에 있는 점",
      blocks: [
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "x축 위에 놀이터 P를 지어요. 두 집 A, B에서 **똑같이 멀어야** 해요. 청록 선이 PA, 분홍 선이 PB예요. P를 옮겨 **PA = PB**가 되게 해 보세요.",
            widget: "CoordLineDistance",
            params: { mode: "axisPoint", A: [1, 3], B: [5, 1], p: 0, view: [-2, 7, -2, 5] },
            goal: (s) => {
              const t = st(s);
              return !!t && t.mode === "axisPoint" && t.equal;
            },
            hints: ["값 표시줄의 $\\overline{PA}^2$과 $\\overline{PB}^2$을 비교해요. 큰 쪽에서 멀어지게 P를 옮겨요.", "두 제곱이 같으면 거리도 같아요. 제곱근을 계산할 필요가 없어요."],
            explain: "P$(2, 0)$에서 $\\overline{PA}^2 = (1-2)^2 + 3^2 = 10$, $\\overline{PB}^2 = (5-2)^2 + 1^2 = 10$으로 같아요.",
          },
        },
        {
          type: "text",
          md: `옅은 점선은 PA, PB 각각의 가로·세로 계단이에요. 그래서 값 표시줄의 $\\overline{PA}^2$, $\\overline{PB}^2$은 계단의 (가로)$^2$ + (세로)$^2$이에요.

그림 없이 식으로도 찾을 수 있어요. P$(a, 0)$이라 하고 두 거리의 **제곱**을 같게 놓아요.

$(a - 1)^2 + 3^2 = (a - 5)^2 + 1^2$

펼치면 $a^2 - 2a + 10 = a^2 - 10a + 26$이에요. 양쪽의 $a^2$이 지워져서 $8a = 16$, $a = 2$예요. 그림에서 찾은 자리와 같아요.`,
        },
        {
          type: "callout",
          tone: "idea",
          md: "거리가 같은지 볼 때는 **거리의 제곱**끼리 비교해요. 제곱근이 사라져 계산이 훨씬 쉬워요.",
        },
      ],
    },
    {
      id: "triangle-shape",
      title: "거리로 삼각형의 모양 알아보기",
      blocks: [
        {
          type: "widget",
          widget: "CoordLineDistance",
          params: { A: [-1, 1], B: [3, 3], view: [-3, 5, -1, 6] },
          caption: "AB를 잰 다음, B를 (1, 5)로 옮겨 AC도 재 보세요. 두 길이를 비교해 보세요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "세 점 A$(-1, 1)$, B$(3, 3)$, C$(1, 5)$를 꼭짓점으로 하는 삼각형은 어떤 삼각형일까요?",
            choices: ["정삼각형", "$\\overline{AB} = \\overline{AC}$인 이등변삼각형", "$\\angle C = 90^\\circ$인 직각삼각형", "세 변의 길이가 모두 다른 삼각형"],
            answer: 1,
            hints: ["세 변의 길이의 **제곱**을 모두 구해 봐요.", "$\\overline{AB}^2 = 4^2 + 2^2$, $\\overline{BC}^2 = 2^2 + 2^2$, $\\overline{AC}^2 = 2^2 + 4^2$이에요."],
            explain: "$\\overline{AB}^2 = 20$, $\\overline{BC}^2 = 8$, $\\overline{AC}^2 = 20$이에요. $\\overline{AB} = \\overline{AC}$라서 이등변삼각형이에요. $20 + 8 \\neq 20$이니 직각삼각형은 아니에요.",
          },
        },
        {
          type: "callout",
          tone: "story",
          title: "게임 속 사거리",
          md: "게임에서 적이 공격 범위 안에 있는지 판단할 때도 두 점 사이의 거리를 써요. 이때 컴퓨터는 제곱근을 계산하지 않고 **거리의 제곱**과 (범위)$^2$을 비교하는 경우가 많아요. 계산이 빠르고 결과는 같으니까요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-not-add",
      question: "왜 가로 칸과 세로 칸을 그냥 더하면 안 돼요?",
      answer: [
        {
          type: "text",
          md: "가로 + 세로는 길을 따라 **걸어간 거리**예요. 초록 선은 그 계단을 가로지르는 지름길이라 더 짧아요. 삼각형에서 한 변은 늘 나머지 두 변의 합보다 짧아요. 그래서 4 + 3 = 7이 아니라 5가 나와요.",
        },
      ],
      children: [
        {
          id: "why-squares",
          question: "그럼 왜 하필 제곱해서 더해요?",
          answer: [
            {
              type: "text",
              md: "길이끼리는 깔끔한 덧셈 관계가 없지만, 세 변 위에 그린 **정사각형의 넓이**끼리는 있어요. 주황 정사각형 + 보라 정사각형 = 초록 정사각형. 넓이가 (한 변)$^2$이라서 제곱이 나와요. 이것이 피타고라스 정리예요.",
            },
          ],
          leadsTo: "m2-pythagorean",
        },
      ],
    },
    {
      id: "why-no-abs",
      question: "공식에는 왜 절댓값이 없어요? 빼서 음수가 나오면요?",
      answer: [
        {
          type: "text",
          md: "어차피 제곱하기 때문이에요. $(-4)^2 = 16$이고 $4^2 = 16$이에요. 칸 수가 음수로 나와도 제곱하면 양수가 되니, 절댓값을 따로 쓸 필요가 없어요.",
        },
      ],
      children: [
        {
          id: "why-neg-times-neg",
          question: "음수 곱하기 음수는 왜 양수예요?",
          answer: [
            {
              type: "text",
              md: "음수를 곱하는 것은 수직선에서 '반대 방향으로 뒤집기'와 같아요. 한 번 뒤집으면 음수, 두 번 뒤집으면 다시 제자리 방향이라 양수예요.",
            },
          ],
          leadsTo: "m1-integer-mul-div",
        },
      ],
    },
    {
      id: "why-order",
      question: "x₂ − x₁와 x₁ − x₂ 중 어느 쪽으로 빼야 해요?",
      answer: [
        {
          type: "text",
          md: "어느 쪽이든 괜찮아요. 두 값은 크기가 같고 부호만 반대예요. 예를 들어 $5 - 1 = 4$, $1 - 5 = -4$이고, 제곱하면 둘 다 16이에요. 다만 가로와 세로를 같은 점에서 시작해 빼면 헷갈리지 않아요.",
        },
      ],
      children: [
        {
          id: "why-number-line-gap",
          question: "수직선 위 두 수 사이의 거리는 어떻게 구했죠?",
          answer: [
            {
              type: "text",
              md: "두 수의 차의 **절댓값**이에요. $-2$와 $4$ 사이는 $|4 - (-2)| = 6$이에요. 절댓값은 수직선에서 0으로부터의 거리, 곧 부호를 뗀 크기예요.",
            },
          ],
          leadsTo: "m1-absolute-value",
        },
      ],
    },
    {
      id: "why-learn",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "지도 앱이 '직선거리 3.2 km'라고 알려 줄 때, 게임이 적이 사거리 안에 있는지 판단할 때 이 공식을 써요. 수학에서는 바로 다음 단원인 **원의 방정식**이 이 공식에서 나와요. 원은 '중심에서 거리가 똑같은 점들'이니까요.",
        },
      ],
      children: [
        {
          id: "why-coords-not-ruler",
          question: "자로 재면 되지, 왜 좌표로 계산해요?",
          answer: [
            {
              type: "text",
              md: "컴퓨터와 휴대폰은 자를 댈 수 없어요. 대신 위치를 좌표(수 두 개)로 기억해요. 좌표만 있으면 자 없이 **계산만으로** 거리를 구할 수 있어요. 좌표평면은 그림을 수로 바꾸는 도구예요.",
            },
          ],
          leadsTo: "m1-coordinate-plane",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "warmup-345",
      title: "몸풀기: 계단 세기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "두 점 A$(2, 1)$, B$(5, 5)$ 사이의 거리는 얼마일까요?",
        answer: 5,
        hints: ["가로 칸은 $5 - 2$, 세로 칸은 $5 - 1$이에요.", "가로² + 세로²은 어떤 수의 제곱인가요?"],
        explain: "가로 $3$칸, 세로 $4$칸이에요. $\\sqrt{3^2 + 4^2} = \\sqrt{25} = 5$예요.",
      },
    },
    {
      id: "from-origin",
      title: "몸풀기: 원점에서",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "원점 O와 점 P$(-6, 8)$ 사이의 거리는 얼마일까요?",
        answer: 10,
        hints: ["원점에서 시작하는 계단이에요. 가로 $6$칸, 세로 $8$칸이에요.", "$6^2 + 8^2$을 계산해요."],
        explain: "$\\overline{OP} = \\sqrt{(-6)^2 + 8^2} = \\sqrt{36 + 64} = \\sqrt{100} = 10$이에요.",
      },
    },
    {
      id: "make-five",
      title: "거리 5인 점 찾기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "점 B를 옮겨 $\\overline{AB} = 5$가 되게 해 보세요. 단, B는 A와 **같은 가로줄이나 세로줄이 아니어야** 해요.",
        widget: "CoordLineDistance",
        params: { A: [1, 1], B: [6, 3], lock: ["A"], squaresToggle: false },
        goal: (s) => {
          const t = st(s);
          return !!t && t.mode === "pair" && t.d2 === 25 && t.dx !== 0 && t.dy !== 0;
        },
        hints: ["가로², 세로²을 더해 $25$가 되는 두 자연수를 찾아요.", "$9 + 16 = 25$예요. 가로와 세로가 각각 몇 칸이면 될까요?"],
        explain: "가로 $4$칸·세로 $3$칸, 또는 가로 $3$칸·세로 $4$칸이면 $\\sqrt{16 + 9} = 5$예요. 예를 들어 B$(5, 4)$나 B$(4, 5)$예요.",
      },
    },
    {
      id: "axis-equal",
      title: "x축 위의 같은 거리",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "x축 위의 점 P$(a, 0)$에서 두 점 A$(-1, 2)$, B$(3, 4)$까지의 거리가 같아요. $a$의 값은 얼마일까요?",
        answer: 5 / 2,
        hints: ["$\\overline{PA}^2 = \\overline{PB}^2$으로 식을 세워요.", "$(a + 1)^2 + 4 = (a - 3)^2 + 16$을 펼치면 $a^2$이 지워져요."],
        explain: "$(a + 1)^2 + 2^2 = (a - 3)^2 + 4^2$에서 $a^2 + 2a + 5 = a^2 - 6a + 25$, $8a = 20$, $a = \\frac{5}{2}$예요.",
      },
    },
    {
      id: "boss-right-angle",
      title: "보스: 직각을 만드는 점",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "세 점 A$(1, 1)$, B$(4, 2)$, C$(a, 5)$를 꼭짓점으로 하는 삼각형이 $\\angle B = 90^\\circ$인 직각삼각형이 되도록 하는 $a$의 값은 얼마일까요?",
        answer: 3,
        hints: ["$\\angle B$가 직각이면 빗변은 B와 마주 보는 변 AC예요.", "$\\overline{AC}^2 = \\overline{AB}^2 + \\overline{BC}^2$으로 식을 세워요. $\\overline{AB}^2 = 10$이에요."],
        explain: "$\\overline{AB}^2 = 3^2 + 1^2 = 10$, $\\overline{BC}^2 = (a - 4)^2 + 9$, $\\overline{AC}^2 = (a - 1)^2 + 16$이에요. $(a - 1)^2 + 16 = 10 + (a - 4)^2 + 9$를 펼치면 $-2a + 17 = -8a + 35$, $6a = 18$, $a = 3$이에요. C$(3, 5)$로 확인하면 $\\overline{BC}^2 = 10$, $\\overline{AC}^2 = 20 = 10 + 10$이에요.",
      },
    },
  ],

  outro: [
    {
      scene: "street",
      actors: [{ who: "doyun", mood: "surprised" }, { who: "minseo", mood: "happy", pose: "point" }],
      prop: { item: "phone", label: "드론의 길 = 빗변" },
      lines: [
        { who: "doyun", text: "7칸은 걸어갈 때 거리였네. 4와\u00a03을 그냥 더하면 안\u00a0됐어." },
        { who: "minseo", text: "드론은 계단의 빗변이니까 $\\sqrt{4^2 + 3^2}$, 피타고라스 정리야." },
      ],
    },
    {
      scene: "street",
      actors: [{ who: "harin", mood: "happy" }, { who: "junho", mood: "happy", pose: "cheer" }],
      lines: [
        { who: "harin", text: "칸\u00a0수는 좌표의 차니까, 좌표만 알면 거리가 나오는구나." },
        { who: "junho", text: "그럼 게임 속 사거리도 좌표로 재는 거였네!" },
      ],
    },
  ],
  summary: {
    picture: { anim: "H1DistanceStairs", t: 15.15 },
    tex: "\\overline{AB} = \\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}",
    line: "가로·세로 칸 수는 좌표의 차, 거리는 그 계단의 빗변이에요.",
  },
};

export default lesson;
