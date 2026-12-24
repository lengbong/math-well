/**
 * 정수와 유리수의 곱셈과 나눗셈(중1). "음수를 곱하면 방향이 뒤집힌다"를 수직선과 규칙 표로 만지고,
 * 나눗셈은 곱셈을 거꾸로 하는 것으로, 유리수의 나눗셈은 역수의 곱셈으로 바꾼다.
 * 한 가지 그림을 끝까지 쓴다: 음수를 곱할 때마다 방향 화살표가 한 번 뒤집힌다(양수 주황 →, 음수 파랑 ←).
 * 둘 곱은 SignedProductFlip(수직선), 여럿 곱·거듭제곱·역수 짝은 M1IntFlipChain(카드 사슬)로 본다.
 * 도입의 수조 이야기(1분에 −2 cm, 3분 전은 −3분)는 움직이는 그림 M1IntTankRewind로 영상처럼 거꾸로 돌려 본다.
 */
import type { Lesson } from "@/content/types";
import type { SignedProductFlipState } from "@/widgets/SignedProductFlip";

const prod = (s: unknown): SignedProductFlipState | null =>
  s && typeof s === "object" && "product" in s && "x" in s && "n" in s ? (s as SignedProductFlipState) : null;

const lesson: Lesson = {
  conceptId: "m1-integer-mul-div",

  hook: {
    title: "물이 빠지는 수조, 영상을 거꾸로 돌리면",
    comic: [
      {
        scene: "lab",
        narration: "과학실의 물 빠지는 수조",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "minseo", mood: "neutral" }],
        prop: { item: "clock", label: "1분마다 $-2$ cm" },
        lines: [
          { who: "doyun", text: "물 높이가 1분에 2 cm씩 낮아져. 곧 1분마다 $-2$ cm야." },
          { who: "minseo", text: "시간은 뒤를 +, 전을\u00a0−로 하자. 3분 뒤는 $(-2) \\times 3$, 곧 $-6$이야." },
        ],
      },
      {
        scene: "lab",
        actors: [{ who: "junho", mood: "neutral", pose: "point" }, { who: "doyun", mood: "neutral", pose: "think" }],
        lines: [
          { who: "junho", text: "3분 전도 $-6$이야. 음수끼리 곱해도 음수겠지." },
          { who: "doyun", text: "물이 빠지는 중이면 3분 전엔 더 높았을 텐데?" },
        ],
      },
      {
        scene: "lab",
        actors: [{ who: "minseo", mood: "thinking", pose: "think" }],
        lines: [{ who: "minseo", text: "3분 전은 $(-2) \\times (-3)$이야. 값은 얼마가 되어야 할까?" }],
      },
    ],
    md: "아래에서 곱하는 수를 3, 2, 1, 0으로 줄여 가며 곱이 어떻게 바뀌는지 보세요. 표의 물음표 칸은 먼저 짐작한 뒤에 열어 봐요.",
    widget: { widget: "SignedProductFlip", params: { x: -2, n: 3 } },
  },

  steps: [
    {
      id: "times-positive",
      title: "음수를 여러 번 더하기",
      blocks: [
        {
          type: "widget",
          widget: "SignedProductFlip",
          params: { x: -2, n: 3, nMin: 0, table: false },
          caption: "지금은 (−2) × 3, 곧 왼쪽으로 2칸씩 3번 뛰기예요. 곱하는 수를 0, 1, 2, 3으로, 곱해지는 수도 바꿔 보세요. 음수에 양수를 곱하면 곱은 늘 어느 쪽에 있나요?",
        },
        {
          type: "text",
          md: "$(-2) \\times 3$은 −2를 3번 더한 것, 곧 **왼쪽으로 2칸씩 3번** 뛴 것이에요. 곱하는 수(몇 번)가 양수이면 뛰는 방향은 곱해지는 수의 방향 그대로예요.",
        },
        { type: "math", tex: "(-2) \\times 3 = (-2) + (-2) + (-2) = -6" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$(-4) \\times 3$을 계산해 보세요. (음수는 앞에 - 를 붙여 써요.)",
            answer: -12,
            hints: ["−4를 3번 더해요."],
            explain: "$(-4) + (-4) + (-4) = -12$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "(음수) × (양수)는 음수를 여러 번 더한 것이라 **음수**예요. 곱의 절댓값은 두 수의 절댓값의 곱이에요.",
        },
      ],
    },
    {
      id: "times-negative",
      title: "음수를 곱하면 뒤집혀요",
      blocks: [
        {
          type: "widget",
          widget: "SignedProductFlip",
          params: { x: 2, n: 3, lock: ["x"] },
          caption: "2 × (−3)은 ‘−3번 뛰기’라서 바로는 알 수 없어요. 표에서 곱하는 수를 3, 2, 1, 0으로 줄여 보세요. 곱은 얼마씩 바뀌나요? 다음 줄을 짐작한 뒤 −1, −2로 내려 보세요.",
        },
        {
          type: "text",
          md: "'$-3$번 더한다'는 말은 이상하죠. 그래서 규칙 표에 기대요. 곱하는 수가 1씩 줄 때 곱이 어떻게 바뀌는지 보면 0 아래 줄도 짐작할 수 있어요.",
        },
        {
          type: "text",
          md: "곱하는 수가 1씩 줄면 곱은 2씩 줄어요. 이 규칙이 0 아래로도 이어지려면 $2 \\times (-1) = -2$, $2 \\times (-3) = -6$이어야 해요. 수직선에서는 2를 3번 뛴 다음 **0을 기준으로 뒤집은** 자리예요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$3 \\times (-4)$를 계산해 보세요.",
            answer: -12,
            hints: ["먼저 $3 \\times 4$를 하고, 음수를 곱했으니 방향을 뒤집어요."],
            explain: "$3 \\times 4 = 12$를 뒤집으면 $-12$예요. 그래서 $3 \\times (-4) = -12$이고, $(-4) \\times 3$과 같아요(교환법칙).",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "**음수를 곱하면 방향이 반대로 뒤집혀요.** $(-1)$을 곱하는 것은 0을 기준으로 맞은편으로 옮기는 것이에요.",
        },
      ],
    },
    {
      id: "neg-times-neg",
      title: "음수 × 음수",
      blocks: [
        {
          type: "widget",
          widget: "SignedProductFlip",
          params: { x: -2, n: 3, lock: ["x"] },
          caption: "이제 도입의 질문이에요. 곱해지는 수는 −2예요. 곱하는 수를 3, 2, 1, 0으로 줄이며 규칙을 찾고, 물음표 칸을 먼저 짐작한 뒤 −1, −2, −3으로 내려 확인해 보세요.",
        },
        {
          type: "text",
          md: "곱하는 수가 1씩 줄 때마다 곱은 2씩 **커져요**($-6, -4, -2, 0$). 수직선에서는 회색 점(−2를 3번 뛴 곳)이 0을 기준으로 **뒤집혀** 맞은편으로 가요. 음수 × 음수에서는 이미 왼쪽을 향하던 화살표가 한 번 더 뒤집히는 거예요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$(-2) \\times (-3)$의 값은 어느 것일까요?",
            choices: ["$-6$", "$-5$", "$5$", "$6$"],
            answer: 3,
            hints: ["규칙 표에서 곱하는 수가 1 줄 때마다 곱은 2씩 **커져요**.", "$(-2) \\times 0 = 0$에서 세 줄 더 내려가요."],
            explain:
              "$(-2) \\times 0 = 0$에서 곱하는 수가 1씩 줄 때마다 곱이 2씩 커지니 $2, 4, 6$이에요. 수직선으로는 −2를 3번 뛴 $-6$을 뒤집은 $+6$이에요. 도입의 수조도 3분 전에는 지금보다 6 cm 높았어요.",
          },
        },
        {
          type: "anim",
          anim: "M1IntTankRewind",
          caption: "도입의 수조를 영상처럼 앞으로, 또 거꾸로 돌려 보세요. 3분 전의 물 높이는 지금과 어떻게 다른가요?",
        },
        {
          type: "check",
          key: "neg-times-neg.see",
          question: {
            kind: "numeric",
            prompt: "다른 수조는 물이 1분에 3 cm씩 낮아져요. 지금 높이를 0으로 하면 5분 전의 물 높이는 $(-3) \\times (-5)$ cm예요. 값을 구해 보세요. (양수는 + 없이 써요.)",
            answer: 15,
            hints: ["5분 전에는 지금보다 높았을까요, 낮았을까요?", "1분 거슬러 갈 때마다 3 cm씩 높아져요."],
            explain: "거슬러 갈수록 물이 차올라요. $(-3) \\times (-5) = +15$라서 5분 전에는 지금보다 15 cm 높았어요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "곱셈의 부호 규칙",
          md: `- **부호가 같은** 두 수의 곱: 절댓값의 곱에 **+**
- **부호가 다른** 두 수의 곱: 절댓값의 곱에 **−**
- 어떤 수와 0의 곱은 0`,
        },
        {
          type: "callout",
          tone: "history",
          md: "7세기 인도의 수학자 **브라마굽타**는 '빚과 빚의 곱은 재산'이라고 썼어요. 그래도 음수는 오랫동안 받아들여지기 어려웠어요. 16세기 유럽에는 음수를 '터무니없는 수'라고 부른 수학자도 있었어요.",
        },
      ],
    },
    {
      id: "many-factors",
      title: "여러 수의 곱과 계산 법칙",
      blocks: [
        {
          type: "widget",
          widget: "M1IntFlipChain",
          params: { factors: [-1, 2, 3, 4] },
          caption: "‘± 부호’ 버튼으로 카드의 부호를 바꿔 보세요. 파란(음수) 카드를 지날 때마다 화살표는 어떻게 되나요? 음수 카드가 2개, 3개일 때 곱의 부호는요?",
        },
        {
          type: "text",
          md: "화살표는 **→(주황)로 출발해서 음수 카드를 지날 때마다 한 번씩 뒤집혀요.** 두 번 뒤집으면 제자리, 세 번 뒤집으면 반대예요. 그래서 곱의 부호는 음수 카드가 몇 개인지만 세면 정해져요.",
        },
        {
          type: "text",
          md: "카드의 순서를 바꾸거나 어느 둘을 먼저 곱해도 곱은 같아요. 곱셈에서도 **교환법칙** $a \\times b = b \\times a$와 **결합법칙** $(a \\times b) \\times c = a \\times (b \\times c)$가 성립해요. 그래서 여러 수의 곱은 부호를 먼저 정하고 절댓값끼리 곱하면 돼요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$(-1) \\times (-2) \\times (-3) \\times (+4)$를 계산해 보세요.",
            answer: -24,
            hints: ["음수는 몇 개인가요?", "음수가 홀수 개이면 부호는 −예요. 절댓값의 곱은 $1 \\times 2 \\times 3 \\times 4$"],
            explain: "음수가 3개(홀수)라 부호는 −, 절댓값의 곱은 24이니 $-24$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "여러 수를 곱할 때 **음수가 짝수 개이면 +, 홀수 개이면 −**예요. 또 **분배법칙** $a \\times (b + c) = a \\times b + a \\times c$도 성립해요. 예: $(-7) \\times 99 = (-7) \\times (100 - 1) = -700 + 7 = -693$",
        },
        {
          type: "widget",
          widget: "M1IntFlipChain",
          params: { factors: [-2], repeat: { min: 1, max: 6 }, count: 2 },
          caption: "같은 수를 거듭 곱하는 거듭제곱도 사슬이에요. (−2)를 몇 번 곱할지 바꿔 보세요. 부호는 어떻게 번갈아 바뀌나요? ‘± 부호’로 −2와 +2를 바꿔 보세요.",
        },
        {
          type: "callout",
          tone: "warn",
          md: "$(-2)^{2}$과 $-2^{2}$은 달라요. $(-2)^{2} = (-2) \\times (-2) = 4$이지만, $-2^{2} = -(2 \\times 2) = -4$예요. 거듭제곱은 **바로 앞의 수(괄호)**에만 붙어요.",
        },
      ],
    },
    {
      id: "division",
      title: "나눗셈은 곱셈을 거꾸로",
      blocks: [
        {
          type: "text",
          md: "$(-12) \\div 3 = \\square$는 '$\\square \\times 3 = -12$가 되는 수는?'이라는 뜻이에요. 곱셈을 거꾸로 생각하면 나눗셈의 부호도 알 수 있어요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "곱하는 수는 3으로 정해져 있어요. 곱이 깃발 자리 **−12**가 되도록 곱해지는 수를 찾아 $(-12) \\div 3$을 구해 보세요.",
            widget: "SignedProductFlip",
            params: { x: 1, n: 3, xMin: -4, xMax: 4, target: -12, lock: ["n"], table: false },
            goal: (s) => {
              const p = prod(s);
              return !!p && p.n === 3 && p.product === -12;
            },
            hints: ["곱이 음수가 되려면 곱해지는 수는 양수일까요, 음수일까요?", "3번 뛰어서 12칸 가려면 한 번에 몇 칸씩 뛰어야 할까요?"],
            explain: "$(-4) \\times 3 = -12$이니 $(-12) \\div 3 = -4$예요. 나눗셈의 부호도 곱셈과 똑같이 정해져요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "나눗셈의 부호 규칙",
          md: `- **부호가 같은** 두 수의 나눗셈: 절댓값의 나눗셈의 몫에 **+**. 예: $(-12) \\div (-3) = +4$
- **부호가 다른** 두 수의 나눗셈: 절댓값의 나눗셈의 몫에 **−**. 예: $(-12) \\div 3 = -4$
- $0 \\div (0\\text{이 아닌 수}) = 0$이고, 어떤 수도 **0으로 나눌 수는 없어요.**`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$(-18) \\div (-6)$을 계산해 보세요. (양수는 + 없이 써요.)",
            answer: 3,
            hints: ["부호가 같은 두 수의 나눗셈이에요."],
            explain: "부호가 같으니 +, $18 \\div 6 = 3$이라 $+3$이에요. 확인: $3 \\times (-6) = -18$",
          },
        },
      ],
    },
    {
      id: "reciprocal-mixed",
      title: "역수와 혼합 계산",
      blocks: [
        {
          type: "widget",
          widget: "M1IntFlipChain",
          params: { factors: [[-2, 3], [-3, 2]], lock: [0] },
          caption: "두 카드를 곱하면 1이에요. 둘째 카드의 ‘± 부호’ 버튼을 눌러 보세요. 곱이 +1로 남으려면 두 카드의 부호는 어때야 하나요?",
        },
        {
          type: "text",
          md: `두 수의 곱이 **1**이 될 때, 한 수를 다른 수의 **역수**라고 해요. 곱이 1을 만드는 짝이에요. $-\\frac{2}{3}$의 역수는 분모와 분자를 바꾼 $-\\frac{3}{2}$이에요. 부호까지 바꾸면 화살표가 한 번만 뒤집혀서 곱이 $-1$이 되어 버려요.

유리수로 나눌 때는 초등학교에서처럼 **나누는 수의 역수를 곱해요.**`,
        },
        { type: "math", tex: "\\begin{aligned} &\\left(-\\frac{3}{4}\\right) \\div \\left(+\\frac{3}{8}\\right) \\\\ &= \\left(-\\frac{3}{4}\\right) \\times \\left(+\\frac{8}{3}\\right) = -2 \\end{aligned}" },
        {
          type: "text",
          md: `덧셈·뺄셈·곱셈·나눗셈과 거듭제곱이 섞인 식은 이 순서로 계산해요.

1. 거듭제곱
2. 괄호 안 (소괄호 → 중괄호 → 대괄호)
3. 곱셈과 나눗셈 (앞에서부터)
4. 덧셈과 뺄셈 (앞에서부터)`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$2 - (-3)^{2} \\div \\frac{3}{2}$을 계산해 보세요.",
            answer: -4,
            hints: ["거듭제곱 $(-3)^{2}$부터 계산해요.", "나눗셈은 역수를 곱하는 곱셈으로 바꿔요: $\\div \\frac{3}{2} = \\times \\frac{2}{3}$"],
            explain: "$(-3)^{2} = 9$, $9 \\div \\frac{3}{2} = 9 \\times \\frac{2}{3} = 6$이니 $2 - 6 = -4$예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "음수의 역수를 구할 때 **부호는 바꾸지 않아요.** $-\\frac{2}{3}$의 역수를 $\\frac{3}{2}$으로 쓰면 두 수의 곱이 $-1$이 되어 버려요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-neg-neg",
      question: "왜 음수 × 음수는 양수예요?",
      answer: [
        {
          type: "text",
          md: `세 가지로 볼 수 있어요.

- **규칙 표**: $(-2) \\times 2 = -4$, $(-2) \\times 1 = -2$, $(-2) \\times 0 = 0$… 곱하는 수가 1 줄 때마다 곱이 2씩 커져요. 이 규칙을 이어 가면 $(-2) \\times (-1) = 2$예요.
- **뒤집기**: 음수를 곱하면 방향이 뒤집혀요. −2를 3번 뛴 −6을 뒤집으면 +6이에요.
- **영상 거꾸로 돌리기**: 물이 1분에 2 cm씩 빠지면(−2), 3분 전(−3)에는 지금보다 6 cm 높았어요(+6).`,
        },
        { type: "widget", widget: "SignedProductFlip", params: { x: -2, n: 2 }, caption: "곱하는 수를 음수로 내려 표의 물음표를 열어 보세요." },
      ],
      children: [
        {
          id: "why-not-just-pattern",
          question: "규칙이 이어진다는 것만으로 정해도 돼요?",
          answer: [
            {
              type: "text",
              md: `더 단단한 까닭이 있어요. **분배법칙**이 음수에서도 성립하게 하려면 다른 답은 있을 수 없어요.

$(-2) \\times (-3) + (-2) \\times 3 = (-2) \\times \\{(-3) + 3\\} = (-2) \\times 0 = 0$

$(-2) \\times 3 = -6$이니, 여기에 더해 0이 되는 $(-2) \\times (-3)$은 $+6$일 수밖에 없어요.`,
            },
          ],
          children: [
            {
              id: "why-opposite-zero",
              question: "더해서 0이 되면 왜 +6이에요?",
              answer: [
                {
                  type: "text",
                  md: "더해서 0이 되는 두 수는 절댓값이 같고 부호가 반대예요. $-6$과 더해 0이 되는 수는 $+6$ 하나뿐이에요. 바둑돌로 보면 (−) 6개를 없애려면 (+) 6개가 있어야 0쌍 6개가 되는 것과 같아요.",
                },
              ],
              leadsTo: "m1-integer-add-sub",
            },
          ],
        },
        {
          id: "why-real-life",
          question: "생활에서도 음수 × 음수가 있어요?",
          answer: [
            {
              type: "text",
              md: "있어요. 하루에 3000원씩 쓰는 것(−3000)을 5일 **그만두면**(−5), 쓰던 대로 했을 때보다 $(-3000) \\times (-5) = +15000$, 곧 15000원이 더 남아요. '줄어드는 것이 줄어들면 늘어난다'는 뜻이에요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-flip",
      question: "음수를 곱하면 왜 방향이 뒤집혀요?",
      answer: [
        {
          type: "text",
          md: "$-3$은 $3$의 **반대 방향**이에요. 그래서 $2 \\times (-3)$은 $2 \\times 3$을 반대 방향으로 한 것, 곧 $(-1)$을 곱해 뒤집은 것으로 볼 수 있어요. $2 \\times (-3) = (2 \\times 3) \\times (-1) = -6$",
        },
      ],
      children: [
        {
          id: "why-flip-twice",
          question: "(−1)을 여러 번 곱하면 어떻게 돼요?",
          answer: [
            {
              type: "text",
              md: "한 번 곱하면 뒤집히고, 두 번 곱하면 다시 제자리예요. $(-1)^{2} = 1$, $(-1)^{3} = -1$, $(-1)^{4} = 1$… 그래서 $(-1)$을 **짝수 번** 곱하면 1, **홀수 번** 곱하면 −1이에요. 여러 수의 곱에서 음수의 개수로 부호를 정하는 까닭이에요.",
            },
          ],
          leadsTo: "m1-prime-factorization",
        },
      ],
    },
    {
      id: "why-divide-zero",
      question: "왜 0으로 나누면 안 돼요?",
      answer: [
        {
          type: "text",
          md: "$6 \\div 0 = \\square$라면 $\\square \\times 0 = 6$이어야 해요. 그런데 어떤 수에 0을 곱해도 0이라서 6이 될 수 없어요. 답이 **하나도 없어요.**",
        },
      ],
      children: [
        {
          id: "why-zero-div-zero",
          question: "0 ÷ 0은요? 0 × 0 = 0이잖아요.",
          answer: [
            {
              type: "text",
              md: "$0 \\div 0 = \\square$라면 $\\square \\times 0 = 0$인데, 이건 $\\square$가 1이어도, −5여도, 100이어도 맞아요. 답이 **하나로 정해지지 않아요.** 그래서 0으로 나누는 것은 어떤 경우에도 하지 않기로 해요.",
            },
          ],
          leadsTo: "e6-fraction-division",
        },
      ],
    },
    {
      id: "why-reciprocal-sign",
      question: "음수의 역수는 왜 부호가 그대로예요?",
      answer: [
        {
          type: "text",
          md: "역수는 곱해서 **+1**이 되는 수예요. 곱이 양수가 되려면 두 수의 부호가 같아야 해요. 그래서 $-\\frac{2}{3}$의 역수도 음수인 $-\\frac{3}{2}$이에요.",
        },
      ],
      children: [
        {
          id: "why-zero-reciprocal",
          question: "0의 역수는 뭐예요?",
          answer: [
            {
              type: "text",
              md: "없어요. 0에 무엇을 곱해도 0이라서 곱이 1이 될 수 없거든요. 0으로 나눌 수 없는 것과 같은 까닭이에요.",
            },
          ],
        },
        {
          id: "why-reciprocal-divide",
          question: "나누는 수의 역수를 곱하는 건 왜 맞아요?",
          answer: [
            {
              type: "text",
              md: "초등학교에서 분수의 나눗셈을 역수의 곱셈으로 바꾼 것과 같은 까닭이에요. 부호는 곱셈과 나눗셈의 규칙이 같으니 그대로 따라가요. 예: $(-6) \\div \\frac{2}{3} = (-6) \\times \\frac{3}{2} = -9$",
            },
          ],
          leadsTo: "e6-reciprocal-division",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "mul-1",
      title: "몸풀기 곱셈",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$(-6) \\times (+4)$를 계산해 보세요.",
        answer: -24,
        hints: ["부호가 다른 두 수의 곱이에요."],
        explain: "부호가 다르니 −, $6 \\times 4 = 24$라 $-24$예요.",
      },
    },
    {
      id: "div-1",
      title: "몸풀기 나눗셈",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$(-35) \\div (-7)$을 계산해 보세요. (양수는 + 없이 써요.)",
        answer: 5,
        hints: ["부호가 같은 두 수의 나눗셈이에요."],
        explain: "부호가 같으니 +, $35 \\div 7 = 5$라 $5$예요.",
      },
    },
    {
      id: "make-twelve",
      title: "곱을 +12로",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "곱해지는 수는 **−3**으로 정해져 있어요. 곱하는 수를 바꿔 곱이 **+12**가 되게 해 보세요.",
        widget: "SignedProductFlip",
        params: { x: -3, n: 2, nMin: -4, nMax: 4, target: 12, lock: ["x"], table: false },
        goal: (s) => {
          const p = prod(s);
          return !!p && p.x === -3 && p.product === 12;
        },
        hints: ["곱이 양수가 되려면 두 수의 부호가 어때야 할까요?", "−3을 몇 번 뛰어야 절댓값이 12가 될까요?"],
        explain: "부호가 같아야 곱이 양수이니 곱하는 수도 음수예요. 절댓값은 $12 \\div 3 = 4$라 곱하는 수는 −4예요. $(-3) \\times (-4) = 12$",
      },
    },
    {
      id: "power-div",
      title: "거듭제곱과 나눗셈",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$(-2)^{3} \\times \\left(-\\frac{1}{4}\\right) \\div \\left(-\\frac{1}{2}\\right)$을 계산해 보세요.",
        answer: -4,
        hints: ["$(-2)^{3}$은 음수가 3번 곱해졌어요.", "나눗셈을 역수의 곱셈으로 바꾸고, 음수가 모두 몇 개인지 세어 보세요."],
        explain: "$(-2)^{3} = -8$이에요. $(-8) \\times \\left(-\\frac{1}{4}\\right) \\times (-2)$에서 음수가 3개라 부호는 −, 절댓값은 $8 \\times \\frac{1}{4} \\times 2 = 4$이니 $-4$예요.",
      },
    },
    {
      id: "mixed-boss",
      title: "계산 순서 지키기",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$5 - (-3)^{2} \\div \\left(-\\frac{3}{2}\\right) \\times 2$를 계산해 보세요. (양수는 + 없이 써요.)",
        answer: 17,
        hints: ["거듭제곱 → 곱셈·나눗셈(앞에서부터) → 뺄셈 순서예요.", "$9 \\div \\left(-\\frac{3}{2}\\right) = 9 \\times \\left(-\\frac{2}{3}\\right)$"],
        explain: "$(-3)^{2} = 9$, $9 \\div \\left(-\\frac{3}{2}\\right) = -6$, $(-6) \\times 2 = -12$예요. 그래서 $5 - (-12) = 5 + 12 = 17$이에요.",
      },
    },
    {
      id: "minus-one-powers",
      title: "−1의 거듭제곱",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$(-1)^{101} + (-1)^{100} - (-1)^{99}$를 계산해 보세요. (양수는 + 없이 써요.)",
        answer: 1,
        hints: ["$(-1)$을 홀수 번 곱하면 −1, 짝수 번 곱하면 1이에요.", "$(-1) + 1 - (-1)$을 계산해요."],
        explain: "$(-1)^{101} = -1$, $(-1)^{100} = 1$, $(-1)^{99} = -1$이니 $(-1) + 1 - (-1) = 0 + 1 = 1$이에요.",
      },
    },
  ],
  outro: [
    {
      scene: "lab",
      actors: [{ who: "junho", mood: "surprised" }, { who: "doyun", mood: "happy", pose: "point" }],
      prop: { item: "clock", label: "$(-2) \\times (-3) = +6$" },
      lines: [
        { who: "junho", text: "거꾸로 돌리니 물이 차올라! 3분 전은 $-6$이 아니라 $+6$이네." },
        { who: "doyun", text: "지금보다 6 cm 높았던 거야." },
      ],
    },
    {
      scene: "lab",
      actors: [{ who: "minseo", mood: "happy", pose: "point" }, { who: "junho", mood: "happy" }],
      lines: [{ who: "minseo", text: "두 수의 부호가 같으면 곱은 양수, 다르면 음수구나." }],
    },
  ],
  summary: {
    picture: { anim: "M1IntTankRewind" },
    line: "부호가 같은 두 수의 곱은 +, 다른 두 수의 곱은 −예요. 나눗셈도 같아요.",
  },
};

export default lesson;
