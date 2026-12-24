/**
 * 소인수분해(중1). 레슨 내내 쓰는 그림: 수를 쪼개 내려가는 나무, 끝에 남는 **주황 동그라미 잎** = 더는 쪼갤 수 없는 소수 벽돌.
 * 같은 잎이 여러 개면 거듭제곱으로 묶고, 나눗셈 사다리(M1PrimeDivisionLadder)는 같은 잎을 세로로 모은 것,
 * 약수 표는 "보라 줄(2를 몇 개 쓸까) × 파란 칸(3을 몇 개 쓸까)"로 잎을 골라 담는 그림이다.
 */
import type { Lesson } from "@/content/types";
import type { FactorTreeBuilderState } from "@/widgets/FactorTreeBuilder";
import type { PrimePowerDivisorTableState } from "@/widgets/PrimePowerDivisorTable";

const tree = (s: unknown): FactorTreeBuilderState | null =>
  s && typeof s === "object" && "leaves" in s && "done" in s ? (s as FactorTreeBuilderState) : null;
const table = (s: unknown): PrimePowerDivisorTableState | null =>
  s && typeof s === "object" && "count" in s && "a" in s ? (s as PrimePowerDivisorTableState) : null;

const lesson: Lesson = {
  conceptId: "m1-prime-factorization",

  hook: {
    title: "더는 쪼갤 수 없을 때까지",
    comic: [
      {
        scene: "classroom",
        narration: "72를 쪼개는 시간",
        actors: [{ who: "minseo", mood: "neutral", pose: "point" }, { who: "junho", mood: "happy", pose: "cheer" }],
        prop: { item: "paper", label: "$72$" },
        lines: [
          { who: "minseo", text: "난 $8 \\times 9$부터 차근차근 쪼갤게." },
          { who: "junho", text: "난 $2 \\times 36$! 누가 먼저 끝내나 보자." },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "harin", mood: "thinking" }, { who: "doyun", mood: "thinking", pose: "think" }],
        prop: { item: "box", label: "레고 블록" },
        lines: [
          { who: "harin", text: "시작이 이렇게 다르니까 끝에 남는 수도 다르겠지?" },
          { who: "doyun", text: "음… 레고 성은 어디부터 뜯어도…?" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "minseo", mood: "thinking", pose: "think" }, { who: "junho", mood: "neutral" }],
        lines: [{ who: "minseo", text: "끝까지 쪼개면 나랑 준호한테 남는 수가 정말 다를까?" }],
      },
    ],
    md: "아래 나무에서 72를 끝까지 쪼갠 뒤, 첫 갈래를 바꿔 한 번 더 쪼개 보세요.",
    widget: { widget: "FactorTreeBuilder", params: { n: 72 } },
  },

  steps: [
    {
      id: "tree",
      title: "가지를 쳐서 쪼개기",
      blocks: [
        {
          type: "text",
          md: "60을 두 수의 곱으로 쪼개고, 쪼갠 수가 합성수이면 또 쪼개요. 잎이 모두 **소수**(주황 동그라미)가 되면 멈춰요.",
        },
        {
          type: "widget",
          widget: "FactorTreeBuilder",
          params: { n: 60, lock: ["n"] },
          caption: "잎이 모두 소수가 되면 60은 어떤 곱으로 나타나나요?",
        },
        {
          type: "text",
          md: "어떤 자연수의 약수 가운데 **소수인 것**을 그 수의 **소인수**라고 해요. 60의 소인수는 2, 3, 5예요. 그리고 자연수를 소인수만의 곱으로 나타내는 것을 **소인수분해**라고 해요.",
        },
        { type: "math", tex: "60 = 2 \\times 2 \\times 3 \\times 5" },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "다음 가운데 30을 **소인수분해**한 것은 어느 것일까요?",
            choices: ["$30 = 5 \\times 6$", "$30 = 2 \\times 15$", "$30 = 2 \\times 3 \\times 5$", "$30 = 1 \\times 2 \\times 3 \\times 5$"],
            answer: 2,
            hints: ["곱하는 수가 **모두 소수**여야 해요.", "6과 15는 소수인가요? 1은 소수인가요?"],
            explain: "6과 15는 합성수라서 더 쪼개야 해요. 1은 소수가 아니라서 넣지 않아요. 소수만의 곱 $2 \\times 3 \\times 5$가 소인수분해예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "1보다 큰 자연수는 모두 **소수들의 곱**으로 나타낼 수 있어요. 소수는 수를 만드는 벽돌이에요.",
        },
      ],
    },
    {
      id: "powers",
      title: "거듭제곱으로 짧게 쓰기",
      blocks: [
        {
          type: "text",
          md: "72를 끝까지 쪼개 보세요. 주황 잎 가운데 **2는 몇 개**, **3은 몇 개**인가요?",
        },
        {
          type: "widget",
          widget: "FactorTreeBuilder",
          params: { n: 72, lock: ["n"] },
          caption: "다 쪼개면 아래 값 표시줄에 같은 잎끼리 묶은 짧은 식이 나와요.",
        },
        {
          type: "text",
          md: `주황 잎은 2가 3개, 3이 2개예요. $2 \\times 2 \\times 2 \\times 3 \\times 3$은 길어서, 같은 잎을 **몇 개 곱했는지** 오른쪽 위에 작게 적어요. 이것을 **거듭제곱**이라고 해요.

$2^{3}$에서 곱한 잎 2를 **밑**, 곱한 횟수 3을 **지수**라고 해요. '2의 세제곱'이라고 읽어요.`,
        },
        { type: "math", tex: "72 = \\underbrace{2 \\times 2 \\times 2}_{2^{3}} \\times \\underbrace{3 \\times 3}_{3^{2}}" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$3^{4}$의 값을 구해 보세요.",
            answer: 81,
            hints: ["3을 몇 번 곱하라는 뜻일까요?", "$3 \\times 3 \\times 3 \\times 3$을 차례로 계산해요."],
            explain: "$3^{4} = 3 \\times 3 \\times 3 \\times 3 = 9 \\times 9 = 81$이에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "$2^{3}$은 $2 \\times 3 = 6$이 아니라 $2 \\times 2 \\times 2 = 8$이에요. 지수는 '곱하는 수'가 아니라 '**곱하는 횟수**'예요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "소인수분해한 결과는 보통 **작은 소인수부터**, 같은 소인수는 **거듭제곱**으로 써요. 예: $60 = 2^{2} \\times 3 \\times 5$",
        },
      ],
    },
    {
      id: "unique",
      title: "어떻게 쪼개도 결과는 하나",
      blocks: [
        {
          type: "text",
          md: "72를 **첫 갈래를 다르게** 해서 여러 번 쪼개 보세요. 8 × 9, 2 × 36, 4 × 18, 6 × 12… 나무 모양은 달라지는데, 잎은 어떤가요?",
        },
        {
          type: "widget",
          widget: "FactorTreeBuilder",
          params: { n: 72, lock: ["n"] },
          caption: "한 나무를 끝낸 뒤 ‘처음부터’를 누르고 다른 첫 갈래로 다시 해 보세요.",
        },
        {
          type: "anim",
          anim: "M1FactorTreeLeaves",
          caption: "두 나무의 모양과 바구니에 모인 잎을 견주어 보세요.",
        },
        {
          type: "check",
          // 그림 바로 뒤의 새 문제(옛 문제는 아래 글 뒤 제자리에 그대로)
          key: "unique.see",
          question: {
            kind: "numeric",
            prompt: "이번에는 60을 $6 \\times 10$으로 시작해 끝까지 쪼개요. 바구니에 담기는 잎은 모두 몇 개일까요?",
            answer: 4,
            unit: "개",
            hints: ["6과 10을 각각 더 쪼개 보세요.", "$6 = 2 \\times 3$, $10 = 2 \\times 5$예요. 더 쪼갤 수 없는 수가 잎이에요."],
            explain: "$60 = 6 \\times 10 = 2 \\times 3 \\times 2 \\times 5$라서 잎은 2, 2, 3, 5로 4개예요. $2 \\times 30$으로 시작해도 같은 잎 4개가 남아요.",
          },
        },
        {
          type: "text",
          md: "다 끝낸 나무마다 주황 잎을 작은 수부터 늘어놓아 보세요. $8 \\times 9$로 시작해도, $2 \\times 36$으로 시작해도 잎은 늘 **2, 2, 2, 3, 3**이에요. 나무 모양은 달라도 바구니에 담기는 벽돌은 똑같아요.",
        },
        {
          type: "check",
          // 그림 뒤 새 문제가 앞에 들어가 자리가 밀렸다. 기록 키는 옛 자리 그대로
          key: "unique.3",
          question: {
            kind: "choice",
            prompt: "민호는 84를 $4 \\times 21$로, 지아는 $2 \\times 42$로 쪼개기 시작했어요. 둘 다 끝까지 쪼갰을 때 결과는 어떨까요?",
            choices: ["민호가 소인수를 더 많이 얻어요", "지아가 소인수를 더 많이 얻어요", "곱하는 순서만 다를 뿐 똑같아요", "알 수 없어요"],
            answer: 2,
            hints: ["두 사람의 나무를 끝까지 그려 보세요.", "$4 \\times 21 = 2 \\times 2 \\times 3 \\times 7$, $2 \\times 42 = 2 \\times 2 \\times 21 = \\cdots$"],
            explain: "두 사람 모두 $84 = 2^{2} \\times 3 \\times 7$에 닿아요. 소인수분해한 결과는 곱하는 순서를 생각하지 않으면 **오직 한 가지**예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "1보다 큰 자연수를 소인수분해하는 방법은 곱하는 순서를 생각하지 않으면 **오직 한 가지**예요. 그래서 소인수분해는 수마다 하나뿐인 '주민 번호' 같아요.",
        },
      ],
    },
    {
      id: "ladder",
      title: "나눗셈 사다리로 쪼개기",
      blocks: [
        {
          type: "text",
          md: "나무를 매번 **가장 작은 소수 × 나머지**로만 쪼개면, 한쪽으로 쭉 기운 나무가 돼요. 이 나무를 세로로 세워 적은 것이 **나눗셈 사다리**예요. 72를 나누어떨어지게 하는 소수를 눌러 한 칸씩 내려가 보세요.",
        },
        {
          type: "widget",
          widget: "M1PrimeDivisionLadder",
          params: { n: 72, lock: ["n"] },
          caption: "왼쪽 주황 동그라미에 모인 소수와 맨 아래 몫을 보세요. 나무의 잎과 같은가요?",
        },
        {
          type: "text",
          md: "몫이 소수가 되면 멈춰요. 왼쪽에 모인 소수(2, 2, 2, 3)와 맨 아래 몫(3)이 곧 나무의 주황 잎이에요. 모두 곱하면 처음 수가 돼요.",
        },
        { type: "math", tex: "\\begin{array}{r} \\begin{array}{r|r} 2 & 72 \\\\ \\hline 2 & 36 \\\\ \\hline 2 & 18 \\\\ \\hline 3 & 9 \\\\ \\hline \\end{array} \\\\ 3\\hspace{0.4em} \\end{array} \\quad 72 = 2^{3} \\times 3^{2}" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "90을 나눗셈 사다리로 소인수분해하면 왼쪽에 소수가 몇 개 모이고, 맨 아래에 몫이 하나 남아요. 그 **맨 아래 몫**은 얼마일까요? (작은 소수부터 나누어요)",
            answer: 5,
            hints: ["90 ÷ 2부터 시작해요. 몫이 45예요.", "45 ÷ 3 = 15, 15 ÷ 3 = 5. 5는 더 나눌 수 있나요?"],
            explain: "$90 \\div 2 = 45$, $45 \\div 3 = 15$, $15 \\div 3 = 5$에서 몫 5가 소수라서 멈춰요. 왼쪽에 2, 3, 3이 모이고 맨 아래가 5라서 $90 = 2 \\times 3^{2} \\times 5$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "**나눗셈 사다리** = 나누어떨어지는 소수로 몫이 소수가 될 때까지 나누기. 왼쪽의 소수들과 마지막 몫을 모두 곱한 것이 소인수분해예요. 나무를 한쪽으로만 기울여 그린 것과 같아요.",
        },
      ],
    },
    {
      id: "divisors",
      title: "소인수분해로 약수 찾기",
      blocks: [
        {
          type: "widget",
          widget: "PrimePowerDivisorTable",
          params: { p: 2, q: 3, a: 2, b: 1 },
          caption: "12의 약수 표예요. 2의 지수를 하나 늘리면 줄이 몇 개 늘어나나요? 약수는 몇 개가 되나요?",
        },
        {
          type: "text",
          md: "$12 = 2 \\times 2 \\times 3$의 약수는 주황 잎 가운데 몇 개를 골라 곱한 수예요. **보라 줄**은 2를 몇 개 쓸지(0개면 1, 1개면 2, 2개면 $2^{2}$), **파란 칸**은 3을 몇 개 쓸지(0개면 1, 1개면 3) 정해요. 줄과 칸이 만나는 곳마다 약수가 하나씩 생겨요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$72 = 2^{3} \\times 3^{2}$의 약수는 모두 몇 개일까요?",
            answer: 12,
            unit: "개",
            hints: ["표의 줄은 1, 2, $2^{2}$, $2^{3}$으로 몇 줄인가요?", "약수의 개수는 (줄 수) × (칸 수)예요."],
            explain: "줄은 1, 2, $2^{2}$, $2^{3}$의 4줄, 칸은 1, 3, $3^{2}$의 3칸이라 약수는 $(3+1) \\times (2+1) = 12$개예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "약수의 개수 = (각 소인수의 **지수 + 1**)을 모두 곱한 것. 예: $72 = 2^{3} \\times 3^{2}$이면 $(3 + 1) \\times (2 + 1) = 12$개예요.",
        },
      ],
    },
    {
      id: "squares",
      title: "제곱수 알아보기",
      blocks: [
        {
          type: "widget",
          widget: "PrimePowerDivisorTable",
          params: { p: 2, q: 3, a: 2, b: 2, squares: true, lock: ["squares"] },
          caption: "지수를 바꾸며 ‘제곱수예요’가 나오는 때를 찾아보세요. 그때 지수는 홀수인가요, 짝수인가요?",
        },
        {
          type: "text",
          md: "4 = 2 × 2, 9 = 3 × 3, 36 = 6 × 6처럼 같은 자연수를 두 번 곱한 수를 **제곱수**라고 해요. $36 = 2^{2} \\times 3^{2}$의 주황 잎 2, 2, 3, 3은 (2, 3)과 (2, 3) **똑같은 두 묶음**으로 나눌 수 있어요. 표에 칠해진 칸은 제곱수인 약수예요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "18에 가장 작은 자연수를 곱해 제곱수를 만들려고 해요. 곱해야 하는 수는 무엇일까요?",
            answer: 2,
            hints: ["18을 소인수분해해 보세요.", "$18 = 2 \\times 3^{2}$에서 지수가 홀수인 소인수는 무엇인가요?"],
            explain: "$18 = 2 \\times 3^{2}$에서 2의 지수가 1(홀수)이에요. 2를 한 번 더 곱하면 $2^{2} \\times 3^{2} = 36 = 6^{2}$으로 제곱수가 돼요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "소인수분해했을 때 **모든 소인수의 지수가 짝수**이면 제곱수예요. 지수를 반씩 나누어 두 묶음으로 똑같이 나눌 수 있기 때문이에요. 예: $2^{2} \\times 3^{2} = (2 \\times 3) \\times (2 \\times 3)$",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-same-leaves",
      question: "왜 어떻게 쪼개도 결과가 똑같아요?",
      answer: [
        {
          type: "text",
          md: `소수는 더 쪼갤 수 없는 벽돌이에요. 그리고 소수에는 특별한 성질이 있어요. **어떤 곱이 소수로 나누어떨어지면, 곱한 수 가운데 적어도 하나가 그 소수로 나누어떨어져요.**

예를 들어 $84 = 4 \\times 21$이 7로 나누어떨어지니 4나 21 가운데 하나(21)에 7이 들어 있어요. 그래서 어느 갈래로 쪼개든 7은 반드시 어딘가의 잎으로 나와요. 다른 소인수도 마찬가지라서 잎이 달라질 수 없어요.`,
        },
        {
          type: "callout",
          tone: "history",
          md: "이 성질을 꼼꼼히 증명하는 일은 고등학교 이후에 해요. 소인수분해가 한 가지뿐이라는 사실은 '산술의 기본 정리'라고 불릴 만큼 중요하게 여겨져요.",
        },
      ],
      children: [
        {
          id: "why-prime-property",
          question: "합성수로 나누어떨어질 때는 그 성질이 안 돼요?",
          answer: [
            {
              type: "text",
              md: "안 될 때가 있어요. $2 \\times 3 = 6$은 6으로 나누어떨어지지만, 2도 3도 6으로 나누어떨어지지 않아요. 6이 $2 \\times 3$으로 **쪼개져서** 두 수에 나뉘어 들어갔기 때문이에요. 더 쪼갤 수 없는 소수는 이렇게 나뉠 수가 없어요.",
            },
          ],
          leadsTo: "m1-prime-composite",
        },
      ],
    },
    {
      id: "why-powers",
      question: "왜 거듭제곱으로 써요?",
      answer: [
        {
          type: "text",
          md: "짧고, 한눈에 보여서예요. $1024 = 2 \\times 2 \\times 2 \\times 2 \\times 2 \\times 2 \\times 2 \\times 2 \\times 2 \\times 2$를 $2^{10}$으로 쓰면 '2를 10번 곱했다'가 바로 보여요. 약수의 개수나 제곱수인지도 지수만 보고 알 수 있어요.",
        },
      ],
      children: [
        {
          id: "why-power-vs-product",
          question: "2³이랑 2 × 3은 뭐가 달라요?",
          answer: [
            {
              type: "text",
              md: "$2 \\times 3$은 '2를 3번 **더한** 것'($2 + 2 + 2 = 6$)이고, $2^{3}$은 '2를 3번 **곱한** 것'($2 \\times 2 \\times 2 = 8$)이에요. 곱셈이 덧셈을 되풀이한 것이듯, 거듭제곱은 곱셈을 되풀이한 거예요.",
            },
          ],
          children: [
            {
              id: "why-exponent-one",
              question: "지수가 1이면 어떻게 써요?",
              answer: [
                {
                  type: "text",
                  md: "$5^{1} = 5$예요. 한 번만 곱했다는 뜻이라 보통 지수 1은 생략하고 그냥 5라고 써요. 그래서 $60 = 2^{2} \\times 3 \\times 5$에서 3과 5의 지수는 1이에요.",
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: "why-divisor-count",
      question: "약수의 개수는 왜 (지수 + 1)끼리 곱해요?",
      answer: [
        {
          type: "text",
          md: `$72 = 2^{3} \\times 3^{2}$의 약수는 2를 몇 개 쓸지, 3을 몇 개 쓸지 정하면 하나 만들어져요.

- 2는 0개, 1개, 2개, 3개 → 4가지 (지수 3 + 1)
- 3은 0개, 1개, 2개 → 3가지 (지수 2 + 1)

두 가지 선택을 짝지으니 $4 \\times 3 = 12$가지예요. 약수 표의 줄 수와 칸 수가 바로 이것이에요.`,
        },
        { type: "widget", widget: "PrimePowerDivisorTable", params: { p: 2, q: 3, a: 3, b: 2 }, caption: "표의 줄과 칸을 세어 보세요." },
      ],
      children: [
        {
          id: "why-plus-one",
          question: "왜 1을 더해요? 지수만큼이 아니고요?",
          answer: [
            {
              type: "text",
              md: "2를 **하나도 쓰지 않는** 경우도 있어서예요. 그때는 표의 첫 줄인 1이에요. 0개, 1개, 2개, 3개처럼 0부터 세니까 지수보다 하나 많아요. 1과 자기 자신도 약수인 것을 떠올려 보세요.",
            },
          ],
          leadsTo: "e6-divisors-multiples",
        },
      ],
    },
    {
      id: "why-use",
      question: "소인수분해는 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "다음 개념인 **최대공약수와 최소공배수**를 구할 때 바로 써요. 두 수를 벽돌까지 쪼개 놓으면 같은 벽돌과 다른 벽돌이 한눈에 보이거든요.",
        },
        {
          type: "callout",
          tone: "story",
          title: "암호와 소인수분해",
          md: "큰 소수 두 개를 곱하는 것은 컴퓨터에게 쉬워요. 그런데 수백 자리나 되는 곱을 보고 거꾸로 두 소수를 찾아내는 것은 아주아주 오래 걸려요. 인터넷에서 쓰는 암호 가운데에는 이 '거꾸로 하기 어려움'을 이용하는 것이 있어요.",
        },
      ],
      children: [
        {
          id: "why-hard-backwards",
          question: "곱하기는 쉬운데 왜 쪼개기는 어려워요?",
          answer: [
            {
              type: "text",
              md: "곱하기는 정해진 순서대로 계산하면 끝나요. 하지만 쪼개기는 '어느 소수로 나누어떨어질까?'를 하나하나 시험해 봐야 해요. 수가 커지면 시험해 볼 소수가 엄청나게 많아져요. 손으로 391을 쪼개 보세요. ($391 = 17 \\times 23$)",
            },
          ],
          leadsTo: "m1-prime-composite",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "factor-48",
      title: "48의 소인수분해",
      level: 1,
      question: {
        kind: "choice",
        prompt: "48을 소인수분해한 것으로 옳은 것은 어느 것일까요?",
        choices: ["$2^{3} \\times 6$", "$4^{2} \\times 3$", "$2^{4} \\times 3$", "$2 \\times 24$"],
        answer: 2,
        hints: ["밑이 모두 **소수**인지 확인해요.", "$48 = 2 \\times 24 = 2 \\times 2 \\times 12 = \\cdots$"],
        explain: "$48 = 2 \\times 2 \\times 2 \\times 2 \\times 3 = 2^{4} \\times 3$이에요. 6, 4, 24는 소수가 아니라서 다른 보기는 소인수분해가 아니에요(값은 모두 48이지만요).",
      },
    },
    {
      id: "prime-factors-84",
      title: "소인수의 합",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "84의 **소인수**를 모두 더하면 얼마일까요?",
        answer: 12,
        hints: ["먼저 84를 소인수분해해요.", "소인수는 '약수 가운데 소수'예요. 같은 소인수는 한 번만 세요."],
        explain: "$84 = 2^{2} \\times 3 \\times 7$이라 소인수는 2, 3, 7이에요. $2 + 3 + 7 = 12$예요. 2를 두 번 더하지 않도록 조심해요.",
      },
    },
    {
      id: "tree-360",
      title: "2로 시작하지 않는 나무",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "360을 끝까지 소인수분해해 보세요. 단, **첫 갈래에는 2가 들어가지 않게** 쪼개요.",
        widget: "FactorTreeBuilder",
        params: { n: 360, lock: ["n"] },
        goal: (s) => {
          const t = tree(s);
          return !!t && t.n === 360 && t.done && !!t.firstSplit && !t.firstSplit.includes(2);
        },
        hints: ["360을 3 × 120이나 10 × 36처럼 쪼갤 수도 있어요.", "첫 갈래를 잘못 골랐다면 뿌리(360)를 눌러 ‘거두기’를 하세요."],
        explain: "어떻게 시작하든 $360 = 2^{3} \\times 3^{2} \\times 5$에 닿아요. 예를 들어 $360 = 10 \\times 36 = (2 \\times 5) \\times (6 \\times 6) = (2 \\times 5) \\times (2 \\times 3) \\times (2 \\times 3)$이에요.",
      },
    },
    {
      id: "divisors-200",
      title: "200의 약수",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "200의 약수는 모두 몇 개일까요?",
        answer: 12,
        unit: "개",
        hints: ["$200 = 2^{?} \\times 5^{?}$", "약수의 개수는 (지수 + 1)끼리 곱해요."],
        explain: "$200 = 2^{3} \\times 5^{2}$이라 약수는 $(3+1) \\times (2+1) = 12$개예요.",
      },
    },
    {
      id: "twelve-divisors",
      title: "약수가 12개인 수",
      level: 3,
      question: {
        kind: "puzzle",
        prompt: "$2^{\\square} \\times 3^{\\square}$ 꼴의 수 가운데 **약수가 12개**이고 **100 이하**인 수를 만들어 보세요.",
        widget: "PrimePowerDivisorTable",
        params: { p: 2, q: 3, a: 2, b: 1, maxExp: 5, lock: ["squares"] },
        goal: (s) => {
          const t = table(s);
          return !!t && t.count === 12 && t.n <= 100;
        },
        hints: ["(2의 지수 + 1) × (3의 지수 + 1) = 12가 되는 짝을 모두 찾아요.", "짝마다 실제 값을 계산해 100과 견주어 보세요. 3의 지수가 크면 수가 빨리 커져요."],
        explain:
          "(2의 지수 + 1) × (3의 지수 + 1) = 12가 되는 지수의 짝(2의 지수, 3의 지수)은 (1, 5), (2, 3), (3, 2), (5, 1)이에요. $2 \\times 3^{5} = 486$, $2^{2} \\times 3^{3} = 108$은 100을 넘고, $2^{3} \\times 3^{2} = 72$와 $2^{5} \\times 3 = 96$이 답이에요.",
      },
    },
    {
      id: "square-180",
      title: "제곱수 만들기",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "180에 가장 작은 자연수를 곱해 어떤 자연수의 제곱이 되게 하려고 해요. 곱해야 하는 수는 무엇일까요?",
        answer: 5,
        hints: ["180을 소인수분해해요.", "지수가 홀수인 소인수를 찾아 지수를 짝수로 만들어요."],
        explain: "$180 = 2^{2} \\times 3^{2} \\times 5$에서 5의 지수만 홀수예요. 5를 곱하면 $2^{2} \\times 3^{2} \\times 5^{2} = 900 = 30^{2}$이에요.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [{ who: "harin", mood: "surprised" }, { who: "doyun", mood: "happy", pose: "point" }],
      prop: { item: "paper", label: "2, 2, 2, 3, 3" },
      lines: [
        { who: "harin", text: "시작이 달라도 남는 수는 똑같네! 다를 줄 알았어." },
        { who: "doyun", text: "레고처럼 뜯는 순서만 달랐던 거야." },
      ],
    },
    {
      scene: "classroom",
      actors: [{ who: "minseo", mood: "happy" }, { who: "junho", mood: "proud", pose: "point" }],
      lines: [
        { who: "minseo", text: "$72 = 2^{3} \\times 3^{2}$, 소인수분해는 하나뿐이야." },
        { who: "junho", text: "그럼 남은 승부는 누가 빨리 쪼갰나네!" },
      ],
    },
  ],
  summary: {
    picture: { anim: "M1FactorTreeLeaves" },
    line: "소수만 남을 때까지 쪼개면 소인수분해예요. 어떻게 쪼개도 결과는 하나예요.",
  },
};

export default lesson;
