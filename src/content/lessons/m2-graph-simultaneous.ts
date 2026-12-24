/**
 * 연립방정식의 해와 그래프(중2, 일차함수와 그래프).
 * 흐름: 두 식을 모두 만족하는 점 = 교점 → 식이 바뀌면 교점도 바뀐다 → 평행(해 없음)·일치(해 무수히 많음) → 식만 보고 해의 개수 알기.
 * 가감법·대입법 풀이 자체는 m2-simultaneous-equations에서 다룬다.
 * 위젯: TwoLineCrossing
 */
import type { Lesson } from "@/content/types";
import type { TwoLineCrossingState } from "@/widgets/TwoLineCrossing";

const cross = (s: unknown): TwoLineCrossingState | null =>
  s && typeof s === "object" && "kind" in s && "a1" in s && "a2" in s ? (s as TwoLineCrossingState) : null;

const lesson: Lesson = {
  conceptId: "m2-graph-simultaneous",

  hook: {
    title: "어느 자전거 대여점이 쌀까",
    comic: [
      {
        scene: "street",
        narration: "자전거 대여점 앞",
        actors: [
          { who: "doyun", mood: "happy", pose: "point" },
          { who: "minseo", mood: "neutral" },
        ],
        lines: [
          { who: "doyun", text: "자전거 빌리자! ①은 가입비 2천 원에 1시간마다 1천 원이야." },
          { who: "minseo", text: "②는 가입비 없이 1시간마다 2천 원이네." },
        ],
        prop: { item: "bicycle" },
      },
      {
        scene: "street",
        actors: [
          { who: "doyun", mood: "neutral", pose: "point" },
          { who: "minseo", mood: "neutral" },
        ],
        lines: [
          { who: "doyun", text: "②로 가자. 가입비를 내는 ①이 당연히 더 비싸지." },
          { who: "minseo", text: "난 ②가 더 비쌀 것 같아. 1시간 요금이 두 배잖아." },
        ],
      },
      {
        scene: "street",
        actors: [
          { who: "harin", mood: "thinking", pose: "think" },
          { who: "junho", mood: "surprised" },
        ],
        lines: [
          { who: "harin", text: "1시간이면 ②가 싸고, 3시간이면 ①이 싸던데?" },
          { who: "junho", text: "그럼 두 요금이 딱 같아지는 때도 있는 거야?" },
        ],
      },
    ],
    md: "$x$시간 빌린 요금을 $y$천 원이라 하면 ①은 $y = x + 2$, ②는 $y = 2x$예요. 금색 점을 끌어 두 식이 모두 참이 되는 자리를 찾아보세요.",
    widget: {
      widget: "TwoLineCrossing",
      params: { l1: [1, 2], l2: [2, 0], lock: true, showIntersection: false, view: [-1, 8, -1, 9], probeStart: [5, 2], names: { x: "시간", y: "요금" } },
    },
  },

  steps: [
    {
      id: "both-true",
      title: "두 식을 모두 만족하는 점",
      blocks: [
        {
          type: "text",
          md: "두 일차방정식 ① $x + y = 5$, ② $2x - y = 1$의 그래프예요. 금색 점을 옮기면 그 좌표를 두 식에 넣은 결과가 값 표시줄에 나와요. ①만 참인 자리, ②만 참인 자리, **둘 다 참인 자리**를 차례로 찾아보세요.",
        },
        {
          type: "widget",
          widget: "TwoLineCrossing",
          params: { l1: [1, 1, 5], l2: [2, -1, 1], lock: true, showIntersection: false, probeStart: [-2, -2] },
          caption: "①만 참인 점은 어디에 모여 있나요? 둘 다 참인 점은 몇 개인가요?",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "두 식 $x + y = 5$와 $2x - y = 1$을 모두 참이 되게 하는 점의 $y$좌표는 얼마일까요?",
            answer: 3,
            hints: ["두 직선이 만나는 점을 찾아요."],
            explain: "두 직선은 점 $(2, 3)$에서 만나요. 넣어 보면 $2 + 3 = 5$, $2 \\times 2 - 3 = 1$로 두 식이 모두 참이에요.",
          },
        },
        {
          type: "anim",
          anim: "M2BikeRentalCross",
          caption: "도입의 두 자전거 대여점이에요. 요금이 같아지는 점은 두 식 중 어느 식을 참이 되게 하나요?",
        },
        {
          type: "check",
          key: "both-true.see",
          question: {
            kind: "choice",
            prompt: "새 대여점은 가입비 없이 1시간마다 3천 원이라 $y = 3x$예요. 직선 $y = x + 2$와 새 대여점의 직선 $y = 3x$가 만나는 점은 무엇일까요?",
            choices: ["$(2, 4)$", "$(2, 6)$", "$(1, 3)$", "$(3, 1)$"],
            answer: 2,
            hints: ["만나는 점은 두 식을 모두 참이 되게 해요.", "보기의 좌표를 $y = x + 2$와 $y = 3x$에 차례로 넣어 봐요."],
            explain: "$(1, 3)$을 넣으면 $3 = 1 + 2$, $3 = 3 \\times 1$로 둘 다 참이에요. $(2, 4)$는 $y = x + 2$만, $(2, 6)$은 $y = 3x$만 참이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "교점이 곧 해",
          md: "연립방정식의 해는 두 일차방정식의 그래프의 **교점의 좌표**와 같아요. 직선 ① 위의 점은 ①의 해이고 직선 ② 위의 점은 ②의 해이니, 두 직선 위에 모두 있는 교점이 두 식의 공통인 해예요.",
        },
      ],
    },
    {
      id: "move-the-line",
      title: "식이 바뀌면 해도 바뀐다",
      blocks: [
        {
          type: "text",
          md: "이번에는 ①은 $x - y = -2$로 고정하고, ②의 기울기와 $y$절편을 바꿀 수 있어요. ②를 움직이면 교점이 직선 ①을 따라 옮겨 가요. 초록 점의 좌표가 그때그때의 연립방정식의 해예요.",
        },
        {
          type: "widget",
          widget: "TwoLineCrossing",
          params: { l1: [1, -1, -2], l2: [-1, 1], lock: ["l1"], probe: false },
          caption: "②를 어떻게 바꿔도 교점은 어느 직선 위에 있나요?",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "①은 $x - y = -2$예요. ②를 움직여 연립방정식의 해가 $x = 1$, $y = 3$이 되게 해 보세요.",
            widget: "TwoLineCrossing",
            params: { l1: [1, -1, -2], l2: [-1, 1], lock: ["l1"], probe: false },
            goal: (s) => {
              const g = cross(s);
              return !!g && g.kind === "one" && g.ix === 1 && g.iy === 3;
            },
            hints: ["해가 $(1, 3)$이려면 직선 ②도 점 $(1, 3)$을 지나야 해요.", "$y = ax + b$에 $x = 1$, $y = 3$을 넣어 $a + b = 3$이 되는 기울기와 $y$절편을 골라요."],
            explain: "직선 ①은 이미 $(1, 3)$을 지나요($1 - 3 = -2$). ②가 $(1, 3)$을 지나게 하면 돼요. 예를 들어 $y = -x + 4$, $y = 2x + 1$, $y = 3$이 모두 돼요. 답은 하나가 아니에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "그래프에서 읽은 교점은 **두 식에 넣어 확인**해요. 교점의 좌표가 $\\frac{7}{3}$처럼 정수가 아니면 눈으로 정확히 읽기 어려워요. 그럴 때는 연립방정식을 계산으로 풀어 정확한 값을 구해요.",
        },
      ],
    },
    {
      id: "parallel-and-same",
      title: "만나지 않거나, 완전히 겹치거나",
      blocks: [
        {
          type: "text",
          md: "①은 $2x - y = 1$, 곧 $y = 2x - 1$이에요. ②의 기울기를 ①과 **같게** 맞춰 보세요. 교점은 어디로 가나요? 그다음 $y$절편까지 같게 맞춰 보세요.",
        },
        {
          type: "widget",
          widget: "TwoLineCrossing",
          params: { l1: [2, -1, 1], l2: [1, 2], lock: ["l1"], probe: false },
          caption: "기울기만 같을 때와 y절편까지 같을 때, 해의 개수는 각각 어떻게 되나요?",
        },
        {
          type: "callout",
          tone: "idea",
          title: "두 직선의 위치 관계와 해의 개수",
          md: `- **한 점에서 만난다**(기울기가 다르다) → 해가 한 쌍이에요.
- **평행하다**(기울기가 같고 $y$절편이 다르다) → 해가 없어요.
- **일치한다**(기울기와 $y$절편이 모두 같다) → 해가 무수히 많아요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "연립방정식 $x - y = 2$, $2x - 2y = 4$의 해는 어떻게 될까요?",
            choices: ["해가 한 쌍이에요", "해가 없어요", "해가 무수히 많아요", "해가 두 쌍이에요"],
            answer: 2,
            hints: ["두 식을 각각 $y$에 대하여 풀어 기울기와 $y$절편을 비교해요."],
            explain: "$x - y = 2$는 $y = x - 2$이고, $2x - 2y = 4$도 양변을 2로 나누면 $x - y = 2$, 곧 $y = x - 2$예요. 두 직선이 일치하니 해가 무수히 많아요.",
          },
        },
      ],
    },
    {
      id: "count-from-equations",
      title: "식만 보고 해의 개수 알기",
      blocks: [
        {
          type: "text",
          md: "두 방정식 ① $2x + y = 3$, ② $4x + 2y = -2$예요. 금색 점으로 두 식이 모두 참이 되는 자리를 찾아보세요. 찾을 수 있나요?",
        },
        {
          type: "widget",
          widget: "TwoLineCrossing",
          params: { l1: [2, 1, 3], l2: [4, 2, -2], lock: true, showIntersection: false, probeStart: [0, 0] },
          caption: "두 직선의 기울기를 각각 구해 보세요. 왜 만나지 않을까요?",
        },
        {
          type: "callout",
          tone: "idea",
          md: "그래프를 그리지 않아도 돼요. 두 식을 $y = ax + b$ 꼴로 고쳐 **기울기와 $y$절편을 비교**하면 해의 개수를 알 수 있어요. ①은 $y = -2x + 3$, ②는 $y = -2x - 1$로 기울기가 같고 $y$절편이 다르니 평행해요. 그래서 해가 없어요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "연립방정식 $ax + y = 2$, $6x + 2y = 1$의 해가 없을 때, $a$의 값은 얼마일까요?",
            answer: 3,
            hints: ["해가 없으려면 두 직선이 평행해야 해요.", "두 식을 $y$에 대하여 풀면 $y = -ax + 2$, $y = -3x + \\frac{1}{2}$이에요."],
            explain: "$y = -ax + 2$와 $y = -3x + \\frac{1}{2}$의 기울기가 같아야 하니 $a = 3$이에요. 이때 $y$절편은 2와 $\\frac{1}{2}$로 달라서 두 직선은 평행하고 해가 없어요.",
          },
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-intersection-is-solution",
      question: "왜 교점이 연립방정식의 해예요?",
      answer: [
        {
          type: "text",
          md: "일차방정식의 그래프는 그 방정식의 해를 모두 모은 직선이에요. 그러니 어떤 점이 직선 ① 위에 있으면 ①의 해이고, 직선 ② 위에 있으면 ②의 해예요. 교점은 **두 직선 위에 모두** 있으니 두 방정식의 해이고, 그것이 연립방정식의 해예요.",
        },
      ],
      leadsTo: "m2-linear-function-equation",
      children: [
        {
          id: "why-not-two-intersections",
          question: "두 직선이 두 점에서 만날 수는 없어요?",
          answer: [
            {
              type: "text",
              md: "없어요. 서로 다른 두 점을 지나는 직선은 하나뿐이에요. 두 직선이 두 점을 함께 지난다면 그 둘은 같은 직선일 수밖에 없어요. 그래서 두 직선은 한 점에서 만나거나, 만나지 않거나, 완전히 겹치는 세 경우뿐이에요.",
            },
          ],
          leadsTo: "m1-points-lines-angles",
        },
      ],
    },
    {
      id: "why-no-solution",
      question: "해가 없다니, 계산을 잘못한 것 아닌가요?",
      answer: [
        {
          type: "text",
          md: "아니에요. 정말로 해가 없는 연립방정식이 있어요. $2x + y = 3$과 $2x + y = -1$을 보세요. 같은 $2x + y$가 3이면서 동시에 $-1$일 수는 없어요. 두 식을 변끼리 빼면 $0 = 4$라는 거짓인 식이 나와요. 그래프에서는 두 직선이 평행해서 만나지 않는 모습이에요.",
        },
      ],
      leadsTo: "m2-simultaneous-equations",
    },
    {
      id: "why-infinitely-many",
      question: "해가 무수히 많으면 아무 수나 넣어도 돼요?",
      answer: [
        {
          type: "text",
          md: "아니에요. 무수히 많다는 것은 '그 직선 위의 점은 모두' 해라는 뜻이에요. $x - y = 2$와 $2x - 2y = 4$에서 $(3, 1)$, $(5, 3)$은 해이지만 $(0, 0)$은 $0 - 0 = 0$이라 해가 아니에요. 두 식이 사실은 같은 식이라, 조건이 하나뿐인 셈이에요.",
        },
      ],
      leadsTo: "m2-two-variable-equation",
    },
    {
      id: "why-also-calculate",
      question: "그래프로 풀 수 있는데 왜 계산으로도 풀어요?",
      answer: [
        {
          type: "text",
          md: "쓰임이 달라요. 그래프는 해가 **몇 개인지, 대략 어디쯤인지**를 한눈에 보여 줘요. 하지만 교점이 $\\left(\\frac{7}{3}, \\frac{2}{3}\\right)$ 같은 곳이면 눈금만 보고 정확히 읽을 수 없어요. 계산은 정확한 값을 줘요. 둘을 함께 쓰면 계산 결과가 그럴듯한지 그림으로 확인할 수 있어요.",
        },
      ],
      leadsTo: "m2-simultaneous-equations",
    },
  ],

  challenges: [
    {
      id: "read-solution",
      title: "교점에서 해 읽기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "두 일차방정식의 그래프가 점 $(3, -1)$에서 만나요. 이 두 방정식으로 이루어진 연립방정식의 해는 무엇일까요?",
        choices: ["$x = -1$, $y = 3$", "$x = 3$, $y = -1$", "$x = 3$, $y = 1$", "해가 없어요"],
        answer: 1,
        hints: ["교점의 $x$좌표와 $y$좌표가 그대로 해가 돼요."],
        explain: "연립방정식의 해는 교점의 좌표예요. 교점이 $(3, -1)$이니 $x = 3$, $y = -1$이에요.",
      },
    },
    {
      id: "intersection-x",
      title: "교점의 x좌표",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "두 일차함수 $y = x + 1$과 $y = -2x + 7$의 그래프의 교점의 $x$좌표는 얼마일까요?",
        answer: 2,
        hints: ["교점에서는 두 함수의 $y$의 값이 같아요.", "$x + 1 = -2x + 7$을 풀어요."],
        explain: "$x + 1 = -2x + 7$에서 $3x = 6$, $x = 2$예요. 이때 $y = 3$이니 교점은 $(2, 3)$이에요.",
      },
    },
    {
      id: "hunt-solution",
      title: "해를 찾아라",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "금색 점을 옮겨 연립방정식 ① $x + y = 4$, ② $x - 2y = 1$의 해를 찾아보세요.",
        widget: "TwoLineCrossing",
        params: { l1: [1, 1, 4], l2: [1, -2, 1], lock: true, showIntersection: false, probeStart: [-3, 3] },
        goal: (s) => {
          const g = cross(s);
          return !!g && g.onBoth;
        },
        hints: ["두 직선이 만나는 곳으로 점을 가져가 보세요.", "값 표시줄에서 두 식이 모두 초록색(참)이 되는지 확인해요."],
        explain: "두 직선은 점 $(3, 1)$에서 만나요. 넣어 보면 $3 + 1 = 4$, $3 - 2 \\times 1 = 1$로 두 식이 모두 참이에요. 해는 $x = 3$, $y = 1$이에요.",
      },
    },
    {
      id: "make-no-solution",
      title: "해가 없게 만들기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "①은 $x + 2y = 4$예요. ②를 움직여 **해가 없는** 연립방정식을 만들어 보세요.",
        widget: "TwoLineCrossing",
        params: { l1: [1, 2, 4], l2: [1, -1], lock: ["l1"], probe: false },
        goal: (s) => {
          const g = cross(s);
          return !!g && g.kind === "none";
        },
        hints: ["해가 없으려면 두 직선이 평행해야 해요.", "①을 $y$에 대하여 풀어 기울기를 구하고, ②의 기울기를 그것과 같게 맞춰요. $y$절편은 달라야 해요."],
        explain: "①을 풀면 $y = -\\frac{1}{2}x + 2$예요. ②의 기울기를 $-\\frac{1}{2}$로 맞추고 $y$절편을 2가 아닌 값으로 두면 두 직선이 평행해서 해가 없어요. $y$절편까지 2로 맞추면 일치해서 해가 무수히 많아져요.",
      },
    },
    {
      id: "find-a-b",
      title: "교점에서 계수 찾기",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "두 일차방정식 $ax - y = 3$, $2x + y = b$의 그래프의 교점이 $(2, 1)$일 때, $a + b$의 값은 얼마일까요?",
        answer: 7,
        hints: ["교점의 좌표는 두 식을 모두 참이 되게 해요.", "$x = 2$, $y = 1$을 두 식에 각각 넣어요."],
        explain: "$2a - 1 = 3$에서 $a = 2$예요. $2 \\times 2 + 1 = b$에서 $b = 5$예요. 따라서 $a + b = 7$이에요.",
      },
    },
    {
      id: "infinitely-many",
      title: "해가 무수히 많을 조건",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "연립방정식 $2x + ay = 4$, $x - 3y = b$의 해가 무수히 많을 때, $a + b$의 값은 얼마일까요?",
        answer: -4,
        hints: ["해가 무수히 많으려면 두 식이 같은 직선을 나타내야 해요.", "둘째 식의 양변에 2를 곱해 $x$의 계수를 맞춘 뒤, 첫째 식과 비교해요."],
        explain: "둘째 식의 양변에 2를 곱하면 $2x - 6y = 2b$예요. 이것이 $2x + ay = 4$와 같은 식이어야 하니 $a = -6$, $2b = 4$에서 $b = 2$예요. 따라서 $a + b = -4$예요.",
      },
    },
  ],

  outro: [
    {
      scene: "street",
      actors: [
        { who: "doyun", mood: "surprised", pose: "point" },
        { who: "junho", mood: "happy" },
      ],
      lines: [
        { who: "doyun", text: "2시간이면 둘 다 4천 원이네! ①이 늘 비싼 건 아니었어." },
        { who: "junho", text: "②도 늘 비싼 건 아니고. 2시간보다 짧으면 ②가 싸!" },
      ],
    },
    {
      scene: "street",
      actors: [
        { who: "harin", mood: "happy" },
        { who: "pago", mood: "proud" },
      ],
      lines: [
        { who: "harin", text: "두 직선이 만나는 점에서 두 식이 모두 참이 되는구나." },
        { who: "pago", text: "연립방정식의 해는 두 그래프의 교점의 좌표예요." },
      ],
      prop: { item: "paper", label: "$x = 2,\\; y = 4$" },
    },
  ],

  summary: {
    picture: { anim: "M2BikeRentalCross" },
    line: "연립방정식의 해는 두 그래프의 교점의 좌표예요. 평행하면 해가 없고, 일치하면 무수히 많아요.",
  },
};

export default lesson;
