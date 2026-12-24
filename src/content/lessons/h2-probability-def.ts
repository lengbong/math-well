/**
 * 확률의 뜻과 덧셈정리 — 고2 확률과 통계, 확률.
 * 그림 비유(레슨 내내 같다): 주사위 판. 주사위 두 개의 결과 36가지를 빈틈없이 깐 6×6 판이 표본공간,
 * 사건은 판에서 칠한 칸들(부분집합), 확률은 칠한 칸 ÷ 36.
 * 색: 사건 A 파랑, 사건 B 분홍, 겹친 칸(A∩B) 주황. 여사건은 칠하지 않은 회색 칸.
 * 위젯: H2ProbDiceBoard(새로 만듦)
 */
import type { Lesson } from "@/content/types";
import type { H2ProbDiceBoardState } from "@/widgets/H2ProbDiceBoard";

const board = (s: unknown): H2ProbDiceBoardState | null =>
  s && typeof s === "object" && "a" in s && "nAuB" in s ? (s as H2ProbDiceBoardState) : null;

/** 칸 번호 = 6×(첫째 눈−1)+(둘째 눈−1) */
const cellsWhere = (f: (x: number, y: number) => boolean) => {
  const out: number[] = [];
  for (let x = 1; x <= 6; x++) for (let y = 1; y <= 6; y++) if (f(x, y)) out.push((x - 1) * 6 + (y - 1));
  return out;
};
const sameSet = (a: number[], b: number[]) => a.length === b.length && a.every((v, i) => v === b[i]);
const SUM5 = cellsWhere((x, y) => x + y === 5);
const DIFF2 = cellsWhere((x, y) => Math.abs(x - y) === 2);

