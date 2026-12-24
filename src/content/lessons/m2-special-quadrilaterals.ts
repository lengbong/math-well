/**
 * 여러 가지 사각형(중2 삼각형과 사각형의 성질).
 * 위젯: ParallelogramQuadExplorer(평행사변형에 조건을 더해 직사각형·마름모·정사각형을 만들고, 등변사다리꼴을 살핀다)
 */
import type { Lesson } from "@/content/types";
import type { ParallelogramQuadExplorerState } from "@/widgets/ParallelogramQuadExplorer";

const quad = (s: unknown): ParallelogramQuadExplorerState | null => (s && typeof s === "object" && "isPara" in s ? (s as ParallelogramQuadExplorerState) : null);

const lesson: Lesson = {
  conceptId: "m2-special-quadrilaterals",

  hook: {
    title: "문틀이 반듯한지 줄자로 아는 법",
    comic: [
      {
        scene: "workshop",
        actors: [{ who: "worker", name: "목수", mood: "happy", pose: "point" }, { who: "junho", mood: "surprised" }],
        lines: [
          { who: "worker", text: "문틀이 반듯한지는 줄자로 대각선 두 개만 재 보면 알아요." },
          { who: "junho", text: "직각자를 안 대고요?" },
        ],
      },
      {
        scene: "workshop",
        actors: [{ who: "doyun", mood: "neutral", pose: "point" }, { who: "minseo", mood: "thinking" }],
        lines: [
          { who: "doyun", text: "길이로 각을 어떻게 알아? 집에서 선반 달 때도 직각은 각도기로 쟀어." },
          { who: "minseo", text: "그런데 기울어진 틀은 한쪽 대각선이 더 길어 보여." },
        ],
      },
      {
        scene: "workshop",
        actors: [{ who: "doyun", mood: "surprised" }, { who: "junho", mood: "thinking" }, { who: "worker", name: "목수", mood: "happy" }],
        lines: [{ who: "junho", text: "대각선 길이만 쟀는데, 네 각이 직각인지 어떻게 알 수 있어요?" }],
      },
    ],
    md: `아래 평행사변형을 기울였다 세웠다 해 보세요. 점검표의 '한 내각이 직각'과 '두 대각선의 길이가 같음'은 언제 켜지나요?`,
    widget: { widget: "ParallelogramQuadExplorer", params: { mode: "para", show: ["family", "diagonals"], lock: ["diagonals"] } },
  },

  steps: [
    {
      id: "rectangle",
      title: "직사각형: 대각선의 길이가 같아요",
      blocks: [
        {
          type: "text",
          md: "**네 내각의 크기가 모두 같은 사각형**이 직사각형이에요. 네 각의 합이 $360^\\circ$이니 한 각은 $90^\\circ$예요. 두 쌍의 대각의 크기가 각각 같으니 직사각형은 평행사변형이기도 해요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "꼭짓점을 끌어 이 평행사변형을 **직사각형**으로 만들어 보세요. 그 순간 대각선에는 어떤 일이 생기나요?",
            widget: "ParallelogramQuadExplorer",
            params: { mode: "para", A: [-2, 2], B: [-4, -2], C: [2, -2], show: ["family", "diagonals"], lock: ["diagonals"] },
            goal: (s) => !!quad(s)?.right,
            hints: ["한 내각이 직각이 되게 하면 돼요.", "변 BC가 가로로 놓여 있으니, A를 B의 바로 위로 옮겨 보세요."],
            explain: "한 내각이 직각이 되는 순간 '두 대각선의 길이가 같음'도 함께 켜져요. 평행사변형에서는 이 두 가지가 늘 같이 다녀요.",
          },
        },
        { type: "anim", anim: "M2RectangleDiagonals", caption: "삼각형 DCB를 뒤집어 삼각형 ABC와 견주면 두 대각선의 길이가 언제 같아지는지 보세요." },
        {
          type: "check",
          key: "rectangle.see",
          question: {
            kind: "choice",
            prompt: "반듯하게 세운 틀을 이번에는 **왼쪽으로** 기울여 $\\angle B = 100^\\circ$인 평행사변형을 만들었어요. 두 대각선의 길이는 어떻게 될까요?",
            choices: ["그대로 같아요", "$\\overline{DB}$가 $\\overline{AC}$보다 길어요", "$\\overline{AC}$가 $\\overline{DB}$보다 길어요"],
            answer: 2,
            hints: ["이웃한 두 각의 크기의 합은 $180^\\circ$예요. $\\angle C$는 몇 도가 되나요?", "그림에서 틀이 오른쪽으로 기울었을 때는 어느 각이 더 컸고, 어느 대각선이 더 길었나요?"],
            explain: "$\\angle C = 80^\\circ$이니 이번에는 $\\angle B$가 $\\angle C$보다 커요. 두 변의 길이가 같을 때 끼인각이 클수록 맞은편 변이 길어지므로, $\\angle B$의 맞은편인 $\\overline{AC}$가 더 길어요. 그림에서는 $\\angle C$가 더 커서 $\\overline{DB}$가 길었어요.",
          },
        },
        {
          type: "text",
          md: "다시 반듯한 틀로 돌아와요. 직사각형 ABCD에서 $\\triangle ABC$와 $\\triangle DCB$를 보면 $\\overline{AB} = \\overline{DC}$, $\\angle ABC = \\angle DCB = 90^\\circ$, $\\overline{BC}$는 공통이에요. SAS 합동이므로 $\\overline{AC} = \\overline{DB}$예요. 평행사변형이니 두 대각선은 서로를 이등분하기도 해요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "직사각형",
          md: `직사각형의 **두 대각선은 길이가 같고 서로를 이등분해요.**

평행사변형이 직사각형이 되려면 다음 중 하나면 돼요.

- 한 내각이 직각이에요.
- 두 대각선의 길이가 같아요.`,
        },
      ],
    },
    {
      id: "rhombus",
      title: "마름모: 대각선이 수직으로 만나요",
      blocks: [
        {
          type: "text",
          md: "**네 변의 길이가 모두 같은 사각형**이 마름모예요. 두 쌍의 대변의 길이가 각각 같으니 마름모도 평행사변형이에요. 이번에는 변의 길이를 맞춰 보세요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "꼭짓점을 끌어 이 평행사변형을 **네 변의 길이가 모두 같게** 만들어 보세요. 대각선에는 어떤 일이 생기나요?",
            widget: "ParallelogramQuadExplorer",
            params: { mode: "para", A: [-1, 2], B: [-2, -1], C: [3, -1], show: ["sides", "family", "diagonals"], lock: ["diagonals"] },
            goal: (s) => !!quad(s)?.allEq,
            hints: ["이웃한 두 변 AB와 BC의 길이만 같게 하면 나머지는 따라와요.", "두 대각선이 가로와 세로로 놓이게 하면 쉬워요. A와 C를 같은 세로줄에 두고, B를 그 사이 높이의 왼쪽에 놓아 보세요."],
            explain: "이웃한 두 변의 길이가 같아지는 순간 '두 대각선이 서로 수직'도 함께 켜져요. 예를 들어 A(0, 2), B(−3, 0), C(0, −2)로 두면 D는 (3, 0)이 되고 네 변의 길이가 모두 같아요.",
          },
        },
        {
          type: "text",
          md: "마름모 ABCD의 두 대각선이 만나는 점을 O라고 해요. $\\triangle ABO$와 $\\triangle ADO$에서 $\\overline{AB} = \\overline{AD}$, $\\overline{BO} = \\overline{DO}$(평행사변형의 대각선), $\\overline{AO}$는 공통이에요. SSS 합동이므로 $\\angle AOB = \\angle AOD$이고, 둘의 합이 $180^\\circ$이니 각각 $90^\\circ$예요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "마름모",
          md: `마름모의 **두 대각선은 서로를 수직이등분해요.**

평행사변형이 마름모가 되려면 다음 중 하나면 돼요.

- 이웃하는 두 변의 길이가 같아요.
- 두 대각선이 서로 수직이에요.`,
        },
      ],
    },
    {
      id: "square",
      title: "정사각형: 둘 다 가진 사각형",
      blocks: [
        {
          type: "text",
          md: "**네 변의 길이가 모두 같고 네 내각의 크기가 모두 같은 사각형**이 정사각형이에요. 직사각형이면서 마름모이니 두 사각형의 성질을 모두 가져요. 아래에서 점검표 네 줄을 모두 켜 보세요.",
        },
        {
          type: "widget",
          widget: "ParallelogramQuadExplorer",
          params: { mode: "para", A: [-2, 2], B: [-3, -2], C: [2, -2], show: ["family", "diagonals"], lock: ["diagonals"] },
          caption: "직사각형에서 출발해도, 마름모에서 출발해도 정사각형에 닿을 수 있나요?",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "**마름모**가 정사각형이 되려면 어떤 조건을 더해야 할까요?",
            choices: ["두 대각선이 서로 수직이에요", "두 대각선의 길이가 같아요", "이웃하는 두 변의 길이가 같아요", "두 대각선이 서로를 이등분해요"],
            answer: 1,
            hints: ["마름모는 이미 변에 대한 조건을 갖췄어요. 모자란 것은 직사각형의 조건이에요."],
            explain: "정사각형은 마름모이면서 직사각형이에요. 마름모에 직사각형이 되는 조건인 '한 내각이 직각' 또는 '두 대각선의 길이가 같음'을 더하면 돼요. 나머지 세 보기는 마름모가 이미 가진 성질이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "정사각형",
          md: "정사각형의 **두 대각선은 길이가 같고 서로를 수직이등분해요.** 직사각형에는 마름모의 조건을, 마름모에는 직사각형의 조건을 더하면 정사각형이 돼요.",
        },
      ],
    },
    {
      id: "isosceles-trapezoid",
      title: "등변사다리꼴",
      blocks: [
        {
          type: "text",
          md: `한 쌍의 대변이 평행한 사각형이 사다리꼴이에요. 그 가운데 **밑변의 양 끝 각의 크기가 같은 사다리꼴**을 등변사다리꼴이라고 해요. 좌우가 대칭인 사다리꼴이에요.

아래는 $\\overline{AD} \\parallel \\overline{BC}$인 사다리꼴이에요. 꼭짓점 D만 옮겨서 $\\angle B = \\angle C$가 되게 해 보세요.`,
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "꼭짓점 D를 옮겨 **등변사다리꼴**을 만들어 보세요. 그때 $\\overline{AB}$와 $\\overline{DC}$, 그리고 두 대각선의 길이는 어떻게 되나요?",
            widget: "ParallelogramQuadExplorer",
            params: { mode: "free", A: [-2, 2], B: [-4, -2], C: [4, -2], D: [3.5, 2], show: ["sides", "family", "diagonals"], lock: ["A", "B", "C", "diagonals"] },
            goal: (s) => quad(s)?.type === "등변사다리꼴",
            hints: ["변 AD는 변 BC와 평행한 채로 두어야 해요. D를 좌우로만 움직여 보세요.", "A는 B보다 2칸 안쪽에 있어요. D도 C보다 2칸 안쪽에 두어 보세요."],
            explain: "D가 (2, 2)에 오면 $\\angle B = \\angle C$인 등변사다리꼴이 돼요. 그때 평행하지 않은 두 변의 길이가 같아지고($\\overline{AB} = \\overline{DC}$), 두 대각선의 길이도 같아져요($\\overline{AC} = \\overline{DB}$).",
          },
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$\\overline{AD} \\parallel \\overline{BC}$인 등변사다리꼴 ABCD에서 $\\angle B = 70^\\circ$예요. $\\angle D$는 몇 도일까요?",
            answer: 110,
            unit: "°",
            hints: ["밑변 BC의 양 끝 각의 크기가 같으니 $\\angle C$를 알 수 있어요.", "$\\overline{AD} \\parallel \\overline{BC}$이므로 $\\angle C + \\angle D = 180^\\circ$예요."],
            explain: "$\\angle C = \\angle B = 70^\\circ$이고, $\\overline{AD} \\parallel \\overline{BC}$이므로 $\\angle C + \\angle D = 180^\\circ$예요. 그래서 $\\angle D = 110^\\circ$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "등변사다리꼴의 성질",
          md: `- 평행하지 않은 한 쌍의 대변의 길이가 같아요.
- 두 대각선의 길이가 같아요.`,
        },
      ],
    },
    {
      id: "family",
      title: "사각형 가족",
      blocks: [
        {
          type: "text",
          md: `지금까지의 사각형을 한 줄로 세우면 이래요. 조건을 하나 더할 때마다 더 특별한 사각형이 돼요.

- 사각형 → (한 쌍의 대변이 평행) → **사다리꼴**
- 사다리꼴 → (다른 한 쌍의 대변도 평행) → **평행사변형**
- 평행사변형 → (한 내각이 직각) → **직사각형**, 평행사변형 → (이웃하는 두 변의 길이가 같음) → **마름모**
- 직사각형 + 마름모 → **정사각형**`,
        },
        {
          type: "widget",
          widget: "ParallelogramQuadExplorer",
          params: { mode: "free", A: [-2, 2.5], B: [-4, -2], C: [3, -2.5], D: [3.5, 1.5], show: ["family", "diagonals"], lock: ["diagonals"] },
          caption: "네 꼭짓점을 자유롭게 옮겨 일곱 가지 이름(사각형, 사다리꼴, 등변사다리꼴, 평행사변형, 직사각형, 마름모, 정사각형)을 모두 만들어 보세요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "다음 중 옳지 **않은** 것은 무엇일까요?",
            choices: ["정사각형은 직사각형이에요", "정사각형은 마름모예요", "직사각형은 평행사변형이에요", "마름모는 직사각형이에요"],
            answer: 3,
            hints: ["위쪽 사각형의 성질은 아래쪽 사각형이 모두 물려받아요. 반대 방향은 아니에요."],
            explain: "마름모는 네 변의 길이가 같지만 네 각이 직각일 필요는 없어서 직사각형이 아닐 수 있어요. 정사각형은 직사각형의 조건과 마름모의 조건을 모두 만족하고, 직사각형은 두 쌍의 대각이 같으니 평행사변형이에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          title: "대각선 조건만으로는 모자라요",
          md: "'두 대각선의 길이가 같다'만으로 직사각형이라고 하면 안 돼요. 등변사다리꼴도 두 대각선의 길이가 같아요. **평행사변형이라는 것이 먼저** 확인되어야 해요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "대각선으로 정리하기",
          md: `- 평행사변형: 서로를 이등분해요.
- 직사각형: 길이가 같고 서로를 이등분해요.
- 마름모: 서로를 수직이등분해요.
- 정사각형: 길이가 같고 서로를 수직이등분해요.
- 등변사다리꼴: 길이가 같아요.`,
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-square-is-rectangle",
      question: "정사각형도 직사각형이에요? 다른 도형 아닌가요?",
      answer: [
        {
          type: "text",
          md: "도형의 이름은 생김새의 느낌이 아니라 **뜻(조건)** 으로 정해요. 직사각형의 뜻은 '네 내각의 크기가 모두 같은 사각형'이고, 정사각형은 이 조건을 만족해요. 그래서 정사각형은 직사각형이에요. 마찬가지로 네 변의 길이가 같으니 마름모이기도 해요.",
        },
      ],
      children: [
        {
          id: "why-inherit",
          question: "그렇게 포함시키면 뭐가 좋아요?",
          answer: [
            {
              type: "text",
              md: "성질을 **물려받을** 수 있어요. 평행사변형에서 증명한 '대각선이 서로를 이등분한다'는 직사각형, 마름모, 정사각형에서 다시 증명할 필요가 없어요. 모두 평행사변형이니까요. 새로 더해진 조건에서 나오는 성질만 따로 보면 돼요.",
            },
          ],
          leadsTo: "m2-parallelogram",
        },
      ],
    },
    {
      id: "why-rhombus-perpendicular",
      question: "마름모의 대각선은 왜 수직으로 만나요?",
      answer: [
        {
          type: "text",
          md: "마름모 ABCD에서 $\\overline{AB} = \\overline{AD}$이니 $\\triangle ABD$는 이등변삼각형이에요. 대각선의 교점 O는 밑변 BD의 중점이고, 꼭지각 A와 밑변의 중점을 이은 선분은 밑변과 수직이에요. 그래서 $\\overline{AC} \\perp \\overline{BD}$예요.",
        },
      ],
      children: [
        {
          id: "why-perpendicular-not-enough",
          question: "그럼 대각선이 수직인 사각형은 모두 마름모예요?",
          answer: [
            {
              type: "text",
              md: "아니에요. 연처럼 생긴 사각형은 두 대각선이 수직이지만 네 변의 길이가 같지 않아요. '두 대각선이 수직'은 **평행사변형일 때** 마름모가 되는 조건이에요. 아래에서 대각선이 수직인데 마름모가 아닌 사각형을 만들어 보세요.",
            },
            { type: "widget", widget: "ParallelogramQuadExplorer", params: { mode: "free", A: [0, 3], B: [-2, 1], C: [0, -3], D: [2, 1], show: ["family", "diagonals"], lock: ["diagonals"] }, caption: "지금 이 사각형의 이름은 무엇인가요? '두 대각선이 서로 수직'은 켜져 있나요?" },
          ],
          leadsTo: "m2-parallelogram",
        },
      ],
    },
    {
      id: "why-doorframe",
      question: "문틀의 대각선 길이가 같으면 왜 반듯한 거예요?",
      answer: [
        {
          type: "text",
          md: "문틀은 위아래 나무끼리, 양옆 나무끼리 길이가 같아요. 두 쌍의 대변의 길이가 각각 같으니 틀은 이미 평행사변형이에요. 여기에 두 대각선의 길이까지 같으면 직사각형이 돼요. 평행사변형 ABCD에서 $\\overline{AC} = \\overline{DB}$이면 $\\triangle ABC$와 $\\triangle DCB$가 SSS 합동이라 $\\angle B = \\angle C$이고, 이웃한 두 각의 합이 $180^\\circ$이니 둘 다 $90^\\circ$예요.",
        },
      ],
      children: [
        {
          id: "why-neighbor-180",
          question: "이웃한 두 각의 합은 왜 $180^\\circ$였죠?",
          answer: [
            {
              type: "text",
              md: "평행사변형은 대각의 크기가 같아서 $\\angle A = \\angle C$, $\\angle B = \\angle D$예요. 네 각의 합이 $360^\\circ$이니 $\\angle B + \\angle C = 180^\\circ$예요.",
            },
          ],
          leadsTo: "m2-parallelogram",
        },
      ],
    },
    {
      id: "why-called-equal-sides",
      question: "등변사다리꼴은 뜻에 각 이야기뿐인데 왜 이름이 '등변'이에요?",
      answer: [
        {
          type: "text",
          md: "밑변의 양 끝 각이 같으면 평행하지 않은 두 변의 길이가 **저절로** 같아지기 때문이에요. $\\overline{AD} \\parallel \\overline{BC}$, $\\angle B = \\angle C$인 사다리꼴에서 D를 지나고 변 AB에 평행한 직선이 변 BC와 만나는 점을 E라고 해요. $\\square ABED$는 평행사변형이라 $\\overline{AB} = \\overline{DE}$예요.",
        },
        {
          type: "text",
          md: "또 $\\angle DEC = \\angle B$(동위각)이고 $\\angle B = \\angle C$이니 $\\triangle DEC$는 두 각이 같은 이등변삼각형이에요. 그래서 $\\overline{DE} = \\overline{DC}$이고, $\\overline{AB} = \\overline{DC}$예요.",
        },
      ],
      children: [
        {
          id: "why-two-angles-two-sides",
          question: "두 각이 같으면 이등변삼각형이라는 건 어디서 배웠죠?",
          answer: [
            {
              type: "text",
              md: "이등변삼각형이 되는 조건이에요. 두 내각의 크기가 같은 삼각형은 그 각과 마주 보는 두 변의 길이가 같아요.",
            },
          ],
          leadsTo: "m2-isosceles-triangle",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "rectangle-diagonal",
      title: "직사각형의 대각선",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "직사각형 ABCD의 두 대각선이 점 O에서 만나요. $\\overline{AC} = 10\\text{ cm}$일 때 $\\overline{OB}$의 길이는 몇 cm일까요?",
        answer: 5,
        unit: "cm",
        hints: ["직사각형의 두 대각선은 길이가 같아요.", "O는 대각선 BD의 중점이에요."],
        explain: "$\\overline{BD} = \\overline{AC} = 10$이고 O는 BD의 중점이므로 $\\overline{OB} = 5\\text{ cm}$예요.",
      },
    },
    {
      id: "rhombus-angle",
      title: "마름모의 대각선과 각",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "마름모 ABCD의 두 대각선이 점 O에서 만나요. $\\angle OAB = 32^\\circ$일 때 $\\angle OBA$는 몇 도일까요?",
        answer: 58,
        unit: "°",
        hints: ["마름모의 두 대각선은 어떤 각으로 만나나요?"],
        explain: "마름모의 두 대각선은 수직으로 만나므로 $\\angle AOB = 90^\\circ$예요. $\\triangle OAB$에서 $\\angle OBA = 90^\\circ - 32^\\circ = 58^\\circ$예요.",
      },
    },
    {
      id: "make-rhombus",
      title: "기울어진 마름모",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "꼭짓점을 끌어 **정사각형이 아닌 마름모**를 만들어 보세요.",
        widget: "ParallelogramQuadExplorer",
        params: { mode: "para", A: [-1, 2], B: [-2, -1], C: [2, -1], show: ["sides", "family", "diagonals"], lock: ["diagonals"] },
        goal: (s) => quad(s)?.type === "마름모",
        hints: ["마름모의 두 대각선은 서로를 수직이등분해요.", "한 대각선은 가로로, 다른 대각선은 세로로 놓고 길이를 서로 다르게 해 보세요."],
        explain: "두 대각선이 서로를 수직이등분하면 마름모예요. 예를 들어 A(0, 2), B(−3, 0), C(0, −2)로 놓으면 D는 (3, 0)이 돼요. 두 대각선의 길이가 4와 6으로 달라서 정사각형은 아니에요.",
      },
    },
    {
      id: "rectangle-condition",
      title: "직사각형이 되는 조건",
      level: 2,
      question: {
        kind: "choice",
        prompt: "평행사변형 ABCD가 직사각형이 되는 조건이 **아닌** 것은 무엇일까요?",
        choices: ["$\\angle A = 90^\\circ$", "$\\overline{AC} = \\overline{BD}$", "$\\angle A = \\angle B$", "$\\overline{AB} = \\overline{BC}$"],
        answer: 3,
        hints: ["평행사변형에서 이웃한 두 각의 크기의 합은 $180^\\circ$예요.", "이웃하는 두 변의 길이가 같은 평행사변형은 무엇인가요?"],
        explain: "$\\overline{AB} = \\overline{BC}$는 마름모가 되는 조건이에요. $\\angle A = \\angle B$이면 $\\angle A + \\angle B = 180^\\circ$에서 둘 다 $90^\\circ$가 되어 직사각형이에요.",
      },
    },
    {
      id: "tilted-square",
      title: "비스듬한 정사각형",
      level: 3,
      question: {
        kind: "puzzle",
        prompt: "변이 격자선과 **나란하지 않은** 정사각형을 만들어 보세요. (변 AB가 가로도 세로도 아니어야 해요.)",
        widget: "ParallelogramQuadExplorer",
        params: { mode: "para", A: [-1, 2], B: [-2, -1], C: [2, -1], show: ["family", "diagonals"], lock: ["diagonals"] },
        goal: (s) => {
          const t = quad(s);
          return !!t && t.type === "정사각형" && t.A[0] !== t.B[0] && t.A[1] !== t.B[1];
        },
        hints: ["변을 맞추려 하지 말고 대각선을 생각해 보세요. 정사각형의 두 대각선은 어떤 성질을 가지나요?", "길이가 같은 두 대각선을 가로와 세로로, 서로의 중점에서 만나게 놓아 보세요."],
        explain: "정사각형의 두 대각선은 길이가 같고 서로를 수직이등분해요. 예를 들어 A(0, 3), B(−3, 0), C(0, −3)으로 놓으면 D는 (3, 0)이고, 두 대각선이 모두 길이 6으로 중점에서 수직으로 만나니 정사각형이에요.",
      },
    },
    {
      id: "square-with-triangle",
      title: "정사각형 안의 정삼각형",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "정사각형 ABCD의 내부에 점 E가 있고 $\\triangle EBC$는 정삼각형이에요. $\\angle AEB$는 몇 도일까요?",
        figure: {
          anim: "M2FigSquareTriangle",
          alt: "왼쪽 위부터 시계 반대 방향으로 A, B, C, D인 정사각형이에요. 안쪽에 점 E가 있고 삼각형 EBC의 세 변에 길이가 같다는 표시가 있어요. A와 E를 잇는 선분이 있고, 각 AEB에 물음표가 표시돼 있어요.",
        },
        answer: 75,
        unit: "°",
        hints: [
          "$\\angle ABE$는 정사각형의 한 각에서 정삼각형의 한 각을 뺀 것이에요.",
          "$\\overline{BA}$와 $\\overline{BE}$의 길이를 비교해 보세요. 둘 다 $\\overline{BC}$와 같아요.",
        ],
        explain: "$\\angle ABE = 90^\\circ - 60^\\circ = 30^\\circ$예요. $\\overline{BA} = \\overline{BC} = \\overline{BE}$이므로 $\\triangle BAE$는 이등변삼각형이고, $\\angle AEB = (180^\\circ - 30^\\circ) \\div 2 = 75^\\circ$예요.",
      },
    },
  ],

  outro: [
    {
      scene: "workshop",
      actors: [{ who: "doyun", mood: "happy", pose: "point" }],
      prop: { anim: "M2RectangleDiagonals" },
      lines: [{ who: "doyun", text: "기울면 한쪽 대각선이 길어지고, 직각일 때만 둘이 같아. 줄자로 충분하네!" }],
    },
    {
      scene: "workshop",
      actors: [{ who: "junho", mood: "proud", pose: "cheer" }, { who: "pago", mood: "happy" }],
      lines: [
        { who: "junho", text: "다음 문틀은 내가 재 볼래. 대각선 두 개면 끝이야!" },
        { who: "pago", text: "평행사변형에서 두 대각선의 길이가 같으면 직사각형이에요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "M2RectangleDiagonals" },
    line: "직사각형의 대각선은 길이가 같고, 마름모의 대각선은 서로를 수직이등분해요.",
  },
};

export default lesson;
