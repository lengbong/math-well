/**
 * 산점도와 상관관계 — 중3 통계(상자그림과 산점도).
 * 위젯: ScatterCorrelationBoard(순서쌍을 점으로 찍고 끌어 옮긴다. 평균선으로 네 칸의 점 개수를 센다).
 * 상관계수·회귀직선은 다루지 않는다(위젯 상태의 r은 퍼즐 판정에만 쓰고 화면에는 보이지 않는다).
 * 움직이는 그림: M3ScatterHeightWeight(도입 위젯과 같은 10명의 (키, 몸무게)를 점으로 찍고, 거꾸로인 두 명
 * 151cm 46kg · 154cm 43kg을 짚은 뒤, 키의 평균과 몸무게의 평균에 점선을 그으면 오른쪽 위 5명, 왼쪽 아래 5명.
 * 끝에는 점들이 오른쪽 위로 향하는 띠에 모인다 — 거꾸로인 두 명이 있어도 '대체로' 오른쪽 위). 만화도 같은 두 명을 쓴다.
 */
import type { Lesson } from "@/content/types";
import type { ScatterState } from "@/widgets/ScatterCorrelationBoard";

const st = (s: unknown): ScatterState | null =>
  s && typeof s === "object" && "points" in s && "r" in s && "n" in s ? (s as ScatterState) : null;

/** 5명의 하루 공부 시간(시간)과 수학 점수(점) */
const STUDY: [number, number][] = [
  [1, 55],
  [2, 60],
  [3, 70],
  [4, 75],
  [5, 90],
];
const STUDY_BOARD = { xMin: 0, xMax: 6, yMin: 40, yMax: 100, xStep: 1, yStep: 10, snap: [1, 5], xName: "공부 시간(시간)", yName: "수학 점수(점)" };

/** 하루 평균 기온(°C)과 카페의 따뜻한 음료 판매량(잔) */
const TEMP = {
  points: [
    [2, 92],
    [5, 88],
    [8, 80],
    [11, 82],
    [14, 70],
    [17, 66],
    [20, 58],
    [23, 55],
    [26, 44],
    [29, 40],
  ],
  xMin: 0,
  xMax: 30,
  yMin: 30,
  yMax: 100,
  xStep: 5,
  yStep: 10,
  xName: "기온(°C)",
  yName: "따뜻한 음료(잔)",
};

/** 키(cm)와 국어 점수(점) */
const HEIGHT_KOREAN = {
  points: [
    [148, 72],
    [151, 90],
    [154, 60],
    [157, 84],
    [160, 66],
    [162, 78],
    [165, 92],
    [168, 62],
    [171, 80],
    [175, 70],
  ],
  xMin: 140,
  xMax: 180,
  yMin: 50,
  yMax: 100,
  xStep: 5,
  yStep: 10,
  xName: "키(cm)",
  yName: "국어 점수(점)",
};

const SMALL = { xMin: 0, xMax: 8, yMin: 0, yMax: 8, xStep: 1, yStep: 1, xName: "x", yName: "y", meanLines: true };

const key = ([x, y]: [number, number]) => `${x},${y}`;
const sameSet = (a: [number, number][], b: [number, number][]) => {
  if (a.length !== b.length) return false;
  const x = a.map(key).sort();
  const y = b.map(key).sort();
  return x.every((v, i) => v === y[i]);
};

