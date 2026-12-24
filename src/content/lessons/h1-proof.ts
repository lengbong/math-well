/**
 * 명제의 증명과 절대부등식(고1 공통수학2).
 * 그림 두 가지를 끝까지 쓴다.
 * - 짝짓기 점판(SetLogicParityGrid): 짝수 = 둘씩 짝이 다 지어지는 수, 홀수 = 하나가 남는 수.
 *   한 변이 홀수인 정사각형은 꼭 하나가 남는다 → 대우를 이용한 증명, 그리고 √2의 귀류법에 쓴다.
 * - 바람개비 정사각형(SetLogicPinwheelSquare): (a + b)² = 4ab + (a − b)² — 구멍의 넓이는 음수가 될 수 없다 → 산술평균 ≥ 기하평균.
 */
import type { Lesson } from "@/content/types";
import type { SetLogicParityGridState } from "@/widgets/SetLogicParityGrid";
import type { SetLogicPinwheelSquareState } from "@/widgets/SetLogicPinwheelSquare";

const grid = (s: unknown): SetLogicParityGridState | null => (s && typeof s === "object" && "diff" in s && "a2" in s ? (s as SetLogicParityGridState) : null);
const pin = (s: unknown): SetLogicPinwheelSquareState | null => (s && typeof s === "object" && "hole" in s && "ab" in s ? (s as SetLogicPinwheelSquareState) : null);

