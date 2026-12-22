/**
 * 직육면체와 전개도(기초 다지기, 초5 내용 복습).
 * 상자를 접었다 폈다 하며 면·모서리·꼭짓점, 평행한 면과 수직인 면, 전개도에서 만나는 모서리를 본다.
 * 위젯: E6BasicShapeBoxCounter(겨냥도에서 모서리·꼭짓점 세기), BoxNetFolder(cuboid = 직육면체 전개도, build = 정육면체 전개도 만들기).
 * 색: 모서리 방향 = 파란 가로, 분홍 세로, 주황 높이. 전개도에서 마주 보는 면 = 같은 색.
 * 움직이는 그림: E6BoxCutUnfold(도입의 택배 상자(가로 4·세로 3·높이 2)를 모서리 7개만 잘라 펼치면 십자 모양 전개도 —
 * 자르지 않은 5개는 접는 선, 자른 모서리는 같은 번호의 변 7쌍. 위젯의 십자 전개도와 같은 모양·같은 크기).
 * 정지 그림: E6BoxSixPieces(도입 3컷의 흩어진 6조각). 문제 그림: E6FigNetCross(십자 전개도의 길이), E6FigCubeNets(정사각형 6칸 네 모양), E6FigCuboid(겨냥도).
 */
import type { Lesson } from "@/content/types";
import type { BoxNetFolderState } from "@/widgets/BoxNetFolder";
import type { E6BasicShapeBoxCounterState } from "@/widgets/E6BasicShapeBoxCounter";

const counter = (s: unknown): E6BasicShapeBoxCounterState | null =>
  s && typeof s === "object" && "hiddenEdges" in s && "showHidden" in s ? (s as E6BasicShapeBoxCounterState) : null;
const box = (s: unknown): BoxNetFolderState | null =>
  s && typeof s === "object" && "valid" in s && "fold" in s ? (s as BoxNetFolderState) : null;

