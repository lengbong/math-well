/**
 * 정수와 유리수의 덧셈과 뺄셈(중1). 수직선 점프(NumberLineExplorer add 모드)와
 * 양수·음수 바둑돌(0쌍)로 부호의 규칙을 알아채고, 뺄셈을 덧셈으로 바꾼다.
 * 두 그림은 같은 이야기다: 주황 (+) 돌 하나 = 수직선에서 오른쪽 한 칸, 파란 (−) 돌 하나 = 왼쪽 한 칸.
 */
import type { Lesson } from "@/content/types";
import type { SignedChipBoardState } from "@/widgets/SignedChipBoard";

type AddState = { mode: "add"; start: number; change: number; op: "+" | "-"; result: number };
const jump = (s: unknown): AddState | null =>
  s && typeof s === "object" && "mode" in s && (s as { mode: unknown }).mode === "add" ? (s as AddState) : null;
const chips = (s: unknown): SignedChipBoardState | null =>
  s && typeof s === "object" && "pos" in s && "neg" in s && "takenNeg" in s ? (s as SignedChipBoardState) : null;

const lesson: Lesson = {
  conceptId: "m1-integer-add-sub",

  hook: {
    title: "아침 −3 ℃, 낮에는?",
    comic: [
      {
        scene: "park",
        narration: "어느 겨울날 아침",
        actors: [{ who: "harin", mood: "happy", pose: "point" }, { who: "doyun", mood: "neutral" }],
        prop: { item: "thermometer", label: "$-3$ ℃" },
        lines: [
          { who: "harin", text: "지금은 $-3$도인데, 낮에는 8도나 오른대." },
          { who: "doyun", text: "저녁에는 낮보다 다시 6도 내려간대." },
        ],
      },
      {
        scene: "park",
        actors: [{ who: "minseo", mood: "thinking", pose: "point" }, { who: "doyun", mood: "surprised" }],
        lines: [
          { who: "minseo", text: "3 더하기 8은 11. 영하에서 시작했으니 낮엔 $-11$도야." },
          { who: "doyun", text: "8도나 오르는데 더 추워져?" },
        ],
      },
      {
        scene: "park",
        actors: [{ who: "junho", mood: "thinking", pose: "think" }, { who: "minseo", mood: "worried" }],
        lines: [{ who: "junho", text: "눈금을 직접 세어 보자. $-3$도에서 8도 오르면 몇 도지?" }],
      },
    ],
    md: "아래 수직선에서 시작점과 도착점을 끌어 가며 기온의 변화를 따라가 보세요. 오르면 어느 쪽으로, 내리면 어느 쪽으로 가나요?",
    widget: { widget: "NumberLineExplorer", params: { mode: "add", min: -10, max: 10, start: -3, change: 8, op: "+", lock: ["denominator"] } },
  },

  steps: [
    {
      id: "add-on-line",
      title: "수직선에서 더하기",
      blocks: [
        {
          type: "widget",
          widget: "NumberLineExplorer",
          params: { mode: "add", min: -10, max: 10, start: 3, change: 2, op: "+", lock: ["op", "denominator"] },
          caption: "3에서 출발해 2를 더하면 오른쪽으로 2칸 가요. 더하는 수를 1, 0, −1, −2, …로 줄여 보세요. 음수가 되는 순간 화살표는 어느 쪽을 가리키나요?",
        },
        {
          type: "text",
          md: "양수를 더하면 화살표가 **오른쪽**으로, 음수를 더하면 **왼쪽**으로 가요. 온도계로 말하면 '오른다'와 '내린다'예요. 화살표의 길이는 더하는 수의 절댓값(0에서의 거리)과 같아요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$(+3) + (-5)$를 계산해 보세요. (음수는 앞에 - 를 붙여 써요.)",
            answer: -2,
            hints: ["+3에서 시작해요.", "−5를 더하는 것은 왼쪽으로 5칸 가는 거예요."],
            explain: "+3에서 왼쪽으로 5칸 가면 −2예요. 그래서 $(+3) + (-5) = -2$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "수직선에서 **양수를 더하면 오른쪽**으로, **음수를 더하면 왼쪽**으로 그 수의 절댓값만큼 움직여요.",
        },
      ],
    },
    {
      id: "chips",
      title: "바둑돌과 0쌍",
      blocks: [
        {
          type: "widget",
          widget: "SignedChipBoard",
          params: { pos: 3, neg: 0, lock: ["remove"] },
          caption: "판에 주황 (+) 돌이 3개 있어요(값 +3). 파란 (−) 돌을 5개 놓은 뒤 ‘0쌍 모두 치우기’를 눌러 보세요. 무엇이 남나요?",
        },
        {
          type: "text",
          md: "주황 (+) 돌 하나는 $+1$(오른쪽 한 칸), 파란 (−) 돌 하나는 $-1$(왼쪽 한 칸)이에요. 오른쪽 한 칸과 왼쪽 한 칸은 서로 지워지니까 **(+)와 (−) 한 쌍은 0**이에요. 이 한 쌍을 **0쌍**이라고 불러요. $(+3) + (-5)$는 0쌍 3개가 사라지고 (−) 돌 2개가 남아 $-2$예요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$(-4) + (+6)$을 계산해 보세요. (양수는 + 없이 써요.)",
            answer: 2,
            hints: ["(−) 4개와 (+) 6개를 놓았다고 생각해요.", "0쌍을 모두 치우면 어떤 돌이 몇 개 남나요?"],
            explain: "0쌍 4개를 치우면 (+) 돌 2개가 남아요. $(-4) + (+6) = +2$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "덧셈의 부호 규칙",
          md: `- **부호가 같은 두 수의 합**: 두 수의 절댓값의 합에 **공통인 부호**를 붙여요. 예: $(-2) + (-3) = -5$
- **부호가 다른 두 수의 합**: 두 수의 절댓값의 차에 **절댓값이 큰 수의 부호**를 붙여요. 예: $(-4) + (+6) = +2$`,
        },
        {
          type: "callout",
          tone: "warn",
          md: "절댓값이 같고 부호가 다른 두 수의 합은 **0**이에요. $(+5) + (-5) = 0$. 0쌍이 5개 생기는 것과 같아요.",
        },
      ],
    },
    {
      id: "laws",
      title: "순서를 바꿔 더하기",
      blocks: [
        {
          type: "widget",
          widget: "NumberLineExplorer",
          params: { mode: "add", min: -10, max: 10, start: -8, change: 5, op: "+", lock: ["op", "denominator"] },
          caption: "지금은 (−8) + (+5)예요. 시작 수를 5, 더하는 수를 −8로 서로 바꿔 보세요. 도착점은 어떻게 되나요?",
        },
        {
          type: "text",
          md: "$(-8) + (+5)$와 $(+5) + (-8)$은 출발점과 화살표는 다르지만 도착점은 둘 다 $-3$이에요. 바둑돌로 봐도 (−) 8개와 (+) 5개를 어느 것부터 놓든 남는 돌은 같아요. 이 사실에 이름을 붙이면 아래와 같아요.",
        },
        {
          type: "math",
          tex: "\\begin{gathered} a + b = b + a \\quad(\\text{교환법칙}) \\\\ (a + b) + c = a + (b + c) \\quad(\\text{결합법칙}) \\end{gathered}",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$(+5) + (-8) + (+3) + (-2)$를 계산해 보세요. (양수끼리, 음수끼리 먼저 모아 보세요.)",
            answer: -2,
            hints: ["양수끼리: $(+5) + (+3)$", "음수끼리: $(-8) + (-2)$. 두 결과를 더해요."],
            explain: "$\\{(+5) + (+3)\\} + \\{(-8) + (-2)\\} = (+8) + (-10) = -2$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "정수와 유리수의 덧셈에서도 **교환법칙**과 **결합법칙**이 성립해요. 그래서 계산하기 편한 수끼리 먼저 모아 더해도 돼요.",
        },
      ],
    },
    {
      id: "subtract-negative",
      title: "음수 빼기: 없는 돌을 빼려면",
      blocks: [
        {
          type: "text",
          md: "판에는 (+) 2개, 값은 2예요. 여기서 $-3$을 빼야 해요. 곧 **(−) 돌 3개를 치워야** 하는데, 판에는 (−) 돌이 하나도 없어요. 어떻게 할까요?",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "판(값 2)에서 **(−) 돌 3개를 치워** $2 - (-3)$을 계산해 보세요. (+)나 (−)를 따로 놓지 말고, 0쌍만 놓을 수 있어요.",
            widget: "SignedChipBoard",
            params: { pos: 2, neg: 0, lock: ["add", "cancel"] },
            goal: (s) => {
              const c = chips(s);
              return !!c && c.takenNeg === 3 && c.takenPos === 0 && c.addedPos === 0 && c.addedNeg === 0 && c.value === 5;
            },
            hints: ["0쌍은 값이 0이라서 몇 개를 놓아도 판의 값이 그대로예요.", "0쌍을 3개 놓으면 치울 (−) 돌이 3개 생겨요."],
            explain:
              "0쌍 3개를 놓아도 값은 2 그대로예요. 이제 (−) 돌 3개를 치우면 (+) 돌 5개가 남아요. 그래서 $2 - (-3) = 5$예요. 결국 (−) 3개를 치운 것은 (+) 3개를 놓은 것과 같아요.",
          },
        },
        {
          type: "anim",
          anim: "M1IntSubtractUndo",
          caption: "수직선에서 −3을 더했다가 되돌리는 모습을 보세요. −3을 빼면 어느 쪽으로 가나요?",
        },
        {
          type: "check",
          key: "subtract-negative.see",
          question: {
            kind: "numeric",
            prompt: "이번에는 음수에서 출발해요. $(-5) - (-2)$를 계산해 보세요. (음수는 앞에 - 를 붙여 써요.)",
            answer: -3,
            hints: ["$-2$를 빼는 것은 어떤 수를 더하는 것과 같을까요?", "$-5$에서 어느 쪽으로 몇 칸 가나요?"],
            explain: "$(-5) - (-2) = (-5) + (+2) = -3$이에요. $-5$에서 오른쪽으로 2칸 가요.",
          },
        },
        { type: "text", md: "처음의 바둑돌과 그림에서 본 $2 - (-3)$을 식으로 쓰면 이래요." },
        {
          type: "math",
          tex: "2 - (-3) = 2 + (+3) = 5",
        },
        {
          type: "callout",
          tone: "idea",
          md: "어떤 수를 **빼는 것**은 그 수의 **부호를 바꾼 수를 더하는 것**과 같아요. 예: $2 - (+3) = 2 + (-3)$, $2 - (-3) = 2 + (+3)$",
        },
      ],
    },
    {
      id: "subtract-on-line",
      title: "수직선에서 빼기",
      blocks: [
        {
          type: "widget",
          widget: "NumberLineExplorer",
          params: { mode: "add", min: -10, max: 10, start: 2, change: 3, op: "-", lock: ["op", "denominator"] },
          caption: "빼는 수를 3, 2, 1, 0, −1, −2, −3으로 줄여 가며 도착점이 어떻게 움직이는지 보세요. 빼는 수가 음수가 되면 화살표는 어느 쪽인가요?",
        },
        {
          type: "text",
          md: "양수를 빼면 왼쪽으로, **음수를 빼면 오른쪽**으로 가요. 바둑돌에서 (−) 돌을 치웠더니 값이 올라간 것과 같은 그림이에요. 그래서 빼기는 '부호를 바꿔 더하기'로 바꿔 계산할 수 있어요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$(-4) - (-7)$을 계산해 보세요. (양수는 + 없이 써요.)",
            answer: 3,
            hints: ["$-(-7)$은 $+(+7)$로 바꿀 수 있어요.", "$(-4) + (+7)$을 계산해요."],
            explain: "$(-4) - (-7) = (-4) + (+7) = +3$이에요. 수직선에서는 −4에서 오른쪽으로 7칸 가요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "$(-4) - (-7)$을 $-4 - 7 = -11$로 계산하면 틀려요. 빼기 기호 뒤의 $-7$은 **부호까지 한 덩어리**예요. 먼저 덧셈으로 바꾸고 계산해요.",
        },
      ],
    },
    {
      id: "mixed",
      title: "덧셈과 뺄셈이 섞인 계산",
      blocks: [
        {
          type: "widget",
          widget: "NumberLineExplorer",
          params: { mode: "add", min: -10, max: 10, start: 3, change: 5, op: "-", lock: ["denominator"] },
          caption: "3 − 5 + 2를 차례로 해 봐요. 3 − 5를 한 뒤, 도착한 수를 시작 수로 놓고 + 2를 해 보세요.",
        },
        {
          type: "text",
          md: `수직선에서 한 일은 '0에서 오른쪽 3칸($+3$), 왼쪽 5칸($-5$), 오른쪽 2칸($+2$)'이에요. 괄호와 양의 부호가 생략된 식은 각 수가 **바로 앞의 부호를 데리고 있다**고 보면 돼요.

$3 - 5 + 2 = (+3) + (-5) + (+2)$

뺄셈은 모두 덧셈으로 바꾼 뒤, 교환법칙과 결합법칙으로 양수끼리, 음수끼리 모아 계산해요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$5 - 8 + 4 - (-3)$을 계산해 보세요. (양수는 + 없이 써요.)",
            answer: 4,
            hints: ["모두 덧셈으로 바꾸면 $(+5) + (-8) + (+4) + (+3)$", "양수끼리 먼저 더해 보세요."],
            explain: "$(+5) + (+4) + (+3) + (-8) = (+12) + (-8) = 4$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "유리수도 같은 규칙이에요. $\\left(-\\frac{1}{2}\\right) + \\left(+\\frac{1}{3}\\right) = \\left(-\\frac{3}{6}\\right) + \\left(+\\frac{2}{6}\\right) = -\\frac{1}{6}$처럼 **통분한 뒤** 부호 규칙을 써요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-use-add-sub",
      question: "정수의 덧셈과 뺄셈은 어디에 써요?",
      answer: [
        {
          type: "text",
          md: `'얼마나 변했나'와 '얼마나 차이 나나'를 셀 때 써요.

- 기온 차: 낮 $5$ ℃, 밤 $-3$ ℃이면 일교차는 $5 - (-3) = 8$ ℃
- 통장: 잔액 $-2000$원(빚)에 5000원이 들어오면 $(-2000) + 5000 = 3000$원
- 높이: 해발 300 m($+300$ m) 산꼭대기와 해저 200 m($-200$ m) 바닥의 높이 차는 $300 - (-200) = 500$ m

기온 차와 높이 차는 '높은 쪽 − 낮은 쪽'을 하면 되는데, 낮은 쪽이 음수라서 음수를 빼는 계산이 나와요.`,
        },
      ],
      children: [
        {
          id: "why-difference-subtract",
          question: "차이를 구할 때 왜 빼요?",
          answer: [
            {
              type: "text",
              md: "수직선에서 $-3$부터 $5$까지 몇 칸인지 세는 것과 같아요. $-3$에서 0까지 3칸, 0에서 5까지 5칸, 모두 8칸이에요. 뺄셈 $5 - (-3) = 5 + 3 = 8$이 이 칸 수를 한 번에 세어 줘요.",
            },
          ],
          leadsTo: "m1-absolute-value",
        },
      ],
    },
    {
      id: "why-minus-negative",
      question: "왜 음수를 빼면 더하는 게 돼요?",
      answer: [
        {
          type: "text",
          md: `−3을 빼는 것은 '(−) 돌 3개를 치우는 것'이에요. (−) 돌은 하나하나가 값을 1씩 **깎는** 돌이라서, 그것을 치우면 깎이던 만큼 값이 **올라가요.**

생활로 보면, 친구에게 진 빚 3000원(−3000원)을 친구가 "안 갚아도 돼" 하고 없애 주면 내 형편은 3000원만큼 나아져요. 빚을 빼는 것은 돈을 더하는 것과 같아요.`,
        },
        { type: "widget", widget: "SignedChipBoard", params: { pos: 2, neg: 3 }, caption: "(−) 돌을 하나씩 치울 때마다 값이 어떻게 바뀌는지 보세요." },
      ],
      children: [
        {
          id: "why-zero-pair",
          question: "0쌍을 놓아도 왜 값이 안 바뀌어요?",
          answer: [
            {
              type: "text",
              md: "0쌍은 (+1)과 (−1)이고, $(+1) + (-1) = 0$이에요. 0을 더해도 값은 그대로죠. 그래서 0쌍은 판의 값을 바꾸지 않고 **돌의 모양만** 바꿔 줘요. 덕분에 없던 (−) 돌을 만들어 치울 수 있어요.",
            },
          ],
          leadsTo: "m1-integers",
        },
        {
          id: "why-subtraction-reverse",
          question: "수직선으로는 어떻게 설명해요?",
          answer: [
            {
              type: "text",
              md: `뺄셈은 덧셈을 거꾸로 하는 거예요. $2 - (-3) = \\square$는 '$\\square$에 $-3$을 더하면 2가 되는 수는?'이라는 뜻이에요.

$-3$을 더하면 왼쪽으로 3칸 가니까, 2에 닿으려면 2보다 **오른쪽으로 3칸** 떨어진 5에서 출발해야 해요. 그래서 $\\square = 5$예요.`,
            },
          ],
          children: [
            {
              id: "why-five-minus-three",
              question: "자연수의 뺄셈도 그렇게 거꾸로 생각할 수 있어요?",
              answer: [
                {
                  type: "text",
                  md: "네. $5 - 3 = 2$는 '$2 + 3 = 5$'를 거꾸로 본 거예요. 초등학교에서 배운 뺄셈과 똑같은 생각을 음수까지 넓혔을 뿐이에요. 그래서 음수를 빼는 규칙은 새로 지어낸 약속이 아니라, 원래 뺄셈의 뜻을 그대로 지킨 결과예요.",
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: "why-bigger-sign",
      question: "부호가 다른 두 수를 더하면 왜 절댓값이 큰 쪽의 부호가 돼요?",
      answer: [
        {
          type: "text",
          md: "바둑돌로 보면 (+)와 (−)가 짝을 지어 0쌍이 되고 사라져요. 짝을 못 찾고 **남는 돌**은 개수가 더 많은 쪽, 곧 절댓값이 더 큰 쪽의 돌이에요. 그래서 그 쪽의 부호가 답의 부호가 돼요.",
        },
      ],
      children: [
        {
          id: "why-difference",
          question: "답의 절댓값은 왜 빼서 구해요?",
          answer: [
            {
              type: "text",
              md: "(−) 4개와 (+) 6개를 놓으면 0쌍 4개가 사라지고 (+) $6 - 4 = 2$개가 남아요. 남는 돌의 개수는 **많은 쪽 개수 − 적은 쪽 개수**, 곧 두 절댓값의 차예요.",
            },
          ],
          leadsTo: "m1-absolute-value",
        },
      ],
    },
    {
      id: "why-add-smaller",
      question: "더했는데 왜 작아져요? 더하면 커지는 거 아니에요?",
      answer: [
        {
          type: "text",
          md: "'더하면 커진다'는 **양수를 더할 때만** 맞아요. 음수를 더하는 것은 수직선에서 왼쪽으로 가는 것이라 작아져요. 용돈 기록장에 '−2000원(간식비)'을 더하면 남은 돈이 줄어드는 것과 같아요.",
        },
      ],
      children: [
        {
          id: "why-subtract-bigger",
          question: "그럼 빼도 커질 수 있어요?",
          answer: [
            {
              type: "text",
              md: "네. **음수를 빼면** 커져요. $2 - (-3) = 5$처럼요. 정수와 유리수에서는 '더하면 커지고 빼면 작아진다'가 아니라 '양수를 더하면 커지고, 음수를 더하면 작아진다'로 생각해야 해요.",
            },
          ],
          leadsTo: "m1-integers",
        },
      ],
    },
    {
      id: "why-no-commute-sub",
      question: "뺄셈은 왜 순서를 바꾸면 안 돼요?",
      answer: [
        {
          type: "text",
          md: "$5 - 3 = 2$인데 $3 - 5 = -2$라서 답이 달라요. 뺄셈에서는 교환법칙이 성립하지 않아요. 그런데 뺄셈을 덧셈으로 바꾸면 $5 + (-3) = (-3) + 5$처럼 순서를 바꿔도 돼요. **부호가 수에 붙어서 함께 움직이기** 때문이에요.",
        },
      ],
      children: [
        {
          id: "why-carry-sign",
          question: "부호가 생략된 식에서 수를 옮길 때 조심할 점은요?",
          answer: [
            {
              type: "text",
              md: "수를 옮길 때 **바로 앞의 부호를 꼭 데리고** 가요. $7 - 4 + 3$에서 4를 옮기려면 $-4$를 통째로 옮겨 $7 + 3 - 4$로 써요. $7 - 3 + 4$로 쓰면 다른 식이 돼요.",
            },
          ],
        },
      ],
    },
  ],

  challenges: [
    {
      id: "add-1",
      title: "몸풀기 덧셈",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$(-7) + (+3)$을 계산해 보세요.",
        answer: -4,
        hints: ["부호가 다른 두 수의 합이에요. 절댓값이 큰 쪽은?"],
        explain: "절댓값의 차는 $7 - 3 = 4$, 절댓값이 큰 −7의 부호를 붙여 $-4$예요.",
      },
    },
    {
      id: "sub-1",
      title: "몸풀기 뺄셈",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$(+2) - (+9)$를 계산해 보세요.",
        answer: -7,
        hints: ["$-(+9)$를 $+(-9)$로 바꿔요."],
        explain: "$(+2) - (+9) = (+2) + (-9) = -7$이에요.",
      },
    },
    {
      id: "reach-five",
      title: "빼서 오른쪽으로",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "−3에서 시작해 **빼기**로 **+5**에 도착하려고 해요. 빼는 수를 알맞게 정해 보세요.",
        widget: "NumberLineExplorer",
        params: { mode: "add", min: -10, max: 10, start: -3, change: 2, op: "-", lock: ["start", "op", "denominator"] },
        goal: (s) => {
          const j = jump(s);
          return !!j && j.start === -3 && j.op === "-" && j.result === 5;
        },
        hints: ["빼기로 오른쪽으로 가려면 빼는 수가 양수일까요, 음수일까요?", "−3에서 +5까지는 오른쪽으로 몇 칸인가요?"],
        explain: "−3에서 +5까지는 오른쪽으로 8칸이에요. 빼서 오른쪽으로 가려면 음수를 빼야 하니 $(-3) - (-8) = (-3) + (+8) = 5$예요.",
      },
    },
    {
      id: "take-four",
      title: "(+) 돌이 없는데 +4를 빼라고요?",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "판에는 (−) 돌 2개(값 −2)가 있어요. **(+) 돌 4개를 치워** $(-2) - (+4)$를 계산해 보세요. (돌을 따로 놓지 말고 0쌍만 놓을 수 있어요.)",
        widget: "SignedChipBoard",
        params: { pos: 0, neg: 2, lock: ["add", "cancel"] },
        goal: (s) => {
          const c = chips(s);
          return !!c && c.takenPos === 4 && c.takenNeg === 0 && c.addedPos === 0 && c.addedNeg === 0 && c.value === -6;
        },
        hints: ["치울 (+) 돌을 만들려면 무엇을 놓으면 될까요?", "0쌍을 4개 놓은 뒤 (+) 돌을 4개 치워요."],
        explain: "0쌍 4개를 놓아도 값은 −2예요. (+) 돌 4개를 치우면 (−) 돌 6개가 남아 $-6$이에요. $(-2) - (+4) = (-2) + (-4) = -6$과 같아요.",
      },
    },
    {
      id: "fractions",
      title: "유리수의 덧셈과 뺄셈",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$\\left(-\\frac{3}{4}\\right) + \\frac{5}{6} - \\left(-\\frac{1}{2}\\right)$을 계산해 보세요. (분수로 써도 돼요. 양수는 + 없이 써요.)",
        answer: 7 / 12,
        hints: ["뺄셈을 덧셈으로 바꾸면 $\\left(-\\frac{3}{4}\\right) + \\left(+\\frac{5}{6}\\right) + \\left(+\\frac{1}{2}\\right)$", "분모를 12로 통분해요."],
        explain: "$-\\frac{9}{12} + \\frac{10}{12} + \\frac{6}{12} = \\frac{-9 + 10 + 6}{12} = \\frac{7}{12}$이에요.",
      },
    },
    {
      id: "wrong-add",
      title: "잘못 계산한 수",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "어떤 수에서 $-5$를 **빼야** 할 것을 잘못하여 **더했더니** 2가 되었어요. 바르게 계산한 값은 얼마일까요? (양수는 + 없이 써요.)",
        answer: 12,
        hints: ["먼저 '어떤 수'를 찾아요. 어떤 수 + (−5) = 2", "어떤 수를 찾았으면 그 수에서 −5를 빼요."],
        explain: "어떤 수에 −5를 더해 2가 되었으니 어떤 수는 $2 - (-5) = 7$이에요. 바르게 계산하면 $7 - (-5) = 7 + 5 = 12$예요.",
      },
    },
  ],

  outro: [
    {
      scene: "park",
      actors: [{ who: "minseo", mood: "surprised" }, { who: "doyun", mood: "happy", pose: "point" }],
      prop: { item: "thermometer", label: "$5$ ℃" },
      lines: [
        { who: "minseo", text: "$-3$도에서 8도 오르면 5도! 수만 더하면 안 됐네." },
        { who: "doyun", text: "저녁엔 거기서 왼쪽으로 6칸, $-1$도야." },
      ],
    },
    {
      scene: "park",
      actors: [{ who: "junho", mood: "happy", pose: "cheer" }, { who: "harin", mood: "happy" }],
      lines: [{ who: "junho", text: "오르면 오른쪽, 내리면 왼쪽! 출발한 곳에서 세면 되네." }],
    },
  ],
  summary: {
    picture: { anim: "M1IntSubtractUndo" },
    line: "양수를 더하면 오른쪽, 음수를 더하면 왼쪽으로 가요. 빼기는 부호를 바꿔 더해요.",
  },
};

export default lesson;
