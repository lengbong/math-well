/**
 * 각기둥과 전개도(초6).
 * 한 가지 그림을 끝까지 쓴다: 각기둥 = 같은 다각형 종이를 똑바로 쌓아 올린 탑(E6SolidStackPrism).
 * 색: 밑면 초록, 옆면 파랑. 모서리 세 무리는 초록(아래 밑면 둘레)·보라(위 밑면 둘레)·주황(옆 모서리).
 * 돌려 보기·세어 보기·펼치기는 PrismPyramidViewer. 세 무리를 빼내 줄 세워 세는 움직이는 그림은 E6PrismCountRows(count-parts).
 * 문제 그림: E6FigSolid(보기의 모서리 ①·② / 모서리 길이의 합), E6FigPrismNet(전개도의 가로).
 */
import type { Lesson } from "@/content/types";
import type { PrismPyramidState } from "@/widgets/PrismPyramidViewer";

const solid = (s: unknown): PrismPyramidState | null => (s && typeof s === "object" && "kind" in s && "marked" in s ? (s as PrismPyramidState) : null);

const lesson: Lesson = {
  conceptId: "e6-prism",

  hook: {
    title: "연필은 왜 굴러가다 멈출까?",
    comic: [
      {
        scene: "classroom",
        narration: "미술 시간, 살짝 기울어진 책상",
        actors: [{ who: "junho", mood: "surprised", pose: "point" }],
        prop: { item: "pencil", count: 2, label: "둥근 연필 · 모난 연필" },
        lines: [{ who: "junho", text: "둥근 연필은 굴러떨어졌는데, 모난 연필은 조금 구르다 멈췄어!" }],
      },
      {
        scene: "classroom",
        actors: [{ who: "minseo", mood: "neutral", pose: "point" }],
        prop: { item: "paper", label: "자른 면: 육각형" },
        lines: [{ who: "minseo", text: "모난 연필은 어디를 잘라도 똑같은 육각형이 나와." }],
      },
      {
        scene: "classroom",
        actors: [{ who: "doyun", mood: "happy" }, { who: "harin", mood: "thinking", pose: "think" }],
        lines: [
          { who: "doyun", text: "그럼 모난 연필은 육각형이네! 모가 나서 멈춘 거야." },
          { who: "harin", kind: "think", text: "육각형은 종이처럼 납작한데, 연필은…?" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "pago", mood: "happy" }],
        prop: { item: "paper", count: 3, label: "육각형 종이" },
        lines: [{ who: "pago", text: "육각형 종이를 똑바로 차곡차곡 쌓아 올리면 어떤 모양이 될까요?" }],
      },
    ],
    md: "아래 육각형 종이는 아직 한 장이에요. '쌓은\u00a0종이'를 늘려 가며 어떤 모양이 되는지 보세요.",
    widget: { widget: "E6SolidStackPrism", params: { n: 6, sheets: 1, lock: ["n"], groupToggle: false } },
  },

  steps: [
    {
      id: "what-is-prism",
      title: "위아래가 똑같은 기둥",
      blocks: [
        {
          type: "widget",
          widget: "E6SolidStackPrism",
          params: { n: 5, sheets: 10, groupToggle: false },
          caption: "맨 아래 종이와 맨 위 종이(초록 면)를 보세요. 모양과 크기가 같은가요? 옆을 둘러싼 파란 면은 어떤 모양인가요?",
        },
        {
          type: "text",
          md: `같은 종이를 똑바로 쌓았으니 **맨 아래와 맨 위의 초록 면은 똑같은 다각형**이에요. 포개면 꼭 맞고(이것을 **합동**이라고 해요), 둘 다 바닥과 나란해서 아무리 늘여도 만나지 않아요(이것을 **평행**이라고 해요).

밑면 모양을 바꾸고 종이 수를 바꿔 봐도, 옆을 둘러싼 **파란 면**은 늘 네 각이 직각인 **직사각형**이에요.`,
        },
        {
          type: "text",
          md: `이렇게 위와 아래에 서로 평행하고 합동인 다각형이 있는 입체도형을 **각기둥**이라고 해요.

- **밑면**: 초록 면 두 개. 서로 평행하고 합동이에요.
- **옆면**: 두 밑면과 만나는 파란 면. 각기둥의 옆면은 모두 **직사각형**이에요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "각기둥의 밑면은 몇 개일까요?",
            choices: ["1개", "2개", "밑면의 변의 수만큼", "6개"],
            answer: 1,
            hints: ["위젯에서 초록색으로 칠해진 면을 세어 보세요.", "서로 평행하고 합동인 면은 위와 아래에 하나씩이에요."],
            explain: "밑면은 서로 평행하고 합동인 **두 면**이에요. 밑면의 모양이 삼각형이든 팔각형이든 밑면은 언제나 2개예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "각기둥 = 같은 다각형 종이를 똑바로 쌓아 올린 탑. 맨 아래·맨 위 종이가 **밑면**(2개), 옆을 둘러싼 직사각형들이 **옆면**이에요.",
        },
      ],
    },
    {
      id: "name-by-base",
      title: "이름은 밑면이 정해요",
      blocks: [
        {
          type: "widget",
          widget: "PrismPyramidViewer",
          params: { kind: "prism", n: 3, modes: ["view"], lock: ["kind"], color: true, labels: true },
          caption: "'밑면 모양'의 + 를 눌러 보세요. 위에 뜨는 이름의 앞부분(삼각, 사각…)은 무엇을 따라 바뀌나요?",
        },
        {
          type: "text",
          md: "초록 밑면이 삼각형이면 **삼각기둥**, 사각형이면 **사각기둥**, 오각형이면 **오각기둥**이에요. 각기둥의 이름은 **밑면의 모양**을 따라 붙여요. 파란 옆면은 밑면의 변마다 하나씩 붙어 있어요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "옆면이 직사각형 6개로 이루어진 각기둥의 이름은 무엇일까요?",
            choices: ["사각기둥", "육각기둥", "팔각기둥", "육각뿔"],
            answer: 1,
            hints: ["옆면 하나는 밑면의 변 하나와 붙어 있어요.", "옆면이 6개이면 밑면의 변도 6개예요."],
            explain: "옆면은 밑면의 변마다 하나씩 붙어 있어요. 옆면이 6개면 밑면은 변이 6개인 육각형이니 **육각기둥**이에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          title: "눕혀 놓으면?",
          md: "각기둥을 옆으로 눕히면 밑면이 바닥에 있지 않아요. 그래도 밑면은 **'서로 평행하고 합동인 두 면'**이에요. 놓인 자리가 아니라 모양과 관계로 찾아요. 위젯에서 입체를 옆으로 돌려 보세요.",
        },
      ],
    },
    {
      id: "parts-and-height",
      title: "모서리, 꼭짓점, 높이",
      blocks: [
        {
          type: "widget",
          widget: "PrismPyramidViewer",
          params: { kind: "prism", n: 4, modes: ["view"], lock: ["kind"], labels: true, height: true },
          caption: "끌어서 옆에서 보이게 돌려 보세요. 빨간 점선(높이)과 길이가 같은 모서리는 어느 것일까요?",
        },
        {
          type: "text",
          md: `그림에 붙은 이름표를 하나씩 읽어 봐요. 점선은 앞에서는 가려서 안 보이는 모서리예요.

- **모서리**: 면과 면이 만나는 선분(입체의 뼈대 선)
- **꼭짓점**: 모서리와 모서리가 만나는 점(뾰족한 곳)
- **높이**: 두 밑면 사이의 거리. 쌓은 종이 탑이 얼마나 높은지예요(빨간 점선).`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "각기둥에서 높이와 길이가 같은 모서리는 어느 것일까요?",
            figure: {
              anim: "E6FigSolid",
              params: { kind: "prism", n: 6, side: 4, height: 6.5, show: "edges" },
              alt: "육각기둥이에요. 앞쪽 아래 밑면의 모서리 하나에 1번, 아래 밑면과 위 밑면을 잇는 앞쪽 모서리 하나에 2번이 붙어 있어요. 보기 1번과 2번이 말하는 모서리예요.",
            },
            choices: ["밑면의 모서리", "두 밑면을 잇는 옆면의 모서리", "모든 모서리", "높이와 같은 모서리는 없어요"],
            answer: 1,
            hints: ["높이는 두 밑면 사이의 거리예요.", "옆면은 직사각형이고, 그 세로 변이 두 밑면을 이어요."],
            explain: "옆면이 직사각형이라서 두 밑면을 잇는 모서리는 밑면과 수직이에요. 그래서 그 모서리의 길이가 곧 **높이**예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "각기둥의 높이는 두 밑면을 잇는 모서리의 길이로 잴 수 있어요.",
        },
      ],
    },
    {
      id: "count-parts",
      title: "하나씩 눌러 세어 보기",
      blocks: [
        {
          type: "widget",
          widget: "PrismPyramidViewer",
          params: { kind: "prism", n: 3, mode: "count", modes: ["count"], lock: ["kind"] },
          caption: "'세는 것'을 고르고 하나씩 눌러 표시해 보세요. 뒤쪽은 끌어서 돌리면 보여요. 삼각기둥은 꼭짓점·모서리·면이 몇 개인가요?",
        },
        {
          type: "text",
          md: "하나씩 세면 빠뜨리기 쉬워요. 이번에는 종이 탑에서 모서리를 **세 무리**로 나눠 색칠해 봐요. **초록**은 아래 밑면 둘레, **보라**는 위 밑면 둘레, **주황**은 아래와 위를 잇는 옆 모서리예요.",
        },
        {
          type: "widget",
          widget: "E6SolidStackPrism",
          params: { n: 3, groups: true, groupToggle: false, stack: false, lock: ["sheets"] },
          caption: "밑면 모양을 삼각형 → 사각형 → 오각형으로 바꿔 보세요. 세 색의 모서리는 늘 몇 개씩인가요?",
        },
        {
          type: "anim",
          anim: "E6PrismCountRows",
          caption: "오각기둥의 모서리를 세 무리로 나눠 줄 세워요. 줄마다 몇 개씩인지 보세요.",
        },
        {
          type: "check",
          key: "count-parts.3",
          question: {
            kind: "numeric",
            prompt: "육각기둥의 모서리는 모두 몇 개일까요?",
            answer: 18,
            unit: "개",
            hints: ["위젯에서 밑면 모양을 육각형으로 바꾸고 초록·보라·주황 모서리를 따로 세어 보세요.", "세 색 모두 밑면의 변의 수만큼, 곧 6개씩 있어요."],
            explain: "아래 밑면 둘레(초록) 6개, 위 밑면 둘레(보라) 6개, 두 밑면을 잇는 옆 모서리(주황) 6개. 모두 $6 \\times 3 = 18$(개)예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "밑면의 변의 수로 세기",
          md: `- 꼭짓점의 수 = (한 밑면의 변의 수) × 2 ← 아래 밑면에 한 벌, 위 밑면에 한 벌
- 면의 수 = (한 밑면의 변의 수) + 2 ← 파란 옆면들 + 초록 밑면 2개
- 모서리의 수 = (한 밑면의 변의 수) × 3 ← 초록 + 보라 + 주황`,
        },
      ],
    },
    {
      id: "net",
      title: "모서리를 잘라 펼치면: 전개도",
      blocks: [
        {
          type: "widget",
          widget: "PrismPyramidViewer",
          params: { kind: "prism", n: 5, mode: "unfold", modes: ["unfold"], lock: ["kind"], color: true },
          caption: "슬라이더로 천천히 펼쳐 보세요. 다 펼치면 파란 옆면들은 어떤 모양으로 이어지나요? 초록 밑면은 어디에 붙어 있나요?",
        },
        {
          type: "text",
          md: "상자를 가위로 잘라 납작하게 펴는 것과 같아요. 이렇게 각기둥의 모서리를 잘라서 평면 위에 펼쳐 놓은 그림을 **각기둥의 전개도**라고 해요.",
        },
        {
          type: "text",
          md: "전개도에서 **잘린 모서리는 실선**, 접히는(잘리지 않은) 모서리는 **점선**으로 그려요. 파란 옆면들은 한 줄로 이어져 큰 직사각형이 되고, 초록 밑면 두 개는 그 위와 아래에 하나씩 붙어요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "밑면이 한 변 3 cm인 정오각형이고 높이가 7 cm인 오각기둥이 있어요. 전개도에서 옆면이 이어져 만든 큰 직사각형의 가로는 몇 cm일까요?",
            figure: {
              anim: "E6FigPrismNet",
              params: { n: 5, side: 3, height: 7 },
              alt: "오각기둥의 전개도예요. 옆면들이 한 줄로 이어져 큰 직사각형이 되고, 그 위와 아래에 정오각형 밑면이 하나씩 붙어 있어요. 정오각형의 한 변에 3 cm, 큰 직사각형의 세로에 7 cm라고 적혀 있고, 큰 직사각형의 가로에는 물음표가 있어요.",
            },
            answer: 15,
            unit: "cm",
            hints: ["큰 직사각형의 가로는 옆면 5개의 가로를 이은 길이예요.", "옆면의 가로는 밑면의 한 변과 같아요."],
            explain: "옆면 5개의 가로가 밑면의 변과 하나씩 맞닿아요. 그래서 큰 직사각형의 가로는 밑면의 둘레 $3 \\times 5 = 15$(cm), 세로는 높이 7 cm예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "두 밑면을 옆면 줄의 **같은 쪽**(둘 다 위)에 붙이면, 접었을 때 두 밑면이 같은 자리에서 겹치고 한쪽은 뚫려요. 밑면은 옆면 줄의 위와 아래에 하나씩 있어야 해요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "어느 모서리를 자르느냐에 따라 전개도는 여러 가지가 나올 수 있어요. 어떤 전개도든 접었을 때 겹치거나 빈 곳 없이 각기둥이 되어야 해요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-use-prism",
      question: "이걸 왜 배워요? 각기둥은 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "주변의 상자, 연필, 건물, 초콜릿 포장은 대부분 각기둥 모양이에요. 밑면 모양과 높이만 알면 그 물건을 말로 정확히 설명할 수 있어요. 또 상자를 만들 때는 먼저 **전개도**를 종이에 그려 오린 뒤 접어요. 과자 상자를 조심스럽게 펼쳐 보면 각기둥의 전개도가 나와요.",
        },
        {
          type: "callout",
          tone: "story",
          md: "중학교에 가면 각기둥의 겉넓이(전개도의 넓이)와 부피(종이 탑에 든 양)를 구해요. '(밑면의 넓이) × (높이)'라는 생각이 바로 이 종이 쌓기 그림에서 나와요.",
        },
      ],
      leadsTo: "e6-cuboid-net",
    },
    {
      id: "why-side-rectangle",
      question: "왜 각기둥의 옆면은 모두 직사각형이에요?",
      answer: [
        {
          type: "text",
          md: "옆면은 위 밑면의 한 변과 아래 밑면에서 그와 짝인 변을 이어요. 두 밑면이 합동이라 두 변의 길이가 같고, 두 밑면이 평행하니 두 변도 나란해요. 초등학교에서 배우는 각기둥은 옆 모서리가 밑면에 **수직**으로 서 있어서, 네 각이 모두 직각인 직사각형이 돼요.",
        },
      ],
      children: [
        {
          id: "why-slanted",
          question: "비스듬히 기울어진 기둥은요?",
          answer: [
            {
              type: "text",
              md: "옆 모서리가 기울어진 기둥은 옆면이 직사각형이 아니라 평행사변형이 돼요. 이런 입체는 나중에 더 배우고, 초등학교에서는 옆면이 직사각형인 각기둥만 다뤄요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-cuboid-prism",
      question: "직육면체도 각기둥이에요?",
      answer: [
        {
          type: "text",
          md: "네. 직육면체는 마주 보는 두 면이 평행하고 합동인 직사각형이니 **사각기둥**이에요. 게다가 직육면체는 마주 보는 면이 세 쌍 모두 평행하고 합동이라서, 어느 쌍을 밑면으로 정해도 사각기둥이에요.",
        },
      ],
      children: [
        {
          id: "why-cylinder-not",
          question: "그럼 원기둥(통조림 모양)은 각기둥이에요?",
          answer: [
            {
              type: "text",
              md: "아니에요. 각기둥의 밑면은 **다각형**이어야 해요. 원기둥은 밑면이 원이라서 각기둥이 아니에요. 이름의 '각'이 바로 다각형의 각(모난 곳)을 뜻해요.",
            },
          ],
        },
      ],
      leadsTo: "e6-cuboid-net",
    },
    {
      id: "why-edges-three-times",
      question: "왜 모서리의 수는 밑면의 변의 수의 3배예요?",
      answer: [
        {
          type: "text",
          md: "모서리를 세 무리로 나눠 보세요. 위 밑면의 둘레에 변의 수만큼, 아래 밑면의 둘레에 또 그만큼, 그리고 위아래 꼭짓점을 잇는 옆 모서리가 꼭짓점 하나에 하나씩 또 그만큼이에요. 같은 수가 세 번이니 3배예요.",
        },
      ],
      children: [
        {
          id: "why-vertices-twice",
          question: "꼭짓점은 왜 2배예요?",
          answer: [
            {
              type: "text",
              md: "꼭짓점은 모두 밑면 위에 있어요. 위 밑면에 변의 수만큼, 아래 밑면에 그만큼 있으니 2배예요. 두 밑면 사이의 옆면 한가운데에는 꼭짓점이 없어요.",
            },
          ],
          children: [
            {
              id: "why-euler",
              question: "세 수 사이에 다른 규칙은 없어요?",
              answer: [
                {
                  type: "text",
                  md: "(꼭짓점의 수) + (면의 수) − (모서리의 수)를 계산해 보세요. 삼각기둥은 $6 + 5 - 9 = 2$, 오각기둥은 $10 + 7 - 15 = 2$. 늘 2가 나와요!",
                },
                {
                  type: "callout",
                  tone: "history",
                  md: "이 규칙은 스위스의 수학자 **레온하르트 오일러**가 18세기에 찾아 알려서 '오일러의 다면체 공식'이라고 불러요. 각기둥뿐 아니라 각뿔처럼 움푹 들어간 곳이 없는 다면체에서 모두 성립해요.",
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: "why-many-nets",
      question: "왜 전개도가 여러 가지예요?",
      answer: [
        {
          type: "text",
          md: "전개도는 **어느 모서리를 자르느냐**에 따라 달라져요. 옆면 줄의 어느 옆면에 밑면을 붙일지, 옆면 줄을 어디서 끊을지 고르는 방법이 여러 가지라서 전개도도 여러 가지예요.",
        },
      ],
      children: [
        {
          id: "why-net-check",
          question: "맞는 전개도인지 어떻게 알아요?",
          answer: [
            {
              type: "text",
              md: `머릿속으로 접어 보며 세 가지를 확인해요.

- 면의 수와 모양이 맞나요? (밑면 2개, 옆면은 밑면의 변의 수만큼)
- 접었을 때 겹치는 면이 없나요?
- 맞닿는 모서리의 길이가 같나요?`,
            },
          ],
          leadsTo: "e6-cuboid-net",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "name-octagon",
      title: "이름 붙이기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "밑면이 팔각형인 각기둥의 이름은 무엇일까요?",
        choices: ["팔각뿔", "팔각기둥", "육각기둥", "십각기둥"],
        answer: 1,
        hints: ["각기둥의 이름은 밑면의 모양을 따라요."],
        explain: "밑면이 팔각형이니 **팔각기둥**이에요. 팔각기둥에는 밑면 2개와 옆면 8개가 있어요.",
      },
    },
    {
      id: "faces-heptagon",
      title: "칠각기둥의 면",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "칠각기둥의 면은 모두 몇 개일까요?",
        answer: 9,
        unit: "개",
        hints: ["밑면과 옆면을 따로 세어 보세요.", "옆면은 밑면의 변의 수만큼 있어요."],
        explain: "밑면 2개와 옆면 7개를 더하면 $2 + 7 = 9$(개)예요.",
      },
    },
    {
      id: "mark-hexagon-edges",
      title: "육각기둥 모서리 모두 찾기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "육각기둥의 모서리를 **하나도 빠짐없이** 눌러 표시해 보세요. 보이지 않는 점선 모서리도 있어요.",
        widget: "PrismPyramidViewer",
        params: { kind: "prism", n: 6, mode: "count", modes: ["count"], count: "e", lock: ["kind", "n", "mode"] },
        goal: (s) => {
          const m = solid(s);
          return !!m && m.kind === "prism" && m.n === 6 && m.marked.e === 18;
        },
        hints: ["위 밑면, 아래 밑면, 두 밑면을 잇는 모서리를 무리 지어 차례로 눌러 보세요.", "입체를 돌려 보면 점선이던 모서리가 앞으로 나와요."],
        explain: "위 밑면 6개, 아래 밑면 6개, 옆 모서리 6개로 모두 18개예요. 무리 지어 세면 빠뜨리지 않아요.",
      },
    },
    {
      id: "edges-to-vertices",
      title: "모서리로 꼭짓점 알아내기",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "모서리가 24개인 각기둥이 있어요. 이 각기둥의 꼭짓점은 몇 개일까요?",
        answer: 16,
        unit: "개",
        hints: [
          "먼저 밑면의 변의 수를 구해 보세요. 모서리의 수는 밑면의 변의 수의 몇 배였나요?",
          "밑면의 변이 8개예요. 꼭짓점의 수는 밑면의 변의 수의 몇 배일까요?",
        ],
        explain: "모서리의 수는 밑면의 변의 수의 3배이니 $24 \\div 3 = 8$, 이 각기둥은 팔각기둥이에요. 꼭짓점은 $8 \\times 2 = 16$(개)예요.",
      },
    },
    {
      id: "edge-length-sum",
      title: "모든 모서리 길이의 합",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "밑면이 한 변 3 cm인 정오각형이고 높이가 7 cm인 오각기둥이 있어요. 모든 모서리의 길이를 더하면 몇 cm일까요?",
        figure: {
          anim: "E6FigSolid",
          params: { kind: "prism", n: 5, side: 3, height: 7, show: "lengths" },
          alt: "똑바로 서 있는 오각기둥이에요. 아래 밑면의 앞쪽 변에 3 cm, 높이에 7 cm라고 적혀 있어요. 뒤에 가려진 모서리는 점선이에요.",
        },
        answer: 65,
        unit: "cm",
        hints: [
          "밑면의 모서리와 두 밑면을 잇는 모서리로 나눠 생각해 보세요.",
          "밑면의 모서리는 몇 개이고 길이는 얼마인가요? 두 밑면을 잇는 모서리의 길이는 높이와 같아요.",
        ],
        explain:
          "밑면의 모서리는 위아래 합쳐 $5 \\times 2 = 10$개이고 하나에 3 cm이니 30 cm. 두 밑면을 잇는 모서리는 5개이고 하나에 7 cm이니 35 cm. 모두 $30 + 35 = 65$(cm)예요.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [{ who: "doyun", mood: "surprised" }, { who: "junho", mood: "happy" }],
      lines: [
        { who: "doyun", text: "육각형은 자른 면이고, 연필은 그 육각형을 쌓은 기둥이었어!" },
        { who: "junho", text: "옆이 평평한 직사각형 6개라서 구르다 멈췄구나." },
      ],
    },
    {
      scene: "classroom",
      actors: [{ who: "harin", mood: "happy", pose: "point" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "harin", text: "위아래 밑면이 똑같은 육각형이니까, 육각기둥!" },
        { who: "pago", text: "이름은 밑면의 모양이 정해요." },
      ],
    },
  ],

  summary: {
    picture: { anim: "E6PrismCountRows" },
    tex: "\\begin{gathered} (\\text{모서리의 수}) \\\\ = (\\text{한 밑면의 변의 수}) \\times 3 \\end{gathered}",
    line: "각기둥은 평행하고 합동인 밑면 2개와 직사각형 옆면으로 되어 있어요. 이름은 밑면 모양을 따라요.",
  },
};

export default lesson;
