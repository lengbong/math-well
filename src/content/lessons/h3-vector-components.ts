/**
 * 위치벡터와 벡터의 성분(고3 기하).
 * 레슨 내내 쓰는 그림: 화살표를 "가로 몇 칸(보라) + 세로 몇 칸(분홍)" 계단으로 바꾸기. 공간에서는 계단이 하나(청록) 더.
 * 화살표의 크기 = 계단이 만드는 직각삼각형의 빗변.
 * 위젯: H3VecGridSteps(position / ab), H3VecArrowChain(add, comp), CoordLineSection(재사용), H3VecSpace(vector)
 */
import type { Lesson } from "@/content/types";
import type { H3VecGridStepsState } from "@/widgets/H3VecGridSteps";
import type { H3VecSpaceState } from "@/widgets/H3VecSpace";

const gs = (s: unknown): H3VecGridStepsState | null => (s && typeof s === "object" && "comp" in s && "len2" in s ? (s as H3VecGridStepsState) : null);
const sp = (s: unknown): H3VecSpaceState | null => (s && typeof s === "object" && "mode" in s && "len2" in s && "on" in s ? (s as H3VecSpaceState) : null);

const X = (t: string) => `\\textcolor{#7c3aed}{${t}}`;
const Y = (t: string) => `\\textcolor{#db2777}{${t}}`;
const Z = (t: string) => `\\textcolor{#0e7490}{${t}}`;

