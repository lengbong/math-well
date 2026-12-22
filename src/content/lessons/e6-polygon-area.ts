/**
 * 평면도형의 넓이(기초 다지기, 초5 내용 복습).
 * 직사각형에서 출발해 잘라 옮기기(평행사변형), 두 개 붙이기(삼각형·사다리꼴), 바깥 조각 접어 넣기(마름모)로
 * 공식이 어디서 오는지 손으로 확인한다. 위젯: AreaRearranger.
 * 움직이는 그림: E6SlantedBed(도입의 직사각형 꽃밭을 줄마다 옆으로 밀어 평행사변형 꽃밭으로 — 가로 6 m·높이 4 m 그대로라 넓이도 그대로)
 * 문제 그림: E6FigPolygon(도형 하나에 밑변·높이 또는 두 대각선 — 확인 문제 셋과 도전 과제 넷이 params로 나눠 쓴다)
 * 도입의 두 꽃밭(밑변 6 m, 높이 4 m, 평행사변형의 옆변 5 m)은 만화·위젯·그림이 같은 수를 쓴다(위젯은 1 m를 1 cm로 줄인 그림).
 */
import type { Lesson } from "@/content/types";
import type { AreaRearrangerState } from "@/widgets/AreaRearranger";

const area = (s: unknown): AreaRearrangerState | null =>
  s && typeof s === "object" && "shape" in s && "area" in s ? (s as AreaRearrangerState) : null;

