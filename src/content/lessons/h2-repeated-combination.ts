/**
 * 중복조합 — 고2 확률과 통계, 경우의 수.
 * 그림 비유(레슨 내내 같다): 사탕과 칸막이. 똑같은 사탕 r개를 n명에게 나누는 방법은
 * 사탕 r개와 칸막이 (n−1)개를 한 줄로 늘어놓는 방법과 하나씩 짝이 맞는다.
 * 그래서 ₙHᵣ = (자리 n+r−1개 중 사탕 자리 r개를 고르기) = ₙ₊ᵣ₋₁Cᵣ.
 * 색: 받는 사람마다 색(첫째 분홍, 둘째 파랑, 셋째 초록, 넷째 보라), 칸막이는 검정.
 * 위젯: H2ProbCandyDivider(새로 만듦)
 */
import type { Lesson } from "@/content/types";
import type { H2ProbCandyDividerState } from "@/widgets/H2ProbCandyDivider";

const candy = (s: unknown): H2ProbCandyDividerState | null =>
  s && typeof s === "object" && "counts" in s && "row" in s && "foundCount" in s ? (s as H2ProbCandyDividerState) : null;

const KIDS = ["지우", "민호", "소라"];

const lesson: Lesson = {
  conceptId: "h2-repeated-combination",

  hook: {
    title: "사탕 4개를 세 명에게",
    comic: [
      {
        scene: "home",
        narration: "명절, 사촌 동생들과",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "harin", mood: "happy" }],
        prop: { item: "box", label: "똑같은 사탕 4개" },
        lines: [
          { who: "doyun", text: "똑같은 사탕 4개를 지우, 민호, 소라에게 나눠 주자." },
          { who: "harin", text: "못\u00a0받는 사람이 있어도 돼?" },
        ],
      },
      {
        scene: "home",
        actors: [{ who: "minseo", mood: "neutral", pose: "point" }, { who: "harin", mood: "thinking", pose: "think" }],
        lines: [
          { who: "minseo", text: "사탕마다 받을 사람이 3명씩이니 $3^4 = 81$가지야." },
          { who: "harin", text: "똑같은 사탕인데 어느 걸 받았는지도 세는 거야?" },
        ],
      },
      {
        scene: "home",
        actors: [{ who: "doyun", mood: "thinking", pose: "think" }, { who: "minseo", mood: "thinking" }],
        lines: [
          { who: "doyun", text: "동생들은 **몇 개** 받았는지만 볼 텐데. 그럼 몇 가지일까?" },
        ],
      },
    ],
    md: "아래에서 −/+로 나누어 보세요. 그 밑에 생기는 **사탕과 검은 칸막이의 줄**을 눈여겨보세요.",
    widget: { widget: "H2ProbCandyDivider", params: { names: KIDS, r: 4, collect: false } },
  },

  steps: [
    {
      id: "all-ways",
      title: "나누는 방법을 모두 찾기",
      blocks: [
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "사탕 3개를 지우, 민호, 소라에게 나누는 방법을 **모두** 찾아보세요. 3개를 다 나누면 그 방법이 저절로 모여요.",
            widget: "H2ProbCandyDivider",
            params: { names: KIDS, r: 3 },
            goal: (s) => {
              const c = candy(s);
              return !!c && c.n === 3 && c.r === 3 && c.min === 0 && c.foundCount === 10;
            },
            hints: ["지우가 3개, 2개, 1개, 0개를 받는 경우로 나누어 차례로 찾아요.", "지우가 1개를 받으면 남은 2개를 민호와 소라가 나눠요. (2, 0), (1, 1), (0, 2)의 3가지예요."],
            explain: "지우가 3개일 때 1가지, 2개일 때 2가지, 1개일 때 3가지, 0개일 때 4가지라서 $1 + 2 + 3 + 4 = 10$가지예요.",
          },
        },
        {
          type: "text",
          md: "사탕이 **똑같아서** '어느 사탕을 받았나'는 따지지 않고 '**몇 개** 받았나'만 따져요. 그래서 사탕마다 받는 사람을 정하는 중복순열 $3^3 = 27$과 다르고, 더 적어요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "똑같은 것을 나누는 방법은 **사람마다 받는 개수의 짝**으로 정해져요. 예: (지우, 민호, 소라) = (2, 0, 1).",
        },
      ],
    },
    {
      id: "candy-bars",
      title: "사탕과 칸막이의 줄로 바꾸기",
      blocks: [
        {
          type: "widget",
          widget: "H2ProbCandyDivider",
          params: { names: KIDS, r: 4 },
          caption: "나누는 방법을 바꿀 때마다 아래 줄에서 검은 칸막이의 자리가 어떻게 움직이나요? 줄의 자리는 모두 몇 개인가요?",
        },
        {
          type: "anim",
          anim: "H2CandyBars",
          caption: "나눈 사탕이 한 줄로 늘어서고 칸막이가 자리를 옮기는 것을 지켜보세요.",
        },
        {
          type: "check",
          key: "candy-bars.2",
          question: {
            kind: "choice",
            prompt: "사탕 줄 **●|●●●|**은 (지우, 민호, 소라)에게 어떻게 나눈 것일까요?",
            choices: ["(1, 3, 0)", "(1, 3, 1)", "(0, 1, 3)", "(3, 1, 0)"],
            answer: 0,
            hints: ["칸막이를 기준으로 왼쪽부터 지우, 민호, 소라의 몫이에요. 두 번째 칸막이 오른쪽에는 사탕이 있나요?"],
            explain: "첫째 칸막이 왼쪽에 1개(지우), 두 칸막이 사이에 3개(민호), 오른쪽에 0개(소라)예요. 그래서 (1, 3, 0)이에요.",
          },
        },
        {
          type: "text",
          md: `(2, 1, 1)로 나누면 줄은 **●●|●|●**이에요. 첫째 칸막이 왼쪽은 **분홍**(지우)의 몫, 두 칸막이 사이는 **파랑**(민호)의 몫, 오른쪽은 **초록**(소라)의 몫이에요. (0, 4, 0)이면 **|●●●●|**처럼 칸막이가 양 끝으로 가요.

거꾸로, 사탕 4개와 칸막이 2개를 아무렇게나 늘어놓아도 나누는 방법이 꼭 하나 정해져요. 그러니 줄의 자리 $4 + 2 = 6$개 중 **사탕이 갈 자리 4개**만 고르면 돼요: \${}_{6}\\mathrm{C}_{4} = 15$가지.`,
        },
        {
          type: "callout",
          tone: "idea",
          md: "$n$명에게 나누려면 칸막이가 $n-1$개 필요해요. 사탕 $r$개와 칸막이 $n-1$개, 자리 $n + r - 1$개 중 사탕 자리 $r$개를 고르는 **조합**으로 셀 수 있어요.",
        },
      ],
    },
    {
      id: "n-h-r",
      title: "이름 붙이기: 중복조합 nHr",
      blocks: [
        {
          type: "widget",
          widget: "H2ProbCandyDivider",
          params: { names: ["사과", "배", "귤", "감"], r: 3, item: "과일", collect: true },
          caption: "과일 가게에서 사과, 배, 귤, 감 중 3개를 고르려고 해요(같은 과일을 여러 개 골라도 돼요). '사과 2개, 귤 1개'는 줄로 어떻게 보이나요?",
        },
        {
          type: "text",
          md: `'과일 3개 고르기'는 '네 종류에게 3개를 나누어 주기'와 똑같아요. 종류마다 몇 개를 고르는지만 정하면 되니까요.

서로 다른 $n$개에서 **중복을 허락하여** $r$개를 고르는 조합을 **중복조합**이라 하고, 그 수를 \${}_{n}\\mathrm{H}_{r}$로 써요.`,
        },
        { type: "math", tex: "{}_{n}\\mathrm{H}_{r} = {}_{n+r-1}\\mathrm{C}_{r}" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "사과, 배, 귤, 감 중에서 중복을 허락하여 과일 3개를 고르는 방법의 수 ${}_{4}\\mathrm{H}_{3}$을 구해 보세요.",
            answer: 20,
            unit: "가지",
            hints: ["과일 3개와 칸막이 3개, 자리는 6개예요."],
            explain: "${}_{4}\\mathrm{H}_{3} = {}_{4+3-1}\\mathrm{C}_{3} = {}_{6}\\mathrm{C}_{3} = 20$가지예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "${}_{n}\\mathrm{H}_{r}$의 $n$은 **종류(받는 사람)의 수**, $r$은 **고르는(나누는) 개수**예요. 칸막이는 $n-1$개라서 자리는 $n + r - 1$개예요. $r$이 $n$보다 커도 돼요.",
        },
      ],
    },
    {
      id: "at-least-one",
      title: "적어도 하나씩 받아야 하면",
      blocks: [
        {
          type: "widget",
          widget: "H2ProbCandyDivider",
          params: { names: KIDS, r: 6, min: 1 },
          caption: "이번에는 모두 적어도 1개씩 받아야 해요. 처음부터 1개씩 나누어져 있어요. 줄에는 사탕이 몇 개 남나요?",
        },
        {
          type: "text",
          md: "먼저 세 명에게 1개씩 주고 나면 남은 사탕은 $6 - 3 = 3$개예요. 이제 이 3개는 아무에게나 줘도 조건을 지켜요. 그래서 ${}_{3}\\mathrm{H}_{3} = {}_{5}\\mathrm{C}_{3} = 10$가지예요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "똑같은 사탕 7개를 세 명에게 적어도 1개씩 나누어 주는 방법은 몇 가지일까요?",
            answer: 15,
            unit: "가지",
            hints: ["먼저 1개씩 나누어 주면 몇 개가 남나요?"],
            explain: "1개씩 먼저 주면 4개가 남아요. ${}_{3}\\mathrm{H}_{4} = {}_{6}\\mathrm{C}_{4} = 15$가지예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "'적어도 $k$개씩'이 붙으면 **먼저 $k$개씩 나누어 주고**, 남은 것을 중복조합으로 나눠요.",
        },
      ],
    },
    {
      id: "equation-solutions",
      title: "방정식의 해의 개수",
      blocks: [
        {
          type: "widget",
          widget: "H2ProbCandyDivider",
          params: { names: ["x", "y", "z"], r: 5, collect: true },
          caption: "x, y, z에게 사탕 5개를 나누어 주세요. x가 받은 개수를 x의 값으로 보면, 나눈 결과 하나가 x + y + z = 5의 해 하나예요. 해는 모두 몇 개일까요?",
        },
        {
          type: "text",
          md: "**음이 아닌 정수**는 0, 1, 2, 3, …처럼 0 또는 자연수예요. 받은 사탕 개수가 꼭 이런 수예요. 그래서 $x + y + z = 5$를 만족하는 음이 아닌 정수 $x, y, z$ 한 쌍은 '사탕 5개를 세 명에게 나누기' 하나와 같아요. 예를 들어 (2, 0, 3)은 **●●||●●●**이에요. 그래서 해의 개수는 ${}_{3}\\mathrm{H}_{5} = {}_{7}\\mathrm{C}_{5} = 21$개예요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$x + y + z = 6$을 만족하는 **자연수** $x, y, z$의 순서쌍 $(x, y, z)$는 몇 개일까요?",
            answer: 10,
            hints: ["자연수는 1 이상이에요. '적어도 1개씩'과 같아요.", "먼저 1씩 나누어 주면 남은 것은 3이에요."],
            explain: "모두 1 이상이니 1씩 먼저 주면 남은 3을 나누면 돼요. ${}_{3}\\mathrm{H}_{3} = {}_{5}\\mathrm{C}_{3} = 10$개예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$x_1 + x_2 + \\cdots + x_n = r$의 **음이 아닌 정수해**의 개수는 ${}_{n}\\mathrm{H}_{r}$이에요. 자연수해라면 1씩 먼저 빼고 세어요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-bars-count",
      question: "왜 칸막이는 사람 수보다 하나 적어요?",
      answer: [
        {
          type: "text",
          md: "칸막이는 몫과 몫 사이의 **경계**예요. 세 명이면 몫이 세 덩어리라 경계는 두 개면 충분해요. 줄의 맨 앞과 맨 뒤는 원래 끝이라 칸막이가 필요 없어요.",
        },
      ],
      children: [
        {
          id: "why-bars-together",
          question: "칸막이 두 개가 붙어 있으면요?",
          answer: [
            {
              type: "text",
              md: "**●●||●●**처럼 칸막이 사이에 사탕이 없으면 가운데 사람(민호)이 0개를 받은 거예요. 그래서 '하나도 못 받는 사람이 있어도 된다'는 조건이 줄에 저절로 들어 있어요. 줄에서는 사탕 자리만 고르면 되니 조합이에요.",
            },
          ],
          leadsTo: "h1-combination",
        },
      ],
    },
    {
      id: "why-not-power",
      question: "왜 3⁴(중복순열)이 아니에요? 사탕마다 받을 사람을 고르면 되잖아요.",
      answer: [
        {
          type: "text",
          md: "그렇게 세면 '첫째 사탕은 지우, 둘째 사탕은 민호'와 '첫째 사탕은 민호, 둘째 사탕은 지우'가 다르게 세어져요. 하지만 사탕이 **똑같으면** 둘 다 '지우 1개, 민호 1개'라 같은 방법이에요. 중복순열은 너무 많이 세요.",
        },
      ],
      children: [
        {
          id: "why-distinct-candy",
          question: "사탕이 서로 다르면요?",
          answer: [
            {
              type: "text",
              md: "딸기 맛, 포도 맛처럼 사탕마다 다르면 '어느 사탕을 누가'가 중요해져요. 그때는 사탕 4개가 칸이고 칸마다 3명 중 하나를 고르니 중복순열 $3^4 = 81$가지가 맞아요. **나누는 것이 똑같은지 다른지**가 갈림길이에요.",
            },
          ],
          leadsTo: "h2-repeated-permutation",
        },
      ],
    },
    {
      id: "why-r-big",
      question: "₃H₅처럼 r이 n보다 커도 돼요?",
      answer: [
        {
          type: "text",
          md: "네. 세 종류에서 5개를 고르면 같은 종류를 여러 번 고르면 되니까요. ${}_{3}\\mathrm{H}_{5} = {}_{7}\\mathrm{C}_{5} = 21$이에요. 자리가 $n + r - 1$개로 늘어나서 $r$개를 고를 수 있어요.",
        },
      ],
      children: [
        {
          id: "why-c-not",
          question: "그런데 ₃C₅는 왜 안 돼요?",
          answer: [
            {
              type: "text",
              md: "조합 ${}_{3}\\mathrm{C}_{5}$는 서로 다른 3개에서 **겹치지 않게** 5개를 고르는 것이라 불가능해요(0가지). 중복조합은 다시 고를 수 있어서 가능해요.",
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
          md: "같은 물건을 여러 곳에 나누거나(예산을 부서에 나누기), 종류를 섞어 고르거나(도넛 12개 골라 담기), 투표에서 표가 나뉘는 결과를 셀 때 써요. 방정식의 정수해 개수를 세는 데도 그대로 쓰여요.",
        },
      ],
      children: [
        {
          id: "why-poly-terms",
          question: "다항식에서도 써요?",
          answer: [
            {
              type: "text",
              md: "$(a + b + c)^4$를 전개하면 항은 $a^p b^q c^s$ ($p + q + s = 4$) 꼴이에요. 지수 4를 세 글자에 나누는 방법이니 서로 다른 항은 ${}_{3}\\mathrm{H}_{4} = 15$개예요.",
            },
          ],
          leadsTo: "h1-polynomial-operations",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "marbles-two",
      title: "구슬 두 개 고르기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "빨강, 파랑, 노랑 구슬이 아주 많이 있어요. 이 중에서 구슬 2개를 고르는 방법(같은 색을 골라도 돼요)은 몇 가지일까요?",
        answer: 6,
        unit: "가지",
        hints: ["세 종류에서 중복을 허락하여 2개를 고르는 것이에요. 구슬 2개와 칸막이 2개를 생각해요."],
        explain: "${}_{3}\\mathrm{H}_{2} = {}_{4}\\mathrm{C}_{2} = 6$가지예요: 빨빨, 파파, 노노, 빨파, 빨노, 파노.",
      },
    },
    {
      id: "balls-two-boxes",
      title: "상자 두 개",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "똑같은 공 4개를 상자 A, B에 넣는 방법은 몇 가지일까요? (빈 상자가 있어도 돼요.)",
        answer: 5,
        unit: "가지",
        hints: ["상자가 둘이면 칸막이는 몇 개인가요?"],
        explain: "${}_{2}\\mathrm{H}_{4} = {}_{5}\\mathrm{C}_{4} = 5$가지예요. A에 0, 1, 2, 3, 4개를 넣는 5가지와 같아요.",
      },
    },
    {
      id: "at-least-one-find",
      title: "하나씩은 꼭",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "사탕 5개를 지우, 민호, 소라에게 **적어도 1개씩** 나누는 방법을 모두 찾아보세요.",
        widget: "H2ProbCandyDivider",
        params: { names: KIDS, r: 5, min: 1 },
        goal: (s) => {
          const c = candy(s);
          return !!c && c.r === 5 && c.min === 1 && c.foundCount === 6;
        },
        hints: ["1개씩 먼저 받았으니 남은 2개만 나누면 돼요.", "남은 2개를 나누는 방법은 ${}_{3}\\mathrm{H}_{2}$가지예요."],
        explain: "남은 2개를 나누는 방법이 ${}_{3}\\mathrm{H}_{2} = {}_{4}\\mathrm{C}_{2} = 6$가지예요: (3,1,1), (1,3,1), (1,1,3), (2,2,1), (2,1,2), (1,2,2).",
      },
    },
    {
      id: "trinomial-terms",
      title: "전개식의 항",
      level: 2,
      question: {
        kind: "numeric",
        // 도입·마무리의 사탕 4개(15가지)와 다른 수
        prompt: "$(a + b + c)^5$을 전개하여 정리했을 때 서로 다른 항은 몇 개일까요?",
        answer: 21,
        unit: "개",
        hints: ["항은 $a^p b^q c^s$ 꼴이고 $p + q + s = 5$예요.", "지수 5를 세 글자에게 나누어 주는 방법을 세요."],
        explain: "$p + q + s = 5$인 음이 아닌 정수해의 개수와 같으니 ${}_{3}\\mathrm{H}_{5} = {}_{7}\\mathrm{C}_{5} = 21$개예요.",
      },
    },
    {
      id: "flowers-each",
      title: "꽃다발",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "장미, 튤립, 백합, 국화 네 종류로 꽃 6송이짜리 꽃다발을 만들어요. **종류마다 적어도 한 송이**는 넣는다면 꽃다발은 몇 가지일까요?",
        answer: 10,
        unit: "가지",
        hints: ["네 종류에 먼저 한 송이씩 넣으면 몇 송이가 남나요?"],
        explain: "한 송이씩 먼저 넣으면 2송이가 남아요. 네 종류에서 중복을 허락하여 2송이를 고르니 ${}_{4}\\mathrm{H}_{2} = {}_{5}\\mathrm{C}_{2} = 10$가지예요.",
      },
    },
    {
      id: "equation-shift",
      title: "조건이 붙은 정수해",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$x + y + z + w = 10$을 만족하는 음이 아닌 정수 $x, y, z, w$ 중에서 $x \\ge 2$인 순서쌍 $(x, y, z, w)$는 몇 개일까요?",
        answer: 165,
        hints: ["$x$에게 먼저 2를 주고 나면 남은 것은 얼마인가요?", "$x = x' + 2$로 놓으면 $x' + y + z + w = 8$ ($x' \\ge 0$)이에요."],
        explain: "$x$에 2를 먼저 주면 $x' + y + z + w = 8$의 음이 아닌 정수해를 세면 돼요. ${}_{4}\\mathrm{H}_{8} = {}_{11}\\mathrm{C}_{8} = {}_{11}\\mathrm{C}_{3} = 165$개예요.",
      },
    },
  ],

  outro: [
    {
      scene: "home",
      actors: [{ who: "minseo", mood: "surprised" }, { who: "doyun", mood: "happy", pose: "point" }],
      lines: [
        { who: "minseo", text: "똑같은 사탕을 다른 사탕처럼 세서, 같은 방법을 여러 번 셌네." },
        { who: "doyun", text: "사탕 4개와 칸막이 2개의 줄로 보면 ${}_{6}\\mathrm{C}_{4} = 15$!" },
      ],
    },
    {
      scene: "home",
      actors: [{ who: "harin", mood: "happy" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "pago", text: "똑같은 것을 나눌 때는 칸막이를 세워 한 줄로 늘어놓고 세어요." },
      ],
    },
  ],

  summary: {
    picture: { anim: "H2CandyBars" },
    tex: "{}_{n}\\mathrm{H}_{r} = {}_{n+r-1}\\mathrm{C}_{r}",
    line: "똑같은 것 $r$개와 칸막이 $n-1$개를 늘어놓고, 그중 $r$자리를 고르면 돼요.",
  },
};

export default lesson;
