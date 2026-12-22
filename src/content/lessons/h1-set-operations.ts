/**
 * 집합의 연산(고1 공통수학2).
 * 한 가지 그림을 끝까지 쓴다: 벤 다이어그램 칠하기(SetLogicRegionPainter).
 * 원소는 앞 레슨(h1-set)처럼 구슬이라고 부른다(화면에도 둥근 구슬로 보인다). 세는 말은 '개'.
 * 전체 U = 큰 상자, A = 보라 원(2의 배수), B = 파란 원(3의 배수), 칠한 곳 = 노랑.
 * 합집합·교집합·여집합·차집합은 '어느 칸을 칠하느냐'일 뿐이고, 같은 칸에 이름이 둘 나오면 두 식이 같은 집합이다.
 */
import type { Lesson } from "@/content/types";
import type { SetLogicRegionPainterState } from "@/widgets/SetLogicRegionPainter";

const paint = (s: unknown): SetLogicRegionPainterState | null => (s && typeof s === "object" && "mask" in s && "painted" in s ? (s as SetLogicRegionPainterState) : null);

/** 1~10, A = 2의 배수, B = 3의 배수(위젯 기본값) */
const BASE = { U: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], A: [2, 4, 6, 8, 10], B: [3, 6, 9] };

const lesson: Lesson = {
  conceptId: "h1-set-operations",

  hook: {
    title: "2의 배수 또는 3의 배수",
    comic: [
      {
        scene: "classroom",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "junho", mood: "proud", pose: "cheer" }],
        prop: { anim: "H1SetMarbles" },
        lines: [
          { who: "doyun", text: "1부터 10까지 번호 구슬 중에 2의 배수나 3의 배수를 모두 골라 봐." },
          { who: "junho", text: "2의 배수 5개, 3의 배수 3개. $5 + 3 = 8$개지!" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "minseo", mood: "worried", pose: "think" }, { who: "junho", mood: "surprised" }],
        lines: [
          { who: "minseo", text: "직접 골라 보니 7개밖에 없는데?" },
          { who: "junho", text: "어? 분명히 8개였는데!" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "harin", mood: "thinking", pose: "think" }, { who: "pago", pose: "peek", mood: "thinking" }],
        lines: [
          { who: "harin", text: "5개도 3개도 맞게 셌는데…" },
          { who: "pago", text: "더하면 8개인데, 왜 구슬은 7개뿐일까요?" },
        ],
      },
    ],
    md: "아래 그림에서 보라 원은 2의 배수, 파란 원은 3의 배수예요. 칸을 눌러 칠하며 **2의 배수 또는 3의 배수**인 구슬을 세어 보세요.",
    widget: { widget: "SetLogicRegionPainter", params: BASE },
  },

  steps: [
    {
      id: "union",
      title: "합집합: 둘 중 하나라도",
      blocks: [
        {
          type: "widget",
          widget: "SetLogicRegionPainter",
          params: BASE,
          caption: "보라 원 안의 칸과 파란 원 안의 칸을 모두 칠해 보세요(겹친 칸도). 칠한 곳의 이름이 무엇으로 나오나요?",
        },
        {
          type: "text",
          md: `A 또는 B에 속하는 원소를 모두 모은 집합을 A와 B의 **합집합**이라 하고 $A \\cup B$로 써요. 그림에서는 **두 원을 통째로** 칠한 곳이에요.

2의 배수 또는 3의 배수인 구슬은 $\\{2, 3, 4, 6, 8, 9, 10\\}$으로 7개예요. 8개가 아닌 이유는 마지막 단계에서 알아봐요.`,
        },
        { type: "math", tex: "A \\cup B = \\{x \\mid x \\in A \\text{ 또는 } x \\in B\\}" },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$A = \\{1, 2, 3\\}$, $B = \\{3, 4\\}$일 때 $A \\cup B$는 어느 것일까요?",
            choices: ["$\\{3\\}$", "$\\{1, 2, 3, 4\\}$", "$\\{1, 2, 3, 3, 4\\}$", "$\\{1, 2, 4\\}$"],
            answer: 1,
            hints: ["두 원을 통째로 칠하면 어떤 구슬이 칠해질까요?", "겹친 3은 몇 번 써야 할까요?"],
            explain: "두 주머니의 구슬을 모두 모으면 1, 2, 3, 4예요. 3은 양쪽에 있지만 구슬 하나라서 한 번만 써요. 그래서 $A \\cup B = \\{1, 2, 3, 4\\}$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "**합집합** $A \\cup B$ = 두 원을 통째로 칠한 곳 = 'A **또는** B'.",
        },
      ],
    },
    {
      id: "intersection",
      title: "교집합: 둘 다",
      blocks: [
        {
          type: "widget",
          widget: "SetLogicRegionPainter",
          params: BASE,
          caption: "두 원이 겹친 칸만 칠해 보세요. 어떤 구슬이 칠해지나요?",
        },
        {
          type: "text",
          md: `A에도 속하고 B에도 속하는 원소의 집합을 **교집합**이라 하고 $A \\cap B$로 써요. 그림에서는 **두 원이 겹친 칸**이에요. 2의 배수이면서 3의 배수인 구슬은 $\\{6\\}$이에요.

겹친 칸이 텅 빈 경우도 있어요. 아래 그림처럼 홀수와 짝수는 겹치는 원소가 없어서 두 원이 떨어져 있어요. 이렇게 $A \\cap B = \\varnothing$일 때 A와 B는 **서로소**라고 해요.`,
        },
        {
          type: "widget",
          widget: "SetLogicIncludeMap",
          params: { a: "odd", b: "even", lock: true },
          caption: "홀수 주머니와 짝수 주머니. 겹친 칸이 있나요?",
        },
        { type: "math", tex: "A \\cap B = \\{x \\mid x \\in A \\text{ 그리고 } x \\in B\\}" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$A$는 12의 약수의 집합, $B$는 18의 약수의 집합이에요. $n(A \\cap B)$를 구해 보세요.",
            answer: 4,
            unit: "개",
            hints: ["$A = \\{1, 2, 3, 4, 6, 12\\}$, $B = \\{1, 2, 3, 6, 9, 18\\}$이에요.", "두 주머니에 모두 들어 있는 구슬만 골라요."],
            explain: "$A \\cap B = \\{1, 2, 3, 6\\}$이라서 4개예요. 이것이 12와 18의 공약수이고, 가장 큰 6이 최대공약수예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "**교집합** $A \\cap B$ = 겹친 칸 = 'A **그리고** B'. 겹친 칸이 비면($A \\cap B = \\varnothing$) **서로소**.",
        },
      ],
    },
    {
      id: "complement",
      title: "전체집합과 여집합: 바깥 칠하기",
      blocks: [
        {
          type: "widget",
          widget: "SetLogicRegionPainter",
          params: BASE,
          caption: "보라 원 A의 바깥을 모두 칠해 보세요. 파란 원 안이라도 A 밖이면 칠해요.",
        },
        {
          type: "text",
          md: `우리가 생각하는 대상 전체(여기서는 1부터 10까지)를 **전체집합**이라 하고 $U$로 써요. 그림에서 원들을 담은 **큰 상자**예요.

$U$의 원소 가운데 A에 속하지 않는 것의 집합을 A의 **여집합**이라 하고 $A^{C}$로 써요. 그림에서는 **A 원의 바깥 전부**예요. 여기서는 $A^{C} = \\{1, 3, 5, 7, 9\\}$예요.`,
        },
        { type: "math", tex: "A^{C} = \\{x \\mid x \\in U \\text{ 그리고 } x \\notin A\\}" },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$U = \\{1, 2, 3, 4, 5, 6\\}$, $A = \\{1, 2, 3\\}$일 때 $A^{C}$는 어느 것일까요?",
            choices: ["$\\{1, 2, 3\\}$", "$\\{4, 5, 6\\}$", "$\\varnothing$", "$\\{1, 2, 3, 4, 5, 6\\}$"],
            answer: 1,
            hints: ["큰 상자 U 안에서 A 원의 바깥에 있는 구슬은 무엇일까요?"],
            explain: "U의 원소 가운데 A에 없는 것은 4, 5, 6이에요. 그래서 $A^{C} = \\{4, 5, 6\\}$이에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "여집합은 **큰 상자 U가 정해져야** 정해져요. A가 짝수의 집합이어도 U가 1~10이면 $A^{C} = \\{1, 3, 5, 7, 9\\}$이고, U가 1~20이면 $A^{C}$에 11, 13, …, 19도 들어가요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "**여집합** $A^{C}$ = 큰 상자 U 안에서 A 원의 바깥. 언제나 $A \\cup A^{C} = U$, $A \\cap A^{C} = \\varnothing$.",
        },
      ],
    },
    {
      id: "difference",
      title: "차집합: 이름이 둘인 칸",
      blocks: [
        {
          type: "widget",
          widget: "SetLogicRegionPainter",
          params: BASE,
          caption: "A에는 있고 B에는 없는 칸(A에만 있는 칸)만 칠해 보세요. 이름이 몇 개 나오나요?",
        },
        {
          type: "text",
          md: `A에는 속하지만 B에는 속하지 않는 원소의 집합을 **차집합**이라 하고 $A - B$로 써요. 2의 배수 가운데 3의 배수가 아닌 것, 곧 $A - B = \\{2, 4, 8, 10\\}$이에요.

같은 칸에 $A \\cap B^{C}$라는 이름도 함께 나와요. 'A 안에 있으면서 B 바깥'이니까요. **칠한 곳이 같으면 같은 집합**이에요.`,
        },
        { type: "math", tex: "A - B = A \\cap B^{C}" },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$A = \\{1, 2, 3, 4\\}$, $B = \\{3, 4, 5\\}$일 때 $A - B$는 어느 것일까요?",
            choices: ["$\\{1, 2\\}$", "$\\{5\\}$", "$\\{3, 4\\}$", "$\\{1, 2, 5\\}$"],
            answer: 0,
            hints: ["A 주머니에서 B에도 있는 구슬을 꺼내요.", "3과 4는 B에도 있어요."],
            explain: "A의 1, 2, 3, 4 가운데 B에도 있는 3, 4를 빼면 $A - B = \\{1, 2\\}$예요. $\\{5\\}$는 $B - A$예요. 차집합은 순서를 바꾸면 달라져요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "**차집합** $A - B$ = A 원에서 B와 겹친 칸을 뺀 곳 $= A \\cap B^{C}$. **칠한 곳이 같으면 같은 집합**이에요. 그래서 $A \\cup B = B \\cup A$, $A \\cap B = B \\cap A$처럼 순서를 바꿔도 같지만(교환법칙), 차집합은 순서를 바꾸면 칠하는 칸이 달라져요.",
        },
      ],
    },
    {
      id: "de-morgan",
      title: "드모르간의 법칙: 바깥을 칠하면 바뀌는 기호",
      blocks: [
        {
          type: "widget",
          widget: "SetLogicRegionPainter",
          params: BASE,
          caption: "'두 원 바깥 칸' 하나만 칠해 보세요. 이름이 몇 개 나오나요?",
        },
        {
          type: "text",
          md: `두 원 바깥만 칠하면 $(A \\cup B)^{C}$와 $A^{C} \\cap B^{C}$가 함께 나와요. 'A 또는 B'의 바깥은 'A 바깥이면서 B 바깥'과 같은 칸이에요.

반대로 **겹친 칸만 빼고** 모두 칠하면 $(A \\cap B)^{C}$와 $A^{C} \\cup B^{C}$가 나와요. 여집합을 씌우면 $\\cup$와 $\\cap$가 서로 바뀌어요. 이것을 **드모르간의 법칙**이라고 해요.`,
        },
        { type: "math", tex: "(A \\cup B)^{C} = A^{C} \\cap B^{C}" },
        { type: "math", tex: "(A \\cap B)^{C} = A^{C} \\cup B^{C}" },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "칸을 칠해 $A^{C} \\cup B^{C}$를 만들어 보세요.",
            widget: "SetLogicRegionPainter",
            params: BASE,
            goal: (s) => {
              const p = paint(s);
              return !!p && p.mask === 13;
            },
            hints: ["$A^{C}$는 보라 원 바깥, $B^{C}$는 파란 원 바깥이에요.", "둘 중 **하나라도** 바깥인 칸을 모두 칠해요. 어느 칸만 안 칠하게 될까요?"],
            explain: "보라 원 바깥이거나 파란 원 바깥인 칸은 겹친 칸만 빼고 모두예요. 그래서 $A^{C} \\cup B^{C} = (A \\cap B)^{C} = \\{1, 2, 3, 4, 5, 7, 8, 9, 10\\}$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "**드모르간의 법칙**: 여집합을 씌우면 $\\cup$와 $\\cap$가 서로 바뀌어요. 칠한 그림이 같으니 같은 집합이에요.",
        },
      ],
    },
    {
      id: "count",
      title: "원소의 개수: 두 번 센 것 빼기",
      blocks: [
        {
          type: "widget",
          widget: "SetLogicRegionPainter",
          params: { ...BASE, count: true, countOn: true, mask: 7 },
          caption: "보라 테두리(A에 듦)와 파란 테두리(B에 듦)를 세어 보세요. 테두리가 두 겹인 구슬은 어디에 있나요?",
        },
        {
          type: "anim",
          anim: "H1VennDoubleCount",
          caption: "두 원의 구슬을 따로 세어 칩을 놓아 봐요. 칩 수와 구슬 수는 같나요?",
        },
        {
          type: "text",
          md: `$n(A) + n(B) = 5 + 3 = 8$인데, 칠한 $A \\cup B$에는 구슬이 7개예요. 겹친 칸의 6에는 **보라 테두리와 파란 테두리가 두 겹**으로 둘러져 있어요. 따로 세면 6을 두 번 세게 돼요.

그래서 두 번 센 겹친 칸을 한 번 빼 줘요.`,
        },
        { type: "math", tex: "n(A \\cup B) = n(A) + n(B) - n(A \\cap B)" },
        {
          type: "check",
          key: "count.3",
          question: {
            kind: "numeric",
            prompt: "어느 반 학생 가운데 축구를 좋아하는 학생이 18명, 농구를 좋아하는 학생이 15명, 둘 다 좋아하는 학생이 7명이에요. 축구나 농구 가운데 **적어도 하나**를 좋아하는 학생은 몇 명일까요?",
            answer: 26,
            unit: "명",
            hints: ["'적어도 하나' = 합집합이에요.", "둘 다 좋아하는 7명은 18명에도, 15명에도 들어 있어요."],
            explain: "$n(A \\cup B) = 18 + 15 - 7 = 26$명이에요. 둘 다 좋아하는 7명을 두 번 세지 않도록 한 번 뺐어요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$n(A \\cup B) = n(A) + n(B) - n(A \\cap B)$. 서로소이면 $n(A \\cap B) = 0$이라 그냥 더해요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-subtract",
      question: "$n(A \\cup B)$를 셀 때 왜 겹친 부분을 빼요?",
      answer: [
        {
          type: "text",
          md: "$n(A)$를 셀 때 겹친 칸의 구슬을 한 번 세고, $n(B)$를 셀 때 그 구슬을 또 세요. 그래서 $n(A) + n(B)$는 겹친 칸을 **두 번** 센 수예요. 한 번만 세려면 두 번째 센 것, 곧 $n(A \\cap B)$를 빼야 해요.",
        },
        { type: "widget", widget: "SetLogicRegionPainter", params: { ...BASE, count: true, countOn: true }, caption: "테두리가 두 겹인 구슬을 찾아보세요." },
      ],
      children: [
        {
          id: "why-disjoint-add",
          question: "A와 B가 서로소이면요?",
          answer: [
            {
              type: "text",
              md: "겹친 칸이 비어서 두 번 센 구슬이 없어요. 그래서 $n(A \\cup B) = n(A) + n(B)$로 그냥 더해요. '동시에 일어나지 않는 두 경우의 수를 더한다'는 합의 법칙이 바로 이것이에요.",
            },
          ],
          leadsTo: "h1-sum-product-rule",
        },
      ],
    },
    {
      id: "why-universe",
      question: "여집합은 왜 전체집합이 있어야 해요?",
      answer: [
        {
          type: "text",
          md: "'A의 바깥'이라고 하면 바깥이 어디까지인지 정해야 해요. 짝수의 바깥이 1부터 10까지의 홀수인지, 1부터 100까지의 홀수인지, 아니면 사과·연필까지인지 알 수 없으니까요. 그래서 먼저 **큰 상자 U**를 정하고 그 안에서만 바깥을 봐요.",
        },
      ],
      children: [
        {
          id: "why-difference-no-u",
          question: "그럼 차집합은 U가 없어도 돼요?",
          answer: [
            {
              type: "text",
              md: "네. $A - B$는 **A 주머니 안에서만** 'B에도 있는 구슬'을 빼는 것이라 바깥을 볼 일이 없어요. $A - B = A \\cap B^{C}$로 쓸 때만 U가 필요하고, 어떤 U를 골라도 결과는 같아요.",
            },
          ],
          leadsTo: "h1-set",
        },
      ],
    },
    {
      id: "why-de-morgan",
      question: "왜 $(A \\cup B)^{C}$가 $A^{C} \\cap B^{C}$랑 같아요?",
      answer: [
        {
          type: "text",
          md: `말로 바꿔 보면 쉬워요. $(A \\cup B)^{C}$는 'A 또는 B'가 **아닌** 것, 곧 'A에도 B에도 없는 것'이에요. $A^{C} \\cap B^{C}$는 'A에 없고 **그리고** B에도 없는 것'이에요. 같은 말이에요.

그림으로는 둘 다 **두 원 바깥 칸**이에요.`,
        },
      ],
      children: [
        {
          id: "why-swap",
          question: "여집합을 씌우면 왜 '또는'이 '그리고'로 바뀌어요?",
          answer: [
            {
              type: "text",
              md: "'둘 가운데 **하나라도** 맞다'가 틀리려면, **둘 다** 틀려야 해요. 반대로 '둘 **다** 맞다'가 틀리려면 하나만 틀려도 돼요. 그래서 '아니다'를 붙이면 '하나라도(또는)'와 '둘 다(그리고)'가 서로 자리를 바꿔요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-use",
      question: "집합의 연산은 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "조건을 엮는 곳이면 어디에나 써요. 도서관 검색에서 '그리고(AND)'는 교집합, '또는(OR)'은 합집합, '제외(NOT)'는 차집합이에요. 설문 조사에서 '둘 다 좋아하는 사람', '적어도 하나를 좋아하는 사람'을 셀 때도 써요.",
        },
      ],
      children: [
        {
          id: "why-probability",
          question: "확률에서도 써요?",
          answer: [
            {
              type: "text",
              md: "네. 중학교에서 '두 사건이 동시에 일어나지 않을 때 A 또는 B가 일어날 확률은 두 확률의 합'이라고 배웠지요. 사건을 집합으로 보면 서로소인 두 집합의 합집합이에요. 겹칠 때는 이 레슨처럼 겹친 부분을 한 번 빼요.",
            },
          ],
          leadsTo: "m2-probability-rules",
        },
      ],
    },
    {
      id: "why-gcd",
      question: "공약수와 교집합은 같은 거예요?",
      answer: [
        {
          type: "text",
          md: "네. 두 수의 **공약수의 집합 = 약수 집합끼리의 교집합**이에요. 12의 약수와 18의 약수의 교집합은 $\\{1, 2, 3, 6\\}$이고, 그 가운데 가장 큰 6이 최대공약수예요.",
        },
      ],
      children: [
        {
          id: "why-lcm",
          question: "공배수도 교집합이에요?",
          answer: [
            {
              type: "text",
              md: "네. 4의 배수 $\\{4, 8, 12, 16, 20, 24, \\cdots\\}$와 6의 배수 $\\{6, 12, 18, 24, \\cdots\\}$의 교집합 $\\{12, 24, 36, \\cdots\\}$이 공배수예요. 끝없이 이어지는 무한집합이라 '가장 큰 것'은 없고, 가장 작은 12가 최소공배수예요.",
            },
          ],
          leadsTo: "m1-gcd-lcm",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "paint-intersection",
      title: "둘 다인 곳",
      level: 1,
      question: {
        kind: "puzzle",
        prompt: "U는 1부터 10까지, A는 6 이하의 수, B는 짝수의 집합이에요. 칸을 칠해 $A \\cap B$를 만들어 보세요.",
        widget: "SetLogicRegionPainter",
        params: { U: BASE.U, A: [1, 2, 3, 4, 5, 6], B: [2, 4, 6, 8, 10] },
        goal: (s) => {
          const p = paint(s);
          return !!p && p.mask === 2;
        },
        hints: ["교집합은 '그리고', 곧 두 원에 모두 들어 있는 곳이에요.", "두 원이 겹친 칸 하나만 칠해요."],
        explain: "6 이하이면서 짝수인 수는 2, 4, 6이라서 $A \\cap B = \\{2, 4, 6\\}$이에요. 두 원이 겹친 칸이에요.",
      },
    },
    {
      id: "complement-odd",
      title: "바깥 찾기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "$U = \\{1, 2, 3, 4, 5, 6, 7, 8\\}$, $A = \\{1, 3, 5, 7\\}$일 때 $A^{C}$는 어느 것일까요?",
        choices: ["$\\{1, 3, 5, 7\\}$", "$\\{2, 4, 6, 8\\}$", "$\\{2, 4, 6\\}$", "$\\varnothing$"],
        answer: 1,
        hints: ["큰 상자 U 안에서 A 원의 바깥을 찾아요."],
        explain: "U의 원소 가운데 A에 없는 것은 2, 4, 6, 8이에요. 그래서 $A^{C} = \\{2, 4, 6, 8\\}$이에요.",
      },
    },
    {
      id: "neither",
      title: "둘 다 아닌 학생",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "35명인 반에서 안경을 쓴 학생은 12명, 운동부 학생은 10명, 안경을 쓴 운동부 학생은 4명이에요. 안경도 쓰지 않고 운동부도 아닌 학생은 몇 명일까요?",
        answer: 17,
        unit: "명",
        hints: ["먼저 '안경을 쓰거나 운동부인 학생', 곧 $n(A \\cup B)$를 구해요.", "구하는 것은 두 원 바깥, 곧 $n((A \\cup B)^{C}) = 35 - n(A \\cup B)$예요."],
        explain: "$n(A \\cup B) = 12 + 10 - 4 = 18$명이라서 두 원 바깥은 $35 - 18 = 17$명이에요.",
      },
    },
    {
      id: "paint-expression",
      title: "식을 그림으로",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "U는 1부터 12까지, A는 12의 약수, B는 짝수의 집합이에요. 칸을 칠해 $(A \\cup B) \\cap B^{C}$를 만들어 보세요.",
        widget: "SetLogicRegionPainter",
        params: { U: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], A: [1, 2, 3, 4, 6, 12], B: [2, 4, 6, 8, 10, 12], showNames: false },
        goal: (s) => {
          const p = paint(s);
          return !!p && p.mask === 1;
        },
        hints: ["$A \\cup B$는 두 원 통째, $B^{C}$는 파란 원 바깥이에요.", "두 곳에 **모두** 들어가는 칸만 남겨요."],
        explain: "두 원 통째($A \\cup B$) 가운데 파란 원 바깥($B^{C}$)인 칸은 'A에만 있는 칸'이에요. 곧 $(A \\cup B) \\cap B^{C} = A - B = \\{1, 3\\}$이에요.",
      },
    },
    {
      id: "find-intersection",
      title: "겹친 칸의 크기",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$n(U) = 50$, $n(A) = 30$, $n(B) = 25$, $n(A^{C} \\cap B^{C}) = 5$일 때 $n(A \\cap B)$를 구해 보세요.",
        answer: 10,
        hints: ["$A^{C} \\cap B^{C}$는 드모르간의 법칙으로 어떤 집합과 같을까요?", "$A^{C} \\cap B^{C} = (A \\cup B)^{C}$이니 $n(A \\cup B) = 50 - 5$예요."],
        explain: "$A^{C} \\cap B^{C} = (A \\cup B)^{C}$라서 $n(A \\cup B) = 50 - 5 = 45$예요. $45 = 30 + 25 - n(A \\cap B)$에서 $n(A \\cap B) = 10$이에요.",
      },
    },
  ],
  outro: [
    {
      scene: "classroom",
      actors: [{ who: "minseo", mood: "happy", pose: "point" }, { who: "junho", mood: "surprised" }],
      lines: [
        { who: "minseo", text: "6은 2의 배수이면서 3의 배수라서 두 번 셌어." },
        { who: "junho", text: "그래서\n$5 + 3 - 1 = 7$개구나!" },
      ],
    },
    {
      scene: "classroom",
      actors: [{ who: "doyun", mood: "thinking", pose: "think" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "doyun", text: "축구랑 농구를 둘 다 좋아하는 친구도 한 번만 세야겠네." },
        { who: "pago", text: "맞아요. 두 번 센 겹친 칸을 한 번 빼면 돼요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "H1VennDoubleCount" },
    tex: "\\begin{gathered} n(A \\cup B) \\\\ = n(A) + n(B) - n(A \\cap B) \\end{gathered}",
    line: "칸을 칠하면 합집합·교집합·여집합·차집합이 보여요. 개수는 겹친 칸을 한 번 빼요.",
  },
};

export default lesson;
