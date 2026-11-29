/**
 * 조합 — 공통수학1 경우의 수.
 * 순열을 모두 펼쳐 놓고 순서만 다른 것끼리 묶으면 한 묶음에 r!개씩: nCr = nPr ÷ r!.
 * 순서만 다른 것끼리 묶기 → nCr의 식 → 뽑는 것과 남기는 것(nCr = nC(n−r)) → 순열일까 조합일까.
 * 위젯: OrderBundleGrouper(새 위젯)
 */
import type { Lesson } from "@/content/types";
import type { OrderBundleGrouperState } from "@/widgets/OrderBundleGrouper";

const bundle = (s: unknown): OrderBundleGrouperState | null =>
  s && typeof s === "object" && "bundleSize" in s && "allBundled" in s ? (s as OrderBundleGrouperState) : null;

const lesson: Lesson = {
  conceptId: "h1-combination",

  hook: {
    title: "청소 당번 두 명",
    md: `A, B, C, D 네 명 중에서 회장 1명과 부회장 1명을 뽑는 방법은 ${"$"}{}_4\\mathrm{P}_2 = 12$가지였어요. 이번에는 자격이 같은 **청소 당번 2명**을 뽑아요. 'A와 B'를 뽑으나 'B와 A'를 뽑으나 같은 당번이에요.

아래에는 순서를 따져 늘어놓은 12가지가 모두 있어요. 하나를 누르면 **순서만 다른 것**이 함께 묶여요. 묶음은 모두 몇 개가 될까요?`,
    widget: { widget: "OrderBundleGrouper", params: { n: 4, r: 2, lock: true, bundleAll: false } },
  },

  steps: [
    {
      id: "bundle",
      title: "순서만 다른 것끼리 묶기",
      blocks: [
        {
          type: "text",
          md: "이번에는 A, B, C, D에서 **3개**를 뽑아요. 순서를 따져 늘어놓으면 ${}_4\\mathrm{P}_3 = 24$가지예요. 순서를 따지지 않으면 ABC, ACB, BAC, BCA, CAB, CBA는 모두 같은 것이에요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "늘어놓은 24개를 **모두** 묶어 보세요. 한 묶음에 몇 개씩 들어가고, 묶음은 몇 개가 되나요?",
            widget: "OrderBundleGrouper",
            params: { n: 4, r: 3, lock: true, bundleAll: false },
            goal: (s) => {
              const b = bundle(s);
              return !!b && b.n === 4 && b.r === 3 && b.allBundled;
            },
            hints: ["남아 있는 것 중 아무거나 하나를 누르면 그것과 순서만 다른 것들이 함께 내려가요.", "남은 것이 0개가 될 때까지 계속 눌러요."],
            explain: "한 묶음에는 3개를 일렬로 나열하는 방법의 수인 $3! = 6$개씩 들어가요. 24개를 6개씩 묶으니 묶음은 $24 \\div 6 = 4$개예요. 묶음 하나가 '순서 없이 3개를 뽑는 경우' 하나예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "조합",
          md: "서로 다른 $n$개에서 **순서를 생각하지 않고** $r$개($0 < r \\le n$)를 택하는 것을 $n$개에서 $r$개를 택하는 **조합**이라 하고, 그 수를 기호로 ${}_n\\mathrm{C}_r$와 같이 나타내요.\n조합 하나마다 $r!$가지 순서가 있으니 ${}_n\\mathrm{C}_r \\times r! = {}_n\\mathrm{P}_r$이에요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "서로 다른 5개에서 2개를 뽑아 늘어놓은 것은 ${}_5\\mathrm{P}_2 = 20$가지예요. 순서만 다른 것끼리 묶으면 묶음은 몇 개일까요?",
            answer: 10,
            unit: "개",
            hints: ["한 묶음에는 2개를 나열하는 방법의 수만큼 들어가요."],
            explain: "한 묶음에 $2! = 2$개씩 들어가니 $20 \\div 2 = 10$개예요. ${}_5\\mathrm{C}_2 = 10$이에요.",
          },
        },
      ],
    },
    {
      id: "formula",
      title: "조합의 수 구하기",
      blocks: [
        {
          type: "text",
          md: "묶어서 알아낸 것을 식으로 써요. 순열의 수를 한 묶음의 크기 $r!$로 나누면 조합의 수예요.",
        },
        {
          type: "math",
          tex: "{}_n\\mathrm{C}_r = \\frac{{}_n\\mathrm{P}_r}{r!} = \\frac{n!}{r!\\,(n-r)!}",
        },
        {
          type: "widget",
          widget: "OrderBundleGrouper",
          params: { n: 5, r: 3, maxN: 6 },
          caption: "전체와 뽑는 개수를 바꿔 가며 '늘어놓은 것 ÷ 한 묶음 = 묶음'이 늘 맞는지 확인해 보세요. 전체 4개에서 4개를 모두 뽑으면 묶음은 몇 개인가요?",
        },
        {
          type: "callout",
          tone: "idea",
          md: "계산할 때는 위에는 $n$부터 $r$개를 곱하고, 아래에는 $r$부터 1까지 곱해요.\n${}_7\\mathrm{C}_3 = \\dfrac{7 \\times 6 \\times 5}{3 \\times 2 \\times 1} = 35$\n또 $0! = 1$이므로 ${}_n\\mathrm{C}_n = 1$이고, 식이 $r = 0$일 때도 맞도록 ${}_n\\mathrm{C}_0 = 1$로 약속해요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "${}_8\\mathrm{C}_3$의 값을 구해 보세요.",
            answer: 56,
            hints: ["위에는 8부터 3개, 아래에는 $3!$이에요.", "곱하기 전에 약분하면 쉬워요."],
            explain: "${}_8\\mathrm{C}_3 = \\dfrac{8 \\times 7 \\times 6}{3 \\times 2 \\times 1} = 56$이에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "${}_n\\mathrm{C}_r$를 구할 때 $r!$로 나누는 것을 잊고 ${}_n\\mathrm{P}_r$를 그대로 답하는 실수가 많아요. 뽑힌 것들의 **자리를 바꿔도 같은 결과인지** 먼저 물어보세요.",
        },
      ],
    },
    {
      id: "symmetry",
      title: "뽑는 것과 남기는 것",
      blocks: [
        {
          type: "text",
          md: "5명 중 2명을 뽑을 때와 3명을 뽑을 때의 묶음의 수를 견주어 보세요. 뽑는 개수만 2와 3으로 바꿔 가며 모두 묶어 봐요.",
        },
        {
          type: "widget",
          widget: "OrderBundleGrouper",
          params: { n: 5, r: 2, lock: ["n"] },
          caption: "뽑는 개수가 2일 때와 3일 때, 늘어놓은 것의 수는 다른데 묶음의 수는 어떤가요?",
        },
        {
          type: "callout",
          tone: "idea",
          md: "5명 중 대표 2명을 뽑으면 **남는 3명**도 함께 정해져요. 2명을 뽑는 방법 하나에 3명을 남기는 방법 하나가 짝지어지니 두 수가 같아요.\n${}_n\\mathrm{C}_r = {}_n\\mathrm{C}_{n-r}$",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "${}_{10}\\mathrm{C}_8$의 값을 구해 보세요.",
            answer: 45,
            hints: ["10개 중 8개를 뽑는 것은 2개를 남기는 것과 같아요."],
            explain: "${}_{10}\\mathrm{C}_8 = {}_{10}\\mathrm{C}_2 = \\dfrac{10 \\times 9}{2 \\times 1} = 45$예요.",
          },
        },
      ],
    },
    {
      id: "which",
      title: "순열일까, 조합일까",
      blocks: [
        {
          type: "text",
          md: "뽑힌 것들의 **역할이 다르면** 순열, **역할이 같으면** 조합이에요. 회장·부회장은 순열, 대표 2명은 조합이에요. 도형에서도 조합이 자주 나와요. 원 위의 점 6개 중 2개를 이으면 선분이 하나 생기는데, 점 A와 B를 잇는 것과 B와 A를 잇는 것은 같은 선분이에요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "다음 중 **조합**으로 세어야 하는 것은 어느 것일까요?",
            choices: [
              "7명 중에서 반장 1명, 부반장 1명을 뽑는 경우",
              "7명 중에서 이어달리기의 1번, 2번, 3번 주자를 정하는 경우",
              "7명 중에서 악수할 두 사람을 고르는 경우",
              "숫자 카드 7장 중 2장을 뽑아 두 자리 수를 만드는 경우",
            ],
            answer: 2,
            hints: ["뽑힌 사람끼리 자리를 바꿨을 때 결과가 달라지는지 생각해 보세요."],
            explain: "악수는 두 사람의 순서를 바꿔도 같은 악수예요. 그래서 ${}_7\\mathrm{C}_2 = 21$가지로 세어요. 나머지는 자리(역할)가 달라 순열이에요.",
          },
        },
        {
          type: "text",
          md: "두 무리에서 따로 뽑을 때는 조합을 구한 뒤 **곱의 법칙**을 써요. 남학생 4명 중 2명, 여학생 3명 중 1명을 뽑는 방법은 다음과 같아요.",
        },
        { type: "math", tex: "{}_4\\mathrm{C}_2 \\times {}_3\\mathrm{C}_1 = 6 \\times 3 = 18" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "원 위에 서로 다른 점 6개가 있어요. 이 중 세 점을 꼭짓점으로 하는 삼각형은 모두 몇 개일까요?",
            answer: 20,
            unit: "개",
            hints: ["원 위의 세 점은 한 직선 위에 있지 않으니 어느 세 점을 골라도 삼각형이 돼요.", "세 점을 고르는 순서는 상관없어요."],
            explain: "점 6개 중 3개를 순서 없이 고르면 삼각형이 하나씩 정해져요. ${}_6\\mathrm{C}_3 = \\dfrac{6 \\times 5 \\times 4}{3 \\times 2 \\times 1} = 20$개예요.",
          },
        },
        {
          type: "callout",
          tone: "story",
          title: "로또",
          md: "1부터 45까지의 수 중에서 6개를 고르는 로또는 순서를 따지지 않으니 조합이에요. ${}_{45}\\mathrm{C}_6 = 8145060$가지나 돼요. 순서까지 따졌다면 여기에 $6! = 720$을 곱한 수가 돼요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-divide",
      question: "왜 r!로 나눠요?",
      answer: [
        {
          type: "text",
          md: "순열 ${}_n\\mathrm{P}_r$가지 안에는 뽑힌 것은 같고 순서만 다른 것이 여러 번 들어 있어요. 같은 $r$개를 나열하는 방법이 $r!$가지이니, 조합 하나가 순열에서는 **$r!$번** 세어졌어요. 똑같이 $r!$번씩 겹쳐 세었으니 $r!$로 나누면 한 번씩만 센 수가 돼요.",
        },
      ],
      children: [
        {
          id: "why-same-size",
          question: "묶음마다 크기가 정말 다 같아요?",
          answer: [
            {
              type: "text",
              md: "네. 어떤 $r$개를 뽑았든 그것은 **서로 다른 $r$개**이고, 서로 다른 $r$개를 일렬로 나열하는 방법은 무엇을 뽑았는지와 상관없이 늘 $r!$가지예요. 묶음의 크기가 모두 같아야 나눗셈으로 묶음의 수를 구할 수 있어요.",
            },
          ],
          leadsTo: "h1-permutation",
        },
      ],
    },
    {
      id: "why-c-zero",
      question: "nC0은 왜 1이에요?",
      answer: [
        {
          type: "text",
          md: "'하나도 뽑지 않는다'는 방법이 꼭 한 가지라고 보는 거예요. 식 $\\dfrac{n!}{r!\\,(n-r)!}$에 $r = 0$을 넣어도 $\\dfrac{n!}{0!\\,n!} = 1$이 돼요. 또 ${}_n\\mathrm{C}_r = {}_n\\mathrm{C}_{n-r}$에서 ${}_n\\mathrm{C}_0 = {}_n\\mathrm{C}_n = 1$이어야 앞뒤가 맞아요.",
        },
      ],
      children: [
        {
          id: "why-zero-factorial-again",
          question: "여기서도 0! = 1이 쓰이네요. 왜 그렇게 정했죠?",
          answer: [
            {
              type: "text",
              md: "$n! = n \\times (n-1)!$이라는 규칙이 $n = 1$에서도 성립하려면 $0! = 1$이어야 하기 때문이에요. 이렇게 약속해 두면 순열과 조합의 식이 끝의 경우($r = 0$, $r = n$)에서도 따로 손볼 필요 없이 맞아요.",
            },
          ],
          leadsTo: "h1-permutation",
        },
      ],
    },
    {
      id: "why-symmetric",
      question: "nCr과 nC(n−r)은 왜 같아요? 뽑는 개수가 다른데요.",
      answer: [
        {
          type: "text",
          md: "$r$개를 **뽑는 것**과 $n - r$개를 **남기는 것**이 한 번에 일어나기 때문이에요. 뽑을 것을 정하면 남을 것이 저절로 정해지고, 거꾸로도 마찬가지예요. 하나에 하나씩 짝이 지어지니 두 경우의 수가 같아요.",
        },
      ],
      children: [
        {
          id: "why-symmetric-formula",
          question: "식으로도 확인할 수 있어요?",
          answer: [
            {
              type: "text",
              md: "${}_n\\mathrm{C}_{n-r}$는 식에서 $r$ 자리에 $n - r$을 넣은 것이에요. 그러면 분모가 $(n-r)!\\,r!$이 되어 순서만 바뀔 뿐 ${}_n\\mathrm{C}_r$의 분모와 같아요. 그래서 두 값이 같아요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-tell-apart",
      question: "문제를 보고 순열인지 조합인지 어떻게 알아요?",
      answer: [
        {
          type: "text",
          md: "뽑힌 것 가운데 **둘의 자리를 바꿔 보세요**. 결과가 달라지면 순열, 그대로이면 조합이에요. '뽑아서 일렬로 세운다', '회장과 부회장', '자리 수'는 달라지고, '대표 3명', '선분', '악수'는 그대로예요.",
        },
      ],
      children: [
        {
          id: "why-pick-then-line",
          question: "뽑은 다음에 줄을 세우면요?",
          answer: [
            {
              type: "text",
              md: "뽑는 것은 조합, 세우는 것은 순열이니 곱해요. 5명 중 3명을 뽑아 일렬로 세우면 ${}_5\\mathrm{C}_3 \\times 3! = 10 \\times 6 = 60$가지예요. 이것은 처음부터 ${}_5\\mathrm{P}_3 = 60$으로 센 것과 같아요. ${}_n\\mathrm{C}_r \\times r! = {}_n\\mathrm{P}_r$를 거꾸로 읽은 셈이에요.",
            },
          ],
          leadsTo: "h1-sum-product-rule",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "six-c-two",
      title: "기호 읽기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "${}_6\\mathrm{C}_2$의 값을 구해 보세요.",
        answer: 15,
        hints: ["${}_6\\mathrm{P}_2$를 $2!$로 나눠요."],
        explain: "${}_6\\mathrm{C}_2 = \\dfrac{6 \\times 5}{2 \\times 1} = 15$예요.",
      },
    },
    {
      id: "two-reps",
      title: "대표 두 명",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "9명 중에서 대표 2명을 뽑는 경우의 수를 구해 보세요.",
        answer: 36,
        unit: "가지",
        hints: ["대표 두 명은 자격이 같아요."],
        explain: "순서를 생각하지 않으니 ${}_9\\mathrm{C}_2 = \\dfrac{9 \\times 8}{2 \\times 1} = 36$가지예요.",
      },
    },
    {
      id: "ten-bundles-of-six",
      title: "여섯 개씩 열 묶음",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "전체 개수와 뽑는 개수를 정해서, **한 묶음에 6개씩 들어가는 묶음이 정확히 10개** 생기게 해 보세요. 늘어놓은 것을 모두 묶어야 해요.",
        widget: "OrderBundleGrouper",
        params: { n: 4, r: 2, maxN: 6 },
        goal: (s) => {
          const b = bundle(s);
          return !!b && b.bundleSize === 6 && b.combos === 10 && b.allBundled;
        },
        hints: ["한 묶음의 크기는 $r!$이에요. $r! = 6$이 되는 $r$는 얼마인가요?", "묶음이 10개이려면 늘어놓은 것은 $6 \\times 10 = 60$개여야 해요. ${}_n\\mathrm{P}_3 = 60$인 $n$을 찾아요."],
        explain: "$r! = 6$이니 $r = 3$이에요. ${}_n\\mathrm{P}_3 = 60 = 5 \\times 4 \\times 3$에서 $n = 5$예요. ${}_5\\mathrm{C}_3 = 60 \\div 6 = 10$이에요.",
      },
    },
    {
      id: "find-n",
      title: "n 찾기",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "${}_n\\mathrm{C}_2 = 28$을 만족시키는 자연수 $n$의 값을 구해 보세요.",
        answer: 8,
        hints: ["${}_n\\mathrm{C}_2 = \\dfrac{n(n-1)}{2}$이에요.", "$n(n-1) = 56$이에요."],
        explain: "$\\dfrac{n(n-1)}{2} = 28$에서 $n(n-1) = 56 = 8 \\times 7$이니 $n = 8$이에요.",
      },
    },
    {
      id: "parallelograms",
      title: "평행사변형의 개수",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "서로 평행한 직선 4개와, 이 직선들과 만나는 서로 평행한 직선 5개가 있어요. 이 직선들로 만들어지는 평행사변형은 모두 몇 개일까요?",
        answer: 60,
        unit: "개",
        hints: ["평행사변형 하나는 한쪽 방향의 직선 2개와 다른 쪽 방향의 직선 2개로 정해져요.", "두 방향에서 각각 2개씩 고르고 곱의 법칙을 써요."],
        explain: "한쪽에서 2개를 고르는 방법은 ${}_4\\mathrm{C}_2 = 6$가지, 그 각각에 대하여 다른 쪽에서 2개를 고르는 방법은 ${}_5\\mathrm{C}_2 = 10$가지예요. $6 \\times 10 = 60$개예요.",
      },
    },
    {
      id: "at-least-one-each",
      title: "남녀가 적어도 한 명씩",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "남학생 5명과 여학생 4명 중에서 4명을 뽑을 때, 남학생과 여학생이 **적어도 한 명씩** 들어가는 경우의 수를 구해 보세요.",
        answer: 120,
        unit: "가지",
        hints: ["전체에서 '남학생만 뽑는 경우'와 '여학생만 뽑는 경우'를 빼면 돼요.", "9명 중 4명을 뽑는 방법은 ${}_9\\mathrm{C}_4 = 126$가지예요."],
        explain: "전체는 ${}_9\\mathrm{C}_4 = 126$가지예요. 남학생만 뽑는 경우는 ${}_5\\mathrm{C}_4 = 5$가지, 여학생만 뽑는 경우는 ${}_4\\mathrm{C}_4 = 1$가지예요. $126 - 5 - 1 = 120$가지예요.",
      },
    },
  ],
};

export default lesson;
