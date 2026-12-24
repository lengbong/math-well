/**
 * 벡터를 이용한 평면과 구의 방정식(고3 기하).
 * 레슨 내내 쓰는 그림: 평면 = 법선벡터(보라 깃대)와 수직인 쪽으로만 펼쳐진 판(초록), 구 = 중심에서 같은 거리(주황 반지름)에 있는 점들.
 * 둘을 잇는 그림: 구에 접하는 판의 깃대는 반지름 방향.
 * 위젯: H3VecSpace(plane / sphere, plane + ball)
 */
import type { Lesson } from "@/content/types";
import type { H3VecSpaceState } from "@/widgets/H3VecSpace";

const sp = (s: unknown): H3VecSpaceState | null => (s && typeof s === "object" && "mode" in s && "on" in s && "n" in s ? (s as H3VecSpaceState) : null);

const N = (t: string) => `\\textcolor{#7c3aed}{${t}}`;
const G = (t: string) => `\\textcolor{#059669}{${t}}`;
const R = (t: string) => `\\textcolor{#d97706}{${t}}`;

const lesson: Lesson = {
  conceptId: "h3-vector-plane-sphere",

  hook: {
    title: "깃대 하나로 판 세우기",
    md: "아래에서 보라 깃대 $\\vec{n}$의 성분을 바꿔 보세요. 초록 판이 어떻게 기우는지, 화면을 끌어 이리저리 돌려 보세요.",
    widget: { widget: "H3VecSpace", params: { mode: "plane", A: [0, 0, 0], n: [0, 0, 2], size: 3 } },
    comic: [
      {
        scene: "home",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "harin", mood: "neutral" }],
        prop: { item: "ball" },
        lines: [
          { who: "doyun", text: "내가 만드는 3D 게임이야. 공이 굴러갈 비탈길 판을 컴퓨터에 알려 줘야 해." },
          { who: "harin", text: "판에 수직으로 깃대를 꽂고, 깃대 방향이랑 판 위의 점 하나를 알려 주면?" },
        ],
      },
      {
        scene: "home",
        actors: [{ who: "minseo", mood: "neutral", pose: "point" }, { who: "doyun", mood: "neutral" }],
        lines: [
          { who: "minseo", text: "깃대는 꽂아 둔 막대일 뿐이야. 판의 기울기도 따로 적어야 빠진 게 없지." },
          { who: "doyun", text: "좋아, 기울기 칸도 만들게." },
        ],
      },
      {
        scene: "home",
        narration: "기울기만 조금 고쳤더니",
        actors: [{ who: "doyun", mood: "worried" }, { who: "minseo", mood: "surprised" }],
        prop: { item: "phone", label: "오류!" },
        lines: [
          { who: "doyun", text: "깃대가 판이랑 직각이 아니라고 오류가 떠." },
          { who: "minseo", text: "둘 다 꼼꼼히 적었는데, 왜 서로 안 맞지?" },
        ],
      },
      {
        scene: "home",
        actors: [{ who: "minseo", mood: "thinking", pose: "think" }, { who: "pago", mood: "neutral" }],
        lines: [{ who: "pago", text: "깃대 방향 하나와 판\u00a0위의 한 점만 알려 주면 판\u00a0전체가 정해질까요?" }],
      },
    ],
  },

  steps: [
    {
      id: "plane",
      title: "법선벡터와 수직인 곳만 모으기",
      blocks: [
        {
          type: "widget",
          widget: "H3VecSpace",
          params: { mode: "plane", A: [1, 1, 1], n: [0, 0, 2], Q: [2, 3, 2], lock: ["n"] },
          caption: "초록 점 Q의 좌표를 바꿔 보세요. 값 표시줄의 내적이 0이 될 때 Q는 어디에 있나요?",
        },
        {
          type: "anim",
          anim: "H3FlagpolePlane",
          caption: "깃대와 직각인 화살표의 끝점을 하나씩 모으면 어떤 모양이 되는지, 깃대를 기울이면 어떻게 되는지 보세요.",
        },
        {
          type: "check",
          key: "plane.see",
          question: {
            kind: "choice",
            prompt: "이번에는 깃대의 방향은 그대로 두고, 점 A만 깃대를 따라 위로 조금 옮겨 꽂았어요. 판은 어떻게 될까요?",
            choices: ["기울기는 그대로인 채 나란히 옮겨 가요", "깃대 방향이 같으니 판도 지금 그대로예요", "지금보다 더 가파르게 기울어요"],
            answer: 0,
            hints: ["깃대와 직각인 화살표의 방향은 바뀌나요?", "그 화살표들이 어느 점에서 출발하는지도 생각해 보세요."],
            explain: "깃대 방향이 같으니 직각인 화살표의 방향도 그대로예요. 그런데 화살표가 출발하는 점 A가 옮겨졌으니, 판은 기울기를 지킨 채 새 A를 지나는 자리로 나란히 옮겨 가요. 판을 정하려면 방향과 점이 둘 다 필요해요.",
          },
        },
        {
          type: "text",
          md: `점 A에 깃대 $${N("\\vec{n}")}$을 꽂아요. A에서 Q로 가는 화살표 $${G("\\overrightarrow{AQ}")}$가 깃대와 **수직**이면 Q는 판 위에 있어요. 이런 Q를 모두 모은 것이 A를 지나고 $${N("\\vec{n}")}$에 수직인 **평면**이에요.

$${N("\\vec{n}")}$을 평면의 **법선벡터**라고 해요. 수직이면 내적이 0이었으니, 평면 위의 점 P는 아래 식을 만족해요. 지난 레슨의 '법선벡터로 직선 쓰기'에서 성분이 하나 늘었을 뿐이에요.`,
        },
        { type: "math", tex: `${N("\\vec{n}")} \\cdot (\\vec{p} - \\vec{a}) = 0` },
        {
          type: "check",
          key: "plane.3",
          question: {
            kind: "choice",
            prompt: "점 A$(1, 1, 1)$을 지나고 법선벡터가 $\\vec{n} = (0, 0, 2)$인 평면 위에 있는 점은 어느 것일까요?",
            choices: ["$(3, -2, 1)$", "$(1, 1, 3)$", "$(0, 0, 2)$", "$(2, 2, 2)$"],
            hints: ["깃대가 똑바로 위를 향해요. 판은 바닥과 평행해요.", "$\\overrightarrow{AQ}$의 $z$성분이 0이면 내적이 0이에요."],
            answer: 0,
            explain: "$(3, -2, 1) - (1, 1, 1) = (2, -3, 0)$이고 $(0, 0, 2)$와의 내적은 $0$이에요. 이 평면은 높이가 1인 수평한 판 $z = 1$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "점 A를 지나고 법선벡터가 $\\vec{n}$인 평면: $\\vec{n} \\cdot (\\vec{p} - \\vec{a}) = 0$. 한 점과 깃대 방향만 알면 판이 하나로 정해져요.",
        },
      ],
    },
    {
      id: "equation",
      title: "성분으로 풀면 ax + by + cz + d = 0",
      blocks: [
        {
          type: "widget",
          widget: "H3VecSpace",
          params: { mode: "plane", A: [1, 1, 1], n: [1, 1, 2], showEq: true },
          caption: "n의 성분을 바꾸면서 값 표시줄의 '평면' 식을 보세요. x, y, z 앞의 수는 무엇과 같나요?",
        },
        {
          type: "text",
          md: `$\\vec{n} = (${N("a")}, ${N("b")}, ${N("c")})$, A$(x_1, y_1, z_1)$, P$(x, y, z)$로 내적을 풀어 쓰면 아래 식이 돼요. 괄호를 펼치면 $${N("a")}x + ${N("b")}y + ${N("c")}z + d = 0$ 꼴이에요.

그래서 평면의 방정식을 보면 **$x, y, z$의 계수가 곧 법선벡터**예요. 깃대 방향을 식에서 바로 읽을 수 있어요.`,
        },
        { type: "math", tex: `${N("a")}(x - x_1) + ${N("b")}(y - y_1) + ${N("c")}(z - z_1) = 0` },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "점 $(1, 2, -1)$을 지나고 법선벡터가 $(2, -1, 3)$인 평면의 방정식은 무엇일까요?",
            choices: ["$2x - y + 3z + 3 = 0$", "$2x - y + 3z - 3 = 0$", "$x + 2y - z - 3 = 0$", "$2x - y + 3z = 0$"],
            hints: ["$2(x - 1) - (y - 2) + 3(z + 1) = 0$을 펼쳐요.", "상수항: $-2 + 2 + 3$이에요."],
            answer: 0,
            explain: "$2x - 2 - y + 2 + 3z + 3 = 2x - y + 3z + 3 = 0$이에요. 점 $(1, 2, -1)$을 넣으면 $2 - 2 - 3 + 3 = 0$으로 맞아요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          title: "점과 법선벡터를 바꾸지 않기",
          md: "세 번째 보기 $x + 2y - z - 3 = 0$은 지나는 점의 좌표를 계수로 써 버린 것이에요. 계수 자리에는 **법선벡터**, 괄호 안에는 **지나는 점**이 들어가요.",
        },
      ],
    },
    {
      id: "sphere",
      title: "구: 중심에서 같은 거리",
      blocks: [
        {
          type: "widget",
          widget: "H3VecSpace",
          params: { mode: "sphere", C: [0, 0, 0], r: 2, targets: [[1, 2, 2]], size: 4 },
          caption: "반지름 r을 바꿔 구가 별(★)을 지나게 해 보세요. 그때 중심에서 별까지의 거리는 얼마인가요?",
        },
        {
          type: "text",
          md: `중심 C에서 거리가 $${R("r")}$인 점을 공간에서 모두 모으면 **구**예요. 점 P가 구 위에 있다는 것은 화살표 $\\overrightarrow{CP}$의 크기가 $${R("r")}$라는 뜻이에요.

$|\\vec{p} - \\vec{c}| = ${R("r")}$의 양변을 제곱하고 성분으로 풀면(공간벡터의 크기 공식) 아래의 **구의 방정식**이 돼요.`,
        },
        { type: "math", tex: `|\\vec{p} - \\vec{c}| = ${R("r")}` },
        { type: "math", tex: `(x - a)^2 + (y - b)^2 + (z - c)^2 = ${R("r")}^2` },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "중심이 원점이고 점 $(1, 2, 2)$를 지나는 구의 반지름은 얼마일까요?",
            answer: 3,
            hints: ["반지름 = 중심에서 그 점까지의 화살표의 크기예요.", "$\\sqrt{1^2 + 2^2 + 2^2}$이에요."],
            explain: "$\\sqrt{1 + 4 + 4} = 3$이에요. 그래서 이 구는 $x^2 + y^2 + z^2 = 9$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "중심 $(a, b, c)$, 반지름 $r$인 구: $(x - a)^2 + (y - b)^2 + (z - c)^2 = r^2$ — 벡터로는 $|\\vec{p} - \\vec{c}| = r$",
        },
      ],
    },
    {
      id: "read-sphere",
      title: "펼쳐진 식에서 중심과 반지름 찾기",
      blocks: [
        {
          type: "widget",
          widget: "H3VecSpace",
          params: { mode: "sphere", C: [1, -2, 1], r: 3, size: 4 },
          caption: "중심의 좌표를 바꾸면 값 표시줄의 식에서 무엇이 바뀌나요? 괄호 안의 부호를 눈여겨보세요.",
        },
        {
          type: "text",
          md: `식이 $x^2 + y^2 + z^2 - 2x + 4y - 2z - 3 = 0$처럼 펼쳐져 있으면, $x$끼리·$y$끼리·$z$끼리 모아 **완전제곱식**으로 묶어요.

$x^2 - 2x = (x - 1)^2 - 1$, $y^2 + 4y = (y + 2)^2 - 4$, $z^2 - 2z = (z - 1)^2 - 1$이니 식은 $(x - 1)^2 + (y + 2)^2 + (z - 1)^2 = 9$예요. 중심 $(1, -2, 1)$, 반지름 3이에요. 괄호 안이 $+2$이면 중심 좌표는 $-2$예요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "구 $x^2 + y^2 + z^2 - 2x + 4y - 6z + 5 = 0$의 반지름은 얼마일까요?",
            answer: 3,
            hints: ["$(x - 1)^2 - 1$, $(y + 2)^2 - 4$, $(z - 3)^2 - 9$로 바꿔요.", "$(x - 1)^2 + (y + 2)^2 + (z - 3)^2 = 1 + 4 + 9 - 5$예요."],
            explain: "$(x - 1)^2 + (y + 2)^2 + (z - 3)^2 = 14 - 5 = 9$이므로 중심 $(1, -2, 3)$, 반지름 $3$이에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          title: "우변이 반지름이 아니라 반지름의 제곱",
          md: "$(x - 1)^2 + (y + 2)^2 + (z - 3)^2 = 9$의 반지름은 9가 아니라 $\\sqrt{9} = 3$이에요.",
        },
      ],
    },
    {
      id: "tangent",
      title: "구에 접하는 판",
      blocks: [
        {
          type: "widget",
          widget: "H3VecSpace",
          params: { mode: "plane", A: [1, 2, 2], n: [0, 0, 1], ball: [0, 0, 0, 3], size: 3, showEq: true },
          caption: "분홍 구 위의 점 A$(1, 2, 2)$에서 판이 구에 딱 접하게 하려면 깃대 n을 어느 쪽으로 세워야 할까요?",
        },
        {
          type: "text",
          md: `구 위의 점 A에서 판이 구에 살짝 닿기만 하는(접하는) 경우를 생각해요. 이때 깃대는 **중심에서 A로 가는 반지름 방향**이어야 해요. 원의 접선이 반지름과 수직이었던 것과 같아요.

그래서 접하는 평면의 법선벡터는 중심 C에서 접점 A로 가는 화살표 $\\overrightarrow{CA}$예요. 아래 퍼즐에서 직접 깃대를 세워 확인해 보세요.`,
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "깃대 $\\vec{n}$의 성분을 바꿔, A$(1, 2, 2)$를 지나는 판이 구 $x^2 + y^2 + z^2 = 9$에 접하게 해 보세요.",
            widget: "H3VecSpace",
            params: { mode: "plane", A: [1, 2, 2], n: [0, 0, 1], ball: [0, 0, 0, 3], size: 3 },
            goal: (s) => {
              const t = sp(s);
              return !!t && t.mode === "plane" && t.tangent;
            },
            hints: ["깃대는 구의 중심 O에서 A로 가는 방향이어야 해요.", "$\\overrightarrow{OA} = (1, 2, 2)$예요."],
            explain: "중심이 원점이니 $\\overrightarrow{OA} = (1, 2, 2)$예요. $\\vec{n} = (1, 2, 2)$(또는 그 실수배, 예: $(-1, -2, -2)$)이면 판 $x + 2y + 2z - 9 = 0$이 구에 접해요. 중심에서 판까지의 거리가 반지름 3과 같아요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "구 위의 점 A에서 구에 접하는 평면: 법선벡터가 $\\overrightarrow{CA}$인 평면 $\\overrightarrow{CA} \\cdot (\\vec{p} - \\vec{a}) = 0$",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-one-normal",
      question: "왜 깃대 방향 하나로 판 전체가 정해져요?",
      answer: [
        {
          type: "text",
          md: "연필을 책상에 수직으로 세워 보세요. 연필과 수직인 방향은 책상 면 위의 모든 방향이고, 그 방향들로만 움직이면 책상 면을 벗어나지 않아요. 판이 지나는 한 점까지 정하면 판이 하나로 정해져요.",
        },
      ],
      children: [
        {
          id: "why-one-normal-perp",
          question: "직선이 평면에 수직이라는 건 정확히 뭐였죠?",
          answer: [
            {
              type: "text",
              md: "직선이 평면과 한 점에서 만나고, 그 점을 지나는 평면 위의 모든 직선과 수직인 것이에요. 실제로는 그 점을 지나는 평면 위의 서로 다른 두 직선과 수직인지만 확인해도 돼요.",
            },
          ],
          leadsTo: "h3-space-lines-planes",
        },
      ],
    },
    {
      id: "why-coeff",
      question: "왜 x, y, z의 계수가 법선벡터예요?",
      answer: [
        {
          type: "text",
          md: "평면 $ax + by + cz + d = 0$ 위의 두 점을 넣고 빼면 $d$가 사라져 $a(x - x_1) + b(y - y_1) + c(z - z_1) = 0$이 남아요. 이것은 $(a, b, c)$와 판 위의 어떤 화살표의 내적도 0, 곧 수직이라는 뜻이에요.",
        },
      ],
      children: [
        {
          id: "why-coeff-line",
          question: "평면의 직선에서도 그랬던 것 같은데요?",
          answer: [
            {
              type: "text",
              md: "맞아요. 좌표평면에서 직선 $ax + by + c = 0$의 법선벡터가 $(a, b)$였어요. 좌표공간에서는 같은 꼴의 식이 직선이 아니라 평면이 되고, 법선벡터에 성분이 하나 늘어요.",
            },
          ],
          leadsTo: "h3-vector-line",
        },
      ],
    },
    {
      id: "why-square",
      question: "구의 방정식에는 왜 제곱이 들어가요?",
      answer: [
        {
          type: "text",
          md: "'중심까지의 거리가 $r$'를 식으로 써 볼게요. 거리는 $x - a$, $y - b$, $z - c$를 각각 제곱해 더한 값의 제곱근이고, 이것이 $r$과 같아요. 제곱근이 거추장스러워서 양변을 제곱한 것이 구의 방정식이에요. 거리가 음수일 리 없으니 제곱해도 같은 뜻이에요.",
        },
      ],
      children: [
        {
          id: "why-square-distance",
          question: "공간에서 두 점 사이의 거리 공식은 어디서 나와요?",
          answer: [
            {
              type: "text",
              md: "두 점을 마주 보는 꼭짓점으로 하는 상자를 그리면, 거리는 상자의 대각선이에요. 바닥에서 한 번, 세로로 한 번 피타고라스 정리를 써서 구해요.",
            },
          ],
          leadsTo: "h3-space-coordinates",
        },
      ],
    },
    {
      id: "why-tangent",
      question: "접하는 판의 깃대가 왜 반지름 방향이에요?",
      answer: [
        {
          type: "text",
          md: "구에 접하는 판에서 중심과 가장 가까운 점이 바로 닿는 점 A예요. 판 위의 다른 점은 모두 구 바깥이라 더 멀어요. 한 점에서 판까지 가장 짧은 길은 판에 수직인 길이니, 반지름 CA가 판에 수직이에요.",
        },
      ],
      children: [
        {
          id: "why-tangent-circle",
          question: "원에서도 같은 이야기가 있었나요?",
          answer: [
            {
              type: "text",
              md: "네. 원의 접선은 접점을 지나는 반지름과 수직이었어요(중3). 구를 중심과 접점을 지나는 평면으로 자르면, 바로 그 원과 접선의 그림이 나와요.",
            },
          ],
          leadsTo: "m3-tangent-line",
        },
      ],
    },
    {
      id: "why-learn",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "3D 게임에서 공이 벽에 부딪혔는지 알려면 '공의 중심에서 벽(평면)까지의 거리가 반지름보다 작은가'를 계산해요. 벽은 법선벡터로, 공은 중심과 반지름으로 저장해요. 빛이 벽에 비칠 때의 밝기도 벽의 법선벡터와 빛의 방향의 내적으로 계산해요.",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "warmup-normal",
      title: "몸풀기: 깃대 읽기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "평면 $2x - y + 3z - 5 = 0$의 법선벡터는 어느 것일까요?",
        choices: ["$(2, -1, 3)$", "$(2, 1, 3)$", "$(2, -1, -5)$", "$(-1, 3, -5)$"],
        answer: 0,
        hints: ["$x$, $y$, $z$ 앞의 수를 차례로 읽어요.", "상수항 $-5$는 법선벡터에 들어가지 않아요."],
        explain: "계수를 차례로 읽으면 $(2, -1, 3)$이에요.",
      },
    },
    {
      id: "warmup-radius",
      title: "몸풀기: 반지름 읽기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "구 $(x - 1)^2 + (y + 2)^2 + z^2 = 16$의 반지름은 얼마일까요?",
        answer: 4,
        hints: ["우변은 반지름의 제곱이에요.", "$r^2 = 16$이에요."],
        explain: "$r^2 = 16$이므로 $r = 4$예요. 중심은 $(1, -2, 0)$이에요.",
      },
    },
    {
      id: "tilt-plane",
      title: "판을 기울여 두 별 지나기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "깃대 $\\vec{n}$의 성분을 바꿔, 원점을 지나는 판이 두 별(★) $(2, 0, 2)$, $(0, 2, 2)$를 모두 지나게 해 보세요.",
        widget: "H3VecSpace",
        params: { mode: "plane", A: [0, 0, 0], n: [0, 0, 1], targets: [[2, 0, 2], [0, 2, 2]], size: 3 },
        goal: (s) => {
          const t = sp(s);
          return !!t && t.mode === "plane" && t.total === 2 && t.on === 2;
        },
        hints: ["깃대는 원점에서 두 별로 가는 화살표 모두와 수직이어야 해요.", "$(a, b, c) \\cdot (2, 0, 2) = 0$이면 $a = -c$, $(a, b, c) \\cdot (0, 2, 2) = 0$이면 $b = -c$예요."],
        explain: "$a = -c$, $b = -c$이니 $c = -1$로 두면 $\\vec{n} = (1, 1, -1)$이에요(실수배도 돼요). 평면은 $x + y - z = 0$이에요.",
      },
    },
    {
      id: "sphere-star",
      title: "구를 키워 별에 닿기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "중심이 C$(1, 1, 1)$인 구의 반지름 $r$을 바꿔 구가 별(★) $(3, 3, 2)$를 지나게 해 보세요.",
        widget: "H3VecSpace",
        params: { mode: "sphere", C: [1, 1, 1], r: 2, targets: [[3, 3, 2]], lock: ["C"], size: 4 },
        goal: (s) => {
          const t = sp(s);
          return !!t && t.mode === "sphere" && t.on === 1 && t.C[0] === 1 && t.C[1] === 1 && t.C[2] === 1;
        },
        hints: ["반지름 = 중심에서 별까지의 거리예요.", "$\\overrightarrow{C\\bigstar} = (2, 2, 1)$이에요."],
        explain: "$|\\overrightarrow{C\\bigstar}| = \\sqrt{4 + 4 + 1} = 3$이므로 $r = 3$이에요.",
      },
    },
    {
      id: "boss-plane-k",
      title: "보스: 판 위에 놓인 점",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "점 A$(1, 0, 2)$를 지나고 법선벡터가 $(2, 1, -2)$인 평면이 점 $(3, k, 1)$을 지날 때, $k$의 값은 얼마일까요?",
        answer: -6,
        hints: ["$(2, 1, -2) \\cdot ((3, k, 1) - (1, 0, 2)) = 0$이에요.", "$(3, k, 1) - (1, 0, 2) = (2, k, -1)$이에요."],
        explain: "$2 \\times 2 + 1 \\times k + (-2) \\times (-1) = 6 + k = 0$에서 $k = -6$이에요.",
      },
    },
    {
      id: "boss-sphere-k",
      title: "보스: 반지름이 4가 되려면",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "구 $x^2 + y^2 + z^2 - 2x - 4y + 4z + k = 0$의 반지름이 $4$일 때, 상수 $k$의 값은 얼마일까요?",
        answer: -7,
        hints: ["완전제곱식으로 묶어요: $(x - 1)^2 + (y - 2)^2 + (z + 2)^2 = ?$", "우변은 $1 + 4 + 4 - k$이고, 이것이 $4^2$이어야 해요."],
        explain: "$(x - 1)^2 + (y - 2)^2 + (z + 2)^2 = 9 - k$이고 $9 - k = 16$이므로 $k = -7$이에요.",
      },
    },
  ],

  outro: [
    {
      scene: "home",
      actors: [{ who: "minseo", mood: "surprised" }, { who: "harin", mood: "happy" }],
      lines: [
        { who: "minseo", text: "깃대를 기울이니 판도 같이 기울어. 기울기를 따로 적으니까 어긋났던 거야." },
        { who: "harin", text: "깃대와 직각인 화살표의 끝을 다 모은 게 판이니까!" },
      ],
    },
    {
      scene: "home",
      actors: [{ who: "doyun", mood: "happy", pose: "cheer" }, { who: "pago", mood: "happy" }],
      lines: [
        { who: "doyun", text: "판 위의 점 하나와 깃대 방향만 저장했더니 오류가 사라졌어." },
        { who: "pago", text: "그 깃대가 평면의 법선벡터예요." },
      ],
    },
  ],

  summary: {
    picture: { anim: "H3FlagpolePlane" },
    tex: "\\begin{gathered} \\vec{n}\\cdot(\\vec{p} - \\vec{a}) = 0 \\\\ |\\vec{p} - \\vec{c}| = r \\end{gathered}",
    line: "평면은 법선벡터와 직각인 쪽으로, 구는 중심에서 같은 거리로 점을 모은 것이에요.",
  },
};

export default lesson;
