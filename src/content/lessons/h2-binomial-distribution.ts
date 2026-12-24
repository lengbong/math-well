/**
 * 이항분포 — 고2 확률과 통계.
 * 그림 비유(레슨 내내 같다): O·X 기록 줄. 가위바위보를 n판 하면 결과는 O(이김)·X(못 이김)의 줄이다.
 * 줄 하나의 확률은 pᵏqⁿ⁻ᵏ(파랑), O가 k개인 줄의 개수는 ₙCₖ(보라). 둘을 곱한 것이 k번 칸의 분홍 막대 P(X = k).
 * 막대 그림 아래의 주황 받침점은 앞 레슨의 확률 막대 시소와 같은 평균 np.
 * 단계: O·X 줄의 확률 → 같은 k인 줄 모으기(ₙCₖ) → B(n, p) 모양 → 받침점 np와 분산 npq → 적어도 한 번.
 * 위젯: H2StatsShotStrings, H2StatsBinomialBars(새로 만듦)
 */
import type { Lesson } from "@/content/types";
import type { H2StatsStringsState } from "@/widgets/H2StatsShotStrings";
import type { H2StatsBinomialState } from "@/widgets/H2StatsBinomialBars";

const str = (s: unknown): H2StatsStringsState | null => (s && typeof s === "object" && (s as { kind?: string }).kind === "strings" ? (s as H2StatsStringsState) : null);
const bin = (s: unknown): H2StatsBinomialState | null => (s && typeof s === "object" && (s as { kind?: string }).kind === "binomial" ? (s as H2StatsBinomialState) : null);
const near = (a: number, b: number) => Math.abs(a - b) < 1e-6;

