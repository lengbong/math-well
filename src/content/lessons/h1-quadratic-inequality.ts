/**
 * 이차부등식(고1 공통수학1): 이차부등식과 이차함수의 그래프, 연립이차부등식.
 * ParabolaSignReader로 포물선이 x축보다 위·아래에 있는 x의 범위를 읽고(꼭짓점을 끌어 판별식의 세 경우를 본다),
 * InequalityOverlapLine(common)으로 여러 범위의 공통부분을 표시한다.
 */
import type { Lesson } from "@/content/types";
import type { InequalityOverlapState } from "@/widgets/InequalityOverlapLine";
import type { ParabolaSignState } from "@/widgets/ParabolaSignReader";

const parabola = (s: unknown): ParabolaSignState | null => (s && typeof s === "object" && "mode" in s ? (s as ParabolaSignState) : null);
const read = (s: unknown) => {
  const m = parabola(s);
  return m && m.mode === "read" && "kind" in m ? m : null;
};
const mark = (s: unknown) => {
  const m = parabola(s);
  return m && m.mode === "mark" && "region" in m ? m : null;
};
const common = (s: unknown) => {
  const o = s && typeof s === "object" && "mode" in s ? (s as InequalityOverlapState) : null;
  return o && o.mode === "common" && "lo" in o ? o : null;
};

