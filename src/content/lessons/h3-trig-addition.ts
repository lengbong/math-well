/**
 * 여러 가지 삼각함수와 덧셈정리(고3 미적분Ⅱ, 여러 가지 함수의 미분).
 * 그림 언어 ① 원에 접선 긋기: 단위원 위의 점 P에서 그은 접선이 x축과 만나는 T, y축과 만나는 S.
 *   주황 OT = sec θ, 파랑 PT = tan θ, 분홍 OS = csc θ, 보라 PS = cot θ.
 * 그림 언어 ② 두 번 돌리기: α만큼 돌린 방향으로 파랑 cos β만큼, 다시 직각으로 초록 sin β만큼 가면 P = (cos(α+β), sin(α+β)).
 *   P의 높이 = 파랑 조각의 높이 + 초록 조각의 높이, P의 가로 = 파랑 조각의 가로 − 초록 조각의 가로.
 * 흐름: sin 75°는? → sec·csc·cot → 1 + tan² = sec² → sin 덧셈정리 → cos 덧셈정리 → tan 덧셈정리와 두 직선의 각
 * 위젯: H3FuncDerivTrigSegments, H3FuncDerivAngleStack(sin / cos / lines)
 */
import type { Lesson } from "@/content/types";
import type { H3FuncDerivAngleStackState } from "@/widgets/H3FuncDerivAngleStack";
import type { H3FuncDerivTrigSegmentsState } from "@/widgets/H3FuncDerivTrigSegments";

const stack = (s: unknown): H3FuncDerivAngleStackState | null =>
  s && typeof s === "object" && "alpha" in s && "beta" in s && "cosSum" in s ? (s as H3FuncDerivAngleStackState) : null;
const segs = (s: unknown): H3FuncDerivTrigSegmentsState | null =>
  s && typeof s === "object" && "theta" in s && "sec" in s ? (s as H3FuncDerivTrigSegmentsState) : null;

const B = "#2563eb"; // 파랑
const G = "#059669"; // 초록
const Y = "#d97706"; // 주황

