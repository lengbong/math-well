/**
 * 좌표공간과 구의 방정식(고3 기하, 공간좌표).
 * 레슨 내내 쓰는 그림: 방의 한 모서리 = 원점, 바닥과 벽이 만나는 세 줄눈 = x축(주황)·y축(파랑)·z축(초록).
 * 점은 x → y → z 순서로 걸어가 찍고, 두 점 사이는 '상자'의 맞은편 꼭짓점으로 본다.
 * 거리 = 상자의 대각선(피타고라스 두 번), 내분점 = 좌표마다 따로 내분, 구 = 중심에서 거리가 r인 점들.
 * 위젯: H3SpaceCoordBox(point / distance / section / sphere)
 */
import type { Lesson } from "@/content/types";
import type { H3SpaceCoordBoxState } from "@/widgets/H3SpaceCoordBox";

const sec = (s: unknown) => (s && typeof s === "object" && (s as H3SpaceCoordBoxState).mode === "section" ? (s as Extract<H3SpaceCoordBoxState, { mode: "section" }>) : null);
const sph = (s: unknown) => (s && typeof s === "object" && (s as H3SpaceCoordBoxState).mode === "sphere" ? (s as Extract<H3SpaceCoordBoxState, { mode: "sphere" }>) : null);

const lesson: Lesson = {
  conceptId: "h3-space-coordinates",

  hook: {
    title: "드론은 어디에 떠 있을까요?",
    md: "아래 그림은 방의 한 모서리예요. 바닥과 두 벽이 만나는 세 줄눈을 축으로 삼았으니, 단추로 수를 바꿔 점 P를 옮겨 보세요.",
    widget: { widget: "H3SpaceCoordBox", params: { mode: "point", P: [2, 3, 2], min: 0 } },
    comic: [
      {
        scene: "home",
        narration: "방 안에 뜬 드론",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "harin", mood: "happy" }],
        lines: [
          { who: "doyun", text: "드론이 방 모서리에서 앞으로 2, 옆으로 3만큼 간 곳 위에 떠\u00a0있어." },
          { who: "harin", text: "바닥에 좌표평면을 깔면 되겠다! 그럼 수 두\u00a0개, $(2, 3)$이네." },
        ],
      },
      {
        scene: "home",
        actors: [{ who: "junho", mood: "surprised" }, { who: "doyun", mood: "thinking", pose: "think" }],
        lines: [
          { who: "junho", text: "어? 드론을 바로 밑 바닥에 내려놔도 $(2, 3)$인데?" },
          { who: "doyun", text: "아까는 2만큼 떠 있었는데… 위치를 정확히 말하려면 수가 몇\u00a0개 필요할까?" },
        ],
      },
    ],
  },

  steps: [
    {
      id: "axes",
      title: "좌표축 세 개: 방의 모서리",
      blocks: [
        {
          type: "widget",
          widget: "H3SpaceCoordBox",
          params: { mode: "point", P: [3, 2, 3] },
          caption: "주황(x) → 파랑(y) → 초록(z) 순서로 걸어 P에 가요. '좌표평면 위의 발 보기'를 켜 보세요.",
        },
        {
          type: "text",
          md: `원점 O에서 서로 수직인 세 직선을 **x축, y축, z축**이라 하고, 이 축들로 위치를 나타내는 공간을 **좌표공간**이라고 해요.

점 P에 가려면 x축 방향으로 $a$, y축 방향으로 $b$, z축 방향으로 $c$만큼 걸어요. 이 세 수를 차례로 써서 P$(a, b, c)$로 나타내요.

두 축이 만드는 평면도 이름이 있어요. x축과 y축이 만드는 바닥이 **xy평면**, 나머지 두 벽이 **yz평면**, **zx평면**이에요. xy평면 위의 점은 높이가 0이라 $z$좌표가 0이에요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "점 P$(3, -1, 2)$에서 xy평면에 내린 수선의 발의 좌표는 무엇일까요?",
            choices: ["$(3, -1, 0)$", "$(0, -1, 2)$", "$(3, 0, 2)$", "$(0, 0, 2)$"],
            answer: 0,
            hints: ["xy평면은 바닥이에요. 바닥으로 똑바로 내려오면 무엇이 0이 되나요?"],
            explain: "바닥(xy평면)으로 수직으로 내려오면 높이만 0이 되고 $x$, $y$좌표는 그대로예요. $(3, -1, 0)$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "좌표공간의 점은 수 세 개 $(a, b, c)$. xy평면 위 → $z = 0$, yz평면 위 → $x = 0$, zx평면 위 → $y = 0$.",
        },
      ],
    },
    {
      id: "distance",
      title: "두 점 사이의 거리: 상자의 대각선",
      blocks: [
        {
          type: "widget",
          widget: "H3SpaceCoordBox",
          params: { mode: "distance", A: [0, 1, 0], B: [2, 3, 1], min: 0, max: 3 },
          caption: "A와 B를 맞은편 꼭짓점으로 하는 상자예요. 보라 점선(바닥 대각선)을 먼저 구하고, 그다음 분홍 AB를 구해요.",
        },
        {
          type: "anim",
          anim: "H3DroneBoxDiagonal",
          caption: "원점에서 드론까지 걸어간 길로 상자를 만들고, 피타고라스 정리를 어떤 순서로 두 번 쓰는지 보세요.",
        },
        {
          type: "check",
          key: "distance.see",
          question: {
            kind: "numeric",
            prompt: "드론이 점 $(2, 3, 6)$으로 날아갔어요. 원점 O에서 드론까지의 거리는 얼마일까요?",
            answer: 7,
            hints: ["원점과 드론을 맞은편 꼭짓점으로 하는 상자를 떠올려요. 바닥 대각선의 제곱부터 구해요.", "바닥 대각선의 제곱은 $2^2 + 3^2 = 13$이에요. 여기에 높이 6으로 피타고라스 정리를 한 번 더 써요."],
            explain: "바닥 대각선의 제곱은 $2^2 + 3^2 = 13$, 드론까지 거리의 제곱은 $13 + 6^2 = 49$예요. 그래서 거리는 $7$이에요.",
          },
        },
        {
          type: "text",
          md: `평면에서는 두 점 사이에 계단을 그리고 피타고라스 정리를 한 번 썼어요. 공간에서는 **두 번** 써요.

1. 바닥에서: 가로(주황)와 세로(파랑)로 보라 바닥 대각선을 구해요. (바닥 대각선)$^2$ = 가로$^2$ + 세로$^2$
2. 위로: 보라 대각선과 높이(초록)는 수직이에요. AB$^2$ = (바닥 대각선)$^2$ + 높이$^2$

그래서 AB$^2$ = 가로$^2$ + 세로$^2$ + 높이$^2$이에요. 맨 위 상자에서는 $4 + 4 + 1 = 9$라 AB = 3이에요.`,
        },
        {
          type: "text",
          md: "A$(x_1, y_1, z_1)$, B$(x_2, y_2, z_2)$이면 상자의 가로·세로·높이는 $x_2 - x_1$, $y_2 - y_1$, $z_2 - z_1$이에요.",
        },
        { type: "math", tex: "\\begin{aligned}\\overline{AB}^2 = {} & (x_2 - x_1)^2 + (y_2 - y_1)^2 \\\\ & + (z_2 - z_1)^2\\end{aligned}" },
        {
          type: "check",
          key: "distance.4",
          question: {
            kind: "numeric",
            prompt: "두 점 A$(1, 2, 3)$, B$(4, 6, 15)$ 사이의 거리는 얼마일까요?",
            answer: 13,
            hints: ["세 모서리는 $4 - 1$, $6 - 2$, $15 - 3$이에요.", "$3^2 + 4^2 + 12^2$을 계산해요."],
            explain: "$\\sqrt{3^2 + 4^2 + 12^2} = \\sqrt{9 + 16 + 144} = \\sqrt{169} = 13$이에요. 바닥 대각선은 $\\sqrt{9 + 16} = 5$, 그다음 $\\sqrt{25 + 144} = 13$으로 나눠 계산해도 돼요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "공간의 두 점 사이 거리 = 상자의 대각선. (거리)$^2$ = 가로$^2$ + 세로$^2$ + 높이$^2$. 원점과 P$(a, b, c)$ 사이는 $\\sqrt{a^2 + b^2 + c^2}$.",
        },
      ],
    },
    {
      id: "section",
      title: "내분점: 좌표마다 따로 나눠요",
      blocks: [
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "$m$과 $n$을 바꿔, 선분 AB를 $m : n$으로 나누는 주황 점 P가 $(3, 2, 2)$가 되게 해 보세요.",
            widget: "H3SpaceCoordBox",
            params: { mode: "section", A: [1, 4, 0], B: [4, 1, 3], m: 1, n: 1, min: 0 },
            goal: (s) => {
              const t = sec(s);
              return !!t && t.P[0] === 3 && t.P[1] === 2 && t.P[2] === 2;
            },
            hints: ["$x$좌표만 보면 1에서 4까지 3칸이에요. P의 $x$좌표가 3이려면 A 쪽 몇 칸, B 쪽 몇 칸이어야 할까요?", "A에서 2칸, B까지 1칸이에요. $m : n = 2 : 1$이에요."],
            explain: "$m : n = 2 : 1$이면 $x$좌표는 $\\frac{2 \\times 4 + 1 \\times 1}{3} = 3$, $y$좌표는 $\\frac{2 \\times 1 + 1 \\times 4}{3} = 2$, $z$좌표는 $\\frac{2 \\times 3 + 1 \\times 0}{3} = 2$예요. 그래서 P$(3, 2, 2)$예요.",
          },
        },
        {
          type: "text",
          md: `선분 AB 위의 점 P가 $\\overline{AP} : \\overline{PB} = m : n$이면 P는 AB를 $m : n$으로 **내분**한다고 해요.

위젯의 값 표시줄처럼 $x$, $y$, $z$좌표를 **하나씩 따로** 계산하면 돼요. 바닥에 비친 회색 그림자 선분도 똑같이 $m : n$으로 나뉘는 것처럼, 각 축 방향으로도 같은 비로 나뉘기 때문이에요. 고1에서 배운 수직선 위의 내분점 공식을 좌표마다 쓰는 거예요.`,
        },
        { type: "math", tex: "x = \\frac{mx_2 + nx_1}{m + n}" },
        {
          type: "text",
          md: "$y$좌표, $z$좌표도 같은 꼴이에요: $\\frac{my_2 + ny_1}{m + n}$, $\\frac{mz_2 + nz_1}{m + n}$.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "두 점 A$(2, -1, 4)$, B$(4, 3, 0)$을 잇는 선분 AB의 중점의 좌표는 무엇일까요?",
            choices: ["$(3, 1, 2)$", "$(1, 2, -2)$", "$(6, 2, 4)$", "$(3, 2, 2)$"],
            answer: 0,
            hints: ["중점은 $1 : 1$ 내분점이에요. 좌표마다 두 수의 평균을 구해요."],
            explain: "$\\left(\\frac{2 + 4}{2}, \\frac{-1 + 3}{2}, \\frac{4 + 0}{2}\\right) = (3, 1, 2)$예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "분자에서 $m$은 B의 좌표에, $n$은 A의 좌표에 곱해요. $m$이 커질수록 P가 A에서 멀어져 B 쪽으로 가니, B의 좌표에 $m$을 곱하는 거예요. 거꾸로 곱하지 않게 조심해요.",
        },
      ],
    },
    {
      id: "sphere",
      title: "구의 방정식: 중심에서 거리가 같은 점들",
      blocks: [
        {
          type: "widget",
          widget: "H3SpaceCoordBox",
          params: { mode: "sphere", C: [1, 2, 2], r: 1, Q: [1, 4, 2], min: 0 },
          caption: "중심과 반지름을 바꾸며 값 표시줄의 식을 보세요. 점 Q가 '구 위'가 되는 때는 언제인가요?",
        },
        {
          type: "text",
          md: `공의 겉면, 곧 **구**는 중심 C에서 거리가 $r$로 같은 점들의 모임이에요. 점 P$(x, y, z)$가 구 위에 있으려면 $\\overline{CP} = r$이어야 해요.

거리 공식을 쓰고 양변을 제곱하면 제곱근이 사라져요. 이것이 **구의 방정식**이에요. 원의 방정식에 $z$ 항 하나가 더 붙은 꼴이에요.`,
        },
        { type: "math", tex: "(x - a)^2 + (y - b)^2 + (z - c)^2 = r^2" },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "구 $(x - 1)^2 + (y + 2)^2 + z^2 = 9$의 중심과 반지름은 무엇일까요?",
            choices: ["중심 $(1, -2, 0)$, 반지름 $3$", "중심 $(-1, 2, 0)$, 반지름 $3$", "중심 $(1, -2, 0)$, 반지름 $9$", "중심 $(1, 2, 0)$, 반지름 $3$"],
            answer: 0,
            hints: ["$(y + 2)^2 = (y - (-2))^2$이에요.", "$z^2 = (z - 0)^2$이고, $9 = 3^2$이에요."],
            explain: "$(x - 1)^2 + (y - (-2))^2 + (z - 0)^2 = 3^2$이므로 중심은 $(1, -2, 0)$, 반지름은 $3$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "중심 $(a, b, c)$, 반지름 $r$인 구: $(x - a)^2 + (y - b)^2 + (z - c)^2 = r^2$. 특히 중심이 원점이면 $x^2 + y^2 + z^2 = r^2$.",
        },
      ],
    },
    {
      id: "touch",
      title: "구가 바닥에 닿을 때, 바닥을 자를 때",
      blocks: [
        {
          type: "widget",
          widget: "H3SpaceCoordBox",
          params: { mode: "sphere", C: [2, 2, 3], r: 2, section: true, min: 0 },
          caption: "반지름을 늘려 보세요. 구가 바닥(xy평면)에 처음 닿는 것은 반지름이 얼마일 때인가요? 더 늘리면 바닥에 무엇이 생기나요?",
        },
        {
          type: "text",
          md: `중심 C$(a, b, c)$에서 xy평면까지의 거리는 높이 $|c|$예요. 그래서

- $r < |c|$이면 구는 바닥에 닿지 않아요.
- $r = |c|$이면 구가 바닥에 한 점에서 **접해요**.
- $r > |c|$이면 바닥을 잘라 **원**이 생겨요. 방정식에 $z = 0$을 넣으면 그 원이 나와요.

잘린 원의 반지름은 중심에서 바닥까지의 수선, 반지름, 원의 반지름이 만드는 직각삼각형으로 $\\sqrt{r^2 - c^2}$이에요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "구 $(x - 1)^2 + (y - 2)^2 + (z - 2)^2 = 9$가 xy평면과 만나서 생기는 원의 반지름은 얼마일까요?",
            choices: ["$\\sqrt{5}$", "$3$", "$\\sqrt{13}$", "$1$"],
            answer: 0,
            hints: ["방정식에 $z = 0$을 넣어 보세요.", "$(x - 1)^2 + (y - 2)^2 + 4 = 9$예요."],
            explain: "$z = 0$을 넣으면 $(x - 1)^2 + (y - 2)^2 = 9 - 4 = 5$예요. 반지름은 $\\sqrt{5}$예요. $\\sqrt{3^2 - 2^2} = \\sqrt{5}$로 구해도 같아요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "중심 $(a, b, c)$, 반지름 $r$인 구가 xy평면에 접하면 $r = |c|$, yz평면에 접하면 $r = |a|$, zx평면에 접하면 $r = |b|$.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-three",
      question: "왜 수가 세 개 필요해요?",
      answer: [
        {
          type: "text",
          md: "수직선 위의 점은 수 하나, 평면 위의 점은 수 두 개(가로, 세로)로 정해졌어요. 공간에는 **높이**라는 방향이 하나 더 있어서 수 세 개가 필요해요. 큰 건물에서 친구를 찾을 때 지도 위의 자리만으로는 모자라고 '몇 층'까지 알아야 하는 것과 같아요.",
        },
      ],
      children: [
        {
          id: "why-plane-coords",
          question: "좌표평면은 어떻게 만들었죠?",
          answer: [
            {
              type: "text",
              md: "원점에서 수직으로 만나는 두 수직선(x축, y축)을 그리고, 점의 위치를 (가로, 세로) 순서쌍으로 나타냈어요. 좌표공간은 여기에 두 축 모두와 수직인 z축을 하나 더 세운 거예요.",
            },
          ],
          leadsTo: "m1-coordinate-plane",
        },
      ],
    },
    {
      id: "why-two-pythagoras",
      question: "거리 공식에 왜 제곱이 세 개예요?",
      answer: [
        {
          type: "text",
          md: "피타고라스 정리를 두 번 썼기 때문이에요. 먼저 바닥에서 가로$^2$ + 세로$^2$ = (바닥 대각선)$^2$, 그다음 (바닥 대각선)$^2$ + 높이$^2$ = (거리)$^2$. 두 식을 합치면 제곱이 세 개 더해져요.",
        },
      ],
      children: [
        {
          id: "why-plane-distance",
          question: "평면에서 두 점 사이의 거리는 어떻게 구했죠?",
          answer: [
            {
              type: "text",
              md: "두 점 사이에 가로·세로 계단을 그리고, 빗변을 피타고라스 정리로 구했어요. $\\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}$이었어요. 공간 공식은 여기에 높이 항이 하나 더 붙은 거예요.",
            },
          ],
          leadsTo: "h1-distance-points",
        },
      ],
    },
    {
      id: "why-each-coord",
      question: "내분점은 왜 좌표마다 따로 구해도 돼요?",
      answer: [
        {
          type: "text",
          md: "선분 AB를 x축에 수직으로 비추면 그림자도 같은 비율로 나뉘어요. 평행선이 선분을 같은 비로 자르기 때문이에요. y축, z축도 마찬가지라 세 좌표를 각각 수직선 위의 내분점처럼 구하면 돼요.",
        },
      ],
      children: [
        {
          id: "why-section-plane",
          question: "평면에서 내분점 공식은 어땠죠?",
          answer: [
            {
              type: "text",
              md: "A$(x_1, y_1)$, B$(x_2, y_2)$를 $m : n$으로 내분하는 점은 $\\left(\\frac{mx_2 + nx_1}{m + n}, \\frac{my_2 + ny_1}{m + n}\\right)$였어요. 공간에서는 $z$좌표도 같은 꼴로 하나 더 붙어요.",
            },
          ],
          leadsTo: "h1-section-point",
        },
      ],
    },
    {
      id: "why-sphere-like-circle",
      question: "구의 방정식은 왜 원의 방정식이랑 닮았어요?",
      answer: [
        {
          type: "text",
          md: "둘 다 '중심에서 거리가 $r$인 점들'이라는 같은 뜻을 거리 공식으로 쓴 거예요. 평면의 거리 공식에는 제곱이 두 개, 공간의 거리 공식에는 세 개라서 원의 방정식에 $(z - c)^2$ 하나가 더 붙어요.",
        },
      ],
      leadsTo: "h1-circle-equation",
    },
    {
      id: "why-learn",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "드론, 비행기, 3D 게임 속 캐릭터의 위치는 모두 수 세 개로 저장돼요. 두 물체 사이의 거리를 계산하거나 폭발 범위(구) 안에 있는지 판단할 때 이 레슨의 공식을 그대로 써요. 다음에 배울 **공간벡터**도 이 좌표 위에서 계산해요.",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "warmup-origin",
      title: "몸풀기: 원점에서의 거리",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "원점 O와 점 P$(2, -1, 2)$ 사이의 거리는 얼마일까요?",
        answer: 3,
        hints: ["$\\sqrt{a^2 + b^2 + c^2}$에 넣어요.", "$4 + 1 + 4$를 계산해요."],
        explain: "$\\sqrt{2^2 + (-1)^2 + 2^2} = \\sqrt{9} = 3$이에요.",
      },
    },
    {
      id: "warmup-midpoint",
      title: "몸풀기: 중점",
      level: 1,
      question: {
        kind: "choice",
        prompt: "두 점 A$(1, 2, 3)$, B$(5, 6, -1)$을 잇는 선분의 중점은 무엇일까요?",
        choices: ["$(3, 4, 1)$", "$(2, 2, -2)$", "$(6, 8, 2)$", "$(3, 4, 2)$"],
        answer: 0,
        hints: ["좌표마다 두 수의 평균을 구해요."],
        explain: "$\\left(\\frac{1 + 5}{2}, \\frac{2 + 6}{2}, \\frac{3 + (-1)}{2}\\right) = (3, 4, 1)$이에요.",
      },
    },
    {
      id: "complete-square",
      title: "숨은 구 찾기",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "방정식 $x^2 + y^2 + z^2 - 2x + 4y - 6z - 2 = 0$이 나타내는 구의 반지름은 얼마일까요?",
        answer: 4,
        hints: ["$x$끼리, $y$끼리, $z$끼리 모아 완전제곱식으로 바꿔요.", "$x^2 - 2x = (x - 1)^2 - 1$, $y^2 + 4y = (y + 2)^2 - 4$, $z^2 - 6z = (z - 3)^2 - 9$예요."],
        explain: "$(x - 1)^2 - 1 + (y + 2)^2 - 4 + (z - 3)^2 - 9 - 2 = 0$에서 $(x - 1)^2 + (y + 2)^2 + (z - 3)^2 = 16$이에요. 중심은 $(1, -2, 3)$, 반지름은 $4$예요.",
      },
    },
    {
      id: "three-walls",
      title: "세 벽에 닿는 공",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "방 모서리에 공을 놓아요. 공이 **바닥과 두 벽(세 좌표평면)에 모두 닿고**, 점 Q$(2, 1, 1)$을 지나도록 중심과 반지름을 맞춰 보세요.",
        widget: "H3SpaceCoordBox",
        params: { mode: "sphere", C: [2, 2, 1], r: 1, Q: [2, 1, 1], min: 0 },
        goal: (s) => {
          const t = sph(s);
          return !!t && t.touch.xy && t.touch.yz && t.touch.zx && t.onSphere;
        },
        hints: ["세 좌표평면에 모두 닿으려면 중심에서 세 평면까지의 거리가 모두 $r$이어야 해요. 중심은 $(r, r, r)$이에요.", "반지름을 1, 2, 3으로 바꿔 가며 중심을 $(r, r, r)$로 두고 Q가 구 위에 오는지 보세요."],
        explain: "중심 $(r, r, r)$에서 Q까지 거리가 $r$이어야 해요. $r = 1$이면 중심 $(1, 1, 1)$, $r = 3$이면 중심 $(3, 3, 3)$일 때 Q가 구 위에 있어요.",
      },
    },
    {
      id: "boss-radius-sum",
      title: "보스: 가능한 공 모두 찾기",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "세 좌표평면에 모두 접하고 점 $(2, 1, 1)$을 지나는 구는 두 개 있어요. 두 구의 반지름의 합은 얼마일까요?",
        answer: 4,
        hints: [
          "점 $(2, 1, 1)$은 $x, y, z$가 모두 양수인 쪽에 있으니 중심은 $(r, r, r)$이에요.",
          "$(2 - r)^2 + (1 - r)^2 + (1 - r)^2 = r^2$을 정리하면 $r$에 대한 이차방정식이 나와요.",
        ],
        explain: "구의 방정식은 $(x - r)^2 + (y - r)^2 + (z - r)^2 = r^2$이에요. 점 $(2, 1, 1)$을 넣으면 $(2 - r)^2 + 2(1 - r)^2 = r^2$, 정리하면 $2r^2 - 8r + 6 = 0$, $r^2 - 4r + 3 = 0$이에요. $r = 1$ 또는 $r = 3$이라 합은 $4$예요(근과 계수의 관계로 바로 $4$를 얻어도 돼요).",
      },
    },
  ],

  outro: [
    {
      scene: "home",
      actors: [{ who: "harin", mood: "surprised" }, { who: "junho", mood: "happy", pose: "cheer" }],
      lines: [
        { who: "harin", text: "바닥만 보고 높이를 빠뜨렸네. 높이 2까지 넣어서 $(2, 3, 2)$야." },
        { who: "junho", text: "내려놓은 드론은 $(2, 3, 0)$! 이제 안 헷갈려." },
      ],
    },
    {
      scene: "home",
      actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "minseo", mood: "happy" }],
      lines: [
        { who: "doyun", text: "드론 두 대 사이 거리도 상자의 대각선으로 재면 되겠다." },
        { who: "minseo", text: "수 세\u00a0개로 위치를 정하는 공간, 그게 좌표공간이구나." },
      ],
    },
  ],

  summary: {
    picture: { anim: "H3DroneBoxDiagonal" },
    tex: "\\begin{gathered} \\overline{AB}^2 = (x_2 - x_1)^2 \\\\ {} + (y_2 - y_1)^2 + (z_2 - z_1)^2 \\\\[10pt] (x - a)^2 + (y - b)^2 \\\\ {} + (z - c)^2 = r^2 \\end{gathered}",
    line: "두 점 사이 거리는 상자의 대각선이에요. 중심 $(a, b, c)$에서 거리가 $r$인 점들이 구예요.",
  },
};

export default lesson;
