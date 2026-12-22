/**
 * 원의 넓이(초6 원의 넓이 단원).
 * 마름모·정사각형·모눈으로 어림한 뒤(CircleAreaGrid), 원을 피자 조각 모양으로 잘라 엇갈려 붙여(CircleSectorRearranger)
 * 반지름 × 반지름 × 원주율을 스스로 끌어낸다. 원주율은 3.14로 쓴다(π 기호는 중1부터).
 * 레슨 내내 한 그림: "원 = 피자, 조각을 엇갈려 붙이면 직사각형". 색: 위 반원 조각의 둥근 가장자리 = 초록, 아래 반원 = 파랑(가로),
 * 반지름(세로) = 주황.
 */
import type { Lesson } from "@/content/types";
import type { CircleSectorRearrangerState } from "@/widgets/CircleSectorRearranger";

const cut = (s: unknown): CircleSectorRearrangerState | null =>
  s && typeof s === "object" && "pieces" in s && "spread" in s ? (s as CircleSectorRearrangerState) : null;

const lesson: Lesson = {
  conceptId: "e6-circle-area",

  hook: {
    title: "큰 피자 한 판, 작은 피자 두 판",
    comic: [
      {
        scene: "home",
        narration: "넷이 피자 시키는 날",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "minseo", mood: "neutral" }],
        prop: { item: "pizza", label: "30 cm 한 판 = 20 cm 두 판 값" },
        lines: [
          { who: "doyun", text: "지름 30\u00a0cm 한\u00a0판이랑 20\u00a0cm 두\u00a0판이 값이 같대." },
          { who: "minseo", text: "값이 같으면 더 많은 쪽으로 시키자." },
        ],
      },
      {
        scene: "home",
        actors: [{ who: "junho", mood: "happy", pose: "cheer" }, { who: "harin", mood: "surprised", pose: "think" }],
        lines: [
          { who: "junho", text: "20\u00a0cm가 두\u00a0판이면 **40\u00a0cm**! 두\u00a0판이 더 많지!" },
          { who: "harin", text: "어? 난 큰 판이 더 넓어 보이는데, 왜 그럴까?" },
        ],
      },
      {
        scene: "home",
        actors: [{ who: "pago", mood: "neutral", pose: "point" }],
        // 세 피자를 실제 크기 비율로(30 · 20 · 20)
        prop: {
          anim: "E6FigCircle",
          params: { groups: [{ name: "한 판", circles: [{ d: 30 }] }, { name: "두 판", circles: [{ d: 20 }, { d: 20 }] }], text: 30 },
        },
        lines: [{ who: "pago", text: "큰 피자 한\u00a0판과 작은 피자 두\u00a0판, 어느\u00a0쪽이 더 넓을까요?" }],
      },
    ],
    md: "원은 둥글어서 1 cm² 정사각형으로 빈틈없이 덮을 수 없어요. 아래처럼 원을 잘게 잘라 다시 붙여 보면 어떨까요?",
    widget: { widget: "CircleSectorRearranger", params: { pieces: 16, radius: 3, labels: false } },
  },

  steps: [
    {
      id: "bounds",
      title: "마름모와 정사각형 사이",
      blocks: [
        {
          type: "text",
          md: "먼저 원의 넓이를 어림해 봐요. 원 안에 꼭 맞는 **마름모**와 원 밖에 꼭 맞는 **정사각형**을 그려 보면, 원의 넓이는 그 사이에 있어요.",
        },
        {
          type: "widget",
          widget: "CircleAreaGrid",
          params: { radius: 5, cells: false, shapes: true },
          caption: "반지름을 바꿔 보세요. 마름모와 정사각형의 대각선·한 변은 지름과 어떤 관계인가요?",
        },
        {
          type: "text",
          md: "마름모의 두 대각선과 정사각형의 한 변은 모두 지름과 같아요. 반지름이 5 cm이면 마름모는 $10 \\times 10 \\div 2 = 50$ cm², 정사각형은 $10 \\times 10 = 100$ cm²예요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "반지름이 10 cm인 원의 넓이는 어느 범위에 있을까요?",
            choices: ["100 cm²보다 크고 200 cm²보다 작아요", "200 cm²보다 크고 400 cm²보다 작아요", "400 cm²보다 크고 800 cm²보다 작아요", "800 cm²보다 커요"],
            answer: 1,
            hints: ["지름은 20 cm예요. 마름모와 정사각형의 넓이를 구해 봐요."],
            explain: "마름모는 $20 \\times 20 \\div 2 = 200$ cm², 정사각형은 $20 \\times 20 = 400$ cm²이니 원의 넓이는 200 cm²보다 크고 400 cm²보다 작아요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "(원 안 마름모의 넓이) < (원의 넓이) < (원 밖 정사각형의 넓이)\n원의 넓이는 반지름 × 반지름의 2배보다 크고 4배보다 작아요.",
        },
      ],
    },
    {
      id: "grid",
      title: "모눈 칸 세기",
      blocks: [
        {
          type: "text",
          md: "범위를 더 좁혀 볼까요? 1 cm 모눈 위에 원을 그리고, 원 안에 **꽉 찬 칸**(초록)과 원 둘레에 **걸친 칸**(주황)을 셌어요.",
        },
        {
          type: "widget",
          widget: "CircleAreaGrid",
          params: { radius: 5 },
          caption: "원의 넓이는 꽉 찬 칸 수보다 크고, 걸친 칸까지 더한 수보다 작아요. 반지름 5 cm일 때 그 범위는?",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "반지름 5 cm인 원에서 꽉 찬 칸은 60개, 걸친 칸은 28개예요. 원의 넓이로 가장 알맞은 어림은?",
            choices: ["약 50 cm²", "약 75 cm²", "약 95 cm²", "약 100 cm²"],
            answer: 1,
            hints: ["원의 넓이는 60 cm²보다 크고 $60 + 28 = 88$ cm²보다 작아요."],
            explain: "넓이는 60 cm²와 88 cm² 사이라서, 그 가운데쯤인 약 75 cm²가 가장 알맞은 어림이에요. 정확한 값은 곧 구해 봐요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "모눈을 더 잘게 하면 범위가 더 좁아져요. 하지만 칸을 세는 건 오래 걸려요. 계산으로 바로 구할 방법이 필요해요.",
        },
      ],
    },
    {
      id: "slice",
      title: "잘라서 붙이면",
      blocks: [
        {
          type: "text",
          md: "원을 피자처럼 똑같은 조각으로 잘라 위아래로 엇갈려 붙여 볼까요? 위쪽 반원의 조각은 초록, 아래쪽 반원의 조각은 파랑이에요.\n\n피자 조각처럼 생긴 이 조각을 **부채꼴**(펼친 부채 모양), 조각의 둥근 테두리를 **호**라고 불러요.",
        },
        {
          type: "widget",
          widget: "CircleSectorRearranger",
          params: { pieces: 8, radius: 3 },
          caption: "조각 수를 4, 8, 16, 32, 64로 늘려 가며 잘라 붙여 보세요. 어떤 도형에 가까워지나요?",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "조각을 더 잘게 자를수록 붙인 모양은 어떤 도형에 가까워질까요?",
            choices: ["삼각형", "직사각형", "원", "마름모"],
            answer: 1,
            hints: ["64조각으로 잘라 붙인 모양의 위아래 변을 보세요. 울퉁불퉁한가요?"],
            explain: "조각이 많아질수록 위아래의 울퉁불퉁한 굽은 선(조각의 둥근 가장자리)이 곧게 펴지고 양 끝이 수직에 가까워져서 **직사각형**에 가까워져요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "원을 한없이 잘게 잘라 붙이면 **직사각형**과 같아진다고 볼 수 있어요. 잘라 붙였을 뿐이니 넓이는 원과 같아요.",
        },
      ],
    },
    {
      id: "formula",
      title: "가로는 원주의 반, 세로는 반지름",
      blocks: [
        {
          type: "widget",
          widget: "CircleSectorRearranger",
          params: { pieces: 32, radius: 3, spread: 1 },
          caption: "'원으로 되돌리기'와 '잘라 붙이기'를 번갈아 눌러 보세요. 파란 굽은 선과 주황 선은 원의 어디에서 왔나요?",
        },
        {
          type: "anim",
          anim: "E6PizzaToRectangle",
          caption: "피자를 16조각으로 잘라 엇갈려 붙여요. 붙인 모양의 가로와 세로가 원의 어디에서 왔는지 보세요.",
        },
        {
          type: "check",
          key: "formula.see",
          question: {
            kind: "choice",
            prompt: "같은 피자를 16조각이 아니라 **32조각**으로 더 잘게 잘라 똑같이 엇갈려 붙였어요. 붙인 모양의 세로는 어떻게 될까요?",
            choices: ["반으로 짧아져요", "2배로 길어져요", "그대로 반지름이에요", "원주의 반이 돼요"],
            answer: 2,
            hints: ["세로는 피자 조각의 어느 부분이었나요?", "조각을 가늘게 잘라도, 피자 가운데에서 테두리까지의 길이는 그대로예요."],
            explain: "세로는 조각의 곧은 변이에요. 조각이 가늘어져도 가운데에서 테두리까지의 길이는 같으니, 세로는 그대로 반지름이에요.",
          },
        },
        {
          type: "text",
          md: "붙여 만든 직사각형을 살펴봐요.\n\n- **가로**(아래 변): 조각의 둥근 가장자리(파란 굽은 선)들이 모인 것, 곧 원주의 반이에요. 위 변의 초록 굽은 선들이 나머지 반이에요.\n- **세로**(주황 선): 조각의 곧은 변, 곧 **반지름**이에요.\n\n원주는 (반지름) × 2 × (원주율)이니, 그 반인 가로는 (반지름) × (원주율)이에요.",
        },
        { type: "math", tex: "\\begin{gathered} (\\text{가로}) = (\\text{원주}) \\div 2 \\\\ = (\\text{반지름}) \\times (\\text{원주율}) \\end{gathered}" },
        { type: "math", tex: "\\begin{gathered} (\\text{원의 넓이}) = (\\text{가로}) \\times (\\text{세로}) \\\\ = (\\text{반지름}) \\times (\\text{원주율}) \\times (\\text{반지름}) \\end{gathered}" },
        {
          type: "check",
          // 앞에 움직이는 그림과 그 확인 문제가 들어와 자리가 밀렸다. 기록 키는 옛 자리 그대로
          key: "formula.4",
          question: {
            kind: "numeric",
            prompt: "반지름이 5 cm인 원의 넓이는 몇 cm²일까요? (원주율: 3.14)",
            answer: 78.5,
            unit: "cm²",
            hints: ["(반지름) × (반지름) × (원주율)", "$5 \\times 5 \\times 3.14$를 계산해요."],
            explain: "$5 \\times 5 \\times 3.14 = 78.5$ cm²예요. 모눈으로 어림한 60 cm²와 88 cm² 사이에 꼭 들어가요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "곱하는 순서를 바꿔 이렇게 기억해요.\n**(원의 넓이) = (반지름) × (반지름) × (원주율)**\n잘라 붙인 직사각형의 가로(파란 호) = (반지름) × (원주율), 세로(주황 선) = (반지름)이기 때문이에요.",
        },
      ],
    },
    {
      id: "use-formula",
      title: "넓이 구하기와 자주 하는 실수",
      blocks: [
        {
          type: "text",
          md: "지름이 주어지면 먼저 반지름을 구해요. 그리고 반지름이 2배가 되면 넓이가 어떻게 되는지도 살펴봐요.",
        },
        {
          type: "widget",
          widget: "CircleAreaGrid",
          params: { radius: 2, minRadius: 2, maxRadius: 6, shapes: true, cells: false },
          caption: "반지름을 2 cm에서 4 cm로 바꿔 보세요. 원을 감싼 정사각형의 넓이는 몇 배가 되나요? 원은?",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "지름이 12 cm인 원의 넓이는 몇 cm²일까요? (원주율: 3.14)",
            figure: {
              anim: "E6FigCircle",
              params: { groups: [{ circles: [{ d: 12, line: "d", label: "12 cm" }] }], ask: "area" },
              alt: "원이 하나 있어요. 원의 중심을 지나 원의 양 끝을 잇는 지름에 12 cm라고 적혀 있고, 칠한 원의 안쪽에 물음표가 있어요.",
            },
            answer: 113.04,
            unit: "cm²",
            hints: ["반지름은 지름의 절반이에요.", "$6 \\times 6 \\times 3.14$"],
            explain: "반지름은 $12 \\div 2 = 6$ cm이니 넓이는 $6 \\times 6 \\times 3.14 = 113.04$ cm²예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          title: "지름을 그대로 곱하면",
          md: "지름 12 cm를 그대로 넣어 $12 \\times 12 \\times 3.14$로 계산하면 452.16 cm²로 정답의 **4배**가 나와요. 공식에는 반지름이 들어가요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "반지름이 2배가 되면 원의 넓이는 몇 배가 될까요?",
            choices: ["2배", "3.14배", "4배", "8배"],
            answer: 2,
            hints: ["잘라 붙인 직사각형의 가로와 세로가 각각 몇 배가 되는지 생각해 봐요."],
            explain: "반지름이 2배면 직사각형의 가로(반지름 × 원주율)도 2배, 세로(반지름)도 2배라서 넓이는 $2 \\times 2 = 4$배예요.",
          },
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-use-area",
      question: "원의 넓이는 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "둥근 것의 크기를 견줄 때 써요. 피자나 케이크가 얼마나 큰지, 둥근 화단에 잔디를 얼마나 깔아야 하는지, 둥근 식탁보에 천이 얼마나 드는지 알 수 있어요. 지름만 보고 견주면 속기 쉬워서 넓이로 견줘야 해요.",
        },
      ],
      children: [
        {
          id: "why-use-later",
          question: "다음에는 어디에 또 나와요?",
          answer: [
            {
              type: "text",
              md: "곧 배울 **원기둥**은 밑면이 원이에요. 원기둥을 펼치면 원 두 개와 직사각형이 나오고, 그 직사각형의 가로가 바로 원주예요. 중학교에 가면 캔이나 둥근 물통에 물이 얼마나 들어가는지도 원의 넓이로 구해요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-r-twice",
      question: "왜 반지름을 두 번 곱해요?",
      answer: [
        {
          type: "text",
          md: "원을 잘라 붙인 직사각형의 가로에 반지름이 한 번(원주의 반 = 반지름 × 원주율), 세로에 또 한 번 들어 있어서예요. 직사각형의 넓이는 가로 × 세로니까 반지름이 두 번 곱해져요.",
        },
      ],
      children: [
        {
          id: "why-area-4x",
          question: "그래서 반지름이 2배면 넓이가 4배예요?",
          answer: [
            {
              type: "text",
              md: "맞아요. 가로도 2배, 세로도 2배가 되니 넓이는 4배예요. 정사각형의 한 변을 2배로 늘리면 넓이가 4배가 되는 것과 같은 까닭이에요. 넓이는 길이와 길이를 곱한 양이라서 그래요.",
            },
          ],
          leadsTo: "e6-polygon-area",
        },
      ],
    },
    {
      id: "why-really-rectangle",
      question: "울퉁불퉁한데 진짜 직사각형이라고 해도 돼요?",
      answer: [
        {
          type: "text",
          md: "조각이 8개일 때는 울퉁불퉁하지만, 64조각이면 거의 곧아요. 조각을 끝없이 늘린다고 생각하면 직사각형과의 차이가 0에 가까워져요. 그래서 원의 넓이는 그 직사각형의 넓이와 같다고 봐요.",
        },
      ],
      children: [
        {
          id: "why-onion",
          question: "다른 방법으로도 보여 줄 수 있어요?",
          answer: [
            {
              type: "text",
              md: "원을 양파처럼 얇은 고리 여러 개로 자른 뒤, 고리를 하나씩 잘라 곧게 펴서 쌓아 보세요. 가장 바깥 고리가 가장 길고(원주), 중심으로 갈수록 짧아져서 **삼각형**이 돼요. 밑변은 원주, 높이는 반지름이에요.",
            },
            { type: "math", tex: "(\\text{원주}) \\times (\\text{반지름}) \\div 2" },
            {
              type: "text",
              md: "원주 자리에 (반지름) × 2 × (원주율)을 넣으면 (반지름) × 2 × (원주율) × (반지름) ÷ 2, 곧 (반지름) × (반지름) × (원주율)이에요. 직사각형으로 바꿨을 때와 똑같은 결과가 나와요.",
            },
          ],
          leadsTo: "e6-polygon-area",
        },
      ],
    },
    {
      id: "why-half-circumference",
      question: "가로는 왜 원주의 반이에요?",
      answer: [
        {
          type: "text",
          md: "원의 둘레가 위 변과 아래 변으로 나뉘었기 때문이에요. 위쪽 반원에 있던 조각의 둥근 가장자리들이 위 변이 되고, 아래쪽 반원에 있던 것들이 아래 변이 돼요. 둘레 전체가 위아래로 반씩 나뉘었으니 한 변은 원주의 반이에요.",
        },
      ],
      children: [
        {
          id: "why-circ-formula",
          question: "원주의 반이 왜 반지름 × 원주율이에요?",
          answer: [
            {
              type: "text",
              md: "원주는 지름 × 원주율이고, 지름은 반지름 × 2예요. 원주의 반은 반지름 × 2 × 원주율 ÷ 2 = 반지름 × 원주율이에요.",
            },
          ],
          leadsTo: "e6-circumference",
        },
      ],
    },
    {
      id: "why-exact",
      question: "원주율을 3.14로 쓰면 정확한 넓이예요?",
      answer: [
        {
          type: "text",
          md: "아니에요, 아주 가까운 **어림값**이에요. 원주율은 3.14159…로 끝없이 이어지니까요. 반지름 5 cm 원이면 3.14로는 78.5 cm², 3.1416으로는 78.54 cm²라서 차이가 아주 작아요. 생활에서는 3.14로 충분해요.",
        },
      ],
      children: [
        {
          id: "why-pi-3",
          question: "3으로 계산하면 얼마나 달라요?",
          answer: [
            {
              type: "text",
              md: "반지름 5 cm 원을 원주율 3으로 계산하면 75 cm²예요. 3.14로 계산한 78.5 cm²보다 3.5 cm² 작아요. 대충 어림할 때는 3도 쓸 만하지만, 정확히 해야 할 때는 3.14를 써요.",
            },
          ],
        },
      ],
    },
  ],

  challenges: [
    {
      id: "area-r3",
      title: "반지름 3 cm",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "반지름이 3 cm인 원의 넓이는 몇 cm²일까요? (원주율: 3.14)",
        answer: 28.26,
        unit: "cm²",
        hints: ["(반지름) × (반지름) × (원주율)"],
        explain: "$3 \\times 3 \\times 3.14 = 28.26$ cm²예요.",
      },
    },
    {
      id: "area-d8",
      title: "지름 8 cm",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "지름이 8 cm인 원의 넓이는 몇 cm²일까요? (원주율: 3.14)",
        figure: {
          anim: "E6FigCircle",
          params: { groups: [{ circles: [{ d: 8, line: "d", label: "8 cm" }] }], ask: "area" },
          alt: "원이 하나 있어요. 원의 중심을 지나 원의 양 끝을 잇는 지름에 8 cm라고 적혀 있고, 칠한 원의 안쪽에 물음표가 있어요.",
        },
        answer: 50.24,
        unit: "cm²",
        hints: ["반지름부터 구해요."],
        explain: "반지름은 4 cm이니 $4 \\times 4 \\times 3.14 = 50.24$ cm²예요.",
      },
    },
    {
      id: "make-rect-1256",
      title: "가로 12.56 cm 직사각형",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "원을 잘라 붙였을 때 직사각형의 가로가 **약 12.56 cm**가 되도록 반지름을 맞추고, 끝까지 잘라 붙여 보세요.",
        widget: "CircleSectorRearranger",
        params: { pieces: 16, radius: 2, labels: true },
        goal: (s) => {
          const c = cut(s);
          return !!c && c.radius === 4 && c.spread >= 0.98;
        },
        hints: ["잘라 붙인 직사각형의 가로는 원주의 반, 곧 (반지름) × 3.14예요.", "$12.56 \\div 3.14$를 계산해 봐요."],
        explain: "가로 = (반지름) × 3.14 = 12.56이니 반지름은 $12.56 \\div 3.14 = 4$ cm예요. 이 원의 넓이는 $12.56 \\times 4 = 50.24$ cm²예요.",
      },
    },
    {
      id: "r-from-area",
      title: "넓이로 반지름 찾기",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "넓이가 78.5 cm²인 원의 반지름은 몇 cm일까요? (원주율: 3.14)",
        answer: 5,
        unit: "cm",
        hints: ["(반지름) × (반지름) = 78.5 ÷ 3.14", "같은 수를 두 번 곱해 25가 되는 수는?"],
        explain: "$78.5 \\div 3.14 = 25$이고, $5 \\times 5 = 25$이니 반지름은 5 cm예요.",
      },
    },
    {
      id: "square-minus-circle",
      title: "모서리 네 조각",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "한 변이 10 cm인 정사각형 안에 꼭 맞는 원을 그렸어요. 정사각형에서 원을 뺀 나머지(네 귀퉁이)의 넓이는 몇 cm²일까요? (원주율: 3.14)",
        figure: {
          anim: "E6FigCircle",
          params: { groups: [{ circles: [{ d: 10 }] }], square: "10 cm", ask: "corners" },
          alt: "한 변이 10 cm인 정사각형 안에 원이 네 변에 꼭 맞게 들어 있어요. 원 바깥에 남은 네 귀퉁이가 칠해져 있고, 칠한 곳의 넓이에 물음표가 있어요.",
        },
        answer: 21.5,
        unit: "cm²",
        hints: ["원의 지름은 정사각형의 한 변과 같아요.", "정사각형 넓이 100 cm²에서 원의 넓이를 빼요."],
        explain: "원의 반지름은 5 cm라서 넓이는 $5 \\times 5 \\times 3.14 = 78.5$ cm²예요. 나머지는 $100 - 78.5 = 21.5$ cm²예요.",
      },
    },
    {
      id: "pizza",
      title: "피자 고르기",
      level: 3,
      question: {
        kind: "choice",
        // 도입·마무리(30 cm 한 판과 20 cm 두 판)와 다른 수 — 이번에는 두 판이 더 넓다
        prompt: "이번에는 지름 40 cm 피자 한 판과 지름 30 cm 피자 두 판이 값이 같아요. 어느 쪽이 더 많을까요? (원주율: 3.14)",
        figure: {
          anim: "E6FigCircle",
          params: {
            groups: [
              { name: "한 판", circles: [{ d: 40, line: "d", label: "40 cm" }] },
              { name: "두 판", circles: [{ d: 30, line: "d", label: "30 cm" }, { d: 30, line: "d", label: "30 cm" }] },
            ],
          },
          alt: "왼쪽에 지름 40 cm인 원 한 개, 오른쪽에 지름 30 cm인 원 두 개가 나란히 있어요. 세 원은 실제 크기 비율로 그렸어요.",
        },
        choices: ["지름 40 cm 한 판", "지름 30 cm 두 판", "똑같아요", "알 수 없어요"],
        answer: 1,
        hints: ["두 경우의 넓이를 각각 구해 봐요.", "지름 40 cm는 반지름 20 cm, 지름 30 cm는 반지름 15 cm예요."],
        explain: "40 cm 한 판은 $20 \\times 20 \\times 3.14 = 1256$ cm², 30 cm 두 판은 $15 \\times 15 \\times 3.14 \\times 2 = 1413$ cm²예요. 작은 피자 두 판이 157 cm² 더 많아요. 큰 한 판이 늘 이기는 것은 아니에요. 지름이 아니라 넓이를 구해서 견줘야 해요.",
      },
    },
  ],

  outro: [
    {
      scene: "home",
      actors: [{ who: "harin", mood: "happy" }, { who: "junho", mood: "surprised" }],
      prop: { item: "paper", label: "706.5 cm² > 628 cm²" },
      lines: [
        { who: "harin", text: "반지름이 15\u00a0cm니까, 30\u00a0cm\u00a0한\u00a0판은 706.5\u00a0cm²야." },
        { who: "junho", text: "20\u00a0cm는 두\u00a0판이라도 628\u00a0cm²… 지름을 더하면 안 됐네!" },
      ],
    },
    {
      scene: "home",
      actors: [{ who: "doyun", mood: "happy", pose: "cheer" }, { who: "pago", mood: "happy" }],
      lines: [
        { who: "doyun", text: "좋아, 더 넓은 큰 피자 한\u00a0판으로 시키자!" },
        { who: "pago", text: "피자의 크기는 지름의 합이 아니라 넓이로 견줘야 해요." },
      ],
    },
  ],

  summary: {
    picture: { anim: "E6PizzaToRectangle" },
    tex: "(\\text{원의 넓이}) = (\\text{반지름}) \\times (\\text{반지름}) \\times (\\text{원주율})",
    line: "원을 잘게 잘라 붙이면 가로가 반지름 × 원주율, 세로가 반지름인 직사각형이 돼요.",
  },
};

export default lesson;
