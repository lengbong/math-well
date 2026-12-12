/**
 * 집합의 뜻과 포함 관계(고1 공통수학2).
 * 한 가지 그림을 끝까지 쓴다: 집합 = 보라 주머니(원), 원소 = 주머니 속 구슬.
 * 포함 관계 = 작은 원이 큰 원 안에 쏙 들어간 그림(SetLogicIncludeMap이 관계에 따라 모양을 바꿔 그린다).
 * 부분집합의 개수는 구슬마다 '넣는다/뺀다'를 고르는 주머니 모양 모으기(SetLogicBagBuilder collect)로 센다.
 */
import type { Lesson } from "@/content/types";
import type { SetLogicBagBuilderState } from "@/widgets/SetLogicBagBuilder";
import type { SetLogicIncludeMapState } from "@/widgets/SetLogicIncludeMap";

const bag = (s: unknown): SetLogicBagBuilderState | null => (s && typeof s === "object" && "members" in s && "found" in s ? (s as SetLogicBagBuilderState) : null);
const map = (s: unknown): SetLogicIncludeMapState | null => (s && typeof s === "object" && "rel" in s && "aSubB" in s ? (s as SetLogicIncludeMapState) : null);
const same = (xs: string[], ys: string[]) => xs.length === ys.length && xs.every((x, i) => x === ys[i]);

