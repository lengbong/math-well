/**
 * 합의 기호 Σ와 여러 가지 수열의 합 — 고2 대수 수열.
 * 그림 비유(레슨 내내 같다): 계단 블록 쌓기. k번째 칸에 블록을 a_k개 쌓고, Σ는 "블록을 모두 세라"는 뜻이다.
 * Σ의 아래 시작 번호는 초록, 위 끝 번호는 분홍, 더하는 식은 파랑(일차식의 상수 부분은 주황)으로 그림과 맞춘다.
 * 블록을 다시 놓아(거꾸로 하나 더 쌓기, ㄱ자로 다시 놓기) 합 공식을 찾고, 분수꼴은 자 조각 이어 붙이기로 본다.
 * 단계: Σ의 뜻 → Σk → Σ(2k−1) → Σ의 성질 → Σk² → 분수꼴의 합.
 * 위젯: H2SeqSigmaStack, H2SeqTelescopeRuler(새로 만듦)
 */
import type { Lesson } from "@/content/types";
import type { H2SeqSigmaState } from "@/widgets/H2SeqSigmaStack";
import type { H2SeqTelescopeState } from "@/widgets/H2SeqTelescopeRuler";

const sig = (s: unknown): H2SeqSigmaState | null =>
  s && typeof s === "object" && "kind" in s && "values" in s && "sum" in s ? (s as H2SeqSigmaState) : null;
const tele = (s: unknown): H2SeqTelescopeState | null => (s && typeof s === "object" && "gapDen" in s ? (s as H2SeqTelescopeState) : null);

