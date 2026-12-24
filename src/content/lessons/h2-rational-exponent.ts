/**
 * 지수의 확장(고2 대수). 거듭제곱근 레슨의 그림을 그대로 쓴다: "수 = 1에서 출발해 같은 타일을 곱한 줄".
 * - 0·음의 정수 지수: 타일을 하나씩 빼면 ÷밑. 2³ → 2² → 2¹ → 2⁰ = 1 → 2⁻¹ = 1/2
 * - 유리수 지수: 줄을 n묶음으로 나눈 한 묶음을 m개 가져오기 = a^(m/n)
 * - 실수 지수: y = 2ˣ 위의 점을 촘촘히 하면 곡선이 된다
 * 색: ×타일 = 주황(둘째 줄은 보라), ÷타일 = 분홍 점선, 가져온 묶음 = 초록, 곡선 = 파랑.
 */
import type { Lesson } from "@/content/types";
import type { H2ExpLogTilesState } from "@/widgets/H2ExpLogTiles";

const tiles = (s: unknown): H2ExpLogTilesState | null =>
  s && typeof s === "object" && "mode" in s && "divisible" in s ? (s as H2ExpLogTilesState) : null;

const lesson: Lesson = {
  conceptId: "h2-rational-exponent",

  hook: {
    title: "2를 0번 곱하면? 반 번 곱하면?",
    comic: [
      {
        scene: "classroom",
        actors: [{ who: "harin" }, { who: "doyun", mood: "thinking" }],
        prop: { item: "paper", label: "8, 4, 2, ?" },
        lines: [
          { who: "harin", text: "$2^{3} = 8$, $2^{2} = 4$, $2^{1} = 2$. 그다음 $2^{0}$은?" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "junho", mood: "happy", pose: "point" }, { who: "minseo", mood: "thinking", pose: "think" }],
        lines: [
          { who: "junho", text: "0번 곱했으니 0! $2^{-1}$은 −2겠지." },
          { who: "minseo", text: "난 0번 곱한다는 말이 안\u00a0되니까 못 정한다고 봐." },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "harin", mood: "thinking" }, { who: "pago", mood: "neutral", pose: "peek" }],
        lines: [
          { who: "pago", text: "지수가 3, 2, 1로 줄 때 값은 어떻게 변했나요?" },
        ],
      },
    ],
    md: `아래 줄은 **1에서 출발**해 ×2 타일을 붙여 나가요. 지수를 하나씩 줄여 보며, 타일이 빠질 때마다 값이 어떻게 되는지 보세요.`,
    widget: { widget: "H2ExpLogTiles", params: { mode: "exp", base: 2, k: 3, kMin: 0, kMax: 5 } },
  },

  steps: [
    {
      id: "zero",
      title: "0제곱: 타일이 하나도 없으면",
      blocks: [
        {
          type: "widget",
          widget: "H2ExpLogTiles",
          params: { mode: "exp", base: 2, k: 3, kMin: 0, kMax: 5 },
          caption: "동그라미 **1**에서 출발해 주황 **×2 타일**을 붙인 줄이에요. 지수 k를 3 → 2 → 1 → 0으로 줄여 보세요. 타일이 하나 빠질 때마다 값은 어떻게 되나요? 타일이 하나도 없으면 무엇이 남나요?",
        },
        {
          type: "anim",
          anim: "H2ExpHalvingBars",
          caption: "지수가 하나 줄 때마다 막대가 어떻게 변하는지, 왼쪽 빈자리에 무엇이 오는지 보세요.",
        },
        {
          type: "check",
          key: "zero.see",
          question: {
            kind: "choice",
            prompt: "이번에는 $5^{3} = 125$, $5^{2} = 25$, $5^{1} = 5$를 막대로 세워요. 지수가 1 줄 때마다 값은 어떻게 되나요?",
            choices: ["2로 나눠요", "5를 빼요", "5로 나눠요"],
            answer: 2,
            hints: ["125에서 25로, 25에서 5로 갈 때 무슨 계산을 했나요?", "타일 하나가 빠지면 그 타일의 수로 어떻게 하나요?"],
            explain: "$125 \\div 5 = 25$, $25 \\div 5 = 5$예요. 그림에서 $\\div 2$였던 것은 밑이 2였기 때문이에요. 지수가 1 줄면 **밑으로 나눠요**.",
          },
        },
        {
          type: "text",
          md: "다시 밑이 2인 줄이에요. $2^{3} = 1 \\times 2 \\times 2 \\times 2$로 보면, 지수는 **1 뒤에 붙인 ×2 타일의 수**예요. 타일이 하나 빠지면 값은 **÷2**가 돼요.\n\n8 → 4 → 2 → **1**. 한 칸마다 반이 되니, $2^{1} = 2$의 반인 $2^{0}$은 1이에요. 타일이 하나도 없으면 출발점 **1**만 남아요.",
        },
        {
          type: "check",
          key: "zero.2",
          question: {
            kind: "numeric",
            prompt: "$7^{0}$의 값은?",
            answer: 1,
            hints: ["7 타일을 하나도 곱하지 않으면 무엇이 남나요?", "$7^{1} = 7$을 7로 한 번 나누면?"],
            explain: "$7^{1} = 7$에서 7 타일을 하나 빼면 $7 \\div 7 = 1$이에요. 그래서 $7^{0} = 1$이에요. 밑이 무엇이든(0이 아니면) 0제곱은 1이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$a \\neq 0$일 때 $a^{0} = 1$. 그림으로는 **타일이 하나도 없는 줄 = 출발점 1**이에요. 이렇게 정하면 $a^{3} \\div a^{3} = a^{3-3} = a^{0}$과 $a^{3} \\div a^{3} = 1$이 서로 맞아요.",
        },
      ],
    },
    {
      id: "negative",
      title: "음의 정수 지수: 0보다 더 내려가기",
      blocks: [
        {
          type: "widget",
          widget: "H2ExpLogTiles",
          params: { mode: "exp", base: 2, k: 0, kMin: -4, kMax: 4 },
          caption: "0에서 한 칸 더 내려가 볼까요? 지수를 −1, −2, −3으로 내려 보세요. 1 뒤에 붙는 **분홍 점선 타일**과 아래 표의 값은 어떻게 바뀌나요?",
        },
        {
          type: "text",
          md: "규칙은 그대로, 한 칸 내려갈 때마다 **÷2**예요. 그래서 0보다 아래로 내려가면 1 뒤에 **÷2 타일**(분홍 점선)이 붙어요.\n\n$2^{-1} = \\frac{1}{2}$, $2^{-2} = \\frac{1}{4}$, $2^{-3} = \\frac{1}{8}$이에요. −3은 '÷2 타일 세 장', 곧 $1 \\div 2^{3}$이에요.",
        },
        { type: "math", tex: "2^{-3} = \\frac{1}{2^{3}} = \\frac{1}{8}" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$3^{-2}$의 값은? (분수로 써도 돼요. 예: 1/5)",
            answer: 1 / 9,
            hints: ["1에서 출발해 ÷3 타일을 두 장 붙여요.", "$1 \\div 3 \\div 3$은 얼마인가요?"],
            explain: "$3^{-2} = 1 \\div 3 \\div 3 = \\frac{1}{3^{2}} = \\frac{1}{9}$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$a \\neq 0$이고 n이 자연수일 때 $a^{-n} = \\dfrac{1}{a^{n}}$. 그림으로는 **÷a 타일 n장**이에요.",
        },
        {
          type: "callout",
          tone: "warn",
          md: "$2^{-3}$은 음수가 아니에요! $-8$이 아니라 $\\frac{1}{8}$이에요. 지수의 −는 '곱하기 대신 **나누기**'라는 뜻이지, 값을 음수로 만드는 것이 아니에요.",
        },
      ],
    },
    {
      id: "integer-laws",
      title: "지수법칙은 그대로",
      blocks: [
        {
          type: "widget",
          widget: "H2ExpLogTiles",
          params: { mode: "exp", law: true, base: 2, k: 3, k2: -2, kMin: -4, kMax: 4 },
          caption: "두 줄을 이어 놓았어요. ×2 타일과 ÷2 타일이 만나면 한 쌍씩 지워져요. 첫째 지수 3, 둘째 지수 −2이면 몇 장이 남나요? 둘째 지수를 −3, −4로도 바꿔 보세요.",
        },
        {
          type: "text",
          md: "$\\times 2 \\div 2$는 아무것도 안 한 것과 같아서 한 쌍씩 지워져요. 그래서 **남는 타일 수 = 두 지수의 합**이에요. 3장과 −2장이면 1장이 남아요.",
        },
        { type: "math", tex: "2^{3} \\times 2^{-2} = 2^{3 + (-2)} = 2^{1}" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$3^{5} \\times 3^{-7}$의 값은? (분수로 써도 돼요.)",
            answer: 1 / 9,
            hints: ["×3 타일 5장과 ÷3 타일 7장을 이어 놓으면 몇 쌍이 지워지나요?", "남는 것은 ÷3 타일 2장이에요."],
            explain: "지수를 더하면 $5 + (-7) = -2$라서 $3^{-2} = \\frac{1}{9}$이에요. 그림으로는 5쌍이 지워지고 ÷3 타일 2장이 남아요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$a \\neq 0$, $b \\neq 0$이고 m, n이 정수일 때\n\n$a^{m}a^{n} = a^{m+n}$, $a^{m} \\div a^{n} = a^{m-n}$, $(a^{m})^{n} = a^{mn}$, $(ab)^{n} = a^{n}b^{n}$\n\n0과 음의 정수 지수를 이렇게 정했기 때문에, 중학교에서 배운 지수법칙이 **그대로** 성립해요.",
        },
      ],
    },
    {
      id: "fraction",
      title: "유리수 지수: 묶음을 가져오기",
      blocks: [
        {
          type: "widget",
          widget: "H2ExpLogTiles",
          params: { mode: "root", factors: [[2, 3]], n: 3, take: 1, notation: "power", nMax: 6 },
          caption: "거듭제곱근 레슨의 그림이에요. 8의 줄을 세 묶음으로 나눴어요. **가져올 묶음 수 m**을 1, 2, 3, 4로 바꿔 보세요. m이 n보다 커지면 무슨 일이 생기나요?",
        },
        {
          type: "text",
          md: "한 묶음(2)을 세 번 곱하면 처음 줄 8이에요. 그런데 지수법칙이 분수에서도 그대로 성립하려면, $8^{\\frac{1}{3}}$을 세 번 곱했을 때 $8^{\\frac{1}{3} + \\frac{1}{3} + \\frac{1}{3}} = 8^{1} = 8$이 되어야 해요. 그래서 $8^{\\frac{1}{3}}$은 **세 묶음으로 나눈 한 묶음**, 곧 $\\sqrt[3]{8} = 2$로 정해요.",
        },
        {
          type: "text",
          md: "지수 $\\frac{m}{n}$은 **'n묶음으로 나눈 한 묶음을 m개 가져오기'**예요. $8^{\\frac{2}{3}}$은 한 묶음(2)을 2개 가져온 $2 \\times 2 = 4$예요. 묶음이 모자라면 8의 줄을 **한 줄 더** 꺼내요. 그래서 $8^{\\frac{4}{3}} = 2^{4} = 16$이에요.\n\n묶음 m개를 가져온 것은, 8의 줄을 m번 이어 놓고 n묶음으로 나눈 한 묶음과 같아요. 예를 들어 줄 두 개(64, 타일 6장)를 세 묶음으로 나누면 한 묶음에 2장, 곧 4예요.",
        },
        { type: "math", tex: "a^{\\frac{m}{n}} = \\sqrt[n]{a^{m}} = (\\sqrt[n]{a})^{m}" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$27^{\\frac{2}{3}}$의 값은?",
            answer: 9,
            hints: ["27 = 3 × 3 × 3을 세 묶음으로 나누면 한 묶음은?", "그 묶음을 2개 가져와요."],
            explain: "$\\sqrt[3]{27} = 3$이고, 그것을 두 번 곱하면 $3^{2} = 9$예요. 그래서 $27^{\\frac{2}{3}} = 9$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$a > 0$이고 m은 정수, n은 2 이상의 자연수일 때 $a^{\\frac{m}{n}} = \\sqrt[n]{a^{m}}$, 특히 $a^{\\frac{1}{n}} = \\sqrt[n]{a}$예요. 이때도 지수법칙이 그대로 성립해요. 단, **밑 a는 양수**일 때만 이렇게 정해요(왜 그런지는 아래 '왜?'에서).",
        },
      ],
    },
    {
      id: "real",
      title: "실수 지수: 점이 모여 곡선이 돼요",
      blocks: [
        {
          type: "widget",
          widget: "H2ExpLogCurve",
          params: { mode: "exp", base: 2, res: 1, x: 1, chord: true },
          caption: "파란 점은 (지수, 2의 그 지수 제곱)이에요. **지수 간격**을 1씩 → 1/2씩 → 1/4씩으로 바꿔 보고, 마지막에 '모든 실수'를 골라 보세요. 곧은 선으로 이어 보면 x = 1/2에서 무엇이 다른가요?",
        },
        {
          type: "text",
          md: "지수 x와 값 $2^{x}$을 점 $(x, 2^{x})$로 찍었어요. 간격이 1일 때는 점이 듬성듬성하지만, $\\frac{1}{2}$, $\\frac{1}{4}$로 좁히면 점 사이가 채워져요. 점을 끝없이 촘촘히 하면 매끄러운 **곡선**이 돼요.\n\n그래서 $\\sqrt{2} = 1.414\\cdots$처럼 분수로 쓸 수 없는 지수도 곡선 위에서 값을 읽을 수 있어요. $2^{1.4} \\approx 2.639$, $2^{1.41} \\approx 2.657$, $2^{1.414} \\approx 2.665$처럼 지수가 $\\sqrt{2}$에 다가가면 값도 한 수에 다가가고, 그 수를 $2^{\\sqrt{2}}$라고 해요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$2^{\\frac{1}{2}}$의 값에 가장 가까운 것은?",
            choices: ["1.25", "1.41", "1.5", "1.75"],
            answer: 1,
            hints: ["$2^{\\frac{1}{2}}$은 두 번 곱해서 2가 되는 수예요.", "$1.5 \\times 1.5 = 2.25$는 2보다 커요."],
            explain: "$2^{\\frac{1}{2}} = \\sqrt{2} \\approx 1.41$이에요. (0, 1)과 (1, 2)를 곧은 선으로 이은 가운데 높이 1.5가 아니에요. 지수가 반만큼 늘 때 값은 **더하기**가 아니라 **곱하기**로 늘어나기 때문이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$a > 0$이면 **모든 실수 x**에 대해 $a^{x}$의 값이 하나로 정해지고, 지수법칙 $a^{x}a^{y} = a^{x+y}$, $(a^{x})^{y} = a^{xy}$, $(ab)^{x} = a^{x}b^{x}$가 그대로 성립해요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-zero-one",
      question: "왜 2⁰은 0이 아니라 1이에요?",
      answer: [
        {
          type: "text",
          md: "$2^{0}$을 '2를 0번 곱한 것'으로 읽으면 헷갈려요. 지수는 **1에 2를 몇 번 곱했는가**예요. 한 번도 안 곱했으면 1이 그대로 남아요. 또 $2^{3} \\div 2^{3}$은 당연히 1인데, 지수법칙으로는 $2^{3-3} = 2^{0}$이에요. 두 답이 같으려면 $2^{0} = 1$이어야 해요.",
        },
      ],
      children: [
        {
          id: "why-div-law",
          question: "aᵐ ÷ aⁿ = aᵐ⁻ⁿ은 어디서 나왔어요?",
          answer: [
            {
              type: "text",
              md: "$2^{5} \\div 2^{2} = \\frac{2 \\times 2 \\times 2 \\times 2 \\times 2}{2 \\times 2}$에서 위아래 2를 두 쌍 약분하면 2가 세 개 남아요. 그래서 $2^{5-2} = 2^{3}$이에요. 타일 그림에서 ×2와 ÷2가 한 쌍씩 지워지는 것과 같아요.",
            },
          ],
          leadsTo: "m2-exponent-laws",
        },
      ],
    },
    {
      id: "why-positive-base",
      question: "유리수 지수에서 밑은 왜 양수여야 해요?",
      answer: [
        {
          type: "text",
          md: "음수를 밑으로 하면 **같은 지수인데 값이 달라지는** 일이 생겨요. $\\frac{1}{3} = \\frac{2}{6}$인데,\n\n- $(-8)^{\\frac{1}{3}} = \\sqrt[3]{-8} = -2$\n- $(-8)^{\\frac{2}{6}} = \\sqrt[6]{(-8)^{2}} = \\sqrt[6]{64} = 2$\n\n같은 수여야 할 두 값이 다르니 말이 안 돼요. 그래서 유리수·실수 지수는 **밑이 양수일 때만** 정해요.",
        },
      ],
      children: [
        {
          id: "why-even-root-neg",
          question: "음수에서 문제가 생기는 건 짝수 번 곱하는 거듭제곱근 때문이에요?",
          answer: [
            {
              type: "text",
              md: "맞아요. n이 짝수일 때 음수의 n제곱근은 실수가 아니라서, 예를 들어 $(-8)^{\\frac{1}{2}} = \\sqrt{-8}$은 실수로 정할 수 없어요. 밑이 양수면 어떤 n제곱근도 늘 양수 하나로 정해져서 이런 문제가 없어요.",
            },
          ],
          leadsTo: "h2-nth-root",
        },
      ],
    },
    {
      id: "why-not-half",
      question: "2^(1/2)은 왜 1과 2의 가운데인 1.5가 아니에요?",
      answer: [
        {
          type: "text",
          md: "지수가 1 늘 때 값은 **2를 곱해서** 늘어요. 그러면 지수가 $\\frac{1}{2}$씩 두 번 늘 때도, 두 번 **같은 수를 곱해** 2배가 되어야 해요. 같은 수 r을 두 번 곱해 2가 되려면 $r \\times r = 2$, 곧 $r = \\sqrt{2} \\approx 1.414$예요. 1.5를 두 번 곱하면 2.25가 되어 넘쳐요.",
        },
      ],
      children: [
        {
          id: "why-sqrt2",
          question: "두 번 곱해서 2가 되는 수는 왜 분수로 못 써요?",
          answer: [
            {
              type: "text",
              md: "$\\sqrt{2}$는 순환하지 않는 무한소수, 곧 **무리수**라서 분수로 나타낼 수 없어요. 그래서 $2^{\\frac{1}{2}}$은 곡선 위에서 '약 1.414'로 읽거나 $\\sqrt{2}$로 써요.",
            },
          ],
          leadsTo: "m3-square-root",
        },
      ],
    },
    {
      id: "why-irrational-exponent",
      question: "2^√2처럼 지수가 무리수면 정말 뜻이 있어요?",
      answer: [
        {
          type: "text",
          md: "있어요. $\\sqrt{2}$에 다가가는 유리수 1.4, 1.41, 1.414, 1.4142, …를 지수로 쓰면 $2^{1.4}$, $2^{1.41}$, $2^{1.414}$, …가 점점 한 값(약 2.665)에 다가가요. 그 값을 $2^{\\sqrt{2}}$로 정해요. 곡선 $y = 2^{x}$이 끊기지 않고 이어져 있다는 것이 바로 이 뜻이에요.",
        },
      ],
      children: [
        {
          id: "why-irrational",
          question: "무리수는 왜 소수가 끝나지 않아요?",
          answer: [
            {
              type: "text",
              md: "소수가 끝나거나 되풀이되면 늘 분수로 바꿀 수 있어요. 무리수는 분수로 나타낼 수 없는 수라서, 소수로 쓰면 끝나지도 되풀이되지도 않아요. 대신 1.4, 1.41, 1.414처럼 점점 가까운 유리수로 다가갈 수 있어요.",
            },
          ],
          leadsTo: "m3-irrational-real",
        },
      ],
    },
    {
      id: "why-use",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "- **반감기**: 탄소-14는 약 5730년마다 양이 반으로 줄어요. t년 뒤 남는 비율은 $\\left(\\frac{1}{2}\\right)^{\\frac{t}{5730}}$이에요. 2865년(반감기의 절반)이 지나면 $\\left(\\frac{1}{2}\\right)^{\\frac{1}{2}} \\approx 0.71$, 곧 **약 71%**가 남아요. 50%가 아니에요!\n- **음악**: 평균율에서 반음 하나 위의 음은 진동수가 $2^{\\frac{1}{12}}$배예요.\n- **이자·인구**: '1년에 몇 배'를 알면 반년, 한 달 뒤의 값도 유리수 지수로 계산해요.",
        },
      ],
      children: [
        {
          id: "why-half-life",
          question: "반감기의 절반이 지나면 왜 75%가 아니라 71%예요?",
          answer: [
            {
              type: "text",
              md: "줄어드는 것도 **곱하기**로 쌓이기 때문이에요. 반감기의 절반 동안 r배가 된다면, 그 시간이 두 번 지나면 $r \\times r = \\frac{1}{2}$이 되어야 해요. 그래서 $r = \\sqrt{\\frac{1}{2}} \\approx 0.707$이에요. 가운데를 곧은 선으로 이은 75%는 $2^{\\frac{1}{2}}$을 1.5로 착각한 것과 같은 실수예요.",
            },
          ],
          leadsTo: "h2-nth-root",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "zero-and-negative",
      title: "0제곱과 −1제곱",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$5^{0} + 2^{-1}$의 값은? (분수나 소수로 써요.)",
        answer: 3 / 2,
        hints: ["타일이 하나도 없으면 1이 남아요.", "$2^{-1}$은 1에 ÷2 타일 한 장이에요."],
        explain: "$5^{0} = 1$, $2^{-1} = \\frac{1}{2}$이라서 합은 $\\frac{3}{2}$이에요.",
      },
    },
    {
      id: "half-power",
      title: "두 묶음 중 하나",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$9^{\\frac{1}{2}}$의 값은?",
        answer: 3,
        hints: ["9 = 3 × 3이에요. 두 묶음으로 나누면 한 묶음은?", "$a^{\\frac{1}{2}} = \\sqrt{a}$예요."],
        explain: "9의 줄(3 타일 2장)을 두 묶음으로 나눈 한 묶음이 3이라서 $9^{\\frac{1}{2}} = \\sqrt{9} = 3$이에요.",
      },
    },
    {
      id: "make-32",
      title: "8로 32 만들기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "8의 줄로 **$8^{\\frac{m}{n}} = 32$**가 되게 묶음 수 n과 가져올 묶음 수 m을 정해 보세요.",
        widget: "H2ExpLogTiles",
        params: { mode: "root", factors: [[2, 3]], n: 3, take: 1, notation: "power", nMax: 6 },
        goal: (s) => {
          const t = tiles(s);
          return !!t && t.mode === "root" && t.value === 32;
        },
        hints: ["32 = 2 × 2 × 2 × 2 × 2, 곧 2 타일 5장이에요.", "8을 세 묶음으로 나누면 한 묶음이 2예요. 그 묶음을 몇 개 가져와야 할까요?"],
        explain: "8을 세 묶음으로 나눈 한 묶음(2)을 5개 가져오면 $2^{5} = 32$예요. 그래서 $8^{\\frac{5}{3}} = 32$예요. 여섯 묶음으로 나눠 10개를 가져와도 $8^{\\frac{10}{6}} = 8^{\\frac{5}{3}}$으로 같아요.",
      },
    },
    {
      id: "mixed-exponents",
      title: "섞인 지수",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$8^{\\frac{2}{3}} \\times 4^{-\\frac{1}{2}}$의 값은?",
        answer: 2,
        hints: ["$8^{\\frac{2}{3}} = (\\sqrt[3]{8})^{2}$", "$4^{-\\frac{1}{2}} = \\frac{1}{4^{\\frac{1}{2}}} = \\frac{1}{\\sqrt{4}}$"],
        explain: "$8^{\\frac{2}{3}} = 2^{2} = 4$, $4^{-\\frac{1}{2}} = \\frac{1}{2}$이라서 곱은 $4 \\times \\frac{1}{2} = 2$예요. 모두 2의 거듭제곱으로 바꾸면 $2^{2} \\times 2^{-1} = 2^{1}$로도 볼 수 있어요.",
      },
    },
    {
      id: "square-trick",
      title: "제곱해서 찾기",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "양수 a에 대해 $a^{\\frac{1}{2}} + a^{-\\frac{1}{2}} = 3$일 때, $a + a^{-1}$의 값은?",
        answer: 7,
        hints: ["주어진 식의 양변을 제곱해 보세요.", "$a^{\\frac{1}{2}} \\times a^{-\\frac{1}{2}} = a^{0} = 1$이에요."],
        explain: "양변을 제곱하면 $a + 2a^{\\frac{1}{2}}a^{-\\frac{1}{2}} + a^{-1} = 9$이고, 가운데 항은 $2a^{0} = 2$예요. 그래서 $a + a^{-1} = 9 - 2 = 7$이에요.",
      },
    },
    {
      id: "real-exponent-boss",
      title: "무리수 지수",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$\\left(2^{\\sqrt{2}}\\right)^{\\sqrt{2}} \\times 4^{-\\frac{1}{2}}$의 값은?",
        answer: 2,
        hints: ["$(a^{x})^{y} = a^{xy}$는 실수 지수에서도 성립해요.", "$\\sqrt{2} \\times \\sqrt{2} = 2$예요."],
        explain: "$\\left(2^{\\sqrt{2}}\\right)^{\\sqrt{2}} = 2^{\\sqrt{2} \\times \\sqrt{2}} = 2^{2} = 4$, $4^{-\\frac{1}{2}} = \\frac{1}{2}$이라서 곱은 $2$예요.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [{ who: "minseo", mood: "surprised" }, { who: "junho", mood: "happy", pose: "point" }],
      lines: [
        { who: "minseo", text: "못 정하는 게 아니었어. 규칙이 이어지게 $2^{0} = 1$로 정하는 거네." },
        { who: "junho", text: "0도 −2도 아니었구나. 0\u00a0아래는 음수가 아니라 분수야!" },
      ],
    },
    {
      scene: "classroom",
      actors: [{ who: "harin", mood: "happy" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "harin", text: "반 번 곱하기 $2^{\\frac{1}{2}}$은 두\u00a0번 곱해 2가 되는 $\\sqrt{2}$야." },
        { who: "pago", text: "규칙이 깨지지 않게 지수의 뜻을 넓힌 거예요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "H2ExpHalvingBars" },
    tex: "\\begin{gathered} a^{0} = 1,\\quad a^{-n} = \\frac{1}{a^{n}} \\\\ a^{\\frac{m}{n}} = \\sqrt[n]{a^{m}}\\quad (a > 0) \\end{gathered}",
    line: "지수법칙이 깨지지 않게 지수를 0, 음수, 분수, 실수로 넓혀요. 지수가 1 줄면 값은 $\\div a$예요.",
  },
};

export default lesson;
