/**
 * 쌍곡선(고3 기하, 이차곡선).
 * 레슨 내내 쓰는 그림: 타원과 같은 "핀 두 개와 두 줄"(파란 PF, 주황 PF′). 이번에는 합이 아니라
 * 두 줄을 겹쳐 놓았을 때 남는 보라 부분, "긴 줄 − 짧은 줄 = 2a"가 늘 같은 점을 모은다.
 * 식에서는 가로 2a·세로 2b 보라 상자: 대각선이 점근선, 대각선의 절반(분홍)이 c라서 c² = a² + b².
 * 위젯: H3ConicHyperbolaPins(string: 차가 같은 점 따라가기 / shape: 식·상자·점근선)
 */
import type { Lesson } from "@/content/types";
import type { H3ConicHyperbolaPinsState } from "@/widgets/H3ConicHyperbolaPins";

const st = (s: unknown): H3ConicHyperbolaPinsState | null =>
  s && typeof s === "object" && "tracedR" in s && "slope" in s ? (s as H3ConicHyperbolaPinsState) : null;

const lesson: Lesson = {
  conceptId: "h3-hyperbola",

  hook: {
    title: "천둥소리로 번개 위치 찾기",
    comic: [
      {
        scene: "night",
        narration: "천둥 치던 밤, 두 친구의 통화",
        actors: [{ who: "harin", mood: "surprised", pose: "point" }, { who: "doyun", mood: "thinking", pose: "think" }],
        prop: { item: "phone", label: "2초 차이" },
        lines: [
          { who: "harin", text: "번쩍한 뒤 천둥을 내가 너보다 **2초 먼저** 들었어!" },
          { who: "doyun", text: "소리는 1초에 약\u00a0340\u00a0m 가니까, 번개는 나한테서 약\u00a0680\u00a0m 더 멀었네." },
        ],
      },
      {
        scene: "night",
        actors: [{ who: "junho", mood: "happy", pose: "cheer" }, { who: "harin", mood: "thinking", pose: "think" }],
        prop: { item: "map" },
        lines: [
          { who: "junho", text: "거리의 차를 알았으니, 지도에 점 하나만 콕 찍으면 끝이네!" },
          { who: "harin", text: "번개가 나한테서 1 km였는지 2 km였는지는 아직 모르잖아." },
        ],
      },
      {
        scene: "night",
        actors: [{ who: "junho", mood: "surprised" }, { who: "pago", mood: "neutral", pose: "point" }],
        lines: [{ who: "pago", text: "하린이와 도윤이까지의 거리의 차가 680 m인 곳을 다 모으면, 어떤 모양일까요?" }],
      },
    ],
    md: "아래에서 두 핀 F, F′을 두 친구라 생각하고 연필 P를 끌어 보세요. **두 줄의 길이의 차**는 어떻게 되나요?",
    widget: { widget: "H3ConicHyperbolaPins", params: { mode: "string", a: 3, c: 5, y: 2 } },
  },

  steps: [
    {
      id: "difference",
      title: "두 줄의 차가 같은 점",
      blocks: [
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "연필 P를 끌어 곡선을 따라가 보세요. '다른 갈래로'도 눌러 **두 갈래를 모두 절반 이상** 그려 보세요.",
            widget: "H3ConicHyperbolaPins",
            params: { mode: "string", a: 3, c: 5, y: 2 },
            goal: (s) => {
              const t = st(s);
              return !!t && t.mode === "string" && t.tracedR >= 0.5 && t.tracedL >= 0.5;
            },
            hints: ["P를 위아래로 끌면 곡선을 따라 움직여요. 키보드라면 ↑, ↓를 계속 눌러요.", "한쪽을 다 그렸으면 '다른 갈래로'를 누르고 다시 위아래로 움직여요."],
            explain: "F에 가까운 오른쪽 갈래에서는 주황 줄이 파란 줄보다 6만큼 길고, F′에 가까운 왼쪽 갈래에서는 파란 줄이 6만큼 길어요. 두 갈래를 합쳐 **쌍곡선**이라고 해요.",
          },
        },
        {
          type: "anim",
          anim: "H3HyperbolaTwoRipples",
          caption: "F에서 $r$, F′에서 $r + 6$인 곳을 두 원으로 찾아가며 어떤 곡선이 생기는지 보세요.",
        },
        {
          type: "check",
          key: "difference.see",
          question: {
            kind: "numeric",
            prompt: "그림의 점 P를 **왼쪽 갈래**로 옮겼더니 주황 줄 PF′의 길이가 5가 됐어요. 파란 줄 PF의 길이는 얼마일까요?",
            answer: 11,
            hints: ["왼쪽 갈래에서는 P가 어느 핀에 더 가까운가요? 긴 줄은 어느 쪽인가요?", "긴 줄에서 짧은 줄을 빼면 여기서도 6이에요."],
            explain: "왼쪽 갈래의 점은 F′에 더 가까워서 이번에는 파란 줄이 긴 줄이에요. $\\overline{PF} - 5 = 6$이니 $\\overline{PF} = 11$이에요.",
          },
        },
        {
          type: "text",
          md: `그림 아래쪽의 막대는 두 줄의 왼쪽 끝을 맞춰 겹친 거예요. P를 움직이면 두 줄은 함께 길어지거나 짧아지지만, 긴 줄에서 짧은 줄을 빼고 남는 **보라 부분**은 늘 6이에요.

어느 핀에 더 가까운지에 따라 갈래가 하나씩 생겨서, 곡선이 **두 갈래**예요. 그래서 이름도 '쌍(둘)'곡선이에요.`,
        },
        {
          type: "callout",
          tone: "idea",
          title: "쌍곡선의 정의",
          md: "평면 위의 두 점 F, F′에서의 **거리의 차가 일정한 점들의 집합**을 **쌍곡선**이라고 해요. F, F′이 **초점**이에요.\n$|\\overline{PF} - \\overline{PF'}| = 2a$ (보라 부분)",
        },
      ],
    },
    {
      id: "vertex",
      title: "꼭짓점과 주축",
      blocks: [
        {
          type: "widget",
          widget: "H3ConicHyperbolaPins",
          params: { mode: "string", a: 3, c: 5, y: 0 },
          caption: "P가 x축 위에 있을 때 두 줄은 각각 몇인가요? '거리의 차 2a'를 바꾸면 이 점은 어디로 가나요?",
        },
        {
          type: "text",
          md: `P가 $x$축 위의 점 $(a, 0)$에 오면 파란 줄은 $c - a$, 주황 줄은 $c + a$라서 차가 $2a$예요. 그래서 곡선은 $x$축과 $(\\pm a, 0)$에서 만나요. 이 두 점이 **꼭짓점**, 두 꼭짓점을 잇는 선분이 **주축**(길이 $2a$), 두 초점의 한가운데가 **중심**이에요.

꼭짓점은 늘 두 핀 **사이**에 있어요. 거리의 차 $2a$는 핀 사이 거리 $2c$보다 작아야 해요(삼각형의 두 변의 차는 나머지 한 변보다 짧으니까요).`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "두 초점이 $(\\pm 5, 0)$이고 거리의 차가 8인 쌍곡선은 $x$축과 $(k, 0)$, $(-k, 0)$에서 만나요. 양수 $k$는 얼마일까요?",
            answer: 4,
            hints: ["거리의 차 $2a = 8$이에요. 꼭짓점은 $(\\pm a, 0)$이에요."],
            explain: "$2a = 8$이니 $a = 4$, 꼭짓점은 $(\\pm 4, 0)$이에요. 확인: $(4, 0)$에서 두 핀까지 $1$과 $9$, 차는 8이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "꼭짓점 $(\\pm a, 0)$, 주축의 길이 = 거리의 차 = $2a$. 꼭짓점은 두 초점 사이에 있어요($a < c$).",
        },
      ],
    },
    {
      id: "equation",
      title: "식으로: x²/a² − y²/b² = 1",
      blocks: [
        {
          type: "widget",
          widget: "H3ConicHyperbolaPins",
          params: { mode: "shape", a: 3, b: 4 },
          caption: "보라 상자의 꼭짓점을 지나는 흐린 원은 x축의 어디를 지나나요? 분홍 대각선의 길이는요?",
        },
        {
          type: "text",
          md: `타원에서처럼 '두 줄의 차가 $2a$'를 식으로 쓰고 정리하면, 가운데 부호만 빼기로 바뀐 식이 나와요.`,
        },
        { type: "math", tex: "\\dfrac{x^2}{a^2} - \\dfrac{y^2}{b^2} = 1" },
        {
          type: "text",
          md: "여기서 $b$는 $b^2 = c^2 - a^2$이 되도록 정한 수예요. 그림에서는 가로 $2a$, 세로 $2b$인 **보라 상자**를 그리면, 상자의 꼭짓점 $(a, b)$까지의 분홍 대각선이 $\\sqrt{a^2 + b^2} = c$예요. 그래서 상자 꼭짓점을 지나는 원이 두 초점을 지나요.",
        },
        { type: "math", tex: "c^2 = a^2 + b^2" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "쌍곡선 $\\dfrac{x^2}{9} - \\dfrac{y^2}{16} = 1$의 두 초점은 $(c, 0)$, $(-c, 0)$이에요. 양수 $c$는 얼마일까요?",
            answer: 5,
            hints: ["쌍곡선은 $c^2 = a^2 + b^2$이에요. 타원과 부호가 달라요."],
            explain: "$c^2 = 9 + 16 = 25$이니 $c = 5$예요. 위 그림의 처음 모습이 이 쌍곡선이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "좌우로 열린 쌍곡선",
          md: "$\\dfrac{x^2}{a^2} - \\dfrac{y^2}{b^2} = 1$\n\n- 초점 $(\\pm c, 0)$, $c^2 = a^2 + b^2$\n- 꼭짓점 $(\\pm a, 0)$, 주축의 길이 $2a$",
        },
      ],
    },
    {
      id: "asymptote",
      title: "다가가지만 닿지 않는 선: 점근선",
      blocks: [
        {
          type: "widget",
          widget: "H3ConicHyperbolaPins",
          params: { mode: "shape", a: 2, b: 3 },
          caption: "점 P를 오른쪽 멀리 끌어 보세요. P와 보라 직선 사이의 세로 틈은 어떻게 변하나요? 0이 되나요?",
        },
        {
          type: "text",
          md: `보라 상자의 대각선을 늘인 두 직선에 쌍곡선이 멀리 갈수록 점점 다가가요. 틈은 0에 한없이 가까워지지만 **0이 되지는 않아요**. 이런 직선을 **점근선**이라고 해요(고1 유리함수에서도 봤어요).

상자의 대각선은 가로 $a$ 갈 때 세로 $b$ 가니 기울기가 $\\pm\\dfrac{b}{a}$예요.`,
        },
        { type: "math", tex: "y = \\dfrac{b}{a}x, \\quad y = -\\dfrac{b}{a}x" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "쌍곡선 $\\dfrac{x^2}{4} - \\dfrac{y^2}{9} = 1$의 두 점근선 중 기울기가 양수인 것의 기울기는 얼마일까요?",
            answer: 3 / 2,
            hints: ["$a = 2$, $b = 3$인 보라 상자를 떠올려요. 대각선의 기울기는?"],
            explain: "기울기는 $\\dfrac{b}{a} = \\dfrac{3}{2}$이에요. 점근선은 $y = \\pm\\dfrac{3}{2}x$예요. 위 그림의 처음 모습이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$\\dfrac{x^2}{a^2} - \\dfrac{y^2}{b^2} = 1$의 점근선은\n$y = \\pm\\dfrac{b}{a}x$\n가로 $2a$, 세로 $2b$인 상자의 대각선이에요.",
        },
      ],
    },
    {
      id: "minus-one",
      title: "위아래로 열린 쌍곡선",
      blocks: [
        {
          type: "widget",
          widget: "H3ConicHyperbolaPins",
          params: { mode: "shape", a: 4, b: 3 },
          caption: "'식의 오른쪽'을 −1로 바꿔 보세요. 초점, 꼭짓점, 점근선 중 바뀌는 것과 그대로인 것은 무엇인가요?",
        },
        {
          type: "text",
          md: `식의 오른쪽이 $-1$이면 $y$와 $x$의 역할이 바뀌어 **위아래로** 열린 쌍곡선이 돼요. 꼭짓점은 $(0, \\pm b)$, 초점은 $(0, \\pm c)$이고 $c^2 = a^2 + b^2$은 그대로예요.

보라 상자와 점근선 $y = \\pm\\dfrac{b}{a}x$도 **그대로**예요. 같은 상자를 두고 좌우로 열리느냐, 위아래로 열리느냐만 달라요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "쌍곡선 $\\dfrac{x^2}{16} - \\dfrac{y^2}{9} = -1$의 초점은 어디일까요?",
            choices: ["$(0, \\pm 5)$", "$(\\pm 5, 0)$", "$(0, \\pm\\sqrt{7})$", "$(0, \\pm 3)$"],
            answer: 0,
            hints: ["오른쪽이 $-1$이면 어느 쪽으로 열리나요?", "$c^2 = 16 + 9$예요."],
            explain: "오른쪽이 $-1$이라 위아래로 열리고 초점은 $y$축 위에 있어요. $c^2 = 16 + 9 = 25$이니 초점은 $(0, \\pm 5)$예요. $(0, \\pm 3)$은 꼭짓점이에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          title: "타원과 헷갈리기 쉬운 곳",
          md: "- 타원: $c^2 = a^2 - b^2$ (빗변이 $a$), 초점은 분모가 큰 쪽 축 위\n- 쌍곡선: $c^2 = a^2 + b^2$ (빗변이 $c$), 초점은 **부호가 +인 항** 쪽 축 위",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-absolute",
      question: "정의에서 거리의 차에 왜 절댓값을 씌워요?",
      answer: [
        {
          type: "text",
          md: "어느 핀에 더 가까우냐에 따라 빼는 순서가 달라지기 때문이에요. 오른쪽 갈래에서는 $\\overline{PF'} - \\overline{PF} = 2a$, 왼쪽 갈래에서는 $\\overline{PF} - \\overline{PF'} = 2a$예요. 절댓값을 씌우면 두 경우를 한꺼번에 쓸 수 있어요.",
        },
      ],
      children: [
        {
          id: "why-one-branch",
          question: "절댓값 없이 PF′ − PF = 2a만 쓰면요?",
          answer: [
            {
              type: "text",
              md: "그러면 F에 더 가까운 오른쪽 갈래 하나만 나와요. 천둥 이야기에서 '하린이가 먼저 들었다'는 걸 알면 번개는 한쪽 갈래 위에 있다고 좁힐 수 있는 것과 같아요.",
            },
          ],
          leadsTo: "m1-absolute-value",
        },
      ],
    },
    {
      id: "why-plus",
      question: "타원은 c² = a² − b²인데 쌍곡선은 왜 c² = a² + b²이에요?",
      answer: [
        {
          type: "text",
          md: "직각삼각형에서 무엇이 빗변이냐가 달라요. 타원에서는 꼭짓점 $(0, b)$까지의 줄 $a$가 빗변이었어요. 쌍곡선에서는 보라 상자의 대각선 $c$가 빗변이에요. 꼭짓점 $a$가 늘 초점 $c$보다 안쪽에 있으니, 더 긴 $c$가 빗변이 되는 게 자연스러워요.",
        },
      ],
      children: [
        {
          id: "why-box-diagonal",
          question: "상자의 대각선이 왜 하필 c예요?",
          answer: [
            {
              type: "text",
              md: "$b$를 처음부터 $b^2 = c^2 - a^2$이 되도록 정했기 때문이에요. 그러면 상자의 꼭짓점 $(a, b)$까지의 거리는 $\\sqrt{a^2 + b^2} = \\sqrt{c^2} = c$예요. 이렇게 정해야 식이 $\\dfrac{x^2}{a^2} - \\dfrac{y^2}{b^2} = 1$로 깔끔해져요.",
            },
          ],
          leadsTo: "m2-pythagorean",
        },
      ],
    },
    {
      id: "why-never-touch",
      question: "점근선에 정말 끝까지 닿지 않아요?",
      answer: [
        {
          type: "text",
          md: "네. 점근선 $y = \\dfrac{b}{a}x$를 식에 넣으면 $\\dfrac{x^2}{a^2} - \\dfrac{x^2}{a^2} = 1$, 곧 $0 = 1$이 되어 만나는 점이 없어요. 그런데 틈은 계속 줄어요. $x$가 커지면 곡선 위의 $y$는 $\\dfrac{b}{a}\\sqrt{x^2 - a^2}$인데, $\\sqrt{x^2 - a^2}$이 $x$에 한없이 가까워지기 때문이에요.",
        },
      ],
      children: [
        {
          id: "why-gap-formula",
          question: "틈이 0에 가까워지는 걸 계산으로 보여 줄 수 있어요?",
          answer: [
            {
              type: "text",
              md: "세로 틈은 $\\dfrac{b}{a}\\left(x - \\sqrt{x^2 - a^2}\\right) = \\dfrac{b}{a} \\cdot \\dfrac{a^2}{x + \\sqrt{x^2 - a^2}}$이에요(분자를 유리화). 분모가 한없이 커지니 틈은 0에 가까워지지만, 분자 $a^2$이 0이 아니라 0이 되지는 않아요.",
            },
          ],
          leadsTo: "h1-rational-function",
        },
      ],
    },
    {
      id: "why-inverse",
      question: "y = 1/x의 그래프도 쌍곡선이라던데, 정말이에요?",
      answer: [
        {
          type: "text",
          md: "네. $y = \\dfrac{1}{x}$의 그래프는 두 점근선($x$축, $y$축)이 서로 수직인 쌍곡선을 45° 돌린 모양이에요. 초점은 $(\\sqrt{2}, \\sqrt{2})$와 $(-\\sqrt{2}, -\\sqrt{2})$이고, 그래프 위의 어느 점에서나 두 초점까지의 거리의 차가 $2\\sqrt{2}$예요. 예를 들어 점 $(1, 1)$에서는 $(2 + \\sqrt{2}) - (2 - \\sqrt{2}) = 2\\sqrt{2}$예요.",
        },
      ],
      leadsTo: "h1-rational-function",
    },
    {
      id: "why-use",
      question: "이걸 왜 배워요? 쌍곡선은 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "두 곳에 신호가 도착한 **시간의 차**를 알면 **거리의 차**를 알 수 있고, 신호를 보낸 곳은 쌍곡선 위에 있어요. 기준점 쌍을 하나 더 쓰면 쌍곡선 두 개가 만나는 점으로 위치가 정해져요. 위성 항법이 널리 쓰이기 전, 배와 비행기는 이런 원리의 전파 항법으로 위치를 찾았어요. 지진이나 번개의 위치를 찾을 때도 같은 생각을 써요.",
        },
      ],
      children: [
        {
          id: "why-time-distance",
          question: "시간의 차가 왜 곧 거리의 차예요?",
          answer: [
            {
              type: "text",
              md: "신호는 어디로나 같은 빠르기로 퍼지니 (거리) = (빠르기) × (시간)이에요. 빠르기가 같으면 거리는 시간에 정비례해서, 시간의 차에 빠르기를 곱하면 거리의 차예요.",
            },
          ],
          leadsTo: "m1-direct-proportion",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "shorter-string",
      title: "짧은 줄의 길이",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "두 초점 F, F′에서의 거리의 차가 6인 쌍곡선 위의 점 P에 대해 $\\overline{PF} = 10$이고, $\\overline{PF'}$은 $\\overline{PF}$보다 짧아요. $\\overline{PF'}$은 얼마일까요?",
        answer: 4,
        hints: ["두 줄을 겹쳐 놓으면 남는 보라 부분이 6이에요."],
        explain: "$\\overline{PF} - \\overline{PF'} = 6$이니 $\\overline{PF'} = 10 - 6 = 4$예요.",
      },
    },
    {
      id: "transverse-axis",
      title: "주축의 길이",
      level: 1,
      question: {
        kind: "choice",
        prompt: "쌍곡선 $\\dfrac{x^2}{9} - \\dfrac{y^2}{16} = 1$의 주축의 길이는 얼마일까요?",
        choices: ["6", "3", "8", "10"],
        answer: 0,
        hints: ["꼭짓점은 $(\\pm a, 0)$이에요. $a^2 = 9$예요."],
        explain: "$a = 3$이라 꼭짓점은 $(\\pm 3, 0)$, 주축의 길이는 $2a = 6$이에요. 10은 두 초점 사이의 거리 $2c$예요.",
      },
    },
    {
      id: "make-asymptotes",
      title: "점근선을 맞춰라",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "꼭짓점이 $(\\pm 1, 0)$이고 점근선이 $y = \\pm 2x$인 쌍곡선을 만들어 보세요.",
        widget: "H3ConicHyperbolaPins",
        params: { mode: "shape", a: 3, b: 4 },
        goal: (s) => {
          const t = st(s);
          return !!t && t.mode === "shape" && t.sign === 1 && t.a === 1 && t.b === 2;
        },
        hints: ["꼭짓점이 $(\\pm 1, 0)$이면 $a$는?", "점근선의 기울기 $\\dfrac{b}{a}$가 2가 되려면 상자의 세로 반폭 $b$는?"],
        explain: "$a = 1$, $\\dfrac{b}{a} = 2$에서 $b = 2$예요. 쌍곡선은 $x^2 - \\dfrac{y^2}{4} = 1$이고, 초점은 $(\\pm\\sqrt{5}, 0)$이에요.",
      },
    },
    {
      id: "find-a2",
      title: "초점과 점근선으로 식 찾기",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "쌍곡선 $\\dfrac{x^2}{a^2} - \\dfrac{y^2}{b^2} = 1$의 초점이 $(\\pm 5, 0)$이고 점근선이 $y = \\pm\\dfrac{3}{4}x$예요. $a^2$은 얼마일까요?",
        answer: 16,
        hints: ["보라 상자는 가로 $a$ : 세로 $b$ = 4 : 3이에요.", "상자의 대각선이 $c = 5$예요. 3 : 4 : 5 직각삼각형을 떠올려요."],
        explain: "$b = \\dfrac{3}{4}a$이고 $a^2 + b^2 = 25$예요. $a^2 + \\dfrac{9}{16}a^2 = \\dfrac{25}{16}a^2 = 25$에서 $a^2 = 16$이에요($a = 4$, $b = 3$).",
      },
    },
    {
      id: "right-angle-area",
      title: "직각으로 벌린 두 줄",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "쌍곡선 $\\dfrac{x^2}{9} - \\dfrac{y^2}{16} = 1$의 두 초점 F, F′과 쌍곡선 위의 점 P에 대해 $\\angle FPF' = 90^\\circ$예요. 삼각형 $PFF'$의 넓이는 얼마일까요?",
        figure: {
          anim: "H3FigFocalRightTriangle",
          params: { curve: "hyperbola", a2: 9, b2: 16 },
          alt: "좌우로 열린 쌍곡선의 두 초점 F와 F′이 x축 위에 있고, 오른쪽 갈래의 위쪽에 점 P가 있어요. P를 F, F′과 이은 두 선분이 P에서 직각을 이루고, 삼각형 PFF′ 안에 물음표가 있어요.",
        },
        answer: 16,
        hints: [
          "$\\overline{PF} = s$, $\\overline{PF'} = t$로 놓아요. 정의에서 $|s - t|$, 피타고라스 정리에서 $s^2 + t^2$을 알 수 있어요.",
          "$(s - t)^2 = s^2 + t^2 - 2st$에서 $st$를 구해요.",
        ],
        explain: "$|s - t| = 2a = 6$, $s^2 + t^2 = (2c)^2 = 100$이에요. $2st = 100 - 36 = 64$, $st = 32$이니 넓이는 $\\dfrac{1}{2} \\times 32 = 16$이에요. 타원 레슨의 보스 문제처럼 이번에도 $b^2$과 같아요.",
      },
    },
  ],

  outro: [
    {
      scene: "night",
      actors: [{ who: "junho", mood: "surprised", pose: "point" }, { who: "harin", mood: "happy" }],
      prop: { anim: "H3HyperbolaTwoRipples" },
      lines: [
        { who: "junho", text: "점 하나 찍으려다 곡선을 그렸네. 그것도 두\u00a0갈래!" },
        { who: "harin", text: "내가 먼저 들었으니까, 번개는 내 쪽 갈래 위 어딘가야." },
      ],
    },
    {
      scene: "night",
      actors: [{ who: "minseo", mood: "happy" }, { who: "doyun", mood: "proud", pose: "point" }],
      lines: [
        { who: "minseo", text: "두 초점까지의 거리의 차가 일정한 점들, 그게 쌍곡선이구나." },
        { who: "doyun", text: "한\u00a0명만 더 들었으면, 곡선끼리 만나는 데서 번개를 찾았겠다!" },
      ],
    },
  ],
  summary: {
    picture: { anim: "H3HyperbolaTwoRipples" },
    tex: "\\begin{gathered} |\\overline{PF} - \\overline{PF'}| = 2a \\\\ \\dfrac{x^2}{a^2} - \\dfrac{y^2}{b^2} = 1 \\\\[4pt] \\text{초점 } (\\pm c, 0), \\ c^2 = a^2 + b^2 \\end{gathered}",
    line: "두 초점까지의 거리의 차가 $2a$로 일정한 점들이 쌍곡선이에요.",
  },
};

export default lesson;
