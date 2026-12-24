/**
 * 사인법칙과 코사인법칙(고2 대수, 삼각함수).
 * 레슨 내내 쓰는 그림 두 개:
 *  - 사인법칙: "삼각형을 감싸는 원(외접원)과 그 지름". a ÷ sin A는 언제나 지름 2R.
 *  - 코사인법칙: "꼭짓점 C에서 수선을 내리기". A를 축으로 한 반지름 b짜리 관람차의 칸이 C라서,
 *    보라 가로 AH = b cos A, 파란 높이 CH = b sin A(앞 레슨과 같은 색). 직각삼각형 CHB에 피타고라스 정리.
 * 색: 변 a·∠A = 분홍(data), b = 청록(brand), c = 주황(gold), 지름 2R = 초록(geometry), cos = 보라, sin = 파랑.
 * 위젯: H2TrigTriangleLaw(sine / cosine)
 */
import type { Lesson } from "@/content/types";
import type { H2TrigTriangleLawState } from "@/widgets/H2TrigTriangleLaw";

const st = (s: unknown): H2TrigTriangleLawState | null => (s && typeof s === "object" && "mode" in s ? (s as H2TrigTriangleLawState) : null);
const sideA = (s: unknown) => {
  const t = st(s);
  return t ? t.a : NaN;
};

