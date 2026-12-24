/**
 * 중복순열과 같은 것이 있는 순열 — 고2 확률과 통계, 경우의 수.
 * 그림 비유(레슨 내내 같다):
 * - 중복순열 = 번호 자물쇠. 칸(다이얼)마다 숫자가 통째로 다시 들어 있어서 가짓수가 줄지 않는다.
 * - 같은 것이 있는 순열 = 글자 카드. 같은 글자 카드는 서로 바꿔도 같은 낱말이라, 이름표를 붙였다 떼는 만큼 나눈다.
 * 색: 칸마다 색(첫째 분홍, 둘째 파랑, 셋째 초록 …), 글자 종류마다 색(A 파랑, B 분홍, N 초록 …).
 * 위젯: H2ProbDialLock, H2ProbLetterShuffle(새로 만듦)
 */
import type { Lesson } from "@/content/types";
import type { H2ProbDialLockState } from "@/widgets/H2ProbDialLock";
import type { H2ProbLetterShuffleState } from "@/widgets/H2ProbLetterShuffle";

const lock = (s: unknown): H2ProbDialLockState | null =>
  s && typeof s === "object" && "code" in s && "foundCount" in s ? (s as H2ProbDialLockState) : null;
const cards = (s: unknown): H2ProbLetterShuffleState | null =>
  s && typeof s === "object" && "words" in s && "labeledTotal" in s ? (s as H2ProbLetterShuffleState) : null;

const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

