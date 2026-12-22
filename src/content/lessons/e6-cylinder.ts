/**
 * 원기둥과 전개도(초6 원기둥, 원뿔, 구 단원).
 * 레슨 내내 한 그림: "옆면 = 캔에 감는 라벨". 파란 선 = 라벨의 윗모서리 = 밑면의 둘레(원주), 주황 눈금 = 지름 하나.
 * 직사각형 종이를 돌려 원기둥을 만들고(ConeSphereSpinner), 각기둥과 견주고(E6RoundPrismMorph),
 * 옆면을 펴 전개도를 만든 뒤(CylinderUnroller), 라벨 길이를 바꿔 감아 보며 가로 = 원주를 손으로 확인한다(E6RoundLabelWrap).
 * 옆면의 가로가 왜 밑면의 둘레인지는 E6CylinderRollPrint: 물감을 바른 캔을 한 바퀴 굴려 찍은 직사각형에 지름을 대 본다(3개와 조금 더).
 */
import type { Lesson } from "@/content/types";
import type { CylinderUnrollerState } from "@/widgets/CylinderUnroller";

const cyl = (s: unknown): CylinderUnrollerState | null =>
  s && typeof s === "object" && "unroll" in s && "radius" in s ? (s as CylinderUnrollerState) : null;

const lesson: Lesson = {
  conceptId: "e6-cylinder",

  hook: {
    title: "캔에 딱 맞는 라벨",
    comic: [
      {
        scene: "home",
        narration: "빈 캔으로 연필꽂이 만들기",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }],
        prop: { item: "ruler", label: "캔의 지름 4 cm" },
        lines: [{ who: "doyun", text: "캔에 그림 라벨을 새로 한\u00a0바퀴 감을 거야. 종이를 얼마나 길게 자를까?" }],
      },
      {
        scene: "home",
        actors: [{ who: "minseo", mood: "neutral", pose: "think" }, { who: "doyun", mood: "happy" }],
        lines: [
          { who: "minseo", text: "캔의 둘레는 지름의 3배쯤이니까 ${4 \\times 3}$, 12\u00a0cm로 자르면 돼." },
          { who: "doyun", text: "좋아, 잘라서 바로 감아 보자!" },
        ],
      },
      {
        scene: "home",
        narration: "캔에 감아 보니",
        actors: [{ who: "minseo", mood: "surprised" }],
        // 지름 4 cm인 캔에 12 cm 라벨을 감은 모습(틈도 실제 비율)
        prop: { anim: "E6FigCylinder", params: { view: "gap", r: 2, h: 4 } },
        lines: [{ who: "minseo", text: "어? 양\u00a0끝이 안 만나. 틈이 남았어!" }],
      },
      {
        scene: "home",
        actors: [{ who: "minseo", mood: "thinking" }, { who: "doyun", mood: "thinking", pose: "think" }],
        lines: [{ who: "doyun", text: "그럼 캔을 꼭 맞게 감싸려면 라벨의 가로는 몇\u00a0cm여야 할까?" }],
      },
    ],
    md: "아래 원기둥을 **펼치기** 해 보세요. 파란 선 두 개를 잘 지켜보세요.",
    widget: { widget: "CylinderUnroller", params: { radius: 2, height: 4, labels: false } },
  },

  steps: [
    {
      id: "parts",
      title: "원기둥의 밑면, 옆면, 높이",
      blocks: [
        {
          type: "widget",
          widget: "ConeSphereSpinner",
          params: { mode: "cylinder", radius: 2, height: 4 },
          caption: "[한 바퀴 돌리기]를 눌러 보세요. 주황 직사각형 종이가 지나간 자리는 어떤 모양이 되나요?",
        },
        {
          type: "text",
          md: "직사각형 종이를 한 변을 축으로 한 바퀴 돌렸더니 음료수 캔 같은 입체가 생겼어요. 위와 아래에는 **똑같은 원**이 하나씩 생기고, 옆은 둥글게 굽은 면이 감싸요.",
        },
        {
          type: "text",
          md: "이런 입체를 **원기둥**이라고 해요. 위아래의 두 원을 **밑면**이라고 해요. 두 밑면은 서로 평행하고 합동(모양과 크기가 똑같음)이에요. 두 밑면을 둘러싼 굽은 면은 **옆면**, 두 밑면 사이의 거리(빨간 선)는 **높이**예요. 높이는 두 밑면에 수직인 선분의 길이로 재요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "원기둥에 대해 옳은 것은 무엇일까요?",
            choices: ["밑면이 2개이고 서로 합동이에요", "밑면이 1개예요", "옆면이 평평해요", "꼭짓점이 2개 있어요"],
            answer: 0,
            hints: ["위젯에서 원기둥의 위아래를 보세요."],
            explain: "원기둥의 밑면은 서로 평행하고 합동인 원 2개예요. 옆면은 굽은 면이고, 꼭짓점은 없어요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "원기둥: 밑면 2개(평행하고 합동인 원), 굽은 옆면, 높이 = 두 밑면 사이의 수직 거리.",
        },
        {
          type: "callout",
          tone: "story",
          md: "음료수 캔, 풀, 김밥, 두루마리 휴지, 북처럼 주변에는 원기둥 모양이 많아요. 눕혀 놓으면 데굴데굴 굴러가는 것도 원기둥의 특징이에요.",
        },
      ],
    },
    {
      id: "vs-prism",
      title: "각기둥과 무엇이 다를까",
      blocks: [
        {
          type: "widget",
          widget: "E6RoundPrismMorph",
          params: { sides: 6 },
          caption: "밑면을 육각형 → 팔각형 → 이십각형으로 바꿔 보세요. 주황 점(꼭짓점)은 어떻게 되나요? 마지막에 '원'을 고르면요?",
        },
        {
          type: "text",
          md: "밑면의 변이 많아질수록 각기둥은 점점 둥글어 보여요. 그런데 **주황 꼭짓점은 오히려 늘어나요**(이십각기둥은 40개). 밑면을 원으로 바꾸는 순간, 꼭짓점도 모서리도 **0개**가 되고 평평한 옆면 여러 개가 **굽은 면 하나**로 바뀌어요.",
        },
        {
          type: "text",
          md: "- 같은 점: 위아래에 서로 평행하고 합동인 밑면이 2개\n- 밑면: 각기둥은 다각형, 원기둥은 원\n- 옆면: 각기둥은 평평한 직사각형 여러 개, 원기둥은 굽은 면 하나\n- 꼭짓점과 모서리: 각기둥은 있고, 원기둥은 없어요",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "각기둥에는 있지만 원기둥에는 없는 것은 무엇일까요?",
            choices: ["밑면", "옆면", "높이", "꼭짓점"],
            answer: 3,
            hints: ["위젯에서 '원'을 골랐을 때 주황 점의 개수를 보세요."],
            explain: "원기둥에도 밑면, 옆면, 높이가 있어요. 하지만 면과 면이 만나는 곳이 곧은 선분이 아니라 둥근 원이라서 모서리가 없고, 모서리가 만나는 꼭짓점도 없어요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "각기둥과 원기둥은 **밑면이 2개이고 서로 평행하고 합동**인 점이 같아요. 밑면의 모양, 옆면이 평평한지 굽었는지, 꼭짓점·모서리가 있는지가 달라요.",
        },
      ],
    },
    {
      id: "net",
      title: "펼치면 어떤 모양일까",
      blocks: [
        {
          type: "widget",
          widget: "CylinderUnroller",
          params: { radius: 2, height: 4 },
          caption: "[펼치기]를 눌러 끝까지 펼쳐 보세요. 굽은 옆면은 어떤 도형이 되나요? 두 원은 어디에 붙어 있나요?",
        },
        {
          type: "text",
          md: "옆면을 높이를 따라 한 줄로 잘라 펴고, 두 밑면을 위아래로 젖혔어요. 이렇게 원기둥을 잘라서 펼쳐 놓은 그림을 **원기둥의 전개도**라고 해요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "원기둥의 전개도는 어떤 도형들로 되어 있을까요?",
            choices: ["원 2개와 직사각형 1개", "원 1개와 직사각형 2개", "원 2개와 삼각형 1개", "직사각형 3개"],
            answer: 0,
            hints: ["밑면 2개는 그대로 원이에요. 굽은 옆면을 펴면?"],
            explain: "밑면 2개는 원이고, 굽은 옆면을 펴면 직사각형이 돼요. 그래서 원 2개와 직사각형 1개예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "원기둥의 전개도 = 밑면(원) 2개 + 옆면(직사각형) 1개.\n두 원은 직사각형의 **서로 다른 변**(위와 아래)에 붙어 있어요.",
        },
      ],
    },
    {
      id: "label-fit",
      title: "캔에 딱 맞는 라벨의 길이",
      blocks: [
        {
          type: "widget",
          widget: "E6RoundLabelWrap",
          params: { diameter: 4, times: 3 },
          caption: "라벨 길이를 '지름 × 3'으로 두고 [감기]를 눌러 보세요. 그다음 '지름 × 4', '지름 × 3.14'로도 감아 보세요. 어느 것이 딱 맞나요?",
        },
        {
          type: "text",
          md: "파란 라벨 위 **주황 눈금 사이 한 칸(1, 2, 3)이 캔의 지름 하나** 길이예요. 지름 3개 길이로는 위쪽에 틈이 남고, 지름 4개 길이로는 겹쳐요. 캔을 꼭 맞게 한 바퀴 감싸려면 라벨이 **지름 3개와 조금 더**, 곧 **지름 × 3.14**여야 해요.",
        },
        {
          type: "text",
          md: "이 길이는 바로 캔 밑면(원)의 둘레, 곧 **원주**예요. 원주는 늘 지름의 약 3.14배예요. 원주가 지름의 몇 배인지 나타내는 이 값을 **원주율**이라고 배웠고, 계산할 때는 3.14를 써요. 지름을 바꿔 감아 보아도 '지름 × 3.14'가 딱 맞아요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "지름이 6 cm인 캔을 꼭 맞게 한 바퀴 감싸는 라벨의 길이는 몇 cm일까요? (원주율: 3.14)",
            choices: ["12 cm", "18 cm", "18.84 cm", "24 cm"],
            answer: 2,
            hints: ["딱 맞는 라벨은 지름 × 3.14였어요.", "6 × 3.14를 계산해요."],
            explain: "꼭 맞는 라벨의 길이는 캔의 둘레(원주)예요. $6 \\times 3.14 = 18.84$ cm예요. 18 cm(지름 × 3)는 틈이 남고, 24 cm(지름 × 4)는 겹쳐요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "캔을 꼭 맞게 감싸는 라벨의 길이 = 캔의 둘레(원주) = 지름 × 원주율(3.14).",
        },
      ],
    },
    {
      id: "side-width",
      title: "옆면의 가로는 원주",
      blocks: [
        {
          type: "widget",
          widget: "CylinderUnroller",
          params: { radius: 1.5, height: 3, unroll: 1 },
          caption: "[다시 말기]와 [펼치기]를 번갈아 눌러 보세요. 파란 선 두 개는 같은 선인가요? 반지름과 높이를 바꾸면 옆면의 가로와 세로는 어떻게 바뀌나요?",
        },
        {
          type: "anim",
          anim: "E6CylinderRollPrint",
          caption: "옆면에 물감을 바른 캔을 한 바퀴 굴리면 옆면이 그대로 찍혀요. 찍힌 직사각형의 가로를 지름으로 재어 보세요.",
        },
        {
          type: "check",
          key: "side-width.see",
          question: {
            kind: "choice",
            prompt: "밑면의 크기는 같고 **높이만 2배**인 캔도 옆면에 물감을 발라 한 바퀴 굴렸어요. 찍힌 직사각형은 처음 것과 어떻게 다를까요?",
            choices: ["가로만 2배로 길어요", "세로만 2배로 길어요", "가로와 세로가 모두 2배로 길어요", "크기가 똑같아요"],
            answer: 1,
            hints: ["찍힌 직사각형의 세로는 캔의 어디였나요?", "가로는 한 바퀴 구른 거리예요. 밑면의 크기가 같으면 한 바퀴에 가는 거리도 같아요."],
            explain: "세로는 캔의 높이라서 2배가 되고, 가로는 밑면의 둘레라서 그대로예요. 그래서 세로만 2배로 길어요.",
          },
        },
        {
          type: "text",
          md: "펼친 옆면은 바로 앞에서 감았던 **라벨**이에요. 말려 있을 때 옆면의 윗모서리는 밑면의 둘레를 꼭 맞게 한 바퀴 감쌌어요(**파란 선**). 펴도 길이는 그대로니까 옆면의 **가로는 밑면의 둘레, 곧 원주**예요. 세로는 캔의 높이 그대로예요.",
        },
        {
          type: "math",
          tex: "\\begin{gathered} (\\text{옆면의 가로}) = (\\text{밑면의 둘레}) \\\\ = (\\text{지름}) \\times (\\text{원주율}) \\\\[4pt] (\\text{옆면의 세로}) = (\\text{높이}) \\end{gathered}",
        },
        {
          type: "check",
          key: "side-width.3",
          question: {
            kind: "numeric",
            prompt: "밑면의 반지름이 3 cm인 원기둥의 전개도에서 옆면의 가로는 몇 cm일까요? (원주율: 3.14)",
            figure: {
              anim: "E6FigCylinder",
              params: { r: 3, h: 4, lineLabel: "3 cm", ask: "width" },
              alt: "왼쪽에 밑면의 반지름이 3 cm인 원기둥이 있고, 오른쪽에 그 전개도가 있어요. 전개도는 직사각형 하나와 위아래에 붙은 원 두 개이고, 직사각형의 가로에 물음표가 있어요.",
            },
            answer: 18.84,
            unit: "cm",
            hints: ["옆면의 가로는 밑면의 둘레예요.", "반지름이 3 cm이면 지름은 6 cm예요. 6 × 3.14"],
            explain: "밑면의 지름은 6 cm이니 옆면의 가로는 $6 \\times 3.14 = 18.84$ cm예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          title: "이런 전개도는 원기둥이 안 돼요",
          md: "두 원이 직사각형의 **같은 쪽**에 붙어 있으면 접었을 때 겹쳐요. 또 직사각형의 가로가 원의 둘레와 다르면, 짧은 라벨이나 긴 라벨처럼 옆면이 밑면을 꼭 맞게 감싸지 못해요.",
        },
        {
          type: "callout",
          tone: "warn",
          title: "반지름과 지름을 헷갈리지 마세요",
          md: "원주는 **지름** × 3.14예요. 반지름이 주어지면 먼저 2배 해서 지름을 구해요. 반지름 3 cm에 바로 3.14를 곱하면(9.42 cm) 라벨이 반 바퀴밖에 못 감아요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-rectangle",
      question: "굽은 옆면을 펴면 왜 직사각형이 돼요?",
      answer: [
        {
          type: "text",
          md: "옆면은 직사각형 종이를 둥글게 말아 놓은 것과 같아요. 높이 방향으로 곧게 자르면, 자른 선 두 개(높이)가 마주 보는 두 변이 되고, 위아래 둘레가 나머지 두 변이 돼요. 네 각이 모두 직각이라 직사각형이에요.",
        },
      ],
      children: [
        {
          id: "why-parallelogram",
          question: "비스듬히 자르면 다른 모양이 돼요?",
          answer: [
            {
              type: "text",
              md: "네. 두루마리 휴지의 속심을 보면 비스듬한 줄무늬가 있어요. 그 선을 따라 풀면 **평행사변형**이 돼요. 이것도 원기둥의 옆면을 펼친 모양이에요. 교과서의 전개도는 높이 방향으로 곧게 잘라서 직사각형으로 그려요.",
            },
          ],
          children: [
            {
              id: "why-same-area",
              question: "직사각형과 평행사변형의 넓이는 같아요?",
              answer: [
                {
                  type: "text",
                  md: "같아요. 같은 옆면을 다르게 잘랐을 뿐이에요. 평행사변형의 밑변도 원주, 높이도 원기둥의 높이라서 (밑변) × (높이)가 직사각형의 (가로) × (세로)와 같아요.",
                },
              ],
              leadsTo: "e6-polygon-area",
            },
          ],
        },
      ],
    },
    {
      id: "why-width-circumference",
      question: "옆면의 가로는 왜 원주와 같아요?",
      answer: [
        {
          type: "text",
          md: "옆면의 위 모서리는 위 밑면의 둘레를 빈틈없이 한 바퀴 감싸고 있어요. 펴도 길이는 그대로니까, 직사각형의 가로는 밑면의 둘레와 같아요. 바퀴를 한 바퀴 굴리면 원주만큼 가는 것과 같은 생각이에요.",
        },
      ],
      children: [
        {
          id: "why-label-overlap",
          question: "실제 라벨은 왜 조금 더 길어요?",
          answer: [
            {
              type: "text",
              md: "풀칠할 곳이 필요해서예요. 원주와 꼭 같으면 끝과 끝이 딱 맞닿기만 해서 붙일 데가 없어요. 그래서 실제로는 원주보다 조금 길게 잘라 겹쳐 붙여요.",
            },
          ],
          leadsTo: "e6-circumference",
        },
      ],
    },
    {
      id: "why-not-prism",
      question: "원기둥도 각기둥이라고 할 수 있어요?",
      answer: [
        {
          type: "text",
          md: "아니에요. 각기둥은 밑면이 다각형이고 옆면이 직사각형이에요. 원기둥은 밑면이 원이고 옆면이 굽은 면이라 각기둥이 아니에요.",
        },
      ],
      children: [
        {
          id: "why-many-sides",
          question: "각기둥 밑면의 변을 아주 많이 늘리면요?",
          answer: [
            {
              type: "text",
              md: "'각기둥과 원기둥' 그림에서 밑면을 이십각형까지 늘려 보면 밑면이 원에 가까워지고 옆면도 매끈해져서 원기둥처럼 보여요. 원주를 정다각형의 둘레로 어림했던 것과 비슷한 생각이에요. 하지만 변이 몇 개든 꼭짓점과 모서리가 있으니 각기둥은 여전히 각기둥이에요.",
            },
          ],
          leadsTo: "e6-prism",
        },
      ],
    },
    {
      id: "why-use",
      question: "원기둥의 전개도는 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "둥근 물건을 종이로 감싸거나 만들 때 꼭 필요해요. 캔 라벨, 원통 모양 과자 상자, 두루마리 휴지 속심은 모두 **가로가 원주, 세로가 높이**인 직사각형 종이를 말아 만들어요. 길이를 잘못 재면 라벨 감기에서 본 것처럼 틈이 생기거나 너무 많이 겹쳐요.",
        },
      ],
      children: [
        {
          id: "why-use-area",
          question: "옆면의 넓이를 알면 뭐가 좋아요?",
          answer: [
            {
              type: "text",
              md: "라벨이나 포장지가 얼마나 필요한지, 원통에 페인트를 얼마나 칠해야 하는지 알 수 있어요. 옆면은 직사각형이라서 (가로) × (세로), 곧 (원주) × (높이)로 구해요. 중학교에 가면 밑면 2개까지 더한 **겉넓이**를 배워요.",
            },
          ],
          leadsTo: "e6-circumference",
        },
      ],
    },
    {
      id: "why-no-edge",
      question: "원기둥에는 왜 모서리가 없다고 해요?",
      answer: [
        {
          type: "text",
          md: "모서리는 **면과 면이 만나는 선분**이에요. 원기둥에서 밑면과 옆면이 만나는 곳은 곧은 선분이 아니라 둥근 원이라서 모서리라고 하지 않아요. 모서리가 없으니 모서리끼리 만나는 꼭짓점도 없어요.",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "base-shape",
      title: "밑면의 모양",
      level: 1,
      question: {
        kind: "choice",
        prompt: "원기둥의 밑면은 어떤 모양일까요?",
        choices: ["삼각형", "사각형", "원", "반원"],
        answer: 2,
        hints: ["이름에 힌트가 있어요."],
        explain: "원기둥의 두 밑면은 서로 평행하고 합동인 원이에요.",
      },
    },
    {
      id: "width-r2",
      title: "옆면의 가로",
      level: 1,
      question: {
        kind: "numeric",
        // 도입·마무리의 캔(지름 4 cm → 12.56)과 다른 원기둥
        prompt: "밑면의 반지름이 4 cm인 원기둥의 전개도에서 옆면의 가로는 몇 cm일까요? (원주율: 3.14)",
        figure: {
          anim: "E6FigCylinder",
          params: { r: 4, h: 7, lineLabel: "4 cm", ask: "width" },
          alt: "왼쪽에 밑면의 반지름이 4 cm인 원기둥이 있고, 오른쪽에 그 전개도가 있어요. 전개도는 직사각형 하나와 위아래에 붙은 원 두 개이고, 직사각형의 가로에 물음표가 있어요.",
        },
        answer: 25.12,
        unit: "cm",
        hints: ["옆면의 가로는 캔을 한 바퀴 감는 라벨의 길이와 같아요.", "옆면의 가로 = 밑면의 둘레 = 지름 × 원주율. 반지름 4 cm면 지름은 8 cm예요."],
        explain: "지름은 8 cm이니 $8 \\times 3.14 = 25.12$ cm예요.",
      },
    },
    {
      id: "make-1884",
      title: "가로 18.84 cm 옆면",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "전개도에서 옆면의 가로가 **18.84 cm**가 되는 원기둥을 만들고 끝까지 펼쳐 확인해 보세요.",
        widget: "CylinderUnroller",
        params: { radius: 2, height: 3, labels: true, lock: ["height"] },
        goal: (s) => {
          const c = cyl(s);
          return !!c && c.radius === 3 && c.unroll >= 0.98;
        },
        hints: ["옆면의 가로는 지름 × 3.14예요.", "$18.84 \\div 3.14$는 지름이에요. 반지름은?"],
        explain: "지름은 $18.84 \\div 3.14 = 6$ cm이니 반지름은 3 cm예요. 펼치면 옆면의 가로가 $6 \\times 3.14 = 18.84$ cm예요.",
      },
    },
    {
      id: "r-from-width",
      title: "옆면으로 반지름 찾기",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "원기둥의 전개도에서 옆면의 가로가 37.68 cm예요. 밑면의 반지름은 몇 cm일까요? (원주율: 3.14)",
        figure: {
          anim: "E6FigCylinder",
          params: { r: 6, h: 9, wLabel: "37.68 cm", ask: "line" },
          alt: "왼쪽에 원기둥이 있고 밑면의 반지름에 물음표가 있어요. 오른쪽에는 그 전개도가 있고, 옆면인 직사각형의 가로에 37.68 cm라고 적혀 있어요.",
        },
        answer: 6,
        unit: "cm",
        hints: ["옆면의 가로는 밑면의 둘레예요.", "먼저 지름 $37.68 \\div 3.14$를 구해요."],
        explain: "지름은 $37.68 \\div 3.14 = 12$ cm이니 반지름은 6 cm예요.",
      },
    },
    {
      id: "can-label",
      title: "풀칠할 곳까지",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "지름 7 cm, 높이 12 cm인 캔에 라벨을 한 바퀴 감아 붙이려고 해요. 풀칠할 곳으로 1 cm를 더 겹친다면 라벨의 가로는 몇 cm여야 할까요? (원주율: 3.14)",
        figure: {
          anim: "E6FigCylinder",
          params: { view: "label", r: 3.5, h: 12, line: "d", lineLabel: "7 cm", hLabel: "12 cm", glue: 1, ask: "width" },
          alt: "왼쪽에 지름 7 cm, 높이 12 cm인 캔이 있어요. 오른쪽에는 캔에 감을 직사각형 라벨이 있고, 라벨의 오른쪽 끝에 겹치는 곳 1 cm가 따로 칠해져 있어요. 겹치는 곳까지 더한 라벨의 가로 전체에 물음표가 있어요.",
        },
        answer: 22.98,
        unit: "cm",
        hints: ["라벨의 가로는 캔 밑면의 둘레보다 1 cm 길어요.", "밑면의 둘레는 $7 \\times 3.14$예요."],
        explain: "밑면의 둘레는 $7 \\times 3.14 = 21.98$ cm이고, 1 cm를 더하면 22.98 cm예요. 높이 12 cm는 라벨의 세로예요.",
      },
    },
    {
      id: "side-area",
      title: "옆면의 넓이",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "밑면의 반지름이 5 cm, 높이가 10 cm인 원기둥이 있어요. 전개도에서 옆면(직사각형)의 넓이는 몇 cm²일까요? (원주율: 3.14)",
        figure: {
          anim: "E6FigCylinder",
          params: { r: 5, h: 10, lineLabel: "5 cm", hLabel: "10 cm", ask: "area" },
          alt: "왼쪽에 밑면의 반지름이 5 cm, 높이가 10 cm인 원기둥이 있고, 오른쪽에 그 전개도가 있어요. 전개도에서 옆면인 직사각형이 칠해져 있고 그 넓이에 물음표가 있어요.",
        },
        answer: 314,
        unit: "cm²",
        hints: ["옆면은 가로가 밑면의 둘레, 세로가 높이인 직사각형이에요.", "가로는 $10 \\times 3.14 = 31.4$ cm예요."],
        explain: "가로는 $10 \\times 3.14 = 31.4$ cm, 세로는 10 cm이니 넓이는 $31.4 \\times 10 = 314$ cm²예요.",
      },
    },
  ],

  outro: [
    {
      scene: "home",
      actors: [{ who: "minseo", mood: "happy", pose: "point" }, { who: "doyun", mood: "happy" }],
      lines: [
        { who: "minseo", text: "3배가 아니라 약 3.14배였어. ${4 \\times 3.14 = 12.56}$, 12.56\u00a0cm야!" },
        { who: "doyun", text: "이번엔 틈도 없고, 겹치지도 않고 딱 맞아." },
      ],
    },
    {
      scene: "home",
      actors: [{ who: "junho", mood: "surprised", pose: "point" }, { who: "harin", mood: "happy" }],
      lines: [
        { who: "junho", text: "감았던 라벨을 펴니까 반듯한 직사각형이네!" },
        { who: "harin", text: "가로는 밑면의\u00a0둘레, 세로는\u00a0캔의\u00a0높이였구나." },
      ],
    },
  ],

  summary: {
    picture: { anim: "E6CylinderRollPrint" },
    line: "원기둥의 전개도는 원 2개와 직사각형 1개예요. 직사각형의 가로는 밑면의 둘레, 세로는 높이예요.",
  },
};

export default lesson;
