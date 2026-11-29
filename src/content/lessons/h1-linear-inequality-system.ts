/**
 * 연립일차부등식(고1 공통수학1): 연립일차부등식, A < B < C 꼴, 절댓값을 포함한 일차부등식.
 * InequalityOverlapLine으로 두 해를 층층이 그려 겹치는 곳을 찾고,
 * AbsoluteInequalityBand로 |x − c| < r 를 'c에서의 거리'로 읽는다. 풀이 한 줄 한 줄은 중2의 InequalityStepSolver를 다시 쓴다.
 */
import type { Lesson } from "@/content/types";
import type { AbsoluteInequalityBandState } from "@/widgets/AbsoluteInequalityBand";
import type { InequalityOverlapState } from "@/widgets/InequalityOverlapLine";

const overlap = (s: unknown): InequalityOverlapState | null => (s && typeof s === "object" && "mode" in s ? (s as InequalityOverlapState) : null);
const rays = (s: unknown) => {
  const o = overlap(s);
  return o && o.mode === "rays" && "overlap" in o ? o : null;
};
const common = (s: unknown) => {
  const o = overlap(s);
  return o && o.mode === "common" && "lo" in o ? o : null;
};
const band = (s: unknown): AbsoluteInequalityBandState | null => (s && typeof s === "object" && "lo" in s && "rel" in s && "r" in s ? (s as AbsoluteInequalityBandState) : null);

