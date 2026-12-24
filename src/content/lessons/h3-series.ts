/**
 * 급수와 등비급수(고3 미적분Ⅱ, 수열의 극한).
 * 그림 언어: 반씩 채워지는 컵. 항 하나 = 컵에 붓는 한 조각(이번 조각은 주황), 물 높이 = 부분합 Sₙ(파랑),
 * 오른쪽 점 (n, Sₙ)은 같은 높이. 초록 점선 = 급수의 합. 항이 음수면 물을 덜어 내 물 높이가 오르내린다.
 * 흐름: 반씩 채워지는 컵 → 급수와 부분합 → 등비급수의 합 → 항이 0으로 가도 넘칠 수 있다 → 순환소수와 0.999… = 1
 * 위젯: H3SeqLimitCup
 */
import type { Lesson } from "@/content/types";
import type { H3SeqLimitCupState } from "@/widgets/H3SeqLimitCup";

const cup = (s: unknown): H3SeqLimitCupState | null =>
  s && typeof s === "object" && "sn" in s && "series" in s ? (s as H3SeqLimitCupState) : null;

const lesson: Lesson = {
  conceptId: "h3-series",

  hook: {
    title: "아킬레스는 거북을 따라잡을까",
    comic: [
      {
        scene: "classroom",
        narration: "옛 그리스 제논의 이야기",
        actors: [{ who: "junho", mood: "happy", pose: "point" }, { who: "minseo", mood: "neutral" }],
        lines: [
          { who: "junho", text: "아킬레스가 거북이 있던 곳에 가면, 거북은 또 조금\u00a0앞에 가 있대." },
          { who: "minseo", text: "거기까지 가면 또 조금 앞이고… 그런 단계가 끝이 없네." },
        ],
        prop: { item: "book", label: "제논의 역설" },
      },
      {
        scene: "classroom",
        actors: [{ who: "doyun", mood: "neutral" }, { who: "harin", mood: "thinking", pose: "think" }],
        lines: [
          { who: "doyun", text: "할 일이 끝없이 남으면 영영 못 끝내잖아. 아킬레스는 거북을 못\u00a0따라잡아." },
          { who: "harin", text: "진짜 달리기에선 금방 따라잡는데, 왜\u00a0이야기에선 달라?" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "junho", mood: "thinking" }, { who: "minseo", mood: "thinking", pose: "point" }],
        lines: [
          { who: "junho", text: "근데 달려야 할 거리는 단계마다 짧아지네?" },
          { who: "minseo", text: "그래도 끝없이 많은 거리를 더하면, 그\u00a0합도 꼭 끝없이\u00a0커질까?" },
        ],
        prop: { item: "cup", label: "반, 그 반, 또 그 반…" },
      },
    ],
    md: `제논의 이야기를 따지기 전에 실험부터 해 봐요. 컵에 반을 붓고, 남은 곳의 반을 붓고, 또 그 반을 붓고… 끝없이 부으면 컵이 넘칠까요?`,
    widget: { widget: "H3SeqLimitCup", params: { series: "half", n: 1, nMax: 12, rim: 1, showSum: false } },
  },

  steps: [
    {
      id: "half-cup",
      title: "반씩 채워지는 컵",
      blocks: [
        {
          type: "widget",
          widget: "H3SeqLimitCup",
          params: { series: "half", n: 1, nMax: 12, rim: 1 },
          caption: "n을 하나씩 늘려 보세요. 주황 조각(이번에 부은 양)과 파란 물 높이, 오른쪽 점은 어떻게 되나요?",
        },
        {
          type: "anim",
          anim: "H3SeriesAchillesRace",
          caption: "도입의 아킬레스와 거북이에요. 거북이 아킬레스의 절반 빠르기로 달리면 어떻게 되는지 지켜보세요.",
        },
        {
          type: "check",
          key: "half-cup.see",
          question: {
            kind: "numeric",
            prompt: "이번에는 거북이 $100$ m가 아니라 **$60$ m 앞**에서 출발해요. 거북의 빠르기는 그대로 아킬레스의 절반이에요. 아킬레스가 단계마다 달린 거리를 모두 더하면 몇 m에 다가갈까요?",
            answer: 120,
            unit: "m",
            hints: ["첫 단계에 아킬레스는 $60$ m를 달려요. 그사이 거북은 그 절반인 $30$ m를 더 가요.", "$60 + 30 + 15 + \\cdots$는 그림의 $100 + 50 + 25 + \\cdots$의 몇 배인가요?"],
            explain: "달린 거리 $60 + 30 + 15 + \\cdots$는 그림의 합의 $\\frac{60}{100}$배라서 $200 \\times 0.6 = 120$ m에 다가가요. 그곳까지 거북은 절반인 $60$ m를 달리니, 자리도 $60 + 60 = 120$ m로 꼭 같아요.",
          },
        },
        {
          type: "text",
          md: "이제 맨 위의 컵으로 돌아가요. $\\frac{1}{2}$, $\\frac{1}{4}$, $\\frac{1}{8}$, …을 차례로 부으면 물 높이는 $\\frac{1}{2}$, $\\frac{3}{4}$, $\\frac{7}{8}$, …이 돼요. 매번 **남은 빈 곳의 반**을 채우니 빈 곳은 $\\frac{1}{2}$, $\\frac{1}{4}$, $\\frac{1}{8}$, …로 줄어요.\n\n그래서 물 높이는 끝없이 올라가지만 **1을 넘지 않고 1에 한없이 가까워져요.** 무한히 많이 부어도 컵 하나로 충분해요.",
        },
        { type: "math", tex: "\\frac{1}{2} + \\frac{1}{4} + \\frac{1}{8} + \\cdots = 1" },
        {
          type: "check",
          key: "half-cup.3",
          question: {
            kind: "numeric",
            prompt: "다섯 번 부었을 때(n = 5) 컵의 **남은 빈 곳**은 얼마일까요?",
            answer: 1 / 32,
            hints: ["빈 곳은 매번 반으로 줄어요: $\\frac{1}{2}, \\frac{1}{4}, \\ldots$", "맨 위 컵 그림의 '남은 양'을 보세요."],
            explain: "빈 곳은 $\\left(\\frac{1}{2}\\right)^5 = \\frac{1}{32}$이에요. 물 높이는 $1 - \\frac{1}{32} = \\frac{31}{32}$이에요.",
          },
        },
      ],
    },
    {
      id: "partial-sum",
      title: "급수와 부분합",
      blocks: [
        {
          type: "widget",
          widget: "H3SeqLimitCup",
          params: { series: "tele", n: 1, nMax: 20 },
          caption: "이번에는 1/2, 1/6, 1/12, …을 부어요. 물 높이 Sₙ을 n = 1, 2, 3, 9에서 읽어 보세요. 규칙이 보이나요?",
        },
        {
          type: "text",
          md: "수열의 항을 끝없이 더한 식 $a_1 + a_2 + a_3 + \\cdots$을 **급수**라 해요. 끝없이 더하는 일은 한 번에 할 수 없으니, 앞에서부터 $n$개만 더한 **부분합** $S_n$(물 높이)을 보고 그 극한으로 정해요.\n\n이 급수의 항은 $\\frac{1}{n(n+1)} = \\frac{1}{n} - \\frac{1}{n+1}$로 쪼개져요. 더하면 가운데가 줄줄이 지워져서 $S_n = 1 - \\frac{1}{n+1}$이고, 이것은 1로 가요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "급수의 수렴과 합",
          md: "급수 $\\sum_{n=1}^{\\infty} a_n = a_1 + a_2 + a_3 + \\cdots$의 부분합 $S_n = \\sum_{k=1}^{n} a_k$가 $S$로 수렴하면 급수는 **수렴**하고, $S$를 급수의 **합**이라 해요. $S_n$이 발산하면 급수도 **발산**해요.",
        },
        { type: "math", tex: "\\sum_{n=1}^{\\infty} a_n = \\lim_{n \\to \\infty} S_n = S" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "급수 $\\sum_{n=1}^{\\infty} \\frac{1}{n(n+1)}$의 부분합 $S_9$의 값은 얼마일까요?",
            answer: 0.9,
            hints: ["$S_n = 1 - \\frac{1}{n+1}$이에요.", "그림에서 n = 9의 물 높이를 읽어도 돼요."],
            explain: "$S_9 = \\left(1 - \\frac{1}{2}\\right) + \\left(\\frac{1}{2} - \\frac{1}{3}\\right) + \\cdots + \\left(\\frac{1}{9} - \\frac{1}{10}\\right) = 1 - \\frac{1}{10} = \\frac{9}{10}$이에요.",
          },
        },
      ],
    },
    {
      id: "geometric-series",
      title: "등비급수: 공비가 정해요",
      blocks: [
        {
          type: "widget",
          widget: "H3SeqLimitCup",
          params: { series: "geo", a: 1, r: 0.5, rSlider: [-1, 7 / 6, 1 / 6], n: 20, nMax: 20, yMax: 6.5 },
          caption: "첫째항이 1이에요. 보라색 r을 바꿔 보세요. 언제 물 높이가 초록 점선에 다가가고, 언제 넘치나요? r이 음수면요? r = −1이면요?",
        },
        {
          type: "text",
          md: "공비가 $r$인 등비수열을 더한 급수가 **등비급수**예요. 부분합은 고2에서 배운 등비수열의 합 공식이에요($r \\ne 1$).",
        },
        { type: "math", tex: "S_n = \\frac{a(1 - r^n)}{1 - r}" },
        {
          type: "text",
          md: "$-1 < r < 1$이면 $r^n \\to 0$이라 $S_n \\to \\frac{a}{1 - r}$이에요(초록 점선). $r$이 음수면 붓고 덜어 내기를 번갈아 해서 물 높이가 오르내리며 다가가요. $|r| \\ge 1$이면 물 높이가 한곳에 머물지 않아요. 예를 들어 $r = 1$이면 $S_n = na$로 한없이 커지고, $r = -1$이면 $S_n$이 $a, 0, a, 0, \\cdots$을 오가기만 해요(진동).",
        },
        {
          type: "callout",
          tone: "idea",
          title: "등비급수의 수렴과 합",
          md: "첫째항이 $a(\\ne 0)$, 공비가 $r$인 등비급수 $\\sum_{n=1}^{\\infty} ar^{n-1}$은\n· $|r| < 1$이면 수렴하고, 그 합은 $\\frac{a}{1 - r}$\n· $|r| \\ge 1$이면 발산해요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "등비급수 $\\sum_{n=1}^{\\infty} 3\\left(\\frac{1}{4}\\right)^{n-1}$의 합은 얼마일까요?",
            answer: 4,
            hints: ["첫째항 $a = 3$, 공비 $r = \\frac{1}{4}$이에요.", "$\\frac{a}{1 - r}$에 넣어요."],
            explain: "$|r| = \\frac{1}{4} < 1$이라 수렴하고, 합은 $\\frac{3}{1 - \\frac{1}{4}} = \\frac{3}{\\frac{3}{4}} = 4$예요.",
          },
        },
      ],
    },
    {
      id: "terms-to-zero",
      title: "조각이 작아져도 넘칠 수 있어요",
      blocks: [
        {
          type: "widget",
          widget: "H3SeqLimitCup",
          params: { series: "sqrt", n: 1, nMax: 99, yMax: 6, digits: 3, showSum: false },
          caption: "√(n+1) − √n을 부어요. n을 끝까지 늘려 보세요. 주황 조각은 점점 작아지는데, 물 높이는 멈추나요? 컵(높이 6)은 버틸까요?",
        },
        {
          type: "text",
          md: "조각 $\\sqrt{n+1} - \\sqrt{n} = \\frac{1}{\\sqrt{n+1} + \\sqrt{n}}$은 0으로 가요. 그런데 더하면 가운데가 지워져 $S_n = \\sqrt{n+1} - 1$이고, 이것은 한없이 커져요. **조각이 0으로 가도 급수는 발산할 수 있어요.**\n\n거꾸로, 급수가 수렴하면(물 높이가 $S$에 다가가면) 한 번 붓는 양 $a_n = S_n - S_{n-1}$은 $S - S = 0$으로 갈 수밖에 없어요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "급수와 수열의 극한",
          md: "· 급수 $\\sum a_n$이 수렴하면 $\\lim_{n \\to \\infty} a_n = 0$이에요.\n· 그래서 $\\lim_{n \\to \\infty} a_n \\ne 0$이면 급수 $\\sum a_n$은 발산해요.\n· 하지만 $\\lim a_n = 0$이라고 급수가 수렴하는 것은 아니에요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "급수 $\\sum_{n=1}^{\\infty} \\frac{n}{n+1}$에 대한 설명으로 옳은 것은 무엇일까요?",
            choices: ["$\\frac{n}{n+1} \\to 1$이라 합이 1이에요", "$\\frac{n}{n+1} \\to 1 \\ne 0$이라 발산해요", "$\\frac{n}{n+1} \\to 0$이라 수렴해요", "항이 모두 1보다 작으니 수렴해요"],
            answer: 1,
            hints: ["항 $\\frac{n}{n+1}$은 어디로 가나요?", "매번 거의 1씩 부으면 컵은 어떻게 될까요?"],
            explain: "$\\lim \\frac{n}{n+1} = 1 \\ne 0$이에요. 매번 거의 1만큼씩 부으니 물 높이는 한없이 올라가요. 그래서 발산해요.",
          },
        },
      ],
    },
    {
      id: "repeating-decimal",
      title: "0.999…는 1이에요",
      blocks: [
        {
          type: "widget",
          widget: "H3SeqLimitCup",
          params: { series: "geo", a: 0.9, r: 0.1, n: 1, nMax: 8, digits: 8 },
          caption: "0.9, 0.09, 0.009, …를 부어요. 물 높이 Sₙ의 소수와 초록 점선을 비교해 보세요.",
        },
        {
          type: "text",
          md: "순환소수 $0.999\\cdots$는 $0.9 + 0.09 + 0.009 + \\cdots$, 곧 첫째항 $0.9$, 공비 $0.1$인 등비급수예요. 그 합은",
        },
        { type: "math", tex: "\\frac{0.9}{1 - 0.1} = \\frac{0.9}{0.9} = 1" },
        {
          type: "callout",
          tone: "idea",
          md: "순환소수는 공비가 $\\frac{1}{10}$, $\\frac{1}{100}$, …인 **등비급수**예요. 그래서 $0.\\dot{9} = 1$, $0.\\dot{3} = \\frac{0.3}{1 - 0.1} = \\frac{1}{3}$처럼 분수로 바꿀 수 있어요.",
        },
        {
          type: "callout",
          tone: "history",
          title: "제논의 역설",
          md: "기원전 5세기 그리스의 제논은 아킬레스와 거북 같은 역설로 '무한히 많은 단계'를 문제 삼았어요. 무한히 많은 수를 더해도 유한한 값이 될 수 있다는 것을 극한으로 분명히 설명하게 된 것은 훨씬 뒤인 17~19세기의 일이에요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "순환소수 $0.\\dot{4}\\dot{5} = 0.454545\\cdots$를 등비급수로 보고 분수로 나타내면 얼마일까요?",
            answer: 5 / 11,
            hints: ["$0.45 + 0.0045 + 0.000045 + \\cdots$로 보면 첫째항 $0.45$, 공비 $0.01$이에요."],
            explain: "첫째항 $0.45$, 공비 $0.01$인 등비급수라 합은 $\\frac{0.45}{1 - 0.01} = \\frac{0.45}{0.99} = \\frac{45}{99} = \\frac{5}{11}$이에요.",
          },
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-use",
      question: "급수는 이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "끝없이 되풀이되는 일의 '합계'를 구할 수 있어요. 순환소수를 분수로 바꾸고, 튀어 오르는 공이 멈출 때까지 움직인 거리, 매일 먹는 약이 몸에 쌓이는 양의 한계를 구해요. 또 넓이를 잘게 잘라 더하는 적분도 '잘게 나눈 것을 더한 합의 극한'이에요.",
        },
      ],
      children: [
        {
          id: "why-achilles",
          question: "그래서 아킬레스는 거북을 따라잡아요?",
          answer: [
            {
              type: "text",
              md: "네. 예를 들어 아킬레스가 초속 10 m, 거북이 초속 1 m이고 거북이 100 m 앞에서 출발하면, 쫓아가는 거리는 $100 + 10 + 1 + 0.1 + \\cdots$이에요. 공비가 $\\frac{1}{10}$인 등비급수라 합은 $\\frac{100}{1 - 0.1} = \\frac{1000}{9}$ m예요. 단계는 무한히 많지만 걸리는 거리와 시간은 유한해서, 그 지점에서 따라잡아요.",
            },
          ],
          leadsTo: "h3-geometric-sequence-limit",
        },
      ],
    },
    {
      id: "why-infinite-finite",
      question: "끝없이 더하는데 어떻게 유한한 값이 나와요?",
      answer: [
        {
          type: "text",
          md: "더하는 양이 충분히 빨리 줄어들기 때문이에요. 반씩 채우는 컵에서는 '남은 빈 곳'이 매번 반으로 줄어 0에 다가가요. 물 높이가 1을 넘는 일은 한 번도 없으니, 끝없이 부어도 결과는 1이에요. 급수의 합은 '모두 더한 결과'를 부분합의 극한으로 **정한** 것이에요.",
        },
      ],
      children: [
        {
          id: "why-shrink-enough",
          question: "그럼 더하는 양이 줄어들기만 하면 다 유한해요?",
          answer: [
            {
              type: "text",
              md: "아니에요. 넷째 단계의 $\\sqrt{n+1} - \\sqrt{n}$은 0으로 줄지만 합은 한없이 커져요. 줄어드는 '빠르기'가 중요해요. 등비급수는 공비의 크기가 1보다 작을 때만 충분히 빨리 줄어요. 수렴 여부는 결국 부분합 $S_n$의 극한을 따져야 알 수 있어요.",
            },
          ],
          leadsTo: "h3-sequence-limit",
        },
      ],
    },
    {
      id: "why-formula",
      question: "등비급수의 합 a/(1 − r)은 어디서 나와요?",
      answer: [
        {
          type: "text",
          md: "등비수열의 합 $S_n = a + ar + \\cdots + ar^{n-1}$에서 $rS_n$을 빼면 가운데가 지워져 $(1 - r)S_n = a - ar^n$, 곧 $S_n = \\frac{a(1 - r^n)}{1 - r}$이에요. $|r| < 1$이면 $r^n \\to 0$이라 $S_n \\to \\frac{a}{1 - r}$이에요.",
        },
      ],
      children: [
        {
          id: "why-r-big",
          question: "|r| ≥ 1이면 왜 안 돼요?",
          answer: [
            {
              type: "text",
              md: "$|r| \\ge 1$이면 항 $ar^{n-1}$의 크기가 $|a|$보다 작아지지 않아 0으로 가지 않아요. 넷째 단계에서 본 것처럼 항이 0으로 가지 않으면 급수는 발산해요. 예: $1 + 1 + 1 + \\cdots$, $1 - 1 + 1 - 1 + \\cdots$(부분합이 1, 0, 1, 0, …으로 진동).",
            },
          ],
          leadsTo: "h2-geometric-sequence",
        },
      ],
    },
    {
      id: "why-nines",
      question: "0.999…가 1이라니 이상해요. 1보다 조금 작은 것 아니에요?",
      answer: [
        {
          type: "text",
          md: "$0.999\\cdots$는 '9를 많이 붙인 수'가 아니라 **9를 끝없이 붙인 것의 극한**이에요. 9를 $n$개 붙인 수와 1의 차이는 $\\left(\\frac{1}{10}\\right)^n$이고, 이것은 0으로 가요. 그래서 극한값은 정확히 1이에요.",
        },
      ],
      children: [
        {
          id: "why-between",
          question: "1과 0.999… 사이에 들어갈 수가 정말 없어요?",
          answer: [
            {
              type: "text",
              md: "서로 다른 두 수 사이에는 늘 둘의 평균 같은 수가 있어요. 그런데 $0.999\\cdots$보다 크고 1보다 작은 소수를 쓰려고 하면, 어느 자리에서 9보다 큰 숫자가 필요해져서 쓸 수 없어요. 사이에 수가 없으니 두 수는 같아요. 중학교에서 $0.\\dot{9} = \\frac{9}{9}$로 바꾼 것도 같은 결과예요.",
            },
          ],
          leadsTo: "m2-repeating-decimal-to-fraction",
        },
      ],
    },
    {
      id: "why-sigma-inf",
      question: "Σ 위에 ∞를 쓰는 것은 어떻게 읽어요?",
      answer: [
        {
          type: "text",
          md: "$\\sum_{n=1}^{\\infty} a_n$은 '$n$이 1부터 끝없이 커질 때까지 $a_n$을 더한 것'이라고 읽어요. $\\sum_{k=1}^{n} a_k$는 고2에서 배운 유한한 합(부분합)이고, 위 끝을 $\\infty$로 바꾼 것은 그 부분합의 극한을 뜻해요.",
        },
      ],
      children: [
        {
          id: "why-sigma-split",
          question: "Σ(aₙ + bₙ)을 Σaₙ + Σbₙ으로 나눠 더해도 돼요?",
          answer: [
            {
              type: "text",
              md: "두 급수 $\\sum a_n$, $\\sum b_n$이 **모두 수렴할 때만** 돼요. 그러면 부분합끼리 더한 것의 극한이 극한끼리의 합이라서 $\\sum (a_n + b_n) = \\sum a_n + \\sum b_n$이에요. 하나라도 발산하면 이렇게 나눌 수 없어요. 유한한 합에서 Σ를 나눠 쓰던 성질이 극한에서도 이어지는 거예요.",
            },
          ],
          leadsTo: "h2-sigma",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "cup-099",
      title: "99% 채우기",
      level: 1,
      question: {
        kind: "puzzle",
        prompt: "반씩 채워지는 컵이에요. 물 높이가 **0.99 이상**이 되도록, 가장 **적게** 부어 보세요.",
        widget: "H3SeqLimitCup",
        params: { series: "half", n: 1, nMax: 12, rim: 1 },
        goal: (s) => {
          const m = cup(s);
          return !!m && m.series === "half" && m.n === 7;
        },
        hints: ["남은 빈 곳이 $0.01$ 이하가 되어야 해요.", "남은 곳은 $\\frac{1}{2^n}$이에요. $2^6 = 64$, $2^7 = 128$이에요."],
        explain: "남은 빈 곳 $\\frac{1}{2^n}$이 $0.01$ 이하이려면 $2^n \\ge 100$이어야 해요. $2^6 = 64$는 모자라고 $2^7 = 128$이라 7번이에요. 이때 물 높이는 $1 - \\frac{1}{128} \\approx 0.9922$예요.",
      },
    },
    {
      id: "warm-third",
      title: "3분의 1씩",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "급수 $\\sum_{n=1}^{\\infty} \\left(\\frac{1}{3}\\right)^n$의 합은 얼마일까요?",
        answer: 0.5,
        hints: ["첫째항은 $\\frac{1}{3}$, 공비도 $\\frac{1}{3}$이에요.", "$\\frac{a}{1 - r}$을 써요."],
        explain: "첫째항 $\\frac{1}{3}$, 공비 $\\frac{1}{3}$인 등비급수라 합은 $\\frac{\\frac{1}{3}}{1 - \\frac{1}{3}} = \\frac{1}{2}$이에요.",
      },
    },
    {
      id: "sum-three",
      title: "합이 3이 되는 공비",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "첫째항이 1인 등비급수예요. 공비 $r$을 맞춰 급수의 **합이 3**이 되게 해 보세요.",
        widget: "H3SeqLimitCup",
        params: { series: "geo", a: 1, r: 0.5, rSlider: [-5 / 6, 5 / 6, 1 / 6], n: 20, nMax: 20, yMax: 6.5 },
        goal: (s) => {
          const m = cup(s);
          return !!m && m.series === "geo" && Math.abs(m.r - 2 / 3) < 1e-9;
        },
        hints: ["$\\frac{1}{1 - r} = 3$이 되어야 해요.", "$1 - r = \\frac{1}{3}$이에요."],
        explain: "$\\frac{1}{1 - r} = 3$에서 $1 - r = \\frac{1}{3}$, $r = \\frac{2}{3}$이에요. $|r| < 1$이라 실제로 수렴하고, 물 높이가 3에 다가가요.",
      },
    },
    {
      id: "two-geo",
      title: "두 등비급수의 합",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "급수 $\\sum_{n=1}^{\\infty} \\frac{2^n + 3^n}{6^n}$의 합은 얼마일까요?",
        answer: 1.5,
        hints: ["$\\frac{2^n + 3^n}{6^n} = \\left(\\frac{1}{3}\\right)^n + \\left(\\frac{1}{2}\\right)^n$이에요.", "수렴하는 두 급수의 합은 각 합을 더한 것이에요."],
        explain: "$\\frac{2^n}{6^n} = \\left(\\frac{1}{3}\\right)^n$, $\\frac{3^n}{6^n} = \\left(\\frac{1}{2}\\right)^n$이에요. 두 등비급수가 모두 수렴하니 합은 $\\frac{\\frac{1}{3}}{1 - \\frac{1}{3}} + \\frac{\\frac{1}{2}}{1 - \\frac{1}{2}} = \\frac{1}{2} + 1 = \\frac{3}{2}$이에요.",
      },
    },
    {
      id: "achilles",
      title: "아킬레스가 따라잡는 곳",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "아킬레스는 초속 10 m, 거북은 초속 1 m로 달려요. 거북이 100 m 앞에서 동시에 출발할 때, 아킬레스가 거북을 따라잡을 때까지 달린 거리 $100 + 10 + 1 + 0.1 + \\cdots$는 몇 m일까요? (분수로 답하거나, 소수 첫째 자리까지 반올림해 답해요)",
        answer: 1000 / 9,
        tolerance: 0.02,
        unit: "m",
        hints: ["첫째항 100, 공비 $\\frac{1}{10}$인 등비급수예요."],
        explain: "아킬레스가 100 m를 가는 동안 거북은 10 m, 그 10 m를 가는 동안 1 m, …를 가요. 첫째항 100, 공비 $\\frac{1}{10}$인 등비급수라 합은 $\\frac{100}{1 - \\frac{1}{10}} = \\frac{1000}{9} \\approx 111.1$ m예요.",
      },
    },
    {
      id: "boss-series-to-limit",
      title: "급수가 알려 주는 극한",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "수열 $\\{a_n\\}$에 대하여 급수 $\\sum_{n=1}^{\\infty} \\left(\\frac{a_n}{n} - 2\\right)$가 수렴해요. $\\lim_{n \\to \\infty} \\frac{a_n + 3n}{2n - 1}$의 값은 얼마일까요?",
        answer: 2.5,
        hints: ["급수가 수렴하면 그 항은 0으로 가요: $\\lim \\left(\\frac{a_n}{n} - 2\\right) = 0$.", "구하는 식의 분자와 분모를 $n$으로 나눠요."],
        explain: "급수가 수렴하니 $\\lim \\left(\\frac{a_n}{n} - 2\\right) = 0$, 곧 $\\lim \\frac{a_n}{n} = 2$예요. 분자와 분모를 $n$으로 나누면 $\\frac{\\frac{a_n}{n} + 3}{2 - \\frac{1}{n}} \\to \\frac{2 + 3}{2 - 0} = \\frac{5}{2}$예요.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [{ who: "doyun", mood: "surprised" }, { who: "harin", mood: "happy", pose: "point" }],
      lines: [
        { who: "doyun", text: "단계는 끝이 없는데, 달린 거리를 다 더하면 $200$\u00a0m였어." },
        { who: "harin", text: "시간도 반씩 줄어서, 정해진 시각에 따라잡는구나." },
      ],
    },
    {
      scene: "classroom",
      actors: [{ who: "minseo", mood: "happy" }, { who: "junho", mood: "happy", pose: "cheer" }],
      lines: [
        { who: "minseo", text: "부분합이 한 값에 다가가면, 그 값이 급수의 합이야." },
        { who: "junho", text: "제논한테 알려 주고 싶다. 거북, 잡혔다고!" },
      ],
    },
  ],
  summary: {
    picture: { anim: "H3SeriesAchillesRace" },
    tex: "\\begin{gathered} \\sum_{n=1}^{\\infty} a_n = \\lim_{n \\to \\infty} S_n \\\\ \\sum_{n=1}^{\\infty} ar^{n-1} = \\frac{a}{1 - r} \\ (|r| < 1) \\end{gathered}",
    line: "끝없이 더해도 부분합 $S_n$이 한 값에 다가가면, 그 값이 급수의 합이에요.",
  },
};

export default lesson;
