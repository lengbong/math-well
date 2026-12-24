/**
 * 삼각함수의 뜻과 관계(고2 대수, 삼각함수).
 * 레슨 내내 쓰는 그림: "관람차 칸의 높이". 관람차의 축 O를 원점으로, 칸 P가 시초선에서 θ만큼 돈 자리 P(x, y).
 * 색: sin = 파란 세로 막대(축보다 얼마나 높은가), cos = 보라 가로 막대(축보다 얼마나 오른쪽인가), tan = 주황.
 * 위젯: H2TrigFerrisWheel
 */
import type { Lesson } from "@/content/types";
import type { H2TrigFerrisWheelState } from "@/widgets/H2TrigFerrisWheel";

const st = (s: unknown): H2TrigFerrisWheelState | null => (s && typeof s === "object" && "base" in s && "sin" in s ? (s as H2TrigFerrisWheelState) : null);

const lesson: Lesson = {
  conceptId: "h2-trig-function",

  hook: {
    title: "관람차 칸은 축보다 얼마나 높을까?",
    comic: [
      {
        scene: "park",
        actors: [{ who: "junho", mood: "happy", pose: "cheer" }, { who: "minseo", mood: "neutral" }],
        lines: [
          { who: "junho", text: "우리 칸 벌써 $30^\\circ$ 돌았어! 이\u00a0관람차 반지름이 10\u00a0m래." },
          { who: "minseo", text: "$\\sin 30^\\circ = \\frac{1}{2}$이니까 칸은 축보다 5\u00a0m 높아." },
        ],
      },
      {
        scene: "park",
        actors: [{ who: "harin", mood: "neutral", pose: "point" }, { who: "minseo", mood: "thinking", pose: "think" }],
        lines: [
          { who: "harin", text: "저\u00a0앞 칸은 $150^\\circ$ 돌았네. 그럼 $\\sin 150^\\circ$로 구해?" },
          { who: "minseo", text: "직각삼각형에 $150^\\circ$는 없잖아. $\\sin 150^\\circ$는 구할 수 없어." },
        ],
      },
      {
        scene: "park",
        actors: [{ who: "harin", mood: "thinking" }, { who: "junho", mood: "surprised", pose: "point" }],
        lines: [
          { who: "harin", text: "왜? 저\u00a0칸도 지금 축보다 높이 있는데." },
          { who: "junho", text: "그럼 $150^\\circ$ 돈 저\u00a0칸은 축보다 몇\u00a0m 높은 거야?" },
        ],
      },
    ],
    md: "반지름 1(10 m)인 관람차의 칸을 돌려 보세요. 칸이 꼭대기를 지나 왼쪽, 아래로 가면 **파란 막대(높이)**와 **보라 막대(가로)**가 어떻게 바뀌는지 보세요.",
    widget: { widget: "H2TrigFerrisWheel", params: { deg: 30, tanToggle: false } },
  },

  steps: [
    {
      id: "height-width",
      title: "칸의 높이 = sin, 가로 = cos",
      blocks: [
        {
          type: "widget",
          widget: "H2TrigFerrisWheel",
          params: { deg: 30, min: 0, max: 90, tanToggle: false },
          caption: "0°에서 90°까지 돌려 보세요. 파란 막대와 보라 막대는 직각삼각형의 어느 변인가요?",
        },
        {
          type: "text",
          md: `축 O, 칸 P, 그리고 P에서 가로축에 내린 발이 직각삼각형을 만들어요. 빗변 OP는 반지름 1이에요.

중3 삼각비를 떠올려요. $\\sin\\theta = \\frac{\\text{높이}}{\\text{빗변}}$, $\\cos\\theta = \\frac{\\text{밑변}}{\\text{빗변}}$이었어요. 빗변이 1이니 **파란 높이가 곧 $\\sin\\theta$**, **보라 가로가 곧 $\\cos\\theta$**예요. 다시 말해 칸의 자리가 P$(\\cos\\theta, \\sin\\theta)$예요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "칸이 $60^\\circ$만큼 돌았을 때 칸의 높이(파란 막대)는 얼마일까요?",
            choices: ["$\\frac{\\sqrt{3}}{2}$", "$\\frac{1}{2}$", "$\\frac{\\sqrt{2}}{2}$", "$1$"],
            answer: 0,
            hints: ["위 그림을 $60^\\circ$에 두고 'sin θ (높이)'를 읽어요.", "중3: 빗변이 1인 $60^\\circ$ 직각삼각형의 높이예요."],
            explain: "$\\sin 60^\\circ = \\frac{\\sqrt{3}}{2}$(약 0.87)이에요. 이때 가로는 $\\cos 60^\\circ = \\frac{1}{2}$이라서 칸의 자리는 $\\left(\\frac{1}{2}, \\frac{\\sqrt{3}}{2}\\right)$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "반지름 1인 관람차에서",
          md: "칸 P의 자리가 $(x, y)$이면 $\\cos\\theta = x$(보라 가로), $\\sin\\theta = y$(파란 높이)예요.",
        },
      ],
    },
    {
      id: "all-angles",
      title: "90°를 넘어 계속 돌면",
      blocks: [
        {
          type: "widget",
          widget: "H2TrigFerrisWheel",
          params: { deg: 150, tanToggle: false },
          caption: "칸을 왼쪽, 아래쪽으로 돌려 보세요. 막대가 축보다 아래나 왼쪽으로 가면 값은 어떻게 되나요?",
        },
        {
          type: "anim",
          anim: "H2TrigMirrorTriangles",
          caption: "$30^\\circ$의 직각삼각형이 칸을 따라 $150^\\circ$, $210^\\circ$로 옮겨 갈 때 높이와 가로가 어떻게 되는지 지켜보세요.",
        },
        {
          type: "check",
          // 그림 바로 뒤의 새 문제(옛 문제는 아래 글 뒤 제자리에 그대로)
          key: "all-angles.see",
          question: {
            kind: "numeric",
            prompt: "이번에는 칸이 $20^\\circ$ 돌았어요. 한 바퀴를 도는 동안 이 칸과 **높이가 똑같은 자리**가 하나 더 있어요. 몇 도 돈 자리일까요?",
            answer: 160,
            unit: "°",
            hints: ["세로축을 거울로 삼아 $20^\\circ$의 삼각형을 뒤집어 봐요.", "가로축의 왼쪽 끝은 $180^\\circ$ 돈 자리예요. 거기서 $20^\\circ$ 덜 돈 자리는요?"],
            explain: "$180^\\circ - 20^\\circ = 160^\\circ$예요. $20^\\circ$의 삼각형을 세로축에 대해 뒤집은 자리라서 높이는 같고 가로만 $-$가 돼요.",
          },
        },
        {
          type: "text",
          md: `직각삼각형이 없어도 **칸의 높이와 가로는 언제나 있어요.** 그래서 어떤 각이든 sin, cos를 '칸의 높이, 가로'로 정해요.

칸이 축보다 **아래**에 있으면 높이가 음수, 축보다 **왼쪽**에 있으면 가로가 음수예요. 좌표평면에서 $y$좌표, $x$좌표가 음수인 것과 같아요. 예를 들어 $150^\\circ$에서 칸은 왼쪽 위에 있어서 $\\sin 150^\\circ = \\frac{1}{2}$, $\\cos 150^\\circ = -\\frac{\\sqrt{3}}{2}$예요.`,
        },
        {
          type: "check",
          key: "all-angles.2",
          question: {
            kind: "puzzle",
            prompt: "칸을 돌려서 **축보다 $\\frac{1}{2}$만큼 낮고, 축보다 오른쪽**에 있게 해 보세요. ($0^\\circ$에서 $360^\\circ$ 사이에서)",
            widget: "H2TrigFerrisWheel",
            params: { deg: 30, min: 0, max: 360, tanToggle: false },
            goal: (s) => {
              const t = st(s);
              return !!t && Math.abs(t.sin + 0.5) < 1e-9 && t.cos > 0;
            },
            hints: ["높이가 음수이고 가로가 양수인 곳은 오른쪽 아래, 제4사분면이에요.", "$30^\\circ$에서 높이가 $\\frac{1}{2}$이었어요. 가로축에 대해 뒤집힌 자리를 찾아요."],
            explain: "$330^\\circ$예요. 칸이 $30^\\circ$ 자리를 가로축에 대해 뒤집은 곳에 있어서 높이가 $-\\frac{1}{2}$, 가로는 $\\frac{\\sqrt{3}}{2}$예요. 그래서 $\\sin 330^\\circ = -\\frac{1}{2}$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "모든 각의 sin, cos",
          md: "반지름 1인 원 위에서 각 $\\theta$의 동경이 만나는 점이 $(x, y)$이면 $\\sin\\theta = y$, $\\cos\\theta = x$예요. 각이 $390^\\circ$든 $-30^\\circ$든 정할 수 있어요. 각마다 값이 하나씩 정해지니 이것은 **함수**예요.",
        },
      ],
    },
    {
      id: "any-radius",
      title: "큰 관람차도 비율은 같아요",
      blocks: [
        {
          type: "widget",
          widget: "H2TrigFerrisWheel",
          params: { deg: 120, rSlider: true, tanToggle: false },
          caption: "각은 그대로 두고 반지름 r만 바꿔 보세요. 칸의 자리는 바뀌는데 sin θ, cos θ는 어떤가요?",
        },
        {
          type: "text",
          md: `반지름이 $r$이면 칸의 높이와 가로도 $r$배가 돼요. 그래도 **높이 ÷ 반지름**은 그대로예요. 닮은 삼각형이라서 그래요. 그래서 교과서는 반지름 $r$인 원으로 이렇게 정해요.`,
        },
        { type: "math", tex: "\\sin\\theta = \\frac{y}{r}, \\quad \\cos\\theta = \\frac{x}{r}" },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "각 $\\theta$의 동경 위에 점 P$(-3, 4)$가 있어요. $\\cos\\theta$의 값은 무엇일까요?",
            choices: ["$-\\frac{3}{5}$", "$\\frac{4}{5}$", "$-\\frac{3}{4}$", "$\\frac{3}{5}$"],
            answer: 0,
            hints: ["먼저 반지름 $r = $ OP를 피타고라스 정리로 구해요.", "$r = \\sqrt{(-3)^2 + 4^2}$이에요. 가로 $x = -3$을 $r$로 나눠요."],
            explain: "$r = \\sqrt{9 + 16} = 5$이니 $\\cos\\theta = \\frac{x}{r} = -\\frac{3}{5}$예요. 높이는 $\\sin\\theta = \\frac{4}{5}$예요.",
          },
        },
      ],
    },
    {
      id: "tangent",
      title: "tan는 동경의 기울기",
      blocks: [
        {
          type: "widget",
          widget: "H2TrigFerrisWheel",
          params: { deg: 45, showTan: true },
          caption: "동경을 늘이면 오른쪽 주황 세로선과 만나요. 그 높이가 tan θ예요. 90°에서는 어떻게 되나요?",
        },
        {
          type: "text",
          md: `$\\tan\\theta$는 높이 ÷ 가로, 곧 $\\frac{y}{x}$예요. 동경이 얼마나 가파른지(**기울기**)를 나타내요. 그림에서는 동경을 늘여서 $x = 1$인 세로선과 만난 점의 높이(주황 막대)로 보여요. 칸이 왼쪽에 있으면 동경을 **뒤쪽(원점 너머)으로** 늘여서 만나게 해요. 같은 직선이라 기울기가 같거든요.

$90^\\circ$, $270^\\circ$에서는 가로가 0이라 나눌 수 없어요. 동경이 세로선과 나란해서 만나지 않아요. 그래서 이때 $\\tan\\theta$는 **정의되지 않아요.**`,
        },
        { type: "math", tex: "\\tan\\theta = \\frac{y}{x} \\quad (x \\ne 0)" },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$\\tan 135^\\circ$의 값은 무엇일까요?",
            choices: ["$-1$", "$1$", "$-\\sqrt{3}$", "정의되지 않아요"],
            answer: 0,
            hints: ["$135^\\circ$에서 칸은 왼쪽 위에 있어요. 높이와 가로의 부호는?", "높이와 가로의 크기는 둘 다 $\\frac{\\sqrt{2}}{2}$예요."],
            explain: "$135^\\circ$의 칸은 $\\left(-\\frac{\\sqrt{2}}{2}, \\frac{\\sqrt{2}}{2}\\right)$에 있어요. $\\tan 135^\\circ = \\frac{\\sqrt{2}/2}{-\\sqrt{2}/2} = -1$이에요. 동경이 오른쪽 아래로 기울어진 직선 위에 있어요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "사분면마다 부호",
          md: "- 제1사분면(오른쪽 위): sin, cos, tan 모두 +\n- 제2사분면(왼쪽 위): sin만 +\n- 제3사분면(왼쪽 아래): tan만 +\n- 제4사분면(오른쪽 아래): cos만 +\n\n외우기보다 '칸이 축보다 위인가(sin), 오른쪽인가(cos)'를 그림으로 떠올려요.",
        },
      ],
    },
    {
      id: "identity",
      title: "파랑² + 보라² = 1",
      blocks: [
        {
          type: "widget",
          widget: "H2TrigFerrisWheel",
          params: { deg: 120, showIdentity: true, tanToggle: false },
          caption: "아무 각으로나 돌려 보세요. 초록 칸의 (파랑)² + (보라)²는 언제나 얼마인가요?",
        },
        {
          type: "text",
          md: `파란 막대, 보라 막대, 반지름은 직각삼각형을 이뤄요(막대가 음수여도 길이는 같아요). 피타고라스 정리로 (파랑)² + (보라)² = (반지름)² = 1이에요. 칸이 원 위에 있다는 식 $x^2 + y^2 = 1$과도 같은 말이에요.

또 tan는 높이 ÷ 가로라서 $\\tan\\theta = \\frac{\\sin\\theta}{\\cos\\theta}$예요. 여기서 $\\sin^2\\theta$는 $(\\sin\\theta)^2$을 줄여 쓴 거예요.`,
        },
        { type: "math", tex: "\\sin^2\\theta + \\cos^2\\theta = 1" },
        { type: "math", tex: "\\tan\\theta = \\frac{\\sin\\theta}{\\cos\\theta}" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$\\theta$가 제2사분면의 각이고 $\\sin\\theta = \\frac{3}{5}$일 때, $\\cos\\theta$의 값은 얼마일까요?",
            answer: -4 / 5,
            hints: ["$\\cos^2\\theta = 1 - \\sin^2\\theta = 1 - \\frac{9}{25}$예요.", "제2사분면에서 칸은 축보다 왼쪽에 있어요. 가로의 부호는?"],
            explain: "$\\cos^2\\theta = 1 - \\frac{9}{25} = \\frac{16}{25}$이니 $\\cos\\theta = \\pm\\frac{4}{5}$예요. 제2사분면에서는 가로가 음수라 $\\cos\\theta = -\\frac{4}{5}$예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          title: "부호는 사분면이 정해요",
          md: "$\\sin^2\\theta + \\cos^2\\theta = 1$로 구하면 늘 $\\pm$ 두 값이 나와요. 어느 쪽인지는 칸이 어느 사분면에 있는지 보고 골라요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-no-triangle",
      question: "직각삼각형이 없는데 sin 150°가 뭐예요?",
      answer: [
        {
          type: "text",
          md: "고등학교에서는 sin을 '직각삼각형의 변의 비'가 아니라 '**원 위를 도는 점의 높이**'로 새로 정했어요. $0^\\circ$와 $90^\\circ$ 사이에서는 예전 삼각비와 똑같고, 그 밖의 각에서도 높이는 늘 있으니 값이 정해져요. $\\sin 150^\\circ$는 $150^\\circ$ 돈 칸의 높이 $\\frac{1}{2}$이에요.",
        },
      ],
      children: [
        {
          id: "why-same-as-m3",
          question: "중3 때 배운 삼각비와 정말 같아요?",
          answer: [
            {
              type: "text",
              md: "네. 예각 $\\theta$에서 칸 P, 축 O, P의 발이 만드는 직각삼각형은 빗변이 1이에요. 그래서 높이 = $\\frac{\\text{높이}}{1}$ = 중3의 $\\sin\\theta$, 가로 = 중3의 $\\cos\\theta$예요. 정의를 넓혔을 뿐 예각에서는 값이 그대로예요.",
            },
          ],
          leadsTo: "m3-trig-ratio",
        },
      ],
    },
    {
      id: "why-identity",
      question: "sin²θ + cos²θ = 1은 왜 늘 성립해요?",
      answer: [
        {
          type: "text",
          md: "칸 P$(\\cos\\theta, \\sin\\theta)$는 언제나 반지름 1인 원 위에 있어요. 원점이 중심이고 반지름이 1인 원의 방정식은 $x^2 + y^2 = 1$이니, $x$, $y$ 자리에 $\\cos\\theta$, $\\sin\\theta$를 넣으면 바로 이 식이에요.",
        },
      ],
      children: [
        {
          id: "why-circle-eq",
          question: "원 위의 점은 왜 x² + y² = 1을 만족해요?",
          answer: [
            {
              type: "text",
              md: "원점에서 점 $(x, y)$까지 가로 $x$, 세로 $y$로 계단을 그리면 직각삼각형이 생기고, 빗변(거리)이 반지름 1이에요. 피타고라스 정리로 $x^2 + y^2 = 1^2$이에요.",
            },
          ],
          leadsTo: "h1-circle-equation",
          children: [
            {
              id: "why-pythagoras",
              question: "피타고라스 정리를 다시 보고 싶어요",
              answer: [{ type: "text", md: "직각삼각형에서 두 짧은 변 위의 정사각형 넓이를 더하면 빗변 위의 정사각형 넓이와 같아요: $a^2 + b^2 = c^2$." }],
              leadsTo: "m2-pythagorean",
            },
          ],
        },
      ],
    },
    {
      id: "why-tan-undefined",
      question: "tan 90°는 왜 없어요?",
      answer: [
        {
          type: "text",
          md: "$90^\\circ$에서 칸은 꼭대기 $(0, 1)$에 있어요. $\\tan\\theta = \\frac{y}{x}$인데 $x = 0$이라 0으로 나누게 돼요. 그림으로 보면 동경이 똑바로 서서 주황 세로선 $x = 1$과 나란해져, 아무리 늘여도 만나지 않아요.",
        },
      ],
      children: [
        {
          id: "why-vertical-slope",
          question: "세로로 선 직선은 왜 기울기가 없어요?",
          answer: [
            {
              type: "text",
              md: "기울기는 (세로 증가량) ÷ (가로 증가량)이에요. 세로로 선 직선은 가로로는 전혀 움직이지 않아서 가로 증가량이 0이고, 0으로는 나눌 수 없어요.",
            },
          ],
          leadsTo: "m2-slope",
        },
      ],
    },
    {
      id: "why-sign",
      question: "사분면마다 부호를 어떻게 기억해요?",
      answer: [
        {
          type: "text",
          md: "외우지 말고 관람차를 떠올려요. sin은 '축보다 위인가', cos는 '축보다 오른쪽인가'예요. tan는 높이 ÷ 가로라서 둘의 부호가 같으면 +, 다르면 −예요. 제3사분면은 둘 다 −라 tan가 +예요.\n\n그래도 주문이 필요하면 제1·2·3·4사분면 순서로 'all, sin, tan, cos'(+인 것)를 '얼-싸-안-코'라고 외우기도 해요.",
        },
      ],
      children: [
        {
          id: "why-quadrant",
          question: "사분면이 뭐였죠?",
          answer: [
            {
              type: "text",
              md: "좌표축이 평면을 넷으로 나눈 부분이에요. 오른쪽 위가 제1사분면이고, 시계 반대 방향으로 제2, 제3, 제4사분면이에요. 축 위의 점은 어느 사분면에도 속하지 않아요.",
            },
          ],
          leadsTo: "m1-coordinate-plane",
        },
      ],
    },
    {
      id: "why-use",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "**도는 것**의 위치를 구할 때 써요. 반지름 $r$인 관람차의 칸이 $\\theta$만큼 돌면 자리는 $(r\\cos\\theta, r\\sin\\theta)$예요. 로봇 팔 끝의 위치, 게임 캐릭터가 바라보는 방향, 시곗바늘 끝의 좌표가 모두 이렇게 나와요.",
        },
      ],
      children: [
        {
          id: "why-rcos",
          question: "왜 칸의 자리가 (r cos θ, r sin θ)예요?",
          answer: [
            {
              type: "text",
              md: "$\\cos\\theta = \\frac{x}{r}$의 양쪽에 $r$을 곱하면 $x = r\\cos\\theta$, 같은 방법으로 $y = r\\sin\\theta$예요. 반지름과 각만 알면 위치가 정해져요.",
            },
          ],
          leadsTo: "m3-trig-application",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "sin-120",
      title: "120° 돈 칸의 높이",
      level: 1,
      question: {
        kind: "choice",
        prompt: "$\\sin 120^\\circ$의 값은 무엇일까요?",
        choices: ["$\\frac{\\sqrt{3}}{2}$", "$\\frac{1}{2}$", "$-\\frac{\\sqrt{3}}{2}$", "$-\\frac{1}{2}$"],
        answer: 0,
        hints: ["$120^\\circ$ 돈 칸은 왼쪽 위에 있어요. 높이는 + 예요.", "$60^\\circ$ 자리를 세로축에 대해 뒤집은 곳이라 높이가 같아요."],
        explain: "$120^\\circ$의 칸은 $60^\\circ$의 칸과 높이가 같아서 $\\sin 120^\\circ = \\sin 60^\\circ = \\frac{\\sqrt{3}}{2}$예요.",
      },
    },
    {
      id: "which-quadrant",
      title: "부호로 사분면 찾기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "$\\sin\\theta < 0$이고 $\\cos\\theta > 0$이면 각 $\\theta$의 동경은 어느 사분면에 있을까요?",
        choices: ["제4사분면", "제1사분면", "제2사분면", "제3사분면"],
        answer: 0,
        hints: ["sin < 0: 칸이 축보다 아래예요. cos > 0: 축보다 오른쪽이에요."],
        explain: "축보다 아래이고 오른쪽인 곳은 오른쪽 아래, 제4사분면이에요.",
      },
    },
    {
      id: "third-quadrant-sin",
      title: "제3사분면의 sin",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$\\theta$가 제3사분면의 각이고 $\\cos\\theta = -\\frac{12}{13}$일 때, $\\sin\\theta$의 값은 얼마일까요?",
        answer: -5 / 13,
        hints: ["$\\sin^2\\theta = 1 - \\cos^2\\theta = 1 - \\frac{144}{169}$예요.", "제3사분면에서 칸은 축보다 아래에 있어요."],
        explain: "$\\sin^2\\theta = \\frac{25}{169}$이니 $\\sin\\theta = \\pm\\frac{5}{13}$이고, 제3사분면이라 $\\sin\\theta = -\\frac{5}{13}$예요.",
      },
    },
    {
      id: "tan-minus-root3",
      title: "tan θ = −√3인 칸",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "칸을 돌려서 $\\tan\\theta = -\\sqrt{3}$이고 $\\sin\\theta > 0$이 되게 해 보세요. ($0^\\circ$에서 $360^\\circ$ 사이에서)",
        widget: "H2TrigFerrisWheel",
        params: { deg: 30, min: 0, max: 360, showTan: true },
        goal: (s) => {
          const t = st(s);
          return !!t && t.tan !== null && Math.abs(t.tan + Math.sqrt(3)) < 1e-6 && t.sin > 0;
        },
        hints: ["tan가 음수이고 sin이 양수인 사분면은 어디인가요?", "$\\tan 60^\\circ = \\sqrt{3}$이에요. 제2사분면에서 기준각이 $60^\\circ$인 각을 찾아요."],
        explain: "$120^\\circ$예요. 칸이 왼쪽 위 $\\left(-\\frac{1}{2}, \\frac{\\sqrt{3}}{2}\\right)$에 있어서 $\\tan 120^\\circ = \\frac{\\sqrt{3}/2}{-1/2} = -\\sqrt{3}$이에요. $300^\\circ$도 tan는 $-\\sqrt{3}$이지만 sin이 음수예요.",
      },
    },
    {
      id: "sin-plus-cos",
      title: "합을 알 때 곱 구하기",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$\\sin\\theta + \\cos\\theta = \\frac{1}{2}$일 때, $\\sin\\theta\\cos\\theta$의 값은 얼마일까요?",
        answer: -3 / 8,
        hints: ["양변을 제곱해 봐요. $(\\sin\\theta + \\cos\\theta)^2 = \\sin^2\\theta + 2\\sin\\theta\\cos\\theta + \\cos^2\\theta$예요.", "$\\sin^2\\theta + \\cos^2\\theta = 1$을 써요."],
        explain: "제곱하면 $1 + 2\\sin\\theta\\cos\\theta = \\frac{1}{4}$이니 $2\\sin\\theta\\cos\\theta = -\\frac{3}{4}$, $\\sin\\theta\\cos\\theta = -\\frac{3}{8}$이에요.",
      },
    },
    {
      id: "tan-two",
      title: "tan로 sin·cos의 곱 구하기",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$\\tan\\theta = 2$일 때, $\\sin\\theta\\cos\\theta$의 값은 얼마일까요?",
        answer: 2 / 5,
        hints: ["$\\sin\\theta = 2\\cos\\theta$예요. 이것을 $\\sin^2\\theta + \\cos^2\\theta = 1$에 넣어 $\\cos^2\\theta$를 구해요.", "$\\sin\\theta\\cos\\theta = 2\\cos^2\\theta$예요."],
        explain: "$\\sin\\theta = 2\\cos\\theta$를 넣으면 $5\\cos^2\\theta = 1$, $\\cos^2\\theta = \\frac{1}{5}$이에요. $\\sin\\theta\\cos\\theta = 2\\cos^2\\theta = \\frac{2}{5}$예요. $\\theta$가 제1사분면이든 제3사분면이든 sin과 cos의 부호가 같아서 값은 같아요.",
      },
    },
  ],

  outro: [
    {
      scene: "park",
      actors: [{ who: "junho", mood: "happy", pose: "point" }, { who: "minseo", mood: "surprised" }],
      lines: [
        { who: "junho", text: "$150^\\circ$ 돈 칸도 축보다 5\u00a0m 높네! $30^\\circ$ 때랑 똑같아." },
        { who: "minseo", text: "그럼 $\\sin 150^\\circ$는 $\\frac{1}{2}$이야. 없는 값이 아니었어." },
      ],
    },
    {
      scene: "park",
      actors: [{ who: "harin", mood: "happy" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "harin", text: "직각삼각형이 없어도 칸의 높이는 늘 있으니까!" },
        { who: "pago", text: "그래서 원 위를 도는 칸의 높이를 sin, 가로를 cos로 정해요." },
      ],
    },
  ],

  summary: {
    picture: { anim: "H2TrigMirrorTriangles", params: { all: true } },
    tex: "\\begin{gathered} \\sin\\theta = \\frac{y}{r}, \\quad \\cos\\theta = \\frac{x}{r} \\\\ \\tan\\theta = \\frac{y}{x} \\\\ \\sin^2\\theta + \\cos^2\\theta = 1 \\end{gathered}",
    line: "sin, cos는 원 위를 도는 점의 높이와 가로예요. 부호는 점이 있는 사분면이 정해요.",
  },
};

export default lesson;