const lesson: Lesson = {
  conceptId: "h1-linear-inequality-system",

  hook: {
    title: "쿠폰도 쓰고, 예산도 지키고",
    md: `문구점에서 1000원짜리 지우개 하나와 700원짜리 연필 $x$자루를 사려고 해요. 조건이 두 개예요.

- 5000원 **넘게** 사야 할인 쿠폰을 쓸 수 있어요: $700x + 1000 > 5000$
- 가진 돈은 9000원이에요: $700x + 1000 \\le 9000$

아래에서 $x$에 수를 넣어 보세요. 두 조건을 **모두** 만족하는 수는 어디에 모여 있나요? 부등식이 하나일 때와 무엇이 다른가요?`,
    widget: { widget: "InequalityOverlapLine", params: { mode: "test", first: "700x + 1000 > 5000", second: "700x + 1000 <= 9000", min: 0, max: 14, x: 3 } },
  },

  steps: [
    {
      id: "overlap",
      title: "두 해가 겹치는 곳",
      blocks: [
        {
          type: "text",
          md: "부등식 ①의 해와 ②의 해를 수직선에 높이를 달리해 그렸어요. 금색이 두 해가 겹치는 곳이에요. 경계의 점을 이리저리 끌어 보세요.",
        },
        {
          type: "widget",
          widget: "InequalityOverlapLine",
          params: { mode: "rays", min: -6, max: 6 },
          caption: "②의 경계를 ①의 경계보다 왼쪽으로 끌면 겹치는 곳은 어떻게 되나요?",
        },
        {
          type: "text",
          md: "두 개 이상의 부등식을 한 쌍으로 묶은 것을 **연립부등식**이라 하고, 모두 일차부등식이면 **연립일차부등식**이라고 해요. 두 부등식을 **동시에** 만족하는 $x$의 값의 범위가 연립부등식의 **해**예요. 수직선에서는 두 해의 **공통부분**이에요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "두 부등식을 각각 풀어 ①, ②의 해를 수직선에 나타내 보세요. 겹치는 곳이 연립부등식의 해예요.",
            widget: "InequalityOverlapLine",
            params: { mode: "rays", first: "2x - 1 > 3", second: "x + 4 >= 3x - 6", min: -4, max: 8, b1: 0, b2: 0 },
            goal: (s) => {
              const m = rays(s);
              return !!m && m.correct;
            },
            hints: ["①은 $2x > 4$예요.", "②는 이항하면 $-2x \\ge -10$이에요. 음수로 나누면 부등호 방향이 바뀌어요.", "등호가 있는 쪽의 경계는 ●예요."],
            explain: "①은 $2x > 4$에서 $x > 2$예요. ②는 $-2x \\ge -10$에서 $x \\le 5$예요. 두 해의 공통부분은 $2 < x \\le 5$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "연립부등식의 해 = 각 부등식의 해의 **공통부분**. 수직선에 따로따로 그린 뒤 겹치는 곳을 읽어요.",
        },
      ],
    },
    {
      id: "solve-system",
      title: "따로 풀고, 함께 그리고",
      blocks: [
        {
          type: "text",
          md: "연립일차부등식은 새로 배울 계산이 없어요. 부등식을 **하나씩** 중학교에서 배운 대로 풀면 돼요. 먼저 $5x - 3 \\le 2x + 9$를 풀어 보세요.",
        },
        {
          type: "widget",
          widget: "InequalityStepSolver",
          params: { inequality: "5x - 3 <= 2x + 9" },
          caption: "이항하고 x의 계수로 나눠요. 해는 무엇인가요?",
        },
        {
          type: "text",
          md: "다른 부등식 $3x + 1 > x - 5$는 $2x > -6$에서 $x > -3$이에요. 이제 두 해를 한 수직선에 그려요.",
        },
        {
          type: "widget",
          widget: "InequalityOverlapLine",
          params: { mode: "rays", first: "3x + 1 > x - 5", second: "5x - 3 <= 2x + 9", min: -6, max: 7, b1: 0, b2: 0 },
          caption: "①, ②의 해를 그려 보세요. 연립부등식의 해는 무엇인가요?",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "연립부등식 $4x - 1 \\ge 2x + 5$, $3x - 2 < x + 10$을 만족하는 정수 $x$는 모두 몇 개일까요?",
            answer: 3,
            unit: "개",
            hints: ["첫 부등식은 $2x \\ge 6$, 둘째 부등식은 $2x < 12$예요.", "$3 \\le x < 6$이에요. 양 끝의 수가 들어가는지 살펴요."],
            explain: "첫 부등식에서 $x \\ge 3$, 둘째 부등식에서 $x < 6$이라서 해는 $3 \\le x < 6$이에요. 이 범위의 정수는 $3, 4, 5$의 3개예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "연립일차부등식 푸는 순서",
          md: `① 각 부등식을 따로 풀기
② 두 해를 한 수직선 위에 나타내기
③ 공통부분을 찾아 $a < x \\le b$ 꼴로 쓰기`,
        },
      ],
    },
    {
      id: "special",
      title: "한 점만 남거나, 아무것도 안 남거나",
      blocks: [
        {
          type: "text",
          md: "두 해가 늘 넉넉하게 겹치는 것은 아니에요. 지금은 $x \\ge 2$와 $x \\le 2$가 그려져 있어요. 겹치는 곳을 보고, ●를 ○로 바꾸거나 경계를 한 칸 옮겨 보세요.",
        },
        {
          type: "widget",
          widget: "InequalityOverlapLine",
          params: { mode: "rays", min: -4, max: 8, b1: 2, dir1: "right", closed1: true, b2: 2, dir2: "left", closed2: true },
          caption: "한쪽만 ○로 바꿔도 겹치는 곳이 남나요?",
        },
        {
          type: "text",
          md: "$x \\ge 2$이고 $x \\le 2$이면 해는 $x = 2$ 하나예요. 한쪽이라도 등호가 빠지면 2가 양쪽에 동시에 들어갈 수 없어서 **해는 없어요**. 두 해가 서로 등지고 떨어져 있을 때도 해가 없어요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "연립부등식 $2x + 1 \\ge 7$, $x - 4 < -1$의 해는 무엇일까요?",
            choices: ["$x = 3$", "$x \\ge 3$", "$x < 3$", "해는 없다"],
            answer: 3,
            hints: ["각각 풀면 $x \\ge 3$, $x < 3$이에요.", "3은 둘째 부등식의 해인가요?"],
            explain: "첫 부등식에서 $x \\ge 3$, 둘째 부등식에서 $x < 3$이에요. 3 이상이면서 3보다 작은 수는 없으니 해는 없어요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "공통부분이 없다고 해서 문제가 잘못된 것이 아니에요. 답을 **\"해는 없다\"**라고 써요. 경계의 수가 같을 때는 ●와 ●가 만날 때만 그 한 점이 해예요.",
        },
      ],
    },
    {
      id: "chain",
      title: "A < B < C 꼴",
      blocks: [
        {
          type: "text",
          md: "$3x - 2 < x + 4 \\le 2x + 7$처럼 부등호가 두 번 이어진 식은 부등식 두 개를 한 줄에 쓴 거예요. **가운데 식을 두 번 써서** 둘로 나눠요.",
        },
        {
          type: "math",
          tex: "A < B < C \\iff \\begin{cases} A < B \\\\ B < C \\end{cases}",
        },
        {
          type: "widget",
          widget: "InequalityOverlapLine",
          params: { mode: "rays", first: "3x - 2 < x + 4", second: "x + 4 <= 2x + 7", min: -7, max: 7, b1: 0, b2: 0 },
          caption: "나눈 두 부등식을 풀어 해를 그려 보세요.",
        },
        {
          type: "text",
          md: "①은 $2x < 6$에서 $x < 3$, ②는 $-x \\le 3$에서 $x \\ge -3$이에요. 그래서 해는 $-3 \\le x < 3$이에요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "부등식 $-1 < 2x + 3 \\le 9$의 해가 $a < x \\le b$일 때, $a + b$의 값을 구해 보세요.",
            answer: 1,
            hints: ["$-1 < 2x + 3$과 $2x + 3 \\le 9$로 나눠요.", "가운데에만 $x$가 있으면 세 변에서 똑같이 3을 빼고 2로 나눠도 돼요."],
            explain: "$-1 < 2x + 3$에서 $x > -2$, $2x + 3 \\le 9$에서 $x \\le 3$이에요. 해는 $-2 < x \\le 3$이라서 $a + b = -2 + 3 = 1$이에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "$A < B < C$를 $A < B$, $A < C$로 나누면 안 돼요. $B$와 $C$ 가운데 누가 큰지에 대한 조건이 사라져요. 꼭 $A < B$, $B < C$로 나눠요.",
        },
      ],
    },
    {
      id: "absolute",
      title: "절댓값이 있는 부등식은 거리로 읽어요",
      blocks: [
        {
          type: "text",
          md: "$|x - 1|$은 수직선에서 $x$와 1 사이의 **거리**예요. 그러니 $|x - 1| < 2$는 '1에서 거리가 2보다 가까운 수'를 찾으라는 말이에요. 가운데 점과 끝 점을 끌어 보고, 부등호도 바꿔 보세요.",
        },
        {
          type: "widget",
          widget: "AbsoluteInequalityBand",
          params: { c: 1, r: 2, rel: "<" },
          caption: "부등호를 >로 바꾸면 해의 모양은 어떻게 달라지나요?",
        },
        {
          type: "text",
          md: "$a > 0$일 때 이렇게 정리할 수 있어요. '가깝다'는 두 수 **사이**, '멀다'는 두 수의 **바깥**이에요.",
        },
        {
          type: "math",
          tex: "\\begin{aligned} |x| < a &\\iff -a < x < a \\\\ |x| > a &\\iff x < -a \\ \\text{또는}\\ x > a \\end{aligned}",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "부등식 $|x - 2| \\le 3$이 되도록 띠를 맞춰 보세요. 해는 어디서부터 어디까지인가요?",
            widget: "AbsoluteInequalityBand",
            params: { c: 0, r: 1, rel: "<" },
            goal: (s) => {
              const m = band(s);
              return !!m && m.c === 2 && m.r === 3 && m.rel === "<=";
            },
            hints: ["$|x - 2|$는 어느 수에서의 거리인가요? 가운데 점을 그곳으로 옮겨요.", "거리는 3이고, 3과 같아도 돼요."],
            explain: "$|x - 2| \\le 3$은 2에서 거리가 3 이하인 수예요. $-3 \\le x - 2 \\le 3$의 각 변에 2를 더하면 $-1 \\le x \\le 5$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$|x - c| < r$은 $-r < x - c < r$, 곧 $c - r < x < c + r$이에요. $A < B < C$ 꼴이라서 앞에서 배운 대로 풀 수 있어요.",
        },
      ],
    },
    {
      id: "cases",
      title: "절댓값이 두 개면 경우를 나눠요",
      blocks: [
        {
          type: "text",
          md: "$|x| + |x - 2| < 4$처럼 절댓값이 두 개면 한 번에 벗길 수 없어요. 절댓값 기호 안이 0이 되는 수 $0$과 $2$를 기준으로 **범위를 나눠** 기호를 없애요.",
        },
        {
          type: "math",
          tex: "\\begin{aligned} x < 0 &: \\ -x - (x - 2) < 4 \\\\ 0 \\le x < 2 &: \\ x - (x - 2) < 4 \\\\ x \\ge 2 &: \\ x + (x - 2) < 4 \\end{aligned}",
        },
        {
          type: "text",
          md: "셋째 경우를 풀면 $2x < 6$에서 $x < 3$이에요. 그런데 이것은 $x \\ge 2$일 때만 쓸 수 있는 식에서 나온 결과예요. 그래서 **나눈 범위와의 공통부분**만 해가 돼요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "$x \\ge 2$인 경우예요. 나눈 범위 ①과 그 안에서 푼 결과 ②의 공통부분을 금색 점으로 표시해 보세요.",
            widget: "InequalityOverlapLine",
            params: {
              mode: "common",
              min: -4,
              max: 7,
              rows: [
                { tex: "x \\ge 2", from: 2, to: null, closed: true },
                { tex: "x < 3", from: null, to: 3 },
              ],
              lo: -1,
              hi: 1,
            },
            goal: (s) => {
              const m = common(s);
              return !!m && m.lo === 2 && m.hi === 3 && m.includeLo && !m.includeHi;
            },
            hints: ["두 막대가 함께 지나가는 곳은 어디서부터 어디까지인가요?", "2는 두 범위에 모두 들어가나요? 3은요?"],
            explain: "$x \\ge 2$와 $x < 3$의 공통부분은 $2 \\le x < 3$이에요. 2는 두 범위에 모두 들어가서 ●, 3은 $x < 3$에 들어가지 않아서 ○예요.",
          },
        },
        {
          type: "text",
          md: "같은 방법으로 첫째 경우는 $-2x < 2$에서 $x > -1$이라 $-1 < x < 0$, 둘째 경우는 $2 < 4$로 늘 참이라 $0 \\le x < 2$ 전체가 해예요. 세 경우는 '이때 **또는** 저때'라서 마지막에는 **합쳐요**.",
        },
        {
          type: "math",
          tex: "\\begin{gathered} -1 < x < 0,\\quad 0 \\le x < 2,\\quad 2 \\le x < 3 \\\\ \\Rightarrow\\ -1 < x < 3 \\end{gathered}",
        },
        {
          type: "callout",
          tone: "idea",
          md: "경우를 나눠 풀 때는 두 번 조심해요. 각 경우 **안에서는 공통부분**(그 범위이면서 부등식도 참), 경우들**끼리는 합치기**(이 경우이거나 저 경우).",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-common",
      question: "왜 두 해를 합치지 않고 겹치는 곳만 해라고 해요?",
      answer: [
        {
          type: "text",
          md: "연립부등식은 두 조건을 **동시에** 만족하는 수를 찾는 문제예요. 연필 문제에서 $x = 3$은 예산 조건은 지키지만 쿠폰 조건을 못 지켜요. 한쪽만 참인 수는 답이 될 수 없으니, 두 해에 모두 들어 있는 수만 남겨요.",
        },
      ],
      leadsTo: "m2-linear-inequality",
      children: [
        {
          id: "why-or",
          question: "그럼 해를 합치는 경우는 언제예요?",
          answer: [
            {
              type: "text",
              md: "조건이 '그리고'가 아니라 '**또는**'으로 이어질 때예요. $|x| > 2$는 '$x < -2$ 또는 $x > 2$'라서 두 조각을 합친 것이 해예요. 경우를 나눠 푼 결과를 모을 때도 '이 경우이거나 저 경우'라서 합쳐요.",
            },
          ],
          children: [
            {
              id: "why-simultaneous-word",
              question: "연립방정식의 '연립'과 같은 뜻이에요?",
              answer: [
                {
                  type: "text",
                  md: "네. 연립방정식의 해도 두 방정식을 동시에 참이 되게 하는 값이었어요. 방정식은 해가 점이라서 '만나는 점'을 찾았고, 부등식은 해가 범위라서 '겹치는 범위'를 찾아요.",
                },
              ],
              leadsTo: "m2-simultaneous-equations",
            },
          ],
        },
      ],
    },
    {
      id: "why-chain-split",
      question: "A < B < C를 왜 A < B, A < C로 나누면 안 돼요?",
      answer: [
        {
          type: "text",
          md: "수로 확인해 봐요. $A = 1$, $B = 5$, $C = 3$이면 $A < B$도 참이고 $A < C$도 참이에요. 그런데 $1 < 5 < 3$은 거짓이에요. $B < C$라는 조건이 빠졌기 때문이에요.",
        },
      ],
      children: [
        {
          id: "why-chain-enough",
          question: "A < B, B < C만 있으면 A < C는 확인 안 해도 돼요?",
          answer: [
            {
              type: "text",
              md: "네. $A$가 $B$보다 작고 $B$가 $C$보다 작으면 $A$는 저절로 $C$보다 작아요. 수직선에서 $A$, $B$, $C$가 왼쪽부터 차례로 놓이기 때문이에요.",
            },
          ],
          leadsTo: "m2-inequality",
        },
      ],
    },
    {
      id: "why-abs-distance",
      question: "|x| < 3이 왜 −3 < x < 3이에요?",
      answer: [
        {
          type: "text",
          md: "$|x|$는 수직선에서 0과 $x$ 사이의 거리예요. 거리가 3보다 가까운 수는 0의 오른쪽으로 3까지, 왼쪽으로 $-3$까지 사이에 있어요.",
        },
        {
          type: "widget",
          widget: "AbsoluteInequalityBand",
          params: { c: 0, r: 3, rel: "<", lock: ["c"] },
          caption: "거리를 늘리고 줄여 보세요. 해의 양 끝은 어떻게 움직이나요?",
        },
      ],
      leadsTo: "m1-absolute-value",
      children: [
        {
          id: "why-abs-shift",
          question: "|x − 2|는 왜 2에서의 거리예요?",
          answer: [
            {
              type: "text",
              md: "두 수의 차에 절댓값을 씌우면 두 수 사이의 거리가 돼요. 5와 2 사이의 거리는 $|5 - 2| = 3$이고, $-1$과 2 사이의 거리도 $|-1 - 2| = 3$이에요. 그래서 $|x - 2|$는 $x$와 2 사이의 거리예요. $|x + 2|$는 $|x - (-2)|$라서 $-2$에서의 거리예요.",
            },
          ],
          leadsTo: "m1-absolute-value",
        },
        {
          id: "why-abs-negative",
          question: "|x| < −1 같은 부등식은 어떻게 풀어요?",
          answer: [
            {
              type: "text",
              md: "거리는 음수가 될 수 없어요. 그래서 $|x| < -1$을 만족하는 수는 없고, 해는 없어요. 거꾸로 $|x| > -1$은 모든 실수가 해예요. 공식 $-a < x < a$는 $a$가 양수일 때만 써요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-no-solution",
      question: "해가 없는 연립부등식도 있어요? 그건 틀린 문제 아니에요?",
      answer: [
        {
          type: "text",
          md: "틀린 문제가 아니에요. '두 조건을 함께 만족할 방법이 없다'는 것도 쓸모 있는 답이에요. 5000원 넘게 사야 하는데 가진 돈이 4000원이면, 계산해 보기 전에는 몰라도 풀고 나면 불가능하다는 것을 알 수 있어요.",
        },
      ],
      children: [
        {
          id: "why-touching",
          question: "경계의 수가 같을 때는 어떻게 판단해요?",
          answer: [
            {
              type: "text",
              md: "그 수를 두 부등식에 직접 넣어 봐요. $x \\le 2$, $x \\ge 2$이면 2가 양쪽 모두 참이라 해는 $x = 2$예요. $x < 2$, $x \\ge 2$이면 2가 첫 부등식에서 거짓이라 해는 없어요.",
            },
          ],
          leadsTo: "m2-inequality",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "read-overlap",
      title: "공통부분 읽기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "연립부등식 $x > -1$, $x \\le 4$의 해는 무엇일까요?",
        choices: ["$x > -1$", "$x \\le 4$", "$-1 < x \\le 4$", "$-1 \\le x < 4$"],
        answer: 2,
        hints: ["수직선에 두 해를 그리면 어디가 겹치나요?"],
        explain: "$-1$보다 크면서 4 이하인 수라서 $-1 < x \\le 4$예요. $-1$은 들어가지 않고 4는 들어가요.",
      },
    },
    {
      id: "count-integers",
      title: "정수는 몇 개?",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "연립부등식 $2x + 3 < 11$, $x - 1 \\ge 0$을 만족하는 정수 $x$는 모두 몇 개일까요?",
        answer: 3,
        unit: "개",
        hints: ["각각 풀면 $x < 4$, $x \\ge 1$이에요."],
        explain: "$2x < 8$에서 $x < 4$, $x - 1 \\ge 0$에서 $x \\ge 1$이에요. 해 $1 \\le x < 4$에 들어 있는 정수는 $1, 2, 3$의 3개예요.",
      },
    },
    {
      id: "draw-both",
      title: "두 해를 그려 겹치기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "두 부등식을 풀어 ①, ②의 해를 수직선에 나타내 보세요.",
        widget: "InequalityOverlapLine",
        params: { mode: "rays", first: "3x + 2 >= -4", second: "7 - 2x > 1", min: -6, max: 7, b1: 0, dir1: "left", b2: 0, dir2: "right" },
        goal: (s) => {
          const m = rays(s);
          return !!m && m.correct;
        },
        hints: ["①은 $3x \\ge -6$이에요.", "②는 $-2x > -6$이에요. 음수로 나눌 때 부등호 방향을 바꿔요."],
        explain: "①은 $3x \\ge -6$에서 $x \\ge -2$, ②는 $-2x > -6$에서 $x < 3$이에요. 연립부등식의 해는 $-2 \\le x < 3$이에요.",
      },
    },
    {
      id: "make-abs",
      title: "해를 보고 절댓값 부등식 만들기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "해가 $-5 \\le x \\le 1$인 절댓값 부등식을 띠로 만들어 보세요.",
        widget: "AbsoluteInequalityBand",
        params: { c: 1, r: 2, rel: "<" },
        goal: (s) => {
          const m = band(s);
          return !!m && m.lo === -5 && m.hi === 1 && m.rel === "<=";
        },
        hints: ["$-5$와 1의 한가운데 수가 중심이에요.", "중심에서 양 끝까지의 거리는 얼마인가요? 양 끝의 수도 해에 들어가요."],
        explain: "$-5$와 1의 가운데는 $-2$이고, 거기서 양 끝까지의 거리는 3이에요. 그래서 $|x + 2| \\le 3$이에요. 확인: $-3 \\le x + 2 \\le 3$에서 $-5 \\le x \\le 1$이에요.",
      },
    },
    {
      id: "no-solution-constant",
      title: "해가 없으려면",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "연립부등식 $3x - 5 < 4$, $x \\ge a$의 해가 없도록 하는 상수 $a$의 값 중 가장 작은 것을 구해 보세요.",
        answer: 3,
        hints: ["첫 부등식의 해는 $x < 3$이에요.", "$a = 3$이면 $x < 3$과 $x \\ge 3$이에요. 겹치는 수가 있나요? $a$가 3보다 조금 작으면요?"],
        explain: "첫 부등식에서 $x < 3$이에요. $a < 3$이면 $a \\le x < 3$이 해가 돼요. $a = 3$이면 $x < 3$, $x \\ge 3$이라 겹치는 수가 없고, $a$가 더 커도 마찬가지예요. 그래서 $a \\ge 3$이고 가장 작은 값은 3이에요.",
      },
    },
    {
      id: "candy",
      title: "사탕 나누기",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "학생들에게 사탕을 4개씩 나누어 주면 9개가 남아요. 6개씩 나누어 주면 마지막 한 명은 1개 이상 3개 미만을 받아요. 학생은 모두 몇 명일까요?",
        answer: 7,
        unit: "명",
        hints: ["학생을 $x$명이라 하면 사탕은 $(4x + 9)$개예요.", "6개씩 받는 학생은 $(x - 1)$명이에요. 마지막 학생이 받는 사탕은 $4x + 9 - 6(x - 1)$개예요.", "$1 \\le 15 - 2x < 3$을 풀어요."],
        explain: "학생을 $x$명이라 하면 사탕은 $(4x + 9)$개이고, 마지막 학생은 $4x + 9 - 6(x - 1) = 15 - 2x$개를 받아요. $1 \\le 15 - 2x < 3$에서 $-14 \\le -2x < -12$, 곧 $6 < x \\le 7$이라서 $x = 7$이에요. 확인: 사탕 37개를 6명에게 6개씩 주면 1개가 남아요.",
      },
    },
  ],
};

export default lesson;
