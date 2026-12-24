/**
 * 특수한 각의 삼각비(중3 삼각비).
 * 위젯: TrigSpecialTriangles(정사각형을 대각선으로, 정삼각형을 높이로 잘라 30°·45°·60°의 직각삼각형 만들기),
 *       TrigRatioExplorer(각을 고정하고 크기를 바꿔도 값이 같은지 확인)
 */
import type { Lesson } from "@/content/types";
import type { TrigSpecialTrianglesState } from "@/widgets/TrigSpecialTriangles";

const cut = (s: unknown): TrigSpecialTrianglesState | null => (s && typeof s === "object" && "special" in s && "focus" in s ? (s as TrigSpecialTrianglesState) : null);

const lesson: Lesson = {
  conceptId: "m3-trig-special-angles",

  hook: {
    title: "필통 속 삼각자 두 개",
    comic: [
      {
        scene: "classroom",
        narration: "수학 시간",
        actors: [{ who: "minseo", mood: "neutral" }, { who: "doyun", mood: "thinking" }],
        lines: [
          { who: "minseo", text: "삼각자 하나는 $45^\\circ$, $45^\\circ$, $90^\\circ$이고 다른 하나는 $30^\\circ$, $60^\\circ$, $90^\\circ$야." },
          { who: "doyun", text: "각은 딱 떨어지는데, 세\u00a0변의 길이는 어떤 비일까?" },
        ],
        prop: { anim: "M3TrigHalfEquilateral", t: 0, params: { closeup: true } },
      },
      {
        scene: "classroom",
        actors: [{ who: "junho", mood: "happy" }, { who: "harin", mood: "thinking", pose: "point" }],
        lines: [
          { who: "junho", text: "각이 $1 : 2 : 3$이니까 변도 $1 : 2 : 3$이겠지!" },
          { who: "harin", text: "재 보면 짧은 변이 $5\\text{ cm}$, 가운데 변은 $8.7\\text{ cm}$쯤이야. 왜 2배가 아니지?" },
        ],
        prop: { item: "ruler" },
      },
      {
        scene: "classroom",
        actors: [{ who: "pago", mood: "happy", pose: "point" }, { who: "junho", mood: "surprised", pose: "think" }],
        lines: [
          { who: "junho", kind: "think", text: "2배가 아니면 몇 배지?" },
          { who: "pago", text: "똑같은 삼각자 두 개를 붙이면 어떤 도형이 될까요?" },
        ],
      },
    ],
    md: "먼저 $45^\\circ$ 삼각자부터 볼까요? 정사각형의 윗변 위의 점 P를 끌어 $\\overline{AB} = \\overline{AP}$가 되는 곳을 찾고, 그때 $\\angle ABP$를 확인해 보세요.",
    widget: { widget: "TrigSpecialTriangles", params: { mode: "square", s: 3, t: 1 } },
  },

  steps: [
    {
      id: "deg45",
      title: "정사각형을 대각선으로 자르면 45°",
      blocks: [
        {
          type: "text",
          md: "정사각형을 대각선으로 자르면 두 변의 길이가 같은 직각삼각형, 곧 **직각이등변삼각형**이 생겨요. 두 밑각이 같고 합이 90°이니 하나는 45°예요. 한 변의 길이를 바꿔 가며 P를 꼭짓점 D까지 끌어 보세요.",
        },
        {
          type: "widget",
          widget: "TrigSpecialTriangles",
          params: { mode: "square", s: 1, t: 0.5, adjust: true },
          caption: "한 변의 길이를 바꿔도 아래에 나오는 sin 45°, cos 45°, tan 45°의 값은 같은가요?",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "한 변의 길이가 1인 정사각형의 대각선의 길이는 얼마일까요?",
            choices: ["$1$", "$\\sqrt{2}$", "$2$", "$\\sqrt{3}$"],
            answer: 1,
            hints: ["대각선은 직각을 낀 두 변의 길이가 모두 1인 직각삼각형의 빗변이에요."],
            explain: "피타고라스 정리에서 (대각선)$^2 = 1^2 + 1^2 = 2$이므로 대각선의 길이는 $\\sqrt{2}$예요.",
          },
        },
        {
          type: "anim",
          anim: "M3TrigHalfSquare",
          caption: "정사각형을 대각선으로 잘라 볼게요. 45°와 세 변의 길이는 어디서 나오나요?",
        },
        {
          type: "check",
          key: "deg45.see",
          question: {
            kind: "choice",
            prompt: "그림과 모양이 같은 $45^\\circ$ 삼각자가 있어요. 빗변의 길이가 $6$일 때, 직각을 낀 한 변의 길이는 얼마일까요?",
            choices: ["$3$", "$3\\sqrt{2}$", "$3\\sqrt{3}$", "$6\\sqrt{2}$"],
            answer: 1,
            hints: ["세 변의 길이의 비가 $1 : 1 : \\sqrt{2}$이니 빗변은 직각을 낀 변의 $\\sqrt{2}$배예요.", "직각을 낀 변은 $6 \\div \\sqrt{2}$예요. 분모를 유리화해 보세요."],
            explain: "빗변은 직각을 낀 변의 $\\sqrt{2}$배이므로, 직각을 낀 한 변은 $\\dfrac{6}{\\sqrt{2}} = \\dfrac{6\\sqrt{2}}{2} = 3\\sqrt{2}$예요. 빗변의 절반인 $3$이 아니에요.",
          },
        },
        {
          type: "text",
          md: "이제 세 변이 $1$, $1$, $\\sqrt{2}$인 삼각자에서 $45^\\circ$의 삼각비를 구해 봐요. $45^\\circ$와 마주 보는 변도, 낀 변도 $1$이에요.",
        },
        {
          type: "math",
          tex: "\\begin{gathered} \\sin 45^\\circ = \\frac{1}{\\sqrt{2}} = \\frac{\\sqrt{2}}{2} \\\\ \\cos 45^\\circ = \\frac{1}{\\sqrt{2}} = \\frac{\\sqrt{2}}{2} \\\\ \\tan 45^\\circ = \\frac{1}{1} = 1 \\end{gathered}",
        },
        {
          type: "callout",
          tone: "idea",
          title: "45°의 삼각비",
          md: "세 변의 길이의 비가 $1 : 1 : \\sqrt{2}$인 직각삼각형에서 $\\sin 45^\\circ = \\cos 45^\\circ = \\dfrac{\\sqrt{2}}{2}$, $\\tan 45^\\circ = 1$이에요.",
        },
      ],
    },
    {
      id: "deg30-60",
      title: "정삼각형을 반으로 자르면 30°와 60°",
      blocks: [
        {
          type: "text",
          md: "이번에는 정삼각형이에요. 꼭짓점 A에서 밑변 위의 점 D까지 잘라요. 두 조각이 합동이 되는 자리를 찾으면 직각과 30°, 60°가 함께 나타나요.",
        },
        {
          type: "widget",
          widget: "TrigSpecialTriangles",
          params: { mode: "equilateral", s: 2, t: 0.5, adjust: true },
          caption: "D를 BC의 중점에 놓으면 ∠BAD와 ∠ADB는 몇 도가 되나요? 그다음 '60°'를 눌러 보세요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "한 변의 길이가 2인 정삼각형 ABC에서 꼭짓점 A에서 변 BC의 중점 D까지 그은 선분 $\\overline{AD}$의 길이는 얼마일까요?",
            choices: ["$1$", "$\\sqrt{2}$", "$\\sqrt{3}$", "$2$"],
            answer: 2,
            hints: ["$\\triangle ABD$는 $\\angle D = 90^\\circ$인 직각삼각형이고 $\\overline{AB} = 2$, $\\overline{BD} = 1$이에요."],
            explain: "$\\overline{AD}^2 = 2^2 - 1^2 = 3$이므로 $\\overline{AD} = \\sqrt{3}$이에요. 그래서 세 변의 길이의 비는 $\\overline{BD} : \\overline{AD} : \\overline{AB} = 1 : \\sqrt{3} : 2$예요.",
          },
        },
        {
          type: "anim",
          anim: "M3TrigHalfEquilateral",
          caption: "삼각자 두 개를 붙여 볼게요. 세 변의 비가 각의 비 1 : 2 : 3과 같은가요?",
        },
        {
          type: "check",
          key: "deg30-60.see",
          question: {
            kind: "choice",
            prompt: "그림과 모양이 같은 $30^\\circ$, $60^\\circ$, $90^\\circ$ 삼각자가 있어요. 빗변의 길이가 $12$일 때, $60^\\circ$와 마주 보는 변의 길이는 얼마일까요?",
            choices: ["$6$", "$8$", "$6\\sqrt{2}$", "$6\\sqrt{3}$"],
            answer: 3,
            hints: ["빗변이 $2$에서 $12$로 커졌어요. 나머지 두 변도 같은 배로 커져요.", "$60^\\circ$와 마주 보는 변은 그림에서 어느 변인가요?"],
            explain: "빗변이 $2$의 6배이니, $60^\\circ$와 마주 보는 변도 $\\sqrt{3}$의 6배인 $6\\sqrt{3}$이에요. $6$은 $30^\\circ$와 마주 보는 변이고, $8$은 변의 비도 $1 : 2 : 3$이라고 여겼을 때 나오는 값이에요.",
          },
        },
        {
          type: "text",
          md: "세 변의 비 $1 : \\sqrt{3} : 2$로 $30^\\circ$와 $60^\\circ$의 삼각비를 한꺼번에 구할 수 있어요. 어느 각을 보느냐에 따라 마주 보는 변이 $1$도 되고 $\\sqrt{3}$도 돼요.",
        },
        {
          type: "math",
          tex: "\\begin{gathered} \\sin 30^\\circ = \\frac{1}{2}, \\quad \\sin 60^\\circ = \\frac{\\sqrt{3}}{2} \\\\ \\cos 30^\\circ = \\frac{\\sqrt{3}}{2}, \\quad \\cos 60^\\circ = \\frac{1}{2} \\\\ \\tan 30^\\circ = \\frac{1}{\\sqrt{3}} = \\frac{\\sqrt{3}}{3} \\\\ \\tan 60^\\circ = \\sqrt{3} \\end{gathered}",
        },
        {
          type: "callout",
          tone: "warn",
          title: "30°와 60°를 헷갈리지 않으려면",
          md: "가장 짧은 변 $1$은 **가장 작은 각 30°와 마주 보는 변**이에요. 30°의 sin은 '짧은 변 ÷ 빗변'이라 $\\dfrac{1}{2}$, 60°의 sin은 '긴 변 ÷ 빗변'이라 $\\dfrac{\\sqrt{3}}{2}$예요. 외운 것이 헷갈리면 그림을 다시 그려 보세요.",
        },
      ],
    },
    {
      id: "table",
      title: "한눈에 정리하기",
      blocks: [
        {
          type: "text",
          md: "두 삼각자에서 구한 값을 표로 모아요. 각이 커질 때 각 줄의 값이 어떻게 바뀌는지 살펴보세요.",
        },
        {
          type: "math",
          tex: "\\begin{array}{c|ccc} A & 30^\\circ & 45^\\circ & 60^\\circ \\\\ \\hline \\sin A & \\frac{1}{2} & \\frac{\\sqrt{2}}{2} & \\frac{\\sqrt{3}}{2} \\\\[4pt] \\cos A & \\frac{\\sqrt{3}}{2} & \\frac{\\sqrt{2}}{2} & \\frac{1}{2} \\\\[4pt] \\tan A & \\frac{\\sqrt{3}}{3} & 1 & \\sqrt{3} \\end{array}",
        },
        {
          type: "widget",
          widget: "TrigRatioExplorer",
          params: { mode: "angle", angle: 60, hyp: 6, lock: ["focus"] },
          caption: "∠A를 30°, 45°, 60°로 맞춰 보세요. 값 표시줄의 소수가 표의 값과 같은가요? (√3 ≈ 1.732)",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$\\tan 45^\\circ + \\sin 30^\\circ$의 값을 구해 보세요.",
            answer: 3 / 2,
            hints: ["표에서 $\\tan 45^\\circ$와 $\\sin 30^\\circ$를 찾아보세요."],
            explain: "$\\tan 45^\\circ = 1$, $\\sin 30^\\circ = \\dfrac{1}{2}$이므로 $1 + \\dfrac{1}{2} = \\dfrac{3}{2}$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "각이 30° → 45° → 60°로 커지면 **sin과 tan은 커지고, cos은 작아져요.** 각이 커질수록 마주 보는 변이 길어지고 낀 변이 짧아지기 때문이에요.",
        },
      ],
    },
    {
      id: "use",
      title: "특수한 각으로 변의 길이 구하기",
      blocks: [
        {
          type: "text",
          md: "$\\angle C = 90^\\circ$, $\\angle A = 30^\\circ$, $\\overline{AB} = 10$인 직각삼각형에서 나머지 두 변은 표의 값만으로 정확히 구할 수 있어요.",
        },
        {
          type: "math",
          tex: "\\begin{gathered} \\overline{BC} = 10 \\sin 30^\\circ = 10 \\times \\frac{1}{2} = 5 \\\\ \\overline{AC} = 10 \\cos 30^\\circ = 10 \\times \\frac{\\sqrt{3}}{2} = 5\\sqrt{3} \\end{gathered}",
        },
        {
          type: "widget",
          widget: "TrigRatioExplorer",
          params: { mode: "angle", angle: 30, hyp: 4, lock: ["angle", "focus"] },
          caption: "빗변을 10으로 늘여 보세요. BC와 CA가 5와 5√3 ≈ 8.66이 되나요?",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$\\angle C = 90^\\circ$인 직각삼각형 ABC에서 $\\sin A = \\dfrac{\\sqrt{3}}{2}$일 때 $\\angle A$의 크기는 얼마일까요?",
            choices: ["$30^\\circ$", "$45^\\circ$", "$60^\\circ$", "$90^\\circ$"],
            answer: 2,
            hints: ["표의 sin 줄에서 $\\dfrac{\\sqrt{3}}{2}$를 찾아보세요."],
            explain: "$\\sin 60^\\circ = \\dfrac{\\sqrt{3}}{2}$이고, 예각에서 sin의 값이 같으면 각도 같으므로 $\\angle A = 60^\\circ$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "30°, 45°, 60°의 삼각비는 **근호를 써서 정확한 값**으로 나타낼 수 있어요. 그래서 이 각이 들어간 문제는 어림하지 않고 정확한 길이를 구할 수 있어요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-only-these",
      question: "왜 30°, 45°, 60°만 '특수한 각'이라고 해요?",
      answer: [
        {
          type: "text",
          md: "이 세 각은 정사각형과 정삼각형처럼 **변의 길이를 모두 아는 도형**을 반으로 잘라 얻을 수 있어요. 그래서 피타고라스 정리만으로 세 변의 길이를 정확히 구하고, 삼각비를 근호로 나타낼 수 있어요. 40°처럼 이런 도형에서 바로 나오지 않는 각은 삼각비의 표에서 어림한 값을 찾아 써요.",
        },
      ],
      children: [
        {
          id: "why-altitude-bisects",
          question: "정삼각형의 꼭짓점에서 내린 수선은 왜 밑변을 반으로 나눠요?",
          answer: [
            {
              type: "text",
              md: "정삼각형은 이등변삼각형이기도 해요. 이등변삼각형의 꼭지각의 이등분선은 밑변을 수직이등분해요. 그래서 꼭짓점 A에서 내린 수선의 발 D는 BC의 중점이고, $\\angle BAD = 60^\\circ \\div 2 = 30^\\circ$예요.",
            },
          ],
          leadsTo: "m2-isosceles-triangle",
        },
      ],
    },
    {
      id: "why-rationalize",
      question: "$\\dfrac{1}{\\sqrt{2}}$와 $\\dfrac{\\sqrt{2}}{2}$는 같은 값이에요? 왜 굳이 바꿔 써요?",
      answer: [
        {
          type: "text",
          md: "같은 값이에요. 분자와 분모에 $\\sqrt{2}$를 곱하면 $\\dfrac{1 \\times \\sqrt{2}}{\\sqrt{2} \\times \\sqrt{2}} = \\dfrac{\\sqrt{2}}{2}$가 돼요. 이렇게 분모를 유리수로 바꾸는 것을 **분모의 유리화**라고 해요. 분모가 유리수이면 값을 어림하거나 다른 값과 비교하기 쉬워요.",
        },
      ],
      children: [
        {
          id: "why-root-times-root",
          question: "$\\sqrt{2} \\times \\sqrt{2}$는 왜 2예요?",
          answer: [
            {
              type: "text",
              md: "$\\sqrt{2}$는 제곱해서 2가 되는 양수예요. $\\sqrt{2} \\times \\sqrt{2}$는 바로 $\\sqrt{2}$를 제곱한 것이니 2예요. 같은 까닭으로 $\\sqrt{3} \\times \\sqrt{3} = 3$이에요.",
            },
          ],
          leadsTo: "m3-radical-mul-div",
        },
      ],
    },
    {
      id: "why-same-value-any-size",
      question: "삼각자가 크든 작든 sin 30°는 왜 늘 $\\dfrac{1}{2}$이에요?",
      answer: [
        {
          type: "text",
          md: "30°, 60°, 90°인 직각삼각형은 크기와 상관없이 모두 닮음이에요. 그래서 세 변의 길이의 비가 늘 $1 : \\sqrt{3} : 2$이고, 30°와 마주 보는 변은 언제나 빗변의 절반이에요.",
        },
        { type: "widget", widget: "TrigSpecialTriangles", params: { mode: "equilateral", s: 6, t: 3 }, caption: "한 변이 6인 정삼각형이에요. sin 30°를 구하는 분수는 달라도 약분하면 같은가요?" },
      ],
      children: [
        {
          id: "why-angle-fixes-ratio",
          question: "각이 같으면 왜 변의 비까지 같아요?",
          answer: [
            {
              type: "text",
              md: "직각삼각형 두 개는 직각이 같으니, 예각 하나만 같으면 AA 닮음이에요. 닮은 삼각형은 대응변의 길이의 비가 같아서, 각이 정해지면 삼각비도 하나로 정해져요.",
            },
          ],
          leadsTo: "m3-trig-ratio",
        },
      ],
    },
    {
      id: "why-shortest-side",
      question: "30°와 마주 보는 변이 왜 빗변의 꼭 절반이에요?",
      answer: [
        {
          type: "text",
          md: "30°, 60°, 90°인 직각삼각형을 하나 더 뒤집어 붙이면 정삼각형이 돼요. 빗변은 정삼각형의 한 변이고, 30°와 마주 보는 변은 정삼각형의 밑변의 절반이에요. 정삼각형은 세 변의 길이가 같으니 이 변은 빗변의 절반이에요.",
        },
      ],
      children: [
        {
          id: "why-root3-side",
          question: "나머지 한 변은 왜 $\\sqrt{3}$이에요?",
          answer: [
            {
              type: "text",
              md: "빗변이 2, 짧은 변이 1이면 피타고라스 정리에서 (나머지 변)$^2 = 2^2 - 1^2 = 3$이에요. 제곱해서 3이 되는 양수는 $\\sqrt{3}$이에요.",
            },
          ],
          leadsTo: "m2-pythagorean",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "calc-1",
      title: "표에서 꺼내 계산하기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$\\sin 30^\\circ \\times \\tan 45^\\circ$의 값을 구해 보세요.",
        answer: 1 / 2,
        hints: ["$\\tan 45^\\circ = 1$이에요."],
        explain: "$\\sin 30^\\circ \\times \\tan 45^\\circ = \\dfrac{1}{2} \\times 1 = \\dfrac{1}{2}$이에요.",
      },
    },
    {
      id: "cos45",
      title: "45°의 코사인",
      level: 1,
      question: {
        kind: "choice",
        prompt: "$\\cos 45^\\circ$의 값은 무엇일까요?",
        choices: ["$\\dfrac{1}{2}$", "$\\dfrac{\\sqrt{2}}{2}$", "$\\dfrac{\\sqrt{3}}{2}$", "$1$"],
        answer: 1,
        hints: ["세 변의 길이의 비가 $1 : 1 : \\sqrt{2}$인 직각삼각형을 그려 보세요."],
        explain: "$\\cos 45^\\circ = \\dfrac{1}{\\sqrt{2}} = \\dfrac{\\sqrt{2}}{2}$예요.",
      },
    },
    {
      id: "show-tan60",
      title: "tan 60°를 보여 주세요",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "한 변의 길이가 4인 정삼각형을 잘라 60°가 있는 직각삼각형을 만들고, $\\tan 60^\\circ$를 구하는 식이 보이게 해 보세요.",
        widget: "TrigSpecialTriangles",
        params: { mode: "equilateral", s: 4, t: 1, focus: 30 },
        goal: (s) => {
          const t = cut(s);
          return !!t && t.mode === "equilateral" && t.special && t.focus === 60;
        },
        hints: ["두 조각이 합동이 되도록 D를 옮겨요.", "직각삼각형이 만들어지면 삼각비를 볼 각을 고를 수 있어요."],
        explain: "D가 BC의 중점일 때 $\\overline{BD} = 2$, $\\overline{AD} = 2\\sqrt{3}$, $\\overline{AB} = 4$예요. $\\angle ABD = 60^\\circ$이므로 $\\tan 60^\\circ = \\dfrac{\\overline{AD}}{\\overline{BD}} = \\dfrac{2\\sqrt{3}}{2} = \\sqrt{3}$이에요.",
      },
    },
    {
      id: "hyp-from-cos60",
      title: "빗변 구하기",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$\\angle C = 90^\\circ$인 직각삼각형 ABC에서 $\\angle B = 60^\\circ$, $\\overline{BC} = 4$일 때 빗변 $\\overline{AB}$의 길이를 구해 보세요.",
        answer: 8,
        hints: ["$\\overline{BC}$는 $\\angle B$를 낀 변이에요. 빗변과 이 변을 잇는 삼각비는 무엇일까요?", "$\\cos 60^\\circ = \\dfrac{\\overline{BC}}{\\overline{AB}}$"],
        explain: "$\\cos 60^\\circ = \\dfrac{\\overline{BC}}{\\overline{AB}}$이므로 $\\dfrac{1}{2} = \\dfrac{4}{\\overline{AB}}$, 곧 $\\overline{AB} = 8$이에요.",
      },
    },
    {
      id: "tan-product",
      title: "두 탄젠트의 곱",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$\\tan 30^\\circ \\times \\tan 60^\\circ$의 값을 구해 보세요.",
        answer: 1,
        hints: ["$\\tan 30^\\circ = \\dfrac{\\sqrt{3}}{3}$, $\\tan 60^\\circ = \\sqrt{3}$이에요."],
        explain: "$\\dfrac{\\sqrt{3}}{3} \\times \\sqrt{3} = \\dfrac{3}{3} = 1$이에요.",
      },
    },
    {
      id: "two-triangles",
      title: "붙어 있는 두 직각삼각형",
      level: 3,
      question: {
        kind: "choice",
        prompt: "$\\angle C = 90^\\circ$인 직각삼각형 ABC에서 $\\angle B = 30^\\circ$, $\\overline{AC} = 3$이에요. 변 BC 위의 점 D에 대하여 $\\angle ADC = 45^\\circ$일 때 $\\overline{BD}$의 길이는 얼마일까요?",
        figure: {
          anim: "M3FigTrigTwoRight",
          alt: "각 C가 직각인 직각삼각형 ABC예요. 변 BC가 아래에 놓여 있고, 각 B에 30도, 변 AC에 3이 적혀 있어요. 변 BC 위의 점 D와 꼭짓점 A를 선분으로 이었고, 각 ADC에 45도가 적혀 있어요. 선분 BD에 물음표가 있어요.",
        },
        choices: ["$3$", "$3\\sqrt{3}$", "$3\\sqrt{3} - 3$", "$3 - \\sqrt{3}$"],
        answer: 2,
        hints: ["$\\triangle ADC$에서 $\\tan 45^\\circ = \\dfrac{\\overline{AC}}{\\overline{DC}}$로 $\\overline{DC}$를 구해요.", "$\\triangle ABC$에서 $\\tan 30^\\circ = \\dfrac{\\overline{AC}}{\\overline{BC}}$로 $\\overline{BC}$를 구해요."],
        explain: "$\\triangle ADC$에서 $\\overline{DC} = \\dfrac{3}{\\tan 45^\\circ} = 3$이에요. $\\triangle ABC$에서 $\\overline{BC} = \\dfrac{3}{\\tan 30^\\circ} = 3 \\div \\dfrac{\\sqrt{3}}{3} = \\dfrac{9}{\\sqrt{3}} = 3\\sqrt{3}$이에요. 그래서 $\\overline{BD} = \\overline{BC} - \\overline{DC} = 3\\sqrt{3} - 3$이에요.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [{ who: "harin", mood: "happy", pose: "point" }, { who: "junho", mood: "surprised" }],
      lines: [
        { who: "harin", text: "두 개를 붙이니 정삼각형이야. 그래서 짧은 변이 빗변의 절반이네." },
        { who: "junho", text: "가운데 변은 2배가 아니라 $\\sqrt{3}$배! $5\\text{ cm}$면 $8.7\\text{ cm}$쯤 맞네." },
      ],
    },
    {
      scene: "classroom",
      actors: [{ who: "minseo", mood: "neutral" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "minseo", text: "$30^\\circ$ 삼각자는 $1 : \\sqrt{3} : 2$, $45^\\circ$ 삼각자는 $1 : 1 : \\sqrt{2}$야." },
        { who: "pago", text: "각이 2배여도 마주 보는 변이 2배가 되지는 않아요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "M3TrigHalfEquilateral" },
    tex: "\\begin{gathered} \\sin 30^\\circ = \\frac{1}{2}, \\quad \\sin 60^\\circ = \\frac{\\sqrt{3}}{2} \\\\ \\sin 45^\\circ = \\frac{\\sqrt{2}}{2}, \\quad \\tan 45^\\circ = 1 \\end{gathered}",
    line: "45° 삼각자는 정사각형의 반, 30°·60° 삼각자는 정삼각형의 반이에요.",
  },
};

export default lesson;