const lesson: Lesson = {
  conceptId: "h3-trig-addition",

  hook: {
    title: "sin 75°는 얼마일까?",
    comic: [
      {
        scene: "classroom",
        actors: [{ who: "harin", mood: "thinking" }, { who: "junho", mood: "happy" }],
        lines: [
          { who: "harin", text: "$\\sin 30^\\circ$와 $\\sin 45^\\circ$는 외웠는데, $\\sin 75^\\circ$는 표에 없네." },
          { who: "junho", text: "$75^\\circ$면 $45^\\circ$ 돌리고 $30^\\circ$ 더 돌린 거잖아." },
        ],
        prop: { item: "paper", label: "$\\frac{1}{2},\\ \\frac{\\sqrt{2}}{2}$" },
      },
      {
        scene: "classroom",
        actors: [{ who: "doyun", mood: "happy" }, { who: "minseo", mood: "thinking", pose: "think" }],
        lines: [
          { who: "doyun", text: "계단 오르듯 두\u00a0높이를 더하면 되지. 약\u00a0$1.207$이야." },
          { who: "minseo", text: "사인값은 반지름이 1인 원 위의 높이인데, 1을 넘을 수 있어?" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "junho", mood: "surprised", pose: "cheer" }, { who: "doyun", mood: "surprised" }],
        lines: [{ who: "junho", text: "팔을 $45^\\circ$ 들고 $30^\\circ$ 더 들어도 팔\u00a0길이보단 낮아. 그럼 높이는 어떻게 구해?" }],
      },
    ],
    md: "아래는 $45^\\circ$만큼 돌리고 다시 $30^\\circ$만큼 돌린 그림이에요. 빨간 '그냥 더한 값'과 점의 진짜 높이를 비교해 보세요.",
    widget: { widget: "H3FuncDerivAngleStack", params: { mode: "sin", alpha: 45, beta: 30 } },
  },

  steps: [
    {
      id: "tangent-segments",
      title: "원에 접선을 그으면: sec, csc, cot",
      blocks: [
        {
          type: "widget",
          widget: "H3FuncDerivTrigSegments",
          params: { theta: 40, view: "sec", views: false },
          caption: "각 θ를 키워 보세요. 주황 OT는 길어지나요, 짧아지나요?",
        },
        {
          type: "text",
          md: `반지름이 1인 원 위의 점 P에서 원에 접하는 선을 그었어요. 접선은 반지름 OP와 수직이에요.\n\n직각삼각형 OPT에서 $\\cos\\theta = \\frac{1}{\\textcolor{${Y}}{\\text{OT}}}$이니 $\\textcolor{${Y}}{\\text{OT}} = \\frac{1}{\\cos\\theta}$예요. 이 길이에 **시컨트**라는 이름을 붙이고 $\\sec\\theta$라고 써요.`,
        },
        {
          type: "widget",
          widget: "H3FuncDerivTrigSegments",
          params: { theta: 40, view: "csc" },
          caption: "이번에는 같은 접선이 y축과 만나는 점 S를 보세요. θ를 키우면 분홍 OS와 보라 PS는 어떻게 되나요? '모두'도 눌러 보세요.",
        },
        {
          type: "text",
          md: "직각삼각형 OPS에서 같은 방법으로 분홍 OS는 $\\frac{1}{\\sin\\theta}$이에요. 이것이 **코시컨트** $\\csc\\theta$예요.\n\n보라 PS는 $\\frac{1}{\\tan\\theta}$이고, **코탄젠트** $\\cot\\theta$라고 해요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "여러 가지 삼각함수",
          md: "$\\sec\\theta = \\frac{1}{\\cos\\theta}$ (시컨트), $\\csc\\theta = \\frac{1}{\\sin\\theta}$ (코시컨트), $\\cot\\theta = \\frac{1}{\\tan\\theta}$ (코탄젠트)\n분모가 0이 되는 각에서는 정의하지 않아요. 그림은 0°와 90° 사이에서 그렸지만, 정의는 모든 각에서 이 역수로 해요.",
        },
        {
          type: "check",
          key: "tangent-segments.3",
          question: {
            kind: "numeric",
            prompt: "$\\sec 60^\\circ$의 값은 얼마일까요?",
            answer: 2,
            hints: ["$\\sec\\theta = \\frac{1}{\\cos\\theta}$예요.", "$\\cos 60^\\circ = \\frac{1}{2}$이에요."],
            explain: "$\\sec 60^\\circ = \\frac{1}{\\cos 60^\\circ} = \\frac{1}{1/2} = 2$예요. 위젯에서 θ = 60°로 하면 주황 OT가 2까지 가요.",
          },
        },
      ],
    },
    {
      id: "pythagoras",
      title: "피타고라스로 보는 관계",
      blocks: [
        {
          type: "widget",
          widget: "H3FuncDerivTrigSegments",
          params: { theta: 50, view: "sec" },
          caption: "삼각형 OPT의 세 변은 1, tan θ, sec θ예요. 어느 각이 직각인가요? 아래 '피타고라스' 줄을 보세요.",
        },
        {
          type: "text",
          md: `삼각형 OPT는 P가 직각이고, 두 변이 $1$과 $\\textcolor{${B}}{\\tan\\theta}$, 빗변이 $\\textcolor{${Y}}{\\sec\\theta}$예요. 그래서 피타고라스 정리가 곧 공식이에요.\n\n식으로는 $\\sin^2\\theta + \\cos^2\\theta = 1$의 양변을 $\\cos^2\\theta$로 나눠도 같은 식이 나와요.`,
        },
        { type: "math", tex: "1 + \\tan^2\\theta = \\sec^2\\theta" },
        { type: "math", tex: "1 + \\cot^2\\theta = \\csc^2\\theta" },
        {
          type: "callout",
          tone: "idea",
          md: "x축 쪽 삼각형(OPT)에서 $1 + \\tan^2\\theta = \\sec^2\\theta$, y축 쪽 삼각형(OPS)에서 $1 + \\cot^2\\theta = \\csc^2\\theta$예요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$\\tan\\theta = 3$일 때, $\\sec^2\\theta$의 값은 얼마일까요?",
            answer: 10,
            hints: ["$1 + \\tan^2\\theta = \\sec^2\\theta$를 써요."],
            explain: "$\\sec^2\\theta = 1 + 3^2 = 10$이에요.",
          },
        },
      ],
    },
    {
      id: "sin-addition",
      title: "높이를 두 조각으로: sin의 덧셈정리",
      blocks: [
        {
          type: "widget",
          widget: "H3FuncDerivAngleStack",
          params: { mode: "sin", alpha: 30, beta: 45 },
          caption: "α와 β를 바꿔 보세요. 오른쪽 막대에서 P의 높이가 파랑과 초록 두 조각으로 나뉘어요.",
        },
        {
          type: "anim",
          anim: "H3TrigRotateTriangle",
          caption: "빗변 1인 직각삼각형을 통째로 돌리면 높이가 어떻게 두 조각으로 나뉘는지 지켜보세요.",
        },
        {
          type: "check",
          key: "sin-addition.see",
          question: {
            kind: "choice",
            prompt: "$\\beta$는 그대로 두고, 그림의 삼각형을 더 돌려 $\\alpha$가 $90^\\circ$가 되게 했어요. 이때 P의 높이는 얼마일까요?",
            choices: ["$\\cos\\beta + \\sin\\beta$", "$1$", "$\\sin\\beta$", "$\\cos\\beta$"],
            answer: 3,
            hints: ["파랑 조각이 똑바로 서요. 그러면 초록 조각은 어떻게 놓이나요?", "초록 조각은 파랑 조각과 직각이라 가로로 누워요. 누운 조각의 높이는 얼마인가요?"],
            explain: "파랑 조각은 똑바로 서서 높이가 길이 그대로 $\\cos\\beta$예요. 초록 조각은 가로로 누워 높이가 0이에요. 쌓은 높이는 $\\cos\\beta + 0 = \\cos\\beta$예요.",
          },
        },
        {
          type: "text",
          md: `다시 각 α가 예각인 그림으로 돌아와 정리해요. O에서 각 α 방향으로 $\\textcolor{${B}}{\\cos\\beta}$만큼 가서 Q, 거기서 직각으로 $\\textcolor{${G}}{\\sin\\beta}$만큼 가면 각 $\\alpha + \\beta$의 점 P에 닿아요(빗변 1인 직각삼각형 OQP).\n\n**파랑 조각의 높이**는 빗변 $\\textcolor{${B}}{\\cos\\beta}$에 $\\sin\\alpha$를 곱한 것이에요. **초록 조각**은 세로선과 각 α를 이루니 높이가 $\\textcolor{${G}}{\\sin\\beta}$에 $\\cos\\alpha$를 곱한 것이에요. 두 높이를 쌓으면 P의 높이예요.`,
        },
        {
          type: "callout",
          tone: "idea",
          title: "sin의 덧셈정리",
          md: `$\\sin(\\alpha + \\beta) = \\sin\\alpha\\,\\textcolor{${B}}{\\cos\\beta} + \\cos\\alpha\\,\\textcolor{${G}}{\\sin\\beta}$\n$\\beta$ 대신 $-\\beta$를 넣으면 $\\sin(\\alpha - \\beta) = \\sin\\alpha\\cos\\beta - \\cos\\alpha\\sin\\beta$예요.`,
        },
        {
          type: "check",
          key: "sin-addition.3",
          question: {
            kind: "choice",
            prompt: "$\\sin 75^\\circ = \\sin(45^\\circ + 30^\\circ)$의 값은 무엇일까요?",
            choices: ["$\\frac{\\sqrt{2} + 1}{2}$", "$\\frac{\\sqrt{6} + \\sqrt{2}}{4}$", "$\\frac{\\sqrt{6} - \\sqrt{2}}{4}$", "$\\frac{\\sqrt{3}}{2}$"],
            answer: 1,
            hints: ["$\\sin 45^\\circ\\cos 30^\\circ + \\cos 45^\\circ\\sin 30^\\circ$를 계산해요.", "$\\frac{\\sqrt{2}}{2} \\cdot \\frac{\\sqrt{3}}{2} + \\frac{\\sqrt{2}}{2} \\cdot \\frac{1}{2}$이에요."],
            explain: "$\\frac{\\sqrt{2}}{2} \\cdot \\frac{\\sqrt{3}}{2} + \\frac{\\sqrt{2}}{2} \\cdot \\frac{1}{2} = \\frac{\\sqrt{6} + \\sqrt{2}}{4} \\approx 0.966$이에요. 1보다 작으니 높이로 알맞아요. 첫째 보기는 그냥 더한 값이에요.",
          },
        },
      ],
    },
    {
      id: "cos-addition",
      title: "가로도 두 조각으로: cos의 덧셈정리",
      blocks: [
        {
          type: "widget",
          widget: "H3FuncDerivAngleStack",
          params: { mode: "cos", alpha: 30, beta: 45 },
          caption: "이번엔 가로를 보세요. 초록 조각은 오른쪽으로 가나요, 왼쪽으로 가나요?",
        },
        {
          type: "text",
          md: `Q까지 오른쪽으로 간 거리는 파랑 빗변의 가로, $\\textcolor{${B}}{\\cos\\beta}\\cos\\alpha$예요. 그런데 Q에서 P로 가는 초록 조각은 **왼쪽으로** 기울어 있어서 가로로 $\\textcolor{${G}}{\\sin\\beta}\\sin\\alpha$만큼 되돌아가요.\n\n그래서 cos의 덧셈정리에는 빼기가 들어가요. 아래 막대에서 파랑에서 초록을 빼면 검은 막대(P의 가로)가 돼요.`,
        },
        {
          type: "callout",
          tone: "idea",
          title: "cos의 덧셈정리",
          md: `$\\cos(\\alpha + \\beta) = \\cos\\alpha\\,\\textcolor{${B}}{\\cos\\beta} - \\sin\\alpha\\,\\textcolor{${G}}{\\sin\\beta}$\n$\\cos(\\alpha - \\beta) = \\cos\\alpha\\cos\\beta + \\sin\\alpha\\sin\\beta$`,
        },
        {
          type: "callout",
          tone: "warn",
          md: "$\\cos(\\alpha + \\beta) = \\cos\\alpha + \\cos\\beta$가 아니에요. $\\alpha = \\beta = 60^\\circ$이면 왼쪽은 $\\cos 120^\\circ = -\\frac{1}{2}$, 오른쪽은 $1$이에요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$\\cos 15^\\circ = \\cos(45^\\circ - 30^\\circ)$의 값은 무엇일까요?",
            choices: ["$\\frac{\\sqrt{6} - \\sqrt{2}}{4}$", "$\\frac{\\sqrt{2} - 1}{2}$", "$\\frac{\\sqrt{6} + \\sqrt{2}}{4}$", "$\\frac{\\sqrt{3} - 1}{2}$"],
            answer: 2,
            hints: ["빼기의 cos는 $\\cos\\alpha\\cos\\beta + \\sin\\alpha\\sin\\beta$예요.", "$\\frac{\\sqrt{2}}{2} \\cdot \\frac{\\sqrt{3}}{2} + \\frac{\\sqrt{2}}{2} \\cdot \\frac{1}{2}$이에요."],
            explain: "$\\cos 45^\\circ\\cos 30^\\circ + \\sin 45^\\circ\\sin 30^\\circ = \\frac{\\sqrt{6}}{4} + \\frac{\\sqrt{2}}{4} = \\frac{\\sqrt{6} + \\sqrt{2}}{4}$이에요. $\\cos 15^\\circ = \\sin 75^\\circ$라서 앞 단계의 답과 같아요.",
          },
        },
      ],
    },
    {
      id: "tan-addition",
      title: "기울기로 보는 tan의 덧셈정리",
      blocks: [
        {
          type: "widget",
          widget: "H3FuncDerivAngleStack",
          params: { mode: "lines", alpha: 30, beta: 30 },
          caption: "x = 1에서의 높이가 곧 직선의 기울기(tan)예요. 두 직선 사이의 각 β의 tan가 기울기로 어떻게 계산되나요?",
        },
        {
          type: "text",
          md: `원점을 지나는 직선은 $x = 1$에서의 높이가 곧 기울기이고, 그 값은 직선이 x축과 이루는 각의 tan예요. 그래서 $\\textcolor{${B}}{\\text{파란 직선}}$의 기울기는 $\\textcolor{${B}}{m_1 = \\tan\\alpha}$, $\\textcolor{${G}}{\\text{초록 직선}}$의 기울기는 $\\textcolor{${G}}{m_2 = \\tan(\\alpha + \\beta)}$예요.\n\n위젯의 보라 칸처럼, 두 직선 사이의 각 β의 tan는 **두 기울기만으로** 계산돼요. 그 계산 규칙이 tan의 덧셈정리예요. $\\tan(\\alpha + \\beta) = \\frac{\\sin(\\alpha + \\beta)}{\\cos(\\alpha + \\beta)}$에 앞의 두 정리를 넣고, 분모와 분자를 $\\cos\\alpha\\cos\\beta$로 나누면 얻어요.`,
        },
        { type: "math", tex: "\\tan(\\alpha + \\beta) = \\frac{\\tan\\alpha + \\tan\\beta}{1 - \\tan\\alpha\\tan\\beta}" },
        { type: "math", tex: "\\tan(\\alpha - \\beta) = \\frac{\\tan\\alpha - \\tan\\beta}{1 + \\tan\\alpha\\tan\\beta}" },
        {
          type: "callout",
          tone: "idea",
          md: "빼기 공식에 $\\alpha + \\beta$와 $\\alpha$를 넣으면 $\\tan\\beta = \\frac{m_2 - m_1}{1 + m_1 m_2}$, 바로 보라 칸의 계산이에요. 그래서 기울기가 $m_1$, $m_2$인 두 직선이 이루는 각을 $\\theta$라 하면 $\\tan\\theta = \\left|\\frac{m_2 - m_1}{1 + m_1 m_2}\\right|$예요(예각인 쪽, $1 + m_1m_2 \\ne 0$).",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$\\tan\\alpha = 2$, $\\tan\\beta = 3$일 때, $\\tan(\\alpha + \\beta)$의 값은 얼마일까요?",
            answer: -1,
            hints: ["분자는 $2 + 3$, 분모는 $1 - 2 \\cdot 3$이에요."],
            explain: "$\\tan(\\alpha + \\beta) = \\frac{2 + 3}{1 - 6} = \\frac{5}{-5} = -1$이에요.",
          },
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-use",
      question: "덧셈정리는 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "로봇 팔의 첫 마디가 α만큼, 둘째 마디가 거기서 다시 β만큼 꺾이면 둘째 마디는 $\\alpha + \\beta$ 방향을 향해요. 팔 끝의 위치를 구하려면 $\\cos(\\alpha + \\beta)$, $\\sin(\\alpha + \\beta)$가 필요해요. 화면 속 그림을 돌리는 계산, 두 소리를 합친 파동도 덧셈정리로 계산해요. 그리고 바로 다음 레슨에서 $\\sin x$를 미분할 때 $\\sin(x + h)$를 풀어 쓰는 데 꼭 필요해요.",
        },
      ],
      children: [
        {
          id: "why-use-rotation",
          question: "점을 돌리는 계산은 어떻게 해요?",
          answer: [
            {
              type: "text",
              md: "원점에서 거리 1인 점 $(\\cos\\alpha, \\sin\\alpha)$를 β만큼 더 돌리면 $(\\cos(\\alpha+\\beta), \\sin(\\alpha+\\beta))$예요. 덧셈정리로 풀면 $(\\cos\\alpha\\cos\\beta - \\sin\\alpha\\sin\\beta,\\ \\sin\\alpha\\cos\\beta + \\cos\\alpha\\sin\\beta)$이니, 원래 좌표에 $\\cos\\beta$, $\\sin\\beta$만 곱하고 더해서 새 좌표를 얻어요. 단위원 위 점의 좌표로 삼각함수를 정의한 것을 떠올려 보세요.",
            },
          ],
          leadsTo: "h2-trig-function",
        },
      ],
    },
    {
      id: "why-not-sum",
      question: "왜 sin(α + β)는 sin α + sin β가 아니에요?",
      answer: [
        {
          type: "text",
          md: "$\\sin\\alpha + \\sin\\beta$는 길이 1인 막대 두 개를 이어 붙인 높이예요. 하지만 $\\sin(\\alpha + \\beta)$는 길이 1인 막대 **하나**의 높이라서 1을 넘을 수 없어요. 그림에서 막대 OP를 두 조각(파랑 $\\cos\\beta$, 초록 $\\sin\\beta$)으로 나누면, 각 조각은 1보다 짧아서 높이도 그만큼 줄어든 것을 더하게 돼요.",
        },
      ],
      children: [
        {
          id: "why-not-sum-check",
          question: "그럼 sin이 '더하기를 그대로 지키는' 경우는 없어요?",
          answer: [
            {
              type: "text",
              md: "함수 $f$가 언제나 $f(a + b) = f(a) + f(b)$를 지키려면 그래프가 원점을 지나는 직선이어야 해요(연속함수일 때). $\\sin x$의 그래프는 물결 모양이라 이 성질이 없어요. $\\sqrt{a + b} \\ne \\sqrt{a} + \\sqrt{b}$, $(a + b)^2 \\ne a^2 + b^2$와 같은 종류의 실수예요.",
            },
          ],
          leadsTo: "h2-trig-graph",
        },
      ],
    },
    {
      id: "why-names",
      question: "1/cos θ라고 쓰면 되는데 왜 sec라는 이름을 또 붙여요?",
      answer: [
        {
          type: "text",
          md: "자주 나오는 것에 이름을 붙이면 식이 짧아져요. 다음 레슨들에서 $\\tan x$를 미분하면 $\\sec^2 x$가 나오는 것처럼, 미분과 적분 공식에 이 이름들이 자주 등장해요. 그림에서 보듯 원에 그은 선분의 길이라는 뜻도 있어요.",
        },
      ],
      children: [
        {
          id: "why-names-meaning",
          question: "tangent, secant라는 말에는 무슨 뜻이 있어요?",
          answer: [
            {
              type: "text",
              md: "라틴어에서 tangent는 '닿다(tangere)', secant는 '자르다(secare)'에서 왔어요. 그림에서 PT는 원에 **닿는** 접선 위에 있고, OT를 늘인 직선은 원을 **자르며** 지나가요. 중학교에서 배운 '접선'과 '할선'이라는 말과 같은 뿌리예요.",
            },
          ],
          leadsTo: "m3-tangent-line",
        },
      ],
    },
    {
      id: "why-minus",
      question: "cos의 덧셈정리에는 왜 빼기가 있어요?",
      answer: [
        {
          type: "text",
          md: "두 번째로 돌린 초록 조각이 **왼쪽 위로** 기울어 있기 때문이에요. 위로는 높이를 보태지만(그래서 sin은 더하기), 가로로는 오히려 왼쪽으로 되돌아가요(그래서 cos는 빼기). 더 많이 돌릴수록 P가 왼쪽으로 가니, cos는 줄어드는 게 맞아요.",
        },
      ],
      children: [
        {
          id: "why-all-angles",
          question: "그림은 예각에서만 그렸는데 다른 각에서도 맞아요?",
          answer: [
            {
              type: "text",
              md: "네. 교과서에서는 단위원 위의 두 점 $(\\cos\\alpha, \\sin\\alpha)$, $(\\cos\\beta, \\sin\\beta)$ 사이의 거리를 두 가지로 계산해서 $\\cos(\\alpha - \\beta) = \\cos\\alpha\\cos\\beta + \\sin\\alpha\\sin\\beta$를 증명해요. 하나는 두 점의 좌표 그대로, 다른 하나는 두 점을 함께 $-\\beta$만큼 돌려 한 점을 $(1, 0)$에 놓은 뒤의 좌표로 구해요. 돌려도 거리는 변하지 않고, 두 계산 모두 좌표만 쓰니 각의 크기에 상관없이 성립해요. 나머지 공식은 이 식에서 차례로 얻어요.",
            },
          ],
          leadsTo: "h1-distance-points",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "warm-reciprocals",
      title: "역수 이름 연습",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$\\csc 30^\\circ + \\cot 45^\\circ$의 값은 얼마일까요?",
        answer: 3,
        hints: ["$\\csc\\theta = \\frac{1}{\\sin\\theta}$, $\\cot\\theta = \\frac{1}{\\tan\\theta}$예요.", "$\\sin 30^\\circ = \\frac{1}{2}$, $\\tan 45^\\circ = 1$이에요."],
        explain: "$\\csc 30^\\circ = \\frac{1}{1/2} = 2$, $\\cot 45^\\circ = \\frac{1}{1} = 1$이니 합은 3이에요.",
      },
    },
    {
      id: "cancel-width",
      title: "가로가 0이 되게",
      level: 1,
      question: {
        kind: "puzzle",
        prompt: "α = 30°로 정해져 있어요. β를 바꿔서 **초록 조각이 파랑 조각의 가로를 꼭 지워**, 점 P가 y축 위에 오게 해 보세요.",
        widget: "H3FuncDerivAngleStack",
        params: { mode: "cos", alpha: 30, beta: 20, lock: ["alpha"] },
        goal: (s) => {
          const m = stack(s);
          return !!m && m.alpha === 30 && Math.abs(m.cosSum) < 1e-3;
        },
        hints: ["아래 막대에서 파랑과 초록의 길이가 같아지면 돼요.", "P가 y축 위에 있으면 각 $\\alpha + \\beta$는 몇 도일까요?"],
        explain: "β = 60°이면 $\\alpha + \\beta = 90^\\circ$라서 P = (0, 1)이에요. 이때 $\\cos 30^\\circ\\cos 60^\\circ = \\sin 30^\\circ\\sin 60^\\circ = \\frac{\\sqrt{3}}{4}$로 두 조각이 똑같아 $\\cos 90^\\circ = 0$이에요.",
      },
    },
    {
      id: "sec-squared-four",
      title: "sec²θ = 4인 각",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "각 θ를 바꿔서 $1 + \\tan^2\\theta = 4$가 되게 해 보세요.",
        widget: "H3FuncDerivTrigSegments",
        params: { theta: 30, view: "all", views: false },
        goal: (s) => {
          const m = segs(s);
          return !!m && Math.abs(1 + m.tan * m.tan - 4) < 1e-3;
        },
        hints: ["$1 + \\tan^2\\theta$는 무엇과 같았나요?", "$\\sec^2\\theta = 4$이면 주황 OT의 길이는 2예요."],
        explain: "$1 + \\tan^2\\theta = \\sec^2\\theta = 4$이니 $\\sec\\theta = 2$, 곧 $\\cos\\theta = \\frac{1}{2}$이고 θ = 60°예요. 이때 $\\tan 60^\\circ = \\sqrt{3}$이라 $1 + 3 = 4$로 맞아요.",
      },
    },
    {
      id: "sin-sum-fractions",
      title: "분수로 된 덧셈정리",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$0 < \\alpha < \\frac{\\pi}{2}$, $0 < \\beta < \\frac{\\pi}{2}$이고 $\\sin\\alpha = \\frac{3}{5}$, $\\cos\\beta = \\frac{5}{13}$일 때, $\\sin(\\alpha + \\beta)$의 값은 얼마일까요?",
        answer: 63 / 65,
        hints: ["$\\cos\\alpha$와 $\\sin\\beta$를 먼저 구해요. 둘 다 예각이라 양수예요.", "$\\cos\\alpha = \\frac{4}{5}$, $\\sin\\beta = \\frac{12}{13}$이에요."],
        explain: "$\\cos\\alpha = \\sqrt{1 - \\frac{9}{25}} = \\frac{4}{5}$, $\\sin\\beta = \\sqrt{1 - \\frac{25}{169}} = \\frac{12}{13}$이에요. $\\sin(\\alpha + \\beta) = \\frac{3}{5} \\cdot \\frac{5}{13} + \\frac{4}{5} \\cdot \\frac{12}{13} = \\frac{15 + 48}{65} = \\frac{63}{65}$이에요.",
      },
    },
    {
      id: "boss-two-lines",
      title: "두 직선이 이루는 각",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "두 직선 $y = 2x + 1$, $y = -3x + 2$가 이루는 예각의 크기를 $\\theta$라 할 때, $\\theta$는 몇 도일까요?",
        answer: 45,
        unit: "°",
        hints: ["두 직선이 x축과 이루는 각을 $\\alpha$, $\\beta$라 하면 $\\tan\\alpha = 2$, $\\tan\\beta = -3$이에요.", "$\\tan\\theta = \\left|\\frac{m_2 - m_1}{1 + m_1m_2}\\right|$에 넣어요."],
        explain: "$\\tan\\theta = \\left|\\frac{-3 - 2}{1 + 2 \\cdot (-3)}\\right| = \\left|\\frac{-5}{-5}\\right| = 1$이니 예각 $\\theta = 45^\\circ$예요. 직선을 평행이동해도 각은 그대로라 y절편은 상관없어요.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [{ who: "doyun", mood: "surprised" }, { who: "minseo", mood: "happy", pose: "point" }],
      lines: [
        { who: "doyun", text: "$\\sin 75^\\circ$는 약 $0.966$이었어. 두 사인값을 그냥 더하면 안 됐네." },
        { who: "minseo", text: "높이가 두 조각이야. 조각마다 한 각의 $\\sin$에 다른 각의 $\\cos$이 곱해져." },
      ],
    },
    {
      scene: "classroom",
      actors: [{ who: "junho", mood: "happy", pose: "cheer" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "junho", text: "팔로 해 본 대로네. 아무리 더 돌려도 1을 안 넘어!" },
        { who: "pago", text: "각을 더할 때는 덧셈정리로 계산해요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "H3TrigRotateTriangle" },
    tex: "\\begin{gathered} \\sin(\\alpha + \\beta) \\\\ = \\sin\\alpha\\cos\\beta + \\cos\\alpha\\sin\\beta \\end{gathered}",
    line: "돌린 직각삼각형의 두 조각 높이를 더하면 $\\sin(\\alpha + \\beta)$예요.",
  },
};

export default lesson;
