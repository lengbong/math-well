/**
 * 등비수열 — 고2 대수 수열.
 * 그림 비유(레슨 내내 같다): 배로 불어나는 막대. 다음 막대는 앞 막대를 공비 r개만큼 이어 붙인 것(r = 1/2이면 절반)이다.
 * 첫째 막대는 주황, 공비는 보라. 합은 S 줄과 r을 곱한 rS 줄(파랑)을 한 칸 밀어 놓고 위아래 같은 수를 지운다.
 * 단계: 공비 → 일반항 ar^(n−1) → 1보다 작은 공비·음수 공비 → 밀어서 빼기 → 합의 공식.
 * 위젯: H2SeqGrowthBars(새로 만듦)
 */
import type { Lesson } from "@/content/types";
import type { H2SeqGrowthState } from "@/widgets/H2SeqGrowthBars";

const grow = (s: unknown): H2SeqGrowthState | null =>
  s && typeof s === "object" && "terms" in s && "r" in s && "cancel" in s ? (s as H2SeqGrowthState) : null;

const lesson: Lesson = {
  conceptId: "h2-geometric-sequence",

  hook: {
    title: "한 시간마다 둘로 나뉘는 세포",
    comic: [
      {
        scene: "lab",
        actors: [{ who: "junho", mood: "surprised", pose: "point" }, { who: "harin", mood: "happy" }],
        prop: { item: "clock" },
        lines: [
          { who: "junho", text: "이 세포, 한 시간마다 둘로 나뉜대. 3시간 뒤에 8개!" },
          { who: "harin", text: "그럼 하루가 지나면 몇 개나 될까?" },
        ],
      },
      {
        scene: "lab",
        actors: [{ who: "minseo", mood: "neutral", pose: "point" }, { who: "harin", mood: "thinking", pose: "think" }],
        lines: [
          { who: "minseo", text: "한 시간에 2배니까, 24시간이면 $2 \\times 24 = 48$개야." },
          { who: "harin", text: "3시간이면 $2 \\times 3 = 6$개게? 8개였잖아." },
        ],
      },
      {
        scene: "lab",
        actors: [{ who: "junho", mood: "thinking", pose: "think" }, { who: "minseo", mood: "worried" }],
        lines: [
          { who: "junho", text: "48개로는 모자랄 것 같은데… 24시간 뒤엔 진짜 몇\u00a0개야?" },
        ],
      },
    ],
    md: "처음 1개인 세포가 한 시간마다 둘로 나뉘어요. 아래에서 다음 막대는 앞 막대 **두 개를 이어 붙인** 것이에요. 항의 개수를 늘려 보세요.",
    widget: { widget: "H2SeqGrowthBars", params: { a: 1, r: 2, n: 4, lock: ["a", "r"], showFormula: false } },
  },

  steps: [
    {
      id: "common-ratio",
      title: "같은 수를 계속 곱하면: 공비",
      blocks: [
        {
          type: "widget",
          widget: "H2SeqGrowthBars",
          params: { a: 1, r: 2, n: 5, rOptions: [2, 3], lock: ["a"], showFormula: false },
          caption: "공비를 2와 3으로 바꿔 보세요. 각 막대 안의 금은 무엇을 뜻하나요? 다음 막대는 앞 막대 몇 개인가요?",
        },
        {
          type: "text",
          md: `공비가 2이면 다음 막대 안에 앞 막대가 **2개**, 3이면 **3개** 들어 있어요. 다음 항은 앞의 항에 같은 수를 곱한 거예요.

이렇게 첫째항부터 차례로 **일정한 수를 곱해** 만든 수열을 **등비수열**이라 하고, 곱하는 그 일정한 수를 **공비**라고 해요. 공비는 보통 $r$로 써요. '비'는 나눗셈 결과라는 뜻이라, 이웃한 두 항을 나누면 늘 $r$이에요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "등비수열 $3, 6, 12, 24, \\dots$의 공비는 무엇일까요?",
            choices: ["$3$", "$2$", "$6$", "$\\dfrac{1}{2}$"],
            answer: 1,
            hints: ["다음 항은 앞의 항의 몇 배인가요? $6 \\div 3$을 계산해 봐요."],
            explain: "$6 \\div 3 = 12 \\div 6 = 24 \\div 12 = 2$예요. 앞의 항에 2를 곱해 다음 항이 되니 공비는 2예요. 차($6 - 3 = 3$)는 일정하지 않아요($12 - 6 = 6$).",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "**등비수열** = 같은 수 $r$을 계속 곱해 가는 수열. $a_{n+1} = r \\times a_n$이에요. 등차수열은 '더하기', 등비수열은 '곱하기'예요.",
        },
      ],
    },
    {
      id: "general-term",
      title: "제n항 바로 구하기: 일반항",
      blocks: [
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "첫째항이 3이에요. 공비를 골라 넷째 막대 $a_4$가 **24**가 되게 해 보세요.",
            widget: "H2SeqGrowthBars",
            params: { a: 3, r: 3, rOptions: [2, 3, 4], n: 4, lock: ["a", "n"] },
            goal: (s) => {
              const g = grow(s);
              return !!g && g.a === 3 && g.n === 4 && g.last === 24;
            },
            hints: ["넷째 막대까지 공비를 몇 번 곱하나요?", "$3 \\times r \\times r \\times r = 24$이면 $r^3 = 8$이에요."],
            explain: "첫째항에서 넷째 항까지 공비를 **3번** 곱해요. $3 \\times r^3 = 24$이니 $r^3 = 8$, $r = 2$예요. 수열은 $3, 6, 12, 24$예요.",
          },
        },
        {
          type: "text",
          md: "첫째 막대에는 아직 아무것도 곱하지 않았어요. 둘째 막대는 $r$을 1번, 셋째는 2번, … **$n$번째 막대는 $r$을 $n - 1$번** 곱해요. 같은 수를 여러 번 곱한 것은 거듭제곱으로 써요.",
        },
        {
          type: "math",
          tex: "a_n = a r^{\\,n-1}",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "첫째항이 5, 공비가 2인 등비수열의 제6항을 구해 보세요.",
            answer: 160,
            hints: ["6번째 막대까지 2를 몇 번 곱하나요?"],
            explain: "$a_6 = 5 \\times 2^{5} = 5 \\times 32 = 160$이에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "$a_6 = 5 \\times 2^6$으로 쓰기 쉬워요. 등차수열에서 공차를 $n - 1$번 더한 것처럼, 공비도 **$n - 1$번** 곱해요. 항 사이의 간격 수예요.",
        },
      ],
    },
    {
      id: "small-ratio",
      title: "공비가 1보다 작거나 음수이면",
      blocks: [
        {
          type: "widget",
          widget: "H2SeqGrowthBars",
          params: { a: 16, r: 0.5, rOptions: [0.5, 2, -2], n: 5, lock: ["a"] },
          caption: "공비를 1/2로 하면 점선(앞 막대)의 얼마만큼만 남나요? 공비를 −2로 바꾸면 막대는 어느 쪽으로 가나요?",
        },
        {
          type: "text",
          md: `공비가 $\\frac{1}{2}$이면 다음 막대는 앞 막대(점선)의 **절반**이에요: $16, 8, 4, 2, 1$. 곱할수록 작아져요.

공비가 $-2$이면 크기는 두 배씩 커지는데, 곱할 때마다 **부호가 바뀌어** 막대가 위아래로 번갈아 나와요: $16, -32, 64, -128, \\dots$.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "첫째항이 81, 공비가 $\\dfrac{1}{3}$인 등비수열의 제5항을 구해 보세요.",
            answer: 1,
            hints: ["81에 $\\dfrac{1}{3}$을 4번 곱해요. 3으로 4번 나누는 것과 같아요."],
            explain: "$a_5 = 81 \\times \\left(\\dfrac{1}{3}\\right)^4 = \\dfrac{81}{81} = 1$이에요. 수열은 $81, 27, 9, 3, 1$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "첫째항이 양수일 때, 공비 $r > 1$이면 점점 커지고, $0 < r < 1$이면 점점 작아지고, $r < 0$이면 부호가 번갈아 바뀌어요. 일반항 $a_n = ar^{n-1}$은 어느 경우에나 같아요.",
        },
      ],
    },
    {
      id: "shift-subtract",
      title: "한 칸 밀어서 빼면: 합",
      blocks: [
        {
          type: "widget",
          widget: "H2SeqGrowthBars",
          params: { a: 1, r: 2, rOptions: [2, 3], n: 5, sum: true, lock: ["a"] },
          caption: "S 줄의 모든 수에 공비를 곱한 것이 rS 줄이에요. 위아래로 같은 수가 보이나요? '위아래 같은 수 지우기'를 눌러 보세요.",
        },
        {
          type: "anim",
          anim: "H2GeomShiftSubtract",
          caption: "막대마다 2를 곱해 아래로 옮기면 한 칸씩 밀려요. 위아래를 빼면 무엇이 남는지 지켜보세요.",
        },
        {
          type: "check",
          key: "shift-subtract.2",
          question: {
            kind: "numeric",
            prompt: "$1 + 2 + 2^2 + 2^3 + \\cdots + 2^9$을 구해 보세요.",
            answer: 1023,
            hints: ["모든 항에 2를 곱해 한 칸 밀면 맨 끝에 무엇이 새로 생기나요?", "$2S - S$에서 남는 것은 $2^{10}$과 $1$이에요."],
            explain: "$2S - S = 2^{10} - 1 = 1024 - 1 = 1023$이니 $S = 1023$이에요.",
          },
        },
        {
          type: "text",
          md: `그림에서 한 일을 식으로 적어 봐요. $S = 1 + 2 + 4 + 8 + 16$의 모든 항에 2를 곱하면 $2S = 2 + 4 + 8 + 16 + 32$예요. 곱하면 **한 칸씩 다음 항**이 되니까, 한 칸 밀어 놓으면 위아래가 똑같아요.

$2S$에서 $S$를 빼면 가운데는 다 지워지고 **양 끝만** 남아요: $2S - S = 32 - 1$, 곧 $S = 31$이에요.`,
        },
        {
          type: "callout",
          tone: "idea",
          md: "등비수열의 합: 모든 항에 공비 $r$을 곱하면 한 칸씩 밀린 같은 수열이 돼요. $rS - S$를 하면 맨 끝의 $ar^n$과 맨 앞의 $a$만 남아요.",
        },
      ],
    },
    {
      id: "sum-formula",
      title: "등비수열의 합 공식",
      blocks: [
        {
          type: "widget",
          widget: "H2SeqGrowthBars",
          params: { a: 3, r: 3, rOptions: [2, 3, 0.5], n: 4, sum: true },
          caption: "첫째항과 공비를 바꿔 가며 지운 뒤 남는 두 수를 보세요. 늘 무엇과 무엇이 남나요?",
        },
        {
          type: "text",
          md: "남는 것은 늘 파란 $ar^n$과 주황 $a$예요. $rS - S = ar^n - a$를 묶으면 $(r - 1)S = a(r^n - 1)$이에요. $r \\ne 1$이면 양변을 $r - 1$로 나눠요.",
        },
        {
          type: "math",
          tex: "S_n = \\frac{a(r^n - 1)}{r - 1}",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "첫째항이 3, 공비가 3인 등비수열의 첫째항부터 제5항까지의 합을 구해 보세요.",
            answer: 363,
            hints: ["$a = 3$, $r = 3$, $n = 5$를 넣어요. $3^5 = 243$이에요."],
            explain: "$S_5 = \\dfrac{3(3^5 - 1)}{3 - 1} = \\dfrac{3 \\times 242}{2} = 363$이에요. 직접 더해도 $3 + 9 + 27 + 81 + 243 = 363$이에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "공비가 1이면 $r - 1 = 0$이라 나눌 수 없어요. 이때는 모든 항이 $a$이니 $S_n = na$예요. 공비가 $0 < r < 1$이면 $S_n = \\dfrac{a(1 - r^n)}{1 - r}$로 쓰면 괄호 안이 양수라 계산이 편해요(분자·분모에 $-1$을 곱한 같은 식이에요).",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-fast",
      question: "등비수열은 왜 그렇게 빨리 커져요?",
      answer: [
        {
          type: "text",
          md: "등차수열은 매번 **같은 양**을 더하지만, 등비수열은 매번 **지금 크기의 몇 배**가 돼요. 커질수록 늘어나는 양도 커져요. 1에서 시작해 2를 10번 곱하면 $2^{10} = 1024$, 20번 곱하면 백만이 넘어요.",
        },
      ],
      children: [
        {
          id: "why-power",
          question: "같은 수를 여러 번 곱한 걸 왜 거듭제곱으로 써요?",
          answer: [
            {
              type: "text",
              md: "$2 \\times 2 \\times 2 \\times 2 \\times 2$처럼 길게 쓰는 대신, 곱한 횟수를 어깨에 작게 써서 $2^5$로 줄여 쓴 거예요. 그래서 '$r$을 $n - 1$번 곱한다'가 $r^{n-1}$이에요. 중2에서 배운 지수법칙 $2^3 \\times 2^2 = 2^5$도 '곱한 횟수를 더한다'는 뜻이에요.",
            },
          ],
          leadsTo: "m2-exponent-laws",
        },
      ],
    },
    {
      id: "why-shift",
      question: "왜 r을 곱해서 한 칸 밀고 빼요?",
      answer: [
        {
          type: "text",
          md: "$r$을 곱하면 각 항이 **바로 다음 항**이 되니까, 두 줄이 거의 똑같아져요. 뺄셈을 하면 겹치는 것은 모두 지워지고 맨 앞과 맨 끝 하나씩만 남아요. 긴 덧셈이 뺄셈 한 번으로 줄어드는 거예요.",
        },
      ],
      children: [
        {
          id: "why-not-flip",
          question: "등차수열처럼 거꾸로 뒤집어 더하면 안 돼요?",
          answer: [
            {
              type: "text",
              md: "등차수열은 앞에서 늘어난 만큼 뒤에서 줄어들어 짝마다 합이 같았어요. 등비수열 $1, 2, 4, 8$은 짝의 합이 $1 + 8 = 9$, $2 + 4 = 6$으로 달라서 그 방법이 안 통해요. 그래서 '곱하기'에 맞는 '밀어서 빼기'를 써요.",
            },
          ],
          leadsTo: "h2-arithmetic-sequence",
        },
      ],
    },
    {
      id: "why-ratio-one",
      question: "왜 공비가 1이면 공식을 못 써요?",
      answer: [
        {
          type: "text",
          md: "공식은 $(r - 1)S = a(r^n - 1)$의 양변을 $r - 1$로 나눠서 얻었어요. $r = 1$이면 $r - 1 = 0$이라 나눌 수 없어요. 이때는 $a, a, a, \\dots$로 같은 수만 있으니 그냥 $na$예요.",
        },
      ],
      children: [
        {
          id: "why-no-zero-divide",
          question: "0으로는 왜 나눌 수 없어요?",
          answer: [
            {
              type: "text",
              md: "$6 \\div 2 = 3$은 '$2 \\times 3 = 6$인 수'라는 뜻이에요. $6 \\div 0$이면 '$0 \\times \\square = 6$인 수'를 찾아야 하는데, 0에 무엇을 곱해도 0이라 그런 수가 없어요. 그래서 0으로 나누는 것은 정하지 않아요.",
            },
          ],
          leadsTo: "m1-integer-mul-div",
        },
      ],
    },
    {
      id: "why-learn",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "일정한 **비율**로 늘거나 주는 것은 모두 등비수열이에요. 이자에 다시 이자가 붙는 복리, 세포 분열이나 감염의 확산, 약이 몸에서 일정한 비율로 빠져나가는 것, 공이 튈 때마다 높이가 일정한 비율로 줄어드는 것이 그래요.",
        },
      ],
      children: [
        {
          id: "why-compound",
          question: "100만 원을 연 10% 복리로 3년 맡기면 얼마가 돼요?",
          answer: [
            {
              type: "text",
              md: "해마다 1.1배가 되니 공비 1.1인 등비수열이에요. 3년 뒤에는 $100 \\times 1.1^3 = 133.1$만 원이에요. 해마다 처음 원금에만 10만 원씩 붙는 단리라면 등차수열이라 130만 원이에요. 복리는 이자에도 이자가 붙어 더 커요.",
            },
          ],
        },
      ],
    },
  ],

  challenges: [
    {
      id: "fifth-term",
      title: "다섯째 막대",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "등비수열 $2, 6, 18, \\dots$의 제5항을 구해 보세요.",
        answer: 162,
        hints: ["공비는 $6 \\div 2$예요. 다섯째 막대까지 몇 번 곱하나요?"],
        explain: "첫째항 2, 공비 3이에요. $a_5 = 2 \\times 3^4 = 2 \\times 81 = 162$예요.",
      },
    },
    {
      id: "half-each",
      title: "반씩 줄어드는 막대",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "첫째항이 64, 공비가 $\\dfrac{1}{2}$인 등비수열의 제7항을 구해 보세요.",
        answer: 1,
        hints: ["64를 반으로 몇 번 나누나요?"],
        explain: "64를 반으로 6번 나눠요: $64, 32, 16, 8, 4, 2, 1$. $a_7 = 64 \\times \\left(\\dfrac{1}{2}\\right)^6 = 1$이에요.",
      },
    },
    {
      id: "third-and-fifth",
      title: "셋째와 다섯째",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "첫째항과 공비를 정해서 **셋째 막대가 18, 다섯째 막대가 162**인 등비수열을 만들어 보세요.",
        widget: "H2SeqGrowthBars",
        params: { a: 1, r: 2, rOptions: [-3, 2, 3], n: 5, lock: ["n"] },
        goal: (s) => {
          const g = grow(s);
          return !!g && g.n === 5 && g.terms[2] === 18 && g.terms[4] === 162;
        },
        hints: ["셋째 막대에서 다섯째 막대까지 공비를 몇 번 곱하나요?", "$18 \\times r^2 = 162$이면 $r^2 = 9$예요. 공비를 정한 뒤, 셋째 막대가 18이 되는 첫째항을 찾아요."],
        explain: "$a_5 = a_3 \\times r^2$이니 $r^2 = 9$, $r = 3$ 또는 $r = -3$이에요. $a_3 = a \\times r^2 = 9a = 18$이니 $a = 2$예요. $2, 6, 18, 54, 162$와 $2, -6, 18, -54, 162$ 둘 다 돼요.",
      },
    },
    {
      id: "middle-term",
      title: "가운데 수",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "세 양수 $2, x, 18$이 이 순서대로 등비수열을 이룰 때 $x$를 구해 보세요.",
        answer: 6,
        hints: ["$x \\div 2$와 $18 \\div x$가 같은 공비예요.", "$\\dfrac{x}{2} = \\dfrac{18}{x}$이면 $x^2 = 36$이에요."],
        explain: "$\\dfrac{x}{2} = \\dfrac{18}{x}$에서 $x^2 = 2 \\times 18 = 36$이고, $x > 0$이니 $x = 6$이에요. 공비 3인 $2, 6, 18$이에요. 이런 $x$를 2와 18의 **등비중항**이라 해요.",
      },
    },
    {
      id: "over-thousand",
      title: "천을 넘기려면",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$1 + 2 + 4 + \\cdots + 2^{n-1}$이 처음으로 1000보다 커지는 자연수 $n$을 구해 보세요.",
        answer: 10,
        hints: ["밀어서 빼기로 합을 간단히 하면 $2^n - 1$이에요.", "$2^n - 1 > 1000$인 가장 작은 $n$을 찾아요. $2^{10} = 1024$예요."],
        explain: "합은 $\\dfrac{2^n - 1}{2 - 1} = 2^n - 1$이에요. $n = 9$이면 $511$, $n = 10$이면 $1023$이니 $n = 10$이에요.",
      },
    },
    {
      id: "two-blocks",
      title: "세 항씩 묶은 합",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "공비가 실수인 등비수열에서 첫째항부터 제3항까지의 합이 7, 제4항부터 제6항까지의 합이 56이에요. 제7항을 구해 보세요.",
        answer: 64,
        hints: ["제4항, 제5항, 제6항은 제1항, 제2항, 제3항에 각각 $r^3$을 곱한 거예요.", "$7 \\times r^3 = 56$이면 $r^3 = 8$이에요."],
        explain: "$a_4 + a_5 + a_6 = r^3(a_1 + a_2 + a_3)$이니 $7r^3 = 56$, $r^3 = 8$, $r = 2$예요. $a(1 + 2 + 4) = 7$에서 $a = 1$이에요. $a_7 = 1 \\times 2^6 = 64$예요.",
      },
    },
  ],

  outro: [
    {
      scene: "lab",
      actors: [{ who: "minseo", mood: "surprised" }, { who: "harin", mood: "happy", pose: "point" }],
      lines: [
        { who: "minseo", text: "2를 24번 더한 셈이었네. $2^{24}$이니까 1677만 개가 넘어!" },
        { who: "harin", text: "처음 1개가 제1항이니, 24시간 뒤는 제25항이네." },
      ],
    },
    {
      scene: "lab",
      actors: [{ who: "junho", mood: "happy", pose: "cheer" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "junho", text: "더할 때랑 곱할 때는 자라는 게 완전히 다르네!" },
        { who: "pago", text: "곱해 가는 수열의 합은 공비를 곱해 한 칸 밀어 빼면 돼요." },
      ],
    },
  ],

  summary: {
    picture: { anim: "H2GeomShiftSubtract" },
    tex: "\\begin{gathered} a_n = ar^{n-1} \\\\ S_n = \\frac{a(r^n - 1)}{r - 1}\\ (r \\ne 1) \\end{gathered}",
    line: "제$n$항은 첫째항에 공비를 $n - 1$번 곱한 값, 합은 공비를 곱해 한 칸 밀어 빼요.",
  },
};

export default lesson;
