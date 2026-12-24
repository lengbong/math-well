/**
 * 절댓값과 수의 대소(중1). 0까지의 거리를 막대로 보며 절댓값을 정의하고,
 * 음수끼리는 막대가 긴 쪽이 더 작다는 것을 끌어 보며 알아챈다.
 * 색은 앞 레슨과 같다: 양수 쪽 주황, 음수 쪽 파랑. 범위(이상·미만)는 꽉 찬 점·빈 점으로 본다(M1IntRangeLine).
 */
import type { Lesson } from "@/content/types";
import type { AbsoluteDistanceLineState } from "@/widgets/AbsoluteDistanceLine";
import type { M1IntRangeLineState } from "@/widgets/M1IntRangeLine";

type Compare = Extract<AbsoluteDistanceLineState, { mode: "compare" }>;
const cmp = (s: unknown): Compare | null =>
  s && typeof s === "object" && "mode" in s && (s as { mode: unknown }).mode === "compare" ? (s as Compare) : null;
const range = (s: unknown): M1IntRangeLineState | null =>
  s && typeof s === "object" && "includeFrom" in s && "integers" in s ? (s as M1IntRangeLineState) : null;

const lesson: Lesson = {
  conceptId: "m1-absolute-value",

  hook: {
    title: "어느 도시가 더 추울까",
    comic: [
      {
        scene: "street",
        narration: "어느 겨울 아침",
        actors: [{ who: "harin", mood: "happy", pose: "point" }, { who: "junho", mood: "surprised" }],
        prop: { item: "phone", label: "철원 $-5$ ℃ · 서울 $-2$ ℃" },
        lines: [
          { who: "harin", text: "5가 2보다 크니까 $-5$가 $-2$보다 큰 수 아니야?" },
          { who: "junho", text: "철원이 더 추운데, 더 큰 수라고?" },
        ],
      },
      {
        scene: "street",
        actors: [{ who: "harin", mood: "thinking" }, { who: "pago", pose: "peek", mood: "thinking" }],
        lines: [{ who: "pago", text: "$-5$와 $-2$ 가운데 어느 쪽이 더 큰 수일까요?" }],
      },
    ],
    md: "아래 수직선의 A는 철원, B는 서울이에요. 두 점을 끌어 보며 막대 길이와 점이 놓인 자리를 함께 살펴보세요.",
    widget: { widget: "AbsoluteDistanceLine", params: { mode: "compare", a: -5, b: -2 } },
  },

  steps: [
    {
      id: "distance",
      title: "0까지의 거리",
      blocks: [
        {
          type: "widget",
          widget: "AbsoluteDistanceLine",
          params: { mode: "mirror", a: 3 },
          caption: "점 A를 끌어 보세요. A를 +3에서 −3으로 옮기면 막대 길이가 달라지나요?",
        },
        {
          type: "text",
          md: "막대는 A에서 **0까지의 거리**예요. 오른쪽으로 뻗은 주황 막대든 왼쪽으로 뻗은 파란 막대든, 길이는 방향과 상관없이 늘 0 이상이에요.",
        },
        {
          type: "text",
          md: "이 막대의 길이, 곧 수직선에서 어떤 수를 나타내는 점과 0 사이의 거리를 그 수의 **절댓값**이라고 해요. 기호 $|\\ \\ |$를 써서 나타내요.",
        },
        { type: "math", tex: "|+3| = 3, \\qquad |-3| = 3, \\qquad |0| = 0" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$|-7|$의 값을 구해 보세요.",
            answer: 7,
            hints: ["−7은 0에서 몇 칸 떨어져 있나요?"],
            explain: "−7은 0에서 왼쪽으로 7칸 떨어져 있으니 $|-7| = 7$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "절댓값은 **거리**라서 0이거나 양수예요. 양수와 음수의 절댓값은 그 수에서 **부호를 뗀 수**와 같아요.",
        },
      ],
    },
    {
      id: "same-abs",
      title: "절댓값이 같은 두 수",
      blocks: [
        {
          type: "widget",
          widget: "AbsoluteDistanceLine",
          params: { mode: "mirror", a: 4, min: -8, max: 8 },
          caption: "A를 여러 곳으로 옮겨 보세요. 막대 길이가 같은 점은 늘 몇 개인가요? A를 0에 두면요?",
        },
        {
          type: "text",
          md: "빈 점(반대쪽 점)은 0을 사이에 두고 A와 **같은 거리**만큼 떨어져 있어요. 0이 거울처럼 가운데에 서 있는 셈이에요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "절댓값이 4인 수를 모두 고른 것은 어느 것일까요?",
            choices: ["4", "−4", "4와 −4", "없어요"],
            answer: 2,
            hints: ["0에서 거리가 4인 점은 0의 오른쪽에만 있을까요?"],
            explain: "0에서 오른쪽으로 4만큼 간 $+4$와 왼쪽으로 4만큼 간 $-4$, 두 수의 절댓값이 모두 4예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "절댓값이 양수 $a$인 수는 $+a$와 $-a$, **두 개**예요. 절댓값이 0인 수는 **0 하나뿐**이에요.",
        },
      ],
    },
    {
      id: "compare",
      title: "어느 쪽이 더 클까",
      blocks: [
        {
          type: "widget",
          widget: "AbsoluteDistanceLine",
          params: { mode: "compare", a: -5, b: -2 },
          caption: "A는 철원(−5 ℃), B는 서울(−2 ℃)이에요. 둘 다 음수일 때, 막대가 긴 쪽은 수직선의 어느 쪽에 있나요?",
        },
        {
          type: "anim",
          anim: "M1AbsNegativeOrder",
          caption: "철원이 1 ℃씩 따뜻해지는 모습과, 두 막대를 0 너머로 뒤집은 모습을 견주어 보세요.",
        },
        {
          type: "check",
          key: "compare.see",
          question: {
            kind: "choice",
            prompt: "$-9$, $-4$, $1$ 가운데 **가장 작은** 수는 어느 것일까요?",
            choices: ["$-4$", "$-9$", "$1$"],
            answer: 1,
            hints: ["수직선에서 가장 왼쪽에 놓이는 수를 찾아요.", "음수는 0에서 멀수록 어떻게 될까요?"],
            explain: "$-9$는 0에서 왼쪽으로 가장 멀리 있어요. 작은 수부터 쓰면 $-9 < -4 < 1$이에요.",
          },
        },
        {
          type: "text",
          md: "온도계를 눕히면 수직선이었죠. 위(더 따뜻한 쪽)가 오른쪽이 되었으니, 수직선에서는 **오른쪽에 있는 수가 더 커요.** 막대 길이(절댓값)가 아니라 **어느 쪽에 있는지**로 대소를 정해요.",
        },
        {
          type: "check",
          key: "compare.2",
          question: {
            kind: "choice",
            prompt: "$-5$와 $-2$의 대소를 바르게 나타낸 것은 어느 것일까요?",
            choices: ["$-5 > -2$", "$-5 < -2$", "$-5 = -2$", "비교할 수 없어요"],
            answer: 1,
            hints: ["두 수 가운데 수직선의 오른쪽에 있는 것은?"],
            explain: "$-2$가 $-5$보다 오른쪽에 있으니 $-5 < -2$예요. 절댓값은 $|-5| = 5$로 더 크지만, 음수에서는 절댓값이 클수록 0에서 왼쪽으로 더 멀리 있어서 더 작아요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "수의 대소",
          md: `- (음수) < 0 < (양수)
- 양수끼리는 절댓값이 **큰** 수가 커요.
- 음수끼리는 절댓값이 **큰** 수가 **작아요**.`,
        },
        {
          type: "callout",
          tone: "warn",
          md: "하린처럼 부호를 떼고 비교하면 음수에서 거꾸로 돼요. 음수를 비교할 때는 '0에서 왼쪽으로 **더 멀리 간 쪽이 더 작다**'를 떠올려요. 더 추운 −5 ℃가 더 낮은 온도인 것과 같아요.",
        },
      ],
    },
    {
      id: "inequality",
      title: "부등호로 나타내기",
      blocks: [
        {
          type: "widget",
          widget: "M1IntRangeLine",
          params: { from: -1, to: 2, includeFrom: false, includeTo: true },
          caption: "‘포함’ 스위치를 켜고 꺼 보세요. 끝 점이 꽉 찬 점(●)과 빈 점(○)으로 바뀔 때, 초록 점(범위 안의 정수)은 어떻게 달라지나요?",
        },
        {
          type: "text",
          md: `그림에 이름을 붙여요. 어떤 수를 $x$라고 할 때,

- 꽉 찬 점 ●(그 수를 **포함**): $x \\ge 2$는 2 **이상**(2보다 작지 않다), $x \\le 2$는 2 **이하**(2보다 크지 않다)
- 빈 점 ○(그 수를 **포함하지 않음**): $x > 2$는 2 **초과**, $x < 2$는 2 **미만**

부등호 $\\le$, $\\ge$의 아래 줄 하나가 '같아도 된다(포함)'는 표시예요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "'x는 −2보다 작지 않고 3보다 작다'를 부등호로 바르게 나타낸 것은 어느 것일까요?",
            choices: ["$-2 < x < 3$", "$-2 \\le x < 3$", "$-2 < x \\le 3$", "$-2 \\le x \\le 3$"],
            answer: 1,
            hints: ["'작지 않다'는 '크거나 같다'와 같은 뜻이에요."],
            explain: "'−2보다 작지 않다'는 $x \\ge -2$, '3보다 작다'는 $x < 3$이에요. 합치면 $-2 \\le x < 3$이에요. 이 범위의 정수는 $-2, -1, 0, 1, 2$로 5개예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "'이상·이하'와 '작지 않다·크지 않다'는 **경계의 수를 포함**(●)하고, '초과·미만'은 포함하지 않아요(○).",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "범위 안의 정수가 **절댓값이 3 이하인 정수**(−3부터 3까지)와 똑같아지게 만들어 보세요. 단, 양 끝은 **포함하지 않아야** 해요(○).",
            widget: "M1IntRangeLine",
            params: { from: -1, to: 2, includeFrom: false, includeTo: true },
            goal: (s) => {
              const r = range(s);
              return !!r && !r.includeFrom && !r.includeTo && r.integers.join(",") === "-3,-2,-1,0,1,2,3";
            },
            hints: ["−3과 3은 범위 안에 들어가야 하는데, 끝 점은 포함하지 않아요. 그럼 끝 점은 −3, 3보다 한 칸 바깥이어야 해요.", "오른쪽 끝의 ‘포함’ 스위치도 꺼야 해요."],
            explain: "양 끝을 포함하지 않으려면 끝 점을 −4와 4에 두어야 해요. 그러면 $-4 < x < 4$, 곧 '−4 초과 4 미만'이고 그 안의 정수는 −3부터 3까지 7개예요. '−3 이상 3 이하'와 같은 정수들이에요.",
          },
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-neg-smaller",
      question: "−5에는 5가 들어 있는데 왜 −2보다 작아요?",
      answer: [
        {
          type: "text",
          md: `−5의 5는 '0에서 얼마나 멀리 있는지'를 말하고, −는 '어느 쪽으로'를 말해요. −5는 왼쪽으로 5만큼, −2는 왼쪽으로 2만큼 갔어요. 왼쪽으로 **더 멀리 간** −5가 더 왼쪽에 있으니 더 작아요.

돈으로 생각해도 같아요. 5000원 빚(−5000원)이 있는 것은 2000원 빚(−2000원)이 있는 것보다 더 가난한 상태예요.`,
        },
        { type: "widget", widget: "AbsoluteDistanceLine", params: { mode: "compare", a: -5, b: -2 }, caption: "A와 B를 모두 음수 쪽에서 움직여 보세요." },
      ],
      children: [
        {
          id: "why-not-by-abs",
          question: "그럼 절댓값으로는 크기를 비교하면 안 돼요?",
          answer: [
            {
              type: "text",
              md: "절댓값은 '**얼마나 먼지**'를 비교하고, 대소는 '**어느 쪽이 더 오른쪽인지**'를 비교해요. 양수끼리는 둘이 같은 결과가 나오지만, 음수끼리는 정반대가 나와요. 그래서 대소를 비교할 때는 먼저 부호를 보고, 부호가 같을 때만 절댓값을 써요.",
            },
          ],
          children: [
            {
              id: "why-right-bigger",
              question: "왜 오른쪽에 있는 수가 더 커요?",
              answer: [
                {
                  type: "text",
                  md: "수직선을 만들 때 그렇게 약속했어요. 자연수 1, 2, 3, …을 오른쪽으로 갈수록 커지게 놓았고, 음수도 같은 규칙을 지키도록 0의 왼쪽에 놓았어요. 그래서 어떤 수든 1을 더하면 한 칸 오른쪽으로 가요. −3에 1을 더하면 −2이니 $-3 < -2$예요.",
                },
              ],
              leadsTo: "m1-integers",
            },
          ],
        },
      ],
    },
    {
      id: "why-abs-positive",
      question: "절댓값은 왜 음수가 될 수 없어요?",
      answer: [
        {
          type: "text",
          md: "절댓값은 0까지의 **거리**이기 때문이에요. 거리는 '얼마나 떨어져 있나'라서 방향이 없어요. 학교까지 거리가 −300 m라는 말은 없죠. 그래서 절댓값은 늘 0이거나 양수예요.",
        },
      ],
      children: [
        {
          id: "why-abs-remove-sign",
          question: "절댓값은 그냥 − 를 지우는 거예요?",
          answer: [
            {
              type: "text",
              md: "수 하나의 절댓값을 구할 때는 결과가 그렇게 돼요. $|-3| = 3$, $|+3| = 3$. 하지만 뜻은 '부호 지우기'가 아니라 '**0까지의 거리**'예요. 이 뜻을 기억하면 '절댓값이 3인 수는 두 개'처럼 거꾸로 묻는 문제도 쉽게 풀려요.",
            },
          ],
        },
        {
          id: "why-abs-zero",
          question: "절댓값이 0인 수는 뭐예요?",
          answer: [
            {
              type: "text",
              md: "0 하나뿐이에요. 0까지의 거리가 0이려면 바로 0에 있어야 하거든요. 다른 수의 절댓값은 모두 0보다 커요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-bars",
      question: "절댓값 기호는 왜 막대 두 개예요?",
      answer: [
        {
          type: "text",
          md: "수를 양쪽에서 감싸 '부호는 보지 말고 **크기만** 보자'는 표시예요. 괄호처럼 열고 닫는 모양이라 $|-3|$처럼 수를 가운데 넣어요.",
        },
        {
          type: "callout",
          tone: "history",
          md: "이 기호는 19세기 독일의 수학자 **바이어슈트라스**가 쓰기 시작한 것으로 알려져 있어요. 그 뒤로 전 세계에서 같은 기호를 써요.",
        },
      ],
      children: [
        {
          id: "why-abs-use",
          question: "절댓값은 어디에 써요?",
          answer: [
            {
              type: "text",
              md: "방향은 상관없고 **얼마나 차이 나는지**만 궁금할 때 써요. 과녁 한가운데에서 왼쪽으로 3 cm 빗나가든 오른쪽으로 3 cm 빗나가든 빗나간 정도는 똑같이 3 cm예요. 기온이 기준보다 얼마나 벗어났는지, 무게가 정해진 값에서 얼마나 차이 나는지를 잴 때도 같아요.",
            },
          ],
          leadsTo: "m1-integers",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "abs-sum",
      title: "절댓값의 합",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$|-6| + |+2|$의 값을 구해 보세요.",
        answer: 8,
        hints: ["절댓값을 하나씩 먼저 구해요."],
        explain: "$|-6| = 6$, $|+2| = 2$이니 $6 + 2 = 8$이에요.",
      },
    },
    {
      id: "largest-negative",
      title: "가장 큰 수",
      level: 1,
      question: {
        kind: "choice",
        prompt: "다음 가운데 **가장 큰** 수는 어느 것일까요?",
        choices: ["$-3$", "$-\\frac{1}{2}$", "$-7$", "$-1.2$"],
        answer: 1,
        hints: ["모두 음수예요. 음수끼리는 절댓값이 작을수록 어떻게 될까요?"],
        explain: "모두 음수라서 절댓값이 **가장 작은** 수가 가장 커요. 절댓값은 3, 0.5, 7, 1.2이니 $-\\frac{1}{2}$이 가장 커요.",
      },
    },
    {
      id: "mirror-six",
      title: "6만큼 떨어진 쌍둥이",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "두 점 A와 B의 **절댓값이 같고**, 두 점 사이의 거리가 **6**이 되도록 옮겨 보세요.",
        widget: "AbsoluteDistanceLine",
        params: { mode: "compare", a: -5, b: 3 },
        goal: (s) => {
          const c = cmp(s);
          return !!c && c.absA === c.absB && Math.abs(c.a - c.b) === 6;
        },
        hints: ["절댓값이 같은 서로 다른 두 수는 0을 사이에 두고 마주 봐요.", "두 점 사이의 거리 6을 0이 똑같이 반으로 나눠요."],
        explain: "절댓값이 같은 서로 다른 두 수는 $+a$와 $-a$이고, 둘 사이의 거리는 $2a$예요. $2a = 6$이니 $a = 3$, 곧 두 점은 $-3$과 $3$이에요.",
      },
    },
    {
      id: "abs-at-most-3",
      title: "절댓값이 3 이하",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "절댓값이 3 이하인 **정수**는 모두 몇 개일까요?",
        answer: 7,
        unit: "개",
        hints: ["0에서 거리가 3 이하인 정수를 수직선에서 찾아요.", "0도 잊지 마세요."],
        explain: "$-3, -2, -1, 0, 1, 2, 3$으로 7개예요.",
      },
    },
    {
      id: "third-smallest",
      title: "작은 수부터 세 번째",
      level: 3,
      question: {
        kind: "choice",
        prompt: "다음 수를 작은 수부터 차례로 늘어놓을 때 **세 번째**에 오는 수는 무엇일까요?\n$-2.5,\\ \\ \\frac{3}{2},\\ \\ -\\frac{8}{3},\\ \\ 0,\\ \\ -1$",
        choices: ["$-2.5$", "$-\\frac{8}{3}$", "$-1$", "$0$"],
        answer: 2,
        hints: ["$-\\frac{8}{3}$을 소수로 바꾸면 약 얼마인가요?", "음수끼리는 절댓값이 큰 것이 더 작아요."],
        explain: "$-\\frac{8}{3}$은 약 $-2.67$이라 $-2.5$보다 작아요. 작은 수부터 $-\\frac{8}{3}, -2.5, -1, 0, \\frac{3}{2}$이니 세 번째는 $-1$이에요.",
      },
    },
    {
      id: "midpoint",
      title: "가운데 점",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "수직선에서 $-3$과 $5$를 나타내는 두 점으로부터 **같은 거리**에 있는 점이 나타내는 수는 무엇일까요?",
        answer: 1,
        hints: ["두 점 사이의 거리는 얼마인가요?", "두 점 사이 거리 8의 절반만큼 −3에서 오른쪽으로 가 보세요."],
        explain: "두 점 사이의 거리는 $3 + 5 = 8$이에요. 가운데 점은 $-3$에서 오른쪽으로 $8 \\div 2 = 4$만큼 간 곳이니 $1$이에요. 1은 −3과도 5와도 4만큼 떨어져 있어요.",
      },
    },
  ],

  outro: [
    {
      scene: "street",
      actors: [{ who: "harin", mood: "surprised" }, { who: "junho", mood: "happy", pose: "point" }],
      prop: { item: "thermometer", label: "$-5 < -2$" },
      lines: [
        { who: "harin", text: "$-5$도에서 3도 올라야 $-2$도네. $-5$가 더 작은 수였어!" },
        { who: "junho", text: "음수는 0에서 멀리 갈수록 더 작아지는구나." },
      ],
    },
    {
      scene: "street",
      actors: [{ who: "harin", mood: "happy" }, { who: "pago", mood: "proud" }],
      lines: [{ who: "pago", text: "맞아요. 수직선에서는 오른쪽에 있는 수가 더 커요." }],
    },
  ],
  summary: {
    picture: { anim: "M1AbsNegativeOrder" },
    line: "절댓값은 0까지의 거리예요. 음수끼리는 절댓값이 큰 수가 더 작아요.",
  },
};

export default lesson;
