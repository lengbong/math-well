/**
 * 직각삼각형의 합동 조건(중2 삼각형과 사각형의 성질).
 * 위젯: RightTriangleMatcher(빗변과 한 예각·빗변과 다른 한 변으로 직각삼각형 만들기),
 *       BisectorEquidistant(각의 두 변에서 같은 거리에 있는 점 찾기)
 */
import type { Lesson } from "@/content/types";
import type { RightTriangleMatcherState } from "@/widgets/RightTriangleMatcher";
import type { BisectorEquidistantState } from "@/widgets/BisectorEquidistant";

const rt = (s: unknown): RightTriangleMatcherState | null => (s && typeof s === "object" && "solutions" in s ? (s as RightTriangleMatcherState) : null);
const bis = (s: unknown): BisectorEquidistantState | null => (s && typeof s === "object" && "d1" in s ? (s as BisectorEquidistantState) : null);

const lesson: Lesson = {
  conceptId: "m2-right-triangle-congruence",

  hook: {
    title: "사다리가 닿는 높이는 하나뿐일까?",
    comic: [
      {
        scene: "outdoors",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "harin", mood: "neutral" }],
        prop: { item: "ladder", label: "5 m" },
        lines: [
          { who: "doyun", text: "5 m 사다리를 벽에서 3 m 떨어진 곳에 세웠어." },
          { who: "harin", text: "내일 똑같이 세우면 벽의 같은 높이에 닿을까?" },
        ],
      },
      {
        scene: "outdoors",
        actors: [{ who: "junho", mood: "thinking" }, { who: "harin", mood: "thinking" }],
        lines: [
          { who: "junho", text: "두 변과 끼이지 않은 각은 합동 조건이 아니잖아. 높이가 두\u00a0가지일 수도 있어." },
          { who: "harin", text: "하지만 그 각은 직각이야. 언제 세워도 높이는 같을 것 같은데." },
        ],
      },
      {
        scene: "outdoors",
        actors: [{ who: "junho", mood: "neutral" }, { who: "pago", mood: "thinking", pose: "think" }, { who: "harin", mood: "neutral" }],
        lines: [{ who: "pago", text: "사다리 5 m와 바닥 3 m로 만든 직각삼각형은 한\u00a0가지뿐일까요?" }],
      },
    ],
    md: "선분 AB가 사다리, C가 벽과 바닥의 모서리예요. 꼭짓점 A를 끌어 $\\overline{AB} = 5$, $\\overline{BC} = 3$이 되게 하고, 그런 자리가 또 있는지 찾아보세요.",
    widget: { widget: "RightTriangleMatcher", params: { mode: "RHS", c: 5, a: 3, lock: ["mirror"] } },
  },

  steps: [
    {
      id: "hypotenuse",
      title: "직각삼각형과 빗변",
      blocks: [
        {
          type: "text",
          md: `한 내각이 직각인 삼각형이 직각삼각형이에요. 직각과 마주 보는 변을 **빗변**이라고 하고, 빗변은 세 변 중 가장 길어요.

직각삼각형은 한 각이 이미 $90^\\circ$로 정해져 있어요. 그래서 나머지 두 예각을 더하면 늘 $90^\\circ$예요. 한 예각을 알면 다른 예각은 저절로 정해져요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$\\angle C = 90^\\circ$인 직각삼각형 ABC의 빗변은 무엇일까요?",
            choices: ["$\\overline{AB}$", "$\\overline{BC}$", "$\\overline{CA}$", "가장 아래에 놓인 변"],
            answer: 0,
            hints: ["빗변은 직각과 마주 보는 변이에요.", "꼭짓점 C를 지나지 않는 변을 찾아보세요."],
            explain: "직각 $\\angle C$와 마주 보는 변은 꼭짓점 C를 지나지 않는 $\\overline{AB}$예요. 빗변은 그림에서 비스듬히 놓였는지가 아니라 직각의 맞은편인지로 정해요.",
          },
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "직각삼각형의 한 예각의 크기가 $35^\\circ$예요. 다른 예각은 몇 도일까요?",
            answer: 55,
            unit: "°",
            hints: ["세 내각의 합 $180^\\circ$에서 직각 $90^\\circ$를 빼면 얼마가 남나요?"],
            explain: "두 예각의 합은 $180^\\circ - 90^\\circ = 90^\\circ$이므로 다른 예각은 $90^\\circ - 35^\\circ = 55^\\circ$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "직각삼각형은 '직각'이라는 조건을 **이미 하나** 갖고 있어요. 그래서 여기에 두 가지만 더 맞으면 합동이 돼요. 무엇과 무엇이면 될까요?",
        },
      ],
    },
    {
      id: "rha",
      title: "빗변과 한 예각이 같으면 (RHA)",
      blocks: [
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "빗변의 길이 5 cm와 한 예각 $\\angle B = 35^\\circ$가 주어졌어요. 꼭짓점 A를 끌어 조건을 모두 맞춰 보세요. 맞는 자리는 몇 군데인가요?",
            widget: "RightTriangleMatcher",
            params: { mode: "RHA", c: 5, B: 35, lock: ["mirror"] },
            goal: (s) => {
              const t = rt(s);
              return !!t && t.mode === "RHA" && t.complete;
            },
            hints: ["∠B가 $35^\\circ$가 되려면 A는 B에서 뻗은 어떤 반직선 위에 있어야 해요.", "'A가 놓일 수 있는 자리 보기'를 켜면 반직선과 원이 만나는 곳이 보여요."],
            explain: "A는 '$\\angle B = 35^\\circ$인 반직선' 위에 있으면서 B에서 5 cm 떨어져 있어야 해요. 그런 점은 하나뿐이라 직각삼각형이 하나로 정해져요.",
          },
        },
        {
          type: "text",
          md: `까닭은 중1의 ASA 합동이에요. 두 직각삼각형에서 한 예각이 같으면 **다른 예각도** 같아요(둘 다 $90^\\circ$에서 뺀 값이니까요).

그러면 빗변의 길이가 같고, 빗변의 양 끝각이 각각 같아요. 한 변과 그 양 끝각이 같으니 ASA 합동이에요.`,
        },
        {
          type: "callout",
          tone: "idea",
          title: "RHA 합동",
          md: "두 직각삼각형에서 **빗변의 길이와 한 예각의 크기가 각각 같으면** 합동이에요. R은 직각(Right angle), H는 빗변(Hypotenuse), A는 각(Angle)의 첫 글자예요.",
        },
      ],
    },
    {
      id: "rhs",
      title: "빗변과 다른 한 변이 같으면 (RHS)",
      blocks: [
        {
          type: "text",
          md: "이번에는 빗변 5 cm와 다른 한 변 $\\overline{BC} = 3\\text{ cm}$예요. 조건을 맞춘 뒤 '변 AC에 대고 뒤집어 붙이기'를 켜 보세요. 똑같은 직각삼각형 두 개가 붙으면 어떤 삼각형이 되나요?",
        },
        {
          type: "widget",
          widget: "RightTriangleMatcher",
          params: { mode: "RHS", c: 5, a: 3 },
          caption: "붙여서 생긴 큰 삼각형 ABB′에서 길이가 같은 두 변은 무엇인가요?",
        },
        {
          type: "anim",
          anim: "M2RhsGlue",
          caption: "두 직각삼각형을 길이가 같은 변끼리 맞대면 어떤 삼각형이 되는지 보세요.",
        },
        {
          type: "check",
          key: "rhs.see",
          question: {
            kind: "numeric",
            prompt: "빗변의 길이가 서로 같고 다른 한 변의 길이도 서로 같은 두 직각삼각형을 그림처럼 맞대어 붙였어요. 이번에 생긴 큰 삼각형은 **꼭지각**이 $80^\\circ$예요. 큰 삼각형의 한 밑각은 몇 도일까요?",
            answer: 50,
            unit: "°",
            hints: ["큰 삼각형에서 길이가 같은 두 변은 어느 변인가요?", "세 내각의 합 $180^\\circ$에서 꼭지각을 뺀 나머지를 두 밑각이 똑같이 나눠 가져요."],
            explain: "두 빗변의 길이가 같아서 큰 삼각형은 이등변삼각형이에요. 두 밑각의 크기가 같으니 $(180^\\circ - 80^\\circ) \\div 2 = 50^\\circ$예요. 처음의 두 직각삼각형으로 보면 $50^\\circ$인 예각을 하나씩 가진 셈이에요.",
          },
        },
        {
          type: "text",
          md: `붙이는 과정을 차례로 적어 볼게요. 두 직각삼각형을 길이가 같은 변끼리 맞대어 붙여요. 직각 두 개가 모여 $180^\\circ$가 되니 밑변이 일직선이 되고, 큰 삼각형이 하나 생겨요.

이 큰 삼각형은 두 빗변의 길이가 같으니 **이등변삼각형**이에요. 그래서 두 밑각의 크기가 같고, 처음의 두 직각삼각형은 빗변과 한 예각이 같아져요. RHA 합동이에요.`,
        },
        {
          type: "check",
          key: "rhs.3",
          question: {
            kind: "choice",
            prompt: "$\\angle C = \\angle F = 90^\\circ$인 두 직각삼각형 ABC, DEF가 **RHS 합동**이려면 어떤 조건이 있어야 할까요?",
            choices: [
              "$\\overline{AB} = \\overline{DE}$, $\\overline{BC} = \\overline{EF}$",
              "$\\overline{BC} = \\overline{EF}$, $\\overline{CA} = \\overline{FD}$",
              "$\\overline{AB} = \\overline{DE}$, $\\angle A = \\angle D$",
              "$\\angle A = \\angle D$, $\\angle B = \\angle E$",
            ],
            answer: 0,
            hints: ["RHS의 H는 빗변이에요. 두 삼각형의 빗변은 어느 변인가요?"],
            explain: "직각이 C, F에 있으니 빗변은 $\\overline{AB}$와 $\\overline{DE}$예요. 빗변과 다른 한 변이 같은 첫째 보기가 RHS 합동이에요. 둘째는 직각을 끼고 있는 두 변이 같으니 SAS 합동, 셋째는 RHA 합동이고, 넷째는 각만 같아서 합동이라고 할 수 없어요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          title: "빗변이 꼭 들어가야 해요",
          md: "RHA와 RHS에는 모두 **빗변(H)** 이 들어 있어요. 빗변이 아닌 변의 길이만 같을 때는 이 두 조건을 쓸 수 없어요. 그럴 때는 중1의 SAS나 ASA 합동이 되는지 살펴봐요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "RHS 합동",
          md: "두 직각삼각형에서 **빗변의 길이와 다른 한 변의 길이가 각각 같으면** 합동이에요. S는 변(Side)이에요. 사다리 길이와 발의 위치를 정하면 닿는 높이가 하나로 정해지는 까닭이에요.",
        },
      ],
    },
    {
      id: "angle-bisector",
      title: "각의 이등분선과 거리",
      blocks: [
        {
          type: "text",
          md: "직각삼각형의 합동 조건을 바로 써 볼게요. 각 XOY 안의 점 P에서 두 변에 수선을 내리면 그 길이가 P와 변 사이의 **거리**예요. 두 거리가 같아지는 자리에는 발자국이 남아요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "점 P를 끌어 두 변까지의 거리가 같은 곳을 **세 군데 이상** 찾아보세요. 발자국은 어떤 모양으로 놓이나요?",
            widget: "BisectorEquidistant",
            params: { shape: "acute", P: [5, 1] },
            goal: (s) => {
              const t = bis(s);
              return !!t && t.found >= 3;
            },
            hints: ["PQ가 PR보다 짧으면 P를 변 OY 쪽으로, 길면 변 OX 쪽으로 옮겨 보세요.", "발자국 두 개를 찾았으면 O와 그 둘을 잇는 선을 따라가 보세요."],
            explain: "발자국은 모두 O에서 뻗은 한 반직선 위에 놓여요. '∠XOY의 이등분선 보기'를 켜면 그 반직선이 바로 각의 이등분선이에요.",
          },
        },
        {
          type: "text",
          md: `P가 각의 이등분선 위에 있으면 $\\triangle POQ$와 $\\triangle POR$에서 $\\angle PQO = \\angle PRO = 90^\\circ$, 빗변 $\\overline{OP}$는 공통, $\\angle POQ = \\angle POR$이에요. **RHA 합동**이니 $\\overline{PQ} = \\overline{PR}$이에요.

거꾸로 $\\overline{PQ} = \\overline{PR}$이면 직각, 공통인 빗변 $\\overline{OP}$, 다른 한 변이 같으니 **RHS 합동**이에요. 그래서 $\\angle POQ = \\angle POR$, 곧 P는 이등분선 위에 있어요.`,
        },
        {
          type: "callout",
          tone: "idea",
          title: "각의 이등분선의 성질",
          md: `- 각의 이등분선 위의 점은 그 각의 **두 변에서 같은 거리**에 있어요.
- 각의 두 변에서 같은 거리에 있는 점은 그 **각의 이등분선 위**에 있어요.`,
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-only-two",
      question: "삼각형의 합동 조건은 세 가지를 맞춰야 하는데, 직각삼각형은 왜 두 가지만 맞춰요?",
      answer: [
        {
          type: "text",
          md: "두 가지가 아니라 사실은 세 가지예요. '직각이다'가 이미 한 가지를 차지하고 있어요. RHA는 직각·빗변·예각, RHS는 직각·빗변·변으로, 이름에도 글자가 세 개 들어 있어요.",
        },
      ],
      children: [
        {
          id: "why-rha-is-asa",
          question: "RHA는 결국 ASA랑 같은 거예요?",
          answer: [
            {
              type: "text",
              md: "네, ASA로 바꿔 쓸 수 있어요. 직각과 한 예각을 알면 세 번째 각이 정해져요. 그러면 빗변과 그 양 끝의 두 예각이 같으니 ASA 합동이에요. 다만 직각삼각형에서 자주 쓰이니 이름을 따로 붙여 둔 거예요.",
            },
          ],
          leadsTo: "m1-triangle-congruence",
        },
      ],
    },
    {
      id: "why-rhs-works",
      question: "두 변과 끼이지 않은 각(SSA)은 안 된다고 배웠는데, RHS는 왜 돼요?",
      answer: [
        {
          type: "text",
          md: "SSA가 안 되는 것은 조건을 만족하는 꼭짓점의 자리가 **두 군데** 생길 수 있어서였어요. 직각삼각형에서는 A가 'C에서 수직으로 올라간 선' 위에 있어야 하는데, 이 선은 B를 중심으로 한 원과 바닥 위쪽에서 딱 한 번만 만나요. 자리가 하나뿐이라 괜찮아요.",
        },
        { type: "widget", widget: "RightTriangleMatcher", params: { mode: "RHS", c: 5, a: 3, adjust: true, loci: true, lock: ["mirror"] }, caption: "빗변과 BC의 길이를 바꿔 보세요. 원과 수직선이 바닥 위에서 두 번 만나는 때가 있나요?" },
      ],
      children: [
        {
          id: "why-rhs-proof",
          question: "붙이면 왜 이등변삼각형이 된다고 할 수 있어요?",
          answer: [
            {
              type: "text",
              md: "길이가 같은 변끼리 맞대면 그 양쪽에 직각이 하나씩 놓여요. $90^\\circ + 90^\\circ = 180^\\circ$라서 두 밑변이 꺾이지 않고 일직선으로 이어져요. 그래서 도형 전체가 삼각형이 되고, 양쪽 변은 길이가 같은 두 빗변이에요. 두 변의 길이가 같은 삼각형이니 이등변삼각형이고, 두 밑각의 크기가 같아요.",
            },
          ],
          leadsTo: "m2-isosceles-triangle",
        },
      ],
    },
    {
      id: "why-hypotenuse-longest",
      question: "빗변은 왜 항상 가장 긴 변이에요?",
      answer: [
        {
          type: "text",
          md: "꼭짓점 A에서 직선 BC까지 가는 가장 짧은 길은 수선이에요. 직각삼각형에서 C는 바로 그 수선의 발이라서 $\\overline{AC}$는 A에서 직선 BC 위의 어떤 점까지 그은 선분보다 짧아요. B도 그 직선 위의 점이니 $\\overline{AC} < \\overline{AB}$예요. 같은 이유로 $\\overline{BC} < \\overline{AB}$예요.",
        },
      ],
      children: [
        {
          id: "why-perpendicular-shortest",
          question: "수선이 가장 짧다는 건 어디서 배웠죠?",
          answer: [
            {
              type: "text",
              md: "중1에서 '점과 직선 사이의 거리'를 배울 때예요. 점에서 직선에 그을 수 있는 선분 가운데 수선의 발까지 그은 것이 가장 짧아서, 그 길이를 거리로 정했어요. 각의 이등분선에서 '변까지의 거리'를 수선으로 재는 것도 같은 까닭이에요.",
            },
          ],
          leadsTo: "m1-points-lines-angles",
        },
      ],
    },
    {
      id: "why-bisector-distance",
      question: "각의 이등분선 위의 점이 두 변에서 같은 거리라는 건 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "두 길에서 똑같이 떨어진 곳을 찾을 때 써요. 예를 들어 두 도로가 만나는 모퉁이 공원에서 두 도로까지의 거리가 같은 곳에 가로등을 세우려면, 두 도로가 이루는 각의 이등분선 위에 세우면 돼요. 다음에 배울 삼각형의 **내심**도 이 성질에서 나와요.",
        },
        { type: "widget", widget: "BisectorEquidistant", params: { shape: "right", P: [4, 1], bisector: true }, caption: "직각으로 만나는 두 길이에요. 이등분선 위에서 P를 움직이며 두 거리를 보세요." },
      ],
      children: [
        {
          id: "why-distance-perpendicular",
          question: "거리는 왜 꼭 수선으로 재요?",
          answer: [
            {
              type: "text",
              md: "비스듬히 재면 재는 방향에 따라 값이 달라져요. 가장 짧은 길이는 하나뿐이라 그것을 거리로 약속했고, 가장 짧은 길이가 바로 수선의 길이예요.",
            },
          ],
          leadsTo: "m1-points-lines-angles",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "which-rha",
      title: "RHA 합동 찾기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "$\\angle C = \\angle F = 90^\\circ$인 두 직각삼각형 ABC, DEF가 **RHA 합동**이 되는 조건은 무엇일까요?",
        choices: [
          "$\\overline{BC} = \\overline{EF}$, $\\overline{AC} = \\overline{DF}$",
          "$\\overline{AB} = \\overline{DE}$, $\\angle B = \\angle E$",
          "$\\overline{AB} = \\overline{DE}$, $\\overline{AC} = \\overline{DF}$",
          "$\\angle A = \\angle D$, $\\angle B = \\angle E$",
        ],
        answer: 1,
        hints: ["H는 빗변, A는 한 예각이에요."],
        explain: "빗변 $\\overline{AB} = \\overline{DE}$와 한 예각 $\\angle B = \\angle E$가 같은 둘째 보기가 RHA 합동이에요. 첫째는 SAS, 셋째는 RHS 합동이고, 넷째는 합동이라고 할 수 없어요.",
      },
    },
    {
      id: "rhs-angle",
      title: "합동을 써서 각 구하기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$\\triangle ABC$와 $\\triangle DEF$에서 $\\angle C = \\angle F = 90^\\circ$, $\\overline{AB} = \\overline{DE}$, $\\overline{BC} = \\overline{EF}$예요. $\\angle A = 25^\\circ$일 때 $\\angle E$는 몇 도일까요?",
        figure: {
          anim: "M2FigRightTrianglePair",
          alt: "직각삼각형 두 개가 나란히 있어요. 왼쪽 삼각형 ABC는 각 C가 직각이고 각 A가 25도예요. 돌려 놓은 오른쪽 삼각형 DEF는 각 F가 직각이고 각 E에 물음표가 표시돼 있어요. 변 AB와 DE, 변 BC와 EF에 각각 길이가 같다는 표시가 있어요.",
        },
        answer: 65,
        unit: "°",
        hints: ["두 삼각형은 어떤 합동인가요? $\\angle E$의 대응각을 찾아보세요.", "$\\triangle ABC$에서 $\\angle B$를 먼저 구해요."],
        explain: "빗변과 다른 한 변이 같으니 RHS 합동이고, $\\angle E$의 대응각은 $\\angle B$예요. $\\angle B = 90^\\circ - 25^\\circ = 65^\\circ$이므로 $\\angle E = 65^\\circ$예요.",
      },
    },
    {
      id: "no-triangle",
      title: "만들어지지 않는 직각삼각형",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "빗변 $\\overline{AB}$는 4 cm 그대로 두고, **변 BC의 길이만 바꿔서** 직각삼각형이 만들어지지 않게 해 보세요.",
        widget: "RightTriangleMatcher",
        params: { mode: "RHS", c: 4, a: 2.5, adjust: true, loci: true, lock: ["loci", "mirror"] },
        goal: (s) => {
          const t = rt(s);
          return !!t && t.mode === "RHS" && t.c === 4 && t.solutions === 0;
        },
        hints: ["빗변은 직각삼각형의 세 변 가운데 어떤 변인가요?", "수직선이 원 밖으로 나가면 만나는 점이 없어요."],
        explain: "빗변은 가장 긴 변이라서 $\\overline{BC}$가 4 cm 이상이면 직각삼각형을 만들 수 없어요. C에서 올린 수직선이 원과 바닥 위쪽에서 만나지 않아요.",
      },
    },
    {
      id: "distance-three",
      title: "두 변에서 똑같이 3만큼",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "두 변 OX, OY까지의 거리가 **모두 3**인 점에 P를 놓아 보세요.",
        widget: "BisectorEquidistant",
        params: { shape: "acute", P: [3, 1], lock: ["bisector"] },
        goal: (s) => {
          const t = bis(s);
          return !!t && t.equal && t.d1 === 3;
        },
        hints: ["변 OX까지의 거리가 3인 점은 OX에서 3칸 위의 가로줄에 있어요.", "그 가로줄 위에서 PR도 3이 되는 곳까지 좌우로 움직여 보세요."],
        explain: "변 OX까지의 거리가 3이려면 P는 3칸 높이에 있어야 하고, 그 줄에서 변 OY까지의 거리도 3인 곳은 (6, 3) 한 점이에요. 이 점은 ∠XOY의 이등분선 위에 있어요.",
      },
    },
    {
      id: "bisector-area",
      title: "이등분선과 넓이",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$\\angle C = 90^\\circ$인 직각삼각형 ABC에서 $\\angle A$의 이등분선이 변 BC와 만나는 점을 D라고 해요. $\\overline{AB} = 10\\text{ cm}$, $\\overline{CD} = 3\\text{ cm}$일 때 $\\triangle ABD$의 넓이는 몇 $\\text{cm}^2$일까요?",
        figure: {
          anim: "M2FigBisectorArea",
          alt: "왼쪽 아래의 각 C가 직각인 삼각형 ABC예요. 꼭짓점 A는 위에, B는 오른쪽 아래에 있어요. A에서 각 A를 똑같이 둘로 나누는 선분이 아래쪽 변 BC 위의 점 D까지 그어져 있어요. 비스듬한 변 AB는 10 cm, 선분 CD는 3 cm이고, 칠해진 삼각형 ABD에 물음표가 표시돼 있어요.",
        },
        answer: 15,
        unit: "cm²",
        hints: [
          "$\\triangle ABD$의 밑변을 $\\overline{AB}$로 보면 높이는 D에서 변 AB까지의 거리예요.",
          "D는 $\\angle A$의 이등분선 위의 점이에요. D에서 변 AC까지의 거리는 얼마인가요?",
        ],
        explain: "D에서 변 AB에 내린 수선의 발을 E라고 해요. D는 $\\angle A$의 이등분선 위에 있으니 두 변 AC, AB까지의 거리가 같아서 $\\overline{DE} = \\overline{DC} = 3\\text{ cm}$예요. 그래서 넓이는 $\\frac{1}{2} \\times 10 \\times 3 = 15\\ (\\text{cm}^2)$예요.",
      },
    },
    {
      id: "two-perpendiculars",
      title: "직각이등변삼각형과 두 수선",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$\\angle A = 90^\\circ$이고 $\\overline{AB} = \\overline{AC}$인 직각이등변삼각형 ABC가 있어요. 꼭짓점 A를 지나고 변 BC와 만나지 않는 직선 $l$에 B, C에서 내린 수선의 발을 각각 D, E라고 해요. $\\overline{BD} = 5\\text{ cm}$, $\\overline{CE} = 3\\text{ cm}$일 때 $\\overline{DE}$의 길이는 몇 cm일까요?",
        figure: {
          anim: "M2FigTwoPerpendiculars",
          alt: "가로로 그은 직선 엘 위에 왼쪽부터 점 D, A, E가 차례로 있고, 삼각형 ABC는 직선 위쪽에 있어요. 꼭짓점 A에 직각 표시가, 변 AB와 변 AC에 길이가 같다는 표시가 있어요. B에서 직선에 내린 수선 BD에는 5 cm, C에서 내린 수선 CE에는 3 cm라고 적혀 있고, D에서 E까지의 길이에 물음표가 표시돼 있어요.",
        },
        answer: 8,
        unit: "cm",
        hints: [
          "$\\triangle ABD$와 $\\triangle CAE$는 둘 다 직각삼각형이고 빗변이 $\\overline{AB}$, $\\overline{CA}$예요.",
          "$\\angle DAB + \\angle EAC = 90^\\circ$이고, $\\triangle ABD$에서 $\\angle DAB + \\angle DBA = 90^\\circ$예요.",
          "두 삼각형이 합동이면 $\\overline{AD}$와 $\\overline{AE}$의 길이를 알 수 있어요.",
        ],
        explain: "D, A, E는 한 직선 위에 있고 $\\angle BAC = 90^\\circ$이므로 $\\angle DAB + \\angle EAC = 90^\\circ$예요. $\\triangle ABD$에서 $\\angle DAB + \\angle DBA = 90^\\circ$이니 $\\angle DBA = \\angle EAC$예요. 빗변 $\\overline{AB} = \\overline{CA}$이므로 $\\triangle ABD \\equiv \\triangle CAE$ (RHA 합동)예요. 그래서 $\\overline{AD} = \\overline{CE} = 3$, $\\overline{AE} = \\overline{BD} = 5$이고 $\\overline{DE} = 3 + 5 = 8\\text{ (cm)}$예요.",
      },
    },
  ],

  outro: [
    {
      scene: "outdoors",
      actors: [{ who: "junho", mood: "surprised", pose: "point" }],
      prop: { anim: "M2RhsGlue" },
      lines: [{ who: "junho", text: "직각끼리 맞대니 밑변이 곧게 이어져서 이등변삼각형이 돼. 높이는 하나뿐이네!" }],
    },
    {
      scene: "outdoors",
      actors: [{ who: "harin", mood: "happy" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "harin", text: "그럼 내일 세워도 사다리 끝은 같은 자리에 닿겠다." },
        { who: "pago", text: "빗변과 다른 한 변이 같으면 두 직각삼각형은 합동이에요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "M2RhsGlue" },
    line: "두 직각삼각형은 빗변과 한 예각, 또는 빗변과 다른 한 변이 각각 같으면 합동이에요.",
  },
};

export default lesson;
