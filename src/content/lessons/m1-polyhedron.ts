/**
 * 다면체와 정다면체(중1, 입체도형의 성질).
 * 위젯: PolyhedronTurntable, RegularPolyhedronVertex, M1ShapeFrustumCut(각뿔 자르기)
 * 문제 그림: M1FigTriangleSolid(정삼각형으로만 둘러싸인 입체 — 마무리 만화의 소품도).
 * 레슨 내내 한 그림: 꼭짓점 = 종이 다각형을 한 점에 모아 접어 올린 자리. 모인 각이 360°보다 모자라야 뾰족하게 솟는다.
 */
import type { Lesson } from "@/content/types";
import type { PolyhedronTurntableState } from "@/widgets/PolyhedronTurntable";
import type { RegularVertexState } from "@/widgets/RegularPolyhedronVertex";

const poly = (s: unknown): PolyhedronTurntableState | null =>
  s && typeof s === "object" && "faces" in s && "edges" in s ? (s as PolyhedronTurntableState) : null;
const vtx = (s: unknown): RegularVertexState | null =>
  s && typeof s === "object" && "angleSum" in s && "found" in s ? (s as RegularVertexState) : null;

const lesson: Lesson = {
  conceptId: "m1-polyhedron",

  hook: {
    title: "정다각형 주사위는 왜 다섯 가지뿐일까?",
    comic: [
      {
        scene: "shop",
        narration: "보드게임 가게에서",
        actors: [{ who: "junho", mood: "happy" }, { who: "minseo" }],
        prop: { item: "dice", count: 5, label: "면 4·6·8·12·20" },
        lines: [
          { who: "junho", text: "우아, 면이 4, 6, 8, 12, 20개인 주사위래!" },
          { who: "minseo", text: "면이 모두 똑같은 정다각형이라 어느 면이나 공평하게 나온대." },
        ],
      },
      {
        scene: "shop",
        actors: [{ who: "doyun", mood: "happy" }, { who: "minseo", mood: "thinking", pose: "think" }],
        lines: [
          { who: "doyun", text: "정삼각형 10장을 붙여서 면 10개짜리도 만들면 되잖아. 번호 뽑기에 딱인데!" },
          { who: "minseo", text: "그런데 꼭짓점마다 모인 면의 수도 같아야 한대." },
        ],
      },
      {
        scene: "shop",
        actors: [{ who: "harin", mood: "surprised" }, { who: "junho", mood: "thinking" }],
        lines: [
          { who: "junho", text: "그런 주사위는 이 다섯 가지가 전부래." },
          { who: "harin", text: "왜 다섯 가지뿐이지? 여섯\u00a0번째는 정말 못 만드는 걸까?" },
        ],
      },
    ],
    md: "아래 입체를 돌려 보며 면의 모양과 한 꼭짓점에 모인 면의 수를 살펴보세요.",
    widget: { widget: "PolyhedronTurntable", params: { kind: "regular", regular: "icosa", kinds: ["regular"] } },
  },

  steps: [
    {
      id: "what-polyhedron",
      title: "다면체: 다각형으로 둘러싸인 입체",
      blocks: [
        {
          type: "widget",
          widget: "PolyhedronTurntable",
          params: { kind: "prism", n: 5, kinds: ["prism", "pyramid"], mark: "faces" },
          caption: "그림을 끌어 돌려 보세요. 둘러싼 면이 모두 평평한 다각형인가요? '면'을 골라 번호를 따라 세어 보세요.",
        },
        {
          type: "text",
          md: `이렇게 **평평한 다각형 조각으로만 둘러싸인 입체**를 **다면체**라고 해요. 둘러싼 다각형 조각이 **면**, 두 면이 맞닿은 선분이 **모서리**, 모서리들이 모이는 뾰족한 점이 **꼭짓점**이에요.

이름은 면의 개수로 붙여요. 오각기둥은 면이 7개라서 **칠면체**예요(사면체, 오면체, 육면체, …).`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "다음 중 다면체가 **아닌** 것은 무엇일까요?",
            choices: ["삼각뿔", "직육면체", "원기둥", "오각기둥"],
            answer: 2,
            hints: ["다면체는 모든 면이 다각형이어야 해요.", "옆면이 굽은 입체가 있어요."],
            explain: "원기둥의 옆면은 굽은 면(곡면)이고, 밑면은 원이라 다각형이 아니에요. 그래서 원기둥은 다면체가 아니에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "다면체 = **평평한 다각형 면**으로만 둘러싸인 입체. 면이 7개이면 칠면체예요. 원기둥, 원뿔, 구처럼 굽은 면이 있으면 다면체가 아니에요.",
        },
      ],
    },
    {
      id: "frustum",
      title: "새 친구: 각뿔대",
      blocks: [
        {
          type: "widget",
          widget: "M1ShapeFrustumCut",
          params: { n: 4, cut: 0.5 },
          caption: "사각뿔을 주황 평면으로 잘라요. '윗부분 들어 올리기'를 켜 보세요. 아래에 남은 입체의 진한 초록 옆면은 어떤 모양인가요?",
        },
        {
          type: "text",
          md: `각뿔을 **밑면에 평행한 평면으로 잘랐을 때** 아래에 남는 입체를 **각뿔대**라고 해요. 꼭대기를 칼로 평평하게 썰어 낸 뿔이에요.

각뿔대에서 평행한 두 **주황 면**이 **밑면**, 나머지 **초록 면**이 **옆면**이에요. 두 밑면 사이의 거리가 **높이**예요. 밑면이 사각형이면 사각뿔대, 오각형이면 오각뿔대예요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "각뿔대의 옆면은 어떤 모양일까요?",
            choices: ["삼각형", "직사각형", "사다리꼴", "정사각형"],
            answer: 2,
            hints: ["위젯에서 들어 올린 윗부분의 옆면(파랑)은 삼각형이에요. 아래에 남은 진한 초록 면은 그 삼각형에서 꼭대기만 잘려 나간 모양이에요.", "위아래 두 변이 평행한 사각형의 이름은 무엇일까요?"],
            explain: "각뿔의 옆면은 삼각형인데, 밑면에 평행하게 꼭대기를 잘라 내면 위아래 두 변이 평행한 사각형, 곧 **사다리꼴**이 남아요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "각뿔대의 두 밑면은 **평행하지만 합동은 아니에요**(아래가 더 커요). 두 밑면이 평행하고 합동인 것은 각기둥이에요.",
        },
      ],
    },
    {
      id: "count",
      title: "면·모서리·꼭짓점의 개수",
      blocks: [
        {
          type: "text",
          md: "밑면의 변의 수 $n$을 바꿔 가며 면, 모서리, 꼭짓점의 개수가 어떻게 늘어나는지 보세요. $n$이 1 늘 때 각각 몇씩 늘어나나요?",
        },
        {
          type: "widget",
          widget: "PolyhedronTurntable",
          params: { kind: "prism", n: 3, mark: "edges" },
          caption: "각기둥, 각뿔, 각뿔대마다 규칙을 찾아보세요. '세어 보기'로 직접 세어 확인해도 좋아요.",
        },
        {
          type: "text",
          md: `정리하면 이래요.

- $n$각기둥: 면 $n+2$, 모서리 $3n$, 꼭짓점 $2n$
- $n$각뿔: 면 $n+1$, 모서리 $2n$, 꼭짓점 $n+1$
- $n$각뿔대: 면 $n+2$, 모서리 $3n$, 꼭짓점 $2n$`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "육각뿔대의 모서리는 몇 개일까요?",
            answer: 18,
            unit: "개",
            hints: ["밑면 두 개에 모서리가 각각 6개씩 있어요.", "옆면과 옆면이 만나는 모서리도 세어야 해요."],
            explain: "위 밑면 6개 + 아래 밑면 6개 + 옆 모서리 6개 = 18개예요. $3n$에 $n=6$을 넣은 것과 같아요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "외우기보다 **세는 방법**을 기억해요. 각기둥과 각뿔대는 밑면 두 개의 모서리($n + n$)에 옆 모서리 $n$개, 각뿔은 밑면의 모서리 $n$개에 꼭짓점으로 모이는 모서리 $n$개예요.",
        },
      ],
    },
    {
      id: "regular",
      title: "정다면체",
      blocks: [
        {
          type: "widget",
          widget: "PolyhedronTurntable",
          params: { kind: "regular", regular: "tetra", kinds: ["regular"] },
          caption: "다섯 가지 입체를 차례로 돌려 보세요. 면은 어떤 모양인가요? 어느 꼭짓점을 봐도 모인 면의 수가 같은가요?",
        },
        {
          type: "text",
          md: `방금 돌려 본 다섯 입체는 처음 이야기의 '공평한 주사위'예요. 이런 다면체를 **정다면체**라고 하고, 두 조건을 모두 만족해야 해요.

- 모든 면이 **똑같은(합동인) 정다각형**이에요.
- 어느 꼭짓점에나 모인 **면의 개수가 같아요**.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "그림처럼 합동인 정삼각형 6개로 둘러싸인 입체가 있어요. 이 입체는 정다면체일까요?",
            figure: {
              anim: "M1FigTriangleSolid",
              params: { n: 3 },
              alt: "정사면체 두 개를 한 면끼리 맞붙인 모양의 입체예요. 겉은 똑같은 정삼각형으로만 둘러싸여 있고, 위와 아래에 뾰족한 꼭짓점이 하나씩, 가운데 둘레에 꼭짓점이 세 개 있어요. 뒤에 가려진 모서리는 점선이에요.",
            },
            choices: ["네, 면이 모두 합동인 정다각형이니까요", "아니요, 꼭짓점마다 모인 면의 수가 달라요", "네, 정육면체예요", "아니요, 정삼각형으로는 입체를 만들 수 없어요"],
            answer: 1,
            hints: ["정사면체 두 개를 면끼리 붙인 모양을 떠올려 보세요.", "붙인 모양의 위·아래 꼭짓점과 가운데 꼭짓점에 모인 면의 수를 세어 보세요."],
            explain:
              "정사면체 두 개를 붙이면 정삼각형 6개로 둘러싸인 입체가 돼요. 그런데 위·아래 꼭짓점에는 면이 3개, 가운데 꼭짓점에는 4개가 모여요. 두 번째 조건을 만족하지 않으니 정다면체가 아니에요. 정다면체 가운데 면이 6개인 것은 정사각형으로 된 정육면체뿐이에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "'면이 모두 합동인 정다각형'만으로는 정다면체가 아니에요. **꼭짓점마다 모인 면의 수가 같은지**도 꼭 확인해요.",
        },
      ],
    },
    {
      id: "only-five",
      title: "왜 다섯 가지뿐일까?",
      blocks: [
        {
          type: "widget",
          widget: "RegularPolyhedronVertex",
          params: { sides: 3, count: 3 },
          caption: "정삼각형 3장을 한 점에 모아 '접기'를 끝까지 끌어 보세요. 초록 '틈'이 닫히며 뾰족한 꼭짓점이 솟아요. 정육각형 3장으로도 해 보세요. 왜 안 될까요?",
        },
        {
          type: "text",
          md: `종이 다각형을 한 점에 모아 접어 올린다고 생각해요. 뾰족하게 솟으려면 **초록 틈이 남아야** 해요. 곧 모인 각의 합이 **$360^\\circ$보다 작아야** 해요. 딱 $360^\\circ$이면 평평하게 깔리고, 넘으면 겹쳐요. 그리고 면이 **3장 이상** 모여야 공간을 둘러쌀 수 있어요.

정다각형의 종류와 장수를 바꿔 가며 접히는 조합을 모두 찾아보세요.`,
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "정삼각형 **5개**를 한 꼭짓점에 모아 끝까지 접어 보세요. 어떤 정다면체의 꼭짓점이 되나요?",
            widget: "RegularPolyhedronVertex",
            params: { sides: 3, count: 3, lock: ["sides"] },
            goal: (s) => {
              const v = vtx(s);
              return !!v && v.sides === 3 && v.count === 5 && v.folded;
            },
            hints: ["면의 개수를 5개로 바꿔요.", "각의 합은 $60^\\circ \\times 5 = 300^\\circ$로 $360^\\circ$보다 작으니 접을 수 있어요."],
            explain: "정삼각형 5개의 각의 합은 $300^\\circ$라서 $60^\\circ$의 틈이 남고, 접으면 꼭짓점이 돼요. 이렇게 꼭짓점마다 정삼각형 5개가 모이는 것이 **정이십면체**예요.",
          },
        },
        { type: "anim", anim: "M1RegularCornerGaps" },
        {
          type: "check",
          key: "only-five.see",
          question: {
            kind: "choice",
            prompt: "이번에는 두 종류를 섞어 볼게요. 한 내각이 $120^\\circ$인 정육각형 **1장**과 한 내각이 $90^\\circ$인 정사각형 **2장**을 한 점에 모으면 어떻게 될까요?",
            choices: ["틈이 남아서, 접으면 꼭짓점이 솟아요", "틈 없이 평평하게 깔려요", "서로 겹쳐서 한 점에 모을 수 없어요"],
            answer: 0,
            hints: ["도형의 종류가 달라도 살펴볼 것은 같아요. 한 점에 모인 각을 모두 더해 보세요.", "$120^\\circ + 90^\\circ + 90^\\circ$를 $360^\\circ$와 견주어 보세요."],
            explain: "각의 합은 $120^\\circ + 90^\\circ \\times 2 = 300^\\circ$라서 틈이 $60^\\circ$ 남아요. 접으면 육각기둥의 꼭짓점 같은 모양이 솟아요. 다만 면이 두 종류이니 정다면체는 아니에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "가능한 조합은 다섯 가지",
          md: `- 정삼각형($60^\\circ$): 3개($180^\\circ$), 4개($240^\\circ$), 5개($300^\\circ$) → 정사면체, 정팔면체, 정이십면체
- 정사각형($90^\\circ$): 3개($270^\\circ$) → 정육면체
- 정오각형($108^\\circ$): 3개($324^\\circ$) → 정십이면체
- 정육각형($120^\\circ$)은 3개만 모아도 $360^\\circ$라서 꼭짓점을 만들 수 없어요. 내각이 더 큰 정다각형은 더욱 안 돼요.`,
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-use-polyhedron",
      question: "정다면체는 어디에서 볼 수 있어요?",
      answer: [
        {
          type: "text",
          md: `보드게임 주사위가 대표적이에요. 면이 4·6·8·12·20개인 주사위가 바로 다섯 정다면체예요. 모든 면이 똑같고 꼭짓점 모양도 같아서 어느 면이나 나올 가능성이 같아요.

자연에도 있어요. 소금 알갱이는 정육면체 모양으로 자라는 경우가 많고, 여러 바이러스의 껍질은 정이십면체 모양을 닮았어요. 축구공은 정이십면체의 꼭짓점을 깎아 낸 모양이에요.`,
        },
      ],
      children: [
        {
          id: "why-soccer-ball",
          question: "축구공은 왜 정다면체가 아니에요?",
          answer: [
            {
              type: "text",
              md: "축구공은 정오각형 12개와 정육각형 20개로 되어 있어요. 면이 **두 종류**라서 '모든 면이 합동인 정다각형'이라는 첫째 조건을 만족하지 않아요. 그래서 정다면체가 아니에요.",
            },
          ],
          leadsTo: "m1-polygon-angles",
        },
      ],
    },
    {
      id: "why-only-five",
      question: "왜 정다면체는 다섯 가지뿐이에요?",
      answer: [
        {
          type: "text",
          md: "한 꼭짓점에 정다각형이 3개 이상 모여야 하고, 그 각의 합이 $360^\\circ$보다 작아야 해요. 이 두 조건을 만족하는 조합이 정삼각형 3·4·5개, 정사각형 3개, 정오각형 3개, 이렇게 다섯 가지뿐이라서 정다면체도 다섯 가지예요.",
        },
      ],
      children: [
        {
          id: "why-three-faces",
          question: "꼭짓점에 면이 2개만 모이면 안 돼요?",
          answer: [
            {
              type: "text",
              md: "면이 2개만 만나면 두 면은 모서리 하나를 사이에 두고 책장처럼 펼쳐지거나 겹쳐질 뿐, 공간을 **둘러쌀 수 없어요**. 뾰족한 꼭짓점을 만들려면 적어도 3개의 면이 필요해요.",
            },
          ],
        },
        {
          id: "why-hexagon",
          question: "정육각형은 왜 안 돼요?",
          answer: [
            {
              type: "text",
              md: "정육각형의 한 내각은 $120^\\circ$예요. 3개만 모아도 $120^\\circ \\times 3 = 360^\\circ$라서 틈이 없이 평평하게 깔려요. 벌집이 정육각형으로 평면을 빈틈없이 채우는 것도 이 때문이에요. 평평하면 접어 올릴 수 없으니 꼭짓점이 생기지 않아요.",
            },
            {
              type: "callout",
              tone: "idea",
              md: "정$n$각형의 한 내각은 $\\frac{180^\\circ \\times (n-2)}{n}$이에요. $n$이 커질수록 내각도 커져서 6 이상이면 3개만 모아도 $360^\\circ$ 이상이에요.",
            },
          ],
          leadsTo: "m1-polygon-angles",
        },
      ],
    },
    {
      id: "why-cylinder-not",
      question: "원기둥은 왜 다면체가 아니에요?",
      answer: [
        {
          type: "text",
          md: "다면체의 '면(面)'은 **평평한 다각형**이어야 해요. 원기둥의 옆면은 굽어 있고, 밑면은 원이라서 다각형이 아니에요. 그래서 모서리도 꼭짓점도 다면체처럼 셀 수 없어요.",
        },
      ],
      children: [
        {
          id: "why-cylinder-name",
          question: "그럼 원기둥, 원뿔은 어떤 무리에 들어가요?",
          answer: [
            {
              type: "text",
              md: "원기둥, 원뿔, 구는 평면도형을 한 직선을 축으로 한 바퀴 돌려 만들 수 있어요. 이런 입체를 **회전체**라고 해요. '회전체' 레슨에서 직접 돌려 볼 수 있어요.",
            },
          ],
          leadsTo: "e6-cylinder",
        },
      ],
    },
    {
      id: "why-trapezoid",
      question: "각뿔대의 옆면은 왜 사다리꼴이에요?",
      answer: [
        {
          type: "text",
          md: "각뿔대는 각뿔을 밑면에 **평행한** 평면으로 잘라 만들어요. 그래서 옆면의 위 변(자른 자리)은 아래 변(밑면의 변)과 평행해요. 한 쌍의 대변이 평행한 사각형이니 사다리꼴이에요.",
        },
      ],
      children: [
        {
          id: "why-pyramid-recall",
          question: "각뿔은 어떤 입체였죠?",
          answer: [
            {
              type: "text",
              md: "밑면이 다각형이고 옆면이 모두 삼각형이며, 옆면이 한 점(각뿔의 꼭짓점)에서 만나는 입체예요. 밑면이 $n$각형이면 $n$각뿔이에요.",
            },
          ],
          leadsTo: "e6-pyramid",
        },
      ],
    },
    {
      id: "why-euler",
      question: "면, 모서리, 꼭짓점 사이에 숨은 규칙은 없어요?",
      answer: [
        {
          type: "text",
          md: "있어요! 오각기둥은 꼭짓점 10, 모서리 15, 면 7이에요. (꼭짓점) − (모서리) + (면)을 계산하면 $10 - 15 + 7 = 2$예요. 사각뿔($5 - 8 + 5$), 정이십면체($12 - 30 + 20$)도 계산해 보세요. 모두 2가 나와요.",
        },
        {
          type: "callout",
          tone: "history",
          md: "이 관계는 18세기 수학자 오일러가 발표해서 **오일러의 다면체 공식**이라고 불러요. 이 레슨의 볼록한 다면체들에서는 언제나 성립해요.",
        },
      ],
      children: [
        {
          id: "why-euler-use",
          question: "이 공식은 어디에 써요?",
          answer: [
            {
              type: "text",
              md: "개수 하나를 모를 때 나머지 둘로 찾을 수 있어요. 예를 들어 정십이면체는 면 12개, 꼭짓점 20개이니 모서리는 $20 + 12 - 2 = 30$개예요. 직접 세지 않아도 돼요.",
            },
          ],
        },
      ],
    },
  ],

  challenges: [
    {
      id: "octagonal-prism",
      title: "팔각기둥의 꼭짓점",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "팔각기둥의 꼭짓점은 몇 개일까요?",
        answer: 16,
        unit: "개",
        hints: ["밑면이 두 개이고, 꼭짓점은 모두 밑면에 있어요."],
        explain: "팔각형 밑면 두 개에 꼭짓점이 8개씩 있으니 $8 \\times 2 = 16$개예요.",
      },
    },
    {
      id: "dodeca-face",
      title: "정십이면체의 면",
      level: 1,
      question: {
        kind: "choice",
        prompt: "정십이면체의 면은 어떤 모양일까요?",
        choices: ["정삼각형", "정사각형", "정오각형", "정육각형"],
        answer: 2,
        hints: ["정다면체를 만드는 다섯 가지 꼭짓점 조합을 떠올려 보세요."],
        explain: "정오각형 3개를 한 꼭짓점에 모으면($324^\\circ$) 접을 수 있고, 이렇게 만든 것이 정십이면체예요. 면은 정오각형 12개예요.",
      },
    },
    {
      id: "find-7-15",
      title: "면 7개, 모서리 15개",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "면이 **7개**, 모서리가 **15개**인 입체를 만들어 보세요. (개수는 숨겨져 있어요. '세어 보기'로 세어도 좋아요.)",
        widget: "PolyhedronTurntable",
        params: { kind: "prism", n: 3, hideCounts: true },
        goal: (s) => {
          const m = poly(s);
          return !!m && m.faces === 7 && m.edges === 15;
        },
        hints: ["모서리가 15개이면 $3n = 15$ 또는 $2n = 15$예요. 어느 쪽이 자연수가 되나요?", "$n = 5$인 각기둥이나 각뿔대를 만들어 보세요."],
        explain: "모서리 15개는 $3n = 15$, 곧 $n = 5$일 때예요. 오각기둥과 오각뿔대는 모두 면이 $5 + 2 = 7$개, 모서리가 15개예요. 각뿔은 모서리가 $2n$개라서 15개가 될 수 없어요.",
      },
    },
    {
      id: "pyramid-12-vertices",
      title: "꼭짓점 12개인 각뿔",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "꼭짓점이 12개인 각뿔이 있어요. 이 각뿔의 모서리는 몇 개일까요?",
        answer: 22,
        unit: "개",
        hints: ["$n$각뿔의 꼭짓점은 $n + 1$개예요.", "$n + 1 = 12$이니 $n = 11$, 십일각뿔이에요."],
        explain: "$n + 1 = 12$에서 $n = 11$이니 십일각뿔이에요. 모서리는 $2n = 22$개예요.",
      },
    },
    {
      id: "find-all-five",
      title: "다섯 정다면체 모두 찾기",
      level: 3,
      question: {
        kind: "puzzle",
        prompt: "정다각형의 종류와 개수를 바꿔 가며 **다섯 가지 정다면체의 꼭짓점을 모두** 접어서 찾아보세요.",
        widget: "RegularPolyhedronVertex",
        params: { sides: 3, count: 3 },
        goal: (s) => {
          const v = vtx(s);
          return !!v && v.found.length === 5;
        },
        hints: ["각의 합이 $360^\\circ$보다 작은 조합만 접혀요.", "정삼각형은 3개, 4개, 5개, 정사각형과 정오각형은 3개씩 모아 보세요."],
        explain: "정삼각형 3·4·5개(정사면체·정팔면체·정이십면체), 정사각형 3개(정육면체), 정오각형 3개(정십이면체). 각의 합이 $360^\\circ$보다 작은 조합은 이 다섯 가지뿐이에요.",
      },
    },
    {
      id: "icosa-edges",
      title: "정이십면체의 모서리",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "정이십면체의 모서리는 몇 개일까요? (하나하나 세지 말고 계산으로 구해 보세요.)",
        answer: 30,
        unit: "개",
        hints: ["정삼각형 20개의 변은 모두 몇 개인가요?", "모서리 하나에는 면이 두 개씩 만나요. 그래서 변을 두 번씩 센 셈이에요."],
        explain: "정삼각형 20개의 변은 $20 \\times 3 = 60$개예요. 모서리 하나에서 두 면이 만나니 변을 두 번씩 센 셈이라, 모서리는 $60 \\div 2 = 30$개예요.",
      },
    },
  ],

  outro: [
    {
      scene: "shop",
      actors: [{ who: "doyun", mood: "surprised" }, { who: "minseo" }],
      prop: { anim: "M1FigTriangleSolid", params: { n: 5 } },
      lines: [
        { who: "doyun", text: "10장을 붙여 보니 위아래 꼭짓점엔 5장, 옆 꼭짓점엔 4장이 모이네. 안 되겠다." },
      ],
    },
    {
      scene: "shop",
      actors: [{ who: "harin", mood: "happy" }, { who: "junho", mood: "happy", pose: "cheer" }],
      prop: { item: "dice", count: 5, label: "딱 다섯 가지" },
      lines: [
        { who: "harin", text: "모인 각의 합이 $360^\\circ$보다 작은 조합이 다섯 가지뿐이라서 그랬구나!" },
        { who: "junho", text: "여섯\u00a0번째는 없으니까, 이 다섯 개면 다 모은 거네." },
      ],
    },
  ],
  summary: {
    picture: { anim: "M1RegularCornerGaps" },
    tex: "\\begin{gathered} (\\text{한 꼭짓점에 모인 각의 합}) \\\\ < 360^\\circ \\end{gathered}",
    line: "한 꼭짓점에 모인 각의 합이 $360^\\circ$보다 작은 조합은 다섯 가지뿐이에요.",
  },
};

export default lesson;
