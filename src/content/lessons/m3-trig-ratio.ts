/**
 * 삼각비의 뜻(중3 삼각비).
 * 위젯: TrigRatioExplorer(∠A를 고정하고 직각삼각형의 크기 바꾸기, 기준각 바꾸기),
 *       SimilarTriangleMaker(중2 닮음 조건 다시 보기)
 */
import type { Lesson } from "@/content/types";
import type { TrigRatioExplorerState } from "@/widgets/TrigRatioExplorer";

const tri = (s: unknown): TrigRatioExplorerState | null => (s && typeof s === "object" && "sin" in s && "B" in s ? (s as TrigRatioExplorerState) : null);

const lesson: Lesson = {
  conceptId: "m3-trig-ratio",

  hook: {
    title: "그림자가 없는 날에도 높이를 잴 수 있을까",
    comic: [
      {
        scene: "park",
        narration: "구름 낀 날 공원",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "junho", mood: "surprised" }],
        lines: [
          { who: "doyun", text: "이 나무 높이를 재 보자. 중2\u00a0때처럼 그림자로 재면 돼." },
          { who: "junho", text: "어, 구름이 껴서 그림자가 없는데?" },
        ],
        prop: { item: "tree" },
      },
      {
        scene: "park",
        narration: "꼭대기를 올려다본 각은 35°",
        actors: [{ who: "minseo", mood: "thinking" }],
        lines: [{ who: "minseo", text: "각만으론 모자라. 나무가\u00a0크면 삼각형도 커져서 변의 비가 달라지니까." }],
        prop: { item: "protractor" },
      },
      {
        scene: "park",
        actors: [{ who: "minseo", mood: "neutral" }, { who: "harin", mood: "surprised", pose: "point" }],
        lines: [
          { who: "minseo", text: "얼마나 달라지는지 보려고 작게, 크게 그려 봤어." },
          { who: "harin", text: "둘이 모양은 똑 닮았는데, 비는 왜 달라져?" },
        ],
        prop: { anim: "M3TrigTwoSizes" },
      },
      {
        scene: "park",
        actors: [{ who: "doyun", mood: "thinking", pose: "think" }],
        lines: [{ who: "doyun", text: "둘 다 $35^\\circ$인데, 크기가 다르다고 변의 비도 정말 달라질까?" }],
        prop: { item: "tree" },
      },
    ],
    md: "아래 직각삼각형은 $\\angle A$가 $35^\\circ$로 정해져 있어요. 꼭짓점 B를 끌어 크기를 바꾸면서 값 표시줄의 세 나눗셈 결과를 지켜보세요.",
    widget: { widget: "TrigRatioExplorer", params: { mode: "angle", angle: 35, hyp: 4, names: false, lock: ["angle", "focus", "ghosts"] } },
  },

  steps: [
    {
      id: "same-angle",
      title: "각이 같으면 변의 비가 같아요",
      blocks: [
        {
          type: "text",
          md: "$\\angle C = 90^\\circ$인 직각삼각형 ABC에서 $\\angle A$를 고정하고 크기만 바꿔 보세요. '크기가 다른 삼각형 겹쳐 보기'를 켜면 지금까지 만들 수 있는 삼각형들이 한꺼번에 보여요. 그다음 슬라이더로 $\\angle A$를 바꿔서도 해 보세요.",
        },
        {
          type: "widget",
          widget: "TrigRatioExplorer",
          params: { mode: "angle", angle: 35, hyp: 5, names: false, lock: ["focus"] },
          caption: "∠A가 그대로일 때 세 나눗셈 결과는 바뀌나요? ∠A를 바꾸면 어떻게 되나요?",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$\\angle A$의 크기를 그대로 두고 빗변 $\\overline{AB}$의 길이를 2배로 늘이면 $\\overline{BC} \\div \\overline{AB}$의 값은 어떻게 될까요?",
            choices: ["2배가 돼요", "절반이 돼요", "변하지 않아요", "4배가 돼요"],
            answer: 2,
            hints: ["빗변이 2배가 될 때 변 BC의 길이는 어떻게 되는지 위젯에서 보세요."],
            explain: "$\\angle A$가 같은 직각삼각형은 모두 닮음이라서, 빗변이 2배가 되면 $\\overline{BC}$도 2배가 돼요. 분자와 분모가 똑같이 2배가 되니 나눈 값은 변하지 않아요.",
          },
        },
        {
          type: "anim",
          anim: "M3TrigSameRatio",
          caption: "∠A는 그대로 두고 크기만 2배, 3배로 키웠어요. 마주 보는 변 ÷ 빗변은 어떻게 되나요?",
        },
        {
          type: "check",
          key: "same-angle.see",
          question: {
            kind: "numeric",
            prompt: "$\\angle A$의 크기가 그림의 세 삼각형과 같은 직각삼각형을 하나 더 그렸어요. 빗변의 길이가 $40$일 때, $\\angle A$와 마주 보는 변의 길이를 구해 보세요.",
            answer: 24,
            hints: ["빗변이 $5$인 삼각형을 몇 배로 키우면 빗변이 $40$이 될까요?", "$\\angle A$가 같으니 세 변이 모두 같은 배로 커져요."],
            explain: "빗변이 $5$에서 $40$으로 8배가 되면, 마주 보는 변도 $3$의 8배인 $24$가 돼요. $\\dfrac{24}{40} = \\dfrac{3}{5}$이라 변의 비는 그대로예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "닮음이 주는 선물",
          md: "직각삼각형 두 개는 직각이 같으니, 예각 하나만 같으면 **AA 닮음**이에요. 닮은 도형은 대응변의 길이의 비가 같아요. 그래서 $\\angle A$의 크기만 정해지면 삼각형의 크기와 상관없이 두 변의 길이의 비가 하나로 정해져요.",
        },
      ],
    },
    {
      id: "names",
      title: "세 비에 붙인 이름: sin, cos, tan",
      blocks: [
        {
          type: "text",
          md: "$\\angle A$만으로 정해지는 세 비에 이름을 붙여요. 이 세 값을 통틀어 $\\angle A$의 **삼각비**라고 해요. 읽을 때는 사인 A, 코사인 A, 탄젠트 A라고 읽어요.",
        },
        {
          type: "math",
          tex: "\\begin{gathered} \\sin A = \\frac{\\overline{BC}}{\\overline{AB}} = \\frac{a}{c} \\\\ \\cos A = \\frac{\\overline{AC}}{\\overline{AB}} = \\frac{b}{c} \\\\ \\tan A = \\frac{\\overline{BC}}{\\overline{AC}} = \\frac{a}{b} \\end{gathered}",
        },
        {
          type: "text",
          md: "여기서 $a$, $b$, $c$는 각각 $\\angle A$, $\\angle B$, $\\angle C$와 마주 보는 변의 길이예요. 이번에는 꼭짓점 B를 격자 위 어디로나 옮길 수 있어요. $\\angle A$도 함께 바뀌어요.",
        },
        {
          type: "widget",
          widget: "TrigRatioExplorer",
          params: { mode: "free", B: [4, 3], lock: ["focus"] },
          caption: "B를 (8, 6)으로 옮겨 보세요. (4, 3)일 때와 삼각비가 같은가요?",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$\\angle C = 90^\\circ$인 직각삼각형 ABC에서 $\\overline{BC} = 3$, $\\overline{AC} = 4$, $\\overline{AB} = 5$일 때 $\\sin A$의 값을 구해 보세요.",
            answer: 3 / 5,
            hints: ["$\\sin A$는 (∠A와 마주 보는 변) ÷ (빗변)이에요."],
            explain: "$\\angle A$와 마주 보는 변은 $\\overline{BC} = 3$, 빗변은 $\\overline{AB} = 5$이므로 $\\sin A = \\dfrac{3}{5}$이에요. 소수로 쓰면 $0.6$이에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          title: "sin A는 'sin × A'가 아니에요",
          md: "$\\sin A$는 'sin'이라는 수에 A를 곱한 것이 아니라, **$\\angle A$에 따라 정해지는 하나의 값**이에요. 그래서 $\\sin A$를 $\\sin$과 $A$로 나눠 약분하거나 계산할 수 없어요.",
        },
      ],
    },
    {
      id: "which-angle",
      title: "기준각이 바뀌면 변의 이름도 바뀌어요",
      blocks: [
        {
          type: "text",
          md: "같은 직각삼각형이라도 어느 각의 삼각비를 구하는지에 따라 '마주 보는 변'과 '끼고 있는 변'이 서로 바뀌어요. 빗변은 늘 직각과 마주 보는 변 $\\overline{AB}$예요. 위젯에서 기준각을 $\\angle B$로 바꿔 보세요.",
        },
        {
          type: "widget",
          widget: "TrigRatioExplorer",
          params: { mode: "free", B: [8, 6], focus: "B" },
          caption: "∠B 기준으로 바꾸면 sin, cos, tan의 분자와 분모가 각각 어떤 변으로 바뀌나요?",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$\\angle C = 90^\\circ$인 직각삼각형 ABC에서 $\\overline{BC} = 5$, $\\overline{CA} = 12$, $\\overline{AB} = 13$이에요. $\\tan B$의 값은 무엇일까요?",
            choices: ["$\\dfrac{5}{12}$", "$\\dfrac{12}{5}$", "$\\dfrac{5}{13}$", "$\\dfrac{12}{13}$"],
            answer: 1,
            hints: ["$\\angle B$와 마주 보는 변은 어느 변인가요? 꼭짓점 B가 없는 변을 찾아보세요.", "$\\tan B$ = (∠B와 마주 보는 변) ÷ (∠B를 낀 변, 빗변 말고)"],
            explain: "$\\angle B$와 마주 보는 변은 $\\overline{CA} = 12$이고, 빗변이 아니면서 $\\angle B$를 낀 변은 $\\overline{BC} = 5$예요. 그래서 $\\tan B = \\dfrac{12}{5}$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "삼각비를 구할 때는 먼저 **기준각**을 정하고, 그 각과 마주 보는 변, 그 각을 낀 변, 빗변을 차례로 찾아요. 그림이 돌아가 있어도 이 순서는 같아요.",
        },
      ],
    },
    {
      id: "find-sides",
      title: "삼각비 하나로 변의 길이 구하기",
      blocks: [
        {
          type: "text",
          md: "$\\sin A = \\dfrac{2}{3}$이고 빗변이 $\\overline{AB} = 9$라면, $\\overline{BC} = 9 \\times \\dfrac{2}{3} = 6$이에요. 나머지 변 $\\overline{AC}$는 피타고라스 정리로 구해요.",
        },
        {
          type: "math",
          tex: "\\begin{gathered} \\overline{AC}^2 = 9^2 - 6^2 = 45 \\\\ \\overline{AC} = \\sqrt{45} = 3\\sqrt{5} \\end{gathered}",
        },
        {
          type: "text",
          md: "빗변의 길이를 모를 때에도 삼각비의 값에 맞는 직각삼각형을 하나 **그려 보면** 돼요. $\\tan A = \\dfrac{3}{4}$이면 $\\overline{BC} = 3$, $\\overline{AC} = 4$인 직각삼각형을 그려요. 크기가 달라도 $\\angle A$가 같으면 삼각비는 같으니까요.",
        },
        {
          type: "widget",
          widget: "TrigRatioExplorer",
          params: { mode: "free", B: [3, 2], lock: ["focus"] },
          caption: "tan A가 0.75가 되도록 B를 옮겨 보세요. 그때 sin A와 cos A는 얼마인가요?",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$\\angle C = 90^\\circ$인 직각삼각형 ABC에서 $\\tan A = \\dfrac{3}{4}$일 때 $\\sin A$의 값은 무엇일까요?",
            choices: ["$\\dfrac{3}{4}$", "$\\dfrac{4}{5}$", "$\\dfrac{3}{5}$", "$\\dfrac{5}{3}$"],
            answer: 2,
            hints: ["$\\overline{BC} = 3$, $\\overline{AC} = 4$인 직각삼각형을 그려 보세요.", "피타고라스 정리로 빗변 $\\overline{AB}$를 먼저 구해요."],
            explain: "$\\overline{BC} = 3$, $\\overline{AC} = 4$인 직각삼각형을 그리면 $\\overline{AB} = \\sqrt{3^2 + 4^2} = 5$예요. 그래서 $\\sin A = \\dfrac{\\overline{BC}}{\\overline{AB}} = \\dfrac{3}{5}$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "삼각비 하나와 변 하나를 알면 직각삼각형의 나머지 변을 모두 구할 수 있어요. **곱하거나 나누어 한 변을 구하고, 남은 변은 피타고라스 정리로** 구해요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-size-free",
      question: "삼각형이 커지면 변도 길어지는데, 왜 sin A의 값은 그대로예요?",
      answer: [
        {
          type: "text",
          md: "$\\angle A$가 같은 직각삼각형은 모두 닮음이기 때문이에요. 삼각형이 2배로 커지면 $\\overline{BC}$도 2배, $\\overline{AB}$도 2배가 되어서 $\\dfrac{\\overline{BC}}{\\overline{AB}}$는 그대로예요. 분자와 분모에 같은 수를 곱해도 분수의 값이 그대로인 것과 같아요.",
        },
      ],
      children: [
        {
          id: "why-similar-ratio",
          question: "닮은 삼각형은 왜 대응변의 길이의 비가 같아요?",
          answer: [
            {
              type: "text",
              md: "닮음이란 한 도형을 일정한 비율로 확대하거나 축소해 다른 도형과 합동이 되게 할 수 있다는 뜻이에요. 모든 변을 같은 비율로 늘였으니 대응변끼리의 비는 모두 그 비율과 같아요. 직각삼각형 두 개는 예각 하나만 같으면 AA 닮음이에요.",
            },
            {
              type: "widget",
              widget: "SimilarTriangleMaker",
              params: { mode: "AA", a: 5, b: 4, c: 3, ef: 7.5 },
              caption: "∠A가 직각인 삼각형이에요. 두 각만 맞추면 세 변의 비도 저절로 같아지나요?",
            },
          ],
          leadsTo: "m2-triangle-similarity",
        },
      ],
    },
    {
      id: "why-right-triangle",
      question: "왜 꼭 직각삼각형에서만 삼각비를 정해요?",
      answer: [
        {
          type: "text",
          md: "직각삼각형은 직각이 이미 같으니 예각 **하나**만 같으면 모양이 정해져요. 그래서 '∠A의 삼각비'가 하나로 정해질 수 있어요. 직각이 없는 삼각형은 각 하나가 같아도 모양이 얼마든지 달라질 수 있어서, 각 하나에 비 하나를 짝지을 수 없어요.",
        },
      ],
      children: [
        {
          id: "why-one-angle-not-enough",
          question: "각 하나만 같으면 왜 모양이 달라질 수 있어요?",
          answer: [
            {
              type: "text",
              md: "한 각을 만드는 두 반직선만 정해 두면, 나머지 꼭짓점을 반직선 위 어디에 두느냐에 따라 다른 두 각이 마음대로 바뀌어요. 아래에서 $\\angle E$만 $\\angle B$와 같게 두고 D를 옮겨 보세요.",
            },
            { type: "widget", widget: "SimilarTriangleMaker", params: { mode: "A", ef: 6, loci: true }, caption: "점선 위에서 D를 옮기면 ∠F와 변의 비가 어떻게 되나요?" },
          ],
          leadsTo: "m2-triangle-similarity",
        },
      ],
    },
    {
      id: "why-less-than-one",
      question: "sin A, cos A는 1보다 클 수 없는데 tan A는 왜 1보다 클 수 있어요?",
      answer: [
        {
          type: "text",
          md: "$\\sin A$와 $\\cos A$는 분모가 빗변이에요. 빗변은 직각삼각형에서 가장 긴 변이라서 분자가 분모보다 작고, 값이 1보다 작아요. $\\tan A$는 빗변이 아닌 두 변의 비라서, $\\angle A$가 $45^\\circ$보다 크면 분자인 $\\overline{BC}$가 분모인 $\\overline{AC}$보다 길어져 1보다 커져요.",
        },
      ],
      children: [
        {
          id: "why-hypotenuse-longest",
          question: "빗변이 왜 가장 긴 변이에요?",
          answer: [
            {
              type: "text",
              md: "피타고라스 정리에서 $c^2 = a^2 + b^2$이에요. $b^2$은 0보다 크니까 $c^2 > a^2$, 곧 $c > a$예요. 같은 방법으로 $c > b$예요.",
            },
          ],
          leadsTo: "m2-pythagorean",
        },
      ],
    },
    {
      id: "why-names",
      question: "sin, cos, tan라는 이름은 어디서 왔어요?",
      answer: [
        {
          type: "text",
          md: "세 이름 모두 라틴어에서 온 말을 줄인 것이에요. sin은 sinus(사인), cos는 cosinus(코사인), tan는 '접한다'는 뜻의 tangens(탄젠트)를 줄인 거예요.",
        },
        {
          type: "callout",
          tone: "history",
          md: "사인은 고대 인도 천문학에서 활시위를 뜻하는 말로 부르던 길이에서 시작되었다고 알려져 있어요. 이 말이 아랍어를 거쳐 라틴어로 옮겨지는 과정에서 '굽은 곳'을 뜻하는 sinus가 되었어요.",
        },
      ],
      children: [
        {
          id: "why-tangent-name",
          question: "tan는 왜 '접한다'는 뜻이에요?",
          answer: [
            {
              type: "text",
              md: "반지름이 1인 원을 그리고 원에 접하는 직선을 그으면, $\\tan$의 값이 바로 그 접선 위의 선분의 길이로 나타나요. 다음 개념 '예각의 삼각비와 삼각비의 표'에서 직접 볼 수 있어요.",
            },
          ],
        },
      ],
    },
  ],

  challenges: [
    {
      id: "read-sin",
      title: "삼각비 읽기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "$\\angle C = 90^\\circ$인 직각삼각형 ABC에서 $\\overline{BC} = 8$, $\\overline{CA} = 15$, $\\overline{AB} = 17$이에요. $\\sin A$의 값은 무엇일까요?",
        choices: ["$\\dfrac{8}{15}$", "$\\dfrac{15}{17}$", "$\\dfrac{8}{17}$", "$\\dfrac{17}{8}$"],
        answer: 2,
        hints: ["$\\sin A$의 분모는 빗변이에요."],
        explain: "$\\sin A = \\dfrac{\\overline{BC}}{\\overline{AB}} = \\dfrac{8}{17}$이에요. $\\dfrac{15}{17}$는 $\\cos A$, $\\dfrac{8}{15}$은 $\\tan A$예요.",
      },
    },
    {
      id: "cos-from-sides",
      title: "빠진 변 먼저",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$\\angle C = 90^\\circ$인 직각삼각형 ABC에서 $\\overline{BC} = 6$, $\\overline{AB} = 10$이에요. $\\cos A$의 값을 구해 보세요.",
        answer: 4 / 5,
        hints: ["$\\cos A$에는 변 $\\overline{AC}$가 필요해요. 피타고라스 정리로 먼저 구해요."],
        explain: "$\\overline{AC} = \\sqrt{10^2 - 6^2} = \\sqrt{64} = 8$이므로 $\\cos A = \\dfrac{\\overline{AC}}{\\overline{AB}} = \\dfrac{8}{10} = \\dfrac{4}{5}$예요.",
      },
    },
    {
      id: "make-sin",
      title: "주문대로 만들기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "꼭짓점 B를 옮겨 $\\sin A = \\dfrac{3}{5}$이고 빗변 $\\overline{AB}$의 길이가 10인 직각삼각형을 만들어 보세요.",
        widget: "TrigRatioExplorer",
        params: { mode: "free", B: [6, 4], lock: ["focus"] },
        goal: (s) => {
          const t = tri(s);
          return !!t && t.mode === "free" && t.focus === "A" && Math.abs(t.a - 6) < 1e-6 && Math.abs(t.c - 10) < 1e-6;
        },
        hints: ["$\\sin A = \\dfrac{\\overline{BC}}{\\overline{AB}}$이고 $\\overline{AB} = 10$이면 $\\overline{BC}$는 얼마여야 하나요?", "$\\overline{BC} = 6$, $\\overline{AB} = 10$이면 $\\overline{AC}$는 피타고라스 정리로 구할 수 있어요."],
        explain: "$\\overline{BC} = 10 \\times \\dfrac{3}{5} = 6$이고 $\\overline{AC} = \\sqrt{10^2 - 6^2} = 8$이에요. 그래서 B는 (8, 6)에 있어야 해요.",
      },
    },
    {
      id: "side-from-sin",
      title: "빗변과 사인",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$\\angle C = 90^\\circ$인 직각삼각형 ABC에서 $\\overline{AB} = 12$이고 $\\sin A = \\dfrac{2}{3}$이에요. $\\overline{BC}$의 길이를 구해 보세요.",
        answer: 8,
        hints: ["$\\sin A = \\dfrac{\\overline{BC}}{\\overline{AB}}$에 아는 값을 넣어 보세요."],
        explain: "$\\dfrac{\\overline{BC}}{12} = \\dfrac{2}{3}$이므로 $\\overline{BC} = 12 \\times \\dfrac{2}{3} = 8$이에요.",
      },
    },
    {
      id: "tan-to-cos",
      title: "탄젠트에서 코사인으로",
      level: 2,
      question: {
        kind: "choice",
        prompt: "$\\angle C = 90^\\circ$인 직각삼각형 ABC에서 $\\tan A = 2$일 때 $\\cos A$의 값은 무엇일까요?",
        choices: ["$\\dfrac{1}{2}$", "$\\dfrac{\\sqrt{5}}{5}$", "$\\dfrac{2\\sqrt{5}}{5}$", "$\\sqrt{5}$"],
        answer: 1,
        hints: ["$\\tan A = \\dfrac{2}{1}$로 보고 $\\overline{BC} = 2$, $\\overline{AC} = 1$인 직각삼각형을 그려 보세요.", "빗변은 $\\sqrt{2^2 + 1^2}$이에요."],
        explain: "$\\overline{BC} = 2$, $\\overline{AC} = 1$인 직각삼각형을 그리면 $\\overline{AB} = \\sqrt{5}$예요. $\\cos A = \\dfrac{1}{\\sqrt{5}} = \\dfrac{\\sqrt{5}}{5}$예요. $\\dfrac{2\\sqrt{5}}{5}$는 $\\sin A$예요.",
      },
    },
    {
      id: "altitude-angle",
      title: "숨은 각 찾기",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$\\angle A = 90^\\circ$인 직각삼각형 ABC에서 $\\overline{AB} = 6$, $\\overline{AC} = 8$이에요. 꼭짓점 A에서 빗변 BC에 내린 수선의 발을 D라 하고 $\\angle BAD = x$라고 할 때, $\\sin x$의 값을 구해 보세요.",
        figure: {
          anim: "M3FigTrigAltitude",
          alt: "각 A가 직각인 직각삼각형 ABC예요. 변 AB에 6, 변 AC에 8이 적혀 있고, 빗변 BC가 아래에 놓여 있어요. 꼭짓점 A에서 빗변에 내린 수선의 발이 D이고, 각 BAD에 x가 표시돼 있어요.",
        },
        answer: 3 / 5,
        hints: ["$\\triangle ABD$와 $\\triangle ABC$에서 $\\angle B$는 공통이에요. 그러면 $\\angle BAD$는 $\\triangle ABC$의 어느 각과 같을까요?", "$x = \\angle C$이니 $\\sin x = \\sin C$예요. $\\overline{BC}$를 먼저 구해요."],
        explain: "$\\triangle ABD$에서 $\\angle BAD = 90^\\circ - \\angle B$이고, $\\triangle ABC$에서 $\\angle C = 90^\\circ - \\angle B$이므로 $x = \\angle C$예요. $\\overline{BC} = \\sqrt{6^2 + 8^2} = 10$이니 $\\sin x = \\sin C = \\dfrac{\\overline{AB}}{\\overline{BC}} = \\dfrac{6}{10} = \\dfrac{3}{5}$이에요.",
      },
    },
  ],

  outro: [
    {
      scene: "park",
      actors: [{ who: "minseo", mood: "surprised" }, { who: "junho", mood: "happy", pose: "cheer" }],
      lines: [
        { who: "minseo", text: "커지면 비도 달라질 줄 알았는데, 각이 $35^\\circ$면 그대로였어." },
        { who: "junho", text: "그럼 나무까지 거리만 재면 높이도 나오겠다!" },
      ],
      prop: { item: "tree" },
    },
    {
      scene: "park",
      actors: [{ who: "pago", mood: "happy" }, { who: "harin", mood: "happy" }],
      lines: [
        { who: "pago", text: "$35^\\circ$로 정해지는 그 비들을 $35^\\circ$의 **삼각비**라고 해요." },
        { who: "harin", text: "각 하나가 변의 비를 다 정하는 거구나." },
      ],
    },
  ],
  summary: {
    picture: { anim: "M3TrigSameRatio" },
    tex: "\\begin{gathered} \\sin A = \\frac{a}{c}, \\quad \\cos A = \\frac{b}{c} \\\\ \\tan A = \\frac{a}{b} \\end{gathered}",
    line: "∠A가 같은 직각삼각형은 모두 닮음이라 변의 비가 ∠A 하나로 정해져요.",
  },
};

export default lesson;
