/**
 * 확률의 성질과 계산 — 중2 확률.
 * 일어나지 않을 확률(1 − p) → 확률의 덧셈(동시에 일어나지 않는 두 사건) → 겹칠 때의 함정
 * → 확률의 곱셈(서로 영향을 주지 않는 두 사건, 넓이로 보기) → "적어도 하나" → 꺼낸 것을 다시 넣지 않을 때.
 * 위젯: ProbabilityAreaSquare(확률 곱셈 정사각형), SampleSpaceGrid(두 주사위 표), CaseTreeBuilder(차례로 꺼내기 수형도)
 * 움직이는 그림: M2ProbabilityTwoTickets(도입의 뽑기 두 번 — 16칸 중 첫째 당첨 4칸 + 둘째 당첨 4칸은 모서리 한 칸을
 * 두 번 센 것이라 7칸, 반대쪽 '둘 다 꽝' 3 × 3 = 9칸을 빼도 1 − 9/16 = 7/16 < 1/2). 만화, 도입 위젯(4 × 4, 1칸씩), 그림이 같은 수를 쓴다.
 */
import type { Lesson } from "@/content/types";
import type { ProbabilityAreaSquareState } from "@/widgets/ProbabilityAreaSquare";
import type { SampleSpaceGridState } from "@/widgets/SampleSpaceGrid";

const grid = (s: unknown): SampleSpaceGridState | null =>
  s && typeof s === "object" && "a" in s && "b" in s && "unionCount" in s ? (s as SampleSpaceGridState) : null;
const square = (s: unknown): ProbabilityAreaSquareState | null =>
  s && typeof s === "object" && "both" in s && "neither" in s && "total" in s ? (s as ProbabilityAreaSquareState) : null;

/** 주사위 A의 눈 x, 주사위 B의 눈 y가 조건에 맞는 칸 번호(행×6+열) */
const diceCells = (pred: (x: number, y: number) => boolean) => {
  const out: number[] = [];
  for (let x = 1; x <= 6; x++) for (let y = 1; y <= 6; y++) if (pred(x, y)) out.push((x - 1) * 6 + (y - 1));
  return out;
};
const sameSet = (got: number[], want: number[]) => got.length === want.length && want.every((i) => got.includes(i));

