/**
 * 원주와 원주율(초6 원의 넓이 단원).
 * 바퀴를 굴려 원주를 바닥에 펴 보고(CircleRoller), 원 안팎의 정다각형으로 원주를 가둬(CircumferenceBounds)
 * 원주 ÷ 지름이 늘 약 3.14임을 알아챈다. 초6이므로 원주율 기호(π)는 쓰지 않는다.
 * 레슨 내내 한 그림: "원주 = 바퀴가 한 바퀴 구르며 바닥에 펴 놓은 파란 선", 지름은 그 아래 지름 자와 견준다.
 */
import type { Lesson } from "@/content/types";
import type { CircleRollerState } from "@/widgets/CircleRoller";

const roll = (s: unknown): CircleRollerState | null =>
  s && typeof s === "object" && "turns" in s && "diameter" in s ? (s as CircleRollerState) : null;

const lesson: Lesson = {
  conceptId: "e6-circumference",

  hook: {
    title: "바퀴가 한 바퀴 구르면",
    comic: [
      {
        scene: "sports",
        narration: "운동장 금 긋는 날",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "junho", mood: "surprised" }],
        prop: { item: "ruler", label: "바퀴 달린 줄자" },
        lines: [
          { who: "doyun", text: "이 줄자는 바퀴를 굴리기만 하면 거리를 알려 줘!" },
          { who: "junho", text: "바퀴가 한\u00a0바퀴 구르면 얼마나 가길래?" },
        ],
      },
      {
        // 두 친구의 서로 다른 답 — 표정으로 어느 쪽이 맞는지 티 내지 않는다
        scene: "sports",
        actors: [{ who: "doyun", mood: "neutral", pose: "think" }, { who: "junho", mood: "neutral", pose: "point" }],
        lines: [
          { who: "doyun", text: "바퀴 키가 지름이니까, 한\u00a0바퀴면 **지름만큼** 가겠지." },
          { who: "junho", text: "둘레가 다 땅에 닿잖아. 지름보다는 더 갈걸?" },
        ],
      },
      {
        scene: "sports",
        actors: [{ who: "minseo", mood: "happy", pose: "point" }],
        prop: { anim: "E6FigCircle", params: { groups: [{ circles: [{ d: 10, line: "d" }] }], ask: "edge", text: 40 } },
        lines: [{ who: "minseo", text: "직접 굴려서 재 보자. 한\u00a0바퀴에 지름의 몇 배만큼 갈까?" }],
      },
    ],
    md: "아래 바퀴를 끌어 한 바퀴 굴려 보세요. 바퀴 둘레의 파란 선이 바닥에 쭉 펴져요.",
    widget: { widget: "CircleRoller", params: { diameter: 2, showRatio: false } },
  },

  steps: [
    {
      id: "what-is-circumference",
      title: "원주: 원의 둘레",
      blocks: [
        {
          type: "text",
          md: "바퀴를 한 바퀴 굴려 보세요. 바퀴 둘레의 파란 선이 바닥에 쭉 펴져요. 그다음 바퀴의 크기(지름)를 바꿔 다시 굴려 보세요.",
        },
        {
          type: "widget",
          widget: "CircleRoller",
          params: { diameter: 1.5, rulers: false, showRatio: false },
          caption: "지름을 바꿔 가며 한 바퀴씩 굴려 보세요. 지름이 커지면 바닥에 펴진 파란 선은 어떻게 되나요?",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "지름이 길어지면 바닥에 펴진 파란 선, 곧 바퀴의 둘레는 어떻게 될까요?",
            choices: ["길어져요", "짧아져요", "그대로예요", "지름과 상관없어요"],
            answer: 0,
            hints: ["지름이 1 cm일 때와 3 cm일 때 한 바퀴 굴린 거리를 비교해 봐요."],
            explain: "큰 바퀴일수록 한 바퀴에 더 멀리 가요. 지름이 길수록 바퀴의 둘레도 길어요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "원의 둘레를 **원주**라고 해요. 바닥에 펴진 파란 선의 길이가 원주예요. 원주는 지름이 길수록 길어요.\n(기억나죠? 원의 중심을 지나 원 위의 두 점을 이은 선분이 **지름**, 중심과 원 위의 한 점을 이은 선분이 **반지름**이에요. 지름 = 반지름 × 2)",
        },
      ],
    },
    {
      id: "between-3-and-4",
      title: "지름의 3배와 4배 사이",
      blocks: [
        {
          type: "text",
          md: "원주가 지름의 몇 배쯤인지 가둬 볼까요? 원 **안**에 꼭 맞는 정육각형과 원 **밖**에 꼭 맞는 정사각형을 그렸어요.",
        },
        {
          type: "widget",
          widget: "CircumferenceBounds",
          params: { inner: 6, outer: 4, lock: true },
          caption: "정육각형은 반지름을 한 변으로 하는 정삼각형 6개로 되어 있어요. 정육각형의 둘레는 지름의 몇 배일까요?",
        },
        {
          type: "text",
          md: "정육각형의 한 변은 반지름과 같으니 둘레는 반지름의 6배, 곧 **지름의 3배**예요. 정사각형의 한 변은 지름과 같으니 둘레는 **지름의 4배**예요. 원주는 그 사이에 끼어 있어요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "지름이 2 cm인 원의 원주는 어느 범위에 있을까요?",
            choices: ["2 cm보다 길고 4 cm보다 짧아요", "4 cm보다 길고 6 cm보다 짧아요", "6 cm보다 길고 8 cm보다 짧아요", "8 cm보다 길어요"],
            answer: 2,
            hints: ["원주는 지름의 3배보다 길고 4배보다 짧아요."],
            explain: "지름의 3배는 $2 \\times 3 = 6$ cm, 4배는 $2 \\times 4 = 8$ cm예요. 원주는 6 cm보다 길고 8 cm보다 짧아요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "(원 안 정육각형의 둘레) < (원주) < (원 밖 정사각형의 둘레)\n그래서 원주는 **지름의 3배보다 길고, 4배보다 짧아요**.",
        },
      ],
    },
    {
      id: "pi-ratio",
      title: "원주율: 늘 같은 비율",
      blocks: [
        {
          type: "anim",
          anim: "E6WheelUnroll",
          caption: "작은 바퀴와 지름이 2배인 바퀴를 한 바퀴씩 굴려, 펴진 원주에 지름을 대어 보세요.",
        },
        {
          type: "check",
          key: "pi-ratio.see",
          question: {
            kind: "choice",
            prompt: "이번에는 지름이 처음 바퀴의 **10배**인 커다란 바퀴를 한 바퀴 굴렸어요. 펴진 원주에 그 바퀴의 지름을 대어 보면 어떻게 될까요?",
            choices: ["지름 1개와 길이가 꼭 같아요", "지름 3개보다 조금 더 길어요", "지름 10개와 길이가 꼭 같아요", "지름 30개보다 조금 더 길어요"],
            answer: 1,
            hints: ["그림에서 작은 바퀴와 지름이 2배인 바퀴에는 지름이 각각 몇 개 들어갔나요?", "커다란 바퀴는 원주도 길지만, 대어 보는 지름도 똑같이 길어요."],
            explain: "바퀴가 커지면 원주와 지름이 함께 길어져요. 그래서 커다란 바퀴도 원주에 지름을 대어 보면 3개를 놓고 조금 남아요.",
          },
        },
        {
          type: "text",
          md: "이제 지름을 여러 가지로 바꿔 한 바퀴씩 굴려 보세요. 아래 지름 자와 견주어 보면 원주는 늘 **지름 3개보다 조금 더** 길어요. 한 바퀴가 되면 원주 ÷ 지름을 계산해 보여 줘요.",
        },
        {
          type: "widget",
          widget: "CircleRoller",
          params: { diameter: 1, step: 0.5 },
          caption: "지름이 1 cm, 2 cm, 3 cm일 때 원주 ÷ 지름은 각각 얼마인가요?",
        },
        {
          type: "text",
          md: "원의 크기가 달라도 원주 ÷ 지름은 늘 약 3.14로 같아요. 이 비율을 **원주율**이라고 해요.",
        },
        { type: "math", tex: "(\\text{원주율}) = (\\text{원주}) \\div (\\text{지름})" },
        {
          type: "check",
          // 앞에 움직이는 그림과 그 확인 문제가 들어와 자리가 밀렸다. 기록 키는 옛 자리 그대로
          key: "pi-ratio.4",
          question: {
            kind: "numeric",
            prompt: "지름이 3 cm인 바퀴를 한 바퀴 굴렸더니 9.42 cm를 갔어요. 원주 ÷ 지름은 얼마일까요?",
            answer: 3.14,
            hints: ["원주는 9.42 cm, 지름은 3 cm예요.", "$9.42 \\div 3$을 계산해요."],
            explain: "$9.42 \\div 3 = 3.14$예요. 지름이 몇이든 이 값은 약 3.14예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "원주율은 지름에 대한 원주의 비율이에요. 원주율을 소수로 나타내면 $3.1415926535\\cdots$처럼 끝없이 이어져요. 그래서 필요에 따라 **3, 3.1, 3.14** 등으로 어림해서 써요.",
        },
      ],
    },
    {
      id: "archimedes",
      title: "더 정확한 원주율 찾기",
      blocks: [
        {
          type: "text",
          md: "원 안팎 정다각형의 변을 늘리면 어떻게 될까요? 변이 많을수록 정다각형이 원에 바짝 붙어요. 그러면 원주를 가두는 범위도 좁아져요.",
        },
        {
          type: "widget",
          widget: "CircumferenceBounds",
          params: { inner: 6, outer: 6 },
          caption: "안쪽과 바깥쪽 모두 변의 수를 늘려 보세요. 두 값이 어떤 수에 가까워지나요?",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "안쪽과 바깥쪽을 모두 정96각형으로 하면 원주는 지름의 몇 배쯤이라고 할 수 있을까요?",
            choices: ["약 3", "약 3.14", "약 3.5", "약 4"],
            answer: 1,
            hints: ["위젯에서 두 쪽 모두 96을 골라 보세요."],
            explain: "정96각형이면 안쪽은 지름의 약 3.141배, 바깥쪽은 약 3.143배예요. 원주는 그 사이이니 약 3.14배예요.",
          },
        },
        {
          type: "callout",
          tone: "history",
          title: "아르키메데스의 정96각형",
          md: "고대 그리스의 수학자 아르키메데스는 원 안팎에 정육각형을 그리고 변의 수를 두 배씩 늘려 정96각형까지 둘레를 계산했어요. 그렇게 해서 원주율이 $3\\frac{10}{71}$보다 크고 $3\\frac{1}{7}$보다 작다는 것을 보였어요. 소수로는 약 3.1408과 약 3.1429 사이예요.",
        },
      ],
    },
    {
      id: "use-pi",
      title: "원주와 지름 구하기",
      blocks: [
        {
          type: "widget",
          widget: "CircleRoller",
          params: { diameter: 2.5 },
          caption: "지름 2.5 cm 바퀴를 한 바퀴 굴려 보세요. 파란 선은 주황 지름 자 몇 개만큼인가요? 2.5 × 3.14와 비교해 보세요.",
        },
        {
          type: "text",
          md: "파란 선(원주)은 늘 주황 지름 자 **약 3.14개**만큼이었어요. 그러니 지름만 재고도 원주를 구할 수 있어요. 거꾸로 원주를 알면 3.14로 나눠 지름을 구할 수 있어요.",
        },
        { type: "math", tex: "\\begin{aligned} (\\text{원주}) &= (\\text{지름}) \\times (\\text{원주율}) \\\\ (\\text{지름}) &= (\\text{원주}) \\div (\\text{원주율}) \\end{aligned}" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "지름이 5 cm인 원의 원주는 몇 cm일까요? (원주율: 3.14)",
            figure: {
              anim: "E6FigCircle",
              params: { groups: [{ circles: [{ d: 5, line: "d", label: "5 cm" }] }], ask: "edge" },
              alt: "원이 하나 있어요. 원의 중심을 지나 원의 양 끝을 잇는 지름에 5 cm라고 적혀 있고, 굵게 칠한 원의 둘레에 물음표가 있어요.",
            },
            answer: 15.7,
            unit: "cm",
            hints: ["(원주) = (지름) × (원주율)"],
            explain: "$5 \\times 3.14 = 15.7$이니 15.7 cm예요.",
          },
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "원주가 31.4 cm인 원의 지름은 몇 cm일까요? (원주율: 3.14)",
            answer: 10,
            unit: "cm",
            hints: ["(지름) = (원주) ÷ (원주율)"],
            explain: "$31.4 \\div 3.14 = 10$이니 지름은 10 cm예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          title: "반지름이 주어졌을 때",
          md: "반지름이 4 cm라면 원주는 $4 \\times 3.14$가 아니에요. 먼저 지름 $4 \\times 2 = 8$ cm를 구해 $8 \\times 3.14 = 25.12$ cm로 계산해요. (원주) = (반지름) × 2 × (원주율)로 기억해도 좋아요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-same-ratio",
      question: "원주율은 왜 원의 크기와 상관없이 똑같아요?",
      answer: [
        {
          type: "text",
          md: "모든 원은 크기만 다를 뿐 **모양이 똑같아요**. 지름이 2배인 원은 작은 원을 그대로 2배로 늘인 것이라서 둘레도 2배가 돼요. 지름과 원주가 늘 같은 배수로 함께 커지니, 원주 ÷ 지름은 변하지 않아요.",
        },
      ],
      children: [
        {
          id: "why-square-ratio",
          question: "정사각형에도 이런 수가 있어요?",
          answer: [
            {
              type: "text",
              md: "있어요. 정사각형의 둘레 ÷ 한 변은 크기와 상관없이 늘 4예요. 정삼각형은 3이고요. 모양이 같으면 이런 비율이 하나로 정해져요. 원에서는 그 수가 3.14…처럼 끝나지 않는 수라는 점이 특별해요.",
            },
          ],
          children: [
            {
              id: "why-ratio-root",
              question: "원주율도 비율이에요?",
              answer: [
                {
                  type: "text",
                  md: "네. 원주율은 **지름에 대한 원주의 비율**이에요. 지름이 기준량, 원주가 비교하는 양이에요. 비율은 비교하는 양 ÷ 기준량이니 원주 ÷ 지름이죠.",
                },
              ],
              leadsTo: "e6-ratio",
            },
          ],
        },
      ],
    },
    {
      id: "why-endless",
      question: "원주율은 왜 3.14에서 끝나지 않아요?",
      answer: [
        {
          type: "text",
          md: "원주율은 $3.14159265358979\\cdots$처럼 소수점 아래 숫자가 끝없이 이어지고, 같은 숫자 묶음이 되풀이되지도 않아요. 18세기에 람베르트라는 수학자가 이것을 증명했어요. 3.14는 그중 앞부분만 쓴 어림값이에요.",
        },
      ],
      children: [
        {
          id: "why-which-approx",
          question: "그럼 3을 쓸지 3.14를 쓸지 어떻게 정해요?",
          answer: [
            {
              type: "text",
              md: "얼마나 정확해야 하는지에 따라 달라요. 대충 어림할 때는 3, 조금 더 정확히 하려면 3.1이나 3.14를 써요. 문제에서 \"원주율: 3.14\"처럼 알려 주면 그 값을 써요.",
            },
          ],
          children: [
            {
              id: "why-endless-division",
              question: "끝나지 않는 나눗셈도 있어요?",
              answer: [
                {
                  type: "text",
                  md: "있어요. $10 \\div 3 = 3.333\\cdots$처럼 몫이 끝없이 이어지는 나눗셈이 있어요. 이럴 때는 반올림해서 필요한 자리까지만 써요. 원주율을 3.14로 쓰는 것도 같은 생각이에요.",
                },
              ],
              leadsTo: "e6-quotient-rounding",
            },
          ],
        },
      ],
    },
    {
      id: "why-diameter",
      question: "왜 반지름이 아니라 지름으로 나눠요?",
      answer: [
        {
          type: "text",
          md: "원주를 반지름으로 나눌 수도 있어요. 그러면 원주율의 2배인 약 6.28이 나와요. 어느 쪽으로 정해도 수학은 틀리지 않지만, 옛날부터 지름과 견주는 쪽으로 약속해 왔어요. 지름은 원 밖에서 자로 바로 잴 수 있어서 쓰기 편하거든요.",
        },
      ],
      children: [
        {
          id: "why-measure-diameter",
          question: "통나무처럼 큰 원은 지름을 어떻게 재요?",
          answer: [
            {
              type: "text",
              md: "줄자로 둘레를 감아 원주를 재고, 원주율로 나누면 돼요. 둘레가 157 cm인 나무라면 지름은 $157 \\div 3.14 = 50$ cm예요. 나무를 자르지 않고도 굵기를 알 수 있어요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-roll-distance",
      question: "바퀴가 한 바퀴 구르면 왜 꼭 원주만큼 가요?",
      answer: [
        {
          type: "text",
          md: "미끄러지지 않고 구르면 바퀴 둘레의 점들이 빠짐없이, 한 번씩 차례로 바닥에 닿아요. 바퀴 둘레를 바닥에 쭉 펴서 대는 것과 같아요. 위젯에서 파란 둘레가 바닥으로 옮겨 가는 것을 보세요.",
        },
      ],
      children: [
        {
          id: "why-slip",
          question: "바퀴가 미끄러지면요?",
          answer: [
            {
              type: "text",
              md: "빙판에서 헛도는 바퀴는 돌기만 하고 앞으로 덜 가요. 그때는 바퀴가 돈 횟수로 거리를 잴 수 없어요. 바퀴 달린 줄자가 거친 바닥에서 쓰이는 까닭이에요.",
            },
          ],
        },
      ],
    },
  ],

  challenges: [
    {
      id: "c-from-d",
      title: "지름으로 원주 구하기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "지름이 10 cm인 원의 원주는 몇 cm일까요? (원주율: 3.14)",
        answer: 31.4,
        unit: "cm",
        hints: ["(원주) = (지름) × (원주율)"],
        explain: "$10 \\times 3.14 = 31.4$ cm예요.",
      },
    },
    {
      id: "c-from-r",
      title: "반지름으로 원주 구하기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "반지름이 4 cm인 원의 원주는 몇 cm일까요? (원주율: 3.14)",
        figure: {
          anim: "E6FigCircle",
          params: { groups: [{ circles: [{ d: 8, line: "r", label: "4 cm" }] }], ask: "edge" },
          alt: "원이 하나 있어요. 원의 중심에서 둘레까지 이은 반지름에 4 cm라고 적혀 있고, 굵게 칠한 원의 둘레에 물음표가 있어요.",
        },
        answer: 25.12,
        unit: "cm",
        hints: ["반지름을 지름으로 바꿔요."],
        explain: "지름은 $4 \\times 2 = 8$ cm이니 원주는 $8 \\times 3.14 = 25.12$ cm예요.",
      },
    },
    {
      id: "find-wheel",
      title: "6.28 cm 바퀴 찾기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "한 바퀴 굴렸을 때 **약 6.28 cm**를 가는 바퀴가 필요해요. 지름을 알맞게 맞추고 딱 한 바퀴를 굴려 확인해 보세요.",
        widget: "CircleRoller",
        params: { diameter: 3, showRatio: true },
        goal: (s) => {
          const r = roll(s);
          return !!r && r.oneTurn && r.diameter === 2;
        },
        hints: ["원주가 6.28 cm이면 지름은 원주 ÷ 원주율이에요.", "$6.28 \\div 3.14$를 계산해 봐요."],
        explain: "지름은 $6.28 \\div 3.14 = 2$ cm예요. 지름 2 cm 바퀴를 한 바퀴 굴리면 약 6.28 cm를 가요.",
      },
    },
    {
      id: "d-from-c",
      title: "원주율 3.1로 지름 구하기",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "원주가 18.6 cm인 원의 지름은 몇 cm일까요? (원주율: 3.1)",
        answer: 6,
        unit: "cm",
        hints: ["(지름) = (원주) ÷ (원주율)"],
        explain: "$18.6 \\div 3.1 = 6$이니 지름은 6 cm예요.",
      },
    },
    {
      id: "bike",
      title: "자전거 바퀴",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "지름이 60 cm인 자전거 바퀴가 10바퀴 굴렀어요. 자전거는 몇 cm를 갔을까요? (원주율: 3.14)",
        answer: 1884,
        unit: "cm",
        hints: ["한 바퀴에 가는 거리는 바퀴의 원주예요.", "원주는 $60 \\times 3.14$ cm예요. 10바퀴면?"],
        explain: "한 바퀴에 $60 \\times 3.14 = 188.4$ cm를 가니, 10바퀴면 $188.4 \\times 10 = 1884$ cm, 곧 18.84 m예요.",
      },
    },
    {
      id: "double-d",
      title: "지름이 두 배라면",
      level: 3,
      question: {
        kind: "choice",
        prompt: "원 ㉯의 지름은 원 ㉮의 지름의 2배예요. ㉯의 원주는 ㉮의 원주의 몇 배일까요?",
        figure: {
          anim: "E6FigCircle",
          params: { groups: [{ name: "㉮", circles: [{ d: 1, line: "d" }] }, { name: "㉯", circles: [{ d: 2, line: "d" }] }], ask: "edge", askText: "몇 배?" },
          alt: "작은 원 ㉮와 큰 원 ㉯가 나란히 있고, 두 원에 지름이 그어져 있어요. ㉯의 지름은 ㉮의 지름의 2배예요. 굵게 칠한 ㉯의 둘레에 '몇 배?'라고 적혀 있어요.",
        },
        choices: ["2배", "3.14배", "4배", "6.28배"],
        answer: 0,
        hints: ["(원주) = (지름) × (원주율)에서 원주율은 두 원이 같아요."],
        explain: "원주율은 같으니 지름이 2배면 원주도 2배예요. 예를 들어 지름 1 cm는 원주 3.14 cm, 지름 2 cm는 원주 6.28 cm예요.",
      },
    },
  ],

  outro: [
    {
      scene: "sports",
      actors: [{ who: "doyun", mood: "surprised" }, { who: "minseo", mood: "happy" }],
      prop: { item: "paper", label: "원주 ÷ 지름 = 약 3.14" },
      lines: [
        { who: "doyun", text: "지름만큼이 아니네! 펴진 둘레에 지름을 3개 놓고도 조금 남아." },
        { who: "minseo", text: "지름의 약 3.14배야. 큰\u00a0바퀴도 작은\u00a0바퀴도 똑같아." },
      ],
    },
    {
      scene: "sports",
      actors: [{ who: "junho", mood: "proud" }, { who: "doyun", mood: "happy", pose: "think" }],
      lines: [
        { who: "junho", text: "둘레가 다 땅에 닿으니까, 한\u00a0바퀴에 꼭 원주만큼 가는 거지!" },
        { who: "doyun", text: "그래서 이 줄자는 몇 바퀴 돌았는지만 세면 되는구나." },
      ],
    },
  ],

  summary: {
    picture: { anim: "E6WheelUnroll" },
    tex: "\\begin{gathered} (\\text{원주율}) = (\\text{원주}) \\div (\\text{지름}) \\\\ (\\text{원주}) = (\\text{지름}) \\times (\\text{원주율}) \\end{gathered}",
    line: "원의 크기와 상관없이 원주 ÷ 지름은 늘 약 3.14예요. 이 비율이 원주율이에요.",
  },
};

export default lesson;
