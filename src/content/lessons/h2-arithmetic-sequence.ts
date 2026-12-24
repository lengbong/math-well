/**
 * 수열과 등차수열 — 고2 대수 수열.
 * 그림 비유(레슨 내내 같다): 블록 계단. 막대 하나가 항 하나이고, 막대마다 맨 아래에 주황 첫째항 블록,
 * 그 위에 보라 공차 블록이 하나씩 더 얹힌다. 합은 같은 계단을 거꾸로 뒤집어 얹어(회색 점선) 직사각형으로 만든다.
 * 단계: 수열과 항 → 공차 → 일반항 a + (n−1)d → 거꾸로 쌓아 합 구하기 → a와 d로 합 구하기.
 * 위젯: H2SeqStairPairer(새로 만듦)
 */
import type { Lesson } from "@/content/types";
import type { H2SeqStairState } from "@/widgets/H2SeqStairPairer";

const stair = (s: unknown): H2SeqStairState | null =>
  s && typeof s === "object" && "terms" in s && "d" in s && "sum" in s ? (s as H2SeqStairState) : null;

const lesson: Lesson = {
  conceptId: "h2-arithmetic-sequence",

  hook: {
    title: "블록으로 계단을 쌓아요",
    comic: [
      {
        scene: "home",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "harin", mood: "thinking" }],
        prop: { item: "box", count: 2, label: "첫째 칸" },
        lines: [
          { who: "doyun", text: "블록 계단이야. 첫째 칸은 2개, 그다음 칸마다 3개씩 더 얹어." },
          { who: "harin", text: "10번째 칸은 몇 개가 될까?" },
        ],
      },
      {
        scene: "home",
        actors: [{ who: "harin", mood: "happy", pose: "point" }, { who: "junho", mood: "thinking", pose: "think" }],
        lines: [
          { who: "harin", text: "3개씩 10칸이니까 $2 + 3 \\times 10$, 32개야!" },
          { who: "junho", text: "10칸이면 5번째 칸의 두 배 아냐?" },
        ],
      },
      {
        scene: "home",
        actors: [{ who: "doyun", mood: "thinking", pose: "think" }, { who: "junho", mood: "worried" }],
        lines: [
          { who: "doyun", text: "3개를 몇 번 얹은 걸까? 10칸 블록을 한 번에 셀 수는 없을까?" },
        ],
      },
    ],
    md: "첫째 칸에 블록 2개, 그다음 칸마다 **3개씩 더** 얹는 계단이에요. 아래 계단에서 **주황 블록**과 **보라 블록**을 눈여겨보세요.",
    widget: { widget: "H2SeqStairPairer", params: { a: 2, d: 3, n: 5, lock: ["a", "d"], showFormula: false } },
  },

  steps: [
    {
      id: "sequence",
      title: "수를 차례로 늘어놓은 것: 수열",
      blocks: [
        {
          type: "widget",
          widget: "H2SeqStairPairer",
          params: { a: 2, d: 3, n: 4, lock: ["a", "d"], showFormula: false },
          caption: "'항의 개수'를 늘려 보세요. 막대 아래의 이름표와 그 높이를 차례로 읽어 보세요.",
        },
        {
          type: "text",
          md: `막대의 높이를 왼쪽부터 읽으면 2, 5, 8, 11, …이에요. 이렇게 수를 **차례로 늘어놓은 것**을 **수열**이라 하고, 늘어놓은 수 하나하나를 **항**이라고 해요.

앞에서부터 첫째항, 둘째항, 셋째항, …이라 부르고 $a_1, a_2, a_3, \\dots$으로 써요. $n$번째 항은 **제$n$항** $a_n$이에요. 수열 전체는 $\\{a_n\\}$으로 써요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "수열 $3, 7, 11, 15, 19, \\dots$에서 $a_4$는 무엇일까요?",
            choices: ["$11$", "$15$", "$19$", "$4$"],
            answer: 1,
            hints: ["$a_4$는 앞에서부터 **넷째** 자리의 수예요."],
            explain: "앞에서부터 $a_1 = 3$, $a_2 = 7$, $a_3 = 11$, $a_4 = 15$예요. 아래 첨자 4는 '몇째'인지를 나타내는 번호예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "번호 $n$ 하나에 항 $a_n$이 **딱 하나씩** 정해져요. 그래서 수열은 자연수 $1, 2, 3, \\dots$에 수를 하나씩 대응시킨 **함수**예요. 고1에서 배운 함수 $f(n)$을 $a_n$으로 쓴 거예요.",
        },
      ],
    },
    {
      id: "common-difference",
      title: "같은 수를 계속 더하면: 공차",
      blocks: [
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "첫째항이 2인 계단이에요. **보라 블록 하나의 크기**(공차)를 바꿔서, 다섯째 막대 $a_5$의 높이가 **14**가 되게 해 보세요.",
            widget: "H2SeqStairPairer",
            params: { a: 2, d: 1, n: 5, lock: ["a", "n"] },
            goal: (s) => {
              const t = stair(s);
              return !!t && t.a === 2 && t.n === 5 && t.last === 14;
            },
            hints: ["다섯째 막대에는 주황 2 위에 보라 블록이 몇 개 얹혀 있나요?", "보라 블록 4개가 모여 $14 - 2 = 12$가 되어야 해요."],
            explain: "다섯째 막대는 주황 2 위에 보라 블록이 **4개** 얹혀 있어요. $2 + 4d = 14$이니 $d = 3$이에요. 수열은 $2, 5, 8, 11, 14$예요.",
          },
        },
        {
          type: "text",
          md: "블록을 얹을 때마다 막대가 보라 블록 하나만큼 높아져요. 그래서 **이웃한 두 항의 차가 늘 같아요.** 이렇게 첫째항부터 차례로 일정한 수를 더해 만든 수열을 **등차수열**이라 하고, 더하는 그 일정한 수(보라 블록)를 **공차**라고 해요. 공차는 보통 $d$로 써요.",
        },
        {
          type: "math",
          tex: "a_{n+1} - a_n = d",
        },
        {
          type: "callout",
          tone: "warn",
          md: "공차는 음수일 수도 있어요. 위 계단에서 공차를 $-2$로 바꿔 보세요. 블록을 얹는 대신 **빨간 점선** 블록만큼 **깎여 내려가요**: $2, 0, -2, -4, \\dots$. 차는 항상 '뒤의 항 − 앞의 항'으로 구해요. $0 - 2 = -2$예요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "**등차수열** = 같은 수 $d$를 계속 더해 가는 수열. 이웃한 두 항의 차가 늘 공차 $d$예요.",
        },
      ],
    },
    {
      id: "general-term",
      title: "제n항 바로 구하기: 일반항",
      blocks: [
        {
          type: "widget",
          widget: "H2SeqStairPairer",
          params: { a: 3, d: 2, n: 6 },
          caption: "막대마다 보라 블록이 몇 개인지 세어 보세요. 막대의 번호와 보라 블록의 개수는 어떤 관계인가요?",
        },
        {
          type: "text",
          md: `첫째 막대에는 보라 블록이 0개, 둘째 막대에는 1개, 셋째 막대에는 2개예요. **$n$번째 막대에는 보라 블록이 $n - 1$개** 얹혀 있어요. 그래서 높이는 주황 $a$에 보라 $d$를 $(n-1)$개 더한 것이에요.

이렇게 $a_n$을 $n$의 식으로 나타낸 것을 **일반항**이라고 해요.`,
        },
        {
          type: "math",
          tex: "a_n = a + (n-1)d",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "첫째항이 5, 공차가 4인 등차수열의 제20항을 구해 보세요.",
            answer: 81,
            hints: ["20번째 막대에는 보라 블록이 몇 개 얹혀 있나요?"],
            explain: "20번째 막대에는 보라 블록이 $20 - 1 = 19$개예요. $a_{20} = 5 + 19 \\times 4 = 81$이에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "$a_{20} = 5 + 20 \\times 4$로 쓰기 쉬워요. 첫째 막대에는 보라 블록이 **하나도 없으니**, 더하는 횟수는 번호보다 하나 적은 $n - 1$번이에요. 나무 5그루 사이의 간격이 4개인 것과 같아요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "첫째항 $a$, 공차 $d$인 등차수열의 일반항: $a_n = a + (n-1)d$. 주황 하나 + 보라 $(n-1)$개예요.",
        },
      ],
    },
    {
      id: "gauss-pair",
      title: "거꾸로 하나 더 쌓으면: 합",
      blocks: [
        {
          type: "widget",
          widget: "H2SeqStairPairer",
          params: { a: 2, d: 3, n: 5, pairControl: true, showSum: true, lock: ["a"] },
          caption: "'거꾸로 하나 더 쌓기'를 켜 보세요. 같은 계단을 뒤집어 얹으면 기둥들의 높이가 어떻게 되나요? 공차나 개수를 바꿔도 그런가요?",
        },
        {
          type: "anim",
          anim: "H2ArithStairFlip",
          caption: "도입의 계단 $2, 5, \\dots, 29$를 거꾸로 하나 더 쌓아 얹어요. 기둥의 높이를 지켜보세요.",
        },
        {
          type: "check",
          key: "gauss-pair.3",
          question: {
            kind: "numeric",
            prompt: "$1 + 2 + 3 + \\cdots + 100$을 구해 보세요.",
            answer: 5050,
            hints: ["첫째항 1, 끝항 100, 항은 몇 개인가요?", "뒤집어 얹은 기둥 하나의 높이는 $1 + 100$이에요."],
            explain: "기둥 100개가 모두 $1 + 100 = 101$이니 두 계단의 합은 $100 \\times 101 = 10100$이에요. 반으로 나누면 $5050$이에요.",
          },
        },
        {
          type: "text",
          md: `다시 그림의 계단이에요. 회색 점선 계단은 원래 계단을 **거꾸로 뒤집은 것**이에요. 원래 계단은 오른쪽으로 갈수록 보라 블록 하나씩 높아지고, 뒤집은 계단은 하나씩 낮아져요. 그래서 둘을 합친 기둥은 **모두 같은 높이** $a_1 + a_n$이 돼요.

기둥이 $n$개이니 두 계단의 블록은 $n(a_1 + a_n)$개예요. 계단이 두 개이니 반으로 나누면 원래 계단의 블록 수예요. 첫째항부터 제$n$항까지의 합을 $S_n$이라고 써요.`,
        },
        {
          type: "math",
          tex: "S_n = \\frac{n(a_1 + a_n)}{2}",
        },
        {
          type: "callout",
          tone: "history",
          md: "독일의 수학자 가우스(1777~1855)가 어린 시절, 1부터 100까지 더하라는 문제를 받고 곧바로 5050이라고 답했다는 이야기가 전해져요. 앞과 뒤를 짝지으면 $1 + 100$, $2 + 99$, …처럼 합이 모두 101이라는 것을 알아챘다고 해요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "첫째항부터 제$n$항까지의 합을 $S_n$이라 해요. 첫째항 $a$, 끝항 $l$이면 $S_n = \\dfrac{n(a + l)}{2}$. 기둥 높이 × 기둥 수 ÷ 2예요.",
        },
      ],
    },
    {
      id: "sum-formula",
      title: "끝항을 모를 때: 첫째항과 공차로 합 구하기",
      blocks: [
        {
          type: "widget",
          widget: "H2SeqStairPairer",
          params: { a: 3, d: 2, n: 6, pairControl: true, pair: true, showSum: true },
          caption: "기둥 하나의 높이 $a_1 + a_n$을 주황과 보라 블록으로 세어 보세요. 주황 몇 개, 보라 몇 개인가요?",
        },
        {
          type: "text",
          md: `끝항 $a_n$을 모르면 블록으로 세요. 기둥 하나에는 **주황 $a$가 2개**, **보라 $d$가 $(n-1)$개** 있어요. 그래서 기둥 높이는 $2a + (n-1)d$예요.

일반항으로 확인해도 같아요: $a_1 + a_n = a + \\{a + (n-1)d\\}$.`,
        },
        {
          type: "math",
          tex: "S_n = \\frac{n\\{2a + (n-1)d\\}}{2}",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "첫째항이 3, 공차가 2인 등차수열의 첫째항부터 제10항까지의 합을 구해 보세요.",
            answer: 120,
            hints: ["기둥 하나의 높이는 $2 \\times 3 + 9 \\times 2$예요. 기둥은 몇 개인가요?"],
            explain: "$S_{10} = \\dfrac{10\\{2 \\times 3 + 9 \\times 2\\}}{2} = \\dfrac{10 \\times 24}{2} = 120$이에요. 끝항이 $a_{10} = 3 + 9 \\times 2 = 21$이니 $\\dfrac{10(3 + 21)}{2} = 120$으로 구해도 같아요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "끝항 $l$을 알면 $S_n = \\dfrac{n(a + l)}{2}$, 공차 $d$를 알면 $S_n = \\dfrac{n\\{2a + (n-1)d\\}}{2}$. 둘은 같은 그림(뒤집어 얹은 직사각형)이에요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-n-minus-one",
      question: "왜 공차를 n번이 아니라 n − 1번 더해요?",
      answer: [
        {
          type: "text",
          md: "첫째항에는 아직 아무것도 더하지 않았기 때문이에요. 첫째 막대는 주황 블록뿐이고, 둘째 막대부터 보라 블록이 하나씩 붙어요. 그래서 $n$번째 막대의 보라 블록은 $n - 1$개예요.",
        },
      ],
      children: [
        {
          id: "why-gaps",
          question: "항이 n개인데 '더하기'는 왜 하나 적어요?",
          answer: [
            {
              type: "text",
              md: "'더하기'는 항과 항 **사이**에서 일어나요. 일렬로 선 나무 5그루 사이의 간격은 4개인 것처럼, 항 $n$개 사이의 간격은 $n - 1$개예요. 간격 하나를 지날 때마다 $d$가 한 번 더해져요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-function",
      question: "수열이 왜 함수예요? 그냥 수를 늘어놓은 거잖아요?",
      answer: [
        {
          type: "text",
          md: "늘어놓은 수마다 '몇째'라는 번호가 붙어 있어요. 번호 $n$을 넣으면 항 $a_n$이 하나로 정해지니, 자연수 전체의 집합에서 수로 가는 함수예요. $a_n$은 $f(n)$을 다르게 쓴 이름이에요.",
        },
      ],
      children: [
        {
          id: "why-line-dots",
          question: "그럼 등차수열의 그래프는 어떻게 생겼어요?",
          answer: [
            {
              type: "text",
              md: "$a_n = a + (n-1)d = dn + (a - d)$는 $n$에 대한 일차식이에요. 그래서 점 $(n, a_n)$들은 기울기가 공차 $d$인 **직선 위에** 띄엄띄엄 찍혀요. $n$이 자연수뿐이라 선이 아니라 점이에요. 막대 계단의 꼭대기를 이으면 곧은 비탈이 되는 것도 그 때문이에요.",
            },
          ],
          leadsTo: "m2-linear-function-graph",
        },
      ],
      leadsTo: "h1-function",
    },
    {
      id: "why-flip",
      question: "왜 거꾸로 뒤집어 얹으면 기둥 높이가 다 같아져요?",
      answer: [
        {
          type: "text",
          md: "오른쪽으로 한 칸 갈 때마다 원래 계단은 보라 블록 하나만큼 **높아지고**, 뒤집은 계단은 하나만큼 **낮아져요**. 늘어난 만큼 줄어드니 둘을 합친 높이는 변하지 않아요. 맨 왼쪽 기둥이 $a_1 + a_n$이니 모든 기둥이 $a_1 + a_n$이에요.",
        },
      ],
      children: [
        {
          id: "why-plus-minus",
          question: "한쪽이 d만큼 커지고 다른 쪽이 d만큼 작아지면 왜 합이 그대로예요?",
          answer: [
            {
              type: "text",
              md: "$(x + d) + (y - d) = x + y + d - d = x + y$이기 때문이에요. 더한 $d$와 뺀 $d$가 서로 지워져요. 시소의 한쪽에 올린 만큼 다른 쪽에서 내리면 전체 무게는 그대로인 것과 같아요.",
            },
          ],
          leadsTo: "m1-linear-expression",
        },
        {
          id: "why-odd-count",
          question: "항이 홀수 개면 짝이 하나 남지 않아요?",
          answer: [
            {
              type: "text",
              md: "그래서 짝을 짓는 대신 **계단을 통째로 하나 더** 얹었어요. 그러면 항이 몇 개든 기둥이 $n$개 생기고, 마지막에 2로 나누면 돼요. 예를 들어 $2 + 5 + 8 = \\dfrac{3 \\times (2 + 8)}{2} = 15$로 맞아요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-negative-d",
      question: "공차가 음수면 어떻게 돼요?",
      answer: [
        {
          type: "text",
          md: "같은 수만큼 계속 **줄어드는** 수열이 돼요. 첫째항 10, 공차 $-3$이면 $10, 7, 4, 1, -2, \\dots$예요. 일반항 $a_n = a + (n-1)d$와 합의 공식은 그대로 써요. $d$ 자리에 음수를 넣기만 하면 돼요.",
        },
      ],
      children: [
        {
          id: "why-sum-shrinks",
          question: "항이 음수가 되면 합은 어떻게 돼요?",
          answer: [
            {
              type: "text",
              md: "음수인 항을 더하면 합이 줄어들어요. 그래서 줄어드는 등차수열의 합은 양수인 항을 다 더했을 때 가장 커요. $10 + 7 + 4 + 1 = 22$이고, 여기에 $-2$를 더하면 $20$으로 줄어요.",
            },
          ],
          leadsTo: "m1-integer-add-sub",
        },
      ],
    },
    {
      id: "why-learn",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "일정하게 늘거나 주는 것은 모두 등차수열이에요. 공연장 좌석이 앞줄부터 한 줄에 2석씩 늘어나거나, 저금을 매달 같은 금액씩 늘리거나, 거리에 따라 같은 금액씩 오르는 요금이 그래요. 몇째 것이 얼마인지(일반항), 모두 얼마인지(합)를 한 번에 구할 수 있어요.",
        },
      ],
      children: [
        {
          id: "why-savings",
          question: "1월에 1만 원, 다음 달부터 1만 원씩 더 저금하면 1년 동안 모두 얼마예요?",
          answer: [
            {
              type: "text",
              md: "1, 2, 3, …, 12(만 원)는 첫째항 1, 끝항 12인 등차수열이에요. 합은 $\\dfrac{12 \\times (1 + 12)}{2} = 78$이니 모두 78만 원이에요.",
            },
          ],
        },
      ],
    },
  ],

  challenges: [
    {
      id: "tenth-term",
      title: "열 번째 막대",
      level: 1,
      question: {
        kind: "numeric",
        // 도입·마무리의 계단(2, 5, 8, … → 29)과 다른 수열
        prompt: "등차수열 $1, 5, 9, 13, \\dots$의 제10항을 구해 보세요.",
        answer: 37,
        hints: ["공차는 이웃한 두 항의 차예요. 10번째 막대에는 보라 블록이 몇 개인가요?"],
        explain: "첫째항 1, 공차 4예요. 10번째 막대에는 보라 블록이 9개이니 $a_{10} = 1 + 9 \\times 4 = 37$이에요.",
      },
    },
    {
      id: "going-down",
      title: "내려가는 계단",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "첫째항이 20, 공차가 $-3$인 등차수열의 제6항을 구해 보세요.",
        answer: 5,
        hints: ["6번째 막대에서는 3씩 몇 번 깎여 내려가나요?"],
        explain: "6번째 막대는 20에서 3을 5번 빼요. $a_6 = 20 + 5 \\times (-3) = 5$예요.",
      },
    },
    {
      id: "sum-hundred",
      title: "합이 100인 계단",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "막대 8개짜리 계단의 블록이 **모두 100개**가 되도록 첫째항과 공차를 정해 보세요. '거꾸로 하나 더 쌓기'로 기둥 높이를 확인하면 쉬워요.",
        widget: "H2SeqStairPairer",
        params: { a: 1, d: 1, n: 8, lock: ["n"], pairControl: true, showSum: true },
        goal: (s) => {
          const t = stair(s);
          return !!t && t.n === 8 && t.sum === 100;
        },
        hints: ["기둥 8개를 뒤집어 얹으면 두 계단의 합은 200이에요. 기둥 하나의 높이는 얼마여야 하나요?", "기둥 높이 $a_1 + a_8 = 2a + 7d$가 25가 되면 돼요. 예를 들어 $d = 1$이면 $a$는?"],
        explain: "$S_8 = \\dfrac{8(a_1 + a_8)}{2} = 4(2a + 7d) = 100$이니 $2a + 7d = 25$예요. $(a, d) = (9, 1)$, $(2, 3)$, $(-5, 5)$ 모두 돼요.",
      },
    },
    {
      id: "two-terms",
      title: "두 막대로 찾기",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "제3항이 7, 제7항이 19인 등차수열의 제10항을 구해 보세요.",
        answer: 28,
        hints: ["제3항에서 제7항까지 보라 블록이 몇 개 더 얹히나요?", "4개의 보라 블록이 $19 - 7 = 12$예요."],
        explain: "$a_7 - a_3 = 4d = 12$이니 $d = 3$이에요. $a_{10} = a_7 + 3d = 19 + 9 = 28$이에요. (첫째항은 $a_3 - 2d = 1$이에요.)",
      },
    },
    {
      id: "max-sum",
      title: "합이 가장 클 때",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "첫째항이 50, 공차가 $-4$인 등차수열 $\\{a_n\\}$의 첫째항부터 제$n$항까지의 합을 $S_n$이라 해요. $S_n$의 **최댓값**을 구해 보세요.",
        answer: 338,
        hints: ["음수인 항을 더하면 합이 줄어들어요. 항이 양수인 동안만 더하면 돼요.", "$a_n = 50 - 4(n-1) > 0$인 가장 큰 $n$을 찾아요."],
        explain: "$a_n = 54 - 4n$이에요. $a_{13} = 2 > 0$, $a_{14} = -2 < 0$이니 제13항까지 더할 때 가장 커요. $S_{13} = \\dfrac{13(50 + 2)}{2} = 338$이에요.",
      },
    },
    {
      id: "remainder-one",
      title: "3으로 나누면 1이 남는 수",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "100 이하의 자연수 중에서 3으로 나누면 나머지가 1인 수를 모두 더하면 얼마일까요?",
        answer: 1717,
        hints: ["그런 수를 작은 것부터 늘어놓으면 $1, 4, 7, \\dots$로 공차가 3인 등차수열이에요.", "가장 큰 것은 100이에요. $1 + 3(n-1) = 100$에서 항의 개수를 구해요."],
        explain: "$1, 4, 7, \\dots, 100$은 첫째항 1, 공차 3인 등차수열이에요. $1 + 3(n-1) = 100$에서 $n = 34$예요. 합은 $\\dfrac{34 \\times (1 + 100)}{2} = 1717$이에요.",
      },
    },
  ],

  outro: [
    {
      scene: "home",
      actors: [{ who: "harin", mood: "surprised" }, { who: "junho", mood: "happy", pose: "point" }],
      lines: [
        { who: "harin", text: "첫째 칸엔 얹은 게 없으니까 $2 + 9 \\times 3 = 29$개였어." },
        { who: "junho", text: "두 배를 하면 처음 2개가 두 번, 3개는 8번뿐이었네." },
      ],
    },
    {
      scene: "home",
      actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "harin", mood: "happy" }],
      lines: [
        { who: "doyun", text: "뒤집어 얹으면 기둥\u00a010개가 모두 31. 310의 반, 155개야." },
        { who: "harin", text: "10칸을 하나씩 안 더해도 되는구나!" },
      ],
    },
  ],

  summary: {
    picture: { anim: "H2ArithStairFlip" },
    tex: "\\begin{gathered} a_n = a + (n-1)d \\\\ S_n = \\frac{n(a_1 + a_n)}{2} \\end{gathered}",
    line: "제$n$항은 첫째항에 공차를 $n - 1$번 더한 값, 합은 거꾸로 짝지어 반으로 나눠요.",
  },
};

export default lesson;
