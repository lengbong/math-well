/**
 * 접선의 방정식과 평균값 정리(고2, 미적분Ⅰ).
 * 그림 비유: "곡선에 자 대기". 곡선 위의 주황 점(접점)에 보라 자(접선)를 대고, 확대하면 곡선이 자와 겹친다.
 *   보라 계단(오른쪽 1, 위로 f′(a))이 기울기, 청록 점선은 두 끝을 잇는 직선(평균변화율).
 * 흐름: 자 대기(접선의 기울기 = f′(a)) → 점 하나 + 기울기 하나 = 접선의 방정식 → 기울기가 주어진 접선
 *   → 곡선 밖의 점에서 그은 접선 → 롤의 정리(평평한 자) → 평균값 정리(점선과 나란한 자).
 * 위젯: H2DerivUseTangentRuler
 */
import type { Lesson } from "@/content/types";
import type { H2DerivUseTangentRulerState } from "@/widgets/H2DerivUseTangentRuler";

const ruler = (s: unknown): H2DerivUseTangentRulerState | null =>
  s && typeof s === "object" && "mode" in s && "slope" in s ? (s as H2DerivUseTangentRulerState) : null;

const lesson: Lesson = {
  conceptId: "h2-tangent-line",

  hook: {
    title: "빙판 커브에서 미끄러진 차는 어디로 갈까?",
    comic: [
      {
        scene: "street",
        narration: "눈 온 다음 날, 빙판 커브길",
        actors: [{ who: "doyun", mood: "worried", pose: "point" }, { who: "junho", mood: "surprised" }],
        prop: { item: "car" },
        lines: [
          { who: "doyun", text: "어제 이 빙판 커브에서 차가 미끄러져 길\u00a0밖으로 나갔대. 다친 사람은 없고." },
          { who: "junho", text: "다행이다. 근데 어느\u00a0쪽으로 나간 거야?" },
        ],
      },
      {
        scene: "street",
        actors: [{ who: "harin", mood: "neutral", pose: "point" }, { who: "minseo", mood: "neutral" }],
        lines: [{ who: "harin", text: "커브를 돌 때 몸이 바깥으로 쏠리잖아. 그러니 차는 길과 직각으로 튕겨 나갔을 거야." }],
      },
      {
        scene: "street",
        narration: "눈 위에 남은 바큇자국",
        actors: [{ who: "doyun", mood: "neutral", pose: "point" }, { who: "harin", mood: "surprised" }],
        lines: [
          { who: "doyun", text: "자국을 봐. 곧게 나가긴 했는데 길과 직각은 아니야." },
          { who: "harin", text: "어? 왜 옆으로 튕겨 나가지 않았지?" },
        ],
      },
      {
        scene: "street",
        actors: [{ who: "minseo", mood: "thinking", pose: "think" }, { who: "junho", mood: "neutral" }],
        lines: [{ who: "minseo", text: "그럼 이 자국은 무슨 방향이지? 미끄러진 그\u00a0순간의 무엇과 같은 걸까?" }],
      },
    ],
    md: "파란 곡선을 커브길이라 생각하고 주황 점을 끌어 보세요. 점마다 곡선에 살짝 댄 **보라 자**는 길과 직각인가요, 차가 달리던 방향인가요?",
    widget: { widget: "H2DerivUseTangentRuler", params: { coeffs: [0, 0, 1], a: -1, equation: "none", triangle: false, zoom: false } },
  },

  steps: [
    {
      id: "ruler",
      title: "곡선에 자 대기: 접선",
      blocks: [
        {
          type: "text",
          md: "파란 곡선은 $y = x^2$이에요. 주황 점을 $x = 1$에 두고 **확대**를 4배, 16배로 키워 보세요. 곡선과 보라 자가 어떻게 되나요?",
        },
        {
          type: "widget",
          widget: "H2DerivUseTangentRuler",
          params: { coeffs: [0, 0, 1], a: 1, equation: "slope", view: [-3, 3, -2, 10] },
          caption: "16배로 확대하면 곡선과 보라 자를 구별할 수 있나요? 1배로 돌아와 점을 옮기면 보라 계단의 높이는 어떻게 변하나요?",
        },
        {
          type: "anim",
          anim: "H2TangentCarSlide",
          caption: "빙판에서 미끄러진 차가 어느 쪽으로 곧게 나가는지, 오른쪽 기울기 숫자와 함께 보세요.",
        },
        {
          type: "check",
          key: "ruler.see",
          question: {
            kind: "choice",
            prompt: "같은 길을 왼쪽에서 오른쪽으로 달리던 차가 이번에는 점 $(-2, 4)$에서 미끄러졌어요. 차는 어느 방향으로 곧게 나갈까요?",
            choices: [
              "오른쪽으로 1 가면 위로 4인 방향",
              "오른쪽으로 1 가면 아래로 4인 방향",
              "오른쪽으로 1 가면 아래로 2인 방향",
              "길과 직각인 방향",
            ],
            answer: 1,
            hints: ["차는 그 점에 살짝 댄 자를 따라가요. 자의 기울기는 $f'(x) = 2x$로 구해요.", "기울기가 음수이면 오른쪽으로 갈 때 아래로 가요."],
            explain: "$f'(-2) = 2 \\times (-2) = -4$예요. 그래서 오른쪽으로 1 가면 아래로 4인 방향으로 곧게 나가요. 길과 직각이 아니라 그 순간 차가 향하던 방향이에요.",
          },
        },
        {
          type: "text",
          md: "위젯에서 확대할수록 곡선이 보라 자와 겹쳐 보였어요. 이렇게 곡선의 한 점에 딱 맞게 댄 직선을 그 점에서의 **접선**, 그 점을 **접점**이라고 해요. 미끄러진 차가 곧게 나간 길이 바로 접선이에요.\n\n보라 계단은 \"오른쪽으로 1 갈 때 위로 얼마 가는가\", 즉 접선의 기울기예요. 미분계수 $f'(a)$가 바로 이 값이었어요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "곡선 $y = f(x)$ 위의 점 $(a, f(a))$에서의 접선의 기울기는 **미분계수 $f'(a)$**예요.",
        },
        {
          type: "check",
          key: "ruler.4",
          question: {
            kind: "numeric",
            prompt: "곡선 $y = x^2$ 위의 점 $(3, 9)$에서의 접선의 기울기는 얼마일까요?",
            answer: 6,
            hints: ["$f(x) = x^2$을 미분하면 $f'(x) = 2x$예요.", "$x = 3$을 넣어요."],
            explain: "$f'(x) = 2x$이니 접선의 기울기는 $f'(3) = 6$이에요. 위젯에서 점을 오른쪽 끝 $x = 3$까지 옮기면 보라 계단의 높이가 6이 돼요.",
          },
        },
      ],
    },
    {
      id: "equation",
      title: "점 하나와 기울기 하나면 접선이 정해져요",
      blocks: [
        {
          type: "text",
          md: "직선은 **지나는 점 하나**와 **기울기 하나**만 알면 정해져요(고1에서 배운 직선의 방정식). 접선에서는 주황 접점이 그 점, 보라 기울기가 그 기울기예요. 점을 옮기며 아래 식의 주황 숫자와 보라 숫자가 어디서 오는지 보세요.",
        },
        {
          type: "widget",
          widget: "H2DerivUseTangentRuler",
          params: { coeffs: [0, 0, 1], a: 1, equation: "full", zoom: false },
          caption: "접점이 (1, 1)일 때 접선의 식은 무엇인가요? 접점을 (2, 4)로 옮기면요?",
        },
        {
          type: "text",
          md: "점 $(x_1, y_1)$을 지나고 기울기가 $m$인 직선은 $y - y_1 = m(x - x_1)$이에요. 여기에 접점 $(a, f(a))$와 기울기 $f'(a)$를 넣어요.",
        },
        { type: "math", tex: "y - f(a) = f'(a)(x - a)" },
        {
          type: "text",
          md: "예를 들어 $y = x^2$ 위의 점 $(1, 1)$에서는 $f'(1) = 2$이니 $y - 1 = 2(x - 1)$, 정리하면 $y = 2x - 1$이에요. 위젯의 \"정리하면\" 칸과 같아요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "접선의 방정식",
          md: "1. 접점 $(a, f(a))$를 구해요. (주황)\n2. 기울기 $f'(a)$를 구해요. (보라)\n3. $y - f(a) = f'(a)(x - a)$에 넣어요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "곡선 $y = x^3$ 위의 점 $(1, 1)$에서의 접선을 $y = mx + n$으로 나타낼 때, $n$의 값은 얼마일까요?",
            answer: -2,
            hints: ["$f'(x) = 3x^2$이니 기울기는 $f'(1) = 3$이에요.", "$y - 1 = 3(x - 1)$을 정리해요."],
            explain: "$f'(1) = 3$이니 접선은 $y - 1 = 3(x - 1)$, 즉 $y = 3x - 2$예요. 그래서 $n = -2$예요.",
          },
        },
      ],
    },
    {
      id: "given-slope",
      title: "기울기를 먼저 알 때: 자를 기울여 맞추기",
      blocks: [
        {
          type: "text",
          md: "이번에는 접점이 아니라 **기울기**가 주어져요. 곡선 $y = x^2 - 2x$에서 기울기가 2인 접선을 찾아요. 주황 점을 옮기며 보라 기울기 숫자가 2가 되는 곳을 찾아보세요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "곡선 $y = x^2 - 2x$ 위에서 주황 점을 옮겨, **기울기가 2인 접선**을 만들어 보세요.",
            widget: "H2DerivUseTangentRuler",
            params: { coeffs: [0, -2, 1], a: 0, equation: "full", zoom: false, view: [-2, 4, -2, 6] },
            goal: (s) => {
              const g = ruler(s);
              return !!g && g.mode === "tangent" && g.slope === 2;
            },
            hints: ["점을 오른쪽으로 옮길수록 보라 계단이 높아지나요, 낮아지나요?", "$f'(x) = 2x - 2$가 2가 되는 $x$를 찾아요."],
            explain: "$f'(x) = 2x - 2 = 2$에서 $x = 2$예요. 접점은 $(2, f(2)) = (2, 0)$이니 접선은 $y = 2(x - 2)$, 즉 $y = 2x - 4$예요.",
          },
        },
        {
          type: "text",
          md: "순서가 거꾸로일 뿐 재료는 같아요. 먼저 $f'(a) = (\\text{주어진 기울기})$를 풀어 접점의 $x$좌표 $a$를 찾고, 그다음 접점과 기울기로 식을 세워요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "기울기가 $m$인 접선: $f'(a) = m$을 풀어 접점 $(a, f(a))$를 찾은 뒤 $y - f(a) = m(x - a)$.",
        },
      ],
    },
    {
      id: "outside-point",
      title: "곡선 밖의 점에서 그은 접선",
      blocks: [
        {
          type: "text",
          md: "점 $P(0, -1)$은 곡선 $y = x^2$ 위에 있지 않아요. P를 지나면서 곡선에 접하는 자를 대고 싶어요. 주황 접점을 옮기며 보라 자가 P를 지나는 곳을 찾아보세요. 몇 군데인가요?",
        },
        {
          type: "widget",
          widget: "H2DerivUseTangentRuler",
          params: { coeffs: [0, 0, 1], a: 2, equation: "full", zoom: false, through: [0, -1] },
          caption: "P를 지나는 접선은 하나뿐인가요? 왼쪽에도 찾아보세요.",
        },
        {
          type: "text",
          md: "식으로는 접점을 모르는 값 $t$로 두고 $(t, t^2)$라 해요. 그 점의 접선은 $y - t^2 = 2t(x - t)$예요. 이 자가 P를 지나야 하니 $x = 0$, $y = -1$을 넣어요.",
        },
        { type: "math", tex: "-1 - t^2 = 2t(0 - t)" },
        { type: "math", tex: "t^2 = 1,\\quad t = 1 \\text{ 또는 } t = -1" },
        {
          type: "text",
          md: "그래서 접선은 두 개예요. $t = 1$이면 $y = 2x - 1$, $t = -1$이면 $y = -2x - 1$이에요.",
        },
        {
          type: "callout",
          tone: "warn",
          md: "P는 곡선 위의 점이 아니라서 **P의 $x$좌표를 넣은 $f'(0)$은 접선의 기울기가 아니에요.** 곡선 밖의 점이 나오면 접점부터 $(t, f(t))$로 두어요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "점 $(0, -4)$에서 곡선 $y = x^2$에 그은 접선 중 기울기가 양수인 것의 기울기는 얼마일까요?",
            answer: 4,
            hints: ["접점을 $(t, t^2)$로 두면 접선은 $y - t^2 = 2t(x - t)$예요.", "$(0, -4)$를 넣으면 $t^2 = 4$가 나와요."],
            explain: "$-4 - t^2 = -2t^2$에서 $t^2 = 4$, $t = \\pm 2$예요. 기울기 $2t$가 양수인 것은 $t = 2$일 때의 4예요(접선 $y = 4x - 4$).",
          },
        },
      ],
    },
    {
      id: "rolle",
      title: "양 끝 높이가 같으면 평평한 자가 있어요: 롤의 정리",
      blocks: [
        {
          type: "text",
          md: "곡선 $y = x^3 - 3x^2 + 3$에서 $x = 0$과 $x = 3$일 때의 높이는 둘 다 3이에요. 청록 점선은 두 끝 A, B를 이은 직선이라 **수평**이에요. 보라 자를 댄 점 c를 옮기며 자가 평평해지는(점선과 나란해지는) 곳을 찾아보세요.",
        },
        {
          type: "widget",
          widget: "H2DerivUseTangentRuler",
          params: { mode: "mvt", coeffs: [3, 0, -3, 1], lo: 0, hi: 3, c: 0.5, view: [-1, 4, -3, 7] },
          caption: "c가 몇일 때 \"평행해요!\"가 뜨나요? 그곳은 곡선의 어떤 곳인가요?",
        },
        {
          type: "text",
          md: "A에서 출발해 같은 높이의 B로 돌아오려면, 내려갔다 올라오든 올라갔다 내려오든 **방향을 바꾸는 곳**이 있어야 해요. 그곳에서 자는 평평해요. 여기서는 $f'(x) = 3x^2 - 6x = 0$에서 $c = 2$예요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "롤의 정리",
          md: "함수 $f(x)$가 닫힌구간 $[a, b]$에서 연속이고 열린구간 $(a, b)$에서 미분가능하며 $f(a) = f(b)$이면, $f'(c) = 0$인 $c$가 $a$와 $b$ 사이에 적어도 하나 있어요.\n\n다항함수는 어디서나 연속이고 미분가능하니 조건이 늘 맞아요.",
        },
        {
          type: "callout",
          tone: "history",
          md: "이 정리는 프랑스 수학자 미셸 롤(1652~1719)의 이름을 땄어요. 롤은 1691년에 다항식에 대해 이 사실을 보였어요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "함수 $f(x) = x^2 - 4x$에 대해 닫힌구간 $[0, 4]$에서 롤의 정리를 만족시키는 $c$의 값은 얼마일까요?",
            answer: 2,
            hints: ["$f(0) = f(4) = 0$이에요.", "$f'(c) = 2c - 4 = 0$을 풀어요."],
            explain: "$f(0) = 0$, $f(4) = 16 - 16 = 0$으로 양 끝 높이가 같아요. $f'(c) = 2c - 4 = 0$에서 $c = 2$이고, 2는 0과 4 사이에 있어요.",
          },
        },
      ],
    },
    {
      id: "mean-value",
      title: "두 끝을 잇는 직선과 나란한 자: 평균값 정리",
      blocks: [
        {
          type: "text",
          md: "이번에는 양 끝 높이가 달라요. 곡선 $y = x^3$에서 A$(-1, -1)$과 B$(2, 8)$를 잇는 청록 점선은 기울어져 있어요. 그래도 이 점선과 **나란한** 보라 자를 댈 수 있을까요?",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "곡선 $y = x^3$ 위의 점 c를 옮겨, 보라 자가 청록 점선(A와 B를 잇는 직선)과 **평행**하게 만들어 보세요.",
            widget: "H2DerivUseTangentRuler",
            params: { mode: "mvt", coeffs: [0, 0, 0, 1], lo: -1, hi: 2, c: -0.5, view: [-2, 3, -3, 9] },
            goal: (s) => {
              const g = ruler(s);
              return !!g && g.mode === "mvt" && !!g.parallel;
            },
            hints: ["청록 점선의 기울기(평균변화율)는 $\\frac{8 - (-1)}{2 - (-1)}$이에요.", "보라 자의 기울기 $3c^2$이 그 값과 같아지는 곳을 찾아요."],
            explain: "평균변화율은 $\\frac{8 - (-1)}{3} = 3$이에요. $f'(c) = 3c^2 = 3$에서 $c = \\pm 1$인데, $-1$은 끝점이니 $-1$과 2 사이에 있는 것은 $c = 1$이에요.",
          },
        },
        {
          type: "text",
          md: "롤의 정리 그림을 비스듬히 기울인 것과 같아요. 청록 점선이 기울어도, 곡선은 A에서 B까지 가는 동안 어딘가에서 **점선과 같은 방향**을 향해요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "평균값 정리",
          md: "함수 $f(x)$가 닫힌구간 $[a, b]$에서 연속이고 열린구간 $(a, b)$에서 미분가능하면, 다음을 만족시키는 $c$가 $a$와 $b$ 사이에 적어도 하나 있어요.\n\n$\\dfrac{f(b) - f(a)}{b - a} = f'(c)$\n\n청록 점선의 기울기(평균변화율) = 보라 자의 기울기(순간변화율).",
        },
        {
          type: "callout",
          tone: "story",
          title: "구간 단속 카메라",
          md: "고속도로의 두 카메라가 10 km 떨어져 있고, 어떤 차가 그 사이를 5분 만에 지났다면 평균 속력은 시속 120 km예요. 평균값 정리에 따르면 그 차는 **어느 순간에는 반드시** 시속 120 km로 달렸어요. 그래서 제한 속도가 시속 100 km라면 과속한 순간이 있었다고 말할 수 있어요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "함수 $f(x) = x^2$에 대해 닫힌구간 $[1, 3]$에서 평균값 정리를 만족시키는 $c$의 값은 얼마일까요?",
            answer: 2,
            hints: ["평균변화율 $\\frac{f(3) - f(1)}{3 - 1}$을 먼저 구해요.", "$f'(c) = 2c$가 그 값과 같아지는 $c$를 찾아요."],
            explain: "평균변화율은 $\\frac{9 - 1}{2} = 4$이고, $f'(c) = 2c = 4$에서 $c = 2$예요. 2는 1과 3 사이에 있어요.",
          },
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-meet-once",
      question: "접선은 곡선과 한 점에서만 만나는 직선 아니에요?",
      answer: [
        {
          type: "text",
          md: "원에서는 그렇지만, 일반 곡선에서는 아니에요. $y = x^3$ 위의 점 $(1, 1)$에서의 접선 $y = 3x - 2$는 점 $(-2, -8)$에서 곡선과 **또 만나요.** 접선의 뜻은 \"한 번만 만난다\"가 아니라 \"그 점 근처를 확대하면 곡선과 겹친다\"예요.",
        },
      ],
      children: [
        {
          id: "why-meet-again-check",
          question: "정말 $(-2, -8)$에서 또 만나요?",
          answer: [
            {
              type: "text",
              md: "$x^3 = 3x - 2$를 풀면 돼요. $x^3 - 3x + 2 = (x - 1)^2(x + 2) = 0$이니 $x = 1$(접점, 중근)과 $x = -2$예요. $x = -2$이면 $y = -8$이에요. 접점에서 중근이 나오는 것도 '살짝 닿는다'는 그림과 맞아요.",
            },
          ],
          leadsTo: "h1-factor-higher",
        },
        {
          id: "why-circle-tangent",
          question: "그럼 원의 접선과 같은 거예요?",
          answer: [
            {
              type: "text",
              md: "네, 같은 직선이에요. 원에서는 확대하면 겹치는 직선이 마침 원과 한 점에서만 만나서, 중학교와 고1에서는 '한 점에서 만나는 직선'으로 배웠어요.",
            },
          ],
          leadsTo: "h1-circle-line",
        },
      ],
    },
    {
      id: "why-slope-derivative",
      question: "접선의 기울기가 왜 미분계수예요?",
      answer: [
        {
          type: "text",
          md: "곡선 위의 두 점을 잇는 직선(할선)의 기울기가 평균변화율이에요. 한 점을 접점 쪽으로 한없이 가까이 가져가면 할선이 접선으로 다가가고, 그 기울기의 극한이 바로 미분계수 $f'(a)$예요.",
        },
      ],
      leadsTo: "h2-derivative-coefficient",
      children: [
        {
          id: "why-average-rate",
          question: "평균변화율이 뭐였죠?",
          answer: [
            {
              type: "text",
              md: "$x$가 $a$에서 $b$까지 변할 때 $\\frac{f(b) - f(a)}{b - a}$예요. 두 점을 잇는 직선의 기울기, 위젯의 청록 점선의 기울기예요.",
            },
          ],
          leadsTo: "h2-average-rate",
        },
      ],
    },
    {
      id: "why-point-slope",
      question: "왜 접선의 방정식이 $y - f(a) = f'(a)(x - a)$예요?",
      answer: [
        {
          type: "text",
          md: "접선 위의 아무 점 $(x, y)$와 접점 $(a, f(a))$를 이은 기울기는 늘 $f'(a)$여야 해요. $\\frac{y - f(a)}{x - a} = f'(a)$의 양변에 $x - a$를 곱하면 이 식이 돼요.",
        },
      ],
      children: [
        {
          id: "why-line-recall",
          question: "직선의 방정식은 어떻게 세웠죠?",
          answer: [
            {
              type: "text",
              md: "점 $(x_1, y_1)$을 지나고 기울기가 $m$인 직선은 $y - y_1 = m(x - x_1)$이에요. 예를 들어 $(2, 3)$을 지나고 기울기가 2이면 $y - 3 = 2(x - 2)$, 즉 $y = 2x - 1$이에요.",
            },
          ],
          leadsTo: "h1-line-equation",
        },
      ],
    },
    {
      id: "why-conditions",
      question: "평균값 정리에 왜 '연속', '미분가능' 조건이 붙어요?",
      answer: [
        {
          type: "text",
          md: "조건이 없으면 성립하지 않는 함수가 있어서예요. $y = |x|$는 $[-1, 1]$에서 양 끝 높이가 1로 같지만, $x = 0$에서 뾰족해서(미분가능하지 않아서) 평평한 자를 댈 곳이 없어요. 그래프가 중간에 끊어져도(연속이 아니면) 마찬가지예요.",
        },
      ],
      children: [
        {
          id: "why-polynomial-ok",
          question: "다항함수는 왜 조건을 늘 만족해요?",
          answer: [
            {
              type: "text",
              md: "다항함수의 그래프는 끊어지지도, 뾰족하지도 않아요. 모든 실수에서 연속이고, 도함수도 다항식으로 늘 구할 수 있어서 모든 실수에서 미분가능해요.",
            },
          ],
          leadsTo: "h2-continuity",
        },
      ],
    },
    {
      id: "why-use",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "접선은 곡선을 '그 근처에서는 직선'으로 바꿔 줘요. 그래서 복잡한 값을 쉽게 어림할 수 있어요. 예를 들어 $y = x^3$의 $x = 1$에서의 접선 $y = 3x - 2$로 $1.01^3$을 어림하면 $3 \\times 1.01 - 2 = 1.03$이고, 실제 값 $1.030301$과 아주 가까워요. 평균값 정리는 구간 단속 카메라처럼 '평균'에서 '어느 순간'을 이끌어 내요.",
        },
      ],
      children: [
        {
          id: "why-mvt-next",
          question: "평균값 정리로 또 무엇을 알 수 있어요?",
          answer: [
            {
              type: "text",
              md: "어떤 구간에서 늘 $f'(x) > 0$이면, 그 구간의 어느 두 점을 잡아도 평균변화율이 양수가 되어 함수가 계속 증가해요. 다음 레슨 '함수의 증가·감소'의 바탕이 돼요.",
            },
          ],
        },
      ],
    },
  ],

  challenges: [
    {
      id: "slope-at-point",
      title: "자의 기울기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "곡선 $y = x^2 + 1$ 위의 점 $(1, 2)$에서의 접선의 기울기는 얼마일까요?",
        answer: 2,
        hints: ["$y' = 2x$예요."],
        explain: "$f'(x) = 2x$이니 $f'(1) = 2$예요. 상수 1은 곡선을 위로 옮길 뿐이라 기울기에 영향이 없어요.",
      },
    },
    {
      id: "tangent-eq-choice",
      title: "접선의 식 고르기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "곡선 $y = x^2$ 위의 점 $(2, 4)$에서의 접선의 방정식은 무엇일까요?",
        choices: ["$y = 4x - 4$", "$y = 2x$", "$y = 4x + 4$", "$y = 2x - 4$"],
        answer: 0,
        hints: ["기울기는 $f'(2)$, 지나는 점은 $(2, 4)$예요.", "$y - 4 = 4(x - 2)$를 정리해요."],
        explain: "$f'(2) = 4$이니 $y - 4 = 4(x - 2)$, 즉 $y = 4x - 4$예요. 보기를 $x = 2$에 넣어 4가 나오는지(접점을 지나는지)도 확인해 보세요. $y = 2x$도 4가 나오지만 기울기가 달라요.",
      },
    },
    {
      id: "through-p",
      title: "점 P를 지나는 자",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "곡선 $y = x^2$ 위의 주황 접점을 옮겨, 보라 자(접선)가 곡선 밖의 점 $P(1, -3)$을 **지나게** 해 보세요.",
        widget: "H2DerivUseTangentRuler",
        params: { coeffs: [0, 0, 1], a: 1, equation: "full", zoom: false, through: [1, -3], view: [-3, 5, -5, 11] },
        goal: (s) => {
          const g = ruler(s);
          return !!g && g.mode === "tangent" && g.throughP === true;
        },
        hints: ["접점을 $(t, t^2)$로 두면 접선은 $y = 2tx - t^2$이에요.", "$x = 1$, $y = -3$을 넣으면 $t$에 대한 이차방정식이 나와요."],
        explain: "$-3 = 2t - t^2$에서 $t^2 - 2t - 3 = 0$, $(t - 3)(t + 1) = 0$이니 $t = 3$ 또는 $t = -1$이에요. 접점이 $(3, 9)$이면 $y = 6x - 9$, $(-1, 1)$이면 $y = -2x - 1$이고 둘 다 P를 지나요.",
      },
    },
    {
      id: "slope-given-intercept",
      title: "기울기가 2인 접선",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "곡선 $y = x^2 - 4x + 3$에 접하고 기울기가 2인 직선의 $y$절편은 얼마일까요?",
        answer: -6,
        hints: ["$f'(x) = 2x - 4 = 2$를 풀어 접점의 $x$좌표를 찾아요.", "접점의 $y$좌표를 구해 $y - f(a) = 2(x - a)$에 넣어요."],
        explain: "$2x - 4 = 2$에서 $x = 3$이고 $f(3) = 9 - 12 + 3 = 0$이에요. 접선은 $y = 2(x - 3) = 2x - 6$이니 $y$절편은 $-6$이에요.",
      },
    },
    {
      id: "two-tangents-product",
      title: "두 접선의 기울기",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "점 $(1, -1)$에서 곡선 $y = x^2$에 그은 두 접선의 기울기의 곱은 얼마일까요?",
        answer: -4,
        hints: ["접점을 $(t, t^2)$로 두고 접선이 $(1, -1)$을 지난다는 식을 세워요.", "나온 이차방정식의 두 근을 $t_1, t_2$라 하면 기울기는 $2t_1, 2t_2$예요. 근과 계수의 관계를 써요."],
        explain: "접선 $y = 2tx - t^2$이 $(1, -1)$을 지나면 $-1 = 2t - t^2$, 즉 $t^2 - 2t - 1 = 0$이에요. 두 근의 곱은 $t_1 t_2 = -1$이니 기울기의 곱은 $2t_1 \\times 2t_2 = 4 \\times (-1) = -4$예요. (실제로 $t = 1 \\pm \\sqrt{2}$예요.)",
      },
    },
    {
      id: "mvt-bound",
      title: "평균값 정리로 어림하기",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "다항함수 $f(x)$가 $f(1) = 3$이고, 모든 실수 $x$에 대해 $f'(x) \\le 2$를 만족시켜요. $f(4)$가 될 수 있는 가장 큰 값은 얼마일까요?",
        answer: 9,
        hints: ["평균값 정리로 $\\frac{f(4) - f(1)}{4 - 1} = f'(c)$인 $c$가 있어요.", "$f'(c) \\le 2$를 이용해 $f(4) - 3$의 범위를 구해요."],
        explain: "평균값 정리에 따라 $f(4) - f(1) = 3f'(c)$인 $c$가 1과 4 사이에 있어요. $f'(c) \\le 2$이니 $f(4) - 3 \\le 6$, $f(4) \\le 9$예요. $f(x) = 2x + 1$이면 $f(4) = 9$가 되니 가장 큰 값은 9예요.",
      },
    },
  ],

  outro: [
    {
      scene: "street",
      actors: [{ who: "harin", mood: "surprised" }, { who: "doyun", mood: "happy", pose: "point" }],
      lines: [
        { who: "harin", text: "옆으로 튕긴 게 아니라, 미끄러진 순간 향하던 방향 그대로였구나!" },
        { who: "doyun", text: "바큇자국이 꼭 커브에 살짝 댄 자 같았어." },
      ],
    },
    {
      scene: "street",
      actors: [{ who: "minseo", mood: "happy" }, { who: "junho", mood: "happy", pose: "cheer" }],
      lines: [
        { who: "minseo", text: "그 자가 접선이고, 기울기는 $f'(a)$야." },
        { who: "junho", text: "점\u00a0하나, 기울기 하나! 이러면 식도 바로 세우겠다." },
      ],
    },
  ],
  summary: {
    picture: { anim: "H2TangentCarSlide" },
    tex: "y - f(a) = f'(a)(x - a)",
    line: "곡선에 살짝 댄 자, 접선의 기울기는 $f'(a)$예요. 두 끝을 잇는 직선과 나란한 접선도 꼭 있어요.",
  },
};

export default lesson;
