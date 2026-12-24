/**
 * 두 직선의 평행과 수직(고1 공통수학2).
 * 레슨 내내 쓰는 그림: 직선마다 붙은 "계단 손잡이"(주황 가로, 보라 세로).
 * 계단 모양이 같으면 평행, 계단을 90° 돌린 모양이면 수직. 돌리면 가로·세로가 자리를 바꾸고 한쪽 방향이 뒤집혀서
 * 기울기는 '역수 + 부호 반대'가 되고, 곱은 −1이 된다.
 * 위젯: CoordLineSlopePair(직선 두 개, 각각 지나는 점 ● + 계단 손잡이 ◆, 90° 돌린 계단 그림자)
 */
import type { Lesson } from "@/content/types";
import type { CoordLineSlopePairState } from "@/widgets/CoordLineSlopePair";

const st = (s: unknown): CoordLineSlopePairState | null => (s && typeof s === "object" && "perpendicular" in s ? (s as CoordLineSlopePairState) : null);

const lesson: Lesson = {
  conceptId: "h1-parallel-perpendicular",

  hook: {
    title: "각도기 없이 직각 확인하기",
    comic: [
      {
        scene: "classroom",
        narration: "도시 설계 동아리 시간",
        actors: [{ who: "minseo", pose: "point" }, { who: "junho", mood: "worried" }],
        prop: { item: "map", label: "큰길: 가로 3칸, 세로 2칸" },
        lines: [
          { who: "minseo", text: "큰길은 오른쪽으로 3칸 갈 때마다 위로 2칸 올라가." },
          { who: "junho", text: "새 도로는 큰길이랑 꼭 직각이어야 한대. 근데 각도기가 없어!" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "doyun", mood: "happy" }, { who: "harin", mood: "thinking", pose: "point" }],
        prop: { item: "phone" },
        lines: [
          { who: "doyun", text: "휴대폰도 돌리면 가로랑 세로가 바뀌잖아. 가로 2칸, 세로 3칸!" },
          { who: "harin", text: "그려 보니 직각보다 훨씬 좁게 만나는데, 왜 그러지?" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "doyun", mood: "worried", pose: "think" }, { who: "pago", mood: "neutral", pose: "point" }],
        lines: [
          { who: "doyun", text: "돌리면 바뀌는 게 또 있나…", kind: "think" },
          { who: "pago", text: "직각으로 만나는 도로의 계단은 어떤 모양일까요?" },
        ],
      },
    ],
    md: "아래 파란 직선 l₁이 큰길이에요. 분홍 l₂의 손잡이(◆)를 끌어 도윤의 계단(가로 2, 세로 3)도 만들어 보고, 직각으로 만나는 계단을 찾아보세요.",
    widget: { widget: "CoordLineSlopePair", params: { product: false } },
  },

  steps: [
    {
      id: "parallel",
      title: "같은 계단이면 평행",
      blocks: [
        {
          type: "widget",
          widget: "CoordLineSlopePair",
          params: { A1: [-4, -3], d1: [3, 2], A2: [2, -2], d2: [1, 2], lock: ["A1", "d1"], ghostToggle: false, product: false },
          caption: "분홍 손잡이(◆)를 끌어 l₂의 계단을 파란 l₁의 계단과 똑같은 모양으로 만들어 보세요. 두 직선은 어떻게 되나요?",
        },
        {
          type: "text",
          md: `두 직선의 계단 모양(가로 칸 : 세로 칸)이 같으면 두 직선은 **같은 방향**으로 뻗어서 영원히 만나지 않아요. 곧 **평행**이에요.

계단 모양이 같다는 것은 기울기(세로 ÷ 가로)가 같다는 뜻이에요. 가로 6·세로 4 계단도 $\\frac{4}{6} = \\frac{2}{3}$이라 가로 3·세로 2와 같은 모양이에요. 다만 지나는 점까지 같으면 두 직선은 포개져요. 이것은 **일치**라고 해요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "직선 $y = 3x - 1$과 평행한 직선은 무엇일까요?",
            choices: ["$y = 3x + 5$", "$y = -3x - 1$", "$y = \\frac{1}{3}x - 1$", "$y = 3x - 1$"],
            answer: 0,
            hints: ["평행하려면 계단 모양, 곧 기울기가 같아야 해요.", "기울기가 같은 것 가운데 완전히 포개지는 것은 평행이 아니라 일치예요."],
            explain: "기울기가 $3$으로 같고 $y$절편이 다른 $y = 3x + 5$가 평행이에요. $y = 3x - 1$은 같은 직선(일치)이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "두 직선 $y = mx + n$, $y = m'x + n'$이 **평행** ⇔ $m = m'$이고 $n \\neq n'$\n(기울기도 $y$절편도 같으면 일치)",
        },
      ],
    },
    {
      id: "rotate",
      title: "계단을 90° 돌리면 수직",
      blocks: [
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "점선은 파란 l₁의 계단(가로 3, 세로 2)을 **90° 돌려서** l₂ 자리에 놓은 거예요. 분홍 손잡이(◆)를 옮겨 l₂가 l₁과 **수직**이 되게 해 보세요.",
            widget: "CoordLineSlopePair",
            params: { A1: [-4, -3], d1: [3, 2], A2: [3, -2], d2: [1, 2], lock: ["A1", "d1", "A2"], ghost: true, product: false },
            goal: (s) => {
              const t = st(s);
              return !!t && t.perpendicular;
            },
            hints: ["점선으로 그린 '돌린 계단'의 끝(빈 동그라미)에 손잡이를 올려 보세요.", "가로 $-2$·세로 $3$, 또는 가로 $2$·세로 $-3$이면 돼요."],
            explain: "l₁의 계단 (가로 3, 세로 2)를 90° 돌리면 (가로 $-2$, 세로 3)이에요. 그래서 l₂의 기울기는 $\\frac{3}{-2} = -\\frac{3}{2}$이고, $\\frac{2}{3} \\times \\left(-\\frac{3}{2}\\right) = -1$이에요.",
          },
        },
        {
          type: "anim",
          anim: "H1PerpTurnStairs",
          caption: "계단을 통째로 90° 돌릴 때 가로와 세로가 어떻게 바뀌는지, 가로·세로만 바꾼 계단과 견주어 보세요.",
        },
        {
          type: "check",
          key: "rotate.see",
          question: {
            kind: "choice",
            prompt: "이번에는 가로 $4$, 세로 $1$인 계단이에요. 그림처럼 왼쪽으로(시계 반대 방향으로) $90^\\circ$ 돌리면 어떤 계단이 될까요?",
            choices: ["가로 $1$, 세로 $4$", "가로 $-1$, 세로 $4$", "가로 $-4$, 세로 $1$", "가로 $4$, 세로 $-1$"],
            answer: 1,
            hints: ["누워 있던 가로 $4$는 일어서서 무엇이 되나요?", "서 있던 세로 $1$은 왼쪽으로 누워요. 왼쪽으로 간 칸은 음수로 적어요."],
            explain: "가로 $4$가 일어서서 세로 $4$가 되고, 세로 $1$은 왼쪽으로 누워 가로 $-1$이 돼요. 가로 $1$, 세로 $4$는 자리만 바꾸고 방향은 뒤집지 않은 계단이라 직각으로 만나지 않아요.",
          },
        },
        {
          type: "text",
          md: `다시 그림의 계단이에요. 돌린 계단은 가로 $-2$(왼쪽으로 2칸), 세로 $3$이에요. 가로 3·세로 2와 견주면 **가로와 세로가 자리를 바꾸고, 하나는 방향이 뒤집혔어요.**

그래서 기울기도 $\\frac{2}{3}$에서 $\\frac{3}{-2} = -\\frac{3}{2}$으로 바뀌어요. 분자·분모가 뒤바뀐 수(**역수**)에 부호만 반대예요.`,
        },
        {
          type: "callout",
          tone: "idea",
          md: "계단을 90° 돌리면 **가로 ↔ 세로가 바뀌고**(역수), **한쪽 방향이 뒤집혀요**(부호 반대).\n기울기 $\\frac{2}{3}$ → $-\\frac{3}{2}$",
        },
      ],
    },
    {
      id: "product",
      title: "그림에 이름 붙이기: 기울기의 곱 = −1",
      blocks: [
        {
          type: "widget",
          widget: "CoordLineSlopePair",
          params: { A1: [-3, -1], d1: [1, 2], A2: [2, -2], d2: [2, 1] },
          caption: "두 손잡이를 모두 끌어 여러 가지 수직인 짝을 만들어 보세요. 그때마다 '기울기의 곱'은 얼마인가요?",
        },
        {
          type: "text",
          md: `l₁의 계단을 가로 $a$, 세로 $b$라 하면 기울기는 $m = \\frac{b}{a}$예요. 90° 돌린 계단은 가로 $-b$, 세로 $a$이니 기울기는 $m' = \\frac{a}{-b} = -\\frac{a}{b}$예요. 둘을 곱하면`,
        },
        { type: "math", tex: "\\frac{b}{a} \\times \\left(-\\frac{a}{b}\\right) = -1" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "직선 $y = \\frac{1}{2}x + 3$에 수직인 직선의 기울기는 얼마일까요?",
            answer: -2,
            hints: ["가로 2·세로 1 계단을 90° 돌려 보세요.", "역수를 취하고 부호를 바꿔요."],
            explain: "$\\frac{1}{2}$의 역수는 $2$, 부호를 바꾸면 $-2$예요. $\\frac{1}{2} \\times (-2) = -1$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "두 직선 $y = mx + n$, $y = m'x + n'$이 **수직** ⇔ $m \\times m' = -1$",
        },
        {
          type: "callout",
          tone: "warn",
          title: "돌린 계단을 잘못 읽기",
          md: `- **역수만 하고 부호를 잊기**: $2$에 수직인 기울기는 $\\frac{1}{2}$이 아니라 $-\\frac{1}{2}$이에요. 돌린 계단은 한쪽 방향이 뒤집혀요.
- **세로선과 가로선**: $x = 1$과 $y = 3$은 수직이지만 세로선은 기울기가 없어서 곱으로 확인할 수 없어요. 그림으로 바로 알아봐요.`,
        },
      ],
    },
    {
      id: "build",
      title: "평행·수직인 직선의 방정식 세우기",
      blocks: [
        {
          type: "widget",
          widget: "CoordLineSlopePair",
          params: { A1: [0, -3], d1: [1, 2], A2: [2, 1], d2: [1, 1], lock: ["A1", "d1", "A2"], view: [-4, 6, -4, 5] },
          caption: "l₁은 y = 2x − 3이에요. l₂가 점 (2, 1)을 지나면서 l₁에 수직이 되게 손잡이를 옮겨 보세요.",
        },
        {
          type: "text",
          md: `순서는 늘 같아요. **① 기울기를 정하고 ② 한 점을 넣어요.**

점 $(2, 1)$을 지나고 $y = 2x - 3$에 수직인 직선이라면, 기울기는 $2$를 돌린 $-\\frac{1}{2}$이에요. 그다음 직선의 방정식 $y - 1 = -\\frac{1}{2}(x - 2)$를 정리하면 $y = -\\frac{1}{2}x + 2$예요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "점 $(-1, 4)$를 지나고 직선 $y = -3x + 2$에 평행한 직선의 $y$절편은 얼마일까요?",
            answer: 1,
            hints: ["평행하니 기울기는 그대로 $-3$이에요.", "$y - 4 = -3(x + 1)$을 정리해요."],
            explain: "$y - 4 = -3(x + 1) = -3x - 3$이므로 $y = -3x + 1$이에요. $y$절편은 $1$이에요.",
          },
        },
        {
          type: "reveal",
          label: "더 알아보기: 일반형으로 보면",
          blocks: [
            {
              type: "text",
              md: "두 직선 $ax + by + c = 0$, $a'x + b'y + c' = 0$에서\n\n- 평행: $\\frac{a}{a'} = \\frac{b}{b'} \\neq \\frac{c}{c'}$\n- 수직: $aa' + bb' = 0$\n\n수직 조건은 세로선이 있어도 쓸 수 있어요. 예를 들어 $x - 1 = 0$과 $y - 3 = 0$은 $1 \\cdot 0 + 0 \\cdot 1 = 0$이라 수직이에요.",
            },
          ],
        },
      ],
    },
    {
      id: "shape-check",
      title: "기울기로 도형 알아보기",
      blocks: [
        {
          type: "widget",
          widget: "CoordLineSlopePair",
          params: { A1: [0, 0], d1: [4, 2], A2: [4, 2], d2: [-1, 2], lock: true, ghostToggle: false, view: [-2, 6, -2, 5] },
          caption: "사각형 ABCD의 두 변 AB, BC를 직선으로 늘였어요. 두 기울기의 곱은 얼마인가요?",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "네 점 A$(0, 0)$, B$(4, 2)$, C$(3, 4)$, D$(-1, 2)$를 차례로 이은 사각형 ABCD는 어떤 사각형일까요?",
            choices: ["직사각형", "평행사변형이지만 직사각형은 아니에요", "사다리꼴이지만 평행사변형은 아니에요", "마름모"],
            answer: 0,
            hints: ["네 변의 기울기를 모두 구해요: AB, BC, CD, DA.", "마주 보는 변의 기울기가 같으면 평행, 이웃한 변의 기울기의 곱이 $-1$이면 수직이에요."],
            explain: "AB의 기울기 $\\frac{2}{4} = \\frac{1}{2}$, BC는 $\\frac{2}{-1} = -2$, CD는 $\\frac{-2}{-4} = \\frac{1}{2}$, DA는 $\\frac{-2}{1} = -2$예요. 마주 보는 변끼리 평행하고, $\\frac{1}{2} \\times (-2) = -1$이라 이웃한 변이 수직이니 직사각형이에요. $\\overline{AB}^2 = 20$, $\\overline{BC}^2 = 5$로 길이가 달라 마름모는 아니에요.",
          },
        },
        {
          type: "callout",
          tone: "story",
          title: "도면 속 직각",
          md: "건축 설계 프로그램은 벽의 두 끝점 좌표만 기억해요. 두 벽이 직각인지는 각도를 재지 않고 **기울기의 곱이 −1인지**(또는 일반형의 $aa' + bb' = 0$인지) 계산해서 확인해요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-minus-one",
      question: "왜 하필 곱이 −1이에요? 0이나 1이 아니고요?",
      answer: [
        {
          type: "text",
          md: "계단을 90° 돌리면 가로와 세로가 자리를 바꿔요. 그래서 기울기가 **역수**가 되고, 역수끼리 곱하면 1이에요. 그런데 돌리는 동안 한쪽 방향이 뒤집혀서(오른쪽 → 위, 위 → 왼쪽) 부호가 바뀌어요. 그래서 $1$이 아니라 $-1$이에요.",
        },
      ],
      children: [
        {
          id: "why-rotate-swap",
          question: "90° 돌리면 왜 가로와 세로가 바뀌어요?",
          answer: [
            {
              type: "text",
              md: "직각삼각형 계단을 90° 돌리면 바닥에 누워 있던 변(가로)이 일어서서 세로가 되고, 서 있던 변(세로)이 누워서 가로가 돼요. 돌려도 모양과 크기는 그대로인 **합동**이라 변의 길이는 바뀌지 않아요.",
            },
          ],
          leadsTo: "m2-right-triangle-congruence",
        },
      ],
    },
    {
      id: "why-parallel-never-meet",
      question: "기울기가 같으면 왜 절대 안 만나요?",
      answer: [
        {
          type: "text",
          md: "두 직선 $y = 2x + 1$과 $y = 2x + 4$를 보면, 어떤 $x$에서든 높이 차가 늘 $3$이에요. 오른쪽으로 가도 둘 다 똑같이 올라가니 간격이 줄지 않아요. 만약 한 점에서 만난다면 거기서부터 같은 계단으로 가니 완전히 같은 직선이 되어 버려요.",
        },
      ],
      children: [
        {
          id: "why-corresponding-angles",
          question: "중학교에서 배운 평행선 성질과는 어떻게 이어져요?",
          answer: [
            {
              type: "text",
              md: "기울기가 같으면 두 직선이 가로선과 이루는 각(동위각)이 같아요. 중1에서 '동위각이 같으면 두 직선은 평행'이라고 배웠어요. 기울기는 그 각을 수로 나타낸 것이에요.",
            },
          ],
          leadsTo: "m1-parallel-lines",
        },
      ],
    },
    {
      id: "why-vertical-line",
      question: "세로선에 수직인 직선은 기울기로 못 구해요?",
      answer: [
        {
          type: "text",
          md: "세로선은 기울기가 없어서 '곱이 $-1$' 규칙을 쓸 수 없어요. 대신 그림으로 바로 알아요. 세로선 $x = k$에 수직인 직선은 가로선 $y = c$예요. 일반형의 수직 조건 $aa' + bb' = 0$은 이런 경우도 함께 다뤄요.",
        },
      ],
      children: [
        {
          id: "why-vertical-equation",
          question: "세로선의 식은 왜 x = k예요?",
          answer: [
            {
              type: "text",
              md: "세로선 위의 점들은 높이는 제각각이지만 $x$좌표가 모두 같아요. 그 공통점이 곧 식이에요. 직선의 방정식 레슨에서 본 그대로예요.",
            },
          ],
          leadsTo: "h1-line-equation",
        },
      ],
    },
    {
      id: "why-learn",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "각도기 없이 **계산만으로** 평행과 직각을 확인할 수 있어요. 컴퓨터 그래픽, 건축 도면, 로봇의 경로 계산이 모두 이렇게 해요. 수학에서는 바로 다음 레슨 '점과 직선 사이의 거리'(가장 짧은 길은 수직인 길)와 원의 접선(접선은 반지름에 수직)에 써요.",
        },
      ],
      children: [
        {
          id: "why-tangent-perp",
          question: "원의 접선이 반지름에 수직이라는 건 어디서 배웠어요?",
          answer: [
            {
              type: "text",
              md: "중3 '원과 접선'에서 배웠어요. 접점에서 그은 반지름과 접선은 서로 수직이에요. 그래서 반지름의 기울기를 알면 접선의 기울기는 '돌린 계단'으로 바로 구할 수 있어요.",
            },
          ],
          leadsTo: "m3-tangent-line",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "warmup-perp-choice",
      title: "몸풀기: 돌린 계단 고르기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "직선 $y = -2x + 1$에 수직인 직선은 무엇일까요?",
        choices: ["$y = \\frac{1}{2}x + 3$", "$y = -2x + 3$", "$y = 2x + 1$", "$y = -\\frac{1}{2}x + 1$"],
        answer: 0,
        hints: ["$-2$의 역수를 구하고 부호를 바꿔요.", "곱해서 $-1$이 되는 기울기를 찾아요."],
        explain: "$-2 \\times \\frac{1}{2} = -1$이므로 기울기 $\\frac{1}{2}$인 $y = \\frac{1}{2}x + 3$이 수직이에요.",
      },
    },
    {
      id: "warmup-parallel-a",
      title: "몸풀기: 같은 계단",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "두 직선 $y = ax + 1$과 $y = 4x - 2$가 평행할 때, $a$의 값은 얼마일까요?",
        answer: 4,
        hints: ["평행하면 계단 모양, 곧 기울기가 같아요."],
        explain: "기울기가 같아야 하므로 $a = 4$예요. $y$절편이 $1$과 $-2$로 다르니 일치가 아니라 평행이에요.",
      },
    },
    {
      id: "parallel-star",
      title: "별을 지나는 평행선",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "분홍 직선 l₂를 옮겨, 파란 l₁과 **평행**하면서 별(★) $(2, 3)$을 지나게 해 보세요.",
        widget: "CoordLineSlopePair",
        params: { A1: [-2, -3], d1: [1, 2], A2: [0, 0], d2: [2, 1], target: [2, 3], lock: ["A1", "d1"], ghostToggle: false },
        goal: (s) => {
          const t = st(s);
          return !!t && t.parallel && t.onTarget;
        },
        hints: ["먼저 l₂가 지나는 점(●)을 별 위로 옮겨요.", "그다음 손잡이(◆)로 l₁과 같은 계단(가로 1, 세로 2)을 만들어요."],
        explain: "l₁의 기울기는 $2$예요. 별 $(2, 3)$을 지나고 기울기가 $2$인 직선은 $y - 3 = 2(x - 2)$, 곧 $y = 2x - 1$이에요. l₁은 $y = 2x + 1$이라 $y$절편이 달라서 평행이에요.",
      },
    },
    {
      id: "perp-general",
      title: "일반형에 수직인 직선",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "점 $(3, -1)$을 지나고 직선 $x + 2y - 4 = 0$에 수직인 직선의 $y$절편은 얼마일까요?",
        answer: -7,
        hints: ["$x + 2y - 4 = 0$을 $y = $ 꼴로 바꾸면 기울기가 보여요.", "주어진 직선의 기울기는 $-\\frac{1}{2}$이에요. 수직이면 기울기는?"],
        explain: "$x + 2y - 4 = 0$은 $y = -\\frac{1}{2}x + 2$라서 기울기가 $-\\frac{1}{2}$이에요. 수직인 직선의 기울기는 $2$이고, $y + 1 = 2(x - 3)$에서 $y = 2x - 7$이에요. $y$절편은 $-7$이에요.",
      },
    },
    {
      id: "boss-bisector",
      title: "보스: 수직이등분선",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "두 점 A$(1, 2)$, B$(5, 4)$를 잇는 선분 AB의 **수직이등분선**(AB의 중점을 지나고 AB에 수직인 직선)의 $y$절편은 얼마일까요?",
        figure: {
          anim: "H1FigLinePoints",
          params: { mode: "bisector" },
          alt: "점 A(1, 2)와 점 B(5, 4)를 이은 선분이 있어요. 선분을 똑같은 두 도막으로 나누며 직각으로 지나는 직선이 왼쪽 위로 올라가 y축과 만나고, 만나는 곳에 물음표가 있어요.",
        },
        answer: 9,
        hints: ["중점부터: $\\left(\\frac{1 + 5}{2}, \\frac{2 + 4}{2}\\right)$예요.", "AB의 기울기는 $\\frac{2}{4} = \\frac{1}{2}$이에요. 수직인 기울기는?"],
        explain: "중점은 $(3, 3)$, AB의 기울기는 $\\frac{1}{2}$이니 수직이등분선의 기울기는 $-2$예요. $y - 3 = -2(x - 3)$에서 $y = -2x + 9$, $y$절편은 $9$예요. 이 직선 위의 점은 A, B에서 거리가 같아요.",
      },
    },
    {
      id: "boss-param",
      title: "보스: 수직이 되는 a",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "두 직선 $ax + 2y - 1 = 0$과 $3x + (a - 1)y + 5 = 0$이 서로 수직일 때, $a$의 값은 얼마일까요?",
        answer: 2 / 5,
        hints: ["일반형의 수직 조건(더 알아보기)은 '$x$의 계수끼리의 곱 + $y$의 계수끼리의 곱 $= 0$'이에요. 기울기로 풀어도 돼요.", "$x$의 계수는 $a$와 $3$, $y$의 계수는 $2$와 $a - 1$이에요. $a \\cdot 3 + 2 \\cdot (a - 1) = 0$을 풀어요."],
        explain: "$3a + 2(a - 1) = 0$에서 $5a = 2$, $a = \\frac{2}{5}$예요. 기울기로 확인하면 $-\\frac{a}{2} = -\\frac{1}{5}$, $-\\frac{3}{a - 1} = 5$이고 $-\\frac{1}{5} \\times 5 = -1$이에요.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [{ who: "doyun", mood: "surprised" }, { who: "harin", mood: "happy", pose: "point" }],
      prop: { item: "map", label: "새 도로: 왼쪽 2칸, 위로 3칸" },
      lines: [
        { who: "doyun", text: "돌리면 가로·세로만 바뀌는 게 아니라 한쪽 방향도 뒤집히네!" },
        { who: "harin", text: "그래서 새 도로는 오른쪽이 아니라 왼쪽으로 2칸이구나." },
      ],
    },
    {
      scene: "classroom",
      actors: [{ who: "junho", mood: "happy", pose: "cheer" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "junho", text: "기울기 $\\frac{2}{3}$와 $-\\frac{3}{2}$을 곱하니 $-1$! 각도기 없어도 되네." },
        { who: "pago", text: "두 직선은 기울기의 곱이 $-1$이면 수직이에요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "H1PerpTurnStairs" },
    tex: "m \\times m' = -1",
    line: "계단 모양이 같으면 평행, 90° 돌린 모양이면 수직이에요.",
  },
};

export default lesson;
