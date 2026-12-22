/**
 * 직육면체의 부피(초6). 레슨 내내 한 그림: "부피 = 상자에 1 cm³ 쌓기나무가 몇 개 들어가나".
 * 위젯: CubeVolumeBuilder(상자에 쌓기나무를 하나·한 줄·한 층씩 채우기),
 * E6VolCircleScaleUp(한 모서리를 k칸으로 나누면 길이 k, 넓이 k×k, 부피 k×k×k).
 * 움직이는 그림 E6CuboidVolumeCount(formula): 도입의 상자 가를 4개씩 3줄 2층으로 채워 '길이가 곧 개수'를 보인다.
 * 정지 그림 E6FigCuboid: 도입 1컷의 상자 가·나(같은 눈금)와 문제 그림(치수가 적힌 겨냥도).
 */
import type { Lesson } from "@/content/types";
import type { CubeVolumeState } from "@/widgets/CubeVolumeBuilder";

const box = (s: unknown): CubeVolumeState | null => (s && typeof s === "object" && "count" in s && "full" in s ? (s as CubeVolumeState) : null);

const lesson: Lesson = {
  conceptId: "e6-cuboid-volume",

  hook: {
    title: "어느 상자에 더 많이 들어갈까?",
    comic: [
      {
        scene: "home",
        narration: "이삿짐을 싸는 날",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }],
        prop: { anim: "E6FigCuboid", params: { boxes: [{ w: 4, d: 3, h: 2, name: "가" }, { w: 3, d: 3, h: 3, name: "나" }] } },
        lines: [{ who: "doyun", text: "쌓기나무를 한 상자에 다 담을\u00a0거야. 많이 들어가는 걸로 골라 줘!" }],
      },
      {
        scene: "home",
        actors: [{ who: "minseo", mood: "neutral" }],
        prop: { item: "ruler" },
        lines: [{ who: "minseo", text: "재 보니 상자 가는 가로 4, 세로 3, 높이 2\u00a0cm, 상자 나는 셋 다 3\u00a0cm야." }],
      },
      {
        scene: "home",
        actors: [{ who: "minseo", mood: "happy" }, { who: "junho", mood: "thinking", pose: "think" }],
        lines: [
          { who: "minseo", text: "꼼꼼히 더했어. ${4+3+2=9}$, ${3+3+3=9}$. 둘이 똑같네." },
          { who: "junho", text: "진짜? 상자\u00a0나가 더 커 보이는데?" },
        ],
      },
      {
        scene: "home",
        actors: [{ who: "doyun", mood: "thinking" }, { who: "pago", mood: "neutral", pose: "peek" }],
        lines: [{ who: "doyun", text: "직접 채워 보면 알겠지. 쌓기나무가 상자마다 몇\u00a0개씩 들어갈까?" }],
      },
    ],
    md: "아래는 상자 가예요. '한\u00a0줄\u00a0넣기', '한\u00a0층\u00a0넣기'로 채워 세어 본 뒤, 가로·세로·높이를 모두 3\u00a0cm로 바꿔 상자 나도 채워 보세요.",
    widget: { widget: "CubeVolumeBuilder", params: { a: 4, b: 3, c: 2, tools: ["row", "layer"] } },
  },

  steps: [
    {
      id: "compare-volume",
      title: "부피를 견주려면",
      blocks: [
        {
          type: "text",
          md: "상자 두 개를 맞대어 보면 한쪽은 가로가 길고, 다른 쪽은 높이가 높아서 어느 쪽이 큰지 알기 어려워요. 그럴 때는 **똑같은 크기의 쌓기나무**를 넣어 몇 개 들어가는지 세어 보면 돼요.",
        },
        {
          type: "widget",
          widget: "CubeVolumeBuilder",
          params: { a: 3, b: 3, c: 3, tools: ["one"], formula: false },
          caption: "바닥을 눌러 쌓기나무를 하나씩 넣어 보세요. 이 상자에는 몇 개가 들어갈까요?",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "상자 가에는 쌓기나무가 24개, 상자 나에는 27개 들어가요. 어느 상자가 더 클까요?",
            choices: ["상자 가", "상자 나", "같아요", "알 수 없어요"],
            answer: 1,
            hints: ["같은 크기의 쌓기나무로 셌으니 개수가 많을수록 차지하는 공간이 커요."],
            explain: "같은 크기의 쌓기나무로 셌으니 개수로 비교할 수 있어요. 27개가 들어가는 **상자 나**가 쌓기나무 3개만큼 더 커요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "상자 같은 입체도형이 공간에서 차지하는 크기를 **부피**라고 해요. 부피는 '똑같은 쌓기나무가 몇 개 들어가는가'로 견줄 수 있어요. 많이 들어갈수록 부피가 커요.",
        },
      ],
    },
    {
      id: "unit-cm3",
      title: "1 cm³: 부피의 단위",
      blocks: [
        {
          type: "text",
          md: "사람마다 다른 크기의 쌓기나무로 세면 개수가 달라져요. 그래서 약속을 정했어요. 한 모서리의 길이가 **1 cm**인 정육면체의 부피를 **1 cm³**라 쓰고 **1 세제곱센티미터**라고 읽어요.",
        },
        {
          type: "widget",
          widget: "CubeVolumeBuilder",
          params: { a: 2, b: 2, c: 2, lock: true, tools: ["one", "layer"] },
          caption: "한 모서리가 2 cm인 정육면체에는 1 cm³ 쌓기나무가 몇 개 들어가나요? 2개일까요?",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "한 모서리가 2 cm인 정육면체의 부피는 몇 cm³일까요?",
            answer: 8,
            unit: "cm³",
            hints: ["한 층에 쌓기나무가 몇 개 들어가는지 먼저 세어 보세요.", "한 층에 $2 \\times 2$개, 그런 층이 몇 개인가요?"],
            explain: "한 층에 $2 \\times 2 = 4$개, 2층이니 $4 \\times 2 = 8$개예요. 부피는 **8 cm³**예요. 모서리가 2배가 되면 부피는 2배가 아니라 8배가 돼요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "cm³의 작은 3은 '길이를 세 번 곱한 단위'라는 뜻이에요. 넓이의 단위 cm²(가로 × 세로)와 헷갈리지 않게 써요.",
        },
      ],
    },
    {
      id: "layers",
      title: "한 줄, 한 층, 그리고 층 수",
      blocks: [
        {
          type: "text",
          md: "하나씩 세면 오래 걸려요. '한 줄 넣기'와 '한 층 넣기'로 채워 보세요. 층마다 색이 달라서 몇 층인지 잘 보여요.",
        },
        {
          type: "widget",
          widget: "CubeVolumeBuilder",
          params: { a: 5, b: 3, c: 4, tools: ["one", "row", "layer"] },
          caption: "한 줄에 몇 개, 한 층에 몇 줄, 모두 몇 층인가요?",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "가로 5 cm, 세로 3 cm, 높이 4 cm인 상자에 1 cm³ 쌓기나무를 가득 채우면 몇 개가 들어갈까요?",
            answer: 60,
            unit: "개",
            hints: ["한 층에 들어가는 개수는 가로 × 세로예요.", "한 층에 15개, 그런 층이 높이만큼 있어요."],
            explain: "한 줄에 5개씩 3줄이니 한 층은 $5 \\times 3 = 15$개, 4층이니 $15 \\times 4 = 60$(개)예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "쌓기나무의 수 = (한 층의 개수) × (층 수) = (가로 × 세로) × 높이",
        },
      ],
    },
    {
      id: "formula",
      title: "가로 × 세로 × 높이",
      blocks: [
        {
          type: "widget",
          widget: "CubeVolumeBuilder",
          params: { a: 4, b: 2, c: 3, tools: ["layer", "all"] },
          caption: "가로, 세로, 높이를 바꾸고 '가득 넣기'를 눌러 보세요. 쌓기나무 수가 세 길이의 곱과 늘 같나요?",
        },
        {
          type: "anim",
          anim: "E6CuboidVolumeCount",
          caption: "도입의 상자 가를 1\u00a0cm 쌓기나무로 채워요. 가로, 세로, 높이의 길이와 들어가는 개수를 견주어 보세요.",
        },
        {
          type: "check",
          key: "formula.see",
          question: {
            kind: "choice",
            prompt: "그림의 상자에서 **가로만** 4 cm에서 5 cm로 늘리면, 쌓기나무는 몇 개 더 들어갈까요?",
            choices: ["1개", "3개", "6개", "12개"],
            answer: 2,
            hints: ["가로가 1 cm 길어지면 한 줄에 몇 개가 더 놓일까요?", "그런 줄이 한 층에 3줄, 모두 2층 있어요."],
            explain: "줄마다 1개씩 더 놓여요. 줄은 한 층에 3줄씩 2층이니 $3 \\times 2 = 6$(줄), 그래서 6개가 더 들어가요. 새 상자에는 $5 \\times 3 \\times 2 = 30$(개)가 들어가요.",
          },
        },
        {
          type: "text",
          md: "1 cm 쌓기나무는 가로 1 cm마다 한 칸씩 놓여요. 그래서 **가로의 길이 = 한 줄의 개수**, **세로의 길이 = 줄 수**, **높이 = 층 수**예요. 쌓기나무를 하나하나 세지 않고 길이만 곱해도 부피가 나와요. 정육면체는 세 길이가 모두 같으니 (한 모서리) × (한 모서리) × (한 모서리)예요.",
        },
        { type: "math", tex: "\\begin{gathered} (\\text{직육면체의 부피}) \\\\ = (\\text{가로}) \\times (\\text{세로}) \\times (\\text{높이}) \\end{gathered}" },
        {
          type: "check",
          key: "formula.3",
          question: {
            kind: "puzzle",
            prompt: "**높이가 2 cm**이고 부피가 **24 cm³**인 상자를 만들고, 쌓기나무로 가득 채워 보세요.",
            widget: "CubeVolumeBuilder",
            params: { a: 2, b: 2, c: 2, tools: ["row", "layer"] },
            goal: (s) => {
              const m = box(s);
              return !!m && m.c === 2 && m.a * m.b * m.c === 24 && m.full;
            },
            hints: ["높이가 2 cm이면 한 층에 몇 개가 들어가야 할까요?", "한 층에 $24 \\div 2 = 12$개. 가로 × 세로가 12인 길이를 찾아요."],
            explain:
              "높이가 2이면 한 층에 $24 \\div 2 = 12$개가 들어가야 해요. 가로 × 세로 = 12이니 $4 \\times 3$, $6 \\times 2$, $3 \\times 4$, $2 \\times 6$ 모두 돼요. 모양은 달라도 부피는 같아요.",
          },
        },
        {
          type: "callout",
          tone: "story",
          md: "어항에 물이 얼마나 들어가는지, 이삿짐이 트럭에 다 실릴지 미리 알고 싶을 때 가로, 세로, 높이만 재면 돼요.",
        },
      ],
    },
    {
      id: "big-unit",
      title: "큰 부피는 1 m³",
      blocks: [
        {
          type: "widget",
          widget: "E6VolCircleScaleUp",
          params: { k: 2, max: 10 },
          caption: "한 모서리를 2칸, 3칸, 10칸으로 나눠 보세요. 주황 선분, 파란 정사각형, 초록 정육면체의 칸 수는 각각 어떻게 늘어나나요?",
        },
        {
          type: "text",
          md: "방이나 수영장처럼 큰 부피는 한 모서리가 **1 m**인 정육면체를 단위로 써요. 이 부피를 **1 m³**라 쓰고 **1 세제곱미터**라고 읽어요.\n\n1 m = 100 cm이니, 위 그림에서 한 모서리를 **100칸**으로 나눈 것과 같아요. 주황 선분은 100칸, 파란 정사각형은 $100 \\times 100$칸, 초록 정육면체에는 1 cm³ 쌓기나무가 가로로 100개, 세로로 100줄, 100층 들어가요.",
        },
        { type: "math", tex: "\\begin{gathered} 1\\,\\text{m}^3 = 100 \\times 100 \\times 100\\,\\text{cm}^3 \\\\ = 1000000\\,\\text{cm}^3 \\end{gathered}" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "가로 3 m, 세로 2 m, 높이 2 m인 창고의 부피는 몇 m³일까요?",
            answer: 12,
            unit: "m³",
            hints: ["단위가 모두 m이니 그대로 곱하면 m³가 돼요."],
            explain: "$3 \\times 2 \\times 2 = 12$이니 **12 m³**예요. cm³로 바꾸면 12000000 cm³나 돼요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "1 m³는 100 cm³가 아니에요! 1 m = 100 cm라서 **가로, 세로, 높이 세 방향 모두** 100배가 되니 $100 \\times 100 \\times 100 = 1000000$배예요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-multiply",
      question: "왜 가로, 세로, 높이를 곱하면 쌓기나무 개수가 나와요?",
      answer: [
        {
          type: "text",
          md: "가로가 5 cm면 한 줄에 1 cm 쌓기나무가 5개 들어가요. 세로가 3 cm면 그런 줄이 3줄이니 한 층은 $5 \\times 3$개. 높이가 4 cm면 그런 층이 4층이니 $5 \\times 3 \\times 4$개예요. 곱셈은 '같은 묶음이 여러 개'를 세는 방법이라서 곱하면 돼요.",
        },
      ],
      children: [
        {
          id: "why-same-as-area",
          question: "넓이 구할 때랑 비슷하지 않아요?",
          answer: [
            {
              type: "text",
              md: "맞아요. 직사각형의 넓이 = 가로 × 세로는 1 cm² 정사각형이 몇 개 깔리는지 센 것이었어요. 부피는 그 한 층을 **높이만큼 쌓은 것**이에요. 그래서 (밑면의 넓이) × (높이)로 생각해도 돼요.",
            },
          ],
          leadsTo: "e6-polygon-area",
        },
      ],
    },
    {
      id: "why-order",
      question: "어느 길이부터 곱해도 돼요?",
      answer: [
        {
          type: "text",
          md: "네. 상자를 눕혀도 차지하는 공간은 그대로예요. $4 \\times 3 \\times 2$와 $2 \\times 3 \\times 4$는 모두 24예요. 곱셈은 순서를 바꾸어 곱해도 결과가 같아요.",
        },
      ],
      children: [
        {
          id: "why-same-volume-shapes",
          question: "부피가 같은데 모양이 다를 수 있어요?",
          answer: [
            {
              type: "text",
              md: "그럼요. 24 cm³는 $4 \\times 3 \\times 2$ 상자도, $6 \\times 2 \\times 2$ 상자도, $2 \\times 2 \\times 6$ 상자도 돼요. 쌓기나무 24개를 어떻게 쌓느냐의 차이일 뿐 개수는 같아요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-million",
      question: "왜 1 m³는 1000000 cm³나 돼요?",
      answer: [
        {
          type: "text",
          md: "길이는 한 방향만 재요: 1 m = 100 cm. 넓이는 두 방향이라 1 m² = $100 \\times 100$ cm² = 10000 cm². 부피는 세 방향이라 한 번 더 100을 곱해서 1000000 cm³예요.",
        },
      ],
      children: [
        {
          id: "why-small-3",
          question: "단위에 붙은 작은 2, 3은 무슨 뜻이에요?",
          answer: [
            {
              type: "text",
              md: "cm²는 cm × cm, cm³는 cm × cm × cm를 줄여 쓴 거예요. 곱한 방향의 수를 적어 둔 표시라서, 단위만 보고도 길이(1방향)인지 넓이(2방향)인지 부피(3방향)인지 알 수 있어요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-water",
      question: "울퉁불퉁한 돌멩이의 부피는 어떻게 재요?",
      answer: [
        {
          type: "text",
          md: "물이 담긴 직육면체 그릇에 돌을 넣으면 물의 높이가 올라가요. 올라간 물의 부피가 바로 돌의 부피예요. 올라간 물은 직육면체 모양이니 (그릇의 가로) × (세로) × (올라간 높이)로 구하면 돼요.",
        },
        {
          type: "callout",
          tone: "history",
          md: "고대 그리스의 아르키메데스가 목욕탕에서 물이 넘치는 것을 보고 왕관의 부피를 재는 방법을 떠올렸다는 이야기가 전해 와요. 정말 그랬는지는 확실하지 않지만, 물로 부피를 재는 생각은 지금도 쓰여요.",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "vol-432",
      title: "상자의 부피",
      level: 1,
      question: {
        kind: "numeric",
        // 도입·마무리의 상자 가(4, 3, 2 → 24)와 다른 상자
        prompt: "가로 7 cm, 세로 3 cm, 높이 2 cm인 직육면체의 부피는 몇 cm³일까요?",
        figure: {
          anim: "E6FigCuboid",
          params: { w: 7, d: 3, h: 2, labels: { w: "7 cm", d: "3 cm", h: "2 cm" } },
          alt: "직육면체의 겨냥도예요. 가로 7 cm, 세로 3 cm, 높이 2 cm가 모서리 하나씩에 적혀 있고, 보이지 않는 모서리는 점선이에요.",
        },
        answer: 42,
        unit: "cm³",
        hints: ["가로 × 세로 × 높이"],
        explain: "$7 \\times 3 \\times 2 = 42$이니 **42 cm³**예요.",
      },
    },
    {
      id: "vol-cube5",
      title: "정육면체의 부피",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "한 모서리가 5 cm인 정육면체의 부피는 몇 cm³일까요?",
        answer: 125,
        unit: "cm³",
        hints: ["정육면체는 가로, 세로, 높이가 모두 같아요."],
        explain: "$5 \\times 5 \\times 5 = 125$이니 **125 cm³**예요.",
      },
    },
    {
      id: "fit-height",
      title: "꼭 맞는 높이",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "가로 3 cm, 세로 4 cm인 상자에 1 cm³ 쌓기나무 **36개**가 빈틈없이 꼭 맞게 들어가도록 높이를 정하고, 가득 채워 보세요.",
        widget: "CubeVolumeBuilder",
        params: { a: 3, b: 4, c: 1, lock: ["a", "b"], tools: ["row", "layer"] },
        goal: (s) => {
          const m = box(s);
          return !!m && m.a === 3 && m.b === 4 && m.c === 3 && m.full;
        },
        hints: ["한 층에 몇 개가 들어가나요?", "한 층에 12개. 36개가 되려면 몇 층이 필요할까요?"],
        explain: "한 층에 $3 \\times 4 = 12$개가 들어가요. $36 \\div 12 = 3$이니 높이는 **3 cm**예요.",
      },
    },
    {
      id: "missing-length",
      title: "모르는 길이 찾기",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "부피가 60 cm³인 직육면체의 가로가 5 cm, 세로가 4 cm예요. 높이는 몇 cm일까요?",
        figure: {
          anim: "E6FigCuboid",
          params: { w: 5, d: 4, h: 3, labels: { w: "5 cm", d: "4 cm", h: "?" }, note: "부피 60 cm³" },
          alt: "직육면체의 겨냥도예요. 가로 5 cm와 세로 4 cm가 적혀 있고 높이에는 물음표가 있어요. 아래에 부피 60 cm³가 적혀 있어요.",
        },
        answer: 3,
        unit: "cm",
        hints: ["한 층(가로 × 세로)에 쌓기나무가 몇 개 들어가는지 먼저 구해요.", "60개를 한 층의 개수로 나누면 층 수가 나와요."],
        explain: "한 층에 $5 \\times 4 = 20$개, $60 \\div 20 = 3$이니 높이는 **3 cm**예요.",
      },
    },
    {
      id: "mixed-units",
      title: "단위가 섞인 상자",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "가로 2 m, 세로 50 cm, 높이 1 m인 직육면체 모양 물탱크가 있어요. 이 물탱크의 부피는 몇 m³일까요?",
        figure: {
          anim: "E6FigCuboid",
          params: { w: 2, d: 0.5, h: 1, labels: { w: "2 m", d: "50 cm", h: "1 m" } },
          alt: "직육면체 모양 물탱크의 겨냥도예요. 가로 2 m, 세로 50 cm, 높이 1 m가 모서리 하나씩에 적혀 있고, 보이지 않는 모서리는 점선이에요.",
        },
        answer: 1,
        unit: "m³",
        hints: ["먼저 단위를 하나로 맞춰요. 모두 cm로 바꿔 볼까요?", "$200 \\times 50 \\times 100$ cm³를 구한 뒤 1 m³ = 1000000 cm³를 이용해요."],
        explain: "모두 cm로 바꾸면 $200 \\times 50 \\times 100 = 1000000$ cm³ = **1 m³**예요. 모두 m로 바꿔 $2 \\times 0.5 \\times 1 = 1$(m³)로 구해도 같아요.",
      },
    },
  ],

  outro: [
    {
      scene: "home",
      actors: [{ who: "minseo", mood: "surprised" }, { who: "junho", mood: "happy" }],
      lines: [
        { who: "minseo", text: "더하면 둘 다 9였는데, 가에는 24개, 나에는 27개가 들어가!" },
        { who: "junho", text: "그럼 도윤이 쌓기나무는 상자\u00a0나에 담자." },
      ],
    },
    {
      scene: "home",
      actors: [{ who: "minseo", mood: "proud", pose: "point" }, { who: "doyun", mood: "happy", pose: "cheer" }],
      lines: [{ who: "minseo", text: "길이는 더하지 말고 곱해야 했어. 가로\u00a0×\u00a0세로\u00a0×\u00a0높이가 쌓기나무 수야." }],
    },
  ],

  summary: {
    picture: { anim: "E6CuboidVolumeCount" },
    tex: "\\begin{gathered} (\\text{직육면체의 부피}) \\\\ = (\\text{가로}) \\times (\\text{세로}) \\times (\\text{높이}) \\end{gathered}",
    line: "부피는 1\u00a0cm³ 쌓기나무가 몇 개 들어가는지예요. 가로·세로·높이를 곱하면 그 개수가 나와요.",
  },
};

export default lesson;
