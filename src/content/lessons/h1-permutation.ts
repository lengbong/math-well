/**
 * 순열 — 고1 공통수학1 경우의 수.
 * 그림 비유(레슨 내내 같다): 자리 채우기 칸. 칸마다 "아직 앉지 않은 것의 수"가 그 칸의 가짓수이고,
 * 칸을 다 채우는 방법의 수는 그 가짓수들의 곱이다. 칸마다 색이 있고(첫째 분홍, 둘째 파랑, 셋째 초록 …),
 * 수식의 곱하는 수도 같은 색으로 보인다.
 * 단계: 모든 줄 찾기(3!) → nPr → 끝까지 채우기(n!) → n!로 nPr 쓰기 → 이웃하는 것은 묶기.
 * 위젯: PermutationSeatFiller(새로 만듦)
 */
import type { Lesson } from "@/content/types";
import type { PermutationSeatState } from "@/widgets/PermutationSeatFiller";

const seat = (s: unknown): PermutationSeatState | null =>
  s && typeof s === "object" && "seats" in s && "found" in s && "factors" in s ? (s as PermutationSeatState) : null;

const FIVE = ["지민", "서준", "하윤", "도윤", "수아"];

const lesson: Lesson = {
  conceptId: "h1-permutation",

  hook: {
    title: "회장, 부회장, 서기를 뽑아요",
    comic: [
      {
        scene: "classroom",
        narration: "반장 선거 날",
        actors: [{ who: "minseo", mood: "neutral", pose: "point" }, { who: "junho", mood: "happy" }],
        prop: { item: "paper", label: "후보 5명 · 회장 · 부회장 · 서기" },
        lines: [{ who: "minseo", text: "후보가 다섯 명이야. 1등은 회장, 2등은 부회장, 3등은 서기래." }],
      },
      {
        scene: "classroom",
        actors: [{ who: "doyun", mood: "proud", pose: "point" }, { who: "minseo", mood: "thinking", pose: "think" }],
        lines: [
          { who: "doyun", text: "자리가 3개고 후보가 5명이니까 $5 \\times 3 = 15$가지네!" },
          { who: "minseo", text: "회장 한 명을 정해 놓고 적어 봐도 꽤 많던데?" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "junho", mood: "thinking", pose: "think" }, { who: "doyun", mood: "thinking" }],
        lines: [{ who: "junho", text: "잠깐, 회장을 뽑고 나면 부회장은 몇 명 중에서 뽑는 거야?" }],
      },
    ],
    md: "아래 칸에 사람을 차례로 앉혀 보세요. **칸 아래의 수**가 칸마다 어떻게 달라지는지 눈여겨보세요.",
    widget: {
      widget: "PermutationSeatFiller",
      params: { items: FIVE, r: 3, nControl: false, rControl: false, seatNames: ["회장", "부회장", "서기"], collect: false },
    },
  },

  steps: [
    {
      id: "all-lines",
      title: "세 사람이 한 줄로 서는 모든 방법",
      blocks: [
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "지민, 서준, 하윤 세 사람이 한 줄로 서는 방법을 **모두** 찾아보세요. 칸을 다 채우면 그 줄이 저절로 모여요. '칸 비우기'로 비우고 다시 채워요.",
            widget: "PermutationSeatFiller",
            params: { items: ["지민", "서준", "하윤"], r: 3, nControl: false, rControl: false },
            goal: (s) => {
              const p = seat(s);
              return !!p && p.n === 3 && p.r === 3 && p.foundCount === 6;
            },
            hints: ["첫째 칸에 지민을 앉히고 나머지를 바꿔 가며 다 찾은 다음, 첫째 칸을 서준으로 바꿔요.", "첫째 칸 한 사람마다 줄이 몇 개씩 나오나요?"],
            explain: "첫째 칸에 올 수 있는 사람이 3명, 그 각각에 대하여 둘째 칸은 남은 2명, 셋째 칸은 남은 1명이에요. 그래서 $3 \\times 2 \\times 1 = 6$가지예요. 첫째 칸을 기준으로 2줄씩 3묶음이 나와요.",
          },
        },
        {
          type: "anim",
          anim: "H1PermSeatTree",
          caption: "첫째 칸부터 차례로 채우며 갈래가 몇 개씩 뻗는지 지켜보세요.",
        },
        {
          type: "check",
          key: "all-lines.see",
          question: {
            kind: "choice",
            prompt: "이번에는 **네 사람**이 한 줄로 서요. 그림처럼 갈래를 뻗으면, 첫째 칸부터 넷째 칸까지 갈래는 몇 개씩일까요?",
            choices: ["4, 4, 4, 4", "4, 3, 2, 1", "4, 2, 1, 1", "3, 2, 1, 0"],
            answer: 1,
            hints: ["이미 줄에 선 사람은 다음 칸에 다시 설 수 없어요.", "한 칸을 채울 때마다 남은 사람이 몇 명인지 세어 보세요."],
            explain: "첫째 칸은 4명 누구나, 둘째 칸은 남은 3명, 셋째 칸은 남은 2명, 넷째 칸은 남은 1명이에요. 그래서 4, 3, 2, 1갈래예요.",
          },
        },
        {
          type: "text",
          md: "세 사람의 줄로 돌아가 칸 아래의 수를 보세요. 첫째 칸(분홍)은 **3가지**, 둘째 칸(파랑)은 한 명이 이미 앉았으니 **2가지**, 셋째 칸(초록)은 **1가지**예요. 앞 칸에서 누구를 골랐든 다음 칸의 가짓수는 똑같아요. 그래서 곱의 법칙을 쓸 수 있어요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "칸을 하나씩 채울 때마다 **고를 수 있는 것이 하나씩 줄어요**. 칸마다의 가짓수를 곱하면 늘어놓는 방법의 수예요: $3 \\times 2 \\times 1 = 6$.",
        },
      ],
    },
    {
      id: "npr",
      title: "n개 중 r개를 늘어놓기: 순열",
      blocks: [
        {
          type: "widget",
          widget: "PermutationSeatFiller",
          params: { items: FIVE, r: 3, collect: false },
          caption: "'전체'와 '칸 수'를 바꿔 보세요. 칸 아래의 수는 어떻게 줄어드나요? 마지막 칸의 수는 무엇과 같나요?",
        },
        {
          type: "text",
          md: `5명 중 3명을 뽑아 칸 3개에 앉히면 칸 아래의 수는 **5, 4, 3**이에요. 그래서 $5 \\times 4 \\times 3 = 60$가지예요.

이렇게 서로 다른 $n$개에서 $r$개를 골라 **순서 있게 한 줄로 늘어놓는 것**을 $n$개에서 $r$개를 택하는 **순열**이라고 해요. 그 수를 기호 \${}_{n}\\mathrm{P}_{r}$로 써요. P는 순열을 뜻하는 영어 Permutation의 첫 글자예요.`,
        },
        {
          type: "math",
          tex: "{}_{5}\\mathrm{P}_{3} = 5 \\times 4 \\times 3 = 60",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "7명 중에서 반장 1명과 부반장 1명을 뽑는 방법의 수 ${}_{7}\\mathrm{P}_{2}$를 구해 보세요.",
            answer: 42,
            unit: "가지",
            hints: ["반장 칸(첫째 칸)과 부반장 칸(둘째 칸), 칸이 2개예요."],
            explain: "반장 칸에 7가지, 그 각각에 대하여 부반장 칸에 남은 6가지이니 ${}_{7}\\mathrm{P}_{2} = 7 \\times 6 = 42$가지예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "순열의 수",
          md: "${}_{n}\\mathrm{P}_{r} = n(n-1)(n-2) \\times \\cdots \\times (n-r+1)$\n$n$부터 하나씩 줄여 가며 **칸 수인 $r$개**를 곱해요. 마지막 칸의 수가 $n - r + 1$이에요.",
        },
        {
          type: "callout",
          tone: "warn",
          md: "${}_{5}\\mathrm{P}_{3}$을 $5 \\times 3$이나 $5 \\times 4 \\times 3 \\times 2 \\times 1$로 쓰기 쉬워요. 곱하는 수의 **개수는 칸 수 $r$**이에요. 칸이 3개면 3개만 곱해요.",
        },
      ],
    },
    {
      id: "factorial",
      title: "끝까지 채우면: n의 계승 n!",
      blocks: [
        {
          type: "widget",
          widget: "PermutationSeatFiller",
          params: { items: FIVE, r: 5, nControl: false, collect: false, factorial: true },
          caption: "칸을 5개 모두 쓰면 마지막 칸은 1가지예요. 아래의 줄 그은 수가 없어지는 것을 보세요. '칸 수'를 줄이면 어떻게 되나요?",
        },
        {
          type: "text",
          md: "$n$개를 **모두** 한 줄로 늘어놓으면 $n$부터 1까지 다 곱해요. 이것을 $n$의 **계승**이라 하고 $n!$로 써요(읽을 때는 'n 팩토리얼'). 다섯 사람이 한 줄로 서는 방법은 $5! = 5 \\times 4 \\times 3 \\times 2 \\times 1 = 120$가지예요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "서로 다른 책 4권을 책꽂이에 한 줄로 꽂는 방법은 몇 가지일까요?",
            answer: 24,
            unit: "가지",
            hints: ["칸이 4개, 책도 4권이에요. 마지막 칸은 1가지예요."],
            explain: "$4! = 4 \\times 3 \\times 2 \\times 1 = 24$가지예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "${}_{n}\\mathrm{P}_{n} = n! = n \\times (n-1) \\times \\cdots \\times 2 \\times 1$\n계승은 아주 빨리 커져요: $3! = 6$, $5! = 120$, $10! = 3628800$.",
        },
      ],
    },
    {
      id: "npr-by-factorial",
      title: "n!로 순열의 수 쓰기",
      blocks: [
        {
          type: "widget",
          widget: "PermutationSeatFiller",
          params: { items: ["지민", "서준", "하윤", "도윤", "수아", "민서"], n: 6, r: 2, collect: false, factorial: true },
          caption: "6명 중 2명만 앉히면 6!에서 앞의 2개만 쓰고 뒤의 4개는 줄이 그어져요. 줄 그은 부분은 무엇의 계승인가요?",
        },
        {
          type: "text",
          md: "$6!$에서 칸에 쓰는 앞의 두 수 $6 \\times 5$만 남기려면, 줄 그은 $4 \\times 3 \\times 2 \\times 1 = 4!$로 나누면 돼요. 줄 그은 개수는 칸에 앉지 못한 $6 - 2 = 4$명이에요.",
        },
        {
          type: "math",
          tex: "{}_{6}\\mathrm{P}_{2} = \\frac{6!}{4!} = 30",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "${}_{8}\\mathrm{P}_{3}$과 같은 것을 골라 보세요.",
            choices: ["$\\dfrac{8!}{3!}$", "$\\dfrac{8!}{5!}$", "$8 \\times 3$", "$3!$"],
            answer: 1,
            hints: ["${}_{8}\\mathrm{P}_{3} = 8 \\times 7 \\times 6$이에요. $8!$에서 어떤 부분을 지워야 할까요?"],
            explain: "$8! = 8 \\times 7 \\times 6 \\times (5 \\times 4 \\times 3 \\times 2 \\times 1)$이에요. 괄호 부분이 $5!$이니 $\\dfrac{8!}{5!} = 8 \\times 7 \\times 6 = 336$이에요. 나누는 쪽은 칸에 앉지 못한 $8 - 3 = 5$개의 계승이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "${}_{n}\\mathrm{P}_{r} = \\dfrac{n!}{(n-r)!}$ (단, $0 \\le r \\le n$)\n이 식이 $r = n$일 때도 맞으려면 $0! = 1$이어야 해요. 그래서 $0! = 1$, ${}_{n}\\mathrm{P}_{0} = 1$로 약속해요.",
        },
      ],
    },
    {
      id: "glue",
      title: "이웃해야 하면 묶어서 한 칸에",
      blocks: [
        {
          type: "widget",
          widget: "PermutationSeatFiller",
          params: { items: ["지민서준", "하윤", "도윤"], r: 3, nControl: false, rControl: false },
          caption: "지민과 서준이 꼭 붙어 서야 해요. 두 사람을 끈으로 묶어 한 덩어리 **지민서준**으로 보면 칸이 3개예요. 줄을 모두 찾아보세요.",
        },
        {
          type: "text",
          md: `묶음 하나와 두 사람, 모두 3개를 늘어놓으니 $3! = 6$가지예요. 그런데 묶음 안에서도 '지민·서준'과 '서준·지민'의 **2가지 순서**가 있어요.

그래서 실제 줄은 $3! \\times 2! = 6 \\times 2 = 12$가지예요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "남학생 2명과 여학생 3명이 한 줄로 설 때, **남학생 2명이 이웃하여** 서는 방법은 몇 가지일까요?",
            answer: 48,
            unit: "가지",
            hints: ["남학생 2명을 한 묶음으로 보면 늘어놓을 것은 몇 개인가요?", "묶음 안에서 두 남학생이 자리를 바꾸는 것도 세어요."],
            explain: "남학생 묶음 1개와 여학생 3명, 모두 4개를 늘어놓는 방법은 $4! = 24$가지예요. 묶음 안의 순서가 $2! = 2$가지이니 $24 \\times 2 = 48$가지예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "**이웃하는 것은 묶어서 하나로** 보고 늘어놓은 다음, 묶음 안의 순서를 곱해요. 조건이 있는 자리(맨 앞, 양 끝 등)가 있으면 **그 칸부터 먼저** 채워요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-one-less",
      question: "왜 칸마다 가짓수가 하나씩 줄어요?",
      answer: [
        {
          type: "text",
          md: "한 사람은 한 자리에만 설 수 있어서, 이미 앉은 사람은 다음 칸에 다시 올 수 없기 때문이에요. 위젯에서 앉은 사람의 이름에 줄이 그어지는 것이 그 뜻이에요.",
        },
      ],
      children: [
        {
          id: "why-multiply-not-add",
          question: "그런데 칸마다의 수를 왜 더하지 않고 곱해요?",
          answer: [
            {
              type: "text",
              md: "첫째 칸에서 **누구를 골랐든 그 각각에 대하여** 둘째 칸의 가짓수가 똑같기 때문이에요. 첫째 칸 3가지 각각에서 둘째 칸이 2갈래씩 갈라지니, 수형도의 가지 끝이 $3 \\times 2$개예요. 곱의 법칙이에요.",
            },
          ],
          leadsTo: "h1-sum-product-rule",
        },
      ],
    },
    {
      id: "why-zero-factorial",
      question: "0!은 왜 1이에요? 0을 곱하니까 0 아니에요?",
      answer: [
        {
          type: "text",
          md: "$0!$은 0을 곱한다는 뜻이 아니라 **아무것도 곱하지 않는다**는 뜻이에요. ${}_{n}\\mathrm{P}_{n} = \\dfrac{n!}{(n-n)!} = \\dfrac{n!}{0!}$이 $n!$과 같으려면 $0! = 1$이어야 해요. 그래서 이렇게 약속해요.",
        },
      ],
      children: [
        {
          id: "why-empty-product",
          question: "아무것도 안 곱한 것이 왜 1이에요?",
          answer: [
            {
              type: "text",
              md: "1은 곱해도 **그대로인 수**라서, 곱셈의 '출발점'이에요. 아무것도 곱하지 않았으면 출발점 1에 그대로 있는 거예요. 고2에서 배울 '$2^0 = 1$'도 같은 생각에서 나와요. 늘어놓을 것이 없을 때 '아무것도 안 늘어놓는' 방법도 딱 1가지예요.",
            },
          ],
          leadsTo: "m2-exponent-laws",
        },
      ],
    },
    {
      id: "why-order-matters",
      question: "순서가 중요한지 아닌지 어떻게 알아요?",
      answer: [
        {
          type: "text",
          md: "두 사람의 자리를 **바꿔 보세요**. '회장 지민, 부회장 서준'과 '회장 서준, 부회장 지민'은 다른 결과예요. 바꿨을 때 결과가 달라지면 순서가 중요한 것이라 순열로 세요. '대표 2명'처럼 바꿔도 같으면 다음에 배울 조합이에요.",
        },
      ],
      children: [
        {
          id: "why-named-seats",
          question: "같은 두 사람을 뽑았는데 왜 결과가 달라요?",
          answer: [
            {
              type: "text",
              md: "칸마다 **이름(역할)**이 붙어 있기 때문이에요. 회장 칸과 부회장 칸은 서로 다른 칸이라, 누가 어느 칸에 앉았는지까지가 결과예요. 한 줄로 서는 것도 '맨 앞', '둘째'처럼 자리가 구별돼요.",
            },
          ],
          leadsTo: "m2-counting",
        },
      ],
    },
    {
      id: "why-learn",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "순위를 정하거나(1등·2등·3등), 이어달리기 순서를 짜거나, 발표 순서를 정할 때 써요. 서로 다른 숫자 4개로 만드는 비밀번호는 $10 \\times 9 \\times 8 \\times 7 = 5040$가지예요. 경우가 많아 다 그려 볼 수 없을 때 칸 그림 하나로 셀 수 있어요.",
        },
      ],
      children: [
        {
          id: "why-repeat-digits",
          question: "같은 숫자를 다시 써도 되는 비밀번호는요?",
          answer: [
            {
              type: "text",
              md: "그러면 칸마다 가짓수가 줄지 않아요. 네 칸 모두 10가지라서 $10 \\times 10 \\times 10 \\times 10 = 10000$가지예요. 이렇게 같은 것을 다시 쓸 수 있는 순열은 나중에 '중복순열'로 배워요.",
            },
          ],
          leadsTo: "h1-sum-product-rule",
        },
      ],
    },
    {
      id: "why-glue",
      question: "이웃해야 하는 사람들은 왜 묶어서 세요?",
      answer: [
        {
          type: "text",
          md: "붙어 있어야 하는 사람들을 따로따로 늘어놓으면 떨어진 줄까지 세게 돼요. 끈으로 묶어 **한 덩어리**로 만들면 그 덩어리는 늘 붙어 있으니, 덩어리를 칸 하나에 앉혀 세면 조건에 맞는 줄만 세져요.",
        },
      ],
      children: [
        {
          id: "why-glue-inside",
          question: "묶음 안의 순서는 왜 또 곱해요?",
          answer: [
            {
              type: "text",
              md: "'지민·서준'과 '서준·지민'은 둘 다 붙어 있지만 **서로 다른 줄**이에요. 묶음을 앉히는 방법 각각에 대하여 묶음 안의 순서가 2가지씩 있으니, 곱의 법칙으로 곱해요.",
            },
          ],
          leadsTo: "h1-sum-product-rule",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "relay-order",
      title: "이어달리기 순서",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "4명이 이어달리기를 해요. 달리는 순서를 정하는 방법은 몇 가지일까요?",
        answer: 24,
        unit: "가지",
        hints: ["칸 4개에 4명을 모두 앉히는 거예요."],
        explain: "첫째 주자 4가지, 둘째 3가지, 셋째 2가지, 넷째 1가지이니 $4! = 24$가지예요.",
      },
    },
    {
      id: "president-vice",
      title: "회장과 부회장",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "6명의 동아리 회원 중에서 회장 1명과 부회장 1명을 뽑는 방법의 수 ${}_{6}\\mathrm{P}_{2}$를 구해 보세요.",
        answer: 30,
        unit: "가지",
        hints: ["회장 칸과 부회장 칸, 칸이 2개예요. 회장 칸은 몇 가지인가요?"],
        explain: "회장 칸 6가지, 그 각각에 대하여 부회장 칸 5가지이니 ${}_{6}\\mathrm{P}_{2} = 6 \\times 5 = 30$가지예요.",
      },
    },
    {
      id: "find-all-twelve",
      title: "열두 가지를 모두 찾아라",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "4명 중에서 회장과 부회장을 뽑는 방법을 **모두** 찾아보세요. 칸을 채울 때마다 결과가 모여요.",
        widget: "PermutationSeatFiller",
        params: { items: ["지민", "서준", "하윤", "도윤"], r: 2, nControl: false, rControl: false, seatNames: ["회장", "부회장"] },
        goal: (s) => {
          const p = seat(s);
          return !!p && p.n === 4 && p.r === 2 && p.foundCount === 12;
        },
        hints: ["회장을 한 사람으로 정해 두고 부회장을 바꿔 가며 다 찾아요.", "회장 한 사람마다 부회장은 몇 가지인가요? 그것이 몇 묶음 있나요?"],
        explain: "회장 4가지 각각에 대하여 부회장 3가지이니 ${}_{4}\\mathrm{P}_{2} = 4 \\times 3 = 12$가지예요. 회장을 기준으로 3개씩 4묶음이 모여요.",
      },
    },
    {
      id: "even-three-digit",
      title: "세 자리 짝수",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "1, 2, 3, 4, 5가 하나씩 적힌 카드 5장 중 3장을 뽑아 한 줄로 놓아 세 자리 수를 만들어요. 만들 수 있는 **짝수**는 몇 개일까요?",
        answer: 24,
        unit: "개",
        hints: ["짝수인지는 일의 자리가 정해요. 조건이 있는 칸부터 먼저 채워요.", "일의 자리에 올 수 있는 카드는 2, 4예요. 그다음 백의 자리, 십의 자리는 남은 카드에서 골라요."],
        explain: "일의 자리를 먼저 채우면 2 또는 4의 2가지예요. 남은 4장에서 백의 자리 4가지, 십의 자리 3가지를 고르니 $2 \\times 4 \\times 3 = 24$개예요.",
      },
    },
    {
      id: "odd-with-zero",
      title: "0이 낀 세 자리 홀수",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "0, 1, 2, 3, 4, 5가 하나씩 적힌 카드 6장 중 서로 다른 3장으로 세 자리 수를 만들어요. 만들 수 있는 **홀수**는 몇 개일까요?",
        answer: 48,
        unit: "개",
        hints: ["일의 자리(홀수)와 백의 자리(0은 안 됨)에 조건이 있어요. 어느 칸부터 채울까요?", "일의 자리를 먼저 정하면, 백의 자리에는 0과 일의 자리에 쓴 카드를 뺀 카드만 올 수 있어요."],
        explain: "일의 자리는 1, 3, 5의 3가지예요. 백의 자리에는 0과 일의 자리 카드를 뺀 4가지가 와요. 십의 자리에는 남은 4장(0 포함) 중 하나가 와요. $3 \\times 4 \\times 4 = 48$개예요.",
      },
    },
    {
      id: "girls-apart",
      title: "떨어져 서기",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "남학생 3명과 여학생 2명이 한 줄로 설 때, **여학생끼리 이웃하지 않도록** 서는 방법은 몇 가지일까요?",
        answer: 72,
        unit: "가지",
        hints: ["전체에서 여학생끼리 이웃하는 경우를 빼 볼 수 있어요.", "또는 남학생 3명을 먼저 세우고, 그 사이와 양 끝의 4자리 중 2자리에 여학생을 세워요."],
        explain: "전체 $5! = 120$가지에서 여학생끼리 이웃하는 경우(묶어서 $4! \\times 2! = 48$가지)를 빼면 $120 - 48 = 72$가지예요. 다른 방법: 남학생을 먼저 $3! = 6$가지로 세우면 사이와 양 끝에 자리가 4개 생기고, 그중 2자리에 여학생을 순서 있게 세우는 방법이 ${}_{4}\\mathrm{P}_{2} = 12$가지예요. $6 \\times 12 = 72$가지로 같아요.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [{ who: "doyun", mood: "surprised", pose: "think" }, { who: "minseo", mood: "happy" }],
      lines: [
        { who: "doyun", text: "부회장은 남은 4명, 서기는 남은 3명 중에서였구나." },
        { who: "minseo", text: "그래서\n$5 \\times 4 \\times 3 = 60$가지야." },
      ],
    },
    {
      scene: "classroom",
      actors: [{ who: "junho", mood: "happy", pose: "cheer" }],
      lines: [{ who: "junho", text: "칸 하나 채울 때마다 고를 사람이 하나씩 줄어드네!" }],
    },
  ],
  summary: {
    picture: { anim: "H1PermSeatTree" },
    tex: "\\begin{gathered} {}_{n}\\mathrm{P}_{r} = n(n-1)\\cdots(n-r+1) \\\\ = \\dfrac{n!}{(n-r)!} \\;\\; (0 \\le r \\le n) \\end{gathered}",
    line: "칸을 하나 채울 때마다 고를 수 있는 것이 하나씩 줄어, 칸 수만큼 곱해요.",
  },
};

export default lesson;
