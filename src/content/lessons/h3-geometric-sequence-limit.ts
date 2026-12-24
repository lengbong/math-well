/**
 * 등비수열의 극한(고3 미적분Ⅱ, 수열의 극한).
 * 그림 언어: '매번 r배 하는 복사기'. 1을 넣고 n번 돌린 rⁿ을 막대로 세운다(파랑 = 양수, 분홍 = 음수 막대).
 * 주황 점선 = 높이 1과 −1(크기 1의 벽). 공비 r은 보라색 슬라이더.
 * 흐름: 0 < r < 1 줄어듦 → r ≥ 1 그대로·커짐 → r < 0 오가기 → 수렴 조건 −1 < r ≤ 1 → 가장 큰 밑으로 나누기
 * 위젯: H3SeqLimitPowerBars
 */
import type { Lesson } from "@/content/types";
import type { H3SeqLimitPowerBarsState } from "@/widgets/H3SeqLimitPowerBars";

const bars = (s: unknown): H3SeqLimitPowerBarsState | null =>
  s && typeof s === "object" && "kind" in s && "converges" in s && "r" in s ? (s as H3SeqLimitPowerBarsState) : null;

const lesson: Lesson = {
  conceptId: "h3-geometric-sequence-limit",

  hook: {
    title: "몸속의 약은 어떻게 될까",
    comic: [
      {
        scene: "home",
        narration: "감기에 걸린 날",
        actors: [{ who: "junho", mood: "worried" }, { who: "minseo", mood: "neutral", pose: "point" }],
        prop: { item: "box", label: "감기약 100 mg" },
        lines: [
          { who: "junho", text: "약 100 mg을 먹었는데, 한\u00a0시간마다 80%만 남는대." },
          { who: "minseo", text: "한 시간 뒤엔 80 mg, 그다음엔 64 mg이네." },
        ],
      },
      {
        scene: "home",
        actors: [{ who: "junho", mood: "thinking", pose: "think" }, { who: "doyun", mood: "neutral" }],
        lines: [
          { who: "junho", text: "빠지는 양이 20 mg, 16 mg으로 줄잖아. 어디쯤에서 멈추고 계속 남겠다." },
          { who: "doyun", text: "조금이라도 남아 있으면, 그것도 또 빠지지 않아?" },
        ],
      },
      {
        scene: "home",
        actors: [{ who: "harin", mood: "thinking" }, { who: "pago", mood: "neutral", pose: "point" }],
        lines: [
          { who: "harin", text: "95%씩 남는 약이면 더 오래 버티겠지?" },
          { who: "pago", text: "같은 비율로 끝없이 줄면, 몸속의\u00a0약은 결국 어떻게 될까요?" },
        ],
      },
    ],
    md: "아래 막대는 한 시간마다 남은 약의 양이에요. 남는 비율을 90%, 95%로 높여도 막대는 결국 바닥(0) 쪽으로 내려갈까요?",
    widget: { widget: "H3SeqLimitPowerBars", params: { a: 100, r: 0.8, rRange: [0.5, 0.95, 0.05], yMax: 110, signed: false, unit: "mg", nMax: 20, rLabel: "한 시간 뒤 남는 비율", percent: true, hint: "첫 막대 = 처음 먹은 100 mg, 다음 막대 = 한 시간씩 지난 뒤 남은 양" } },
  },

  steps: [
    {
      id: "shrink",
      title: "1보다 작은 수를 계속 곱하면",
      blocks: [
        {
          type: "widget",
          widget: "H3SeqLimitPowerBars",
          params: { r: 0.5, rRange: [0, 0.95, 0.05], yMax: 1.2, signed: false },
          caption: "보라색 r을 0과 1 사이에서 움직여 보세요. 파란 막대는 어디로 가나요? r이 1에 가까우면 어떻게 달라지나요?",
        },
        {
          type: "anim",
          anim: "H3GeoHalvingStairs",
          caption: "도입의 약이 $80\\%$씩, $95\\%$씩 남을 때 몇 시간마다 절반 아래로 줄어드는지 지켜보세요.",
        },
        {
          type: "check",
          key: "shrink.see",
          question: {
            kind: "numeric",
            prompt: "그림의 $95\\%$씩 남는 약을 더 지켜봐요. 처음 $100$ mg이 **$2$ mg 아래**로 내려가려면 $14$시간이 적어도 몇 번 지나야 할까요?",
            answer: 6,
            unit: "번",
            hints: ["절반 계단을 이어 가요. $100$, $50$, $25$, $12.5$ 다음은 얼마일까요?", "$2^5 = 32$, $2^6 = 64$예요. $100$을 어느 수로 나눠야 $2$보다 작아지나요?"],
            explain: "$14$시간이 $6$번 지나면 계단의 높이가 $\\frac{100}{2^6} \\approx 1.56$이라, 남은 양은 $2$ mg보다 적어요. $5$번일 때는 계단이 $\\frac{100}{2^5} \\approx 3.13$이고, 실제로도 약 $2.76$ mg이 남아 있어요.",
          },
        },
        {
          type: "text",
          md: "넣은 수를 **$r$배로 만들어 내놓는 복사기**가 있다고 해 봐요. 1을 넣고 한 번, 두 번, … 돌린 결과가 맨 위 그림의 파란 막대 $r^1, r^2, r^3, \\ldots$이에요. $r = \\frac{1}{2}$이면 $\\frac{1}{2}, \\frac{1}{4}, \\frac{1}{8}, \\ldots$로 반씩 줄어요.\n\n$r$이 1에 가까울수록 천천히 줄지만, 1보다 작은 한 **결국 바닥(0)에 한없이 가까워져요.** 매번 조금씩이라도 깎이는 일이 끝없이 쌓이기 때문이에요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "$0 < r < 1$이면 $\\lim_{n \\to \\infty} r^n = 0$이에요. ($r = 0$이면 처음부터 모두 0이라 역시 0으로 수렴해요.)",
        },
        {
          type: "check",
          key: "shrink.3",
          question: {
            kind: "choice",
            prompt: "$\\lim_{n \\to \\infty} (0.99)^n$은 어떻게 될까요?",
            choices: ["1로 수렴해요", "0으로 수렴해요", "0.99로 수렴해요", "양의 무한대로 발산해요"],
            answer: 1,
            hints: ["위 그림에서 r을 0.95까지 올려 보세요. 막대가 천천히라도 줄어드나요?"],
            explain: "$0.99$는 1보다 작으니, 아주 천천히지만 계속 줄어 0으로 수렴해요. 실제로 $(0.99)^{500} \\approx 0.0066$이에요.",
          },
        },
      ],
    },
    {
      id: "grow",
      title: "1이거나 1보다 크면",
      blocks: [
        {
          type: "widget",
          widget: "H3SeqLimitPowerBars",
          params: { r: 1.1, rRange: [0.5, 1.5, 0.05], yMax: 3, signed: false },
          caption: "r을 1에 딱 맞춰 보고, 1보다 조금 크게도 해 보세요. 주황 점선(높이 1)과 비교해 막대가 어떻게 되나요?",
        },
        {
          type: "text",
          md: "$r = 1$이면 몇 번을 곱해도 1이라 막대가 그대로예요. $r = 1.1$처럼 1보다 조금만 커도 처음엔 느리지만 점점 빨리 커져서, 결국 무대를 뚫고 올라가요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "$r = 1$이면 $\\lim_{n \\to \\infty} r^n = 1$(수렴), $r > 1$이면 $\\lim_{n \\to \\infty} r^n = \\infty$(양의 무한대로 발산)예요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$\\lim_{n \\to \\infty} \\left\\{ 1^n + \\left(\\frac{1}{3}\\right)^n \\right\\}$의 값은 얼마일까요?",
            answer: 1,
            hints: ["$1^n$은 늘 1이에요.", "$\\left(\\frac{1}{3}\\right)^n$은 0으로 가요."],
            explain: "$1^n = 1$이고 $\\left(\\frac{1}{3}\\right)^n \\to 0$이니 극한값은 $1 + 0 = 1$이에요.",
          },
        },
      ],
    },
    {
      id: "negative",
      title: "음수를 곱하면 위아래로",
      blocks: [
        {
          type: "widget",
          widget: "H3SeqLimitPowerBars",
          params: { r: -0.5, rRange: [-1.5, 0, 0.05], yMax: 2.2, signed: true },
          caption: "r을 음수로 움직여 보세요. r = −0.5, r = −1, r = −1.2일 때 막대가 각각 어떻게 되나요?",
        },
        {
          type: "text",
          md: "음수를 곱하면 부호가 매번 바뀌어 막대가 위(파랑)와 아래(분홍)를 오가요. 이때 막대의 **길이**는 $|r|^n$이에요.\n\n· $-1 < r < 0$: 길이가 줄어 0으로 수렴해요.\n· $r = -1$: 1과 $-1$을 끝없이 오가요(진동).\n· $r < -1$: 오가면서 길이가 커져요(진동).",
        },
        {
          type: "callout",
          tone: "warn",
          title: "r = −1은 수렴하지 않아요",
          md: "$r = 1$과 $r = -1$은 크기가 같지만, $(-1)^n$은 두 값을 오가기만 해서 한 값에 다가가지 않아요. 그래서 발산(진동)이에요.",
        },
      ],
    },
    {
      id: "summary",
      title: "수렴하는 r의 자리",
      blocks: [
        {
          type: "widget",
          widget: "H3SeqLimitPowerBars",
          params: { r: 0.5, rRange: [-1.5, 1.5, 0.05], yMax: 2.2, signed: true, zones: true },
          caption: "r을 처음부터 끝까지 움직이며, 아래 수직선의 초록 구간과 판정 글을 비교해 보세요.",
        },
        {
          type: "text",
          md: "지금까지 본 것을 수직선에 모으면, $r^n$이 수렴하는 곳은 초록 구간 $-1 < r \\le 1$이에요. $-1$은 빈 점(포함 안 함), $1$은 찬 점(포함)이에요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "등비수열 {rⁿ}의 수렴과 발산",
          md: "· $r > 1$: $\\lim r^n = \\infty$ (발산)\n· $r = 1$: $\\lim r^n = 1$ (수렴)\n· $-1 < r < 1$: $\\lim r^n = 0$ (수렴)\n· $r \\le -1$: 진동 (발산)\n그래서 $\\{r^n\\}$이 수렴할 조건은 $-1 < r \\le 1$이에요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "첫째항이 3이고 공비가 $r$인 등비수열 $\\{3r^{n-1}\\}$이 수렴하는 $r$의 범위는 무엇일까요?",
            choices: ["$-1 < r < 1$", "$-1 < r \\le 1$", "$-1 \\le r \\le 1$", "$r < 1$"],
            answer: 1,
            hints: ["$3r^{n-1}$은 $r^{n-1}$에 3을 곱한 것이에요. $\\{r^{n-1}\\}$이 수렴하는 조건과 같아요."],
            explain: "$3r^{n-1}$은 $\\{r^n\\}$과 같은 모양(한 칸 밀렸을 뿐)이라 $-1 < r \\le 1$일 때 수렴해요. 첫째항이 0이 아니므로 다른 $r$에서는 발산해요.",
          },
        },
      ],
    },
    {
      id: "divide-biggest",
      title: "가장 큰 밑으로 나누기",
      blocks: [
        {
          type: "widget",
          widget: "H3SeqLimitPowerBars",
          params: { r: 2 / 3, rRange: [0, 1, 1 / 12], yMax: 1.2, signed: false },
          caption: "r = 2/3, 곧 (2/3)ⁿ의 막대예요. 2ⁿ과 3ⁿ은 둘 다 커지지만, 그 비는 어디로 가나요?",
        },
        {
          type: "text",
          md: "$\\lim_{n \\to \\infty} \\frac{3^{n+1} + 2^n}{3^n - 2^n}$을 구해 봐요. 분자도 분모도 한없이 커져요. 이번에는 **가장 큰 밑의 거듭제곱 $3^n$**으로 분자와 분모를 나눠요.",
        },
        { type: "math", tex: "\\frac{3^{n+1} + 2^n}{3^n - 2^n} = \\frac{3 + \\left(\\frac{2}{3}\\right)^n}{1 - \\left(\\frac{2}{3}\\right)^n}" },
        {
          type: "text",
          md: "그러면 위 그림의 $\\left(\\frac{2}{3}\\right)^n$만 남고, 이것은 0으로 가요. 그래서 극한값은 $\\frac{3 + 0}{1 - 0} = 3$이에요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "$r^n$이 섞인 $\\frac{\\infty}{\\infty}$ 꼴은 **분모에서 밑의 절댓값이 가장 큰 거듭제곱**으로 분자와 분모를 나눠요. 나머지는 모두 '1보다 작은 수의 거듭제곱'이 되어 0으로 가요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$\\lim_{n \\to \\infty} \\frac{5^n - 2^n}{5^{n+1} + 3^n}$의 값은 얼마일까요?",
            answer: 0.2,
            hints: ["분자와 분모를 $5^n$으로 나눠요.", "$\\frac{1 - (2/5)^n}{5 + (3/5)^n}$이 돼요."],
            explain: "분자와 분모를 $5^n$으로 나누면 $\\frac{1 - \\left(\\frac{2}{5}\\right)^n}{5 + \\left(\\frac{3}{5}\\right)^n}$이에요. $\\left(\\frac{2}{5}\\right)^n \\to 0$, $\\left(\\frac{3}{5}\\right)^n \\to 0$이니 극한값은 $\\frac{1}{5}$이에요.",
          },
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-use",
      question: "등비수열의 극한은 이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "일정한 비율로 줄거나 느는 것은 주변에 많아요. 몸속의 약, 식어 가는 커피와 방 온도의 차, 방사성 물질, 튀어 오르는 공의 높이는 일정한 비율로 줄고, 복리 예금은 일정한 비율로 늘어요. 등비수열의 극한은 이런 양이 **끝내 어떻게 되는지**를 알려 줘요.",
        },
      ],
      children: [
        {
          id: "why-never-zero",
          question: "80%씩은 남는데 왜 결국 0에 가까워져요?",
          answer: [
            {
              type: "text",
              md: "남는 양은 0이 되지는 않지만, 곱할수록 빠르게 작아져요. $0.8^{10} \\approx 0.107$, $0.8^{20} \\approx 0.0115$, $0.8^{30} \\approx 0.0012$예요. 10번 곱할 때마다 대략 $\\frac{1}{9}$로 줄어서, 어떤 작은 수를 정해도 언젠가 그보다 작아져요. 거듭제곱의 계산은 지수법칙을 따라요.",
            },
          ],
          leadsTo: "m2-exponent-laws",
        },
      ],
    },
    {
      id: "why-proof-zero",
      question: "0 < r < 1이면 rⁿ이 0으로 간다는 것을 증명할 수 있어요?",
      answer: [
        {
          type: "text",
          md: "있어요. $\\frac{1}{r} = 1 + h$($h > 0$)로 놓으면 $r^n = \\frac{1}{(1 + h)^n}$이에요. 그런데 $(1 + h)^n \\ge 1 + nh$라서 $0 < r^n \\le \\frac{1}{1 + nh}$이에요. 오른쪽은 $n$이 커지면 0으로 가니, 사이에 낀 $r^n$도 0으로 가요(수열의 극한의 대소 관계).",
        },
      ],
      children: [
        {
          id: "why-bernoulli",
          question: "(1 + h)ⁿ ≥ 1 + nh는 왜 성립해요?",
          answer: [
            {
              type: "text",
              md: "$(1 + h)^n$을 이항정리로 펼치면 $1 + nh + {}_n\\mathrm{C}_2 h^2 + \\cdots$이고, 뒤의 항이 모두 0 이상이에요. 그래서 앞의 두 항 $1 + nh$보다 작지 않아요. 수학적 귀납법으로도 증명할 수 있어요.",
            },
          ],
          leadsTo: "h2-binomial-theorem",
        },
      ],
    },
    {
      id: "why-minus-one",
      question: "(−1)ⁿ은 평균이 0인데 왜 0으로 수렴한다고 안 해요?",
      answer: [
        {
          type: "text",
          md: "극한은 평균이 아니라 '**어느 항부터는 모두 그 값 가까이에 머무는가**'를 묻기 때문이에요. $(-1)^n$은 아무리 뒤로 가도 1과 $-1$로 0에서 1만큼 떨어져 있어요. 0 둘레에 반폭 $0.5$인 띠조차 들어가지 못해요.",
        },
      ],
      children: [
        {
          id: "why-minus-half",
          question: "그럼 (−0.5)ⁿ은 왜 수렴해요? 그것도 오가잖아요.",
          answer: [
            {
              type: "text",
              md: "오가기는 하지만 0에서 떨어진 거리 $(0.5)^n$이 0으로 줄어들기 때문이에요. 수렴은 '한 방향으로 가는 것'이 아니라 '거리가 0으로 줄어드는 것'이에요. 그래서 오가는 수열도 거리가 줄면 수렴해요.",
            },
          ],
          leadsTo: "h3-sequence-limit",
        },
      ],
    },
    {
      id: "why-biggest-base",
      question: "왜 하필 가장 큰 밑으로 나눠요?",
      answer: [
        {
          type: "text",
          md: "가장 큰 밑으로 나눠야 나머지가 모두 $\\left(\\frac{2}{3}\\right)^n$처럼 '1보다 작은 수의 거듭제곱'이 되어 0으로 가기 때문이에요. 그러면 상수만 남아 극한의 성질로 바로 계산할 수 있어요.",
        },
      ],
      children: [
        {
          id: "why-smaller-base",
          question: "작은 밑 2ⁿ으로 나누면 안 돼요?",
          answer: [
            {
              type: "text",
              md: "나눠도 식은 같지만 $\\left(\\frac{3}{2}\\right)^n$이 생겨요. 이것은 공비가 1보다 커서 양의 무한대로 발산하니, 분자·분모가 여전히 $\\frac{\\infty}{\\infty}$ 꼴이라 계산이 끝나지 않아요. 공비가 1보다 큰지 작은지가 전부를 정해요.",
            },
          ],
          leadsTo: "h2-geometric-sequence",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "zigzag-zero",
      title: "오가면서 0으로",
      level: 1,
      question: {
        kind: "puzzle",
        prompt: "공비 $r$을 움직여, 막대가 **위아래로 번갈아 가면서** 0으로 **수렴**하게 해 보세요.",
        widget: "H3SeqLimitPowerBars",
        params: { r: 1.2, rRange: [-1.5, 1.5, 0.05], yMax: 2.2, signed: true },
        goal: (s) => {
          const m = bars(s);
          return !!m && m.kind === "zero" && m.r < 0;
        },
        hints: ["번갈아 가려면 $r$이 음수여야 해요.", "길이가 줄어들려면 $r$의 크기가 1보다 작아야 해요."],
        explain: "$-1 < r < 0$이면 부호가 바뀌면서 길이 $|r|^n$이 0으로 줄어요. 예: $r = -0.5$이면 $-\\frac{1}{2}, \\frac{1}{4}, -\\frac{1}{8}, \\ldots \\to 0$이에요.",
      },
    },
    {
      id: "warm-limit",
      title: "남는 것은?",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$\\lim_{n \\to \\infty} \\left\\{ 4 - \\left(\\frac{1}{2}\\right)^n \\right\\}$의 값은 얼마일까요?",
        answer: 4,
        hints: ["$\\left(\\frac{1}{2}\\right)^n$은 반씩 줄어드는 막대예요."],
        explain: "$\\left(\\frac{1}{2}\\right)^n \\to 0$이니 극한값은 $4 - 0 = 4$예요.",
      },
    },
    {
      id: "largest-x",
      title: "수렴하는 가장 큰 x",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "수열 $\\left\\{ \\left(\\frac{x - 1}{2}\\right)^n \\right\\}$이 **수렴**하게 하는 정수 $x$ 가운데 **가장 큰 값**으로 $x$를 맞춰 보세요.",
        widget: "H3SeqLimitPowerBars",
        params: { x: { p: 1, q: -1, d: 2, min: -5, max: 7, step: 1, start: 7 }, yMax: 2.2, signed: true },
        goal: (s) => {
          const m = bars(s);
          return !!m && m.x === 3;
        },
        hints: ["공비가 $r = \\frac{x - 1}{2}$이에요. 수렴하려면 $-1 < r \\le 1$이어야 해요.", "$\\frac{x - 1}{2} \\le 1$에서 $x \\le 3$이에요."],
        explain: "$-1 < \\frac{x - 1}{2} \\le 1$을 풀면 $-1 < x \\le 3$이에요. 가장 큰 정수는 $x = 3$이고, 이때 공비가 1이라 1로 수렴해요. $x = -1$이면 공비가 $-1$이라 진동하니 빠져요.",
      },
    },
    {
      id: "divide-three",
      title: "가장 큰 밑을 찾아",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$\\lim_{n \\to \\infty} \\frac{2^{n+1} + 3^n}{3^{n+1} - 2^n}$의 값은 얼마일까요?",
        answer: 1 / 3,
        hints: ["분모에서 가장 큰 밑은 3이에요. 분자와 분모를 $3^n$으로 나눠요.", "$\\frac{2\\left(\\frac{2}{3}\\right)^n + 1}{3 - \\left(\\frac{2}{3}\\right)^n}$이 돼요."],
        explain: "분자와 분모를 $3^n$으로 나누면 $\\frac{2\\left(\\frac{2}{3}\\right)^n + 1}{3 - \\left(\\frac{2}{3}\\right)^n}$이고, $\\left(\\frac{2}{3}\\right)^n \\to 0$이니 극한값은 $\\frac{1}{3}$이에요.",
      },
    },
    {
      id: "boss-piecewise",
      title: "x에 따라 달라지는 극한",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "함수 $f(x) = \\lim_{n \\to \\infty} \\frac{x^{2n+1} + 3x}{x^{2n} + 1}$에 대하여 $f\\left(\\frac{1}{2}\\right) + f(1) + f(2)$의 값은 얼마일까요?",
        answer: 5.5,
        hints: [
          "$|x| < 1$이면 $x^{2n} \\to 0$, $|x| > 1$이면 분자와 분모를 $x^{2n}$으로 나눠요.",
          "$x = 1$은 그대로 넣어요: $\\frac{1 + 3}{1 + 1}$.",
        ],
        explain: "$|x| < 1$이면 $x^{2n} \\to 0$, $x^{2n+1} \\to 0$이라 $f(x) = 3x$, 곧 $f\\left(\\frac{1}{2}\\right) = \\frac{3}{2}$이에요. $x = 1$이면 $f(1) = \\frac{1 + 3}{1 + 1} = 2$예요. $|x| > 1$이면 분자와 분모를 $x^{2n}$으로 나눠 $\\frac{x + \\frac{3x}{x^{2n}}}{1 + \\frac{1}{x^{2n}}} \\to x$이니 $f(2) = 2$예요. 합은 $\\frac{3}{2} + 2 + 2 = \\frac{11}{2}$이에요.",
      },
    },
  ],

  outro: [
    {
      scene: "home",
      actors: [{ who: "junho", mood: "surprised" }, { who: "harin", mood: "happy", pose: "point" }],
      lines: [
        { who: "junho", text: "몇 시간마다 절반 아래로 줄어드네. 멈추는 데가 없어!" },
        { who: "harin", text: "95%여도 느릴 뿐이야. 결국 0에 한없이 가까워져." },
      ],
    },
    {
      scene: "home",
      actors: [{ who: "minseo", mood: "happy" }, { who: "junho", mood: "proud" }],
      lines: [
        { who: "minseo", text: "1보다 작은 양수를 끝없이 거듭 곱하면 0으로 가는구나." },
        { who: "junho", text: "그래서 약은 시간 맞춰 또 먹으라고 하는구나." },
      ],
    },
  ],
  summary: {
    picture: { anim: "H3GeoHalvingStairs" },
    tex: "\\begin{gathered} \\{r^n\\}\\text{이 수렴하는 조건} \\\\ -1 < r \\le 1 \\end{gathered}",
    line: "$-1 < r < 1$이면 $r^n$은 $0$으로, $r = 1$이면 $1$로 수렴하고, 나머지는 발산해요.",
  },
};

export default lesson;
