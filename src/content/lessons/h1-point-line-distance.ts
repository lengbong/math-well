/**
 * 점과 직선 사이의 거리(고1 공통수학2).
 * 레슨 내내 쓰는 그림: 초록 수선(가장 짧은 다리)과, 직선과 나란히 1칸 간격으로 그은 초록 점선 "거리 띠".
 * 점을 식에 넣은 값(주황)은 띠를 한 칸 건널 때마다 √(a²+b²)(보라)씩 커진다. 그래서 거리 = 값 ÷ √(a²+b²).
 * 위젯: PerpendicularFoot(기존, 가장 짧은 길) · CoordLineFootGap(거리 띠, 대입값, 평행한 두 직선)
 */
import type { Lesson } from "@/content/types";
import type { CoordLineFootGapState } from "@/widgets/CoordLineFootGap";

const st = (s: unknown): CoordLineFootGapState | null => (s && typeof s === "object" && "value" in s && "s2" in s ? (s as CoordLineFootGapState) : null);

const lesson: Lesson = {
  conceptId: "h1-point-line-distance",

  hook: {
    title: "강까지 가장 빨리 가는 길",
    comic: [
      {
        scene: "outdoors",
        narration: "캠핑장에서",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "junho", mood: "neutral" }],
        prop: { item: "bottle", label: "물통" },
        lines: [
          { who: "doyun", text: "저기 곧게 흐르는 강에서 물을 떠 오자!" },
          { who: "junho", text: "물통이 무거우니까 되도록 조금만 걷고 싶어." },
        ],
      },
      {
        scene: "outdoors",
        actors: [{ who: "minseo", mood: "neutral", pose: "point" }, { who: "harin", mood: "thinking" }],
        prop: { item: "map", label: "캠핑장과 강" },
        lines: [
          { who: "minseo", text: "지도에서 강이 아래쪽이야. 똑바로 아래로 내려가면 제일 가까워." },
          { who: "harin", text: "강이 비스듬한데? 난\u00a0살짝 비껴서 가\u00a0볼래." },
        ],
      },
      {
        scene: "outdoors",
        narration: "둘이 같은 빠르기로 걸었더니",
        actors: [{ who: "harin", mood: "happy", pose: "cheer" }, { who: "minseo", mood: "surprised" }],
        lines: [
          { who: "harin", text: "강이다! 내가 먼저 닿았어." },
          { who: "minseo", text: "어? 난 똑바로 내려왔는데 왜 더 멀었지?" },
        ],
      },
      {
        scene: "outdoors",
        actors: [{ who: "junho", mood: "worried" }, { who: "doyun", mood: "thinking", pose: "think" }],
        prop: { item: "bottle", label: "가득 찬 물통" },
        lines: [{ who: "junho", text: "다음엔 제일 짧은 길로 오자. 그\u00a0길은 강이랑 어떤 각을 이룰까?" }],
      },
    ],
    md: "아래 그림에서 P가 캠핑장, 직선 $l$이 강이에요. 강가의 점 Q를 옮기며 PQ의 길이와, PQ가 강과 이루는 각을 함께 보세요.",
    widget: { widget: "PerpendicularFoot", params: { P: [1, 2.5], q: -3, tilt: 12 } },
  },

  steps: [
    {
      id: "shortest",
      title: "가장 짧은 길은 수선",
      blocks: [
        {
          type: "widget",
          widget: "PerpendicularFoot",
          params: { P: [-1, 2], q: 3, tilt: -15 },
          caption: "Q를 움직여 PQ가 가장 짧아지는 곳을 찾은 뒤, '수선과 수선의 발 H 보기'를 켜 보세요.",
        },
        {
          type: "text",
          md: `PQ가 가장 짧아지는 순간 PQ는 직선과 **직각**으로 만나요. 직선과 직각으로 만나는 선을 **수선**, 만나는 점 H를 **수선의 발**이라고 해요(중1).

이 가장 짧은 길이 PH를 **점 P와 직선 사이의 거리**라고 해요. 이 레슨에서 거리는 늘 **초록 수선**으로 그려요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "점 P에서 직선 $l$에 내린 수선의 발이 H이고, Q는 $l$ 위의 H가 아닌 점이에요. 옳은 것은 무엇일까요?",
            choices: ["$\\overline{PQ} > \\overline{PH}$", "$\\overline{PQ} = \\overline{PH}$", "$\\overline{PQ} < \\overline{PH}$", "Q의 위치에 따라 달라요"],
            answer: 0,
            hints: ["삼각형 PHQ에서 직각은 어디에 있나요?", "직각삼각형에서 가장 긴 변은 빗변이에요."],
            explain: "삼각형 PHQ는 $\\angle H = 90^\\circ$인 직각삼각형이고 PQ가 빗변이에요. 피타고라스 정리로 $\\overline{PQ}^2 = \\overline{PH}^2 + \\overline{HQ}^2 > \\overline{PH}^2$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "점과 직선 사이의 거리 = 점에서 직선에 내린 **수선의 길이** = 가장 짧은 길",
        },
      ],
    },
    {
      id: "easy-lines",
      title: "가로선·세로선까지의 거리",
      blocks: [
        {
          type: "widget",
          widget: "CoordLineFootGap",
          params: { a: 0, b: 1, c: -1, P: [3, 4], bands: true, view: [-3, 6, -3, 6] },
          caption: "직선 y = 1과 나란한 초록 점선이 1칸마다 그어져 있어요. P를 옮기면서 P가 몇째 띠에 있는지 세어 보세요.",
        },
        {
          type: "text",
          md: `직선이 **가로선** $y = 1$이면 수선은 곧게 세로로 내려가요. 그래서 거리는 세로 칸 수 $|y_1 - 1|$이에요. P$(3, 4)$이면 $|4 - 1| = 3$칸이에요.

초록 점선은 직선과 나란히 1칸마다 그은 **거리 띠**예요. P가 놓인 띠의 번호가 곧 거리예요. 세로선 $x = k$까지의 거리는 가로 칸 수 $|x_1 - k|$예요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "점 $(-2, 5)$와 직선 $x = 3$ 사이의 거리는 얼마일까요?",
            answer: 5,
            hints: ["$x = 3$은 세로선이에요. 수선은 가로로 그어져요.", "$x$좌표 $-2$와 $3$ 사이가 몇 칸인지 세요."],
            explain: "세로선까지의 수선은 가로선이라 거리는 $|-2 - 3| = 5$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "가로선 $y = k$까지: $|y_1 - k|$ (세로 칸)\n세로선 $x = k$까지: $|x_1 - k|$ (가로 칸)",
        },
      ],
    },
    {
      id: "bands",
      title: "기울어진 직선: 거리 띠 세기",
      blocks: [
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "이번 파란 직선은 비스듬해서 칸을 셀 수 없어요. 그래서 직선과 나란한 초록 점선 **거리 띠**를 1칸 간격으로 그었어요. 점 P를 옮겨 직선에서 **정확히 2칸** 떨어진 곳(거리 2)에 놓아 보세요.",
            widget: "CoordLineFootGap",
            params: { a: 3, b: 4, c: -12, P: [5, 4], bands: true },
            goal: (s) => {
              const t = st(s);
              return !!t && t.value * t.value === 4 * t.s2;
            },
            hints: ["'2칸' 이름표가 붙은 초록 점선 위의 격자점을 찾아요.", "그 점선 위에서는 'P를 넣은 값'이 $10$ 또는 $-10$이에요."],
            explain: "거리 2인 곳은 '2칸' 점선 위예요. 예를 들어 P$(2, 4)$이면 식에 넣은 값이 $3 \\cdot 2 + 4 \\cdot 4 - 12 = 10$이고, $10 \\div 5 = 2$예요. 반대편의 $(2, -1)$(값 $-10$)도 거리 2예요.",
          },
        },
        {
          type: "text",
          md: `이 직선의 식은 $3x + 4y - 12 = 0$이에요(직선의 방정식 레슨에서 만든 바로 그 직선). 값 표시줄의 주황 **'P를 넣은 값'**은 P의 좌표를 $3x + 4y - 12$에 넣어 계산한 값이에요.

P를 띠마다 올려 놓고 'P를 넣은 값'을 재 보면 규칙이 있어요. 직선 위에서는 $0$, 1칸 띠에서는 $5$, 2칸 띠에서는 $10$, … **한 칸 멀어질 때마다 5씩** 커져요(반대편은 $-5$, $-10$, …).

그래서 거리는 'P를 넣은 값 ÷ 5'예요. 이 5가 값 표시줄의 보라 '띠 한 칸의 값'이에요. P$(5, 4)$는 값이 $19$이니 거리는 $\\frac{19}{5}$예요.`,
        },
        {
          type: "callout",
          tone: "idea",
          md: "직선 $3x + 4y - 12 = 0$에서: 거리 = (주황) P를 넣은 값의 크기 ÷ (보라) 띠 한 칸의 값 5",
        },
      ],
    },
    {
      id: "why-root",
      title: "5는 어디서 왔을까: 수직 방향의 계단",
      blocks: [
        {
          type: "widget",
          widget: "CoordLineFootGap",
          params: { a: 3, b: 4, c: -12, P: [4, 0], bands: true, trail: true },
          caption: "P는 지금 직선 위 (4, 0)에 있어요. P를 오른쪽으로 3칸, 위로 4칸 옮겨 (7, 4)로 가 보세요(점선 계단). 값과 거리는 얼마씩 늘었나요?",
        },
        {
          type: "anim",
          anim: "H1LineDistanceBands",
          caption: "값이 한 칸마다 얼마씩 늘어나는지 세어 보고, 계단의 빗변이 거리 띠를 몇 칸 건너는지 보세요.",
        },
        {
          type: "check",
          key: "why-root.see",
          question: {
            kind: "choice",
            prompt: "직선이 $8x + 6y - 24 = 0$이면 직선에 수직인 계단은 가로 8칸, 세로 6칸이에요. 이때는 거리 띠를 한 칸 건널 때마다 넣은 값이 얼마씩 커질까요?",
            choices: ["$5$씩", "$10$씩", "$14$씩", "$100$씩"],
            answer: 1,
            hints: ["이번에는 오른쪽으로 1칸마다 $8$, 위로 1칸마다 $6$씩 커져요. 계단을 다 걸으면 값이 얼마나 커질까요?", "계단의 빗변이 띠를 몇 칸 건너는지 구해서 나눠요."],
            explain: "계단을 다 걸으면 값은 $8 \\cdot 8 + 6 \\cdot 6 = 100$ 커져요. 그동안 빗변은 띠를 $\\sqrt{8^2 + 6^2} = 10$칸 건너니, 한 칸마다 $100 \\div 10 = 10$씩이에요. 식의 $x$, $y$ 앞의 수가 달라지면 띠 한 칸의 값도 달라져요.",
          },
        },
        {
          type: "text",
          md: `그림의 직선으로 돌아가 정리해 볼게요. $3x + 4y - 12$에서 $x$가 1 늘면 값은 $3$, $y$가 1 늘면 값은 $4$ 늘어요. 그래서 **가로 3·세로 4 계단**으로 한 번 걸으면 값은 $3 \\cdot 3 + 4 \\cdot 4 = 25$ 늘어요.

이 계단은 직선과 **수직** 방향이에요(직선의 기울기 $-\\frac{3}{4}$, 계단의 기울기 $\\frac{4}{3}$, 곱 $-1$). 그리고 계단의 빗변은 $\\sqrt{3^2 + 4^2} = 5$예요. 곧 수직으로 5칸 가는 동안 값이 25 늘었으니, **거리 1칸마다 값은 5씩** 늘어요.`,
        },
        {
          type: "callout",
          tone: "idea",
          md: "직선 $ax + by + c = 0$에 수직인 계단(가로 $a$, 세로 $b$)으로 한 번 걸으면\n값은 $a^2 + b^2$ 늘고, 거리는 $\\sqrt{a^2 + b^2}$ 늘어요.\n그래서 거리 1칸마다 값은 $\\sqrt{a^2 + b^2}$씩 늘어요.",
        },
      ],
    },
    {
      id: "formula",
      title: "그림에 이름 붙이기: 거리 공식",
      blocks: [
        {
          type: "widget",
          widget: "CoordLineFootGap",
          params: { a: 3, b: -4, c: 15, P: [1, 2], view: [-6, 4, -3, 7] },
          caption: "P를 여기저기 옮기며 값 표시줄의 세 줄(주황 'P를 넣은 값', 보라 '띠 한 칸의 값', 초록 거리)이 어떻게 이어지는지 보세요.",
        },
        {
          type: "text",
          md: "지금까지 본 것을 기호로 쓰면 점 $(x_1, y_1)$과 직선 $ax + by + c = 0$ 사이의 거리 $d$는",
        },
        { type: "math", tex: "d = \\frac{|ax_1 + by_1 + c|}{\\sqrt{a^2 + b^2}}" },
        {
          type: "text",
          md: "분자는 **점을 식에 넣은 값**(주황, 띠 몇 칸만큼 커졌나), 분모는 **띠 한 칸의 값**(보라, 한 칸 멀어질 때마다 늘어나는 값)이에요. 예: 점 $(1, 2)$와 $3x - 4y + 15 = 0$ 사이의 거리는 $\\frac{|3 - 8 + 15|}{\\sqrt{9 + 16}} = \\frac{10}{5} = 2$예요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "점 $(2, -1)$과 직선 $4x - 3y + 4 = 0$ 사이의 거리는 얼마일까요?",
            answer: 3,
            hints: ["분자: $4 \\cdot 2 - 3 \\cdot (-1) + 4$를 계산해요.", "분모: $\\sqrt{4^2 + (-3)^2}$이에요."],
            explain: "$\\frac{|8 + 3 + 4|}{\\sqrt{16 + 9}} = \\frac{15}{5} = 3$이에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          title: "공식에 넣기 전에",
          md: `- **일반형으로 바꾸지 않기**: $y = 2x + 4$라면 먼저 $2x - y + 4 = 0$으로 바꿔요. $a$, $b$, $c$를 제대로 읽어야 해요.
- **절댓값 빠뜨리기**: 직선 반대편의 점은 값이 음수예요. 거리는 음수가 될 수 없으니 크기만 써요.`,
        },
      ],
    },
    {
      id: "parallel-lines",
      title: "평행한 두 직선 사이의 거리",
      blocks: [
        {
          type: "widget",
          widget: "CoordLineFootGap",
          params: { a: 3, b: 4, c: -12, c2: 8, P: [0, -2], view: [-5, 7, -4, 6] },
          caption: "P는 분홍 직선 위에서만 움직여요. P를 옮겨도 초록 수선의 길이는 바뀌나요?",
        },
        {
          type: "text",
          md: `평행한 두 직선 사이의 거리는 어디서 재도 같아요. 그래서 **한 직선 위의 점 하나**를 골라 다른 직선까지의 거리를 재면 돼요.

$3x + 4y + 8 = 0$ 위의 점 $(0, -2)$에서 $3x + 4y - 12 = 0$까지: $\\frac{|0 - 8 - 12|}{5} = \\frac{20}{5} = 4$예요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "평행한 두 직선 $5x - 12y + 6 = 0$과 $5x - 12y - 20 = 0$ 사이의 거리는 얼마일까요?",
            answer: 2,
            hints: ["점 $(6, 3)$이 첫째 직선 위에 있는지 확인해 봐요.", "$(6, 3)$에서 둘째 직선까지의 거리를 구해요. $\\sqrt{5^2 + 12^2} = 13$이에요."],
            explain: "$(6, 3)$은 $30 - 36 + 6 = 0$이라 첫째 직선 위에 있어요. 둘째 직선까지의 거리는 $\\frac{|30 - 36 - 20|}{13} = \\frac{26}{13} = 2$예요.",
          },
        },
        {
          type: "callout",
          tone: "story",
          title: "차선 지키기",
          md: "자동차의 차선 유지 기능은 카메라로 찾은 차선을 직선으로 보고, 차가 그 직선에서 얼마나 떨어졌는지 계속 계산해요. 거리가 너무 줄어들면 핸들을 살짝 돌려 줘요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-perp-shortest",
      question: "왜 수선이 가장 짧은 길이에요?",
      answer: [
        {
          type: "text",
          md: "H가 아닌 다른 점 Q로 가는 길 PQ는 직각삼각형 PHQ의 **빗변**이에요. 피타고라스 정리로 $\\overline{PQ}^2 = \\overline{PH}^2 + \\overline{HQ}^2$이니, HQ가 0보다 크면 PQ는 PH보다 길어요.",
        },
      ],
      children: [
        {
          id: "why-foot-coords",
          question: "수선의 발 H의 좌표는 어떻게 구해요?",
          answer: [
            {
              type: "text",
              md: "P를 지나고 직선에 **수직**인 직선(기울기의 곱이 $-1$)의 식을 세운 다음, 두 직선의 식을 **연립**해서 만나는 점을 구해요. 공식은 이 과정을 한 번에 줄여 놓은 거예요.",
            },
          ],
          leadsTo: "m2-graph-simultaneous",
        },
      ],
      leadsTo: "m2-pythagorean",
    },
    {
      id: "why-abs",
      question: "왜 분자에 절댓값을 씌워요?",
      answer: [
        {
          type: "text",
          md: "거리 띠를 켜 보면 직선 한쪽은 값이 $+5, +10, …$, 반대쪽은 $-5, -10, …$이에요. 값의 부호는 '직선의 어느 쪽에 있는지'를 알려 주고, 크기는 '몇 칸 떨어졌는지'를 알려 줘요. 거리는 크기만 필요하니 절댓값을 씌워요.",
        },
      ],
      children: [
        {
          id: "why-abs-meaning",
          question: "절댓값이 정확히 뭐였죠?",
          answer: [
            {
              type: "text",
              md: "수직선에서 0으로부터의 거리예요. $|-10| = 10$, $|10| = 10$처럼 부호를 떼고 크기만 남겨요.",
            },
          ],
          leadsTo: "m1-absolute-value",
        },
      ],
    },
    {
      id: "why-divide-root",
      question: "왜 √(a²+b²)로 나눠요? 식에 넣은 값이 그냥 거리 아니에요?",
      answer: [
        {
          type: "text",
          md: "식에 넣은 값은 거리에 **비례하는 수**일 뿐 거리 자체는 아니에요. 같은 직선 $3x + 4y - 12 = 0$을 양변에 2를 곱해 $6x + 8y - 24 = 0$으로 써도 같은 직선인데, 넣은 값은 두 배가 돼요. 그래서 '한 칸마다 늘어나는 값' $\\sqrt{a^2 + b^2}$으로 나눠서 칸 수로 바꿔요. $6x + 8y - 24 = 0$이면 $\\sqrt{36 + 64} = 10$으로 나누니 거리는 그대로예요.",
        },
      ],
      children: [
        {
          id: "why-root-is-distance",
          question: "√(a²+b²)는 결국 무엇의 길이예요?",
          answer: [
            {
              type: "text",
              md: "직선에 수직인 계단(가로 $a$, 세로 $b$)의 **빗변**, 곧 원점과 점 $(a, b)$ 사이의 거리예요. 두 점 사이의 거리 공식 그대로예요.",
            },
          ],
          leadsTo: "h1-distance-points",
        },
      ],
    },
    {
      id: "why-learn",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "다음 단원에서 **원과 직선이 만나는지**를 판단할 때 써요. 원의 중심에서 직선까지의 거리가 반지름보다 작으면 두 점에서 만나고, 같으면 접하고, 크면 만나지 않아요. 또 좌표만 주어진 삼각형의 **넓이**도 구할 수 있어요.",
        },
      ],
      children: [
        {
          id: "why-triangle-area",
          question: "좌표로 삼각형의 넓이는 어떻게 구해요?",
          answer: [
            {
              type: "text",
              md: "밑변 AB의 길이는 두 점 사이의 거리로, 높이는 나머지 꼭짓점 C에서 직선 AB까지의 거리로 구해요. 그러면 넓이 $= \\frac{1}{2} \\times$ 밑변 $\\times$ 높이예요.",
            },
          ],
          leadsTo: "h1-parallel-perpendicular",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "warmup-horizontal",
      title: "몸풀기: 가로선까지",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "점 $(4, -3)$과 직선 $y = 2$ 사이의 거리는 얼마일까요?",
        answer: 5,
        hints: ["가로선까지의 수선은 세로로 내려가요.", "$y$좌표 $-3$과 $2$ 사이가 몇 칸인지 세요."],
        explain: "$|-3 - 2| = 5$예요.",
      },
    },
    {
      id: "warmup-origin",
      title: "몸풀기: 원점에서",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "원점과 직선 $3x + 4y - 10 = 0$ 사이의 거리는 얼마일까요?",
        answer: 2,
        hints: ["원점 $(0, 0)$을 식에 넣으면 값은 $-10$이에요.", "한 칸마다 늘어나는 값은 $\\sqrt{3^2 + 4^2} = 5$예요."],
        explain: "$\\frac{|0 + 0 - 10|}{\\sqrt{9 + 16}} = \\frac{10}{5} = 2$예요.",
      },
    },
    {
      id: "band-three",
      title: "원점 쪽으로 3칸",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "점 P를 옮겨 직선 $3x + 4y - 12 = 0$에서 거리가 **3**이면서 **원점과 같은 쪽**에 있게 해 보세요.",
        widget: "CoordLineFootGap",
        params: { a: 3, b: 4, c: -12, P: [5, 4], bandsToggle: true },
        goal: (s) => {
          const t = st(s);
          return !!t && t.value === -15;
        },
        hints: ["원점을 식에 넣으면 값이 $-12$로 음수예요. 원점 쪽은 값이 음수인 쪽이에요.", "거리가 3이면 값의 크기는 $3 \\times 5 = 15$예요. 값이 $-15$인 격자점을 찾아요. '거리 띠 보기'를 켜면 쉬워요."],
        explain: "원점 쪽에서 거리 3인 곳은 $3x + 4y - 12 = -15$, 곧 $3x + 4y = -3$인 직선 위예요. 예를 들어 $(-1, 0)$이나 $(3, -3)$이에요.",
      },
    },
    {
      id: "slope-form",
      title: "y = mx + n 꼴 직선까지",
      level: 2,
      question: {
        kind: "choice",
        prompt: "점 $(1, 3)$과 직선 $y = 2x + 4$ 사이의 거리는 무엇일까요?",
        choices: ["$\\frac{3\\sqrt{5}}{5}$", "$\\frac{3}{5}$", "$3$", "$\\frac{\\sqrt{5}}{3}$"],
        answer: 0,
        hints: ["먼저 일반형으로: $2x - y + 4 = 0$이에요.", "분자 $|2 - 3 + 4|$, 분모 $\\sqrt{2^2 + (-1)^2}$이에요."],
        explain: "$\\frac{|2 \\cdot 1 - 3 + 4|}{\\sqrt{4 + 1}} = \\frac{3}{\\sqrt{5}} = \\frac{3\\sqrt{5}}{5}$예요(분모를 유리화했어요).",
      },
    },
    {
      id: "boss-find-k",
      title: "보스: 거리가 2가 되는 k",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "점 $(1, 2)$와 직선 $3x - 4y + k = 0$ 사이의 거리가 $2$일 때, 양수 $k$의 값은 얼마일까요?",
        answer: 15,
        hints: ["$\\frac{|3 - 8 + k|}{5} = 2$로 식을 세워요.", "$|k - 5| = 10$이면 $k - 5$는 $10$ 또는 $-10$이에요."],
        explain: "$|k - 5| = 10$에서 $k = 15$ 또는 $k = -5$예요. 양수는 $15$예요. 두 답은 점 $(1, 2)$에서 양쪽으로 2칸씩 떨어진 평행한 두 직선이에요.",
      },
    },
    {
      id: "boss-area",
      title: "보스: 좌표로 삼각형 넓이",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "세 점 A$(0, 3)$, B$(4, 0)$, C$(5, 4)$를 꼭짓점으로 하는 삼각형 ABC의 넓이는 얼마일까요?",
        figure: {
          anim: "H1FigCoordTriangle",
          params: { a: [0, 3], b: [4, 0], c: [5, 4] },
          alt: "좌표평면에 삼각형 ABC가 있어요. A(0, 3)은 y축 위, B(4, 0)은 x축 위에 있고, C(5, 4)는 B보다 조금 오른쪽 위에 있어요. 삼각형 안에 물음표가 적혀 있어요.",
        },
        answer: 19 / 2,
        hints: ["밑변 AB의 길이는 $\\sqrt{4^2 + 3^2}$이고, 직선 AB는 $3x + 4y - 12 = 0$이에요.", "높이 = 점 C에서 직선 AB까지의 거리예요."],
        explain: "$\\overline{AB} = 5$이고, 높이는 $\\frac{|15 + 16 - 12|}{5} = \\frac{19}{5}$예요. 넓이는 $\\frac{1}{2} \\times 5 \\times \\frac{19}{5} = \\frac{19}{2}$예요.",
      },
    },
  ],

  outro: [
    {
      scene: "outdoors",
      actors: [{ who: "minseo", mood: "surprised" }, { who: "harin", mood: "happy", pose: "point" }],
      prop: { item: "bottle", label: "가득 찬 물통" },
      lines: [
        { who: "minseo", text: "지도의 아래쪽이 아니라, 강과 직각으로 만나는 길이 가장 짧았어." },
        { who: "harin", text: "그 수선의 길이가 캠핑장과 강 사이의 거리구나." },
      ],
    },
    {
      scene: "outdoors",
      actors: [{ who: "junho", mood: "happy", pose: "cheer" }, { who: "pago", mood: "happy" }],
      lines: [
        { who: "junho", text: "수선을 안 그려도 돼! 식에 넣은 값의 크기를 띠 한\u00a0칸의 값으로 나누면 끝!" },
        { who: "pago", text: "띠를 한 칸 건널 때마다 값이 똑같이 커지니까요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "H1LineDistanceBands" },
    tex: "d = \\frac{|ax_1 + by_1 + c|}{\\sqrt{a^2 + b^2}}",
    line: "점과 직선 사이의 거리는 수선의 길이, 곧 점을 식에 넣은 값의 크기 ÷ 띠 한 칸의 값이에요.",
  },
};

export default lesson;
