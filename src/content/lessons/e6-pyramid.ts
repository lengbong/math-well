/**
 * 각뿔(초6). 위젯: PrismPyramidViewer(각뿔 모드, 각기둥과 비교).
 */
import type { Lesson } from "@/content/types";
import type { PrismPyramidState } from "@/widgets/PrismPyramidViewer";

const solid = (s: unknown): PrismPyramidState | null => (s && typeof s === "object" && "kind" in s && "marked" in s ? (s as PrismPyramidState) : null);

const lesson: Lesson = {
  conceptId: "e6-pyramid",

  hook: {
    title: "4500년을 버틴 모양",
    md: `이집트 기자에 있는 쿠푸 왕의 피라미드는 4500년쯤 전에 지어졌어요. 바닥은 정사각형이고, 네 개의 삼각형 벽이 위로 올라가 **한 점**에서 만나요.

각기둥은 위와 아래에 밑면이 하나씩 있었죠. 그런데 피라미드에는 위쪽 밑면이 없어요. 아래 입체를 돌려 보세요. 각기둥과 무엇이 같고 무엇이 다른가요?`,
    widget: { widget: "PrismPyramidViewer", params: { kind: "pyramid", n: 4, modes: ["view"], color: true } },
  },

  steps: [
    {
      id: "what-is-pyramid",
      title: "밑면 하나, 삼각형 옆면들",
      blocks: [
        {
          type: "text",
          md: "입체를 돌리며 면을 살펴보세요. 아래에 다각형 **하나**가 있고, 옆을 둘러싼 면은 모두 **삼각형**이에요. 삼각형들은 위쪽의 한 점에서 모두 만나요.",
        },
        {
          type: "widget",
          widget: "PrismPyramidViewer",
          params: { kind: "pyramid", n: 5, modes: ["view"], lock: ["kind"], color: true },
          caption: "밑면 모양을 바꿔도 옆면이 늘 삼각형인지 확인해 보세요.",
        },
        {
          type: "text",
          md: `밑에 놓인 면이 다각형이고 옆으로 둘러싼 면이 모두 삼각형인 입체도형을 **각뿔**이라고 해요.

- **밑면**: 밑에 놓인 면(1개)
- **옆면**: 밑면과 만나는 면. 각뿔의 옆면은 모두 **삼각형**이에요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "각뿔에 대한 설명으로 옳은 것은 무엇일까요?",
            choices: ["밑면이 2개예요", "옆면이 모두 직사각형이에요", "밑면이 1개이고 옆면이 모두 삼각형이에요", "밑면이 원이에요"],
            answer: 2,
            hints: ["위젯에서 초록색(밑면)과 파란색(옆면)을 각각 살펴보세요."],
            explain: "각뿔은 밑면이 **1개**인 다각형이고, 옆면은 모두 **삼각형**이에요. 밑면이 2개이고 옆면이 직사각형인 것은 각기둥이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "각뿔 = 다각형 밑면 하나 + 한 점으로 모이는 삼각형 옆면들.",
        },
      ],
    },
    {
      id: "name-pyramid",
      title: "이름은 역시 밑면이 정해요",
      blocks: [
        {
          type: "text",
          md: "각뿔도 **밑면의 모양**에 따라 이름을 붙여요. 밑면이 삼각형이면 **삼각뿔**, 사각형이면 **사각뿔**, 오각형이면 **오각뿔**이에요. 피라미드는 사각뿔이에요.",
        },
        {
          type: "widget",
          widget: "PrismPyramidViewer",
          params: { kind: "pyramid", n: 3, modes: ["view"], lock: ["kind"], color: true, labels: true },
          caption: "삼각뿔부터 팔각뿔까지 만들어 보세요. 옆면의 수는 무엇과 같나요?",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "옆면이 삼각형 6개로 이루어진 각뿔의 이름은 무엇일까요?",
            choices: ["삼각뿔", "육각뿔", "육각기둥", "칠각뿔"],
            answer: 1,
            hints: ["옆면 하나는 밑면의 변 하나와 붙어 있어요."],
            explain: "옆면은 밑면의 변마다 하나씩 붙어요. 옆면이 6개면 밑면은 육각형이니 **육각뿔**이에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "삼각뿔은 네 면이 모두 삼각형이라 **어느 면이 밑면인지** 헷갈려요. 놓인 모양에 따라 어느 면이든 밑면이 될 수 있어요. 그래도 이름은 밑면이 삼각형이니 늘 삼각뿔이에요.",
        },
      ],
    },
    {
      id: "apex-height",
      title: "각뿔의 꼭짓점과 높이",
      blocks: [
        {
          type: "text",
          md: `- **각뿔의 꼭짓점**: 꼭짓점 가운데서도 **옆면이 모두 만나는 점**
- **높이**: 각뿔의 꼭짓점에서 밑면에 **수직인 선분의 길이**

'이름표'와 '높이'를 켜고 옆에서 보이도록 돌려 보세요.`,
        },
        {
          type: "widget",
          widget: "PrismPyramidViewer",
          params: { kind: "pyramid", n: 4, modes: ["view"], lock: ["kind"], labels: true, height: true },
          caption: "높이를 나타내는 빨간 선은 옆 모서리와 길이가 같을까요?",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "각뿔의 높이를 바르게 잰 것은 무엇일까요?",
            choices: ["밑면의 한 변의 길이", "옆 모서리 하나의 길이", "각뿔의 꼭짓점에서 밑면에 수직으로 내린 선분의 길이", "옆면 삼각형의 둘레"],
            answer: 2,
            hints: ["높이는 '얼마나 높이 솟았는지'예요. 비스듬한 길이로 재면 어떻게 될까요?"],
            explain: "높이는 각뿔의 꼭짓점에서 밑면에 **수직**으로 내린 선분의 길이예요. 옆 모서리는 비스듬히 기울어 있어서 높이보다 길어요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "각뿔의 높이를 옆 모서리로 재면 안 돼요. 각기둥은 옆 모서리가 밑면에 수직이라 높이와 같았지만, 각뿔의 옆 모서리는 **비스듬해서** 높이보다 길어요.",
        },
      ],
    },
    {
      id: "count-pyramid",
      title: "꼭짓점·모서리·면 세기",
      blocks: [
        {
          type: "text",
          md: "꼭짓점·모서리·면을 눌러 세어 보세요. 사각뿔, 오각뿔, 육각뿔을 차례로 세면 규칙이 보여요.",
        },
        {
          type: "widget",
          widget: "PrismPyramidViewer",
          params: { kind: "pyramid", n: 4, mode: "count", modes: ["count"], lock: ["kind"] },
          caption: "밑면의 변의 수와 꼭짓점의 수는 어떤 관계일까요?",
        },
        {
          type: "reveal",
          label: "직접 센 뒤에 맞춰 보기",
          blocks: [
            {
              type: "text",
              md: `- 사각뿔: 꼭짓점 5개, 면 5개, 모서리 8개
- 오각뿔: 꼭짓점 6개, 면 6개, 모서리 10개
- 육각뿔: 꼭짓점 7개, 면 7개, 모서리 12개`,
            },
          ],
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "팔각뿔의 모서리는 모두 몇 개일까요?",
            answer: 16,
            unit: "개",
            hints: ["모서리를 밑면의 둘레에 있는 것과 각뿔의 꼭짓점으로 모이는 것으로 나눠 보세요."],
            explain: "밑면의 둘레에 8개, 밑면의 꼭짓점마다 각뿔의 꼭짓점으로 올라가는 모서리가 8개. 모두 $8 \\times 2 = 16$(개)예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "밑면의 변의 수로 세기",
          md: `- 꼭짓점의 수 = (밑면의 변의 수) + 1
- 면의 수 = (밑면의 변의 수) + 1
- 모서리의 수 = (밑면의 변의 수) × 2`,
        },
      ],
    },
    {
      id: "compare-prism",
      title: "각기둥과 나란히 비교하기",
      blocks: [
        {
          type: "text",
          md: "밑면 모양은 그대로 두고 '각기둥'과 '각뿔'을 번갈아 눌러 보세요. 위 밑면이 한 점으로 줄어들면 각뿔이 돼요.",
        },
        {
          type: "widget",
          widget: "PrismPyramidViewer",
          params: { kind: "prism", n: 5, modes: ["view"], color: true, totals: true },
          caption: "같은 오각형 밑면으로 만든 각기둥과 각뿔은 꼭짓점이 몇 개씩 차이 날까요?",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "밑면이 오각형인 각기둥과 각뿔이 있어요. 두 입체의 모서리 수의 차는 몇 개일까요?",
            answer: 5,
            unit: "개",
            hints: ["오각기둥의 모서리는 $5 \\times 3$, 오각뿔의 모서리는 $5 \\times 2$개예요."],
            explain: "오각기둥은 $5 \\times 3 = 15$개, 오각뿔은 $5 \\times 2 = 10$개이니 차는 $15 - 10 = 5$(개)예요. 위 밑면의 모서리 5개가 사라진 만큼이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "각기둥은 밑면이 2개·옆면이 직사각형, 각뿔은 밑면이 1개·옆면이 삼각형이에요. 둘 다 이름은 밑면의 모양을 따라요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-triangle-sides",
      question: "왜 각뿔의 옆면은 모두 삼각형이에요?",
      answer: [
        {
          type: "text",
          md: "옆면 하나는 밑면의 **변 하나**와 각뿔의 **꼭짓점 하나**로 만들어져요. 변의 양 끝 두 점과 각뿔의 꼭짓점, 이렇게 점 세 개를 이으면 삼각형이에요. 밑면이 무슨 모양이든 옆면은 늘 삼각형이에요.",
        },
      ],
      children: [
        {
          id: "why-not-rectangle",
          question: "각기둥은 왜 사각형이었어요?",
          answer: [
            {
              type: "text",
              md: "각기둥의 옆면은 아래 밑면의 변(점 2개)과 위 밑면의 짝인 변(점 2개)을 이어요. 점이 네 개라 사각형이 돼요. 각뿔은 위쪽이 한 점으로 모이니 점이 세 개뿐이에요.",
            },
          ],
          leadsTo: "e6-prism",
        },
      ],
    },
    {
      id: "why-one-base",
      question: "왜 각뿔은 밑면이 하나뿐이에요?",
      answer: [
        {
          type: "text",
          md: "각기둥의 위 밑면을 점점 작게 줄여서 한 점이 되게 했다고 상상해 보세요. 위 밑면이 점이 되면 더 이상 면이 아니니, 남는 밑면은 아래 하나뿐이에요. 그 점이 바로 각뿔의 꼭짓점이에요.",
        },
      ],
      children: [
        {
          id: "why-apex-name",
          question: "'꼭짓점'과 '각뿔의 꼭짓점'은 왜 따로 불러요?",
          answer: [
            {
              type: "text",
              md: "각뿔에는 꼭짓점이 여러 개 있어요. 밑면에도 꼭짓점이 있죠. 그중에서 옆면이 **모두** 만나는 꼭대기의 점은 특별해서 **각뿔의 꼭짓점**이라는 이름을 따로 붙였어요. 높이를 잴 때 이 점에서 재요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-plus-one",
      question: "왜 꼭짓점과 면의 수가 똑같이 '밑면의 변의 수 + 1'이에요?",
      answer: [
        {
          type: "text",
          md: "꼭짓점은 밑면의 꼭짓점(변의 수만큼)에 각뿔의 꼭짓점 1개를 더한 것이에요. 면은 옆면(변의 수만큼)에 밑면 1개를 더한 것이에요. 서로 다른 이유로 둘 다 '+ 1'이 되어서 수가 같아요.",
        },
      ],
      children: [
        {
          id: "why-edges-double",
          question: "모서리는 왜 2배예요?",
          answer: [
            {
              type: "text",
              md: "밑면의 둘레에 변의 수만큼 모서리가 있고, 밑면의 꼭짓점마다 각뿔의 꼭짓점으로 올라가는 모서리가 하나씩 또 그만큼 있어요. 같은 수가 두 번이니 2배예요.",
            },
            {
              type: "text",
              md: "(꼭짓점) + (면) − (모서리)를 해 보면 사각뿔은 $5 + 5 - 8 = 2$. 각기둥에서 만난 '늘 2' 규칙이 각뿔에서도 그대로예요.",
            },
          ],
          leadsTo: "e6-prism",
        },
      ],
    },
    {
      id: "why-pyramid-stable",
      question: "피라미드는 왜 각뿔 모양으로 지었을까요?",
      answer: [
        {
          type: "text",
          md: "각뿔은 아래가 넓고 위로 갈수록 좁아져요. 위에 얹히는 돌이 점점 적어서 아래쪽 돌이 무게를 잘 받치고, 무게중심이 낮아서 잘 쓰러지지 않아요. 무거운 돌을 높이 쌓기에 알맞은 모양이에요.",
        },
        {
          type: "callout",
          tone: "history",
          md: "쿠푸 왕의 피라미드는 밑면이 정사각형인 사각뿔 모양이에요. 지금은 꼭대기 돌이 떨어져 나가 처음보다 조금 낮아졌어요.",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "name-pentagon-pyramid",
      title: "이름 붙이기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "밑면이 오각형이고 옆면이 모두 삼각형인 입체도형의 이름은 무엇일까요?",
        choices: ["오각기둥", "오각뿔", "사각뿔", "육각뿔"],
        answer: 1,
        hints: ["옆면이 삼각형이면 각기둥과 각뿔 중 어느 쪽인가요?"],
        explain: "옆면이 모두 삼각형이니 각뿔이고, 밑면이 오각형이니 **오각뿔**이에요.",
      },
    },
    {
      id: "faces-pentagon-pyramid",
      title: "오각뿔의 면",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "오각뿔의 면은 모두 몇 개일까요?",
        answer: 6,
        unit: "개",
        hints: ["밑면 1개와 옆면을 더해요. 옆면은 밑면의 변의 수만큼 있어요."],
        explain: "밑면 1개와 옆면 5개를 더하면 $1 + 5 = 6$(개)예요.",
      },
    },
    {
      id: "make-seven-vertices",
      title: "꼭짓점이 7개인 각뿔",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "꼭짓점이 **7개**인 각뿔을 만들고, 그 꼭짓점을 모두 눌러 표시해 보세요.",
        widget: "PrismPyramidViewer",
        params: { kind: "pyramid", n: 4, mode: "count", modes: ["count"], count: "v", lock: ["kind", "mode"] },
        goal: (s) => {
          const m = solid(s);
          return !!m && m.kind === "pyramid" && m.n === 6 && m.marked.v === 7;
        },
        hints: ["각뿔의 꼭짓점의 수는 (밑면의 변의 수) + 1이에요.", "밑면의 변이 6개인 각뿔을 만든 뒤, 각뿔의 꼭짓점도 잊지 말고 눌러요."],
        explain: "꼭짓점이 7개이니 밑면의 변의 수는 $7 - 1 = 6$, **육각뿔**이에요. 밑면의 꼭짓점 6개와 각뿔의 꼭짓점 1개를 합쳐 7개예요.",
      },
    },
    {
      id: "edges-to-faces",
      title: "모서리로 면 알아내기",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "모서리가 18개인 각뿔이 있어요. 이 각뿔의 면은 몇 개일까요?",
        answer: 10,
        unit: "개",
        hints: ["각뿔의 모서리의 수는 밑면의 변의 수의 2배예요.", "밑면의 변의 수를 구했으면, 면의 수는 거기에 얼마를 더하나요?"],
        explain: "$18 \\div 2 = 9$이니 밑면은 구각형, 이 각뿔은 구각뿔이에요. 면은 옆면 9개와 밑면 1개로 $9 + 1 = 10$(개)예요.",
      },
    },
    {
      id: "prism-vs-pyramid",
      title: "같은 밑면, 다른 입체",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "밑면의 모양이 같은 각기둥과 각뿔이 있어요. 각기둥의 모서리는 각뿔의 모서리보다 7개 많아요. 이 각기둥의 꼭짓점은 몇 개일까요?",
        answer: 14,
        unit: "개",
        hints: [
          "밑면의 변의 수가 같다면, 각기둥과 각뿔의 모서리는 각각 변의 수의 몇 배인가요?",
          "3배와 2배의 차는 변의 수의 1배예요. 그러면 밑면의 변의 수는?",
        ],
        explain:
          "각기둥의 모서리는 변의 수의 3배, 각뿔은 2배이니 차는 변의 수와 같아요. 그래서 밑면의 변은 7개, 각기둥은 칠각기둥이고 꼭짓점은 $7 \\times 2 = 14$(개)예요.",
      },
    },
  ],
};

export default lesson;
