/**
 * 벡터를 이용한 직선의 방정식(고3 기하).
 * 레슨 내내 쓰는 그림: 점 A에서 파란 방향벡터 u를 t걸음 걷는 초록 점 P. 발자국을 다 모으면 직선.
 * 법선벡터(보라 n)로는 "n과 수직인 쪽으로만 갈 수 있는 점들"을 모아 직선을 만든다.
 * 위젯: H3VecLineWalker(direction / normal), H3VecSpace(line)
 */
import type { Lesson } from "@/content/types";
import type { H3VecLineWalkerState } from "@/widgets/H3VecLineWalker";

const st = (s: unknown): H3VecLineWalkerState | null => (s && typeof s === "object" && "dotN" in s && "through" in s ? (s as H3VecLineWalkerState) : null);
const same = (p: number[], x: number, y: number) => p[0] === x && p[1] === y;

const U = (t: string) => `\\textcolor{#2563eb}{${t}}`;
const N = (t: string) => `\\textcolor{#7c3aed}{${t}}`;
const G = (t: string) => `\\textcolor{#059669}{${t}}`;

const lesson: Lesson = {
  conceptId: "h3-vector-line",

  hook: {
    title: "일정하게 날아가는 드론",
    md: "아래에서 '걸음 수 t'를 바꿔 보세요. 2초 뒤, 3.5초 뒤, 그리고 1초 *전*에 드론이 어디에 있는지 찾아보세요.",
    widget: { widget: "H3VecLineWalker", params: { mode: "direction", A: [-2, -1], u: [2, 1], t: 0, lock: ["A", "u"] } },
    comic: [
      {
        scene: "park",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "junho" }],
        lines: [
          { who: "doyun", text: "드론이 방금 A를 지났어. 1초마다 오른쪽 2칸, 위로 1칸씩 똑같이 날아." },
          { who: "junho", text: "1초, 2초, 3초! 지나는 자리마다 점을 찍을게." },
        ],
        prop: { item: "phone" },
      },
      {
        scene: "park",
        actors: [{ who: "junho", mood: "happy" }, { who: "minseo", mood: "thinking" }],
        lines: [
          { who: "junho", text: "다 모아도 띄엄띄엄 점\u00a0몇\u00a0개뿐이겠네. A보다 전은 없고!" },
          { who: "minseo", text: "그럼 1.5초일 때 드론은 어디에도 없는\u00a0걸까?" },
        ],
      },
      {
        scene: "park",
        actors: [{ who: "doyun", mood: "thinking" }, { who: "pago", mood: "happy", pose: "point" }],
        lines: [
          { who: "doyun", text: "A에 오기 1초 전에도 드론은 날고 있었는데." },
          { who: "pago", text: "3.5초 뒤도, 1초 전도 빠짐없이 자리를 모두 모으면 어떤 모양일까요?" },
        ],
      },
    ],
  },

  steps: [
    {
      id: "walk",
      title: "방향벡터로 걷기",
      blocks: [
        {
          type: "widget",
          widget: "H3VecLineWalker",
          params: { mode: "direction", A: [-2, -1], u: [2, 1], t: 1 },
          caption: "t를 1, 2, 3으로 바꿔 보세요. 초록 점 P는 A에서 파란 화살표를 몇 번 이어 붙인 곳인가요?",
        },
        {
          type: "text",
          md: `초록 점 P는 A에서 파란 화살표 $${U("\\vec{u}")}$를 $${G("t")}$번 이어 붙인 곳이에요. 위치벡터로 쓰면 $\\vec{p} = \\vec{a} + ${G("t")}${U("\\vec{u}")}$예요($\\vec{a}$는 A의 위치벡터).

직선이 어느 쪽으로 뻗는지 알려 주는 이 화살표 $${U("\\vec{u}")}$를 **방향벡터**라고 해요. 좌표로 풀면 $x$, $y$마다 '출발 좌표 + $t$ × 한 걸음'이에요.`,
        },
        { type: "math", tex: `(x, y) = (x_1 + ${G("t")}\\,${U("u_1")},\\ y_1 + ${G("t")}\\,${U("u_2")})` },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "점 A$(1, 2)$에서 방향벡터 $\\vec{u} = (3, -1)$로 $t = 2$만큼 걸은 점 P는 어디일까요?",
            choices: ["$(7, 0)$", "$(4, 1)$", "$(7, 4)$", "$(6, -2)$"],
            hints: ["$\\vec{u}$를 두 번 이어 붙이면 가로로 몇 칸, 세로로 몇 칸인가요?", "$(1 + 2 \\times 3,\\ 2 + 2 \\times (-1))$이에요."],
            answer: 0,
            explain: "$2\\vec{u} = (6, -2)$이므로 P$= (1 + 6, 2 - 2) = (7, 0)$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "점 A에서 방향벡터 $\\vec{u}$로 $t$걸음 간 점: $\\vec{p} = \\vec{a} + t\\vec{u}$",
        },
      ],
    },
    {
      id: "trail",
      title: "발자국을 모두 모으면 직선",
      blocks: [
        {
          type: "widget",
          widget: "H3VecLineWalker",
          params: { mode: "direction", A: [-2, -1], u: [2, 1], t: 1, trail: true },
          caption: "t를 −4부터 4까지 끝에서 끝으로 옮겨 보세요. 반걸음(0.5)일 때 점은 어디에 있나요? 파란 끝점을 끌어 방향도 바꿔 보세요.",
        },
        {
          type: "anim",
          anim: "H3DroneTrailLine",
          caption: "드론의 발자국을 t가 음수일 때, 분수일 때까지 하나씩 모으면 어떤 모양이 되는지 보세요.",
        },
        {
          type: "check",
          key: "trail.2",
          question: {
            kind: "choice",
            prompt: "점 A$(-2, -1)$을 지나고 방향벡터가 $\\vec{u} = (2, 1)$인 직선 위에 있는 점은 어느 것일까요?",
            choices: ["$(4, 2)$", "$(4, 3)$", "$(0, 2)$", "$(3, 1)$"],
            hints: ["A에서 그 점까지의 화살표가 $\\vec{u}$의 몇 배인지 확인해요.", "$(4, 2) - (-2, -1) = (6, 3)$은 $\\vec{u}$의 몇 배인가요?"],
            answer: 0,
            explain: "$(4, 2) - (-2, -1) = (6, 3) = 3\\vec{u}$이니 $t = 3$인 점이에요. 다른 점들은 A에서의 화살표가 $(2, 1)$의 실수배가 아니에요.",
          },
        },
        {
          type: "text",
          md: `발자국을 말로 정리해 볼게요. $t$가 음수면 뒤로 걸어요. $t$가 0.5처럼 분수이면 반걸음이에요. $t$에 **모든 실수**를 넣어 생긴 점을 다 모으면, A를 지나고 $${U("\\vec{u}")}$ 방향으로 뻗은 **직선**이 돼요.

그래서 $\\vec{p} = \\vec{a} + t\\vec{u}$ ($t$는 실수)를 이 직선의 **벡터방정식**이라고 해요. 직선 위의 점마다 $t$가 딱 하나씩 정해져요.`,
        },
        {
          type: "callout",
          tone: "idea",
          md: "점 P가 직선 위에 있다 ⟺ $\\overrightarrow{AP}$가 방향벡터 $\\vec{u}$의 실수배 ($\\overrightarrow{AP} = t\\vec{u}$)",
        },
      ],
    },
    {
      id: "equation",
      title: "t를 없애면 방정식",
      blocks: [
        {
          type: "widget",
          widget: "H3VecLineWalker",
          params: { mode: "direction", A: [1, -2], u: [2, 3], t: 1, trail: true, showEq: true, view: [-5, 6, -5, 6] },
          caption: "t를 바꿔도 값 표시줄 맨 아래의 '직선' 식은 그대로예요. P의 좌표를 넣으면 두 분수가 정말 같은지 확인해 보세요.",
        },
        {
          type: "text",
          md: `$x = 1 + 2t$, $y = -2 + 3t$에서 $t$를 각각 구하면 $t = \\frac{x - 1}{2}$, $t = \\frac{y + 2}{3}$예요. 같은 $t$이니 두 식을 등호로 이어요.

방향벡터 $(u_1, u_2)$로 가로 $u_1$칸에 세로 $u_2$칸 가니, 이 직선의 **기울기는 $\\frac{u_2}{u_1}$**예요. 고1의 '기울기와 한 점으로 직선 쓰기'와 같은 직선이에요.`,
        },
        { type: "math", tex: "\\frac{x - x_1}{u_1} = \\frac{y - y_1}{u_2}" },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "점 $(3, -1)$을 지나고 방향벡터가 $(4, 5)$인 직선의 방정식은 무엇일까요?",
            choices: ["$\\frac{x - 3}{4} = \\frac{y + 1}{5}$", "$\\frac{x + 3}{4} = \\frac{y - 1}{5}$", "$\\frac{x - 4}{3} = \\frac{y - 5}{-1}$", "$\\frac{x - 3}{5} = \\frac{y + 1}{4}$"],
            hints: ["분자에는 지나는 점, 분모에는 방향벡터가 들어가요.", "$y - (-1) = y + 1$이에요."],
            answer: 0,
            explain: "분자는 $x - 3$, $y - (-1)$, 분모는 방향벡터 $4$, $5$예요. 세 번째 보기는 점과 방향벡터를 바꿔 쓴 것이에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          title: "분모가 0이면",
          md: "방향벡터의 성분이 0이면 분수로 쓸 수 없어요. 예를 들어 $\\vec{u} = (0, 1)$이면 오른쪽으로는 한 칸도 안 가니 $x$가 늘 $x_1$이에요. 이때 직선은 $x = x_1$이에요.",
        },
      ],
    },
    {
      id: "normal",
      title: "법선벡터: 수직인 쪽으로만",
      blocks: [
        {
          type: "widget",
          widget: "H3VecLineWalker",
          params: { mode: "normal", A: [-1, 1], n: [1, 2], P: [2, 2], showEq: true },
          caption: "초록 점 P를 끌어 보라 화살표와 수직이 되는 곳을 찾아보세요. 그런 곳을 여러 개 찾으면 어떤 모양으로 늘어서나요?",
        },
        {
          type: "text",
          md: `이번에는 방향 대신 **직선과 수직인 화살표** $${N("\\vec{n}")}$을 정해요. 이것을 **법선벡터**라고 해요. 점 P가 직선 위에 있으면 $${G("\\overrightarrow{AP}")}$가 $${N("\\vec{n}")}$과 수직이라 내적이 0이에요.

$\\vec{n} = (a, b)$, A$(x_1, y_1)$이면 $${N("\\vec{n}")} \\cdot ${G("\\overrightarrow{AP}")} = a(x - x_1) + b(y - y_1) = 0$이에요. 정리하면 $ax + by + c = 0$ 꼴이 돼요. 거꾸로, **$x$와 $y$의 계수 $(a, b)$가 법선벡터**예요.`,
        },
        { type: "math", tex: `${N("a")}(x - x_1) + ${N("b")}(y - y_1) = 0` },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "점 P를 옮겨 A가 아닌 곳에서 $\\vec{n} \\cdot \\overrightarrow{AP} = 0$이 되게 해 보세요.",
            widget: "H3VecLineWalker",
            params: { mode: "normal", A: [-1, 1], n: [1, 2], P: [2, 2], lock: ["n"] },
            goal: (s) => {
              const t = st(s);
              return !!t && t.mode === "normal" && t.dotN === 0 && !same(t.P, -1, 1);
            },
            hints: ["$\\overrightarrow{AP}$가 $(1, 2)$와 수직이려면 $1 \\times p + 2 \\times q = 0$이에요.", "A에서 오른쪽으로 2칸, 아래로 1칸 가 보세요."],
            explain: "$\\overrightarrow{AP} = (2, -1)$이면 $1 \\times 2 + 2 \\times (-1) = 0$이에요. 그래서 P$(1, 0)$, 또 P$(-3, 2)$, P$(3, -1)$ 같은 점이 모두 직선 $x + 2y - 1 = 0$ 위에 있어요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "직선 $ax + by + c = 0$의 법선벡터는 $(a, b)$. 한 점과 법선벡터로 직선을 쓰는 식: $a(x - x_1) + b(y - y_1) = 0$",
        },
      ],
    },
    {
      id: "space",
      title: "공간의 직선도 같은 방법으로",
      blocks: [
        {
          type: "widget",
          widget: "H3VecSpace",
          params: { mode: "line", A: [1, -1, 0], u: [1, 1, 1], t: 1, showEq: true },
          caption: "t를 바꿔 초록 점을 걷게 하고, 화면을 끌어 돌려 보세요. 방향벡터 u의 성분을 바꾸면 직선은 어떻게 기울어지나요?",
        },
        {
          type: "text",
          md: `기울기로 쓰던 방법은 평면에서만 통하지만, 방향벡터는 공간에서도 그대로 써요. A$(x_1, y_1, z_1)$에서 $\\vec{u} = (u_1, u_2, u_3)$로 $t$걸음 가면 $\\vec{p} = \\vec{a} + t\\vec{u}$예요.

$x$, $y$, $z$마다 $t$를 구해 등호로 이으면 공간의 직선의 방정식이 돼요. 분모가 하나 늘었을 뿐이에요.`,
        },
        { type: "math", tex: "\\frac{x - x_1}{u_1} = \\frac{y - y_1}{u_2} = \\frac{z - z_1}{u_3}" },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "직선 $\\frac{x - 1}{2} = \\frac{y - 2}{-1} = \\frac{z - 3}{1}$ 위에 있는 점은 어느 것일까요?",
            choices: ["$(3, 1, 4)$", "$(3, 3, 4)$", "$(2, -1, 1)$", "$(1, 2, 4)$"],
            hints: ["세 분수가 모두 같은 값($t$)이 되는 점을 찾아요.", "$(3, 1, 4)$를 넣으면 $\\frac{2}{2}$, $\\frac{-1}{-1}$, $\\frac{1}{1}$이에요."],
            answer: 0,
            explain: "$(3, 1, 4)$를 넣으면 세 분수가 모두 1이에요. $t = 1$, 곧 $(1, 2, 3)$에서 $(2, -1, 1)$을 한 번 간 점이에요. 세 번째 보기는 방향벡터를 점으로 착각한 것이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "두 직선이 이루는 각도, 수직·평행도 **방향벡터끼리** 비교해요. 방향벡터의 내적이 0이면 두 직선은 수직, 한쪽이 다른 쪽의 실수배이면 평행이에요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-t",
      question: "t는 뭐예요? 왜 굳이 넣어요?",
      answer: [
        {
          type: "text",
          md: "$t$는 '몇 걸음 갔는지'(드론이라면 몇 초 지났는지)예요. 직선 위의 점을 하나씩 부르는 이름표 역할을 해요. $t = 0$이면 A, $t = 1$이면 A에서 한 걸음 간 곳이에요.",
        },
      ],
      children: [
        {
          id: "why-t-negative",
          question: "t가 음수면 어떻게 돼요?",
          answer: [
            {
              type: "text",
              md: "벡터에 음수를 곱하면 방향이 뒤집혀요. 그래서 $t = -1$이면 A에서 뒤로 한 걸음 간 곳이에요. 앞으로도 뒤로도 끝없이 가니 반직선이 아니라 직선이 돼요.",
            },
          ],
          leadsTo: "h3-vector",
        },
      ],
    },
    {
      id: "why-slope",
      question: "기울기로 쓰던 직선이랑 같은 거예요?",
      answer: [
        {
          type: "text",
          md: "네. 방향벡터 $(u_1, u_2)$는 '가로 $u_1$칸에 세로 $u_2$칸'이니 기울기가 $\\frac{u_2}{u_1}$이에요. $\\frac{x - x_1}{u_1} = \\frac{y - y_1}{u_2}$의 양변에 $u_2$를 곱하면 $y - y_1 = \\frac{u_2}{u_1}(x - x_1)$, 고1에서 배운 꼴이 돼요.",
        },
      ],
      children: [
        {
          id: "why-slope-vertical",
          question: "그럼 방향벡터가 더 좋은 점은 뭐예요?",
          answer: [
            {
              type: "text",
              md: "세로로 곧게 선 직선은 기울기가 없지만 방향벡터 $(0, 1)$로는 쓸 수 있어요. 그리고 공간에서는 '기울기' 하나로 방향을 말할 수 없지만 방향벡터는 성분만 하나 늘리면 돼요.",
            },
          ],
          leadsTo: "h1-line-equation",
        },
      ],
    },
    {
      id: "why-normal",
      question: "왜 x, y의 계수가 법선벡터예요?",
      answer: [
        {
          type: "text",
          md: "$ax + by + c = 0$ 위의 두 점 P$(x, y)$, A$(x_1, y_1)$을 넣고 빼면 $a(x - x_1) + b(y - y_1) = 0$이에요. 이것은 $(a, b) \\cdot \\overrightarrow{AP} = 0$, 곧 $(a, b)$가 직선 위의 어떤 화살표와도 수직이라는 뜻이에요.",
        },
      ],
      children: [
        {
          id: "why-normal-dot",
          question: "내적이 0이면 왜 수직이었죠?",
          answer: [
            {
              type: "text",
              md: "내적은 한 화살표의 길이 × 다른 화살표의 그림자 길이예요. 수직이면 그림자가 점으로 쪼그라들어 길이가 0이니 내적도 0이에요.",
            },
          ],
          leadsTo: "h3-dot-product",
        },
      ],
    },
    {
      id: "why-space-normal",
      question: "공간에서는 법선벡터 하나로 직선을 못 만들어요?",
      answer: [
        {
          type: "text",
          md: "공간에서는 한 화살표와 수직인 방향이 아주 많아요. 연필을 책상에 세우면, 연필과 수직인 방향은 책상 면 위의 모든 방향이에요. 그래서 '$\\vec{n}$과 수직인 곳'을 모으면 직선이 아니라 **평면**이 돼요. 다음 레슨에서 다뤄요.",
        },
      ],
      children: [
        {
          id: "why-space-normal-plane",
          question: "평면에 수직인 직선은 어떤 거였죠?",
          answer: [
            {
              type: "text",
              md: "직선이 평면 위의 한 점을 지나는 서로 다른 두 직선과 수직이면, 그 평면 위의 모든 직선과 수직이에요. 이런 직선을 평면에 수직이라고 했어요.",
            },
          ],
          leadsTo: "h3-space-lines-planes",
        },
      ],
    },
    {
      id: "why-learn",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "로봇 팔이나 드론이 곧게 움직이는 길, 레이저가 나아가는 길, 3D 게임에서 총알이 날아가는 길이 모두 $\\vec{p} = \\vec{a} + t\\vec{u}$예요. 컴퓨터는 $t$를 조금씩 늘리며 위치를 계산해요.",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "warmup-point",
      title: "몸풀기: 두 걸음 뒤",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "점 A$(2, -1)$에서 방향벡터 $\\vec{u} = (1, 3)$으로 $t = 2$만큼 간 점의 $y$좌표는 얼마일까요?",
        answer: 5,
        hints: ["세로로 한 걸음에 3칸씩 올라가요.", "$-1 + 2 \\times 3$이에요."],
        explain: "$y = -1 + 2 \\times 3 = 5$예요. 점은 $(4, 5)$예요.",
      },
    },
    {
      id: "warmup-walk",
      title: "몸풀기: 별까지 걷기",
      level: 1,
      question: {
        kind: "puzzle",
        prompt: "걸음 수 $t$를 바꿔 초록 점 P를 별(★) $(2, 1)$에 보내 보세요.",
        widget: "H3VecLineWalker",
        params: { mode: "direction", A: [-2, -1], u: [2, 1], t: 0.5, targets: [[2, 1]], lock: ["A", "u"] },
        goal: (s) => {
          const t = st(s);
          return !!t && t.mode === "direction" && same(t.P, 2, 1);
        },
        hints: ["A$(-2, -1)$에서 별까지 가로로 몇 칸인가요?", "가로 4칸 = 파란 화살표(가로 2칸) 두 번이에요."],
        explain: "별까지 $(4, 2) = 2\\vec{u}$이므로 $t = 2$예요.",
      },
    },
    {
      id: "aim-star",
      title: "방향을 맞춰 별 지나기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "점 A는 그대로 두고 파란 방향벡터의 끝을 옮겨, 직선이 별(★) $(1, 3)$을 지나게 해 보세요.",
        widget: "H3VecLineWalker",
        params: { mode: "direction", A: [-2, -1], u: [2, 1], t: 1, trail: true, targets: [[1, 3]], lock: ["A"] },
        goal: (s) => {
          const t = st(s);
          return !!t && t.mode === "direction" && t.through === 1;
        },
        hints: ["A에서 별까지의 화살표를 구해요: $(1, 3) - (-2, -1)$.", "방향벡터가 $(3, 4)$의 실수배이면 돼요."],
        explain: "A에서 별까지가 $(3, 4)$이니 방향벡터를 $(3, 4)$로 하면 $t = 1$에서 별에 닿아요. $(-3, -4)$도 같은 직선이에요.",
      },
    },
    {
      id: "normal-eq",
      title: "법선벡터로 직선 쓰기",
      level: 2,
      question: {
        kind: "choice",
        prompt: "점 $(2, -1)$을 지나고 법선벡터가 $\\vec{n} = (3, 2)$인 직선의 방정식은 무엇일까요?",
        choices: ["$3x + 2y - 4 = 0$", "$2x + 3y - 1 = 0$", "$3x + 2y + 4 = 0$", "$3x - 2y - 8 = 0$"],
        hints: ["$3(x - 2) + 2(y - (-1)) = 0$을 펼쳐요.", "$3x - 6 + 2y + 2 = 0$이에요."],
        answer: 0,
        explain: "$3(x - 2) + 2(y + 1) = 3x + 2y - 4 = 0$이에요. $(2, -1)$을 넣으면 $6 - 2 - 4 = 0$으로 맞아요.",
      },
    },
    {
      id: "boss-two-stars",
      title: "보스: 법선벡터로 두 별 꿰기",
      level: 3,
      question: {
        kind: "puzzle",
        prompt: "보라 법선벡터 $\\vec{n}$의 끝을 옮겨, A$(-1, 1)$을 지나고 $\\vec{n}$에 수직인 직선이 두 별(★) $(3, 3)$, $(-3, 0)$을 모두 지나게 해 보세요.",
        widget: "H3VecLineWalker",
        params: { mode: "normal", A: [-1, 1], n: [1, 2], P: [2, 2], showLine: true, targets: [[3, 3], [-3, 0]], lock: ["A"] },
        goal: (s) => {
          const t = st(s);
          return !!t && t.mode === "normal" && t.through === 2;
        },
        hints: ["A에서 별 $(3, 3)$까지의 화살표는 $(4, 2)$예요. 법선벡터는 이것과 수직이어야 해요.", "$(4, 2) \\cdot (p, q) = 4p + 2q = 0$. $p = 1$이면 $q$는?"],
        explain: "직선의 방향은 $(4, 2)$, 곧 $(2, 1)$ 방향이에요. 이것과 수직인 $\\vec{n} = (1, -2)$(또는 $(-1, 2)$, $(2, -4)$)로 하면 직선 $x - 2y + 3 = 0$이 두 별을 모두 지나요.",
      },
    },
    {
      id: "boss-space-perp",
      title: "보스: 공간의 두 직선이 수직",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "두 직선 $\\frac{x - 1}{2} = \\frac{y + 1}{k} = \\frac{z}{3}$과 $x = \\frac{y}{2} = \\frac{z - 1}{-2}$가 서로 수직일 때 $k$의 값은 얼마일까요?",
        answer: 2,
        hints: ["두 직선의 방향벡터는 $(2, k, 3)$과 $(1, 2, -2)$예요.", "방향벡터의 내적이 0이어야 해요."],
        explain: "$2 \\times 1 + k \\times 2 + 3 \\times (-2) = 2k - 4 = 0$에서 $k = 2$예요.",
      },
    },
  ],

  outro: [
    {
      scene: "park",
      actors: [{ who: "junho", mood: "surprised" }, { who: "minseo", mood: "happy" }],
      lines: [
        { who: "junho", text: "점 몇\u00a0개가 아니라 직선이네! 1.5초도, 1초 전도 다 그\u00a0위에 있어." },
        { who: "minseo", text: "$t$에 모든 실수를 넣으니까 발자국이 빈틈없이 이어졌어." },
      ],
    },
    {
      scene: "park",
      actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "harin", mood: "happy" }],
      lines: [
        { who: "doyun", text: "내 드론이 날아간 길을 $\\vec{p} = \\vec{a} + t\\vec{u}$ 한\u00a0줄로 적을 수 있겠다." },
        { who: "harin", text: "그 한\u00a0줄이 직선의 벡터방정식이구나." },
      ],
    },
  ],

  summary: {
    picture: { anim: "H3DroneTrailLine" },
    tex: "\\vec{p} = \\vec{a} + t\\vec{u} \\quad (t\\text{는 실수})",
    line: "점 A에서 방향벡터로 $t$걸음 간 자리를 모든 실수 $t$에 대해 모으면 직선이에요.",
  },
};

export default lesson;