const lesson: Lesson = {
  conceptId: "e6-polygon-area",

  hook: {
    title: "기울어진 화단은 더 넓을까?",
    comic: [
      {
        scene: "park",
        narration: "학교 뒤뜰에 만들 꽃밭 두 개",
        actors: [{ who: "minseo", mood: "happy", pose: "point" }, { who: "doyun", mood: "neutral" }],
        prop: { item: "ruler", label: "둘 다 밑변 6 m · 높이 4 m" },
        lines: [
          { who: "minseo", text: "하나는 직사각형, 하나는 그걸 옆으로 민 평행사변형이야." },
          { who: "doyun", text: "비스듬한 쪽은 옆변이 5 m나 되네." },
        ],
      },
      {
        scene: "park",
        actors: [{ who: "junho", mood: "neutral", pose: "point" }, { who: "harin", mood: "neutral" }],
        lines: [
          { who: "junho", text: "옆변이 더 기니까 비스듬한\u00a0게 더\u00a0넓어. $6 \\times 5 = 30$!" },
          { who: "harin", text: "옆으로 밀기만 했는데 넓이가 바뀌어? 난\u00a0똑같을 것 같아." },
        ],
      },
      {
        scene: "park",
        actors: [{ who: "doyun", mood: "thinking", pose: "think" }, { who: "pago", mood: "neutral", pose: "point" }],
        lines: [{ who: "pago", text: "옆변은 길어졌어요. 그럼 꽃을 심을 넓이도 늘어났을까요?" }],
      },
    ],
    md: "아래 그림은 비스듬한 꽃밭의 1 m를 1 cm로 줄여 그린 거예요. 위쪽 꼭짓점을 옆으로 끌어 보고 버튼을 눌러 잘라 옮기며, 넓이가 바뀌는지 짐작해 보세요.",
    widget: { widget: "AreaRearranger", params: { shape: "parallelogram", base: 6, height: 4, offset: 3, showFormula: false, lock: ["base", "height"] } },
  },

  steps: [
    {
      id: "unit-square",
      title: "넓이는 1 cm² 몇 개인가",
      blocks: [
        {
          type: "widget",
          widget: "AreaRearranger",
          params: { shape: "rect", base: 5, height: 3, count: true },
          caption: "칸마다 번호를 붙였어요. 꼭짓점을 끌어 직사각형을 바꿔 보세요. 마지막 번호를 세지 않고 알 수 있을까요?",
        },
        {
          type: "text",
          md: "모눈 한 칸은 한 변이 1 cm인 정사각형이에요. 이 한 칸의 넓이를 **1 cm²**라 쓰고 **1 제곱센티미터**라고 읽어요. **넓이는 이 칸이 몇 개 들어가는지**예요.",
        },
        {
          type: "text",
          md: "가로 5 cm(파란 변)이면 한 줄에 칸이 5개, 세로 3 cm(빨간 변)이면 그런 줄이 3줄이에요. 하나씩 세지 않아도 $5 \\times 3 = 15$, 마지막 칸의 번호와 같아요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "가로 8 cm, 세로 5 cm인 직사각형의 넓이는 몇 cm²일까요?",
            answer: 40,
            unit: "cm²",
            hints: ["한 줄에 1 cm² 정사각형이 몇 개, 몇 줄 들어가는지 생각해 봐요.", "8개씩 5줄이에요."],
            explain: "한 줄에 8개씩 5줄이니 $8 \\times 5 = 40$, 넓이는 40 cm²예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "직사각형과 정사각형",
          md: "(직사각형의 넓이) = (가로) × (세로)\n(정사각형의 넓이) = (한 변) × (한 변)\n넓은 땅은 1 m²(한 변 1 m), 1 km²(한 변 1 km)를 기준으로 재요.",
        },
      ],
    },
    {
      id: "parallelogram",
      title: "평행사변형: 잘라서 옮기기",
      blocks: [
        {
          type: "widget",
          widget: "AreaRearranger",
          params: { shape: "parallelogram", base: 6, height: 4, offset: 2 },
          caption: "'잘라 옮기기' 버튼을 눌러 보세요. 주황색으로 바뀐 조각은 어디로 가나요? 다 옮긴 모양은 무엇인가요?",
        },
        {
          type: "text",
          md: "평행사변형은 칸이 비스듬히 잘려서 세기 어려워요. 그래서 **빨간 점선**을 따라 왼쪽 조각을 잘라 오른쪽 끝으로 옮겼더니 직사각형이 됐어요. 빨간 점선처럼 밑변에서 마주 보는 변까지 **직각으로 잰 거리**를 **높이**라고 해요.",
        },
        {
          type: "text",
          md: "옮긴 직사각형의 **가로는 파란 밑변**, **세로는 빨간 높이**와 같아요. 잘라 옮겼을 뿐이니 넓이는 그대로예요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "밑변이 6 cm, 높이가 4 cm인 평행사변형이 있어요. 위쪽 꼭짓점을 옆으로 밀어 더 비스듬하게 만들면 넓이는 어떻게 될까요?",
            choices: ["넓어져요", "좁아져요", "그대로예요", "알 수 없어요"],
            answer: 2,
            hints: ["위젯에서 꼭짓점을 옆으로 끌어 보세요. 넓이 값이 바뀌나요?", "잘라 옮긴 직사각형의 가로와 세로가 바뀌는지 봐요."],
            explain: "밑변과 높이가 그대로라면 잘라 옮긴 직사각형도 가로 6 cm, 세로 4 cm 그대로예요. 그래서 넓이는 늘 $6 \\times 4 = 24$ cm²예요. 도입의 두 꽃밭은 넓이가 같았던 거예요.",
          },
        },
        {
          type: "anim",
          anim: "E6SlantedBed",
          caption: "도입의 직사각형 꽃밭을 줄마다 옆으로 밀어요. 무엇이 그대로인지 보세요.",
        },
        {
          type: "check",
          key: "parallelogram.see",
          question: {
            kind: "numeric",
            prompt: "이번에는 가로 7 m, 세로 3 m인 직사각형 꽃밭을 줄마다 옆으로 밀어, 옆변이 5 m인 평행사변형 꽃밭을 만들었어요. 넓이는 몇 m²일까요?",
            answer: 21,
            unit: "m²",
            hints: ["줄을 옆으로 밀면 한 줄에 든 칸 수가 바뀌나요?", "한 줄에 7칸씩, 3줄이 그대로 있어요."],
            explain: "옆으로 밀어도 한 줄은 그대로 7칸이고 3줄이에요. $7 \\times 3 = 21$이니 넓이는 21 m²예요. 옆변 5 m는 넓이를 구할 때 쓰지 않아요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "(평행사변형의 넓이) = (밑변) × (높이)",
        },
        {
          type: "callout",
          tone: "warn",
          title: "높이는 옆변이 아니에요",
          md: "높이는 밑변과 **수직으로** 잰 거리예요. 비스듬한 옆변의 길이를 곱하면 넓이가 실제보다 커져요. 옆변은 기울어 있어서 높이보다 길거든요.",
        },
      ],
    },
    {
      id: "triangle",
      title: "삼각형: 똑같은 것 하나 더",
      blocks: [
        {
          type: "widget",
          widget: "AreaRearranger",
          params: { shape: "triangle", base: 6, height: 4, offset: 2 },
          caption: "'하나 더 붙이기' 버튼을 눌러 보세요. 초록 삼각형과 주황 삼각형이 모여 어떤 도형이 되나요?",
        },
        {
          type: "text",
          md: "주황 삼각형은 초록 삼각형과 **똑같은 것**을 거꾸로 돌려 붙인 거예요. 둘이 모이면 파란 밑변과 빨간 높이가 그대로인 **평행사변형**이 돼요. 꼭짓점을 밑변 밖으로 끌어도 늘 평행사변형이에요.",
        },
        {
          type: "text",
          md: "평행사변형은 (밑변) × (높이)로 구할 수 있었어요. 초록 삼각형은 그 평행사변형의 **절반**이에요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "밑변이 10 cm, 높이가 7 cm인 삼각형의 넓이는 몇 cm²일까요?",
            figure: {
              anim: "E6FigPolygon",
              params: { shape: "triangle", base: 10, height: 7, offset: 4 },
              alt: "아래에 밑변이 놓인 삼각형이에요. 밑변에 10 cm, 위쪽 꼭짓점에서 밑변에 수직으로 내린 점선에 7 cm라고 적혀 있어요. 넓이 자리에는 물음표가 있어요.",
            },
            answer: 35,
            unit: "cm²",
            hints: ["똑같은 삼각형 두 개로 만든 평행사변형의 넓이부터 구해 봐요.", "평행사변형은 $10 \\times 7 = 70$ cm²예요. 삼각형은 그중 얼마일까요?"],
            explain: "두 개를 붙인 평행사변형이 $10 \\times 7 = 70$ cm²이고, 삼각형은 그 절반이니 $70 \\div 2 = 35$ cm²예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "(삼각형의 넓이) = (밑변) × (높이) ÷ 2",
        },
        {
          type: "callout",
          tone: "warn",
          title: "높이가 밖에 있을 때",
          md: "꼭짓점이 밑변보다 바깥에 있으면 높이는 삼각형 **밖**에서 재요. 밑변을 늘인 선까지 수직으로 내린 길이가 높이예요. 그래도 공식은 똑같아요.",
        },
      ],
    },
    {
      id: "trapezoid",
      title: "사다리꼴: 두 개 붙여 평행사변형",
      blocks: [
        {
          type: "widget",
          widget: "AreaRearranger",
          params: { shape: "trapezoid", base: 5, top: 3, height: 4, offset: 1 },
          caption: "삼각형 때처럼 '하나 더 붙이기'를 눌러 보세요. 생긴 평행사변형의 밑변은 어느 길이와 어느 길이를 이은 것일까요?",
        },
        {
          type: "text",
          md: "사다리꼴은 마주 보는 한 쌍의 변이 평행한 사각형이에요. 평행한 두 변 가운데 위의 변(보라)을 **윗변**, 아래의 변(파랑)을 **아랫변**이라고 해요.",
        },
        {
          type: "text",
          md: "똑같은 주황 사다리꼴을 거꾸로 붙이면 파란 아랫변 옆에 주황 사다리꼴의 윗변이 이어져요. 그래서 평행사변형의 밑변은 **윗변 + 아랫변**, 높이는 빨간 높이 그대로예요. 사다리꼴은 그 절반이에요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "윗변이 4 cm, 아랫변이 8 cm, 높이가 5 cm인 사다리꼴의 넓이는 몇 cm²일까요?",
            figure: {
              anim: "E6FigPolygon",
              params: { shape: "trapezoid", top: 4, base: 8, height: 5, offset: 1.5 },
              alt: "위와 아래의 변이 평행한 사다리꼴이에요. 윗변에 4 cm, 아랫변에 8 cm라고 적혀 있고, 두 변 사이에 수직으로 그은 점선에 5 cm라고 적혀 있어요. 넓이 자리에는 물음표가 있어요.",
            },
            answer: 30,
            unit: "cm²",
            hints: ["두 개 붙인 평행사변형의 밑변은 $4 + 8$이에요.", "평행사변형의 넓이를 구한 뒤 절반으로 나눠요."],
            explain: "두 개 붙인 평행사변형은 밑변 $4 + 8 = 12$ cm, 높이 5 cm라서 $12 \\times 5 = 60$ cm²예요. 사다리꼴은 그 절반인 30 cm²예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "(사다리꼴의 넓이) = ((윗변) + (아랫변)) × (높이) ÷ 2",
        },
      ],
    },
    {
      id: "rhombus",
      title: "마름모: 바깥 조각 접어 넣기",
      blocks: [
        {
          type: "widget",
          widget: "AreaRearranger",
          params: { shape: "rhombus", base: 6, height: 4 },
          caption: "버튼을 눌러 바깥의 주황 조각 네 개를 접어 넣어 보세요. 마름모는 감싼 직사각형의 얼마만큼일까요?",
        },
        {
          type: "text",
          md: "마름모는 네 변의 길이가 모두 같은 사각형이에요. 마주 보는 꼭짓점을 이은 선분을 **대각선**이라고 해요. 파란 대각선과 빨간 대각선은 서로 직각으로 만나요. 마름모를 꼭 맞게 감싼 직사각형의 가로는 **파란 대각선**, 세로는 **빨간 대각선**과 길이가 같아요.",
        },
        {
          type: "text",
          md: "주황 조각 네 개를 안으로 접어 넣으면 마름모를 빈틈없이 꼭 덮어요. 마름모와 바깥 조각의 넓이가 같으니, 마름모는 직사각형의 **절반**이에요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "두 대각선의 길이가 8 cm와 6 cm인 마름모의 넓이는 몇 cm²일까요?",
            figure: {
              anim: "E6FigPolygon",
              params: { shape: "rhombus", base: 8, height: 6 },
              alt: "대각선 두 개가 가로와 세로로 그어진 마름모예요. 가로 대각선은 8 cm, 세로 대각선은 6 cm이고, 두 대각선이 만나는 곳에 직각 표시가 있어요. 넓이 자리에는 물음표가 있어요.",
            },
            answer: 24,
            unit: "cm²",
            hints: ["마름모를 감싼 직사각형의 가로와 세로는 얼마인가요?", "직사각형은 $8 \\times 6$ cm²이고, 마름모는 그 절반이에요."],
            explain: "감싼 직사각형이 $8 \\times 6 = 48$ cm²이고, 마름모는 그 절반이니 $48 \\div 2 = 24$ cm²예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "넓이 공식 한눈에",
          md: "(마름모의 넓이) = (한 대각선) × (다른 대각선) ÷ 2\n모든 공식은 **직사각형으로 바꾸기**에서 나왔어요. 잘라 옮기거나, 두 개를 붙이거나, 감싼 직사각형의 절반을 보거나요. 공식이 기억나지 않으면 이 방법으로 다시 만들면 돼요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-square-unit",
      question: "넓이 단위에는 왜 '제곱'이 붙어요?",
      answer: [
        {
          type: "text",
          md: "1 cm²는 가로 1 cm, 세로 1 cm인 정사각형의 넓이예요. 길이 단위 cm를 **두 번 곱한** 셈이라 cm 오른쪽 위에 작은 2를 붙이고 '제곱'이라고 읽어요. 넓이는 길이에 길이를 곱해서 나오니까요.",
        },
      ],
      children: [
        {
          id: "why-square-shape",
          question: "왜 하필 정사각형으로 재요?",
          answer: [
            {
              type: "text",
              md: "정사각형은 바닥에 **빈틈없이, 겹치지 않게** 줄 맞춰 깔 수 있어요. 그래서 가로로 몇 개, 세로로 몇 줄인지만 알면 곱셈으로 바로 셀 수 있어요. 원 모양 단위로는 사이에 틈이 생겨서 셀 수가 없어요.",
            },
          ],
          children: [
            {
              id: "why-m2-cm2",
              question: "1 m²는 1 cm²의 몇 배예요?",
              answer: [
                {
                  type: "text",
                  md: "1 m = 100 cm이니 1 m²는 가로 100 cm, 세로 100 cm인 정사각형이에요. 1 cm²가 한 줄에 100개씩 100줄 들어가니 $100 \\times 100 = 10000$배예요. 길이는 100배인데 넓이는 10000배라는 점이 재미있죠.",
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: "why-not-slant",
      question: "평행사변형은 왜 비스듬한 옆변을 곱하지 않아요?",
      answer: [
        {
          type: "text",
          md: "잘라 옮겨 만든 직사각형의 세로가 **높이**였기 때문이에요. 옆변은 비스듬히 누워 있어서 높이보다 길어요. 옆변을 곱하면 실제로는 없는 넓이까지 더하는 셈이에요.",
        },
        {
          type: "widget",
          widget: "AreaRearranger",
          params: { shape: "parallelogram", base: 4, height: 3, offset: 4, lock: ["base", "height"] },
          caption: "밑변과 높이를 고정했어요. 꼭짓점을 끌면 옆변은 길어지는데 넓이는 어떻게 되나요?",
        },
      ],
      children: [
        {
          id: "why-perimeter-area",
          question: "그럼 비스듬할수록 둘레는 길어져요?",
          answer: [
            {
              type: "text",
              md: "네. 옆변이 길어지니 둘레는 길어지는데 넓이는 그대로예요. **둘레와 넓이는 다른 양**이라서 함께 커지거나 작아지지 않아요.",
            },
          ],
          children: [
            {
              id: "why-same-perimeter",
              question: "둘레가 같으면 넓이도 같아요?",
              answer: [
                {
                  type: "text",
                  md: "아니에요. 가로 6 cm, 세로 1 cm인 직사각형과 가로 4 cm, 세로 3 cm인 직사각형은 둘레가 둘 다 14 cm예요. 그런데 넓이는 6 cm²와 12 cm²로 두 배나 차이 나요. 둘레가 같아도 정사각형에 가까울수록 넓어요.",
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: "why-half",
      question: "삼각형은 왜 ÷ 2를 해요?",
      answer: [
        {
          type: "text",
          md: "똑같은 삼각형 두 개를 붙이면 밑변과 높이가 같은 평행사변형이 되기 때문이에요. (밑변) × (높이)는 삼각형 **두 개**의 넓이라서, 한 개는 2로 나눠요.",
        },
      ],
      children: [
        {
          id: "why-any-triangle",
          question: "어떤 삼각형이든 두 개로 평행사변형이 돼요?",
          answer: [
            {
              type: "text",
              md: "네. 한 변의 가운데를 중심으로 삼각형을 반 바퀴(180°) 돌린 것을 붙이면, 마주 보는 변끼리 길이가 같고 평행한 사각형이 생겨요. 그게 평행사변형이에요. 위젯에서 꼭짓점을 아무 데나 옮겨도 늘 평행사변형이 되는 걸 볼 수 있어요.",
            },
          ],
          children: [
            {
              id: "why-right-triangle",
              question: "직각삼각형이면 더 쉬워요?",
              answer: [
                {
                  type: "text",
                  md: "직각삼각형 두 개를 붙이면 바로 **직사각형**이 돼요. 직각을 낀 두 변이 가로와 세로가 되니, 넓이는 (가로) × (세로) ÷ 2예요. 공식은 다른 삼각형과 똑같아요.",
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: "why-trapezoid-add",
      question: "사다리꼴 공식은 왜 윗변과 아랫변을 더해요?",
      answer: [
        {
          type: "text",
          md: "똑같은 사다리꼴을 거꾸로 붙이면, 한 사다리꼴의 아랫변 옆에 다른 사다리꼴의 윗변이 이어져요. 그래서 평행사변형의 밑변이 **윗변 + 아랫변**이 돼요.",
        },
      ],
      children: [
        {
          id: "why-trapezoid-other",
          question: "다른 방법으로도 구할 수 있어요?",
          answer: [
            {
              type: "text",
              md: "대각선을 하나 그어 삼각형 두 개로 나눠 보세요. 한 삼각형은 밑변이 윗변, 다른 삼각형은 밑변이 아랫변이고 높이는 둘 다 사다리꼴의 높이예요.",
            },
            { type: "math", tex: "\\begin{aligned} &(\\text{윗변}) \\times (\\text{높이}) \\div 2 \\\\ &+ (\\text{아랫변}) \\times (\\text{높이}) \\div 2 \\end{aligned}" },
            {
              type: "text",
              md: "이것을 묶으면 ((윗변) + (아랫변)) × (높이) ÷ 2로 같은 공식이 나와요. 길은 달라도 도착하는 곳은 같아요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-where-area",
      question: "넓이 공식은 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "방 바닥에 깔 타일이 몇 장 필요한지, 벽을 칠할 페인트가 얼마나 드는지, 밭이나 집이 얼마나 넓은지 잴 때 써요. 집의 넓이를 '84 m²'처럼 말하는 것도 1 m² 칸이 몇 개 들어가는지예요.",
        },
      ],
      children: [
        {
          id: "why-odd-shape",
          question: "모양이 삐뚤빼뚤한 땅은 어떻게 재요?",
          answer: [
            {
              type: "text",
              md: "선을 그어 삼각형과 사각형 여러 개로 **나눠요**. 조각마다 이 레슨의 공식으로 넓이를 구한 뒤 모두 더하면 돼요. 6학년에 배우는 원의 넓이도 원을 잘게 잘라 직사각형에 가깝게 늘어놓는, 같은 생각으로 구해요.",
            },
          ],
        },
      ],
    },
  ],

  challenges: [
    {
      id: "pg-area",
      title: "평행사변형 넓이",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "밑변이 9 cm, 높이가 4 cm인 평행사변형의 넓이는 몇 cm²일까요?",
        figure: {
          anim: "E6FigPolygon",
          params: { shape: "parallelogram", base: 9, height: 4, offset: 2 },
          alt: "오른쪽으로 기울어진 평행사변형이에요. 밑변에 9 cm, 밑변과 윗변 사이에 수직으로 그은 점선에 4 cm라고 적혀 있어요. 넓이 자리에는 물음표가 있어요.",
        },
        answer: 36,
        unit: "cm²",
        hints: ["(평행사변형의 넓이) = (밑변) × (높이)"],
        explain: "$9 \\times 4 = 36$이니 36 cm²예요.",
      },
    },
    {
      id: "tri-area",
      title: "삼각형 넓이",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "밑변이 8 cm, 높이가 5 cm인 삼각형의 넓이는 몇 cm²일까요?",
        figure: {
          anim: "E6FigPolygon",
          params: { shape: "triangle", base: 8, height: 5, offset: 5.5 },
          alt: "위쪽 꼭짓점이 오른쪽으로 치우친 삼각형이에요. 밑변에 8 cm, 위쪽 꼭짓점에서 밑변에 수직으로 내린 점선에 5 cm라고 적혀 있어요. 넓이 자리에는 물음표가 있어요.",
        },
        answer: 20,
        unit: "cm²",
        hints: ["두 개 붙인 평행사변형의 넓이를 먼저 생각해 봐요."],
        explain: "$8 \\times 5 \\div 2 = 20$이니 20 cm²예요.",
      },
    },
    {
      id: "make-triangle-15",
      title: "넓이 15 cm² 삼각형 만들기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "밑변은 6 cm로 고정되어 있어요. 꼭짓점을 끌어 넓이가 **15 cm²**인 삼각형을 만들어 보세요.",
        widget: "AreaRearranger",
        params: { shape: "triangle", base: 6, height: 2, offset: 2, showFormula: false, lock: ["base", "cut"] },
        goal: (s) => {
          const a = area(s);
          return !!a && a.shape === "triangle" && a.base === 6 && a.area === 15;
        },
        hints: ["넓이가 15 cm²이면 똑같은 삼각형 두 개를 붙인 평행사변형은 몇 cm²일까요?", "평행사변형이 30 cm²이고 밑변이 6 cm이면 높이는 얼마일까요?"],
        explain: "삼각형 두 개를 붙인 평행사변형은 $15 \\times 2 = 30$ cm²예요. 밑변이 6 cm이니 높이는 $30 \\div 6 = 5$ cm예요. 꼭짓점을 좌우로 옮겨도 높이만 5 cm이면 넓이는 늘 15 cm²예요.",
      },
    },
    {
      id: "trap-area",
      title: "사다리꼴 넓이",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "윗변이 5 cm, 아랫변이 9 cm, 높이가 6 cm인 사다리꼴의 넓이는 몇 cm²일까요?",
        figure: {
          anim: "E6FigPolygon",
          params: { shape: "trapezoid", top: 5, base: 9, height: 6, offset: 3 },
          alt: "위와 아래의 변이 평행한 사다리꼴이에요. 윗변에 5 cm, 아랫변에 9 cm라고 적혀 있고, 두 변 사이에 수직으로 그은 점선에 6 cm라고 적혀 있어요. 넓이 자리에는 물음표가 있어요.",
        },
        answer: 42,
        unit: "cm²",
        hints: ["똑같은 사다리꼴 두 개를 붙인 평행사변형의 밑변은 얼마일까요?", "$(5 + 9) \\times 6$을 구한 뒤 절반으로 나눠요."],
        explain: "$(5 + 9) \\times 6 \\div 2 = 14 \\times 6 \\div 2 = 42$이니 42 cm²예요.",
      },
    },
    {
      id: "rhombus-diag",
      title: "숨은 대각선",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "넓이가 35 cm²인 마름모의 한 대각선이 10 cm예요. 다른 대각선은 몇 cm일까요?",
        figure: {
          anim: "E6FigPolygon",
          params: { shape: "rhombus", base: 10, height: 7, area: 35 },
          alt: "대각선 두 개가 가로와 세로로 그어진 마름모예요. 넓이는 35 cm², 가로 대각선은 10 cm라고 적혀 있고, 세로 대각선에는 물음표가 있어요. 두 대각선이 만나는 곳에 직각 표시가 있어요.",
        },
        answer: 7,
        unit: "cm",
        hints: ["마름모를 감싼 직사각형의 넓이는 마름모 넓이의 몇 배인가요?", "감싼 직사각형은 70 cm²이고, 한 변이 10 cm예요."],
        explain: "마름모를 감싼 직사각형은 마름모의 두 배인 $35 \\times 2 = 70$ cm²예요. 가로가 10 cm이니 세로, 곧 다른 대각선은 $70 \\div 10 = 7$ cm예요.",
      },
    },
    {
      id: "make-trapezoid-20",
      title: "넓이 20 cm² 사다리꼴 만들기",
      level: 3,
      question: {
        kind: "puzzle",
        prompt: "높이는 4 cm로 고정되어 있어요. 윗변과 아랫변의 끝을 끌어 넓이가 **20 cm²**인 사다리꼴을 만들어 보세요.",
        widget: "AreaRearranger",
        params: { shape: "trapezoid", base: 3, top: 2, height: 4, offset: 1, showFormula: false, lock: ["height", "cut"] },
        goal: (s) => {
          const a = area(s);
          return !!a && a.shape === "trapezoid" && a.height === 4 && a.area === 20;
        },
        hints: ["넓이가 20 cm²이면 두 개 붙인 평행사변형은 몇 cm²일까요?", "평행사변형의 밑변(윗변 + 아랫변)이 몇 cm가 되어야 할까요?"],
        explain: "두 개 붙인 평행사변형은 40 cm²이고 높이가 4 cm이니, 밑변인 (윗변 + 아랫변)은 $40 \\div 4 = 10$ cm여야 해요. 윗변 3 cm·아랫변 7 cm, 윗변 4 cm·아랫변 6 cm처럼 합이 10 cm이면 모두 정답이에요.",
      },
    },
  ],

  outro: [
    {
      scene: "park",
      actors: [{ who: "harin", mood: "happy", pose: "point" }, { who: "junho", mood: "surprised" }],
      lines: [
        { who: "harin", text: "줄마다 옆으로 밀어도 한\u00a0줄은 그대로 6칸, 4줄이야." },
        { who: "junho", text: "둘 다 24 m²네! 난 높이 대신 옆변을 곱했구나." },
      ],
    },
    {
      scene: "park",
      actors: [{ who: "doyun", mood: "happy", pose: "cheer" }, { who: "minseo", mood: "happy" }],
      lines: [
        { who: "doyun", text: "그럼 꽃도 양쪽에 똑같이 심자!" },
        { who: "minseo", text: "평행사변형의 넓이는 밑변과 높이가 정하는 거였어." },
      ],
    },
  ],

  summary: {
    picture: { anim: "E6SlantedBed" },
    tex: "\\begin{gathered} (\\text{평행사변형의 넓이}) \\\\ = (\\text{밑변}) \\times (\\text{높이}) \\end{gathered}",
    line: "비스듬해도 밑변과 높이가 같으면 넓이는 같아요. 삼각형·사다리꼴은 두 개 붙인 평행사변형의 절반이에요.",
  },
};

export default lesson;