const lesson: Lesson = {
  conceptId: "h2-sigma",

  hook: {
    title: "캔을 계단처럼 쌓으면",
    comic: [
      {
        scene: "shop",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "junho", mood: "happy" }],
        lines: [
          { who: "doyun", text: "캔을 첫째 줄 1개, 둘째 줄 2개, … 20줄까지 쌓았어." },
          { who: "junho", text: "몇 개인지 내가 바로 맞혀 볼게!" },
        ],
      },
      {
        scene: "shop",
        actors: [{ who: "junho", mood: "proud", pose: "point" }, { who: "minseo", mood: "thinking", pose: "think" }],
        lines: [
          { who: "junho", text: "가운데가 10개쯤이지? 10개 × 20줄 = 200개!" },
          { who: "minseo", text: "10보다 많은 줄이랑 적은 줄, 몇 줄씩인지 세어 봤어?" },
        ],
      },
      {
        scene: "shop",
        actors: [{ who: "harin", mood: "thinking", pose: "think" }, { who: "junho", mood: "worried" }],
        lines: [
          { who: "harin", text: "하나씩 다 더하지 않고, 정확히 셀 방법은 없을까?" },
        ],
      },
    ],
    md: "첫째 줄에 1개, 둘째 줄에 2개, …로 캔을 쌓았어요. 아래 블록을 보며 \"몇 번째 칸에 몇 개\"인지 읽어 보세요.",
    widget: { widget: "H2SeqSigmaStack", params: { kind: "k", n: 4, nMax: 8 } },
  },

  steps: [
    {
      id: "sigma-meaning",
      title: "모두 더하라는 기호 Σ",
      blocks: [
        {
          type: "widget",
          widget: "H2SeqSigmaStack",
          params: { kinds: ["k", "odd", "sq"], kind: "k", n: 4, mControl: true },
          caption: "'더할 것', '시작 번호', '끝 번호'를 하나씩 바꿔 보세요. Σ 기호의 어느 부분이 바뀌나요?",
        },
        {
          type: "text",
          md: `$k$번째 칸에 블록 $a_k$개를 쌓았을 때, 블록을 **모두 세는 것**을 기호 $\\Sigma$로 써요.

- 아래의 $k = 1$: **초록**, 몇 번째 칸부터 세는지(시작 번호)
- 위의 $n$: **분홍**, 몇 번째 칸까지 세는지(끝 번호)
- 오른쪽의 $a_k$: **파랑**, $k$번째 칸에 쌓인 블록 수(더할 것)`,
        },
        {
          type: "math",
          tex: "\\sum_{k=1}^{n} a_k = a_1 + a_2 + \\cdots + a_n",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$\\displaystyle\\sum_{k=1}^{5} (2k - 1)$을 펼쳐 쓴 것을 골라 보세요.",
            choices: ["$1 + 3 + 5 + 7 + 9$", "$2 + 4 + 6 + 8 + 10$", "$1 + 2 + 3 + 4 + 5$", "$2 \\times 5 - 1$"],
            answer: 0,
            hints: ["$k$에 1, 2, 3, 4, 5를 차례로 넣어 $2k - 1$을 계산해요."],
            explain: "$k = 1$이면 $1$, $k = 2$이면 $3$, …, $k = 5$이면 $9$예요. 그래서 $1 + 3 + 5 + 7 + 9 = 25$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$\\Sigma$는 그리스 문자 '시그마'로, 합을 뜻하는 영어 Sum의 첫 글자 S에 해당해요. **'$k$를 시작 번호부터 끝 번호까지 바꿔 가며 더하라'**는 뜻이에요.",
        },
      ],
    },
    {
      id: "sum-k",
      title: "1부터 n까지의 합",
      blocks: [
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "블록이 **모두 55개**가 되도록 끝 번호 $n$을 정해 보세요. '거꾸로 하나 더 쌓기'를 켜면 직사각형으로 세기 쉬워요.",
            widget: "H2SeqSigmaStack",
            params: { kind: "k", n: 4, nMax: 12, pairControl: true },
            goal: (s) => {
              const g = sig(s);
              return !!g && g.kind === "k" && g.m === 1 && g.sum === 55;
            },
            hints: ["거꾸로 하나 더 쌓으면 가로 $n$, 세로 $n + 1$인 직사각형이 돼요. 그 넓이는 $55 \\times 2 = 110$이어야 해요.", "곱해서 110이 되는 이웃한 두 수를 찾아요."],
            explain: "$\\displaystyle\\sum_{k=1}^{n} k = \\dfrac{n(n+1)}{2} = 55$이니 $n(n+1) = 110 = 10 \\times 11$, $n = 10$이에요.",
          },
        },
        {
          type: "text",
          md: "파란 계단 위에 같은 계단을 거꾸로 얹으면(회색 점선), 기둥이 $n$개이고 기둥마다 $n + 1$개인 **직사각형**이 돼요. 블록 $n(n+1)$개 중 절반이 원래 계단이에요. 등차수열에서 배운 '뒤집어 얹기'와 같은 방법이에요.",
        },
        {
          type: "math",
          tex: "\\sum_{k=1}^{n} k = \\frac{n(n+1)}{2}",
        },
        {
          type: "callout",
          tone: "idea",
          md: "자연수 1부터 $n$까지의 합은 $\\dfrac{n(n+1)}{2}$. 캔 20줄이면 $\\dfrac{20 \\times 21}{2} = 210$개예요.",
        },
      ],
    },
    {
      id: "sum-odd",
      title: "홀수의 합은 정사각형",
      blocks: [
        {
          type: "widget",
          widget: "H2SeqSigmaStack",
          params: { kind: "odd", n: 4, nMax: 8, reshapeControl: true },
          caption: "'ㄱ자로 다시 놓기'를 켜 보세요. 블록 1개, 3개, 5개, 7개가 어떻게 놓이나요? 끝 번호를 바꿔도 그런가요?",
        },
        {
          type: "text",
          md: "$k$번째 칸의 $2k - 1$개 블록을 ㄱ자로 꺾어 놓으면, 앞의 정사각형을 한 겹 **감싸서** 한 변이 1만큼 큰 정사각형을 만들어요. 그래서 $n$칸을 다 놓으면 $n \\times n$ 정사각형이에요.",
        },
        {
          type: "math",
          tex: "\\sum_{k=1}^{n} (2k-1) = n^2",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$\\displaystyle\\sum_{k=1}^{10} (2k - 1)$, 곧 $1 + 3 + 5 + \\cdots + 19$를 구해 보세요.",
            answer: 100,
            hints: ["ㄱ자 10겹이 모이면 한 변이 몇인 정사각형인가요?"],
            explain: "ㄱ자 10겹이 모이면 $10 \\times 10$ 정사각형이니 $100$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "1부터 시작하는 홀수 $n$개의 합은 $n^2$이에요. 블록을 **다시 놓아 보는 것**만으로 공식을 찾았어요.",
        },
      ],
    },
    {
      id: "sigma-properties",
      title: "색깔별로 나눠 세기: Σ의 성질",
      blocks: [
        {
          type: "widget",
          widget: "H2SeqSigmaStack",
          params: { kind: "lin", n: 4, p: 2, q: 1 },
          caption: "칸마다 파란 블록 $pk$개와 주황 블록 $q$개가 쌓여 있어요. 파랑만 따로, 주황만 따로 세어 보세요.",
        },
        {
          type: "text",
          md: `$\\sum_{k=1}^{4}(2k + 1)$의 블록을 색깔별로 나눠 세요. 파란 블록은 칸마다 $2k$개이니 모두 $2 \\times (1 + 2 + 3 + 4) = 20$개예요. 주황 블록은 칸마다 1개씩 4칸이니 $1 \\times 4 = 4$개예요. 합치면 24개예요.

이렇게 **나눠 세도, 한 칸에 공통으로 곱한 수를 밖으로 꺼내도** 전체 개수는 같아요.`,
        },
        {
          type: "math",
          tex: "\\sum_{k=1}^{n} (pk + q) = p\\sum_{k=1}^{n} k + qn",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$\\displaystyle\\sum_{k=1}^{10} (3k + 2)$를 구해 보세요.",
            answer: 185,
            hints: ["파란 부분은 $3 \\times (1 + 2 + \\cdots + 10)$, 주황 부분은 2가 10칸이에요."],
            explain: "$3 \\displaystyle\\sum_{k=1}^{10} k + 2 \\times 10 = 3 \\times 55 + 20 = 185$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "Σ의 성질",
          md: "$\\sum (a_k + b_k) = \\sum a_k + \\sum b_k$, $\\sum c\\,a_k = c\\sum a_k$, $\\sum_{k=1}^{n} c = cn$ ($c$는 상수)\n상수 $c$를 $n$번 더하면 $cn$이에요. 주황 블록이 칸마다 같은 수만큼 있는 것과 같아요.",
        },
        {
          type: "callout",
          tone: "warn",
          md: "곱은 나눠 셀 수 없어요. $\\sum_{k=1}^{2} k \\cdot k = 1 + 4 = 5$이지만 $\\left(\\sum_{k=1}^{2} k\\right)\\left(\\sum_{k=1}^{2} k\\right) = 3 \\times 3 = 9$예요. 그래서 $\\sum k^2$은 따로 구해야 해요.",
        },
      ],
    },
    {
      id: "sum-squares",
      title: "제곱의 합",
      blocks: [
        {
          type: "widget",
          widget: "H2SeqSigmaStack",
          params: { kind: "sq", n: 3, nMax: 6, tripleControl: true },
          caption: "칸마다 $k^2$개를 쌓았어요. '세 벌로 직사각형 만들기'를 켜 보세요. 직사각형의 가로와 세로는 몇 칸인가요? 끝 번호를 바꿔도 빈틈없이 채워지나요?",
        },
        {
          type: "anim",
          anim: "H2SigmaSquaresTriple",
          caption: "정사각형 탑 세 벌을 하나는 뒤집고, 하나는 ㄱ자로 풀어 모아요. 어떤 직사각형이 되는지 지켜보세요.",
        },
        {
          type: "check",
          key: "sum-squares.see",
          question: {
            kind: "choice",
            prompt: "이번에는 한 변이 1, 2, 3, 4인 정사각형으로 탑을 쌓아, 같은 방법으로 세 벌을 모아요. 직사각형은 어떤 크기일까요?",
            choices: ["가로 8칸, 세로 10칸", "가로 9칸, 세로 10칸", "가로 9칸, 세로 16칸", "가로 7칸, 세로 10칸"],
            answer: 1,
            hints: ["세로는 탑의 높이예요. 정사각형의 변의 길이를 차례로 더해요.", "맨 윗줄은 파랑 1칸, 보라 띠, 회색 1칸이에요. $4 \\times 4$를 풀면 가장 긴 ㄱ자는 몇 칸인가요?"],
            explain: "세로는 $1 + 2 + 3 + 4 = 10$칸이에요. 맨 윗줄은 파랑 1칸, 보라 7칸, 회색 1칸이라 가로는 9칸이에요. $9 \\times 10 = 90$은 $1 + 4 + 9 + 16 = 30$의 3배예요.",
          },
        },
        {
          type: "text",
          md: `왜 늘 채워지는지 볼까요? 정사각형 블록 묶음 **세 벌**이 직사각형 하나를 빈틈없이 채워요. 파란 한 벌과 회색 점선 한 벌은 작은 정사각형부터 차례로 쌓은 탑이고, 보라 한 벌은 정사각형을 ㄱ자로 풀어($k^2 = 1 + 3 + \\cdots + (2k-1)$) 가로 띠로 편 것이에요.

직사각형의 세로는 탑의 높이 $1 + 2 + \\cdots + n = \\dfrac{n(n+1)}{2}$칸, 가로는 $2n + 1$칸이에요. $n = 3$이면 가로 7칸, 세로 6칸이라 $3S = 42$, $S = 14$예요. 한 벌은 직사각형의 $\\dfrac{1}{3}$이에요.`,
        },
        {
          type: "math",
          tex: "3\\sum_{k=1}^{n} k^2 = (2n+1) \\times \\frac{n(n+1)}{2}",
        },
        {
          type: "math",
          tex: "\\sum_{k=1}^{n} k^2 = \\frac{n(n+1)(2n+1)}{6}",
        },
        {
          type: "check",
          key: "sum-squares.3",
          question: {
            kind: "numeric",
            prompt: "$\\displaystyle\\sum_{k=1}^{5} k^2$을 구해 보세요.",
            answer: 55,
            hints: ["$1 + 4 + 9 + 16 + 25$를 더해도 되고, 공식에 $n = 5$를 넣어도 돼요."],
            explain: "$\\dfrac{5 \\times 6 \\times 11}{6} = 55$예요. 직접 더해도 $1 + 4 + 9 + 16 + 25 = 55$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "자연수의 거듭제곱의 합: $\\sum k = \\dfrac{n(n+1)}{2}$, $\\sum k^2 = \\dfrac{n(n+1)(2n+1)}{6}$, $\\sum k^3 = \\left\\{\\dfrac{n(n+1)}{2}\\right\\}^2$. 세제곱의 합은 1부터 $n$까지의 합을 제곱한 것과 같아요.",
        },
      ],
    },
    {
      id: "telescope",
      title: "분수꼴의 합: 이어 붙는 자 조각",
      blocks: [
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "0부터 1까지의 자예요. 첫째 조각은 눈금 $\\dfrac{1}{2}$부터 1까지, 둘째 조각은 $\\dfrac{1}{3}$부터 $\\dfrac{1}{2}$까지, …처럼 왼쪽으로 이어 붙여요. 조각 수를 바꿔 0까지 **남은 틈이 $\\dfrac{1}{10}$**이 되게 해 보세요.",
            widget: "H2SeqTelescopeRuler",
            params: { n: 1, nMax: 12 },
            goal: (s) => {
              const t = tele(s);
              return !!t && t.gapDen === 10;
            },
            hints: ["조각을 $n$개 붙이면 맨 왼쪽 눈금은 $\\dfrac{1}{n+1}$이에요."],
            explain: "조각 9개를 붙이면 맨 왼쪽 눈금이 $\\dfrac{1}{10}$이에요. 그래서 조각 9개의 합은 $1 - \\dfrac{1}{10} = \\dfrac{9}{10}$이에요.",
          },
        },
        {
          type: "text",
          md: "$k$번째 조각은 눈금 $\\frac{1}{k+1}$부터 $\\frac{1}{k}$까지예요. 그 길이는 두 눈금의 차 $\\frac{1}{k} - \\frac{1}{k+1}$이고, 통분하면 $\\frac{1}{k(k+1)}$이에요. 조각은 빈틈없이 이어 붙으니, 조각들을 다 더하면 **양 끝 눈금의 차**만 남아요.",
        },
        {
          type: "math",
          tex: "\\sum_{k=1}^{n} \\frac{1}{k(k+1)} = 1 - \\frac{1}{n+1}",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$\\dfrac{1}{1 \\times 2} + \\dfrac{1}{2 \\times 3} + \\cdots + \\dfrac{1}{20 \\times 21}$을 구해 보세요.",
            answer: 20 / 21,
            hints: ["조각 20개를 이어 붙이면 맨 왼쪽 눈금은 무엇인가요?"],
            explain: "$\\displaystyle\\sum_{k=1}^{20} \\left(\\frac{1}{k} - \\frac{1}{k+1}\\right) = 1 - \\frac{1}{21} = \\frac{20}{21}$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "분수꼴의 합은 **두 분수의 차로 쪼개면**, 이웃한 것끼리 지워져 맨 앞과 맨 뒤만 남아요. $\\dfrac{1}{k(k+1)} = \\dfrac{1}{k} - \\dfrac{1}{k+1}$이에요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-letter-k",
      question: "Σ 아래의 k는 꼭 k여야 해요?",
      answer: [
        {
          type: "text",
          md: "아니에요. $k$는 '몇 번째 칸'을 가리키는 **이름표**일 뿐이라 $i$나 $j$를 써도 돼요. $\\sum_{k=1}^{5} k^2$과 $\\sum_{i=1}^{5} i^2$은 똑같이 $55$예요. 다 더하고 나면 $k$는 남지 않아요.",
        },
      ],
      children: [
        {
          id: "why-k-vs-n",
          question: "k와 n은 뭐가 달라요?",
          answer: [
            {
              type: "text",
              md: "$k$는 1, 2, 3, …으로 **움직이며** 칸을 하나씩 가리키는 번호이고, $n$은 **어디까지** 셀지 정해 둔 끝 번호예요. 그래서 결과에는 $n$이 남고($\\frac{n(n+1)}{2}$처럼) $k$는 남지 않아요. 문자는 '정해지지 않은 수'를 나타낸다는 중1 내용을 떠올려 보세요.",
            },
          ],
          leadsTo: "m1-variables",
        },
      ],
    },
    {
      id: "why-no-product",
      question: "왜 Σ(a_k b_k)는 Σa_k × Σb_k가 아니에요?",
      answer: [
        {
          type: "text",
          md: "$\\left(\\sum a_k\\right)\\left(\\sum b_k\\right)$를 펼치면 $a_1b_1$, $a_2b_2$뿐 아니라 $a_1b_2$, $a_2b_1$처럼 **번호가 다른 짝**까지 모두 곱해져요. $\\sum a_k b_k$는 번호가 같은 짝만 곱해요. 그래서 대개 서로 달라요.",
        },
      ],
      children: [
        {
          id: "why-sum-split-ok",
          question: "그럼 더하기는 왜 나눠 셀 수 있어요?",
          answer: [
            {
              type: "text",
              md: "더하기는 순서와 묶음을 바꿔도 결과가 같아요(교환법칙, 결합법칙). 칸마다 파랑과 주황을 같이 세든, 파랑만 다 센 뒤 주황을 세든 블록 수는 같아요. 상수를 꺼내는 것은 분배법칙 $2 \\times 1 + 2 \\times 2 = 2 \\times (1 + 2)$예요.",
            },
          ],
          leadsTo: "m1-linear-expression",
        },
      ],
    },
    {
      id: "why-six",
      question: "제곱의 합 공식에는 왜 6이 나와요?",
      answer: [
        {
          type: "text",
          md: "$k^2$개 블록을 층마다 정사각형으로 쌓으면 피라미드가 돼요. 이 피라미드 **6개**를 잘 맞추면 가로·세로·높이가 $n$, $n + 1$, $2n + 1$인 상자가 빈틈없이 채워져요. 그래서 피라미드 하나는 $\\frac{n(n+1)(2n+1)}{6}$개예요.\n\n단계에서 본 평면 그림으로도 6이 보여요. 세 벌이 직사각형이 되니 **3**으로 나누고, 직사각형의 세로 $1 + 2 + \\cdots + n = \\frac{n(n+1)}{2}$에서 **2**가 또 나와요. $3 \\times 2 = 6$이에요.",
        },
      ],
      children: [
        {
          id: "why-cube-trick",
          question: "상자를 안 만들고 식으로 보일 수도 있어요?",
          answer: [
            {
              type: "text",
              md: "$(k+1)^3 - k^3 = 3k^2 + 3k + 1$을 $k = 1$부터 $n$까지 더해요. 왼쪽은 자 조각처럼 이웃끼리 지워져 $(n+1)^3 - 1$만 남아요. 오른쪽은 $3\\sum k^2 + 3\\sum k + n$이에요. 이 식을 $\\sum k^2$에 대해 풀면 공식이 나와요. 다음 레슨의 수학적 귀납법으로도 증명해요.",
            },
          ],
          leadsTo: "h1-polynomial-operations",
        },
      ],
    },
    {
      id: "why-split-fraction",
      question: "분수꼴은 왜 두 분수의 차로 쪼개요?",
      answer: [
        {
          type: "text",
          md: "그대로 더하면 분모가 다 달라서 통분이 끔찍해요. 차로 쪼개면 앞 조각의 $-\\frac{1}{2}$과 다음 조각의 $+\\frac{1}{2}$가 만나 지워지는 식으로 거의 다 사라져요. 자 그림에서 조각 사이 눈금이 '이음매'가 되는 것과 같아요.",
        },
      ],
      children: [
        {
          id: "why-check-split",
          question: "1/k − 1/(k+1)이 정말 1/(k(k+1))이에요?",
          answer: [
            {
              type: "text",
              md: "통분해 보면 돼요. $\\dfrac{1}{k} - \\dfrac{1}{k+1} = \\dfrac{(k+1) - k}{k(k+1)} = \\dfrac{1}{k(k+1)}$이에요. 예를 들어 $\\dfrac{1}{2} - \\dfrac{1}{3} = \\dfrac{3 - 2}{6} = \\dfrac{1}{6}$이에요.",
            },
          ],
          leadsTo: "e6-reduce-common-denominator",
        },
      ],
    },
    {
      id: "why-learn",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "긴 덧셈을 짧게 쓰고, 공식으로 한 번에 계산하는 도구예요. 쌓인 물건의 개수, 매일 조금씩 늘어나는 양의 합계, 컴퓨터가 반복 계산하는 횟수를 셀 때 써요. 미적분에서는 넓이를 잘게 자른 막대들의 합을 Σ로 쓰고, 그것이 정적분으로 이어져요.",
        },
      ],
      children: [
        {
          id: "why-integral-s",
          question: "정적분 기호 ∫도 합과 관계있어요?",
          answer: [
            {
              type: "text",
              md: "네. 라이프니츠가 만든 기호 $\\int$는 '합'을 뜻하는 라틴어 summa의 S를 길게 늘인 모양이에요. 잘게 자른 막대들을 '모두 더한다'는 뜻을 담고 있어요.",
            },
          ],
        },
      ],
    },
  ],

  challenges: [
    {
      id: "three-k",
      title: "3씩 쌓은 계단",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$\\displaystyle\\sum_{k=1}^{4} 3k$를 구해 보세요.",
        answer: 30,
        hints: ["펼쳐 쓰면 $3 + 6 + 9 + 12$예요. 3을 밖으로 꺼내도 돼요."],
        explain: "$3\\displaystyle\\sum_{k=1}^{4} k = 3 \\times 10 = 30$이에요.",
      },
    },
    {
      id: "cans",
      title: "캔 30줄",
      level: 1,
      question: {
        kind: "numeric",
        // 도입·마무리의 20줄(210개)과 다른 수
        prompt: "캔을 30줄까지 쌓았어요. $\\displaystyle\\sum_{k=1}^{30} k$를 구해 보세요.",
        answer: 465,
        unit: "개",
        hints: ["거꾸로 하나 더 쌓으면 가로 30, 세로 31인 직사각형이에요."],
        explain: "$\\dfrac{30 \\times 31}{2} = 465$예요. 도입보다 10줄 더 쌓으면 캔은 모두 465개예요.",
      },
    },
    {
      id: "make-forty",
      title: "블록 40개 만들기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "$\\displaystyle\\sum_{k=1}^{5} (pk + q) = 40$이 되도록 $p$와 $q$를 정해 보세요.",
        widget: "H2SeqSigmaStack",
        params: { kind: "lin", n: 5, p: 1, q: 1, lock: ["n"] },
        goal: (s) => {
          const g = sig(s);
          return !!g && g.kind === "lin" && g.m === 1 && g.n === 5 && g.sum === 40;
        },
        hints: ["파란 블록은 $p \\times (1 + 2 + 3 + 4 + 5) = 15p$개, 주황 블록은 $5q$개예요.", "$15p + 5q = 40$, 곧 $3p + q = 8$이에요."],
        explain: "$15p + 5q = 40$에서 $3p + q = 8$이에요. 위젯의 범위($0 \\le p \\le 3$, $0 \\le q \\le 4$)에서는 $p = 2$, $q = 2$뿐이에요. 확인: $\\displaystyle\\sum_{k=1}^{5}(2k + 2) = 4 + 6 + 8 + 10 + 12 = 40$이에요.",
      },
    },
    {
      id: "k-times-next",
      title: "이웃한 두 수의 곱",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$\\displaystyle\\sum_{k=1}^{6} k(k+1)$을 구해 보세요.",
        answer: 112,
        hints: ["$k(k+1) = k^2 + k$로 펼친 뒤 나눠 세요.", "$\\sum_{k=1}^{6} k^2 = 91$, $\\sum_{k=1}^{6} k = 21$이에요."],
        explain: "$\\displaystyle\\sum_{k=1}^{6} (k^2 + k) = \\frac{6 \\times 7 \\times 13}{6} + \\frac{6 \\times 7}{2} = 91 + 21 = 112$예요. 펼쳐도 $2 + 6 + 12 + 20 + 30 + 42 = 112$예요.",
      },
    },
    {
      id: "from-five",
      title: "다섯째 칸부터",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$\\displaystyle\\sum_{k=5}^{10} k^2$을 구해 보세요.",
        answer: 355,
        hints: ["1부터 10까지의 합에서 1부터 4까지의 합을 빼요."],
        explain: "$\\displaystyle\\sum_{k=1}^{10} k^2 - \\sum_{k=1}^{4} k^2 = \\frac{10 \\times 11 \\times 21}{6} - 30 = 385 - 30 = 355$예요.",
      },
    },
    {
      id: "odd-pieces",
      title: "홀수 분모 조각",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$\\displaystyle\\sum_{k=1}^{10} \\frac{1}{(2k-1)(2k+1)}$을 구해 보세요.",
        answer: 10 / 21,
        hints: ["$\\dfrac{1}{2k-1} - \\dfrac{1}{2k+1}$을 통분하면 $\\dfrac{2}{(2k-1)(2k+1)}$이에요. 그래서 반을 곱해야 해요.", "$\\dfrac{1}{2}\\left\\{\\left(1 - \\dfrac{1}{3}\\right) + \\left(\\dfrac{1}{3} - \\dfrac{1}{5}\\right) + \\cdots\\right\\}$에서 무엇이 남나요?"],
        explain: "$\\dfrac{1}{(2k-1)(2k+1)} = \\dfrac{1}{2}\\left(\\dfrac{1}{2k-1} - \\dfrac{1}{2k+1}\\right)$이에요. 더하면 가운데가 지워져 $\\dfrac{1}{2}\\left(1 - \\dfrac{1}{21}\\right) = \\dfrac{1}{2} \\times \\dfrac{20}{21} = \\dfrac{10}{21}$이에요.",
      },
    },
  ],

  outro: [
    {
      scene: "shop",
      actors: [{ who: "junho", mood: "surprised", pose: "point" }, { who: "minseo", mood: "happy" }],
      lines: [
        { who: "junho", text: "10이 아니라 10.5가 가운데였네. 10.5 × 20 = 210개!" },
        { who: "minseo", text: "거꾸로 하나 더 쌓아도 $20 \\times 21$의 반, 210개야." },
      ],
    },
    {
      scene: "shop",
      actors: [{ who: "harin", mood: "happy" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "harin", text: "블록을 다시 놓으니까 긴 덧셈이 직사각형이 됐어." },
        { who: "pago", text: "긴 덧셈은 Σ로 짧게 쓰고, 블록을 다시 놓으면 공식이 보여요." },
      ],
    },
  ],

  summary: {
    picture: { anim: "H2SigmaSquaresTriple" },
    tex: "\\begin{gathered} \\sum_{k=1}^{n} k = \\frac{n(n+1)}{2} \\\\ \\sum_{k=1}^{n} k^2 = \\frac{n(n+1)(2n+1)}{6} \\end{gathered}",
    line: "Σ는 블록을 모두 세라는 뜻이에요. 블록을 다시 놓아 직사각형을 만들면 합이 보여요.",
  },
};

export default lesson;