const lesson: Lesson = {
  conceptId: "h1-proof",

  hook: {
    title: "아무리 해도 딱 맞지 않는 점",
    comic: [
      {
        scene: "classroom",
        actors: [{ who: "minseo", mood: "happy", pose: "point" }, { who: "doyun", mood: "thinking", pose: "think" }],
        prop: { item: "paper", label: "16개 · 18개" },
        lines: [
          { who: "minseo", text: "점 정사각형 하나와 똑같은 정사각형 둘, 점 수를 맞춰 보자." },
          { who: "doyun", text: "$4 \\times 4$는 16개, $3 \\times 3$ 두 개는 18개. 안 맞네." },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "doyun", mood: "proud", pose: "cheer" }, { who: "minseo", mood: "worried" }],
        prop: { item: "paper", label: "49개 · 50개" },
        lines: [
          { who: "doyun", text: "$7 \\times 7$은 49개, $5 \\times 5$ 두\u00a0개는 50개! 계속하면 언젠가 딱 맞아." },
          { who: "minseo", text: "아깝다고 꼭 맞게 될까? 해 본 것만으론 몰라." },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "junho", mood: "worried", pose: "think" }, { who: "doyun", mood: "thinking" }],
        lines: [
          { who: "junho", text: "끝이 없는데, 다 안 해 보고도 '절대 안 맞는다'를 알 수 있어?" },
        ],
      },
    ],
    md: "아래 그림에서 a와 b를 바꿔 보라 정사각형 하나와 파란 정사각형 둘의 **점 수를 똑같이** 만들어 보세요. 딱 맞는 쌍이 있다면 √2를 분수 $\\frac{a}{b}$로 쓸 수 있게 돼요(이유는 4단계에서 봐요).",
    widget: { widget: "SetLogicParityGrid", params: { mode: "root2", a: 4, b: 3 } },
  },

  steps: [
    {
      id: "words",
      title: "몇 번 해 보기 대신, 증명",
      blocks: [
        {
          type: "widget",
          widget: "SetLogicParityGrid",
          params: { mode: "square", n: 4 },
          caption: "한 변의 점 수 n을 1부터 9까지 바꿔 보세요. 짝 없는 빨간 점이 생기는 것은 n이 어떤 수일 때인가요?",
        },
        {
          type: "text",
          md: `점을 **둘씩 짝**지었을 때 다 짝지어지는 수가 짝수, **하나가 남는** 수가 홀수예요. 위 그림에서는 n이 홀수일 때만 점 하나가 남는 것 같아요.

하지만 1부터 9까지 해 본 것만으로는 100이나 1000에서도 그렇다고 장담할 수 없어요. 그래서 수학에서는 **증명**을 해요. 증명은 뜻이 정해진 말(**정의**)과 이미 참이라고 밝혀진 성질을 써서, 명제가 언제나 참임을 보이는 일이에요. 참임이 증명된 명제 가운데 기본이 되거나 다른 증명에 자주 쓰이는 것을 **정리**라고 해요.`,
        },
        {
          type: "text",
          md: `증명에 쓸 정의를 그림에서 읽어요. 정수 $k$에 대하여

- 짝수 = 2개씩 $k$묶음 = $2k$
- 홀수 = 2개씩 $k$묶음과 하나 = $2k + 1$`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "다음 가운데 **홀수**를 나타내는 식은 어느 것일까요? ($k$는 정수)",
            choices: ["$2k$", "$k + 1$", "$2k + 1$", "$k^2$"],
            answer: 2,
            hints: ["홀수는 둘씩 짝짓고 하나가 남는 수예요.", "'둘씩 $k$묶음'은 $2k$예요. 하나가 더 있으면?"],
            explain: "둘씩 $k$묶음($2k$)에 하나가 남으니 $2k + 1$이에요. $k + 1$이나 $k^2$은 $k$에 따라 짝수도 홀수도 돼요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "몇 개 확인한 것은 증명이 아니에요. **정의**에서 출발해 **모든 경우에** 성립함을 보이는 것이 증명이에요. 짝수 $= 2k$, 홀수 $= 2k + 1$.",
        },
      ],
    },
    {
      id: "odd-square",
      title: "홀수의 제곱은 홀수",
      blocks: [
        {
          type: "widget",
          widget: "SetLogicParityGrid",
          params: { mode: "square", n: 5 },
          caption: "n = 5일 때 노란 짝, 초록 짝, 빨간 점을 보세요. n을 7, 9로 바꿔도 빨간 점은 몇 개인가요?",
        },
        {
          type: "text",
          md: `n이 홀수면 줄마다 끝에 점이 하나씩 남아요(노란 짝 밖). 남은 세로 한 줄도 n개라서 둘씩(초록 짝) 묶으면 **또 하나**가 남아요. 그래서 빨간 점은 늘 1개예요.

이것을 식으로 쓰면 증명이 돼요. 홀수 $n = 2k + 1$이라 하면`,
        },
        { type: "math", tex: "n^2 = (2k+1)^2 = 4k^2 + 4k + 1" },
        { type: "math", tex: "= 2(2k^2 + 2k) + 1" },
        {
          type: "text",
          md: "그림의 색과 맞춰 보면 노란 짝의 점이 $4k^2 + 2k$개, 초록 짝의 점이 $2k$개, 빨간 점이 1개예요($n = 5$이면 $k = 2$라서 20개, 4개, 1개). $2k^2 + 2k$는 정수이니 $n^2$은 '둘씩 묶음 + 하나', 곧 홀수예요. $k$가 무엇이든 성립하니 **모든 홀수**에 대해 증명한 거예요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$9^2 = 81 = 2 \\times \\square + 1$에서 $\\square$에 들어갈 수를 구해 보세요.",
            answer: 40,
            hints: ["$n = 9 = 2k + 1$이면 $k = 4$예요.", "$\\square = 2k^2 + 2k$, 또는 $(81 - 1) \\div 2$."],
            explain: "$81 - 1 = 80 = 2 \\times 40$이라 $\\square = 40$이에요. 식으로는 $k = 4$일 때 $2k^2 + 2k = 32 + 8 = 40$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$n$이 홀수이면 $n^2$도 홀수예요. 그림: 줄마다 하나 남고, 남은 줄에서 또 하나 → 빨간 점 1개.",
        },
      ],
    },
    {
      id: "contrapositive",
      title: "대우를 이용한 증명",
      blocks: [
        {
          type: "widget",
          widget: "SetLogicParityGrid",
          params: { mode: "square", n: 6 },
          caption: "n²이 짝수(빨간 점 없음)인 정사각형을 모두 찾아보세요. 그때 n은 어떤 수였나요?",
        },
        {
          type: "text",
          md: `이번에 증명할 명제는 "**$n^2$이 짝수이면 $n$은 짝수이다**"예요($n$은 자연수). $n^2 = 2m$에서 바로 $n$을 꺼내기는 어려워요.

이럴 때 **대우**를 써요. 대우는 "$n$이 홀수이면 $n^2$은 홀수이다"이고, 이것은 바로 앞 단계에서 증명했어요. **명제와 대우는 참·거짓이 같으니** 원래 명제도 참이에요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "자연수 $n$에 대하여 '$n^2$이 3의 배수이면 $n$은 3의 배수이다'를 대우로 증명하려고 해요. 대신 증명할 명제는 어느 것일까요?",
            choices: ["$n$이 3의 배수이면 $n^2$은 3의 배수이다", "$n$이 3의 배수가 아니면 $n^2$은 3의 배수가 아니다", "$n^2$이 3의 배수가 아니면 $n$은 3의 배수가 아니다", "$n^2$이 3의 배수이면 $n$은 3의 배수가 아니다"],
            answer: 1,
            hints: ["대우 = 결론의 부정 → 가정의 부정."],
            explain: "결론 '$n$은 3의 배수'의 부정이 가정, 가정 '$n^2$은 3의 배수'의 부정이 결론이 돼요. 곧 '$n$이 3의 배수가 아니면 $n^2$은 3의 배수가 아니다'를 증명해요. $n = 3k + 1$, $3k + 2$를 넣어 보면 돼요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "**대우를 이용한 증명**: $p \\to q$가 어려우면 $\\mathord{\\sim}q \\to \\mathord{\\sim}p$를 증명해요. 둘은 참·거짓이 같아요.",
        },
      ],
    },
    {
      id: "contradiction",
      title: "귀류법: √2는 분수가 될 수 없다",
      blocks: [
        {
          type: "widget",
          widget: "SetLogicParityGrid",
          params: { mode: "root2", a: 7, b: 5, lock: true },
          caption: "7 × 7 = 49개와 5 × 5 두 묶음 = 50개. 아깝게 1 차이예요. 더 큰 수에서는 딱 같아질까요?",
        },
        {
          type: "anim",
          anim: "H1Root2HalfSquares",
          caption: "√2가 분수 $\\frac{a}{b}$라고 가정하고 정사각형으로 따라가 봐요. 어디에서 말이 안 되게 되나요?",
        },
        {
          type: "check",
          key: "contradiction.see",
          question: {
            kind: "choice",
            prompt: "이번에는 $\\sqrt{5} = \\frac{a}{b}$($a$, $b$는 서로소)라고 가정했어요. 이 가정과 **모순**이 되는 결과는 어느 것일까요?",
            choices: ["$a$도 $b$도 홀수이다", "$a$도 $b$도 5의 배수이다", "$a$는 5의 배수, $b$는 2의 배수이다", "$a$가 $b$보다 크다"],
            answer: 1,
            hints: ["서로소인 두 수는 공약수가 1뿐이에요.", "$a$,\u00a0$b$가 둘 다 5의 배수라면 공약수에 무엇이 들어갈까요?"],
            explain: "둘 다 5의 배수면 5가 공약수라서 서로소라는 가정과 부딪혀요. 짝수가 아니어도 공약수가 생기면 모순이에요. 실제로 따라가 보면 바로 이 결과가 나와서, $\\sqrt{5}$는 분수로 쓸 수 없어요.",
          },
        },
        {
          type: "text",
          md: `이렇게 결론을 부정했더니 **말이 안 되는 결과(모순)** 가 나오면, 결론이 참일 수밖에 없어요. 이런 증명 방법을 **귀류법**이라고 해요.

그림에서 본 √2를 글로 써 볼게요. **√2가 유리수라고 가정**해 봐요. 그러면 더 약분할 수 없는 분수, 곧 서로소인 두 자연수 $a$, $b$로 $\\sqrt{2} = \\frac{a}{b}$라 쓸 수 있어요. 양변을 제곱하면`,
        },
        { type: "math", tex: "a^2 = 2b^2" },
        {
          type: "text",
          md: `- $a^2$이 2의 배수, 곧 짝수예요. 앞 단계에서 증명한 대로 $a$도 짝수예요. $a = 2c$로 써요.
- 넣으면 $4c^2 = 2b^2$, 곧 $b^2 = 2c^2$이라 $b^2$도 짝수, 그래서 $b$도 짝수예요.
- $a$, $b$가 **둘 다 짝수**면 2로 약분돼요. 서로소라는 가정과 **모순**이에요.

그래서 √2는 유리수가 아니에요. 곧 **무리수**예요.`,
        },
        { type: "math", tex: "a = 2c \\;\\Rightarrow\\; b^2 = 2c^2" },
        {
          type: "check",
          key: "contradiction.5",
          question: {
            kind: "puzzle",
            prompt: "$b \\ge 3$인 범위에서 $a^2$과 $2b^2$의 **차이가 1**인 쌍을 찾아보세요. (딱 맞는 쌍은 절대 없다는 것을 방금 증명했어요.)",
            widget: "SetLogicParityGrid",
            params: { mode: "root2", a: 4, b: 3 },
            goal: (s) => {
              const g = grid(s);
              return !!g && g.mode === "root2" && g.b >= 3 && Math.abs(g.diff) === 1;
            },
            hints: ["$a \\div b$가 √2 ≈ 1.414에 가까워야 해요.", "$b = 5$일 때 $2b^2 = 50$이에요. 제곱해서 50에 가까운 수는?"],
            explain: "$a = 7$, $b = 5$이면 $49$와 $50$으로 1 차이예요. $\\frac{7}{5} = 1.4$는 √2에 아주 가깝지만 같지는 않아요. 아무리 큰 수에서도 딱 맞는 쌍이 없다는 것을 실험이 아니라 귀류법이 보장해요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "처음에 **'서로소'라고 가정**하는 것이 중요해요. 어떤 분수든 끝까지 약분하면 분자와 분모가 서로소가 되니, 이렇게 가정해도 잃는 것이 없어요. 모순은 바로 이 가정과 부딪혀요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "**귀류법**: 결론을 부정해 모순을 끌어내면, 원래 결론이 참이에요.",
        },
      ],
    },
    {
      id: "am-gm",
      title: "절대부등식: 구멍은 음수가 될 수 없다",
      blocks: [
        {
          type: "widget",
          widget: "SetLogicPinwheelSquare",
          params: { a: 3, b: 1 },
          caption: "a와 b를 바꿔 보세요. 가운데 노란 구멍이 사라지는 때는 언제인가요?",
        },
        {
          type: "text",
          md: `가로 $a$, 세로 $b$인 보라 타일 네 장을 바람개비처럼 붙이면 한 변이 $a + b$인 큰 정사각형이 되고, 가운데에 **노란 구멍**이 남아요. 구멍의 한 변은 두 길이의 차예요($a > b$이면 $a - b$). 넓이로 쓰면`,
        },
        { type: "math", tex: "(a+b)^2 = 4ab + (a-b)^2" },
        {
          type: "text",
          md: `구멍의 넓이 $(a-b)^2$은 **0보다 작을 수 없어요**(어떤 실수든 제곱하면 0 이상). 그래서 $(a+b)^2 \\ge 4ab$이고, 같아지는 것은 구멍이 없을 때, 곧 $a = b$일 때뿐이에요.

$a > 0$, $b > 0$이면 양변의 양의 제곱근을 비교해 $a + b \\ge 2\\sqrt{ab}$, 곧 아래 식을 얻어요. 왼쪽을 **산술평균**, 오른쪽을 **기하평균**이라고 해요.`,
        },
        { type: "math", tex: "\\frac{a+b}{2} \\ge \\sqrt{ab}" },
        {
          type: "text",
          md: "이렇게 **문자에 어떤 실수를 넣어도 항상 성립하는 부등식**을 **절대부등식**이라고 해요. $x^2 \\ge 0$이나 $a^2 + b^2 \\ge 2ab$도 절대부등식이에요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$a = 2$, $b = 8$일 때 기하평균 $\\sqrt{ab}$를 구해 보세요.",
            answer: 4,
            hints: ["$ab = 16$이에요.", "산술평균 $\\frac{2+8}{2} = 5$보다 크면 안 돼요."],
            explain: "$\\sqrt{2 \\times 8} = \\sqrt{16} = 4$예요. 산술평균 5보다 작아요. $a \\neq b$라서 같지 않아요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "산술평균과 기하평균의 관계는 **$a > 0$, $b > 0$** 일 때 써요. $a = -1$, $b = -4$이면 $\\frac{a+b}{2} = -2.5$인데 $\\sqrt{ab} = 2$라서 성립하지 않아요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "$a > 0$, $b > 0$일 때 $\\frac{a+b}{2} \\ge \\sqrt{ab}$ (등호는 $a = b$일 때). 증명의 핵심은 '구멍 $(a-b)^2 \\ge 0$'.",
        },
      ],
    },
    {
      id: "fence",
      title: "둘레가 같으면 정사각형이 가장 넓다",
      blocks: [
        {
          type: "widget",
          widget: "SetLogicPinwheelSquare",
          params: { mode: "sum", sum: 10, a: 2, step: 0.5 },
          caption: "a + b = 10으로 정해져 있어요. 가로 a를 바꿔 진한 보라 타일 한 장(밭)의 넓이가 가장 클 때를 찾아보세요.",
        },
        {
          type: "text",
          md: `길이 20 m인 울타리로 직사각형 밭을 두르면 가로 + 세로 $= a + b = 10$이에요. 큰 정사각형은 한 변이 10으로 그대로이고, 타일 네 장 + 구멍 = 100이에요. **구멍이 작을수록 타일이 커져요.**

구멍이 0이 되는 $a = b = 5$일 때 밭의 넓이가 가장 커서 $ab = 25$예요. 산술평균과 기하평균의 관계로 쓰면 $\\sqrt{ab} \\le \\frac{a+b}{2} = 5$, 곧 $ab \\le 25$예요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$x > 0$일 때 $x + \\frac{4}{x}$의 최솟값을 구해 보세요.",
            answer: 4,
            hints: ["두 양수 $x$와 $\\frac{4}{x}$의 곱이 일정해요.", "$x + \\frac{4}{x} \\ge 2\\sqrt{x \\times \\frac{4}{x}}$"],
            explain: "$x + \\frac{4}{x} \\ge 2\\sqrt{x \\cdot \\frac{4}{x}} = 2\\sqrt{4} = 4$예요. 등호는 $x = \\frac{4}{x}$, 곧 $x = 2$일 때라서 최솟값은 4예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "합이 일정하면 곱은 두 수가 **같을 때 가장 커요**. 곱이 일정하면 합은 두 수가 같을 때 가장 작아요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-not-enough",
      question: "몇 번 넣어 봐서 다 맞으면 증명된 거 아니에요?",
      answer: [
        {
          type: "text",
          md: `아니에요. 유명한 예가 있어요. $n^2 + n + 41$에 $n = 1, 2, 3, \\cdots, 39$를 넣으면 **모두 소수**가 나와요. 그런데 $n = 40$이면

$40^2 + 40 + 41 = 1681 = 41 \\times 41$

로 소수가 아니에요. 39번 맞아도 40번째에 틀릴 수 있어요.`,
        },
      ],
      children: [
        {
          id: "why-computer",
          question: "컴퓨터로 엄청 많이 확인하면요?",
          answer: [
            {
              type: "text",
              md: "자연수는 끝이 없어서 아무리 많이 확인해도 '나머지 전부'는 남아요. 증명은 $n = 2k + 1$처럼 **문자로 모든 경우를 한꺼번에** 다뤄서 끝없는 확인을 대신해요.",
            },
          ],
          leadsTo: "m1-prime-composite",
        },
      ],
    },
    {
      id: "why-contradiction-works",
      question: "귀류법은 왜 믿을 수 있어요?",
      answer: [
        {
          type: "text",
          md: "명제는 참 아니면 거짓, 둘 중 하나예요. 결론이 거짓이라고 해 봤더니 말이 안 되는 결과가 나왔다면 '거짓'일 수가 없어요. 남는 것은 '참'뿐이에요.",
        },
      ],
      children: [
        {
          id: "why-what-contradiction",
          question: "모순이 정확히 뭐예요?",
          answer: [
            {
              type: "text",
              md: "같은 것에 대해 참과 거짓을 동시에 말하는 거예요. √2 증명에서는 '$a$와 $b$는 서로소이다(공약수가 1뿐)'와 '$a$와 $b$는 둘 다 2로 나누어떨어진다'가 동시에 나와요.",
            },
          ],
          children: [
            {
              id: "why-coprime",
              question: "처음에 서로소라고 해도 되는 이유가 뭐예요?",
              answer: [
                {
                  type: "text",
                  md: "어떤 분수든 분자와 분모를 최대공약수로 나누면(끝까지 약분하면) 더 약분할 수 없는 분수, 곧 기약분수가 돼요. 그때 분자와 분모는 서로소예요. 그래서 처음부터 기약분수로 썼다고 해도 돼요.",
                },
              ],
              leadsTo: "m1-gcd-lcm",
            },
          ],
        },
      ],
    },
    {
      id: "why-square-even",
      question: "왜 $a^2$이 짝수면 $a$도 짝수예요?",
      answer: [
        {
          type: "text",
          md: "대우로 보면 바로 보여요. '$a$가 홀수이면 $a^2$도 홀수'예요. 점판에서 한 변이 홀수인 정사각형은 빨간 점이 꼭 하나 남았지요. 그러니 $a^2$이 짝수인데 $a$가 홀수일 수는 없어요.",
        },
        { type: "widget", widget: "SetLogicParityGrid", params: { mode: "square", n: 7 }, caption: "n이 홀수일 때 빨간 점은 늘 몇 개인가요?" },
      ],
      children: [
        {
          id: "why-2k1",
          question: "짝수를 왜 $2k$로 써요?",
          answer: [
            {
              type: "text",
              md: "짝수는 2의 배수, 곧 2로 나누어떨어지는 수예요. 2를 $k$번 더한 것, 곧 둘씩 짝지은 묶음이 $k$개인 수라서 $2k$로 써요. 홀수는 거기에 하나가 더 남아 $2k + 1$이에요.",
            },
          ],
          leadsTo: "e6-divisors-multiples",
        },
      ],
    },
    {
      id: "why-use",
      question: "산술평균, 기하평균은 이름이 왜 그래요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "**산술평균**은 더해서 개수로 나누는, 늘 쓰던 평균이에요. **기하평균**은 도형(기하)에서 나왔어요. 넓이가 $ab$인 직사각형과 넓이가 같은 정사각형의 한 변이 $\\sqrt{ab}$예요. 울타리처럼 '합이 정해졌을 때 가장 큰 곱', '곱이 정해졌을 때 가장 작은 합'을 찾는 데 써요.",
        },
      ],
      children: [
        {
          id: "why-growth",
          question: "기하평균은 실제로 어디에 나와요?",
          answer: [
            {
              type: "text",
              md: "몇 배씩 늘어나는 것의 평균에 써요. 어떤 저금이 첫해에 2배, 다음 해에 8배가 되었다면 2년 동안 16배예요. 해마다 똑같이 몇 배였다고 하려면 $x \\times x = 16$, 곧 $x = \\sqrt{2 \\times 8} = 4$배예요. 산술평균 5배로 계산하면 25배가 되어 틀려요.",
            },
          ],
          leadsTo: "m3-square-root",
        },
      ],
    },
    {
      id: "why-irrational",
      question: "√2가 무리수라는 건 정확히 무슨 뜻이에요?",
      answer: [
        {
          type: "text",
          md: "**정수 ÷ 정수(분모는 0이 아님)** 꼴의 분수로 나타낼 수 없다는 뜻이에요. 소수로 쓰면 $1.41421356\\cdots$처럼 끝없이 이어지고, 같은 마디가 되풀이되지도 않아요. 중학교에서는 '그렇다'고 배웠고, 이 레슨에서 그 이유를 증명했어요.",
        },
      ],
      children: [
        {
          id: "why-close-fractions",
          question: "7/5나 17/12처럼 아주 가까운 분수는 있잖아요?",
          answer: [
            {
              type: "text",
              md: "네, 얼마든지 가까운 분수는 있어요. $\\left(\\frac{17}{12}\\right)^2 = \\frac{289}{144}$이고 $2 = \\frac{288}{144}$이라 차이가 아주 작아요. 하지만 **딱 같은** 분수는 하나도 없어요. 가깝다와 같다는 달라요.",
            },
          ],
          leadsTo: "m3-irrational-real",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "assume-first",
      title: "귀류법의 첫 줄",
      level: 1,
      question: {
        kind: "choice",
        prompt: "귀류법으로 '√3은 무리수이다'를 증명하려고 해요. 첫 줄에 쓸 가정은 어느 것일까요?",
        choices: ["√3이 무리수라고 가정한다", "√3이 유리수라고 가정한다", "√3이 짝수라고 가정한다", "√3이 3보다 크다고 가정한다"],
        answer: 1,
        hints: ["귀류법은 결론을 **부정**하고 시작해요.", "무리수가 아니면 무엇일까요?"],
        explain: "결론 '무리수이다'를 부정해 '√3이 유리수라고 가정'해요. 그러면 $\\sqrt{3} = \\frac{a}{b}$($a$, $b$는 서로소인 자연수)로 쓰고 모순을 찾아요.",
      },
    },
    {
      id: "two-means",
      title: "두 평균의 차",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$a = 4$, $b = 9$일 때 (산술평균) − (기하평균)의 값을 구해 보세요.",
        answer: 0.5,
        hints: ["산술평균 $= \\frac{4 + 9}{2}$", "기하평균 $= \\sqrt{4 \\times 9}$"],
        explain: "산술평균은 $\\frac{13}{2} = 6.5$, 기하평균은 $\\sqrt{36} = 6$이라 차는 $0.5$예요. 산술평균이 더 크다는 것도 확인돼요.",
      },
    },
    {
      id: "hole-four",
      title: "구멍이 4인 바람개비",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "타일 한 장의 넓이 $ab$가 3이고, 가운데 구멍의 넓이 $(a - b)^2$이 4가 되게 $a$와 $b$를 맞춰 보세요.",
        widget: "SetLogicPinwheelSquare",
        params: { a: 2, b: 2 },
        goal: (s) => {
          const p = pin(s);
          return !!p && Math.abs(p.ab - 3) < 1e-9 && Math.abs(p.hole - 4) < 1e-9;
        },
        hints: ["큰 정사각형의 넓이는 $4ab + (a - b)^2 = 12 + 4$예요. 그럼 $a + b$는?", "$a + b = 4$이고 $a - b = 2$(또는 $-2$)예요."],
        explain: "$(a + b)^2 = 4 \\times 3 + 4 = 16$이라 $a + b = 4$, 그리고 $|a - b| = 2$예요. 그래서 $a = 3$, $b = 1$(또는 $a = 1$, $b = 3$)이에요.",
      },
    },
    {
      id: "min-sum",
      title: "가장 작은 합",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$x > 0$일 때 $x + \\frac{9}{x}$의 최솟값을 구해 보세요.",
        answer: 6,
        hints: ["두 양수 $x$와 $\\frac{9}{x}$의 곱은 늘 9예요.", "$x + \\frac{9}{x} \\ge 2\\sqrt{9}$"],
        explain: "$x + \\frac{9}{x} \\ge 2\\sqrt{x \\cdot \\frac{9}{x}} = 2 \\times 3 = 6$이에요. 등호는 $x = \\frac{9}{x}$, 곧 $x = 3$일 때예요.",
      },
    },
    {
      id: "max-product",
      title: "울타리 문제의 보스",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "양수 $a$, $b$가 $a + 2b = 8$을 만족할 때 $ab$의 최댓값을 구해 보세요.",
        answer: 8,
        hints: ["두 양수 $a$와 $2b$에 산술평균과 기하평균의 관계를 써요.", "$a + 2b \\ge 2\\sqrt{a \\cdot 2b} = 2\\sqrt{2ab}$"],
        explain: "$8 = a + 2b \\ge 2\\sqrt{2ab}$에서 $\\sqrt{2ab} \\le 4$, 곧 $2ab \\le 16$이라 $ab \\le 8$이에요. 등호는 $a = 2b = 4$, 곧 $a = 4$, $b = 2$일 때라서 최댓값은 8이에요.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [{ who: "doyun", mood: "surprised", pose: "point" }, { who: "junho", mood: "happy" }],
      lines: [
        { who: "doyun", text: "끝까지 약분한 $a$,\u00a0$b$가 또 둘\u00a0다 짝수라니, 모순이야." },
        { who: "junho", text: "아무리 큰 수여도 절대 안 맞는 거였어!" },
      ],
    },
    {
      scene: "classroom",
      actors: [{ who: "minseo", mood: "happy" }, { who: "doyun", mood: "proud", pose: "think" }],
      lines: [
        { who: "minseo", text: "다 해 보지 않고도 '절대'라고 말할 수 있네." },
        { who: "doyun", text: "결론을 부정해서 모순이 나오면, 결론이 참이구나." },
      ],
    },
  ],
  summary: {
    picture: { anim: "H1Root2HalfSquares" },
    tex: "\\begin{gathered} \\frac{a+b}{2} \\ge \\sqrt{ab} \\;\\; (a > 0,\\ b > 0) \\\\ \\text{등호는 } a = b\\text{일 때} \\end{gathered}",
    line: "결론을 부정해 모순이 나오면 결론이 참이에요(귀류법). 두 양수의 산술평균은 기하평균 이상이에요.",
  },
};

export default lesson;
