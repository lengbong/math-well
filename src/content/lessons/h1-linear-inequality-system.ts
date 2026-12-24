/**
 * 연립일차부등식(고1 공통수학1). 레슨 내내 한 그림: 부등식 하나 = 수직선 위 한 층의 띠(①파랑, ②분홍).
 * 띠가 모두 겹치는 초록 기둥이 해이고, 점 P를 끌어 "모든 불이 켜지는 곳"을 손으로 찾는다.
 * 절댓값 부등식은 "가운데에서의 거리"로 본다.
 */
import type { Lesson } from "@/content/types";
import type { IneqSystemOverlapLineState } from "@/widgets/IneqSystemOverlapLine";

const ov = (s: unknown): IneqSystemOverlapLineState | null =>
  s && typeof s === "object" && "intCount" in s && "mode" in s ? (s as IneqSystemOverlapLineState) : null;

const lesson: Lesson = {
  conceptId: "h1-linear-inequality-system",

  hook: {
    title: "물고기가 살기 좋은 물",
    comic: [
      {
        scene: "home",
        actors: [{ who: "minseo", mood: "neutral", pose: "point" }, { who: "junho", mood: "neutral" }],
        prop: { item: "thermometer", label: "$20\\,^\\circ\\text{C}$" },
        lines: [
          { who: "minseo", text: "열대어는 $22\\,^\\circ\\text{C}$ 이상, $28\\,^\\circ\\text{C}$ 이하래. 히터를 켜자." },
        ],
      },
      {
        scene: "home",
        actors: [{ who: "junho", mood: "proud", pose: "point" }],
        lines: [
          { who: "junho", text: "히터를 세게! 22 이상이기만 하면 되니까 넉넉하게!" },
        ],
      },
      {
        scene: "home",
        actors: [{ who: "junho", mood: "surprised" }, { who: "minseo", mood: "worried", pose: "point" }],
        prop: { item: "thermometer", label: "$30\\,^\\circ\\text{C}$" },
        lines: [
          { who: "minseo", text: "$30\\,^\\circ\\text{C}$야. 28 이하를 어겼잖아." },
          { who: "junho", text: "어? 22 이상은 맞는데…" },
        ],
      },
      {
        scene: "home",
        actors: [{ who: "harin", mood: "thinking", pose: "think" }],
        lines: [
          { who: "harin", text: "두 조건을 다 지키는 온도는 식 하나로 어떻게 쓸까?" },
        ],
      },
    ],
    md: "수온을 $x\\,^\\circ\\text{C}$라 하면 두 조건은 $x \\geq 22$와 $x \\leq 28$이에요. 점 P(지금 수온)를 끌어 ①, ② 두 불이 **모두 켜지는 곳**을 찾아보세요.",
    widget: {
      widget: "IneqSystemOverlapLine",
      params: { ineqs: [{ op: ">=", v: 22 }, { op: "<=", v: 28 }], min: 18, max: 32, p: 20, overlap: false },
    },
  },

  steps: [
    {
      id: "both-lights",
      title: "두 불이 모두 켜지는 곳",
      blocks: [
        {
          type: "text",
          md: "부등식 하나는 수직선 위의 **띠 하나**예요. ① $x > 2$는 2보다 오른쪽으로 뻗은 파랑 띠, ② $x \\leq 5$는 5부터 왼쪽으로 뻗은 분홍 띠예요. 점 P를 끌면 띠마다 불(✓/✗)이 켜져요.",
        },
        {
          type: "widget",
          widget: "IneqSystemOverlapLine",
          params: { ineqs: [{ op: ">", v: 2 }, { op: "<=", v: 5 }], p: 0 },
          caption: "P를 2와 5에 딱 맞춰 보세요. 경계에서 불은 켜지나요? 띠 끝의 ●(속이 찬 점)과 ○(빈 점)은 무엇이 다른가요?",
        },
        {
          type: "text",
          md: "이렇게 부등식 두 개 이상을 한 쌍으로 묶은 것을 **연립부등식**이라 하고, 모두를 만족하는 x의 범위를 **연립부등식의 해**라고 해요. 그림에서는 띠가 모두 겹치는 **초록 기둥**이에요. 이 해는 $2 < x \\leq 5$로 한 번에 써요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "다음 중 연립부등식 $x > 2$, $x \\leq 5$의 해가 **아닌** 것은?",
            choices: ["$x = 2.5$", "$x = 3$", "$x = 5$", "$x = 2$"],
            answer: 3,
            hints: ["P를 각 수로 옮겨 두 불이 모두 켜지는지 보세요.", "$x > 2$는 2를 포함하나요?"],
            explain: "$x = 2$이면 $x > 2$가 거짓이라 ①의 불이 꺼져요. 띠의 끝이 빈 점 ○인 까닭이에요. 반대로 $x = 5$는 $x \\leq 5$를 만족해서(● 끝) 해에 들어가요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "연립부등식의 해는 **각 부등식의 해가 모두 겹치는 부분(공통 범위)**이에요. 끝점이 들어가면(≤, ≥) ●, 들어가지 않으면(<, >) ○로 그려요.",
        },
      ],
    },
    {
      id: "solve-each",
      title: "하나씩 풀고, 겹치기",
      blocks: [
        {
          type: "text",
          md: "부등식이 $2x - 1 > 3$처럼 복잡해도 그림은 똑같이 **띠**예요. 아래에서 P를 움직여 ①, ②의 불이 켜지기 시작하는 **경계**를 찾아보세요.",
        },
        {
          type: "widget",
          widget: "IneqSystemOverlapLine",
          params: {
            ineqs: [
              { op: ">", v: 2, tex: "2x - 1 > 3" },
              { op: "<=", v: 5, tex: "x + 2 \\le 7" },
            ],
            p: 4,
            intToggle: true,
          },
          caption: "①, ②의 경계는 각각 어디인가요? 초록 기둥은 어디부터 어디까지인가요? [정수해 보이기]를 켜서 그 안의 정수도 세어 보세요.",
        },
        {
          type: "text",
          md: "그림에서 찾은 경계는 식을 **하나씩 풀어도** 나와요. 일차부등식은 일차방정식처럼 이항해 풀되, **음수로 곱하거나 나누면 부등호 방향이 바뀌어요.**",
        },
        { type: "math", tex: "2x - 1 > 3 \\;\\Rightarrow\\; 2x > 4 \\;\\Rightarrow\\; x > 2" },
        { type: "math", tex: "x + 2 \\le 7 \\;\\Rightarrow\\; x \\le 5" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "연립부등식 $3x + 1 \\geq 7$, $5 - x > 1$의 해에 속하는 **정수**는 모두 몇 개인가요?",
            answer: 2,
            unit: "개",
            hints: ["$3x + 1 \\geq 7$에서 $x \\geq 2$예요.", "$5 - x > 1$에서 $-x > -4$, 양변을 −1로 나누면 부등호 방향이 바뀌어요."],
            explain: "$x \\geq 2$이고 $-x > -4$에서 $x < 4$예요. 공통 범위는 $2 \\leq x < 4$라 정수는 2, 3의 2개예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "연립일차부등식 푸는 순서\n\n- ① 각 부등식을 풀어 $x > \\square$, $x \\leq \\square$ 꼴로 바꿔요.\n- ② 수직선에 띠로 그려요(끝점 ●, ○ 주의).\n- ③ 모든 띠가 겹치는 부분을 읽어요.",
        },
        {
          type: "callout",
          tone: "warn",
          md: "$-2x < 6$을 $x < -3$으로 쓰면 틀려요. 음수 $-2$로 나누면 부등호가 뒤집혀서 $x > -3$이에요. 확인: $x = 0$을 넣으면 $0 < 6$이 참이니 0이 해에 들어가야 해요.",
        },
      ],
    },
    {
      id: "special-cases",
      title: "한 점만 겹치거나, 안 겹치거나",
      blocks: [
        {
          type: "text",
          md: "띠가 늘 넉넉하게 겹치는 것은 아니에요. ②의 경계와 부등호를 바꿔 가며 초록 기둥이 어떻게 되는지 보세요.",
        },
        {
          type: "widget",
          widget: "IneqSystemOverlapLine",
          params: { ineqs: [{ op: ">=", v: 3 }, { op: "<=", v: 5 }], edit: [1], editOp: [1], p: 4 },
          caption: "②의 경계를 3으로, 그다음 2로 옮겨 보세요. ②의 부등호를 ≥로 바꾸면 어떻게 되나요?",
        },
        {
          type: "text",
          md: "- $x \\geq 3$, $x \\leq 3$: 두 띠가 **3 한 점**에서만 만나요. 해는 $x = 3$이에요.\n- $x \\geq 3$, $x < 3$ 또는 $x \\geq 3$, $x \\leq 2$: 띠가 겹치지 않아요. **해가 없어요.**\n- $x \\geq 3$, $x \\geq 5$: 둘 다 오른쪽으로 뻗으면 더 안쪽인 $x \\geq 5$가 해예요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "②의 경계나 부등호를 바꿔, 연립부등식의 해가 **$x = 3$ 하나뿐**이 되게 해 보세요.",
            widget: "IneqSystemOverlapLine",
            params: { ineqs: [{ op: ">=", v: 3 }, { op: "<=", v: 6 }], edit: [1], editOp: [1], probe: false },
            goal: (s) => {
              const o = ov(s);
              return !!o && o.mode === "system" && o.single && o.lo === 3;
            },
            hints: ["두 띠가 딱 한 점에서만 닿으려면 ②의 끝이 어디에 와야 할까요?", "끝점이 ●이어야 그 점이 해에 들어가요. ②는 $x \\leq \\square$ 꼴이어야 해요."],
            explain: "②를 $x \\leq 3$으로 만들면 $x \\geq 3$과 3 한 점에서만 겹쳐요. 두 끝이 모두 ●이라 $x = 3$이 해예요. $x < 3$으로 하면 끝이 ○라서 해가 없어요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "공통 범위가 **한 점**이면 해는 그 수 하나, **겹치는 곳이 없으면 해가 없어요.** 같은 방향의 두 부등식은 **더 좁은 쪽**이 해예요.",
        },
      ],
    },
    {
      id: "abc-form",
      title: "A < B < C 꼴",
      blocks: [
        {
          type: "text",
          md: "$x - 1 < 2x + 1 \\leq x + 4$처럼 부등호가 두 개 이어진 식은 **가운데 식 B를 양쪽과 하나씩** 짝지은 연립부등식이에요. ① $A < B$, ② $B \\leq C$, 띠 두 개로 나눠 그려요.",
        },
        {
          type: "widget",
          widget: "IneqSystemOverlapLine",
          params: {
            ineqs: [
              { op: ">", v: -2, tex: "x - 1 < 2x + 1" },
              { op: "<=", v: 3, tex: "2x + 1 \\le x + 4" },
            ],
            min: -5,
            max: 6,
            p: -4,
          },
          caption: "P를 움직여 두 불이 모두 켜지는 범위를 읽어 보세요.",
        },
        {
          type: "anim",
          anim: "H1MiddleBetweenLines",
          caption: "세 식을 직선으로 그렸어요. 굵은 선은 어디에서 파랑과 분홍 사이에 끼나요?",
        },
        {
          type: "check",
          key: "abc-form.see",
          question: {
            kind: "choice",
            prompt: "그림에서 분홍 직선만 $x + 6$으로 바꿨어요. $x - 1 < 2x + 1 \\leq x + 6$의 해는 무엇일까요?",
            choices: ["$-2 < x \\leq 3$", "$-2 < x \\leq 5$", "$x \\leq 5$", "$x > -2$"],
            answer: 1,
            hints: ["파랑 직선은 그대로예요. 굵은 선과 분홍 직선이 만나는 곳만 다시 찾아요.", "$2x + 1 \\leq x + 6$을 풀어 보세요."],
            explain: "파랑 쪽은 그대로 $x > -2$이고, $2x + 1 \\leq x + 6$에서 $x \\leq 5$예요. 겹치는 곳은 $-2 < x \\leq 5$예요.",
          },
        },
        {
          type: "text",
          md: "처음 식 $x - 1 < 2x + 1 \\leq x + 4$를 둘로 나눠 식으로 풀면 이래요.",
        },
        { type: "math", tex: "x - 1 < 2x + 1 \\;\\Rightarrow\\; x > -2" },
        { type: "math", tex: "2x + 1 \\le x + 4 \\;\\Rightarrow\\; x \\le 3" },
        {
          type: "text",
          md: "그래서 해는 $-2 < x \\leq 3$이에요. 단, $-1 \\leq 2x + 3 < 9$처럼 **x가 가운데에만** 있으면, 세 부분에 똑같이 더하고 나눠서 한꺼번에 풀 수 있어요: $-4 \\leq 2x < 6$, 곧 $-2 \\leq x < 3$.",
        },
        {
          type: "check",
          key: "abc-form.5",
          question: {
            kind: "numeric",
            prompt: "$-1 \\leq 2x + 3 < 9$의 해에 속하는 정수 중 **가장 큰 수**는?",
            answer: 2,
            hints: ["세 부분 모두에서 3을 빼요.", "$-4 \\leq 2x < 6$을 2로 나누면?"],
            explain: "$-4 \\leq 2x < 6$, 곧 $-2 \\leq x < 3$이에요. 3은 들어가지 않으니(○) 가장 큰 정수는 2예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "$A < B < C$를 $A < B$와 **$A < C$**로 나누면 틀려요. 짝은 늘 **가운데 B**와 지어요: $A < B$ 그리고 $B < C$.",
        },
      ],
    },
    {
      id: "abs-ineq",
      title: "절댓값 부등식은 '거리'로",
      blocks: [
        {
          type: "text",
          md: "중학교에서 $|x|$는 **0에서 x까지의 거리**였어요. 마찬가지로 $|x - 2|$는 **2에서 x까지의 거리**예요. 그래서 $|x - 2| < 3$은 '가운데 2에서 거리가 3보다 작은 곳'이에요.",
        },
        {
          type: "widget",
          widget: "IneqSystemOverlapLine",
          params: { abs: { center: 2, r: 3, op: "<" }, min: -4, max: 8, p: 6, pStep: 0.5 },
          caption: "P를 움직여 보세요. 아래 화살표(P까지의 거리)가 초록이 되는 곳은 어디부터 어디까지인가요?",
        },
        { type: "math", tex: "|x - 2| < 3 \\iff -1 < x < 5" },
        {
          type: "widget",
          widget: "IneqSystemOverlapLine",
          params: { abs: { center: 2, r: 3, op: ">" }, absEdit: true, min: -4, max: 8, p: 2, pStep: 0.5 },
          caption: "이번엔 '거리가 3보다 큰 곳'이에요. 해는 몇 조각인가요? 가운데와 거리를 바꿔 보세요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$|x - 1| \\leq 2$를 만족하는 정수 $x$는 모두 몇 개인가요?",
            answer: 5,
            unit: "개",
            hints: ["가운데 1에서 거리가 2 이하인 곳이에요.", "$1 - 2 \\leq x \\leq 1 + 2$"],
            explain: "$-1 \\leq x \\leq 3$이라 정수는 −1, 0, 1, 2, 3의 5개예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$r > 0$일 때\n\n- $|x - a| < r$ ⇔ $a - r < x < a + r$ (가운데 a에서 r보다 가까운 곳, 한 조각)\n- $|x - a| > r$ ⇔ $x < a - r$ 또는 $x > a + r$ (r보다 먼 곳, 두 조각)",
        },
      ],
    },
    {
      id: "abs-cases",
      title: "식으로 풀 때는 왼쪽·오른쪽 나누기",
      blocks: [
        {
          type: "text",
          md: "거리를 식으로 쓰려면 P가 가운데 2의 **오른쪽**에 있는지 **왼쪽**에 있는지 봐야 해요. P를 양쪽으로 옮기며 아래 '거리' 칸의 계산을 보세요.",
        },
        {
          type: "widget",
          widget: "IneqSystemOverlapLine",
          params: { abs: { center: 2, r: 3, op: "<" }, min: -4, max: 8, p: 4, pStep: 0.5 },
          caption: "P가 4이면 거리는 4 − 2, P가 0이면 거리는 2 − 0이에요. 큰 수에서 작은 수를 빼요.",
        },
        {
          type: "text",
          md: "- 오른쪽($x \\geq 2$): 거리는 $x - 2$예요. $x - 2 < 3$에서 $2 \\leq x < 5$\n- 왼쪽($x < 2$): 거리는 $2 - x$, 곧 $-(x - 2)$예요. $-x + 2 < 3$에서 $-1 < x < 2$\n\n두 조각을 합치면 $-1 < x < 5$로 그림과 같아요. 이것이 '절댓값 안이 **0 이상인 경우와 음수인 경우로 나눠** 푼다'는 말의 뜻이에요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$x < 2$일 때, $|x - 2|$를 절댓값 기호 없이 나타낸 것은?",
            choices: ["$x - 2$", "$-x + 2$", "$x + 2$", "$-x - 2$"],
            answer: 1,
            hints: ["$x < 2$이면 x는 가운데 2의 왼쪽에 있어요.", "왼쪽에 있으면 거리는 (큰 수) − (작은 수) = $2 - x$예요."],
            explain: "$x < 2$이면 $x - 2$는 음수라서 부호를 바꿔요: $|x - 2| = -(x - 2) = -x + 2$. 확인: $x = 0$을 넣으면 $|0 - 2| = 2$이고, $-x + 2$도 $2$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$|x - a|$는 $x \\geq a$이면 $x - a$, $x < a$이면 $-(x - a)$예요. 절댓값이 두 개 있으면 **각 가운데를 경계로** 수직선을 조각내 경우를 나눠요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-and",
      question: "왜 겹치는 부분만 해예요? 둘 다 합치면 안 돼요?",
      answer: [
        {
          type: "text",
          md: "연립부등식은 '①**이고** ②'라는 뜻이에요. 두 불이 **동시에** 켜져야 해요. 한쪽 띠에만 있는 수는 다른 조건을 어겨요. 예를 들어 열대어 수온이 $30\\,^\\circ\\text{C}$면 '$22\\,^\\circ\\text{C}$ 이상'은 맞지만 '$28\\,^\\circ\\text{C}$ 이하'가 틀려서 물고기에게 좋지 않아요.",
        },
      ],
      children: [
        {
          id: "why-or",
          question: "그럼 둘을 합치는 경우는 없어요?",
          answer: [
            {
              type: "text",
              md: "있어요. '①**또는** ②'일 때예요. 그때는 어느 한 불만 켜져도 되니 두 띠를 **합친** 부분이 해예요. 절댓값 부등식 $|x| > 2$의 해 '$x < -2$ 또는 $x > 2$'가 그런 예예요. '이고'는 겹치기, '또는'은 합치기라고 기억해요.",
            },
          ],
        },
        {
          id: "why-number-line",
          question: "부등식의 해를 수직선에 그리는 법이 기억이 안 나요.",
          answer: [
            {
              type: "text",
              md: "경계의 수에 점을 찍고, 그 수가 해에 들어가면(≤, ≥) ●, 안 들어가면(<, >) ○로 그려요. 그다음 $x >$이면 오른쪽, $x <$이면 왼쪽으로 화살표를 뻗어요. 그 화살표가 이 레슨의 '띠'예요.",
            },
          ],
          leadsTo: "m2-linear-inequality",
        },
      ],
    },
    {
      id: "why-use",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "현실의 조건은 거의 늘 **여러 개가 동시에** 붙어요.\n\n- 택배: 무게는 20 kg 이하, 세 변의 합은 160 cm 이하\n- 약: 하루 2번 이상 먹어야 하지만 6번을 넘으면 안 돼요\n- 공장: 지름 10 mm 나사는 9.9 mm 이상 10.1 mm 이하만 합격 → $|x - 10| \\leq 0.1$\n\n연립부등식은 이런 조건을 모두 만족하는 범위를 정확히 찾아 줘요.",
        },
      ],
      children: [
        {
          id: "why-tolerance",
          question: "나사 조건이 왜 절댓값으로 써져요?",
          answer: [
            {
              type: "text",
              md: "'10 mm에서 0.1 mm보다 더 벗어나면 안 된다'는 말은 **10에서 x까지의 거리가 0.1 이하**라는 뜻이에요. 거리는 절댓값으로 쓰니 $|x - 10| \\leq 0.1$이고, 풀면 $9.9 \\leq x \\leq 10.1$이에요. 이렇게 허용하는 오차를 '공차'라고 불러요.",
            },
          ],
          leadsTo: "m1-absolute-value",
        },
      ],
    },
    {
      id: "why-abc",
      question: "A < B < C는 왜 A < C로 풀면 안 돼요?",
      answer: [
        {
          type: "text",
          md: "$x < 2x < 3$을 보세요. 바르게 나누면 $x < 2x$에서 $x > 0$, $2x < 3$에서 $x < 1.5$라 해는 $0 < x < 1.5$예요. 그런데 $x < 3$만 풀면 $x = -1$도 들어가 버려요. 확인하면 $-1 < -2$는 거짓이죠. **가운데 B가 빠지면 조건 하나를 잃어버려요.**",
        },
      ],
      children: [
        {
          id: "why-flip",
          question: "음수로 나누면 왜 부등호 방향이 바뀌어요?",
          answer: [
            {
              type: "text",
              md: "$2 < 3$의 양변에 −1을 곱하면 −2와 −3이에요. 수직선에서 −1을 곱하는 것은 0을 중심으로 **뒤집기**라서, 오른쪽에 있던 3이 더 왼쪽인 −3으로 가요. 그래서 $-2 > -3$, 크기 순서가 뒤바뀌어요.",
            },
          ],
          leadsTo: "m2-inequality",
        },
      ],
    },
    {
      id: "why-abs-cases",
      question: "절댓값이 있으면 왜 경우를 나눠요?",
      answer: [
        {
          type: "text",
          md: "$|x - 2|$는 $x - 2$가 0 이상이면 그대로 $x - 2$, 음수이면 부호를 바꾼 $-(x - 2)$예요. 어느 쪽인지 x에 따라 달라서 나눠 생각해요. 그림으로 보면 '가운데 2의 **오른쪽**에서 잰 거리'와 '**왼쪽**에서 잰 거리'로 나누는 것과 같아요.",
        },
      ],
      children: [
        {
          id: "why-abs-meaning",
          question: "절댓값이 정확히 뭐였죠?",
          answer: [
            {
              type: "text",
              md: "수직선에서 **0까지의 거리**예요. 거리는 음수가 될 수 없어서 $|3| = 3$, $|-3| = 3$이에요. $|a - b|$는 수직선에서 a와 b 사이의 거리예요.",
            },
            { type: "widget", widget: "IneqSystemOverlapLine", params: { abs: { center: 0, r: 3, op: "<=" }, min: -5, max: 5, p: -3 }, caption: "P를 움직이며 0까지의 거리를 읽어 보세요." },
          ],
          leadsTo: "m1-absolute-value",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "count-ints",
      title: "정수해 세기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "연립부등식 $x + 3 > 5$, $2x \\leq 10$의 해에 속하는 정수는 모두 몇 개인가요?",
        answer: 3,
        unit: "개",
        hints: ["각각 풀면 $x > 2$, $x \\leq 5$예요."],
        explain: "공통 범위는 $2 < x \\leq 5$이고, 정수는 3, 4, 5의 3개예요.",
      },
    },
    {
      id: "no-overlap",
      title: "겹치지 않는 띠",
      level: 1,
      question: {
        kind: "choice",
        prompt: "연립부등식 $x \\geq 4$, $x < 1$의 해는?",
        choices: ["$1 < x \\leq 4$", "$x = 4$", "해가 없어요", "모든 실수"],
        answer: 2,
        hints: ["두 띠를 수직선에 그려 보세요. 하나는 4부터 오른쪽, 하나는 1보다 왼쪽이에요."],
        explain: "4 이상인 수는 1보다 작을 수 없어요. 두 띠가 겹치지 않으니 **해가 없어요.**",
      },
    },
    {
      id: "three-integers",
      title: "정수해가 딱 3개",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "연립부등식 $x \\geq 1$, $x < k$의 **정수해가 정확히 3개**가 되도록 k를 정해 보세요. 금색 점이 정수해예요.",
        widget: "IneqSystemOverlapLine",
        params: {
          ineqs: [
            { op: ">=", v: 1 },
            { op: "<", v: 6, name: "k" },
          ],
          edit: [1],
          vMin: 1,
          vMax: 8,
          vStep: 0.5,
          probe: false,
          showInts: true,
          min: -2,
          max: 8,
        },
        goal: (s) => {
          const o = ov(s);
          return !!o && o.mode === "system" && o.intCount === 3;
        },
        hints: ["정수해 3개는 1, 2, 3이어야 해요.", "4는 들어가면 안 되고 3은 들어가야 해요. $x < k$에서 k는 어디쯤이어야 할까요?"],
        explain: "정수해가 1, 2, 3이려면 3은 $x < k$를 만족하고 4는 만족하지 않아야 해요. 그래서 $3 < k \\leq 4$예요(k = 4이면 $x < 4$라 4는 빠져요).",
      },
    },
    {
      id: "abs-sum",
      title: "절댓값 부등식",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$|2x - 3| < 5$의 해가 $a < x < b$일 때, $a + b$의 값은?",
        answer: 3,
        hints: ["$|2x - 3| < 5$ ⇔ $-5 < 2x - 3 < 5$", "세 부분에 3을 더하고 2로 나눠요."],
        explain: "$-5 < 2x - 3 < 5$에서 $-2 < 2x < 8$, $-1 < x < 4$예요. 그래서 $a + b = -1 + 4 = 3$이에요.",
      },
    },
    {
      id: "param-boss",
      title: "정수해가 2개가 되는 a",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "연립부등식 $3x - 2 \\geq x + 4$, $x + 5 > 3x - a$의 정수해가 **2개**일 때, 정수 $a$의 값을 모두 더하면?",
        answer: 9,
        hints: [
          "첫째 식은 $x \\geq 3$, 둘째 식은 $x < \\frac{5 + a}{2}$예요.",
          "정수해 2개는 3, 4예요. 그러려면 $4 < \\frac{5 + a}{2} \\leq 5$여야 해요.",
        ],
        explain: "$x \\geq 3$, $x < \\frac{5 + a}{2}$의 정수해가 3, 4뿐이려면 $4 < \\frac{5 + a}{2} \\leq 5$, 곧 $3 < a \\leq 5$예요. 정수 $a$는 4, 5라서 합은 $9$예요.",
      },
    },
    {
      id: "two-abs-boss",
      title: "두 거리의 합",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$|x - 1| + |x + 2| < 5$를 만족하는 정수 $x$는 모두 몇 개인가요?",
        answer: 4,
        unit: "개",
        hints: [
          "1에서의 거리와 −2에서의 거리의 합이 5보다 작은 곳이에요. 1과 −2 사이에서는 그 합이 늘 3이에요.",
          "경우를 나눠요: $x \\geq 1$이면 $2x + 1 < 5$, $x < -2$이면 $-2x - 1 < 5$",
        ],
        explain: "$x \\geq 1$이면 $(x - 1) + (x + 2) = 2x + 1 < 5$에서 $1 \\leq x < 2$, $-2 \\leq x < 1$이면 합이 늘 $3 < 5$라 모두 해, $x < -2$이면 $-2x - 1 < 5$에서 $-3 < x < -2$예요. 합치면 $-3 < x < 2$라 정수는 −2, −1, 0, 1의 4개예요.",
      },
    },
  ],
  outro: [
    {
      scene: "home",
      actors: [{ who: "junho", mood: "surprised", pose: "point" }, { who: "minseo", mood: "happy" }],
      lines: [
        { who: "junho", text: "30은 22 이상 띠에만 있었구나. 겹쳐야 하는 거였어!" },
        { who: "minseo", text: "겹치는 곳은 $22 \\leq x \\leq 28$이야." },
      ],
    },
    {
      scene: "home",
      actors: [{ who: "harin", mood: "happy" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "harin", text: "그럼 히터는 22와 28 사이에 맞추면 되겠다." },
        { who: "pago", text: "맞아요. '이고'로 묶인 조건은 겹치는 곳이 답이에요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "H1MiddleBetweenLines", t: 15.4 },
    line: "연립부등식의 해는 각 부등식의 해가 모두 겹치는 범위예요. 절댓값 부등식은 거리로 읽어요.",
  },
};

export default lesson;
