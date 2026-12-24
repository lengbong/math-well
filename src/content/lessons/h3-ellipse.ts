/**
 * 타원(고3 기하, 이차곡선).
 * 레슨 내내 쓰는 그림: "핀 두 개와 줄 한 가닥". 두 초점 F, F′에 핀을 꽂고 길이 2a인 줄을 묶어
 * 연필 P로 팽팽하게 당겨 돈다. 파란 줄 PF + 주황 줄 PF′ = 2a(보라 막대)가 늘 같다.
 * 식에서는 가로 반지름 a(분홍 c와 함께), 세로 반지름 b(보라)로 만든 직각삼각형 c² = a² − b²을 쓴다.
 * 위젯: H3ConicEllipsePins(string: 줄로 그리기 / shape: a·b로 식 보기, circle: 원을 눌러 만들기)
 */
import type { Lesson } from "@/content/types";
import type { H3ConicEllipsePinsState } from "@/widgets/H3ConicEllipsePins";

const st = (s: unknown): H3ConicEllipsePinsState | null =>
  s && typeof s === "object" && "traced" in s && "focusAxis" in s ? (s as H3ConicEllipsePinsState) : null;

const lesson: Lesson = {
  conceptId: "h3-ellipse",

  hook: {
    title: "말뚝 두 개로 그리는 꽃밭",
    comic: [
      {
        scene: "park",
        narration: "꽃밭을 만드는 날",
        actors: [{ who: "worker", name: "정원사", mood: "happy", pose: "point" }, { who: "doyun", mood: "surprised" }],
        prop: { item: "flag", count: 2, label: "말뚝 8 m 간격" },
        lines: [
          { who: "worker", text: "말뚝 두 개를 8 m 떨어뜨려 박고, 10 m 줄의 두 끝을 묶었어요." },
          { who: "doyun", text: "줄을 막대로 팽팽하게 당긴 채 돌면서 긋는 거예요?" },
        ],
      },
      {
        scene: "park",
        actors: [{ who: "minseo", mood: "neutral", pose: "point" }, { who: "doyun", mood: "thinking" }],
        lines: [
          { who: "minseo", text: "10 m 줄을 둘로 나누면 5 m씩. 반지름 5 m인 원이 그려지겠네." },
          { who: "doyun", text: "왼쪽 말뚝에 바짝 붙으면 왼쪽 줄은 짧아지는데, 계속 5 m씩일까?" },
        ],
      },
      {
        scene: "park",
        narration: "정원사가 돌기 시작해요",
        actors: [{ who: "worker", name: "정원사", mood: "neutral" }, { who: "harin", mood: "surprised", pose: "point" }],
        lines: [{ who: "harin", text: "도는 동안 두\u00a0줄의 길이가 계속 바뀌네요. 그럼 끝까지 안\u00a0바뀌는 건 뭘까요?" }],
      },
    ],
    md: "아래에서 연필 P를 끌어 한 바퀴 돌아보세요. 어떤 모양이 그려지나요? **파란 줄**과 **주황 줄**의 길이도 함께 지켜보세요.",
    widget: { widget: "H3ConicEllipsePins", params: { mode: "string", a: 5, c: 4, t: 60 } },
  },

  steps: [
    {
      id: "draw-with-string",
      title: "줄을 당겨 한 바퀴",
      blocks: [
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "연필 P를 끌어 줄을 팽팽하게 당긴 채 곡선을 **거의 한 바퀴(90% 이상)** 그려 보세요.",
            widget: "H3ConicEllipsePins",
            params: { mode: "string", a: 5, c: 4, t: 60 },
            goal: (s) => {
              const t = st(s);
              return !!t && t.mode === "string" && t.traced >= 0.9;
            },
            hints: ["P를 잡고 원을 그리듯 돌리면 돼요. 키보드라면 P를 누르고 화살표를 계속 눌러요."],
            explain: "말뚝을 감싸는 갸름한 곡선, **타원**이 그려졌어요. 돌아가는 동안 파란 줄과 주황 줄의 합은 늘 줄 길이 10이었어요.",
          },
        },
        {
          type: "text",
          md: `줄은 늘어나지 않으니, 파란 줄 PF가 길어지면 주황 줄 PF′이 그만큼 짧아져요. 아래 막대에서 파란 부분과 주황 부분의 경계는 움직이지만, 막대 전체의 길이는 그대로예요.

그래서 이 곡선 위의 점은 모두 **두 핀까지의 거리를 더하면 늘 같은 값**이라는 성질을 가져요.`,
        },
        {
          type: "callout",
          tone: "idea",
          title: "타원의 정의",
          md: "평면 위의 두 점 F, F′에서의 **거리의 합이 일정한 점들의 집합**을 **타원**이라고 해요. 두 점 F, F′을 타원의 **초점**(핀)이라고 해요.\n$\\overline{PF} + \\overline{PF'} = 2a$ (줄 길이)",
        },
      ],
    },
    {
      id: "pins-and-length",
      title: "핀 간격과 줄 길이 바꾸기",
      blocks: [
        {
          type: "widget",
          widget: "H3ConicEllipsePins",
          params: { mode: "string", a: 5, c: 3, t: 90 },
          caption: "핀 사이 거리 2c를 0까지 줄여 보세요. 반대로 줄 길이에 가깝게 늘리면요? 모양이 어떻게 바뀌나요?",
        },
        {
          type: "text",
          md: `핀을 가까이 모을수록 타원은 둥글어지고, 핀이 **한 점에 겹치면** 줄 길이의 절반을 반지름으로 하는 **원**이 돼요. 말뚝 하나에 줄을 묶어 원을 그리는 것과 같아요(고1 원의 방정식). 핀을 멀리 벌릴수록 타원은 납작해져요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "줄 길이는 그대로 두고 두 핀을 점점 가까이 모아 한 점에 겹치면 어떤 도형이 그려질까요?",
            choices: ["원", "더 납작한 타원", "선분", "그릴 수 없어요"],
            answer: 0,
            hints: ["핀이 하나뿐이면 줄 두 가닥은 늘 같은 길이예요. 연필은 핀에서 늘 몇만큼 떨어져 있나요?"],
            explain: "두 가닥이 모두 한 핀에서 출발하니 각각 줄 길이의 절반이에요. 핀에서 늘 같은 거리에 있는 점들, 곧 원이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "핀(초점)이 가까울수록 둥글고, 멀수록 납작해요. 두 초점이 겹친 타원이 원이에요.",
        },
      ],
    },
    {
      id: "equation",
      title: "식으로: x²/a² + y²/b² = 1",
      blocks: [
        {
          type: "widget",
          widget: "H3ConicEllipsePins",
          params: { mode: "shape", a: 5, b: 3, t: 90 },
          caption: "P가 (0, b)에 있을 때 두 줄은 각각 몇인가요? 분홍 c, 보라 b, 파란 빗변으로 된 직각삼각형을 보세요.",
        },
        {
          type: "anim",
          anim: "H3EllipseStringVertex",
          caption: "줄 길이 $2a$에서 가로 반지름 $a$와 직각삼각형이 어떻게 나오는지 보세요.",
        },
        {
          type: "check",
          key: "equation.see",
          question: {
            kind: "numeric",
            prompt: "이번에는 두 핀을 24만큼 떨어뜨려 꽂고 길이가 26인 줄을 묶었어요. 연필 P가 위쪽 끝에 왔을 때, 두 핀의 **한가운데에서 P까지**의 거리는 얼마일까요?",
            answer: 5,
            hints: ["위쪽 끝에서는 두 줄의 길이가 같아요. 한 줄은 얼마인가요?", "한가운데에서 핀까지는 24의 절반이에요. 직각삼각형에서 빗변과 가로를 알게 됐어요."],
            explain: "두 줄은 각각 $26 \\div 2 = 13$이고, 한가운데에서 핀까지는 $24 \\div 2 = 12$예요. 직각삼각형에서 $13^2 - 12^2 = 25$이니 높이는 5예요.",
          },
        },
        {
          type: "text",
          md: `그림에서 본 것을 좌표로 옮겨요. 초점을 $F(c, 0)$, $F'(-c, 0)$에 두고 줄 길이를 $2a$라 해요. 연필이 오른쪽 끝 $(a, 0)$에 오면 두 줄은 $(a - c)$와 $(a + c)$라서 합이 $2a$예요. 그래서 줄 길이의 절반 $a$가 가로 반지름이에요.

이름도 붙여 둬요. 두 초점의 한가운데(여기서는 원점)가 **중심**이에요. 타원이 $x$축과 만나는 두 점, $y$축과 만나는 두 점, 모두 네 점이 **꼭짓점**이고, 마주 보는 꼭짓점을 이은 선분 중 긴 것이 **장축**(길이 $2a$), 짧은 것이 **단축**(길이 $2b$)이에요.

연필이 위쪽 끝 $(0, b)$에 오면 두 줄의 길이가 같으니 **각각 $a$**예요. 그러면 분홍 $c$, 보라 $b$, 파란 빗변 $a$인 직각삼각형이 생겨요.`,
        },
        { type: "math", tex: "b^2 + c^2 = a^2 \\;\\Rightarrow\\; c^2 = a^2 - b^2" },
        { type: "text", md: "이 $a$, $b$로 '두 줄의 합이 $2a$'를 식으로 쓰면 이렇게 정리돼요." },
        { type: "math", tex: "\\dfrac{x^2}{a^2} + \\dfrac{y^2}{b^2} = 1" },
        {
          type: "reveal",
          label: "식을 끌어내는 과정 보기",
          blocks: [
            { type: "text", md: "$\\overline{PF'} = 2a - \\overline{PF}$를 좌표로 쓰면 이래요." },
            { type: "math", tex: "\\sqrt{(x+c)^2+y^2}" },
            { type: "math", tex: "= 2a - \\sqrt{(x-c)^2+y^2}" },
            { type: "text", md: "양변을 제곱하고 정리하면 $a\\sqrt{(x-c)^2+y^2} = a^2 - cx$예요. 한 번 더 제곱해요." },
            { type: "math", tex: "(a^2 - c^2)x^2 + a^2y^2" },
            { type: "math", tex: "= a^2(a^2 - c^2)" },
            { type: "text", md: "$a^2 - c^2 = b^2$을 넣고 양변을 $a^2b^2$으로 나누면 $\\dfrac{x^2}{a^2} + \\dfrac{y^2}{b^2} = 1$이에요." },
          ],
        },
        {
          type: "check",
          key: "equation.6",
          question: {
            kind: "numeric",
            prompt: "타원 $\\dfrac{x^2}{25} + \\dfrac{y^2}{9} = 1$의 두 초점은 $(c, 0)$, $(-c, 0)$이에요. 양수 $c$는 얼마일까요?",
            answer: 4,
            hints: ["$a^2 = 25$, $b^2 = 9$예요.", "$c^2 = a^2 - b^2$이에요."],
            explain: "$c^2 = 25 - 9 = 16$이라 $c = 4$예요. 이 단계 맨 위 위젯의 처음 모습이 이 타원이에요(분홍 4, 보라 3, 파란 5).",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "가로로 긴 타원 (a > b > 0)",
          md: "$\\dfrac{x^2}{a^2} + \\dfrac{y^2}{b^2} = 1$\n\n- 초점 $(\\pm c, 0)$\n- $c^2 = a^2 - b^2$\n- 장축의 길이 $2a$ = 줄 길이\n- 단축의 길이 $2b$",
        },
      ],
    },
    {
      id: "squash-circle",
      title: "원을 눌러 만든 모양",
      blocks: [
        {
          type: "widget",
          widget: "H3ConicEllipsePins",
          params: { mode: "shape", a: 4, b: 4, circle: true, strings: false, lock: ["a"] },
          caption: "b를 줄여 보세요. 흐린 원 위의 점들이 점선을 따라 어떻게 내려오나요? 몇 배로 줄어드나요?",
        },
        {
          type: "text",
          md: `원 $x^2 + y^2 = a^2$ 위의 점마다 **높이만 $\\dfrac{b}{a}$배**로 줄이면 타원 $\\dfrac{x^2}{a^2} + \\dfrac{y^2}{b^2} = 1$이 돼요. 가로 폭은 그대로라 꼭짓점 $(\\pm a, 0)$은 움직이지 않아요.

그래서 타원은 '원을 한 방향으로 늘이거나 줄인 모양'이에요. 원의 방정식 $\\dfrac{x^2}{a^2} + \\dfrac{y^2}{a^2} = 1$에서 $y$ 쪽 분모만 $b^2$으로 바뀐 거예요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "타원 $\\dfrac{x^2}{16} + \\dfrac{y^2}{4} = 1$은 원 $x^2 + y^2 = 16$의 높이를 몇 배로 줄인 모양일까요?",
            answer: 1 / 2,
            hints: ["원의 반지름은 4, 타원의 세로 반지름은 $\\sqrt{4} = 2$예요."],
            explain: "세로 반지름이 4에서 2로 줄었으니 $\\dfrac{2}{4} = \\dfrac{1}{2}$배예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "타원 = 원의 높이를 $\\dfrac{b}{a}$배로 줄인(또는 늘인) 모양",
        },
      ],
    },
    {
      id: "tall-ellipse",
      title: "세로로 긴 타원",
      blocks: [
        {
          type: "widget",
          widget: "H3ConicEllipsePins",
          params: { mode: "shape", a: 2, b: 3, t: 0 },
          caption: "b가 a보다 크면 두 초점은 어디로 가나요? 연필을 돌리면 두 줄의 합은 얼마인가요?",
        },
        {
          type: "text",
          md: `$b > a$이면 세로가 길어서 핀이 $y$축 위에 꽂혀요. 초점은 $(0, \\pm c)$이고, 이번에는 빗변이 $b$인 직각삼각형이 생겨 $c^2 = b^2 - a^2$이에요. 줄 길이(두 줄의 합)는 긴 지름 $2b$예요.

헷갈리면 **분모가 큰 쪽이 긴 쪽, 핀도 그 축 위**라고 기억해요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "타원 $\\dfrac{x^2}{4} + \\dfrac{y^2}{9} = 1$의 초점은 어디일까요?",
            choices: ["$(0, \\pm\\sqrt{5})$", "$(\\pm\\sqrt{5}, 0)$", "$(0, \\pm\\sqrt{13})$", "$(\\pm\\sqrt{13}, 0)$"],
            answer: 0,
            hints: ["$y^2$의 분모 9가 더 커요. 어느 쪽이 긴가요?", "$c^2$은 큰 분모에서 작은 분모를 빼요."],
            explain: "세로가 길어서 초점은 $y$축 위에 있고 $c^2 = 9 - 4 = 5$예요. 초점은 $(0, \\pm\\sqrt{5})$예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          title: "c²은 언제나 큰 것 − 작은 것",
          md: "$\\dfrac{x^2}{4} + \\dfrac{y^2}{9} = 1$에서 $c^2 = 4 - 9$로 하면 음수가 나와요. 타원에서 $c^2$은 늘 (큰 분모) − (작은 분모)이고, 초점은 큰 분모 쪽 축 위에 있어요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-2a",
      question: "줄 길이를 왜 a가 아니라 2a라고 해요?",
      answer: [
        {
          type: "text",
          md: "그래야 꼭짓점의 좌표가 깔끔하게 $(\\pm a, 0)$이 되기 때문이에요. 연필이 오른쪽 끝에 오면 두 줄은 $(a - c) + (a + c) = 2a$로, 줄이 장축 위에 딱 겹쳐 펴져요. 줄 길이 = 장축의 길이 = $2a$이고, 중심에서 꼭짓점까지가 그 절반 $a$예요.",
        },
      ],
      children: [
        {
          id: "why-vertex-sum",
          question: "꼭짓점에서 두 줄이 a − c, a + c인 건 어떻게 알아요?",
          answer: [
            {
              type: "text",
              md: "꼭짓점 $(a, 0)$과 초점 $(c, 0)$은 같은 가로줄에 있어서 거리가 $a - c$, 초점 $(-c, 0)$까지는 $a + c$예요. 같은 가로줄 위 두 점 사이의 거리는 $x$좌표의 차예요.",
            },
          ],
          leadsTo: "h1-distance-points",
        },
      ],
    },
    {
      id: "why-pythagoras",
      question: "c² = a² − b²은 피타고라스 정리 같은데, 왜 거기서 나와요?",
      answer: [
        {
          type: "text",
          md: "연필이 $(0, b)$에 있을 때 두 핀까지의 거리가 **똑같아요**(좌우 대칭이니까요). 합이 $2a$이니 각각 $a$예요. 그러면 중심 O, 초점 F, 점 $(0, b)$가 직각삼각형을 만들어요. 가로 $c$, 세로 $b$, 빗변 $a$라서 $b^2 + c^2 = a^2$이에요.",
        },
      ],
      children: [
        {
          id: "why-hypotenuse",
          question: "그럼 a는 늘 b보다 커요?",
          answer: [
            {
              type: "text",
              md: "가로로 긴 타원이라면 네. 빗변은 직각삼각형에서 가장 긴 변이라 $a > b$예요. $a = b$이면 $c = 0$, 곧 핀이 겹친 원이에요.",
            },
          ],
          leadsTo: "m2-pythagorean",
        },
      ],
    },
    {
      id: "why-circle-ellipse",
      question: "원도 타원이라고 할 수 있어요?",
      answer: [
        {
          type: "text",
          md: "두 초점이 한 점에 겹친 특별한 타원으로 볼 수 있어요. $a = b = r$이면 $\\dfrac{x^2}{r^2} + \\dfrac{y^2}{r^2} = 1$, 곧 $x^2 + y^2 = r^2$이에요. 거꾸로 타원은 원의 높이를 일정한 배율로 바꾼 모양이에요.",
        },
      ],
      leadsTo: "h1-circle-equation",
    },
    {
      id: "why-use",
      question: "이걸 왜 배워요? 타원은 어디에 있어요?",
      answer: [
        {
          type: "text",
          md: "행성은 태양 둘레를 **태양을 한 초점으로 하는 타원**을 그리며 돌아요(케플러의 제1법칙). 지구의 궤도는 두 초점이 아주 가까워서 거의 원에 가까운 타원이에요.\n\n타원에는 '한 초점에서 나온 빛이나 소리가 벽에 반사되면 다른 초점으로 모인다'는 성질도 있어요. 병원의 체외 충격파 쇄석술은 이 성질로 충격파를 몸속 결석에 모아요.",
        },
      ],
      children: [
        {
          id: "why-kepler",
          question: "케플러는 궤도가 타원인 걸 어떻게 알았어요?",
          answer: [
            {
              type: "text",
              md: "케플러는 스승 티코 브라헤가 오랫동안 관측한 화성의 위치 기록을 원 궤도로 맞추려다 계속 어긋나자, 여러 해 계산한 끝에 타원이 꼭 맞는다는 것을 알아냈어요(1609년 발표).",
            },
          ],
        },
      ],
    },
  ],

  challenges: [
    {
      id: "other-string",
      title: "다른 쪽 줄의 길이",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "두 초점 F, F′에서의 거리의 합이 10인 타원 위의 점 P에 대해 $\\overline{PF} = 3$이에요. $\\overline{PF'}$은 얼마일까요?",
        answer: 7,
        hints: ["줄 한 가닥의 길이가 10이에요. 파란 부분이 3이면 주황 부분은?"],
        explain: "$\\overline{PF} + \\overline{PF'} = 10$이니 $\\overline{PF'} = 10 - 3 = 7$이에요.",
      },
    },
    {
      id: "major-axis",
      title: "장축의 길이",
      level: 1,
      question: {
        kind: "choice",
        prompt: "타원 $\\dfrac{x^2}{25} + \\dfrac{y^2}{16} = 1$의 장축의 길이는 얼마일까요?",
        choices: ["10", "5", "8", "25"],
        answer: 0,
        hints: ["가로 반지름은 $\\sqrt{25}$예요. 장축은 지름이에요."],
        explain: "$a = 5$, $b = 4$라 가로가 길어요. 장축의 길이는 $2a = 10$이고, 단축의 길이는 $2b = 8$이에요.",
      },
    },
    {
      id: "set-pins",
      title: "핀과 줄을 맞춰라",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "초점이 $(\\pm 3, 0)$이고 **단축의 길이가 8**인 타원을 줄과 핀으로 만들어 보세요.",
        widget: "H3ConicEllipsePins",
        params: { mode: "string", a: 4, c: 2, t: 90 },
        goal: (s) => {
          const t = st(s);
          return !!t && t.mode === "string" && t.c === 3 && t.a === 5;
        },
        hints: ["핀 사이 거리 2c는 6이에요. 줄 길이는 직각삼각형에서 구해요.", "가로 $c = 3$, 세로 $b = 4$인 직각삼각형의 빗변이 $a$예요."],
        explain: "$c = 3$, $b = 4$이니 $a = \\sqrt{3^2 + 4^2} = 5$, 줄 길이는 $2a = 10$이에요. 이 타원은 $\\dfrac{x^2}{25} + \\dfrac{y^2}{16} = 1$이에요.",
      },
    },
    {
      id: "tall-b2",
      title: "세로로 긴 타원의 분모",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "타원 $\\dfrac{x^2}{a^2} + \\dfrac{y^2}{b^2} = 1$의 초점이 $(0, \\pm 4)$이고 단축의 길이가 6이에요. $b^2$은 얼마일까요?",
        answer: 25,
        hints: ["초점이 $y$축 위에 있으니 세로가 길어요. 단축은 가로 쪽이라 $a = 3$이에요.", "세로로 긴 타원은 $c^2 = b^2 - a^2$이에요."],
        explain: "단축 $2a = 6$에서 $a = 3$이고, $c = 4$예요. $b^2 = a^2 + c^2 = 9 + 16 = 25$예요. 타원은 $\\dfrac{x^2}{9} + \\dfrac{y^2}{25} = 1$이에요.",
      },
    },
    {
      id: "right-angle-area",
      title: "직각으로 벌린 두 줄",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "타원 $\\dfrac{x^2}{25} + \\dfrac{y^2}{9} = 1$의 두 초점 F, F′과 타원 위의 점 P에 대해 $\\angle FPF' = 90^\\circ$예요. 삼각형 $PFF'$의 넓이는 얼마일까요?",
        figure: {
          anim: "H3FigFocalRightTriangle",
          params: { curve: "ellipse", a2: 25, b2: 9 },
          alt: "가로로 긴 타원의 두 초점 F와 F′이 x축 위에 있고, 타원의 오른쪽 위에 점 P가 있어요. P를 F, F′과 이은 두 선분이 P에서 직각을 이루고, 삼각형 PFF′ 안에 물음표가 있어요.",
        },
        answer: 9,
        hints: [
          "$\\overline{PF} = s$, $\\overline{PF'} = t$로 놓아요. 줄 길이로 $s + t$, 피타고라스 정리로 $s^2 + t^2$을 알 수 있어요.",
          "$(s + t)^2 = s^2 + t^2 + 2st$에서 $st$를 구해요. 넓이는 $\\dfrac{1}{2}st$예요.",
        ],
        explain: "$s + t = 2a = 10$이고, 빗변 $\\overline{FF'} = 2c = 8$이라 $s^2 + t^2 = 64$예요. $2st = 100 - 64 = 36$, $st = 18$이니 넓이는 $\\dfrac{1}{2} \\times 18 = 9$예요. 신기하게도 $b^2$과 같아요.",
      },
    },
  ],

  outro: [
    {
      scene: "park",
      actors: [{ who: "minseo", mood: "surprised" }, { who: "doyun", mood: "happy", pose: "point" }],
      lines: [
        { who: "minseo", text: "5 m씩인 건 위아래\u00a0끝에서뿐이었어. 원이\u00a0아니라 갸름한 타원이네." },
        { who: "doyun", text: "그래도 두\u00a0줄을 더하면 어디서나 10 m였지!" },
      ],
    },
    {
      scene: "park",
      actors: [{ who: "harin", mood: "happy" }, { who: "worker", name: "정원사", mood: "proud", pose: "point" }],
      prop: { item: "flag", count: 2, label: "두 초점" },
      lines: [
        { who: "harin", text: "끝까지 안\u00a0바뀐 건 두\u00a0줄의 합이었네요." },
        { who: "worker", text: "그래요. 두 초점까지의 거리의 합이 일정한 점들, 그게 타원이에요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "H3EllipseStringVertex" },
    tex: "\\begin{gathered} \\overline{PF} + \\overline{PF'} = 2a \\\\ \\dfrac{x^2}{a^2} + \\dfrac{y^2}{b^2} = 1 \\;\\; (a > b > 0) \\\\[4pt] \\text{초점 } (\\pm c, 0), \\ c^2 = a^2 - b^2 \\end{gathered}",
    line: "두 초점까지의 거리의 합이 $2a$로 일정한 점들이 타원이에요.",
  },
};

export default lesson;
