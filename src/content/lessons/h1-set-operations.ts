/**
 * 집합의 연산(고1 공통수학2). 벤 다이어그램의 조각을 직접 칠해 합집합·교집합·여집합·차집합을 만들고,
 * 빗금을 겹쳐 드모르간의 법칙을, 조각의 원소 수를 더해 n(A∪B) = n(A) + n(B) − n(A∩B)를 알아챈다.
 */
import type { Lesson } from "@/content/types";
import type { VennRegionPainterState } from "@/widgets/VennRegionPainter";

const paint = (s: unknown): VennRegionPainterState | null =>
  s && typeof s === "object" && "regions" in s && Array.isArray((s as VennRegionPainterState).regions) ? (s as VennRegionPainterState) : null;
/** 칠한 조각이 꼭 want와 같은지 */
const painted = (s: unknown, want: number[]) => {
  const p = paint(s);
  return !!p && p.regions.length === want.length && want.every((r) => p.regions.includes(r));
};

const upTo = (n: number) => Array.from({ length: n }, (_, i) => i + 1);
const D12 = [1, 2, 3, 4, 6, 12];
const D18 = [1, 2, 3, 6, 9, 18];
const EVEN10 = [2, 4, 6, 8, 10];
const MUL3 = [3, 6, 9];

const lesson: Lesson = {
  conceptId: "h1-set-operations",

  hook: {
    title: "그리고, 또는, 아닌",
    md: `음악 앱에서 '댄스 **그리고** 2020년대'로 찾으면 곡이 줄어들고, '댄스 **또는** 발라드'로 찾으면 늘어나요. '댄스가 **아닌** 곡'도 찾을 수 있어요. 조건을 조합하는 이 세 낱말이 집합에서는 연산이 돼요.

아래 그림에서 $A$는 12의 약수, $B$는 18의 약수의 집합이에요. 조각을 눌러 칠해 보세요. 공약수는 어느 조각인가요? 나머지 조각에는 어떤 이름을 붙일 수 있을까요?`,
    widget: { widget: "VennRegionPainter", params: { U: upTo(18), A: D12, B: D18 } },
  },

  steps: [
    {
      id: "union-intersection",
      title: "합집합과 교집합",
      blocks: [
        {
          type: "text",
          md: "두 집합 $A$, $B$로 새 집합을 만들어요. 먼저 **$A$에도 속하고 $B$에도 속하는** 원소만 칠해 보세요. 그다음 **$A$ 또는 $B$에 속하는** 원소를 모두 칠해 보세요.",
        },
        {
          type: "widget",
          widget: "VennRegionPainter",
          params: { U: upTo(18), A: D12, B: D18 },
          caption: "두 번째로 칠할 때, 가운데 조각도 칠해야 할까요?",
        },
        {
          type: "math",
          tex: "\\begin{aligned} A \\cup B &= \\{x \\mid x \\in A \\text{ 또는 } x \\in B\\} \\\\ A \\cap B &= \\{x \\mid x \\in A \\text{ 그리고 } x \\in B\\} \\end{aligned}",
        },
        {
          type: "text",
          md: "$A \\cup B$를 **합집합**, $A \\cap B$를 **교집합**이라고 해요. 공통인 원소가 하나도 없어서 $A \\cap B = \\varnothing$일 때, 두 집합은 **서로소**라고 해요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$A = \\{1, 2, 3, 4, 6, 12\\}$, $B = \\{1, 2, 4, 8\\}$일 때, $n(A \\cup B)$를 구해 보세요.",
            answer: 7,
            hints: ["합집합을 원소나열법으로 써 보세요.", "두 집합에 모두 있는 원소는 한 번만 써요."],
            explain: "$A \\cup B = \\{1, 2, 3, 4, 6, 8, 12\\}$이니 7개예요. $6 + 4 = 10$이 아닌 까닭은 공통인 원소 1, 2, 4를 한 번만 세기 때문이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "**합집합**은 '또는', **교집합**은 '그리고'예요. 수학의 '또는'은 **둘 다에 속하는 경우도 포함**해요.",
        },
      ],
    },
    {
      id: "complement-difference",
      title: "여집합과 차집합",
      blocks: [
        {
          type: "text",
          md: `'$A$에 속하지 않는 것'을 말하려면 **어디에서** 찾는지가 먼저 정해져야 해요. 처음에 주어진, 다루는 대상 전체의 집합을 **전체집합**이라 하고 $U$로 써요.

이번에는 $U$가 10 이하의 자연수, $A$는 짝수, $B$는 3의 배수의 집합이에요. **$A$의 바깥 전체**를 칠해 보고, 다 지운 뒤 **$A$에서 $B$와 겹치는 곳을 뺀 부분**을 칠해 보세요.`,
        },
        {
          type: "widget",
          widget: "VennRegionPainter",
          params: { U: upTo(10), A: EVEN10, B: MUL3 },
          caption: "칠한 곳의 이름이 두 가지로 적힐 때가 있어요. 왜 같은 집합일까요?",
        },
        {
          type: "math",
          tex: "\\begin{aligned} A^{C} &= \\{x \\mid x \\in U \\text{ 그리고 } x \\notin A\\} \\\\ A - B &= \\{x \\mid x \\in A \\text{ 그리고 } x \\notin B\\} \\end{aligned}",
        },
        {
          type: "text",
          md: "$A^{C}$을 $A$의 **여집합**, $A - B$를 $A$에 대한 $B$의 **차집합**이라고 해요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$U = \\{1, 2, 3, \\cdots, 10\\}$에서 $A$는 짝수의 집합, $B$는 3의 배수의 집합이에요. $n((A \\cup B)^{C})$를 구해 보세요.",
            answer: 3,
            hints: ["$A \\cup B$를 먼저 구해요.", "$A \\cup B$에 속하지 않는, 곧 짝수도 3의 배수도 아닌 수를 찾아요."],
            explain: "$A \\cup B = \\{2, 3, 4, 6, 8, 9, 10\\}$이에요. 여기에 속하지 않는 수는 1, 5, 7이니 $(A \\cup B)^{C} = \\{1, 5, 7\\}$, 3개예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$A - B = A \\cap B^{C}$예요. '$A$에 속하고 $B$에 속하지 않는다'를 그대로 옮긴 식이에요. 또 $A \\cup A^{C} = U$, $A \\cap A^{C} = \\varnothing$, $(A^{C})^{C} = A$예요.",
        },
        {
          type: "callout",
          tone: "warn",
          md: "$A - B$와 $B - A$는 달라요. 위 그림에서 $A - B = \\{2, 4, 8, 10\\}$, $B - A = \\{3, 9\\}$예요. 또 $n(A - B)$는 $n(A) - n(B)$가 아니라 $n(A) - n(A \\cap B)$예요. $A$에서 빠지는 것은 $B$ 전체가 아니라 **겹치는 부분**뿐이에요.",
        },
      ],
    },
    {
      id: "laws",
      title: "연산 법칙",
      blocks: [
        {
          type: "text",
          md: `합집합과 교집합은 순서를 바꿔도, 셋을 묶는 자리를 바꿔도 결과가 같아요(**교환법칙**, **결합법칙**). 그래서 $A \\cup B \\cup C$처럼 괄호 없이 써도 돼요.

$\\cup$과 $\\cap$이 섞이면 어떨까요? 세 집합 그림에서 $A \\cap (B \\cup C)$를 칠해 보세요. 그다음 $A \\cap B$와 $A \\cap C$를 따로 떠올려 합쳐 보세요.`,
        },
        {
          type: "widget",
          widget: "VennRegionPainter",
          params: { sets: 3 },
          caption: "두 방법으로 칠한 조각이 같은가요? 조각은 몇 개인가요?",
        },
        {
          type: "math",
          tex: "\\begin{aligned} A \\cap (B \\cup C) &= (A \\cap B) \\cup (A \\cap C) \\\\ A \\cup (B \\cap C) &= (A \\cup B) \\cap (A \\cup C) \\end{aligned}",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "세 집합 그림에서 $A \\cup (B \\cap C)$는 조각 몇 개로 이루어져 있을까요? (세 원이 만드는 조각은 바깥까지 8개예요.)",
            choices: ["3개", "4개", "5개", "6개"],
            answer: 2,
            hints: ["$A$는 조각 몇 개로 이루어져 있나요?", "$B \\cap C$ 가운데 $A$ 밖에 있는 조각을 더해요."],
            explain: "$A$의 원 안에 조각이 4개 있어요. $B \\cap C$는 조각 2개인데 하나는 이미 $A$ 안에 있으니 새로 더해지는 것은 1개예요. 모두 5개예요. $(A \\cup B) \\cap (A \\cup C)$를 칠해도 같은 5개가 나와요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "**분배법칙**: 괄호 밖의 연산을 괄호 안의 두 집합에 **하나씩 나누어** 줄 수 있어요. 식의 계산 $a(b + c) = ab + ac$와 닮았어요.",
        },
      ],
    },
    {
      id: "de-morgan",
      title: "드모르간의 법칙",
      blocks: [
        {
          type: "text",
          md: "$A^{C}$에 빗금, $B^{C}$에 다른 방향 빗금을 그을 수 있어요. 두 빗금을 모두 켜고, 빗금이 **둘 다 그어진 곳**만 칠해 보세요. 그다음에는 빗금이 **하나라도 그어진 곳**을 모두 칠해 보세요.",
        },
        {
          type: "widget",
          widget: "VennRegionPainter",
          params: { hatch: ["Ac", "Bc"] },
          caption: "칠한 곳의 이름을 읽어 보세요. 여집합 기호가 괄호 안으로 들어가면 무엇이 바뀌나요?",
        },
        {
          type: "math",
          tex: "\\begin{aligned} (A \\cup B)^{C} &= A^{C} \\cap B^{C} \\\\ (A \\cap B)^{C} &= A^{C} \\cup B^{C} \\end{aligned}",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$(A^{C} \\cup B)^{C}$과 같은 집합은 어느 것일까요?",
            choices: ["$A \\cup B^{C}$", "$A \\cap B^{C}$", "$A^{C} \\cap B^{C}$", "$A^{C} \\cap B$"],
            answer: 1,
            hints: ["드모르간의 법칙으로 괄호를 풀어요. $\\cup$은 무엇으로 바뀌나요?", "$(A^{C})^{C}$은 무엇과 같나요?"],
            explain: "$(A^{C} \\cup B)^{C} = (A^{C})^{C} \\cap B^{C} = A \\cap B^{C}$예요. 이것은 차집합 $A - B$와 같아요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "**드모르간의 법칙**: 여집합을 괄호 안으로 나누어 주면 $\\cup$은 $\\cap$으로, $\\cap$은 $\\cup$으로 **뒤집혀요**.",
        },
        {
          type: "callout",
          tone: "history",
          title: "드모르간",
          md: "이 법칙에는 19세기 영국의 수학자 오거스터스 드모르간의 이름이 붙어 있어요. 그는 논리를 기호와 식으로 다루는 방법을 연구했어요.",
        },
      ],
    },
    {
      id: "count",
      title: "합집합의 원소의 개수",
      blocks: [
        {
          type: "text",
          md: "학생 30명 가운데 농구를 좋아하는 학생의 집합을 $A$, 축구를 좋아하는 학생의 집합을 $B$라 해요. 조각마다 적힌 수는 그 조각의 학생 수예요. $A$를 칠해 $n(A)$를 읽고, 지운 뒤 $B$를 칠해 $n(B)$를 읽어 보세요. 그다음 $A \\cup B$를 칠해 보세요.",
        },
        {
          type: "widget",
          widget: "VennRegionPainter",
          params: { counts: [8, 10, 7, 5] },
          caption: "n(A∪B)는 n(A) + n(B)와 같은가요? 얼마나 차이 나나요?",
        },
        {
          type: "math",
          tex: "n(A \\cup B) = n(A) + n(B) - n(A \\cap B)",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$n(A) = 20$, $n(B) = 13$, $n(A \\cup B) = 27$일 때, $n(A \\cap B)$를 구해 보세요.",
            answer: 6,
            hints: ["$n(A) + n(B)$는 합집합의 원소 수보다 얼마나 큰가요?", "그 차이는 두 번 센 원소의 수예요."],
            explain: "$20 + 13 = 33$은 27보다 6이 커요. 두 번 센 원소, 곧 교집합의 원소가 6개예요. 식으로는 $27 = 20 + 13 - n(A \\cap B)$에서 $n(A \\cap B) = 6$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$n(A)$와 $n(B)$를 더하면 **가운데 조각을 두 번** 세요. 그래서 한 번 빼 줘요. 두 집합이 서로소이면 뺄 것이 없어 $n(A \\cup B) = n(A) + n(B)$예요. 또 $n(A^{C}) = n(U) - n(A)$예요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-inclusive-or",
      question: "'또는'인데 왜 둘 다에 속하는 것도 합집합에 넣어요?",
      answer: [
        {
          type: "text",
          md: "일상에서 '밥 또는 빵'은 흔히 둘 가운데 하나만 뜻해요. 수학에서는 헷갈리지 않도록 약속을 하나로 정했어요. '$x \\in A$ 또는 $x \\in B$'는 **적어도 한쪽에 속한다**는 뜻이고, 둘 다에 속하는 경우도 포함해요.",
        },
        {
          type: "text",
          md: "이렇게 정해야 법칙이 깔끔해요. '적어도 한쪽에 속한다'의 반대가 '어느 쪽에도 속하지 않는다'가 되어 드모르간의 법칙이 성립해요.",
        },
      ],
      children: [
        {
          id: "why-exclusive-name",
          question: "그럼 '둘 가운데 하나에만 속하는' 것은 어떻게 써요?",
          answer: [
            {
              type: "text",
              md: "차집합 두 개를 합쳐서 $(A - B) \\cup (B - A)$로 써요. 합집합에서 교집합을 뺀 $(A \\cup B) - (A \\cap B)$로 써도 같은 집합이에요.",
            },
            { type: "widget", widget: "VennRegionPainter", params: { U: upTo(10), A: EVEN10, B: MUL3 }, caption: "양쪽 초승달 모양 두 조각만 칠해 이름을 확인해 보세요." },
          ],
          leadsTo: "h1-set",
        },
      ],
    },
    {
      id: "why-subtract-intersection",
      question: "합집합의 원소를 셀 때 왜 교집합의 개수를 빼요?",
      answer: [
        {
          type: "text",
          md: "$n(A)$는 '$A$에만 속하는 조각 + 가운데 조각'이고, $n(B)$는 '$B$에만 속하는 조각 + 가운데 조각'이에요. 둘을 더하면 가운데 조각이 **두 번** 들어가요. 합집합에서는 한 번만 세야 하니 한 번을 빼요.",
        },
        { type: "widget", widget: "VennRegionPainter", params: { counts: [8, 10, 7, 5] }, caption: "A만 칠했을 때와 B만 칠했을 때의 수를 더한 값, 그리고 A∪B를 칠했을 때의 수를 비교해 보세요." },
      ],
      children: [
        {
          id: "why-three-sets-count",
          question: "집합이 세 개이면 어떻게 세요?",
          answer: [
            {
              type: "text",
              md: `같은 생각을 한 번 더 해요. 세 집합의 원소 수를 더하면 두 집합이 겹친 곳은 두 번, 셋이 모두 겹친 곳은 세 번 세요. 두 집합씩의 교집합 셋을 빼면 두 번 센 곳은 한 번이 되지만, 셋이 겹친 곳은 세 번 빠져서 0번이 돼요. 그래서 마지막에 한 번 더해 줘요.`,
            },
            {
              type: "math",
              tex: "\\begin{gathered} n(A \\cup B \\cup C) = n(A) + n(B) + n(C) \\\\ - n(A \\cap B) - n(B \\cap C) - n(C \\cap A) \\\\ + n(A \\cap B \\cap C) \\end{gathered}",
            },
          ],
          leadsTo: "m2-counting",
        },
        {
          id: "why-like-probability",
          question: "중학교 확률에서도 비슷한 걸 본 것 같아요.",
          answer: [
            {
              type: "text",
              md: "맞아요. 사건 A 또는 B가 일어나는 경우의 수를 셀 때, 두 사건이 동시에 일어나지 않으면 그냥 더했어요. 동시에 일어나는 경우가 있으면 겹치는 만큼 빼야 했고요. 사건을 '경우들의 집합'으로 보면 바로 이 공식이에요.",
            },
          ],
          leadsTo: "m2-probability-rules",
        },
      ],
    },
    {
      id: "why-de-morgan",
      question: "드모르간의 법칙은 왜 성립해요?",
      answer: [
        {
          type: "text",
          md: "$x$가 $(A \\cup B)^{C}$에 속한다는 것은 '$A$ 또는 $B$에 속한다'가 **아니라는** 뜻이에요. 적어도 한쪽에 속하는 것이 아니려면 **$A$에도 속하지 않고 $B$에도 속하지 않아야** 해요. 이것이 바로 $x \\in A^{C} \\cap B^{C}$예요.",
        },
        {
          type: "text",
          md: "말로 하면 익숙해요. '우산 또는 우비를 챙겼다'가 거짓이면 '우산도 안 챙겼고 우비도 안 챙겼다'예요.",
        },
      ],
      children: [
        {
          id: "why-de-morgan-and",
          question: "그럼 '그리고'의 반대는요?",
          answer: [
            {
              type: "text",
              md: "'$A$에도 속하고 $B$에도 속한다'가 아니려면 **둘 가운데 하나라도** 어기면 돼요. $A$에 속하지 않거나 $B$에 속하지 않으면 되니 $(A \\cap B)^{C} = A^{C} \\cup B^{C}$예요. '수학도 영어도 90점 이상'이 아니려면 한 과목만 90점 미만이어도 돼요.",
            },
            { type: "widget", widget: "VennRegionPainter", params: { hatch: ["Ac", "Bc"] }, caption: "두 빗금을 켜고 빗금이 하나라도 있는 곳을 모두 칠해 보세요. 칠하지 않은 곳은 어디인가요?" },
          ],
        },
      ],
    },
    {
      id: "why-universal-set",
      question: "여집합을 말할 때 왜 전체집합이 꼭 필요해요?",
      answer: [
        {
          type: "text",
          md: "'짝수가 아닌 것'만 말하면 홀수뿐 아니라 $\\frac{1}{2}$, 삼각형, 사과도 들어가 버려요. 어디에서 찾는지를 정해야 여집합이 하나로 정해져요. $U$가 10 이하의 자연수이면 짝수의 집합의 여집합은 $\\{1, 3, 5, 7, 9\\}$이고, $U$가 6 이하의 자연수이면 $\\{1, 3, 5\\}$예요. 같은 $A$라도 $U$에 따라 $A^{C}$이 달라져요.",
        },
      ],
      children: [
        {
          id: "why-difference-vs-complement",
          question: "차집합과 여집합은 어떤 사이예요?",
          answer: [
            {
              type: "text",
              md: "여집합은 전체집합에서 뺀 차집합이에요. $A^{C} = U - A$예요. 거꾸로 차집합은 여집합으로 쓸 수 있어요. $A - B = A \\cap B^{C}$예요. 그래서 차집합이 들어간 식은 여집합으로 바꾼 다음 드모르간의 법칙이나 분배법칙을 쓰면 정리하기 쉬워요.",
            },
          ],
          leadsTo: "h1-set",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "union-count",
      title: "합집합의 원소의 개수",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$A = \\{1, 2, 3, 4, 5\\}$, $B = \\{4, 5, 6, 7\\}$일 때, $n(A \\cup B)$를 구해 보세요.",
        answer: 7,
        hints: ["두 집합에 모두 있는 원소는 무엇인가요?"],
        explain: "$A \\cap B = \\{4, 5\\}$이니 $n(A \\cup B) = 5 + 4 - 2 = 7$이에요. 실제로 $A \\cup B = \\{1, 2, 3, 4, 5, 6, 7\\}$이에요.",
      },
    },
    {
      id: "paint-difference",
      title: "차집합 칠하기",
      level: 1,
      question: {
        kind: "puzzle",
        prompt: "$U$는 10 이하의 자연수, $A$는 짝수, $B$는 3의 배수의 집합이에요. **$A - B$**만 칠해 보세요.",
        widget: "VennRegionPainter",
        params: { U: upTo(10), A: EVEN10, B: MUL3, target: "A - B", names: false },
        goal: (s) => painted(s, [1]),
        hints: ["$A$에 속하면서 $B$에는 속하지 않는 원소가 있는 조각을 찾아요.", "6은 $A - B$에 속할까요?"],
        explain: "$A - B$는 $A$에서 $B$와 겹치는 부분을 뺀 왼쪽 초승달 조각이에요. $A - B = \\{2, 4, 8, 10\\}$이고, 6은 3의 배수라서 빠져요.",
      },
    },
    {
      id: "paint-ac-union-b",
      title: "여집합이 섞인 합집합",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "같은 그림에서 **$A^{C} \\cup B$**를 칠해 보세요.",
        widget: "VennRegionPainter",
        params: { U: upTo(10), A: EVEN10, B: MUL3, target: "A^{C} \\cup B", names: false },
        goal: (s) => painted(s, [0, 2, 3]),
        hints: ["$A^{C}$은 조각 2개, $B$도 조각 2개예요. 겹치는 조각이 있어요.", "칠하지 않고 남는 조각은 하나뿐이에요. 어떤 조각일까요?"],
        explain: "$A^{C}$은 바깥 조각과 $B$에만 속하는 조각, $B$는 가운데 조각과 $B$에만 속하는 조각이에요. 합치면 조각 3개이고, 남는 것은 $A - B$뿐이에요. 실제로 $A^{C} \\cup B = (A \\cap B^{C})^{C} = (A - B)^{C}$예요.",
      },
    },
    {
      id: "survey-both",
      title: "둘 다 좋아하는 학생",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "학생 40명에게 물었더니 수학을 좋아하는 학생이 23명, 과학을 좋아하는 학생이 18명, **둘 다 좋아하지 않는** 학생이 6명이었어요. 둘 다 좋아하는 학생은 몇 명일까요?",
        answer: 7,
        unit: "명",
        hints: ["적어도 한 과목을 좋아하는 학생은 몇 명인가요?", "$n(A \\cup B) = n(A) + n(B) - n(A \\cap B)$에 넣어요."],
        explain: "적어도 한 과목을 좋아하는 학생은 $40 - 6 = 34$명이에요. $34 = 23 + 18 - n(A \\cap B)$에서 $n(A \\cap B) = 7$이에요.",
      },
    },
    {
      id: "paint-three-sets",
      title: "세 집합 칠하기",
      level: 3,
      question: {
        kind: "puzzle",
        prompt: "세 집합 그림에서 **$(A - B) \\cup (B \\cap C)$**를 칠해 보세요.",
        widget: "VennRegionPainter",
        params: { sets: 3, target: "(A - B) \\cup (B \\cap C)", names: false },
        goal: (s) => painted(s, [1, 5, 6, 7]),
        hints: ["괄호 두 개를 따로 칠한다고 생각해요. $A - B$는 $A$의 원 안에서 $B$의 원 밖인 조각들이에요.", "$A - B$도 조각 2개, $B \\cap C$도 조각 2개예요. $C$에 속하는지는 $A - B$에서 따지지 않아요."],
        explain: "$A - B$는 '$A$에만 속하는 조각'과 '$A$, $C$에만 속하는 조각'이에요. $B \\cap C$는 '$B$, $C$에만 속하는 조각'과 '셋 모두에 속하는 조각'이에요. 겹치는 조각이 없으니 모두 4개예요.",
      },
    },
    {
      id: "count-difference",
      title: "차집합의 원소의 개수",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$n(U) = 50$, $n(A) = 30$, $n(B) = 25$, $n(A^{C} \\cap B^{C}) = 8$일 때, $n(A - B)$를 구해 보세요.",
        answer: 17,
        hints: ["$A^{C} \\cap B^{C}$을 드모르간의 법칙으로 바꿔 보세요.", "$n(A \\cup B)$를 구한 다음 $n(A \\cap B)$를 구해요. $n(A - B) = n(A) - n(A \\cap B)$예요."],
        explain: "$A^{C} \\cap B^{C} = (A \\cup B)^{C}$이니 $n(A \\cup B) = 50 - 8 = 42$예요. $42 = 30 + 25 - n(A \\cap B)$에서 $n(A \\cap B) = 13$이고, $n(A - B) = 30 - 13 = 17$이에요.",
      },
    },
  ],
};

export default lesson;
