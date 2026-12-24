/**
 * 다각형의 내각과 외각(중1 평면도형의 성질).
 * 위젯: PolygonAngleWalk(내각·삼각형 나누기, 외각·둘레 걷기·외각 모으기, 정다각형), M1ShapeDiagonalCounter(대각선 세기)
 * 레슨 내내 한 그림: 외각 = 거북이가 꼭짓점에서 "방향을 트는 각", 내각의 합 = 삼각형 조각으로 나누기.
 * 만화 소품: M1TurtlePath(108°씩·72°씩 돈 발자국). 문제 그림: M1FigTriangleExterior(삼각형의 외각).
 * 색: 내각은 회색(또는 초록) 부채꼴, 외각은 여러 색 부채꼴, 대각선은 주황 선(두 번 그은 것은 분홍).
 */
import type { Lesson } from "@/content/types";
import type { PolygonAngleWalkState } from "@/widgets/PolygonAngleWalk";

const poly = (s: unknown): PolygonAngleWalkState | null => (s && typeof s === "object" && "interiorSum" in s ? (s as PolygonAngleWalkState) : null);

const lesson: Lesson = {
  conceptId: "m1-polygon-angles",

  hook: {
    title: "거북이 로봇의 오각형",
    comic: [
      {
        scene: "classroom",
        narration: "코딩 시간",
        actors: [{ who: "minseo", mood: "thinking" }, { who: "doyun", mood: "neutral", pose: "point" }],
        lines: [
          { who: "minseo", text: "거북이 로봇이 '앞으로 가기, 왼쪽으로 돌기'를 다섯\u00a0번 해서 정오각형을 그리게 해야 해." },
          { who: "doyun", text: "꼭짓점마다 몇\u00a0도씩 돌라고 입력하면 될까?" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "minseo", mood: "happy" }, { who: "junho", mood: "happy", pose: "cheer" }],
        lines: [
          { who: "minseo", text: "계산해 보니 정오각형의 한 내각은 $108^\\circ$야. $108^\\circ$씩 돌라고 입력했어." },
          { who: "junho", text: "좋아, 거북이 출발!" },
        ],
      },
      {
        scene: "classroom",
        narration: "다섯 번 걷고 돌았더니",
        actors: [{ who: "junho", mood: "surprised", pose: "point" }],
        prop: { anim: "M1TurtlePath", params: { turn: 108 } },
        lines: [{ who: "junho", text: "어? 길이 엇갈렸어. 거북이가 출발한 곳으로 안\u00a0돌아와!" }],
      },
      {
        scene: "classroom",
        actors: [{ who: "minseo", mood: "worried" }, { who: "harin", mood: "thinking", pose: "think" }],
        lines: [
          { who: "minseo", text: "내각은 분명히 맞게 구했는데…" },
          { who: "harin", text: "거북이가 꼭짓점에서 몸을 트는 각은 오각형의 어디에 있는 각일까?" },
        ],
      },
    ],
    md: "아래에서 ▶를 눌러 거북이가 꼭짓점마다 실제로 몇 도씩 도는지 보세요. 꼭짓점을 끌어 모양을 바꿔도, 돈 각을 모두 모으면 얼마인가요?",
    widget: { widget: "PolygonAngleWalk", params: { mode: "exterior", n: 5, lock: ["n"] } },
  },

  steps: [
    {
      id: "interior-exterior",
      title: "내각과 외각",
      blocks: [
        {
          type: "widget",
          widget: "PolygonAngleWalk",
          params: { mode: "exterior", n: 4, both: true, lock: ["n"] },
          caption: "꼭짓점마다 회색 부채꼴(안쪽)과 색칠된 부채꼴(바깥쪽)이 붙어 있어요. 꼭짓점을 끌어 보세요. 두 부채꼴의 각을 더하면 늘 얼마인가요?",
        },
        {
          type: "text",
          md: `그림에 이름을 붙여 볼까요? 선분으로만 둘러싸인 평면도형이 **다각형**이에요. 꼭짓점에서 이웃한 두 변이 안쪽으로 벌어진 각, 곧 **회색 부채꼴**이 **내각**이에요.

꼭짓점 너머로 변을 쭉 늘인 **점선**을 **연장선**이라고 해요. 이 점선과 다음 변 사이의 각, 곧 **색칠된 부채꼴**이 **외각**이에요. 거북이가 꼭짓점에서 몸을 트는 각이 바로 외각이에요. 회색과 색칠된 부채꼴을 합치면, 변과 그 변을 늘인 점선이 이루는 일직선(평각)이 돼요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "다각형의 한 내각의 크기가 115°일 때, 그 내각에 대한 외각의 크기는 몇 도일까요?",
            answer: 65,
            unit: "°",
            hints: ["내각과 외각은 한 직선 위에서 이웃해 있어요."],
            explain: "한 꼭짓점의 내각과 외각은 합쳐서 평각을 이뤄요. $180° - 115° = 65°$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "한 꼭짓점에서 **(내각) + (외각) = 180°**",
        },
      ],
    },
    {
      id: "triangle-exterior",
      title: "삼각형의 외각",
      blocks: [
        {
          type: "text",
          md: "이번엔 삼각형이에요. 꼭짓점을 끌며 **C의 색칠된 부채꼴**(외각)과 **A, B의 회색 부채꼴**(내각) 두 개를 견주어 보세요. 아래 값 표시줄에 셋이 함께 나와요.",
        },
        {
          type: "widget",
          widget: "PolygonAngleWalk",
          params: { mode: "exterior", n: 3, both: true, lock: ["n"] },
          caption: "C의 외각은 C와 이웃하지 않은 두 내각 ∠A, ∠B와 어떤 관계인가요?",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$\\triangle ABC$에서 $\\angle A = 45°$, $\\angle B = 70°$일 때, $\\angle C$의 외각의 크기는 몇 도일까요?",
            figure: {
              anim: "M1FigTriangleExterior",
              params: { A: 45, B: 70, ask: "ext" },
              alt: "삼각형 ABC에서 변 BC를 C 너머로 늘인 점선이 있어요. 각 A에 45도, 각 B에 70도가 적혀 있고, 늘인 점선과 변 AC 사이의 각에 물음표가 있어요.",
            },
            answer: 115,
            unit: "°",
            hints: ["$\\angle C$를 먼저 구해도 되고, 바로 구하는 방법도 있어요.", "C의 외각 = (C와 이웃하지 않은 두 내각의 합)"],
            explain: "$\\angle C = 180° - (45° + 70°) = 65°$이니 C의 외각은 $180° - 65° = 115°$예요. 바로 $45° + 70° = 115°$로 구할 수도 있어요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "삼각형의 한 외각의 크기는 **그와 이웃하지 않는 두 내각의 크기의 합**과 같아요.",
        },
      ],
    },
    {
      id: "diagonals",
      title: "대각선의 개수",
      blocks: [
        {
          type: "widget",
          widget: "M1ShapeDiagonalCounter",
          params: { n: 6 },
          caption: "꼭짓점 A를 눌러 보세요. 주황 선이 몇 개 생기나요? 그다음 꼭짓점을 하나씩 모두 눌러 보세요. 분홍으로 굵어지는 선은 무슨 뜻일까요?",
        },
        {
          type: "text",
          md: `이웃하지 않은 두 꼭짓점을 이은 **주황 선**을 **대각선**이라고 해요. 한 꼭짓점에서는 **자기 자신**과 **이웃한 두 꼭짓점**(회색으로 표시된 변의 끝)으로는 못 그으니, 꼭짓점이 n개이면 $(n - 3)$개를 그을 수 있어요.

모든 꼭짓점에서 다 그으면 $n \\times (n - 3)$번 긋게 되지만, 대각선 하나를 **양 끝에서 한 번씩, 두 번** 그은 셈이에요(분홍 선). 그래서 실제 대각선은 그 절반이에요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "팔각형의 대각선은 모두 몇 개일까요?",
            answer: 20,
            unit: "개",
            hints: ["위젯에서 꼭짓점의 수를 8로 바꾸고 모든 꼭짓점을 눌러 봐도 돼요.", "한 꼭짓점에서 $8 - 3 = 5$개씩, 꼭짓점 8개에서 그으면 한 대각선을 두 번씩 센 셈이에요."],
            explain: "한 꼭짓점에서 5개씩, 꼭짓점이 8개라 $8 \\times 5 = 40$이지만 대각선 하나를 양 끝에서 두 번 셌어요. 그래서 $40 \\div 2 = 20$개예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "n각형의 대각선의 개수는 (꼭짓점 수) × (한 꼭짓점에서 긋는 수) ÷ 2, 곧 $\\dfrac{n(n - 3)}{2}$개예요. ÷ 2는 한 대각선을 양 끝에서 두 번 센 것을 바로잡는 거예요.",
        },
      ],
    },
    {
      id: "interior-sum",
      title: "내각의 합은 180° × (n − 2)",
      blocks: [
        {
          type: "widget",
          widget: "PolygonAngleWalk",
          params: { mode: "interior", n: 5 },
          caption: "꼭짓점을 끌어 오각형을 마음껏 찌그러뜨려 보세요. 내각 하나하나는 변하는데, 합은 어떤가요? '한 꼭짓점에서 대각선 긋기'를 켜면 삼각형 조각이 보여요.",
        },
        {
          type: "text",
          md: "한 꼭짓점에서 대각선을 그으면 오각형이 **삼각형 조각 3개**(초록·주황 번갈아)로 나뉘어요. 조각마다 내각의 합은 180°이고, 세 조각의 각을 모으면 오각형의 내각이 꼭 맞게 채워져요. 그래서 $180° \\times 3 = 540°$예요. 꼭짓점의 수를 바꾸면 조각은 늘 **꼭짓점의 수보다 2개 적어요**: n각형은 $(n - 2)$조각이에요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "육각형의 내각의 크기의 합은 몇 도일까요?",
            answer: 720,
            unit: "°",
            hints: ["위젯에서 꼭짓점의 수를 6으로 하고 대각선을 켜 보세요. 삼각형 조각이 몇 개인가요?", "조각 하나마다 180°예요."],
            explain: "육각형은 $6 - 2 = 4$개의 삼각형으로 나뉘어요. 내각의 합은 $180° \\times 4 = 720°$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "n각형의 내각의 크기의 합은 $180° \\times (n - 2)$예요. 모양이 아무리 바뀌어도 **꼭짓점의 수만 같으면** 합은 같아요.",
        },
      ],
    },
    {
      id: "exterior-sum",
      title: "외각의 합은 언제나 360°",
      blocks: [
        {
          type: "text",
          md: "거북이가 다각형 둘레를 한 바퀴 걸어 처음 자리로 돌아오면, 처음과 같은 방향을 보게 돼요. 그동안 꼭짓점마다 돈 각(외각)을 모두 더하면 얼마일까요?",
        },
        {
          type: "widget",
          widget: "PolygonAngleWalk",
          params: { mode: "exterior", n: 6 },
          caption: "▶로 걸어 보고, 꼭짓점의 수를 바꿔 다시 걸어 보세요. 오른쪽 원판은 외각을 한곳에 모은 모양이에요. 빈틈이나 겹침이 있나요?",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "삼각형, 사각형, 십각형의 외각의 크기의 합을 비교하면 어떨까요?",
            choices: ["십각형이 가장 커요", "삼각형이 가장 커요", "모두 360°로 같아요", "모두 180°로 같아요"],
            answer: 2,
            hints: ["거북이가 한 바퀴 돌아 제자리로 오면 몸이 몇 도 돌았나요?"],
            explain: "어떤 다각형이든 둘레를 한 바퀴 돌면 몸이 꼭 한 바퀴(360°) 돌아요. 그래서 외각의 크기의 합은 변의 수와 상관없이 늘 360°예요.",
          },
        },
        {
          type: "anim",
          anim: "M1TurtleTurns",
          caption: "도입의 거북이가 $108^\\circ$씩 돌 때와 $72^\\circ$씩 돌 때를 견줘 보세요. 꼭짓점마다 돈 각을 모두 모으면 몇 도인가요?",
        },
        {
          type: "check",
          key: "exterior-sum.see",
          question: {
            kind: "numeric",
            prompt: "이번에는 거북이가 어떤 **사각형**의 둘레를 걸어요. 세 꼭짓점에서 왼쪽으로 차례로 100°, 80°, 120°를 돌았어요. 마지막 꼭짓점에서 몇 도를 더 돌아야 처음과 같은 방향을 볼까요?",
            answer: 60,
            unit: "°",
            hints: ["둘레를 한 바퀴 돌아 처음 방향을 보면, 돈 각을 모두 모아 꼭 한 바퀴예요.", "세 꼭짓점에서 벌써 몇 도를 돌았나요?"],
            explain: "세 꼭짓점에서 돈 각은 $100° + 80° + 120° = 300°$예요. 모두 모아 한 바퀴, 360°가 되어야 하니 마지막에는 $360° - 300° = 60°$를 돌아요. 꼭짓점마다 도는 각이 서로 달라도 합은 늘 360°예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "다각형의 **외각의 크기의 합은 항상 360°**예요. 계산으로도 확인할 수 있어요: (내각) + (외각)을 n번 더한 $180° \\times n$에서 내각의 합 $180° \\times (n - 2)$를 빼면 $360°$예요.",
        },
      ],
    },
    {
      id: "regular-polygon",
      title: "정다각형의 한 각",
      blocks: [
        {
          type: "widget",
          widget: "PolygonAngleWalk",
          params: { mode: "regular", n: 6 },
          caption: "변의 수를 늘리면 한 외각과 한 내각은 어떻게 변하나요? 한 외각이 자연수가 되는 정다각형은 어떤 것들인가요?",
        },
        {
          type: "text",
          md: "이렇게 변의 길이가 모두 같고 내각의 크기도 모두 같은 다각형을 **정다각형**이라고 해요. 거북이로 말하면 **같은 길이를 걷고, 같은 각만큼 트는** 걸 n번 되풀이하는 거예요. 그래서 외각의 합 360°를 n으로 똑같이 나누면 한 외각이 나오고, 180°에서 빼면 한 내각이에요.",
        },
        { type: "math", tex: "\\begin{gathered} (\\text{정}n\\text{각형의 한 외각}) = \\frac{360°}{n} \\\\ (\\text{한 내각}) = 180° - (\\text{한 외각}) \\end{gathered}" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "정십이각형의 한 내각의 크기는 몇 도일까요?",
            answer: 150,
            unit: "°",
            hints: ["한 외각을 먼저 구하면 쉬워요: $360° \\div 12$", "한 내각 = 180° − 한 외각"],
            explain: "한 외각은 $360° \\div 12 = 30°$이므로 한 내각은 $180° - 30° = 150°$예요. 내각의 합 $180° \\times 10 = 1800°$를 12로 나누어도 150°예요. 그래서 한 내각은 $\\frac{180° \\times (n - 2)}{n}$으로 구해도 돼요.",
          },
        },
        {
          type: "callout",
          tone: "story",
          title: "벌집과 축구공",
          md: "정육각형의 한 내각은 120°라서 세 개를 모으면 딱 360°가 돼요. 그래서 정육각형은 빈틈없이 평면을 채울 수 있고, 벌집이 그 모양이에요. 축구공은 정오각형 12개와 정육각형 20개로 되어 있는데, 정오각형이 끼어 있어서 평평하지 않고 둥글게 오므라들어요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-use-angles",
      question: "다각형의 각을 알면 어디에 써요?",
      answer: [
        {
          type: "text",
          md: `처음에 본 거북이 로봇처럼, 로봇이나 드론이 길을 따라 돌 때 꼭짓점마다 **몇 도 틀지**(외각)를 정해야 해요. 정n각형을 그리려면 $360° \\div n$씩 틀면 돼요.

바닥 타일이나 보도블록을 빈틈없이 깔 때도 한 꼭짓점에 모이는 **내각의 합이 360°**인지 따져요. 목공에서 액자나 육각 화분을 짤 때 나무를 몇 도로 자를지도 한 내각에서 나와요.`,
        },
      ],
      children: [
        {
          id: "why-turtle-108",
          question: "그럼 거북이는 108°씩 돌면 안 돼요?",
          answer: [
            {
              type: "text",
              md: "108°는 정오각형의 **내각**, 곧 두 변이 안쪽으로 벌어진 각이에요. 거북이가 실제로 몸을 트는 각은 **외각**이라 $180° - 108° = 72°$예요. 72°씩 다섯 번 틀면 $72° \\times 5 = 360°$로 딱 한 바퀴예요. 108°씩 돌면 다섯 번에 540°를 돌아 오각형이 닫히지 않아요.",
            },
          ],
          leadsTo: "m1-points-lines-angles",
        },
      ],
    },
    {
      id: "why-exterior-360",
      question: "왜 외각의 합은 변이 몇 개든 늘 360°예요?",
      answer: [
        {
          type: "text",
          md: "외각은 둘레를 걸을 때 꼭짓점에서 방향을 튼 각이에요. 한 바퀴 돌아 출발점으로 오면 처음과 같은 방향을 보니, 그동안 튼 각을 모두 더하면 정확히 한 바퀴, 곧 360°예요. 꼭짓점이 많으면 조금씩 여러 번, 적으면 크게 몇 번 틀 뿐이에요.",
        },
      ],
      children: [
        {
          id: "why-exterior-calc",
          question: "계산으로도 360°가 나와요?",
          answer: [
            { type: "math", tex: "\\underbrace{180° \\times n}_{\\text{(내각+외각)} \\times n} - \\underbrace{180° \\times (n-2)}_{\\text{내각의 합}} = 180° \\times 2 = 360°" },
            { type: "text", md: "n이 무엇이든 마지막에 남는 것은 $180° \\times 2$예요. 그래서 변의 수와 상관이 없어요." },
          ],
          children: [
            {
              id: "why-turn-360",
              question: "한 바퀴는 왜 360°였죠?",
              answer: [
                {
                  type: "text",
                  md: "한 점을 중심으로 한 바퀴 도는 각을 360°로 정했어요. 반 바퀴인 평각이 180°, 그 절반인 직각이 90°예요.",
                },
              ],
              leadsTo: "m1-points-lines-angles",
            },
          ],
        },
      ],
    },
    {
      id: "why-n-minus-2",
      question: "왜 삼각형이 n개가 아니라 (n − 2)개예요?",
      answer: [
        {
          type: "text",
          md: "한 꼭짓점에서 대각선을 그어 만든 삼각형은 저마다 출발한 꼭짓점의 **맞은편 변**을 하나씩 가져요. 출발한 꼭짓점에 붙어 있는 두 변은 맞은편 변이 될 수 없으니, 나머지 $(n - 2)$개의 변마다 삼각형이 하나씩 생겨요.",

        },
        { type: "widget", widget: "PolygonAngleWalk", params: { mode: "interior", n: 7 }, caption: "대각선을 켜고 삼각형을 세어 보세요." },
      ],
      children: [
        {
          id: "why-inner-point",
          question: "안쪽의 한 점에서 나누면 삼각형이 n개 생기잖아요?",
          answer: [
            {
              type: "text",
              md: "좋은 관찰이에요! 안쪽 한 점에서 꼭짓점마다 선을 그으면 삼각형이 n개 생겨서 내각의 합은 $180° \\times n$이에요. 그런데 가운데 점에 모인 각 360°는 다각형의 내각이 아니니 빼야 해요. $180° \\times n - 360° = 180° \\times (n - 2)$로 같은 답이 나와요.",
            },
          ],
          children: [
            {
              id: "why-triangle-180-again",
              question: "그런데 삼각형의 내각의 합은 왜 180°였죠?",
              answer: [
                {
                  type: "text",
                  md: "한 꼭짓점을 지나고 마주 보는 변에 평행한 직선을 그으면, 나머지 두 내각이 엇각으로 그 꼭짓점에 옮겨 와서 세 각이 평각을 이뤄요.",
                },
              ],
              leadsTo: "m1-parallel-lines",
            },
          ],
        },
      ],
    },
    {
      id: "why-triangle-exterior",
      question: "삼각형의 외각은 왜 이웃하지 않은 두 내각의 합과 같아요?",
      answer: [
        {
          type: "text",
          md: "$\\angle A + \\angle B + \\angle C = 180°$이고, C의 내각과 외각도 합쳐서 180°예요. 둘 다 $\\angle C$에 무언가를 더해 180°가 되니, 그 무언가인 $\\angle A + \\angle B$와 C의 외각은 같아요.",
        },
      ],
      children: [
        {
          id: "why-ext-parallel",
          question: "평행선으로도 보일 수 있어요?",
          answer: [
            {
              type: "text",
              md: "네. C를 지나고 변 AB에 평행한 직선을 그으면, C의 외각이 두 부분으로 나뉘어요. 한 부분은 $\\angle A$와 엇각이라 같고, 다른 부분은 $\\angle B$와 동위각이라 같아요. 그래서 외각 = $\\angle A + \\angle B$예요.",
            },
          ],
          leadsTo: "m1-parallel-lines",
        },
      ],
    },
    {
      id: "why-honeycomb",
      question: "평면을 빈틈없이 채우는 정다각형은 왜 세 가지뿐이에요?",
      answer: [
        {
          type: "text",
          md: "한 꼭짓점에 같은 정다각형을 여러 개 모아 빈틈없이 채우려면, 모인 내각의 합이 정확히 360°여야 해요. 그러려면 한 내각이 360°의 약수여야 해요. 정삼각형(60° × 6), 정사각형(90° × 4), 정육각형(120° × 3)만 돼요.",
        },
      ],
      children: [
        {
          id: "why-not-pentagon",
          question: "정오각형은 왜 안 돼요?",
          answer: [
            {
              type: "text",
              md: "정오각형의 한 내각은 108°예요. 세 개를 모으면 324°로 36°의 빈틈이 생기고, 네 개를 모으면 432°라서 겹쳐요. 그래서 정오각형만으로는 평면을 빈틈없이 채울 수 없어요.",
            },
          ],
        },
        {
          id: "why-heptagon-up",
          question: "정칠각형부터는요?",
          answer: [
            {
              type: "text",
              md: "정칠각형부터는 한 내각이 120°보다 커요. 세 개만 모아도 360°를 넘어서 겹치고, 두 개로는 180°보다 크고 360°보다 작아서 빈틈이 생겨요. 그래서 안 돼요.",
            },
          ],
        },
      ],
    },
  ],

  challenges: [
    {
      id: "nonagon-sum",
      title: "구각형의 내각의 합",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "구각형의 내각의 크기의 합은 몇 도일까요?",
        answer: 1260,
        unit: "°",
        hints: ["구각형을 한 꼭짓점에서 대각선으로 나누면 삼각형 조각이 몇 개 생길까요? 꼭짓점 수보다 2개 적어요.", "조각 7개, 조각마다 180°예요."],
        explain: "$180° \\times (9 - 2) = 180° \\times 7 = 1260°$예요.",
      },
    },
    {
      id: "octagon-exterior",
      title: "정팔각형의 한 외각",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "정팔각형의 한 외각의 크기는 몇 도일까요?",
        answer: 45,
        unit: "°",
        hints: ["거북이가 정팔각형을 한 바퀴 돌면 360°를 틀어요. 꼭짓점 8개에서 똑같이 나눠 틀어요.", "$360° \\div 8$을 계산해요."],
        explain: "정팔각형의 외각 8개는 크기가 모두 같고 합이 360°이니 한 외각은 $360° \\div 8 = 45°$예요.",
      },
    },
    {
      id: "turtle-forty",
      title: "40°씩 도는 거북이",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "거북이가 꼭짓점마다 **40°씩** 돌면서 정다각형을 그리려고 해요. 변의 수를 알맞게 바꿔 한 외각이 40°인 정다각형을 만들어 보세요.",
        widget: "PolygonAngleWalk",
        params: { mode: "regular", n: 5 },
        goal: (s) => {
          const p = poly(s);
          return !!p && p.mode === "regular" && p.oneExterior === 40;
        },
        hints: ["한 바퀴를 다 돌면 360°예요.", "360°를 40°씩 나누면 몇 번 도나요?"],
        explain: "외각의 합은 360°이므로 $360° \\div 40° = 9$, 정구각형이에요. 정구각형의 한 내각은 $180° - 40° = 140°$예요.",
      },
    },
    {
      id: "exterior-ab",
      title: "외각 바로 구하기",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$\\triangle ABC$에서 $\\angle B$의 외각의 크기가 130°이고 $\\angle A = 75°$예요. $\\angle C$의 크기는 몇 도일까요?",
        figure: {
          anim: "M1FigTriangleExterior",
          params: { A: 75, B: 50, ask: "C" },
          alt: "삼각형 ABC에서 변 BC를 B 너머로 늘인 점선이 있어요. 늘인 점선과 변 AB 사이의 각에 130도, 각 A에 75도가 적혀 있고, 각 C에 물음표가 있어요.",
        },
        answer: 55,
        unit: "°",
        hints: ["B의 외각 = (B와 이웃하지 않은 두 내각의 합)이에요.", "$130° = \\angle A + \\angle C$"],
        explain: "B의 외각은 $\\angle A + \\angle C$와 같으므로 $\\angle C = 130° - 75° = 55°$예요. 확인: $\\angle B = 180° - 130° = 50°$이고 $75° + 50° + 55° = 180°$예요.",
      },
    },
    {
      id: "diagonals-from-sum",
      title: "내각의 합에서 대각선까지",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "내각의 크기의 합이 1440°인 다각형이 있어요. 이 다각형의 대각선은 모두 몇 개일까요?",
        answer: 35,
        unit: "개",
        hints: ["$180° \\times (n - 2) = 1440°$를 만족하는 n을 먼저 구해요.", "n각형의 대각선의 개수는 $\\frac{n(n - 3)}{2}$예요."],
        explain: "$1440° \\div 180° = 8$이므로 $n - 2 = 8$, $n = 10$인 십각형이에요. 대각선은 $\\frac{10 \\times 7}{2} = 35$개예요.",
      },
    },
    {
      id: "four-times",
      title: "내각이 외각의 4배",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "한 내각의 크기가 한 외각의 크기의 4배인 정다각형이 있어요. 이 정다각형의 변은 몇 개일까요?",
        answer: 10,
        unit: "개",
        hints: ["한 꼭짓점에서 (내각) + (외각) = 180°예요.", "외각을 1묶음이라 하면 내각은 4묶음, 모두 5묶음이 180°예요."],
        explain: "(한 외각) $= 180° \\div 5 = 36°$이고, 외각의 합은 360°이므로 변의 수는 $360° \\div 36° = 10$이에요. 정십각형이에요.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [{ who: "minseo", mood: "happy" }, { who: "junho", mood: "surprised" }],
      prop: { anim: "M1TurtlePath", params: { turn: 72 } },
      lines: [
        { who: "minseo", text: "내가 넣은 건 안쪽\u00a0각이었어. 거북이는 바깥쪽\u00a0각, $72^\\circ$씩 틀어야 해." },
        { who: "junho", text: "우아, 다섯\u00a0번 만에 딱 제자리다!" },
      ],
    },
    {
      scene: "classroom",
      actors: [{ who: "doyun", mood: "thinking" }, { who: "harin", mood: "happy", pose: "point" }],
      lines: [
        { who: "doyun", text: "그럼 꼭짓점이 더 많은 다각형은 더 많이 돌아야 해?" },
        { who: "harin", text: "아니, 조금씩 여러\u00a0번 틀 뿐이야. 외각의 합은 언제나 한\u00a0바퀴, $360^\\circ$야." },
      ],
    },
  ],
  summary: {
    picture: { anim: "M1TurtleTurns" },
    tex: "\\begin{gathered} (\\text{내각의 합}) = 180° \\times (n - 2) \\\\ (\\text{외각의 합}) = 360° \\end{gathered}",
    line: "$n$각형은 삼각형 $(n - 2)$개로 나뉘어요. 꼭짓점마다 튼 외각을 모으면 꼭 한 바퀴예요.",
  },
};

export default lesson;