const lesson: Lesson = {
  conceptId: "h3-vector-components",

  hook: {
    title: "화살표를 문자로 보내려면",
    md: "아래 그림에서 원점이 출발점, 처음 점 P가 보물 자리예요. P를 끌어 보세요. 원점에서 P로 가는 파란 화살표가 보라색 가로 계단과 분홍색 세로 계단으로 나뉘어요.",
    widget: { widget: "H3VecGridSteps", params: { mode: "position", P: [4, 2], showLength: false } },
    comic: [
      {
        scene: "park",
        narration: "보물찾기 준비",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "minseo" }],
        lines: [
          { who: "doyun", text: "준호가 찾을 보물을 묻었어. 출발점에서 보물까지 화살표로 그려 보낼게." },
          { who: "minseo", text: "이 문자방은 글자만\u00a0돼. 그림은 못 보내." },
        ],
        prop: { item: "phone" },
      },
      {
        scene: "park",
        actors: [{ who: "harin", mood: "happy" }, { who: "doyun", mood: "worried" }],
        lines: [
          { who: "harin", text: "왜 꼭 그림이어야 해? 화살표 길이 $\\sqrt{20}$칸만 보내면 되잖아." },
          { who: "doyun", text: "그럼 준호가 출발점 둘레를 빙 돌면서 다 파 봐야 해." },
        ],
      },
      {
        scene: "park",
        actors: [{ who: "minseo", mood: "thinking", pose: "think" }, { who: "harin", mood: "thinking" }],
        lines: [{ who: "minseo", text: "그림 없이 화살표를 딱 하나로 정하려면, 어떤 수를 보내야 할까?" }],
      },
    ],
  },

  steps: [
    {
      id: "position",
      title: "위치벡터와 성분: 화살표를 두 수로",
      blocks: [
        {
          type: "widget",
          widget: "H3VecGridSteps",
          params: { mode: "position", P: [3, 2], showLength: false },
          caption: "P를 여러 곳으로 끌어 보세요. 보라 계단과 분홍 계단의 칸 수가 P의 좌표와 어떤 관계인가요?",
        },
        {
          type: "text",
          md: `시작점을 원점 O로 정해 둔 화살표 $\\overrightarrow{OP}$를 점 P의 **위치벡터**라고 해요. 점 하나에 화살표 하나가 딱 정해져요.

이 화살표는 가로로 $${X("3")}$칸, 세로로 $${Y("2")}$칸 가는 계단과 같아요. 이 두 수를 **성분**이라 하고 $\\overrightarrow{OP} = (${X("3")}, ${Y("2")})$로 써요. 앞은 $x$성분, 뒤는 $y$성분이에요. 왼쪽·아래로 가면 음수예요.

가로 한 칸 화살표 $\\vec{e_1} = (1, 0)$과 세로 한 칸 화살표 $\\vec{e_2} = (0, 1)$로 쓰면 $\\overrightarrow{OP} = ${X("3")}\\vec{e_1} + ${Y("2")}\\vec{e_2}$예요. 지난 레슨의 '두 화살표로 어디든 가기'와 같아요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "점 P$(-2, 5)$의 위치벡터 $\\overrightarrow{OP}$를 성분으로 나타내면 무엇일까요?",
            choices: ["$(-2, 5)$", "$(5, -2)$", "$(2, 5)$", "$(-2, -5)$"],
            hints: ["원점에서 P까지 가로로 몇 칸, 어느 쪽으로 가나요?", "위치벡터의 성분은 점 P의 좌표와 같아요."],
            answer: 0,
            explain: "원점에서 왼쪽으로 2칸, 위로 5칸이니 $(-2, 5)$예요. 위치벡터의 성분은 끝점의 좌표와 같아요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "점 P$(x, y)$의 위치벡터: $\\overrightarrow{OP} = (x, y) = x\\vec{e_1} + y\\vec{e_2}$. 성분 = '가로 몇 칸, 세로 몇 칸'이에요.",
        },
      ],
    },
    {
      id: "length",
      title: "크기 = 계단의 빗변",
      blocks: [
        {
          type: "widget",
          widget: "H3VecGridSteps",
          params: { mode: "position", P: [4, 3] },
          caption: "보라 계단, 분홍 계단, 파란 화살표가 무슨 삼각형을 만드나요? P를 옮기며 값 표시줄의 '크기'를 보세요.",
        },
        {
          type: "text",
          md: `가로 계단과 세로 계단은 **직각**으로 만나요. 그래서 화살표는 직각삼각형의 빗변이고, 피타고라스 정리로 길이를 구해요.

계단이 $(${X("4")}, ${Y("3")})$이면 크기는 $\\sqrt{${X("4")}^2 + ${Y("3")}^2} = 5$예요. 성분이 음수여도 제곱하면 양수라서 칸 수만 보면 돼요.`,
        },
        { type: "math", tex: `|\\vec{a}| = \\sqrt{${X("a_1")}^2 + ${Y("a_2")}^2}` },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$\\vec{a} = (6, -8)$의 크기 $|\\vec{a}|$는 얼마일까요?",
            answer: 10,
            hints: ["가로 6칸, 세로 아래로 8칸인 계단이에요.", "$\\sqrt{6^2 + (-8)^2}$을 계산해요."],
            explain: "$\\sqrt{36 + 64} = \\sqrt{100} = 10$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$\\vec{a} = (a_1, a_2)$이면 $|\\vec{a}| = \\sqrt{a_1^2 + a_2^2}$. 고1에서 배운 '원점과 점 사이의 거리'와 같은 식이에요.",
        },
      ],
    },
    {
      id: "between",
      title: "두 점 사이의 벡터: 끝점 − 시작점",
      blocks: [
        {
          type: "widget",
          widget: "H3VecGridSteps",
          params: { mode: "ab", A: [-2, 1], B: [3, 3] },
          caption: "A와 B를 끌어 보세요. A에서 B로 가는 계단은 B의 좌표와 A의 좌표로 어떻게 계산되나요? '위치벡터 보기'도 켜 보세요.",
        },
        {
          type: "anim",
          anim: "H3ArrowComponents",
          caption: "A에서 B로 가는 화살표를 계단으로 바꾸고 원점으로 옮기면서, 성분이 어떻게 나오는지 보세요.",
        },
        {
          type: "check",
          key: "between.see",
          question: {
            kind: "choice",
            prompt: "이번에는 그림의 $\\overrightarrow{AB}$와 **같은 화살표**를 점 C$(-1, 3)$에서 출발시켰어요. 화살표의 끝은 어느 점에 닿을까요?",
            choices: ["$(5, 2)$", "$(4, 5)$", "$(6, -1)$", "$(3, 3)$"],
            answer: 1,
            hints: ["화살표를 어디로 옮겨도 가로 5칸, 세로 2칸 계단은 그대로예요.", "C에서 오른쪽으로 5칸, 위로 2칸 가 봐요."],
            explain: "C에서 오른쪽으로 5칸, 위로 2칸 가면 $(-1 + 5,\\ 3 + 2) = (4, 5)$예요. $(5, 2)$는 원점에서 출발했을 때의 끝점이에요.",
          },
        },
        {
          type: "text",
          md: `그림의 계산을 식으로 적어 볼게요. A$(-2, 1)$에서 B$(3, 3)$으로 가려면 가로로 $3 - (-2) = ${X("5")}$칸, 세로로 $3 - 1 = ${Y("2")}$칸 가요. **끝점의 좌표에서 시작점의 좌표를 빼면** 돼요. 그래서 A$(x_1, y_1)$에서 B$(x_2, y_2)$로 가는 벡터는 아래와 같아요.

위치벡터로 보면 더 분명해요. O에서 A로 간 다음 $\\overrightarrow{AB}$만큼 가면 B에 닿으니 $\\overrightarrow{OA} + \\overrightarrow{AB} = \\overrightarrow{OB}$, 곧 $\\overrightarrow{AB} = \\overrightarrow{OB} - \\overrightarrow{OA}$예요. 지난 레슨의 '빼는 쪽 끝 → 빼지는 쪽 끝'이에요.`,
        },
        { type: "math", tex: `\\overrightarrow{AB} = (${X("x_2 - x_1")},\\ ${Y("y_2 - y_1")})` },
        {
          type: "check",
          key: "between.3",
          question: {
            kind: "numeric",
            prompt: "두 점 A$(1, -2)$, B$(4, 2)$에 대하여 $|\\overrightarrow{AB}|$는 얼마일까요?",
            answer: 5,
            hints: ["먼저 $\\overrightarrow{AB}$의 성분을 구해요: (끝점) − (시작점).", "$\\overrightarrow{AB} = (3, 4)$예요. 그 크기는?"],
            explain: "$\\overrightarrow{AB} = (4 - 1, 2 - (-2)) = (3, 4)$이고 크기는 $\\sqrt{9 + 16} = 5$예요. 고1의 '두 점 사이의 거리'와 같아요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          title: "시작점에서 끝점을 빼면 반대 방향",
          md: "$\\overrightarrow{AB}$는 **B − A**예요. A − B를 계산하면 $\\overrightarrow{BA}$, 곧 반대 방향 화살표가 나와요. 크기는 같아서 실수를 알아채기 어려우니 조심해요.",
        },
      ],
    },
    {
      id: "operations",
      title: "성분으로 더하고 빼고 늘이기",
      blocks: [
        {
          type: "widget",
          widget: "H3VecArrowChain",
          params: { mode: "add", a: [3, 1], b: [1, 2], comp: true },
          caption: "두 끝점을 끌면서 값 표시줄을 보세요. 초록 화살표의 성분은 파랑·주황의 성분과 어떤 관계인가요?",
        },
        {
          type: "text",
          md: "화살표를 이어 붙이면 가로 칸은 가로 칸끼리, 세로 칸은 세로 칸끼리 더해져요. $k$배하면 가로·세로 칸이 모두 $k$배가 돼요. 그래서 그림을 그리지 않고 **성분끼리 계산**하면 돼요.",
        },
        { type: "math", tex: "(a_1, a_2) + (b_1, b_2) = (a_1 + b_1,\\ a_2 + b_2)" },
        { type: "math", tex: "k(a_1, a_2) = (ka_1,\\ ka_2)" },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$\\vec{a} = (2, -1)$, $\\vec{b} = (-3, 4)$일 때 $2\\vec{a} - \\vec{b}$는 무엇일까요?",
            choices: ["$(7, -6)$", "$(1, 2)$", "$(-1, 3)$", "$(7, 2)$"],
            hints: ["먼저 $2\\vec{a} = (4, -2)$예요.", "$x$성분: $4 - (-3)$, $y$성분: $-2 - 4$예요."],
            answer: 0,
            explain: "$2\\vec{a} - \\vec{b} = (4 - (-3), -2 - 4) = (7, -6)$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "벡터의 덧셈·뺄셈·실수배는 **성분끼리** 해요. 그리고 두 벡터가 같다 ⟺ $x$성분끼리, $y$성분끼리 같다.",
        },
      ],
    },
    {
      id: "section",
      title: "내분점의 위치벡터",
      blocks: [
        {
          type: "widget",
          widget: "CoordLineSection",
          params: { A: [-2, 1], B: [4, 4], m: 2, n: 1, formula: "full" },
          caption: "m, n을 바꾸며 값 표시줄을 보세요. 고1에서 배운 내분점 공식이 그대로 나와요.",
        },
        {
          type: "text",
          md: `점 A, B의 위치벡터를 $\\vec{a}$, $\\vec{b}$라 해요. 선분 AB를 $m : n$으로 내분하는 점 P는 A에서 $\\overrightarrow{AB}$의 $\\frac{m}{m + n}$만큼 간 곳이에요.

$\\vec{p} = \\vec{a} + \\frac{m}{m + n}(\\vec{b} - \\vec{a})$를 정리하면 아래 식이 돼요. 성분으로 풀어 쓰면 고1의 내분점 공식과 똑같아요.`,
        },
        { type: "math", tex: "\\vec{p} = \\frac{m\\vec{b} + n\\vec{a}}{m + n}" },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "두 점 A$(-1, 2)$, B$(5, -1)$에 대하여 선분 AB를 $2 : 1$로 내분하는 점 P의 좌표는 무엇일까요?",
            choices: ["$(3, 0)$", "$(1, 1)$", "$(2, \\frac{1}{2})$", "$(3, 1)$"],
            hints: ["$\\vec{p} = \\frac{2\\vec{b} + 1\\vec{a}}{3}$이에요. 2는 B와 곱해요.", "$x$: $\\frac{2 \\cdot 5 + (-1)}{3}$, $y$: $\\frac{2 \\cdot (-1) + 2}{3}$"],
            answer: 0,
            explain: "$x = \\frac{10 - 1}{3} = 3$, $y = \\frac{-2 + 2}{3} = 0$이라 P$(3, 0)$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "중점의 위치벡터 $\\frac{\\vec{a} + \\vec{b}}{2}$, 삼각형의 무게중심의 위치벡터 $\\frac{\\vec{a} + \\vec{b} + \\vec{c}}{3}$. 좌표 대신 화살표로 같은 계산을 해요.",
        },
      ],
    },
    {
      id: "space",
      title: "공간벡터: 계단이 하나 더",
      blocks: [
        {
          type: "widget",
          widget: "H3VecSpace",
          params: { mode: "vector", P: [2, 1, 2] },
          caption: "x, y, z성분을 바꿔 보고, 화면을 끌어 공간을 돌려 보세요. 파란 화살표는 상자의 무엇인가요?",
        },
        {
          type: "text",
          md: `좌표공간에서는 계단이 세 개예요. $x$축 방향으로 $${X("2")}$, $y$축 방향으로 $${Y("1")}$, 위로($z$축 방향) $${Z("2")}$ 가요. 그래서 $\\overrightarrow{OP} = (${X("2")}, ${Y("1")}, ${Z("2")})$처럼 성분이 세 개예요.

크기는 피타고라스 정리를 **두 번** 써요. 먼저 바닥의 대각선이 $\\sqrt{${X("2")}^2 + ${Y("1")}^2} = \\sqrt{5}$, 그다음 그 대각선과 높이 $${Z("2")}$가 다시 직각삼각형을 만들어 $\\sqrt{5 + ${Z("2")}^2} = 3$이에요. 화살표는 상자의 대각선이에요.

덧셈·뺄셈·실수배·두 점 사이의 벡터도 평면과 똑같이 성분끼리 계산해요.`,
        },
        { type: "math", tex: `|\\vec{a}| = \\sqrt{${X("a_1")}^2 + ${Y("a_2")}^2 + ${Z("a_3")}^2}` },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "공간벡터 $\\vec{a} = (2, 3, 6)$의 크기는 얼마일까요?",
            answer: 7,
            hints: ["바닥의 대각선의 제곱은 $2^2 + 3^2 = 13$이에요.", "$\\sqrt{13 + 6^2}$을 계산해요."],
            explain: "$\\sqrt{4 + 9 + 36} = \\sqrt{49} = 7$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "공간벡터 $\\vec{a} = (a_1, a_2, a_3)$, 크기 $|\\vec{a}| = \\sqrt{a_1^2 + a_2^2 + a_3^2}$. 평면에서 하던 계산에 성분이 하나 늘었을 뿐이에요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-minus-order",
      question: "왜 끝점에서 시작점을 빼요? 앞에서 빼면 안 돼요?",
      answer: [
        {
          type: "text",
          md: "수직선에서 3에서 7까지는 $7 - 3 = 4$칸 오른쪽이에요. '도착 − 출발'이 움직인 양이에요. 벡터는 가로·세로마다 이 계산을 따로 하는 것뿐이에요.",
        },
      ],
      children: [
        {
          id: "why-minus-reverse",
          question: "거꾸로 빼면 어떻게 돼요?",
          answer: [
            {
              type: "text",
              md: "$3 - 7 = -4$처럼 부호가 모두 뒤집혀요. 그건 B에서 A로 가는 $\\overrightarrow{BA} = -\\overrightarrow{AB}$예요. 크기(거리)는 같지만 방향이 반대예요.",
            },
          ],
          leadsTo: "h1-distance-points",
        },
      ],
    },
    {
      id: "why-same-comp",
      question: "자리가 다른 화살표도 성분이 같을 수 있어요?",
      answer: [
        {
          type: "text",
          md: "네. 성분은 '가로 몇 칸, 세로 몇 칸'만 적어요. 같은 벡터는 어디에 그려도 같은 계단이라 성분도 같아요. 거꾸로 성분이 같으면 같은 벡터예요.",
        },
      ],
      children: [
        {
          id: "why-same-comp-point",
          question: "그럼 벡터와 점은 같은 거예요?",
          answer: [
            {
              type: "text",
              md: "둘 다 수의 쌍 $(3, 2)$로 쓰지만 뜻이 달라요. 점은 '자리'이고 벡터는 '움직임'이에요. 원점에서 출발하는 화살표(위치벡터)로 정해 두면 점 하나와 벡터 하나가 짝지어져서, 점을 벡터로 계산할 수 있어요.",
            },
          ],
          leadsTo: "m1-coordinate-plane",
        },
      ],
    },
    {
      id: "why-space-length",
      question: "공간에서는 왜 제곱이 세 개예요?",
      answer: [
        {
          type: "text",
          md: "바닥에서 한 번, 세로로 한 번, 직각삼각형이 두 번 생겨요. 바닥 대각선의 제곱이 $a_1^2 + a_2^2$이고, 거기에 높이의 제곱 $a_3^2$을 더하면 상자의 대각선의 제곱이 돼요.",
        },
      ],
      children: [
        {
          id: "why-space-height",
          question: "바닥 대각선과 높이가 왜 직각이에요?",
          answer: [
            {
              type: "text",
              md: "높이는 바닥(xy평면)에 수직으로 서 있어요. 평면에 수직인 직선은 그 평면 위의 모든 직선과 수직이라, 바닥의 대각선과도 직각이에요. 좌표공간에서 두 점 사이의 거리를 구할 때와 같은 생각이에요.",
            },
          ],
          leadsTo: "h3-space-coordinates",
        },
      ],
    },
    {
      id: "why-learn",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "그림으로만 다루던 화살표를 **수 계산**으로 바꿀 수 있어요. 컴퓨터는 그림을 못 보니, 게임 화면의 움직임이나 3D 모델의 모양을 모두 $(x, y, z)$ 같은 성분으로 저장해 계산해요.",
        },
      ],
      children: [
        {
          id: "why-learn-section",
          question: "내분점 공식은 고1에서 배웠는데 왜 또 해요?",
          answer: [
            {
              type: "text",
              md: "같은 식을 화살표로 쓰면 평면이든 공간이든 한 줄로 끝나요. 좌표를 $x$, $y$, $z$마다 따로 쓸 필요가 없어요. 이 '한 줄로 쓰기'가 다음 레슨들(내적, 직선, 평면)의 바탕이에요.",
            },
          ],
          leadsTo: "h1-section-point",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "warmup-length",
      title: "몸풀기: 계단의 빗변",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "점 P$(4, -3)$의 위치벡터 $\\overrightarrow{OP}$의 크기는 얼마일까요?",
        answer: 5,
        hints: ["오른쪽 4칸, 아래로 3칸인 계단이에요.", "$\\sqrt{4^2 + 3^2}$이에요."],
        explain: "$|\\overrightarrow{OP}| = \\sqrt{16 + 9} = 5$예요.",
      },
    },
    {
      id: "warmup-ab",
      title: "몸풀기: 끝점 − 시작점",
      level: 1,
      question: {
        kind: "choice",
        prompt: "두 점 A$(2, 5)$, B$(-1, 1)$에 대하여 $\\overrightarrow{AB}$를 성분으로 나타내면 무엇일까요?",
        choices: ["$(-3, -4)$", "$(3, 4)$", "$(1, 6)$", "$(-3, 4)$"],
        answer: 0,
        hints: ["A에서 B로 가려면 왼쪽으로 가나요, 오른쪽으로 가나요?", "(B의 좌표) − (A의 좌표)를 계산해요."],
        explain: "$(-1 - 2, 1 - 5) = (-3, -4)$예요. 왼쪽으로 3칸, 아래로 4칸이에요.",
      },
    },
    {
      id: "make-five",
      title: "크기가 5인 화살표",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "점 P를 옮겨 $|\\overrightarrow{OP}| = 5$가 되게 해 보세요. 단, P는 축 위에 있으면 안 돼요(가로·세로 계단이 둘 다 있어야 해요).",
        widget: "H3VecGridSteps",
        params: { mode: "position", P: [3, 2] },
        goal: (s) => {
          const t = gs(s);
          return !!t && t.mode === "position" && t.len2 === 25 && t.comp[0] !== 0 && t.comp[1] !== 0;
        },
        hints: ["$x^2 + y^2 = 25$가 되는 정수 $x$, $y$를 찾아요.", "$9 + 16 = 25$예요."],
        explain: "가로 3칸·세로 4칸(또는 가로 4칸·세로 3칸, 부호는 아무거나)이면 $\\sqrt{9 + 16} = 5$예요. 예: P$(3, 4)$.",
      },
    },
    {
      id: "combo-length",
      title: "계산한 뒤 크기 재기",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$\\vec{a} = (2, 3)$, $\\vec{b} = (-2, -2)$일 때 $|2\\vec{a} - \\vec{b}|$는 얼마일까요?",
        answer: 10,
        hints: ["먼저 $2\\vec{a} - \\vec{b}$를 성분끼리 계산해요.", "$2\\vec{a} - \\vec{b} = (6, 8)$이에요."],
        explain: "$2\\vec{a} = (4, 6)$이고 $2\\vec{a} - \\vec{b} = (4 + 2, 6 + 2) = (6, 8)$이에요. 크기는 $\\sqrt{36 + 64} = 10$이에요.",
      },
    },
    {
      id: "boss-space-ab",
      title: "보스: 공간의 두 점",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "좌표공간의 두 점 A$(1, 2, -1)$, B$(3, -2, 3)$에 대하여 $|\\overrightarrow{AB}|$는 얼마일까요?",
        answer: 6,
        hints: ["$\\overrightarrow{AB}$ = (B의 좌표) − (A의 좌표)를 세 성분 모두 계산해요.", "$\\overrightarrow{AB} = (2, -4, 4)$예요."],
        explain: "$\\overrightarrow{AB} = (2, -4, 4)$이고 $|\\overrightarrow{AB}| = \\sqrt{4 + 16 + 16} = \\sqrt{36} = 6$이에요.",
      },
    },
    {
      id: "boss-space-three",
      title: "보스: 길이가 3인 공간 화살표",
      level: 3,
      question: {
        kind: "puzzle",
        prompt: "x, y, z성분을 바꿔 $|\\overrightarrow{OP}| = 3$이 되게 해 보세요. 단, 세 성분 모두 0이 아니어야 해요.",
        widget: "H3VecSpace",
        params: { mode: "vector", P: [2, 3, 2] },
        goal: (s) => {
          const t = sp(s);
          return !!t && t.mode === "vector" && t.len2 === 9 && t.P.every((x) => x !== 0);
        },
        hints: ["$a^2 + b^2 + c^2 = 9$이 되는 0이 아닌 정수 세 개를 찾아요.", "제곱수 $1, 4$로 9를 만들어 봐요: $1 + 4 + 4$."],
        explain: "$1^2 + 2^2 + 2^2 = 9$이니 성분이 $1, 2, 2$(순서·부호는 아무거나)이면 돼요. 예: $(1, 2, 2)$, $(2, -1, 2)$.",
      },
    },
  ],

  outro: [
    {
      scene: "park",
      actors: [{ who: "junho", mood: "happy", pose: "cheer" }, { who: "harin", mood: "surprised" }],
      lines: [
        { who: "junho", text: "찾았다! 문자에 $(4, 2)$, 두\u00a0수뿐이었는데 딱 여기야!" },
        { who: "harin", text: "길이 하나론 모자랐는데, 가로 4칸, 세로 2칸이면 되는구나." },
      ],
    },
    {
      scene: "park",
      actors: [{ who: "minseo", mood: "happy", pose: "point" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "minseo", text: "출발점이 어디든 (끝점)\u00a0−\u00a0(시작점)을 보내면 돼." },
        { who: "pago", text: "그 두\u00a0수를 벡터의 성분이라고 해요." },
      ],
    },
  ],

  summary: {
    picture: { anim: "H3ArrowComponents" },
    tex: "\\overrightarrow{AB} = (x_2 - x_1,\\ y_2 - y_1)",
    line: "화살표는 가로·세로 칸 수인 성분으로 나타내요. 두 점 사이의 벡터는 (끝점) − (시작점)이에요.",
  },
};

export default lesson;
