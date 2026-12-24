/**
 * 삼각비의 활용(중3 삼각비).
 * 위젯: TrigElevationSurveyor(올려본각과 거리로 높이 재기), TrigTriangleMeasure(높이를 그어 넓이와 변의 길이 구하기),
 *       TrigRatioExplorer, ShadowHeightFinder(중2 그림자로 높이 재기 다시 보기)
 */
import type { Lesson } from "@/content/types";
import type { TrigElevationSurveyorState } from "@/widgets/TrigElevationSurveyor";
import type { TrigTriangleMeasureState } from "@/widgets/TrigTriangleMeasure";

const survey = (s: unknown): TrigElevationSurveyorState | null => (s && typeof s === "object" && "aimed" in s && "theta" in s ? (s as TrigElevationSurveyorState) : null);
const measure = (s: unknown): TrigTriangleMeasureState | null => (s && typeof s === "object" && "area" in s && "B" in s ? (s as TrigTriangleMeasureState) : null);

const lesson: Lesson = {
  conceptId: "m3-trig-application",

  hook: {
    title: "올라가지 않고 건물의 높이 재기",
    comic: [
      {
        scene: "street",
        narration: "학교 앞 길",
        actors: [{ who: "doyun", mood: "thinking" }, { who: "minseo", mood: "neutral", pose: "point" }],
        lines: [
          { who: "doyun", text: "저 건물 높이가 궁금한데, 줄자를 들고 꼭대기까지 올라갈 순 없잖아." },
          { who: "minseo", text: "꼭대기를 올려다본 각은 여기서도 각도기로 잴 수 있어." },
        ],
        prop: { item: "building" },
      },
      {
        scene: "street",
        actors: [{ who: "harin", mood: "happy", pose: "cheer" }],
        lines: [{ who: "harin", text: "아, 각이 클수록 높은 건물인 거지? 그럼 각만 재면 되겠네!" }],
        prop: { item: "protractor" },
      },
      {
        scene: "street",
        narration: "길가의 낮은 집도 재 보니",
        actors: [{ who: "junho", mood: "surprised", pose: "point" }],
        lines: [{ who: "junho", text: "이상한데? 바로 앞 낮은 집이 저 높은 건물보다 각이 더 커!" }],
        prop: { anim: "M3TrigNearLowHouse" },
      },
      {
        scene: "street",
        actors: [{ who: "harin", mood: "worried" }, { who: "minseo", mood: "thinking", pose: "think" }],
        lines: [
          { who: "harin", text: "어? 각만으로는 높이를 모르는 거야?" },
          { who: "minseo", text: "건물까지의 거리도 재서 각과 함께 쓰면, 높이를 구할 수 있을까?" },
        ],
      },
    ],
    md: "사람을 끌어 건물까지의 거리를 정하고, 슬라이더로 각을 바꿔 시선이 꼭대기에 딱 닿게 해 보세요. 거리를 바꾸면 계산한 높이는 어떻게 되나요?",
    widget: { widget: "TrigElevationSurveyor", params: { d: 20, theta: 20 } },
  },

  steps: [
    {
      id: "right-sides",
      title: "직각삼각형의 변의 길이 구하기",
      blocks: [
        {
          type: "text",
          md: "$\\angle C = 90^\\circ$인 직각삼각형에서 한 예각의 크기와 한 변의 길이를 알면, 삼각비의 뜻을 거꾸로 써서 나머지 변을 구할 수 있어요.",
        },
        {
          type: "math",
          tex: "\\begin{gathered} \\overline{BC} = \\overline{AB} \\sin A, \\qquad \\overline{AC} = \\overline{AB} \\cos A \\\\ \\overline{BC} = \\overline{AC} \\tan A \\end{gathered}",
        },
        {
          type: "widget",
          widget: "TrigRatioExplorer",
          params: { mode: "angle", angle: 25, hyp: 6, lock: ["focus", "ghosts"] },
          caption: "빗변의 길이에 sin A를 곱하면 BC가 되는지 값 표시줄에서 확인해 보세요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$\\angle C = 90^\\circ$, $\\angle A = 25^\\circ$, $\\overline{AB} = 20$인 직각삼각형에서 $\\overline{BC}$의 길이를 구해 보세요. ($\\sin 25^\\circ = 0.4226$, $\\cos 25^\\circ = 0.9063$)",
            answer: 8.452,
            tolerance: 0.005,
            hints: ["$\\overline{BC}$는 $\\angle A$와 마주 보는 변, $\\overline{AB}$는 빗변이에요."],
            explain: "$\\overline{BC} = 20 \\sin 25^\\circ \\approx 20 \\times 0.4226 = 8.452$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "빗변을 알면 **sin, cos을 곱해서**, 직각을 낀 한 변을 알면 **tan를 곱해서** 나머지 변을 구해요. 어느 삼각비를 쓸지는 아는 변과 구할 변이 기준각과 어떤 관계인지로 정해요.",
        },
      ],
    },
    {
      id: "elevation",
      title: "올려본각으로 높이 구하기",
      blocks: [
        {
          type: "anim",
          anim: "M3TrigSightTriangle",
          caption: "같은 각이라도 거리가 다르면 시선이 닿는 높이가 달라요. 거리와 각을 함께 써서 높이를 구해 봐요.",
        },
        {
          type: "check",
          key: "elevation.see",
          question: {
            kind: "choice",
            prompt: "그림의 사람이 이번에는 다른 건물에서 $40\\text{ m}$ 떨어져 섰어요. 꼭대기를 올려본각은 똑같이 $30^\\circ$예요. 이 건물의 높이는 약 몇 m일까요?",
            choices: ["약 $23.1\\text{ m}$", "약 $24.6\\text{ m}$", "약 $26.1\\text{ m}$"],
            answer: 1,
            hints: ["눈높이 위의 높이만 거리에 따라 달라져요. 거리가 2배면 그 부분도 2배예요.", "눈높이 $1.5\\text{ m}$는 그대로 한 번만 더해요."],
            explain: "눈높이 위의 높이는 $40 \\tan 30^\\circ \\approx 40 \\times 0.5774 = 23.096$이에요. 눈높이 $1.5\\text{ m}$를 더하면 약 $24.6\\text{ m}$예요. 사람의 눈높이는 그대로라서 건물 전체의 높이가 2배가 되지는 않아요.",
          },
        },
        {
          type: "text",
          md: "눈높이의 수평선과 위쪽 물체를 바라보는 시선이 이루는 각을 **올려본각**, 아래쪽 물체를 바라보는 시선이 이루는 각을 **내려본각**이라고 해요. 건물까지의 거리 $d$와 올려본각 $\\theta$를 알면 눈높이 위로 $d \\tan \\theta$만큼이 건물의 높이예요.",
        },
        {
          type: "check",
          key: "elevation.1",
          question: {
            kind: "puzzle",
            prompt: "건물에서 30 m 떨어진 곳에 서 있어요. 슬라이더로 올려본각을 바꿔 시선이 건물 꼭대기에 닿게 해 보세요.",
            widget: "TrigElevationSurveyor",
            params: { d: 30, theta: 20, lock: ["d", "reveal"] },
            goal: (s) => {
              const v = survey(s);
              return !!v && v.d === 30 && v.aimed;
            },
            hints: ["시선이 꼭대기보다 아래에 닿으면 각을 키우고, 위로 지나가면 줄여요."],
            explain: "올려본각이 35°일 때 시선이 꼭대기에 닿아요. 높이는 $1.5 + 30 \\tan 35^\\circ \\approx 1.5 + 30 \\times 0.7002 = 22.506$, 약 22.5 m예요.",
          },
        },
        {
          type: "check",
          key: "elevation.2",
          question: {
            kind: "numeric",
            prompt: "눈높이가 1.5 m인 사람이 나무에서 12 m 떨어진 곳에서 나무 꼭대기를 올려본각이 40°였어요. 나무의 높이는 약 몇 m일까요? ($\\tan 40^\\circ = 0.8391$, 소수 둘째 자리까지)",
            answer: 11.57,
            tolerance: 0.01,
            unit: "m",
            hints: ["눈높이 위로 올라간 부분은 $12 \\tan 40^\\circ$예요.", "눈높이 1.5 m를 더하는 것을 잊지 마세요."],
            explain: "$12 \\tan 40^\\circ \\approx 12 \\times 0.8391 = 10.0692$이므로 나무의 높이는 약 $10.0692 + 1.5 = 11.5692$, 약 11.57 m예요.",
          },
        },
        {
          type: "callout",
          tone: "story",
          title: "그림자에서 각도로",
          md: "중2 때는 같은 시각의 막대 그림자로 닮은 삼각형을 만들었어요. 삼각비는 그 닮은 삼각형의 비를 **각도마다 미리 계산해 둔 것**이에요. 그래서 막대가 없어도 각도 하나만 재면 돼요.",
        },
        { type: "widget", widget: "ShadowHeightFinder", params: { tree: 6, stick: 2, shadow: 3 }, caption: "중2 방법: 막대와 나무가 만드는 두 직각삼각형은 햇빛이 땅과 이루는 각이 같아요." },
      ],
    },
    {
      id: "side",
      title: "직각삼각형이 아닌 삼각형의 변의 길이",
      blocks: [
        {
          type: "text",
          md: "두 변의 길이와 그 끼인각을 아는 삼각형은 직각삼각형이 아니어도 돼요. 꼭짓점 A에서 변 BC에 **수선**을 그으면 직각삼각형 두 개로 나뉘어요. 그다음에는 앞에서 한 방법과 피타고라스 정리를 쓰면 돼요.",
        },
        {
          type: "widget",
          widget: "TrigTriangleMeasure",
          params: { mode: "side", a: 6, c: 4, B: 60 },
          caption: "∠B = 60°일 때 AH, BH, CH, AC를 차례로 확인해 보세요. ∠B를 바꾸면 AC는 어떻게 되나요?",
        },
        {
          type: "math",
          tex: "\\begin{gathered} \\overline{AH} = 4 \\sin 60^\\circ = 2\\sqrt{3} \\\\ \\overline{BH} = 4 \\cos 60^\\circ = 2 \\\\ \\overline{CH} = 6 - 2 = 4 \\\\ \\overline{AC} = \\sqrt{(2\\sqrt{3})^2 + 4^2} = \\sqrt{28} = 2\\sqrt{7} \\end{gathered}",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$\\triangle ABC$에서 $\\overline{AB} = 6$, $\\overline{BC} = 8$, $\\angle B = 60^\\circ$일 때 $\\overline{AC}$의 길이는 얼마일까요?",
            choices: ["$2\\sqrt{7}$", "$2\\sqrt{13}$", "$10$", "$4\\sqrt{3}$"],
            answer: 1,
            hints: ["A에서 BC에 내린 수선의 발을 H라 하고 $\\overline{AH} = 6 \\sin 60^\\circ$, $\\overline{BH} = 6 \\cos 60^\\circ$를 구해요.", "$\\overline{CH} = 8 - \\overline{BH}$예요."],
            explain: "$\\overline{AH} = 6 \\times \\dfrac{\\sqrt{3}}{2} = 3\\sqrt{3}$, $\\overline{BH} = 6 \\times \\dfrac{1}{2} = 3$, $\\overline{CH} = 8 - 3 = 5$예요. $\\overline{AC} = \\sqrt{(3\\sqrt{3})^2 + 5^2} = \\sqrt{27 + 25} = \\sqrt{52} = 2\\sqrt{13}$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "직각삼각형이 아니면 **수선을 그어 직각삼각형을 만들어요.** 높이는 sin으로, 수선의 발까지의 거리는 cos으로 구하고, 마지막 변은 피타고라스 정리로 구해요.",
        },
      ],
    },
    {
      id: "area",
      title: "삼각형의 넓이",
      blocks: [
        {
          type: "text",
          md: "삼각형의 넓이는 $\\dfrac{1}{2} \\times (\\text{밑변}) \\times (\\text{높이})$예요. 두 변 $\\overline{AB} = c$, $\\overline{BC} = a$와 끼인각 $\\angle B$를 알면 높이는 $\\overline{AH} = c \\sin B$예요. 두 변은 그대로 두고 $\\angle B$만 바꿔 보세요.",
        },
        {
          type: "widget",
          widget: "TrigTriangleMeasure",
          params: { mode: "area", a: 6, c: 4, B: 40 },
          caption: "∠B가 커지면 넓이는 어떻게 되나요? 넓이가 가장 클 때 ∠B는 몇 도인가요?",
        },
        {
          type: "math",
          tex: "\\begin{gathered} S = \\frac{1}{2} \\times a \\times c \\sin B \\\\ = \\frac{1}{2} ac \\sin B \\end{gathered}",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$\\triangle ABC$에서 $\\overline{AB} = 6$, $\\overline{BC} = 10$, $\\angle B = 30^\\circ$일 때 넓이를 구해 보세요.",
            answer: 15,
            hints: ["$S = \\dfrac{1}{2} \\times \\overline{BC} \\times \\overline{AB} \\times \\sin B$"],
            explain: "$S = \\dfrac{1}{2} \\times 10 \\times 6 \\times \\sin 30^\\circ = \\dfrac{1}{2} \\times 10 \\times 6 \\times \\dfrac{1}{2} = 15$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "두 변과 끼인각으로 넓이 구하기",
          md: "두 변의 길이가 $a$, $c$이고 그 끼인각 $\\angle B$가 예각인 삼각형의 넓이는 $S = \\dfrac{1}{2} ac \\sin B$예요. 두 변이 같아도 끼인각이 90°에 가까울수록 높이가 커져서 넓이가 커져요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-sin-in-area",
      question: "넓이 공식에 왜 sin이 들어가요?",
      answer: [
        {
          type: "text",
          md: "넓이에는 높이가 필요한데, 높이 $\\overline{AH}$는 직각삼각형 ABH에서 $\\angle B$와 마주 보는 변이고 빗변은 $\\overline{AB}$예요. 그래서 $\\overline{AH} = \\overline{AB} \\sin B$이고, 이것을 $\\dfrac{1}{2} \\times (\\text{밑변}) \\times (\\text{높이})$에 넣은 것이에요.",
        },
      ],
      children: [
        {
          id: "why-height-perpendicular",
          question: "삼각형의 높이는 왜 꼭 수직으로 재요?",
          answer: [
            {
              type: "text",
              md: "삼각형 두 개를 붙여 평행사변형을 만들고, 그것을 잘라 옮기면 직사각형이 돼요. 이때 직사각형의 세로가 되는 것이 밑변에 수직인 높이예요. 비스듬한 변의 길이를 그대로 쓰면 넓이가 실제보다 커져요.",
            },
          ],
          leadsTo: "e6-polygon-area",
        },
      ],
    },
    {
      id: "why-obtuse",
      question: "끼인각 ∠B가 둔각이면 어떻게 해요?",
      answer: [
        {
          type: "text",
          md: "∠B가 둔각이면 꼭짓점 A에서 내린 수선의 발 H가 변 CB의 연장선 위, 삼각형 밖에 생겨요. 이때 직각삼각형 ABH에서 $\\angle ABH = 180^\\circ - \\angle B$는 예각이에요. 그래서 높이는 $c \\sin(180^\\circ - B)$이고, 넓이는 $S = \\dfrac{1}{2} ac \\sin(180^\\circ - B)$예요.",
        },
        {
          type: "text",
          md: "예를 들어 $a = 6$, $c = 4$, $\\angle B = 120^\\circ$이면 $S = \\dfrac{1}{2} \\times 6 \\times 4 \\times \\sin 60^\\circ = 6\\sqrt{3}$이에요.",
        },
      ],
      children: [
        {
          id: "why-exterior-height",
          question: "높이가 삼각형 밖에 있어도 넓이를 구할 수 있어요?",
          answer: [
            {
              type: "text",
              md: "네. 밑변 BC를 연장한 직선까지의 거리가 높이예요. 꼭짓점 A를 밑변과 평행하게 옮겨도 높이가 같으면 넓이는 같아요. 수선을 그은 뒤에는 예각인 $\\angle ABH$의 삼각비로 높이를 구하면 돼요.",
            },
          ],
          leadsTo: "m3-trig-ratio",
        },
      ],
    },
    {
      id: "why-need-distance",
      question: "올려본각만 재면 안 되고 왜 거리도 재야 해요?",
      answer: [
        {
          type: "text",
          md: "각만 알면 직각삼각형의 **모양**만 정해지고 크기는 정해지지 않아요. 올려본각이 35°인 직각삼각형은 장난감 건물에서도 고층 건물에서도 생겨요. 실제 크기를 정하려면 변의 길이 하나가 꼭 필요해요.",
        },
      ],
      children: [
        {
          id: "why-angle-shape-only",
          question: "각이 같으면 왜 모양만 같고 크기는 다를 수 있어요?",
          answer: [
            {
              type: "text",
              md: "두 쌍의 각이 같은 삼각형은 AA 닮음이에요. 닮은 도형은 모양이 같고 크기는 얼마든지 다를 수 있어요. 그래서 닮음비를 정해 줄 길이 하나가 있어야 실제 길이를 알 수 있어요.",
            },
          ],
          leadsTo: "m2-triangle-similarity",
        },
      ],
    },
    {
      id: "why-approx-answer",
      question: "높이를 구했는데 왜 답에 '약'을 붙여요?",
      answer: [
        {
          type: "text",
          md: "35°나 40°의 삼각비는 근호로 깔끔하게 나타낼 수 없어서 삼각비의 표에서 소수 넷째 자리까지 반올림한 값을 써요. 반올림한 값으로 계산했으니 결과도 어림한 값이에요. 30°, 45°, 60°처럼 정확한 값을 아는 각이면 근호를 써서 정확히 구할 수 있어요.",
        },
      ],
      children: [
        {
          id: "why-table-rounded",
          question: "표의 값은 왜 반올림한 값이에요?",
          answer: [
            {
              type: "text",
              md: "대부분의 각의 삼각비는 소수점 아래로 끝없이 이어지는 수라서 다 적을 수 없어요. 그래서 표에는 소수 넷째 자리까지만 반올림해 적어 두었어요.",
            },
          ],
          leadsTo: "m3-trig-table",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "ramp",
      title: "경사로의 높이",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "길이가 10 m인 경사로가 땅과 5°의 각을 이루고 있어요. 경사로의 끝은 땅에서 약 몇 m 높이에 있을까요? ($\\sin 5^\\circ = 0.0872$, 소수 셋째 자리까지)",
        answer: 0.872,
        tolerance: 0.005,
        unit: "m",
        hints: ["경사로의 길이가 빗변, 구하는 높이는 5°와 마주 보는 변이에요."],
        explain: "높이는 $10 \\sin 5^\\circ \\approx 10 \\times 0.0872 = 0.872$, 약 0.872 m예요.",
      },
    },
    {
      id: "area-30",
      title: "두 변과 끼인각",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$\\triangle ABC$에서 $\\overline{AB} = 8$, $\\overline{BC} = 6$, $\\angle B = 30^\\circ$일 때 넓이를 구해 보세요.",
        answer: 12,
        hints: ["$S = \\dfrac{1}{2} ac \\sin B$"],
        explain: "$S = \\dfrac{1}{2} \\times 6 \\times 8 \\times \\sin 30^\\circ = \\dfrac{1}{2} \\times 6 \\times 8 \\times \\dfrac{1}{2} = 12$예요.",
      },
    },
    {
      id: "area-six",
      title: "넓이를 6으로",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "$\\overline{AB} = 4$, $\\overline{BC} = 6$은 그대로 두고 $\\angle B$만 바꿔서 삼각형의 넓이가 **정확히 6**이 되게 해 보세요.",
        widget: "TrigTriangleMeasure",
        params: { mode: "area", a: 6, c: 4, B: 60 },
        goal: (s) => {
          const m = measure(s);
          return !!m && m.mode === "area" && m.a === 6 && m.c === 4 && Math.abs(m.area - 6) < 1e-6;
        },
        hints: ["$S = \\dfrac{1}{2} \\times 6 \\times 4 \\times \\sin B = 12 \\sin B$예요.", "$12 \\sin B = 6$이 되는 $\\sin B$의 값은 얼마인가요? 그 값을 갖는 특수한 각을 떠올려 보세요."],
        explain: "$12 \\sin B = 6$에서 $\\sin B = \\dfrac{1}{2}$이므로 $\\angle B = 30^\\circ$예요.",
      },
    },
    {
      id: "lighthouse",
      title: "등대에서 내려다본 배",
      level: 2,
      question: {
        kind: "choice",
        prompt: "높이가 50 m인 등대 꼭대기에서 바다 위의 배를 내려다본 내려본각이 30°였어요. 등대의 밑에서 배까지의 거리는 얼마일까요? (눈높이는 생각하지 않아요)",
        figure: {
          anim: "M3FigTrigLighthouse",
          alt: "바다 왼쪽에 높이 50미터인 등대가 서 있고 오른쪽에 배가 떠 있어요. 등대 꼭대기에서 오른쪽으로 수평선이 점선으로 그어져 있고, 수평선과 배를 내려다보는 시선이 이루는 각에 30도가 적혀 있어요. 등대의 밑에서 배까지의 거리에 물음표가 있어요.",
        },
        choices: ["$25\\text{ m}$", "$\\dfrac{50\\sqrt{3}}{3}\\text{ m}$", "$50\\sqrt{3}\\text{ m}$", "$100\\text{ m}$"],
        answer: 2,
        hints: ["수평선과 시선이 이루는 내려본각은, 배에서 등대 꼭대기를 올려본각과 엇각으로 같아요.", "배를 꼭짓점으로 하는 각이 30°인 직각삼각형에서 등대의 높이는 30°와 마주 보는 변이에요."],
        explain: "배에서 등대 꼭대기를 올려본각도 30°(엇각)예요. 구하는 거리를 $x$라 하면 $\\tan 30^\\circ = \\dfrac{50}{x}$이므로 $x = 50 \\div \\dfrac{\\sqrt{3}}{3} = \\dfrac{150}{\\sqrt{3}} = 50\\sqrt{3}$ m(약 86.6 m)예요.",
      },
    },
    {
      id: "aim-from-20",
      title: "다른 자리에서 겨냥하기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "이번에는 건물에서 **20 m** 떨어진 곳으로 사람을 옮긴 뒤, 올려본각을 바꿔 시선이 꼭대기에 닿게 해 보세요.",
        widget: "TrigElevationSurveyor",
        params: { d: 32, theta: 30, lock: ["reveal"] },
        goal: (s) => {
          const v = survey(s);
          return !!v && v.d === 20 && v.aimed;
        },
        hints: ["사람을 끌면 거리가 1 m씩 바뀌어요.", "거리가 가까워졌으니 올려본각은 35°보다 커야 해요."],
        explain: "20 m에서는 올려본각이 46°일 때 시선이 꼭대기에 닿아요. $1.5 + 20 \\tan 46^\\circ \\approx 1.5 + 20 \\times 1.0355 = 22.21$ m로, 30 m에서 구한 약 22.5 m와 거의 같아요. 표의 값이 1° 간격이라 조금 차이가 나요.",
      },
    },
    {
      id: "two-angles",
      title: "양쪽에서 본 높이",
      level: 3,
      question: {
        kind: "choice",
        prompt: "$\\triangle ABC$에서 $\\overline{BC} = 10$, $\\angle B = 45^\\circ$, $\\angle C = 60^\\circ$예요. 꼭짓점 A에서 변 BC에 내린 수선의 길이 $\\overline{AH}$는 얼마일까요?",
        figure: {
          anim: "M3FigTrigTwoBaseAngles",
          alt: "변 BC가 아래에 놓인 삼각형 ABC예요. 변 BC에 10, 각 B에 45도, 각 C에 60도가 적혀 있어요. 꼭짓점 A에서 변 BC에 수선 AH를 내렸고, AH에 물음표가 있어요.",
        },
        choices: ["$5(\\sqrt{3} - 1)$", "$15 - 5\\sqrt{3}$", "$5\\sqrt{3}$", "$10 - \\sqrt{3}$"],
        answer: 1,
        hints: ["$\\overline{AH} = h$라 하고 $\\overline{BH}$와 $\\overline{CH}$를 각각 $h$로 나타내 보세요.", "$\\overline{BH} = \\dfrac{h}{\\tan 45^\\circ} = h$, $\\overline{CH} = \\dfrac{h}{\\tan 60^\\circ} = \\dfrac{h}{\\sqrt{3}}$이고, 둘을 더하면 10이에요."],
        explain: "$\\overline{BH} = h$, $\\overline{CH} = \\dfrac{h}{\\sqrt{3}}$이므로 $h + \\dfrac{h}{\\sqrt{3}} = 10$이에요. 양변에 $\\sqrt{3}$을 곱하면 $(\\sqrt{3} + 1)h = 10\\sqrt{3}$, $h = \\dfrac{10\\sqrt{3}}{\\sqrt{3} + 1} = \\dfrac{10\\sqrt{3}(\\sqrt{3} - 1)}{2} = 15 - 5\\sqrt{3}$ (약 6.34)이에요.",
      },
    },
  ],

  outro: [
    {
      scene: "street",
      actors: [{ who: "minseo", mood: "happy", pose: "point" }, { who: "harin", mood: "surprised" }],
      lines: [
        { who: "minseo", text: "거리 $d$에 $\\tan \\theta$를 곱하고 눈높이를 더하면 높이가 나와." },
        { who: "harin", text: "가까이 가서 각이 커져도, 그렇게 구한 높이는 거의 그대로네!" },
      ],
      prop: { item: "building" },
    },
    {
      scene: "street",
      actors: [{ who: "pago", mood: "neutral" }, { who: "junho", mood: "happy" }],
      lines: [
        { who: "pago", text: "각은 삼각형의 모양만 정해요. 크기는 거리가 정해 줘요." },
        { who: "junho", text: "낮은 집은 바로 앞에서 봐서 각만 컸던 거구나." },
      ],
    },
  ],
  summary: {
    picture: { anim: "M3TrigSightTriangle" },
    tex: "\\begin{gathered} (\\text{높이}) = d \\tan \\theta + (\\text{눈높이}) \\\\ S = \\frac{1}{2} ac \\sin B \\end{gathered}",
    line: "거리와 올려본각을 재면 높이를, 두 변과 끼인각을 알면 넓이를 구해요.",
  },
};

export default lesson;
