/**
 * 쌓기나무와 위·앞·옆 모양(초6).
 * 한 가지 그림을 끝까지 쓴다: 앞(옆)에서 보기 = 한 줄로 늘어선 탑들이 겹쳐 보여서 **가장 높은 탑만** 보인다
 * (E6SolidSightLine: 줄마다 색을 맞춰 위에서 본 칸 ↔ 앞에서 본 모양 ↔ 줄을 돌려 본 그림을 잇는다).
 * 쌓기·돌려 보기·그려 보기·목표 맞추기는 StackBlockBuilder.
 * 사진 한 장(한 방향)으로는 개수를 알 수 없다는 것은 E6SolidSamePhoto: 같은 사진의 두 모양을 돌려 보고 위에서 세면 7개와 8개.
 * 문제 그림: E6FigStackPlan(위·앞·옆 모양), E6FigTowerRow(앞뒤로 늘어선 탑).
 */
import type { Lesson } from "@/content/types";
import type { StackBlockState } from "@/widgets/StackBlockBuilder";
import type { E6SolidSightLineState } from "@/widgets/E6SolidSightLine";

const st = (s: unknown): StackBlockState | null => (s && typeof s === "object" && "heights" in s && "count" in s ? (s as StackBlockState) : null);
const sight = (s: unknown): E6SolidSightLineState | null => (s && typeof s === "object" && "front" in s && "side" in s ? (s as E6SolidSightLineState) : null);

/** 위 2×2, 앞·옆 모두 2층 정사각형: 6개~8개로 만들 수 있다 */
const SQUARE_2 = [
  [0, 0, 0],
  [2, 2, 0],
  [2, 2, 0],
];

