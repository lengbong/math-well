/**
 * 층별로 나타낸 모양(초6). 위젯: StackBlockBuilder(층마다 색, 층 골라 보기, 층별 모양·수 쓰기).
 * 한 가지 그림을 끝까지 쓴다: 층별 모양 = 건물의 층별 안내도(층마다 잘라 위에서 본 그림).
 * 색: 1층 주황, 2층 파랑, 3층 초록(위젯의 colorByLayer와 같다).
 * 층마다 떼어 위에서 내려다보면 층별 모양이 되고, 밖에서 안 보이던 쌓기나무도 칸으로 나온다는 것은 E6LayerSlices(도입과 같은 모양: 보이는 것 9개, 모두 11개).
 * 문제 그림: E6FigStackPlan(위에서 본 모양에 쓴 수, 층별 모양).
 */
import type { Lesson } from "@/content/types";
import type { StackBlockState } from "@/widgets/StackBlockBuilder";

const st = (s: unknown): StackBlockState | null => (s && typeof s === "object" && "heights" in s && "count" in s ? (s as StackBlockState) : null);

const SQUARE_2 = [
  [0, 0, 0],
  [2, 2, 0],
  [2, 2, 0],
];

const lesson: Lesson = {
  conceptId: "e6-layer-views",

  hook: {
    title: "백화점 층별 안내도",
    comic: [
      {
        scene: "street",
        narration: "백화점 입구에서",
        actors: [{ who: "harin", mood: "thinking", pose: "think" }, { who: "doyun", mood: "happy", pose: "point" }],
        prop: { item: "map", label: "층별 안내도" },
        lines: [
          { who: "harin", text: "밖에서는 안 보이는 안쪽 가게도 다 나와 있네. 왜 그럴까?" },
          { who: "doyun", text: "층마다 위에서 본 그림이라 그래." },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "junho", mood: "happy", pose: "point" }, { who: "minseo", mood: "neutral" }],
        prop: { anim: "E6LayerSlices", t: 0, params: { closeup: true } },
        lines: [
          { who: "junho", text: "하나, 둘, 셋… 보이는\u00a0것만 세니까 금방이네. 9개!" },
          { who: "minseo", text: "가운데 탑 밑은 안\u00a0보이는데?" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "harin", mood: "surprised" }, { who: "pago", mood: "happy" }],
        lines: [
          { who: "harin", text: "아까 본 층별 안내도처럼 층마다 떼어 보면 되지 않아?" },
          { who: "pago", text: "좋아요! 층마다 떼어 위에서 보면 쌓기나무는 모두 몇\u00a0개일까요?" },
        ],
      },
    ],
    md: "아래에서 1층, 2층, 3층을 하나씩 골라 보세요. 숨어 있던 쌓기나무가 보이나요?",
    widget: {
      widget: "StackBlockBuilder",
      params: {
        lock: true,
        colorByLayer: true,
        layerFocus: true,
        showCount: false,
        views: ["layers"],
        heights: [
          [1, 2, 1],
          [0, 3, 1],
          [0, 1, 2],
        ],
      },
    },
  },

  steps: [
    {
      id: "slice-layers",
      title: "층마다 잘라 위에서 보기",
      blocks: [
        {
          type: "widget",
          widget: "StackBlockBuilder",
          params: {
            lock: true,
            colorByLayer: true,
            layerFocus: true,
            showCount: false,
            views: ["layers"],
            heights: [
              [1, 2, 1],
              [0, 3, 1],
              [0, 1, 2],
            ],
          },
          caption: "아래 단추로 1층, 2층, 3층을 차례로 골라 보세요. 고른 층의 쌓기나무는 아래 그림의 어느 칸이 되나요?",
        },
        {
          type: "text",
          md: "쌓기나무는 층마다 색이 달라요. **1층은 주황, 2층은 파랑, 3층은 초록**이에요. 층 하나를 골라 그 층만 남기고 위에서 내려다보면, 아래의 같은 색 그림이 돼요. 층마다 따로 보니 가운데에 숨은 쌓기나무도 칸 하나로 꼭 나타나요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "위 모양을 만드는 데 쓴 쌓기나무는 모두 몇 개일까요?",
            answer: 11,
            unit: "개",
            hints: ["층별 모양에서 칠해진 칸 하나가 쌓기나무 하나예요.", "주황(1층), 파랑(2층), 초록(3층) 칸 수를 더해요."],
            explain: "1층(주황) 7개, 2층(파랑) 3개, 3층(초록) 1개이니 $7 + 3 + 1 = 11$(개)예요. 층별 모양은 칸을 세기만 하면 되니 숨은 쌓기나무를 놓치지 않아요.",
          },
        },
        {
          type: "anim",
          anim: "E6LayerSlices",
          caption: "층마다 떼어 옆으로 옮긴 다음 위에서 내려다봐요. 밖에서 안 보이던 쌓기나무 2개도 1층 모양의 칸이 돼요.",
        },
        {
          type: "check",
          key: "slice-layers.see",
          question: {
            kind: "numeric",
            // 실제로 쌓을 수 있는 모양: 뒷줄부터 [2,3,2] [2,1,1] [1,1,0]을 그림과 같은 쪽에서 보면 10개가 보인다
            prompt: "다른 쌓기나무를 밖에서 보니 **10개**가 보였어요. 층마다 떼어 위에서 보니 1층은 8칸, 2층은 4칸, 3층은 1칸이에요. 밖에서 안 보이던 쌓기나무는 몇 개일까요?",
            answer: 3,
            unit: "개",
            hints: ["칸 하나가 쌓기나무 하나예요. 세 층의 칸을 더하면 모두 몇 개인가요?", "모두 센 수에서 밖에서 보이던 10개를 빼요."],
            explain: "쌓기나무는 모두 $8 + 4 + 1 = 13$(개)예요. 밖에서는 10개만 보였으니 숨어 있던 것은 $13 - 10 = 3$(개)예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "**층별로 나타낸 모양**: 쌓기나무를 1층, 2층, 3층… 층마다 따로 위에서 본 모양으로 그린 것. 칸의 수를 모두 더하면 쌓기나무의 수예요.",
        },
      ],
    },
    {
      id: "build-from-layers",
      title: "층별 모양으로 쌓기",
      blocks: [
        {
          type: "text",
          md: "층별 모양만 보고 쌓기나무를 쌓아 보세요. 1층을 먼저 깔고, 2층·3층을 그 위에 얹어요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "목표의 층별 모양과 똑같이 쌓아 보세요.",
            widget: "StackBlockBuilder",
            params: {
              colorByLayer: true,
              views: ["layers"],
              target: [
                [2, 1, 0],
                [1, 3, 0],
                [1, 0, 0],
              ],
              targetViews: ["layers"],
            },
            goal: (s) => !!st(s)?.allMatch,
            hints: ["1층 모양대로 바닥을 먼저 깔아요.", "2층 모양의 칸은 1층의 어느 칸 바로 위인지 자리를 맞춰 보세요."],
            explain: "1층 5개, 2층 2개, 3층 1개로 모두 8개예요. 층별 모양을 따라 쌓으면 모양이 딱 하나로 정해져요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "2층 모양을 그릴 때 칸의 **자리**를 1층과 맞춰야 해요. 2층 칸을 아무 데나 그리면, 1층에 쌓기나무가 없는 곳 위에 떠 있는 모양이 되어 쌓을 수 없어요.",
        },
      ],
    },
    {
      id: "numbers",
      title: "위에서 본 모양에 수 쓰기",
      blocks: [
        {
          type: "widget",
          widget: "StackBlockBuilder",
          params: {
            colorByLayer: true,
            views: ["numbers", "layers"],
            pad: false,
            heights: [
              [1, 0, 0],
              [2, 1, 0],
              [3, 2, 1],
            ],
          },
          caption: "쌓기나무를 쌓거나 빼 보세요. 왼쪽 그림의 수와 오른쪽 층별 모양이 함께 어떻게 바뀌나요? 수가 2인 칸은 어느 층 그림에 나타나나요?",
        },
        {
          type: "text",
          md: "왼쪽 그림은 위에서 본 모양의 칸마다 그 자리에 쌓인 **쌓기나무의 수**를 써 넣은 거예요. 수가 3인 자리는 주황·파랑·초록 세 층 그림에 모두 칠해지고, 수가 1인 자리는 주황 1층 그림에만 칠해져요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "위에서 본 모양의 칸에 3, 2, 1, 1, 2가 쓰여 있어요. 2층에 있는 쌓기나무는 몇 개일까요?",
            figure: {
              anim: "E6FigStackPlan",
              params: { plans: [{ title: "위에서 본 모양", rows: [[3, 2, 0], [1, 1, 2]], numbers: true }], front: true },
              alt: "위에서 본 모양이에요. 뒷줄에는 왼쪽부터 3, 2가 쓰인 두 칸이 있고, 앞줄에는 왼쪽부터 1, 1, 2가 쓰인 세 칸이 있어요.",
            },
            answer: 3,
            unit: "개",
            hints: ["수가 2 이상인 자리에는 2층 쌓기나무가 있어요."],
            explain: "2층에 쌓기나무가 있으려면 그 자리에 2개 이상 쌓여야 해요. 3, 2, 2가 쓰인 세 자리이니 **3개**예요. 3층에는 3이 쓰인 한 자리뿐이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "수 쓰기와 층별 모양은 같은 정보를 다르게 나타낸 거예요. 수가 2 이상인 칸이 2층 모양, 3 이상인 칸이 3층 모양이 돼요. 수를 모두 더하면 쌓기나무의 수예요.",
        },
      ],
    },
    {
      id: "why-layers",
      title: "세 그림으로 모자랄 때",
      blocks: [
        {
          type: "widget",
          widget: "StackBlockBuilder",
          params: { colorByLayer: true, views: ["layers"], target: SQUARE_2 },
          caption: "목표의 세 그림과 같게 한 번 만들고, ✓를 유지한 채 파란 2층 쌓기나무를 하나 빼 보세요. 세 그림은 그대로인데 층별 모양도 그대로인가요?",
        },
        {
          type: "text",
          md: "앞 개념에서 위·앞·옆 세 그림이 같아도 쌓기나무의 수가 달라지는 경우를 보았어요. 그럴 때 층별 모양을 보면 **파란 2층 그림**의 칸 수가 달라져요. 층별 모양은 숨은 쌓기나무까지 모두 보여 주니까요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "쌓기나무 모양을 **하나로 정확하게** 나타내는 방법은 무엇일까요?",
            choices: ["앞에서 본 모양 하나", "위에서 본 모양 하나", "층별로 나타낸 모양", "위·앞·옆에서 본 모양이면 언제나 충분해요"],
            answer: 2,
            hints: ["세 그림이 같아도 6개, 7개, 8개로 다르게 만들 수 있었어요. 층별 모양은 그때도 같았나요?"],
            explain:
              "층별로 나타낸 모양은 층마다 어느 자리에 쌓기나무가 있는지 모두 알려 주니 모양이 **하나로** 정해져요. 위·앞·옆 세 그림으로는 가려진 자리를 알 수 없을 때가 있어요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "보이지 않는 안쪽까지 빠짐없이 나타내려면 **층별로 나타낸 모양**이나 **위에서 본 모양에 수 쓰기**를 써요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-use-layers",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "밖에서 보이지 않는 **안쪽까지** 빠짐없이 전하고 싶을 때 써요. 백화점·지하철역의 층별 안내도, 건물의 층마다 그린 설계도, 블록 놀이 설명서가 모두 이 방법이에요. 앞 개념의 위·앞·옆 그림만으로는 쌓기나무 수가 하나로 정해지지 않았는데, 층별 모양이면 딱 하나로 정해져요.",
        },
      ],
      leadsTo: "e6-solid-views",
    },
    {
      id: "why-inside-layer1",
      question: "왜 2층 모양은 언제나 1층 모양 안에 들어가요?",
      answer: [
        {
          type: "text",
          md: "쌓기나무는 공중에 뜰 수 없어요. 2층 쌓기나무는 반드시 1층 쌓기나무 **바로 위**에 있어야 해요. 그래서 2층 모양에 칠해진 칸은 1층 모양에서도 꼭 칠해져 있어요. 3층과 2층도 마찬가지예요.",
        },
      ],
      children: [
        {
          id: "why-check-layers",
          question: "그럼 층별 모양이 틀렸는지 알아볼 수 있어요?",
          answer: [
            {
              type: "text",
              md: "네. 위층 모양의 칸 가운데 아래층에서 비어 있는 칸이 하나라도 있으면, 쌓을 수 없는 잘못된 층별 모양이에요. 또 1층 모양은 늘 위에서 본 모양과 같아야 해요.",
            },
          ],
          leadsTo: "e6-solid-views",
        },
      ],
    },
    {
      id: "why-exact",
      question: "왜 층별 모양은 개수가 하나로 정해져요?",
      answer: [
        {
          type: "text",
          md: "위·앞·옆 그림은 가려진 쌓기나무를 보여 주지 못했어요. 층별 모양은 층마다 잘라서 **모든 자리**를 위에서 내려다본 거라, 가려지는 쌓기나무가 하나도 없어요. 그래서 칸을 세면 정확한 개수가 나와요.",
        },
      ],
      children: [
        {
          id: "why-views-from-layers",
          question: "층별 모양으로 앞에서 본 모양도 알 수 있어요?",
          answer: [
            {
              type: "text",
              md: "알 수 있어요. 모양이 하나로 정해졌으니 어느 방향에서 본 모양이든 그릴 수 있어요. 앞에서 본 모양은 줄마다 칠해진 칸이 있는 가장 높은 층을 찾으면 돼요. 거꾸로, 앞에서 본 모양만으로는 층별 모양을 알 수 없어요.",
            },
          ],
          leadsTo: "e6-solid-views",
        },
      ],
    },
    {
      id: "why-many-ways",
      question: "왜 나타내는 방법이 여러 가지예요?",
      answer: [
        {
          type: "text",
          md: "쓰임새가 달라서예요. 위·앞·옆 그림은 실제로 보이는 모습이라 상상하기 쉽고, 층별 모양은 층마다 확인하며 쌓기 좋고, 수 쓰기는 그림 하나로 간단해서 개수를 세기 편해요.",
        },
        {
          type: "callout",
          tone: "story",
          md: "건물 설계도에도 층마다 그린 '층 평면도'가 있어요. 2층 벽은 1층 벽 위에 있어야 하니, 층 평면도를 겹쳐 보며 무게를 잘 받치는지 확인해요.",
        },
      ],
      children: [
        {
          id: "why-numbers-same",
          question: "수 쓰기와 층별 모양은 어떻게 바꿔요?",
          answer: [
            {
              type: "text",
              md: "수 쓰기에서 1 이상인 칸이 1층, 2 이상인 칸이 2층, 3 이상인 칸이 3층 모양이에요. 거꾸로 층별 모양에서 한 자리가 몇 개의 층에 칠해져 있는지 세면 그 칸에 쓸 수가 돼요.",
            },
          ],
        },
      ],
    },
  ],

  challenges: [
    {
      id: "sum-layers",
      title: "층별로 세기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "층별로 나타낸 모양에서 1층은 6칸, 2층은 3칸, 3층은 1칸이 칠해져 있어요. 쌓기나무는 모두 몇 개일까요?",
        figure: {
          anim: "E6FigStackPlan",
          params: {
            plans: [
              { title: "1층", rows: [[1, 1, 1], [1, 1, 0], [1, 0, 0]], tone: "number" },
              { title: "2층", rows: [[1, 1, 0], [1, 0, 0], [0, 0, 0]], tone: "function" },
              { title: "3층", rows: [[1, 0, 0], [0, 0, 0], [0, 0, 0]], tone: "geometry" },
            ],
          },
          alt: "3칸씩 3줄인 모눈에 그린 층별 모양 세 개예요. 1층은 뒷줄 3칸, 가운데 줄 2칸, 앞줄 1칸이 칠해져 있고, 2층은 뒷줄 2칸과 가운데 줄 1칸, 3층은 뒷줄 왼쪽 1칸이 칠해져 있어요.",
        },
        answer: 10,
        unit: "개",
        hints: ["칠해진 칸 하나가 쌓기나무 하나예요."],
        explain: "$6 + 3 + 1 = 10$(개)예요.",
      },
    },
    {
      id: "layer2-rule",
      title: "2층 칸 아래에는",
      level: 1,
      question: {
        kind: "choice",
        prompt: "2층 모양에서 칠해진 칸은 1층 모양에서 어떻게 되어 있어야 할까요?",
        choices: ["반드시 칠해져 있어요", "반드시 비어 있어요", "칠해져 있어도, 비어 있어도 괜찮아요", "3층에서도 꼭 칠해져 있어요"],
        answer: 0,
        hints: ["2층 쌓기나무는 무엇 위에 놓여 있을까요?"],
        explain: "2층 쌓기나무는 반드시 1층 쌓기나무 위에 있어야 하니, 1층 모양에서도 그 칸은 **반드시 칠해져** 있어요.",
      },
    },
    {
      id: "build-twelve",
      title: "층별 모양대로 쌓기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "목표의 층별 모양과 똑같이 쌓아 보세요.",
        widget: "StackBlockBuilder",
        params: {
          colorByLayer: true,
          views: ["layers"],
          target: [
            [1, 1, 1],
            [2, 0, 1],
            [3, 2, 1],
          ],
          targetViews: ["layers"],
        },
        goal: (s) => !!st(s)?.allMatch,
        hints: ["1층은 가운데 한 칸만 비어 있어요.", "3층 칸은 2층 칸 위, 2층 칸은 1층 칸 위에 있어요."],
        explain: "1층 8개, 2층 3개, 3층 1개로 모두 12개예요.",
      },
    },
    {
      id: "draw-layer2",
      title: "2층 모양 그리기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "아래 쌓기나무 모양의 **2층 모양**을 그려 보세요. 돌려 보면 숨은 쌓기나무도 보여요.",
        widget: "StackBlockBuilder",
        params: {
          lock: true,
          views: [],
          sketch: "layer2",
          heights: [
            [1, 2, 1],
            [2, 3, 1],
            [1, 1, 2],
          ],
        },
        goal: (s) => !!st(s)?.sketchOk,
        hints: ["위에서 내려다볼 때, 2개 이상 쌓인 자리를 찾아요.", "그림판은 위에서 본 칸과 같아요. 아래쪽이 앞이에요."],
        explain: "2개 이상 쌓인 자리는 뒷줄 가운데, 가운데 줄 왼쪽과 가운데, 앞줄 오른쪽 이렇게 4자리예요. 이 4칸이 2층 모양이에요.",
      },
    },
    {
      id: "views-and-layer2",
      title: "세 그림과 2층의 개수",
      level: 3,
      question: {
        kind: "puzzle",
        prompt: "위·앞·옆에서 본 모양이 목표와 같고, **2층에 쌓기나무가 3개** 있도록 쌓아 보세요.",
        widget: "StackBlockBuilder",
        params: { colorByLayer: true, views: ["layers"], target: SQUARE_2 },
        goal: (s) => {
          const m = st(s);
          return !!m && m.allMatch && m.layerCounts[1] === 3;
        },
        hints: ["1층은 위 모양대로 4자리를 모두 깔아요.", "2층에 3개를 얹어도 앞에서 본 두 줄과 옆에서 본 두 줄이 모두 2층인지 확인해요."],
        explain:
          "1층 4개 위에 2층을 네 자리 가운데 아무 세 자리에 얹으면 돼요. 어느 세 자리를 골라도 앞의 두 줄과 옆의 두 줄이 모두 2층이 되거든요. 쌓기나무는 모두 7개예요. 세 그림은 같아도 층별 모양은 여러 가지일 수 있어요.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [{ who: "junho", mood: "surprised" }, { who: "harin", mood: "happy" }],
      lines: [
        { who: "junho", text: "층마다 세니까 ${7+3+1}$, 11개야. 9개에는 숨은 2개가 빠졌었네!" },
        { who: "harin", text: "숨은 것도 1층\u00a0모양에는 칸으로 다 나와." },
      ],
    },
    {
      scene: "classroom",
      actors: [{ who: "minseo", mood: "happy" }, { who: "doyun", mood: "proud" }],
      lines: [{ who: "doyun", text: "백화점 안내도랑 똑같네. 층마다 그리면 안쪽까지 빠짐없이 셀 수 있어." }],
    },
  ],

  summary: {
    picture: { anim: "E6LayerSlices" },
    line: "층별 모양은 층마다 위에서 본 모양이에요. 칸을 모두 더하면 숨은 것까지 센 쌓기나무의 수예요.",
  },
};

export default lesson;
