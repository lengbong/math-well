/**
 * 원기둥과 전개도(초6 원기둥, 원뿔, 구 단원).
 * 직사각형 종이를 돌려 원기둥을 만들고(ConeSphereSpinner), 옆면을 펴고 밑면을 젖혀 전개도를 만든다(CylinderUnroller).
 * 핵심: 옆면(직사각형)의 가로 = 밑면의 둘레(원주), 세로 = 높이.
 */
import type { Lesson } from "@/content/types";
import type { CylinderUnrollerState } from "@/widgets/CylinderUnroller";

const cyl = (s: unknown): CylinderUnrollerState | null =>
  s && typeof s === "object" && "unroll" in s && "radius" in s ? (s as CylinderUnrollerState) : null;

const lesson: Lesson = {
  conceptId: "e6-cylinder",

  hook: {
    title: "캔에 딱 맞는 라벨",
    md: `음료수 캔에는 둘레를 한 바퀴 감싸는 라벨이 붙어 있어요. 라벨을 조심스럽게 떼어 펴면 어떤 모양일까요? 그리고 그 종이의 가로는 얼마나 길어야 캔을 꼭 맞게 감쌀까요?

아래 원기둥을 **펼치기** 해 보세요. 파란 선 두 개를 잘 지켜보세요.`,
    widget: { widget: "CylinderUnroller", params: { radius: 2, height: 4, labels: false } },
  },

  steps: [
    {
      id: "parts",
      title: "원기둥의 밑면, 옆면, 높이",
      blocks: [
        {
          type: "text",
          md: "직사각형 모양의 종이를 한 변에 막대를 붙이고 한 바퀴 돌려 보세요. 종이가 지나간 자리가 어떤 입체를 만드나요?",
        },
        {
          type: "widget",
          widget: "ConeSphereSpinner",
          params: { mode: "cylinder", radius: 2, height: 4 },
          caption: "한 바퀴를 다 돌린 뒤 이름을 살펴보세요. 위아래의 두 면은 어떤 모양인가요?",
        },
        {
          type: "text",
          md: "이렇게 생긴 입체를 **원기둥**이라고 해요. 서로 평행하고 합동인 두 원을 **밑면**, 두 밑면과 만나는 굽은 면을 **옆면**, 두 밑면에 수직인 선분의 길이를 **높이**라고 해요.",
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
          type: "text",
          md: "각기둥과 원기둥은 둘 다 위아래에 서로 평행하고 합동인 밑면이 있어요. 하지만 다른 점도 있어요.",
        },
        {
          type: "text",
          md: "- 밑면: 각기둥은 다각형, 원기둥은 원\n- 옆면: 각기둥은 직사각형 여러 개(평평), 원기둥은 굽은 면 하나\n- 꼭짓점과 모서리: 각기둥은 있고, 원기둥은 없어요",
        },
        {
          type: "widget",
          widget: "ConeSphereSpinner",
          params: { mode: "cylinder", radius: 2, height: 3, angle: 360 },
          caption: "다 만든 원기둥에서 밑면과 옆면이 만나는 곳을 보세요. 곧은 선분인가요? 뾰족한 꼭짓점이 있나요?",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "각기둥에는 있지만 원기둥에는 없는 것은 무엇일까요?",
            choices: ["밑면", "옆면", "높이", "꼭짓점"],
            answer: 3,
            hints: ["원기둥의 밑면과 옆면이 만나는 곳은 곧은 선분인가요?"],
            explain: "원기둥에도 밑면, 옆면, 높이가 있어요. 하지만 면과 면이 만나는 곳이 곧은 선분이 아니라 원이라서 모서리가 없고, 모서리가 만나는 꼭짓점도 없어요.",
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
          type: "text",
          md: "원기둥을 잘라서 펼쳐 놓은 그림을 **원기둥의 전개도**라고 해요. 옆면을 한 줄로 길게 잘라 펴고, 두 밑면을 위아래로 젖혀 보세요.",
        },
        {
          type: "widget",
          widget: "CylinderUnroller",
          params: { radius: 2, height: 4 },
          caption: "끝까지 펼쳐 보세요. 옆면은 어떤 도형이 되나요?",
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
      id: "side-width",
      title: "옆면의 가로는 원주",
      blocks: [
        {
          type: "text",
          md: "펼치기 전, 옆면의 윗모서리는 위 밑면의 둘레에 꼭 붙어 있었어요(파란 선). 펼친 뒤에도 그 파란 선이 직사각형의 가로가 되죠. 그러니 옆면의 **가로는 밑면의 둘레, 곧 원주**와 같아요.",
        },
        {
          type: "widget",
          widget: "CylinderUnroller",
          params: { radius: 1.5, height: 3, unroll: 1 },
          caption: "반지름과 높이를 바꿔 보세요. 옆면의 가로와 세로는 각각 무엇에 따라 바뀌나요?",
        },
        {
          type: "math",
          tex: "\\begin{gathered} (\\text{옆면의 가로}) = (\\text{밑면의 둘레}) \\\\ = (\\text{지름}) \\times (\\text{원주율}) \\\\[4pt] (\\text{옆면의 세로}) = (\\text{높이}) \\end{gathered}",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "밑면의 반지름이 3 cm인 원기둥의 전개도에서 옆면의 가로는 몇 cm일까요? (원주율: 3.14)",
            answer: 18.84,
            unit: "cm",
            hints: ["옆면의 가로는 밑면의 둘레예요.", "지름 6 cm × 3.14"],
            explain: "밑면의 지름은 6 cm이니 옆면의 가로는 $6 \\times 3.14 = 18.84$ cm예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          title: "이런 전개도는 원기둥이 안 돼요",
          md: "두 원이 직사각형의 **같은 쪽**에 붙어 있으면 접었을 때 겹쳐요. 또 직사각형의 가로가 원의 둘레와 다르면 옆면이 밑면을 꼭 맞게 감싸지 못해요.",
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
              md: "정육각기둥, 정십이각기둥, 정백각기둥…으로 변을 늘릴수록 밑면이 원에 가까워지고 옆면도 매끈해져서 원기둥처럼 보여요. 원주율을 정다각형으로 가둔 것과 비슷한 생각이에요. 하지만 변이 몇 개든 각기둥은 여전히 각기둥이에요.",
            },
          ],
          leadsTo: "e6-prism",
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
        prompt: "밑면의 반지름이 2 cm인 원기둥의 전개도에서 옆면의 가로는 몇 cm일까요? (원주율: 3.14)",
        answer: 12.56,
        unit: "cm",
        hints: ["옆면의 가로 = 밑면의 둘레 = 지름 × 원주율"],
        explain: "지름은 4 cm이니 $4 \\times 3.14 = 12.56$ cm예요.",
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
        answer: 314,
        unit: "cm²",
        hints: ["옆면은 가로가 밑면의 둘레, 세로가 높이인 직사각형이에요.", "가로는 $10 \\times 3.14 = 31.4$ cm예요."],
        explain: "가로는 $10 \\times 3.14 = 31.4$ cm, 세로는 10 cm이니 넓이는 $31.4 \\times 10 = 314$ cm²예요.",
      },
    },
  ],
};

export default lesson;