const lesson: Lesson = {
  conceptId: "h2-repeated-permutation",

  hook: {
    title: "자물쇠 번호는 몇 가지일까요?",
    comic: [
      {
        scene: "street",
        narration: "학교 자전거 거치대에서",
        actors: [{ who: "doyun", mood: "worried" }, { who: "minseo", mood: "neutral" }],
        prop: { item: "bicycle", label: "다이얼 3칸 · 0~9" },
        lines: [
          { who: "doyun", text: "자물쇠 번호를 까먹었어. 세\u00a0칸이고, 칸마다 0부터 9까지야." },
          { who: "minseo", text: "다 돌려 보면 언젠가는 열리겠네." },
        ],
      },
      {
        scene: "street",
        actors: [{ who: "harin", mood: "happy", pose: "point" }, { who: "doyun", mood: "thinking", pose: "think" }],
        lines: [
          { who: "harin", text: "한 칸에 쓴 건 빼야지? $10 \\times 9 \\times 8 = 720$번!" },
          { who: "doyun", text: "내 번호에 같은 숫자가 두 번 들어갔으면 어떡해?" },
        ],
      },
      {
        scene: "street",
        actors: [{ who: "minseo", mood: "thinking", pose: "think" }, { who: "harin", mood: "surprised" }],
        lines: [
          { who: "minseo", text: "그럼 칸마다 몇 가지씩이고, 모두 몇\u00a0번 돌려야 할까?" },
        ],
      },
    ],
    md: "아래 다이얼을 돌려 보세요. **칸 아래의 수**가 칸마다 줄어드는지 보세요.",
    widget: {
      widget: "H2ProbDialLock",
      params: { symbols: DIGITS, r: 3, nControl: false, rControl: false, collect: false },
    },
  },

  steps: [
    {
      id: "dial-all",
      title: "칸마다 가짓수가 줄지 않아요",
      blocks: [
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "숫자 1, 2, 3만 있는 두 칸 자물쇠예요. 만들 수 있는 번호를 **모두** 찾아 기록해 보세요. 다이얼을 돌린 뒤 '이 번호 기록'을 눌러요.",
            widget: "H2ProbDialLock",
            params: { symbols: ["1", "2", "3"], r: 2, nControl: false, rControl: false },
            goal: (s) => {
              const k = lock(s);
              return !!k && k.n === 3 && k.r === 2 && k.repeat && k.foundCount === 9;
            },
            hints: ["첫째 칸을 1로 두고 둘째 칸을 1, 2, 3으로 돌려 가며 기록해요. 11도 번호예요.", "판의 한 줄(첫째 칸이 같은 번호)에 몇 칸이 있나요? 줄은 몇 개인가요?"],
            explain: "첫째 칸 3가지 각각에 대하여 둘째 칸도 **3가지 그대로**예요. 그래서 $3 \\times 3 = 9$가지예요. 판이 가로 3칸, 세로 3줄로 꽉 차요.",
          },
        },
        {
          type: "anim",
          anim: "H2DialNoShrink",
          caption: "첫째 칸을 바꿀 때마다 둘째 칸 다이얼에 숫자가 몇 개 남는지 지켜보세요.",
        },
        {
          type: "check",
          key: "dial-all.see",
          question: {
            kind: "choice",
            prompt: "숫자 1, 2, 3만 있는 자물쇠를 **세 칸**으로 늘리면 번호는 몇 가지일까요?",
            choices: ["$6$", "$9$", "$12$", "$27$"],
            answer: 3,
            hints: ["셋째 칸 다이얼에는 숫자가 몇 개 남아 있나요?", "두 칸짜리 번호 하나하나 뒤에 셋째 칸의 숫자를 붙여 봐요."],
            explain: "셋째 칸에도 1, 2, 3이 그대로 있어요. 두 칸짜리 번호 9개마다 3가지씩이니 $9 \\times 3 = 27$가지예요.",
          },
        },
        {
          type: "text",
          md: "두 칸짜리 기록 판을 다시 보세요. **분홍** 줄(첫째 칸)마다 **파란** 칸(둘째 칸)이 똑같이 3개씩 있어요. 첫째 칸에 1을 썼어도 1은 둘째 칸 다이얼에 그대로 남아 있기 때문이에요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "같은 것을 다시 써도 되면 **칸마다 가짓수가 그대로**예요. 칸마다의 가짓수를 곱하면 돼요: $3 \\times 3 = 9$.",
        },
      ],
    },
    {
      id: "n-pi-r",
      title: "이름 붙이기: 중복순열 nΠr",
      blocks: [
        {
          type: "widget",
          widget: "H2ProbDialLock",
          params: { symbols: ["1", "2", "3", "4", "5"], n: 4, r: 3, repeatControl: true, collect: false },
          caption: "'숫자 수'와 '칸 수'를 바꿔 보세요. 칸 아래의 수는 모두 같은가요? '같은 숫자 다시 쓰기'를 끄면 어떻게 달라지나요?",
        },
        {
          type: "text",
          md: `숫자 4개로 세 칸을 채우면 칸 아래의 수가 **4, 4, 4**라서 $4 \\times 4 \\times 4 = 4^3 = 64$가지예요. 스위치를 끄면(순열) **4, 3, 2**로 줄어 24가지가 돼요.

서로 다른 $n$개에서 **중복을 허락하여** $r$개를 골라 한 줄로 늘어놓는 것을 $n$개에서 $r$개를 택하는 **중복순열**이라 하고, 그 수를 \${}_{n}\\Pi_{r}$로 써요. $\\Pi$는 그리스 글자 '파이'의 대문자예요.`,
        },
        { type: "math", tex: "{}_{n}\\Pi_{r} = \\underbrace{n \\times n \\times \\cdots \\times n}_{r\\text{개}} = n^{r}" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "0부터 9까지의 숫자로 만드는 네 자리 비밀번호(같은 숫자를 여러 번 써도 되고, 0으로 시작해도 돼요)는 몇 가지일까요?",
            answer: 10000,
            unit: "가지",
            hints: ["칸이 4개이고, 칸마다 다이얼 숫자는 몇 개인가요?"],
            explain: "칸마다 10가지 그대로이니 ${}_{10}\\Pi_{4} = 10^4 = 10000$가지예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "**칸이 $r$, 칸마다 고를 수 있는 것이 $n$**이에요. 편지 3통을 우체통 4개 중 하나에 넣는다면, 칸(정할 것)은 편지 3통이고 칸마다 고르는 것은 우체통 4개라서 $4^3 = 64$예요. $3^4$로 바꿔 쓰기 쉬우니 '무엇이 칸인가'부터 정해요.",
        },
      ],
    },
    {
      id: "same-letters",
      title: "같은 글자가 섞여 있으면",
      blocks: [
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "카드 A, A, B를 한 줄로 늘어놓아 만들 수 있는 **서로 다른 낱말**을 모두 찾아보세요. 칸 세 개를 다 채우면 낱말이 모여요.",
            widget: "H2ProbLetterShuffle",
            params: { letters: ["A", "A", "B"], tagControl: false },
            goal: (s) => {
              const c = cards(s);
              return !!c && c.letters === "AAB" && c.wordCount === 3;
            },
            hints: ["B를 어느 칸에 놓을지만 정하면 나머지 칸은 A예요.", "B가 첫째 칸, 둘째 칸, 셋째 칸에 오는 경우를 하나씩 만들어요."],
            explain: "AAB, ABA, BAA의 **3가지**예요. 카드가 모두 달랐다면 $3! = 6$가지였을 텐데, 두 A를 서로 바꿔도 같은 낱말이라 절반이 겹쳐요.",
          },
        },
        {
          type: "anim",
          anim: "H2NameTagMerge",
          caption: "A에 이름표를 붙였다가 떼면 줄들이 어떻게 겹치는지 지켜보세요.",
        },
        {
          type: "check",
          key: "same-letters.see",
          question: {
            kind: "choice",
            prompt: "이번 카드는 A, A, A, B예요. A에 이름표 1, 2, 3을 붙였다가 떼면, 이름표 줄이 몇 개씩 겹쳐 낱말 하나가 될까요?",
            choices: ["$2$개", "$3$개", "$6$개", "$24$개"],
            answer: 2,
            hints: ["B는 그대로 두고 $A_1$, $A_2$, $A_3$끼리만 자리를 바꿔요.", "서로 다른 3개를 한 줄로 세우는 방법은 몇 가지인가요?"],
            explain: "A 세 장끼리 순서를 바꾸는 방법은 $3 \\times 2 \\times 1 = 6$가지예요. 그 6줄은 이름표를 떼면 똑같은 낱말이에요.",
          },
        },
        {
          type: "text",
          md: "A, A, B로 돌아가 볼게요. **파란** A 두 장은 서로 바꿔 놓아도 눈에 보이는 낱말이 그대로예요. 그래서 '모두 다른 카드'라고 생각하고 센 $3! = 6$가지 중에서 같은 낱말이 둘씩 겹쳐요. $6 \\div 2 = 3$이에요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "같은 것끼리 자리를 바꾸는 것은 **새 줄이 아니에요**. 그래서 전부 다르다고 보고 센 수를 겹친 만큼 **나눠요**.",
        },
      ],
    },
    {
      id: "name-tags",
      title: "이름표를 붙였다 떼면: n!을 나누기",
      blocks: [
        {
          type: "widget",
          widget: "H2ProbLetterShuffle",
          params: { letters: ["A", "A", "B", "B"], tags: true },
          caption: "이름표를 붙이면 A₁, A₂, B₁, B₂가 모두 다른 카드예요. 낱말 하나(예: ABAB)를 만드는 이름표 줄은 몇 개인가요? 이름표를 껐다 켜 보세요.",
        },
        {
          type: "text",
          md: `이름표가 있으면 카드 4장이 모두 달라서 $4! = 24$줄이에요. 이름표를 떼면 **파란** A끼리 바꾸는 $2!$가지와 **분홍** B끼리 바꾸는 $2!$가지가 모두 한 낱말이 돼요. 그래서 낱말 하나에 이름표 줄이 $2! \\times 2! = 4$개씩 들어 있어요.

$n$개 중 같은 것이 각각 $p$개, $q$개, …, $r$개씩 있을 때, 이것을 한 줄로 늘어놓는 **같은 것이 있는 순열**의 수는 다음과 같아요(단, $p + q + \\cdots + r = n$).`,
        },
        { type: "math", tex: "\\frac{n!}{p!\\,q!\\,\\cdots\\,r!}" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "BANANA의 여섯 글자를 모두 써서 한 줄로 늘어놓는 방법은 몇 가지일까요?",
            answer: 60,
            unit: "가지",
            hints: ["같은 글자가 몇 개씩 있는지 세어요. A는 3개, N은 2개, B는 1개예요.", "$6!$을 같은 글자끼리 바꾸는 방법의 수로 나눠요."],
            explain: "$\\dfrac{6!}{3!\\,2!\\,1!} = \\dfrac{720}{6 \\times 2} = 60$가지예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "**같은 것이 있는 순열** = 모두 다르다고 보고 센 $n!$ ÷ (같은 것끼리 바꾸는 방법의 수). 같은 것이 한 개뿐인 글자는 $1! = 1$이라 나누어도 그대로예요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-no-shrink",
      question: "왜 중복순열은 칸마다 가짓수가 안 줄어요?",
      answer: [
        {
          type: "text",
          md: "순열에서 줄어든 까닭은 '앉은 사람은 다시 못 앉아서'였어요. 자물쇠는 칸마다 0~9가 따로 새겨져 있어서, 앞 칸에서 7을 썼어도 다음 칸 다이얼에 7이 그대로 있어요. 다시 쓸 수 있으니 줄 것이 없어요.",
        },
      ],
      children: [
        {
          id: "why-r-bigger",
          question: "그럼 칸 수 r이 n보다 커도 돼요?",
          answer: [
            {
              type: "text",
              md: "네. 동전 한 개(앞·뒤 2가지)를 5번 던지는 것은 칸 5개를 2가지로 채우는 것이라 ${}_{2}\\Pi_{5} = 2^5 = 32$가지예요. 순열 ${}_{n}\\mathrm{P}_{r}$은 $r \\le n$이어야 하지만 중복순열은 그런 제한이 없어요.",
            },
          ],
          leadsTo: "h1-permutation",
        },
      ],
    },
    {
      id: "why-divide",
      question: "같은 것이 있으면 왜 빼지 않고 나눠요?",
      answer: [
        {
          type: "text",
          md: "겹치는 것이 '몇 개'가 아니라 '**몇 개씩 묶음으로**' 생기기 때문이에요. 낱말 하나마다 이름표 줄이 똑같이 4개씩 들어 있으니, 24줄을 4개씩 묶으면 묶음이 $24 \\div 4 = 6$개예요. 같은 크기의 묶음을 세는 것은 나눗셈이에요.",
        },
      ],
      children: [
        {
          id: "why-factorial-divide",
          question: "왜 하필 2!로 나눠요?",
          answer: [
            {
              type: "text",
              md: "같은 A 두 장에 이름표를 붙이면 A₁A₂, A₂A₁처럼 두 장끼리 순서를 정하는 방법이 $2!$가지 생겨요. 같은 것이 3장이면 $3! = 6$가지예요. 같은 것들끼리 '한 줄로 서는 방법'이라서 계승이에요.",
            },
          ],
          leadsTo: "h1-permutation",
        },
      ],
    },
    {
      id: "why-which-is-n",
      question: "nΠr에서 무엇이 n이고 무엇이 r인지 헷갈려요.",
      answer: [
        {
          type: "text",
          md: "**칸(하나씩 정해야 하는 것)의 수가 $r$**, **칸마다 고를 수 있는 것의 수가 $n$**이에요. 학생 3명이 각자 동아리 5개 중 하나에 들면, 정할 것은 학생 3명이고 각자 5가지를 고르니 $5^3 = 125$가지예요.",
        },
      ],
      children: [
        {
          id: "why-each-chooses",
          question: "왜 동아리가 아니라 학생이 칸이에요?",
          answer: [
            {
              type: "text",
              md: "학생은 모두 꼭 하나씩 골라야 하지만, 동아리는 아무도 안 들 수도 있고 여럿이 들 수도 있어요. '빠짐없이 하나씩 정해지는 쪽'이 칸이에요. 칸마다 가짓수를 곱하는 것은 곱의 법칙이에요.",
            },
          ],
          leadsTo: "h1-sum-product-rule",
        },
      ],
    },
    {
      id: "why-learn",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "비밀번호와 자동차 번호판의 개수를 정할 때 써요. 컴퓨터는 0과 1 두 가지만 쓰는데, 8칸(1바이트)이면 $2^8 = 256$가지를 나타낼 수 있어요. 유전 정보도 염기 네 가지로 이루어져 있어서, 3개씩 묶으면 $4^3 = 64$가지 조합이 생겨요.",
        },
      ],
      children: [
        {
          id: "why-power",
          question: "곱을 왜 거듭제곱으로 써요?",
          answer: [
            {
              type: "text",
              md: "같은 수를 여러 번 곱하는 것을 짧게 쓴 것이 거듭제곱이에요. $2 \\times 2 \\times \\cdots \\times 2$(8개)를 $2^8$로 쓰면 칸 수 8이 지수에 바로 보여요.",
            },
          ],
          leadsTo: "m2-exponent-laws",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "coin-five",
      title: "동전 다섯 번",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "동전 한 개를 5번 던질 때 앞면·뒷면이 나오는 순서는 모두 몇 가지일까요?",
        answer: 32,
        unit: "가지",
        hints: ["던지는 횟수가 칸이에요. 칸마다 몇 가지가 나올 수 있나요?"],
        explain: "칸 5개마다 앞·뒤 2가지이니 ${}_{2}\\Pi_{5} = 2^5 = 32$가지예요.",
      },
    },
    {
      id: "three-digit-repeat",
      title: "다시 써도 되는 세 자리 수",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "1, 2, 3, 4, 5 중에서 같은 숫자를 여러 번 써도 될 때, 만들 수 있는 세 자리 자연수는 몇 개일까요?",
        answer: 125,
        unit: "개",
        hints: ["백의 자리, 십의 자리, 일의 자리, 칸이 3개예요. 칸마다 숫자는 몇 개인가요?"],
        explain: "칸마다 5가지 그대로이니 ${}_{5}\\Pi_{3} = 5^3 = 125$개예요.",
      },
    },
    {
      id: "aabb-all",
      title: "AABB의 모든 낱말",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "카드 A, A, B, B를 한 줄로 늘어놓아 만들 수 있는 **서로 다른 낱말**을 모두 찾아보세요.",
        widget: "H2ProbLetterShuffle",
        params: { letters: ["A", "A", "B", "B"], tagControl: false },
        goal: (s) => {
          const c = cards(s);
          return !!c && c.letters === "AABB" && c.wordCount === 6;
        },
        hints: ["칸 4개 중 A가 들어갈 두 칸만 정하면 낱말이 정해져요.", "먼저 몇 가지인지 식으로 세어 두고 찾으면 빠진 것을 알기 쉬워요."],
        explain: "$\\dfrac{4!}{2!\\,2!} = 6$가지예요: AABB, ABAB, ABBA, BAAB, BABA, BBAA.",
      },
    },
    {
      id: "grid-path",
      title: "바둑판 지름길",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "가로로 4칸, 세로로 3칸인 바둑판 모양의 길이 있어요. 왼쪽 아래 모퉁이에서 오른쪽 위 모퉁이까지 **가장 짧게** 가는 방법은 몇 가지일까요?",
        answer: 35,
        unit: "가지",
        hints: ["가장 짧게 가려면 오른쪽(→)과 위쪽(↑)으로만 가요. →와 ↑를 각각 몇 번 가나요?", "→ 4개와 ↑ 3개를 한 줄로 늘어놓는 것이 길 하나예요. 같은 것이 있는 순열이에요."],
        explain: "길 하나는 → 4개, ↑ 3개를 늘어놓은 것과 같아요. $\\dfrac{7!}{4!\\,3!} = 35$가지예요.",
      },
    },
    {
      id: "even-with-zero",
      title: "0이 있는 네 자리 짝수",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "0, 1, 2, 3 중에서 같은 숫자를 여러 번 써도 될 때, 만들 수 있는 네 자리 자연수 중 **짝수**는 몇 개일까요?",
        answer: 96,
        unit: "개",
        hints: ["조건이 있는 칸이 두 개예요: 천의 자리(0이 오면 안 돼요)와 일의 자리(짝수).", "중복을 허락하니 두 조건은 서로 상관없어요. 칸마다 가짓수를 따로 세어 곱해요."],
        explain: "천의 자리는 1, 2, 3의 3가지, 백·십의 자리는 4가지씩, 일의 자리는 0, 2의 2가지예요. $3 \\times 4 \\times 4 \\times 2 = 96$개예요.",
      },
    },
    {
      id: "odd-from-cards",
      title: "카드로 만드는 홀수",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "숫자 카드 1, 1, 2, 2, 2, 3을 **모두** 한 번씩 써서 여섯 자리 수를 만들어요. 만들 수 있는 **홀수**는 몇 개일까요?",
        answer: 30,
        unit: "개",
        hints: ["홀수가 되려면 일의 자리에 1이나 3이 와야 해요. 두 경우로 나누어 세요.", "일의 자리에 놓은 카드를 빼고, 남은 다섯 장을 늘어놓는 같은 것이 있는 순열을 세요."],
        explain: "일의 자리가 1이면 남은 1, 2, 2, 2, 3을 늘어놓아 $\\dfrac{5!}{3!} = 20$개, 일의 자리가 3이면 남은 1, 1, 2, 2, 2를 늘어놓아 $\\dfrac{5!}{2!\\,3!} = 10$개예요. 합의 법칙으로 $20 + 10 = 30$개예요.",
      },
    },
  ],

  outro: [
    {
      scene: "street",
      actors: [{ who: "harin", mood: "surprised", pose: "point" }, { who: "minseo", mood: "happy" }],
      lines: [
        { who: "harin", text: "앞 칸에 쓴 숫자가 다음 칸에도 그대로 있었어!" },
        { who: "minseo", text: "칸마다 10가지니까 $10^3 = 1000$번이야." },
      ],
    },
    {
      scene: "street",
      actors: [{ who: "doyun", mood: "worried" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "doyun", text: "천 번이라… 그래도 끝은 있네." },
        { who: "pago", text: "다시 쓸 수 있으면 칸마다 가짓수가 줄지 않아요." },
      ],
    },
  ],

  summary: {
    picture: { anim: "H2DialNoShrink" },
    tex: "\\begin{gathered} {}_{n}\\Pi_{r} = n^{r} \\\\ \\dfrac{n!}{p!\\,q!\\,\\cdots\\,r!} \\;\\; (p + q + \\cdots + r = n) \\end{gathered}",
    line: "다시 쓸 수 있으면 칸마다 $n$가지 그대로 곱하고, 같은 것은 서로 바꾸는 수만큼 나눠요.",
  },
};

export default lesson;
