/**
 * 순열 — 공통수학1 경우의 수.
 * 곱의 법칙에서 "가지가 하나씩 줄어드는" 경우를 nPr로 정리한다: 순열의 뜻과 nPr → 계승과 0! → 이웃하는 것·이웃하지 않는 것 → 자리에 조건이 있을 때.
 * 위젯: CaseTreeBuilder의 "한 묶음에서 차례로 뽑기" 모드(기존 위젯 재사용)
 */
import type { Lesson } from "@/content/types";
import type { CaseTreeState } from "@/widgets/CaseTreeBuilder";

const tree = (s: unknown): CaseTreeState | null =>
  s && typeof s === "object" && "leaves" in s && "counts" in s ? (s as CaseTreeState) : null;

const CLUB = ["가", "나", "다", "라", "마", "바"];
const ROLES = ["회장", "부회장", "총무"];

const lesson: Lesson = {
  conceptId: "h1-permutation",

  hook: {
    title: "회장과 부회장을 뽑는 방법",
    md: `동아리 회원 가, 나, 다, 라 네 명 중에서 회장 1명과 부회장 1명을 뽑아요. '가 회장, 나 부회장'과 '나 회장, 가 부회장'은 **다른 결과**예요.

회장을 뽑고 나면 부회장 후보는 몇 명이 남을까요? 아래에서 단계를 펼쳐 가지 끝이 몇 개인지 세어 보세요.`,
    widget: {
      widget: "CaseTreeBuilder",
      params: { pool: CLUB, poolSize: 4, picks: 2, pickNames: ROLES, depth: 0 },
    },
  },

  steps: [
    {
      id: "meaning",
      title: "순열: 뽑아서 한 줄로 늘어놓기",
      blocks: [
        {
          type: "text",
          md: "서로 다른 $n$개에서 $r$개($0 < r \\le n$)를 택하여 **일렬로 나열하는 것**을 $n$개에서 $r$개를 택하는 **순열**이라 하고, 그 수를 기호로 ${}_n\\mathrm{P}_r$와 같이 나타내요.\n\n전체 개수와 뽑는 개수를 바꿔 가며 단계마다 가지가 몇 개씩 달리는지 보세요.",
        },
        {
          type: "widget",
          widget: "CaseTreeBuilder",
          params: { pool: CLUB, poolSize: 4, picks: 2, pickNames: ROLES, editable: true, depthControl: false },
          caption: "첫 단계의 가지는 몇 개인가요? 단계가 하나 넘어갈 때마다 가지 수는 어떻게 달라지나요?",
        },
        {
          type: "callout",
          tone: "idea",
          title: "순열의 수",
          md: "첫째 자리에 올 수 있는 것은 $n$가지, 둘째 자리는 남은 $n - 1$가지, 셋째 자리는 $n - 2$가지, …예요. 곱의 법칙으로\n${}_n\\mathrm{P}_r = n(n-1)(n-2) \\cdots (n-r+1)$\n이에요. $n$부터 1씩 줄여 가며 **$r$개**를 곱해요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "전체 개수와 뽑는 개수를 바꿔서 가지 끝이 **정확히 60개**가 되게 해 보세요.",
            widget: "CaseTreeBuilder",
            params: { pool: CLUB, poolSize: 4, picks: 2, pickNames: ROLES, editable: true, depthControl: false },
            goal: (s) => {
              const t = tree(s);
              return !!t && t.leaves === 60;
            },
            hints: ["60을 1씩 줄어드는 수들의 곱으로 나타내 보세요.", "$60 = 5 \\times 4 \\times 3$이에요. 몇 개에서 몇 개를 뽑는 순열인가요?"],
            explain: "$60 = 5 \\times 4 \\times 3$이니 5명 중에서 3명을 뽑아 회장, 부회장, 총무로 세우면 돼요. ${}_5\\mathrm{P}_3 = 60$이에요.",
          },
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "${}_7\\mathrm{P}_3$의 값을 구해 보세요.",
            answer: 210,
            hints: ["7부터 1씩 줄여 가며 3개를 곱해요."],
            explain: "${}_7\\mathrm{P}_3 = 7 \\times 6 \\times 5 = 210$이에요.",
          },
        },
      ],
    },
    {
      id: "factorial",
      title: "계승: 모두 늘어놓기",
      blocks: [
        {
          type: "text",
          md: "서로 다른 $n$개를 **모두** 일렬로 나열하는 순열의 수는 ${}_n\\mathrm{P}_n = n(n-1) \\cdots 2 \\cdot 1$이에요. 1부터 $n$까지의 자연수를 차례로 곱한 이 수를 $n$의 **계승**이라 하고 $n!$로 나타내요.",
        },
        { type: "math", tex: "n! = n(n-1)(n-2) \\cdots 3 \\cdot 2 \\cdot 1" },
        {
          type: "text",
          md: "계승을 쓰면 순열의 수를 한 식으로 쓸 수 있어요. ${}_5\\mathrm{P}_3 = 5 \\times 4 \\times 3$은 $5!$에서 뒤의 $2 \\times 1$을 떼어 낸 것이에요.",
        },
        {
          type: "math",
          tex: "\\begin{gathered} {}_5\\mathrm{P}_3 = \\frac{5 \\cdot 4 \\cdot 3 \\cdot 2 \\cdot 1}{2 \\cdot 1} = \\frac{5!}{2!} \\\\ {}_n\\mathrm{P}_r = \\frac{n!}{(n-r)!} \\end{gathered}",
        },
        {
          type: "callout",
          tone: "idea",
          title: "0! = 1, nP0 = 1",
          md: "위 식에 $r = n$을 넣으면 ${}_n\\mathrm{P}_n = \\dfrac{n!}{0!}$이에요. 이것이 $n!$과 같아지도록 $0! = 1$로 **약속**해요. 같은 식에 $r = 0$을 넣으면 $\\dfrac{n!}{n!} = 1$이니 ${}_n\\mathrm{P}_0 = 1$로 약속해요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$\\dfrac{6!}{4!}$의 값을 구해 보세요.",
            answer: 30,
            hints: ["$6! = 6 \\times 5 \\times 4!$이에요. 다 곱하기 전에 약분해요."],
            explain: "$\\dfrac{6!}{4!} = 6 \\times 5 = 30$이에요. ${}_6\\mathrm{P}_2$와 같아요.",
          },
        },
        {
          type: "callout",
          tone: "history",
          md: "느낌표로 계승을 나타내는 표기는 1808년에 프랑스의 수학자 크리스티앙 크랑이 쓰기 시작했어요. ${}_n\\mathrm{P}_r$의 P는 순열을 뜻하는 영어 permutation의 첫 글자예요.",
        },
      ],
    },
    {
      id: "adjacent",
      title: "이웃하게, 이웃하지 않게",
      blocks: [
        {
          type: "text",
          md: "남학생 3명과 여학생 2명이 한 줄로 서요. **여학생끼리 이웃하게** 서는 방법을 세어 볼게요.\n\n여학생 2명을 끈으로 묶어 **한 사람처럼** 생각해요. 그러면 4명을 세우는 셈이니 $4!$가지예요. 그 각각에 대하여 묶음 안의 두 사람이 자리를 바꾸는 방법이 $2!$가지예요.",
        },
        { type: "math", tex: "4! \\times 2! = 24 \\times 2 = 48" },
        {
          type: "text",
          md: "이번에는 **여학생끼리 이웃하지 않게** 서요. 먼저 남학생 3명을 세워요($3!$가지). 남학생 사이사이와 양 끝에 빈자리가 4곳 생겨요. 이 4곳 중 2곳에 여학생을 세우면 돼요(${}_4\\mathrm{P}_2$가지).",
        },
        { type: "math", tex: "3! \\times {}_4\\mathrm{P}_2 = 6 \\times 12 = 72" },
        {
          type: "callout",
          tone: "idea",
          md: "**이웃하는 것**은 한 묶음으로 보고, 묶음 안의 순서를 따로 곱해요. **이웃하지 않는 것**은 나머지를 먼저 세운 뒤 그 사이사이와 양 끝에 끼워 넣어요. 위 두 답을 더하면 $48 + 72 = 120 = 5!$이라 빠짐없이 센 것도 확인돼요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "a, b, c, d, e의 다섯 문자를 일렬로 나열할 때, **a와 b가 이웃하는** 경우의 수를 구해 보세요.",
            answer: 48,
            unit: "가지",
            hints: ["a와 b를 한 묶음으로 보면 늘어놓을 것은 몇 개인가요?", "묶음 안에서 ab와 ba는 다른 경우예요."],
            explain: "a, b를 한 묶음으로 보면 4개를 나열하는 것이니 $4! = 24$가지예요. 그 각각에 대하여 묶음 안의 순서가 $2! = 2$가지이니 $24 \\times 2 = 48$가지예요.",
          },
        },
      ],
    },
    {
      id: "restricted",
      title: "자리에 조건이 있을 때",
      blocks: [
        {
          type: "text",
          md: "0, 1, 2, 3이 적힌 카드 4장 중에서 3장을 뽑아 세 자리 자연수를 만들어요. 백의 자리에는 **0이 올 수 없어요**. 조건이 붙은 자리부터 먼저 정해요.",
        },
        {
          type: "widget",
          widget: "CaseTreeBuilder",
          params: {
            pool: ["0", "1", "2", "3", "4", "5"],
            poolSize: 4,
            picks: 3,
            pickNames: ["백의 자리", "십의 자리", "일의 자리"],
            firstExclude: ["0"],
            editable: true,
            depthControl: false,
          },
          caption: "백의 자리의 가지는 몇 개인가요? 십의 자리의 가지는 왜 다시 3개인가요?",
        },
        {
          type: "callout",
          tone: "idea",
          md: "백의 자리는 0을 뺀 3가지예요. 나머지 두 자리는 남은 카드 3장(0 포함) 중 2장을 나열하는 순열이니 ${}_3\\mathrm{P}_2 = 6$가지예요. 그래서 $3 \\times 6 = 18$개예요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "0, 1, 2, 3, 4가 적힌 카드 5장 중에서 서로 다른 3장을 뽑아 만들 수 있는 세 자리 자연수 가운데 **짝수**는 모두 몇 개일까요?",
            answer: 30,
            unit: "개",
            hints: ["일의 자리가 0인 경우와 2 또는 4인 경우로 나누어요. 0을 이미 썼는지에 따라 백의 자리의 가짓수가 달라지기 때문이에요.", "일의 자리가 2이면 백의 자리에는 0과 2를 뺀 3가지가 올 수 있어요."],
            explain: "일의 자리가 0이면 나머지 두 자리는 ${}_4\\mathrm{P}_2 = 12$가지예요. 일의 자리가 2 또는 4(2가지)이면 백의 자리는 0과 그 수를 뺀 3가지, 십의 자리는 남은 3가지이니 $2 \\times 3 \\times 3 = 18$가지예요. 합의 법칙으로 $12 + 18 = 30$개예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "조건이 붙은 자리를 나중에 정하면 앞에서 무엇을 썼는지에 따라 가짓수가 달라져 곱의 법칙을 바로 쓸 수 없어요. **조건이 까다로운 자리부터** 정하고, 그래도 가짓수가 갈리면 경우를 나누어요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-zero-factorial",
      question: "왜 0! = 1이에요? 아무것도 안 곱했는데요.",
      answer: [
        {
          type: "text",
          md: "$0!$은 '0까지 곱한다'는 뜻으로는 정할 수 없어서 **약속**으로 정해요. $n! = n \\times (n-1)!$이라는 규칙을 $n = 1$에서도 지키려면 $1! = 1 \\times 0!$이어야 하니 $0! = 1$이 알맞아요. 이렇게 정하면 ${}_n\\mathrm{P}_r = \\dfrac{n!}{(n-r)!}$이 $r = n$일 때도 그대로 맞아요.",
        },
      ],
      children: [
        {
          id: "why-zero-pick",
          question: "nP0 = 1은 무슨 뜻이에요? 하나도 안 뽑는데 1가지예요?",
          answer: [
            {
              type: "text",
              md: "'아무것도 뽑지 않고 아무것도 늘어놓지 않는다'는 방법이 꼭 **한 가지** 있다고 보는 거예요. 0가지라고 하면 '그렇게 할 방법이 없다'는 뜻이 되는데, 아무것도 안 하는 것은 언제나 할 수 있어요. 공식과도 맞아요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-r-factors",
      question: "nPr은 왜 n부터 r개를 곱해요?",
      answer: [
        {
          type: "text",
          md: "자리가 $r$개이고, 자리마다 올 수 있는 것의 수를 곱하기 때문이에요. 첫째 자리 $n$가지, 그 각각에 대하여 둘째 자리 $n - 1$가지, …로 자리 하나에 수 하나씩, 모두 $r$개를 곱해요.",
        },
      ],
      children: [
        {
          id: "why-last-factor",
          question: "마지막에 곱하는 수는 왜 n − r + 1이에요?",
          answer: [
            {
              type: "text",
              md: "$r$번째 자리를 채울 때는 앞에서 이미 $r - 1$개를 썼어요. 남은 것은 $n - (r - 1) = n - r + 1$개예요. ${}_7\\mathrm{P}_3$이면 셋째 자리에 $7 - 2 = 5$가지가 와서 $7 \\times 6 \\times 5$예요.",
            },
          ],
          leadsTo: "h1-sum-product-rule",
        },
      ],
    },
    {
      id: "why-bundle-inside",
      question: "이웃하는 것을 묶었는데 왜 또 묶음 안의 순서를 곱해요?",
      answer: [
        {
          type: "text",
          md: "묶음을 한 사람처럼 세울 때는 묶음이 **어디에 서는지**만 정했어요. 묶음 안에서 누가 왼쪽에 서는지는 아직 정하지 않았어요. 묶음의 자리 각각에 대하여 안쪽 순서가 따로 있으니 곱의 법칙으로 곱해요.",
        },
      ],
      children: [
        {
          id: "why-gap-method",
          question: "이웃하지 않게 세울 때는 왜 전체에서 이웃하는 경우를 빼지 않고 끼워 넣어요?",
          answer: [
            {
              type: "text",
              md: "두 명일 때는 빼도 돼요($120 - 48 = 72$). 하지만 세 명 이상이 '어느 둘도 이웃하지 않게' 서야 하면 '이웃하는 경우'가 여러 갈래로 겹쳐서 빼기가 복잡해져요. 사이사이에 끼워 넣는 방법은 몇 명이어도 똑같이 쓸 수 있어요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-order-matters",
      question: "순열에서는 왜 순서가 다르면 다른 경우로 세요?",
      answer: [
        {
          type: "text",
          md: "자리마다 **뜻이 다르기** 때문이에요. 회장과 부회장, 백의 자리와 일의 자리, 첫 번째 주자와 두 번째 주자는 서로 바꾸면 다른 결과가 돼요. 자리에 구별이 없어서 순서를 바꿔도 같은 결과라면 순열이 아니라 다음에 배울 조합으로 세어요.",
        },
      ],
      children: [
        {
          id: "why-tree-shrinks",
          question: "한 번 뽑은 것은 왜 다시 못 써요?",
          answer: [
            {
              type: "text",
              md: "순열은 **서로 다른** 것을 나열하는 것이라서 그래요. 한 사람이 회장과 부회장을 함께 맡을 수 없고, 카드 한 장을 두 자리에 놓을 수 없어요. 그래서 수형도의 가지가 단계마다 하나씩 줄어요.",
            },
          ],
          leadsTo: "m2-counting",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "six-p-two",
      title: "기호 읽기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "${}_6\\mathrm{P}_2$의 값을 구해 보세요.",
        answer: 30,
        hints: ["6부터 2개를 곱해요."],
        explain: "${}_6\\mathrm{P}_2 = 6 \\times 5 = 30$이에요.",
      },
    },
    {
      id: "five-in-line",
      title: "다섯 명 줄 세우기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "5명을 한 줄로 세우는 경우의 수를 구해 보세요.",
        answer: 120,
        unit: "가지",
        hints: ["5명을 모두 나열하니 $5!$이에요."],
        explain: "$5! = 5 \\times 4 \\times 3 \\times 2 \\times 1 = 120$가지예요.",
      },
    },
    {
      id: "find-n",
      title: "n 찾기",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "${}_n\\mathrm{P}_2 = 56$을 만족시키는 자연수 $n$의 값을 구해 보세요.",
        answer: 8,
        hints: ["${}_n\\mathrm{P}_2 = n(n-1)$이에요.", "이웃한 두 자연수의 곱이 56이에요."],
        explain: "$n(n-1) = 56 = 8 \\times 7$이니 $n = 8$이에요. 이차방정식 $n^2 - n - 56 = 0$을 풀어 $(n-8)(n+7) = 0$에서 자연수인 $n = 8$을 골라도 돼요.",
      },
    },
    {
      id: "three-digit-48",
      title: "마흔여덟 개의 세 자리 수",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "0부터 차례로 수가 적힌 카드에서 서로 다른 카드를 뽑아 자연수를 만들어요. 카드의 수와 뽑는 개수를 바꿔서 만들 수 있는 자연수가 **정확히 48개**가 되게 해 보세요.",
        widget: "CaseTreeBuilder",
        params: {
          pool: ["0", "1", "2", "3", "4", "5"],
          poolSize: 4,
          picks: 2,
          pickNames: ["첫째 자리", "둘째 자리", "셋째 자리"],
          firstExclude: ["0"],
          editable: true,
          depthControl: false,
          unit: "개",
        },
        goal: (s) => {
          const t = tree(s);
          return !!t && t.leaves === 48;
        },
        hints: ["첫째 자리에는 0이 올 수 없어요. 카드가 $n$장이면 첫째 자리는 $n - 1$가지예요.", "둘째 자리에는 0을 쓸 수 있어서 다시 $n - 1$가지예요. $48 = 4 \\times 4 \\times 3$이에요."],
        explain: "카드 5장(0, 1, 2, 3, 4)에서 3장을 뽑으면 첫째 자리 4가지, 둘째 자리 4가지, 셋째 자리 3가지예요. $4 \\times 4 \\times 3 = 48$개예요.",
      },
    },
    {
      id: "alternate",
      title: "번갈아 서기",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "남학생 3명과 여학생 3명이 한 줄로 설 때, 남학생과 여학생이 **번갈아** 서는 경우의 수를 구해 보세요.",
        answer: 72,
        unit: "가지",
        hints: ["맨 앞이 남학생인 경우와 여학생인 경우로 나누어요.", "맨 앞이 남학생이면 남학생은 1, 3, 5번째 자리에, 여학생은 2, 4, 6번째 자리에 서요."],
        explain: "맨 앞이 남학생이면 남학생을 세우는 방법 $3!$가지, 그 각각에 대하여 여학생을 세우는 방법 $3!$가지로 $6 \\times 6 = 36$가지예요. 맨 앞이 여학생인 경우도 36가지이니 $36 + 36 = 72$가지예요.",
      },
    },
    {
      id: "one-between",
      title: "사이에 한 명",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "a, b, c, d, e의 다섯 문자를 일렬로 나열할 때, **a와 b 사이에 문자가 꼭 한 개** 있는 경우의 수를 구해 보세요.",
        answer: 36,
        unit: "가지",
        hints: ["사이에 들어갈 문자를 먼저 골라요. 그러면 'a, □, b'가 한 묶음이 돼요.", "묶음 안에서 a와 b는 자리를 바꿀 수 있어요. 묶음과 나머지 두 문자를 나열해요."],
        explain: "사이에 올 문자는 c, d, e의 3가지, a와 b가 자리를 바꾸는 방법은 2가지예요. 세 문자를 한 묶음으로 보면 나머지 2개와 함께 3개를 나열하니 $3! = 6$가지예요. $3 \\times 2 \\times 6 = 36$가지예요.",
      },
    },
  ],
};

export default lesson;
