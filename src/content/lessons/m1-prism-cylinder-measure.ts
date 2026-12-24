/**
 * 기둥의 겉넓이와 부피(중1, 입체도형의 성질).
 * 한 가지 그림을 끝까지 쓴다:
 * - 겉넓이 = 포장지 펼치기. 주황 밑면 2장 + 초록 옆면 띠 1장. 띠의 아래 변(파란 선)이 곧 밑면의 둘레.
 * - 부피 = 밑면과 똑같은 판(두께 1 cm)을 높이만큼 쌓기.
 * 위젯: PrismCylinderUnroller
 * 문제 그림: M1FigTankStone(수조에 잠긴 돌)
 */
import type { Lesson } from "@/content/types";
import type { PrismCylinderState } from "@/widgets/PrismCylinderUnroller";

const pc = (s: unknown): PrismCylinderState | null =>
  s && typeof s === "object" && "surface" in s && "volume" in s ? (s as PrismCylinderState) : null;

const lesson: Lesson = {
  conceptId: "m1-prism-cylinder-measure",

  hook: {
    title: "캔 하나에 드는 재료와 음료",
    comic: [
      {
        scene: "workshop",
        narration: "음료 캔 공장 견학",
        actors: [{ who: "worker", name: "공장 직원", mood: "happy" }, { who: "harin", mood: "happy" }],
        lines: [
          { who: "worker", text: "캔 하나에 드는 금속판의 넓이와 담기는 음료의 양을 꼭 계산해요." },
          { who: "harin", text: "겉을 싸는 넓이랑 안에 담기는 양이네요!" },
        ],
      },
      {
        scene: "workshop",
        actors: [{ who: "minseo", mood: "worried" }, { who: "doyun", mood: "thinking" }],
        lines: [
          { who: "minseo", text: "상자는 자로 재서 곱하면 되는데, 캔은 옆면이 둥글어서 자로 못 재. 계산은 어렵겠어." },
          { who: "doyun", text: "과자 통 옆에 붙은 종이는 벗기면 펴지던데…" },
        ],
      },
      {
        scene: "workshop",
        actors: [{ who: "junho", mood: "happy", pose: "point" }, { who: "worker", name: "공장 직원", mood: "happy" }],
        lines: [
          { who: "junho", text: "이 캔, 펴 봐도 돼요? 잘라 봐도 돼요?" },
          { who: "worker", text: "좋아요. 옆면을 펴거나 캔을 잘게 잘라 붙이면 어떤 모양이 될까요?" },
        ],
      },
    ],
    md: "아래 원기둥의 '펼치기'를 끝까지 끌며 파란 테두리를 보세요. 둥근 옆면이 어떤 도형으로 바뀌나요?",
    widget: { widget: "PrismCylinderUnroller", params: { base: "circle", r: 2, h: 5, bases: ["circle"], modes: ["net"] } },
  },

  steps: [
    {
      id: "surface-net",
      title: "겉넓이는 전개도의 넓이",
      blocks: [
        {
          type: "widget",
          widget: "PrismCylinderUnroller",
          params: { base: "rect", a: 3, b: 2, h: 4, bases: ["rect"], modes: ["net"] },
          caption: "선물 상자의 포장지를 벗기듯 '펼치기'를 끝까지 끌어 보세요. 주황 면은 몇 장, 초록 면은 몇 장인가요?",
        },
        {
          type: "text",
          md: `펼친 그림을 **전개도**라고 해요. 상자를 싸는 포장지와 같아요. 그래서 겉면 전체의 넓이, 곧 **겉넓이**는 전개도의 넓이예요.

- **주황 면 2장**: 위와 아래의 **밑면**이에요. 밑면 한 장의 넓이를 **밑넓이**라고 해요.
- **초록 면들**: 옆을 둘러싼 **옆면**이에요. 옆면을 모두 합한 넓이를 **옆넓이**라고 해요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "밑면의 가로가 3 cm, 세로가 2 cm이고 높이가 4 cm인 사각기둥의 겉넓이는 몇 $\\text{cm}^2$일까요?",
            answer: 52,
            unit: "cm²",
            hints: ["주황 밑면 한 장은 $3 \\times 2$이고, 2장이에요.", "초록 옆면은 $3 \\times 4$짜리 2장과 $2 \\times 4$짜리 2장이에요."],
            explain: "밑넓이 $3 \\times 2 = 6$이 2개라 12, 옆넓이는 $(3 + 2 + 3 + 2) \\times 4 = 40$이에요. 겉넓이는 $12 + 40 = 52\\,(\\text{cm}^2)$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "(기둥의 겉넓이) = (밑넓이) × 2 + (옆넓이). 주황 밑면은 위아래로 **2장**이라 2를 곱해요.",
        },
      ],
    },
    {
      id: "lateral",
      title: "옆면은 커다란 직사각형 하나",
      blocks: [
        {
          type: "widget",
          widget: "PrismCylinderUnroller",
          params: { base: "tri", h: 5, bases: ["tri", "rect"], modes: ["net"] },
          caption: "삼각기둥을 끝까지 펼쳐 보세요. 접혀 있을 때 밑면을 한 바퀴 두르던 파란 선은 펼치면 어떻게 되나요?",
        },
        {
          type: "text",
          md: `초록 옆면들은 한 줄로 이어져 **커다란 직사각형 하나**가 돼요. 이 직사각형의 세로는 기둥의 **높이**예요.

가로는 아래쪽 **파란 선**이에요. 접혀 있을 때 파란 선은 밑면을 한 바퀴 둘러싸고 있었죠? 그러니 그 길이는 **밑면의 둘레**(밑면 테두리를 한 바퀴 잰 길이)예요. 삼각형의 둘레는 $3 + 4 + 5 = 12\\,(\\text{cm})$예요.`,
        },
        { type: "math", tex: "(\\text{옆넓이}) = (\\text{밑면의 둘레}) \\times (\\text{높이})" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "밑면이 세 변의 길이가 3 cm, 4 cm, 5 cm인 직각삼각형이고 높이가 5 cm인 삼각기둥의 겉넓이는 몇 $\\text{cm}^2$일까요?",
            answer: 72,
            unit: "cm²",
            hints: ["밑넓이는 $\\frac{1}{2} \\times 3 \\times 4 = 6$이에요.", "옆넓이는 밑면의 둘레 $3 + 4 + 5$에 높이 5를 곱해요."],
            explain: "밑넓이 6이 2개라 12, 옆넓이는 $(3 + 4 + 5) \\times 5 = 60$이에요. 겉넓이는 $12 + 60 = 72\\,(\\text{cm}^2)$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "옆넓이 = **밑면의 둘레(파란 선) × 높이**. 옆면을 하나씩 따로 구해 더해도 되지만, 이어 붙인 직사각형 하나로 보면 옆면이 몇 개든 한 번에 구할 수 있어요.",
        },
      ],
    },
    {
      id: "cylinder-surface",
      title: "원기둥의 겉넓이",
      blocks: [
        {
          type: "widget",
          widget: "PrismCylinderUnroller",
          params: { base: "circle", r: 3, h: 5, bases: ["circle"], modes: ["net"] },
          caption: "캔의 라벨을 벗기듯 펼쳐 보세요. 둥글게 감겨 있던 파란 선이 곧게 펴져요.",
        },
        {
          type: "text",
          md: `원기둥의 둥근 옆면도 펼치면 **직사각형**이 돼요. 세로는 높이, 가로는 파란 선, 곧 밑면인 **원의 둘레**예요.

원의 둘레는 (지름) × (원주율)이었죠. 반지름을 $r$, 높이를 $h$라 하면 지름은 $2r$이니 원의 둘레는 $2\\pi r$이에요. 반지름 3 cm이면 $6\\pi$ cm예요.`,
        },
        { type: "math", tex: "(\\text{원기둥의 겉넓이}) = \\underbrace{\\pi r^2 \\times 2}_{\\text{밑넓이}\\times 2} + \\underbrace{2\\pi r \\times h}_{\\text{옆넓이}}" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "밑면의 반지름이 3 cm, 높이가 5 cm인 원기둥의 겉넓이는 $\\square\\pi\\,\\text{cm}^2$예요. □에 알맞은 수를 쓰세요.",
            answer: 48,
            unit: "π",
            hints: ["밑넓이는 $\\pi \\times 3^2 = 9\\pi$이고 2개예요.", "옆넓이는 $2\\pi \\times 3 \\times 5$예요."],
            explain: "밑넓이 $9\\pi$가 2개라 $18\\pi$, 옆넓이는 $2\\pi \\times 3 \\times 5 = 30\\pi$예요. 겉넓이는 $18\\pi + 30\\pi = 48\\pi\\,(\\text{cm}^2)$예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "옆면 직사각형의 가로를 **반지름**이나 **지름**으로 쓰는 실수가 많아요. 옆면은 밑면을 한 바퀴 감싸니까 가로는 **원의 둘레** $2\\pi r$이에요. 밑면 **2개**를 빠뜨리지 않는 것도 잊지 마세요.",
        },
      ],
    },
    {
      id: "prism-volume",
      title: "기둥의 부피: 밑면을 쌓아 올리기",
      blocks: [
        {
          type: "widget",
          widget: "PrismCylinderUnroller",
          params: { base: "rect", a: 3, b: 2, h: 5, mode: "stack", bases: ["rect", "tri"], modes: ["stack"] },
          caption: "'쌓은 높이'를 1 cm씩 올려 보세요. 한 층이 올라갈 때마다 부피가 얼마씩 늘어나나요?",
        },
        {
          type: "text",
          md: `밑면과 똑같은 모양의 판을 두께 1 cm로 만들어 차곡차곡 쌓는 거예요. 판 한 장의 부피는 (밑넓이) × 1이에요. 밑넓이가 $6\\,\\text{cm}^2$이면 한 장에 $6\\,\\text{cm}^3$씩 늘어나요.

높이가 5 cm이면 판이 5장이니 부피는 $6 \\times 5 = 30\\,(\\text{cm}^3)$예요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "밑넓이가 $15\\,\\text{cm}^2$이고 높이가 6 cm인 각기둥의 부피는 몇 $\\text{cm}^3$일까요?",
            answer: 90,
            unit: "cm³",
            hints: ["부피 = 밑넓이 × 높이"],
            explain: "$15 \\times 6 = 90\\,(\\text{cm}^3)$예요. 밑면이 어떤 다각형이든 밑넓이만 알면 돼요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "(기둥의 부피) = (밑넓이) × (높이). 직육면체의 부피 '가로 × 세로 × 높이'도 (가로 × 세로)가 밑넓이라서 같은 식이에요.",
        },
      ],
    },
    {
      id: "cylinder-volume",
      title: "원기둥의 부피",
      blocks: [
        {
          type: "widget",
          widget: "PrismCylinderUnroller",
          params: { base: "circle", r: 2, h: 6, mode: "stack", bases: ["circle"], modes: ["stack"] },
          caption: "이번엔 동그란 판을 쌓아요. 끝까지 쌓은 뒤, 반지름을 2에서 4로(2배로) 바꿔 보세요. 부피는 몇 배가 되나요?",
        },
        { type: "anim", anim: "M1CylinderWedgeBrick" },
        {
          type: "check",
          key: "cylinder-volume.see",
          question: {
            kind: "choice",
            prompt: "원기둥을 그림처럼 잘게 잘라 직육면체에 가깝게 붙였어요. 처음 원기둥과 견주어 **달라지는 것**은 무엇일까요?",
            choices: ["부피", "윗면의 넓이", "높이", "겉넓이"],
            answer: 3,
            hints: ["조각을 자리만 옮겨 붙였어요. 버리거나 더한 조각이 있나요?", "직육면체의 양 끝에 있는 면은 처음 원기둥에서 어디에 있었나요?"],
            explain: "조각을 옮겨 붙이기만 했으니 부피도, 윗면의 넓이와 높이도 그대로예요. 그런데 직육면체의 양 끝에는 원기둥 **안쪽**에 있던 잘린 면이 새로 드러나요. 그만큼 겉넓이가 늘어나요.",
          },
        },
        {
          type: "text",
          md: "위젯에서처럼 쌓아서 구해도 같아요. 원기둥은 **동그란 판**을 쌓은 거예요. 판 한 장의 넓이는 원의 넓이 $\\pi r^2$(반지름 × 반지름 × 원주율)이니, $h$장 쌓으면 부피는 $\\pi r^2 \\times h$예요.",
        },
        { type: "math", tex: "V = \\pi r^2 h" },
        {
          type: "check",
          key: "cylinder-volume.3",
          question: {
            kind: "numeric",
            prompt: "밑면의 반지름이 2 cm, 높이가 7 cm인 원기둥의 부피는 $\\square\\pi\\,\\text{cm}^3$예요. □에 알맞은 수를 쓰세요.",
            answer: 28,
            unit: "π",
            hints: ["밑넓이는 $\\pi \\times 2^2 = 4\\pi$예요."],
            explain: "$\\pi \\times 2^2 \\times 7 = 28\\pi\\,(\\text{cm}^3)$예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "반지름을 2배로 하면 밑넓이가 $2 \\times 2 = 4$배가 되어 부피도 **4배**가 돼요. 높이를 2배로 하면 부피는 2배예요. 반지름과 높이가 부피에 주는 영향은 달라요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-use",
      question: "겉넓이와 부피, 이걸 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "**겉넓이**는 '겉을 싸는 데 얼마나 드나'예요. 상자를 만들 종이, 캔을 만들 금속판, 벽에 칠할 페인트의 양을 정할 때 써요. **부피**는 '안에 얼마나 들어가나'예요. 물통·수조에 담기는 물, 냉장고나 트럭 짐칸에 실리는 양을 잴 때 써요.",
        },
      ],
      children: [
        {
          id: "why-use-both",
          question: "같은 물건인데 둘 다 따로 재야 해요?",
          answer: [
            {
              type: "text",
              md: "네. 둘은 서로 다른 양이라서 한쪽만 보고 다른 쪽을 알 수 없어요. 예를 들어 밑면이 $4 \\times 1$이고 높이가 1인 상자와 밑면이 $2 \\times 2$이고 높이가 1인 상자는 부피가 $4\\,\\text{cm}^3$로 같지만, 겉넓이는 $18\\,\\text{cm}^2$와 $16\\,\\text{cm}^2$로 달라요. 그래서 공장에서는 '같은 양을 담으면서 재료는 덜 드는' 모양을 찾으려고 둘을 함께 계산해요.",
            },
          ],
          leadsTo: "e6-cuboid-surface-area",
        },
      ],
    },
    {
      id: "why-volume-sh",
      question: "왜 기둥의 부피는 밑넓이 × 높이예요?",
      answer: [
        {
          type: "text",
          md: "기둥은 어느 높이에서 잘라도 단면이 밑면과 똑같아요. 그래서 두께가 1인 판 $h$장을 쌓은 것으로 볼 수 있고, 판 하나의 부피가 (밑넓이) × 1이니 전체는 (밑넓이) × $h$예요.",
        },
      ],
      children: [
        {
          id: "why-circle-cubes",
          question: "밑면이 원이면 쌓기나무로 꼭 맞게 채울 수 없잖아요?",
          answer: [
            {
              type: "text",
              md: "맞아요. 그래서 원을 정다각형으로 바꿔 생각해요. 밑면이 정십이각형, 정백각형…인 각기둥은 변이 많아질수록 원기둥에 가까워져요. 각기둥에서는 늘 부피가 (밑넓이) × (높이)이고, 밑넓이는 원의 넓이 $\\pi r^2$에 가까워지니 원기둥의 부피는 $\\pi r^2 h$예요.",
            },
          ],
        },
        {
          id: "why-cuboid-recall",
          question: "직육면체의 부피는 어떻게 구했었죠?",
          answer: [
            {
              type: "text",
              md: "한 모서리가 1 cm인 쌓기나무(1 cm³)가 몇 개 들어가는지 셌어요. 가로에 $a$개, 세로에 $b$개씩 한 층에 $a \\times b$개, 그런 층이 $h$개라서 $a \\times b \\times h$였죠. '한 층의 개수 = 밑넓이'라는 생각이 기둥 전체로 이어진 거예요.",
            },
          ],
          leadsTo: "e6-cuboid-volume",
        },
      ],
    },
    {
      id: "why-rectangle",
      question: "원기둥의 옆면을 펼치면 왜 직사각형이 돼요?",
      answer: [
        {
          type: "text",
          md: "캔에 감긴 종이 라벨을 세로로 잘라 벗겨 보세요. 라벨은 위아래 가장자리가 밑면의 둘레를 따라 감겨 있었으니, 펴면 위아래 변이 곧고 길이가 같은 직사각형이 돼요. 세로는 캔의 높이와 같아요.",
        },
      ],
      children: [
        {
          id: "why-2pir",
          question: "가로가 왜 꼭 2πr이에요?",
          answer: [
            {
              type: "text",
              md: "라벨의 아래 변은 밑면의 원을 **정확히 한 바퀴** 감고 있었어요. 그러니 그 길이는 원의 둘레와 같고, 원의 둘레는 $(\\text{지름}) \\times \\pi = 2\\pi r$이에요.",
            },
          ],
          leadsTo: "e6-circumference",
        },
      ],
    },
    {
      id: "why-units",
      question: "겉넓이와 부피는 단위가 왜 달라요?",
      answer: [
        {
          type: "text",
          md: "겉넓이는 넓이라서 한 변이 1 cm인 정사각형이 몇 개인지를 세고($\\text{cm}^2$), 부피는 한 모서리가 1 cm인 정육면체가 몇 개인지를 세요($\\text{cm}^3$). 재는 대상이 다르니 단위도 달라요.",
        },
      ],
      children: [
        {
          id: "why-double-all",
          question: "가로·세로·높이를 모두 2배로 하면 어떻게 돼요?",
          answer: [
            {
              type: "text",
              md: "넓이는 길이 두 개를 곱하니 $2 \\times 2 = 4$배, 부피는 길이 세 개를 곱하니 $2 \\times 2 \\times 2 = 8$배가 돼요. 큰 상자를 만들 때 재료(겉넓이)보다 담기는 양(부피)이 훨씬 빨리 늘어나요.",
            },
          ],
          leadsTo: "e6-cuboid-surface-area",
        },
      ],
    },
    {
      id: "why-tilted",
      question: "기둥이 비스듬히 기울어 있으면 부피는요?",
      answer: [
        {
          type: "text",
          md: "동전을 높이 쌓은 탑을 손으로 밀어 비스듬하게 만들어 보세요. 동전 개수는 그대로이니 부피도 그대로예요. 이처럼 밑넓이와 높이가 같으면 기울어진 기둥도 부피가 같아요. 이때 높이는 비스듬한 옆 모서리가 아니라 두 밑면 사이의 **수직 거리**예요.",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "prism-volume-60",
      title: "사각기둥의 부피",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "밑넓이가 $12\\,\\text{cm}^2$이고 높이가 5 cm인 사각기둥의 부피는 몇 $\\text{cm}^3$일까요?",
        answer: 60,
        unit: "cm³",
        hints: ["부피 = 밑넓이 × 높이"],
        explain: "$12 \\times 5 = 60\\,(\\text{cm}^3)$예요.",
      },
    },
    {
      id: "cylinder-volume-48",
      title: "원기둥의 부피",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "밑면의 반지름이 4 cm, 높이가 3 cm인 원기둥의 부피는 $\\square\\pi\\,\\text{cm}^3$예요. □에 알맞은 수를 쓰세요.",
        answer: 48,
        unit: "π",
        hints: ["밑넓이는 $\\pi \\times 4^2 = 16\\pi$예요."],
        explain: "$\\pi \\times 4^2 \\times 3 = 48\\pi\\,(\\text{cm}^3)$예요.",
      },
    },
    {
      id: "surface-94",
      title: "포장지 94 cm²",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "포장지 $94\\,\\text{cm}^2$로 겉면을 빈틈없이 꼭 맞게 쌀 수 있는 사각기둥(직육면체)을 만들어 보세요. 겉넓이가 **정확히 $94\\,\\text{cm}^2$**가 되어야 해요.",
        widget: "PrismCylinderUnroller",
        params: { base: "rect", a: 3, b: 2, h: 4, bases: ["rect"], modes: ["net"] },
        goal: (s) => {
          const m = pc(s);
          return !!m && m.base === "rect" && m.surface === 94;
        },
        hints: ["겉넓이 = 밑넓이 × 2 + 밑면의 둘레 × 높이", "가로 3 cm, 세로 4 cm로 정하면 $12 \\times 2 + 14 \\times h = 94$예요. 높이는 얼마일까요?"],
        explain: "예를 들어 가로 3, 세로 4, 높이 5이면 $12 \\times 2 + (3 + 4 + 3 + 4) \\times 5 = 24 + 70 = 94$예요. 가로 1, 세로 5, 높이 7처럼 다른 답도 있어요: $5 \\times 2 + 12 \\times 7 = 94$.",
      },
    },
    {
      id: "cylinder-surface-150",
      title: "원기둥의 겉넓이",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "밑면의 반지름이 5 cm, 높이가 10 cm인 원기둥의 겉넓이는 $\\square\\pi\\,\\text{cm}^2$예요. □에 알맞은 수를 쓰세요.",
        answer: 150,
        unit: "π",
        hints: ["밑넓이는 $25\\pi$이고 2개예요.", "옆면 직사각형은 가로 $2\\pi \\times 5$, 세로 10이에요."],
        explain: "밑넓이 $25\\pi \\times 2 = 50\\pi$, 옆넓이 $2\\pi \\times 5 \\times 10 = 100\\pi$이니 겉넓이는 $150\\pi\\,(\\text{cm}^2)$예요.",
      },
    },
    {
      id: "cylinder-36pi",
      title: "부피 36π 원기둥 쌓기",
      level: 3,
      question: {
        kind: "puzzle",
        prompt: "반지름과 높이를 정한 뒤 끝까지 쌓아서, **부피가 $36\\pi\\,\\text{cm}^3$인 원기둥**을 만들어 보세요.",
        widget: "PrismCylinderUnroller",
        params: { base: "circle", r: 2, h: 4, mode: "stack", bases: ["circle"], modes: ["stack"] },
        goal: (s) => {
          const m = pc(s);
          return !!m && m.base === "circle" && m.volume === 36 && m.layers === m.h;
        },
        hints: ["$r^2 \\times h = 36$이 되는 자연수 $r$, $h$를 찾아요(반지름은 4 이하, 높이는 8 이하).", "$r = 3$이면 $9 \\times h = 36$이에요."],
        explain: "$\\pi r^2 h = 36\\pi$이니 $r^2 h = 36$이에요. 반지름 3, 높이 4이면 $9 \\times 4 = 36$이에요. (반지름 2이면 높이가 9, 반지름 1이면 높이가 36이라 만들 수 있는 범위를 넘어요.)",
      },
    },
    {
      id: "stone-in-tank",
      title: "수조 속 돌의 부피",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "밑면의 가로가 10 cm, 세로가 8 cm인 직육면체 수조에 물이 들어 있어요. 돌을 넣어 완전히 잠기게 했더니 물의 높이가 3 cm 올라갔어요. 돌의 부피는 몇 $\\text{cm}^3$일까요?",
        figure: {
          anim: "M1FigTankStone",
          alt: "직육면체 모양 수조의 물속에 돌이 완전히 잠겨 있어요. 밑면의 가로에 10 cm, 세로에 8 cm라고 적혀 있어요. 돌을 넣기 전의 물 높이는 점선이고, 지금 물 높이는 그보다 3 cm 위예요. 돌에 물음표가 있어요.",
        },
        answer: 240,
        unit: "cm³",
        hints: ["돌이 들어간 만큼 물이 밀려 올라가요.", "올라간 물은 밑면이 $10 \\times 8$, 높이가 3인 직육면체 모양이에요."],
        explain: "늘어난 부분은 밑넓이 $10 \\times 8 = 80$, 높이 3인 기둥이에요. 돌의 부피는 $80 \\times 3 = 240\\,(\\text{cm}^3)$예요.",
      },
    },
  ],

  outro: [
    {
      scene: "workshop",
      actors: [{ who: "minseo", mood: "happy" }, { who: "doyun", mood: "happy" }],
      lines: [
        { who: "minseo", text: "둥근 옆면도 펴면 직사각형이라 계산할 수 있어! 금속판은 원 2장에 직사각형 1장." },
        { who: "doyun", text: "과자 통 종이도 펴니까 네모였거든." },
      ],
    },
    {
      scene: "workshop",
      actors: [{ who: "junho", mood: "surprised" }, { who: "worker", name: "공장 직원", mood: "happy" }],
      lines: [
        { who: "junho", text: "캔을 잘게 잘라 붙이니까 상자랑 거의 똑같아졌어요!" },
        { who: "worker", text: "그래서 캔의 부피도 상자처럼 (밑넓이) × (높이)로 구해요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "M1CylinderWedgeBrick" },
    tex: "\\begin{gathered}(\\text{겉넓이}) = \\pi r^2 \\times 2 + 2\\pi r \\times h \\\\ V = \\pi r^2 h\\end{gathered}",
    line: "둥근 옆면은 펴면 직사각형이고, 원기둥의 부피도 (밑넓이) × (높이)예요.",
  },
};

export default lesson;