const lesson: Lesson = {
  conceptId: "e6-solid-views",

  hook: {
    title: "사진 한 장으로는 모자라요",
    comic: [
      {
        scene: "home",
        narration: "도윤이가 보낸 사진",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }],
        prop: { item: "phone", label: "쌓기나무 사진" },
        lines: [{ who: "doyun", text: "쌓기나무로 모양을 만들었어. 사진 보고 똑같이 만들어 봐!" }],
      },
      {
        scene: "classroom",
        actors: [{ who: "harin", mood: "neutral" }, { who: "junho", mood: "neutral" }],
        prop: { item: "phone" },
        lines: [
          { who: "harin", text: "왜 고민해? 보이는\u00a0게 7개니까 7개로 만들면 되지." },
          { who: "junho", text: "3층 탑 뒤에 숨었을 수도 있지!" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "harin", mood: "thinking" }, { who: "doyun", mood: "happy" }, { who: "junho", mood: "thinking" }],
        lines: [{ who: "doyun", text: "내가 쓴 쌓기나무는 모두 몇\u00a0개일까?" }],
      },
    ],
    md: "아래 모양을 처음 보이는 그대로 세어 본 다음, 끌어서 돌려 보며 다시 세어 보세요. 개수가 달라지나요?",
    widget: {
      widget: "StackBlockBuilder",
      params: {
        lock: true,
        showCount: false,
        views: [],
        heights: [
          [1, 1, 0],
          [1, 0, 0],
          [3, 2, 0],
        ],
      },
    },
  },

  steps: [
    {
      id: "hidden",
      title: "보이지 않는 쌓기나무",
      blocks: [
        {
          type: "widget",
          widget: "StackBlockBuilder",
          params: {
            lock: true,
            showCount: false,
            views: [],
            heights: [
              [1, 1, 0],
              [1, 0, 0],
              [3, 2, 0],
            ],
          },
          caption: "끌어서 이리저리 돌려 보고, 위에서 내려다보는 단추(↓)도 눌러 보세요. 숨어 있던 쌓기나무를 찾았나요?",
        },
        {
          type: "text",
          md: "앞에서만 보면 높은 3층 탑 **뒤에 숨은 쌓기나무**가 안 보여요. 돌려 보거나 위에서 내려다봐야 찾을 수 있어요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "위 모양을 만드는 데 쓴 쌓기나무는 모두 몇 개일까요?",
            answer: 8,
            unit: "개",
            hints: ["위에서 내려다보며 자리마다 몇 층인지 세어 보세요.", "앞 왼쪽 자리는 3층, 그 오른쪽은 2층이에요. 뒤쪽 자리들도 세어 보세요."],
            explain:
              "자리마다 세면 앞줄 $3 + 2$, 가운데 줄 1, 뒷줄 $1 + 1$이에요. 모두 $5 + 1 + 2 = 8$(개)예요. 앞에서만 보면 가운데 줄의 1개가 3층 탑에 가려 보이지 않아요.",
          },
        },
        {
          type: "anim",
          anim: "E6SolidSamePhoto",
          caption: "모양 가와 나는 같은 쪽에서 찍은 사진이 똑같아요. 함께 돌려 보고 위에서 내려다보며 개수를 견주어 보세요.",
        },
        {
          type: "check",
          key: "hidden.see",
          question: {
            kind: "choice",
            prompt: "다른 쌓기나무 사진 한 장에는 9개가 보여요. 이 모양을 만든 쌓기나무는 몇 개라고 할 수 있을까요?",
            choices: ["꼭 9개예요", "꼭 10개예요", "9개이거나 9개보다 많아요", "9개보다 적을 수도 있어요"],
            answer: 2,
            hints: ["그림의 가와 나는 사진에서 7개씩 보였어요. 실제로는 몇 개씩이었나요?", "보이는 9개는 분명히 있어요. 가려진 것은 없을 수도, 있을 수도 있어요."],
            explain: "사진에 보이는 9개는 분명히 있으니 9개보다 적을 수는 없어요. 하지만 뒤에 몇 개가 숨어 있는지는 사진 한 장으로 알 수 없어요. 그래서 9개이거나 9개보다 많다고만 말할 수 있어요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "한 방향에서 본 모습만으로는 개수를 정확히 알 수 없어요. 여러 방향에서 본 모양이 필요해요.",
        },
      ],
    },
    {
      id: "three-views",
      title: "위, 앞, 옆에서 본 모양",
      blocks: [
        {
          type: "widget",
          widget: "StackBlockBuilder",
          params: {
            heights: [
              [0, 0, 0],
              [1, 0, 0],
              [2, 1, 1],
            ],
          },
          caption: "바닥 칸이나 쌓기나무 면을 눌러 하나씩 쌓아 보세요. 아래 세 그림 가운데 어느 것이 바뀌나요? 하나도 안 바뀌는 자리도 있을까요?",
        },
        {
          type: "text",
          md: "세 그림은 쌓기나무를 세 방향에서 사진 찍은 것과 같아요. **앞**은 그림의 파란 화살표 쪽, **옆**은 오른쪽 옆이에요.",
        },
        {
          type: "text",
          md: `- **위에서 본 모양**: 내려다보면 쌓기나무가 놓인 **자리**만 보여요. 칸의 수 = 1층에 있는 쌓기나무의 수
- **앞에서 본 모양**: 왼쪽부터 줄마다 **가장 높은** 층까지 보여요
- **옆에서 본 모양**: 앞에서부터 줄마다 **가장 높은** 층까지 보여요(왜 가장 높은 것만 보이는지는 다음 단계에서 봐요)`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "위에서 본 모양의 칸이 6개예요. 이것으로 확실히 알 수 있는 것은 무엇일까요?",
            figure: {
              anim: "E6FigStackPlan",
              params: { plans: [{ title: "위에서 본 모양", rows: [[1, 1, 0], [1, 1, 1], [0, 1, 0]] }], front: true },
              alt: "위에서 본 모양이에요. 뒷줄에 왼쪽부터 2칸, 가운데 줄에 3칸, 앞줄 가운데에 1칸이 칠해져 있어요. 칸마다 몇 층인지는 적혀 있지 않아요.",
            },
            choices: ["쌓기나무가 모두 6개예요", "1층에 쌓기나무가 6개 있어요", "가장 높은 곳이 6층이에요", "앞에서 본 모양도 6칸이에요"],
            answer: 1,
            hints: ["위에서 내려다보면 높이 쌓인 쌓기나무도 한 칸으로 보여요."],
            explain:
              "위에서 본 모양은 쌓기나무가 놓인 **자리**만 알려 줘요. 그래서 1층의 쌓기나무가 6개라는 것만 확실하고, 그 위에 몇 개가 더 있는지는 앞과 옆 모양을 봐야 해요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "위 모양은 **자리**를, 앞·옆 모양은 각 줄의 **가장 높은 층**을 알려 줘요.",
        },
      ],
    },
    {
      id: "tallest-hides",
      title: "앞에서 보면 키 큰 탑만 보여요",
      blocks: [
        {
          type: "widget",
          widget: "E6SolidSightLine",
          params: { heights: [[1, 0, 2], [3, 1, 0], [2, 1, 1]] },
          caption: "줄을 하나씩 골라 보세요. 같은 색끼리 이어져 있어요. 오른쪽 그림에서 흐린 쌓기나무는 왜 앞에서 안 보일까요?",
        },
        {
          type: "text",
          md: `줄을 서서 사진을 찍으면 뒤에 선 사람은 앞사람에게 가려지고, **키가 가장 큰 사람의 머리**까지만 보여요. 쌓기나무도 똑같아요.

앞에서 보면 한 줄(같은 색 칸들)에 앞뒤로 늘어선 탑이 **한 칸에 겹쳐** 보여요. 그래서 그 줄의 **가장 높은 탑**만큼만 칠해지고, 낮은 탑은 아무리 많아도 가려져요. '옆에서 보기'를 눌러 보세요. 오른쪽 옆에서 보면 이번에는 가로로 늘어선 줄이 겹쳐요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "한 줄에 앞에서부터 1층, 3층, 2층인 탑이 늘어서 있어요. 앞에서 보면 이 줄은 몇 층까지 칠해질까요?",
            figure: {
              anim: "E6FigTowerRow",
              params: { heights: [1, 3, 2] },
              alt: "쌓기나무 탑 세 개가 앞에서 뒤로 한 줄로 늘어선 모습을 비스듬히 본 그림이에요. 앞에서부터 1층, 3층, 2층이고, 앞에서 보는 방향이 화살표로 그려져 있어요. 옆에는 앞에서 본 모양을 그릴 빈칸 한 줄과 물음표가 있어요.",
            },
            answer: 3,
            unit: "층",
            hints: ["위젯의 오른쪽 그림처럼 세 탑을 한 칸에 겹쳐 그려 보세요.", "겹치면 가장 높은 탑만큼 보여요."],
            explain: "세 탑이 앞에서 보면 한 칸에 겹쳐요. 1층과 2층 탑은 3층 탑에 가려지니 **3층**까지 칠해져요. 더하면(1 + 3 + 2) 안 돼요.",
          },
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "**앞에서 본 모양을 바꾸지 않고** 쌓기나무를 될 수 있는 대로 많이 쌓아 보세요. (모두 18개가 되면 성공이에요.)",
            widget: "E6SolidSightLine",
            params: { heights: [[1, 0, 2], [3, 1, 0], [2, 1, 1]], dirs: ["front"] },
            goal: (s) => {
              const m = sight(s);
              return !!m && m.count === 18 && m.front.join(",") === "3,1,2";
            },
            hints: ["앞에서 본 모양이 그대로이려면 줄마다 가장 높은 탑보다 높이 쌓으면 안 돼요.", "같은 색 칸을 모두 그 줄의 가장 높은 층까지 채워 보세요."],
            explain: "왼쪽 줄은 3층, 가운데 줄은 1층, 오른쪽 줄은 2층까지 가려 줘요. 모든 칸을 자기 줄의 가장 높은 층까지 채우면 $3 \\times 3 + 1 \\times 3 + 2 \\times 3 = 18$(개)예요. 앞에서 본 모양만으로는 숨은 쌓기나무가 몇 개인지 알 수 없다는 뜻이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "앞(옆)에서 본 모양 = 줄마다 겹쳐 보이는 **가장 높은 탑**. 낮은 탑은 가려져서 그림에 나타나지 않아요.",
        },
      ],
    },
    {
      id: "draw-view",
      title: "본 모양 그려 보기",
      blocks: [
        {
          type: "text",
          md: "이번에는 거꾸로 해 봐요. 쌓은 모양을 돌려 보며 **앞에서 본 모양**을 칸을 눌러 그려 보세요. 앞에서 보면 뒤에 있는 쌓기나무는 앞의 것에 가려지고, 각 줄에서 가장 높은 것만 보여요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "아래 모양을 **앞에서 본 모양**을 그려 보세요. (그림판은 아래가 1층이에요.)",
            widget: "StackBlockBuilder",
            params: {
              lock: true,
              views: ["top"],
              sketch: "front",
              heights: [
                [0, 1, 2],
                [1, 0, 1],
                [2, 1, 3],
              ],
            },
            goal: (s) => !!st(s)?.sketchOk,
            hints: ["앞에서 보면 왼쪽 줄, 가운데 줄, 오른쪽 줄 세 줄이 보여요.", "줄마다 앞뒤로 놓인 쌓기나무 가운데 가장 높은 층만큼 칠해요."],
            explain: "왼쪽 줄에서 가장 높은 곳은 2층, 가운데 줄은 1층, 오른쪽 줄은 3층이에요. 그래서 앞에서 본 모양은 왼쪽부터 2칸, 1칸, 3칸 높이예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "앞에서 본 모양을 그릴 때 앞뒤로 놓인 쌓기나무의 수를 **더하면** 안 돼요. 앞뒤로 겹친 것은 하나로 보이니, 그 줄에서 **가장 높은 것**만 그려요.",
        },
      ],
    },
    {
      id: "build-from-views",
      title: "세 그림만 보고 만들기",
      blocks: [
        {
          type: "text",
          md: "설계도처럼 위, 앞, 옆 세 그림만 주어졌어요. 쌓기나무를 쌓아 세 그림과 똑같이 만들어 보세요. 맞는 그림에는 ✓가 붙어요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "위·앞·옆에서 본 모양이 목표와 같도록 쌓기나무를 쌓아 보세요.",
            widget: "StackBlockBuilder",
            params: {
              target: [
                [1, 0, 0],
                [2, 1, 0],
                [3, 1, 1],
              ],
            },
            goal: (s) => !!st(s)?.allMatch,
            hints: ["먼저 위에서 본 모양대로 1층을 깔아요.", "앞 모양에서 3층인 줄과 옆 모양에서 3층인 줄이 만나는 자리에 3층을 쌓아요."],
            explain:
              "위 모양대로 6자리에 1층을 깔고, 앞 모양의 왼쪽 줄(3층)과 옆 모양의 앞줄(3층)이 만나는 자리를 3층으로, 옆 모양에서 2층인 가운데 줄의 왼쪽 자리를 2층으로 쌓으면 돼요. 쌓기나무는 모두 9개예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "위 모양으로 자리를 정하고, 앞과 옆 모양이 **둘 다 허락하는 높이**까지만 쌓아요. 한 자리의 높이는 그 자리의 앞 줄 높이와 옆 줄 높이 가운데 낮은 쪽을 넘을 수 없어요.",
        },
      ],
    },
    {
      id: "min-max",
      title: "가장 적게, 가장 많이",
      blocks: [
        {
          type: "widget",
          widget: "StackBlockBuilder",
          params: { target: SQUARE_2 },
          caption: "목표의 세 그림과 똑같이 8개로 만든 다음, ✓가 사라지지 않게 쌓기나무를 하나씩 빼 보세요. 몇 개까지 뺄 수 있나요?",
        },
        {
          type: "text",
          md: "세 그림이 같아도 쌓기나무의 수가 다를 수 있어요. 앞에서 본 두 줄, 옆에서 본 두 줄마다 **가장 높은 탑 하나**만 2층이면 그림은 그대로거든요. 나머지 2층 쌓기나무는 가려져서 있어도 없어도 그림이 같아요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "위 목표의 세 그림과 같은 모양을 만들 때, 쌓기나무를 **가장 적게** 쓰면 몇 개일까요?",
            answer: 6,
            unit: "개",
            hints: [
              "1층에는 4자리가 모두 있어야 해요(위 모양).",
              "앞 모양의 두 줄과 옆 모양의 두 줄이 모두 2층이 되려면 2층에 몇 개가 꼭 필요할까요? 대각선을 생각해 보세요.",
            ],
            explain:
              "1층에 4개는 꼭 있어야 해요. 2층은 앞에서 본 두 줄과 옆에서 본 두 줄이 모두 2층이 되면 되니, **대각선**으로 두 자리에만 얹어도 충분해요. $4 + 2 = 6$(개)예요. 가장 많을 때는 네 자리 모두 2층으로 8개예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "위·앞·옆 세 그림으로도 모양이 하나로 정해지지 않을 때가 있어요. 그래서 '가장 적을 때', '가장 많을 때'를 따로 물어요. 모양을 정확히 나타내는 방법은 다음 개념(층별로 나타낸 모양)에서 만나요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-three-views",
      question: "왜 꼭 위, 앞, 옆 세 방향에서 봐요?",
      answer: [
        {
          type: "text",
          md: "입체에는 가로, 세로, 높이 세 방향이 있어요. 위에서 보면 가로와 세로(자리)가, 앞에서 보면 가로와 높이가, 옆에서 보면 세로와 높이가 보여요. 세 그림을 합치면 세 방향을 모두 알 수 있어요.",
        },
        {
          type: "callout",
          tone: "story",
          md: "건축가와 기계 설계자도 물건을 위·앞·옆에서 본 그림(평면도, 정면도, 측면도)으로 그려서 주고받아요. 사진 한 장보다 정확하거든요.",
        },
      ],
      children: [
        {
          id: "why-back-view",
          question: "뒤나 왼쪽에서 본 모양은 필요 없어요?",
          answer: [
            {
              type: "text",
              md: "뒤에서 본 모양은 앞에서 본 모양을 좌우로 뒤집은 것과 같아요. 왼쪽에서 본 모양도 오른쪽에서 본 모양을 뒤집은 것이에요. 새로 알려 주는 것이 없어서 보통 위·앞·옆만 그려요.",
            },
          ],
        },
      ],
      leadsTo: "e6-cuboid-net",
    },
    {
      id: "why-not-unique",
      question: "세 그림이 같은데 왜 개수가 달라질 수 있어요?",
      answer: [
        {
          type: "text",
          md: "앞 모양과 옆 모양은 각 줄에서 **가장 높은 것**만 보여 줘요. 그 뒤나 옆에 낮은 쌓기나무가 있든 없든, 높은 것에 가려지면 그림은 똑같아요. 그래서 가려지는 자리에 쌓기나무를 더 넣거나 빼도 세 그림이 바뀌지 않아요.",
        },
      ],
      children: [
        {
          id: "why-how-sure",
          question: "그럼 개수를 정확히 알려면 어떻게 해요?",
          answer: [
            {
              type: "text",
              md: "자리마다 몇 층인지 알려 주면 돼요. 위에서 본 모양의 칸마다 그 자리에 쌓은 개수를 써 넣거나, 1층·2층·3층을 따로 그려 주면 모양이 하나로 정해져요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-top-count",
      question: "위에서 본 모양의 칸 수는 왜 1층 쌓기나무 수와 같아요?",
      answer: [
        {
          type: "text",
          md: "쌓기나무는 공중에 뜰 수 없어요. 2층, 3층의 쌓기나무는 반드시 1층 쌓기나무 위에 있어요. 그래서 위에서 보면 쌓기나무가 놓인 자리마다 1층이 꼭 하나씩 있고, 그 자리의 수가 1층의 개수예요.",
        },
      ],
      children: [
        {
          id: "why-max-height",
          question: "한 자리에 쌓을 수 있는 높이는 어떻게 정해져요?",
          answer: [
            {
              type: "text",
              md: "그 자리가 속한 앞쪽 줄의 높이(앞 모양)와 옆쪽 줄의 높이(옆 모양)를 둘 다 넘으면 안 돼요. 하나라도 넘으면 그 그림이 바뀌거든요. 그래서 두 높이 가운데 **낮은 쪽**까지만 쌓을 수 있어요.",
            },
          ],
        },
      ],
    },
  ],

  challenges: [
    {
      id: "match-front-top",
      title: "앞과 위 맞추기",
      level: 1,
      question: {
        kind: "puzzle",
        prompt: "위에서 본 모양과 앞에서 본 모양이 목표와 같도록 쌓기나무를 쌓아 보세요.",
        widget: "StackBlockBuilder",
        params: {
          target: [
            [0, 0, 0],
            [0, 0, 0],
            [1, 2, 1],
          ],
          targetViews: ["top", "front"],
        },
        goal: (s) => !!st(s)?.allMatch,
        hints: ["위 모양을 보면 한 줄로 세 자리에 놓여 있어요.", "앞 모양에서 가운데 줄만 2층이에요."],
        explain: "한 줄로 세 자리를 깔고 가운데 자리에 하나를 더 얹으면 돼요. 쌓기나무는 4개예요.",
      },
    },
    {
      id: "top-five",
      title: "적어도 몇 개?",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "어떤 쌓기나무 모양을 위에서 본 모양이 5칸이에요. 쌓기나무는 **적어도** 몇 개일까요?",
        answer: 5,
        unit: "개",
        hints: ["위에서 본 칸마다 1층에는 쌓기나무가 꼭 있어요."],
        explain: "위에서 본 5칸마다 1층에 쌓기나무가 하나씩 꼭 있어야 하니 적어도 **5개**예요. 그 위에 더 쌓여 있을 수도 있어요.",
      },
    },
    {
      id: "draw-side",
      title: "옆에서 본 모양 그리기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "아래 모양을 **오른쪽 옆에서 본 모양**을 그려 보세요. 그림판의 왼쪽이 앞쪽이에요.",
        widget: "StackBlockBuilder",
        params: {
          lock: true,
          views: ["top", "front"],
          sketch: "side",
          heights: [
            [2, 0, 1],
            [1, 1, 0],
            [3, 0, 1],
          ],
        },
        goal: (s) => !!st(s)?.sketchOk,
        hints: ["오른쪽에서 보면 앞줄, 가운데 줄, 뒷줄 세 줄이 보여요. 앞줄이 왼쪽이에요.", "줄마다 왼쪽·가운데·오른쪽 자리 가운데 가장 높은 층을 찾아요."],
        explain: "앞줄에서 가장 높은 곳은 3층, 가운데 줄은 1층, 뒷줄은 2층이에요. 그래서 옆에서 본 모양은 왼쪽(앞)부터 3칸, 1칸, 2칸이에요.",
      },
    },
    {
      id: "max-count",
      title: "가장 많을 때",
      level: 2,
      question: {
        kind: "numeric",
        prompt:
          "어떤 모양을 위에서 보면 2칸 × 2칸 정사각형이고, 앞에서 보아도 옆에서 보아도 가로 2칸, 2층인 정사각형이에요. 쌓기나무가 **가장 많을 때** 몇 개일까요?",
        figure: {
          anim: "E6FigStackPlan",
          params: {
            plans: [
              { title: "위", rows: [[1, 1], [1, 1]] },
              { title: "앞", rows: [[1, 1], [1, 1]] },
              { title: "옆", rows: [[1, 1], [1, 1]] },
            ],
          },
          alt: "위, 앞, 옆에서 본 모양 세 개예요. 셋 다 2칸씩 2줄인 정사각형으로 똑같이 칠해져 있어요.",
        },
        answer: 8,
        unit: "개",
        hints: ["한 자리에 쌓을 수 있는 높이는 앞 모양과 옆 모양 가운데 낮은 쪽까지예요.", "네 자리 모두 2층까지 쌓을 수 있어요."],
        explain: "네 자리 모두 앞 모양에서도 옆 모양에서도 2층까지 허락돼요. 모두 2층으로 쌓으면 $4 \\times 2 = 8$(개)예요.",
      },
    },
    {
      id: "fewest",
      title: "가장 적게 쌓기",
      level: 3,
      question: {
        kind: "puzzle",
        prompt: "위·앞·옆에서 본 모양이 목표와 같으면서 쌓기나무를 **가장 적게** 쓰도록 만들어 보세요.",
        widget: "StackBlockBuilder",
        params: { target: SQUARE_2 },
        goal: (s) => {
          const m = st(s);
          return !!m && m.allMatch && m.count === 6;
        },
        hints: [
          "1층에는 위 모양대로 4개가 꼭 있어야 해요.",
          "앞의 두 줄과 옆의 두 줄을 모두 2층으로 만드는 데 2층 쌓기나무가 몇 개면 될까요? 서로 다른 줄과 서로 다른 줄에 놓아 보세요.",
        ],
        explain: "1층 4개에 2층은 **대각선**으로 2개만 얹으면 앞에서 본 두 줄, 옆에서 본 두 줄이 모두 2층이 돼요. $4 + 2 = 6$(개)가 가장 적어요.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [{ who: "doyun", mood: "happy", pose: "cheer" }, { who: "harin", mood: "surprised" }],
      lines: [
        { who: "doyun", text: "내가 쓴 쌓기나무는 모두 8개야!" },
        { who: "harin", text: "돌려 보니 탑 뒤에 하나가 숨어 있었어. 보이는 것만 믿었네." },
      ],
    },
    {
      scene: "classroom",
      actors: [{ who: "junho", mood: "neutral" }, { who: "doyun", mood: "happy" }],
      lines: [
        { who: "junho", text: "사진 한 장으로는 뒤쪽을 알 수 없잖아." },
        { who: "doyun", text: "다음엔 위, 앞, 옆에서 본 모양을 함께 보낼게." },
      ],
    },
  ],

  summary: {
    picture: { anim: "E6SolidSamePhoto" },
    line: "위 모양은 자리를, 앞·옆 모양은 줄마다 가장 높은 층을 알려 줘요. 한 방향만 봐서는 개수를 몰라요.",
  },
};

export default lesson;
