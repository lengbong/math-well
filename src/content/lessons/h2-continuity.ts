/**
 * 함수의 연속(고2 미적분I, 함수의 극한과 연속).
 * 그림 언어: "펜을 떼지 않고 그리기". 펜이 이음매에서 떨어지면(빨간 점선) 불연속, 그대로 지나가면 연속.
 * 사잇값 정리는 '양 끝 부호가 다른 구간(주황 띠)을 반씩 좁히기'로 손에 쥔다.
 * 흐름: 펜으로 그리기 → 연속의 세 조건 → 구간에서 연속인 함수 → 사잇값 정리 → 반씩 좁혀 근 가두기
 * 위젯: H2LimitJoinPieces, H2LimitIvtHalving, FuncRationalAsymptote(고1)
 */
import type { Lesson } from "@/content/types";
import type { H2LimitJoinPiecesState } from "@/widgets/H2LimitJoinPieces";
import type { H2LimitIvtHalvingState } from "@/widgets/H2LimitIvtHalving";

const join = (s: unknown): H2LimitJoinPiecesState | null =>
  s && typeof s === "object" && "continuous" in s && "pieces" in s ? (s as H2LimitJoinPiecesState) : null;
const ivt = (s: unknown): H2LimitIvtHalvingState | null =>
  s && typeof s === "object" && "signChange" in s && "width" in s ? (s as H2LimitIvtHalvingState) : null;