const lesson: Lesson = {
  conceptId: "h1-quadratic-inequality",

  hook: {
    title: "얼마에 팔아야 이익이 날까",
    md: `학교 축제에서 컵떡볶이를 팔아요. 한 컵 값을 $x$천 원으로 정하면 하루 이익이 $y$만 원이라고 해요.

$$y = -x^2 + 8x - 12$$

값이 너무 싸면 남는 것이 없고, 너무 비싸면 사는 사람이 없어요. **이익이 나는**, 곧 $y > 0$인 값의 범위가 궁금해요. 아래에서 $x$축 위의 점을 끌어 보세요. 포물선이 $x$축보다 위에 있는 곳은 어디서부터 어디까지인가요?`,
    widget: {
      widget: "ParabolaSignReader",
      params: { a: -1, p: 4, q: 4, rel: ">", x: 1, showSolution: false, lock: ["vertex", "rel", "a"], view: [-1, 9, -6, 6] },
    },
  },

  steps: [
    {
      id: "sign-read",
      title: "포물선이 x축보다 위에 있는 곳",
      blocks: [
        {
          type: "text",
          md: "$x^2 - 2x - 3 > 0$처럼 모든 항을 좌변으로 옮겨 정리했을 때 좌변이 $x$에 대한 이차식인 부등식을 **이차부등식**이라고 해요. 이 부등식은 '이차함수 $y = x^2 - 2x - 3$의 함숫값이 양수인 $x$를 찾아라'와 같은 말이에요.",
        },
        {
          type: "widget",
          widget: "ParabolaSignReader",
          params: { a: 1, p: 1, q: -4, rel: ">", x: 0, showSolution: false, lock: ["vertex", "rel", "a"] },
          caption: "점을 왼쪽 끝에서 오른쪽 끝까지 끌어 보세요. 참과 거짓은 어디에서 바뀌나요?",
        },
        {
          type: "text",
          md: "참과 거짓이 바뀌는 곳은 포물선이 $x$축과 만나는 $x = -1$과 $x = 3$이에요. 이 두 수는 이차방정식 $x^2 - 2x - 3 = 0$의 근이에요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "위 그래프에서 포물선이 $x$축보다 **위**에 있는 $x$의 값의 범위는 무엇일까요?",
            choices: ["$-1 < x < 3$", "$x < -1$ 또는 $x > 3$", "$x > 3$", "$x > -1$"],
            answer: 1,
            hints: ["점을 $x = -2$와 $x = 4$에 놓아 보세요. 둘 다 참인가요?"],
            explain: "포물선은 $x = -1$의 왼쪽과 $x = 3$의 오른쪽에서 $x$축보다 위에 있어요. 그래서 $x^2 - 2x - 3 > 0$의 해는 $x < -1$ 또는 $x > 3$이에요. $x > 3$만 쓰면 왼쪽 조각을 빠뜨려요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "이차부등식 $ax^2 + bx + c > 0$의 해는 이차함수 $y = ax^2 + bx + c$의 그래프가 **$x$축보다 위**에 있는 $x$의 범위예요. $< 0$이면 **$x$축보다 아래**에 있는 범위예요.",
        },
      ],
    },
    {
      id: "two-roots",
      title: "두 근의 사이일까, 바깥일까",
      blocks: [
        {
          type: "text",
          md: "이번에는 해를 칠해 뒀어요. 부등호를 바꿔 가며 해가 어떻게 달라지는지 보세요. 아래로 볼록한 포물선은 두 근 **사이**에서 $x$축 아래로 내려가고, 두 근의 **바깥**에서 위에 있어요.",
        },
        {
          type: "widget",
          widget: "ParabolaSignReader",
          params: { a: 1, p: 1, q: -4, rel: ">", x: 0, lock: ["vertex", "a"] },
          caption: "부등호에 등호가 붙으면 해에서 무엇이 달라지나요?",
        },
        {
          type: "math",
          tex: "\\begin{aligned} (x - \\alpha)(x - \\beta) > 0 &\\iff x < \\alpha \\ \\text{또는}\\ x > \\beta \\\\ (x - \\alpha)(x - \\beta) < 0 &\\iff \\alpha < x < \\beta \\end{aligned}",
        },
        {
          type: "text",
          md: "여기서 $\\alpha < \\beta$예요. 그래프를 매번 정확히 그릴 필요는 없어요. 인수분해해서 두 근을 구하고, 아래로 볼록한 포물선을 대강 그려 사이인지 바깥인지만 보면 돼요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "이차부등식 $x^2 - x - 6 \\ge 0$의 해를 $x$축 위에 나타내 보세요.",
            widget: "ParabolaSignReader",
            params: { mode: "mark", a: 1, p: 0.5, q: -6.25, rel: ">=", lo: -1, hi: 1, view: [-5, 6, -8, 8] },
            goal: (s) => {
              const m = mark(s);
              return !!m && m.lo === -2 && m.hi === 3 && m.region === "outside" && m.closed;
            },
            hints: ["$x^2 - x - 6 = (x + 2)(x - 3)$이에요.", "포물선이 $x$축보다 위에 있거나 $x$축 위에 있는 곳을 찾아요. 사이인가요, 바깥인가요?"],
            explain: "$(x + 2)(x - 3) \\ge 0$이에요. 포물선은 두 근 $-2$, $3$의 바깥에서 $x$축보다 위에 있고, 등호가 있으니 두 근도 해에 들어가요. 해는 $x \\le -2$ 또는 $x \\ge 3$이에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "'바깥'의 해는 두 조각이라 한 줄로 이어 쓸 수 없어요. $3 < x < -1$이나 $-1 > x > 3$처럼 쓰면 틀려요. 꼭 **$x < -1$ 또는 $x > 3$**이라고 써요.",
        },
      ],
    },
    {
      id: "negative-a",
      title: "이차항의 계수가 음수일 때",
      blocks: [
        {
          type: "text",
          md: "처음의 떡볶이 문제 $-x^2 + 8x - 12 > 0$을 풀어요. 위로 볼록한 포물선을 그대로 읽어도 되지만, 실수를 줄이려면 양변에 $-1$을 곱해 **이차항의 계수를 양수로** 만들어요. 음수를 곱했으니 부등호 방향이 바뀌어요.",
        },
        {
          type: "math",
          tex: "\\begin{gathered} -x^2 + 8x - 12 > 0 \\\\ x^2 - 8x + 12 < 0 \\\\ (x - 2)(x - 6) < 0 \\end{gathered}",
        },
        {
          type: "widget",
          widget: "ParabolaSignReader",
          params: { a: -1, p: 4, q: 4, rel: ">", x: 1, lock: ["vertex", "rel", "a"], view: [-1, 9, -6, 6] },
          caption: "위로 볼록한 포물선에서 직접 읽은 해와 위의 계산이 같은가요?",
        },
        {
          type: "text",
          md: "해는 $2 < x < 6$이에요. 한 컵 값을 2천 원보다 비싸고 6천 원보다 싸게 정해야 이익이 나요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "이차부등식 $-x^2 + 2x + 8 \\ge 0$을 만족하는 정수 $x$는 모두 몇 개일까요?",
            answer: 7,
            unit: "개",
            hints: ["양변에 $-1$을 곱하면 $x^2 - 2x - 8 \\le 0$이에요.", "$(x + 2)(x - 4) \\le 0$이에요. 양 끝의 수도 들어가요."],
            explain: "양변에 $-1$을 곱하면 $x^2 - 2x - 8 \\le 0$, 곧 $(x + 2)(x - 4) \\le 0$이라서 $-2 \\le x \\le 4$예요. 정수는 $-2, -1, 0, 1, 2, 3, 4$의 7개예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "이차부등식 푸는 순서",
          md: `① 모든 항을 좌변으로 옮기고, 이차항의 계수를 양수로 만들기
② 좌변을 인수분해하거나 근의 공식으로 $x$축과 만나는 점 찾기
③ 아래로 볼록한 포물선을 그려 $> 0$이면 바깥, $< 0$이면 사이`,
        },
      ],
    },
    {
      id: "touch-or-miss",
      title: "x축에 닿기만 하거나, 만나지 않거나",
      blocks: [
        {
          type: "text",
          md: "포물선이 $x$축과 늘 두 점에서 만나는 것은 아니에요. 꼭짓점을 잡고 위로 끌어 올려 보세요. $x$축에 닿는 순간과 $x$축에서 떨어진 뒤에 해가 어떻게 되는지 부등호를 바꿔 가며 살펴봐요.",
        },
        {
          type: "widget",
          widget: "ParabolaSignReader",
          params: { a: 1, p: 2, q: -1, rel: ">", x: 0, lock: ["a"] },
          caption: "포물선이 x축 위로 완전히 떠오르면 > 0의 해와 < 0의 해는 각각 무엇인가요?",
        },
        {
          type: "text",
          md: `이차방정식 $ax^2 + bx + c = 0$의 판별식 $D$로 정리하면($a > 0$) 이래요.

- $D = 0$ (접한다, 중근 $\\alpha$): 포물선은 $x = \\alpha$에서만 0이고 나머지에서는 양수예요.
- $D < 0$ (만나지 않는다): 포물선은 늘 $x$축보다 위에 있어요. $> 0$의 해는 **모든 실수**, $< 0$의 해는 **없어요**.`,
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "꼭짓점을 끌어, 위에 쓰인 이차부등식($\\le 0$)의 해가 $x = 2$ 하나뿐이 되게 해 보세요.",
            widget: "ParabolaSignReader",
            params: { a: 1, p: 2, q: -1, rel: "<=", x: 0, lock: ["a", "rel"] },
            goal: (s) => {
              const m = read(s);
              return !!m && m.kind === "point" && m.alpha === 2;
            },
            hints: ["함숫값이 0 이하인 $x$가 딱 하나여야 해요. 포물선이 $x$축과 어떻게 만나야 할까요?", "꼭짓점이 $x$축 위에 놓이면 돼요."],
            explain: "꼭짓점이 $(2, 0)$이면 식은 $(x - 2)^2 = x^2 - 4x + 4$예요. $(x - 2)^2 \\le 0$을 만족하는 것은 $(x - 2)^2 = 0$일 때뿐이라서 해는 $x = 2$예요.",
          },
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "이차부등식 $x^2 + 2x + 5 > 0$의 해는 무엇일까요?",
            choices: ["해는 없다", "$x = -1$", "$x \\ne -1$인 모든 실수", "모든 실수"],
            answer: 3,
            hints: ["$x^2 + 2x + 5 = 0$의 판별식의 부호를 구해 보세요.", "$x^2 + 2x + 5 = (x + 1)^2 + 4$예요."],
            explain: "$x^2 + 2x + 5 = (x + 1)^2 + 4$는 어떤 실수 $x$에서도 4 이상이라 늘 양수예요. 판별식으로 보면 $D = 4 - 20 < 0$이라 그래프가 $x$축과 만나지 않아요. 해는 모든 실수예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$(x - \\alpha)^2$은 $x = \\alpha$에서만 0, 나머지에서는 양수예요. 그래서 $(x - \\alpha)^2 > 0$의 해는 $x \\ne \\alpha$인 모든 실수, $\\ge 0$은 모든 실수, $< 0$은 해가 없고, $\\le 0$은 $x = \\alpha$예요. 외우기보다 접하는 포물선을 그려서 읽어요.",
        },
      ],
    },
    {
      id: "system",
      title: "연립이차부등식",
      blocks: [
        {
          type: "text",
          md: "연립부등식에서 차수가 가장 높은 부등식이 이차부등식이면 **연립이차부등식**이라고 해요. 푸는 방법은 연립일차부등식과 같아요. **각각 풀고, 수직선에서 공통부분**을 찾아요.",
        },
        {
          type: "math",
          tex: "\\begin{cases} x^2 - x - 6 < 0 \\\\ 2x - 1 \\ge 1 \\end{cases}",
        },
        {
          type: "text",
          md: "첫 부등식은 $(x + 2)(x - 3) < 0$에서 $-2 < x < 3$, 둘째 부등식은 $x \\ge 1$이에요. 두 해를 수직선에 그려 뒀어요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "두 해의 공통부분을 금색 점으로 표시해 보세요.",
            widget: "InequalityOverlapLine",
            params: {
              mode: "common",
              min: -5,
              max: 6,
              rows: [
                { tex: "x^2 - x - 6 < 0", from: -2, to: 3 },
                { tex: "2x - 1 \\ge 1", from: 1, to: null, closed: true },
              ],
              lo: -4,
              hi: -3,
            },
            goal: (s) => {
              const m = common(s);
              return !!m && m.lo === 1 && m.hi === 3 && m.includeLo && !m.includeHi;
            },
            hints: ["두 막대가 함께 지나가는 곳을 찾아요.", "1은 두 해에 모두 들어가나요? 3은요?"],
            explain: "$-2 < x < 3$과 $x \\ge 1$의 공통부분은 $1 \\le x < 3$이에요. 1은 양쪽에 모두 들어가서 ●, 3은 첫 부등식의 해가 아니라서 ○예요.",
          },
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "연립부등식 $x^2 - 4 \\le 0$, $x^2 - x - 2 > 0$을 만족하는 정수 $x$의 값을 구해 보세요.",
            answer: -2,
            hints: ["첫 부등식은 $-2 \\le x \\le 2$예요.", "둘째 부등식은 $(x + 1)(x - 2) > 0$에서 $x < -1$ 또는 $x > 2$예요.", "공통부분은 $-2 \\le x < -1$이에요."],
            explain: "$x^2 - 4 \\le 0$에서 $-2 \\le x \\le 2$이고, $(x + 1)(x - 2) > 0$에서 $x < -1$ 또는 $x > 2$예요. 공통부분은 $-2 \\le x < -1$이고, 이 범위의 정수는 $-2$ 하나예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "연립이차부등식도 **각각 풀고 공통부분**이에요. '바깥' 모양의 해는 수직선에 두 조각으로 그려야 겹치는 곳을 놓치지 않아요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-both-positive",
      question: "(x − 1)(x − 3) > 0을 x − 1 > 0, x − 3 > 0으로 풀면 왜 안 돼요?",
      answer: [
        {
          type: "text",
          md: "곱이 양수가 되는 경우가 하나 더 있기 때문이에요. 두 수가 **모두 음수**여도 곱은 양수예요. $x = 0$을 넣으면 $(-1) \\times (-3) = 3 > 0$으로 참이에요. 그래서 $x > 3$뿐 아니라 $x < 1$도 해예요.",
        },
      ],
      leadsTo: "m1-integer-mul-div",
      children: [
        {
          id: "why-sign-cases",
          question: "그럼 그래프 없이 부호만 따져서 풀 수도 있어요?",
          answer: [
            {
              type: "text",
              md: "있어요. '둘 다 양수' 또는 '둘 다 음수'로 나누면 연립일차부등식 두 개가 돼요. $x - 1 > 0$이고 $x - 3 > 0$이면 $x > 3$, $x - 1 < 0$이고 $x - 3 < 0$이면 $x < 1$이에요. 두 경우를 합치면 $x < 1$ 또는 $x > 3$으로 그래프에서 읽은 것과 같아요. 그래프는 이 경우 나누기를 한눈에 보여 주는 그림이에요.",
            },
          ],
          leadsTo: "h1-linear-inequality-system",
        },
      ],
    },
    {
      id: "why-not-plus-minus",
      question: "x² > 4의 해를 x > ±2라고 쓰면 왜 틀려요?",
      answer: [
        {
          type: "text",
          md: "$x > \\pm 2$는 뜻이 정해지지 않는 표현이에요. $x^2 - 4 > 0$으로 옮겨 $(x + 2)(x - 2) > 0$을 풀면 $x < -2$ 또는 $x > 2$예요. $x = -3$은 $9 > 4$로 참인데 '$x > -2$'로 읽으면 빠져 버리고, $x = 0$은 거짓인데 들어가 버려요. 방정식 $x^2 = 4$를 풀 때처럼 제곱근만 씌우면 안 돼요.",
        },
      ],
      children: [
        {
          id: "why-square-abs",
          question: "x² < 4는 어떻게 돼요?",
          answer: [
            {
              type: "text",
              md: "$(x + 2)(x - 2) < 0$이라서 $-2 < x < 2$예요. 이것은 $|x| < 2$와 같아요. 제곱이 4보다 작다는 것은 0에서의 거리가 2보다 가깝다는 뜻이에요. 마찬가지로 $x^2 > 4$는 $|x| > 2$와 같아요.",
            },
          ],
          leadsTo: "h1-linear-inequality-system",
        },
      ],
    },
    {
      id: "why-boundary-roots",
      question: "왜 이차방정식의 근이 해의 경계가 돼요?",
      answer: [
        {
          type: "text",
          md: "이차함수의 그래프는 끊어지지 않고 이어진 곡선이에요. 함숫값이 양수에서 음수로 바뀌려면 그 사이에 꼭 0을 지나야 해요. 그러니 부호가 바뀔 수 있는 곳은 $y = 0$인 곳, 곧 이차방정식의 근뿐이에요. 근과 근 사이에서는 부호가 그대로예요.",
        },
      ],
      leadsTo: "h1-quadratic-eq-function",
      children: [
        {
          id: "why-test-point",
          question: "사이인지 바깥인지 헷갈리면 어떻게 확인해요?",
          answer: [
            {
              type: "text",
              md: "수 하나를 넣어 봐요. $(x + 2)(x - 3) < 0$에서 두 근 사이의 수 $x = 0$을 넣으면 $-6 < 0$으로 참이에요. 한 구간 안에서는 부호가 바뀌지 않으니 $-2 < x < 3$ 전체가 해예요. 중학교에서 일차부등식의 해를 확인하던 방법과 같아요.",
            },
          ],
          leadsTo: "m2-linear-inequality",
        },
      ],
    },
    {
      id: "why-all-reals",
      question: "판별식이 음수면 방정식은 실근이 없는데, 부등식은 왜 해가 '모든 실수'예요?",
      answer: [
        {
          type: "text",
          md: "방정식은 '$y = 0$인 곳'을 묻고, 부등식은 '$y > 0$인 곳'을 물어요. 그래프가 $x$축과 만나지 않으면 0인 곳은 없지만, 아래로 볼록한 포물선 전체가 $x$축 위에 떠 있으니 양수인 곳은 전부예요. 묻는 것이 다르니 답도 달라요.",
        },
      ],
      leadsTo: "h1-discriminant",
      children: [
        {
          id: "why-always-positive",
          question: "그래프 없이 늘 양수라는 걸 어떻게 알아요?",
          answer: [
            {
              type: "text",
              md: "완전제곱식으로 고쳐 봐요. $x^2 + 2x + 5 = (x + 1)^2 + 4$예요. 실수의 제곱 $(x + 1)^2$은 0 이상이니 여기에 4를 더하면 늘 4 이상이에요. 꼭짓점의 $y$좌표가 양수라는 것과 같은 말이에요.",
            },
          ],
          leadsTo: "m3-perfect-square",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "factored-less",
      title: "사이일까 바깥일까",
      level: 1,
      question: {
        kind: "choice",
        prompt: "이차부등식 $(x + 1)(x - 4) < 0$의 해는 무엇일까요?",
        choices: ["$x < -1$ 또는 $x > 4$", "$-1 < x < 4$", "$-4 < x < 1$", "$x < 4$"],
        answer: 1,
        hints: ["아래로 볼록한 포물선이 $x$축보다 아래에 있는 곳은 두 근의 사이인가요, 바깥인가요?"],
        explain: "$y = (x + 1)(x - 4)$의 그래프는 $x = -1$, $x = 4$에서 $x$축과 만나고, 그 사이에서 $x$축보다 아래에 있어요. 해는 $-1 < x < 4$예요.",
      },
    },
    {
      id: "count-integers",
      title: "정수 해의 개수",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "이차부등식 $x^2 - 5x + 4 \\le 0$을 만족하는 정수 $x$는 모두 몇 개일까요?",
        answer: 4,
        unit: "개",
        hints: ["$x^2 - 5x + 4 = (x - 1)(x - 4)$예요."],
        explain: "$(x - 1)(x - 4) \\le 0$에서 $1 \\le x \\le 4$예요. 정수는 $1, 2, 3, 4$의 4개예요.",
      },
    },
    {
      id: "mark-upside-down",
      title: "위로 볼록한 포물선에서 읽기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "이차부등식 $-x^2 + 2x + 3 > 0$의 해를 $x$축 위에 나타내 보세요.",
        widget: "ParabolaSignReader",
        params: { mode: "mark", a: -1, p: 1, q: 4, rel: ">", lo: -3, hi: 1, region: "outside", closed: true },
        goal: (s) => {
          const m = mark(s);
          return !!m && m.lo === -1 && m.hi === 3 && m.region === "inside" && !m.closed;
        },
        hints: ["포물선이 $x$축보다 위에 있는 곳을 찾아요.", "양변에 $-1$을 곱하면 $x^2 - 2x - 3 < 0$, 곧 $(x + 1)(x - 3) < 0$이에요."],
        explain: "양변에 $-1$을 곱하면 $(x + 1)(x - 3) < 0$이라서 $-1 < x < 3$이에요. 위로 볼록한 포물선이 두 근 사이에서 $x$축보다 위에 있는 것과 같아요. 등호가 없으니 경계는 ○예요.",
      },
    },
    {
      id: "system-two-quadratics",
      title: "이차부등식 두 개",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "연립부등식 $x^2 - x - 6 < 0$, $x^2 - 4x + 3 > 0$의 해를 금색 점으로 표시해 보세요. 각 부등식의 해는 그려 뒀어요.",
        widget: "InequalityOverlapLine",
        params: {
          mode: "common",
          min: -5,
          max: 6,
          rows: [
            { tex: "x^2 - x - 6 < 0", from: -2, to: 3 },
            { tex: "x^2 - 4x + 3 > 0", from: 1, to: 3, outside: true },
          ],
          lo: 4,
          hi: 5,
        },
        goal: (s) => {
          const m = common(s);
          return !!m && m.lo === -2 && m.hi === 1 && !m.includeLo && !m.includeHi;
        },
        hints: ["②의 해는 두 조각이에요. ①의 막대와 함께 지나가는 곳은 어느 조각 쪽인가요?", "3은 ①에도 ②에도 들어가지 않아요."],
        explain: "①은 $(x + 2)(x - 3) < 0$에서 $-2 < x < 3$, ②는 $(x - 1)(x - 3) > 0$에서 $x < 1$ 또는 $x > 3$이에요. ①과 겹치는 곳은 $-2 < x < 1$뿐이에요.",
      },
    },
    {
      id: "always-positive",
      title: "모든 실수에서 성립하려면",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "모든 실수 $x$에 대하여 $x^2 + 2kx + 9 > 0$이 성립하도록 하는 정수 $k$는 모두 몇 개일까요?",
        answer: 5,
        unit: "개",
        hints: ["그래프가 $x$축과 만나지 않아야 해요. 판별식의 부호는요?", "$\\frac{D}{4} = k^2 - 9 < 0$을 풀어요. 이것도 이차부등식이에요."],
        explain: "아래로 볼록한 포물선이 $x$축과 만나지 않아야 하니 판별식이 음수여야 해요. $\\frac{D}{4} = k^2 - 9 < 0$에서 $(k + 3)(k - 3) < 0$, 곧 $-3 < k < 3$이에요. 정수 $k$는 $-2, -1, 0, 1, 2$의 5개예요.",
      },
    },
    {
      id: "garden",
      title: "울타리 20 m로 만드는 꽃밭",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "길이가 20 m인 울타리를 모두 써서 직사각형 모양의 꽃밭을 만들어요. 넓이가 21 m² 이상이 되게 하려면 가로의 길이는 최대 몇 m까지 될 수 있을까요?",
        answer: 7,
        unit: "m",
        hints: ["가로를 $x$ m라 하면 세로는 $(10 - x)$ m예요.", "$x(10 - x) \\ge 21$을 정리하면 $x^2 - 10x + 21 \\le 0$이에요."],
        explain: "가로를 $x$ m라 하면 세로는 $(10 - x)$ m이고 $x(10 - x) \\ge 21$이에요. 정리하면 $x^2 - 10x + 21 \\le 0$, 곧 $(x - 3)(x - 7) \\le 0$이라서 $3 \\le x \\le 7$이에요. 가로는 최대 7 m예요. 확인: 가로 7 m, 세로 3 m이면 넓이는 21 m²예요.",
      },
    },
  ],
};

export default lesson;
