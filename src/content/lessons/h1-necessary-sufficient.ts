/**
 * 명제의 역과 대우, 필요조건과 충분조건(고1 공통수학2).
 * 그림은 앞 레슨과 같다: 명제 = 포함 관계 그림(보라 P가 파란 Q 안에 쏙이면 참).
 * 역 = 두 원 맞바꾸기, 대우 = 두 원의 '바깥'끼리 보기(파란 빗금이 보라 바탕 안에 쏙).
 * 충분조건 = 안쪽 작은 주머니, 필요조건 = 바깥 큰 주머니. 실수 조건은 수직선 막대(SetLogicIntervalNest)로.
 */
import type { Lesson } from "@/content/types";
import type { SetLogicIntervalNestState } from "@/widgets/SetLogicIntervalNest";

const bars = (s: unknown): SetLogicIntervalNestState | null => (s && typeof s === "object" && "pSubQ" in s && "qSubP" in s ? (s as SetLogicIntervalNestState) : null);

const lesson: Lesson = {
  conceptId: "h1-necessary-sufficient",

  hook: {
    title: "땅이 젖었으면 비가 왔을까요?",
    comic: [
      {
        scene: "street",
        actors: [{ who: "junho", mood: "surprised", pose: "point" }, { who: "doyun", mood: "neutral" }],
        lines: [
          { who: "junho", text: "어, 아침인데 길이 다 젖었네?" },
          { who: "doyun", text: "비가 오면 땅이 젖긴 하지." },
        ],
      },
      {
        scene: "street",
        actors: [{ who: "junho", mood: "happy", pose: "cheer" }, { who: "doyun", mood: "thinking", pose: "point" }],
        lines: [
          { who: "junho", text: "그럼 땅이 젖었으니까 밤새 비가 온 거야!" },
          { who: "doyun", text: "저기 가게 앞에서 물청소하는 중인데?" },
        ],
      },
      {
        scene: "street",
        actors: [{ who: "junho", mood: "thinking", pose: "think" }, { who: "pago", pose: "peek", mood: "thinking" }],
        lines: [
          { who: "pago", text: "'땅이 젖었으면 비가 왔다'도 언제나 맞는 말일까요?" },
        ],
      },
    ],
    md: "화살표를 뒤집으면 맞던 말이 틀릴 수 있어요. 아래 그림에서 '역으로 바꾸기'를 눌러 보세요. 빨간 구슬이 생기나요?",
    widget: { widget: "SetLogicIncludeMap", params: { mode: "prop", a: "mul4", b: "mul2", swap: true, lock: true } },
  },

  steps: [
    {
      id: "converse",
      title: "역: 화살표 뒤집기",
      blocks: [
        {
          type: "widget",
          widget: "SetLogicIncludeMap",
          params: { mode: "prop", a: "mul4", b: "mul2", swap: true, options: ["mul4", "mul2", "mul3", "mul6", "div12", "div4"] },
          caption: "'역으로 바꾸기'를 눌러 p와 q를 맞바꿔 보세요. 참·거짓이 어떻게 되나요? 다른 조건으로도 해 보세요.",
        },
        {
          type: "text",
          md: `명제 $p \\to q$에서 가정과 결론을 바꾼 $q \\to p$를 그 명제의 **역**이라고 해요. 그림에서는 **보라 원과 파란 원의 역할을 맞바꾼** 것이에요.

"4의 배수이면 2의 배수이다"는 참이지만, 역 "2의 배수이면 4의 배수이다"는 2, 6, 10이 반례라서 거짓이에요. **명제가 참이어도 역은 참이 아닐 수 있어요.**`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "실수 $x$에 대한 명제 '$x = 2$이면 $x^2 = 4$이다'의 역과 그 참·거짓으로 옳은 것은 어느 것일까요?",
            choices: ["$x^2 = 4$이면 $x = 2$이다 — 참", "$x^2 = 4$이면 $x = 2$이다 — 거짓", "$x \\neq 2$이면 $x^2 \\neq 4$이다 — 참", "$x^2 \\neq 4$이면 $x \\neq 2$이다 — 참"],
            answer: 1,
            hints: ["역은 가정과 결론의 자리만 바꿔요.", "$x^2 = 4$를 만족하는 수 가운데 2가 아닌 것이 있나요?"],
            explain: "역은 '$x^2 = 4$이면 $x = 2$이다'예요. $x = -2$가 반례라서 거짓이에요. 원래 명제는 참이지만 역은 거짓이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "**역** $q \\to p$ = 두 원 맞바꾸기. 원래 명제가 참이어도 역은 거짓일 수 있어요.",
        },
      ],
    },
    {
      id: "contrapositive",
      title: "대우: 바깥끼리 뒤집기",
      blocks: [
        {
          type: "widget",
          widget: "SetLogicIncludeMap",
          params: { mode: "prop", a: "mul4", b: "mul2", notToggle: true, notView: true, options: ["mul4", "mul2", "mul3", "mul6", "div12", "odd"] },
          caption: "보라 바탕(p가 아닌 곳)과 파란 빗금(q가 아닌 곳)을 보세요. 빗금 칠한 구슬은 모두 보라 바탕 위에 있나요? 조건을 바꿔도 그런가요?",
        },
        {
          type: "anim",
          anim: "H1RainWeekContrapositive",
          caption: "한 주를 비 온 날과 땅이 젖은 날로 나눠 봐요. 역과 대우는 각각 참일까요?",
        },
        {
          type: "check",
          key: "contrapositive.see",
          question: {
            kind: "choice",
            prompt: "'서울에 살면 한국에 산다'는 참이에요. 그림의 비와 땅처럼 생각할 때, 이 말에서 저절로 참이 되는 것은 어느 것일까요?",
            choices: ["한국에 살면 서울에 산다", "한국에 살지 않으면 서울에 살지 않는다", "서울에 살지 않으면 한국에 살지 않는다"],
            answer: 1,
            hints: ["한국에 사는 사람을 큰 원, 서울에 사는 사람을 작은 원으로 그려 봐요.", "큰 원 바깥에 있는 사람이 작은 원 안에 있을 수 있나요?"],
            explain: "한국(큰 원) 바깥은 모두 서울(작은 원) 바깥이라 참이에요. 부산에 사는 사람이 있으니 나머지 둘은 거짓이에요.",
          },
        },
        {
          type: "text",
          md: `명제 $p \\to q$의 가정과 결론을 **모두 부정하고 자리를 바꾼** $\\mathord{\\sim}q \\to \\mathord{\\sim}p$를 **대우**라고 해요.

보라 원이 파란 원 안에 쏙 들어가 있으면, 파란 원 **바깥**(빗금)은 저절로 보라 원 **바깥**(보라 바탕) 안에 들어가요. 곧 $P \\subset Q$이면 $Q^{C} \\subset P^{C}$예요. 그래서 명제가 참이면 대우도 참이에요.
거짓일 때도 함께 거짓이에요. p를 '2의 배수', q를 '4의 배수'로 바꿔 보세요. 원래 명제의 반례(빨간 구슬)가 그대로 대우의 반례예요.`,
        },
        {
          type: "callout",
          tone: "idea",
          md: "**대우** $\\mathord{\\sim}q \\to \\mathord{\\sim}p$ = 바깥끼리 뒤집기. 명제와 대우는 **참·거짓이 언제나 같아요.**",
        },
        {
          type: "check",
          key: "contrapositive.2",
          question: {
            kind: "choice",
            prompt: "명제 '$a = 0$이면 $ab = 0$이다'의 **대우**는 어느 것일까요?",
            choices: ["$ab = 0$이면 $a = 0$이다", "$a \\neq 0$이면 $ab \\neq 0$이다", "$ab \\neq 0$이면 $a \\neq 0$이다", "$ab \\neq 0$이면 $a = 0$이다"],
            answer: 2,
            hints: ["대우 = 가정과 결론을 **둘 다** 부정하고 자리를 바꾼 것.", "결론 '$ab = 0$'의 부정이 새 가정이 돼요."],
            explain: "결론의 부정 '$ab \\neq 0$'을 가정으로, 가정의 부정 '$a \\neq 0$'을 결론으로 써요. 곧 '$ab \\neq 0$이면 $a \\neq 0$이다'예요. 원래 명제가 참이니 대우도 참이에요.",
          },
        },
      ],
    },
    {
      id: "sufficient-necessary",
      title: "충분조건과 필요조건: 작은 주머니, 큰 주머니",
      blocks: [
        {
          type: "widget",
          widget: "SetLogicIntervalNest",
          params: { p: { kind: "gt", a: 3 }, q: { kind: "gt", a: 1 }, min: -3, max: 6, show: "ns", swap: true },
          caption: "보라 막대가 파란 그림자 안에 있을 때 값 표시줄은 무엇이라고 읽나요? 끝점을 옮기거나 p와 q를 맞바꿔 보세요.",
        },
        {
          type: "text",
          md: `$p \\to q$가 참일 때 이것을 $p \\Rightarrow q$로 나타내요. 이때 $p$는 $q$이기 위한 **충분조건**, $q$는 $p$이기 위한 **필요조건**이라고 해요.

그림에서는 **안쪽의 작은 쪽(P)이 충분조건, 바깥의 큰 쪽(Q)이 필요조건**이에요.
말로 읽어 보면: $x > 3$이기만 하면 $x > 1$은 **저절로** 돼요(충분해요). 거꾸로 $x > 3$이 되려면 $x > 1$은 **꼭** 있어야 해요(필요해요).`,
        },
        { type: "math", tex: "P \\subset Q \\iff p \\Rightarrow q" },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "실수 $x$에 대하여 $p$: $x = 1$, $q$: $x^2 = 1$일 때, $p$는 $q$이기 위한 어떤 조건일까요?",
            choices: ["충분조건이지만 필요조건은 아니다", "필요조건이지만 충분조건은 아니다", "필요충분조건이다", "어느 것도 아니다"],
            answer: 0,
            hints: ["$P = \\{1\\}$, $Q = \\{-1, 1\\}$이에요. 어느 쪽이 작은 주머니인가요?", "작은 쪽이 충분, 큰 쪽이 필요예요."],
            explain: "$P = \\{1\\} \\subset Q = \\{-1, 1\\}$이라 $p \\Rightarrow q$예요. 그래서 $p$는 충분조건이에요. 하지만 $Q \\not\\subset P$($-1$이 삐져나와요)라서 필요조건은 아니에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$p \\Rightarrow q$이면 $p$ = **충분**조건(작은 주머니), $q$ = **필요**조건(큰 주머니).",
        },
      ],
    },
    {
      id: "iff",
      title: "필요충분조건: 두 막대가 꼭 같을 때",
      blocks: [
        {
          type: "widget",
          widget: "SetLogicIntervalNest",
          params: { p: { kind: "cc", a: -2, b: 2 }, q: { kind: "cc", a: -1, b: 3 }, min: -4, max: 4, show: "ns", lock: ["p"] },
          caption: "파란 막대 q의 두 끝을 끌어 보라 막대와 꼭 같게 만들어 보세요. 값 표시줄이 어떻게 바뀌나요?",
        },
        {
          type: "text",
          md: `$p \\Rightarrow q$이고 $q \\Rightarrow p$이면 $p \\Leftrightarrow q$로 나타내고, $p$는 $q$이기 위한 **필요충분조건**이라고 해요. 그림에서는 두 진리집합이 꼭 같아요: $P = Q$.

예를 들어 '$x^2 = 1$'과 '$x = 1$ 또는 $x = -1$'은 진리집합이 $\\{-1, 1\\}$로 같아서 서로 필요충분조건이에요. 말은 달라도 **같은 조건**인 셈이에요.`,
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "p: $-1 \\le x \\le 2$로 고정되어 있어요. q의 두 끝점을 옮겨 **p가 q이기 위한 필요충분조건**이 되게 해 보세요.",
            widget: "SetLogicIntervalNest",
            params: { p: { kind: "cc", a: -1, b: 2 }, q: { kind: "cc", a: 0, b: 4 }, min: -4, max: 5, show: "ns", lock: ["p"] },
            goal: (s) => {
              const b = bars(s);
              return !!b && b.pSubQ && b.qSubP;
            },
            hints: ["두 막대가 꼭 같아야 해요.", "q의 왼쪽 끝을 $-1$로, 오른쪽 끝을 2로 옮겨요."],
            explain: "q가 $-1 \\le x \\le 2$가 되면 $P = Q$라서 $p \\Rightarrow q$이고 $q \\Rightarrow p$예요. 곧 $p \\Leftrightarrow q$, 필요충분조건이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$p \\Leftrightarrow q$(필요충분조건) ⇔ $P = Q$ ⇔ 두 막대(두 원)가 꼭 겹친다.",
        },
      ],
    },
    {
      id: "reading",
      title: "헷갈리지 않게 읽기",
      blocks: [
        {
          type: "widget",
          widget: "SetLogicIncludeMap",
          params: { mode: "prop", a: "mul6", b: "mul3", swap: true, n: 18, lock: true },
          caption: "6의 배수(보라)와 3의 배수(파랑)예요. 어느 쪽이 안쪽 작은 주머니인가요? 맞바꾸면 무엇이 빨개지나요?",
        },
        {
          type: "text",
          md: `"$p$는 $q$이기 위한 ○○조건"이라는 문장은 화살표 $p \\Rightarrow q$의 **꼬리 쪽이 충분, 머리 쪽이 필요**라고 기억하면 헷갈리지 않아요.

6의 배수 $\\Rightarrow$ 3의 배수이니,

- 6의 배수인 것은 3의 배수이기 위한 **충분**조건(꼬리, 작은 주머니)
- 3의 배수인 것은 6의 배수이기 위한 **필요**조건(머리, 큰 주머니)`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "자연수 $x$에 대하여 '$x$는 3의 배수이다'는 '$x$는 6의 배수이다'이기 위한 어떤 조건일까요?",
            choices: ["충분조건이지만 필요조건은 아니다", "필요조건이지만 충분조건은 아니다", "필요충분조건이다", "어느 것도 아니다"],
            answer: 1,
            hints: ["3의 배수 주머니와 6의 배수 주머니 가운데 어느 쪽이 큰가요?", "큰 주머니 = 필요조건이에요."],
            explain: "6의 배수 $\\Rightarrow$ 3의 배수예요. '3의 배수'는 화살표의 머리, 곧 큰 주머니라서 필요조건이에요. 3은 3의 배수이지만 6의 배수가 아니므로 충분조건은 아니에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "'$p$는 $q$이기 위한'에서 **주어 $p$가 화살표의 출발점**인지 확인해요. $q \\Rightarrow p$인데 $p$를 충분조건이라고 하면 거꾸로 읽은 거예요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "$p \\Rightarrow q$: 꼬리 $p$ = 충분, 머리 $q$ = 필요. 양쪽 다 되면 필요충분.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-wet",
      question: "땅이 젖었으면 왜 비가 왔다고 할 수 없어요?",
      answer: [
        {
          type: "text",
          md: "'비가 오면 땅이 젖는다'는 참이지만, 그 **역** '땅이 젖으면 비가 왔다'는 참이 아니에요. 물청소, 스프링클러, 엎지른 물처럼 땅이 젖었는데 비는 오지 않은 경우(반례)가 있어요. 그림으로 보면 '비 오는 날'은 '땅이 젖는 날'이라는 큰 주머니 안의 작은 주머니예요.",
        },
      ],
      children: [
        {
          id: "why-dry",
          question: "그럼 '땅이 안 젖었으면 비가 안 왔다'는요?",
          answer: [
            {
              type: "text",
              md: "그건 **대우**라서 참이에요. 큰 주머니(땅이 젖음) 바깥에 있으면 그 안의 작은 주머니(비가 옴)에는 절대 들어갈 수 없으니까요.",
            },
          ],
          leadsTo: "h1-proposition",
        },
      ],
    },
    {
      id: "why-contrapositive",
      question: "왜 명제와 대우는 참·거짓이 같아요?",
      answer: [
        {
          type: "text",
          md: "명제 $p \\to q$가 참 ⇔ $P \\subset Q$. 대우 $\\mathord{\\sim}q \\to \\mathord{\\sim}p$가 참 ⇔ $Q^{C} \\subset P^{C}$. 그런데 작은 원이 큰 원 안에 있으면 큰 원의 바깥은 언제나 작은 원의 바깥 안에 있어요. 거꾸로도 그래요. 두 문장은 **같은 그림**을 두 가지로 읽은 것이에요.",
        },
      ],
      children: [
        {
          id: "why-same-counter",
          question: "반례도 정말 같아요?",
          answer: [
            {
              type: "text",
              md: "네. $p \\to q$의 반례는 '$p$이면서 $q$가 아닌 것'이에요. 대우 $\\mathord{\\sim}q \\to \\mathord{\\sim}p$의 반례는 '$\\mathord{\\sim}q$는 만족하는데 $\\mathord{\\sim}p$는 만족하지 않는 것'이에요. '$p$가 아니다'를 만족하지 않는다는 것은 $p$를 만족한다는 뜻이니, 곧 '$q$가 아니면서 $p$인 것'이에요. 같은 구슬이에요.",
            },
          ],
          children: [
            {
              id: "why-double-not",
              question: "'아닌 것이 아닌 것'은 왜 그냥 '그것'이에요?",
              answer: [
                {
                  type: "text",
                  md: "원의 바깥의 바깥은 다시 원의 안이에요. 집합으로 쓰면 $(P^{C})^{C} = P$예요. 그래서 $\\sim(\\mathord{\\sim}p)$는 $p$와 같아요.",
                },
              ],
              leadsTo: "h1-set-operations",
            },
          ],
        },
      ],
    },
    {
      id: "why-names",
      question: "왜 작은 쪽이 '충분'이고 큰 쪽이 '필요'예요?",
      answer: [
        {
          type: "text",
          md: `작은 주머니 P 안에 들어 있기만 하면 큰 주머니 Q에는 **저절로** 들어가요. Q에 들어가기에 P는 '충분'해요.

큰 주머니 Q 밖에 있으면 작은 주머니 P에는 **절대** 들어갈 수 없어요. P에 들어가려면 Q는 '꼭 필요'해요.`,
        },
      ],
      children: [
        {
          id: "why-memorize",
          question: "외우기 쉬운 방법이 있어요?",
          answer: [
            {
              type: "text",
              md: "화살표 $p \\Rightarrow q$를 그리고 **쏘는 쪽(꼬리)은 충분, 맞는 쪽(머리)은 필요**라고 기억해요. 그리고 늘 '작은 원이 큰 원 안에' 그림을 떠올려요. 작은 원이 꼬리예요.",
            },
          ],
          leadsTo: "h1-set",
        },
      ],
    },
    {
      id: "why-use",
      question: "필요조건과 충분조건은 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "문제를 풀 때 '이 조건만 확인하면 끝인가(충분), 아니면 이것은 꼭 있어야 하는 것일 뿐인가(필요)'를 가리는 데 써요. 예를 들어 '정사각형이면 직사각형이다'에서 정사각형은 직사각형이기 위한 충분조건이에요. 직사각형인지 확인하려고 꼭 정사각형일 필요는 없지요.",
        },
        {
          type: "callout",
          tone: "story",
          title: "지원 자격",
          md: "우리나라에서 '만 18세 이상'은 보통 자동차 운전면허를 따기 위한 **필요**조건이에요. 나이만 맞는다고 면허가 나오지는 않으니 충분조건은 아니에요. 시험에 붙어야 하지요.",
        },
      ],
      children: [
        {
          id: "why-range",
          question: "부등식 문제에서는 어떻게 써요?",
          answer: [
            {
              type: "text",
              md: "두 부등식의 해를 수직선 막대로 그리고, 한 막대가 다른 막대의 그림자 안에 들어가도록 끝점의 범위를 정해요. 도전 과제의 보스 문제가 바로 이런 문제예요. 막대 그리기는 일차부등식의 해를 수직선에 나타내던 것과 같아요.",
            },
          ],
          leadsTo: "m2-linear-inequality",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "converse-of",
      title: "역 만들기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "명제 '$x = 3$이면 $x^2 = 9$이다'의 **역**은 어느 것일까요?",
        choices: ["$x^2 = 9$이면 $x = 3$이다", "$x \\neq 3$이면 $x^2 \\neq 9$이다", "$x^2 \\neq 9$이면 $x \\neq 3$이다", "$x = 9$이면 $x^2 = 3$이다"],
        answer: 0,
        hints: ["역은 두 원을 맞바꾸는 것, 곧 가정과 결론의 자리만 바꿔요."],
        explain: "가정 '$x = 3$'과 결론 '$x^2 = 9$'의 자리를 바꾸면 '$x^2 = 9$이면 $x = 3$이다'예요. 셋째 보기는 대우예요.",
      },
    },
    {
      id: "contrapositive-of",
      title: "대우 만들기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "자연수 $x$에 대한 명제 '$x$가 짝수이면 $x^2$은 짝수이다'의 **대우**는 어느 것일까요?",
        choices: ["$x^2$이 짝수이면 $x$는 짝수이다", "$x$가 홀수이면 $x^2$은 홀수이다", "$x^2$이 홀수이면 $x$는 홀수이다", "$x^2$이 홀수이면 $x$는 짝수이다"],
        answer: 2,
        hints: ["대우는 둘 다 부정하고 자리를 바꿔요.", "자연수에서 '짝수가 아니다'는 '홀수이다'예요."],
        explain: "결론 '$x^2$은 짝수'의 부정 '$x^2$은 홀수'가 가정, 가정 '$x$는 짝수'의 부정 '$x$는 홀수'가 결론이 돼요. 곧 '$x^2$이 홀수이면 $x$는 홀수이다'예요.",
      },
    },
    {
      id: "make-necessary",
      title: "필요하지만 충분하지 않게",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "q는 $-1 \\le x \\le 4$로 고정되어 있어요. p의 두 끝점을 옮겨 **p가 q이기 위한 필요조건이지만 충분조건은 아니게** 해 보세요.",
        widget: "SetLogicIntervalNest",
        params: { p: { kind: "cc", a: 0, b: 2 }, q: { kind: "cc", a: -1, b: 4 }, min: -3, max: 6, show: "ns", lock: ["q"] },
        goal: (s) => {
          const b = bars(s);
          return !!b && b.qSubP && !b.pSubQ;
        },
        hints: ["p가 필요조건이려면 $q \\Rightarrow p$, 곧 Q가 작은 주머니여야 해요.", "보라 막대 P가 파란 막대 Q를 다 덮고, 조금 더 길어야 해요."],
        explain: "$q \\Rightarrow p$이면 p가 필요조건이에요. 그러려면 $Q \\subset P$, 곧 보라 막대가 $-1$부터 4까지를 모두 덮어야 해요. 그리고 $P \\neq Q$여야 충분조건이 아니에요. 예: $-2 \\le x \\le 5$.",
      },
    },
    {
      id: "max-a",
      title: "충분조건이 되는 범위",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "두 조건 $p$: $-2 \\le x \\le 3$, $q$: $x \\ge a$에 대하여 $p$가 $q$이기 위한 충분조건이 되도록 하는 실수 $a$의 **최댓값**을 구해 보세요.",
        answer: -2,
        hints: ["$p$가 충분조건 ⇔ $P \\subset Q$, 곧 보라 막대가 파란 그림자 안에 쏙.", "파란 막대 $x \\ge a$의 왼쪽 끝 $a$가 $-2$보다 오른쪽에 있으면 어떻게 될까요?"],
        explain: "$P = \\{x \\mid -2 \\le x \\le 3\\} \\subset Q = \\{x \\mid x \\ge a\\}$가 되려면 $a \\le -2$예요. 그래서 $a$의 최댓값은 $-2$예요. $a = -2$일 때 두 막대의 왼쪽 끝이 둘 다 ●이라 괜찮아요.",
      },
    },
    {
      id: "abs-range",
      title: "막대를 품는 막대",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "두 조건 $p$: $x^2 - 4x + 3 \\le 0$, $q$: $|x - a| \\le 2$에 대하여 $p$가 $q$이기 위한 충분조건이 되도록 하는 **정수** $a$는 모두 몇 개일까요?",
        answer: 3,
        unit: "개",
        hints: ["$x^2 - 4x + 3 = (x - 1)(x - 3)$이에요. $P$를 막대로 그려 보세요.", "$|x - a| \\le 2$ ⇔ $a - 2 \\le x \\le a + 2$예요. 이 막대가 $P$를 품어야 해요."],
        explain: "$P = \\{x \\mid 1 \\le x \\le 3\\}$, $Q = \\{x \\mid a - 2 \\le x \\le a + 2\\}$예요. $P \\subset Q$이려면 $a - 2 \\le 1$이고 $a + 2 \\ge 3$, 곧 $1 \\le a \\le 3$이에요. 정수 $a$는 1, 2, 3으로 3개예요.",
      },
    },
  ],
  outro: [
    {
      scene: "street",
      actors: [{ who: "junho", mood: "surprised" }, { who: "doyun", mood: "happy", pose: "point" }],
      lines: [
        { who: "junho", text: "비가 오면 젖지만, 젖었다고 비 온 건 아니네!" },
        { who: "doyun", text: "오늘 아침은 물청소로 젖은 거였어." },
      ],
    },
    {
      scene: "street",
      actors: [{ who: "doyun", mood: "thinking", pose: "think" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "doyun", text: "대신 땅이 안 젖었으면 비는 안 온 거지?" },
        { who: "pago", text: "맞아요. 역은 거짓일 수 있지만, 명제가 참이면 대우도 참이에요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "H1RainWeekContrapositive" },
    tex: "P \\subset Q \\iff p \\Rightarrow q",
    line: "역은 거짓일 수 있지만 대우는 명제와 참·거짓이 같아요. $p \\Rightarrow q$이면 $p$는 충분, $q$는 필요조건이에요.",
  },
};

export default lesson;
