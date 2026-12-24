/**
 * 순서쌍과 좌표(중1, 좌표평면과 그래프).
 * 위젯: CoordTreasureMap(좌표 보물 지도), CoordDotArt(좌표로 그림 그리기), NumberLineExplorer(수직선 위 점의 좌표)
 * 레슨 내내 한 그림: 좌표 = 원점에서 "가로로 몇 걸음(주황 화살표) → 세로로 몇 걸음(파란 화살표)".
 * x좌표는 늘 주황, y좌표는 늘 파랑으로 말하고 칠한다.
 */
import type { Lesson } from "@/content/types";
import type { CoordTreasureMapState } from "@/widgets/CoordTreasureMap";
import type { CoordDotArtState } from "@/widgets/CoordDotArt";

const map = (s: unknown): CoordTreasureMapState | null =>
  s && typeof s === "object" && "found" in s && "x" in s ? (s as CoordTreasureMapState) : null;
const art = (s: unknown): CoordDotArtState | null =>
  s && typeof s === "object" && "placed" in s && "complete" in s ? (s as CoordDotArtState) : null;

const lesson: Lesson = {
  conceptId: "m1-coordinate-plane",

  hook: {
    title: "보물 지도의 암호",
    comic: [
      {
        scene: "park",
        narration: "보물찾기",
        actors: [
          { who: "doyun", mood: "happy", pose: "point" },
          { who: "minseo", mood: "happy" },
        ],
        lines: [{ who: "doyun", text: "보물 지도에 $(4, 2)$라고 적혀 있어!" }],
        prop: { item: "map", label: "(4, 2)" },
      },
      {
        scene: "park",
        actors: [
          { who: "minseo", mood: "happy", pose: "point" },
          { who: "junho", mood: "happy", pose: "point" },
        ],
        lines: [
          { who: "minseo", text: "차례대로 가면 돼. 위로 4칸, 그다음 오른쪽으로 2칸!" },
          { who: "junho", text: "난 벌써 오른쪽으로 4칸, 위로 2칸 뛰어갔는데?" },
        ],
      },
      {
        scene: "park",
        actors: [
          { who: "minseo", mood: "thinking" },
          { who: "doyun", mood: "thinking", pose: "think" },
          { who: "junho", mood: "thinking" },
        ],
        lines: [{ who: "doyun", text: "둘 다 4랑 2를 썼는데 자리가 달라. 앞의 4는 어느 쪽 걸음일까?" }],
      },
    ],
    md: "아래 지도에서 점 P를 끌어 보물을 찾아보세요. 주황 화살표(오른쪽 걸음)와 파란 화살표(위쪽 걸음)를 서로 바꿔 가 보면 어떻게 될까요?",
    widget: {
      widget: "CoordTreasureMap",
      params: { view: [-1, 6, -1, 6], treasures: [[4, 2]], quadrantToggle: false },
    },
  },

  steps: [
    {
      id: "number-line-coordinate",
      title: "수직선 위의 점에 이름표 붙이기",
      blocks: [
        {
          type: "text",
          md: "수직선 위의 점 하나는 수 하나로 정확히 가리킬 수 있어요. 점 P를 움직이며 그 자리에 대응하는 수를 읽어 보세요.",
        },
        {
          type: "widget",
          widget: "NumberLineExplorer",
          params: { mode: "point", min: -5, max: 5, denominator: 2, value: 1.5, lock: ["denominator"] },
          caption: "점 P를 −2.5에 놓아 보세요. 0의 왼쪽에 있는 점은 어떤 수와 짝지어지나요?",
        },
        {
          type: "callout",
          tone: "idea",
          title: "좌표",
          md: "수직선 위의 한 점에 대응하는 수를 그 점의 **좌표**라고 해요. 점 P의 좌표가 $a$이면 $\\text{P}(a)$라고 써요. 예를 들어 $\\text{P}(3)$, $\\text{Q}(-2.5)$처럼요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "수직선에서 원점에서 왼쪽으로 3칸 간 점 A가 있어요. 점 A의 좌표는 무엇일까요?",
            answer: -3,
            hints: ["원점의 왼쪽은 음수 쪽이에요.", "왼쪽으로 3칸이면 0보다 3 작은 수예요."],
            explain: "원점에서 왼쪽으로 3만큼 간 점은 $-3$에 대응해요. 그래서 $\\text{A}(-3)$이에요.",
          },
        },
      ],
    },
    {
      id: "ordered-pair",
      title: "순서쌍: 순서가 있는 두 수의 짝",
      blocks: [
        {
          type: "widget",
          widget: "CoordTreasureMap",
          params: { view: [-1, 5, -1, 5], treasures: [[1, 3], [3, 1]], quadrantToggle: false },
          caption: "두 보물 (1, 3)과 (3, 1)을 찾아보세요. 주황 화살표와 파란 화살표의 길이가 어떻게 바뀌나요?",
        },
        {
          type: "anim",
          anim: "M1OrderedPairPin",
          caption: "수직선에서 평면으로 넓혀 갈 때, 점 하나를 정하려면 수가 몇 개 필요한지 보세요.",
        },
        {
          type: "check",
          key: "ordered-pair.see",
          question: {
            kind: "choice",
            prompt: "원점에서 오른쪽으로 1칸, 위로 5칸 간 점 R을 그림처럼 나타내면 무엇일까요?",
            choices: ["$\\text{R}(5, 1)$", "$\\text{R}(1, 5)$", "$\\text{R}(6, 0)$"],
            answer: 1,
            hints: ["그림에서는 두 수를 어떤 순서로 썼나요?", "가로 걸음을 먼저, 세로 걸음을 나중에 써요."],
            explain: "(가로, 세로) 순서이니 오른쪽 1이 앞, 위로 5가 뒤예요. $\\text{R}(1, 5)$예요.",
          },
        },
        {
          type: "text",
          md: `그림의 점 P는 원점 O에서 **가로로 몇 걸음(주황)**, 그다음 **세로로 몇 걸음(파랑)** 갔어요. 평면에서는 이렇게 **두 수**가 있어야 위치가 하나로 정해져요.
그래서 가로 수직선(**x축**)과 세로 수직선(**y축**)을 원점 O에서 수직으로 만나게 그려요. 주황 걸음은 x축을 따라, 파란 걸음은 y축 방향으로 재요.`,
        },
        {
          type: "check",
          key: "ordered-pair.2",
          question: {
            kind: "choice",
            prompt: "(1, 3)과 (3, 1)은 좌표평면에서 어떤 관계일까요?",
            choices: ["같은 점이에요", "서로 다른 점이에요", "x좌표가 같은 점이에요", "y좌표가 같은 점이에요"],
            answer: 1,
            hints: ["위젯에서 두 보물이 나타난 자리를 비교해 보세요.", "(1, 3)은 오른쪽으로 1, 위로 3이에요. (3, 1)은요?"],
            explain: "(1, 3)은 x좌표 1, y좌표 3이고 (3, 1)은 x좌표 3, y좌표 1이에요. 두 수는 같아도 **순서가 다르면 다른 점**이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "순서쌍과 좌표평면",
          md: `두 수의 순서를 정하여 짝 지어 나타낸 것을 **순서쌍**이라고 해요. 점 P의 위치를 순서쌍 $(a, b)$로 나타낼 때 앞의 수 $a$(주황 걸음)를 **x좌표**, 뒤의 수 $b$(파란 걸음)를 **y좌표**라 하고 $\\text{P}(a, b)$라고 써요.
x축과 y축을 통틀어 **좌표축**, 두 축이 만나는 점을 **원점** $\\text{O}(0, 0)$, 좌표축이 있는 평면을 **좌표평면**이라고 해요.`,
        },
        {
          type: "callout",
          tone: "warn",
          md: "순서쌍은 늘 **(x좌표, y좌표)** 순서예요. (4, 2)를 \"위로 4, 오른쪽으로 2\"로 읽으면 보물 대신 엉뚱한 곳을 파게 돼요.",
        },
      ],
    },
    {
      id: "negative-coordinates",
      title: "음수 좌표로 네 방향 탐험",
      blocks: [
        {
          type: "widget",
          widget: "CoordTreasureMap",
          params: { treasures: [[-3, 2], [-4, -1], [2, -3]], clue: "words" },
          caption: "단서는 'x좌표, y좌표'로 적혀 있어요. 보물 세 개를 모두 찾아보세요. 화살표가 왼쪽이나 아래로 향할 때 좌표는 어떤 수인가요?",
        },
        {
          type: "text",
          md: "주황 화살표가 **왼쪽**으로 가면 x좌표가 음수, 파란 화살표가 **아래쪽**으로 가면 y좌표가 음수예요. 수직선에서 0의 왼쪽이 음수였던 것과 같아요. 부호가 방향을 알려 줘요.",
        },
        {
          type: "text",
          md: "이번에는 거꾸로, 지도에 찍힌 점의 좌표를 읽어 보세요. 점에서 x축으로 곧게 내려(또는 올라)가 만나는 눈금이 x좌표, y축으로 곧게 가서 만나는 눈금이 y좌표예요.",
        },
        {
          type: "widget",
          widget: "CoordTreasureMap",
          params: {
            landmarks: [
              { at: [-2, 4], name: "A" },
              { at: [3, -2], name: "B" },
              { at: [0, -4], name: "C" },
            ],
            start: [1, 1],
            quadrantToggle: false,
          },
          caption: "P를 점 A, B, C 위에 겹쳐 보면 좌표를 확인할 수 있어요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "위 그림에서 점 A의 좌표는 무엇일까요?",
            choices: ["$\\text{A}(4, -2)$", "$\\text{A}(-2, 4)$", "$\\text{A}(2, -4)$", "$\\text{A}(-4, 2)$"],
            answer: 1,
            hints: ["A에서 x축으로 내려가면 어느 눈금과 만나나요?", "x좌표를 먼저, y좌표를 나중에 써요."],
            explain: "점 A는 원점에서 왼쪽으로 2(주황 걸음), 위로 4(파란 걸음)만큼 간 곳이에요. x좌표 $-2$, y좌표 $4$이므로 $\\text{A}(-2, 4)$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "점 C처럼 **y축 위의 점은 x좌표가 0**(주황 걸음이 없어요), **x축 위의 점은 y좌표가 0**(파란 걸음이 없어요)이에요. 그래서 C의 좌표는 $(0, -4)$예요.",
        },
      ],
    },
    {
      id: "quadrants",
      title: "좌표평면을 넷으로 나누기: 사분면",
      blocks: [
        {
          type: "text",
          md: "좌표축은 좌표평면을 네 부분으로 나눠요. '사분면 보기'를 켜고 P를 이곳저곳으로 옮기며 x좌표와 y좌표의 **부호**를 살펴보세요.",
        },
        {
          type: "widget",
          widget: "CoordTreasureMap",
          params: { quadrants: true, start: [2, 3] },
          caption: "P를 축 위에 올려놓으면 '위치'에 무엇이라고 나오나요?",
        },
        {
          type: "callout",
          tone: "idea",
          title: "사분면",
          md: `좌표축으로 나뉜 네 부분을 오른쪽 위부터 시계 반대 방향으로 **제1사분면, 제2사분면, 제3사분면, 제4사분면**이라고 해요.

- 제1사분면: $(+, +)$
- 제2사분면: $(-, +)$
- 제3사분면: $(-, -)$
- 제4사분면: $(+, -)$`,
        },
        {
          type: "callout",
          tone: "warn",
          md: "원점이나 좌표축 위의 점은 **어느 사분면에도 속하지 않아요.** $(-3, 0)$은 제2사분면도 제3사분면도 아니고 x축 위의 점이에요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$a > 0$, $b < 0$일 때 점 $(a, b)$는 어디에 있을까요?",
            choices: ["제1사분면", "제2사분면", "제3사분면", "제4사분면"],
            answer: 3,
            hints: ["x좌표는 양수, y좌표는 음수예요.", "오른쪽이면서 아래쪽인 부분을 찾아요."],
            explain: "x좌표가 양수이면 오른쪽, y좌표가 음수이면 아래쪽이에요. 부호가 $(+, -)$인 곳은 **제4사분면**이에요.",
          },
        },
      ],
    },
    {
      id: "dot-art",
      title: "순서쌍으로 그림 그리기",
      blocks: [
        {
          type: "text",
          md: "순서쌍 목록만 있으면 누구라도 똑같은 그림을 그릴 수 있어요. 아래 순서쌍을 차례대로 찍어 보세요. 무엇이 나타날까요?",
        },
        {
          type: "widget",
          widget: "CoordDotArt",
          params: {},
          caption: "좌표평면을 눌러 점을 찍어요. 틀린 곳을 누르면 그 자리의 순서쌍을 알려 줘요.",
        },
        {
          type: "callout",
          tone: "story",
          title: "화면도 좌표로 그려요",
          md: "컴퓨터와 휴대 전화 화면은 아주 작은 점(픽셀)이 가로세로로 늘어선 판이에요. 게임 속 캐릭터의 위치, 그림판의 선은 모두 '가로로 몇 번째, 세로로 몇 번째'라는 두 수로 저장돼요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "점 $(5, -2)$를 찍으려면 원점에서 어떻게 움직여야 할까요?",
            choices: ["오른쪽으로 5, 아래로 2", "아래로 5, 오른쪽으로 2", "왼쪽으로 5, 위로 2", "오른쪽으로 2, 아래로 5"],
            answer: 0,
            hints: ["앞의 수는 x좌표, 곧 가로 방향이에요.", "y좌표가 음수이면 어느 쪽으로 가나요?"],
            explain: "x좌표 5는 오른쪽으로 5, y좌표 $-2$는 아래로 2예요.",
          },
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-where-used",
      question: "좌표는 어디에 써요? 왜 배워요?",
      answer: [
        {
          type: "text",
          md: "위치를 **말로 정확히 전할 때** 써요. 지도 앱의 위도·경도, 게임 속 캐릭터의 자리, 극장 좌석 'F열 7번', 바둑판의 착점이 모두 '두 수의 짝'이에요. 그리고 좌표평면 위에 점을 찍으면 **변하는 두 양의 관계를 그림으로** 볼 수 있어요. 다음 레슨의 그래프, 정비례·반비례가 모두 이 좌표평면 위에서 그려져요.",
        },
      ],
    },
    {
      id: "why-x-first",
      question: "왜 x좌표를 먼저 써요?",
      answer: [
        {
          type: "text",
          md: "모두가 같은 위치를 떠올리도록 정한 **약속**이에요. 약속이 없으면 (4, 2)를 사람마다 다르게 읽어서, 도입의 두 친구처럼 서로 다른 곳으로 가게 돼요. 수학에서는 '가로 먼저, 세로 나중'으로 정했어요.",
        },
      ],
      children: [
        {
          id: "why-other-orders",
          question: "다른 곳에서도 이런 약속을 써요?",
          answer: [
            {
              type: "text",
              md: "네. 체스 판의 'e4'는 세로줄 이름(e)을 먼저, 가로줄 번호(4)를 나중에 써요. 표 계산 프로그램의 'B3' 칸도 열(B)이 먼저, 행(3)이 나중이에요. 영화관 좌석 'F열 7번'도 두 정보를 정해진 순서로 말하지요. 무엇을 먼저 쓸지는 곳마다 정해 두고 그대로 지켜요.",
            },
          ],
        },
        {
          id: "why-two-numbers",
          question: "평면에서는 왜 꼭 수가 두 개 필요해요?",
          answer: [
            {
              type: "text",
              md: "수직선 위에서는 '얼마나 오른쪽인지' 하나만 알면 돼요. 평면에서는 '오른쪽으로 얼마'만 알면 그 세로줄 위의 수많은 점 가운데 어느 것인지 모르지요. 그래서 '위로 얼마'까지 두 가지가 필요해요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-axis-no-quadrant",
      question: "왜 축 위의 점은 어느 사분면에도 속하지 않아요?",
      answer: [
        {
          type: "text",
          md: "사분면은 좌표축이 **나눈** 네 부분이에요. 좌표축은 그 부분들의 경계선이라서 어느 한쪽 편에 넣을 수 없어요. 운동장을 선으로 넷으로 나눴을 때 선 위에 선 사람은 어느 칸에 있다고 말하기 어려운 것과 같아요.",
        },
      ],
      children: [
        {
          id: "why-sign-zero",
          question: "부호로 보면 어떻게 설명돼요?",
          answer: [
            {
              type: "text",
              md: "사분면은 두 좌표의 부호로 정해져요. 그런데 축 위의 점은 좌표 하나가 **0**이에요. 0은 양수도 음수도 아니어서 $(+, +)$, $(-, +)$ 같은 네 가지 부호 짝 어디에도 들어맞지 않아요.",
            },
          ],
          children: [
            {
              id: "why-zero-sign",
              question: "0은 왜 양수도 음수도 아니에요?",
              answer: [
                {
                  type: "text",
                  md: "양수는 0보다 큰 수, 음수는 0보다 작은 수예요. 0은 그 둘을 가르는 기준이라서 어느 쪽에도 들어가지 않아요. 수직선에서 원점이 왼쪽도 오른쪽도 아닌 것과 같아요.",
                },
              ],
              leadsTo: "m1-integers",
            },
          ],
        },
      ],
    },
    {
      id: "why-counterclockwise",
      question: "사분면 번호는 왜 시계 반대 방향으로 붙여요?",
      answer: [
        {
          type: "text",
          md: "x좌표와 y좌표가 모두 양수인 오른쪽 위를 '제1'로 삼고, 거기서 시계 반대 방향으로 돌며 번호를 붙이기로 약속했어요. 수학에서 각을 잴 때도 시계 반대 방향을 기본 방향으로 삼는 경우가 많아서, 이 약속은 고등학교에서 각을 넓혀 배울 때 다시 만나요.",
        },
      ],
    },
    {
      id: "why-negatives-needed",
      question: "좌표에 왜 음수가 필요해요?",
      answer: [
        {
          type: "text",
          md: "원점을 가운데에 두면 원점의 왼쪽과 아래쪽도 나타내야 해요. 수직선에서 0의 왼쪽을 음수로 나타낸 것처럼, 좌표평면에서도 왼쪽은 음수 x좌표, 아래쪽은 음수 y좌표로 나타내요. 음수 덕분에 평면 전체를 빠짐없이 가리킬 수 있어요.",
        },
        {
          type: "callout",
          tone: "story",
          md: "일기도에서 기온이 영하인 곳, 지도에서 기준점보다 남쪽이나 서쪽인 곳처럼 '기준의 반대쪽'은 생활 속에서도 흔해요.",
        },
      ],
      children: [
        {
          id: "why-number-line-negative",
          question: "음수는 수직선에서 어떻게 정했었죠?",
          answer: [
            {
              type: "text",
              md: "0을 기준으로 오른쪽에 양의 정수 $+1, +2, \\dots$, 왼쪽에 음의 정수 $-1, -2, \\dots$를 같은 간격으로 놓았어요. 좌표축 두 개는 바로 이 수직선 두 개예요.",
            },
          ],
          leadsTo: "m1-integers",
        },
      ],
    },
    {
      id: "why-who-invented",
      question: "좌표는 누가 생각해 냈어요?",
      answer: [
        {
          type: "callout",
          tone: "history",
          md: "17세기 프랑스의 **르네 데카르트**가 1637년에 펴낸 책 『기하학』에서 위치를 수로 나타내 도형 문제를 계산으로 푸는 방법을 보였어요. 비슷한 때 **피에르 드 페르마**도 같은 생각을 했어요. 그래서 좌표평면을 '데카르트 좌표계'라고도 불러요. 천장의 파리를 보고 떠올렸다는 이야기는 널리 알려졌지만, 사실인지는 확실하지 않아요.",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "which-quadrant",
      title: "어느 사분면일까?",
      level: 1,
      question: {
        kind: "choice",
        prompt: "점 $(-4, 3)$은 어디에 있을까요?",
        choices: ["제1사분면", "제2사분면", "제3사분면", "제4사분면"],
        answer: 1,
        hints: ["x좌표와 y좌표의 부호를 각각 살펴봐요."],
        explain: "x좌표 $-4$는 음수, y좌표 $3$은 양수예요. 부호가 $(-, +)$이므로 **제2사분면**이에요.",
      },
    },
    {
      id: "on-x-axis",
      title: "x축 위의 점",
      level: 1,
      question: {
        kind: "choice",
        prompt: "x축 위에 있고 x좌표가 5인 점의 좌표는 무엇일까요?",
        choices: ["$(0, 5)$", "$(5, 5)$", "$(5, 0)$", "$(-5, 0)$"],
        answer: 2,
        hints: ["x축 위의 점은 위아래로 움직이지 않은 점이에요. y좌표는 얼마일까요?"],
        explain: "x축 위의 점은 y좌표가 0이에요. x좌표가 5이니 $(5, 0)$이에요.",
      },
    },
    {
      id: "tricky-clue",
      title: "순서가 뒤바뀐 단서",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "보물 지도의 단서: \"**y좌표는 −4**이고, **x좌표는 −3**이다.\" 단서가 가리키는 곳으로 점 P를 옮겨 보물을 찾아보세요.",
        widget: "CoordTreasureMap",
        params: { treasures: [[-3, -4]], clue: "hidden", quadrantToggle: false },
        goal: (s) => {
          const m = map(s);
          return !!m && m.found.includes(0) && m.x === -3 && m.y === -4;
        },
        hints: ["단서에 y좌표가 먼저 적혀 있어요. 순서쌍으로 다시 쓰면 무엇일까요?", "순서쌍은 (x좌표, y좌표)이니 $(-3, -4)$예요. 왼쪽과 아래쪽으로 가요."],
        explain: "순서쌍으로 쓰면 $(-3, -4)$예요. 원점에서 왼쪽으로 3, 아래로 4만큼 간 곳으로, 제3사분면에 있어요.",
      },
    },
    {
      id: "triangle-area",
      title: "좌표평면 위의 삼각형",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "세 점 $\\text{A}(-2, -1)$, $\\text{B}(3, -1)$, $\\text{C}(3, 3)$을 꼭짓점으로 하는 삼각형 ABC의 넓이를 구해 보세요. (좌표평면의 한 칸은 가로, 세로가 모두 1이에요.)",
        answer: 10,
        hints: [
          "A와 B는 y좌표가 같아요. 선분 AB의 길이는 x좌표의 차이로 구할 수 있어요.",
          "B와 C는 x좌표가 같으니 선분 BC는 세로로 곧게 서 있어요. 삼각형 ABC는 어떤 삼각형일까요?",
        ],
        explain: "AB의 길이는 $3 - (-2) = 5$, BC의 길이는 $3 - (-1) = 4$이고, AB와 BC는 수직이에요. 넓이는 $5 \\times 4 \\div 2 = 10$이에요.",
      },
    },
    {
      id: "hidden-treasure",
      title: "거리로 숨긴 보물",
      level: 3,
      question: {
        kind: "puzzle",
        prompt: "보물은 **제3사분면**에 있고, **x축까지의 거리는 2**, **y축까지의 거리는 4**예요. 보물이 있는 곳으로 점 P를 옮겨 보세요.",
        widget: "CoordTreasureMap",
        params: { treasures: [[-4, -2]], clue: "hidden", quadrants: true },
        goal: (s) => {
          const m = map(s);
          return !!m && m.found.includes(0) && m.x === -4 && m.y === -2;
        },
        hints: [
          "제3사분면에서는 x좌표와 y좌표가 모두 음수예요.",
          "x축까지의 거리는 위아래로 얼마나 떨어졌는지, 곧 y좌표와 관련 있어요. y축까지의 거리는요?",
        ],
        explain: "x축까지의 거리 2는 y좌표의 크기, y축까지의 거리 4는 x좌표의 크기예요. 제3사분면이니 둘 다 음수라서 보물은 $(-4, -2)$에 있어요. $(-2, -4)$로 헷갈리기 쉬워요.",
      },
    },
    {
      id: "draw-house",
      title: "순서쌍 설계도",
      level: 3,
      question: {
        kind: "puzzle",
        prompt: "설계도의 순서쌍을 차례대로 찍어 그림을 완성해 보세요. 마지막 점을 찍으면 첫 점과 이어져요.",
        widget: "CoordDotArt",
        params: {
          points: [[-4, -4], [4, -4], [4, 1], [0, 5], [-4, 1], null, [-1, -4], [-1, -1], [1, -1], [1, -4]],
          name: "집",
          view: [-6, 6, -6, 6],
        },
        goal: (s) => {
          const a = art(s);
          return !!a && a.complete && a.placed.length === 9;
        },
        hints: ["x좌표가 음수인 점은 왼쪽, y좌표가 음수인 점은 아래쪽이에요.", "틀린 곳을 누르면 그 자리의 순서쌍을 보여 줘요. 찾는 순서쌍과 어느 좌표가 다른지 견주어 보세요."],
        explain: "순서쌍 아홉 개를 차례대로 찍으면 지붕이 있는 집과 문이 나타나요. 순서쌍 목록만 있으면 누구나 똑같은 그림을 그릴 수 있어요.",
      },
    },
  ],

  outro: [
    {
      scene: "park",
      actors: [
        { who: "minseo", mood: "surprised" },
        { who: "junho", mood: "happy", pose: "cheer" },
      ],
      lines: [
        { who: "minseo", text: "앞의 수가 가로, 뒤의 수가 세로구나. 난 $(2, 4)$로 갔어." },
        { who: "junho", text: "오른쪽으로 4, 위로 2. 보물 여기 있다!" },
      ],
      prop: { item: "map", label: "(4, 2)" },
    },
    {
      scene: "park",
      actors: [
        { who: "doyun", mood: "happy" },
        { who: "minseo", mood: "happy", pose: "point" },
      ],
      lines: [
        { who: "doyun", text: "같은 4랑 2라도 순서가 바뀌면 다른 점이네." },
        { who: "minseo", text: "그래서 (가로, 세로) 순서를 정해 순서쌍으로 쓰는 거야." },
      ],
    },
  ],

  summary: {
    picture: { anim: "M1OrderedPairPin" },
    tex: "\\text{P}(x\\text{좌표},\\; y\\text{좌표})",
    line: "평면의 점은 순서쌍 (x좌표, y좌표)로 정해져요. 순서가 바뀌면 다른 점이에요.",
  },
};

export default lesson;
