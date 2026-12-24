/**
 * 미분계수(고2 미적분I, 미분).
 * 그림 언어: "확대하면 직선이 되는 곡선". 점 P와 Q를 잇는 주황 직선(할선)에서 Q를 P로 다가가게 하면 한 직선(접선)으로 모이고,
 * P 근처를 확대하면 곡선이 곧게 펴져 그 직선과 겹친다. 뾰족한 점(|x|)은 아무리 확대해도 펴지지 않는다.
 * 흐름: 순간 속력 → 확대하면 곧은 선 → 미분계수의 정의 → 접선의 기울기 → 미분가능과 연속
 * 위젯: H2LimitTangentZoom
 */
import type { Lesson } from "@/content/types";
import type { H2LimitTangentZoomState } from "@/widgets/H2LimitTangentZoom";

const tz = (s: unknown): H2LimitTangentZoomState | null =>
  s && typeof s === "object" && "fprime" in s && "zoom" in s ? (s as H2LimitTangentZoomState) : null;

const lesson: Lesson = {
  conceptId: "h2-derivative-coefficient",

  hook: {
    title: "바로 그 순간의 속력",
    comic: [
      {
        scene: "outdoors",
        narration: "떨어지는 공 $s = 5t^2$",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "harin", mood: "thinking" }],
        prop: { item: "ball" },
        lines: [
          { who: "doyun", text: "자동차 속도계는 '바로 지금' 속력을 보여 주잖아." },
          { who: "harin", text: "그럼 이 공이 딱 2초일 때의 속력도 알 수 있을까?" },
        ],
      },
      {
        scene: "outdoors",
        actors: [{ who: "junho", mood: "neutral", pose: "point" }, { who: "minseo", mood: "neutral" }],
        prop: { item: "clock", label: "딱 2초" },
        lines: [
          { who: "junho", text: "딱 2초면 시간이 안\u00a0흘러. 움직인 거리도 $0$이니까 속력은 $0$!" },
          { who: "minseo", text: "2초에서 3초까지 $25\\text{ m}$ 떨어지니까 초속 $25\\text{ m}$야." },
        ],
      },
      {
        scene: "outdoors",
        actors: [{ who: "doyun", mood: "neutral" }, { who: "harin", mood: "thinking", pose: "think" }],
        lines: [
          { who: "doyun", text: "멈춘 건 아닌데… 그 1초 동안에도 점점 빨라지고." },
          { who: "harin", text: "그럼 딱 2초인 그\u00a0순간, 공은 얼마나 빠른 걸까?" },
        ],
      },
    ],
    md: "Q를 P(2초)에 점점 가까이 보내며 주황 직선의 기울기(평균 속력)가 어디로 가는지 봐요.",
    widget: { widget: "H2LimitTangentZoom", params: { fn: "fall", a: 2, lock: ["a"], side: "right", step: 0, zoom: false } },
  },

  steps: [
    {
      id: "q-to-p",
      title: "Q를 P로 데려가기",
      blocks: [
        {
          type: "widget",
          widget: "H2LimitTangentZoom",
          params: { fn: "fall", a: 2, lock: ["a"], side: "right", step: 1, zoom: false },
          caption: "'Q를 P로'를 한 칸씩 옮기며 주황 직선의 기울기를 적어 보세요. 어느 수에 다가가나요?",
        },
        {
          type: "text",
          md: "P는 2초, Q는 $2 + h$초예요. 주황 직선의 기울기는 2초에서 $2 + h$초까지의 평균 속력이에요.\n\n$h = 1$이면 25, $h = 0.5$면 22.5, $h = 0.1$이면 20.5, $h = 0.01$이면 20.05, $h = 0.001$이면 20.005예요. $h$를 줄일수록 **20에 한없이 가까워져요.** 그래서 2초인 순간의 속력은 **초속 20 m**라고 말해요.",
        },
        {
          type: "anim",
          anim: "H2DerivCoefShrinkZoom",
          caption: "Q를 P로 보내며 작아지는 삼각형을 10배씩 확대해요. 오른쪽 표에서 기울기가 어디로 가는지 보세요.",
        },
        {
          type: "check",
          key: "q-to-p.see",
          question: {
            kind: "choice",
            prompt: "같은 공에서 이번에는 P를 1초에 두었어요. 1초부터 0.001초 동안 공은 0.010005 m 떨어져요. 이 0.001초 동안의 평균 속력은 어느 것에 가장 가까울까요?",
            choices: ["초속 0 m", "초속 0.01 m", "초속 10 m", "초속 20 m"],
            answer: 2,
            hints: ["평균 속력은 (떨어진 거리) ÷ (걸린 시간)이에요.", "$0.01 \\div 0.001$을 계산해 보세요. 0.01 안에 0.001이 몇 번 들어갈까요?"],
            explain: "$0.010005 \\div 0.001 = 10.005$라서 초속 10 m에 가장 가까워요. 시간도 거리도 0에 가깝지만 나눈 값은 0에 가깝지 않아요. 1초일 때는 2초일 때보다 느려서 그림의 값보다 작아요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "순간 속력 = 평균 속력에서 **시간 간격 $h$를 0에 한없이 가깝게 줄였을 때의 극한값**이에요.",
        },
        {
          type: "check",
          key: "q-to-p.3",
          question: {
            kind: "numeric",
            prompt: "이번에는 P를 3초에 두었어요. 3초에서 $3 + h$초까지의 평균 속력을 계산하면 초속 $(30 + 5h)$ m예요. $h$가 0에 다가갈 때 평균 속력이 다가가는 값은 얼마일까요?",
            answer: 30,
            unit: "m/s",
            hints: ["$h = 0.1$, $0.01$, $0.001$을 $30 + 5h$에 차례로 넣어 보세요."],
            explain: "$\\frac{5(3 + h)^2 - 45}{h} = 30 + 5h$이고 $h \\to 0$이면 30에 다가가요. 3초인 순간의 속력은 초속 30 m예요. 2초일 때보다 더 빨라졌어요.",
          },
        },
      ],
    },
    {
      id: "zoom-straight",
      title: "확대하면 곧은 선",
      blocks: [
        {
          type: "widget",
          widget: "H2LimitTangentZoom",
          params: { fn: "sq", a: 1, secant: false, tangentToggle: true },
          caption: "P 근처 확대를 ×4, ×16, ×64로 올려 보세요. 휘어 있던 곡선은 어떻게 보이나요? 그다음 '접선 보이기'를 켜 보세요.",
        },
        {
          type: "text",
          md: "곡선 $y = x^2$은 멀리서 보면 휘어 있지만, P 근처를 크게 확대할수록 **거의 곧은 직선**처럼 보여요. 지구가 둥글어도 우리가 서 있는 운동장은 평평해 보이는 것과 같아요.\n\n충분히 확대했을 때 곡선과 겹쳐 보이는 그 직선이 P에서의 **접선**이에요. 확대해서 본 곡선의 기울기가 곧 접선의 기울기예요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "매끄러운 곡선은 한 점 근처를 확대하면 직선처럼 보여요. 그 직선(**접선**)의 기울기가 '그 점에서 곡선이 얼마나 가파른가'를 나타내요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$y = x^2$의 그래프를 점 $(1, 1)$ 근처에서 ×64로 확대하면 어떻게 보일까요?",
            choices: ["점점 더 휘어 보여요", "거의 곧은 직선으로 보여요", "가로로 누운 직선으로 보여요", "아무것도 안 보여요"],
            answer: 1,
            hints: ["위젯에서 ×64를 눌러 봐요."],
            explain: "확대할수록 휘어진 정도가 눈에 띄지 않을 만큼 작아져서 거의 곧은 직선, 곧 접선처럼 보여요. 이 직선은 누워 있지 않고 기울기 2로 기울어 있어요.",
          },
        },
      ],
    },
    {
      id: "definition",
      title: "미분계수의 정의",
      blocks: [
        {
          type: "widget",
          widget: "H2LimitTangentZoom",
          params: { fn: "sq", a: 1, lock: ["a"], step: 0, zoom: false, tangent: true },
          caption: "Q를 P의 오른쪽에서도, 왼쪽에서도 다가가게 해 보세요. 주황 직선의 기울기는 양쪽에서 같은 수로 모이나요?",
        },
        {
          type: "text",
          md: "$y = x^2$에서 P는 $x = 1$, Q는 $x = 1 + h$예요. 주황 직선의 기울기를 식으로 쓰면 이래요.",
        },
        { type: "math", tex: "\\frac{(1 + h)^2 - 1}{h} = 2 + h" },
        {
          type: "text",
          md: "$h$가 오른쪽($h > 0$)에서든 왼쪽($h < 0$)에서든 0에 다가가면 $2 + h$는 **2**로 모여요. 검은 점선 접선의 기울기와 같아요. 이 극한값에 이름을 붙여요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "미분계수",
          md: "함수 $f(x)$의 $x = a$에서의 **미분계수**(순간변화율)는 평균변화율의 극한값이에요.",
        },
        { type: "math", tex: "f'(a) = \\lim_{h \\to 0} \\frac{f(a + h) - f(a)}{h}" },
        {
          type: "text",
          md: "이 극한값이 있으면 $f(x)$는 $x = a$에서 **미분가능**하다고 해요. $x = a + h$로 놓으면 $h \\to 0$은 $x \\to a$이니 이렇게도 써요: $f'(a) = \\lim_{x \\to a} \\frac{f(x) - f(a)}{x - a}$",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$f(x) = x^2$일 때 $f'(3)$의 값은 얼마일까요?",
            answer: 6,
            hints: ["$\\frac{(3 + h)^2 - 9}{h}$를 정리해요.", "$(3 + h)^2 - 9 = 6h + h^2$이에요."],
            explain: "$\\frac{(3 + h)^2 - 9}{h} = \\frac{6h + h^2}{h} = 6 + h$이고, $h \\to 0$이면 6이에요. 그래서 $f'(3) = 6$이에요.",
          },
        },
      ],
    },
    {
      id: "tangent-slope",
      title: "접선의 기울기 맞히기",
      blocks: [
        {
          type: "widget",
          widget: "H2LimitTangentZoom",
          params: { fn: "cube", a: 1, lock: ["a"], secant: false, guess: true, m: 0, tangentToggle: true },
          caption: "분홍 자의 기울기를 바꾸고 P 근처를 확대해 보세요. ×64에서도 곡선에서 떨어지지 않는 자는 기울기가 얼마인가요?",
        },
        {
          type: "text",
          md: "기울기가 틀린 자는 확대할수록 곡선과 **X자로 벌어져요.** 맞는 자만 아무리 확대해도 곡선에 딱 붙어 있어요. 그 자가 P에서의 접선이에요.\n\n$y = x^3$에서 $x = 1$이면 맞는 기울기는 3이에요. 정의로 확인하면 $\\frac{(1 + h)^3 - 1}{h} = 3 + 3h + h^2 \\to 3$이에요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "미분계수 $f'(a)$는 곡선 $y = f(x)$ 위의 점 $(a, f(a))$에서의 **접선의 기울기**예요. 그래서 $f'(a) > 0$이면 그 점에서 그래프가 오르막, $f'(a) < 0$이면 내리막이에요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$f(x) = x^3$일 때 $f'(2)$의 값은 얼마일까요?",
            answer: 12,
            hints: ["$(2 + h)^3 = 8 + 12h + 6h^2 + h^3$이에요."],
            explain: "$\\frac{(2 + h)^3 - 8}{h} = 12 + 6h + h^2$이고 $h \\to 0$이면 12예요. 점 $(2, 8)$에서 접선의 기울기가 12예요.",
          },
        },
      ],
    },
    {
      id: "corner",
      title: "아무리 확대해도 뾰족한 점",
      blocks: [
        {
          type: "widget",
          widget: "H2LimitTangentZoom",
          params: { fn: "abs", a: 0, lock: ["a"], step: 2, tangent: true },
          caption: "P는 꺾인 꼭짓점이에요. 확대 배율을 올려 보세요. 곧은 선이 되나요? Q를 오른쪽, 왼쪽에서 다가가게 하면 기울기는 각각 얼마인가요?",
        },
        {
          type: "text",
          md: "$y = |x|$는 $x = 0$에서 **아무리 확대해도 V자 그대로**예요. Q가 오른쪽에서 오면 기울기는 늘 1, 왼쪽에서 오면 늘 −1이에요. 양쪽의 극한이 다르니 극한값이 없고, $x = 0$에서 **미분가능하지 않아요.**\n\n그런데 그래프는 끊어지지 않았어요. 펜을 떼지 않고 그릴 수 있으니 $x = 0$에서 **연속**이에요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "미분가능성과 연속성",
          md: "$f(x)$가 $x = a$에서 **미분가능하면 연속**이에요. 하지만 그 반대는 성립하지 않아요. $y = |x|$처럼 연속이지만 뾰족해서 미분가능하지 않은 곳이 있어요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$f(x) = |x|$에 대한 설명으로 옳은 것은 무엇일까요?",
            choices: ["$x = 0$에서 연속이고 미분가능해요", "$x = 0$에서 연속이지만 미분가능하지 않아요", "$x = 0$에서 불연속이지만 미분가능해요", "$x = 0$에서 불연속이고 미분가능하지 않아요"],
            answer: 1,
            hints: ["그래프가 끊어졌나요?", "오른쪽에서 온 기울기와 왼쪽에서 온 기울기가 같나요?"],
            explain: "그래프가 이어져 있어 연속이지만, 오른쪽 기울기 1과 왼쪽 기울기 −1이 달라 $\\lim_{h \\to 0}\\frac{|h|}{h}$가 존재하지 않아요. 그래서 미분가능하지 않아요.",
          },
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-use",
      question: "미분계수는 이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "'바로 그 순간'의 변화의 빠르기를 정확히 말할 수 있게 해 줘요. 자동차 속도계의 숫자, 어느 순간의 수온 상승 속도, 그래프 한 점에서의 가파른 정도가 모두 미분계수예요. 다음 시간에는 이것을 모든 점에서 한꺼번에 구하는 법(도함수)을 배워요.",
        },
      ],
      children: [
        {
          id: "why-speedometer",
          question: "속도계는 정말 극한을 계산해요?",
          answer: [
            {
              type: "text",
              md: "실제 속도계는 바퀴가 아주 짧은 시간 동안 돈 횟수로 **평균 속력**을 재서 보여 줘요. 그 시간이 아주 짧아서 순간 속력에 매우 가까워요. 미분계수는 그 시간을 끝없이 줄였을 때의 '이상적인 값'이에요.",
            },
          ],
          leadsTo: "h2-average-rate",
        },
      ],
    },
    {
      id: "why-not-zero",
      question: "그냥 h = 0을 넣으면 안 돼요?",
      answer: [
        {
          type: "text",
          md: "$h = 0$을 넣으면 $\\frac{f(a) - f(a)}{0} = \\frac{0}{0}$이라 값이 없어요. Q가 P와 겹치면 두 점을 잇는 직선이 하나로 정해지지 않는 것과 같아요. 그래서 $h \\ne 0$인 채로 식을 정리하고(약분), 그다음에 $h$를 0에 다가가게 해요.",
        },
      ],
      children: [
        {
          id: "why-zero-over-zero",
          question: "0/0 꼴의 극한은 어떻게 구했었죠?",
          answer: [
            {
              type: "text",
              md: "분자·분모에 공통으로 있는 '0이 되는 인수'를 약분했어요. $\\frac{2h + h^2}{h} = 2 + h$처럼 $h$로 약분하면 더는 $\\frac{0}{0}$이 아니라서 $h \\to 0$을 계산할 수 있어요.",
            },
          ],
          leadsTo: "h2-function-limit",
        },
      ],
    },
    {
      id: "why-tangent-meaning",
      question: "접선은 곡선과 한 점에서만 만나는 직선 아니었어요?",
      answer: [
        {
          type: "text",
          md: "원에서는 그랬어요. 하지만 일반 곡선에서는 아니에요. $y = x^3$의 $x = 1$에서의 접선 $y = 3x - 2$는 곡선과 $x = -2$에서 또 만나요. 그래서 곡선의 접선은 '한 점에서 만나는 직선'이 아니라 **할선의 극한**, 곧 '그 점 근처를 확대하면 곡선과 겹치는 직선'으로 정해요.",
        },
      ],
      children: [
        {
          id: "why-circle-tangent",
          question: "원의 접선은 어떻게 정했었죠?",
          answer: [
            {
              type: "text",
              md: "원과 한 점에서만 만나는 직선을 접선이라 했고, 접선은 그 점을 지나는 반지름에 수직이었어요. 원에서는 이 정의와 '할선의 극한'이 같은 직선을 줘요.",
            },
          ],
          leadsTo: "m3-tangent-line",
        },
      ],
    },
    {
      id: "why-corner",
      question: "뾰족한 곳에서는 왜 미분계수가 없어요?",
      answer: [
        {
          type: "text",
          md: "미분계수는 할선 기울기의 극한값이라, 오른쪽에서 다가갈 때와 왼쪽에서 다가갈 때 **같은 값**으로 모여야 해요. $y = |x|$의 꼭짓점에서는 오른쪽은 1, 왼쪽은 −1로 모여서 하나로 정할 수 없어요. 확대해도 V자가 펴지지 않는 것이 그 그림이에요.",
        },
      ],
      children: [
        {
          id: "why-diff-implies-cont",
          question: "미분가능하면 왜 꼭 연속이에요?",
          answer: [
            {
              type: "text",
              md: "$f(a + h) - f(a) = \\frac{f(a + h) - f(a)}{h} \\times h$예요. $h \\to 0$일 때 앞부분은 $f'(a)$로, 뒷부분은 0으로 가니 곱은 $f'(a) \\times 0 = 0$이에요. 곧 $f(a + h) \\to f(a)$이니 연속의 조건 ③이 성립해요.",
            },
          ],
          leadsTo: "h2-continuity",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "read-secants",
      title: "다가가는 기울기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$f(x) = x^2$에서 $\\frac{f(2 + h) - f(2)}{h}$의 값을 구했더니 $h = 0.1$일 때 4.1, $h = 0.01$일 때 4.01, $h = 0.001$일 때 4.001이었어요. $f'(2)$의 값은 얼마일까요?",
        answer: 4,
        hints: ["$h$를 줄일수록 값이 어디로 다가가나요?"],
        explain: "값이 $4 + h$ 꼴로 4에 다가가요. 그래서 $f'(2) = 4$예요.",
      },
    },
    {
      id: "sign-of-slope",
      title: "오르막일까 내리막일까",
      level: 1,
      question: {
        kind: "choice",
        prompt: "$f(x) = -x^2 + 4x$의 그래프는 $x = 2$에서 가장 높아요. $x = 3$에서의 미분계수 $f'(3)$은 어떤 수일까요?",
        choices: ["양수", "0", "음수", "존재하지 않아요"],
        answer: 2,
        hints: ["$x = 3$은 꼭대기를 지난 오른쪽이에요. 그래프가 올라가나요, 내려가나요?"],
        explain: "꼭대기($x = 2$)를 지나면 그래프가 내려가니 접선이 오른쪽 아래로 기울어요. 계산하면 $f'(3) = -2$로 음수예요.",
      },
    },
    {
      id: "match-ruler",
      title: "곡선에 딱 붙는 자",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "$y = x^2$ 위의 점 P$(1.5, 2.25)$에서 분홍 자의 기울기를 맞춰, **확대해도 곡선에서 떨어지지 않는** 접선을 만들어 보세요.",
        widget: "H2LimitTangentZoom",
        params: { fn: "sq", a: 1.5, lock: ["a"], secant: false, guess: true, m: 0 },
        goal: (s) => {
          const m = tz(s);
          return !!m && m.fn === "sq" && m.a === 1.5 && m.m === 3;
        },
        hints: ["확대해서 곡선과 자가 X자로 벌어지는지 봐요. 자가 곡선보다 덜 가파르면 기울기를 키워요.", "$\\frac{(1.5 + h)^2 - 1.5^2}{h} = 3 + h$예요."],
        explain: "$\\frac{(1.5 + h)^2 - 2.25}{h} = \\frac{3h + h^2}{h} = 3 + h \\to 3$이니 접선의 기울기는 3이에요. 기울기 3인 자는 ×64로 확대해도 곡선에 붙어 있어요.",
      },
    },
    {
      id: "by-definition",
      title: "정의로 구하기",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$f(x) = x^2 - 3x$일 때, 미분계수의 정의를 이용해 $f'(2)$의 값을 구해 보세요.",
        answer: 1,
        hints: ["$f(2) = -2$이고 $f(2 + h) = (2 + h)^2 - 3(2 + h)$예요.", "분자를 정리하면 $h + h^2$이 돼요."],
        explain: "$f(2 + h) - f(2) = (4 + 4h + h^2 - 6 - 3h) - (-2) = h + h^2$이에요. $\\frac{h + h^2}{h} = 1 + h \\to 1$이니 $f'(2) = 1$이에요.",
      },
    },
    {
      id: "boss-two-h",
      title: "h 대신 2h",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "미분가능한 함수 $f(x)$에 대하여 $f'(1) = 3$일 때, $\\lim_{h \\to 0} \\frac{f(1 + 2h) - f(1)}{h}$의 값은 얼마일까요?",
        answer: 6,
        hints: ["분모를 $2h$로 맞추면 미분계수의 꼴이 돼요.", "$\\frac{f(1 + 2h) - f(1)}{h} = \\frac{f(1 + 2h) - f(1)}{2h} \\times 2$예요."],
        explain: "$2h = k$로 놓으면 $h \\to 0$일 때 $k \\to 0$이고, $\\frac{f(1 + 2h) - f(1)}{h} = 2 \\times \\frac{f(1 + k) - f(1)}{k} \\to 2f'(1) = 6$이에요.",
      },
    },
  ],

  outro: [
    {
      scene: "outdoors",
      actors: [{ who: "junho", mood: "surprised", pose: "point" }, { who: "minseo", mood: "happy" }],
      prop: { item: "clock", label: "딱 2초" },
      lines: [
        { who: "junho", text: "시간도 거리도 $0$에 다가가는데, 나눈 값은 $20$으로 모이네!" },
        { who: "minseo", text: "내 $25$도 1초를 $0.1$초, $0.01$초로 줄이니 $20$에 다가갔어." },
      ],
    },
    {
      scene: "outdoors",
      actors: [{ who: "harin", mood: "happy" }, { who: "doyun", mood: "happy", pose: "point" }],
      lines: [
        { who: "harin", text: "그 $20$이 2초에서의 미분계수구나." },
        { who: "doyun", text: "공에도 속도계를 달아 준 셈이네." },
      ],
    },
  ],
  summary: {
    picture: { anim: "H2DerivCoefShrinkZoom" },
    tex: "f'(a) = \\lim_{h \\to 0} \\frac{f(a + h) - f(a)}{h}",
    line: "평균변화율의 극한값이 미분계수예요. 곡선 위 그 점에서의 접선의 기울기예요.",
  },
};

export default lesson;