const lesson: Lesson = {
  conceptId: "h1-set",

  hook: {
    title: "누구를 주머니에 넣을까요?",
    comic: [
      {
        scene: "classroom",
        actors: [{ who: "teacher", mood: "neutral", pose: "point" }, { who: "junho", mood: "proud", pose: "cheer" }],
        lines: [
          { who: "teacher", text: "키가 큰 학생은 앞으로 나오세요." },
          { who: "junho", text: "170 cm인 저는 당연히 나가야죠!" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "doyun", mood: "thinking", pose: "think" }, { who: "minseo", mood: "worried" }],
        lines: [
          { who: "doyun", text: "180 cm는 넘어야 큰 거 아냐?" },
          { who: "minseo", text: "누가 나갈지 사람마다 다르네." },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "harin", mood: "thinking", pose: "think" }, { who: "pago", pose: "peek", mood: "thinking" }],
        lines: [
          { who: "harin", text: "왜 다들 고르는 사람이 다르지?" },
          { who: "pago", text: "누가 골라도 똑같은 모임이 되려면 무엇이 필요할까요?" },
        ],
      },
    ],
    md: "아래 구슬 가운데 **12의 약수**를 골라 주머니에 넣어 보세요. 몇 개가 들어가나요?",
    widget: { widget: "SetLogicBagBuilder", params: { rule: "12의 약수" } },
  },

  steps: [
    {
      id: "bag",
      title: "집합: 기준이 분명한 주머니",
      blocks: [
        {
          type: "widget",
          widget: "SetLogicBagBuilder",
          params: { rule: "12의 약수" },
          caption: "12의 약수를 모두 주머니에 넣어 보세요. 다 넣으면 값 표시줄에 무엇이 쓰이나요?",
        },
        {
          type: "text",
          md: `12를 나누어떨어지게 하는 수(약수)는 1, 2, 3, 4, 6, 12예요. 누가 해도 이 여섯 개의 구슬이 들어가요.

이렇게 **넣을지 말지 기준이 분명한 대상들의 모임**을 **집합**이라고 해요. 주머니 속 구슬 하나하나는 그 집합의 **원소**라고 해요.
"큰 수의 모임", "예쁜 꽃의 모임"은 사람마다 넣는 것이 달라서 집합이 아니에요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "다음 가운데 **집합인 것**은 어느 것일까요?",
            choices: ["아름다운 꽃의 모임", "10보다 작은 홀수의 모임", "키가 큰 학생의 모임", "수학을 잘하는 사람의 모임"],
            answer: 1,
            hints: ["누가 골라도 똑같이 고를 수 있는 모임은 어느 것일까요?", "'아름답다', '크다', '잘한다'는 사람마다 기준이 달라요."],
            explain: "10보다 작은 홀수는 1, 3, 5, 7, 9로 누구에게나 똑같아요. 나머지 셋은 기준이 사람마다 달라서 집합이 아니에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "**집합** = 넣을지 말지 기준이 분명한 주머니, **원소** = 그 주머니 속 구슬 하나하나.",
        },
      ],
    },
    {
      id: "symbols",
      title: "그림에 이름 붙이기: ∈, ∉, { }",
      blocks: [
        {
          type: "widget",
          widget: "SetLogicBagBuilder",
          params: { rule: "12의 약수", initial: [1, 2, 3, 4, 6, 12] },
          caption: "주머니 안 구슬 하나를 눌러 꺼냈다가 다시 넣어 보세요. 값 표시줄의 기호가 어떻게 바뀌나요?",
        },
        {
          type: "text",
          md: `구슬 4가 주머니 A 안에 있으면 "4는 집합 A의 원소이다"라고 하고 $4 \\in A$로 써요. 구슬 5처럼 주머니 밖에 있으면 $5 \\notin A$로 써요(빗금 = 아니다).

주머니 속을 글로 적는 방법은 두 가지예요. 구슬을 하나하나 늘어놓는 **원소나열법**, 그리고 넣는 기준을 적는 **조건제시법**이에요. 세로 막대 $\\mid$ 뒤에 '주머니에 넣는 기준'을 써요.`,
        },
        { type: "math", tex: "A = \\{1, 2, 3, 4, 6, 12\\}" },
        { type: "math", tex: "A = \\{x \\mid x\\text{는 } 12\\text{의 약수}\\}" },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$A = \\{1, 2, 3, 4, 6, 12\\}$일 때 옳은 것은 어느 것일까요?",
            choices: ["$5 \\in A$", "$6 \\notin A$", "$12 \\in A$", "$8 \\in A$"],
            answer: 2,
            hints: ["주머니 A 안에 있는 구슬을 하나씩 확인해요.", "$\\in$는 '안에 있다', $\\notin$는 '밖에 있다'예요."],
            explain: "12는 주머니 A 안에 있으니 $12 \\in A$예요. 5와 8은 밖에 있으니 $5 \\notin A$, $8 \\notin A$이고, 6은 안에 있으니 $6 \\in A$예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "원소나열법에서 **같은 원소는 한 번만** 써요. 구슬 하나를 두 번 넣을 수는 없으니까요. 그리고 순서를 바꿔 써도 같은 집합이에요. $\\{1, 2, 3\\}$과 $\\{3, 1, 2\\}$는 같은 주머니예요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "$a \\in A$: 구슬 a가 주머니 안. $a \\notin A$: 주머니 밖. $\\{\\,\\cdots\\}$ 안에는 구슬을 늘어놓거나, $\\{x \\mid \\text{기준}\\}$처럼 기준을 적어요.",
        },
      ],
    },
    {
      id: "count-empty",
      title: "원소의 개수와 빈 주머니",
      blocks: [
        {
          type: "widget",
          widget: "SetLogicBagBuilder",
          params: { rule: "10보다 작은 홀수", initial: [1, 3, 5, 7, 9] },
          caption: "원소의 개수를 보세요. 그다음 '주머니 비우기'를 누르면 값 표시줄에 무엇이 나오나요?",
        },
        {
          type: "text",
          md: `주머니 속 구슬의 수를 원소의 개수라 하고, 집합 A의 원소의 개수를 $n(A)$로 써요. 위 주머니는 $n(A) = 5$예요.

1, 2, 3, …처럼 끝없이 이어지는 자연수 전체는 구슬을 다 셀 수 없어요. 원소가 유한 개인 집합을 **유한집합**, 무한히 많은 집합을 **무한집합**이라고 해요.
구슬이 하나도 없는 빈 주머니도 집합으로 쳐요. 이것을 **공집합**이라 하고 $\\varnothing$으로 써요. $n(\\varnothing) = 0$이에요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$A = \\{x \\mid x\\text{는 } 20\\text{의 약수}\\}$일 때 $n(A)$를 구해 보세요.",
            answer: 6,
            unit: "개",
            hints: ["20을 나누어떨어지게 하는 수를 작은 것부터 늘어놓아요.", "1, 2, 4, …, 20"],
            explain: "$A = \\{1, 2, 4, 5, 10, 20\\}$이라서 $n(A) = 6$이에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "$\\{0\\}$은 공집합이 아니에요. 0이라는 구슬 **하나가 든** 주머니라서 $n(\\{0\\}) = 1$이에요. 빈 주머니는 $\\varnothing$ 하나뿐이에요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "$n(A)$ = 주머니 속 구슬 수. 빈 주머니 = 공집합 $\\varnothing$, $n(\\varnothing) = 0$.",
        },
      ],
    },
    {
      id: "subset",
      title: "포함 관계: 주머니 안의 주머니",
      blocks: [
        {
          type: "widget",
          widget: "SetLogicIncludeMap",
          params: { a: "mul4", b: "mul2", options: ["mul4", "mul2", "mul3", "mul6", "div12", "odd"] },
          caption: "1부터 12까지의 수 가운데 A = 4의 배수, B = 2의 배수일 때 보라 원 A는 어디에 있나요? 조건을 바꾸며 원의 모양을 살펴보세요.",
        },
        {
          type: "text",
          md: `그림 속 구슬은 1부터 12까지예요. 이 가운데 4의 배수 {4, 8, 12}는 모두 2의 배수 주머니에도 들어 있어요. 그래서 그림에서 **보라 원 A가 파란 원 B 안에 쏙 들어가요.**

이렇게 A의 원소가 모두 B의 원소일 때 A를 B의 **부분집합**이라 하고 $A \\subset B$로 써요. "A는 B에 포함된다" 또는 "B는 A를 포함한다"라고 읽어요.
A의 원소 가운데 하나라도 B 밖에 있으면 A는 B의 부분집합이 아니고 $A \\not\\subset B$로 써요. 그림에서는 두 원이 엇갈리거나 떨어져요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "다음 가운데 $A \\subset B$인 것은 어느 것일까요?",
            choices: ["$A = \\{1, 3\\},\\ B = \\{1, 2\\}$", "$A = \\{2, 4\\},\\ B = \\{1, 2, 3, 4\\}$", "$A = \\{1, 2, 5\\},\\ B = \\{1, 2, 3, 4\\}$", "$A = \\{6\\},\\ B = \\{1, 2, 3\\}$"],
            answer: 1,
            hints: ["A의 구슬을 하나씩 들고 B 주머니에도 있는지 확인해요.", "하나라도 B에 없으면 탈락이에요."],
            explain: "$\\{2, 4\\}$의 2와 4는 모두 $\\{1, 2, 3, 4\\}$에 있어요. 다른 보기는 3, 5, 6이 B에 없어서 부분집합이 아니에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$A \\subset B$ ⇔ 보라 원이 파란 원 안에 쏙 ⇔ A의 원소는 모두 B의 원소.",
        },
      ],
    },
    {
      id: "equal",
      title: "같은 집합, 그리고 빈 주머니는 어디에나",
      blocks: [
        {
          type: "widget",
          widget: "SetLogicIncludeMap",
          params: { a: "even", b: "mul4", options: ["even", "mul2", "mul4", "mul6", "odd", "div12"] },
          caption: "A를 '짝수', B를 '2의 배수'로 골라 보세요. 두 원이 어떻게 되나요?",
        },
        {
          type: "text",
          md: `짝수 주머니와 2의 배수 주머니에는 똑같은 구슬이 들어 있어서 **원이 하나로 겹쳐요.** $A \\subset B$이고 $B \\subset A$이면 두 집합은 **서로 같다**고 하고 $A = B$로 써요.

$A \\subset B$이지만 $A \\neq B$일 때, 곧 작은 원이 큰 원 안에 들어가 있고 큰 원에만 있는 구슬이 있을 때 A를 B의 **진부분집합**이라고 해요.`,
        },
        {
          type: "text",
          md: `두 가지는 꼭 기억해요.

- 모든 집합은 **자기 자신의 부분집합**이에요: $A \\subset A$. A의 구슬은 당연히 모두 A에 있으니까요.
- **공집합은 모든 집합의 부분집합**이에요: $\\varnothing \\subset A$. 빈 주머니에는 A 밖으로 삐져나올 구슬이 하나도 없으니까요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "집합 $\\{1, 2\\}$의 부분집합이 **아닌** 것은 어느 것일까요?",
            choices: ["$\\varnothing$", "$\\{1\\}$", "$\\{1, 2\\}$", "$\\{3\\}$"],
            answer: 3,
            hints: ["빈 주머니와 자기 자신도 부분집합이에요.", "3은 $\\{1, 2\\}$의 원소인가요?"],
            explain: "3은 $\\{1, 2\\}$에 없으니 $\\{3\\} \\not\\subset \\{1, 2\\}$예요. $\\varnothing$, $\\{1\\}$, $\\{1, 2\\}$는 모두 부분집합이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "두 원이 하나로 겹치면 $A = B$. 언제나 $A \\subset A$, $\\varnothing \\subset A$.",
        },
      ],
    },
    {
      id: "subset-count",
      title: "부분집합은 모두 몇 개?",
      blocks: [
        {
          type: "widget",
          widget: "SetLogicBagBuilder",
          params: { items: ["a", "b", "c"], name: "X", collect: true },
          caption: "구슬 a, b, c로 만들 수 있는 주머니 모양을 모두 모아 보세요. 빈 주머니도 한 가지예요.",
        },
        {
          type: "anim",
          anim: "H1SubsetDoubling",
          caption: "구슬 a, b, c를 하나씩 넣을지 뺄지 정해 봐요. 주머니 모양은 어떻게 늘어나나요?",
        },
        {
          type: "text",
          md: `$\\{a, b, c\\}$의 부분집합은 구슬마다 **넣을지, 뺄지** 정하면 하나씩 만들어져요.

a를 넣을까 뺄까(2가지), b를 넣을까 뺄까(2가지), c를 넣을까 뺄까(2가지)를 차례로 정하니 곱의 법칙으로 $2 \\times 2 \\times 2 = 8$가지예요. 모음판의 칸 수와 같아요.`,
        },
        { type: "math", tex: "2 \\times 2 \\times 2 = 2^{3} = 8" },
        {
          type: "check",
          key: "subset-count.3",
          question: {
            kind: "numeric",
            prompt: "집합 $\\{1, 2, 3, 4\\}$의 부분집합은 모두 몇 개일까요?",
            answer: 16,
            unit: "개",
            hints: ["구슬이 4개예요. 구슬마다 넣거나 빼는 2가지가 있어요.", "$2 \\times 2 \\times 2 \\times 2$"],
            explain: "구슬 4개마다 2가지씩이라 $2^{4} = 16$개예요. $\\varnothing$과 $\\{1, 2, 3, 4\\}$ 자신도 들어 있어요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "원소가 $n$개인 집합의 부분집합은 $2^{n}$개예요. 구슬마다 '넣는다/뺀다' 두 갈래가 있기 때문이에요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-clear",
      question: "왜 '키가 큰 학생의 모임'은 집합이 아니에요?",
      answer: [
        {
          type: "text",
          md: "누구는 175 cm부터 크다고 하고, 누구는 180 cm부터 크다고 해요. **넣을지 말지가 사람마다 달라지면** 주머니 속이 하나로 정해지지 않아요. 그러면 '원소가 몇 개인지', '두 모임이 같은지'도 말할 수 없어요. 그래서 기준이 분명한 모임만 집합이라고 해요.",
        },
      ],
      children: [
        {
          id: "why-clear-how",
          question: "기준이 분명하다는 건 정확히 무슨 뜻이에요?",
          answer: [
            {
              type: "text",
              md: "어떤 대상을 가져와도 '들어간다'와 '안 들어간다' 가운데 **딱 하나로** 정해진다는 뜻이에요. '12의 약수'는 12를 그 수로 나누어 보면 바로 정해져요. 7은 나누어떨어지지 않으니 안 들어가고, 6은 들어가요.",
            },
          ],
          leadsTo: "e6-divisors-multiples",
        },
      ],
    },
    {
      id: "why-empty-subset",
      question: "왜 공집합이 모든 집합의 부분집합이에요?",
      answer: [
        {
          type: "text",
          md: `$A \\subset B$의 뜻을 다시 보면 'A의 원소 가운데 **B 밖에 있는 것이 하나도 없다**'예요.

빈 주머니 $\\varnothing$에는 구슬이 하나도 없으니 B 밖으로 나간 구슬도 없어요. 규칙을 어길 구슬이 없으니 $\\varnothing \\subset B$가 언제나 성립해요.`,
        },
      ],
      children: [
        {
          id: "why-self-subset",
          question: "$A \\subset A$는 왜 돼요? 자기가 자기 안에 들어가요?",
          answer: [
            {
              type: "text",
              md: "부분집합은 '더 작아야 한다'는 뜻이 아니라 'A의 구슬이 모두 B에도 있다'는 뜻이에요. 같은 주머니라면 당연히 그래요. 크기까지 작아야 할 때는 **진부분집합**이라고 따로 불러요. 부등호 $\\le$가 $=$인 경우까지 포함하고, $<$는 포함하지 않는 것과 닮았어요.",
            },
          ],
          leadsTo: "m2-inequality",
        },
      ],
    },
    {
      id: "why-power-two",
      question: "부분집합의 개수는 왜 2를 거듭제곱해요?",
      answer: [
        {
          type: "text",
          md: "부분집합 하나를 만드는 일은 구슬마다 '넣는다/뺀다'를 고르는 일이에요. 구슬이 3개면 선택을 세 번 하고, 선택마다 2가지라서 $2 \\times 2 \\times 2$가지예요. 구슬이 하나 늘 때마다 가짓수가 두 배가 돼요.",
        },
        { type: "widget", widget: "SetLogicBagBuilder", params: { items: ["a", "b"], name: "X", collect: true }, caption: "구슬이 2개면 주머니 모양은 몇 가지인가요?" },
      ],
      children: [
        {
          id: "why-multiply",
          question: "왜 더하지 않고 곱해요?",
          answer: [
            {
              type: "text",
              md: "a를 정하는 2가지 **각각에 대하여** b를 정하는 2가지가 또 있어요. 이렇게 선택이 '그리고'로 이어지면 가짓수를 곱해요. 이것이 곱의 법칙이에요.",
            },
          ],
          leadsTo: "h1-sum-product-rule",
        },
      ],
    },
    {
      id: "why-use",
      question: "집합은 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "집합은 수학의 **말**이에요. '조건에 맞는 것들'을 주머니 하나로 묶어 부르면 길게 설명할 것을 짧고 정확하게 말할 수 있어요. 다음 레슨의 집합의 연산, 그다음의 명제(참·거짓), 그리고 함수도 모두 집합의 말로 다시 정리돼요.",
        },
        {
          type: "callout",
          tone: "story",
          title: "쇼핑몰 필터",
          md: "인터넷 쇼핑몰에서 '운동화', '270 mm', '검은색'을 고르면 조건마다 주머니가 하나씩 생겨요. 화면에 뜨는 상품은 세 주머니에 모두 들어 있는 것들이에요.",
        },
      ],
      children: [
        {
          id: "why-gcd",
          question: "중학교 때 배운 공약수도 집합이에요?",
          answer: [
            {
              type: "text",
              md: "네. 12의 약수 주머니 $\\{1, 2, 3, 4, 6, 12\\}$와 18의 약수 주머니 $\\{1, 2, 3, 6, 9, 18\\}$에 **둘 다 들어 있는** 구슬 $\\{1, 2, 3, 6\\}$이 공약수예요. 그 가운데 가장 큰 6이 최대공약수예요. 다음 레슨에서 이것을 '교집합'이라고 불러요.",
            },
          ],
          leadsTo: "m1-gcd-lcm",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "prime-bag",
      title: "소수 주머니",
      level: 1,
      question: {
        kind: "puzzle",
        prompt: "구슬 1부터 12까지 가운데 **소수**만 모두 주머니에 넣어 보세요.",
        widget: "SetLogicBagBuilder",
        params: { rule: "12 이하의 소수" },
        goal: (s) => {
          const b = bag(s);
          return !!b && same(b.members, ["2", "3", "5", "7", "11"]);
        },
        hints: ["소수는 1과 자기 자신만을 약수로 가지는 수예요.", "1은 소수가 아니에요. 9는 3으로 나누어떨어져요."],
        explain: "12 이하의 소수는 2, 3, 5, 7, 11이에요. 그래서 이 집합은 $\\{2, 3, 5, 7, 11\\}$이고 원소는 5개예요. 1은 약수가 하나뿐이라 소수가 아니에요.",
      },
    },
    {
      id: "list-form",
      title: "원소나열법으로",
      level: 1,
      question: {
        kind: "choice",
        prompt: "$A = \\{x \\mid x\\text{는 } 6\\text{의 약수}\\}$를 원소나열법으로 나타낸 것은 어느 것일까요?",
        choices: ["$\\{1, 2, 3, 6\\}$", "$\\{2, 3\\}$", "$\\{6, 12, 18, \\cdots\\}$", "$\\{1, 6\\}$"],
        answer: 0,
        hints: ["6을 나누어떨어지게 하는 수를 모두 찾아요.", "약수와 배수를 헷갈리지 않았나요?"],
        explain: "6의 약수는 1, 2, 3, 6이라서 $A = \\{1, 2, 3, 6\\}$이에요. $\\{6, 12, 18, \\cdots\\}$는 6의 배수의 집합이에요.",
      },
    },
    {
      id: "count-30",
      title: "30의 약수",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$A = \\{x \\mid x\\text{는 } 30\\text{의 약수}\\}$일 때 $n(A)$를 구해 보세요.",
        answer: 8,
        unit: "개",
        hints: ["작은 수부터 짝을 지어 찾아요: $1 \\times 30$, $2 \\times 15$, …", "$30 = 2 \\times 3 \\times 5$예요."],
        explain: "$1 \\times 30$, $2 \\times 15$, $3 \\times 10$, $5 \\times 6$에서 $A = \\{1, 2, 3, 5, 6, 10, 15, 30\\}$이라 $n(A) = 8$이에요.",
      },
    },
    {
      id: "proper-subset",
      title: "주머니 안에 쏙",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "A는 1부터 12까지의 자연수 가운데 4의 배수의 집합이에요. B의 조건을 골라 **A가 B의 진부분집합**이 되게 해 보세요.",
        widget: "SetLogicIncludeMap",
        params: { a: "mul4", b: "odd", lock: ["a"], options: ["odd", "mul3", "mul2", "mul6", "div12", "prime"] },
        goal: (s) => {
          const m = map(s);
          return !!m && m.a === "mul4" && m.rel === "aInB";
        },
        hints: ["보라 원이 파란 원 안에 쏙 들어가고, 파란 원에만 있는 구슬도 있어야 해요.", "$A = \\{4, 8, 12\\}$의 구슬을 모두 담을 수 있는 주머니는 무엇일까요?"],
        explain: "$A = \\{4, 8, 12\\}$의 원소는 모두 2의 배수라서 $A \\subset B$이고, B에는 2, 6, 10처럼 A에 없는 원소도 있어서 $A \\neq B$예요. 12의 약수는 8을, 3의 배수와 6의 배수는 4와 8을 담지 못해요.",
      },
    },
    {
      id: "with-one-without-two",
      title: "1은 넣고 2는 빼고",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "집합 $\\{1, 2, 3, 4, 5\\}$의 부분집합 가운데 **1은 반드시 원소로 갖고 2는 원소로 갖지 않는** 것은 모두 몇 개일까요?",
        answer: 8,
        unit: "개",
        hints: ["구슬 1과 2는 넣을지 뺄지 이미 정해졌어요.", "아직 정하지 않은 구슬은 3, 4, 5예요. 각각 몇 가지씩인가요?"],
        explain: "1은 넣고 2는 빼기로 정해졌으니, 남은 3, 4, 5만 넣을지 뺄지 고르면 돼요. $2 \\times 2 \\times 2 = 2^{3} = 8$개예요. 예를 들어 $\\{1\\}$, $\\{1, 3\\}$, $\\{1, 3, 4, 5\\}$가 있어요.",
      },
    },
  ],
  outro: [
    {
      scene: "classroom",
      actors: [{ who: "harin", mood: "happy", pose: "point" }, { who: "junho", mood: "surprised" }],
      lines: [
        { who: "harin", text: "'170 cm 이상'이라고 하면 누가 골라도 똑같아." },
        { who: "junho", text: "그럼 170 cm인 나는 확실히 나가는 거네!" },
      ],
    },
    {
      scene: "classroom",
      actors: [{ who: "minseo", mood: "happy" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "minseo", text: "12의 약수처럼 기준이 분명해야 주머니에 담을 수 있구나." },
        { who: "pago", text: "맞아요. 넣을지 말지 분명한 모임을 집합이라고 해요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "H1SubsetDoubling" },
    line: "넣을지 말지 분명한 모임이 집합이에요. 원소가 $n$개인 집합의 부분집합은 $2^n$개예요.",
  },
};

export default lesson;
