/**
 * 집합의 뜻과 포함 관계(고1 공통수학2). 약수의 모임에서 출발해 "기준이 분명한 모임"을 집합으로 부르고,
 * 수 카드를 조건으로 갈라 보며 한 집합이 다른 집합에 쏙 들어가는 때(부분집합)를 알아챈다.
 * 스위치판으로 부분집합을 모두 모아 2 × 2 × … 개임을 본다.
 */
import type { Lesson } from "@/content/types";
import type { ConditionVennSorterState } from "@/widgets/ConditionVennSorter";
import type { SubsetSwitchboardState } from "@/widgets/SubsetSwitchboard";

const venn = (s: unknown): ConditionVennSorterState | null =>
  s && typeof s === "object" && "pSubQ" in s && "P" in s ? (s as ConditionVennSorterState) : null;
const board = (s: unknown): SubsetSwitchboardState | null =>
  s && typeof s === "object" && "foundCount" in s && "elements" in s ? (s as SubsetSwitchboardState) : null;

const upTo = (n: number) => Array.from({ length: n }, (_, i) => i + 1);

const lesson: Lesson = {
  conceptId: "h1-set",

  hook: {
    title: "공약수는 어디에 모여 있을까",
    md: `중학교에서 12와 18의 공약수를 구할 때, 12의 약수와 18의 약수를 각각 쓰고 **둘 다에 있는 수**를 골랐어요.

이번에는 수 카드를 두 모임으로 갈라 그림에 놓았어요. 공약수는 그림의 어디에 모여 있나요? 수를 바꾸면 한 모임이 다른 모임 안으로 **쏙 들어가는** 때도 있을까요?`,
    widget: {
      widget: "ConditionVennSorter",
      params: { mode: "set", p: "div:12", q: "div:18", universe: upTo(18), adjust: ["p", "q"], pRange: [1, 18], qRange: [1, 18], common: true },
    },
  },

  steps: [
    {
      id: "set-and-element",
      title: "집합과 원소",
      blocks: [
        {
          type: "text",
          md: "'12의 약수의 모임'은 어떤 수가 들어가는지 누구에게 물어도 답이 같아요. 이렇게 **기준이 분명해서 대상을 분명하게 정할 수 있는 모임**을 **집합**이라 하고, 집합을 이루는 대상 하나하나를 **원소**라고 해요.",
        },
        {
          type: "widget",
          widget: "ConditionVennSorter",
          params: { mode: "set", p: "div:12", q: "", sort: "tap", universe: upTo(12) },
          caption: "카드를 누르기 전에, 원 안으로 갈지 밖으로 갈지 먼저 짐작해 보세요.",
        },
        {
          type: "text",
          md: `$a$가 집합 $A$의 원소이면 "$a$는 $A$에 **속한다**"고 하고 $a \\in A$로 써요. 원소가 아니면 $a \\notin A$로 써요.

위 그림에서 $4 \\in A$이고 $5 \\notin A$예요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "다음 가운데 **집합이 아닌** 것은 어느 것일까요?",
            choices: ["10보다 작은 홀수의 모임", "우리나라 광역시의 모임", "1에 가까운 수의 모임", "3으로 나누면 1이 남는 자연수의 모임"],
            answer: 2,
            hints: ["어떤 대상이 그 모임에 들어가는지 누구나 똑같이 답할 수 있는지 보세요.", "0.9는 1에 가까운가요? 0.5는요? 사람마다 답이 다를 수 있는 것을 찾아요."],
            explain: "'가깝다'는 기준이 사람마다 달라서 어떤 수가 들어가는지 정할 수 없어요. 나머지는 기준이 분명해요. 원소가 끝없이 많아도(3으로 나누면 1이 남는 자연수 1, 4, 7, …) 기준만 분명하면 집합이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "**집합** = 기준이 분명한 모임. 어떤 대상이든 '속한다($\\in$)'와 '속하지 않는다($\\notin$)' 가운데 **하나로 정해져야** 해요.",
        },
      ],
    },
    {
      id: "notation",
      title: "집합을 나타내는 세 가지 방법",
      blocks: [
        {
          type: "text",
          md: `같은 집합을 세 가지로 나타낼 수 있어요.

- **원소나열법**: 원소를 모두 $\\{\\ \\}$ 안에 써요. $A = \\{1, 2, 3, 6\\}$
- **조건제시법**: 원소들의 공통된 성질을 조건으로 써요. $A = \\{x \\mid x\\text{는 6의 약수}\\}$
- **벤 다이어그램**: 그림 안에 원소를 써요.`,
        },
        {
          type: "widget",
          widget: "ConditionVennSorter",
          params: { mode: "set", p: "div:6", q: "", universe: upTo(24), adjust: ["p"], pRange: [1, 24] },
          caption: "□ 안의 수를 바꾸면 세 가지 표현이 함께 바뀌어요. 원소가 2개뿐인 때는 언제인가요?",
        },
        {
          type: "text",
          md: `원소나열법에서는 **순서를 바꿔 써도, 같은 원소를 여러 번 써도** 같은 집합이에요. 그래서 같은 원소는 한 번만 써요.

원소가 유한개인 집합을 **유한집합**, 무수히 많은 집합을 **무한집합**이라고 해요. 원소가 하나도 없는 집합은 **공집합**이라 하고 $\\varnothing$으로 써요. 유한집합 $A$의 원소의 개수는 $n(A)$로 써요. $n(\\varnothing) = 0$이에요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$A = \\{x \\mid x\\text{는 20 이하의 3의 배수인 자연수}\\}$일 때, $n(A)$를 구해 보세요.",
            answer: 6,
            hints: ["먼저 원소나열법으로 바꿔 써 보세요.", "3, 6, 9, … 가운데 20을 넘지 않는 것까지예요."],
            explain: "$A = \\{3, 6, 9, 12, 15, 18\\}$이니 $n(A) = 6$이에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "$\\varnothing$과 $\\{0\\}$, $\\{\\varnothing\\}$은 달라요. $\\varnothing$은 원소가 없지만, $\\{0\\}$은 0이라는 원소가 **하나** 있는 집합이에요. $n(\\{0\\}) = 1$이에요.",
        },
      ],
    },
    {
      id: "subset",
      title: "부분집합",
      blocks: [
        {
          type: "text",
          md: "두 집합을 한 그림에 놓으면 여러 모양이 나와요. 일부만 겹칠 때도 있고, 한쪽이 다른 쪽 안에 통째로 들어갈 때도 있어요. 두 수를 바꿔 가며 **A가 B 안에 쏙 들어가는** 경우를 여러 개 찾아보세요.",
        },
        {
          type: "widget",
          widget: "ConditionVennSorter",
          params: { mode: "set", p: "div:4", q: "div:6", universe: upTo(12), adjust: ["p", "q"], pRange: [1, 12], qRange: [1, 12] },
          caption: "A가 B 안에 들어갈 때, 두 수 사이에는 어떤 관계가 있나요?",
        },
        {
          type: "text",
          md: `집합 $A$의 **모든 원소가** 집합 $B$에 속할 때, $A$를 $B$의 **부분집합**이라 하고 $A \\subset B$로 써요. 부분집합이 아니면 $A \\not\\subset B$로 써요.

$A \\subset B$이고 $B \\subset A$이면 두 집합의 원소가 똑같아요. 이때 $A$와 $B$는 **서로 같다**고 하고 $A = B$로 써요. $A \\subset B$이지만 $A \\neq B$이면 $A$를 $B$의 **진부분집합**이라고 해요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$A = \\{x \\mid x\\text{는 8의 약수}\\}$일 때, 다음 가운데 $A$의 부분집합이 **아닌** 것은 어느 것일까요?",
            choices: ["$\\{1, 8\\}$", "$\\{2, 4, 6\\}$", "$\\varnothing$", "$\\{1, 2, 4, 8\\}$"],
            answer: 1,
            hints: ["$A$를 원소나열법으로 써 보세요.", "부분집합이 되려면 **모든** 원소가 $A$에 속해야 해요. 하나라도 벗어나면 안 돼요."],
            explain: "$A = \\{1, 2, 4, 8\\}$이에요. $\\{2, 4, 6\\}$의 원소 6은 $A$에 속하지 않으니 부분집합이 아니에요. 공집합과 $A$ 자신은 언제나 $A$의 부분집합이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$A \\subset B$ = $A$의 원소 가운데 $B$를 **벗어나는 것이 하나도 없다**. 그래서 어떤 집합 $A$에 대해서도 $\\varnothing \\subset A$, $A \\subset A$예요.",
        },
        {
          type: "callout",
          tone: "warn",
          md: "$\\in$과 $\\subset$을 섞어 쓰지 않아요. $\\in$은 **원소와 집합** 사이, $\\subset$은 **집합과 집합** 사이에 써요. $2 \\in \\{1, 2\\}$, $\\{2\\} \\subset \\{1, 2\\}$가 바른 표현이에요.",
        },
      ],
    },
    {
      id: "count-subsets",
      title: "부분집합은 모두 몇 개일까",
      blocks: [
        {
          type: "text",
          md: "집합 $\\{a, b, c\\}$의 부분집합을 빠짐없이 찾아볼게요. 원소마다 **넣을지 뺄지** 스위치로 정하고, 만든 것을 바구니에 담아 보세요.",
        },
        {
          type: "widget",
          widget: "SubsetSwitchboard",
          params: { elements: ["a", "b", "c"] },
          caption: "모두 찾으면 몇 개인가요? 원소를 4개로 늘리면 몇 개가 될지 먼저 짐작해 보세요.",
        },
        {
          type: "text",
          md: "부분집합 하나를 만드는 일은 원소마다 '넣는다 / 뺀다' 둘 가운데 하나를 고르는 일이에요. 원소가 3개이면 $2 \\times 2 \\times 2 = 8$가지예요. 모든 스위치를 끈 것이 공집합, 모두 켠 것이 자기 자신이에요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "집합 $\\{1, 2, 3, 4\\}$의 부분집합은 모두 몇 개일까요?",
            answer: 16,
            unit: "개",
            hints: ["원소마다 고를 수 있는 것이 몇 가지인가요?", "스위치가 4개 있다고 생각해 보세요."],
            explain: "원소 4개마다 넣는다·뺀다 2가지씩이니 $2 \\times 2 \\times 2 \\times 2 = 2^{4} = 16$개예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "원소가 $n$개인 집합의 부분집합은 $2^{n}$개예요. 진부분집합은 자기 자신 하나를 뺀 $2^{n} - 1$개예요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-clear-criterion",
      question: "왜 '키가 큰 학생의 모임'은 집합이 아니에요?",
      answer: [
        {
          type: "text",
          md: "키 170cm인 학생이 그 모임에 들어가는지 물으면 사람마다 답이 달라요. 집합은 어떤 대상이든 '속한다'와 '속하지 않는다' 가운데 하나로 **정해져야** 해요. 그래야 두 집합이 같은지, 한 집합이 다른 집합에 들어가는지를 따질 수 있어요. '키가 175cm 이상인 학생의 모임'처럼 기준을 분명히 하면 집합이 돼요.",
        },
      ],
      children: [
        {
          id: "why-order-repeat",
          question: "$\\{1, 2, 3\\}$과 $\\{3, 1, 2\\}$는 왜 같은 집합이에요?",
          answer: [
            {
              type: "text",
              md: "집합은 '무엇이 속하는가'만으로 정해져요. 두 집합 모두 1, 2, 3이 속하고 다른 것은 속하지 않으니 같은 집합이에요. 순서나 몇 번 썼는지는 '속한다'는 사실을 바꾸지 않아요. 그래서 $\\{1, 1, 2\\}$처럼 쓰지 않고 $\\{1, 2\\}$로 써요.",
            },
          ],
        },
        {
          id: "why-empty-is-set",
          question: "원소가 하나도 없는데도 집합이에요?",
          answer: [
            {
              type: "text",
              md: "네. '1보다 작은 자연수의 모임'은 기준이 분명해요. 어떤 수를 가져와도 '속하지 않는다'고 분명히 답할 수 있어요. 기준이 분명하니 집합이고, 다만 원소가 없을 뿐이에요. 0이 수인 것처럼 공집합도 집합으로 쳐 두면 '공통인 원소가 없다' 같은 말을 식으로 쓸 수 있어요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-empty-subset",
      question: "왜 공집합은 모든 집합의 부분집합이에요?",
      answer: [
        {
          type: "text",
          md: "$A \\subset B$가 **아니려면** $A$의 원소 가운데 $B$에 속하지 않는 것이 적어도 하나 있어야 해요. 그런데 공집합에는 원소가 없으니 그런 원소를 댈 수가 없어요. 벗어나는 원소가 하나도 없으니 $\\varnothing \\subset B$예요.",
        },
        {
          type: "text",
          md: "스위치판에서는 모든 스위치를 끈 경우예요. 그것도 '넣을지 뺄지 고른' 결과 가운데 하나예요.",
        },
      ],
      children: [
        {
          id: "why-self-subset",
          question: "자기 자신도 부분집합이라고요?",
          answer: [
            {
              type: "text",
              md: "네. $A$의 모든 원소는 당연히 $A$에 속하니까 $A \\subset A$예요. 교과서에서 쓰는 기호 $\\subset$에는 '같은 경우'도 들어 있어요. 같은 경우를 빼고 말하고 싶을 때 **진부분집합**이라는 말을 따로 써요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-two-to-n",
      question: "왜 부분집합의 개수는 2를 여러 번 곱한 수예요?",
      answer: [
        {
          type: "text",
          md: "부분집합 하나는 '원소마다 넣었는지 뺐는지'의 기록과 같아요. 첫째 원소에서 2가지, 그 각각에 대해 둘째 원소에서 2가지, 다시 그 각각에 대해 셋째 원소에서 2가지예요. 동시에 일어나는 일의 경우의 수는 곱하니까 $2 \\times 2 \\times 2$예요.",
        },
        { type: "widget", widget: "SubsetSwitchboard", params: { elements: ["a", "b"] }, caption: "원소가 2개일 때 4개를 모두 담고, 원소를 하나 늘려 보세요. 몇 배가 되나요?" },
      ],
      children: [
        {
          id: "why-doubling",
          question: "원소가 하나 늘면 왜 꼭 2배가 돼요?",
          answer: [
            {
              type: "text",
              md: "$\\{a, b\\}$의 부분집합 4개가 있을 때 원소 $c$를 새로 받았다고 해요. 원래 4개는 '$c$를 뺀' 부분집합으로 그대로 남고, 그 4개 각각에 $c$를 넣은 것이 4개 더 생겨요. 그래서 $4 + 4 = 8$개, 늘 2배예요.",
            },
          ],
          leadsTo: "m2-counting",
        },
      ],
    },
    {
      id: "why-divisors-sets",
      question: "공약수랑 집합이 무슨 상관이에요?",
      answer: [
        {
          type: "text",
          md: "12의 약수의 집합을 $A$, 18의 약수의 집합을 $B$라 하면, 공약수는 **$A$에도 $B$에도 속하는 수**예요. 중학교에서 말로 하던 '공통인 약수'를 집합으로 정확하게 말한 거예요. 그리고 그 수 1, 2, 3, 6은 최대공약수 6의 약수의 집합과 똑같아요.",
        },
        {
          type: "widget",
          widget: "PrimeFactorVenn",
          params: { A: 12, B: 18 },
          caption: "같은 소인수를 짝지어 가운데로 모아 보세요. 가운데 구슬로 만들 수 있는 수가 공약수예요.",
        },
      ],
      children: [
        {
          id: "why-divisor-subset",
          question: "6의 약수는 왜 모두 12의 약수예요?",
          answer: [
            {
              type: "text",
              md: "$12 = 6 \\times 2$예요. 어떤 수 $d$가 6을 나누어떨어지게 하면 $6 = d \\times k$이고, 그러면 $12 = d \\times 2k$이니 $d$는 12도 나누어떨어지게 해요. 그래서 6의 약수의 집합은 12의 약수의 집합의 부분집합이에요. 일반적으로 $a$가 $b$의 약수이면 ($a$의 약수의 집합) $\\subset$ ($b$의 약수의 집합)이에요.",
            },
          ],
          leadsTo: "m1-gcd-lcm",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "which-is-set",
      title: "집합 고르기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "다음 가운데 **집합인** 것은 어느 것일까요?",
        choices: ["맛있는 과일의 모임", "10보다 작은 소수의 모임", "우리 반에서 달리기를 잘하는 학생의 모임", "아주 큰 자연수의 모임"],
        answer: 1,
        hints: ["기준이 분명해서 누구나 같은 원소를 고르는 모임을 찾아요."],
        explain: "10보다 작은 소수는 2, 3, 5, 7로 분명하게 정해져요. '맛있는', '잘하는', '아주 큰'은 사람마다 기준이 달라요.",
      },
    },
    {
      id: "count-divisors-18",
      title: "원소의 개수",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$A = \\{x \\mid x\\text{는 18의 약수}\\}$일 때, $n(A)$를 구해 보세요.",
        answer: 6,
        hints: ["원소나열법으로 바꿔 써 보세요.", "곱해서 18이 되는 두 수를 짝지어 찾으면 빠뜨리지 않아요."],
        explain: "$1 \\times 18$, $2 \\times 9$, $3 \\times 6$이니 $A = \\{1, 2, 3, 6, 9, 18\\}$이고 $n(A) = 6$이에요.",
      },
    },
    {
      id: "collect-all-eight",
      title: "부분집합 모두 모으기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "집합 $A = \\{a, b, c\\}$의 부분집합을 **하나도 빠짐없이** 바구니에 담아 보세요.",
        widget: "SubsetSwitchboard",
        params: { elements: ["a", "b", "c"], lock: true },
        goal: (s) => {
          const b = board(s);
          return !!b && b.elements.length === 3 && b.complete;
        },
        hints: ["원소가 0개, 1개, 2개, 3개인 것으로 나눠 차례로 찾아보세요.", "스위치를 모두 끈 것과 모두 켠 것도 부분집합이에요."],
        explain: "$\\varnothing$, $\\{a\\}$, $\\{b\\}$, $\\{c\\}$, $\\{a, b\\}$, $\\{a, c\\}$, $\\{b, c\\}$, $\\{a, b, c\\}$로 $2^{3} = 8$개예요. 공집합과 자기 자신을 빠뜨리기 쉬워요.",
      },
    },
    {
      id: "three-element-subset",
      title: "쏙 들어가는 약수 집합",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "$B$는 20의 약수의 집합이에요. $A$의 수를 바꿔서 **$A \\subset B$이고 $n(A) = 3$**이 되게 해 보세요.",
        widget: "ConditionVennSorter",
        params: { mode: "set", p: "div:6", q: "div:20", universe: upTo(20), adjust: ["p"], pRange: [1, 20] },
        goal: (s) => {
          const v = venn(s);
          return !!v && v.q === "div:20" && v.pSubQ && v.P.length === 3;
        },
        hints: ["$A$가 $B$ 안에 들어가려면 □ 안의 수가 20과 어떤 관계여야 할까요?", "20의 약수 1, 2, 4, 5, 10, 20 가운데 약수가 꼭 3개인 수를 찾아요."],
        explain: "□ 안의 수가 20의 약수이면 $A \\subset B$예요. 20의 약수 가운데 약수가 3개인 수는 $4 = 2^{2}$뿐이에요. $A = \\{1, 2, 4\\}$이고 원소가 모두 20의 약수예요.",
      },
    },
    {
      id: "multiples-inside",
      title: "배수의 집합은 거꾸로",
      level: 3,
      question: {
        kind: "puzzle",
        prompt: "수 카드는 1부터 24까지예요. $B$는 3의 배수의 집합이에요. $A$의 수를 바꿔서 **$A$가 $B$의 진부분집합이면서 $n(A)$가 가장 크게** 해 보세요.",
        widget: "ConditionVennSorter",
        params: { mode: "set", p: "mul:4", q: "mul:3", universe: upTo(24), adjust: ["p"], pRange: [2, 12] },
        goal: (s) => {
          const v = venn(s);
          return !!v && v.q === "mul:3" && v.pSubQ && !v.equal && v.P.length === 4;
        },
        hints: ["□의 배수가 모두 3의 배수이려면 □ 안의 수는 어떤 수여야 할까요?", "□ 안의 수가 커질수록 배수는 드물어져요. 3은 $A = B$가 되니 안 돼요."],
        explain: "□ 안의 수가 3의 배수이면 그 배수는 모두 3의 배수예요. 3이면 $A = B$라서 진부분집합이 아니에요. 그다음으로 작은 6일 때 $A = \\{6, 12, 18, 24\\}$로 $n(A) = 4$가 가장 커요. 약수의 집합과는 방향이 반대예요. 6은 3보다 큰 수인데, 6의 배수의 집합은 3의 배수의 집합 안에 들어가요.",
      },
    },
    {
      id: "proper-subsets-12",
      title: "진부분집합의 개수",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$A = \\{x \\mid x\\text{는 12의 약수}\\}$의 **진부분집합**은 모두 몇 개일까요?",
        answer: 63,
        unit: "개",
        hints: ["먼저 $n(A)$를 구해요.", "부분집합의 개수에서 진부분집합이 아닌 것 하나를 빼요."],
        explain: "$A = \\{1, 2, 3, 4, 6, 12\\}$이니 $n(A) = 6$이에요. 부분집합은 $2^{6} = 64$개이고, 여기서 $A$ 자신을 뺀 $63$개가 진부분집합이에요.",
      },
    },
  ],
};

export default lesson;
