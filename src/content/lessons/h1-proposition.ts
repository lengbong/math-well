/**
 * 명제와 조건(고1 공통수학2).
 * 한 가지 그림을 끝까지 쓴다: 명제 = 포함 관계 그림.
 * 조건 p를 참으로 만드는 구슬이 보라 주머니 P(진리집합). 'p이면 q'가 참 ⇔ 보라 원이 파란 원 안에 쏙(P ⊂ Q).
 * 삐져나온 구슬은 빨강(반례). 실수 조건은 같은 그림을 수직선 위 막대로 옮긴다(SetLogicIntervalNest).
 */
import type { Lesson } from "@/content/types";
import type { SetLogicIncludeMapState } from "@/widgets/SetLogicIncludeMap";
import type { SetLogicIntervalNestState } from "@/widgets/SetLogicIntervalNest";

const map = (s: unknown): SetLogicIncludeMapState | null => (s && typeof s === "object" && "rel" in s && "aSubB" in s ? (s as SetLogicIncludeMapState) : null);
const bars = (s: unknown): SetLogicIntervalNestState | null => (s && typeof s === "object" && "pSubQ" in s && "p" in s ? (s as SetLogicIntervalNestState) : null);

const lesson: Lesson = {
  conceptId: "h1-proposition",

  hook: {
    title: "어느 말이 맞을까요?",
    comic: [
      {
        scene: "classroom",
        actors: [{ who: "minseo", mood: "proud", pose: "point" }, { who: "junho", mood: "happy", pose: "cheer" }],
        lines: [
          { who: "minseo", text: "4의 배수는 언제나 2의 배수야. 4,\u00a08,\u00a012 다 짝수잖아." },
          { who: "junho", text: "그럼 2의 배수도 언제나 4의 배수겠네!" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "harin", mood: "thinking", pose: "think" }, { who: "junho", mood: "proud" }],
        lines: [
          { who: "harin", text: "왜? 거꾸로 해도 맞는 거야?" },
          { who: "junho", text: "말을 뒤집어도 같은 두 낱말이니까 똑같지!" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "minseo", mood: "thinking", pose: "think" }, { who: "pago", pose: "peek", mood: "thinking" }],
        lines: [
          { who: "minseo", text: "말로만 하지 말고 하나씩 따져 보자." },
          { who: "pago", text: "두 친구의 말이 둘 다 언제나 맞을까요?" },
        ],
      },
    ],
    md: "말로 다투는 대신 **그림**으로 확인해 봐요. 보라 원은 4의 배수, 파란 원은 2의 배수예요. '역으로 바꾸기'를 누르면 준호의 말이 돼요. 빨간 구슬이 나타나는 쪽은 어느 쪽일까요?",
    widget: { widget: "SetLogicIncludeMap", params: { mode: "prop", a: "mul4", b: "mul2", swap: true, lock: true } },
  },

  steps: [
    {
      id: "proposition",
      title: "참·거짓을 가릴 수 있는 문장",
      blocks: [
        {
          type: "widget",
          widget: "SetLogicIncludeMap",
          params: { mode: "prop", single: true, quant: false, a: "prime", options: ["prime", "odd", "mul3", "div12"] },
          caption: "조건 'x는 소수'를 참으로 만드는 수가 원 안에 있어요. x가 3이면 참일까요? 4이면요?",
        },
        {
          type: "text",
          md: `"7은 소수이다"는 **참**, "9는 소수이다"는 **거짓**이에요. 이렇게 참인지 거짓인지 분명히 가릴 수 있는 문장이나 식을 **명제**라고 해요. 거짓인 문장도 명제예요.

그런데 "$x$는 소수이다"는 $x$에 무엇을 넣느냐에 따라 달라져요. 원 안의 수를 넣으면 참, 원 밖의 수를 넣으면 거짓이에요. 이런 문장이나 식을 **조건**이라 하고, 보통 $p$, $q$ 같은 소문자로 나타내요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "다음 가운데 **명제**인 것은 어느 것일까요?",
            choices: ["$x + 2 = 5$", "$3 + 2 = 6$", "수학은 재미있다", "$x$는 짝수이다"],
            answer: 1,
            hints: ["$x$가 들어 있으면 $x$에 따라 참·거짓이 달라져요.", "'재미있다'는 사람마다 달라요. 거짓인 식은 명제일까요?"],
            explain: "$3 + 2 = 6$은 **거짓**이라고 분명히 가릴 수 있으니 명제예요. $x + 2 = 5$와 '$x$는 짝수이다'는 조건, '수학은 재미있다'는 참·거짓을 가릴 수 없어서 명제가 아니에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "**거짓인 문장도 명제**예요. 명제는 '참인 문장'이 아니라 '참인지 거짓인지 가릴 수 있는 문장'이에요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "**명제**: 참·거짓이 정해진 문장. **조건**: 넣는 수에 따라 참·거짓이 바뀌는 문장(원 안의 수 → 참).",
        },
      ],
    },
    {
      id: "truth-set",
      title: "진리집합: 조건을 참으로 만드는 주머니",
      blocks: [
        {
          type: "widget",
          widget: "SetLogicIncludeMap",
          params: { mode: "prop", single: true, quant: false, notToggle: true, a: "div12", options: ["div12", "mul3", "odd", "le6"] },
          caption: "조건 p를 바꿔 보세요. 그다음 ‘아니다’로 보기 스위치를 켜면 어느 구슬이 굵게 보이나요?",
        },
        {
          type: "text",
          md: `전체집합 U(여기서는 1부터 12까지)의 원소 가운데 조건 $p$를 참이 되게 하는 것의 집합을 $p$의 **진리집합**이라 해요. 조건은 소문자 $p$, 진리집합은 대문자 $P$로 써요. 보라 원이 바로 $P$예요.

"$p$가 아니다"를 $p$의 **부정**이라 하고 $\\mathord{\\sim}p$로 써요. $\\mathord{\\sim}p$를 참으로 만드는 수는 **원 바깥**에 있어요. 그래서 $\\mathord{\\sim}p$의 진리집합은 $P^{C}$예요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "전체집합이 $U = \\{1, 2, 3, \\cdots, 10\\}$이고 조건 $p$가 '$x$는 3의 배수이다'일 때, $\\mathord{\\sim}p$의 진리집합의 원소는 몇 개일까요?",
            answer: 7,
            unit: "개",
            hints: ["먼저 $P$를 구해요: 10 이하의 3의 배수.", "$\\mathord{\\sim}p$의 진리집합은 $P$의 바깥, 곧 $P^{C}$예요."],
            explain: "$P = \\{3, 6, 9\\}$이니 $P^{C} = \\{1, 2, 4, 5, 7, 8, 10\\}$으로 7개예요.",
          },
        },
        {
          type: "reveal",
          label: "더 알아보기: '그리고', '또는'의 진리집합",
          blocks: [
            {
              type: "widget",
              widget: "SetLogicRegionPainter",
              params: { names: ["P", "Q"] },
              caption: "p: x는 짝수, q: x는 3의 배수예요. 'p 그리고 q'를 참으로 만드는 칸은 어디일까요?",
            },
            {
              type: "text",
              md: "'$p$ **그리고** $q$'의 진리집합은 두 원이 겹친 $P \\cap Q$, '$p$ **또는** $q$'의 진리집합은 두 원 통째인 $P \\cup Q$예요. 집합의 연산이 그대로 쓰여요.",
            },
          ],
        },
        {
          type: "callout",
          tone: "idea",
          md: "조건 $p$ ↔ 진리집합 $P$(원 안). 부정 $\\mathord{\\sim}p$ ↔ $P^{C}$(원 바깥). 'p 그리고 q' ↔ $P \\cap Q$, 'p 또는 q' ↔ $P \\cup Q$.",
        },
      ],
    },
    {
      id: "implication",
      title: "p이면 q: 작은 원이 큰 원 안에",
      blocks: [
        {
          type: "widget",
          widget: "SetLogicIncludeMap",
          params: { mode: "prop", a: "mul4", b: "mul2", swap: true, options: ["mul4", "mul2", "mul3", "mul6", "div12", "odd"] },
          caption: "p: 4의 배수, q: 2의 배수일 때 보라 원은 어디에 있나요? '역으로 바꾸기'를 누르면 무엇이 빨개지나요?",
        },
        {
          type: "anim",
          anim: "H1PropositionSwapCounter",
          caption: "가정의 구슬이 모두 결론의 원 안에 있나요? 역으로 바꾸면 무엇이 달라지나요?",
        },
        {
          type: "text",
          md: `"$p$이면 $q$이다"를 $p \\to q$로 쓰고, $p$를 **가정**, $q$를 **결론**이라고 해요.

$p \\to q$가 참이라는 것은 $p$를 만족하는 수가 **모두** $q$도 만족한다는 뜻이에요. 그림에서는 **보라 원 P가 파란 원 Q 안에 쏙** 들어간 모양, 곧 $P \\subset Q$예요.
보라 원에서 삐져나와 Q 밖에 있는 구슬(빨강)이 하나라도 있으면 거짓이에요. 이런 예를 **반례**라고 해요. "2의 배수이면 4의 배수이다"의 반례는 2, 6, 10이에요.`,
        },
        {
          type: "check",
          key: "implication.2",
          question: {
            kind: "choice",
            prompt: "$x$가 자연수일 때, 다음 가운데 **거짓**인 명제는 어느 것일까요?",
            choices: ["$x$가 6의 약수이면 $x$는 12의 약수이다", "$x$가 6의 배수이면 $x$는 3의 배수이다", "$x$가 4의 약수이면 $x$는 짝수이다", "$x$가 8의 배수이면 $x$는 4의 배수이다"],
            answer: 2,
            hints: ["보라 주머니의 구슬을 하나씩 파란 주머니에 넣어 보세요.", "4의 약수 $\\{1, 2, 4\\}$의 구슬이 모두 짝수인가요?"],
            explain: "4의 약수 $\\{1, 2, 4\\}$ 가운데 1은 짝수가 아니에요. $x = 1$이 반례라서 거짓이에요. 나머지는 보라 원이 파란 원 안에 쏙 들어가요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$p \\to q$가 참 ⇔ $P \\subset Q$. 거짓임을 보이려면 반례(P에 있지만 Q 밖에 있는 것) **하나**면 충분해요.",
        },
      ],
    },
    {
      id: "real-line",
      title: "수가 끝없이 많을 때: 수직선 막대",
      blocks: [
        {
          type: "widget",
          widget: "SetLogicIntervalNest",
          params: { p: { kind: "gt", a: 3 }, q: { kind: "gt", a: 1 }, min: -3, max: 6 },
          caption: "보라 막대 P가 파란 그림자 Q 안에 들어가 있나요? p의 경계를 왼쪽으로 끌어 빨간 반례가 생기게 해 보세요.",
        },
        {
          type: "text",
          md: `실수 $x$에 대한 조건은 구슬로 늘어놓을 수 없어요. 그래서 진리집합을 수직선 위 **막대**로 그려요. ●는 그 수를 포함, ○는 포함하지 않는다는 뜻이에요.

$x > 3$인 수는 모두 $x > 1$이에요. 보라 막대가 파란 그림자 안에 다 들어가니 "$x > 3$이면 $x > 1$이다"는 참이에요. 거꾸로 "$x > 1$이면 $x > 3$이다"는 2가 반례라서 거짓이에요.`,
        },
        {
          type: "widget",
          widget: "SetLogicIntervalNest",
          params: { p: { kind: "pts", pts: [-2, 2], tex: "x^2 = 4" }, q: { kind: "eq", a: 2 }, min: -3, max: 3, lock: true },
          caption: "p: x² = 4의 진리집합은 점 두 개예요. 어느 점이 빨간가요?",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "명제 '$x^2 = 4$이면 $x = 2$이다'에 대한 설명으로 옳은 것은 어느 것일까요?",
            choices: ["참이다", "거짓이고, 반례는 $x = 2$이다", "거짓이고, 반례는 $x = -2$이다", "거짓이고, 반례는 $x = 4$이다"],
            answer: 2,
            hints: ["$x^2 = 4$를 만족하는 $x$는 몇 개인가요?", "반례는 가정 $x^2 = 4$는 만족하는데 결론 $x = 2$는 만족하지 않는 수예요."],
            explain: "$x^2 = 4$의 진리집합은 $\\{-2, 2\\}$이고 $x = 2$의 진리집합은 $\\{2\\}$예요. $-2$가 삐져나오니 거짓이고, 반례는 $x = -2$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "실수 조건도 그림은 같아요. **보라 막대가 파란 그림자 안에 다 들어가면 참**, 삐져나온 빨간 부분의 수가 반례예요.",
        },
      ],
    },
    {
      id: "quantifiers",
      title: "'모든'과 '어떤'",
      blocks: [
        {
          type: "widget",
          widget: "SetLogicIncludeMap",
          params: { mode: "prop", single: true, a: "le6", options: ["le6", "odd", "prime", "all", "gt8"] },
          caption: "'모든 x에 대하여'가 참이 되는 조건을 찾아보세요. 원 안에 무엇이 들어가야 할까요?",
        },
        {
          type: "text",
          md: `"**모든** $x$에 대하여 $p$이다"가 참이려면 U의 구슬이 **모두** 원 안에 있어야 해요. 곧 $P = U$일 때 참이에요.

"**어떤** $x$에 대하여 $p$이다"는 원 안에 구슬이 **하나라도** 있으면 참이에요. 곧 $P \\neq \\varnothing$일 때 참이에요.

'모든'을 부정하면 '원 밖에 구슬이 하나라도 있다', 곧 "어떤 $x$에 대하여 $\\mathord{\\sim}p$이다"가 돼요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "전체집합이 $U = \\{1, 2, 3, 4\\}$일 때 **참**인 명제는 어느 것일까요?",
            choices: ["모든 $x$에 대하여 $x^2 \\le 10$이다", "어떤 $x$에 대하여 $x + 1 = 6$이다", "모든 $x$에 대하여 $x < 5$이다", "어떤 $x$에 대하여 $x > 4$이다"],
            answer: 2,
            hints: ["U의 수 1, 2, 3, 4를 하나씩 넣어 보세요.", "'모든'은 하나도 빠짐없이, '어떤'은 하나라도."],
            explain: "1, 2, 3, 4는 모두 5보다 작으니 참이에요. $4^2 = 16 > 10$이라 첫째는 거짓, $x + 1 = 6$인 $x = 5$는 U에 없고, 4보다 큰 수도 U에 없어요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "\"모든 학생이 안경을 썼다\"의 부정은 \"모든 학생이 안경을 쓰지 않았다\"가 **아니에요.** \"안경을 쓰지 않은 학생이 **적어도 한 명** 있다\"예요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "'모든 x에 대하여 p' 참 ⇔ $P = U$. '어떤 x에 대하여 p' 참 ⇔ $P \\neq \\varnothing$. '모든'의 부정 = '어떤 … 아니다'.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-false-proposition",
      question: "왜 거짓인 문장도 명제예요?",
      answer: [
        {
          type: "text",
          md: "명제에서 중요한 것은 '참이냐'가 아니라 '**가릴 수 있느냐**'예요. \"3 + 2 = 6\"은 틀렸다고 누구나 똑같이 말할 수 있으니 명제예요. 수학은 이렇게 분명히 가릴 수 있는 문장만 다뤄요.",
        },
      ],
      children: [
        {
          id: "why-not-proposition",
          question: "'수학은 재미있다'는 왜 명제가 아니에요?",
          answer: [
            {
              type: "text",
              md: "재미있다는 사람마다 달라서 참인지 거짓인지 하나로 정할 수 없어요. 집합에서 '키 큰 학생의 모임'이 집합이 아니었던 것과 같은 이유예요. 기준이 분명해야 해요.",
            },
          ],
          leadsTo: "h1-set",
        },
      ],
    },
    {
      id: "why-subset",
      question: "왜 $p \\to q$가 참이면 $P \\subset Q$예요?",
      answer: [
        {
          type: "text",
          md: "$p \\to q$가 참이라는 것은 '$p$를 만족하는 수는 **언제나** $q$도 만족한다'는 뜻이에요. $p$를 만족하는 수는 $P$의 원소, $q$를 만족하는 수는 $Q$의 원소이니 '$P$의 원소는 모두 $Q$의 원소', 곧 $P \\subset Q$예요.",
        },
      ],
      children: [
        {
          id: "why-one-counter",
          question: "반례가 딱 하나만 있어도 거짓이에요?",
          answer: [
            {
              type: "text",
              md: "네. '언제나 그렇다'고 말했는데 한 번이라도 아니면 그 말은 틀린 거예요. \"우리 반 학생은 모두 안경을 썼다\"는 안경을 안 쓴 학생 한 명만 있어도 거짓이에요.",
            },
          ],
          children: [
            {
              id: "why-how-true",
              question: "그럼 참인 건 어떻게 확인해요? 수를 다 넣어 볼 수는 없잖아요.",
              answer: [
                {
                  type: "text",
                  md: "맞아요. 실수처럼 끝없이 많으면 하나씩 넣어 볼 수 없어요. 그래서 '어떤 수를 넣어도 성립한다'는 것을 보여 주는 **증명**이 필요해요. 다음다음 레슨에서 배워요. 먼저 부분집합의 뜻부터 단단히 해 두세요.",
                },
              ],
              leadsTo: "h1-set",
            },
          ],
        },
      ],
    },
    {
      id: "why-negate-all",
      question: "왜 '모든'의 부정이 '어떤 … 아니다'예요?",
      answer: [
        {
          type: "text",
          md: "'모든 구슬이 원 안에 있다'가 틀리려면 원 **밖에 구슬이 하나만** 있어도 돼요. 모든 구슬이 밖에 있을 필요는 없어요. 그래서 '모든 $x$에 대하여 $p$'의 부정은 '어떤 $x$에 대하여 $\\mathord{\\sim}p$'예요.",
        },
        { type: "widget", widget: "SetLogicIncludeMap", params: { mode: "prop", single: true, notToggle: true, notView: true, a: "le6", options: ["le6", "all", "odd"] }, caption: "‘아니다’로 보기가 켜져 있어요. 원 밖에 구슬이 하나라도 있나요?" },
      ],
      children: [
        {
          id: "why-negate-some",
          question: "그럼 '어떤'의 부정은요?",
          answer: [
            {
              type: "text",
              md: "'원 안에 구슬이 하나라도 있다'가 틀리려면 원 안이 **텅 비어야** 해요. 곧 모든 구슬이 밖에 있어야 해요. 그래서 '어떤 $x$에 대하여 $p$'의 부정은 '모든 $x$에 대하여 $\\mathord{\\sim}p$'예요. 빈 주머니, 곧 $P = \\varnothing$이에요.",
            },
          ],
          leadsTo: "h1-set-operations",
        },
      ],
    },
    {
      id: "why-use",
      question: "명제는 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "주장이 맞는지 따지는 모든 곳에서 써요. \"이 약을 먹으면 반드시 낫는다\" 같은 광고 문구는 반례 한 명으로 거짓이 돼요. 수학의 모든 정리도 '$p$이면 $q$이다' 꼴의 명제예요.",
        },
        {
          type: "callout",
          tone: "story",
          title: "프로그램의 if",
          md: "컴퓨터 프로그램에 쓰는 '만약 x > 3이면 …'도 조건이에요. 이 조건이 참이 되는 입력의 모임이 진리집합이고, 그 범위를 수직선 막대처럼 그려 보면 빠진 경우가 없는지 확인하기 쉬워요.",
        },
      ],
      children: [
        {
          id: "why-inequality-truth",
          question: "부등식의 해도 진리집합이에요?",
          answer: [
            {
              type: "text",
              md: "네. '$2x - 1 > 5$'는 $x$에 따라 참·거짓이 바뀌는 조건이고, 이 조건을 참으로 만드는 $x$의 모임, 곧 부등식의 해 $x > 3$이 진리집합이에요. 수직선에 해를 나타내던 것이 진리집합 막대예요.",
            },
          ],
          leadsTo: "m2-linear-inequality",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "pick-proposition",
      title: "명제 고르기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "다음 가운데 **명제**인 것은 어느 것일까요?",
        choices: ["$2x - 1 = 3$", "7은 짝수이다", "$x > 5$", "좋은 노래"],
        answer: 1,
        hints: ["참이든 거짓이든 하나로 정해지는 문장을 찾아요."],
        explain: "'7은 짝수이다'는 거짓으로 분명히 정해지니 명제예요. $2x - 1 = 3$과 $x > 5$는 $x$에 따라 바뀌는 조건이고, '좋은 노래'는 문장도 아니고 기준도 없어요.",
      },
    },
    {
      id: "make-true",
      title: "참이 되게 고르기",
      level: 1,
      question: {
        kind: "puzzle",
        prompt: "전체집합은 1부터 12까지의 자연수, 조건 p는 'x는 6의 배수'예요. 조건 q를 골라 **$p \\to q$가 참**이 되게 해 보세요.",
        widget: "SetLogicIncludeMap",
        params: { mode: "prop", a: "mul6", b: "mul4", lock: ["a"], options: ["mul4", "odd", "mul3", "prime", "div6"] },
        goal: (s) => {
          const m = map(s);
          return !!m && m.a === "mul6" && m.aSubB;
        },
        hints: ["빨간 구슬(반례)이 하나도 없게 해요.", "$P = \\{6, 12\\}$를 모두 담는 파란 주머니는 무엇일까요?"],
        explain: "$P = \\{6, 12\\}$의 원소는 모두 3의 배수라서 $P \\subset Q$, 곧 '6의 배수이면 3의 배수이다'는 참이에요. 4의 배수는 6을, 6의 약수는 12를 담지 못해요.",
      },
    },
    {
      id: "counter-sum",
      title: "반례를 모두",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$x$가 자연수일 때, 명제 '$x$가 18의 약수이면 $x$는 6의 약수이다'의 **반례를 모두 더한** 값을 구해 보세요.",
        answer: 27,
        hints: ["$P$ = 18의 약수, $Q$ = 6의 약수를 각각 늘어놓아요.", "반례는 $P$에는 있지만 $Q$에는 없는 수, 곧 $P - Q$예요."],
        explain: "$P = \\{1, 2, 3, 6, 9, 18\\}$, $Q = \\{1, 2, 3, 6\\}$이라 반례는 $P - Q = \\{9, 18\\}$이에요. $9 + 18 = 27$이에요.",
      },
    },
    {
      id: "fit-bar",
      title: "그림자 안에 쏙",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "q는 $1 < x < 4$예요. 조건 p를 '$a \\le x \\le b$' 꼴로 두고 두 끝점을 옮겨 **$p \\to q$가 참**이 되게 해 보세요. 단, $a$와 $b$는 정수이고 $a < b$예요.",
        widget: "SetLogicIntervalNest",
        params: { p: { kind: "cc", a: 0, b: 5 }, q: { kind: "oo", a: 1, b: 4 }, min: -1, max: 6, lock: ["q"] },
        goal: (s) => {
          const b = bars(s);
          return !!b && b.pSubQ && b.p.kind === "cc" && (b.p.b ?? 0) > (b.p.a ?? 0);
        },
        hints: ["보라 막대의 ● 끝점은 그 수를 포함해요. 파란 막대의 ○ 끝점은 포함하지 않아요.", "$a = 1$이면 $x = 1$이 반례가 돼요. 1은 q를 만족하나요?"],
        explain: "$1 < x < 4$는 1과 4를 포함하지 않아요. 그래서 ●인 끝점은 1보다 크고 4보다 작아야 해서 $a = 2$, $b = 3$이에요. $2 \\le x \\le 3$이면 언제나 $1 < x < 4$예요.",
      },
    },
    {
      id: "always-positive",
      title: "모든 실수에 대하여",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "명제 '모든 실수 $x$에 대하여 $x^2 + 2ax + 4 > 0$이다'가 참이 되도록 하는 **정수** $a$는 모두 몇 개일까요?",
        answer: 3,
        unit: "개",
        hints: ["'모든 실수 $x$'에서 참이려면 $y = x^2 + 2ax + 4$의 그래프가 언제나 $x$축보다 위에 있어야 해요.", "그래프가 $x$축과 만나지 않을 조건은 판별식 $D < 0$이에요."],
        explain: "포물선이 $x$축과 만나지 않아야 하므로 $\\frac{D}{4} = a^2 - 4 < 0$, 곧 $-2 < a < 2$예요. 정수 $a$는 $-1, 0, 1$로 3개예요.",
      },
    },
  ],
  outro: [
    {
      scene: "classroom",
      actors: [{ who: "minseo", mood: "happy", pose: "point" }, { who: "junho", mood: "surprised" }],
      lines: [
        { who: "minseo", text: "역으로 바꾸니 2,\u00a06,\u00a010이 빨갛게 삐져나왔어." },
        { who: "junho", text: "6은 2의 배수인데 4의 배수가 아니구나!" },
      ],
    },
    {
      scene: "classroom",
      actors: [{ who: "harin", mood: "thinking", pose: "think" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "harin", text: "말을 뒤집으면 참이 거짓이 될 수도 있네." },
        { who: "pago", text: "맞아요. 반례가 하나만 있어도 '언제나'는 거짓이에요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "H1PropositionSwapCounter" },
    tex: "p \\to q\\text{가 참} \\iff P \\subset Q",
    line: "조건을 참으로 만드는 모임이 진리집합이에요. '$p$이면 $q$'는 반례가 하나라도 있으면 거짓이에요.",
  },
};

export default lesson;