const lesson: Lesson = {
  conceptId: "m2-probability-rules",

  hook: {
    title: "두 번 뽑으면 확률도 두 배?",
    comic: [
      {
        scene: "outdoors",
        narration: "학교 축제의 뽑기 판",
        actors: [{ who: "doyun", mood: "happy" }],
        prop: { item: "cards", count: 4, label: "4칸 중 1칸 당첨" },
        lines: [{ who: "doyun", text: "당첨 확률이 $\\frac{1}{4}$이래. 그래서 뽑기 표를 두\u00a0장 샀어!" }],
      },
      {
        scene: "outdoors",
        actors: [{ who: "junho", mood: "proud", pose: "point" }, { who: "harin", mood: "thinking", pose: "think" }],
        lines: [
          { who: "junho", text: "한 번에 $\\frac{1}{4}$이니까 두\u00a0번이면 $\\frac{1}{4} + \\frac{1}{4} = \\frac{1}{2}$이지!" },
          { who: "harin", text: "그럼 네\u00a0장 사면 무조건 당첨이야?" },
        ],
      },
      {
        scene: "outdoors",
        actors: [{ who: "minseo", mood: "thinking" }, { who: "pago", pose: "peek", mood: "thinking" }],
        lines: [{ who: "pago", text: "두\u00a0장으로 적어도 한 번 당첨될 확률은 정말 $\\frac{1}{2}$일까요?" }],
      },
    ],
    md: "아래 정사각형은 가로가 첫 번째, 세로가 두 번째 뽑기예요. **볼 영역**을 바꿔 가며 '적어도 한 번 당첨'이 16칸 중 몇 칸인지 세어 보세요.",
    widget: {
      widget: "ProbabilityAreaSquare",
      params: { m: 4, n: 4, a: 1, b: 1, aName: "첫째 당첨", bName: "둘째 당첨", lock: ["a", "b", "m", "n"] },
    },
  },

  steps: [
    {
      id: "complement",
      title: "일어나지 않을 확률",
      blocks: [
        {
          type: "text",
          md: "주사위 두 개를 던질 때 **두 눈의 수가 서로 다를** 확률을 구하려고 해요. 서로 다른 칸을 하나하나 칠하려면 한참 걸려요. 반대로 **서로 같은** 칸을 칠해 보세요. 칠하지 않은 칸이 바로 우리가 찾는 칸이에요.",
        },
        {
          type: "widget",
          widget: "SampleSpaceGrid",
          params: { showComplement: true, headerSelect: false },
          caption: "칠한 칸의 확률과 칠하지 않은 칸의 확률을 더하면 늘 얼마인가요?",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "서로 다른 주사위 두 개를 던질 때, 두 눈의 수가 **서로 다를** 확률을 구해 보세요.",
            answer: 5 / 6,
            hints: ["두 눈의 수가 서로 같을 확률을 먼저 구해요.", "전체 확률 1에서 '서로 같을 확률'을 빼요."],
            explain: "두 눈의 수가 같은 경우는 6가지이니 그 확률은 $\\frac{6}{36} = \\frac{1}{6}$이에요. 서로 다를 확률은 $1 - \\frac{1}{6} = \\frac{5}{6}$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "어떤 사건이 일어나지 않을 확률",
          md: "사건 A가 일어날 확률을 $p$라고 하면, 사건 A가 **일어나지 않을** 확률은 $1 - p$예요.\n일어나는 경우와 일어나지 않는 경우를 합치면 모든 경우가 되기 때문이에요.",
        },
      ],
    },
    {
      id: "addition",
      title: "'또는'의 확률: 더해요",
      blocks: [
        {
          type: "text",
          md: "주사위 두 개를 던질 때 두 눈의 수의 합이 **3 또는 10**일 확률을 구해요. 두 사건을 서로 다른 색으로 칠해 보세요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "**합이 3**인 칸을 모두 분홍으로, **합이 10**인 칸을 모두 파랑으로 칠해 보세요.",
            widget: "SampleSpaceGrid",
            params: {
              events: 2,
              eventNames: ["합이 3", "합이 10"],
              labelChoices: ["pair", "sum"],
              headerSelect: false,
            },
            goal: (s) => {
              const g = grid(s);
              return !!g && sameSet(g.a, diceCells((x, y) => x + y === 3)) && sameSet(g.b, diceCells((x, y) => x + y === 10));
            },
            hints: ["'칠할 사건'을 바꾸면 색이 바뀌어요. '칸에 적을 것'을 합으로 바꾸면 찾기 쉬워요.", "합이 3인 칸은 2칸, 합이 10인 칸은 (4, 6)부터 찾아보세요."],
            explain:
              "합이 3인 경우는 (1, 2), (2, 1)의 2가지라 확률이 $\\frac{2}{36}$, 합이 10인 경우는 (4, 6), (5, 5), (6, 4)의 3가지라 확률이 $\\frac{3}{36}$이에요. 겹치는 칸이 없으니 합이 3 또는 10일 확률은 $\\frac{2}{36} + \\frac{3}{36} = \\frac{5}{36}$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "확률의 덧셈",
          md: "**동시에 일어나지 않는** 두 사건 A, B에 대하여 사건 A가 일어날 확률을 $p$, 사건 B가 일어날 확률을 $q$라고 하면\n사건 A **또는** 사건 B가 일어날 확률은 $p + q$예요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "1부터 20까지의 자연수가 하나씩 적힌 카드 20장 중에서 한 장을 뽑을 때, **6의 배수 또는 7의 배수**가 나올 확률을 구해 보세요.",
            answer: 1 / 4,
            hints: ["6의 배수와 7의 배수를 각각 적어 보세요.", "두 사건이 동시에 일어날 수 있는지(겹치는 수가 있는지) 확인해요."],
            explain: "6의 배수는 6, 12, 18의 3가지, 7의 배수는 7, 14의 2가지이고 겹치는 수는 없어요. 확률은 $\\frac{3}{20} + \\frac{2}{20} = \\frac{5}{20} = \\frac{1}{4}$이에요.",
          },
        },
      ],
    },
    {
      id: "overlap",
      title: "겹치는 칸이 있으면",
      blocks: [
        {
          type: "text",
          md: "이번에는 '주사위 A가 6' 또는 '주사위 B가 6'일 확률이에요. 두 사건이 미리 칠해져 있어요. 각각 $\\frac{6}{36}$이니까 더해서 $\\frac{12}{36}$일까요? **겹치는 칸**을 찾아보세요.",
        },
        {
          type: "widget",
          widget: "SampleSpaceGrid",
          params: {
            events: 2,
            eventNames: ["A가 6", "B가 6"],
            initialA: [30, 31, 32, 33, 34, 35],
            initialB: [5, 11, 17, 23, 29, 35],
            showComplement: true,
            headerSelect: false,
          },
          caption: "두 색이 반반 칠해진 칸은 어떤 경우인가요? 'A가 6 또는 B가 6'은 모두 몇 칸인가요?",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "서로 다른 주사위 두 개를 던질 때, **적어도 한 개는 6의 눈**이 나올 확률을 구해 보세요.",
            answer: 11 / 36,
            hints: ["위 표에서 색이 칠해진 칸을 모두 세어 보세요. (6, 6)은 한 칸이에요.", "또는, 6의 눈이 하나도 나오지 않을 확률을 구해 1에서 빼도 돼요."],
            explain: "A가 6인 6칸과 B가 6인 6칸 가운데 (6, 6)이 겹쳐요. 칠해진 칸은 $6 + 6 - 1 = 11$칸이니 확률은 $\\frac{11}{36}$이에요. 다르게 구하면, 둘 다 6이 아닌 경우가 $5 \\times 5 = 25$가지이니 $1 - \\frac{25}{36} = \\frac{11}{36}$이에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "확률의 덧셈은 두 사건이 **동시에 일어나지 않을 때만** 써요. 동시에 일어날 수 있으면 겹치는 경우를 두 번 세게 돼요. 더하기 전에 '둘이 한꺼번에 일어날 수 있나?'를 꼭 물어보세요.",
        },
      ],
    },
    {
      id: "multiplication",
      title: "'동시에'의 확률: 곱해요",
      blocks: [
        {
          type: "text",
          md: "동전 한 개와 주사위 한 개를 던져요. 동전의 결과는 주사위에 아무 영향을 주지 않아요. 가로를 동전(2가지), 세로를 주사위(6가지)로 나누면 똑같이 일어나는 12칸이 생겨요. 사건 A는 '동전이 앞면'(가로 2칸 중 1칸), 사건 B는 '주사위가 3의 배수'(세로 6칸 중 2칸)예요. 둘 다 일어나는 칸은 몇 칸일까요?",
        },
        {
          type: "widget",
          widget: "ProbabilityAreaSquare",
          params: { m: 2, n: 6, a: 1, b: 2, aName: "A", bName: "B", aLabel: "사건 A 쪽", bLabel: "사건 B 쪽", views: ["both", "aOnly", "bOnly", "neither"] },
          caption: "칸 수를 이리저리 바꿔 보세요. '둘 다' 일어나는 칸 수는 A 칸 수, B 칸 수와 어떤 관계인가요?",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "동전 한 개와 주사위 한 개를 동시에 던질 때, 동전은 **앞면**이 나오고 주사위는 **소수의 눈**이 나올 확률을 구해 보세요.",
            answer: 1 / 4,
            hints: ["동전이 앞면일 확률과 주사위가 소수의 눈일 확률을 따로 구해요.", "주사위의 눈 가운데 소수는 2, 3, 5예요."],
            explain: "동전이 앞면일 확률은 $\\frac{1}{2}$, 주사위에서 소수(2, 3, 5)의 눈이 나올 확률은 $\\frac{3}{6} = \\frac{1}{2}$이에요. 두 사건은 서로 영향을 주지 않으니 $\\frac{1}{2} \\times \\frac{1}{2} = \\frac{1}{4}$이에요. 경우의 수로 세어도 12가지 중 3가지예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "확률의 곱셈",
          md: "**서로 영향을 끼치지 않는** 두 사건 A, B에 대하여 사건 A가 일어날 확률을 $p$, 사건 B가 일어날 확률을 $q$라고 하면\n두 사건 A와 B가 **동시에** 일어날 확률은 $p \\times q$예요.\n가로의 $\\frac{a}{m}$와 세로의 $\\frac{b}{n}$가 만나는 직사각형이 전체 $m \\times n$칸 중 $a \\times b$칸이기 때문이에요.",
        },
      ],
    },
    {
      id: "at-least",
      title: "'적어도 하나'는 거꾸로",
      blocks: [
        {
          type: "text",
          md: "처음의 뽑기로 돌아가요. '적어도 한 번 당첨'에는 첫째만, 둘째만, 둘 다 당첨의 세 가지가 들어 있어요. 하나씩 구해 더해도 되지만, 반대쪽인 **'둘 다 꽝'은 한 덩어리**예요. 볼 영역을 '둘 다 아님'과 '적어도 하나'로 번갈아 보세요.",
        },
        {
          type: "widget",
          widget: "ProbabilityAreaSquare",
          params: { m: 4, n: 4, a: 1, b: 1, aName: "첫째 당첨", bName: "둘째 당첨", view: "neither", views: ["neither", "atLeast", "both"] },
          caption: "'둘 다 아님'과 '적어도 하나'의 칸 수를 더하면 늘 전체가 되나요?",
        },
        { type: "anim", anim: "M2ProbabilityTwoTickets", caption: "두 띠를 더한 8칸과 '둘 다 꽝'을 뺀 칸 수를 견주어 보세요." },
        {
          type: "check",
          key: "at-least.2",
          question: {
            kind: "numeric",
            prompt: "어떤 문제를 가은이가 맞힐 확률은 $\\frac{2}{3}$, 나연이가 맞힐 확률은 $\\frac{3}{4}$이에요. 두 사람이 따로 풀 때, **적어도 한 사람이** 이 문제를 맞힐 확률을 구해 보세요.",
            answer: 11 / 12,
            hints: ["'적어도 한 사람이 맞힌다'의 반대는 무엇인가요?", "가은이가 틀릴 확률과 나연이가 틀릴 확률을 구해 곱해요."],
            explain: "가은이가 틀릴 확률은 $1 - \\frac{2}{3} = \\frac{1}{3}$, 나연이가 틀릴 확률은 $1 - \\frac{3}{4} = \\frac{1}{4}$이에요. 두 사람 모두 틀릴 확률은 $\\frac{1}{3} \\times \\frac{1}{4} = \\frac{1}{12}$이니, 적어도 한 사람이 맞힐 확률은 $1 - \\frac{1}{12} = \\frac{11}{12}$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "(적어도 하나가 일어날 확률) $= 1 -$ (하나도 일어나지 않을 확률)\n도윤이의 뽑기는 $1 - \\frac{3}{4} \\times \\frac{3}{4} = \\frac{7}{16}$이에요. $\\frac{1}{2}$보다 조금 작아요. 두 번 다 당첨되는 한 칸을 두 번 세면 $\\frac{8}{16}$이 되거든요.",
        },
      ],
    },
    {
      id: "without-replacement",
      title: "꺼낸 것을 다시 넣지 않으면",
      blocks: [
        {
          type: "text",
          md: "주머니에 빨간 공 3개(빨1, 빨2, 빨3)와 파란 공 2개(파1, 파2)가 있어요. 공을 한 개씩 두 번 꺼내요. 꺼낸 공을 **다시 넣을 때**와 **넣지 않을 때**, 두 번째 가지의 수가 어떻게 달라지는지 스위치로 확인해 보세요.",
        },
        {
          type: "widget",
          widget: "CaseTreeBuilder",
          params: {
            pool: ["빨1", "빨2", "빨3", "파1", "파2"],
            picks: 2,
            pickNames: ["첫 번째", "두 번째"],
            repeatToggle: true,
            depthControl: false,
          },
          caption: "다시 넣지 않을 때, 첫 번째가 빨간 공인 가지에서 두 번째도 빨간 공인 가지는 몇 개씩인가요?",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "위 주머니에서 공을 한 개씩 두 번 꺼낼 때, 꺼낸 공을 **다시 넣지 않으면** 두 번 모두 빨간 공이 나올 확률은 얼마일까요?",
            answer: 3 / 10,
            hints: ["첫 번째에 빨간 공이 나올 확률은 $\\frac{3}{5}$이에요.", "빨간 공 하나를 꺼낸 뒤 주머니에는 공이 몇 개, 그중 빨간 공이 몇 개 남나요?"],
            explain: "첫 번째에 빨간 공이 나올 확률은 $\\frac{3}{5}$이에요. 그 공을 넣지 않으면 남은 4개 중 빨간 공은 2개라 두 번째도 빨간 공일 확률은 $\\frac{2}{4}$예요. $\\frac{3}{5} \\times \\frac{2}{4} = \\frac{6}{20} = \\frac{3}{10}$이에요. 수형도로 세어도 20가지 중 6가지예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "꺼낸 것을 **다시 넣으면** 두 번째도 처음과 같은 조건이라 $\\frac{3}{5} \\times \\frac{3}{5} = \\frac{9}{25}$예요. **넣지 않으면** 전체 개수도, 남은 빨간 공 수도 달라지니 두 번째 확률을 새로 구해서 곱해야 해요. 문제에서 '다시 넣는지'를 먼저 확인하세요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-multiply",
      question: "'그리고'이면 왜 곱해요? 곱했더니 확률이 더 작아졌어요.",
      answer: [
        {
          type: "text",
          md: "작아지는 게 맞아요. 두 조건을 **모두** 만족하는 것은 하나만 만족하는 것보다 어려우니까요. 정사각형에서 A는 가로의 일부만, B는 세로의 일부만 차지해요. 둘 다 일어나는 곳은 두 띠가 만나는 작은 직사각형뿐이에요. 그 넓이가 (가로의 몫) × (세로의 몫)이에요.",
        },
      ],
      children: [
        {
          id: "why-fraction-product-smaller",
          question: "분수끼리 곱하면 왜 작아져요?",
          answer: [
            {
              type: "text",
              md: "$\\frac{1}{2} \\times \\frac{1}{3}$은 '$\\frac{1}{2}$의 $\\frac{1}{3}$', 곧 절반을 다시 셋으로 나눈 것 중 하나예요. 1보다 작은 수를 곱한다는 것은 **일부만 떼어 낸다**는 뜻이라 원래보다 작아져요.",
            },
          ],
          leadsTo: "e6-fraction-multiplication",
        },
        {
          id: "why-independent",
          question: "'서로 영향을 끼치지 않는다'는 조건은 왜 붙어요?",
          answer: [
            {
              type: "text",
              md: "정사각형을 가로, 세로로 **따로** 나눌 수 있으려면, A가 일어나든 말든 B가 일어날 몫이 그대로여야 해요. 공을 꺼내고 다시 넣지 않을 때처럼 앞의 결과가 뒤의 확률을 바꾸면, 뒤의 확률을 **바뀐 조건에서 다시 구한 다음** 곱해야 해요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-add-condition",
      question: "'또는'인데 왜 그냥 더하면 안 될 때가 있어요?",
      answer: [
        {
          type: "text",
          md: "두 사건이 한꺼번에 일어날 수 있으면 그 경우가 **양쪽에 다 들어 있어서 두 번 더해지기** 때문이에요. 표에서 (6, 6) 칸이 두 색으로 칠해졌던 것처럼요.",
        },
      ],
      children: [
        {
          id: "why-over-one",
          question: "더했더니 1이 넘으면 어떻게 돼요?",
          answer: [
            {
              type: "text",
              md: "확률은 1을 넘을 수 없으니, 그건 **겹치는 경우가 있다**는 신호예요. 주사위 한 개에서 '짝수의 눈'은 $\\frac{1}{2}$, '3 이상의 눈'은 $\\frac{2}{3}$이라 더하면 $\\frac{7}{6}$이 돼요. 4와 6이 양쪽에 들어 있어서예요. 실제로 짝수이거나 3 이상인 눈은 2, 3, 4, 5, 6이니 확률은 $\\frac{5}{6}$이에요.",
            },
          ],
          leadsTo: "m2-counting",
        },
      ],
    },
    {
      id: "why-at-least",
      question: "'적어도 하나'는 왜 1에서 빼서 구해요?",
      answer: [
        {
          type: "text",
          md: "'적어도 하나'를 그대로 구하려면 A만, B만, 둘 다의 세 경우를 따로 구해 더해야 해요. 사건이 셋, 넷으로 늘면 경우가 훨씬 많아져요. 그런데 그 반대인 '하나도 일어나지 않는다'는 늘 **한 가지 경우**뿐이에요. 쉬운 쪽을 구해서 1에서 빼는 거예요.",
        },
      ],
      children: [
        {
          id: "why-one-minus",
          question: "일어나지 않을 확률은 왜 1 − p예요?",
          answer: [
            {
              type: "text",
              md: "모든 경우는 'A가 일어나는 경우'와 'A가 일어나지 않는 경우'로 **빠짐없이, 겹치지 않게** 나뉘어요. 전체 $n$가지 중 A가 $a$가지이면 나머지는 $n - a$가지이고, 확률은 $\\frac{n - a}{n} = 1 - \\frac{a}{n}$이에요.",
            },
          ],
          leadsTo: "m2-probability",
        },
      ],
    },
    {
      id: "why-draw-order",
      question: "제비뽑기는 먼저 뽑는 사람이 유리하지 않아요?",
      answer: [
        {
          type: "text",
          md: "아니에요. 제비 5개 중 당첨이 1개일 때, 첫 번째 사람이 당첨될 확률은 $\\frac{1}{5}$이에요. 두 번째 사람이 당첨되려면 첫 번째 사람이 꽝($\\frac{4}{5}$)을 뽑고, 남은 4개 중 당첨 1개를 뽑아야($\\frac{1}{4}$) 해요. $\\frac{4}{5} \\times \\frac{1}{4} = \\frac{1}{5}$로 똑같아요.",
        },
      ],
      children: [
        {
          id: "why-draw-order-feel",
          question: "앞사람이 당첨되면 나는 기회가 없잖아요. 그래도 같아요?",
          answer: [
            {
              type: "text",
              md: "앞사람이 당첨되면 내 기회는 0이 되지만, 앞사람이 꽝을 뽑으면 내 기회는 $\\frac{1}{4}$로 **오히려 커져요**. 뽑기 전에 미리 따지면 이 두 경우가 섞여서 꼭 $\\frac{1}{5}$이 돼요. 결과를 알기 전의 확률과, 앞사람의 결과를 본 뒤의 확률은 다른 질문이에요.",
            },
          ],
        },
      ],
    },
  ],

  challenges: [
    {
      id: "no-rain",
      title: "비가 오지 않을 확률",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "내일 비가 올 확률이 $\\frac{3}{10}$이라고 해요. 내일 비가 **오지 않을** 확률을 구해 보세요.",
        answer: 7 / 10,
        hints: ["비가 오거나 오지 않거나, 둘 중 하나는 반드시 일어나요."],
        explain: "비가 오지 않을 확률은 $1 - \\frac{3}{10} = \\frac{7}{10}$이에요.",
      },
    },
    {
      id: "small-or-large-card",
      title: "작거나 크거나",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "1부터 10까지의 자연수가 하나씩 적힌 카드 10장 중에서 한 장을 뽑을 때, **4 이하 또는 9 이상**의 수가 나올 확률을 구해 보세요.",
        answer: 3 / 5,
        hints: ["4 이하인 수와 9 이상인 수를 각각 세어 보세요.", "두 사건이 동시에 일어날 수 있나요?"],
        explain: "4 이하인 수는 1, 2, 3, 4의 4가지, 9 이상인 수는 9, 10의 2가지이고 동시에 일어나지 않아요. 확률은 $\\frac{4}{10} + \\frac{2}{10} = \\frac{6}{10} = \\frac{3}{5}$이에요.",
      },
    },
    {
      id: "coin-and-die",
      title: "뒷면 그리고 5 이상",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "동전 한 개와 주사위 한 개를 동시에 던질 때, 동전은 **뒷면**이 나오고 주사위는 **5 이상의 눈**이 나올 확률을 구해 보세요.",
        answer: 1 / 6,
        hints: ["동전이 뒷면일 확률과 주사위가 5 이상일 확률을 따로 구해요.", "두 사건은 서로 영향을 주지 않아요."],
        explain: "동전이 뒷면일 확률은 $\\frac{1}{2}$, 주사위가 5 이상(5, 6)일 확률은 $\\frac{2}{6} = \\frac{1}{3}$이에요. $\\frac{1}{2} \\times \\frac{1}{3} = \\frac{1}{6}$이에요.",
      },
    },
    {
      id: "design-quarter",
      title: "둘 다 일어날 확률이 1/4",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "가로는 4칸, 세로는 6칸으로 정해져 있어요. A 칸과 B 칸의 수를 정해서 **둘 다 일어날 확률이 $\\frac{1}{4}$**이 되게 해 보세요. 단, A와 B 어느 쪽도 반드시 일어나는 사건(확률 1)이면 안 돼요.",
        widget: "ProbabilityAreaSquare",
        params: { m: 4, n: 6, a: 1, b: 1, lock: ["m", "n", "view"] },
        goal: (s) => {
          const q = square(s);
          return !!q && q.m === 4 && q.n === 6 && q.both * 4 === q.total && q.a < q.m && q.b < q.n;
        },
        hints: ["전체는 24칸이에요. 그 $\\frac{1}{4}$은 몇 칸인가요?", "(A 칸 수) × (B 칸 수)가 6이 되어야 해요."],
        explain: "전체 $4 \\times 6 = 24$칸의 $\\frac{1}{4}$은 6칸이에요. A 2칸, B 3칸이면 $\\frac{2}{4} \\times \\frac{3}{6} = \\frac{6}{24} = \\frac{1}{4}$이에요. A 3칸, B 2칸도 $\\frac{3}{4} \\times \\frac{2}{6} = \\frac{1}{4}$이에요.",
      },
    },
    {
      id: "design-at-least",
      title: "적어도 하나가 3/4",
      level: 3,
      question: {
        kind: "puzzle",
        prompt: "가로 4칸, 세로 6칸이에요. A 칸과 B 칸을 각각 **1칸 이상** 써서 **적어도 하나가 일어날 확률이 $\\frac{3}{4}$**이 되게 해 보세요.",
        widget: "ProbabilityAreaSquare",
        params: { m: 4, n: 6, a: 1, b: 1, view: "atLeast", views: ["atLeast", "neither"], lock: ["m", "n"] },
        goal: (s) => {
          const q = square(s);
          return !!q && q.m === 4 && q.n === 6 && q.atLeast * 4 === q.total * 3 && q.a >= 1 && q.b >= 1;
        },
        hints: ["'적어도 하나'가 $\\frac{3}{4}$이면 '둘 다 아님'은 얼마여야 할까요?", "'둘 다 아님'은 24칸 중 6칸이어야 해요. (A가 아닌 칸 수) × (B가 아닌 칸 수) = 6이 되게 해 보세요."],
        explain: "'둘 다 아님'의 확률이 $1 - \\frac{3}{4} = \\frac{1}{4}$, 곧 24칸 중 6칸이어야 해요. A 2칸, B 3칸이면 A가 아닌 칸 2, B가 아닌 칸 3이라 $2 \\times 3 = 6$칸이에요. $1 - \\frac{2}{4} \\times \\frac{3}{6} = \\frac{3}{4}$이에요. A 1칸, B 4칸도 $1 - \\frac{3}{4} \\times \\frac{2}{6} = \\frac{3}{4}$이에요.",
      },
    },
    {
      id: "same-color",
      title: "같은 색 두 개",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "흰 공 3개와 검은 공 4개가 든 주머니에서 공을 한 개씩 두 번 꺼내요. 꺼낸 공을 **다시 넣지 않을 때**, 두 공의 색이 **서로 같을** 확률을 구해 보세요.",
        answer: 3 / 7,
        hints: ["'둘 다 흰 공'인 경우와 '둘 다 검은 공'인 경우로 나눠요. 두 경우는 동시에 일어나지 않아요.", "첫 번째 공을 꺼낸 뒤 남은 공은 6개예요. 같은 색 공은 하나 줄어 있어요."],
        explain: "둘 다 흰 공일 확률은 $\\frac{3}{7} \\times \\frac{2}{6} = \\frac{6}{42}$, 둘 다 검은 공일 확률은 $\\frac{4}{7} \\times \\frac{3}{6} = \\frac{12}{42}$예요. 두 사건은 동시에 일어나지 않으니 더해서 $\\frac{18}{42} = \\frac{3}{7}$이에요.",
      },
    },
  ],

  outro: [
    {
      scene: "outdoors",
      actors: [{ who: "doyun", mood: "thinking", pose: "point" }, { who: "junho", mood: "surprised" }],
      lines: [
        { who: "doyun", text: "16칸에서 둘 다 꽝인 9칸을 빼면 7칸, $\\frac{7}{16}$이야." },
        { who: "junho", text: "$\\frac{1}{2}$보다 작네? 둘 다 당첨인 칸을 두\u00a0번 셌구나!" },
      ],
    },
    {
      scene: "outdoors",
      actors: [{ who: "harin", mood: "happy" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "harin", text: "그럼 네\u00a0장을 사도 꼭 당첨되는 건 아니겠다." },
        { who: "pago", text: "'적어도 한 번'은 한\u00a0덩어리인 반대쪽을 구해 1에서 빼요." },
      ],
    },
  ],

  summary: {
    picture: { anim: "M2ProbabilityTwoTickets" },
    tex: "\\begin{gathered} (\\text{A 또는 B}) = p + q \\\\ (\\text{A와 B가 동시에}) = p \\times q \\end{gathered}",
    line: "겹치지 않으면 더하고, 서로 영향이 없으면 곱하고, '적어도 하나'는 1에서 빼요.",
  },
};

export default lesson;
