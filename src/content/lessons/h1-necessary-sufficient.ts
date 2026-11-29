/**
 * 명제의 역과 대우, 필요조건과 충분조건(고1 공통수학2).
 * 진리집합 그림에서 명제·역·대우를 바꿔 보며 "명제와 대우는 늘 같이 간다"를 알아채고,
 * 포함 관계(P ⊂ Q)로 충분조건·필요조건·필요충분조건을 가른다.
 */
import type { Lesson } from "@/content/types";
import type { ConditionVennSorterState } from "@/widgets/ConditionVennSorter";

const venn = (s: unknown): ConditionVennSorterState | null =>
  s && typeof s === "object" && "pSubQ" in s && "qSubP" in s ? (s as ConditionVennSorterState) : null;

const upTo = (n: number) => Array.from({ length: n }, (_, i) => i + 1);

const lesson: Lesson = {
  conceptId: "h1-necessary-sufficient",

  hook: {
    title: "땅이 젖었으니 비가 왔다?",
    md: `'비가 오면 땅이 젖는다'는 맞는 말이에요. 그렇다면 아침에 땅이 젖어 있는 것을 보고 "비가 왔구나" 하고 말해도 될까요? 누가 물을 뿌렸을 수도 있어요.

반대로 '땅이 젖지 않았으면 비가 오지 않았다'는 어떨까요?

아래에서 '$x$가 4의 배수이면 $x$는 짝수이다'를 **명제**, **역**, **대우**로 바꿔 가며 참·거짓을 비교해 보세요.`,
    widget: { widget: "ConditionVennSorter", params: { mode: "prop", p: "mul:4", q: "even", universe: upTo(12), forms: true } },
  },

  steps: [
    {
      id: "converse",
      title: "명제의 역",
      blocks: [
        {
          type: "text",
          md: "명제 $p \\to q$에서 가정과 결론을 서로 바꾼 명제 $q \\to p$를 **역**이라고 해요. '명제'와 '역' 단추를 번갈아 눌러 보세요.",
        },
        {
          type: "widget",
          widget: "ConditionVennSorter",
          params: { mode: "prop", p: "mul:6", q: "mul:3", universe: upTo(18), forms: true },
          caption: "명제가 참일 때 역도 참인가요? 역의 반례는 그림의 어디에 있나요?",
        },
        {
          type: "text",
          md: "$p \\to q$가 참이려면 $P \\subset Q$, 역 $q \\to p$가 참이려면 $Q \\subset P$여야 해요. 두 포함 관계는 서로 다른 이야기예요. 그래서 **명제가 참이어도 역은 참일 수도, 거짓일 수도** 있어요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "명제 '$x = 2$이면 $x^{2} = 4$이다'와 그 역의 참·거짓을 바르게 말한 것은 어느 것일까요?",
            choices: ["명제도 역도 참이다.", "명제는 참이고 역은 거짓이다.", "명제는 거짓이고 역은 참이다.", "명제도 역도 거짓이다."],
            answer: 1,
            hints: ["역은 '$x^{2} = 4$이면 $x = 2$이다'예요.", "$x^{2} = 4$를 만족하는 수를 모두 떠올려 보세요."],
            explain: "$2^{2} = 4$이니 명제는 참이에요. 역 '$x^{2} = 4$이면 $x = 2$이다'는 $x = -2$가 반례라서 거짓이에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "참인 명제를 뒤집어 쓰는 실수가 많아요. '정사각형이면 직사각형이다'는 참이지만 '직사각형이면 정사각형이다'는 거짓이에요. **역은 따로 확인해야** 해요.",
        },
      ],
    },
    {
      id: "contrapositive",
      title: "명제의 대우",
      blocks: [
        {
          type: "text",
          md: "명제 $p \\to q$에서 가정과 결론을 **각각 부정하고 서로 바꾼** 명제 $\\sim q \\to \\sim p$를 **대우**라고 해요. 두 수를 여러 가지로 바꿔 가며 명제와 대우의 참·거짓을 비교해 보세요.",
        },
        {
          type: "widget",
          widget: "ConditionVennSorter",
          params: { mode: "prop", p: "div:6", q: "div:12", universe: upTo(12), adjust: ["p", "q"], pRange: [1, 12], qRange: [1, 12], forms: true },
          caption: "명제는 참인데 대우는 거짓인 경우를 만들 수 있나요? '대우'를 누르면 칠해지는 곳도 보세요.",
        },
        {
          type: "text",
          md: "$P$가 $Q$ 안에 들어 있으면, $Q$의 바깥은 $P$의 바깥 안에 들어 있어요. 거꾸로도 마찬가지예요.",
        },
        {
          type: "math",
          tex: "P \\subset Q \\iff Q^{C} \\subset P^{C}",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "명제 '$x$가 4의 배수이면 $x$는 짝수이다'의 **대우**는 어느 것일까요?",
            choices: ["$x$가 짝수이면 $x$는 4의 배수이다.", "$x$가 4의 배수가 아니면 $x$는 짝수가 아니다.", "$x$가 짝수가 아니면 $x$는 4의 배수가 아니다.", "$x$가 짝수가 아니면 $x$는 4의 배수이다."],
            answer: 2,
            hints: ["가정과 결론을 각각 부정해요.", "그런 다음 자리를 서로 바꿔요."],
            explain: "결론의 부정 '$x$는 짝수가 아니다'가 가정으로, 가정의 부정 '$x$는 4의 배수가 아니다'가 결론으로 가요. 첫째 보기는 역이고, 둘째는 부정만 하고 자리를 바꾸지 않은 것이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "**명제와 그 대우는 참·거짓이 항상 같아요.** 명제가 참이면 대우도 참이고, 명제가 거짓이면 대우도 거짓이에요. 역은 그렇지 않아요.",
        },
      ],
    },
    {
      id: "sufficient-necessary",
      title: "충분조건과 필요조건",
      blocks: [
        {
          type: "text",
          md: `명제 $p \\to q$가 참일 때 $p \\Longrightarrow q$로 써요. 이때

- $p$는 $q$이기 위한 **충분조건**
- $q$는 $p$이기 위한 **필요조건**

이라고 해요. 두 수를 바꿔 가며 $p$가 충분조건이 되는 때와 필요조건이 되는 때를 찾아보세요.`,
        },
        {
          type: "widget",
          widget: "ConditionVennSorter",
          params: { mode: "cond", p: "div:4", q: "div:12", universe: upTo(12), adjust: ["p", "q"], pRange: [1, 12], qRange: [1, 12] },
          caption: "p가 충분조건일 때 P는 Q의 안쪽인가요, 바깥쪽인가요? 필요조건일 때는요?",
        },
        {
          type: "math",
          tex: "\\begin{aligned} P \\subset Q &\\iff p\\text{는 }q\\text{이기 위한 충분조건} \\\\ Q \\subset P &\\iff p\\text{는 }q\\text{이기 위한 필요조건} \\end{aligned}",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "'$x = 1$'은 '$x^{2} = 1$'이기 위한 어떤 조건일까요?",
            choices: ["충분조건이지만 필요조건은 아니다.", "필요조건이지만 충분조건은 아니다.", "필요충분조건이다.", "필요조건도 충분조건도 아니다."],
            answer: 0,
            hints: ["두 조건의 진리집합을 써 보세요.", "$P = \\{1\\}$, $Q = \\{-1, 1\\}$이에요. 어느 쪽이 어느 쪽에 들어가나요?"],
            explain: "$P = \\{1\\}$, $Q = \\{-1, 1\\}$이니 $P \\subset Q$이고 $Q \\not\\subset P$예요. $x = 1$이면 $x^{2} = 1$이기에 충분하지만, $x^{2} = 1$이라고 꼭 $x = 1$인 것은 아니에요($x = -1$).",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "진리집합이 **안쪽(작은 쪽)이면 충분조건**, **바깥쪽(큰 쪽)이면 필요조건**이에요. 안쪽에 있으면 바깥쪽에도 있기에 충분하고, 안쪽에 있으려면 바깥쪽에는 반드시 있어야 해요.",
        },
      ],
    },
    {
      id: "iff",
      title: "필요충분조건",
      blocks: [
        {
          type: "text",
          md: "$p \\Longrightarrow q$이고 $q \\Longrightarrow p$일 때, $p \\Longleftrightarrow q$로 쓰고 $p$는 $q$이기 위한 **필요충분조건**이라고 해요. □ 안의 수를 1부터 차례로 바꾸며 네 가지 경우를 모두 만나 보세요.",
        },
        {
          type: "widget",
          widget: "ConditionVennSorter",
          params: { mode: "cond", p: "mul:3", q: "even", universe: upTo(16), adjust: ["p"], pRange: [1, 8] },
          caption: "필요충분조건이 되는 수는 무엇인가요? 그때 그림은 어떤 모양인가요?",
        },
        {
          type: "math",
          tex: "P = Q \\iff p\\text{는 }q\\text{이기 위한 필요충분조건}",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$x$가 실수일 때, '$x^{2} = 0$'은 '$x = 0$'이기 위한 어떤 조건일까요?",
            choices: ["충분조건이지만 필요조건은 아니다.", "필요조건이지만 충분조건은 아니다.", "필요충분조건이다.", "필요조건도 충분조건도 아니다."],
            answer: 2,
            hints: ["$x^{2} = 0$을 만족하는 실수를 모두 찾아보세요."],
            explain: "제곱해서 0이 되는 실수는 0뿐이니 두 조건의 진리집합이 모두 $\\{0\\}$으로 같아요. $P = Q$이니 필요충분조건이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "필요충분조건인 두 조건은 **같은 것을 다르게 말한 것**이에요. 진리집합이 같으니 하나를 다른 하나로 바꿔 써도 돼요. 방정식을 풀 때 한 줄 한 줄 식을 바꿔 가는 것이 바로 이 일이에요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-converse-fails",
      question: "명제가 참인데 왜 역은 참이 아닐 수 있어요?",
      answer: [
        {
          type: "text",
          md: "'$p$이면 $q$이다'는 $p$인 것들이 모두 $q$라는 말일 뿐, $q$인 것이 $p$**뿐**이라는 말은 아니에요. $q$가 되는 길이 $p$ 말고도 있을 수 있어요. 땅이 젖는 까닭이 비 말고도 있는 것과 같아요.",
        },
        {
          type: "text",
          md: "그림으로는 $P$가 $Q$ 안에 들어 있을 때, $Q$에는 $P$ 밖의 원소가 남아 있을 수 있어요. 그 원소가 역의 반례예요.",
        },
      ],
      children: [
        {
          id: "why-converse-sometimes",
          question: "역도 참인 경우는 언제예요?",
          answer: [
            {
              type: "text",
              md: "$Q$에 $P$ 밖의 원소가 **하나도 남지 않을 때**, 곧 $P = Q$일 때예요. 이때 $p$와 $q$는 서로 필요충분조건이에요. 예를 들어 '삼각형의 세 변의 길이가 같으면 세 각의 크기가 같다'는 명제도 역도 참이에요.",
            },
          ],
          leadsTo: "h1-proposition",
        },
      ],
    },
    {
      id: "why-contrapositive-same",
      question: "대우는 왜 원래 명제와 참·거짓이 늘 같아요?",
      answer: [
        {
          type: "text",
          md: "$p \\to q$가 참이라고 해요. 이제 $q$가 아닌 어떤 것을 하나 잡아요. 만약 그것이 $p$라면 명제에 따라 $q$여야 하는데, $q$가 아니라고 했으니 말이 안 돼요. 그러니 그것은 $p$가 아니에요. 곧 $\\sim q \\to \\sim p$가 참이에요.",
        },
        {
          type: "text",
          md: "반례로 봐도 같아요. $p \\to q$의 반례는 '$p$이면서 $q$가 아닌 것'이고, $\\sim q \\to \\sim p$의 반례는 '$q$가 아니면서 $p$인 것'이에요. **똑같은 원소**예요. 반례가 있으면 둘 다 거짓, 없으면 둘 다 참이에요.",
        },
        {
          type: "widget",
          widget: "ConditionVennSorter",
          params: { mode: "prop", p: "div:8", q: "div:12", universe: upTo(12), adjust: ["p"], pRange: [1, 12], forms: true },
          caption: "'명제'와 '대우'를 번갈아 누르며 빨간 반례 카드를 보세요. 같은 카드인가요?",
        },
      ],
      children: [
        {
          id: "why-complement-flip",
          question: "P ⊂ Q이면 왜 여집합에서는 방향이 뒤집혀요?",
          answer: [
            {
              type: "text",
              md: "$Q$가 $P$보다 넓으니, $Q$의 **바깥**은 $P$의 바깥보다 좁아요. 넓은 원의 바깥에 있는 점은 그 안에 든 작은 원의 바깥에도 있어요. 그래서 $Q^{C} \\subset P^{C}$예요.",
            },
          ],
          leadsTo: "h1-set-operations",
        },
      ],
    },
    {
      id: "why-names",
      question: "왜 이름이 '충분'조건, '필요'조건이에요?",
      answer: [
        {
          type: "text",
          md: "$p \\Longrightarrow q$일 때, $q$가 성립하게 하려면 $p$**만으로 충분**해요. 그래서 $p$가 충분조건이에요. 한편 대우를 보면 $\\sim q \\Longrightarrow \\sim p$이니, $q$가 성립하지 않으면 $p$는 절대 성립할 수 없어요. $p$가 성립하려면 $q$가 **반드시 필요**해요. 그래서 $q$가 필요조건이에요.",
        },
        {
          type: "callout",
          tone: "story",
          title: "운전면허",
          md: "운전면허를 따려면 필기시험에 합격해야 해요. '필기시험 합격'은 면허를 따기 위한 필요조건이에요. 없으면 안 되니까요. 하지만 그것만으로는 충분하지 않아요. 기능시험과 도로주행시험도 남아 있어요.",
        },
      ],
      children: [
        {
          id: "why-which-is-which",
          question: "어느 쪽이 충분이고 어느 쪽이 필요인지 자꾸 헷갈려요.",
          answer: [
            {
              type: "text",
              md: "두 가지만 챙겨요. 첫째, **주어**를 확인해요. '$p$는 $q$이기 위한 ○○조건'에서 따지는 것은 $p$예요. 둘째, 진리집합을 그려요. 주어의 진리집합이 **안쪽**이면 충분조건, **바깥쪽**이면 필요조건이에요. 화살표로는 주어에서 화살이 **나가면** 충분, 주어로 화살이 **들어오면** 필요예요.",
            },
          ],
          leadsTo: "h1-proposition",
        },
      ],
    },
    {
      id: "why-necessary-not-sufficient",
      question: "필요조건이지만 충분조건이 아닌 것은 어떤 거예요?",
      answer: [
        {
          type: "text",
          md: "'네 변의 길이가 모두 같다'는 '정사각형이다'이기 위한 필요조건이에요. 정사각형이면 반드시 네 변의 길이가 같으니까요. 하지만 충분조건은 아니에요. 네 변의 길이가 같아도 각이 직각이 아니면 마름모일 뿐이에요.",
        },
      ],
      children: [
        {
          id: "why-make-iff",
          question: "그럼 무엇을 더하면 필요충분조건이 돼요?",
          answer: [
            {
              type: "text",
              md: "'네 변의 길이가 모두 같고 **네 각의 크기도 모두 같다**'로 하면 정사각형과 필요충분조건이 돼요. 이처럼 어떤 대상을 정확히 가려내는 필요충분조건을 찾는 일이 정의를 세우고 성질을 정리하는 일이에요.",
            },
          ],
          leadsTo: "m2-special-quadrilaterals",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "pick-contrapositive",
      title: "대우 고르기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "명제 '$x > 3$이면 $x > 1$이다'의 **대우**는 어느 것일까요?",
        choices: ["$x > 1$이면 $x > 3$이다.", "$x \\leq 3$이면 $x \\leq 1$이다.", "$x \\leq 1$이면 $x \\leq 3$이다.", "$x < 1$이면 $x < 3$이다."],
        answer: 2,
        hints: ["$x > 1$의 부정은 무엇인가요? 등호에 주의해요.", "부정한 다음 가정과 결론의 자리를 바꿔요."],
        explain: "$x > 1$의 부정은 $x \\leq 1$, $x > 3$의 부정은 $x \\leq 3$이에요. 자리를 바꾸면 '$x \\leq 1$이면 $x \\leq 3$이다'예요. 원래 명제가 참이니 대우도 참이에요.",
      },
    },
    {
      id: "multiple-condition",
      title: "어떤 조건일까",
      level: 1,
      question: {
        kind: "choice",
        prompt: "$x$가 자연수일 때, '$x$는 6의 배수이다'는 '$x$는 3의 배수이다'이기 위한 어떤 조건일까요?",
        choices: ["충분조건이지만 필요조건은 아니다.", "필요조건이지만 충분조건은 아니다.", "필요충분조건이다.", "필요조건도 충분조건도 아니다."],
        answer: 0,
        hints: ["6의 배수의 집합과 3의 배수의 집합 가운데 어느 쪽이 안쪽인가요?"],
        explain: "6의 배수는 모두 3의 배수이니 $P \\subset Q$예요. 하지만 3처럼 3의 배수이면서 6의 배수가 아닌 수가 있어 $Q \\not\\subset P$예요. 충분조건이지만 필요조건은 아니에요.",
      },
    },
    {
      id: "sufficient-only",
      title: "충분조건 만들기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "전체집합은 18 이하의 자연수이고 $q$는 '$x$는 18의 약수이다'예요. $p$가 $q$이기 위한 **충분조건이지만 필요조건은 아니면서**, $P$의 원소가 **가장 많게** □를 맞춰 보세요.",
        widget: "ConditionVennSorter",
        params: { mode: "cond", p: "div:4", q: "div:18", universe: upTo(18), adjust: ["p"], pRange: [1, 18] },
        goal: (s) => {
          const v = venn(s);
          return !!v && v.q === "div:18" && v.pSubQ && !v.equal && v.P.length === 4;
        },
        hints: ["충분조건이려면 $P$가 $Q$ 안에 들어가야 해요. □는 18과 어떤 관계여야 할까요?", "18의 약수 가운데 18이 아닌 수들의 약수의 개수를 비교해요."],
        explain: "□가 18의 약수이면 $P \\subset Q$예요. 18이면 $P = Q$라서 필요충분조건이 돼요. 나머지 1, 2, 3, 6, 9 가운데 약수가 가장 많은 수는 6이에요. $P = \\{1, 2, 3, 6\\}$으로 4개예요.",
      },
    },
    {
      id: "smallest-a",
      title: "충분조건이 되는 a",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "두 조건 '$p$: $1 \\leq x \\leq 5$', '$q$: $x \\leq a$'에 대하여 $p$가 $q$이기 위한 충분조건이 되도록 하는 실수 $a$의 **최솟값**을 구해 보세요.",
        answer: 5,
        hints: ["충분조건이려면 $P \\subset Q$여야 해요. 수직선에 두 진리집합을 그려 보세요.", "$P$의 오른쪽 끝 $x = 5$도 $Q$에 들어가야 해요."],
        explain: "$P = \\{x \\mid 1 \\leq x \\leq 5\\}$가 $Q = \\{x \\mid x \\leq a\\}$ 안에 들어가려면 $5 \\leq a$여야 해요. $a = 5$일 때 $x = 5$도 $x \\leq 5$를 만족하니 최솟값은 5예요.",
      },
    },
    {
      id: "necessary-only",
      title: "필요조건 만들기",
      level: 3,
      question: {
        kind: "puzzle",
        prompt: "전체집합은 24 이하의 자연수이고 $q$는 '$x$는 12의 배수이다'예요. $p$가 $q$이기 위한 **필요조건이지만 충분조건은 아니면서**, $P$의 원소가 **가장 적게** □를 맞춰 보세요.",
        widget: "ConditionVennSorter",
        params: { mode: "cond", p: "mul:5", q: "mul:12", universe: upTo(24), adjust: ["p"], pRange: [2, 12] },
        goal: (s) => {
          const v = venn(s);
          return !!v && v.q === "mul:12" && v.qSubP && !v.equal && v.P.length === 4;
        },
        hints: ["필요조건이려면 $Q$가 $P$ 안에 들어가야 해요. 12와 24가 □의 배수여야 해요.", "□가 클수록 배수는 적어져요. 12는 필요충분조건이 되니 안 돼요."],
        explain: "$Q = \\{12, 24\\}$가 $P$ 안에 들어가려면 □가 12의 약수여야 해요. 12이면 $P = Q$예요. 그다음으로 큰 6일 때 $P = \\{6, 12, 18, 24\\}$로 원소가 4개, 가장 적어요.",
      },
    },
    {
      id: "contrapositive-judge",
      title: "대우로 판단하기",
      level: 3,
      question: {
        kind: "choice",
        prompt: "실수 $x$, $y$에 대하여 명제 '$x + y > 2$이면 $x > 1$ 또는 $y > 1$이다'의 대우와 참·거짓을 바르게 짝 지은 것은 어느 것일까요?",
        choices: [
          "대우: $x \\leq 1$ 또는 $y \\leq 1$이면 $x + y \\leq 2$이다. 거짓",
          "대우: $x \\leq 1$ 그리고 $y \\leq 1$이면 $x + y \\leq 2$이다. 참",
          "대우: $x > 1$ 또는 $y > 1$이면 $x + y > 2$이다. 거짓",
          "대우: $x \\leq 1$ 그리고 $y \\leq 1$이면 $x + y < 2$이다. 거짓",
        ],
        answer: 1,
        hints: ["'또는'을 부정하면 무엇이 되나요?", "$x \\leq 1$이고 $y \\leq 1$일 때 두 부등식을 변끼리 더해 보세요."],
        explain: "'$x > 1$ 또는 $y > 1$'의 부정은 '$x \\leq 1$ 그리고 $y \\leq 1$'이고, '$x + y > 2$'의 부정은 '$x + y \\leq 2$'예요. $x \\leq 1$, $y \\leq 1$을 변끼리 더하면 $x + y \\leq 2$이니 대우가 참이고, 따라서 원래 명제도 참이에요. 원래 명제를 바로 따지는 것보다 대우가 훨씬 쉬워요.",
      },
    },
  ],
};

export default lesson;
