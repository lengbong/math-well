/**
 * 정수와 유리수(중1). 수직선을 0의 왼쪽으로 넓히고, 한 칸을 잘게 나누어 유리수까지 찍어 본다.
 * 한 가지 그림을 끝까지 쓴다: 0을 기준으로 + 쪽은 주황, − 쪽은 파랑.
 * 세로 눈금(온도계·바다·용돈, M1IntOppositeScene)을 옆으로 눕히면 수직선이 되고(위 → 오른쪽, 아래 → 왼쪽),
 * 그 수직선을 잘게 나누어 유리수까지 찍는다(NumberLineExplorer).
 */
import type { Lesson } from "@/content/types";

type PointState = { mode: "point"; value: number; denominator: number };
const pt = (s: unknown): PointState | null =>
  s && typeof s === "object" && "mode" in s && (s as { mode: unknown }).mode === "point" && "value" in s ? (s as PointState) : null;
const near = (a: number, b: number) => Math.abs(a - b) < 1e-9;

const lesson: Lesson = {
  conceptId: "m1-integers",

  hook: {
    title: "지하 2층과 영하 2도",
    comic: [
      {
        scene: "home",
        narration: "아침 일기 예보",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "minseo", mood: "neutral" }],
        prop: { item: "thermometer", label: "영하 2 ℃" },
        lines: [
          { who: "doyun", text: "내일 아침은 영하 2도래. 오늘 아침은 영상 2도였는데." },
          { who: "minseo", text: "0도를 사이에 두고 위로 2도, 아래로 2도네." },
        ],
      },
      {
        scene: "home",
        actors: [{ who: "doyun", mood: "happy" }, { who: "junho", mood: "thinking", pose: "point" }],
        lines: [
          { who: "doyun", text: "둘 다 0도에서 2도 차이니까, 그냥 2라고 적으면 되지." },
          { who: "junho", text: "그럼 지하 2층도 그냥 2층 단추야?" },
        ],
      },
      {
        scene: "home",
        actors: [{ who: "harin", mood: "thinking", pose: "think" }, { who: "doyun", mood: "surprised" }],
        lines: [{ who: "harin", text: "0도보다 2도 낮은 온도는 수로 어떻게 나타내면 좋을까?" }],
      },
    ],
    md: "아래 온도계에서 점을 0 **아래**로 끌어 보세요. 주황이던 쪽이 파랗게 바뀌는 곳이 기준 0이에요.",
    widget: { widget: "M1IntOppositeScene", params: { scene: "temp", value: 2, lock: ["rotate"] } },
  },

  steps: [
    {
      id: "signs",
      title: "+와 −로 반대 방향 나타내기",
      blocks: [
        {
          type: "widget",
          widget: "M1IntOppositeScene",
          params: { scene: "temp", scenes: ["temp", "sea", "money"], value: 3, target: -2, lock: ["rotate"] },
          caption: "점을 깃발(영하 2 ℃)로 옮겨 보세요. 그다음 장면을 ‘바다’, ‘용돈’으로 바꿔 보세요. 0 아래쪽은 늘 무슨 색, 무슨 부호인가요?",
        },
        {
          type: "text",
          md: `세 장면 모두 **기준 0**이 있고, 위(주황)와 아래(파랑)가 서로 반대 방향이에요. 그래서 위쪽 양에는 **+**(양의 부호), 아래쪽 양에는 **−**(음의 부호)를 붙여요.

- 영상 3 ℃ → $+3$ ℃, 영하 2 ℃ → $-2$ ℃
- 해발 300 m → $+300$ m, 해저 200 m → $-200$ m
- 3000원 가짐 → $+3000$원, 2000원 빚 → $-2000$원`,
        },
        {
          type: "text",
          md: "$+3$처럼 양의 부호가 붙은 수(주황 쪽)를 **양수**, $-2$처럼 음의 부호가 붙은 수(파란 쪽)를 **음수**라고 해요. $+3$은 '플러스 3', $-2$는 '마이너스 2'라고 읽어요. 양수의 +는 생략해서 그냥 3이라고 쓰기도 해요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "해수면을 0으로 할 때, **해저 200 m**를 부호를 써서 나타낸 것은 어느 것일까요?",
            choices: ["$+200$ m", "$-200$ m", "$200$ m", "$-(-200)$ m"],
            answer: 1,
            hints: ["해수면보다 높은 곳(해발)과 낮은 곳(해저) 가운데 어느 쪽을 +로 할까요?"],
            explain: "해수면보다 높은 곳을 +로 하면, 그 반대인 해수면 아래 200 m는 $-200$ m예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "**0은 양수도 음수도 아니에요.** 0은 양수와 음수를 가르는 기준이에요.",
        },
      ],
    },
    {
      id: "integers",
      title: "눕히면 수직선, 그 위의 정수",
      blocks: [
        {
          type: "widget",
          widget: "M1IntOppositeScene",
          params: { scene: "temp", value: -2, min: -5, max: 5 },
          caption: "‘옆으로 눕히기’를 눌러 보세요. 위에 있던 주황(+) 쪽과 아래 있던 파랑(−) 쪽은 각각 어디로 가나요? 점을 0까지 옮기면 부호는요?",
        },
        {
          type: "anim",
          anim: "M1IntGaugesToLine",
          caption: "세 눈금이 하나로 겹쳐 눕는 모습과, 0의 양쪽에 놓인 눈금을 보세요.",
        },
        {
          type: "check",
          key: "integers.2",
          question: {
            kind: "numeric",
            prompt: "다음 수 가운데 **정수**는 몇 개일까요?\n$-4,\\ \\ 0,\\ \\ +\\frac{1}{2},\\ \\ 7,\\ \\ -2.5,\\ \\ -\\frac{6}{3}$",
            answer: 4,
            unit: "개",
            hints: ["$-\\frac{6}{3}$을 계산해 보세요.", "0도 정수예요."],
            explain: "$-4$, $0$, $7$과 $-\\frac{6}{3} = -2$가 정수로 4개예요. $+\\frac{1}{2}$과 $-2.5$는 정수가 아니에요.",
          },
        },
        {
          type: "text",
          md: `온도계를 옆으로 눕히면 **수직선**이 돼요. 위(+)는 **오른쪽**, 아래(−)는 **왼쪽**이에요.

눈금마다 찍힌 수에 이름을 붙여요. 주황 눈금 $+1, +2, +3, \\cdots$은 **양의 정수**(자연수와 같아요), 파란 눈금 $-1, -2, -3, \\cdots$은 **음의 정수**예요. 양의 정수, 0, 음의 정수를 통틀어 **정수**라고 해요.`,
        },
        {
          type: "callout",
          tone: "idea",
          md: "수직선에서 0을 기준으로 **오른쪽은 양의 정수, 왼쪽은 음의 정수**를 같은 간격으로 놓아요. $+3$과 $-3$은 0에서 같은 거리만큼 반대쪽에 있어요.",
        },
      ],
    },
    {
      id: "number-line",
      title: "수직선 위에 찍기",
      blocks: [
        {
          type: "text",
          md: "수직선 위의 점이 나타내는 수는 0에서부터 세어 읽어요. 오른쪽으로 가면 +, 왼쪽으로 가면 −예요. 이번엔 직접 찍어 보세요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "수직선 위에 **−4**를 나타내는 점을 찍어 보세요.",
            widget: "NumberLineExplorer",
            params: { mode: "point", min: -8, max: 8, value: 4, lock: ["denominator"] },
            goal: (s) => {
              const v = pt(s);
              return !!v && near(v.value, -4);
            },
            hints: ["0에서 왼쪽으로 가요.", "4칸이에요. 지금 점은 +4에 있어요."],
            explain: "$-4$는 0에서 왼쪽으로 4칸 간 곳이에요. 처음 점이 있던 $+4$와 0을 사이에 두고 마주 보고 있어요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "음수의 눈금은 **0에서부터 왼쪽으로** 세요. −4는 −1, −2, −3 다음이에요. 수직선의 왼쪽 끝(−8)에서부터 세면 틀려요.",
        },
      ],
    },
    {
      id: "rational",
      title: "유리수: 칸 사이의 수",
      blocks: [
        {
          type: "widget",
          widget: "NumberLineExplorer",
          params: { mode: "point", min: -3, max: 3, denominator: 2, value: -1.5 },
          caption: "점은 영하 1.5 ℃ 자리예요. 한 칸 나누기를 3, 4, 5로 바꿔 가며 −1과 0 사이에 어떤 수들이 있는지 보세요.",
        },
        {
          type: "text",
          md: "영하 1.5 ℃처럼 정수와 정수 **사이**의 수도 있어요. 수직선의 한 칸을 똑같이 나누면 그 사이의 눈금도 찍을 수 있어요.",
        },
        {
          type: "text",
          md: `$\\frac{2}{3}$, $-\\frac{3}{2}$, $-1.5$처럼 분자와 분모가 정수인 분수(분모는 0이 아님)로 나타낼 수 있는 수를 **유리수**라고 해요.

- $\\frac{2}{3}$, $+\\frac{1}{2}$ 같은 수를 **양의 유리수**, $-\\frac{3}{2}$ 같은 수를 **음의 유리수**라고 해요.
- $-1.5 = -\\frac{3}{2}$처럼 소수도 분수로 바꿀 수 있으면 유리수예요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "다음 가운데 **정수가 아닌 유리수**는 어느 것일까요?",
            choices: ["$-3$", "$0$", "$-\\frac{8}{4}$", "$-0.25$"],
            answer: 3,
            hints: ["분수는 계산해서 정수가 되는지 확인해요.", "$-0.25$를 분수로 바꾸면?"],
            explain: "$-3$, $0$, $-\\frac{8}{4} = -2$는 정수예요. $-0.25 = -\\frac{1}{4}$은 정수가 아닌 유리수예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "유리수의 분류",
          md: `**유리수** = 정수 + 정수가 아닌 유리수
- 정수: 양의 정수(자연수), 0, 음의 정수
- 정수가 아닌 유리수: $\\frac{1}{2}$, $-0.25$ 같은 수

정수도 $3 = \\frac{3}{1}$, $-2 = -\\frac{4}{2}$, $0 = \\frac{0}{1}$처럼 분수로 쓸 수 있으니 모두 유리수예요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "수직선에서 $-\\frac{7}{2}$과 $\\frac{5}{2}$ 사이에 있는 정수는 모두 몇 개일까요?",
            answer: 6,
            unit: "개",
            hints: ["$-\\frac{7}{2} = -3.5$, $\\frac{5}{2} = 2.5$예요.", "위 수직선을 ‘1/2’로 나누어 두 점 사이의 정수를 세어 보세요."],
            explain: "$-3.5$와 $2.5$ 사이의 정수는 $-3, -2, -1, 0, 1, 2$로 6개예요.",
          },
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-use-negative",
      question: "음수는 이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: `**기준이 있고 양쪽으로 갈 수 있는 것**은 모두 음수가 필요해요.

- 기온: 영하 5 ℃ → $-5$ ℃
- 높이: 해저 200 m → $-200$ m
- 돈: 통장에서 나간 돈, 빚 → $-$
- 경기: 축구 골득실 $-2$, 골프에서 기준 타수보다 2타 적게 친 $-2$

음수가 없으면 '영상인지 영하인지'를 매번 말로 덧붙여야 해요. 부호 하나로 방향까지 담을 수 있어서, 더하고 빼는 계산도 한꺼번에 할 수 있어요.`,
        },
      ],
      children: [
        {
          id: "why-negative-calc-later",
          question: "음수끼리도 더하고 빼요?",
          answer: [
            {
              type: "text",
              md: "네. 아침 기온 $-3$ ℃에서 8 ℃ 오르면 몇 ℃인지, 빚 2000원이 있는데 3000원을 더 빌리면 얼마인지 같은 계산이에요. 다음 레슨들에서 수직선 위를 오른쪽·왼쪽으로 움직이며 배워요. 그 전에 먼저 '어느 수가 더 큰지'부터 볼 거예요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-less-than-zero",
      question: "0보다 작은 수가 어떻게 있어요? 0은 '없는' 거잖아요.",
      answer: [
        {
          type: "text",
          md: `사과 개수처럼 '얼마나 있나'를 셀 때는 0이 '없음'이에요. 그런데 기온, 층수, 해발 높이에서 0은 **기준**이에요. 0 ℃는 '온도가 없다'가 아니라 '물이 어는 온도'를 기준으로 삼은 거예요.

기준이 있으면 그보다 **반대쪽**도 있어요. 0보다 작은 수는 '없는 것보다 적은 것'이 아니라 '기준에서 반대 방향으로 간 것'이에요.`,
        },
        {
          type: "callout",
          tone: "history",
          md: "약 2000년 전에 엮인 중국의 수학책 《구장산술》에는 양수와 음수를 계산하는 규칙이 나와요. 3세기에 이 책을 풀이한 유휘는 셈 막대를 빨간색과 검은색으로 나누어 양수와 음수를 구분한다고 설명했어요.",
        },
      ],
      children: [
        {
          id: "why-zero-neither",
          question: "그럼 0은 왜 양수도 음수도 아니에요?",
          answer: [
            {
              type: "text",
              md: "0은 양쪽을 가르는 **기준점 그 자체**라서 어느 쪽으로도 가지 않았어요. 그래서 +도 −도 붙이지 않아요. $+0$이나 $-0$이라고 써도 모두 같은 0이에요.",
            },
          ],
        },
        {
          id: "why-which-plus",
          question: "어느 쪽을 +로 할지는 누가 정해요?",
          answer: [
            {
              type: "text",
              md: "상황에 맞게 우리가 정해요. 보통은 '늘어나는 쪽, 위쪽, 오른쪽, 들어오는 쪽'을 +로 해요. 하지만 약속만 분명하면 반대로 정해도 돼요. 중요한 것은 **한 문제 안에서 약속을 바꾸지 않는 것**이에요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-minus-sign",
      question: "−3의 '−'는 빼기 기호랑 같은 거예요?",
      answer: [
        {
          type: "text",
          md: `모양은 같지만 하는 일이 달라요. $5 - 3$의 −는 '빼라'는 **계산 기호**이고, $-3$의 −는 '0의 왼쪽(반대 방향)'이라는 **부호**예요.

그래서 둘이 붙어 나올 때는 괄호로 구분해요. '5에서 −3을 뺀다'는 $5 - (-3)$이라고 써요.`,
        },
      ],
      children: [
        {
          id: "why-plus-three",
          question: "+3이랑 3은 같은 수예요?",
          answer: [
            {
              type: "text",
              md: "네, 같은 수예요. 양수는 보통 +를 생략해서 써요. 음수가 함께 나와 헷갈릴 때만 일부러 $+3$이라고 써서 부호를 눈에 띄게 해요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-rational-name",
      question: "왜 '유리수'라고 불러요?",
      answer: [
        {
          type: "text",
          md: "유리수는 영어로 *rational number*예요. 이 말에는 '**비(ratio)로 나타낼 수 있는** 수'라는 뜻이 담겨 있어요. 두 정수의 비, 곧 분수 $\\frac{a}{b}$로 나타낼 수 있는 수라는 거예요.",
        },
      ],
      children: [
        {
          id: "why-many-fractions",
          question: "한 유리수를 여러 분수로 쓸 수 있어요?",
          answer: [
            {
              type: "text",
              md: "네. $-\\frac{1}{2} = -\\frac{2}{4} = -\\frac{3}{6} = -0.5$는 모두 수직선 위의 **같은 점**이에요. 분모와 분자에 같은 수를 곱하거나 나누어도 크기가 같은 분수의 성질 그대로예요.",
            },
            { type: "widget", widget: "NumberLineExplorer", params: { mode: "point", min: -2, max: 2, denominator: 2, value: -0.5 }, caption: "한 칸 나누기를 2에서 4로 바꿔도 점이 그대로인지 보세요." },
          ],
          leadsTo: "e6-reduce-common-denominator",
        },
        {
          id: "why-not-rational",
          question: "분수로 나타낼 수 없는 수도 있어요?",
          answer: [
            {
              type: "text",
              md: "있어요. 원의 둘레와 지름의 비인 **원주율**은 분수로 정확히 나타낼 수 없다고 알려져 있어요. 이런 수는 중학교 3학년에서 **무리수**라는 이름으로 만나요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-denominator-zero",
      question: "유리수를 말할 때 분모가 0이면 왜 안 돼요?",
      answer: [
        {
          type: "text",
          md: "분수 $\\frac{3}{0}$은 $3 \\div 0$이라는 뜻이에요. 그런데 '0을 몇 번 모아야 3이 될까?'에는 답이 없어요. 0은 아무리 모아도 0이니까요. 답이 없는 계산이라 분모에는 0을 쓰지 않기로 해요.",
        },
      ],
      children: [
        {
          id: "why-zero-numerator",
          question: "분자가 0인 것은 괜찮아요?",
          answer: [
            {
              type: "text",
              md: "괜찮아요. $\\frac{0}{3} = 0 \\div 3 = 0$이에요. 0을 셋으로 나누면 한 몫은 0이죠. 그래서 0도 $\\frac{0}{1}$처럼 쓸 수 있는 유리수예요. 나눗셈이 '몇 번 들어가나'라는 뜻이었음을 떠올려 보세요.",
            },
          ],
          leadsTo: "e6-fraction-division",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "negative-integer",
      title: "음의 정수",
      level: 1,
      question: {
        kind: "choice",
        prompt: "다음 가운데 **음의 정수**는 어느 것일까요?",
        choices: ["$-2.5$", "$0$", "$-7$", "$+\\frac{3}{1}$"],
        answer: 2,
        hints: ["음의 부호가 붙어 있고, 정수여야 해요."],
        explain: "$-2.5$는 음수지만 정수가 아니에요. 0은 음수가 아니고, $+\\frac{3}{1} = 3$은 양의 정수예요. $-7$이 음의 정수예요.",
      },
    },
    {
      id: "below-zero",
      title: "영하 4도",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "영상의 기온을 양수로 나타낼 때, **영하 4 ℃**를 수로 나타내 보세요. (음수는 앞에 - 를 붙여 써요.)",
        answer: -4,
        unit: "℃",
        hints: ["영상과 영하는 반대 방향이에요."],
        explain: "영상을 +로 하면 반대인 영하는 −예요. 영하 4 ℃는 $-4$ ℃예요.",
      },
    },
    {
      id: "plot-fraction",
      title: "−5/3을 찍어라",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "수직선 위에 $-\\frac{5}{3}$를 나타내는 점을 찍어 보세요.",
        widget: "NumberLineExplorer",
        params: { mode: "point", min: -3, max: 3, denominator: 3, value: 0, lock: ["denominator"] },
        goal: (s) => {
          const v = pt(s);
          return !!v && near(v.value, -5 / 3);
        },
        hints: ["한 칸이 세 조각으로 나뉘어 있어요. 한 조각은 $\\frac{1}{3}$이에요.", "$-\\frac{5}{3} = -1\\frac{2}{3}$이에요. −1과 −2 사이 어디일까요?"],
        explain: "$-\\frac{5}{3}$는 0에서 왼쪽으로 $\\frac{1}{3}$을 5번 간 곳이에요. $-1$보다 $\\frac{2}{3}$만큼 더 왼쪽, 곧 −1과 −2 사이에서 −2에 더 가까운 눈금이에요.",
      },
    },
    {
      id: "count-between",
      title: "사이에 있는 정수",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$-\\frac{9}{4}$보다 크고 $\\frac{10}{3}$보다 작은 정수는 모두 몇 개일까요?",
        answer: 6,
        unit: "개",
        hints: ["두 분수를 대분수나 소수로 바꿔 수직선에서 어디쯤인지 봐요.", "$-\\frac{9}{4} = -2\\frac{1}{4}$, $\\frac{10}{3} = 3\\frac{1}{3}$"],
        explain: "$-2\\frac{1}{4}$과 $3\\frac{1}{3}$ 사이의 정수는 $-2, -1, 0, 1, 2, 3$으로 6개예요.",
      },
    },
    {
      id: "between-thirds",
      title: "더 잘게 나누기",
      level: 3,
      question: {
        kind: "puzzle",
        prompt: "$-\\frac{1}{2}$보다 크고 $-\\frac{1}{3}$보다 작은 유리수를 하나 찾아 수직선에 찍어 보세요. 한 칸 나누기를 바꿔도 돼요.",
        widget: "NumberLineExplorer",
        params: { mode: "point", min: -2, max: 2, denominator: 2, value: 0 },
        goal: (s) => {
          const v = pt(s);
          return !!v && v.value > -1 / 2 + 1e-9 && v.value < -1 / 3 - 1e-9;
        },
        hints: [
          "한 칸을 2나 3으로 나누면 두 수 사이에 눈금이 없어요. 더 잘게 나눠 봐요.",
          "$-\\frac{1}{2} = -0.5$, $-\\frac{1}{3}$은 약 $-0.33$이에요. 한 칸을 5나 10으로 나누면 그 사이에 눈금이 생길까요?",
        ],
        explain:
          "한 칸을 5로 나누면 $-\\frac{2}{5} = -0.4$가 두 수 사이에 있어요($-0.5 < -0.4 < -0.33\\cdots$). 10으로 나누어도 $-0.4$를 찍을 수 있어요. 두 유리수 사이에는 언제나 또 다른 유리수가 있어요. 더 잘게 나누면 찾을 수 있거든요.",
      },
    },
  ],

  outro: [
    {
      scene: "home",
      actors: [{ who: "doyun", mood: "surprised" }, { who: "junho", mood: "happy", pose: "point" }],
      prop: { item: "thermometer", label: "$-2$ ℃" },
      lines: [
        { who: "doyun", text: "2만 적으면 어느 쪽인지 모르네. 영상은 $+2$, 영하는 $-2$!" },
        { who: "junho", text: "그럼 지하 2층은 $-2$층이라고 쓰면 되겠다." },
      ],
    },
    {
      scene: "home",
      actors: [{ who: "harin", mood: "happy", pose: "point" }, { who: "minseo", mood: "happy" }],
      lines: [{ who: "harin", text: "0을 기준으로 위는 +, 아래는 −. 부호가 방향을 알려 주는구나." }],
    },
  ],
  summary: {
    picture: { anim: "M1IntGaugesToLine" },
    line: "0을 기준으로 반대 방향은 +, −로 나타내요. 분자와 분모가 정수인 분수로 쓸 수 있는 수가 유리수예요.",
  },
};

export default lesson;