const lesson: Lesson = {
  conceptId: "h2-probability-def",

  hook: {
    title: "합이 7과 합이 10 이상, 어느 쪽이 잘 나올까요?",
    comic: [
      {
        scene: "home",
        narration: "주사위 내기: 합 10 이상 도윤, 7 준호",
        actors: [
          { who: "doyun", mood: "happy", pose: "point" },
          { who: "harin", mood: "thinking", pose: "point" },
          { who: "minseo", mood: "thinking" },
        ],
        lines: [
          { who: "harin", text: "합은 2부터 12까지 11가지. 10 이상은 셋, 7은 하나니까 도윤이가 유리해!" },
          { who: "minseo", text: "11가지 합이 다 똑같이 잘 나올까?" },
        ],
      },
      {
        scene: "home",
        actors: [
          { who: "junho", mood: "thinking", pose: "think" },
          { who: "harin", mood: "thinking" },
        ],
        prop: { item: "dice", count: 2 },
        lines: [
          { who: "junho", text: "내 7이랑 도윤이의 10\u00a0이상, 주사위 결과로 따지면 어느 쪽이 더 많아?" },
        ],
      },
    ],
    md: "아래 판은 주사위 두 개의 결과를 빠짐없이 늘어놓은 거예요. 두 사건을 바꿔 가며 **파랗게 칠해지는 칸의 수**를 비교해 보세요.",
    widget: { widget: "H2ProbDiceBoard", params: { a: "sum7", aChoices: ["sum7", "sum10"], showB: false } },
  },

  steps: [
    {
      id: "sample-space",
      title: "표본공간과 사건: 판과 칠한 칸",
      blocks: [
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "주사위 두 개를 던질 때 **눈의 합이 5**인 사건을 판에 칠해 보세요. 칸을 누르면 칠해지고, 다시 누르면 지워져요.",
            widget: "H2ProbDiceBoard",
            params: { mode: "paint", showB: false },
            goal: (s) => {
              const b = board(s);
              return !!b && b.mode === "paint" && sameSet(b.a, SUM5);
            },
            hints: ["칸에 적힌 수는 (첫째 눈, 둘째 눈)이에요. 두 수의 합이 5인 칸을 찾아요.", "(1, 4)와 (4, 1)은 서로 다른 칸이에요. 모두 4칸이에요."],
            explain: "(1, 4), (2, 3), (3, 2), (4, 1)의 **4칸**이에요. 이 4칸의 모임이 '눈의 합이 5'인 사건이에요.",
          },
        },
        {
          type: "text",
          md: `주사위를 던지는 것처럼 같은 조건에서 되풀이할 수 있고 결과가 우연히 정해지는 실험이나 관찰을 **시행**이라고 해요. 일어날 수 있는 모든 결과의 집합이 **표본공간** $S$예요. 위젯의 **36칸 판 전체**가 표본공간이에요.

표본공간의 부분집합을 **사건**이라고 해요. 위젯에서 **칠한 칸들**이에요. 칸 하나만으로 된 사건은 **근원사건**이라고 해요.`,
        },
        {
          type: "callout",
          tone: "idea",
          md: "표본공간 = 판 전체(36칸), 사건 = 판에서 칠한 칸들 = 표본공간의 **부분집합**. 그래서 사건을 집합의 말로 다룰 수 있어요.",
        },
      ],
    },
    {
      id: "math-prob",
      title: "수학적 확률: 칠한 칸 ÷ 전체 칸",
      blocks: [
        {
          type: "widget",
          widget: "H2ProbDiceBoard",
          params: { a: "double", aChoices: ["double", "sum7", "sum10", "firstEven", "first1", "sumEven"], showB: false },
          caption: "사건을 바꿔 보세요. 파란 칸의 수와 P(A)는 어떤 관계인가요? 확률이 1이나 0이 되려면 어떻게 칠해져야 할까요?",
        },
        {
          type: "anim",
          anim: "H2ProbSumStacks",
          caption: "36칸을 합이 같은 칸끼리 쌓아 보면 합 7과 합 10 이상은 각각 몇 칸인지 보세요.",
        },
        {
          type: "check",
          key: "math-prob.see",
          question: {
            kind: "numeric",
            prompt: "도윤이가 고른 합이 '**9 이상**'이었다면, 그 합이 나올 확률은 얼마일까요?",
            answer: 5 / 18,
            hints: ["쌓은 기둥에서 합 9, 10, 11, 12의 칸을 세어요.", "칸 수를 전체 36칸으로 나눠요."],
            explain: "합 9는 4칸, 10은 3칸, 11은 2칸, 12는 1칸이라 모두 10칸이에요. $\\dfrac{10}{36} = \\dfrac{5}{18}$이에요.",
          },
        },
        {
          type: "text",
          md: "다시 처음 내기로 돌아오면, '합이 7'도 '합이 10 이상'도 파란 칸이 **6칸**씩이라 둘은 똑같이 유리해요. 주사위가 고르게 만들어졌다면 36칸이 모두 **같은 정도로** 나올 거라고 기대할 수 있어요. 이럴 때 사건 $A$가 일어날 확률은 칠한 칸의 수를 전체 칸의 수로 나눈 값이에요. 이것을 **수학적 확률**이라고 해요.",
        },
        { type: "math", tex: "P(A) = \\frac{n(A)}{n(S)}" },
        {
          type: "check",
          key: "math-prob.3",
          question: {
            kind: "numeric",
            prompt: "주사위 두 개를 던질 때 **두 눈이 같을** 확률을 구해 보세요.",
            answer: 1 / 6,
            hints: ["판에서 두 눈이 같은 칸은 대각선 위에 있어요. 몇 칸인가요?"],
            explain: "(1, 1), (2, 2), …, (6, 6)의 6칸이에요. $\\dfrac{6}{36} = \\dfrac{1}{6}$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "칠한 칸 수는 0개부터 36개까지라서 $0 \\le P(A) \\le 1$이에요. 판 전체를 칠한 사건은 $P(S) = 1$, 아무 칸도 안 칠한 사건은 $P(\\varnothing) = 0$이에요.",
        },
      ],
    },
    {
      id: "stat-prob",
      title: "통계적 확률: 많이 던져 보면",
      blocks: [
        {
          type: "widget",
          widget: "H2ProbDiceBoard",
          params: { a: "sum7", aChoices: ["sum7", "double", "sum10"], showB: false, sim: true },
          caption: "'100번 던지기'를 여러 번 눌러 보세요. A가 일어난 비율(상대도수)은 처음에 들쭉날쭉하다가 어디로 모이나요?",
        },
        {
          type: "text",
          md: `실제로 던져 보면 10번쯤에서는 비율이 제멋대로예요. 그런데 던지는 횟수를 늘릴수록 상대도수가 수학적 확률 $\\frac{6}{36} \\approx 0.167$ 가까이에 모여요.

같은 시행을 $n$번 되풀이해 사건 $A$가 $r$번 일어났을 때, $n$을 크게 하면 상대도수 $\\frac{r}{n}$이 일정한 값에 가까워져요. 이 값을 사건 $A$의 **통계적 확률**이라고 해요. 찌그러진 주사위나 압정 던지기처럼 칸이 똑같이 나온다고 기대할 수 없을 때 쓰는 확률이에요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "압정을 던지면 바늘이 위를 향하거나 옆으로 누워요. 바늘이 위를 향할 확률을 알아내는 가장 알맞은 방법은?",
            choices: ["두 가지 경우이니 $\\frac{1}{2}$로 정한다", "아주 많이 던져서 바늘이 위를 향한 상대도수를 본다", "한 번 던져서 나온 결과로 정한다", "알아낼 방법이 없다"],
            answer: 1,
            hints: ["두 결과가 같은 정도로 나온다고 기대할 수 있을까요?"],
            explain: "압정의 두 결과는 같은 정도로 나온다고 기대할 수 없어서 수학적 확률을 쓸 수 없어요. 많이 던져 상대도수가 모이는 값, 즉 통계적 확률로 알아내요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "**수학적 확률**: 결과가 같은 정도로 기대될 때, 세어서 구해요. **통계적 확률**: 아주 많이 해 본 상대도수가 다가가는 값이에요. 시행 횟수가 많을수록 두 값은 가까워져요.",
        },
      ],
    },
    {
      id: "addition-rule",
      title: "확률의 덧셈정리: 겹친 칸은 한 번만",
      blocks: [
        {
          type: "widget",
          widget: "H2ProbDiceBoard",
          params: { a: "firstEven", b: "sum7", aChoices: ["firstEven", "sum7", "double", "sum10", "first1"], bChoices: ["sum7", "double", "sum10", "sumLe4", "first1"] },
          caption: "A와 B를 바꿔 가며 주황 칸(겹친 칸)을 보세요. 파란 칸 수 + 분홍 칸 수에서 무엇을 빼야 '둘 중 하나라도 칠한 칸'이 되나요?",
        },
        {
          type: "text",
          md: `'A 또는 B'는 $A \\cup B$, 'A이고 B'는 $A \\cap B$예요. 파란 칸(A)과 분홍 칸(B)을 그냥 더하면 **주황 칸(겹친 칸)을 두 번** 세게 돼요. 그래서 한 번 빼요. 칸 수를 36으로 나누면 확률의 식이 돼요.`,
        },
        { type: "math", tex: "P(A \\cup B) = P(A) + P(B) - P(A \\cap B)" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "주사위 두 개를 던질 때, **첫째 눈이 짝수**이거나 **눈의 합이 7**일 확률을 구해 보세요.",
            answer: 7 / 12,
            hints: ["첫째 눈이 짝수인 칸은 18칸, 합이 7인 칸은 6칸이에요. 둘 다인 칸은 몇 칸인가요?", "둘 다인 칸: (2, 5), (4, 3), (6, 1)."],
            explain: "$\\dfrac{18}{36} + \\dfrac{6}{36} - \\dfrac{3}{36} = \\dfrac{21}{36} = \\dfrac{7}{12}$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "A와 B가 동시에 일어나지 않으면($A \\cap B = \\varnothing$) **서로 배반사건**이라 하고, 주황 칸이 없으니 $P(A \\cup B) = P(A) + P(B)$예요.",
        },
      ],
    },
    {
      id: "complement",
      title: "여사건: 칠하지 않은 칸",
      blocks: [
        {
          type: "widget",
          widget: "H2ProbDiceBoard",
          params: { a: "has6", aChoices: ["has6", "no6", "sum10", "sumLe4"], showB: false, complement: true },
          caption: "사건 A를 '6이 적어도 하나'와 '6이 하나도 없음'으로 번갈아 바꿔 보세요. 한쪽의 파란 칸이 다른 쪽에서는 회색 칸(칠하지 않은 칸)이 돼요. 어느 쪽을 세는 것이 쉬운가요?",
        },
        {
          type: "text",
          md: "사건 $A$가 일어나지 않는 사건을 $A$의 **여사건**이라 하고 $A^{c}$로 써요. 판에서 **칠하지 않은 칸**이에요. 칠한 칸과 안 칠한 칸을 합치면 판 전체이니 확률을 더하면 1이에요.",
        },
        { type: "math", tex: "P(A^{c}) = 1 - P(A)" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "주사위 두 개를 던질 때 **6의 눈이 적어도 한 번** 나올 확률을 여사건으로 구해 보세요.",
            answer: 11 / 36,
            hints: ["'적어도 한 번'의 여사건은 '한 번도 안 나옴'이에요. 두 주사위 모두 1~5가 나오는 칸은 몇 칸인가요?"],
            explain: "6이 한 번도 안 나오는 칸은 $5 \\times 5 = 25$칸이에요. $1 - \\dfrac{25}{36} = \\dfrac{11}{36}$이에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "'적어도 하나'를 직접 세면 (6, 6)처럼 두 번 세기 쉬운 칸이 생겨요. **'적어도'가 나오면 여사건**을 먼저 떠올려요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-not-eleven",
      question: "합은 2~12의 11가지인데 왜 합이 7일 확률이 1/11이 아니에요?",
      answer: [
        {
          type: "text",
          md: "수학적 확률은 결과들이 **같은 정도로** 일어날 때만 쓸 수 있어요. 합 2는 (1, 1) 한 칸뿐이지만 합 7은 여섯 칸이라, 11가지 합은 같은 정도로 나오지 않아요. 같은 정도로 나오는 것은 판의 36칸이에요. 그래서 합이 7일 확률은 $\\frac{6}{36} = \\frac{1}{6}$이에요.",
        },
      ],
      children: [
        {
          id: "why-order-cells",
          question: "(1, 6)과 (6, 1)은 왜 다른 칸이에요?",
          answer: [
            {
              type: "text",
              md: "두 주사위를 빨강, 파랑으로 칠했다고 생각해 보세요. '빨강 1, 파랑 6'과 '빨강 6, 파랑 1'은 분명히 다른 결과예요. 색이 같아도 주사위는 두 개라서 실제로 일어나는 일은 똑같아요.",
            },
          ],
          leadsTo: "m2-probability",
        },
      ],
    },
    {
      id: "why-subtract",
      question: "덧셈정리에서 왜 P(A∩B)를 빼요?",
      answer: [
        {
          type: "text",
          md: "$P(A)$에도 주황 칸이 들어 있고 $P(B)$에도 들어 있어요. 그냥 더하면 주황 칸이 두 번 세어지니까 한 번을 빼서 **한 번만** 세게 만드는 거예요. 집합에서 $n(A \\cup B) = n(A) + n(B) - n(A \\cap B)$와 같은 생각이에요.",
        },
      ],
      children: [
        {
          id: "why-exclusive",
          question: "그럼 배반사건이면 왜 그냥 더해도 돼요?",
          answer: [
            {
              type: "text",
              md: "배반사건은 주황 칸이 하나도 없어서 $P(A \\cap B) = 0$이에요. 뺄 것이 없으니 더하기만 하면 돼요. 중학교에서 배운 '두 사건이 동시에 일어나지 않으면 확률을 더한다'가 바로 이것이에요.",
            },
          ],
          leadsTo: "m2-probability-rules",
        },
      ],
    },
    {
      id: "why-at-least",
      question: "'적어도'가 나오면 왜 여사건을 써요?",
      answer: [
        {
          type: "text",
          md: "'적어도 하나'는 '하나', '둘', '셋' …으로 경우가 많이 갈라지지만, 그 반대인 '하나도 없음'은 경우가 하나예요. 반대쪽을 세어 1에서 빼는 것이 훨씬 빨라요.",
        },
      ],
      children: [
        {
          id: "why-sum-one",
          question: "P(A)와 P(Aᶜ)를 더하면 왜 꼭 1이에요?",
          answer: [
            {
              type: "text",
              md: "$A$와 $A^c$는 겹치지 않고(배반), 합치면 표본공간 전체예요. 그래서 $P(A) + P(A^c) = P(S) = 1$이에요. 판에서 칠한 칸과 안 칠한 칸을 합치면 36칸인 것과 같아요.",
            },
          ],
          leadsTo: "h1-set-operations",
        },
      ],
    },
    {
      id: "why-not-exact",
      question: "실제로 36번 던지면 왜 합이 7이 정확히 6번 안 나와요?",
      answer: [
        {
          type: "text",
          md: "확률은 '꼭 그만큼 나온다'는 약속이 아니라 '많이 하면 그 비율에 가까워진다'는 뜻이에요. 적게 던지면 우연이 크게 작용하지만, 수천 번 던지면 비율이 $\\frac{1}{6}$ 근처에서 크게 벗어나지 않아요.",
        },
      ],
      children: [
        {
          id: "why-relative-frequency",
          question: "상대도수가 뭐였죠?",
          answer: [
            {
              type: "text",
              md: "전체 횟수 중 그 결과가 나온 횟수의 비율이에요. 100번 던져 합이 7이 18번 나왔다면 상대도수는 $\\frac{18}{100} = 0.18$이에요. 중1 통계에서 배운 그 상대도수예요.",
            },
          ],
          leadsTo: "m1-relative-frequency",
        },
      ],
    },
    {
      id: "why-learn",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "일기예보의 강수확률, 보험료 계산, 게임의 아이템 확률, 품질 검사처럼 '얼마나 일어나기 쉬운가'를 수로 말해야 하는 곳 어디에나 써요. 사건을 집합으로 보면 '또는', '그리고', '아니다'가 섞인 복잡한 사건도 겹치거나 빠뜨리지 않고 셀 수 있어요.",
        },
      ],
      children: [
        {
          id: "why-rain",
          question: "강수확률 30%는 무슨 뜻이에요?",
          answer: [
            {
              type: "text",
              md: "오늘과 비슷한 날씨였던 날들을 많이 모아 보았더니 그중 약 30%의 날에 비가 왔다는 뜻이에요. 많이 되풀이해 본 상대도수로 정한 값이라 **통계적 확률**에 가까워요. 비가 안 올 확률은 여사건이라 $1 - 0.3 = 0.7$이에요.",
            },
          ],
          leadsTo: "m2-probability",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "sum-le-4",
      title: "합이 4 이하",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "주사위 두 개를 던질 때 눈의 합이 4 이하일 확률을 구해 보세요.",
        answer: 1 / 6,
        hints: ["판의 왼쪽 위 구석에서 합이 2, 3, 4인 칸을 세어요."],
        explain: "합 2: 1칸, 합 3: 2칸, 합 4: 3칸으로 6칸이에요. $\\dfrac{6}{36} = \\dfrac{1}{6}$이에요.",
      },
    },
    {
      id: "complement-03",
      title: "일어나지 않을 확률",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "내일 비가 올 확률이 $0.3$이에요. 내일 비가 오지 않을 확률은?",
        answer: 0.7,
        hints: ["비가 온다와 오지 않는다는 서로 여사건이에요."],
        explain: "$1 - 0.3 = 0.7$이에요.",
      },
    },
    {
      id: "paint-diff-2",
      title: "눈의 차가 2",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "주사위 두 개를 던질 때 **두 눈의 차가 2**인 사건을 판에 모두 칠해 보세요.",
        widget: "H2ProbDiceBoard",
        params: { mode: "paint", showB: false },
        goal: (s) => {
          const b = board(s);
          return !!b && b.mode === "paint" && sameSet(b.a, DIFF2);
        },
        hints: ["큰 눈에서 작은 눈을 빼서 2가 되는 칸이에요. (1, 3)과 (3, 1)은 둘 다 들어가요.", "대각선과 나란한 두 줄에 있어요. 모두 8칸이에요."],
        explain: "(1, 3), (2, 4), (3, 5), (4, 6)과 순서를 바꾼 (3, 1), (4, 2), (5, 3), (6, 4)의 8칸이에요. 확률은 $\\dfrac{8}{36} = \\dfrac{2}{9}$예요.",
      },
    },
    {
      id: "intersection-from-union",
      title: "겹친 부분 찾기",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "두 사건 $A$, $B$에 대하여 $P(A) = \\dfrac{1}{2}$, $P(B) = \\dfrac{1}{3}$, $P(A \\cup B) = \\dfrac{2}{3}$일 때, $P(A \\cap B)$를 구해 보세요.",
        answer: 1 / 6,
        hints: ["덧셈정리 $P(A \\cup B) = P(A) + P(B) - P(A \\cap B)$에 넣어요."],
        explain: "$\\dfrac{2}{3} = \\dfrac{1}{2} + \\dfrac{1}{3} - P(A \\cap B)$이므로 $P(A \\cap B) = \\dfrac{5}{6} - \\dfrac{2}{3} = \\dfrac{1}{6}$이에요.",
      },
    },
    {
      id: "multiples-2-or-3",
      title: "2의 배수 또는 3의 배수",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "1부터 20까지의 수가 하나씩 적힌 카드 20장 중 한 장을 뽑을 때, 2의 배수 또는 3의 배수가 적힌 카드를 뽑을 확률은?",
        answer: 13 / 20,
        hints: ["2의 배수, 3의 배수를 각각 세고, 둘 다인 수(6의 배수)를 빼요."],
        explain: "2의 배수 10장, 3의 배수 6장, 6의 배수 3장이에요. $\\dfrac{10}{20} + \\dfrac{6}{20} - \\dfrac{3}{20} = \\dfrac{13}{20}$이에요.",
      },
    },
    {
      id: "at-least-one-girl",
      title: "적어도 한 명은 여학생",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "남학생 4명과 여학생 3명 중에서 대표 3명을 뽑을 때, **여학생이 적어도 한 명** 뽑힐 확률은?",
        answer: 31 / 35,
        hints: ["'적어도'의 여사건은 '여학생이 한 명도 없음' = '남학생만 3명'이에요.", "전체는 ${}_{7}\\mathrm{C}_{3}$가지, 남학생만 3명은 ${}_{4}\\mathrm{C}_{3}$가지예요."],
        explain: "남학생만 뽑힐 확률은 $\\dfrac{{}_{4}\\mathrm{C}_{3}}{{}_{7}\\mathrm{C}_{3}} = \\dfrac{4}{35}$예요. 그래서 $1 - \\dfrac{4}{35} = \\dfrac{31}{35}$이에요.",
      },
    },
  ],

  outro: [
    {
      scene: "home",
      actors: [
        { who: "harin", mood: "surprised", pose: "point" },
      ],
      prop: { anim: "H2ProbSumStacks" },
      lines: [
        { who: "harin", text: "합 7도, 10\u00a0이상도 36칸 중 6칸씩! 둘이 똑같이 유리했네." },
      ],
    },
    {
      scene: "home",
      actors: [
        { who: "harin", mood: "happy" },
        { who: "junho", mood: "happy", pose: "cheer" },
      ],
      lines: [
        { who: "harin", text: "같은 정도로 나오는 건 11가지 합이 아니라 36칸이었구나." },
        { who: "junho", text: "그중 몇 칸인지 세어 36으로 나눈\u00a0게 확률이고!" },
      ],
    },
  ],
  summary: {
    picture: { anim: "H2ProbSumStacks" },
    tex: "\\begin{aligned} P(A) &= \\frac{n(A)}{n(S)} \\\\ P(A \\cup B) &= P(A) + P(B) \\\\ &\\quad - P(A \\cap B) \\end{aligned}",
    line: "같은 정도로 나오는 칸 중 사건의 칸을 세어 전체 칸 수로 나눠요. 겹친 칸은 한 번만 세요.",
  },
};

export default lesson;
