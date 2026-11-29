/**
 * 명제와 조건(고1 공통수학2). 수 카드를 조건으로 갈라 진리집합을 만들고,
 * "p이면 q이다"가 참인 때가 P ⊂ Q인 때임을, P에만 남는 카드가 반례임을 알아챈다. "모든"과 "어떤"도 진리집합으로 본다.
 */
import type { Lesson } from "@/content/types";
import type { ConditionVennSorterState } from "@/widgets/ConditionVennSorter";

const venn = (s: unknown): ConditionVennSorterState | null =>
  s && typeof s === "object" && "pSubQ" in s && "foundCounter" in s ? (s as ConditionVennSorterState) : null;

const upTo = (n: number) => Array.from({ length: n }, (_, i) => i + 1);
const around = (n: number) => Array.from({ length: 2 * n + 1 }, (_, i) => i - n);

const lesson: Lesson = {
  conceptId: "h1-proposition",

  hook: {
    title: "하나면 충분해요",
    md: `친구가 자신 있게 말했어요. "소수는 전부 홀수야. 3, 5, 7, 11, 13, … 봐, 다 홀수잖아."

예를 아무리 많이 들어도 이 말이 옳다고 할 수는 없어요. 반대로, 이 말이 틀렸다는 것은 **카드 한 장**으로 보일 수 있어요.

아래에서 그 카드를 찾아 눌러 보세요. 다른 카드는 어디로 갈지도 짐작해 보세요.`,
    widget: { widget: "ConditionVennSorter", params: { mode: "prop", p: "prime", q: "odd", sort: "tap", universe: upTo(12) } },
  },

  steps: [
    {
      id: "statement-condition",
      title: "명제와 조건, 진리집합",
      blocks: [
        {
          type: "text",
          md: `'2는 소수이다'는 참이고, '$3 + 4 = 8$'은 거짓이에요. 이렇게 **참인지 거짓인지를 분명하게 판별할 수 있는 문장이나 식**을 **명제**라고 해요. 거짓인 문장도 명제예요.

'$x$는 6의 약수이다'는 어떨까요? $x = 3$이면 참이고 $x = 4$이면 거짓이에요. 이처럼 **변수의 값에 따라 참, 거짓이 정해지는** 문장이나 식을 **조건**이라고 해요.`,
        },
        {
          type: "widget",
          widget: "ConditionVennSorter",
          params: { mode: "prop", p: "div:6", q: "", sort: "tap", universe: upTo(10) },
          caption: "카드를 하나씩 눌러 보세요. 원 안으로 가는 카드는 조건을 어떻게 만드는 수인가요?",
        },
        {
          type: "text",
          md: "전체집합 $U$의 원소 가운데 조건 $p$를 **참이 되게 하는 원소 전체의 집합**을 조건 $p$의 **진리집합**이라고 해요. 조건은 $p$, $q$, 진리집합은 $P$, $Q$로 써요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "다음 가운데 **명제가 아닌** 것은 어느 것일까요?",
            choices: ["$\\sqrt{2}$는 유리수이다.", "$x$는 3의 배수이다.", "정삼각형은 이등변삼각형이다.", "$2 + 3 > 6$"],
            answer: 1,
            hints: ["참인지 거짓인지 지금 바로 정할 수 있는지 보세요.", "거짓인 것도 명제예요. 정할 수 **없는** 것을 찾아요."],
            explain: "'$x$는 3의 배수이다'는 $x$의 값에 따라 참이기도 거짓이기도 해서 조건이에요. '$\\sqrt{2}$는 유리수이다'와 '$2 + 3 > 6$'은 거짓인 명제, '정삼각형은 이등변삼각형이다'는 참인 명제예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "**명제**: 참·거짓이 정해진 문장이나 식. **조건**: 변수의 값에 따라 참·거짓이 정해지는 문장이나 식. 조건을 참이 되게 하는 원소를 모은 것이 **진리집합**이에요.",
        },
      ],
    },
    {
      id: "negation",
      title: "부정",
      blocks: [
        {
          type: "text",
          md: "조건 $p$에 대하여 '$p$가 아니다'를 $p$의 **부정**이라 하고 $\\sim p$로 써요. 아래에서 □ 안의 수를 바꾸면서 **원 밖에 있는 카드**들을 보세요.",
        },
        {
          type: "widget",
          widget: "ConditionVennSorter",
          params: { mode: "prop", p: "lt:5", q: "", universe: upTo(10), adjust: ["p"], pRange: [1, 11] },
          caption: "원 밖의 카드는 어떤 조건을 만족하나요? 5는 안인가요, 밖인가요?",
        },
        {
          type: "text",
          md: `$p$가 참이면 $\\sim p$는 거짓이고, $p$가 거짓이면 $\\sim p$는 참이에요. 그래서 $\\sim p$의 진리집합은 $P$의 **여집합 $P^{C}$**이에요.

'$x < 5$'의 부정은 '$x \\geq 5$'예요. 등호가 붙는 쪽이 바뀌어요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "전체집합이 $U = \\{1, 2, 3, \\cdots, 10\\}$일 때, 조건 '$p$: $x$는 소수이다'의 부정 $\\sim p$의 진리집합의 원소는 몇 개일까요?",
            answer: 6,
            unit: "개",
            hints: ["먼저 $P$를 구해요.", "1은 소수가 아니에요."],
            explain: "$P = \\{2, 3, 5, 7\\}$이니 $P^{C} = \\{1, 4, 6, 8, 9, 10\\}$으로 6개예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "'$x > 3$'의 부정을 '$x < 3$'이라고 하면 $x = 3$이 어느 쪽에도 들어가지 않아요. 부정은 **나머지 전부**여야 하니 '$x \\leq 3$'이에요. 또 '$p$ 또는 $q$'의 부정은 '$\\sim p$ 그리고 $\\sim q$', '$p$ 그리고 $q$'의 부정은 '$\\sim p$ 또는 $\\sim q$'예요. 드모르간의 법칙과 같아요.",
        },
      ],
    },
    {
      id: "implication",
      title: "명제 p → q의 참과 거짓",
      blocks: [
        {
          type: "text",
          md: "두 조건 $p$, $q$로 만든 명제 '$p$이면 $q$이다'를 $p \\to q$로 써요. $p$를 **가정**, $q$를 **결론**이라고 해요. 두 수를 바꿔 가며 $p \\to q$가 **참이 되는 경우**를 여러 개 만들어 보세요.",
        },
        {
          type: "widget",
          widget: "ConditionVennSorter",
          params: { mode: "prop", p: "div:8", q: "div:12", universe: upTo(12), adjust: ["p", "q"], pRange: [1, 12], qRange: [1, 12] },
          caption: "참일 때 그림은 늘 어떤 모양인가요? 거짓일 때 빨간 카드는 어디에 있나요?",
        },
        {
          type: "text",
          md: "$p \\to q$가 참이라는 것은 $p$를 만족하는 것은 **무엇이든** $q$도 만족한다는 뜻이에요. 진리집합으로 말하면 $P$의 모든 원소가 $Q$에 속하는 것, 곧 $P \\subset Q$예요.",
        },
        {
          type: "math",
          tex: "\\begin{aligned} P \\subset Q &\\iff p \\to q \\text{ 는 참} \\\\ P \\not\\subset Q &\\iff p \\to q \\text{ 는 거짓} \\end{aligned}",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$x$가 자연수일 때, 다음 가운데 **참인** 명제는 어느 것일까요?",
            choices: ["$x$가 2의 배수이면 $x$는 4의 배수이다.", "$x$가 9의 약수이면 $x$는 6의 약수이다.", "$x$가 6의 배수이면 $x$는 3의 배수이다.", "$x$가 소수이면 $x$는 홀수이다."],
            answer: 2,
            hints: ["가정의 진리집합이 결론의 진리집합 안에 들어가는지 보세요.", "거짓인 명제는 가정은 만족하지만 결론은 만족하지 않는 수가 있어요."],
            explain: "6의 배수 6, 12, 18, …은 모두 3의 배수이니 참이에요. 나머지는 가정만 만족하는 수가 있어요. 차례로 2(4의 배수가 아님), 9(6의 약수가 아님), 2(홀수가 아님)예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "**$p \\to q$가 참** = 진리집합이 **$P \\subset Q$**. 문장의 참·거짓을 그림의 포함 관계로 바꿔 판단할 수 있어요.",
        },
      ],
    },
    {
      id: "counterexample",
      title: "반례",
      blocks: [
        {
          type: "text",
          md: "명제 '$x^{2} = 4$이면 $x = 2$이다'는 참일까요? 전체집합은 $-3$부터 $3$까지의 정수예요. 이 명제가 거짓임을 보여 주는 카드를 찾아 눌러 보세요.",
        },
        {
          type: "widget",
          widget: "ConditionVennSorter",
          params: { mode: "prop", p: "sqeq:4", q: "eq:2", sort: "tap", universe: around(3) },
          caption: "어떤 카드를 눌러야 '거짓'이 뜨나요? 그 카드는 그림의 어디로 가나요?",
        },
        {
          type: "text",
          md: "가정 $p$는 만족하지만 결론 $q$는 만족하지 않는 예를 **반례**라고 해요. 반례는 $P$에는 속하고 $Q$에는 속하지 않는 원소, 곧 $P - Q$의 원소예요. 반례가 **하나라도** 있으면 $P \\not\\subset Q$이니 명제는 거짓이에요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "명제 '$x$가 10 이하의 소수이면 $x$는 홀수이다'가 거짓임을 보이는 반례를 써 보세요.",
            answer: 2,
            hints: ["가정을 만족하는 수를 모두 써 보세요.", "그 가운데 결론을 만족하지 않는 수를 찾아요."],
            explain: "10 이하의 소수는 2, 3, 5, 7이에요. 이 가운데 홀수가 아닌 것은 2뿐이에요. 2는 가정은 만족하고 결론은 만족하지 않으니 반례예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "가정을 만족하지 않는 수는 반례가 될 수 없어요. '소수이면 홀수이다'에서 4는 홀수가 아니지만 애초에 소수가 아니니 반례가 아니에요. 반례는 **가정은 지키고 결론만 어기는** 예예요.",
        },
      ],
    },
    {
      id: "all-some",
      title: "'모든'과 '어떤'",
      blocks: [
        {
          type: "text",
          md: "조건 '$x < 5$'는 명제가 아니지만, 앞에 **'모든 $x$에 대하여'**나 **'어떤 $x$에 대하여'**를 붙이면 참·거짓이 정해져서 명제가 돼요. □ 안의 수를 바꾸며 두 명제가 참으로 바뀌는 순간을 찾아보세요.",
        },
        {
          type: "widget",
          widget: "ConditionVennSorter",
          params: { mode: "quant", p: "lt:5", universe: upTo(8), adjust: ["p"], pRange: [1, 10] },
          caption: "'모든'이 참이 될 때와 '어떤'이 참이 될 때, 원은 각각 어떤 상태인가요?",
        },
        {
          type: "text",
          md: `- '모든 $x$에 대하여 $p$이다'는 $P = U$일 때 참이에요. $p$를 만족하지 않는 원소가 하나라도 있으면 거짓이에요.
- '어떤 $x$에 대하여 $p$이다'는 $P \\neq \\varnothing$일 때 참이에요. $p$를 만족하는 원소가 하나라도 있으면 돼요.`,
        },
        {
          type: "text",
          md: "'모든 $x$에 대하여 $p$이다'의 부정은 '**어떤** $x$에 대하여 $\\sim p$이다'이고, '어떤 $x$에 대하여 $p$이다'의 부정은 '**모든** $x$에 대하여 $\\sim p$이다'예요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "명제 '모든 실수 $x$에 대하여 $x^{2} > 0$이다'의 **부정**은 어느 것일까요?",
            choices: ["모든 실수 $x$에 대하여 $x^{2} \\leq 0$이다.", "어떤 실수 $x$에 대하여 $x^{2} > 0$이다.", "어떤 실수 $x$에 대하여 $x^{2} \\leq 0$이다.", "모든 실수 $x$에 대하여 $x^{2} < 0$이다."],
            answer: 2,
            hints: ["'모든'은 '어떤'으로 바뀌어요.", "조건 $x^{2} > 0$도 부정해야 해요."],
            explain: "'모든'을 '어떤'으로, $x^{2} > 0$을 $x^{2} \\leq 0$으로 바꿔요. $x = 0$이면 $x^{2} \\leq 0$이니 부정이 참이고, 원래 명제는 거짓이에요. 명제와 그 부정은 참·거짓이 늘 반대예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "**'모든'**은 하나라도 어기면 거짓, **'어떤'**은 하나라도 맞으면 참이에요. '모든'이 붙은 명제가 거짓임을 보일 때 드는 예가 바로 반례예요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-false-is-statement",
      question: "거짓인 문장도 명제라고요?",
      answer: [
        {
          type: "text",
          md: "네. 명제의 기준은 '옳은가'가 아니라 **'참인지 거짓인지 분명히 정할 수 있는가'**예요. '$3 + 4 = 8$'은 분명히 거짓이라고 정할 수 있으니 명제예요. '수학은 재미있다'처럼 사람마다 답이 다른 문장이 명제가 아니에요. 집합이 '기준이 분명한 모임'이었던 것과 같은 생각이에요.",
        },
      ],
      children: [
        {
          id: "why-condition-not-statement",
          question: "'x + 1 = 3'은 왜 명제가 아니에요?",
          answer: [
            {
              type: "text",
              md: "$x$가 무엇인지 정해지지 않아서예요. $x = 2$이면 참, $x = 5$이면 거짓이에요. 값을 넣기 전에는 참·거짓을 말할 수 없으니 조건이에요. 중학교에서 배운 방정식이 바로 이런 조건이고, 방정식의 해를 모은 것이 그 조건의 진리집합이에요.",
            },
          ],
          leadsTo: "m1-equation-and-solution",
        },
      ],
    },
    {
      id: "why-one-counterexample",
      question: "반례는 왜 하나만 있어도 돼요?",
      answer: [
        {
          type: "text",
          md: "$p \\to q$는 '$p$를 만족하는 것은 **하나도 빠짐없이** $q$를 만족한다'는 주장이에요. 빠지는 것이 하나라도 있으면 그 주장은 이미 깨졌어요. 그림으로 보면 $P$의 원소 하나가 $Q$ 밖에 있는 순간 $P \\subset Q$가 아니에요.",
        },
      ],
      children: [
        {
          id: "why-examples-not-enough",
          question: "그럼 참이라는 것은 예를 많이 들면 보일 수 있어요?",
          answer: [
            {
              type: "text",
              md: "아니에요. 예를 백 개 들어도 백한 번째가 반례일 수 있어요. '소수는 홀수이다'도 3, 5, 7, 11, 13, …으로는 계속 맞다가 2에서 깨져요. 참임을 보이려면 가정을 만족하는 **모든** 경우에 결론이 성립함을 빠짐없이 설명해야 해요. 그것이 증명이에요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-empty-hypothesis",
      question: "가정을 만족하는 것이 하나도 없으면 그 명제는 참이에요, 거짓이에요?",
      answer: [
        {
          type: "text",
          md: "참이에요. 거짓이 되려면 반례, 곧 가정은 만족하고 결론은 만족하지 않는 원소가 있어야 해요. 가정을 만족하는 원소가 아예 없으면 반례도 있을 수 없어요. 진리집합으로는 $P = \\varnothing$이고, 공집합은 모든 집합의 부분집합이니 $P \\subset Q$예요.",
        },
        {
          type: "text",
          md: "예를 들어 자연수 $x$에 대하여 '$x < 1$이면 $x$는 짝수이다'는 참인 명제예요. 어색하게 들리지만 어긴 적이 한 번도 없는 약속과 같아요.",
        },
      ],
      leadsTo: "h1-set",
    },
    {
      id: "why-negate-all",
      question: "'모든'의 부정은 왜 '어떤'이 돼요?",
      answer: [
        {
          type: "text",
          md: "'우리 반 학생은 모두 안경을 썼다'가 거짓이려면 어떻게 되어야 할까요? 모두가 안 쓸 필요는 없어요. 안경을 안 쓴 학생이 **한 명만** 있어도 거짓이에요. 그래서 부정은 '우리 반의 어떤 학생은 안경을 쓰지 않았다'예요.",
        },
        {
          type: "text",
          md: "진리집합으로는 '$P = U$'의 부정이 '$P \\neq U$'이고, 이것은 $P^{C} \\neq \\varnothing$, 곧 $\\sim p$를 만족하는 원소가 있다는 말이에요.",
        },
      ],
      children: [
        {
          id: "why-negate-some",
          question: "'어떤'의 부정은 왜 '모든'이에요?",
          answer: [
            {
              type: "text",
              md: "'어떤 학생은 지각했다'가 거짓이려면 지각한 학생이 **한 명도 없어야** 해요. 곧 '모든 학생은 지각하지 않았다'예요. '$P \\neq \\varnothing$'의 부정은 '$P = \\varnothing$'이고, 이것은 $P^{C} = U$와 같아요.",
            },
          ],
          leadsTo: "h1-set-operations",
        },
      ],
    },
    {
      id: "why-truth-set",
      question: "왜 굳이 진리집합으로 바꿔서 생각해요?",
      answer: [
        {
          type: "text",
          md: "말로 된 주장은 헷갈리기 쉬워요. 진리집합으로 바꾸면 '이면'은 **포함 관계**, '아니다'는 **여집합**, '그리고'는 **교집합**, '또는'은 **합집합**이 돼요. 참·거짓을 따지는 일이 그림에서 한 집합이 다른 집합 안에 있는지를 보는 일로 바뀌어요.",
        },
      ],
      leadsTo: "h1-set-operations",
    },
  ],

  challenges: [
    {
      id: "which-is-statement",
      title: "명제 고르기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "다음 가운데 **명제인** 것은 어느 것일까요?",
        choices: ["$x^{2} = 4$", "3은 12의 약수이다.", "수학은 재미있는 과목이다.", "$x$는 큰 수이다."],
        answer: 1,
        hints: ["참인지 거짓인지 분명하게 정할 수 있는 것을 찾아요."],
        explain: "'3은 12의 약수이다'는 참인 명제예요. $x^{2} = 4$는 $x$의 값에 따라 달라지는 조건이고, 나머지 둘은 기준이 분명하지 않아요.",
      },
    },
    {
      id: "find-counterexamples",
      title: "반례만 골라내기",
      level: 1,
      question: {
        kind: "puzzle",
        prompt: "전체집합은 12 이하의 자연수예요. 명제 '$x$가 3의 배수이면 $x$는 홀수이다'의 **반례를 모두** 눌러 보세요. 반례가 아닌 카드는 누르지 않아요.",
        widget: "ConditionVennSorter",
        params: { mode: "prop", p: "mul:3", q: "odd", sort: "tap", universe: upTo(12) },
        goal: (s) => {
          const v = venn(s);
          return !!v && v.foundCounter.length === 2 && v.sent.length === 2;
        },
        hints: ["반례는 가정을 만족해야 해요. 3의 배수부터 추려 보세요.", "3, 6, 9, 12 가운데 홀수가 아닌 것은 무엇인가요?"],
        explain: "12 이하의 3의 배수는 3, 6, 9, 12예요. 이 가운데 홀수가 아닌 6과 12가 반례예요. 2나 4는 홀수가 아니지만 3의 배수가 아니라서 반례가 아니에요.",
      },
    },
    {
      id: "and-not-count",
      title: "'그리고'와 부정",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "전체집합이 $U = \\{1, 2, 3, \\cdots, 12\\}$일 때, 두 조건 '$p$: $x$는 12의 약수이다', '$q$: $x$는 짝수이다'에 대하여 조건 '$p$ 그리고 $\\sim q$'의 진리집합의 원소는 몇 개일까요?",
        answer: 2,
        unit: "개",
        hints: ["'$p$ 그리고 $\\sim q$'의 진리집합은 $P \\cap Q^{C}$이에요.", "12의 약수 가운데 짝수가 아닌 것을 찾아요."],
        explain: "$P = \\{1, 2, 3, 4, 6, 12\\}$이고 이 가운데 짝수가 아닌 것은 1, 3이에요. $P \\cap Q^{C} = \\{1, 3\\}$으로 2개예요.",
      },
    },
    {
      id: "smallest-bound",
      title: "참이 되는 가장 작은 수",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "전체집합은 12 이하의 자연수예요. 명제 '$x$가 8의 약수이면 $x < \\square$이다'가 **참**이 되도록 하는 **가장 작은** 자연수를 □에 맞춰 보세요.",
        widget: "ConditionVennSorter",
        params: { mode: "prop", p: "div:8", q: "lt:5", universe: upTo(12), adjust: ["q"], qRange: [1, 13] },
        goal: (s) => {
          const v = venn(s);
          return !!v && v.p === "div:8" && v.q === "lt:9";
        },
        hints: ["$P$의 원소가 모두 $Q$ 안에 들어가야 해요.", "$P$에서 가장 큰 원소는 무엇인가요? 그 수도 $x < \\square$를 만족해야 해요."],
        explain: "$P = \\{1, 2, 4, 8\\}$이에요. 가장 큰 원소 8이 $x < \\square$를 만족하려면 □는 8보다 커야 해요. 가장 작은 자연수는 9예요. □가 8이면 8이 반례로 남아요.",
      },
    },
    {
      id: "all-some-true",
      title: "'모든'과 '어떤'의 참·거짓",
      level: 3,
      question: {
        kind: "choice",
        prompt: "다음 가운데 **참인** 명제는 어느 것일까요?",
        choices: [
          "모든 실수 $x$에 대하여 $x^{2} > 0$이다.",
          "어떤 실수 $x$에 대하여 $x^{2} < 0$이다.",
          "모든 자연수 $x$에 대하여 $x^{2} \\geq x$이다.",
          "어떤 자연수 $x$에 대하여 $2x = 5$이다.",
        ],
        answer: 2,
        hints: ["'모든'이 붙은 명제는 반례가 있는지, '어떤'이 붙은 명제는 맞는 예가 있는지 찾아요.", "$x = 0$, $x = 1$ 같은 경계의 값을 넣어 보세요."],
        explain: "자연수 $x$에 대하여 $x^{2} - x = x(x - 1) \\geq 0$이니 셋째가 참이에요. 첫째는 $x = 0$이 반례예요. 실수의 제곱은 음수가 될 수 없으니 둘째는 거짓이고, $2x = 5$의 해 $x = \\frac{5}{2}$는 자연수가 아니니 넷째도 거짓이에요.",
      },
    },
    {
      id: "widest-true",
      title: "참을 지키며 넓히기",
      level: 3,
      question: {
        kind: "puzzle",
        prompt: "전체집합은 $-4$부터 $4$까지의 정수예요. 명제 '$|x| < \\square$이면 $x > -2$이다'가 **참**이면서 가정의 진리집합 $P$의 원소가 **가장 많게** □를 맞춰 보세요.",
        widget: "ConditionVennSorter",
        params: { mode: "prop", p: "abslt:4", q: "gt:-2", universe: around(4), adjust: ["p"], pRange: [1, 5] },
        goal: (s) => {
          const v = venn(s);
          return !!v && v.q === "gt:-2" && v.pSubQ && v.P.length === 3;
        },
        hints: ["□를 키우면 $P$가 양쪽으로 넓어져요. 음수 쪽에서 먼저 문제가 생겨요.", "$-2$가 $P$에 들어오는 순간 반례가 돼요."],
        explain: "□가 2이면 $P = \\{-1, 0, 1\\}$이고 모두 $x > -2$를 만족해서 참이에요. □가 3이 되면 $-2$가 $P$에 들어오는데 $-2 > -2$가 아니니 반례가 돼요. 그래서 □ $= 2$일 때 원소 3개가 가장 많아요.",
      },
    },
  ],
};

export default lesson;
