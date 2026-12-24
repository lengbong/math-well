/**
 * 이항정리 — 고2 확률과 통계, 경우의 수.
 * 그림 비유(레슨 내내 같다): 괄호에서 하나씩 고르기. (a+b)ⁿ의 괄호 n개에서 a(파랑)나 b(주황)를 하나씩 골라 곱하면
 * 전개식의 항 하나가 나온다. aᵏbⁿ⁻ᵏ이 되는 고르기는 "a를 고를 괄호 k개를 정하기" = ₙCₖ가지라서 그 항의 계수다.
 * 위젯: H2ProbBracketPicker(새로 만듦). 파스칼의 삼각형은 같은 위젯의 아래쪽에.
 */
import type { Lesson } from "@/content/types";
import type { H2ProbBracketPickerState } from "@/widgets/H2ProbBracketPicker";

const br = (s: unknown): H2ProbBracketPickerState | null =>
  s && typeof s === "object" && "picks" in s && "termFound" in s ? (s as H2ProbBracketPickerState) : null;

const lesson: Lesson = {
  conceptId: "h2-binomial-theorem",

  hook: {
    title: "(a+b)를 세 번 곱하면",
    comic: [
      {
        scene: "classroom",
        narration: "수학 시간",
        actors: [{ who: "minseo", mood: "thinking", pose: "think" }, { who: "harin", mood: "neutral" }],
        lines: [
          { who: "minseo", text: "$(a+b)^2$은 외웠는데, $(a+b)^3$은 어떻게 펼쳐질까?" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "junho", mood: "proud", pose: "point" }, { who: "doyun", mood: "thinking", pose: "think" }],
        lines: [
          { who: "junho", text: "지수를 하나씩 나눠 주면 끝! $a^3 + b^3$이야." },
          { who: "doyun", text: "$a$, $b$에 1을 넣으면 $2^3 = 8$인데, 네 식은 2야." },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "junho", mood: "worried" }, { who: "pago", pose: "peek", mood: "neutral" }],
        lines: [
          { who: "pago", text: "괄호 셋에서 하나씩 골라 곱하면, 빠진 항은 몇\u00a0번씩 나올까요?" },
        ],
      },
    ],
    md: "아래에서 괄호를 눌러 $a$나 $b$를 바꿔 보세요. 고른 것을 곱한 결과가 어떤 항이 되나요?",
    widget: { widget: "H2ProbBracketPicker", params: { n: 3, nControl: false, collect: false } },
  },

  steps: [
    {
      id: "pick-all",
      title: "괄호마다 하나씩 골라 곱하기",
      blocks: [
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "$(a+b)(a+b)(a+b)$에서 괄호마다 하나씩 고르는 방법을 **모두** 기록해 보세요. 괄호를 눌러 바꾸고 '이 고르기 기록'을 눌러요.",
            widget: "H2ProbBracketPicker",
            params: { n: 3, nControl: false },
            goal: (s) => {
              const b = br(s);
              return !!b && b.n === 3 && b.foundCount === 8;
            },
            hints: ["괄호마다 2가지씩, 괄호가 3개예요. 모두 몇 가지일까요?", "aaa에서 시작해 하나만 b로 바꾼 것 3개, 둘을 b로 바꾼 것 3개, 모두 b인 것 1개를 기록해요."],
            explain: "괄호마다 2가지이니 $2^3 = 8$가지예요. 같은 항끼리 모으면 $a^3$이 1개, $a^2b$가 3개, $ab^2$가 3개, $b^3$이 1개라서 $(a+b)^3 = a^3 + 3a^2b + 3ab^2 + b^3$이에요.",
          },
        },
        {
          type: "text",
          md: "$aab$, $aba$, $baa$는 곱하면 모두 $a^2b$예요. 곱셈은 순서를 바꿔도 같으니까요. 그래서 '같은 항끼리 모으기' 칸에 $a^2b$가 **3개** 모였고, 이것이 계수 3이에요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "전개식의 각 항 = 괄호마다 하나씩 고른 것의 곱. 항의 **계수** = 그 항이 나오는 **고르기의 수**.",
        },
      ],
    },
    {
      id: "coef-is-comb",
      title: "계수는 조합의 수",
      blocks: [
        {
          type: "widget",
          widget: "H2ProbBracketPicker",
          params: { n: 4 },
          caption: "괄호 4개에서 파란 a를 2개 고르는 방법을 찾아 기록해 보세요. 몇 개인가요? 아래 줄의 조합 기호와 비교해 보세요.",
        },
        {
          type: "anim",
          anim: "H2BracketPickBins",
          caption: "고르기 16가지가 같은 항끼리 모이는 것을 지켜보세요. 몇 개씩 모이나요?",
        },
        {
          type: "check",
          key: "coef-is-comb.2",
          question: {
            kind: "numeric",
            prompt: "$(a+b)^5$를 전개할 때 $a^3b^2$의 계수는 얼마일까요?",
            answer: 10,
            hints: ["괄호 5개 중 $a$를 고를 괄호 3개를 정하는 방법의 수예요."],
            explain: "${}_{5}\\mathrm{C}_{3} = 10$이에요. ($b$를 고를 괄호 2개를 정한다고 봐도 ${}_{5}\\mathrm{C}_{2} = 10$으로 같아요.)",
          },
        },
        {
          type: "text",
          md: "다시 괄호 4개로 돌아가 볼게요. $a^2b^2$이 되려면 괄호 4개 중 **어느 두 괄호에서 $a$를 고를지**만 정하면 돼요. 나머지 괄호에서는 저절로 $b$를 골라요. 괄호 4개 중 2개를 고르는 방법은 ${}_{4}\\mathrm{C}_{2} = 6$가지라서 $a^2b^2$의 계수는 6이에요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "$(a+b)^n$에서 $a^{n-r}b^{r}$의 계수 = 괄호 $n$개 중 $b$를 고를 괄호 $r$개를 정하는 방법 = ${}_{n}\\mathrm{C}_{r}$.",
        },
      ],
    },
    {
      id: "theorem",
      title: "이항정리와 일반항",
      blocks: [
        {
          type: "widget",
          widget: "H2ProbBracketPicker",
          params: { n: 5, collect: true },
          caption: "괄호 수를 바꿔 가며 '같은 항끼리 모으기'의 분모(모두)를 보세요. 줄마다 어떤 조합의 수가 늘어서 있나요?",
        },
        {
          type: "text",
          md: `괄호가 $n$개이면, $b$를 0개, 1개, …, $n$개 고르는 경우의 계수가 차례로 \${}_{n}\\mathrm{C}_{0}, {}_{n}\\mathrm{C}_{1}, \\ldots, {}_{n}\\mathrm{C}_{n}$이에요. 이것을 **이항정리**라고 해요.`,
        },
        { type: "math", tex: "(a+b)^n = {}_{n}\\mathrm{C}_{0}a^n + {}_{n}\\mathrm{C}_{1}a^{n-1}b" },
        { type: "math", tex: "+ \\cdots + {}_{n}\\mathrm{C}_{r}a^{n-r}b^{r} + \\cdots + {}_{n}\\mathrm{C}_{n}b^n" },
        {
          type: "text",
          md: "이때 ${}_{n}\\mathrm{C}_{r}a^{n-r}b^{r}$을 **일반항**, 계수 ${}_{n}\\mathrm{C}_{r}$을 **이항계수**라고 해요. 일반항 하나로 원하는 항을 바로 찾을 수 있어요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$(x+2)^4$의 전개식에서 $x^2$의 계수는 얼마일까요?",
            answer: 24,
            hints: ["일반항은 ${}_{4}\\mathrm{C}_{r}x^{4-r}2^{r}$이에요. $x^2$이 되려면 $r$은?", "$r = 2$일 때 $2^2$도 계수에 들어가요."],
            explain: "$4 - r = 2$에서 $r = 2$예요. ${}_{4}\\mathrm{C}_{2} \\times 2^2 = 6 \\times 4 = 24$예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "$(x+2)^4$에서 $x^2$의 계수를 ${}_{4}\\mathrm{C}_{2} = 6$으로만 쓰기 쉬워요. $b$ 자리에 2가 들어가니 **2를 고른 횟수만큼 2도 곱해야** 해요: $6 \\times 2^2 = 24$.",
        },
      ],
    },
    {
      id: "pascal",
      title: "파스칼의 삼각형",
      blocks: [
        {
          type: "widget",
          widget: "H2ProbBracketPicker",
          params: { n: 4, pascal: true, collect: false },
          caption: "괄호 수를 1부터 6까지 바꿔 보세요. 삼각형의 맨 아랫줄이 계수예요. 어느 수든 바로 위의 두 수와 어떤 관계인가요?",
        },
        {
          type: "text",
          md: `이항계수를 줄마다 늘어놓으면 양 끝이 1이고, 안쪽 수는 **바로 위 두 수의 합**인 삼각형이 돼요. 이것을 **파스칼의 삼각형**이라고 해요.

왜 그럴까요? 괄호 $n$개 중 **마지막 괄호**만 따로 보면, 거기서 $b$를 고르거나($b$를 앞 괄호 $n-1$개에서 $r-1$번 더 고름) $a$를 고르거나($b$를 앞에서 $r$번 고름) 둘 중 하나예요.`,
        },
        { type: "math", tex: "{}_{n}\\mathrm{C}_{r} = {}_{n-1}\\mathrm{C}_{r-1} + {}_{n-1}\\mathrm{C}_{r}" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "파스칼의 삼각형에서 괄호 5개일 때의 줄($(a+b)^5$의 계수)은 1, 5, 10, 10, 5, 1이에요. $(a+b)^6$에서 $a^3b^3$의 계수는 얼마일까요?",
            answer: 20,
            hints: ["다음 줄의 가운데 수는 바로 위 두 수의 합이에요."],
            explain: "다음 줄은 1, 6, 15, 20, 15, 6, 1이에요. 가운데 수 $10 + 10 = 20$이 $a^3b^3$의 계수이고, ${}_{6}\\mathrm{C}_{3} = 20$과 같아요.",
          },
        },
        {
          type: "callout",
          tone: "history",
          md: "이 삼각형은 프랑스의 파스칼(17세기)이 성질을 정리해 이름이 붙었지만, 그보다 훨씬 앞서 중국의 양휘(13세기), 페르시아 수학자들도 같은 삼각형을 알고 있었어요.",
        },
      ],
    },
    {
      id: "sum-of-coef",
      title: "계수를 모두 더하면 2ⁿ",
      blocks: [
        {
          type: "widget",
          widget: "H2ProbBracketPicker",
          params: { n: 4 },
          caption: "'기록한 고르기'의 분모는 고르는 방법 전체예요. 같은 항끼리 모은 분모들을 모두 더하면 얼마인가요?",
        },
        {
          type: "text",
          md: "계수들은 고르기를 항별로 나누어 센 것이니, 다 더하면 고르기 전체의 수 $2^n$이에요. 식으로는 이항정리에 $a = b = 1$을 넣은 것과 같아요.",
        },
        { type: "math", tex: "{}_{n}\\mathrm{C}_{0} + {}_{n}\\mathrm{C}_{1} + \\cdots + {}_{n}\\mathrm{C}_{n} = 2^n" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "${}_{5}\\mathrm{C}_{0} + {}_{5}\\mathrm{C}_{1} + {}_{5}\\mathrm{C}_{2} + {}_{5}\\mathrm{C}_{3} + {}_{5}\\mathrm{C}_{4} + {}_{5}\\mathrm{C}_{5}$의 값은?",
            answer: 32,
            hints: ["괄호 5개에서 하나씩 고르는 방법 전체의 수와 같아요."],
            explain: "$1 + 5 + 10 + 10 + 5 + 1 = 32 = 2^5$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$a = b = 1$을 넣으면 계수의 합 $2^n$, $a = 1, b = -1$을 넣으면 ${}_{n}\\mathrm{C}_{0} - {}_{n}\\mathrm{C}_{1} + {}_{n}\\mathrm{C}_{2} - \\cdots = 0$ ($n \\ge 1$)이에요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-comb",
      question: "계수가 왜 조합의 수예요?",
      answer: [
        {
          type: "text",
          md: "$a^2b$가 되는 고르기는 'b를 몇 번째 괄호에서 고르나'로만 달라요. 1번째, 2번째, 3번째 괄호 중 하나를 고르는 것이니 ${}_{3}\\mathrm{C}_{1} = 3$가지예요. 고르는 **괄호의 묶음**만 중요하고, 고르는 순서는 상관없으니 조합이에요.",
        },
      ],
      children: [
        {
          id: "why-ab-ba",
          question: "ab와 ba는 왜 같은 항이에요?",
          answer: [
            {
              type: "text",
              md: "곱셈은 순서를 바꿔도 결과가 같아요(교환법칙). 그래서 $ab = ba$이고, 정리할 때 동류항으로 묶어 $2ab$로 써요. 고르는 방법은 2가지지만 결과 항은 하나라서 계수가 2예요.",
            },
          ],
          leadsTo: "h1-polynomial-operations",
        },
      ],
    },
    {
      id: "why-pascal",
      question: "파스칼의 삼각형은 왜 위의 두 수를 더해요?",
      answer: [
        {
          type: "text",
          md: "$(a+b)^n = (a+b)^{n-1}(a+b)$로 보면, 앞 줄의 항마다 $a$를 곱한 것과 $b$를 곱한 것이 생겨요. 아래 줄의 한 항은 앞 줄의 두 항에서 하나씩 와서 합쳐지니 계수도 두 수의 합이에요.",
        },
      ],
      children: [
        {
          id: "why-pascal-count",
          question: "조합으로 말하면요?",
          answer: [
            {
              type: "text",
              md: "5명 중 2명을 뽑을 때, 특정한 한 사람(예: 지민)이 뽑히는 경우 ${}_{4}\\mathrm{C}_{1}$과 안 뽑히는 경우 ${}_{4}\\mathrm{C}_{2}$로 나누면 ${}_{5}\\mathrm{C}_{2} = {}_{4}\\mathrm{C}_{1} + {}_{4}\\mathrm{C}_{2} = 4 + 6 = 10$이에요.",
            },
          ],
          leadsTo: "h1-combination",
        },
      ],
    },
    {
      id: "why-symmetric",
      question: "계수는 왜 좌우가 똑같아요?",
      answer: [
        {
          type: "text",
          md: "$a$를 고를 괄호 $r$개를 정하는 것은 $b$를 고를 괄호 $n - r$개를 정하는 것과 같아요. 그래서 ${}_{n}\\mathrm{C}_{r} = {}_{n}\\mathrm{C}_{n-r}$이고, 삼각형이 좌우 대칭이에요.",
        },
      ],
      children: [
        {
          id: "why-symmetric-ex",
          question: "예를 들면요?",
          answer: [
            {
              type: "text",
              md: "6명 중 대표 2명을 뽑는 것은 대표가 아닌 4명을 뽑는 것과 같아요. 그래서 ${}_{6}\\mathrm{C}_{2} = {}_{6}\\mathrm{C}_{4} = 15$예요.",
            },
          ],
          leadsTo: "h1-combination",
        },
      ],
    },
    {
      id: "why-learn",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "거듭제곱을 빨리 어림할 수 있어요. 예: $1.01^{10} = (1 + 0.01)^{10}$의 앞 세 항은 $1 + 10 \\times 0.01 + 45 \\times 0.0001 = 1.1045$로, 실제 값 $1.10462\\ldots$에 아주 가까워요. 또 동전을 여러 번 던질 때 앞면이 몇 번 나올지의 확률(이항분포)이 바로 이 계수로 계산돼요.",
        },
      ],
      children: [
        {
          id: "why-compound",
          question: "이자 계산에도 써요?",
          answer: [
            {
              type: "text",
              md: "네. 1년에 1%씩 불어나는 돈은 10년 뒤 $(1 + 0.01)^{10}$배가 돼요. 이항정리의 앞 몇 항만으로도 계산기 없이 약 1.105배라고 어림할 수 있어요.",
            },
          ],
          leadsTo: "h1-polynomial-operations",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "coef-a3b",
      title: "a³b의 계수",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$(a+b)^4$을 전개할 때 $a^3b$의 계수는 얼마일까요?",
        answer: 4,
        hints: ["괄호 4개 중 $b$를 고를 괄호 1개를 정하는 방법은 몇 가지인가요?"],
        explain: "${}_{4}\\mathrm{C}_{1} = 4$예요.",
      },
    },
    {
      id: "find-a2b2",
      title: "a²b²을 만드는 고르기",
      level: 1,
      question: {
        kind: "puzzle",
        prompt: "$(a+b)^4$에서 곱하면 $a^2b^2$이 되는 고르기를 **모두** 기록해 보세요.",
        widget: "H2ProbBracketPicker",
        params: { n: 4, nControl: false },
        goal: (s) => {
          const b = br(s);
          return !!b && b.n === 4 && b.termFound[2] === 6;
        },
        hints: ["괄호 두 개는 a, 두 개는 b가 되도록 눌러요.", "a를 고를 두 괄호의 짝을 (1,2), (1,3), (1,4), …처럼 차례로 만들어요."],
        explain: "괄호 4개 중 $a$를 고를 2개를 정하는 방법 ${}_{4}\\mathrm{C}_{2} = 6$가지예요: aabb, abab, abba, baab, baba, bbaa.",
      },
    },
    {
      id: "x-plus-2",
      title: "(x+2)⁵의 x³",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$(x+2)^5$의 전개식에서 $x^3$의 계수는 얼마일까요?",
        answer: 40,
        hints: ["일반항 ${}_{5}\\mathrm{C}_{r}x^{5-r}2^{r}$에서 $5 - r = 3$이에요."],
        explain: "$r = 2$이므로 ${}_{5}\\mathrm{C}_{2} \\times 2^2 = 10 \\times 4 = 40$이에요.",
      },
    },
    {
      id: "two-x-minus-1",
      title: "(2x−1)⁴의 x²",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$(2x-1)^4$의 전개식에서 $x^2$의 계수는 얼마일까요?",
        answer: 24,
        hints: ["$a = 2x$, $b = -1$로 보아요. 일반항은 ${}_{4}\\mathrm{C}_{r}(2x)^{4-r}(-1)^{r}$이에요.", "$x^2$이 되려면 $r = 2$이고, $(2x)^2 = 4x^2$, $(-1)^2 = 1$이에요."],
        explain: "${}_{4}\\mathrm{C}_{2} \\times 2^2 \\times (-1)^2 = 6 \\times 4 \\times 1 = 24$예요.",
      },
    },
    {
      id: "constant-term",
      title: "상수항 찾기",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$\\left(x + \\dfrac{1}{x}\\right)^6$의 전개식에서 상수항(x가 없는 항)은 얼마일까요?",
        answer: 20,
        hints: ["일반항은 ${}_{6}\\mathrm{C}_{r}x^{6-r}\\left(\\dfrac{1}{x}\\right)^{r}$이에요.", "$x$를 $6 - r$번, $\\dfrac{1}{x}$를 $r$번 곱하면 $x$가 사라지려면 두 횟수가 같아야 해요."],
        explain: "$x^{6-r} \\times \\dfrac{1}{x^{r}}$에서 $x$가 없어지려면 $6 - r = r$, 즉 $r = 3$이에요. 상수항은 ${}_{6}\\mathrm{C}_{3} = 20$이에요.",
      },
    },
    {
      id: "sum-ten",
      title: "조합의 합",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "${}_{10}\\mathrm{C}_{1} + {}_{10}\\mathrm{C}_{2} + {}_{10}\\mathrm{C}_{3} + \\cdots + {}_{10}\\mathrm{C}_{10}$의 값은?",
        answer: 1023,
        hints: ["${}_{10}\\mathrm{C}_{0}$부터 다 더하면 $2^{10}$이에요. 무엇이 빠졌나요?"],
        explain: "${}_{10}\\mathrm{C}_{0} + \\cdots + {}_{10}\\mathrm{C}_{10} = 2^{10} = 1024$에서 ${}_{10}\\mathrm{C}_{0} = 1$을 빼면 $1023$이에요.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [{ who: "junho", mood: "surprised", pose: "point" }, { who: "doyun", mood: "happy" }],
      lines: [
        { who: "junho", text: "가운데 $3a^2b + 3ab^2$을 통째로 빠뜨렸었네!" },
        { who: "doyun", text: "$1 + 3 + 3 + 1 = 8$, 이제 1을 넣어도 딱 맞아." },
      ],
    },
    {
      scene: "classroom",
      actors: [{ who: "harin", mood: "happy" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "pago", text: "계수는 $b$를 고를 괄호를 정하는 조합의 수예요." },
      ],
    },
  ],

  summary: {
    picture: { anim: "H2BracketPickBins" },
    tex: "\\begin{gathered} (a+b)^n \\text{의 일반항} \\\\ {}_{n}\\mathrm{C}_{r}\\,a^{n-r}b^{r} \\end{gathered}",
    line: "괄호마다 하나씩 골라 곱하고, $b$를 고를 괄호 $r$개를 정하는 수 ${}_{n}\\mathrm{C}_{r}$이 계수예요.",
  },
};

export default lesson;