const lesson: Lesson = {
  conceptId: "h2-sine-cosine-law",

  hook: {
    title: "호수 건너편까지의 거리",
    comic: [
      {
        scene: "outdoors",
        actors: [{ who: "harin", mood: "neutral" }, { who: "junho", mood: "happy", pose: "point" }],
        prop: { item: "map" },
        lines: [
          { who: "harin", text: "A에서 B까지 5\u00a0km, C까지 4\u00a0km. 두 길 사이 각은 $60^\\circ$래." },
          { who: "junho", text: "B와 C 사이는 호수라 줄자를 못 대. 헤엄쳐 볼까?" },
        ],
      },
      {
        scene: "outdoors",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "minseo", mood: "thinking", pose: "think" }],
        lines: [
          { who: "doyun", text: "운동장 가로지를 때처럼 하면\u00a0돼. $\\sqrt{4^2 + 5^2} = \\sqrt{41}$\u00a0km!" },
          { who: "minseo", text: "운동장 모서리는 직각이잖아. 여긴 $60^\\circ$인데?" },
        ],
      },
      {
        scene: "outdoors",
        actors: [{ who: "pago", mood: "neutral", pose: "point" }],
        prop: { anim: "H2CosineLawLake", t: 0 },
        lines: [{ who: "pago", text: "직각이 없을 때, 호수 건너 BC는 몇\u00a0km일까요?" }],
      },
    ],
    md: "A에서 잰 두 길(5 km, 4 km)과 그 사이 각 $60^\\circ$로 호수 건너 BC를 구해 봐요. 아래 그림에서 C에서 내린 **파란 수선**과 **보라 가로**를 보며 짐작해 보세요.",
    widget: { widget: "H2TrigTriangleLaw", params: { mode: "cosine", b: 4, c: 5, A: 60 } },
  },

  steps: [
    {
      id: "circle-around",
      title: "삼각형을 감싸는 원",
      blocks: [
        {
          type: "widget",
          widget: "H2TrigTriangleLaw",
          params: { mode: "sine", R: 2, pos: [110, 215, 325] },
          caption: "꼭짓점 A만 원을 따라 옮겨 보세요. ∠A와 분홍 변 a는 바뀌나요?",
        },
        {
          type: "text",
          md: `어떤 삼각형이든 세 꼭짓점을 모두 지나는 원이 딱 하나 있어요. 이 원을 **외접원**, 반지름을 $R$이라고 해요(중2: 외심이 중심).

B, C를 그대로 두고 A만 원 위에서 옮기면 ∠A는 변하지 않아요. ∠A는 호 BC에 대한 **원주각**이고, 같은 호에 대한 원주각은 크기가 같기 때문이에요(중3).`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "위 그림에서 꼭짓점을 어떻게 옮겨도 늘 같은 값을 가리키는 것은 무엇일까요?",
            choices: ["$a \\div \\sin A$", "$a$", "$\\angle A$", "$a \\times \\sin A$"],
            answer: 0,
            hints: ["B나 C를 옮기면 $a$와 ∠A는 모두 바뀌어요. 분홍 칸 'a ÷ sin A'를 지켜봐요."],
            explain: "꼭짓점을 어떻게 옮겨도 $a \\div \\sin A$는 4로, 지름 $2R = 4$와 같아요. 다음 단계에서 왜 지름이 되는지 봐요.",
          },
        },
      ],
    },
    {
      id: "diameter",
      title: "지름을 그으면 직각이 생겨요",
      blocks: [
        {
          type: "widget",
          widget: "H2TrigTriangleLaw",
          params: { mode: "sine", R: 2, pos: [110, 215, 325], diameter: true },
          caption: "B에서 원의 중심을 지나는 초록 지름 BA′을 그었어요. 삼각형 A′BC는 어떤 삼각형인가요?",
        },
        {
          type: "anim",
          anim: "H2SineLawDiameter",
          caption: "꼭짓점 A를 외접원을 따라 B의 맞은편까지 옮겨요. ∠A와 직각이 어디에 생기는지 지켜보세요.",
        },
        {
          type: "check",
          // 그림 바로 뒤의 새 문제(옛 문제는 사인법칙을 정리한 뒤 제자리에 그대로)
          key: "diameter.see",
          question: {
            kind: "choice",
            prompt: "이번에는 꼭짓점 A를 **C의 맞은편**까지 옮기고 그 자리를 P라고 해요. 삼각형 PBC에서 직각은 어디에 생길까요?",
            choices: ["꼭짓점 P", "꼭짓점 B", "꼭짓점 C", "직각이 생기지 않아요"],
            answer: 1,
            hints: ["C와 P를 이으면 원의 중심을 지나요. 어느 변이 지름인가요?", "지름을 마주 보는 꼭짓점을 찾아요."],
            explain: "이번에는 변 CP가 지름이에요. 지름을 마주 보는 꼭짓점 B의 각이 $90^\\circ$예요. ∠P는 여전히 호 BC에 대한 원주각이라 $55^\\circ$ 그대로예요.",
          },
        },
        {
          type: "text",
          md: `다시 그림의 A′ 자리로 돌아와요. $\\sin A$를 구할 때는 두 가지만 쓰면 돼요.

- ∠A′와 ∠A는 같은 호 BC에 대한 원주각이라 크기가 같아요.
- BA′은 지름이라 그 위의 원주각 ∠BCA′은 $90^\\circ$예요.

그래서 삼각형 A′BC는 빗변이 지름 $2R$인 **직각삼각형**이고, $\\sin A = \\sin A' = \\frac{a}{2R}$이에요.`,
        },
        { type: "math", tex: "a = 2R\\sin A" },
        {
          type: "callout",
          tone: "idea",
          title: "사인법칙",
          md: "삼각형 ABC의 외접원의 반지름을 $R$이라 하면\n$\\frac{a}{\\sin A} = \\frac{b}{\\sin B} = \\frac{c}{\\sin C} = 2R$\n변의 길이는 마주 보는 각의 sin에 비례해요.",
        },
        {
          type: "callout",
          tone: "warn",
          title: "A가 둔각이면?",
          md: "A가 둔각이면 A′은 호 BC의 반대쪽에 생겨서 ∠A′ $= 180^\\circ - A$예요. 그래도 $\\sin(180^\\circ - A) = \\sin A$(관람차에서 세로축으로 뒤집은 칸은 높이가 같아요)라서 사인법칙은 그대로 성립해요.",
        },
        {
          type: "check",
          key: "diameter.5",
          question: {
            kind: "numeric",
            prompt: "외접원의 반지름이 5인 삼각형 ABC에서 $A = 30^\\circ$예요. 변 $a$의 길이는 얼마일까요?",
            answer: 5,
            hints: ["$a = 2R\\sin A$예요.", "$\\sin 30^\\circ = \\frac{1}{2}$이에요."],
            explain: "$a = 2 \\times 5 \\times \\frac{1}{2} = 5$예요.",
          },
        },
      ],
    },
    {
      id: "sine-use",
      title: "사인법칙으로 변 구하기",
      blocks: [
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "외접원의 반지름은 2예요. 꼭짓점을 옮겨서 분홍 변 $a$가 **딱 2**가 되게 해 보세요. 그때 ∠A는 몇 도인가요?",
            widget: "H2TrigTriangleLaw",
            params: { mode: "sine", R: 2, pos: [110, 215, 325], allRatios: true },
            goal: (s) => Math.abs(sideA(s) - 2) < 1e-6,
            hints: ["$a = 2R\\sin A = 4\\sin A$예요. $a = 2$이면 $\\sin A$는?", "$\\sin A = \\frac{1}{2}$인 각은 $30^\\circ$예요. C를 B 쪽으로 옮기며 ∠A를 $30^\\circ$로 만들어 봐요."],
            explain: "$4\\sin A = 2$이니 $\\sin A = \\frac{1}{2}$, ∠A $= 30^\\circ$(또는 $150^\\circ$)예요. 이때 호 BC의 중심각은 $60^\\circ$라서 삼각형 OBC는 정삼각형이고, 정말 $a = R = 2$예요.",
          },
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "삼각형 ABC에서 $a = 10$, $A = 45^\\circ$, $B = 60^\\circ$예요. $b$의 길이는 무엇일까요?",
            figure: {
              anim: "H2FigTriangle",
              params: { mode: "sine" },
              alt: "꼭짓점 A가 위, B가 왼쪽 아래, C가 오른쪽 아래에 있는 삼각형 ABC예요. 각 A에 45도, 각 B에 60도, 변 BC에 a = 10이 적혀 있고, 변 AC에 b와 물음표가 있어요.",
            },
            choices: ["$5\\sqrt{6}$", "$10\\sqrt{2}$", "$5\\sqrt{2}$", "$\\frac{10\\sqrt{6}}{3}$"],
            answer: 0,
            hints: ["$\\frac{a}{\\sin A} = \\frac{b}{\\sin B}$이니 $b = \\frac{a\\sin B}{\\sin A}$예요.", "$\\sin 45^\\circ = \\frac{\\sqrt{2}}{2}$, $\\sin 60^\\circ = \\frac{\\sqrt{3}}{2}$이에요."],
            explain: "$b = \\frac{10 \\times \\frac{\\sqrt{3}}{2}}{\\frac{\\sqrt{2}}{2}} = \\frac{10\\sqrt{3}}{\\sqrt{2}} = 5\\sqrt{6}$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "사인법칙을 쓰는 때",
          md: "**마주 보는 변과 각 한 쌍**을 알 때 써요. 예: 두 각과 한 변을 알 때, 외접원의 반지름을 구할 때.",
        },
      ],
    },
    {
      id: "cosine-law",
      title: "피타고라스 정리를 넓히기",
      blocks: [
        {
          type: "widget",
          widget: "H2TrigTriangleLaw",
          params: { mode: "cosine", b: 3, c: 5, A: 90 },
          caption: "A = 90°에서 시작해요. A를 줄이거나 늘리면 분홍 변 a와 '피타고라스와의 차이'는 어떻게 되나요?",
        },
        {
          type: "anim",
          anim: "H2CosineLawLake",
          caption: "도입의 호수에서 C에서 수선을 내려 BC를 구해요. 직각삼각형이 어떻게 생기는지 지켜보세요.",
        },
        {
          type: "check",
          // 그림 바로 뒤의 새 문제(옛 퍼즐은 코사인법칙을 정리한 뒤 제자리에 그대로)
          key: "cosine-law.see",
          question: {
            kind: "numeric",
            prompt: "다른 호수에서는 A에서 B까지 10 km, C까지 6 km이고 두 길 사이 각은 똑같이 $60^\\circ$예요. C에서 AB에 내린 수선의 발이 H일 때, HB는 몇 km일까요?",
            answer: 7,
            unit: "km",
            hints: ["먼저 AH를 구해요. 직각삼각형 ACH의 빗변은 AC예요.", "AH $= 6\\cos 60^\\circ$예요. AB에서 AH를 빼면 HB가 남아요."],
            explain: "AH $= 6 \\times \\frac{1}{2} = 3$ km이니 HB $= 10 - 3 = 7$ km예요.",
          },
        },
        {
          type: "text",
          md: `A가 직각이면 $a^2 = b^2 + c^2$(피타고라스 정리)이에요. 직각이 아니면 C에서 AB(또는 그 연장선)에 **수선 CH**를 내려 직각삼각형을 만들어요.

A를 축으로 반지름 $b$짜리 관람차를 떠올리면 C가 칸이에요. 앞 레슨처럼 **보라 가로 AH = $b\\cos A$**, **파란 높이 CH = $b\\sin A$**예요. 그러면 HB = $c - b\\cos A$이고, 직각삼각형 CHB에서 피타고라스 정리를 써요. (A가 둔각이면 H가 A의 왼쪽 바깥에 생기고 $b\\cos A$가 음수가 되지만, 같은 식이 그대로 맞아요.)`,
        },
        { type: "math", tex: "a^2 = (c - b\\cos A)^2 + (b\\sin A)^2" },
        { type: "math", tex: "= c^2 - 2bc\\cos A + b^2(\\cos^2 A + \\sin^2 A)" },
        { type: "math", tex: "a^2 = b^2 + c^2 - 2bc\\cos A" },
        {
          type: "check",
          key: "cosine-law.5",
          question: {
            kind: "puzzle",
            prompt: "$b = 3$, $c = 5$로 정해져 있어요. 끼인각 A를 바꿔서 분홍 변 $a$가 **딱 7**이 되게 해 보세요.",
            widget: "H2TrigTriangleLaw",
            params: { mode: "cosine", b: 3, c: 5, A: 90, lock: ["b", "c"] },
            goal: (s) => Math.abs(sideA(s) - 7) < 1e-6,
            hints: ["$a = 7$은 $\\sqrt{34}$(A = 90°일 때)보다 길어요. A를 직각보다 크게 해 봐요.", "$49 = 9 + 25 - 30\\cos A$를 풀면 $\\cos A$는?"],
            explain: "$49 = 34 - 30\\cos A$에서 $\\cos A = -\\frac{1}{2}$, 곧 $A = 120^\\circ$예요. 둔각이면 $\\cos A$가 음수라서 $-2bc\\cos A$가 오히려 더해져 $a$가 길어져요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "코사인법칙",
          md: "$a^2 = b^2 + c^2 - 2bc\\cos A$\n$b^2 = c^2 + a^2 - 2ca\\cos B$\n$c^2 = a^2 + b^2 - 2ab\\cos C$\n**두 변과 그 끼인각**을 알면 나머지 한 변을 구해요. $A = 90^\\circ$이면 $\\cos A = 0$이라 피타고라스 정리가 돼요.",
        },
        {
          type: "callout",
          tone: "story",
          title: "호수 건너편까지의 거리",
          md: "도입의 호수에서는 $b = 4$, $c = 5$, $A = 60^\\circ$예요. $a^2 = 16 + 25 - 2 \\times 4 \\times 5 \\times \\frac{1}{2} = 21$이니 B와 C 사이는 $\\sqrt{21} \\approx 4.58$ km예요.",
        },
      ],
    },
    {
      id: "find-angle",
      title: "세 변으로 각 구하기",
      blocks: [
        {
          type: "widget",
          widget: "H2TrigTriangleLaw",
          params: { mode: "cosine", b: 5, c: 8, A: 45, max: 8 },
          caption: "b = 5, c = 8에서 A를 바꿔 a = 7이 되는 각을 찾아보세요.",
        },
        {
          type: "text",
          md: "코사인법칙을 $\\cos A$에 대해 정리하면, 세 변만 알아도 각을 구할 수 있어요.",
        },
        { type: "math", tex: "\\cos A = \\frac{b^2 + c^2 - a^2}{2bc}" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "세 변의 길이가 $a = 7$, $b = 5$, $c = 8$인 삼각형에서 ∠A는 몇 도일까요?",
            answer: 60,
            unit: "°",
            hints: ["$\\cos A = \\frac{25 + 64 - 49}{2 \\times 5 \\times 8}$이에요.", "$\\cos A = \\frac{1}{2}$인 각은?"],
            explain: "$\\cos A = \\frac{40}{80} = \\frac{1}{2}$이니 $A = 60^\\circ$예요. 위 그림에서 A를 $60^\\circ$에 두면 $a = 7$이 보여요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          title: "분자의 부호가 각의 모양을 알려 줘요",
          md: "$b^2 + c^2 - a^2$이 양수면 $\\cos A > 0$이라 A는 예각, 0이면 직각, 음수면 둔각이에요. 가장 긴 변의 맞은편 각만 확인하면 삼각형이 둔각삼각형인지 알 수 있어요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-circle",
      question: "사인법칙에서 왜 갑자기 원이 나와요?",
      answer: [
        {
          type: "text",
          md: "sin은 직각삼각형에서 쉽게 보이는데, 보통 삼각형에는 직각이 없어요. 외접원을 그리면 지름 위의 원주각이 언제나 $90^\\circ$라서 **직각삼각형을 하나 만들어 낼 수 있어요.** 그 빗변이 지름이라 $2R$이 나와요.",
        },
      ],
      children: [
        {
          id: "why-circumcircle-exists",
          question: "모든 삼각형에 외접원이 있어요?",
          answer: [{ type: "text", md: "네. 세 변의 수직이등분선은 한 점(외심)에서 만나고, 외심은 세 꼭짓점에서 거리가 같아요. 그 거리를 반지름으로 원을 그리면 외접원이에요." }],
          leadsTo: "m2-circumcenter-incenter",
        },
        {
          id: "why-inscribed-same",
          question: "같은 호에 대한 원주각은 왜 크기가 같아요?",
          answer: [{ type: "text", md: "원주각은 같은 호에 대한 중심각의 절반이에요. 호 BC가 정해지면 중심각 ∠BOC도 하나로 정해지니, 원주각은 원 위 어디서 보든 그 절반으로 같아요." }],
          leadsTo: "m3-inscribed-angle",
        },
      ],
    },
    {
      id: "why-minus",
      question: "코사인법칙에서 왜 2bc cos A를 빼요?",
      answer: [
        {
          type: "text",
          md: "A가 예각이면 C가 B 쪽으로 기울어져 $a$가 피타고라스보다 **짧아져요.** 그만큼을 빼 주는 게 $2bc\\cos A$예요. A가 둔각이면 $\\cos A < 0$이라 빼는 양이 음수, 곧 더하게 되어 $a$가 길어져요.",
        },
      ],
      children: [
        {
          id: "why-right-angle",
          question: "A = 90°이면 정말 피타고라스 정리가 돼요?",
          answer: [{ type: "text", md: "$\\cos 90^\\circ = 0$이라 $-2bc\\cos A$가 사라지고 $a^2 = b^2 + c^2$만 남아요. 코사인법칙은 피타고라스 정리를 직각이 아닌 삼각형까지 넓힌 거예요." }],
          leadsTo: "m2-pythagorean",
        },
      ],
    },
    {
      id: "why-supplement",
      question: "sin(180° − A) = sin A는 왜예요?",
      answer: [
        {
          type: "text",
          md: "관람차에서 $A$만큼 돈 칸과 $180^\\circ - A$만큼 돈 칸은 세로축을 사이에 두고 마주 보는 자리예요. 좌우만 바뀌고 높이(sin)는 같아요. 대신 가로(cos)는 부호가 바뀌어 $\\cos(180^\\circ - A) = -\\cos A$예요.",
        },
      ],
      leadsTo: "h2-trig-function",
    },
    {
      id: "why-area",
      question: "삼각형의 넓이도 sin으로 구할 수 있어요?",
      answer: [
        {
          type: "text",
          md: "네. 밑변을 $c$(AB)로 보면 높이는 파란 수선 CH $= b\\sin A$예요. 그래서 넓이는 $\\frac{1}{2} \\times c \\times b\\sin A = \\frac{1}{2}bc\\sin A$예요. 두 변과 끼인각만 알면 돼요.",
        },
      ],
      children: [
        {
          id: "why-height-sin",
          question: "높이가 왜 b sin A예요?",
          answer: [{ type: "text", md: "직각삼각형 ACH에서 빗변이 $b$이고 ∠A의 맞은편이 높이 CH예요. 삼각비로 $\\sin A = \\frac{CH}{b}$, 곧 $CH = b\\sin A$예요." }],
          leadsTo: "m3-trig-application",
        },
      ],
    },
    {
      id: "why-use",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "**직접 잴 수 없는 거리**를 구할 때 써요. 강 건너 나무까지, 섬과 섬 사이, 산꼭대기까지의 거리처럼요. 기준선 하나의 길이와 두 지점에서 본 각만 재면 사인법칙으로 나머지 거리가 나와요. 측량과 항해에서 쓰는 방법이에요.",
        },
      ],
      children: [
        {
          id: "why-survey",
          question: "각과 길이 하나만으로 어떻게 거리가 나와요?",
          answer: [{ type: "text", md: "두 각을 알면 세 번째 각은 $180^\\circ$에서 빼서 구해요. 그러면 마주 보는 변과 각 한 쌍(기준선과 그 맞은편 각)이 생겨서 사인법칙 $\\frac{a}{\\sin A} = \\frac{b}{\\sin B}$로 다른 변을 구할 수 있어요." }],
          leadsTo: "m3-trig-application",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "cos-law-basic",
      title: "두 변과 끼인각",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "삼각형 ABC에서 $b = 3$, $c = 5$, $A = 60^\\circ$예요. $a^2$의 값은 얼마일까요?",
        figure: {
          anim: "H2FigTriangle",
          params: { mode: "cosine" },
          alt: "꼭짓점 A가 왼쪽 아래, B가 오른쪽 아래, C가 위에 있는 삼각형 ABC예요. 각 A에 60도, 변 AC에 b = 3, 변 AB에 c = 5가 적혀 있고, 변 BC에 a와 물음표가 있어요.",
        },
        answer: 19,
        hints: ["'피타고라스 정리를 넓히기' 단계의 그림에서 A를 $60^\\circ$에 두고 분홍 칸 $a^2$을 읽어도 돼요.", "$a^2 = b^2 + c^2 - 2bc\\cos A$에 넣고, $\\cos 60^\\circ = \\frac{1}{2}$을 써요."],
        explain: "$a^2 = 9 + 25 - 2 \\times 3 \\times 5 \\times \\frac{1}{2} = 34 - 15 = 19$예요. 그래서 $a = \\sqrt{19}$예요.",
      },
    },
    {
      id: "sine-law-basic",
      title: "외접원의 반지름으로 변 구하기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "외접원의 반지름이 3인 삼각형 ABC에서 $A = 30^\\circ$예요. $a$의 길이는 무엇일까요?",
        choices: ["$3$", "$6$", "$3\\sqrt{3}$", "$\\frac{3}{2}$"],
        answer: 0,
        hints: ["$a = 2R\\sin A$예요."],
        explain: "$a = 2 \\times 3 \\times \\sin 30^\\circ = 6 \\times \\frac{1}{2} = 3$이에요.",
      },
    },
    {
      id: "largest-angle",
      title: "가장 큰 각",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "세 변의 길이가 3, 5, 7인 삼각형에서 가장 큰 각의 크기는 몇 도일까요?",
        answer: 120,
        unit: "°",
        hints: ["가장 큰 각은 가장 긴 변 7의 맞은편에 있어요.", "$\\cos\\theta = \\frac{3^2 + 5^2 - 7^2}{2 \\times 3 \\times 5}$를 계산해요."],
        explain: "$\\cos\\theta = \\frac{9 + 25 - 49}{30} = -\\frac{1}{2}$이니 $\\theta = 120^\\circ$예요.",
      },
    },
    {
      id: "make-seven",
      title: "60°를 끼고 a = 7 만들기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "끼인각은 $A = 60^\\circ$로 정해져 있어요. 변 $b$와 $c$를 바꿔서 분홍 변 $a$가 **딱 7**이 되는 삼각형을 만들어 보세요.",
        widget: "H2TrigTriangleLaw",
        params: { mode: "cosine", b: 3, c: 5, A: 60, max: 8, lock: ["A"] },
        goal: (s) => Math.abs(sideA(s) - 7) < 1e-6,
        hints: ["$A = 60^\\circ$이면 $a^2 = b^2 + c^2 - bc$예요. 이 값이 49가 되어야 해요.", "한 변을 8로 두고 다른 변을 바꿔 봐요."],
        explain: "$b^2 + c^2 - bc = 49$를 만족하면 돼요. 예를 들어 $b = 3$, $c = 8$이면 $9 + 64 - 24 = 49$, $b = 5$, $c = 8$이면 $25 + 64 - 40 = 49$예요.",
      },
    },
    {
      id: "product-bc",
      title: "합을 알 때 곱 구하기",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "삼각형 ABC에서 $A = 60^\\circ$, $a = 7$, $b + c = 13$이에요. $bc$의 값은 얼마일까요?",
        answer: 40,
        hints: ["코사인법칙: $49 = b^2 + c^2 - bc$예요.", "$b^2 + c^2 = (b + c)^2 - 2bc$로 바꿔요."],
        explain: "$49 = (b + c)^2 - 2bc - bc = 169 - 3bc$이니 $bc = 40$이에요. 실제로 $b = 5$, $c = 8$(또는 반대)이 이 조건을 만족해요. 이 삼각형의 넓이는 $\\frac{1}{2} \\times 40 \\times \\sin 60^\\circ = 10\\sqrt{3}$이에요.",
      },
    },
    {
      id: "circumcircle-area",
      title: "외접원의 넓이",
      level: 3,
      question: {
        kind: "choice",
        prompt: "삼각형 ABC에서 $a = 4$, $B = 105^\\circ$, $C = 45^\\circ$예요. 이 삼각형의 외접원의 넓이는 무엇일까요?",
        figure: {
          anim: "H2FigTriangle",
          params: { mode: "circle" },
          alt: "원 위에 세 꼭짓점이 있는 삼각형 ABC예요. 변 BC에 a = 4, 각 B에 105도, 각 C에 45도가 적혀 있고, 원 안에 넓이와 물음표가 있어요.",
        },
        choices: ["$16\\pi$", "$64\\pi$", "$4\\pi$", "$8\\pi$"],
        answer: 0,
        hints: ["먼저 $A = 180^\\circ - B - C$를 구해요.", "$\\frac{a}{\\sin A} = 2R$이에요."],
        explain: "$A = 180^\\circ - 105^\\circ - 45^\\circ = 30^\\circ$예요. $2R = \\frac{4}{\\sin 30^\\circ} = 8$이니 $R = 4$, 외접원의 넓이는 $\\pi \\times 4^2 = 16\\pi$예요.",
      },
    },
  ],

  outro: [
    {
      scene: "outdoors",
      actors: [{ who: "doyun", mood: "surprised" }, { who: "minseo", mood: "happy", pose: "point" }],
      lines: [
        { who: "doyun", text: "$\\sqrt{41}$이 아니라 $\\sqrt{21}$, 약 4.58\u00a0km였네. 직각보다 좁으니까 더 가까웠어." },
        { who: "minseo", text: "C에서 수선을 내리니까 피타고라스 정리를 쓸 직각삼각형이 생겼어." },
      ],
    },
    {
      scene: "outdoors",
      actors: [{ who: "harin", mood: "happy" }, { who: "junho", mood: "proud", pose: "cheer" }],
      lines: [
        { who: "harin", text: "직각이 없어도 두 변과 끼인각을 알면 나머지 한 변이 나오네." },
        { who: "junho", text: "그게 **코사인법칙**! 이제 헤엄 안 쳐도 되겠다." },
      ],
    },
  ],

  summary: {
    picture: { anim: "H2CosineLawLake" },
    tex: "\\begin{gathered} \\frac{a}{\\sin A} = \\frac{b}{\\sin B} = \\frac{c}{\\sin C} = 2R \\\\ a^2 = b^2 + c^2 - 2bc\\cos A \\end{gathered}",
    line: "마주 보는 변과 각 한 쌍을 알면 사인법칙, 두 변과 끼인각을 알면 코사인법칙을 써요.",
  },
};

export default lesson;