const lesson: Lesson = {
  conceptId: "e6-cuboid-net",

  hook: {
    title: "택배 상자를 펼치면",
    comic: [
      {
        scene: "home",
        narration: "택배 상자를 내놓는 날",
        actors: [{ who: "minseo", mood: "neutral" }, { who: "doyun", mood: "happy" }],
        prop: { item: "box" },
        lines: [
          { who: "minseo", text: "상자는 납작하게 펼쳐서 내놓아야 해." },
          { who: "doyun", text: "그럼 모서리를 자르면 되겠다. 모두 12개지?" },
        ],
      },
      {
        scene: "home",
        actors: [{ who: "doyun", mood: "proud" }, { who: "junho", mood: "happy", pose: "cheer" }],
        lines: [
          { who: "doyun", text: "12개를 다 자르자. 그래야 한 번에 쫙 펼쳐지지!" },
          { who: "junho", text: "좋아, 싹둑싹둑!" },
        ],
      },
      {
        scene: "home",
        narration: "12개를 모두 잘랐더니",
        actors: [{ who: "doyun", mood: "surprised" }],
        prop: { anim: "E6BoxSixPieces" },
        lines: [{ who: "doyun", text: "어? 6조각으로 다 흩어졌네!" }],
      },
      {
        scene: "home",
        actors: [{ who: "minseo", mood: "thinking", pose: "think" }, { who: "junho", mood: "thinking" }],
        lines: [{ who: "junho", text: "다음 상자는 한 장으로 펼치고 싶어. 모서리를 몇\u00a0개만 자르면 될까?" }],
      },
    ],
    md: "아래 상자를 **펼치기** 버튼이나 슬라이더로 펼쳐 보고, 펼친 종이가 어떻게 이어져 있는지 보세요. 입체 그림은 좌우로 끌면 돌아가요.",
    widget: { widget: "BoxNetFolder", params: { fold: 1, a: 4, b: 3, c: 2, lock: ["dims"] } },
  },

  steps: [
    {
      id: "faces-edges-vertices",
      title: "면, 모서리, 꼭짓점",
      blocks: [
        {
          type: "widget",
          widget: "E6BasicShapeBoxCounter",
          params: { a: 4, b: 3, c: 2, hidden: true },
          caption: "상자의 선을 하나씩 눌러 세어 보세요. 같은 색끼리는 몇 개씩인가요? 크기를 바꿔도 개수가 그대로인가요?",
        },
        {
          type: "text",
          md: "이 상자처럼 직사각형 6개로 둘러싸인 도형을 **직육면체**라고 해요. 초록 직사각형 하나하나를 **면**, 면과 면이 만나는 선분(눌러 본 선)을 **모서리**, 모서리와 모서리가 만나는 점을 **꼭짓점**이라고 해요. 모서리는 놓인 방향에 따라 **파란 가로**, **분홍 세로**, **주황 높이** 세 무리로 나뉘어요. 점선은 뒤에 숨어서 보이지 않는 모서리예요(다음 단계에서 자세히 봐요).",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "직육면체의 모서리는 모두 몇 개일까요?",
            answer: 12,
            unit: "개",
            hints: ["윗면의 테두리, 아랫면의 테두리, 그리고 둘을 잇는 기둥으로 나눠 세어 봐요.", "윗면 4개, 아랫면 4개, 위아래를 잇는 모서리 4개예요."],
            explain: "윗면 둘레 4개, 아랫면 둘레 4개, 위아래를 잇는 모서리 4개로 모두 12개예요. 면은 6개, 꼭짓점은 8개예요.",
          },
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "정사각형 6개로 둘러싸인 도형을 **정육면체**라고 해요. 다음 중 옳은 것은 무엇일까요?",
            choices: ["정육면체는 직육면체라고 할 수 있어요", "직육면체는 모두 정육면체예요", "정육면체는 모서리가 8개예요", "정육면체와 직육면체는 꼭짓점 수가 달라요"],
            answer: 0,
            hints: ["정사각형은 직사각형이라고 할 수 있었나요?"],
            explain: "정사각형은 네 각이 모두 직각이라 직사각형이에요. 그러니 정사각형 6개로 된 정육면체도 직육면체예요. 거꾸로 직육면체가 모두 정육면체인 것은 아니에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "직육면체: 면 6개, 모서리 12개, 꼭짓점 8개.\n정육면체는 모든 모서리의 길이가 같은 직육면체예요.",
        },
      ],
    },
    {
      id: "sketch",
      title: "겨냥도: 숨은 모서리는 점선",
      blocks: [
        {
          type: "widget",
          widget: "E6BasicShapeBoxCounter",
          params: { a: 4, b: 3, c: 2, lock: ["dims"] },
          caption: "지금 그림에서 보이는 모서리와 꼭짓점을 세어 보세요. '보이지 않는 부분'을 켜면 무엇이 더 나타나나요?",
        },
        {
          type: "text",
          md: "상자를 앞에서 비스듬히 보면 뒤쪽 모서리 몇 개는 가려져요. 그래서 직육면체를 그릴 때 **보이는 모서리는 실선**, **보이지 않는 모서리는 점선**으로 그려요. 이렇게 직육면체의 모양을 잘 알 수 있게 그린 그림을 **직육면체의 겨냥도**라고 해요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "'보이지 않는 부분'을 켜고, **보이지 않는 모서리만** 모두 눌러 골라 보세요.",
            widget: "E6BasicShapeBoxCounter",
            params: { a: 4, b: 3, c: 2, mode: "edges", lock: ["dims", "mode"] },
            goal: (s) => {
              const k = counter(s);
              return !!k && k.showHidden && k.hiddenEdges === 3 && k.visibleEdges === 0;
            },
            hints: ["스위치를 켜면 점선이 나타나요.", "점선은 모두 한 꼭짓점(빈 점)에서 나와요. 그 꼭짓점에 붙은 선을 찾아보세요."],
            explain: "보이지 않는 모서리는 점선 3개예요. 셋 다 뒤쪽 아래의 **보이지 않는 꼭짓점** 하나에서 가로·세로·높이 방향으로 하나씩 뻗어 나와요.",
          },
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "직육면체의 겨냥도에서 **보이는 모서리**는 몇 개일까요?",
            answer: 9,
            unit: "개",
            hints: ["모서리는 모두 12개예요.", "그중 점선으로 그리는 보이지 않는 모서리는 몇 개였나요?"],
            explain: "모서리 12개 가운데 보이지 않는 모서리(점선)가 3개이니, 보이는 모서리(실선)는 $12 - 3 = 9$(개)예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "겨냥도에서 보이는 것과 보이지 않는 것",
          md: "보이는 면 3개, 보이는 모서리 9개(실선), 보이는 꼭짓점 7개.\n보이지 않는 면 3개, 보이지 않는 모서리 3개(점선), 보이지 않는 꼭짓점 1개.",
        },
      ],
    },
    {
      id: "parallel-perpendicular",
      title: "마주 보는 면, 만나는 면",
      blocks: [
        {
          type: "widget",
          widget: "BoxNetFolder",
          params: { fold: 0.6, a: 4, b: 3, c: 2, lock: ["dims"] },
          caption: "전개도에서 아랫면을 눌러 고르고 끝까지 접어 보세요. 마주 보는 면은 어느 것인가요? 나머지 네 면은 아랫면과 어떻게 만나나요?",
        },
        {
          type: "text",
          md: "면을 고르면 그 면과 **마주 보는 면**이 점선으로 표시돼요. 마주 보는 두 면은 **같은 색**이에요. 접어 보면 같은 색 두 면은 상자의 위와 아래, 앞과 뒤, 왼쪽과 오른쪽처럼 서로 떨어져 마주 봐요.",
        },
        {
          type: "text",
          md: "직육면체에서 계속 늘여도 만나지 않는 두 면을 **서로 평행하다**고 해요. 서로 평행한 면은 모두 3쌍이에요. 이 평행한 두 면을 직육면체의 **밑면**이라고 하고, 밑면과 수직인 면을 **옆면**이라고 해요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "직육면체에서 한 면과 수직인 면은 몇 개일까요?",
            answer: 4,
            unit: "개",
            hints: ["모두 6면 가운데 자기 자신과, 마주 보는 면을 빼 봐요."],
            explain: "6면 가운데 자기 자신 1개와 평행한 면 1개를 빼면 4개가 남아요. 이 4개는 모두 그 면과 직각으로 만나요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "한 면과 **평행한 면은 1개**, **수직인 면은 4개**예요. 서로 평행한 면은 3쌍이고, 마주 보는 두 면은 크기와 모양이 같아요.",
        },
      ],
    },
    {
      id: "net-edges",
      title: "전개도: 만나는 모서리 찾기",
      blocks: [
        {
          type: "widget",
          widget: "BoxNetFolder",
          params: { a: 4, b: 3, c: 2, edges: true, layouts: ["cross", "side", "stair"], lock: ["dims"] },
          caption: "같은 번호가 붙은 두 모서리를 찾고, 접기 슬라이더를 움직여 보세요. 두 모서리는 어떻게 되나요?",
        },
        {
          type: "anim",
          anim: "E6BoxCutUnfold",
          caption: "도입의 택배 상자예요. 어느 모서리를 자르는지, 자른 모서리가 펼친 뒤 어떻게 되는지 보세요.",
        },
        {
          type: "check",
          key: "net-edges.see",
          question: {
            kind: "numeric",
            prompt: "크기가 다른 상자도 모서리 **7개**를 잘라 한 장으로 펼쳤어요. 잘린 자리에 생긴 변은 전개도에 모두 몇 개일까요?",
            answer: 14,
            unit: "개",
            hints: ["그림에서 자른 모서리 하나는 전개도에서 변 몇 개로 나뉘었나요?", "하나를 자를 때마다 변이 2개씩 생겨요. 7개를 잘랐어요."],
            explain: "모서리 하나를 자르면 양쪽 면에 변이 하나씩, 2개가 생겨요. 7개를 잘랐으니 $7 \\times 2 = 14$(개)예요. 접을 때는 이 변들이 둘씩 다시 만나요.",
          },
        },
        {
          type: "text",
          md: "직육면체의 모서리를 잘라 펼친 그림을 **전개도**라고 해요. 접으면 따로 떨어져 있던 같은 번호의 두 모서리가 만나서 한 모서리가 돼요. 전개도 모양(가, 나, 다)을 바꿔도 이런 짝은 늘 같은 수만큼 있어요.",
        },
        {
          type: "check",
          key: "net-edges.2",
          question: {
            kind: "choice",
            prompt: "전개도에서 접었을 때 만나는 두 모서리에 대해 옳은 것은 무엇일까요?",
            choices: ["길이가 같아요", "늘 같은 면에 있어요", "늘 서로 평행하게 그려져요", "한 쌍뿐이에요"],
            answer: 0,
            hints: ["같은 번호가 붙은 두 모서리의 길이를 비교해 봐요."],
            explain: "접으면 두 모서리가 한 모서리로 겹치니 **길이가 같아야** 해요. 위젯의 전개도에서는 늘 7쌍이 짝을 이뤄요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "전개도를 접었을 때 만나는 모서리는 길이가 같아요. 전개도에서 마주 보는 면은 서로 **이웃하지 않아요**(늘 한 면을 사이에 두거나 떨어져 있어요).",
        },
        {
          type: "callout",
          tone: "warn",
          md: "전개도를 그릴 때 잘린 모서리는 실선, 잘리지 않은(접히는) 모서리는 점선으로 그려요. 접는 선을 실선으로 그리면 어디를 잘라야 할지 헷갈려요.",
        },
      ],
    },
    {
      id: "net-lengths",
      title: "전개도의 길이",
      blocks: [
        {
          type: "widget",
          widget: "BoxNetFolder",
          params: { a: 5, b: 3, c: 2, layouts: ["cross"] },
          caption: "높이 슬라이더만 움직여 보세요. 전개도의 어느 부분이 늘어나나요?",
        },
        {
          type: "text",
          md: "전개도의 변은 모두 직육면체의 **가로·세로·높이** 가운데 하나와 길이가 같아요. 높이를 바꾸면 앞면·뒷면·왼쪽 면·오른쪽 면처럼 높이를 가진 면만 늘어나요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "가로 5 cm, 세로 3 cm, 높이 2 cm인 직육면체를 위젯처럼 십자 모양으로 펼쳤어요. 전개도의 세로 방향 전체 길이(윗면부터 앞면 끝까지)는 몇 cm일까요?",
            figure: {
              anim: "E6FigNetCross",
              params: { w: 5, d: 3, h: 2, labels: { w: "5 cm", d: "3 cm", h: "2 cm" } },
              alt: "십자 모양 전개도예요. 위에서부터 윗면, 뒷면, 아랫면, 앞면이 세로로 이어지고 아랫면의 양옆에 옆면이 하나씩 붙어 있어요. 가로 5 cm, 세로 3 cm, 높이 2 cm가 한 군데씩 적혀 있고, 세로 방향 전체 길이에 물음표가 있어요.",
            },
            answer: 10,
            unit: "cm",
            hints: ["세로로 이어진 면은 윗면, 뒷면, 아랫면, 앞면이에요.", "윗면과 아랫면은 세로 3 cm, 뒷면과 앞면은 높이 2 cm만큼이에요."],
            explain: "세로로 윗면 3 cm, 뒷면 2 cm, 아랫면 3 cm, 앞면 2 cm가 이어지니 $3 + 2 + 3 + 2 = 10$ cm예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "전개도에서 길이를 구할 때는 각 면이 직육면체의 어느 면인지, 그 면의 두 변이 가로·세로·높이 중 무엇인지부터 찾아요.",
        },
      ],
    },
    {
      id: "cube-nets",
      title: "정육면체 전개도 만들기",
      blocks: [
        {
          type: "widget",
          widget: "BoxNetFolder",
          params: { mode: "build", cells: [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]] },
          caption: "빈칸을 누르면 칸이 붙고, 붙은 칸을 누르면 떨어져요. 칸을 옮겨 다른 모양을 만들고 접어 보세요. 면이 겹치는 모양은 어떤 것인가요?",
        },
        {
          type: "text",
          md: "**정육면체**는 정사각형 6개로 둘러싸인 직육면체예요. 그래서 정사각형 6칸을 변끼리 붙이면 전개도 후보가 돼요. 그런데 접었을 때 면이 겹치지 않고 상자가 닫혀야 진짜 전개도예요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "정사각형 6칸을 다음처럼 붙였어요. 접어서 정육면체가 되는 것은 어느 것일까요?",
            figure: {
              anim: "E6FigCubeNets",
              alt: "정사각형 6칸을 붙인 모양 네 가지예요. 1번은 2칸씩 3줄로 붙인 직사각형, 2번은 한 줄에 5칸을 붙이고 둘째 칸 위에 1칸을 붙인 모양, 3번은 2칸, 2칸, 2칸을 한 칸씩 오른쪽으로 어긋나게 내려 붙인 계단 모양, 4번은 2칸씩 두 줄로 붙인 정사각형의 아랫줄 오른쪽에 2칸을 더 이어 붙인 모양이에요.",
            },
            choices: ["2칸씩 3줄로 붙인 직사각형 모양", "한 줄에 5칸을 붙이고 1칸을 옆에 붙인 모양", "계단처럼 2칸, 2칸, 2칸을 한 칸씩 어긋나게 붙인 모양", "4칸을 2칸씩 두 줄로 붙인 정사각형에 2칸을 더 붙인 모양"],
            answer: 2,
            hints: ["위젯에 직접 만들어 접어 보세요.", "한 꼭짓점에는 면이 3개까지만 모여요. 2칸씩 두 줄로 된 정사각형이 있으면 어떻게 될까요?"],
            explain: "계단 모양(2-2-2)은 접으면 정육면체가 돼요. 2칸씩 두 줄로 붙은 네 칸이 있으면 한 꼭짓점에 네 면이 모여 겹치고, 한 줄에 5칸이면 둘러싸는 네 면 다음 다섯째 칸이 첫째 칸과 겹쳐요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "정육면체의 전개도는 돌리거나 뒤집어서 같은 것을 하나로 보면 모두 **11가지**예요.",
        },
        {
          type: "callout",
          tone: "warn",
          title: "이런 모양은 상자가 안 돼요",
          md: "2칸씩 두 줄로 붙은 정사각형 덩어리가 있거나, 한 줄에 5칸 이상 이어지면 접었을 때 면이 겹쳐요. 6칸이 한 줄로 이어지지 않고 떨어져 있어도 안 돼요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-12-edges",
      question: "직육면체의 모서리는 왜 12개예요?",
      answer: [
        {
          type: "text",
          md: "모서리는 세 방향으로 놓여 있어요. 가로 방향 4개, 세로 방향 4개, 높이 방향 4개라서 $4 \\times 3 = 12$개예요.",
        },
      ],
      children: [
        {
          id: "why-another-count",
          question: "꼭짓점으로도 셀 수 있어요?",
          answer: [
            {
              type: "text",
              md: "꼭짓점 하나에서 모서리가 3개씩 나가요. 꼭짓점 8개에서 $8 \\times 3 = 24$개를 세면, 모서리 하나를 양 끝 꼭짓점에서 두 번씩 센 셈이에요. 그래서 $24 \\div 2 = 12$개예요.",
            },
          ],
          children: [
            {
              id: "why-8-vertices",
              question: "꼭짓점은 왜 8개예요?",
              answer: [
                {
                  type: "text",
                  md: "윗면이 직사각형이라 꼭짓점이 4개, 아랫면도 4개예요. 옆면은 윗면과 아랫면을 잇기만 할 뿐 새 꼭짓점을 만들지 않아서 모두 8개예요.",
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: "why-many-nets",
      question: "같은 상자인데 전개도는 왜 여러 가지예요?",
      answer: [
        {
          type: "text",
          md: "**어느 모서리를 자르느냐**에 따라 펼친 모양이 달라지기 때문이에요. 위젯에서 전개도 가, 나, 다는 모두 같은 상자지만 자른 모서리가 달라요.",
        },
      ],
      children: [
        {
          id: "why-seven-cuts",
          question: "자르는 모서리는 몇 개예요?",
          answer: [
            {
              type: "text",
              md: "늘 **7개**예요. 면 6개가 한 장으로 이어지려면 면과 면을 잇는 접는 선이 5개 있어야 해요(첫 면에 나머지 5면을 하나씩 이어 붙인다고 생각해 보세요). 모서리 12개 중 접는 선 5개를 빼면 잘린 모서리는 $12 - 5 = 7$개예요. 위젯의 만나는 모서리가 늘 7쌍인 까닭이에요.",
            },
          ],
          children: [
            {
              id: "why-eleven",
              question: "정육면체 전개도가 11가지인 건 어떻게 알아요?",
              answer: [
                {
                  type: "text",
                  md: "정사각형 6칸을 변끼리 붙여 만들 수 있는 모양은 35가지예요(돌리거나 뒤집어 같은 것은 하나로 볼 때). 그중 접어서 정육면체가 되는 것을 하나하나 확인하면 11가지가 남아요. 위젯에서 직접 찾아보세요.",
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: "why-parallel",
      question: "마주 보는 면은 왜 '평행하다'고 해요?",
      answer: [
        {
          type: "text",
          md: "마주 보는 두 면은 아무리 넓게 늘여도 서로 만나지 않아요. 두 면 사이의 거리가 어디서나 같기 때문이에요. 이렇게 만나지 않는 두 면을 평행하다고 해요. 평행한 두 직선이 만나지 않는 것과 같은 생각이에요.",
        },
      ],
      children: [
        {
          id: "why-perp-faces",
          question: "옆면은 왜 밑면과 수직이에요?",
          answer: [
            {
              type: "text",
              md: "직육면체의 면은 모두 직사각형이라 모서리끼리 직각으로 만나요. 옆면은 밑면과 맞닿은 모서리를 따라 똑바로 서 있어서 밑면과 직각을 이뤄요. 전개도를 접을 때 경첩을 정확히 90°까지 접는 것과 같아요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-no-2x2",
      question: "왜 2칸씩 두 줄로 붙은 네 칸이 있으면 상자가 안 돼요?",
      answer: [
        {
          type: "text",
          md: "네 칸이 모인 가운데 점을 보세요. 상자의 꼭짓점에는 면이 **3개**만 모여요. 그런데 이 점에는 면 4개가 모여 있으니, 접으면 한 면이 남아서 다른 면과 겹칠 수밖에 없어요.",
        },
        {
          type: "widget",
          widget: "BoxNetFolder",
          params: { mode: "build", cells: [[1, 1], [2, 1], [1, 2], [2, 2], [3, 2], [3, 3]] },
          caption: "끝까지 접어 보세요. 어느 면이 겹치나요?",
        },
      ],
      children: [
        {
          id: "why-five-row",
          question: "한 줄에 5칸이면 왜 안 돼요?",
          answer: [
            {
              type: "text",
              md: "한 줄로 이어진 칸을 접으면 상자를 한 바퀴 빙 둘러싸요. 옆면은 4개뿐이니 다섯째 칸은 첫째 칸 위에 겹쳐요. 한 줄에는 **4칸까지만** 이어질 수 있어요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-where-net",
      question: "전개도는 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "과자 상자나 택배 상자는 공장에서 큰 종이에 **전개도를 찍어 잘라 낸 뒤 접어서** 만들어요. 상자를 펼쳐 보면 풀칠하는 날개가 붙은 전개도가 보여요. 같은 상자도 전개도를 어떻게 그리느냐에 따라 버리는 종이의 양이 달라져요.",
        },
      ],
      children: [
        {
          id: "why-box-shape",
          question: "상자는 왜 대부분 직육면체예요?",
          answer: [
            {
              type: "text",
              md: "직육면체는 면이 모두 직사각형이고 모서리끼리 직각으로 만나서, 트럭이나 창고에 **빈틈없이 차곡차곡 쌓을 수 있어요.** 공 모양 상자라면 사이사이에 빈 곳이 생겨요.",
            },
          ],
        },
      ],
    },
  ],

  challenges: [
    {
      id: "cube-vertices",
      title: "정육면체의 꼭짓점",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "정육면체의 꼭짓점은 모두 몇 개일까요?",
        answer: 8,
        unit: "개",
        hints: ["윗면과 아랫면의 꼭짓점을 따로 세어 봐요."],
        explain: "윗면 4개, 아랫면 4개로 8개예요. 정육면체도 직육면체라서 꼭짓점 수가 같아요.",
      },
    },
    {
      id: "parallel-count",
      title: "평행한 면",
      level: 1,
      question: {
        kind: "choice",
        prompt: "직육면체에서 한 면과 평행한 면은 몇 개일까요?",
        choices: ["1개", "2개", "4개", "5개"],
        answer: 0,
        hints: ["상자에서 바닥과 만나지 않는 면은 어느 면인가요?"],
        explain: "한 면과 평행한 면은 마주 보는 면 1개뿐이에요. 나머지 4개는 그 면과 수직으로 만나요.",
      },
    },
    {
      id: "find-opposite",
      title: "★과 마주 보는 면",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "전개도의 ★ 면과 **마주 보는 면**을 눌러 고르세요. 헷갈리면 접어서 확인해도 돼요.",
        widget: "BoxNetFolder",
        params: { a: 4, b: 3, c: 2, layout: "stair", mark: 1, names: false, colorOpposite: false, showDims: false, lock: ["dims"] },
        goal: (s) => {
          const b = box(s);
          return !!b && b.mode === "cuboid" && b.layout === "stair" && b.selected === 2;
        },
        hints: ["전개도에서 마주 보는 면은 서로 이웃하지 않아요.", "★ 면에서 한 면을 건너뛴 자리를 찾아보세요. 접어서 확인해도 좋아요."],
        explain: "★ 면(앞면)과 아랫면을 사이에 두고 반대쪽에 붙은 면이 뒷면이에요. 접으면 두 면이 상자의 앞과 뒤에서 서로 평행하게 마주 봐요.",
      },
    },
    {
      id: "net-height",
      title: "전개도의 길이",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "가로 6 cm, 세로 4 cm, 높이 3 cm인 직육면체를 십자 모양으로 펼쳤어요(위에서부터 윗면, 뒷면, 아랫면, 앞면이 세로로 이어짐). 전개도의 세로 방향 전체 길이는 몇 cm일까요?",
        figure: {
          anim: "E6FigNetCross",
          params: { w: 6, d: 4, h: 3, labels: { w: "6 cm", d: "4 cm", h: "3 cm" } },
          alt: "십자 모양 전개도예요. 위에서부터 윗면, 뒷면, 아랫면, 앞면이 세로로 이어지고 아랫면의 양옆에 옆면이 하나씩 붙어 있어요. 가로 6 cm, 세로 4 cm, 높이 3 cm가 한 군데씩 적혀 있고, 세로 방향 전체 길이에 물음표가 있어요.",
        },
        answer: 14,
        unit: "cm",
        hints: ["윗면과 아랫면은 세로 길이만큼, 뒷면과 앞면은 높이만큼이에요."],
        explain: "$4 + 3 + 4 + 3 = 14$ cm예요.",
      },
    },
    {
      id: "build-no-four",
      title: "한 줄에 4칸 없이",
      level: 3,
      question: {
        kind: "puzzle",
        prompt: "한 줄에 **4칸이 이어지지 않는** 정육면체 전개도를 만들고, 끝까지 접어 상자가 닫히는지 확인하세요.",
        widget: "BoxNetFolder",
        params: { mode: "build", cells: [[1, 1], [2, 1], [3, 1], [1, 2], [2, 2], [3, 2]] },
        goal: (s) => {
          const b = box(s);
          return !!b && b.mode === "build" && b.closed && b.faceCount === 6 && !b.hasFourInRow;
        },
        hints: ["지금 모양(2칸씩 3줄)을 접으면 어떻게 되는지 먼저 확인해 봐요.", "3칸씩 두 줄을 한 칸씩 어긋나게 붙이거나, 2칸씩 계단처럼 붙여 보세요."],
        explain: "3칸 + 3칸을 어긋나게 붙인 모양, 2칸씩 세 번 계단처럼 붙인 모양, 2칸·3칸·1칸을 어긋나게 붙인 모양들은 한 줄에 4칸이 없어도 정육면체가 돼요. 11가지 전개도 가운데 5가지가 이런 모양이에요.",
      },
    },
    {
      id: "edge-sum",
      title: "모서리 길이의 합",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "가로 5 cm, 세로 4 cm, 높이 3 cm인 직육면체의 모든 모서리 길이를 더하면 몇 cm일까요?",
        figure: {
          anim: "E6FigCuboid",
          params: { w: 5, d: 4, h: 3, labels: { w: "5 cm", d: "4 cm", h: "3 cm" } },
          alt: "직육면체의 겨냥도예요. 가로 5 cm, 세로 4 cm, 높이 3 cm가 모서리 하나씩에 적혀 있고, 보이지 않는 모서리는 점선이에요.",
        },
        answer: 48,
        unit: "cm",
        hints: ["가로와 길이가 같은 모서리는 몇 개인가요?", "가로·세로·높이 방향으로 모서리가 4개씩 있어요."],
        explain: "가로 방향 모서리 4개, 세로 방향 4개, 높이 방향 4개이니 $(5 + 4 + 3) \\times 4 = 48$ cm예요.",
      },
    },
  ],

  outro: [
    {
      scene: "home",
      actors: [{ who: "doyun", mood: "happy", pose: "cheer" }, { who: "junho", mood: "surprised" }],
      lines: [
        { who: "doyun", text: "이번엔 7개만 잘랐더니 한 장으로 펼쳐졌어!" },
        { who: "junho", text: "안 자른 5개가 면들을 꼭 붙잡고 있네." },
      ],
    },
    {
      scene: "home",
      actors: [{ who: "doyun", mood: "neutral" }, { who: "minseo", mood: "happy" }],
      lines: [
        { who: "doyun", text: "다 자르면 이어 줄 모서리가 안 남는 거였구나." },
        { who: "minseo", text: "그 5개가 접는 선이야. 접으면 다시 상자가 돼." },
      ],
    },
  ],

  summary: {
    picture: { anim: "E6BoxCutUnfold" },
    line: "직육면체는 면 6개, 모서리 12개, 꼭짓점 8개예요. 모서리 7개를 잘라 펼치면 전개도가 돼요.",
  },
};

export default lesson;