const lesson: Lesson = {
  conceptId: "m3-scatter-correlation",

  hook: {
    title: "키가 크면 몸무게도 많이 나갈까?",
    comic: [
      {
        scene: "classroom",
        narration: "건강 검사 날, 어느 반 10명의 기록",
        actors: [{ who: "minseo", mood: "happy" }, { who: "doyun", mood: "neutral" }],
        lines: [
          { who: "minseo", text: "우리 반 10명의 키와 몸무게를 모았어." },
          { who: "doyun", text: "키가 크면 몸무게도 더 나갈까?" },
        ],
        prop: { item: "paper", label: "키·몸무게 10명" },
      },
      {
        scene: "classroom",
        actors: [{ who: "harin", mood: "surprised", pose: "point" }, { who: "doyun", mood: "thinking", pose: "think" }],
        lines: [
          { who: "harin", text: "151cm는\u00a046kg, 154cm는\u00a043kg? 상관없나\u00a0봐!" },
          { who: "doyun", text: "우리 집은 키 큰 사람이 무조건 더 무겁던데?" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "minseo", mood: "thinking", pose: "think" }, { who: "harin", mood: "thinking" }],
        lines: [{ who: "minseo", text: "10명을 한눈에 보면, 키가\u00a0클수록 몸무게는 어떻게 될까?" }],
      },
    ],
    md: "점 하나가 학생 한 명의 (키, 몸무게)예요. 점들이 전체적으로 어느 쪽을 향하는지 보고, 점 몇 개를 끌어 그 방향을 망가뜨려 보세요.",
    widget: { widget: "ScatterCorrelationBoard", params: { meanToggle: false } },
  },

  steps: [
    {
      id: "make",
      title: "산점도 그리기",
      blocks: [
        {
          type: "text",
          md: `두 변량 $x$, $y$의 순서쌍 $(x, y)$를 좌표평면 위에 점으로 나타낸 그래프를 **산점도**라고 해요.

학생 5명의 하루 공부 시간과 수학 점수를 조사했어요.

- 1시간 → 55점, 2시간 → 60점, 3시간 → 70점, 4시간 → 75점, 5시간 → 90점

가로축은 공부 시간, 세로축은 수학 점수예요. 앞의 두 학생은 이미 찍어 두었어요.`,
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "빈 곳을 눌러 나머지 세 학생의 점을 찍어 산점도를 완성해 보세요. 잘못 찍은 점은 끌어서 옮기거나 '마지막 점 빼기'로 지워요.",
            widget: "ScatterCorrelationBoard",
            params: { ...STUDY_BOARD, points: STUDY.slice(0, 2), editable: true, meanToggle: false, table: true, maxPoints: 8 },
            goal: (s) => {
              const m = st(s);
              return !!m && sameSet(m.points as [number, number][], STUDY);
            },
            hints: ["세 번째 학생은 순서쌍 (3, 70)이에요. 가로 3, 세로 70인 곳을 찾아요.", "아래 '순서쌍' 목록과 표의 순서쌍이 똑같아야 해요."],
            explain: "다섯 점 (1, 55), (2, 60), (3, 70), (4, 75), (5, 90)을 찍으면 돼요. 점들이 오른쪽 위로 올라가는 모양이 보이지요?",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "산점도의 점 하나는 **한 대상의 두 변량**이에요. 한 학생의 공부 시간과 점수가 함께 점 하나가 돼요. 그래서 두 변량 사이에 어떤 관계가 있는지를 한눈에 볼 수 있어요.",
        },
      ],
    },
    {
      id: "positive",
      title: "양의 상관관계",
      blocks: [
        {
          type: "anim",
          anim: "M3ScatterHeightWeight",
          caption: "10명을 점으로 찍고 평균선으로 네 칸을 나눠, 점들이 어느 쪽으로 모이는지 보세요.",
        },
        {
          type: "check",
          key: "positive.see",
          question: {
            kind: "choice",
            prompt: "다른 자료의 점 10개를 평균선으로 나눴더니 왼쪽 위에 4개, 오른쪽 아래에 4개, 오른쪽 위와 왼쪽 아래에 1개씩 있어요. $x$의 값이 커질 때 $y$의 값은 어떻게 될까요?",
            choices: ["대체로 커져요", "대체로 작아져요", "반대로 가는 점이 있으니 아무것도 알 수 없어요"],
            answer: 1,
            hints: ["점이 많은 두 칸은 어디와 어디인가요?", "왼쪽 위에서 오른쪽 아래로 눈을 옮기면 $y$는 어떻게 되나요?"],
            explain: "점이 왼쪽 위와 오른쪽 아래에 8개나 몰려 있어서, $x$가 커질수록 $y$는 **대체로** 작아져요. 반대로 가는 점이 몇 개 있어도 전체의 경향은 그대로예요.",
          },
        },
        {
          type: "text",
          md: `두 변량 $x$, $y$ 사이에서 한쪽 값이 변할 때 다른 쪽 값도 따라 변하는 경향이 있으면 두 변량 사이에 **상관관계**가 있다고 해요.

특히 $x$의 값이 커질 때 $y$의 값도 **대체로 커지는** 관계를 **양의 상관관계**라고 해요. 산점도에서 점들이 **오른쪽 위로 향하는** 직선 주위에 모여 있어요.

'평균선 보기'를 켜면 $x$의 평균과 $y$의 평균에서 그은 점선이 판을 네 칸으로 나눠요. 양의 상관관계이면 점이 오른쪽 위와 왼쪽 아래 칸에 많아요.`,
        },
        {
          type: "widget",
          widget: "ScatterCorrelationBoard",
          params: {},
          caption: "평균선을 켜 보세요. 점 몇 개를 왼쪽 위나 오른쪽 아래 칸으로 옮기면 그림의 경향은 어떻게 되나요?",
        },
        {
          type: "check",
          key: "positive.2",
          question: {
            kind: "choice",
            prompt: "다음 중 두 변량 사이에 **양의 상관관계**가 있을 것으로 보이는 것은 무엇일까요?",
            choices: ["자동차의 주행 거리와 남은 연료의 양", "여름철 기온과 에어컨 판매량", "학생의 출석 번호와 키", "산의 높이와 그 꼭대기의 기온"],
            answer: 1,
            hints: ["한쪽이 커질 때 다른 쪽도 커지는 것을 찾아요."],
            explain: "기온이 높을수록 에어컨이 대체로 더 많이 팔리니 **양의 상관관계**예요. 주행 거리와 남은 연료, 산의 높이와 기온은 한쪽이 커질 때 다른 쪽이 작아지고, 출석 번호와 키는 관계가 없어요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "상관관계는 '언제나'가 아니라 '**대체로**'의 이야기예요. 키가 큰데 몸무게가 적은 친구가 몇 명 있어도, 전체 점들이 오른쪽 위로 향하면 양의 상관관계예요. 점들이 한 직선 가까이에 모여 있을수록 상관관계가 **강하다**고 하고, 넓게 흩어져 있을수록 **약하다**고 해요.",
        },
      ],
    },
    {
      id: "negative",
      title: "음의 상관관계",
      blocks: [
        {
          type: "text",
          md: `$x$의 값이 커질 때 $y$의 값이 **대체로 작아지는** 관계를 **음의 상관관계**라고 해요. 산점도에서 점들이 **오른쪽 아래로 향하는** 직선 주위에 모여 있어요.

어느 카페에서 날마다 기온과 따뜻한 음료가 팔린 잔 수를 기록했어요.`,
        },
        {
          type: "widget",
          widget: "ScatterCorrelationBoard",
          params: { ...TEMP, meanLines: true },
          caption: "평균선이 켜져 있어요. 점은 어느 두 칸에 모여 있나요?",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "이 산점도에서 알 수 있는 것은 무엇일까요?",
            choices: [
              "기온이 높은 날일수록 따뜻한 음료가 대체로 적게 팔렸어요",
              "기온이 높은 날일수록 따뜻한 음료가 대체로 많이 팔렸어요",
              "기온과 판매량 사이에는 관계가 없어요",
              "기온이 1°C 오를 때마다 정확히 2잔씩 덜 팔렸어요",
            ],
            answer: 0,
            hints: ["점들이 오른쪽 위로 향하나요, 오른쪽 아래로 향하나요?"],
            explain: "점들이 오른쪽 아래로 향하니 **음의 상관관계**예요. 기온이 높을수록 대체로 적게 팔렸어요. 하지만 산점도는 경향을 보여 줄 뿐, '정확히 몇 잔씩'처럼 딱 떨어지는 규칙을 알려 주지는 않아요. 11°C인 날은 8°C인 날보다 오히려 더 많이 팔렸어요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "**양의 상관관계**: 점들이 오른쪽 위로 향한다. **음의 상관관계**: 점들이 오른쪽 아래로 향한다. 평균선으로 나눈 네 칸에서 보면, 양이면 오른쪽 위·왼쪽 아래에, 음이면 왼쪽 위·오른쪽 아래에 점이 많아요.",
        },
      ],
    },
    {
      id: "none",
      title: "상관관계가 없음",
      blocks: [
        {
          type: "text",
          md: "$x$의 값이 커질 때 $y$의 값이 커지는지 작아지는지 **분명하지 않은** 경우도 있어요. 이럴 때 두 변량 사이에는 **상관관계가 없다**고 해요. 산점도의 점들이 어느 한 방향으로 향하지 않고 흩어져 있어요.",
        },
        {
          type: "widget",
          widget: "ScatterCorrelationBoard",
          params: { ...HEIGHT_KOREAN, meanLines: true },
          caption: "10명의 키와 국어 점수예요. 키가 클수록 국어 점수가 높아지거나 낮아지는 경향이 보이나요?",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "점들이 오른쪽 아래로 늘어서 있어요. 점을 옮겨서 **상관관계가 없는** 산점도로 바꿔 보세요.",
            widget: "ScatterCorrelationBoard",
            params: { ...SMALL, points: [[1, 6], [2, 5], [3, 5], [4, 3], [5, 2], [6, 1]] },
            goal: (s) => {
              const m = st(s);
              return !!m && m.n === 6 && Math.abs(m.r) <= 0.2;
            },
            hints: [
              "지금은 왼쪽 위·오른쪽 아래 칸에 점이 몰려 있어요.",
              "네 칸에 점이 고르게 흩어지도록 옮겨 보세요. 예를 들어 네 모서리 근처에 점을 하나씩 두면 어느 방향으로도 기울지 않아요.",
            ],
            explain: "점들이 어느 한쪽으로 기울지 않고 고르게 흩어지면 상관관계가 없어요. 예를 들어 (1, 1), (1, 6), (6, 1), (6, 6), (3, 3), (4, 4)처럼 놓으면 $x$가 커질 때 $y$가 커진다고도 작아진다고도 말할 수 없어요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "점이 **적으면** 우연히 한쪽으로 기울어 보일 수 있어요. 학생 3명의 자료만 보고 '키가 크면 국어를 잘한다'고 말하면 안 돼요. 산점도로 관계를 말하려면 충분히 많은 자료가 필요해요.",
        },
      ],
    },
    {
      id: "causation",
      title: "상관관계는 인과관계가 아니에요",
      blocks: [
        {
          type: "text",
          md: `어느 바닷가 마을에서 날마다 아이스크림 판매량과 물놀이 사고 건수를 조사했더니 **양의 상관관계**가 있었어요. 그렇다면 아이스크림을 먹으면 물놀이 사고가 나는 걸까요?

그렇지 않아요. 두 변량 모두 **날씨가 더운 날**에 함께 늘어날 뿐이에요. 더운 날에는 아이스크림도 많이 팔리고, 물놀이하는 사람도 많아요. 상관관계가 있다는 것은 '함께 변한다'는 뜻이지, '하나가 다른 하나의 **원인**'이라는 뜻이 아니에요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "어느 도시에서 소방차가 많이 출동한 화재일수록 피해 금액도 컸어요(양의 상관관계). 가장 알맞은 해석은 무엇일까요?",
            choices: [
              "소방차가 많이 가서 피해가 커졌으니 소방차를 덜 보내야 해요",
              "큰불일수록 소방차도 많이 가고 피해도 커서, 두 변량이 함께 커진 것으로 볼 수 있어요",
              "양의 상관관계가 있으니 소방차 수가 피해 금액의 원인이 확실해요",
              "두 변량 사이에는 아무 관계가 없어요",
            ],
            answer: 1,
            hints: ["두 변량을 함께 크게 만드는 또 다른 것이 있을까요?"],
            explain: "불이 클수록 소방차가 많이 출동하고, 피해 금액도 커요. **불의 크기**가 두 변량을 함께 키운 거예요. 상관관계만 보고 소방차가 피해의 원인이라고 말하면 안 돼요.",
          },
        },
        {
          type: "callout",
          tone: "story",
          title: "뉴스 속 숫자 의심하기",
          md: "'○○을 먹는 사람이 더 오래 산다' 같은 기사를 보면, 두 변량을 함께 움직이게 하는 다른 까닭은 없는지 생각해 보세요. 예를 들어 그 음식을 즐기는 사람들이 운동도 더 많이 한다면, 오래 사는 까닭은 음식이 아닐 수도 있어요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-causation",
      question: "상관관계가 있으면 하나가 다른 하나의 원인 아니에요?",
      answer: [
        {
          type: "text",
          md: "아니에요. 아이스크림 판매량과 물놀이 사고처럼, 두 변량이 **다른 무언가**(더운 날씨) 때문에 함께 변할 수 있어요. 또 원인이 거꾸로일 수도 있어요. 상관관계는 '함께 변한다'까지만 알려 줘요.",
        },
      ],
      children: [
        {
          id: "why-find-cause",
          question: "그럼 원인인지 아닌지는 어떻게 알아내요?",
          answer: [
            {
              type: "text",
              md: "다른 조건은 모두 똑같이 하고, 원인이라고 생각하는 것 **하나만** 바꿔서 결과가 달라지는지 보는 실험이 필요해요. 과학 시간에 '변인 통제'를 하는 것과 같은 생각이에요. 조사한 자료의 산점도만으로는 원인을 확정하기 어려워요.",
            },
          ],
        },
        {
          id: "why-coincidence",
          question: "아무 상관없는 두 가지가 우연히 상관관계처럼 보일 수도 있어요?",
          answer: [
            {
              type: "text",
              md: "네. 자료가 적으면 특히 그래요. 점 서너 개는 우연히 한 줄로 늘어설 수 있어요. 그래서 충분히 많은 자료를 모아 확인하고, 그 관계가 말이 되는지도 함께 따져 봐야 해요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-not-line",
      question: "점들이 한 줄로 서 있지도 않은데 왜 양의 상관관계라고 해요?",
      answer: [
        {
          type: "text",
          md: "상관관계는 정확한 규칙이 아니라 **전체적인 경향**이에요. 키와 몸무게는 사람마다 체격이 달라 한 줄로 서지 않지만, 점들 전체를 보면 오른쪽 위로 향해요. 그래서 '대체로' 함께 커진다고 말해요.",
        },
      ],
      children: [
        {
          id: "why-proportion",
          question: "정비례 그래프도 오른쪽 위로 향하잖아요. 무엇이 달라요?",
          answer: [
            {
              type: "text",
              md: "정비례 $y = ax$($a > 0$)에서는 $x$가 정해지면 $y$가 **하나로 딱 정해져서** 점들이 한 직선 위에 놓여요. 산점도에서는 키가 같은 두 학생의 몸무게가 다를 수 있어요. 산점도는 식으로 정해진 관계가 아니라, 실제로 모은 자료가 보여 주는 경향이에요.",
            },
          ],
          leadsTo: "m1-direct-proportion",
        },
        {
          id: "why-strength",
          question: "얼마나 모여 있어야 상관관계가 '강하다'고 해요?",
          answer: [
            {
              type: "text",
              md: "중학교에서는 그림을 보고 판단해요. 점들이 한 직선 가까이에 바짝 모여 있으면 강하고, 경향은 보이지만 넓게 흩어져 있으면 약하다고 해요. 그 정도를 하나의 수로 나타내는 방법도 있는데, 그것은 나중에 더 배워요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-ordered-pair",
      question: "왜 두 변량을 하나의 점으로 나타내요?",
      answer: [
        {
          type: "text",
          md: "한 학생의 키와 몸무게처럼 **한 대상에게서 함께 얻은 두 값**이기 때문이에요. 순서쌍 (키, 몸무게)는 좌표평면 위의 점 하나와 꼭 맞게 대응해요. 두 값을 따로따로 그리면 어느 키가 어느 몸무게와 짝인지 알 수 없어요.",
        },
      ],
      leadsTo: "m1-coordinate-plane",
    },
    {
      id: "why-not-histogram",
      question: "히스토그램으로는 이런 관계를 볼 수 없어요?",
      answer: [
        {
          type: "text",
          md: "히스토그램은 **변량 하나**의 분포를 보여 줘요. 키의 히스토그램과 몸무게의 히스토그램을 따로 그리면 각각 어떻게 퍼져 있는지는 알지만, 키가 큰 학생이 몸무게도 많이 나가는지는 알 수 없어요. 두 변량의 **짝**을 함께 보려면 산점도가 필요해요.",
        },
      ],
      leadsTo: "m1-histogram",
    },
  ],

  challenges: [
    {
      id: "read-shape",
      title: "모양 읽기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "어떤 산점도에서 점들이 왼쪽 위에서 오른쪽 아래로 향하는 직선 주위에 모여 있어요. 두 변량 사이의 관계는 무엇일까요?",
        choices: ["양의 상관관계", "음의 상관관계", "상관관계가 없음"],
        answer: 1,
        hints: ["$x$가 커질 때 $y$는 어떻게 되나요?"],
        explain: "오른쪽으로 갈수록 점이 아래로 내려가니, $x$가 커질 때 $y$가 대체로 작아져요. **음의 상관관계**예요.",
      },
    },
    {
      id: "pick-none",
      title: "관계없는 짝",
      level: 1,
      question: {
        kind: "choice",
        prompt: "다음 중 두 변량 사이에 **상관관계가 없을** 것으로 보이는 것은 무엇일까요?",
        choices: ["키와 앉은키", "공부 시간과 시험 점수", "발 크기와 수학 점수", "자동차 주행 거리와 남은 연료의 양"],
        answer: 2,
        hints: ["한쪽이 변할 때 다른 쪽이 따라 변할 까닭이 없는 짝을 찾아요."],
        explain: "발 크기가 크다고 수학 점수가 높거나 낮아질 까닭은 없어요. 키와 앉은키, 공부 시간과 점수는 양의 상관관계, 주행 거리와 남은 연료는 음의 상관관계예요.",
      },
    },
    {
      id: "count-both",
      title: "둘 다 80점 이상",
      level: 2,
      question: {
        kind: "numeric",
        prompt:
          "학생 8명의 (수학 점수, 과학 점수)가 다음과 같아요.\n\n$(90, 85)$, $(75, 80)$, $(85, 70)$, $(60, 65)$, $(80, 90)$, $(95, 95)$, $(70, 75)$, $(85, 80)$\n\n산점도에서 수학과 과학이 **모두 80점 이상**인 학생은 몇 명일까요?",
        answer: 4,
        unit: "명",
        hints: ["산점도에서 가로 80 이상, 세로 80 이상인 영역의 점을 세는 것과 같아요.", "두 점수가 모두 80 이상인 순서쌍을 하나씩 골라 보세요."],
        explain: "(90, 85), (80, 90), (95, 95), (85, 80)의 **4명**이에요. (75, 80)은 수학이, (85, 70)은 과학이 80점보다 낮아요.",
      },
    },
    {
      id: "ice-cream",
      title: "아이스크림 금지?",
      level: 2,
      question: {
        kind: "choice",
        prompt: "어느 해 여름, 하루 아이스크림 판매량과 물놀이 사고 건수 사이에 양의 상관관계가 있었어요. 이를 보고 \"아이스크림 판매를 막으면 물놀이 사고가 줄어든다\"고 말했다면, 무엇이 잘못되었을까요?",
        choices: [
          "상관관계를 원인과 결과의 관계로 잘못 보았어요",
          "양의 상관관계가 아니라 음의 상관관계여야 해요",
          "산점도는 순서쌍으로 그릴 수 없어요",
          "잘못된 것이 없어요",
        ],
        answer: 0,
        hints: ["두 변량을 함께 늘리는 다른 까닭은 없을까요?"],
        explain: "두 변량은 **더운 날씨** 때문에 함께 늘어났을 가능성이 커요. 상관관계가 있다고 해서 아이스크림이 사고의 원인인 것은 아니에요. 상관관계와 인과관계를 구별해야 해요.",
      },
    },
    {
      id: "flip",
      title: "방향을 뒤집어라",
      level: 3,
      question: {
        kind: "puzzle",
        prompt: "양의 상관관계를 보이는 점 6개가 있어요. 점을 옮겨서 **강한 음의 상관관계**, 곧 점들이 오른쪽 아래로 향하는 직선 가까이에 모이도록 만들어 보세요.",
        widget: "ScatterCorrelationBoard",
        params: { ...SMALL, points: [[1, 2], [2, 3], [3, 3], [4, 5], [5, 6], [6, 7]] },
        goal: (s) => {
          const m = st(s);
          return !!m && m.n === 6 && m.r <= -0.8;
        },
        hints: [
          "점들의 가로 위치는 그대로 두고 세로 위치만 바꿔도 돼요.",
          "왼쪽에 있는 점일수록 위로, 오른쪽에 있는 점일수록 아래로 옮겨 보세요.",
          "평균선의 네 칸에서 왼쪽 위와 오른쪽 아래 칸에 점이 모이게 해요.",
        ],
        explain:
          "예를 들어 (1, 7), (2, 6), (3, 5), (4, 3), (5, 3), (6, 2)처럼 왼쪽 점은 높게, 오른쪽 점은 낮게 두면 점들이 오른쪽 아래로 향하는 직선 가까이에 모여 강한 음의 상관관계가 돼요.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [{ who: "harin", mood: "surprised" }, { who: "doyun", mood: "happy", pose: "point" }],
      lines: [
        { who: "harin", text: "두\u00a0명만 보고 상관없다고 했네. 전체는 오른쪽 위야!" },
        { who: "doyun", text: "평균선을 그으면 10명 다 오른쪽 위나 왼쪽 아래야." },
      ],
    },
    {
      scene: "classroom",
      actors: [{ who: "minseo", mood: "happy", pose: "point" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "minseo", text: "키가 커도 가벼운 친구가 있으니 '대체로'구나." },
        { who: "pago", text: "맞아요. 산점도는 전체의 경향을 보여 줘요." },
      ],
    },
  ],

  summary: {
    picture: { anim: "M3ScatterHeightWeight" },
    line: "한쪽이 커질 때 다른 쪽도 대체로 커지면 양의, 대체로 작아지면 음의 상관관계예요.",
  },
};

export default lesson;
