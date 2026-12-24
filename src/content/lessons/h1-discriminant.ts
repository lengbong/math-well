/**
 * 이차방정식의 판별식(고1 공통수학1). 레슨 내내 한 그림: "포물선이 x축(땅)과 만나는 점의 개수".
 * 두 점은 대칭축에서 양쪽으로 같은 거리(금색) √D/2|a|만큼 떨어져 있고, 그 √ 안의 수 D의 부호가 개수를 정한다.
 */
import type { Lesson } from "@/content/types";
import type { DiscriminantCrossingCounterState } from "@/widgets/DiscriminantCrossingCounter";

const dc = (s: unknown): DiscriminantCrossingCounterState | null =>
  s && typeof s === "object" && "D" in s && "count" in s ? (s as DiscriminantCrossingCounterState) : null;

const lesson: Lesson = {
  conceptId: "h1-discriminant",

  hook: {
    title: "땅에 몇 번 닿을까요?",
    comic: [
      {
        scene: "classroom",
        actors: [{ who: "junho", mood: "happy", pose: "point" }, { who: "doyun", mood: "thinking", pose: "think" }],
        prop: { item: "paper", label: "$y = x^{2} - 2x + c$" },
        lines: [
          { who: "junho", text: "$c$를 바꾸니까 포물선이 위아래로 움직인다!" },
          { who: "doyun", text: "x축을 땅이라 치면, 땅에 닿는 곳이 해네." },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "doyun", mood: "proud", pose: "point" }, { who: "junho", mood: "surprised" }],
        lines: [
          { who: "doyun", text: "이차방정식은 해가 2개잖아. 땅에도 늘 두 번 닿겠지!" },
          { who: "junho", text: "어? $c = 2$로 해 봤더니 땅에서 붕 떠 있는데?" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "junho", mood: "thinking", pose: "think" }, { who: "pago", mood: "thinking", pose: "peek" }],
        lines: [
          { who: "junho", text: "$c$를 바꿀 때마다 풀어 봐야 아는 거야?" },
          { who: "pago", text: "방정식을 풀지 않고 닿는 횟수를 알 수 있을까요?" },
        ],
      },
    ],
    md: "아래 슬라이더로 $c$를 바꾸며 초록 점(땅과 만나는 점)이 몇 개인지 세어 보세요.",
    widget: {
      widget: "DiscriminantCrossingCounter",
      params: { a: 1, b: -2, c: -3, lock: ["a", "b"], showD: false, showGap: false, showRoots: false },
    },
  },

  steps: [
    {
      id: "count-crossings",
      title: "해 = 땅과 만나는 점",
      blocks: [
        {
          type: "text",
          md: "포물선 위의 점은 높이가 $y = x^{2} - 2x + c$예요. **땅(x축) 위에서는 높이가 0**이니, 그 자리의 x를 넣으면 식의 값이 0이에요. 그래서 땅과 만나는 점의 x좌표가 이차방정식 $x^{2} - 2x + c = 0$의 해예요.",
        },
        {
          type: "widget",
          widget: "DiscriminantCrossingCounter",
          params: { a: 1, b: -2, c: -3, lock: ["a", "b"], showD: false, showGap: false },
          caption: "c를 −3에서 조금씩 키워 보세요. 초록 점 두 개는 서로 가까워지나요, 멀어지나요? c가 몇일 때 하나로 붙나요?",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$y = x^{2} - 2x + c$에서 c를 −3부터 점점 키우면, x축과 만나는 점의 개수는 어떻게 바뀌나요?",
            choices: ["0개 → 1개 → 2개", "2개 → 1개 → 0개", "늘 2개", "2개 → 0개 → 2개"],
            answer: 1,
            hints: ["c를 키우면 포물선 전체가 위로 올라가요.", "아래로 볼록한 포물선의 바닥(꼭짓점)이 땅보다 위로 올라가면 어떻게 될까요?"],
            explain: "c를 키우면 포물선이 위로 올라가요. 두 점이 가운데로 모이다가 c = 1에서 바닥이 땅에 **딱 닿아** 한 점이 되고, 더 올라가면 땅에서 떨어져 만나는 점이 없어요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "이차방정식 $ax^{2} + bx + c = 0$의 **실수인 해(실근)는 포물선 $y = ax^{2} + bx + c$가 x축과 만나는 점의 x좌표**예요. 그래서 실근의 개수 = 만나는 점의 개수(2개, 1개, 0개)예요.",
        },
      ],
    },
    {
      id: "formula-gap",
      title: "근의 공식 속의 '거리'",
      blocks: [
        {
          type: "text",
          md: "아래 그림에서 두 초록 점은 **파랑 점선**(대칭축, 포물선을 반으로 접는 선)에서 양쪽으로 **똑같은 거리**(금색 막대)만큼 떨어져 있어요. 금색 막대가 짧아지면 두 점은 어떻게 될까요?",
        },
        {
          type: "widget",
          widget: "DiscriminantCrossingCounter",
          params: { a: 1, b: -2, c: -3, lock: ["a"], showD: false },
          caption: "b와 c를 바꿔 금색 거리를 0으로 만들어 보세요. 그때 두 초록 점은 어떻게 되나요?",
        },
        {
          type: "text",
          md: "중학교에서 배운 근의 공식도 이 그림 그대로예요. 앞 덩어리 $-\\frac{b}{2a}$는 **가운데**(파랑 점선)이고, ± 뒤의 덩어리는 거기서 양쪽으로 가는 **금색 거리**예요.",
        },
        { type: "math", tex: "x = -\\frac{b}{2a} \\pm \\frac{\\sqrt{b^{2} - 4ac}}{2a}" },
        {
          type: "anim",
          anim: "H1DiscriminantGap",
          caption: "c를 −3에서 2까지 올려요. √ 안의 수가 줄면 금색 거리는 어떻게 되나요?",
        },
        {
          type: "check",
          key: "formula-gap.see",
          question: {
            kind: "numeric",
            prompt: "그림의 포물선 $y = x^{2} - 2x + c$에서 $c = -8$이면, 점선에서 초록 점까지의 거리(금색 막대 하나)는 얼마일까요?",
            answer: 3,
            hints: ["√ 안의 수는 $4 - 4c$예요. $c = -8$을 넣어 보세요.", "거리는 $\\frac{\\sqrt{4 - 4c}}{2}$예요."],
            explain: "$4 - 4 \\times (-8) = 36$이라 거리는 $\\frac{\\sqrt{36}}{2} = 3$이에요. 두 점은 $x = -2$와 $x = 4$예요.",
          },
        },
        {
          type: "text",
          md: "$a$가 그대로면 금색 거리를 정하는 것은 √ 안의 수 $b^{2} - 4ac$ 하나뿐이에요. 이 수가 0이면 거리가 0이라 두 점이 하나로 붙어요. 그래서 이 수에 **판별식**(근이 어떤지 '가려서 알아내는 식')이라는 이름을 붙이고 $D$로 써요.",
        },
        { type: "math", tex: "D = b^{2} - 4ac" },
        {
          type: "check",
          key: "formula-gap.6",
          question: {
            kind: "numeric",
            prompt: "이차방정식 $x^{2} + 3x + 1 = 0$의 판별식 $D$의 값은?",
            answer: 5,
            hints: ["$a = 1$, $b = 3$, $c = 1$이에요.", "$D = 3^{2} - 4 \\times 1 \\times 1$"],
            explain: "$D = 3^{2} - 4 \\times 1 \\times 1 = 9 - 4 = 5$예요. 0보다 크니 x축과 두 점에서 만나요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "판별식 $D = b^{2} - 4ac$는 근의 공식에서 **√ 안에 들어 있는 수**예요. 두 근이 가운데에서 얼마나 떨어져 있는지를 정해요.",
        },
      ],
    },
    {
      id: "three-cases",
      title: "D의 부호로 세 경우",
      blocks: [
        {
          type: "text",
          md: "이제 판별식 바늘판을 함께 보세요. 바늘이 **초록**(D > 0), **금색 눈금**(D = 0), **빨강**(D < 0) 중 어디에 있는지와 초록 점의 개수를 맞춰 보세요.",
        },
        {
          type: "widget",
          widget: "DiscriminantCrossingCounter",
          params: { a: 1, b: 2, c: -3 },
          caption: "a, b, c를 마음대로 바꿔 보세요. 바늘이 빨강 구역에 있는데 x축과 만나는 경우가 있나요?",
        },
        {
          type: "text",
          md: "D < 0이면 √ 안이 음수예요. 앞 레슨에서 $\\sqrt{-4} = 2i$였죠. 그래서 근은 $p \\pm qi$ 꼴의 **허근**이 돼요. 허수는 실수의 줄(x축) 위에 없으니, 포물선이 x축과 만나지 않는 거예요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "판별식으로 근 판별하기",
          md: "계수가 실수인 이차방정식 $ax^{2} + bx + c = 0$에서\n\n- $D > 0$ ⇔ **서로 다른 두 실근** (x축과 두 점에서 만나요)\n- $D = 0$ ⇔ **중근**, 곧 같은 두 실근 (x축에 한 점에서 닿아요)\n- $D < 0$ ⇔ **서로 다른 두 허근** (x축과 만나지 않아요)",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "이차방정식 $x^{2} + 2x + 5 = 0$의 근은?",
            choices: ["서로 다른 두 실근", "중근", "서로 다른 두 허근", "근이 없어요"],
            answer: 2,
            hints: ["$D = 2^{2} - 4 \\times 1 \\times 5$를 계산해요.", "D가 음수면 √ 안이 음수예요."],
            explain: "$D = 4 - 20 = -16 < 0$이라 서로 다른 두 허근이에요. 근의 공식으로 구하면 $x = \\frac{-2 \\pm \\sqrt{-16}}{2} = -1 \\pm 2i$예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "D < 0일 때 '근이 없다'고 하면 틀려요. **실수 범위에는 없지만 복소수 범위에는 서로 다른 두 허근이 있어요.** 고등학교에서는 따로 말이 없으면 이차방정식의 근을 복소수 범위에서 생각해요.",
        },
      ],
    },
    {
      id: "letter-coefficient",
      title: "계수에 문자가 있을 때",
      blocks: [
        {
          type: "text",
          md: "$x^{2} - 4x + k = 0$처럼 계수에 문자 $k$가 있으면, $k$에 따라 포물선이 위아래로 움직여요. 중근을 가지려면 포물선이 x축에 **딱 닿아야** 해요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "k를 움직여 $x^{2} - 4x + k = 0$이 **중근**을 갖게 해 보세요(바늘을 금색 눈금에).",
            widget: "DiscriminantCrossingCounter",
            params: { a: 1, b: -4, c: 0, cName: "k", cRange: [-4, 8], lock: ["a", "b"] },
            goal: (s) => {
              const d = dc(s);
              return !!d && d.a === 1 && d.b === -4 && d.D === 0;
            },
            hints: ["포물선의 바닥(꼭짓점)이 x축에 닿게 해요.", "$D = (-4)^{2} - 4 \\times 1 \\times k = 16 - 4k$가 0이 되는 k예요."],
            explain: "$D = 16 - 4k = 0$에서 $k = 4$예요. 그때 $x^{2} - 4x + 4 = (x - 2)^{2} = 0$이라 중근 $x = 2$예요.",
          },
        },
        {
          type: "text",
          md: "식으로도 같은 일을 할 수 있어요. '서로 다른 두 실근'이면 $D > 0$, 곧 $16 - 4k > 0$에서 $k < 4$예요. '실근을 갖는다'는 두 실근이든 중근이든 괜찮다는 뜻이라 $D \\geq 0$이에요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$x^{2} + 6x + k = 0$이 서로 다른 두 실근을 갖도록 하는 **자연수** $k$는 모두 몇 개인가요?",
            answer: 8,
            unit: "개",
            hints: ["서로 다른 두 실근 ⇔ $D > 0$", "$D = 36 - 4k > 0$을 풀어요."],
            explain: "$D = 6^{2} - 4k = 36 - 4k > 0$에서 $k < 9$예요. 자연수 $k$는 1, 2, …, 8로 8개예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "조건을 판별식의 부등식으로 바꿔요. **서로 다른 두 실근: $D > 0$, 중근: $D = 0$, 허근: $D < 0$, 실근(중근 포함): $D \\geq 0$.**",
        },
      ],
    },
    {
      id: "half-d",
      title: "b가 짝수면 D/4로 가볍게",
      blocks: [
        {
          type: "text",
          md: "$x^{2} - 6x + 5 = 0$처럼 $b$가 짝수이면 $D$를 4로 나눈 값을 쓰면 계산이 가벼워요. 4로 나눠도 **부호는 그대로**라서 판별 결과는 같아요.",
        },
        {
          type: "widget",
          widget: "DiscriminantCrossingCounter",
          params: { a: 1, b: -6, c: 5, lock: ["a"], view: [-2, 8, -8, 8] },
          caption: "D가 16일 때 D/4는 4예요. b를 다른 짝수로 바꿔도 D는 늘 4로 나누어떨어지나요?",
        },
        {
          type: "text",
          md: "$b = 2b'$이라 하면 $D = (2b')^{2} - 4ac = 4(b'^{2} - ac)$예요. 그래서",
        },
        { type: "math", tex: "\\frac{D}{4} = b'^{2} - ac" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$x^{2} - 10x + 23 = 0$에서 $\\frac{D}{4}$의 값은?",
            answer: 2,
            hints: ["$b = -10 = 2 \\times (-5)$이니 $b' = -5$예요.", "$\\frac{D}{4} = (-5)^{2} - 1 \\times 23$"],
            explain: "$\\frac{D}{4} = (-5)^{2} - 23 = 25 - 23 = 2 > 0$이라 서로 다른 두 실근이에요. 실제로 근은 $x = 5 \\pm \\sqrt{2}$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$x$의 계수가 짝수 $2b'$이면 $\\frac{D}{4} = b'^{2} - ac$의 부호로 판별해요. 짝수 근의 공식 $x = \\frac{-b' \\pm \\sqrt{b'^{2} - ac}}{a}$의 √ 안과 같아요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-where-from",
      question: "판별식은 왜 하필 b² − 4ac예요? 어디서 나왔어요?",
      answer: [
        {
          type: "text",
          md: "$ax^{2} + bx + c = 0$을 완전제곱식으로 바꾸면 이렇게 돼요.",
        },
        { type: "math", tex: "\\left(x + \\frac{b}{2a}\\right)^{2} = \\frac{b^{2} - 4ac}{4a^{2}}" },
        {
          type: "text",
          md: "왼쪽은 어떤 수의 **제곱**이라 x가 실수이면 0 이상이에요. 오른쪽의 분모 $4a^{2}$은 늘 양수라서, 오른쪽의 부호는 분자 $b^{2} - 4ac$가 정해요. 분자가 음수면 '제곱 = 음수'가 되어 실수 x로는 안 돼요. 그래서 이 분자 하나로 판별할 수 있어요.",
        },
      ],
      children: [
        {
          id: "why-perfect-square",
          question: "완전제곱식으로 바꾸는 게 기억이 안 나요.",
          answer: [
            {
              type: "text",
              md: "$x^{2} + 6x$에 9를 더하면 $(x + 3)^{2}$이 돼요. 넓이로 보면 한 변 x인 정사각형에 폭 3인 띠 두 개를 붙이고, 빈 모서리 $3 \\times 3$을 채운 거예요. 이렇게 **(일차식)²** 꼴로 만들면 제곱근으로 바로 풀 수 있어요.",
            },
          ],
          leadsTo: "m3-perfect-square",
        },
        {
          id: "why-formula-again",
          question: "근의 공식은 어떻게 만들었더라요?",
          answer: [
            {
              type: "text",
              md: "위의 식에서 양변의 제곱근을 구하면 $x + \\frac{b}{2a} = \\pm \\frac{\\sqrt{b^{2} - 4ac}}{2a}$예요. 이항하면 근의 공식이에요. 그러니까 판별식은 근의 공식을 만드는 길에서 **이미 만난 수**예요.",
            },
          ],
          leadsTo: "m3-quadratic-formula",
        },
      ],
    },
    {
      id: "why-use",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "**풀기 전에 미리 아는 힘**이에요. 예를 들어 위로 던진 공의 $t$초 뒤 높이가 $-5t^{2} + 20t$(m)라면, '공이 25 m까지 올라갈 수 있나?'는 $-5t^{2} + 20t = 25$, 곧 $t^{2} - 4t + 5 = 0$의 판별식으로 알 수 있어요. $\\frac{D}{4} = 4 - 5 < 0$이니 **절대 못 올라가요.**\n\n이 생각은 곧 배울 '원과 직선이 만나는가', '이차부등식이 언제나 성립하는가'에서도 그대로 쓰여요.",
        },
      ],
      children: [
        {
          id: "why-ball-20",
          question: "그럼 20 m는요?",
          answer: [
            {
              type: "text",
              md: "$-5t^{2} + 20t = 20$이면 $t^{2} - 4t + 4 = 0$, $\\frac{D}{4} = 4 - 4 = 0$이라 **중근**이에요. 공이 20 m에 **딱 한 번** 닿는다는 뜻, 곧 가장 높이 올라간 순간($t = 2$초)이 20 m예요. 포물선의 꼭짓점이 그 높이에 딱 닿는 거예요.",
            },
          ],
          leadsTo: "m3-quadratic-application",
        },
      ],
    },
    {
      id: "why-double",
      question: "중근은 근이 하나인데 왜 '두 근이 같다'고 해요?",
      answer: [
        {
          type: "text",
          md: "위젯에서 두 초록 점이 가운데로 다가와 **하나로 겹치는 것**을 봤죠. 사라진 게 아니라 두 근이 같은 자리에 포개진 거예요. 식으로도 $x^{2} - 4x + 4 = (x - 2)(x - 2)$라서 $x - 2$가 **두 번** 들어 있어요.",
        },
      ],
      children: [
        {
          id: "why-ab-zero",
          question: "(x − 2)(x − 2) = 0이면 왜 x = 2예요?",
          answer: [
            {
              type: "text",
              md: "두 수를 곱해 0이 되려면 둘 중 적어도 하나가 0이어야 해요($AB = 0$이면 $A = 0$ 또는 $B = 0$). 여기서는 두 인수가 모두 $x - 2$라서 어느 쪽이든 $x = 2$, 같은 답이 두 번 나와요.",
            },
          ],
          leadsTo: "m3-quadratic-equation",
        },
      ],
    },
    {
      id: "why-no-root",
      question: "D < 0이면 그냥 '근이 없다'고 하면 안 돼요?",
      answer: [
        {
          type: "text",
          md: "**실수 범위**에서는 해가 없다고 해도 맞아요(그래프가 x축과 안 만나요). 하지만 i를 쓰면 $x^{2} + 2x + 5 = 0$의 근 $-1 \\pm 2i$를 실제로 구할 수 있어요. 대입해 보면 정말 0이 돼요. 그래서 고등학교에서는 '서로 다른 두 허근을 갖는다'고 해요.",
        },
      ],
      children: [
        {
          id: "why-conj-pair",
          question: "허근은 왜 늘 p + qi, p − qi 짝으로 나와요?",
          answer: [
            {
              type: "text",
              md: "근의 공식의 **±** 때문이에요. 가운데 $-\\frac{b}{2a}$는 같고, $\\sqrt{D}$ 부분이 $+$와 $-$로 갈려요. D < 0이면 그 부분이 $qi$라서 두 근이 $p + qi$, $p - qi$, 곧 서로 **켤레복소수**(실수축에 비친 거울 짝)가 돼요.",
            },
            { type: "widget", widget: "ComplexTurnPlane", params: { mode: "conjugate", a: -1, b: 2 }, caption: "−1 + 2i와 거울에 비친 짝 −1 − 2i. 둘을 더하면, 곱하면 무엇이 나오나요?" },
          ],
          leadsTo: "h1-complex-number",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "judge-1",
      title: "근 판별하기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "이차방정식 $x^{2} - 4x + 4 = 0$의 근은?",
        choices: ["서로 다른 두 실근", "중근", "서로 다른 두 허근"],
        answer: 1,
        hints: ["$D = (-4)^{2} - 4 \\times 1 \\times 4$를 계산해요."],
        explain: "$D = 16 - 16 = 0$이라 중근이에요. 실제로 $(x - 2)^{2} = 0$이라 $x = 2$예요.",
      },
    },
    {
      id: "compute-d",
      title: "판별식 계산",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "이차방정식 $2x^{2} + 3x - 1 = 0$의 판별식 $D$의 값은?",
        answer: 17,
        hints: ["$a = 2$, $b = 3$, $c = -1$이에요.", "$-4ac = -4 \\times 2 \\times (-1)$은 양수예요."],
        explain: "$D = 3^{2} - 4 \\times 2 \\times (-1) = 9 + 8 = 17$이에요. 0보다 크니 서로 다른 두 실근이에요.",
      },
    },
    {
      id: "make-double",
      title: "x축에 딱 닿게",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "b를 움직여 $x^{2} + bx + 4 = 0$이 **중근**을 갖게 해 보세요. 단, $b$는 **음수**예요.",
        widget: "DiscriminantCrossingCounter",
        params: { a: 1, b: 1, c: 4, lock: ["a", "c"], view: [-6, 6, -6, 10] },
        goal: (s) => {
          const d = dc(s);
          return !!d && d.c === 4 && d.D === 0 && d.b < 0;
        },
        hints: ["$D = b^{2} - 16 = 0$이 되는 b는 두 개예요.", "그중 음수인 것을 골라요. b가 음수면 포물선의 가운데가 오른쪽으로 가요."],
        explain: "$D = b^{2} - 16 = 0$에서 $b = 4$ 또는 $b = -4$예요. 음수인 $b = -4$이면 $x^{2} - 4x + 4 = (x - 2)^{2}$이라 $x = 2$에서 x축에 닿아요.",
      },
    },
    {
      id: "imaginary-min",
      title: "허근이 되는 k",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$x^{2} - 2x + k = 0$이 서로 다른 두 허근을 갖도록 하는 **정수** $k$의 최솟값은?",
        answer: 2,
        hints: ["허근 ⇔ $D < 0$", "$\\frac{D}{4} = (-1)^{2} - k < 0$"],
        explain: "$\\frac{D}{4} = 1 - k < 0$에서 $k > 1$이에요. 이것을 만족하는 가장 작은 정수는 $2$예요($k = 1$이면 중근이에요).",
      },
    },
    {
      id: "real-root-boss",
      title: "실근을 가질 조건",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "이차방정식 $x^{2} + 2(k + 1)x + k^{2} + 7 = 0$이 실근을 갖도록 하는 실수 $k$의 최솟값은?",
        answer: 3,
        hints: ["x의 계수가 $2(k + 1)$이라 $\\frac{D}{4}$를 쓰면 편해요. $b' = k + 1$", "$\\frac{D}{4} = (k + 1)^{2} - (k^{2} + 7) \\geq 0$을 펼쳐 정리해요."],
        explain: "$\\frac{D}{4} = (k + 1)^{2} - (k^{2} + 7) = k^{2} + 2k + 1 - k^{2} - 7 = 2k - 6$이에요. 실근을 가지려면 $2k - 6 \\geq 0$, 곧 $k \\geq 3$이라 최솟값은 $3$이에요.",
      },
    },
    {
      id: "double-sum-boss",
      title: "중근이 되는 k 모두",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "이차방정식 $x^{2} - 2kx + k + 2 = 0$이 중근을 갖도록 하는 모든 실수 $k$의 값의 합은?",
        answer: 1,
        hints: ["$\\frac{D}{4} = k^{2} - (k + 2) = 0$", "$k^{2} - k - 2 = 0$을 인수분해해요."],
        explain: "$\\frac{D}{4} = k^{2} - k - 2 = (k - 2)(k + 1) = 0$에서 $k = 2$ 또는 $k = -1$이에요. 합은 $1$이에요.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [{ who: "doyun", mood: "surprised" }, { who: "junho", mood: "happy", pose: "point" }],
      lines: [
        { who: "doyun", text: "해가 2개여도 늘 두 번 닿는 건 아니었네. 허근은 땅에 없어." },
        { who: "junho", text: "√ 안이 0이면 두 점이 붙어서 딱 한 번이고!" },
      ],
    },
    {
      scene: "classroom",
      actors: [{ who: "junho", mood: "happy" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "junho", text: "풀지 않아도 $b^{2} - 4ac$의 부호만 보면 되네." },
        { who: "pago", text: "맞아요. 그래서 이 수를 판별식 $D$라고 불러요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "H1DiscriminantGap" },
    tex: "D = b^{2} - 4ac",
    line: "$D > 0$이면 x축과 두 점, $D = 0$이면 한 점에서 만나고, $D < 0$이면 만나지 않아요.",
  },
};

export default lesson;
