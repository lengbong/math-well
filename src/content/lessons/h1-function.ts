/**
 * 함수와 일대일대응(고1 공통수학2, 함수).
 * 그림 언어: 두 집합 사이의 화살표 그림. 초록 = 정의역 X, 주황 = 공역 Y, 파랗게 칠해진 원소 = 치역.
 * 흐름: 화살 하나씩(함수) → 정의역·공역·치역 → 세로선 검사 → 일대일함수(겹쳐 꽂히지 않게) → 일대일대응 → 항등함수·상수함수
 * 위젯: FuncArrowMapper(화살표 그림), FuncLineTestGraph(세로선·가로선 검사, 정의역·공역 띠)
 */
import type { Lesson } from "@/content/types";
import type { FuncArrowMapperState } from "@/widgets/FuncArrowMapper";
import type { FuncLineTestGraphState } from "@/widgets/FuncLineTestGraph";

const arrows = (s: unknown): FuncArrowMapperState | null =>
  s && typeof s === "object" && "arrows" in s && "bijection" in s ? (s as FuncArrowMapperState) : null;
const lineTest = (s: unknown): FuncLineTestGraphState | null =>
  s && typeof s === "object" && "vCount" in s && "onto" in s ? (s as FuncLineTestGraphState) : null;

const lesson: Lesson = {
  conceptId: "h1-function",

  hook: {
    title: "사물함 나눠 주기",
    comic: [
      {
        scene: "classroom",
        narration: "새 학기 첫날",
        actors: [{ who: "minseo", mood: "happy", pose: "point" }, { who: "doyun", mood: "thinking", pose: "think" }],
        prop: { item: "box", count: 4, label: "사물함 1~4번" },
        lines: [
          { who: "minseo", text: "가, 나, 다 세 친구에게 사물함 1~4번을 나눠 주자." },
          { who: "doyun", text: "'가'는 짐이 많던데, 두\u00a0칸 줘도 되나?" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "minseo", mood: "neutral", pose: "point" }, { who: "harin", mood: "thinking", pose: "think" }],
        prop: { item: "box", count: 4, label: "4번이 남으면?" },
        lines: [
          { who: "minseo", text: "하나씩 주면 4번이 남네. 남으면 안 되니까 '가'에게 두\u00a0칸!" },
          { who: "harin", text: "잠깐, 사물함은 하나도 안 남아야 해? 왜?" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "doyun", mood: "surprised", pose: "stand" }],
        lines: [
          { who: "doyun", text: "제대로 나눠 주려면 대체 무엇을 꼭 지켜야 하는 거야?" },
        ],
      },
    ],
    md: `**친구(초록 칸)를 누른 다음 사물함 번호(주황 칸)를 누르면** 화살표가 이어지고, 같은 사물함을 또 누르면 지워져요. 두 칸 받은 친구도, 남는 사물함도 직접 만들어 보세요.`,
    widget: {
      widget: "FuncArrowMapper",
      params: { columns: [{ name: "친구", items: ["가", "나", "다"] }, { name: "사물함", items: [1, 2, 3, 4] }], checks: [] },
    },
  },

  steps: [
    {
      id: "one-arrow-each",
      title: "화살이 하나씩 나가면 함수",
      blocks: [
        {
          type: "widget",
          widget: "FuncArrowMapper",
          params: { columns: [{ name: "X", items: [1, 2, 3] }, { name: "Y", items: [4, 5, 6, 7] }], arrows: [[0, 0], [1, 2]] },
          caption: "3에서도 화살을 하나 이어 보세요. 그다음 1에서 화살을 하나 더 이으면 판정이 어떻게 바뀌나요?",
        },
        {
          type: "text",
          md: "중학교에서 함수는 \"$x$ 하나를 넣으면 $y$가 하나로 정해지는 관계\"였어요. 화살표 그림으로 보면 아주 간단해요. **초록 집합 $X$의 원소마다 화살이 딱 하나씩** 나가면 돼요.\n\n화살이 두 개 나가는 원소가 있거나, 하나도 안 나가는 원소가 있으면 함수가 아니에요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "X에서 Y로의 함수",
          md: "두 집합 $X$, $Y$에 대하여 $X$의 **각 원소에 $Y$의 원소가 오직 하나씩** 대응할 때, 이 대응을 $X$에서 $Y$로의 **함수**라 하고 $f: X \\to Y$로 나타내요. 화살 끝의 원소가 바로 함숫값 $f(x)$예요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$X = \\{1, 2, 3\\}$에서 $Y = \\{a, b\\}$로의 대응이에요. **함수인 것**은 무엇일까요?",
            choices: ["1→a, 1→b, 2→a, 3→b", "1→a, 2→a, 3→a", "1→a, 2→b", "1→b, 2→a, 2→b, 3→a"],
            answer: 1,
            hints: ["$X$의 원소 1, 2, 3에서 화살이 몇 개씩 나가는지 세어 봐요.", "$Y$ 쪽은 따지지 않아요. $a$에 화살이 몰려도 괜찮아요."],
            explain: "1, 2, 3에서 화살이 하나씩 나가는 것은 둘째뿐이에요. 첫째와 넷째는 화살이 두 개 나가는 원소가 있고, 셋째는 3에서 나가는 화살이 없어요. 둘째처럼 모두 $a$로 가도 함수예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "\"$Y$에 화살을 못 받은 원소가 있으면 함수가 아니다\"라고 생각하기 쉬워요. 아니에요. 함수인지 따질 때는 **$X$에서 나가는 화살만** 봐요. $Y$의 원소는 비어 있어도, 화살을 여러 개 받아도 괜찮아요.",
        },
      ],
    },
    {
      id: "domain-codomain-range",
      title: "정의역·공역·치역",
      blocks: [
        {
          type: "widget",
          widget: "FuncArrowMapper",
          params: { columns: [{ name: "X", items: [1, 2, 3] }, { name: "Y", items: [2, 3, 4, 5, 6] }], arrows: [[0, 0], [1, 2], [2, 4]], roles: true, values: true },
          caption: "f(x) = 2x의 화살표예요. 파랗게 칠해진 Y의 원소는 무엇인가요? 화살을 바꾸면 파란 원소도 바뀌나요?",
        },
        {
          type: "text",
          md: "그림에 이름을 붙여 볼게요. 화살이 출발하는 **초록 집합 $X$가 정의역**, 화살이 도착할 수 있는 **주황 집합 $Y$가 공역**이에요. 그리고 화살이 실제로 꽂힌 **파란 원소들의 모임이 치역**이에요.\n\n과녁에 비유하면 공역은 과녁판 전체, 치역은 화살이 실제로 맞은 자리예요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "정의역, 공역, 치역",
          md: "함수 $f: X \\to Y$에서 $X$를 **정의역**, $Y$를 **공역**이라 해요. 함숫값 전체의 집합 $\\{f(x) \\mid x \\in X\\}$를 **치역**이라 하고, 치역은 언제나 공역의 부분집합이에요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$X = \\{-1, 0, 1, 2\\}$에서 $Y = \\{0, 1, 2, 3, 4\\}$로의 함수 $f(x) = x^2$의 치역의 원소는 모두 몇 개일까요?",
            answer: 3,
            unit: "개",
            hints: ["$f(-1)$, $f(0)$, $f(1)$, $f(2)$를 하나씩 구해요.", "같은 값은 한 번만 세요. 집합에서는 같은 원소를 두 번 쓰지 않아요."],
            explain: "$f(-1) = 1$, $f(0) = 0$, $f(1) = 1$, $f(2) = 4$예요. 치역은 $\\{0, 1, 4\\}$로 원소가 3개예요. 공역의 2와 3은 화살을 받지 못했어요.",
          },
        },
      ],
    },
    {
      id: "vertical-line",
      title: "그래프로 보기: 세로선 검사",
      blocks: [
        {
          type: "widget",
          widget: "FuncLineTestGraph",
          params: { curves: [{ kind: "quad", a: 1, p: 0, q: -2 }, { kind: "circle", r: 3 }, { kind: "sideways", a: 0.5 }], tools: "vertical", vx: -1 },
          caption: "곡선을 바꿔 가며 초록 손잡이를 좌우로 끌어 보세요. 세로선이 곡선과 두 번 만나는 곡선은 무엇인가요?",
        },
        {
          type: "anim",
          anim: "H1FunctionArrowsToGraph",
          caption: "화살 하나가 그래프의 점 하나가 되는 것을 보고, 세로선이 점을 몇 개 만나는지 세어 보세요.",
        },
        {
          type: "check",
          key: "vertical-line.see",
          question: {
            kind: "choice",
            prompt: "정의역이 $\\{1, 2, 3, 4\\}$인 함수를 점으로 찍고 있어요. 지금까지 $(1, 3)$, $(2, 3)$, $(3, 2)$를 찍었어요. 마지막으로 찍을 수 있는 점은 무엇일까요?",
            choices: ["$(3, 4)$", "$(4, 2)$", "$(2, 1)$"],
            answer: 1,
            hints: ["세로선을 $x = 1$, $2$, $3$, $4$에 하나씩 대 봐요.", "점이 아직 없는 세로선은 어디인가요?"],
            explain: "세로선마다 점이 꼭 하나씩 있어야 해요. $x = 4$에만 점이 없으니 $(4, 2)$예요. $x = 3$과 $x = 4$의 높이가 똑같이 2인 것은 괜찮아요. $(3, 4)$나 $(2, 1)$을 찍으면 한 세로선에 점이 두 개가 돼요.",
          },
        },
        {
          type: "text",
          md: "정의역이 수 전체처럼 넓으면 화살표를 다 그릴 수 없어요. 그래서 점 $(x, f(x))$를 모두 찍은 **그래프**로 봐요.\n\n세로선 $x = a$가 그래프와 만나는 점은 \"$x$가 $a$일 때의 $y$ 값\"이에요. 두 번 만나면 $a$에서 화살이 두 개 나가는 것과 같아요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "함수의 그래프",
          md: "어떤 곡선이 함수의 그래프이려면 정의역의 각 원소 $a$에 대하여 **$y$축에 평행한 직선 $x = a$와 오직 한 점에서 만나야** 해요. 원 $x^2 + y^2 = 9$는 세로선과 두 번 만나는 곳이 있으니 함수의 그래프가 아니에요.",
        },
        {
          type: "check",
          key: "vertical-line.3",
          question: {
            kind: "choice",
            prompt: "다음 중 $y$가 $x$의 함수인 그래프가 **아닌** 것은 무엇일까요?",
            choices: ["$y = x^2 - 2$", "$y = 3$", "$x = 2$", "$y = -2x + 1$"],
            answer: 2,
            hints: ["각 그래프를 머릿속에 그리고, 세로선을 대 보세요.", "$x = 2$는 어떤 모양의 직선인가요?"],
            explain: "$x = 2$의 그래프는 $y$축에 평행한 직선이라, 세로선 $x = 2$와 겹쳐 무수히 많은 점에서 만나요. $x$가 2일 때 $y$가 하나로 정해지지 않으니 함수가 아니에요. $y = 3$은 어떤 $x$에서도 $y$가 3 하나라서 함수예요.",
          },
        },
      ],
    },
    {
      id: "one-to-one",
      title: "일대일함수: 겹쳐 꽂히지 않게",
      blocks: [
        {
          type: "widget",
          widget: "FuncArrowMapper",
          params: { columns: [{ name: "X", items: [1, 2, 3] }, { name: "Y", items: ["a", "b", "c", "d"] }], arrows: [[0, 0], [1, 0], [2, 2]], checks: ["function", "oneToOne"] },
          caption: "지금은 a에 화살이 두 개 꽂혀 있어요. 2에서 나가는 화살을 지우고 다른 곳으로 이어 보세요.",
        },
        {
          type: "text",
          md: "함수 가운데 **서로 다른 원소에서 나간 화살이 같은 곳에 꽂히지 않는** 함수를 특별히 일대일함수라 해요. 친구마다 사물함이 다른 것처럼요.\n\n그래프에서는 이번에 **가로선**을 대 봐요. 가로선 $y = k$와 두 번 만나면, 서로 다른 두 $x$의 함숫값이 똑같이 $k$라는 뜻이에요.",
        },
        {
          type: "widget",
          widget: "FuncLineTestGraph",
          params: { curves: [{ kind: "linear", a: 2, b: -1 }, { kind: "quad", a: 1, p: 0, q: -2 }, { kind: "cubic", a: 0.25, b: 0 }], tools: "horizontal", hy: 1 },
          caption: "세 함수에 가로선을 위아래로 대 보세요. 두 번 만나는 함수는 무엇인가요?",
        },
        {
          type: "callout",
          tone: "idea",
          title: "일대일함수",
          md: "함수 $f: X \\to Y$에서 정의역의 서로 다른 두 원소 $x_1$, $x_2$에 대하여 $x_1 \\ne x_2$이면 $f(x_1) \\ne f(x_2)$일 때, $f$를 **일대일함수**라 해요. 그래프로는 **$x$축에 평행한 직선과 많아야 한 점에서** 만나요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "정의역이 실수 전체일 때, 다음 중 **일대일함수**인 것은 무엇일까요?",
            choices: ["$y = x^2$", "$y = |x|$", "$y = 3x + 1$", "$y = 5$"],
            answer: 2,
            hints: ["가로선 $y = 1$을 대 보면 몇 번 만나나요?", "$y = x^2$에서 $x = 1$과 $x = -1$의 함숫값을 비교해 봐요."],
            explain: "$y = 3x + 1$은 $x$가 다르면 $y$도 늘 달라서 일대일함수예요. $y = x^2$와 $y = |x|$는 $x = 1$과 $x = -1$에서 함숫값이 같고, $y = 5$는 모든 $x$의 함숫값이 5로 같아요.",
          },
        },
      ],
    },
    {
      id: "bijection",
      title: "일대일대응: 짝이 딱 맞게",
      blocks: [
        {
          type: "widget",
          widget: "FuncArrowMapper",
          params: { columns: [{ name: "X", items: [1, 2, 3] }, { name: "Y", items: ["a", "b", "c"] }], checks: ["function", "oneToOne", "onto", "bijection"] },
          caption: "화살표를 이어 아래 판정 칩이 모두 초록이 되게 해 보세요. 몇 가지 방법이 있을까요?",
        },
        {
          type: "text",
          md: "일대일함수이면서 **$Y$의 원소가 하나도 남지 않으면**, 즉 치역과 공역이 같으면 $X$와 $Y$의 원소가 하나씩 짝이 딱 맞아요. 이런 함수를 일대일대응이라 해요.\n\n수가 끝없이 있는 그래프에서도 같아요. 아래에서 초록 띠가 정의역, 주황 띠가 공역, 파란 그림자가 치역이에요.",
        },
        {
          type: "widget",
          widget: "FuncLineTestGraph",
          params: {
            curves: [{ kind: "linear", a: 2, b: 0 }, { kind: "quad", a: 4, p: 1, q: 0 }],
            domain: [0, 2],
            codomain: [0, 4],
            tools: "horizontal",
            shadow: true,
            hy: 2,
            view: [-2, 4, -1, 5],
          },
          caption: "두 곡선 모두 파란 그림자가 주황 띠를 채우나요? 가로선과는 몇 번 만나나요?",
        },
        {
          type: "callout",
          tone: "idea",
          title: "일대일대응",
          md: "함수 $f: X \\to Y$가 **일대일함수이고 치역과 공역이 같을 때**, $f$를 $X$에서 $Y$로의 **일대일대응**이라 해요. 원소가 유한개이면 $X$와 $Y$의 원소의 개수가 같아요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "$X = \\{1, 2, 3\\}$에서 $Y = \\{a, b, c\\}$로의 일대일대응 $f$를 만들어 보세요. 단, $f(1) = c$이고 $f(2) \\ne b$예요.",
            widget: "FuncArrowMapper",
            params: { columns: [{ name: "X", items: [1, 2, 3] }, { name: "Y", items: ["a", "b", "c"] }], checks: ["function", "oneToOne", "onto", "bijection"] },
            goal: (s) => {
              const m = arrows(s);
              return !!m && m.bijection && m.arrows.some(([i, j]) => i === 0 && j === 2) && m.arrows.some(([i, j]) => i === 1 && j === 0);
            },
            hints: ["1의 화살은 c로 정해졌어요. 2는 b로 갈 수 없으니 남은 곳은?", "2가 a로 가면 3은 남은 b로 가야 해요."],
            explain: "$f(1) = c$이고 $f(2) \\ne b$인데 $c$는 이미 1이 받았으니 $f(2) = a$, 마지막 $f(3) = b$예요. 짝이 딱 맞는 방법은 이것 하나뿐이에요.",
          },
        },
      ],
    },
    {
      id: "identity-constant",
      title: "항등함수와 상수함수",
      blocks: [
        {
          type: "widget",
          widget: "FuncArrowMapper",
          params: {
            columns: [{ name: "X", items: [1, 2, 3] }, { name: "X", items: [1, 2, 3] }],
            presets: [
              { label: "I(x) = x", arrows: [[0, 0], [1, 1], [2, 2]] },
              { label: "f(x) = 2", arrows: [[0, 1], [1, 1], [2, 1]] },
            ],
            checks: ["function", "oneToOne", "bijection"],
          },
          caption: "두 함수를 번갈아 골라 보세요. 화살표가 어떻게 생겼나요?",
        },
        {
          type: "text",
          md: "첫째는 모든 원소가 **자기 자신으로** 돌아가요. 아무것도 바꾸지 않는 함수예요. 둘째는 모든 화살이 **한 곳으로** 모여요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "두 가지 특별한 함수",
          md: "- **항등함수**: $X$에서 $X$로의 함수 $I(x) = x$. 일대일대응이에요.\n- **상수함수**: 모든 $x$의 함숫값이 같은 함수 $f(x) = c$($c$는 상수, 곧 정해진 수). 치역의 원소가 하나뿐이에요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$X = \\{1, 2, 3, 4\\}$에서 $X$로의 함수 $f$가 항등함수이고, $g$는 $g(1) = 3$인 상수함수예요. $f(2) + g(4)$의 값은 얼마일까요?",
            answer: 5,
            hints: ["항등함수는 넣은 수를 그대로 돌려줘요.", "상수함수는 무엇을 넣어도 같은 값을 돌려줘요."],
            explain: "항등함수이니 $f(2) = 2$, 상수함수이고 $g(1) = 3$이니 $g(4) = 3$이에요. 따라서 $2 + 3 = 5$예요.",
          },
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-learn",
      question: "중학교에서 배운 함수를 왜 집합으로 또 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "\"무엇을 넣을 수 있고(정의역), 무엇이 나올 수 있는지(공역)\"를 분명히 정해야 실수가 없기 때문이에요. 학번을 넣으면 학생이 하나 나오는 학교 명부, 상품 번호를 넣으면 가격이 하나 나오는 계산대가 모두 함수예요.\n\n특히 학번과 학생은 **일대일대응**이라서 학번만 알면 학생을 거꾸로 찾을 수 있어요. 이 '거꾸로 찾기'가 곧 역함수예요.",
        },
      ],
      children: [
        {
          id: "why-same-as-middle",
          question: "중학교 함수랑 뜻이 달라진 거예요?",
          answer: [
            {
              type: "text",
              md: "뜻은 같아요. \"$x$ 하나에 $y$ 하나\"라는 핵심은 그대로이고, $x$가 사는 집합($X$)과 $y$가 사는 집합($Y$)을 이름 붙여 드러냈을 뿐이에요.",
            },
          ],
          leadsTo: "m2-function-concept",
        },
      ],
    },
    {
      id: "why-codomain",
      question: "치역이랑 공역은 왜 따로 있어요? 그냥 같으면 안 돼요?",
      answer: [
        {
          type: "text",
          md: "공역은 **나올 수 있다고 미리 정해 둔 자리**(과녁판), 치역은 **실제로 나온 값**(화살이 꽂힌 자리)이에요. 시험 점수는 0점부터 100점까지 나올 수 있다고 정해 두지만, 우리 반 점수에 0점이 꼭 있지는 않죠. 둘이 같은지 따지는 것이 바로 일대일대응을 가리는 열쇠예요.",
        },
      ],
      children: [
        {
          id: "why-range-subset",
          question: "치역은 언제나 공역 안에 들어 있어요?",
          answer: [
            {
              type: "text",
              md: "네. 화살은 공역 $Y$의 원소에만 꽂힐 수 있으니, 꽂힌 원소들의 모임인 치역은 $Y$의 **부분집합**이에요. 기호로 $\\{f(x) \\mid x \\in X\\} \\subset Y$예요.",
            },
          ],
          leadsTo: "h1-set",
        },
      ],
    },
    {
      id: "why-vertical",
      question: "세로선이 두 번 만나면 왜 함수가 아니에요?",
      answer: [
        {
          type: "text",
          md: "세로선 $x = a$ 위의 점은 모두 $x$좌표가 $a$예요. 그래프와 두 점 $(a, 1)$, $(a, -1)$에서 만났다면 \"$x$가 $a$일 때 $y$가 1이기도 하고 $-1$이기도 하다\"는 뜻이에요. 화살이 두 개 나간 것과 같아요.",
        },
      ],
      children: [
        {
          id: "why-graph-points",
          question: "그래프 위의 점이 (x, f(x))인 건 왜요?",
          answer: [
            {
              type: "text",
              md: "함수의 그래프는 \"$x$를 넣었더니 $f(x)$가 나왔다\"는 짝을 점 하나로 찍어 모은 그림이에요. 가로 위치가 넣은 수, 세로 위치가 나온 수예요. 좌표평면에서 점의 위치를 순서쌍으로 나타내는 약속을 그대로 쓴 거예요.",
            },
          ],
          leadsTo: "m1-coordinate-plane",
        },
      ],
    },
    {
      id: "why-same-count",
      question: "일대일대응이면 왜 두 집합의 원소 개수가 같아요?",
      answer: [
        {
          type: "text",
          md: "일대일대응은 $X$와 $Y$의 원소를 **하나씩 짝지은 것**이에요. $X$의 원소마다 화살이 하나씩 나가고, $Y$의 원소마다 화살이 하나씩 꽂히니 짝의 수가 곧 양쪽의 원소 수예요. 의자 놀이에서 남는 사람도 남는 의자도 없으면 사람 수와 의자 수가 같은 것과 같아요.",
        },
      ],
      children: [
        {
          id: "why-same-count-converse",
          question: "그럼 원소 개수가 같으면 무조건 일대일대응이에요?",
          answer: [
            {
              type: "text",
              md: "아니에요. $X = \\{1, 2, 3\\}$에서 $Y = \\{a, b, c\\}$로 모든 화살을 $a$에 보내면 개수는 같아도 일대일대응이 아니에요. 개수가 같다는 것은 일대일대응을 **만들 수 있다**는 뜻일 뿐이에요.",
            },
          ],
          leadsTo: "e6-correspondence",
        },
      ],
    },
    {
      id: "why-same-function",
      question: "식이 다른데 같은 함수일 수도 있어요?",
      answer: [
        {
          type: "widget",
          widget: "FuncArrowMapper",
          params: {
            columns: [{ name: "X", items: [-1, 0, 1] }, { name: "Y", items: [0, 1] }],
            presets: [
              { label: "f(x) = x^2", arrows: [[0, 1], [1, 0], [2, 1]] },
              { label: "g(x) = |x|", arrows: [[0, 1], [1, 0], [2, 1]] },
            ],
            checks: [],
          },
          caption: "두 함수를 번갈아 골라 보세요. 화살표가 달라지나요?",
        },
        {
          type: "text",
          md: "네. 정의역 $\\{-1, 0, 1\\}$에서는 $x^2$와 $|x|$의 화살표가 똑같아요. 두 함수는 **정의역과 공역이 각각 같고, 정의역의 모든 원소에서 함숫값이 같으면** 서로 같은 함수예요. 이때 $f = g$로 써요.",
        },
      ],
      children: [
        {
          id: "why-domain-matters",
          question: "정의역에 2를 넣으면요?",
          answer: [
            {
              type: "text",
              md: "그러면 $2^2 = 4$, $|2| = 2$로 함숫값이 달라져서 같은 함수가 아니에요. 두 함수가 같은지는 식의 모양이 아니라 **정해진 정의역에서 화살표가 같은지**로 따져요. 정의역 $\\{-1, 0, 1\\}$에서 같았던 것은 $|x|$가 수직선에서 0까지의 거리라서 $|-1| = 1 = (-1)^2$처럼 세 값에서 마침 같았기 때문이에요.",
            },
          ],
          leadsTo: "m1-absolute-value",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "read-range",
      title: "치역 읽기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "$X = \\{1, 2, 3\\}$에서 $Y = \\{1, 2, 3, 4, 5\\}$로의 함수 $f(x) = x + 2$의 치역은 무엇일까요?",
        choices: ["$\\{1, 2, 3\\}$", "$\\{3, 4, 5\\}$", "$\\{1, 2, 3, 4, 5\\}$", "$\\{2, 3, 4\\}$"],
        answer: 1,
        hints: ["$f(1)$, $f(2)$, $f(3)$을 구해요.", "치역은 화살이 실제로 꽂힌 원소들이에요."],
        explain: "$f(1) = 3$, $f(2) = 4$, $f(3) = 5$이니 치역은 $\\{3, 4, 5\\}$예요. $\\{1, 2, 3, 4, 5\\}$는 공역이에요.",
      },
    },
    {
      id: "range-five-six",
      title: "치역을 맞춰라",
      level: 1,
      question: {
        kind: "puzzle",
        prompt: "$X = \\{1, 2, 3\\}$에서 $Y = \\{4, 5, 6\\}$으로의 **함수**가 되도록 화살표를 이어 보세요. 단, 치역은 $\\{5, 6\\}$이어야 해요.",
        widget: "FuncArrowMapper",
        params: { columns: [{ name: "X", items: [1, 2, 3] }, { name: "Y", items: [4, 5, 6] }], roles: true },
        goal: (s) => {
          const m = arrows(s);
          return !!m && m.isFunction && m.range.length === 2 && m.range[0] === 1 && m.range[1] === 2;
        },
        hints: ["1, 2, 3에서 화살을 하나씩 이어야 해요.", "4에는 화살이 하나도 꽂히면 안 되고, 5와 6에는 적어도 하나씩 꽂혀야 해요."],
        explain: "예를 들어 $f(1) = 5$, $f(2) = 6$, $f(3) = 5$처럼 이으면 돼요. 세 화살이 5와 6에만 꽂히고 둘 다 한 번 이상 꽂히면 모두 정답이에요. 4는 공역에는 있지만 치역에는 없어요.",
      },
    },
    {
      id: "bijection-values",
      title: "짝 맞추기 추리",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$X = \\{1, 2, 3, 4\\}$에서 $X$로의 함수 $f$가 일대일대응이고 $f(1) = 3$, $f(2) = 1$, $f(3) \\ne 2$예요. $f(3) + f(4)$의 값은 얼마일까요?",
        answer: 6,
        hints: ["일대일대응이면 1, 2, 3, 4가 모두 한 번씩만 함숫값이 돼요.", "3과 1은 이미 쓰였어요. $f(3)$이 될 수 있는 수는?"],
        explain: "3과 1은 이미 함숫값으로 쓰였으니 $f(3)$과 $f(4)$는 2와 4를 하나씩 가져요. $f(3) \\ne 2$이므로 $f(3) = 4$, $f(4) = 2$예요. 따라서 $4 + 2 = 6$이에요.",
      },
    },
    {
      id: "fill-the-box",
      title: "상자를 꽉 채우는 직선",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "$X = \\{x \\mid -1 \\le x \\le 2\\}$에서 $Y = \\{y \\mid -1 \\le y \\le 5\\}$로의 함수 $f(x) = ax + b$가 **일대일대응**이 되도록 $a$, $b$를 맞춰 보세요.",
        widget: "FuncLineTestGraph",
        params: { curves: [{ kind: "linear", a: 1, b: 0 }], sliders: true, domain: [-1, 2], codomain: [-1, 5], tools: "horizontal", shadow: true, hy: 0, view: [-3, 4, -3, 7] },
        goal: (s) => {
          const m = lineTest(s);
          return !!m && m.onto && m.oneToOne;
        },
        hints: ["직선은 기울어져 있기만 하면 일대일함수예요. 남은 것은 파란 그림자가 주황 띠를 꼭 맞게 채우는 것이에요.", "양 끝 $x = -1$, $x = 2$에서의 함숫값이 $-1$과 5가 되어야 해요."],
        explain: "직선이 오른쪽 위로 올라가면 $f(-1) = -1$, $f(2) = 5$여야 해요. $-a + b = -1$, $2a + b = 5$에서 $a = 2$, $b = 1$이에요. 오른쪽 아래로 내려가는 $a = -2$, $b = 3$도 일대일대응이에요.",
      },
    },
    {
      id: "boss-parabola-bijection",
      title: "반쪽 포물선의 일대일대응",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$X = \\{x \\mid x \\ge 1\\}$에서 $Y = \\{y \\mid y \\ge 3\\}$으로의 함수 $f(x) = x^2 - 2x + k$가 일대일대응일 때, 상수 $k$의 값은 얼마일까요?",
        answer: 4,
        hints: [
          "$x^2 - 2x + k = (x - 1)^2 + k - 1$로 고쳐 보면 꼭짓점이 보여요.",
          "$x \\ge 1$에서 이 함수는 계속 커져요. 그러면 치역은 $\\{y \\mid y \\ge f(1)\\}$이에요. 이것이 $Y$와 같아야 해요.",
        ],
        explain: "$f(x) = (x - 1)^2 + k - 1$이라 꼭짓점의 $x$좌표가 1이에요. $x \\ge 1$에서는 $x$가 커질수록 $f(x)$도 커지니 일대일함수이고, 치역은 $\\{y \\mid y \\ge f(1)\\} = \\{y \\mid y \\ge k - 1\\}$이에요. 치역이 공역과 같으려면 $k - 1 = 3$, 곧 $k = 4$예요.",
      },
    },
  ],
  outro: [
    {
      scene: "classroom",
      actors: [{ who: "minseo", mood: "surprised", pose: "stand" }, { who: "harin", mood: "happy", pose: "point" }],
      prop: { item: "box", count: 4, label: "4번은 비어도 돼요" },
      lines: [
        { who: "minseo", text: "친구마다 딱 한\u00a0칸씩이면 돼. 4번은 비어도 괜찮았네." },
        { who: "harin", text: "친구에게서 나가는 화살만 세면 되는구나!" },
      ],
    },
    {
      scene: "classroom",
      actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "minseo", mood: "proud", pose: "stand" }],
      lines: [
        { who: "doyun", text: "'가'에게 두 칸 주면 화살이 두 개라 함수가 아니네." },
        { who: "minseo", text: "사물함이 3개고 친구마다 다른\u00a0칸이면 일대일대응이야." },
      ],
    },
  ],
  summary: {
    picture: { anim: "H1FunctionArrowsToGraph", t: 10.9 },
    line: "$X$의 원소마다 화살이 딱 하나씩 나가면 함수, 짝이 남김없이 딱 맞으면 일대일대응이에요.",
  },
};

export default lesson;