const lesson: Lesson = {
  conceptId: "h2-continuity",

  hook: {
    title: "10℃에서 20℃로 오른 날",
    comic: [
      {
        scene: "outdoors",
        narration: "봄날의 기온 기록",
        actors: [{ who: "doyun", mood: "happy" }, { who: "minseo", mood: "neutral" }],
        prop: { item: "thermometer", label: "9시 10℃ → 2시 20℃" },
        lines: [
          { who: "doyun", text: "아침 9시엔 $10$℃였는데 낮\u00a02시엔 $20$℃까지 올랐어." },
          { who: "minseo", text: "한 시간마다 적어 둔 기록도 있어." },
        ],
      },
      {
        scene: "outdoors",
        actors: [{ who: "harin", mood: "neutral", pose: "point" }, { who: "junho", mood: "surprised" }],
        prop: { item: "paper", label: "10 · 11 · 13 · 16 · 18 · 20℃" },
        lines: [
          { who: "harin", text: "왜 $15$℃는 없지? 아, 한\u00a0번도 $15$℃인 적이 없었던 거네." },
          { who: "junho", text: "어? 그럼 $13$℃에서 $16$℃로 순간\u00a0이동이라도 했어?" },
        ],
      },
      {
        scene: "outdoors",
        actors: [{ who: "doyun", mood: "thinking", pose: "think" }, { who: "harin", mood: "thinking" }],
        lines: [{ who: "doyun", text: "$13$℃에서 $16$℃가 되는 동안, 딱 $15$℃였던 순간이 반드시 있었을까?" }],
      },
    ],
    md: "아래 그래프를 '펜으로 그리기'로 왼쪽부터 따라 그려 보세요. 펜을 떼지 않고 끝까지 갈 수 있나요?",
    widget: { widget: "H2LimitJoinPieces", params: { pieces: "shift", k: -1, lock: true, checklist: false } },
  },

  steps: [
    {
      id: "pen",
      title: "펜을 떼지 않고 그리기",
      blocks: [
        {
          type: "widget",
          widget: "H2LimitJoinPieces",
          params: { pieces: "shift", k: -1, checklist: false },
          caption: "펜으로 그리기를 끝까지 옮겨 보세요. 이음매에서 펜을 떼야 하나요? k를 바꿔 펜을 떼지 않아도 되게 해 보세요.",
        },
        {
          type: "text",
          md: "왼쪽 초록 조각은 $x = 1$에서 높이 2로 다가가요. 오른쪽 보라 조각은 $x = 1$에서 높이 $1 + k$에서 시작해요. 두 높이가 다르면 펜을 들어 옮겨야 해요(빨간 점선).\n\n$1 + k$가 2와 같아지도록 $k$를 맞추면 두 조각이 높이 2에서 딱 만나서, 펜을 떼지 않고 지나갈 수 있어요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "그래프가 $x = a$에서 **끊어지지 않고 이어져** 펜을 떼지 않고 지나갈 수 있으면 함수가 $x = a$에서 **연속**이라고 해요. 끊어지면 **불연속**이라고 해요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$f(x) = \\begin{cases} x + 1 & (x < 1) \\\\ x^2 + k & (x \\ge 1) \\end{cases}$이 $x = 1$에서 끊어지지 않으려면 $k$는 얼마여야 할까요?",
            answer: 1,
            hints: ["왼쪽 조각은 $x = 1$에 다가가면 높이가 얼마가 되나요?", "오른쪽 조각의 $x = 1$에서의 값 $1 + k$가 그 높이와 같아야 해요."],
            explain: "왼쪽 조각은 높이 $1 + 1 = 2$로 다가가고, 오른쪽 조각은 $1^2 + k = 1 + k$에서 시작해요. $1 + k = 2$에서 $k = 1$이에요.",
          },
        },
      ],
    },
    {
      id: "three-conditions",
      title: "연속의 세 조건",
      blocks: [
        {
          type: "widget",
          widget: "H2LimitJoinPieces",
          params: { pieces: "hole", k: 3 },
          caption: "아래 체크리스트를 보세요. 그래프의 구멍과 검은 점 ●이 떨어져 있어요. k를 바꿔 세 조건을 모두 ✔로 만들어 보세요.",
        },
        {
          type: "text",
          md: "이 함수는 $x = 1$에서 값이 $k$로 정해져 있어서 ① 함숫값은 있어요. 양쪽에서 다가가는 높이도 둘 다 2라서 ② 극한값 2도 있어요.\n\n그런데 $k \\ne 2$이면 검은 점이 구멍에서 떨어져 있어 펜을 떼야 해요. ③ **극한값과 함숫값이 같아야** 비로소 이어져요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "x = a에서 연속",
          md: "함수 $f(x)$가 다음 세 조건을 모두 만족하면 $x = a$에서 **연속**이라고 해요.\n\n- ① $x = a$에서 함숫값 $f(a)$가 정의되어 있다\n- ② 극한값 $\\lim_{x \\to a} f(x)$가 존재한다\n- ③ $\\lim_{x \\to a} f(x) = f(a)$",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$f(x) = \\begin{cases} x + 1 & (x \\ne 1) \\\\ 3 & (x = 1) \\end{cases}$이 $x = 1$에서 불연속인 까닭은 무엇일까요?",
            choices: ["조건 ①: $f(1)$이 정의되지 않아서", "조건 ②: 극한값이 존재하지 않아서", "조건 ③: 극한값과 함숫값이 달라서", "사실 연속이에요"],
            answer: 2,
            hints: ["$f(1) = 3$은 정해져 있어요.", "$x$가 1에 다가가면 $x + 1$은 어디로 가나요?"],
            explain: "$f(1) = 3$으로 ①은 만족하고, $\\lim_{x \\to 1}(x + 1) = 2$로 ②도 만족해요. 하지만 $2 \\ne 3$이라 ③을 만족하지 않아 불연속이에요.",
          },
        },
      ],
    },
    {
      id: "on-interval",
      title: "구간 전체에서 이어진 함수",
      blocks: [
        {
          type: "widget",
          widget: "FuncRationalAsymptote",
          params: { k: 1, p: 1, q: 0, lock: true, ghost: false, walker: true, walkerX: 2 },
          caption: "이 곡선은 어디에서 끊어져 있나요? 파란 점을 끌어 보면, 그 밖의 곳에서는 끊기지 않고 따라갈 수 있나요?",
        },
        {
          type: "text",
          md: "$y = \\frac{1}{x - 1}$은 $x = 1$에서 분모가 0이라 값이 없어요(①이 깨져요). 그 밖의 모든 곳에서는 이어져 있어요.\n\n어떤 구간의 모든 점에서 연속이면 **그 구간에서 연속**이라 하고, 그런 함수를 **연속함수**라 해요. $a \\le x \\le b$를 **닫힌구간** $[a, b]$, $a < x < b$를 **열린구간** $(a, b)$로 써요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "- 다항함수($x^2 - 3x + 1$ 같은 함수)는 **모든 실수에서 연속**이에요.\n- 두 연속함수의 합·차·곱, 상수배도 연속이에요.\n- 몫 $\\frac{f(x)}{g(x)}$는 **$g(x) \\ne 0$인 곳에서** 연속이에요. 그래서 유리함수는 분모가 0이 되는 곳에서만 끊어져요.",
        },
        {
          type: "reveal",
          label: "더 알아보기: 최대·최소 정리",
          blocks: [
            {
              type: "text",
              md: "함수 $f(x)$가 **닫힌구간** $[a, b]$에서 연속이면, $f(x)$는 그 구간에서 반드시 **최댓값과 최솟값**을 가져요. 끊어지지 않은 선을 양 끝까지 그리면 어딘가에 가장 높은 점과 가장 낮은 점이 생기니까요. 열린구간이거나 끊어진 곳이 있으면 성립하지 않을 수 있어요(예: $(0, 1)$에서 $y = x$는 최댓값이 없어요).",
            },
          ],
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "함수 $f(x) = \\frac{x + 1}{x^2 - 4}$이 불연속인 $x$의 값을 모두 고르면 무엇일까요?",
            choices: ["$x = -1$", "$x = 2$", "$x = -2$, $x = 2$", "$x = -2$, $x = -1$, $x = 2$"],
            answer: 2,
            hints: ["유리함수는 분모가 0이 되는 곳에서만 끊어져요.", "$x^2 - 4 = (x - 2)(x + 2)$예요."],
            explain: "분모 $x^2 - 4 = (x - 2)(x + 2)$가 0이 되는 $x = 2$, $x = -2$에서 함숫값이 없어 불연속이에요. $x = -1$은 분자가 0이 될 뿐 값 0이 있으니 연속이에요.",
          },
        },
      ],
    },
    {
      id: "ivt",
      title: "사잇값 정리",
      blocks: [
        {
          type: "widget",
          widget: "H2LimitIvtHalving",
          params: { fn: "sqrt2", halving: false, level: true, k: 1 },
          caption: "주황 가로선을 위아래로 옮겨 보세요. 선이 빨강 끝(f(0))과 파랑 끝(f(2)) 높이 사이에 있으면 그래프와 몇 번 만나나요?",
        },
        {
          type: "text",
          md: "$f(x) = x^2 - 2$는 닫힌구간 $[0, 2]$에서 연속이고, $f(0) = -2$, $f(2) = 2$예요. 끊어지지 않은 선이 높이 −2에서 2까지 가려면 그 **사이의 모든 높이를 한 번은 지나야** 해요. 가로선을 어디에 두어도 적어도 한 번은 만나요.\n\n기온 이야기도 똑같아요. 10℃에서 20℃로 이어지게 변했으니 15℃인 순간이 반드시 있어요.",
        },
        {
          type: "anim",
          anim: "H2ContinuityTemperature",
          caption: "기록을 펜으로 이을 때와 펜을 떼고 뛰어넘을 때, 온도계가 15℃를 지나는지 보세요.",
        },
        {
          type: "check",
          key: "ivt.see",
          question: {
            kind: "choice",
            prompt: "모든 것이 기온처럼 변하지는 않아요. 다음 중 괄호 안의 값을 **건너뛸 수 있는** 것은 어느 것일까요?",
            choices: [
              "빗물 통의 물 높이가 10 cm에서 20 cm로 (15 cm)",
              "교통카드를 충전해 잔액이 2000원에서 10000원으로 (6000원)",
              "출발한 버스의 속력이 시속 0 km에서 60 km로 (시속 30 km)",
              "식어 가는 보리차의 온도가 80℃에서 30℃로 (50℃)",
            ],
            answer: 1,
            hints: ["그림에서 15℃를 건너뛴 것은 펜을 어떻게 했을 때였나요?", "조금씩 변하지 않고 한 번에 툭 바뀌는 것을 찾아요."],
            explain: "충전하면 잔액은 2000원에서 10000원으로 한 번에 뛰어요. 그래프로 그리면 펜을 떼야 하니 6000원을 건너뛰어요. 물 높이, 속력, 온도는 끊기지 않고 변해서 괄호 안의 값을 꼭 지나요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "사잇값 정리",
          md: "함수 $f(x)$가 닫힌구간 $[a, b]$에서 연속이고 $f(a) \\ne f(b)$이면, $f(a)$와 $f(b)$ 사이의 임의의 값 $k$에 대하여 $f(c) = k$인 $c$가 열린구간 $(a, b)$에 **적어도 하나** 있어요.\n\n특히 $f(a)$와 $f(b)$의 부호가 다르면($f(a)f(b) < 0$) 방정식 $f(x) = 0$은 $(a, b)$에서 적어도 하나의 실근을 가져요.",
        },
        {
          type: "check",
          key: "ivt.3",
          question: {
            kind: "choice",
            prompt: "방정식 $x^3 + x - 1 = 0$의 실근이 반드시 있는 구간은 어느 것일까요?",
            choices: ["$(-2, -1)$", "$(-1, 0)$", "$(0, 1)$", "$(1, 2)$"],
            answer: 2,
            hints: ["$f(x) = x^3 + x - 1$에 구간의 양 끝을 넣어 부호를 봐요."],
            explain: "$f(0) = -1 < 0$, $f(1) = 1 > 0$이라 부호가 달라요. $f$는 다항함수라 연속이니 사잇값 정리로 $(0, 1)$에 실근이 있어요. 다른 구간은 양 끝의 부호가 같아요(예: $f(-1) = -3$, $f(-2) = -11$).",
          },
        },
      ],
    },
    {
      id: "halving",
      title: "반씩 좁혀 근 가두기",
      blocks: [
        {
          type: "widget",
          widget: "H2LimitIvtHalving",
          params: { fn: "sqrt2" },
          caption: "가운데 점의 부호를 보고, 양 끝 부호가 다른 반쪽을 골라 보세요. 주황 띠를 폭 1/8까지 좁힐 수 있나요?",
        },
        {
          type: "text",
          md: "사잇값 정리는 근이 '있다'는 것만 알려 줘요. 그래도 이걸 되풀이하면 근을 찾을 수 있어요. 구간을 반으로 나눠 가운데 값의 부호를 보고, **양 끝 부호가 다른 쪽**을 남기면 근은 그 안에 갇혀 있어요.\n\n$[0, 2]$에서 시작하면 $[1, 2]$, $[1, 1.5]$, $[1.25, 1.5]$, …로 좁아져요. $x^2 - 2 = 0$의 양수 근 $\\sqrt{2} \\approx 1.414$가 계속 띠 안에 있어요.",
        },
        {
          type: "callout",
          tone: "story",
          md: "이 방법을 **이분법**이라 해요. 한 번 할 때마다 폭이 반으로 줄어서 10번이면 폭이 처음의 $\\frac{1}{1024}$이 돼요. 공학용 계산기나 컴퓨터가 방정식의 근을 구할 때 쓰는 기본 방법 가운데 하나예요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$[0, 2]$에서 시작해 반 고르기를 세 번 하면 $[1.25, 1.5]$예요. 한 번 더 골라 폭 $\\frac{1}{8}$인 구간에 $\\sqrt{2}$를 가두면, 이 구간의 왼쪽 끝은 얼마일까요?",
            answer: 1.375,
            hints: ["$[1.25, 1.5]$의 가운데는 1.375예요. $f(1.375)$의 부호를 봐요.", "$f(1.375) = 1.890625 - 2 \\approx -0.11$로 음수예요. 양 끝 부호가 다른 쪽은 어느 반쪽인가요?"],
            explain: "가운데 $1.375$에서 $f(1.375) \\approx -0.11 < 0$이고 $f(1.5) = 0.25 > 0$이라 $[1.375, 1.5]$를 남겨요. 왼쪽 끝은 1.375예요. 실제로 $\\sqrt{2} \\approx 1.414$가 이 안에 있어요.",
          },
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-use",
      question: "연속은 이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "연속이면 **사잇값 정리**를 쓸 수 있어요. 방정식을 직접 풀지 못해도 '근이 이 구간에 있다'를 증명할 수 있고, 이분법으로 근의 값을 원하는 만큼 정확하게 구할 수 있어요. 또 곧 배울 미분은 연속인 곳에서만 할 수 있어요.",
        },
      ],
      children: [
        {
          id: "why-cubic-hard",
          question: "삼차방정식은 그냥 풀면 되지 않아요?",
          answer: [
            {
              type: "text",
              md: "$x^3 - 3x + 1 = 0$처럼 인수분해가 안 되는 방정식이 많아요. 이럴 때 양 끝 부호만 보면 근이 어느 구간에 몇 개 있는지 알 수 있어요. 고1에서 배운 인수정리로 풀리는 방정식은 오히려 운이 좋은 경우예요.",
            },
          ],
          leadsTo: "h1-higher-degree-equation",
        },
      ],
    },
    {
      id: "why-three",
      question: "그래프가 이어져 보이면 되지, 왜 조건이 세 개나 필요해요?",
      answer: [
        {
          type: "text",
          md: "'이어져 보인다'는 눈으로 보는 것이라 정확하지 않아요. 아주 작은 구멍은 그림으로 안 보이고, 그래프를 그릴 수 없는 함수도 있어요. 세 조건은 '펜을 떼지 않는다'를 **극한으로 정확하게** 바꿔 말한 것이에요: 근처의 값이 다가가는 곳(극한값)에 실제 점(함숫값)이 있어야 해요.",
        },
      ],
      children: [
        {
          id: "why-limit-again",
          question: "극한값이 존재한다는 건 무슨 뜻이었죠?",
          answer: [
            {
              type: "text",
              md: "$x$가 $a$에 왼쪽에서 다가갈 때와 오른쪽에서 다가갈 때 $f(x)$가 **같은 한 값**에 다가간다는 뜻이에요. 좌극한과 우극한이 다르면 극한값이 없어서 ②가 깨져요.",
            },
          ],
          leadsTo: "h2-function-limit",
        },
      ],
    },
    {
      id: "why-ivt-obvious",
      question: "사잇값 정리는 너무 당연한 거 아니에요?",
      answer: [
        {
          type: "text",
          md: "**연속**이라는 조건이 있어서 당연해 보이는 거예요. 조건이 빠지면 틀려요. $f(x) = \\frac{1}{x}$은 $f(-1) = -1$, $f(1) = 1$로 부호가 다르지만 $f(x) = 0$인 $x$가 없어요. $x = 0$에서 끊어져서 0을 '건너뛰기' 때문이에요.",
        },
      ],
      children: [
        {
          id: "why-jump-skip",
          question: "끊어진 곳에서는 왜 값을 건너뛸 수 있어요?",
          answer: [
            {
              type: "text",
              md: "끊어진 곳에서는 펜을 들어 다른 높이로 옮길 수 있어요. $\\frac{1}{x}$은 $x$가 0의 왼쪽에서 다가가면 음의 무한대로, 오른쪽에서 다가가면 양의 무한대로 가요. 세로 점근선을 사이에 두고 두 곡선이 떨어져 있어서 높이 0을 지나지 않아요.",
            },
          ],
          leadsTo: "h1-rational-function",
        },
      ],
    },
    {
      id: "why-polynomial-continuous",
      question: "다항함수는 왜 어디서나 연속이에요?",
      answer: [
        {
          type: "text",
          md: "$y = x$와 $y = c$(상수)는 직선이라 어디서나 이어져 있어요. 연속함수끼리 곱하거나 더한 것도 연속이니 $x \\cdot x = x^2$, $3x^2 - x + 5$처럼 **곱셈과 덧셈만으로 만든 다항식**은 모두 연속이에요. 극한의 성질 덕분에 $\\lim_{x \\to a} P(x) = P(a)$가 되거든요.",
        },
      ],
      children: [
        {
          id: "why-poly-build",
          question: "다항식은 꼭 곱셈과 덧셈으로만 만들어져요?",
          answer: [
            {
              type: "text",
              md: "네. 다항식은 $x$를 여러 번 곱한 $x^n$에 수를 곱하고(계수), 그것들을 더하고 뺀 식이에요. 나눗셈으로 $x$가 분모에 들어가면 다항식이 아니라 유리식이 돼요.",
            },
          ],
          leadsTo: "h1-polynomial-operations",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "find-k",
      title: "이음매 맞추기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$f(x) = \\begin{cases} x + 4 & (x < 2) \\\\ x^2 + k & (x \\ge 2) \\end{cases}$이 $x = 2$에서 연속이 되도록 하는 상수 $k$의 값은 얼마일까요?",
        answer: 2,
        hints: ["왼쪽 조각은 $x = 2$에 다가가면 높이가 얼마인가요?", "$f(2) = 4 + k$가 그 높이와 같아야 해요."],
        explain: "좌극한은 $2 + 4 = 6$, 우극한과 함숫값은 $2^2 + k = 4 + k$예요. 연속이려면 $4 + k = 6$, $k = 2$예요.",
      },
    },
    {
      id: "ivt-true",
      title: "반드시 참인 것",
      level: 1,
      question: {
        kind: "choice",
        prompt: "함수 $f(x)$가 닫힌구간 $[1, 3]$에서 연속이고 $f(1) = -2$, $f(3) = 4$예요. 다음 중 **반드시** 참인 것은 무엇일까요?",
        choices: ["$f(2) = 1$이에요", "$f(c) = 0$인 $c$가 $(1, 3)$에 정확히 하나 있어요", "$f(c) = 0$인 $c$가 $(1, 3)$에 적어도 하나 있어요", "$f(c) = 5$인 $c$가 $(1, 3)$에 있어요"],
        answer: 2,
        hints: ["사잇값 정리는 '적어도 하나'를 보장해요.", "5는 −2와 4 사이의 값인가요?"],
        explain: "0은 −2와 4 사이의 값이니 사잇값 정리로 $f(c) = 0$인 $c$가 적어도 하나 있어요. 몇 개인지(정확히 하나)는 알 수 없고, $f(2)$의 값도 알 수 없어요. 5는 사이의 값이 아니라 보장되지 않아요.",
      },
    },
    {
      id: "join-slope",
      title: "기울기로 이어 붙이기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "$f(x) = \\begin{cases} x^2 & (x < 2) \\\\ kx - 2 & (x \\ge 2) \\end{cases}$이 $x = 2$에서 연속이 되도록 $k$를 맞추고, 펜으로 끝까지 그려 확인해 보세요.",
        widget: "H2LimitJoinPieces",
        params: { pieces: "slope", k: 0 },
        goal: (s) => {
          const m = join(s);
          return !!m && m.pieces === "slope" && m.continuous;
        },
        hints: ["왼쪽 조각은 높이 $2^2 = 4$로 다가가요.", "$f(2) = 2k - 2$가 4가 되어야 해요."],
        explain: "좌극한은 $2^2 = 4$, $f(2)$와 우극한은 $2k - 2$예요. $2k - 2 = 4$에서 $k = 3$이에요.",
      },
    },
    {
      id: "trap-root",
      title: "근을 좁은 띠에 가두기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "방정식 $x^3 + x - 1 = 0$의 근이 $[0, 1]$에 있어요. 반 고르기로 근을 **폭 $\\frac{1}{8}$ 이하**인 구간에 가둬 보세요. 구간의 양 끝 부호는 늘 달라야 해요.",
        widget: "H2LimitIvtHalving",
        params: { fn: "cubic" },
        goal: (s) => {
          const m = ivt(s);
          return !!m && m.fn === "cubic" && m.width <= 0.125 && m.signChange;
        },
        hints: ["가운데 $x = 0.5$의 값은 음수예요. 그럼 근은 어느 반쪽에 있나요?", "세 번 고르면 폭이 $1 \\to \\frac{1}{2} \\to \\frac{1}{4} \\to \\frac{1}{8}$이 돼요."],
        explain: "$f(0.5) = -0.375 < 0$이라 $[0.5, 1]$, $f(0.75) \\approx 0.17 > 0$이라 $[0.5, 0.75]$, $f(0.625) \\approx -0.13 < 0$이라 $[0.625, 0.75]$예요. 근(약 0.682)이 이 폭 $\\frac{1}{8}$인 구간에 있어요.",
      },
    },
    {
      id: "boss-count-roots",
      title: "근은 몇 개?",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "방정식 $x^3 - 3x + 1 = 0$의 서로 다른 실근은 몇 개일까요? $f(x) = x^3 - 3x + 1$에 $x = -2, -1, 0, 1, 2$를 넣어 사잇값 정리로 판단해 보세요.",
        answer: 3,
        hints: ["$f(-2) = -1$, $f(-1) = 3$, $f(0) = 1$, $f(1) = -1$, $f(2) = 3$이에요.", "부호가 바뀌는 구간마다 근이 적어도 하나 있어요. 삼차방정식의 실근은 많아야 몇 개인가요?"],
        explain: "부호가 $(-2, -1)$, $(0, 1)$, $(1, 2)$에서 바뀌니 세 구간에 근이 적어도 하나씩, 모두 3개 이상 있어요. 삼차방정식의 근은 많아야 3개이니 서로 다른 실근은 정확히 3개예요.",
      },
    },
    {
      id: "boss-fill-hole",
      title: "구멍을 메우는 두 상수",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$f(x) = \\begin{cases} \\frac{x^2 + ax - 6}{x - 2} & (x \\ne 2) \\\\ b & (x = 2) \\end{cases}$이 $x = 2$에서 연속일 때, 상수 $a$, $b$에 대하여 $a + b$의 값은 얼마일까요?",
        answer: 6,
        hints: ["분모가 0으로 가는데 극한값이 있으려면 분자도 $x = 2$에서 0이어야 해요.", "$4 + 2a - 6 = 0$에서 $a$를 구하고, 약분해서 극한값을 구해요."],
        explain: "연속이면 극한값이 있어야 하니 분자가 $x = 2$에서 0: $4 + 2a - 6 = 0$, $a = 1$이에요. $\\frac{x^2 + x - 6}{x - 2} = x + 3 \\to 5$이고, 연속이려면 $b = f(2) = 5$예요. $a + b = 6$이에요.",
      },
    },
  ],

  outro: [
    {
      scene: "outdoors",
      actors: [{ who: "harin", mood: "surprised" }, { who: "junho", mood: "happy", pose: "cheer" }],
      lines: [
        { who: "harin", text: "기온은 끊기지 않고 변하니까, 기록에 없어도 $15$℃를 꼭 지났구나!" },
        { who: "junho", text: "역시 순간\u00a0이동은 없었네." },
      ],
    },
    {
      scene: "outdoors",
      actors: [{ who: "minseo", mood: "happy", pose: "point" }, { who: "doyun", mood: "happy" }],
      lines: [
        { who: "minseo", text: "이어진 그래프는 두 높이 사이를 빠짐없이 지나가." },
        { who: "doyun", text: "그럼 $17$℃였던 순간도 분명히 있었겠다." },
      ],
    },
  ],
  summary: {
    picture: { anim: "H2ContinuityTemperature" },
    tex: "\\lim_{x \\to a} f(x) = f(a)",
    line: "극한값과 함숫값이 같으면 연속이에요. 이어진 그래프는 양 끝 높이 사이의 모든 높이를 지나요.",
  },
};

export default lesson;
