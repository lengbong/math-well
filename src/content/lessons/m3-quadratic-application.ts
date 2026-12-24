/**
 * 이차방정식의 활용(중3).
 * QuadraticBallFlight로 위로 던진 공이 같은 높이를 두 번 지나는 것(두 근이 모두 답), 가장 높은 곳(중근),
 * 닿지 않는 높이(해가 없음)를 보고, QuadraticGardenPath로 길·테두리 넓이 문제를 세워 조건에 맞는 근만 고른다.
 * 공의 높이는 그래프가 아니라 오르내리는 모습으로만 다룬다(이차함수의 그래프는 다음 단원).
 */
import type { Lesson } from "@/content/types";
import type { QuadraticBallFlightState } from "@/widgets/QuadraticBallFlight";
import type { QuadraticGardenPathState } from "@/widgets/QuadraticGardenPath";

const ball = (s: unknown): QuadraticBallFlightState | null =>
  s && typeof s === "object" && "hits" in s && "atTarget" in s ? (s as QuadraticBallFlightState) : null;
const garden = (s: unknown): QuadraticGardenPathState | null =>
  s && typeof s === "object" && "hit" in s && "area" in s ? (s as QuadraticGardenPathState) : null;

const lesson: Lesson = {
  conceptId: "m3-quadratic-application",

  hook: {
    title: "40 m 높이를 지나는 순간",
    comic: [
      {
        scene: "sports",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "minseo" }],
        prop: { item: "ball" },
        lines: [
          { who: "doyun", text: "초속 30 m로 위로 던지면 $t$초 뒤 높이가 약 $(30t - 5t^2)$ m래." },
          { who: "minseo", text: "높이 40 m를 지나는 때를 구해 볼게." },
        ],
      },
      {
        scene: "sports",
        actors: [{ who: "minseo", mood: "neutral", pose: "point" }],
        prop: { item: "paper", label: "$30t - 5t^2 = 40$" },
        lines: [{ who: "minseo", text: "공은 40 m를 한\u00a0번 지나가. 그러니 답도 하나야." }],
      },
      {
        scene: "sports",
        actors: [{ who: "minseo", mood: "worried", pose: "think" }, { who: "doyun", mood: "thinking" }],
        lines: [
          { who: "minseo", text: "풀었더니 근이 두\u00a0개네. 하나는 틀렸나?" },
          { who: "doyun", text: "둘 다 넣어 봤는데 40이 딱 나와." },
        ],
      },
      {
        scene: "sports",
        actors: [{ who: "harin", mood: "thinking", pose: "think" }],
        lines: [{ who: "harin", text: "공이 40 m 높이에 있는 순간은 정말 한\u00a0번뿐일까?" }],
      },
    ],
    md: "아래에서 시간을 움직여 공을 따라가 보세요. 공이 40 m 높이에 있는 순간을 모두 찾을 수 있나요?",
    widget: { widget: "QuadraticBallFlight", params: { v: 30, H: 40 } },
  },

  steps: [
    {
      id: "two-moments",
      title: "같은 높이를 두 번 지나요",
      blocks: [
        {
          type: "text",
          md: "높이가 40 m라는 조건을 식으로 쓰면 $30t - 5t^2 = 40$이에요. 이항해서 정리하고 양변을 $-5$로 나누면 $t^2 - 6t + 8 = 0$이에요.",
        },
        {
          type: "math",
          tex: "\\begin{aligned} 30t - 5t^2 &= 40 \\\\ t^2 - 6t + 8 &= 0 \\\\ (t - 2)(t - 4) &= 0 \\\\ t = 2 \\;\\text{또는}\\; t &= 4 \\end{aligned}",
        },
        {
          type: "widget",
          widget: "QuadraticBallFlight",
          params: { v: 30, H: 40, lock: ["H"] },
          caption: "2초와 4초에 공은 어디에 있나요? 각각 올라가는 중인가요, 내려오는 중인가요?",
        },
        {
          type: "text",
          md: "공은 올라가다가 2초에 40 m를 지나고, 가장 높이 올라갔다가 내려오면서 4초에 다시 40 m를 지나요. 이 문제에서는 **두 근이 모두 답**이에요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "이 공이 다시 땅에 떨어지는 것은 던진 지 몇 초 뒤일까요?",
            answer: 6,
            unit: "초",
            hints: ["땅에 있을 때 높이는 0이에요. $30t - 5t^2 = 0$을 풀어요.", "$5t(6 - t) = 0$이에요. 두 근 중 하나는 던지는 순간이에요."],
            explain: "$30t - 5t^2 = 5t(6 - t) = 0$에서 $t = 0$ 또는 $t = 6$이에요. $t = 0$은 던지는 순간이니 떨어지는 것은 6초 뒤예요.",
          },
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "이 공이 높이 25 m에 있는 순간을 **모두** 찾아보세요.",
            widget: "QuadraticBallFlight",
            params: { v: 30, H: 25, lock: ["H"] },
            goal: (s) => {
              const b = ball(s);
              return !!b && b.H === 25 && b.hits.some((t) => Math.abs(t - 1) < 1e-9) && b.hits.some((t) => Math.abs(t - 5) < 1e-9);
            },
            hints: ["$30t - 5t^2 = 25$를 정리하면 $t^2 - 6t + 5 = 0$이에요.", "올라갈 때 한 번, 내려올 때 한 번이에요."],
            explain: "$t^2 - 6t + 5 = (t - 1)(t - 5) = 0$이라서 1초 뒤(올라가는 중)와 5초 뒤(내려오는 중)예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "활용 문제에서 이차방정식의 두 근이 **모두 답일 수도** 있어요. 근을 구한 뒤 각각이 문제의 상황에서 무슨 뜻인지 따져 봐요.",
        },
      ],
    },
    {
      id: "top-and-beyond",
      title: "가장 높은 곳, 그리고 그 너머",
      blocks: [
        {
          type: "text",
          md: "목표 높이를 바꿔 보세요. 45 m는 몇 번 지나나요? 50 m는요?",
        },
        {
          type: "widget",
          widget: "QuadraticBallFlight",
          params: { v: 30, H: 45 },
          caption: "목표 높이를 5 m씩 올려 보세요. 공이 그 높이에 있는 순간이 두 번, 한 번, 0번인 때는 각각 언제인가요?",
        },
        {
          type: "text",
          md: "$30t - 5t^2 = 45$를 정리하면 $t^2 - 6t + 9 = 0$, 곧 $(t - 3)^2 = 0$이라 중근 $t = 3$이에요. 3초에 공은 가장 높은 45 m에 닿고 바로 내려와요. 그래서 그 높이는 한 번만 지나요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "이 공이 높이 50 m에 닿는 것은 언제일까요?",
            choices: ["$t = 3 \\pm \\sqrt{1}$초 뒤", "$t = 5$초 뒤", "닿지 않는다", "$t = 3$초 뒤 한 번"],
            answer: 2,
            hints: ["$30t - 5t^2 = 50$을 정리하면 $t^2 - 6t + 10 = 0$이에요.", "근의 공식의 근호 안의 수를 계산해 봐요."],
            explain: "$t^2 - 6t + 10 = 0$에서 근호 안의 수는 $36 - 40 = -4$로 음수라 해가 없어요. 완전제곱식으로 바꾸면 $(t - 3)^2 = -1$이에요. 공은 50 m에 닿지 않아요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "방정식의 해가 없다는 것은 '그런 일은 일어나지 않는다'는 뜻이에요. 해가 하나(중근)라는 것은 그 순간을 딱 한 번 스친다는 뜻이고요. 해의 개수에도 문제의 상황이 담겨 있어요.",
        },
      ],
    },
    {
      id: "garden-path",
      title: "땅에 길 내기",
      blocks: [
        {
          type: "text",
          md: "가로 20 m, 세로 15 m인 땅에 폭이 같은 길을 가로·세로로 하나씩 내고, 남은 땅의 넓이가 $204\\text{ m}^2$가 되게 하려고 해요. 길의 폭은 몇 m일까요?",
        },
        {
          type: "widget",
          widget: "QuadraticGardenPath",
          params: { mode: "cross", W: 20, H: 15, x: 1, target: 204 },
          caption: "길을 가장자리로 모아 보세요. 남은 땅은 가로·세로가 얼마인 직사각형이 되나요?",
        },
        {
          type: "text",
          md: "길을 가장자리로 밀어도 남은 땅의 넓이는 그대로예요. 남은 땅은 가로 $(20 - x)$ m, 세로 $(15 - x)$ m인 직사각형이에요.",
        },
        {
          type: "math",
          tex: "\\begin{aligned} (20 - x)(15 - x) &= 204 \\\\ x^2 - 35x + 96 &= 0 \\\\ (x - 3)(x - 32) &= 0 \\\\ x = 3 \\;\\text{또는}\\; x &= 32 \\end{aligned}",
        },
        {
          type: "anim",
          anim: "M3PathWidthCheck",
          caption: "두 근을 그림에 넣어 확인해 보세요. 폭이 32 m인 길을 이 땅에 낼 수 있나요?",
        },
        {
          type: "check",
          key: "garden-path.5",
          question: {
            kind: "numeric",
            prompt: "가로 12 m, 세로 10 m인 땅에 폭이 같은 길을 가로·세로로 하나씩 냈더니 남은 땅의 넓이가 $80\\text{ m}^2$였어요. 길의 폭은 몇 m일까요?",
            answer: 2,
            unit: "m",
            hints: ["$(12 - x)(10 - x) = 80$이에요.", "정리하면 $x^2 - 22x + 40 = 0$이에요. 두 근 중 어느 것이 땅 안에 들어가나요?"],
            explain: "$x^2 - 22x + 40 = (x - 2)(x - 20) = 0$에서 $x = 2$ 또는 $x = 20$이에요. 폭이 20 m인 길은 세로 10 m인 땅에 낼 수 없으니 $x = 2$예요. 확인: $10 \\times 8 = 80$.",
          },
        },
        {
          type: "text",
          md: "처음의 가로 20 m, 세로 15 m인 땅으로 돌아가요. 길의 폭은 세로 15 m보다 좁아야 하니 $x = 32$는 답이 될 수 없어요. 그래서 길의 폭은 **3 m**예요. 확인: $17 \\times 12 = 204$.",
        },
        {
          type: "callout",
          tone: "warn",
          md: "방정식을 풀어 나온 근을 그대로 답으로 쓰면 안 돼요. 길이·넓이·시간은 양수여야 하고, 땅보다 넓은 길처럼 **상황에 맞지 않는 근은 버려요.**",
        },
      ],
    },
    {
      id: "numbers",
      title: "수에 관한 문제",
      blocks: [
        {
          type: "text",
          md: "연속하는 두 자연수의 곱이 156일 때 두 수를 구해 봐요. 작은 수를 $x$라 하면 큰 수는 $x + 1$이니 $x(x + 1) = 156$, 곧 $x^2 + x - 156 = 0$이에요.",
        },
        {
          type: "widget",
          widget: "QuadraticZeroProduct",
          params: { f1: [1, 13], f2: [1, -12], min: -15, max: 15, x: 0, lock: ["form"] },
          caption: "(x + 13)(x − 12) = 0의 해를 모두 찾아보세요. 두 해 중 자연수는 어느 것인가요?",
        },
        {
          type: "text",
          md: "해는 $x = -13$ 또는 $x = 12$예요. $x$는 자연수이므로 $x = 12$이고, 두 수는 **12와 13**이에요. 확인: $12 \\times 13 = 156$.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "어떤 자연수를 제곱한 수에서 그 수의 2배를 뺐더니 48이 되었어요. 이 자연수를 구해 보세요.",
            answer: 8,
            hints: ["그 수를 $x$라 하면 $x^2 - 2x = 48$이에요.", "$x^2 - 2x - 48 = (x - 8)(x + 6)$이에요."],
            explain: "$x^2 - 2x - 48 = (x - 8)(x + 6) = 0$에서 $x = 8$ 또는 $x = -6$이에요. 자연수는 8이에요. 확인: $64 - 16 = 48$.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "이차방정식의 활용 문제 푸는 순서",
          md: `① 구하려는 것을 $x$로 놓기
② 문제의 조건으로 이차방정식 세우기
③ 이차방정식 풀기
④ 구한 근이 문제의 조건(자연수, 양수, 범위 등)에 맞는지 확인하기`,
        },
      ],
    },
    {
      id: "frame-and-formula",
      title: "테두리 문제와 근의 공식",
      blocks: [
        {
          type: "text",
          md: "가로 30 cm, 세로 20 cm인 사진 둘레에 폭이 일정한 테두리를 둘렀더니 전체 넓이가 $816\\text{ cm}^2$가 되었어요. 테두리의 폭을 $x$ cm라 하면 전체는 가로 $(30 + 2x)$ cm, 세로 $(20 + 2x)$ cm예요.",
        },
        {
          type: "widget",
          widget: "QuadraticGardenPath",
          params: { mode: "border", W: 30, H: 20, x: 1, target: 816, unit: "cm" },
          caption: "테두리 폭을 바꿔 전체 넓이가 816이 되게 해 보세요. 왜 가로와 세로에 2x씩 더해질까요?",
        },
        {
          type: "math",
          tex: "\\begin{aligned} (30 + 2x)(20 + 2x) &= 816 \\\\ 4x^2 + 100x - 216 &= 0 \\\\ x^2 + 25x - 54 &= 0 \\\\ (x + 27)(x - 2) &= 0 \\end{aligned}",
        },
        {
          type: "text",
          md: "$x > 0$이어야 하니 $x = 2$, 테두리 폭은 2 cm예요. 그런데 활용 문제의 방정식이 늘 인수분해되는 것은 아니에요. 그럴 땐 근의 공식을 써요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "가로가 세로보다 2 m 긴 직사각형의 넓이가 $10\\text{ m}^2$예요. 세로의 길이는 몇 m일까요?",
            choices: ["$(-1 + \\sqrt{11})$ m", "$(-1 - \\sqrt{11})$ m", "$(1 + \\sqrt{11})$ m", "$\\sqrt{10}$ m"],
            answer: 0,
            hints: ["세로를 $x$ m라 하면 $x(x + 2) = 10$이에요.", "$x^2 + 2x - 10 = 0$을 근의 공식이나 완전제곱식으로 풀어요."],
            explain: "$x^2 + 2x - 10 = 0$에서 $(x + 1)^2 = 11$, $x = -1 \\pm \\sqrt{11}$이에요. 길이는 양수여야 하는데 $-1 - \\sqrt{11} < 0$이니 세로는 $(-1 + \\sqrt{11})$ m(약 2.32 m)예요.",
          },
        },
        {
          type: "callout",
          tone: "story",
          md: "근이 무리수로 나와도 실제로는 쓸 수 있어요. $-1 + \\sqrt{11} \\approx 2.32$이니, 목수는 줄자로 약 2.32 m를 재면 돼요. 정확한 값은 근호로 남겨 두고, 실제로 만들 때 어림값을 써요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-discard",
      question: "구한 근을 버려도 돼요? 계산이 틀린 건 아니에요?",
      answer: [
        {
          type: "text",
          md: "계산은 맞아요. 방정식은 '곱이 156'처럼 식에 담긴 조건만 알고, '자연수여야 한다'나 '땅 안에 길이 있어야 한다' 같은 조건은 모르기 때문이에요. 그래서 방정식의 해 중에서 문제의 조건까지 만족하는 것만 답으로 골라요.",
        },
      ],
      children: [
        {
          id: "why-discarded-meaning",
          question: "그럼 버린 근은 아무 뜻도 없어요?",
          answer: [
            {
              type: "text",
              md: "뜻이 있을 때도 있어요. 연속하는 두 수의 곱이 156인 문제에서 버린 $x = -13$은 $-13$과 $-12$라는 두 **정수**를 가리켜요. 실제로 $(-13) \\times (-12) = 156$이에요. 조건이 '자연수'라서 답이 아니었을 뿐이에요.",
            },
          ],
          children: [
            {
              id: "why-check-solution",
              question: "근이 맞는지는 어떻게 확인해요?",
              answer: [
                {
                  type: "text",
                  md: "처음 방정식에 넣어 등식이 참이 되는지 봐요. 그다음 문제의 문장으로 돌아가 단위, 부호, 범위가 맞는지 살펴요.",
                },
              ],
              leadsTo: "m1-equation-and-solution",
            },
          ],
        },
      ],
    },
    {
      id: "why-twice",
      question: "공이 같은 높이에 두 번 있는 게 이상하지 않아요?",
      answer: [
        {
          type: "text",
          md: "이상하지 않아요. 공은 올라갔다가 다시 내려와요. 올라가는 길에 한 번, 내려오는 길에 한 번 같은 높이를 지나니 '언제 40 m인가?'의 답은 두 개예요. 이차방정식의 두 근이 이 두 순간이에요.",
        },
      ],
      children: [
        {
          id: "why-top-once",
          question: "가장 높은 곳에서는 왜 한 번만 지나요?",
          answer: [
            {
              type: "text",
              md: "가장 높은 곳에서는 올라가는 순간과 내려오는 순간이 겹쳐 하나가 돼요. 식으로는 $t^2 - 6t + 9 = (t - 3)^2 = 0$이라 두 근이 겹친 **중근**이에요.",
            },
          ],
          leadsTo: "m3-quadratic-equation",
        },
      ],
    },
    {
      id: "why-push-path",
      question: "길을 가장자리로 밀어도 왜 넓이가 같아요?",
      answer: [
        {
          type: "text",
          md: "남은 땅 조각들을 모양 그대로 옮겨 붙일 뿐이라 넓이가 바뀌지 않아요. 옮겨 붙이면 한 개의 직사각형이 되니 넓이를 $(20 - x)(15 - x)$로 한 번에 쓸 수 있어요.",
        },
      ],
      children: [
        {
          id: "why-overlap",
          question: "옮기지 않고 식으로 구하면요?",
          answer: [
            {
              type: "text",
              md: "전체 $20 \\times 15$에서 세로 길 $15x$와 가로 길 $20x$를 빼면, 두 길이 겹친 $x^2$을 두 번 뺀 셈이라 한 번 더해야 해요. $300 - 35x + x^2$은 $(20 - x)(15 - x)$를 전개한 식과 같아요.",
            },
          ],
          leadsTo: "m3-polynomial-multiplication",
        },
      ],
    },
    {
      id: "why-set-up",
      question: "식을 어떻게 세워야 할지 모르겠어요.",
      answer: [
        {
          type: "text",
          md: "구하려는 것을 $x$로 놓은 다음, 문제에서 **같다고 말하는 두 가지**를 찾아요. '넓이가 204', '곱이 156', '높이가 40'처럼요. 그 한쪽을 $x$로 나타내고 등호로 이으면 방정식이 돼요. 그림을 그리면 길이를 $x$로 나타내기 쉬워요.",
        },
      ],
      children: [
        {
          id: "why-linear-same",
          question: "일차방정식 활용이랑 같은 방법이에요?",
          answer: [
            {
              type: "text",
              md: "네, 세우는 방법은 똑같아요. 다른 점은 식에 $x^2$이 생겨 근이 두 개 나올 수 있다는 것, 그래서 마지막 확인 단계가 더 중요하다는 것뿐이에요.",
            },
          ],
          leadsTo: "m1-linear-equation-application",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "consecutive-even",
      title: "연속하는 두 짝수",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "연속하는 두 짝수(자연수)의 곱이 80이에요. 두 수 중 **작은 수**를 구해 보세요.",
        answer: 8,
        hints: ["작은 수를 $x$라 하면 큰 수는 $x + 2$예요.", "$x^2 + 2x - 80 = 0$을 인수분해해요."],
        explain: "$x(x + 2) = 80$에서 $x^2 + 2x - 80 = (x + 10)(x - 8) = 0$이라 $x = -10$ 또는 $x = 8$이에요. 자연수이므로 8이고, 두 수는 8과 10이에요.",
      },
    },
    {
      id: "bigger-square",
      title: "늘어난 정사각형",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "정사각형의 한 변을 3 cm 늘였더니 넓이가 $64\\text{ cm}^2$가 되었어요. 처음 정사각형의 한 변은 몇 cm일까요?",
        answer: 5,
        unit: "cm",
        hints: ["처음 한 변을 $x$ cm라 하면 $(x + 3)^2 = 64$예요."],
        explain: "$(x + 3)^2 = 64$에서 $x + 3 = \\pm 8$, $x = 5$ 또는 $x = -11$이에요. 길이는 양수이므로 5 cm예요.",
      },
    },
    {
      id: "ball-first-time",
      title: "처음으로 60 m",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "초속 40 m로 똑바로 위로 던진 공의 $t$초 뒤 높이는 $(40t - 5t^2)$ m예요. 공이 **처음으로** 높이 60 m에 닿는 것은 몇 초 뒤일까요?",
        answer: 2,
        unit: "초",
        hints: ["$40t - 5t^2 = 60$을 정리하고 양변을 5로 나눠요.", "$t^2 - 8t + 12 = 0$의 두 근 중 '처음'은 어느 것일까요?"],
        explain: "$t^2 - 8t + 12 = (t - 2)(t - 6) = 0$이라 $t = 2$ 또는 $t = 6$이에요. 2초 뒤 올라가며 한 번, 6초 뒤 내려오며 한 번 지나니 처음은 2초 뒤예요.",
      },
    },
    {
      id: "garden-puzzle",
      title: "길의 폭 맞추기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "가로 16 m, 세로 12 m인 땅에 폭이 같은 길을 가로·세로로 하나씩 내서 남은 땅의 넓이가 $140\\text{ m}^2$가 되게 해 보세요.",
        widget: "QuadraticGardenPath",
        params: { mode: "cross", W: 16, H: 12, x: 1, target: 140 },
        goal: (s) => {
          const g = garden(s);
          return !!g && g.hit && g.target === 140;
        },
        hints: ["$(16 - x)(12 - x) = 140$을 세워 봐요.", "$x^2 - 28x + 52 = 0$이에요. 두 근 중 땅 안에 들어가는 것은?"],
        explain: "$(16 - x)(12 - x) = 140$에서 $x^2 - 28x + 52 = (x - 2)(x - 26) = 0$이에요. 폭 26 m는 땅보다 넓으니 길의 폭은 2 m예요. 확인: $14 \\times 10 = 140$.",
      },
    },
    {
      id: "diagonals",
      title: "대각선이 35개",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$n$각형의 대각선의 개수는 $\\frac{n(n - 3)}{2}$개예요. 대각선이 35개인 다각형은 몇각형일까요?",
        answer: 10,
        unit: "각형",
        hints: ["$\\frac{n(n - 3)}{2} = 35$의 양변에 2를 곱해요.", "$n^2 - 3n - 70 = 0$을 인수분해해요."],
        explain: "$n(n - 3) = 70$에서 $n^2 - 3n - 70 = (n - 10)(n + 7) = 0$이라 $n = 10$ 또는 $n = -7$이에요. $n$은 3 이상의 자연수이므로 십각형이에요. 확인: $\\frac{10 \\times 7}{2} = 35$.",
      },
    },
    {
      id: "irrational-side",
      title: "근호가 남는 길이",
      level: 3,
      question: {
        kind: "choice",
        prompt: "가로가 세로보다 4 m 긴 직사각형 모양 텃밭의 넓이가 $20\\text{ m}^2$예요. 세로의 길이는 몇 m일까요?",
        choices: ["$(-2 + 2\\sqrt{6})$ m", "$(-2 - 2\\sqrt{6})$ m", "$(2 + 2\\sqrt{6})$ m", "$(-2 + \\sqrt{6})$ m"],
        answer: 0,
        hints: ["세로를 $x$ m라 하면 $x(x + 4) = 20$이에요.", "$x^2 + 4x - 20 = 0$에서 $(x + 2)^2 = 24$예요. $\\sqrt{24}$를 간단히 해요."],
        explain: "$(x + 2)^2 = 24$에서 $x = -2 \\pm 2\\sqrt{6}$이에요. 길이는 양수여야 하므로 세로는 $(-2 + 2\\sqrt{6})$ m(약 2.90 m)예요. $-2 + \\sqrt{6} \\approx 0.45$를 넣으면 넓이가 20이 되지 않아요.",
      },
    },
  ],

  outro: [
    {
      scene: "sports",
      actors: [{ who: "minseo", mood: "happy" }, { who: "doyun", mood: "happy", pose: "point" }],
      prop: { item: "paper", label: "$(t - 2)(t - 4) = 0$" },
      lines: [
        { who: "minseo", text: "올라갈 때 2초, 내려올\u00a0때 4초. 둘 다 답이었어." },
        { who: "doyun", text: "던진 공은 같은 높이를 오가며 지나니까!" },
      ],
    },
    {
      scene: "sports",
      actors: [{ who: "harin", mood: "thinking" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "harin", text: "그런데 땅에 길을 낼 때는 왜 $x = 32$를 버렸어요?" },
        { who: "pago", text: "땅보다 넓은 길은 없으니까요. 근마다 상황을 따져요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "M3PathWidthCheck" },
    line: "근을 구하면 상황에 맞는지 따져요. 공은 두\u00a0근이 다 답, 땅보다 넓은 길의 근은 버려요.",
  },
};

export default lesson;
