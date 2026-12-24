/**
 * 선분의 내분점(고1 공통수학2, 평면좌표).
 * 레슨 내내 쓰는 그림: 선분을 똑같은 칸 m + n개로 나눈 "구슬 줄" — A 쪽 m칸은 주황, B 쪽 n칸은 보라, 나누는 점 P는 초록.
 * 그리고 그 줄의 x축·y축 "그림자"도 같은 비로 나뉜다는 것. 좌표는 그림자(수직선)에서 하나씩 구한다.
 * 위젯: CoordLineSection(inner: 내분점 / centroid: 무게중심)
 */
import type { Lesson } from "@/content/types";
import type { CoordLineSectionState } from "@/widgets/CoordLineSection";

const st = (s: unknown): CoordLineSectionState | null => (s && typeof s === "object" && "mode" in s ? (s as CoordLineSectionState) : null);
const near = (a: number, b: number) => Math.abs(a - b) < 1e-9;

const lesson: Lesson = {
  conceptId: "h1-section-point",

  hook: {
    title: "케이블카는 어디서 멈출까",
    comic: [
      {
        scene: "outdoors",
        narration: "산 아래 정류장에서 산 위 정류장까지",
        actors: [{ who: "minseo", mood: "happy", pose: "point" }, { who: "harin", mood: "happy" }],
        prop: { item: "flag", label: "전망대 자리" },
        lines: [
          { who: "minseo", text: "케이블카가 3분의 2만큼 올라간 곳에 전망대를 짓는대." },
          { who: "harin", text: "케이블이 곧으니까 그 위에 점 하나만 찍으면 되겠다." },
        ],
      },
      {
        scene: "outdoors",
        actors: [{ who: "harin", mood: "neutral", pose: "think" }, { who: "junho", mood: "surprised" }],
        prop: { item: "paper", label: "2칸, 3칸" },
        lines: [
          { who: "harin", text: "3분의 2면 2랑 3이니까, 케이블을 2 : 3으로 나누는 거 아니야?" },
          { who: "junho", text: "어? 2칸, 3칸 그려\u00a0봤더니 다\u00a0해서 5칸인데?" },
        ],
      },
      {
        scene: "outdoors",
        actors: [{ who: "doyun", mood: "thinking" }, { who: "minseo", mood: "neutral" }],
        lines: [{ who: "doyun", text: "3분의 2 지점이 되려면 아래쪽과 위쪽을 몇\u00a0칸씩으로 나눠야 할까?" }],
      },
    ],
    md: "아래 그림에서 A는 산 아래, B는 산 위 정류장이에요. 케이블을 똑같은 칸으로 나눠 보세요. A 쪽 칸(주황)과 B 쪽 칸(보라)의 수를 바꾸면 초록 점 P가 움직여요.",
    widget: { widget: "CoordLineSection", params: { A: [-2, 1], B: [4, 4], m: 1, n: 1, formula: "steps" } },
  },

  steps: [
    {
      id: "midpoint",
      title: "반으로 나누기: 중점",
      blocks: [
        {
          type: "widget",
          widget: "CoordLineSection",
          params: { A: [-2, 1], B: [4, 5], m: 1, n: 1, shadows: true, lock: ["m", "n"], formula: "steps" },
          caption: "A와 B를 끌어 보세요. 초록 점 P의 x좌표는 A, B의 x좌표와 어떤 관계인가요? 아래 x축의 그림자를 보세요.",
        },
        {
          type: "text",
          md: `주황 1칸, 보라 1칸으로 나누면 P는 선분의 한가운데, **중점**이에요(중2에서 배웠어요).

회색 점선은 세 점의 **그림자**예요. x축 위의 그림자도 반으로 나뉘어요. 그래서 P의 $x$좌표는 수직선에서 두 수의 한가운데, 곧 **두 수를 더해서 2로 나눈 수**예요. $y$좌표도 마찬가지예요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "두 점 A$(-3, 2)$, B$(5, -4)$를 잇는 선분의 중점은 무엇일까요?",
            choices: ["$(1, -1)$", "$(4, -3)$", "$(2, -2)$", "$(-1, 1)$"],
            answer: 0,
            hints: ["$x$좌표끼리, $y$좌표끼리 따로 생각해요.", "$\\frac{-3 + 5}{2}$, $\\frac{2 + (-4)}{2}$를 계산해요."],
            explain: "$\\left(\\frac{-3 + 5}{2}, \\frac{2 + (-4)}{2}\\right) = (1, -1)$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "중점의 좌표 = 두 끝점 좌표의 **평균**: $\\left(\\frac{x_1 + x_2}{2}, \\frac{y_1 + y_2}{2}\\right)$",
        },
      ],
    },
    {
      id: "ratio",
      title: "m : n으로 나누기",
      blocks: [
        {
          type: "widget",
          widget: "CoordLineSection",
          params: { A: [-2, 1], B: [4, 4], m: 2, n: 1, formula: "steps" },
          caption: "m과 n을 바꿔 보세요. m을 키우면 P는 어느 쪽으로 가나요?",
        },
        {
          type: "text",
          md: `선분을 **똑같은 칸 $m + n$개**로 나누고, A에서 $m$칸 간 곳에 P를 찍어요. 그러면 $\\overline{AP} : \\overline{PB} = m : n$이에요. 이런 P를 선분 AB를 **$m : n$으로 내분하는 점**이라고 해요. '내분'은 선분 *안*에서 나눈다는 뜻이에요.

전체가 $m + n$칸이니, P는 A에서 출발해 **전체의 $\\frac{m}{m + n}$만큼** 간 곳이에요. 초등학교 비례배분과 같은 생각이에요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "선분 AB를 $3 : 1$로 내분하는 점 P는 A에서 출발해 선분 전체의 얼마만큼 간 곳일까요?",
            choices: ["$\\frac{3}{4}$", "$\\frac{1}{4}$", "$\\frac{1}{3}$", "$\\frac{3}{1}$"],
            answer: 0,
            hints: ["선분이 모두 몇 칸으로 나뉘었는지부터 세요.", "전체 $3 + 1$칸 가운데 A 쪽이 $3$칸이에요."],
            explain: "전체가 $3 + 1 = 4$칸이고 A에서 $3$칸 갔으니 $\\frac{3}{4}$이에요. P는 B에 더 가까워요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$m : n$ 내분점 = 선분을 $m + n$칸으로 나눠 A에서 $m$칸 간 곳 = 전체의 $\\frac{m}{m + n}$ 지점",
        },
      ],
    },
    {
      id: "shadow",
      title: "그림자로 좌표 구하기",
      blocks: [
        {
          type: "widget",
          widget: "CoordLineSection",
          params: { A: [-2, 1], B: [4, 4], m: 2, n: 1, shadows: true, formula: "steps" },
          caption: "x축의 그림자도 주황 2칸 : 보라 1칸으로 나뉘나요? y축은요?",
        },
        {
          type: "anim",
          anim: "H1SectionStairs",
          caption: "똑같이 나눈 칸마다 그린 작은 계단이 그림자를 어떻게 나누는지 보세요.",
        },
        {
          type: "check",
          key: "shadow.see",
          question: {
            kind: "choice",
            prompt: "그림에서 A는 그대로 두고 B만 위로 3칸 올려 B$(4, 7)$로 옮겼어요. 그 줄을 다시 $2 : 1$로 나누면 P는 어디일까요?",
            choices: ["$(2, 6)$", "$(2, 5)$", "$(4, 5)$", "$(2, 3)$"],
            answer: 1,
            hints: ["B를 위로만 옮겼어요. $x$축 그림자는 달라졌나요?", "$y$축 그림자는 이제 $1$부터 $7$까지예요. 똑같은 세 조각으로 나누면 한 조각은 몇 칸인가요?"],
            explain: "$x$축 그림자는 $-2$부터 $4$까지 그대로라 $x$좌표는 $2$예요. $y$축 그림자는 $1$부터 $7$까지 $2$칸씩 세 조각이니, A 쪽 두 조각 끝은 $1 + 4 = 5$예요. B가 3칸 올라가도 P는 3칸의 $\\frac{2}{3}$인 2칸만 올라가요.",
          },
        },
        {
          type: "text",
          md: `B를 옮겨도, 줄이 비스듬해도 **그림자는 줄과 같은 비로** 나뉘어요. 그래서 $x$좌표와 $y$좌표를 수직선에서 하나씩 따로 구하면 돼요.

처음 그림의 A$(-2, 1)$, B$(4, 4)$, $2 : 1$이면

- $x$: $-2$에서 $4$까지 $6$칸, 그 $\\frac{2}{3}$는 $4$칸 → $-2 + 4 = 2$
- $y$: $1$에서 $4$까지 $3$칸, 그 $\\frac{2}{3}$는 $2$칸 → $1 + 2 = 3$

그래서 P$(2, 3)$이에요.`,
        },
        {
          type: "check",
          key: "shadow.2",
          question: {
            kind: "numeric",
            prompt: "두 점 A$(-1, 5)$, B$(5, -1)$에 대하여 선분 AB를 $1 : 2$로 내분하는 점의 $x$좌표는 얼마일까요?",
            answer: 1,
            hints: ["x축 그림자만 봐요. $-1$에서 $5$까지 몇 칸인가요?", "전체 $6$칸의 $\\frac{1}{3}$만큼 $-1$에서 오른쪽으로 가요."],
            explain: "$-1$에서 $5$까지 $6$칸, 그 $\\frac{1}{3}$은 $2$칸이에요. $-1 + 2 = 1$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "내분점의 $x$좌표 = $x$축 그림자를 같은 비로 나눈 점\n내분점의 $y$좌표 = $y$축 그림자를 같은 비로 나눈 점\n좌표마다 **수직선 문제 하나**씩이에요.",
        },
      ],
    },
    {
      id: "formula",
      title: "그림에 이름 붙이기: 내분점 공식",
      blocks: [
        {
          type: "widget",
          widget: "CoordLineSection",
          params: { A: [1, 0], B: [5, 4], m: 1, n: 3, view: [-1, 7, -2, 6] },
          caption: "값 표시줄을 보면서 m을 1씩 늘려 보세요. m은 A와 B 중 누구의 좌표와 곱해지나요?",
        },
        {
          type: "text",
          md: `그림자에서 한 계산("A에서 출발해 전체 칸의 $\\frac{m}{m + n}$만큼 가기")을 기호로 쓰면 $x_1 + \\frac{m}{m + n}(x_2 - x_1)$이에요. 위 그림의 값 표시줄은 이것을 통분해 정리한 꼴을 보여 줘요.`,
        },
        { type: "math", tex: "x = \\frac{m x_2 + n x_1}{m + n}" },
        { type: "math", tex: "y = \\frac{m y_2 + n y_1}{m + n}" },
        {
          type: "callout",
          tone: "warn",
          title: "엇갈려 곱해요",
          md: "주황 $m$은 **B의 좌표**($x_2$)와, 보라 $n$은 **A의 좌표**($x_1$)와 곱해요. $m$이 클수록 P가 B 쪽으로 끌려가야 하니, B에 $m$이 붙어야 해요. 거꾸로 곱하면 $n : m$ 내분점이 나와요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "두 점 A$(1, 6)$, B$(6, 1)$에 대하여 선분 AB를 $2 : 3$으로 내분하는 점은 무엇일까요?",
            choices: ["$(3, 4)$", "$(4, 3)$", "$\\left(\\frac{7}{2}, \\frac{7}{2}\\right)$", "$(2, 5)$"],
            answer: 0,
            hints: ["$x = \\frac{2 \\cdot 6 + 3 \\cdot 1}{5}$이에요. 2는 B의 좌표와 곱해요.", "P는 A 쪽에 더 가까워야 해요($2 < 3$)."],
            explain: "$x = \\frac{2 \\cdot 6 + 3 \\cdot 1}{5} = 3$, $y = \\frac{2 \\cdot 1 + 3 \\cdot 6}{5} = 4$예요. 엇갈리지 않게 곱하면 $(4, 3)$이 나오는데, 그것은 $3 : 2$ 내분점이에요.",
          },
        },
      ],
    },
    {
      id: "centroid",
      title: "삼각형의 무게중심",
      blocks: [
        {
          type: "widget",
          widget: "CoordLineSection",
          params: { mode: "centroid", A: [-2, -1], B: [4, 0], C: [1, 4] },
          caption: "꼭짓점을 끌어 보세요. 세 선은 언제나 한 점 G에서 만나나요? 주황과 보라의 길이 비는요?",
        },
        {
          type: "text",
          md: `꼭짓점과 마주 보는 변의 중점을 이은 선을 **중선**이라고 해요. 세 중선은 한 점 G에서 만나고, G는 각 중선을 꼭짓점 쪽 2(주황) : 변 쪽 1(보라)로 나눠요. 이 점이 **무게중심**이에요(중2).

G는 A와 BC의 중점 M을 $2 : 1$로 내분하는 점이에요. M의 $x$좌표는 $\\frac{x_2 + x_3}{2}$이니, 내분점 공식에 넣으면 G의 $x$좌표는 **세 $x$좌표의 평균**이 돼요.`,
        },
        { type: "math", tex: "\\frac{2 \\cdot \\frac{x_2 + x_3}{2} + 1 \\cdot x_1}{3} = \\frac{x_1 + x_2 + x_3}{3}" },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "꼭짓점 C를 옮겨 무게중심 G가 별(★) $(2, 1)$에 오게 해 보세요.",
            widget: "CoordLineSection",
            params: { mode: "centroid", A: [-2, -1], B: [4, 0], C: [1, 4], target: [2, 1], lock: ["A", "B"] },
            goal: (s) => {
              const t = st(s);
              return !!t && t.mode === "centroid" && near(t.G[0], 2) && near(t.G[1], 1);
            },
            hints: ["G의 $x$좌표는 세 $x$좌표의 평균이에요. $\\frac{-2 + 4 + c}{3} = 2$가 되는 $c$를 찾아요.", "$y$좌표도 같은 방법으로: $\\frac{-1 + 0 + d}{3} = 1$이에요."],
            explain: "세 $x$좌표의 합이 $6$, 세 $y$좌표의 합이 $3$이어야 해요. $-2 + 4 + c = 6$에서 $c = 4$, $-1 + 0 + d = 3$에서 $d = 4$이니 C$(4, 4)$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "삼각형의 무게중심 = 세 꼭짓점 좌표의 평균: $\\left(\\frac{x_1 + x_2 + x_3}{3}, \\frac{y_1 + y_2 + y_3}{3}\\right)$",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-cross",
      question: "왜 m은 x₂와, n은 x₁과 곱해요? 거꾸로가 더 자연스러운데요.",
      answer: [
        {
          type: "text",
          md: "$3 : 1$로 나누면 P는 B 바로 앞에 있어요. 그러니 P의 좌표는 B의 좌표를 **더 많이** 닮아야 해요. 그래서 큰 수 $m = 3$이 B의 좌표에 붙어요. '$m$칸 간 쪽'이 아니라 '**$m$칸만큼 끌어당기는 쪽**'이 B라고 생각하면 쉬워요.",
        },
      ],
      children: [
        {
          id: "why-weighted",
          question: "이 공식이 평균이랑 닮았어요. 같은 거예요?",
          answer: [
            {
              type: "text",
              md: "네, **가중평균**이에요. 시험을 세 번 보아 90점, 한 번 보아 70점이면 평균은 $\\frac{3 \\cdot 90 + 1 \\cdot 70}{4} = 85$점이에요. 내분점은 두 끝점의 좌표를 $m$번, $n$번씩 세어 평균을 낸 것이에요. 중점은 한 번씩 센 보통 평균이고요.",
            },
          ],
          leadsTo: "e6-average",
        },
      ],
    },
    {
      id: "why-shadow",
      question: "왜 x좌표와 y좌표를 따로따로 나눠도 돼요?",
      answer: [
        {
          type: "text",
          md: "A, P, B에서 x축으로 내린 그림자 선(회색 점선)은 모두 나란해요. 나란한 선들이 두 직선을 자르면, 잘린 조각의 길이 비가 같아요. 그래서 선분이 $m : n$이면 x축 위 그림자도 $m : n$이에요.",
        },
      ],
      children: [
        {
          id: "why-parallel-ratio",
          question: "나란한 선이 자르면 왜 비가 같아요?",
          answer: [
            {
              type: "text",
              md: "그림자 선과 선분이 만드는 작은 삼각형과 큰 삼각형이 **닮음**이기 때문이에요. 닮은 도형은 모든 길이가 같은 비율로 늘어나요. 중2에서 '평행선과 선분의 길이의 비'로 배웠어요.",
            },
          ],
          leadsTo: "m2-parallel-line-ratio",
        },
      ],
    },
    {
      id: "why-total",
      question: "m : n이라면서 왜 m/n이 아니라 m/(m + n)이에요?",
      answer: [
        {
          type: "text",
          md: "$m : n$은 '부분 : 부분'이에요. 전체는 두 부분을 합친 $m + n$칸이에요. 사탕 12개를 $2 : 1$로 나누면 전체 3묶음 가운데 2묶음, 곧 $\\frac{2}{3}$인 8개를 받는 것과 같아요.",
        },
      ],
      children: [
        {
          id: "why-distribution",
          question: "비례배분은 어떻게 했었죠?",
          answer: [
            {
              type: "text",
              md: "전체를 $a : b$로 나눌 때 한쪽은 전체의 $\\frac{a}{a + b}$, 다른 쪽은 $\\frac{b}{a + b}$를 가져요. 선분을 나누는 것은 '길이'를 비례배분하는 것과 같아요.",
            },
          ],
          leadsTo: "e6-proportional-distribution",
        },
      ],
    },
    {
      id: "why-learn",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "화면 속 캐릭터가 A에서 B로 움직이는 애니메이션은 매 순간 '전체의 몇 분의 몇 지점'을 계산해요. 두 색을 섞어 중간 색을 만들 때도 같은 계산을 써요. 고3에서는 이 공식이 **벡터**로 이어져요.",
        },
      ],
      children: [
        {
          id: "why-real-balance",
          question: "무게중심이 진짜 무게의 중심이에요?",
          answer: [
            {
              type: "text",
              md: "네. 고르게 두꺼운 삼각형 판을 G 한 점에서 손가락으로 받치면 기울지 않고 균형을 잡아요. 그래서 '무게중심'이라는 이름이 붙었어요.",
            },
          ],
          leadsTo: "m2-midpoint-centroid",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "warmup-mid",
      title: "몸풀기: 한가운데",
      level: 1,
      question: {
        kind: "choice",
        prompt: "두 점 A$(2, -1)$, B$(6, 3)$을 잇는 선분의 중점은 무엇일까요?",
        choices: ["$(4, 1)$", "$(2, 2)$", "$(8, 2)$", "$(4, 2)$"],
        answer: 0,
        hints: ["$x$좌표끼리 더해서 2로 나눠요.", "$y$좌표: $\\frac{-1 + 3}{2}$이에요."],
        explain: "$\\left(\\frac{2 + 6}{2}, \\frac{-1 + 3}{2}\\right) = (4, 1)$이에요.",
      },
    },
    {
      id: "warmup-shadow",
      title: "몸풀기: 그림자 나누기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "원점 O$(0, 0)$와 B$(9, 6)$을 잇는 선분을 $2 : 1$로 내분하는 점의 $x$좌표는 얼마일까요?",
        answer: 6,
        hints: ["x축 그림자는 $0$에서 $9$까지예요.", "전체 $9$칸의 $\\frac{2}{3}$이에요."],
        explain: "$0$에서 $9$까지 $9$칸의 $\\frac{2}{3}$는 $6$칸이에요. 공식으로도 $\\frac{2 \\cdot 9 + 1 \\cdot 0}{3} = 6$이에요.",
      },
    },
    {
      id: "hit-star",
      title: "별에 맞추기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "칸 수 $m$, $n$을 바꿔 초록 점 P가 별(★) $(0, 2)$에 오게 해 보세요.",
        widget: "CoordLineSection",
        params: { A: [-2, 1], B: [4, 4], m: 1, n: 1, target: [0, 2], lock: ["A", "B"] },
        goal: (s) => {
          const t = st(s);
          return !!t && t.mode === "inner" && near(t.P[0], 0) && near(t.P[1], 2);
        },
        hints: ["x축 그림자로 생각해요. $-2$에서 $4$까지 $6$칸 중 별은 A에서 몇 칸 갔나요?", "A에서 $2$칸, B까지 $4$칸 남았어요. $2 : 4$와 같은 비는요?"],
        explain: "별은 A에서 전체의 $\\frac{2}{6} = \\frac{1}{3}$ 지점이에요. 그래서 $m : n = 1 : 2$(또는 $2 : 4$, $3 : 6$)예요. 확인: $\\frac{1 \\cdot 4 + 2 \\cdot (-2)}{3} = 0$, $\\frac{1 \\cdot 4 + 2 \\cdot 1}{3} = 2$예요.",
      },
    },
    {
      id: "centroid-sum",
      title: "무게중심 좌표",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "세 점 A$(1, 5)$, B$(-3, 2)$, C$(5, -1)$을 꼭짓점으로 하는 삼각형의 무게중심이 $(a, b)$일 때, $a + b$의 값은 얼마일까요?",
        answer: 3,
        hints: ["무게중심 = 세 좌표의 평균이에요.", "$a = \\frac{1 + (-3) + 5}{3}$, $b = \\frac{5 + 2 + (-1)}{3}$이에요."],
        explain: "$a = \\frac{3}{3} = 1$, $b = \\frac{6}{3} = 2$이므로 $a + b = 3$이에요.",
      },
    },
    {
      id: "boss-reverse",
      title: "보스: 거꾸로 찾기",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "점 A$(-2, 3)$과 점 B$(p, q)$를 잇는 선분 AB를 $2 : 1$로 내분하는 점이 P$(2, 1)$이에요. $p + q$의 값은 얼마일까요?",
        figure: {
          anim: "H1FigSectionRatio",
          params: { a: [-2, 3], p: [2, 1], m: 2, n: 1 },
          alt: "오른쪽 아래로 기울어진 선분 AB가 있고, 왼쪽 위 끝이 A(-2, 3)이에요. 선분 위의 점 P(2, 1)이 선분을 A 쪽 2, B 쪽 1의 비로 나눠요. 오른쪽 아래 끝점은 B(p, q)라고만 적혀 있어요.",
        },
        answer: 4,
        hints: ["공식에 넣어요: $\\frac{2p + 1 \\cdot (-2)}{3} = 2$.", "$y$좌표도: $\\frac{2q + 1 \\cdot 3}{3} = 1$이에요."],
        explain: "$\\frac{2p - 2}{3} = 2$에서 $p = 4$, $\\frac{2q + 3}{3} = 1$에서 $q = 0$이에요. 그래서 $p + q = 4$예요. 그림으로도 볼 수 있어요. x축 그림자에서 A$(-2)$부터 P$(2)$까지 $4$칸이 주황 2몫이니 1몫은 $2$칸이에요. P에서 보라 1몫, 곧 $2$칸 더 가면 $4$예요.",
      },
    },
  ],

  outro: [
    {
      scene: "outdoors",
      actors: [{ who: "harin", mood: "surprised" }, { who: "junho", mood: "happy", pose: "point" }],
      prop: { item: "paper", label: "전체 3칸 중 아래쪽 2칸" },
      lines: [
        { who: "harin", text: "2 : 3이면 5분의 2밖에 못\u00a0올라간 거였어!" },
        { who: "junho", text: "3칸으로 나눠서 2칸 올라가면 딱이야. 아래쪽 2, 위쪽 1!" },
      ],
    },
    {
      scene: "outdoors",
      actors: [{ who: "minseo", mood: "happy" }, { who: "doyun", mood: "proud", pose: "point" }],
      lines: [
        { who: "minseo", text: "$m : n$으로 나눈 점은 전체의 $\\frac{m}{m + n}$ 지점이야." },
        { who: "doyun", text: "좌표를 그림자에서 하나씩 구하면 전망대는 P$(2, 3)$이야." },
      ],
    },
  ],
  summary: {
    picture: { anim: "H1SectionStairs" },
    tex: "\\text{P}\\left(\\frac{m x_2 + n x_1}{m + n}, \\frac{m y_2 + n y_1}{m + n}\\right)",
    line: "선분을 나눈 비는 x축·y축 그림자에서도 같아서, 좌표를 하나씩 구해요.",
  },
};

export default lesson;