const lesson: Lesson = {
  conceptId: "h2-binomial-distribution",

  hook: {
    title: "가위바위보 5판, 몇 판이나 이길까?",
    md: "아래 분홍 막대는 5판 중 이긴 판 수마다의 확률이에요. 어느 막대들이 가장 높고, 주황 받침점은 어디에 있나요?",
    widget: { widget: "H2StatsBinomialBars", params: { n: 5, p: 1 / 3, lockN: true, lockP: true } },

    comic: [
      {
        scene: "classroom",
        narration: "가위바위보, 이길 확률 ⅓",
        actors: [
          { who: "doyun", mood: "proud", pose: "point" },
          { who: "harin", mood: "thinking", pose: "think" },
        ],
        lines: [
          { who: "doyun", text: "5판의 $\\frac{1}{3}$은 약\u00a01.7판! 반올림해서 2판 이기는 게 제일 잘 나와." },
          { who: "harin", text: "1판만 이기는\u00a0것보다 정말 더 잘 나올까?" },
        ],
      },
      {
        scene: "classroom",
        actors: [
          { who: "junho", mood: "thinking", pose: "think" },
          { who: "harin", mood: "thinking" },
        ],
        lines: [
          { who: "junho", text: "0판부터 5판까지 확률을 막대로 세우면, 어느\u00a0게 제일 높을까?" },
        ],
      },
    ],
  },

  steps: [
    {
      id: "one-line",
      title: "O·X 줄 하나의 확률",
      blocks: [
        {
          type: "widget",
          widget: "H2StatsShotStrings",
          params: { n: 3, pNum: 1, pDen: 3 },
          caption: "칸을 눌러 3판의 기록 줄을 만들어 보세요. OOX와 OXO, XOO의 확률은 어떤가요?",
        },
        {
          type: "text",
          md: "가위바위보 한 판의 결과는 다른 판에 영향을 주지 않아요. 이렇게 **같은 시행을 서로 영향 없이 되풀이하는 것**을 독립시행이라고 해요. 그래서 줄의 확률은 판마다의 확률을 곱하면 돼요. O는 $\\frac{1}{3}$, X는 $\\frac{2}{3}$예요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "3판의 기록이 정확히 **OOX**(이김, 이김, 못 이김)일 확률을 구해 보세요.",
            answer: 2 / 27,
            hints: ["판마다의 확률 세 개를 곱해요."],
            explain: "$\\frac{1}{3} \\times \\frac{1}{3} \\times \\frac{2}{3} = \\frac{2}{27}$이에요. OXO, XOO도 곱하는 순서만 다를 뿐 똑같이 $\\frac{2}{27}$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "한 번의 성공 확률이 $p$, 실패 확률이 $q = 1 - p$일 때, O가 $k$개이고 X가 $n - k$개인 줄 **하나**의 확률(파랑)은 순서와 상관없이 $p^k q^{n-k}$예요.",
        },
      ],
    },
    {
      id: "collect-lines",
      title: "같은 k인 줄을 모두 모아요",
      blocks: [
        {
          type: "text",
          md: "4판 중 **딱 2판** 이길 확률은 얼마일까요? O가 2개인 줄을 찾아 모아 보세요. 모은 줄은 그 확률만큼의 높이로 2번 칸에 쌓여요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "4판 중 O가 **2개**인 줄을 **모두** 찾아 모아 보세요. 점선까지 차면 다 모은 거예요.",
            widget: "H2StatsShotStrings",
            params: { n: 4, pNum: 1, pDen: 3, targetK: 2, showFull: true },
            goal: (s) => {
              const b = str(s);
              return !!b && b.n === 4 && b.foundByK[2] === 6;
            },
            hints: ["첫 판이 O인 줄부터 찾아요: OO__, O_O_, O__O.", "첫 판이 X인 줄도 있어요. 나머지 3판 중 2판이 O예요."],
            explain: "OOXX, OXOX, OXXO, XOOX, XOXO, XXOO의 6줄이에요. 4자리 중 O가 들어갈 2자리를 고르는 방법이라 ${}_{4}\\mathrm{C}_{2} = 6$이에요.",
          },
        },
        {
          type: "anim",
          anim: "H2StatsStringStacks",
          caption: "4판의 기록 줄 16개를 O의 개수대로 모아 확률만큼 쌓아요. 줄이 가장 많은 칸이 가장 높은지 보세요.",
        },
        {
          type: "check",
          key: "collect-lines.see",
          question: {
            kind: "choice",
            prompt: "이번엔 이길 확률이 $\\frac{2}{3}$인 게임을 4판 해요. 가장 높은 칸은 어느 것일까요?",
            choices: ["O 1개", "O 2개", "O 3개", "O 4개"],
            answer: 2,
            hints: ["이번에는 줄에서 X 하나를 O로 바꾸면 줄 하나의 확률이 2배가 돼요.", "줄의 개수는 1, 4, 6, 4, 1이에요."],
            explain: "O 2개는 $6 \\times \\frac{4}{81} = \\frac{24}{81}$, O 3개는 $4 \\times \\frac{8}{81} = \\frac{32}{81}$, O 4개는 $\\frac{16}{81}$이에요. 줄은 O 2개가 더 많아도 O 3개 칸이 가장 높아요.",
          },
        },
        {
          type: "text",
          md: "다시 가위바위보로 돌아오면, 칸의 높이 = (줄의 개수, 보라) × (줄 하나의 확률, 파랑)이에요. 4판 중 2판 이길 확률은 $6 \\times \\left(\\frac{1}{3}\\right)^2\\left(\\frac{2}{3}\\right)^2 = \\frac{24}{81} = \\frac{8}{27}$이에요.",
        },
        {
          type: "math",
          tex: "\\mathrm{P}(X = k) = {}_{n}\\mathrm{C}_{k}\\, p^k q^{n-k}",
        },
        {
          type: "callout",
          tone: "idea",
          md: "${}_{n}\\mathrm{C}_{k}$는 $n$칸 중 O를 놓을 $k$칸을 고르는 방법의 수(보라), $p^k q^{n-k}$는 그런 줄 하나의 확률(파랑)이에요. $k = 0, 1, \\ldots, n$이에요.",
        },
      ],
    },
    {
      id: "shape",
      title: "이항분포 B(n, p)",
      blocks: [
        {
          type: "widget",
          widget: "H2StatsBinomialBars",
          params: { n: 5, p: 0.5, fulcrum: false },
          caption: "p를 0.5로 두고 n을 바꿔 보세요. p를 작게, 크게 하면 막대 더미가 어느 쪽으로 쏠리나요?",
        },
        {
          type: "text",
          md: "독립시행을 $n$번 할 때 성공 횟수 $X$의 확률분포를 **이항분포**라 하고 $\\mathrm{B}(n, p)$로 써요. B는 이항(Binomial)의 첫 글자예요. $p = 0.5$이면 막대가 좌우 대칭이고, $p$가 작으면 왼쪽(0 쪽)으로, 크면 오른쪽으로 쏠려요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "주사위 한 개를 10번 던질 때 6의 눈이 나오는 횟수 $X$는 어떤 분포를 따를까요?",
            choices: ["$\\mathrm{B}(6, \\frac{1}{10})$", "$\\mathrm{B}(10, \\frac{1}{6})$", "$\\mathrm{B}(10, \\frac{5}{6})$", "$\\mathrm{B}(10, 6)$"],
            answer: 1,
            hints: ["$n$은 시행 횟수, $p$는 한 번 할 때 성공할 확률이에요."],
            explain: "10번 던지니 $n = 10$, 한 번 던질 때 6이 나올 확률이 $\\frac{1}{6}$이니 $\\mathrm{B}(10, \\frac{1}{6})$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$X$가 이항분포 $\\mathrm{B}(n, p)$를 따른다: 성공 확률이 $p$인 독립시행을 $n$번 할 때의 **성공 횟수**가 $X$라는 뜻이에요. 확률을 모두 더하면 이항정리로 $(q + p)^n = 1^n = 1$이에요.",
        },
      ],
    },
    {
      id: "mean-np",
      title: "받침점은 np",
      blocks: [
        {
          type: "text",
          md: "이번엔 성공 확률이 $0.2$인 시행이에요. 주황 받침점(평균)과 보라 띠(평균 ± 표준편차)를 보며 $n$을 늘려 보세요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "$p = 0.2$일 때, $n$을 바꿔 받침점(평균)이 **4**가 되게 해 보세요.",
            widget: "H2StatsBinomialBars",
            params: { n: 5, p: 0.2, lockP: true, sdBand: true },
            goal: (s) => {
              const b = bin(s);
              return !!b && near(b.p, 0.2) && near(b.mean, 4);
            },
            hints: ["한 번 할 때 평균 0.2번 성공해요. 몇 번 하면 4번이 될까요?"],
            explain: "한 번에 평균 0.2번씩 성공하니 $n \\times 0.2 = 4$에서 $n = 20$이에요. 이때 분산은 $20 \\times 0.2 \\times 0.8 = 3.2$예요.",
          },
        },
        {
          type: "text",
          md: "한 번 할 때 평균 $p$번 성공하니, $n$번 하면 평균 $np$번이에요. 분산도 한 번의 분산 $pq$가 $n$번 쌓여 $npq$가 돼요.",
        },
        {
          type: "math",
          tex: "\\mathrm{E}(X) = np, \\quad \\mathrm{V}(X) = npq",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$X$가 이항분포 $\\mathrm{B}(30, \\frac{1}{3})$을 따를 때 $\\mathrm{V}(X)$를 구해 보세요.",
            answer: 20 / 3,
            hints: ["$\\mathrm{V}(X) = npq$예요. $q = 1 - p$예요."],
            explain: "$30 \\times \\frac{1}{3} \\times \\frac{2}{3} = \\frac{20}{3}$이에요. 평균은 $30 \\times \\frac{1}{3} = 10$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$\\mathrm{B}(n, p)$이면 $\\mathrm{E}(X) = np$, $\\mathrm{V}(X) = npq$, $\\sigma(X) = \\sqrt{npq}$ $(q = 1 - p)$\n하나하나 '값 × 확률'을 더하지 않아도 받침점을 바로 알 수 있어요.",
        },
      ],
    },
    {
      id: "at-least-one",
      title: "적어도 한 번은 1에서 빼요",
      blocks: [
        {
          type: "widget",
          widget: "H2StatsBinomialBars",
          params: { n: 3, p: 1 / 3, lockN: true, lockP: true, range: true, lo: 1, hi: 3 },
          caption: "가위바위보 3판에서 1판 이상 이길 확률이에요. 진하게 칠해지지 않은 막대는 어느 것인가요?",
        },
        {
          type: "text",
          md: "'적어도 한 판 이김'은 1판, 2판, 3판 이김을 모두 더해야 해요. 그런데 칠해지지 않은 막대는 0판 하나뿐이에요. 막대를 다 합치면 1이니, **1에서 0판 막대를 빼면** 돼요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "가위바위보 3판에서 적어도 한 판 이길 확률을 구해 보세요.",
            answer: 19 / 27,
            hints: ["한 판도 못 이길 확률은 $\\left(\\frac{2}{3}\\right)^3$이에요."],
            explain: "$\\mathrm{P}(X \\ge 1) = 1 - \\mathrm{P}(X = 0) = 1 - \\frac{8}{27} = \\frac{19}{27}$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$\\mathrm{P}(X \\ge 1) = 1 - \\mathrm{P}(X = 0) = 1 - q^n$\n더할 막대가 많으면 반대쪽 막대를 1에서 빼요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-ncr",
      question: "확률에 왜 nCk를 곱해요?",
      answer: [
        {
          type: "text",
          md: "O가 $k$개인 줄이 하나가 아니라 여러 개이기 때문이에요. 줄마다 확률이 $p^k q^{n-k}$로 같으니, 줄의 개수만큼 곱하면 돼요. 줄의 개수는 $n$칸 중 O가 들어갈 $k$칸을 고르는 방법의 수 ${}_{n}\\mathrm{C}_{k}$예요.",
        },
      ],
      children: [
        {
          id: "why-ncr-comb",
          question: "칸을 고르는 게 왜 순열이 아니라 조합이에요?",
          answer: [
            {
              type: "text",
              md: "O 두 개는 서로 구별되지 않아요. 1번·3번 칸을 고르든 3번·1번 칸을 고르든 같은 줄 OXOX가 돼요. 고른 칸의 **순서가 상관없으니** 조합이에요.",
            },
          ],
          leadsTo: "h1-combination",
        },
      ],
    },
    {
      id: "why-multiply",
      question: "줄의 확률은 왜 판마다의 확률을 곱해요?",
      answer: [
        {
          type: "text",
          md: "판마다의 결과가 서로 영향을 주지 않는 **독립**이기 때문이에요. 독립인 사건이 함께 일어날 확률은 각 확률의 곱이에요.",
        },
      ],
      children: [
        {
          id: "why-not-independent",
          question: "앞 판의 결과가 다음 판에 영향을 주면요?",
          answer: [
            {
              type: "text",
              md: "그러면 독립시행이 아니라서 이항분포를 쓸 수 없어요. 예를 들어 상자에서 공을 **꺼내고 다시 넣지 않으면** 꺼낼 때마다 확률이 바뀌어요. 그때는 조건부확률로 하나하나 곱해야 해요.",
            },
          ],
          leadsTo: "h2-conditional-probability",
        },
      ],
    },
    {
      id: "why-np",
      question: "평균이 왜 np예요? 정말 다 계산해 보지 않아도 돼요?",
      answer: [
        {
          type: "text",
          md: "한 판에서 이긴 횟수(0 또는 1)의 평균은 $0 \\times q + 1 \\times p = p$예요. 성공 횟수 $X$는 이런 판 $n$개를 더한 것이니 평균도 $p$를 $n$번 더한 $np$예요. $\\sum k \\times \\mathrm{P}(X = k)$를 직접 계산해도 똑같이 나와요.",
        },
      ],
      children: [
        {
          id: "why-npq",
          question: "분산은 왜 npq예요?",
          answer: [
            {
              type: "text",
              md: "한 판의 분산은 $\\mathrm{E}(X^2) - \\{\\mathrm{E}(X)\\}^2 = p - p^2 = pq$예요. 서로 독립인 판들을 더하면 분산도 더해져서 $n$판이면 $npq$가 돼요.",
            },
          ],
          leadsTo: "h2-random-variable",
        },
      ],
    },
    {
      id: "why-sum-one",
      question: "막대를 다 더하면 왜 정확히 1이 돼요?",
      answer: [
        {
          type: "text",
          md: "$\\sum {}_{n}\\mathrm{C}_{k}\\, p^k q^{n-k}$는 $(q + p)^n$을 이항정리로 전개한 것과 똑같아요. 그런데 $q + p = 1$이니 $(q + p)^n = 1$이에요. 이 분포의 이름이 '이항'분포인 까닭이에요.",
        },
      ],
      leadsTo: "h2-binomial-theorem",
    },
    {
      id: "why-learn",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "'성공 아니면 실패'인 일을 여러 번 되풀이하는 곳 어디에나 써요. 자유투 10개 중 몇 개를 넣을지, 불량률 2%인 공장의 제품 100개 중 불량품이 몇 개일지, 객관식을 찍어서 몇 문제를 맞힐지 같은 것이에요.",
        },
      ],
      children: [
        {
          id: "why-big-n",
          question: "n이 아주 크면 막대를 하나하나 계산하기 힘들지 않아요?",
          answer: [
            {
              type: "text",
              md: "맞아요. 그런데 $n$을 크게 해 보면 막대 더미가 매끈한 **종 모양**에 가까워져요. 그래서 $n$이 클 때는 다음에 배울 정규분포로 어림해서 계산해요.",
            },
          ],
        },
      ],
    },
  ],

  challenges: [
    {
      id: "four-coins",
      title: "동전 네 개",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "동전 4개를 던질 때 앞면이 정확히 2개 나올 확률을 구해 보세요.",
        answer: 3 / 8,
        hints: ["앞면이 나올 확률은 $\\frac{1}{2}$이에요. 앞면 2개인 줄은 몇 개인가요?"],
        explain: "${}_{4}\\mathrm{C}_{2} \\times \\left(\\frac{1}{2}\\right)^2\\left(\\frac{1}{2}\\right)^2 = 6 \\times \\frac{1}{16} = \\frac{3}{8}$이에요.",
      },
    },
    {
      id: "which-binomial",
      title: "어떤 이항분포?",
      level: 1,
      question: {
        kind: "choice",
        prompt: "성공률이 70%인 선수가 자유투를 20번 던질 때 넣는 개수 $X$가 따르는 분포는?",
        choices: ["$\\mathrm{B}(20, 0.7)$", "$\\mathrm{B}(0.7, 20)$", "$\\mathrm{B}(20, 0.3)$", "$\\mathrm{B}(70, 20)$"],
        answer: 0,
        hints: ["$\\mathrm{B}(n, p)$에서 $n$은 횟수, $p$는 한 번의 성공 확률이에요."],
        explain: "던지는 횟수 $n = 20$, 한 번 넣을 확률 $p = 0.7$이라 $\\mathrm{B}(20, 0.7)$이에요.",
      },
    },
    {
      id: "sd-of-b",
      title: "표준편차 구하기",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$X$가 이항분포 $\\mathrm{B}(100, 0.2)$를 따를 때 $\\sigma(X)$를 구해 보세요.",
        answer: 4,
        hints: ["먼저 분산 $npq$를 구해요."],
        explain: "$\\mathrm{V}(X) = 100 \\times 0.2 \\times 0.8 = 16$이라 $\\sigma(X) = \\sqrt{16} = 4$예요.",
      },
    },
    {
      id: "find-n-p",
      title: "n과 p 찾기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "평균이 **6**, 분산이 **4.2**인 이항분포가 되도록 $n$과 $p$를 맞춰 보세요.",
        widget: "H2StatsBinomialBars",
        params: { n: 10, p: 0.5, sdBand: true },
        goal: (s) => {
          const b = bin(s);
          return !!b && near(b.mean, 6) && near(b.variance, 4.2);
        },
        hints: ["$npq = np \\times q$예요. 분산을 평균으로 나누면 무엇이 나오나요?", "$q = 4.2 \\div 6 = 0.7$이에요. 그럼 $p$는?"],
        explain: "$q = \\frac{npq}{np} = \\frac{4.2}{6} = 0.7$이라 $p = 0.3$이고, $n \\times 0.3 = 6$에서 $n = 20$이에요. $\\mathrm{B}(20, 0.3)$이에요.",
      },
    },
    {
      id: "boss-guess",
      title: "찍어서 2문제 이상",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "오지선다형 4문제를 모두 아무렇게나 찍을 때, **2문제 이상** 맞힐 확률을 구해 보세요.",
        answer: 113 / 625,
        hints: ["한 문제를 맞힐 확률은 $\\frac{1}{5}$이에요. 맞힌 개수는 $\\mathrm{B}(4, \\frac{1}{5})$를 따라요.", "1에서 0개, 1개 맞힐 확률을 빼요."],
        explain: "$\\mathrm{P}(X = 0) = \\left(\\frac{4}{5}\\right)^4 = \\frac{256}{625}$, $\\mathrm{P}(X = 1) = 4 \\times \\frac{1}{5} \\times \\left(\\frac{4}{5}\\right)^3 = \\frac{256}{625}$이에요. 그래서 $1 - \\frac{512}{625} = \\frac{113}{625}$이에요.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [
        { who: "doyun", mood: "surprised", pose: "point" },
        { who: "junho", mood: "happy" },
      ],
      lines: [
        { who: "doyun", text: "어? 1판과 2판 막대가 똑같이 제일 높아!" },
        { who: "junho", text: "둘 다 $\\frac{80}{243}$이야. 받침점\u00a0$\\frac{5}{3}$판은 그 사이에 있고." },
      ],
    },
    {
      scene: "classroom",
      actors: [
        { who: "harin", mood: "happy", pose: "point" },
        { who: "doyun", mood: "thinking" },
      ],
      lines: [
        { who: "harin", text: "2판 이기는 줄이 10줄로 더 많아도, 줄 하나의 확률이 반이라 비겼어." },
        { who: "doyun", text: "평균 1.7판을 반올림할\u00a0게 아니라 막대를 세워 봐야 했구나." },
      ],
    },
  ],

  summary: {
    picture: { anim: "H2StatsStringStacks" },
    tex: "\\begin{aligned} \\mathrm{P}(X = k) &= {}_{n}\\mathrm{C}_{k}\\, p^k q^{n-k} \\\\ \\mathrm{E}(X) &= np \\\\ \\mathrm{V}(X) &= npq \\quad (q = 1 - p) \\end{aligned}",
    line: "막대 높이는 줄의 개수 × 줄 하나의 확률이에요. 받침점(평균)은 $np$예요.",
  },
};

export default lesson;
