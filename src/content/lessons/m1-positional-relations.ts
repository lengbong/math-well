/**
 * 위치 관계(중1 기본 도형).
 * 위젯: LineRaySegment(점과 직선), ParallelTransversal(평면의 두 직선), CuboidRelations(공간의 직선·평면)
 * 한 가지 그림을 끝까지 쓴다: 공간 = 직육면체 상자, 꼬인 위치 = 고가도로와 그 아래 도로.
 * 평면(종이 한 장) 위에서는 '만나거나 평행', 공간(상자)에서는 셋째 경우 '꼬인 위치'가 생긴다.
 */
import type { Lesson } from "@/content/types";
import type { CuboidRelationsState } from "@/widgets/CuboidRelations";
import type { ParallelTransversalState } from "@/widgets/ParallelTransversal";

const cube = (s: unknown): CuboidRelationsState | null => (s && typeof s === "object" && "skewOfRef" in s ? (s as CuboidRelationsState) : null);
const two = (s: unknown): ParallelTransversalState | null => (s && typeof s === "object" && "coincide" in s ? (s as ParallelTransversalState) : null);

const lesson: Lesson = {
  conceptId: "m1-positional-relations",

  hook: {
    title: "고가도로와 그 아래 도로",
    comic: [
      {
        scene: "street",
        narration: "고가도로 아래에서",
        actors: [{ who: "doyun", mood: "neutral", pose: "point" }, { who: "harin", mood: "happy" }],
        prop: { item: "car" },
        lines: [
          { who: "doyun", text: "위의 고가도로랑 이\u00a0아래 도로는 비스듬히 엇갈려\u00a0지나가." },
          { who: "harin", text: "아무리 길게 뻗어도 안\u00a0만나겠네. 그럼 둘은 평행 아니야?" },
        ],
      },
      {
        scene: "street",
        actors: [{ who: "minseo", mood: "worried", pose: "think" }, { who: "pago", mood: "happy" }],
        lines: [
          { who: "minseo", text: "그런데 두 도로는 방향이 다른걸. 나란하지 않잖아." },
          { who: "pago", text: "만나지도\u00a0않고 나란하지도\u00a0않은 두\u00a0도로는 어떤\u00a0관계일까요?" },
        ],
      },
    ],
    md: "아래 상자의 모서리 AB와 CG를 고가도로와 그 아래 도로라고 생각해 보세요. 상자를 돌려 보며 두 모서리가 만나는지, 평행한지 살펴보세요.",
    widget: { widget: "CuboidRelations", params: { mode: "edges", ref: "AB" } },
  },

  steps: [
    {
      id: "point-and-line",
      title: "점과 직선, 점과 평면",
      blocks: [
        {
          type: "widget",
          widget: "LineRaySegment",
          params: { A: [-3, -1], B: [1, 1], shape: "line", showP: true, P: [3, -1], lock: ["shape"] },
          caption: "점 P를 끌어 직선 AB 위에 올려 보세요. 직선 위의 점은 어떤 규칙으로 늘어서 있나요?",
        },
        {
          type: "text",
          md: `점 P는 직선 위에 **올라가 있거나**, **올라가 있지 않거나** 둘 중 하나예요. 올라가 있지 않은 것을 '직선 밖에 있다'고도 해요.

점과 평면(책상 면처럼 끝없이 펼쳐진 판)도 똑같아요. 점이 **평면 위에 있거나**, **평면 위에 있지 않거나** 둘 중 하나예요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "한 직선 위에 있지 않은 세 점 A, B, C가 있어요. 이 중 두 점을 지나는 직선은 모두 몇 개일까요?",
            choices: ["1개", "2개", "3개", "6개"],
            answer: 2,
            hints: ["두 점을 지나는 직선은 하나뿐이에요.", "두 점을 고르는 방법은 AB, BC, CA예요."],
            explain: "두 점을 지나는 직선은 하나로 정해져요. 세 점 중 두 점을 고르는 방법은 AB, BC, CA의 3가지이고, 세 점이 한 직선 위에 있지 않으니 세 직선은 모두 달라요. 그래서 3개예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "점과 직선(또는 평면)의 위치 관계: **위에 있다** / **위에 있지 않다**",
        },
      ],
    },
    {
      id: "two-lines-plane",
      title: "평면에서 두 직선",
      blocks: [
        {
          type: "widget",
          widget: "ParallelTransversal",
          params: { transversal: false, l: 0, m: 20 },
          caption: "직선 m을 조금씩 돌려 l과 나란하게 만들어 보세요. 교점은 어디로 가나요? 두 직선을 완전히 겹칠 수도 있나요?",
        },
        {
          type: "text",
          md: `종이 한 장(평면) 위의 두 직선 l, m은 이 셋 중 하나예요.

- **한 점에서 만난다**: 교점이 하나 생겨요.
- **평행하다**: 아무리 늘여도 만나지 않아요. 기찻길의 두 레일처럼요. 기호 $l \\parallel m$
- **일치한다**: 완전히 겹쳐서 한 직선이 돼요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "같은 평면 위에 있는 서로 다른 두 직선이 만나지 않아요. 두 직선의 위치 관계는 무엇일까요?",
            choices: ["한 점에서 만나요", "평행해요", "꼬인 위치에 있어요", "알 수 없어요"],
            answer: 1,
            hints: ["평면 위의 두 직선이 가질 수 있는 관계는 세 가지뿐이에요."],
            explain: "한 평면 위의 서로 다른 두 직선은 한 점에서 만나거나 평행해요. 만나지 않으니 평행해요. 꼬인 위치는 평면에서는 생기지 않아요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "평면에서 두 직선: **한 점에서 만난다** · **일치한다** · **평행하다**($l \\parallel m$)",
        },
      ],
    },
    {
      id: "skew-lines",
      title: "공간에서 두 직선: 꼬인 위치",
      blocks: [
        {
          type: "widget",
          widget: "CuboidRelations",
          params: { mode: "edges", ref: "AB" },
          caption: "다른 모서리를 하나씩 눌러 AB와 비교해 보세요. '모든 관계 색칠하기'를 켜면 한눈에 보여요. 상자를 돌려 꼬인 위치를 확인해 보세요.",
        },
        {
          type: "anim",
          anim: "M1SkewSheetTurn",
          caption: "종이 한 장을 대 보며 AB와 CD, AB와 CG를 견줘 봐요. 어느 쌍이 한 종이 위에 함께 눕나요?",
        },
        {
          type: "check",
          key: "skew-lines.see",
          question: {
            kind: "choice",
            prompt: "그림의 상자에서 모서리 AD와 FG도 만나지 않아요. 이 둘에도 종이 한 장을 대 보세요. 두 모서리는 어떤 관계일까요?",
            choices: [
              "한 종이 위에 함께 놓여서 평행해요",
              "상자의 같은 면에 있지 않아서 꼬인 위치에 있어요",
              "종이 한 장에 함께 놓을 수 없어서 꼬인 위치에 있어요",
              "길게 늘이면 한 점에서 만나요",
            ],
            answer: 0,
            hints: ["두 모서리는 방향이 같나요, 다른가요?", "종이를 상자의 면에만 댈 필요는 없어요. 상자 속을 비스듬히 가르는 종이에 AD와 FG가 함께 놓이는지 떠올려 보세요."],
            explain: "네 점 A, D, G, F를 지나도록 상자를 비스듬히 가르는 종이 위에 AD와 FG가 함께 놓여요. 한 평면 위에 있으면서 만나지 않으니 평행해요. 상자의 같은 면에 있지 않아도 평행할 수 있어요.",
          },
        },
        {
          type: "text",
          md: `모서리 AB와 CG처럼, 상자에서는 **만나지도 않고 평행하지도 않은** 두 직선이 있어요. 고가도로와 그 아래를 비스듬히 지나는 도로처럼 서로 다른 높이에서 엇갈려 지나가요. 이런 두 직선은 **꼬인 위치**에 있다고 해요. 꼬인 위치의 두 직선은 종이 한 장(한 평면) 위에 함께 놓을 수 없어요.

그래서 공간에서 두 직선은 **한 점에서 만난다**, **평행하다**, **일치한다**, **꼬인 위치에 있다**의 넷 중 하나예요.`,
        },
        {
          type: "check",
          // 움직이는 그림이 앞에 들어가 자리가 하나 밀렸다. 기록 키는 옛 자리 그대로
          key: "skew-lines.2",
          question: {
            kind: "numeric",
            prompt: "직육면체 ABCD-EFGH에서 모서리 AB와 **꼬인 위치**에 있는 모서리는 모두 몇 개일까요?",
            answer: 4,
            unit: "개",
            hints: ["AB와 만나는 모서리, 평행한 모서리를 먼저 찾아요.", "12개의 모서리에서 AB 자신, 만나는 것, 평행한 것을 빼 보세요."],
            explain: "AB와 만나는 모서리는 AD, AE, BC, BF로 4개, 평행한 모서리는 CD, EF, GH로 3개예요. $12 - 1 - 4 - 3 = 4$이므로 꼬인 위치의 모서리는 CG, DH, EH, FG의 4개예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "'만나지 않는다'와 '평행하다'는 같은 말이 아니에요. 공간에서 만나지 않는 두 직선은 **평행하거나 꼬인 위치**예요. 한 평면 위에 놓을 수 있으면 평행, 없으면 꼬인 위치예요.",
        },
      ],
    },
    {
      id: "line-and-plane",
      title: "직선과 평면",
      blocks: [
        {
          type: "widget",
          widget: "CuboidRelations",
          params: { mode: "face", ref: "none" },
          caption: "면을 하나 고른 뒤 모서리를 눌러 보세요. 면에 누운 모서리, 면과 만나지 않는 모서리, 면에 서 있는 모서리는 각각 몇 개인가요?",
        },
        {
          type: "text",
          md: `상자의 한 면을 평면 P, 모서리를 직선 l이라 생각해 보세요. l과 P는 셋 중 하나예요.

- **포함된다**: 모서리가 그 면 위에 누워 있어요.
- **한 점에서 만난다**: 모서리가 면을 뚫듯이 한 점에서 만나요.
- **평행하다**: 모서리가 마주 보는 면에 있어서 면과 만나지 않아요. 기호 $l \\parallel P$

한 점에서 만나는 것 중에서, 상자의 기둥처럼 면에 **똑바로 서 있는** 경우를 **수직**이라 하고 $l \\perp P$로 써요. 정확히는 l이 만나는 점 H를 지나는 평면 P 위의 모든 직선과 수직일 때예요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "직육면체 ABCD-EFGH에서 면 ABCD와 **평행한** 모서리는 모두 몇 개일까요?",
            answer: 4,
            unit: "개",
            hints: ["면 ABCD와 마주 보는 면을 생각해 보세요."],
            explain: "면 ABCD와 평행한 모서리는 마주 보는 면 EFGH의 네 모서리 EF, FG, GH, HE예요. 면 ABCD에 포함된 모서리 4개, 면 ABCD와 수직으로 만나는 모서리(AE, BF, CG, DH) 4개와 합하면 12개가 돼요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "직선과 평면: **포함된다** · **한 점에서 만난다** · **평행하다**($l \\parallel P$). 한 점에서 만나는 경우 중 특별히 $l \\perp P$일 때 그 교점이 수선의 발이에요.",
        },
      ],
    },
    {
      id: "two-planes",
      title: "두 평면",
      blocks: [
        {
          type: "widget",
          widget: "CuboidRelations",
          params: { mode: "face", ref: "ABFE", reveal: true },
          caption: "다른 면을 눌러 면 ABFE와 비교해 보세요. 두 면이 만나는 곳은 점일까요, 선일까요?",
        },
        {
          type: "text",
          md: `상자의 두 면은 이웃해서 **한 모서리(교선)에서 만나거나**, 마주 보고 있어서 **평행하거나** 둘 중 하나였어요. 공간의 두 평면도 마찬가지로 **한 직선에서 만나거나**, **평행하거나**($P \\parallel Q$), 완전히 겹쳐 **일치하거나** 셋 중 하나예요.

책을 펼쳐 보세요. 두 쪽이 만나는 곳은 점이 아니라 책등의 **선**이에요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "직육면체 ABCD-EFGH에서 면 ABCD와 **만나는** 면은 모두 몇 개일까요?",
            answer: 4,
            unit: "개",
            hints: ["직육면체의 면은 6개예요. 면 ABCD 자신과 평행한 면을 빼 보세요."],
            explain: "면 ABCD와 평행한 면은 EFGH 하나뿐이에요. 나머지 면 ABFE, BFGC, CGHD, AEHD의 4개가 면 ABCD와 한 모서리(교선)에서 만나요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "두 평면: **한 직선(교선)에서 만난다** · **평행하다**($P \\parallel Q$) · **일치한다**. 두 평면은 한 점에서만 만날 수 없어요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-skew-exists",
      question: "만나지 않으면 평행한 거 아니에요? 꼬인 위치는 왜 따로 있어요?",
      answer: [
        {
          type: "text",
          md: "평면에서는 맞아요. 하지만 공간에서는 두 직선이 서로 다른 높이에서 엇갈려 지나갈 수 있어요. 고가도로와 그 아래 도로처럼요. 평행은 '만나지 않으면서 **같은 평면 위에 있는**' 경우만 말해요.",
        },
        { type: "widget", widget: "CuboidRelations", params: { mode: "edges", ref: "AB", reveal: true }, caption: "보라색 모서리가 AB와 꼬인 위치예요. 상자를 돌려 보세요." },
      ],
      children: [
        {
          id: "why-skew-in-plane",
          question: "평면 위에 그린 그림에서도 꼬인 위치가 생겨요?",
          answer: [
            {
              type: "text",
              md: "아니에요. 한 평면 위의 두 직선은 만나거나, 평행하거나, 일치해요. 꼬인 위치는 **공간에서만** 생겨요. 종이에 그린 직육면체 그림에서 꼬인 위치인 모서리가 엇갈려 보이는 것은 입체를 평면에 옮겨 그렸기 때문이에요.",
            },
          ],
          children: [
            {
              id: "why-drawing-solid",
              question: "입체를 평면에 그리면 왜 그렇게 보여요?",
              answer: [
                {
                  type: "text",
                  md: "앞뒤로 떨어진 것이 종이에서는 겹쳐 보이기 때문이에요. 그래서 겨냥도에서는 보이지 않는 모서리를 점선으로 그려 앞뒤를 구별해요. 직육면체의 겨냥도와 전개도를 떠올려 보세요.",
                },
              ],
              leadsTo: "e6-cuboid-net",
            },
          ],
        },
      ],
    },
    {
      id: "why-three-legs",
      question: "왜 세 발 의자는 흔들리지 않는데 네 발 의자는 흔들릴 때가 있어요?",
      answer: [
        {
          type: "text",
          md: "한 직선 위에 있지 않은 **세 점을 지나는 평면은 오직 하나**예요. 세 발 끝은 늘 한 평면 위에 있으니 바닥에 딱 맞아요. 네 발 끝은 한 평면 위에 있지 않을 수 있어서, 다리 길이가 조금만 달라도 셋만 닿고 흔들려요.",
        },
      ],
      children: [
        {
          id: "why-plane-other-ways",
          question: "평면을 하나로 정하는 다른 방법도 있어요?",
          answer: [
            {
              type: "text",
              md: `세 점이 아니어도 평면이 하나로 정해지는 경우가 있어요.

- 한 직선과 그 직선 밖의 한 점
- 한 점에서 만나는 두 직선
- 평행한 두 직선

모두 '한 직선 위에 있지 않은 세 점'을 고를 수 있는 경우예요.`,
            },
          ],
          children: [
            {
              id: "why-two-points-line",
              question: "직선은 점 두 개로 정해지는데 평면은 왜 세 개예요?",
              answer: [
                {
                  type: "text",
                  md: "두 점을 지나는 직선은 하나지만, 그 직선을 품은 평면은 책장을 넘기듯 직선을 축으로 빙글 돌면서 무수히 많아요. 그 직선 밖의 점 하나를 더 정해 주면 돌던 평면이 한 자리에 멈춰요.",
                },
              ],
              leadsTo: "m1-points-lines-angles",
            },
          ],
        },
      ],
    },
    {
      id: "why-pillar-perp",
      question: "기둥이 바닥에 수직인지는 어떻게 확인해요?",
      answer: [
        {
          type: "text",
          md: "기둥이 바닥과 만나는 점을 지나는 바닥 위의 직선과 기둥이 모두 수직이면 $l \\perp P$예요. 실제로는 바닥 위의 **서로 다른 두 방향**에서 직각자를 대 보는 방법을 써요. 두 방향만 확인해도 충분한 까닭은 고등학교에서 자세히 배워요.",
        },
      ],
      children: [
        {
          id: "why-one-direction",
          question: "한 방향만 확인하면 안 돼요?",
          answer: [
            {
              type: "text",
              md: "안 돼요. 기둥이 옆으로 기울어 있어도, 기운 방향과 직각인 방향에서 보면 직각처럼 보일 수 있어요. 직육면체에서 면 ABCD를 바닥이라 하면, 모서리 AB와 수직인 모서리에는 바닥에 똑바로 서 있는 AE도 있지만, 바닥 위에 누워 있는 AD도 있어요. 한 방향만 보면 서 있는 것과 누운 것을 구별할 수 없어요.",
            },
          ],
        },
        {
          id: "why-point-plane-distance",
          question: "점과 평면 사이의 거리는 어떻게 재요?",
          answer: [
            {
              type: "text",
              md: "점과 직선 사이의 거리처럼, 점에서 평면에 수직으로 내린 선분의 길이로 재요. 그 선분이 평면과 만나는 점이 **수선의 발**이에요. 직육면체에서 꼭짓점 A와 면 EFGH 사이의 거리는 모서리 AE의 길이예요.",
            },
          ],
          leadsTo: "m1-points-lines-angles",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "not-plane-relation",
      title: "평면에서는 없는 것",
      level: 1,
      question: {
        kind: "choice",
        prompt: "**한 평면 위**에 있는 두 직선의 위치 관계가 될 수 **없는** 것은 무엇일까요?",
        choices: ["한 점에서 만난다", "평행하다", "일치한다", "꼬인 위치에 있다"],
        answer: 3,
        hints: ["꼬인 위치의 두 직선은 한 평면 위에 놓을 수 있을까요?"],
        explain: "꼬인 위치는 만나지도 평행하지도 않은 경우로, 두 직선을 한 평면 위에 놓을 수 없을 때만 생겨요. 한 평면 위의 두 직선에는 꼬인 위치가 없어요.",
      },
    },
    {
      id: "parallel-to-ae",
      title: "AE와 나란한 모서리",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "직육면체 ABCD-EFGH에서 모서리 AE와 평행한 모서리는 몇 개일까요?",
        figure: {
          anim: "M1FigNamedSolid",
          params: { solid: "cuboid", edge: "AE" },
          alt: "직육면체의 겨냥도예요. 윗면의 꼭짓점은 앞 왼쪽부터 둘레를 따라 A, B, C, D이고, 그 바로 아래에 E, F, G, H가 차례로 있어요. 앞 왼쪽에 있는 모서리 AE가 굵은 초록 선으로 표시돼 있고, 뒤에 가려진 모서리는 점선이에요.",
        },
        answer: 3,
        unit: "개",
        hints: ["AE는 세로로 선 모서리예요. 같은 방향의 모서리를 찾아보세요."],
        explain: "AE와 평행한 모서리는 BF, CG, DH의 3개예요.",
      },
    },
    {
      id: "find-all-skew",
      title: "꼬인 모서리 모두 찾기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "모서리 **AB와 꼬인 위치**에 있는 모서리를 **모두**, 그리고 그것만 눌러 고르세요. 이번에는 관계를 알려 주지 않아요. 상자를 돌려 가며 스스로 판단해 보세요.",
        widget: "CuboidRelations",
        params: { mode: "edges", ref: "AB", tell: false, yaw: 20, lock: ["ref", "reveal"] },
        goal: (s) => {
          const c = cube(s);
          if (!c) return false;
          const a = [...c.marked].sort().join(","), b = [...c.skewOfRef].sort().join(",");
          return a === b && a.length > 0;
        },
        hints: ["AB와 꼭짓점을 함께 쓰는 모서리는 만나요. 그것부터 빼요.", "AB와 같은 방향인 모서리도 빼요. 남는 것이 꼬인 위치예요. 다시 누르면 고른 것이 취소돼요."],
        explain: "AB와 만나는 AD, AE, BC, BF와 평행한 CD, EF, GH를 빼면 CG, DH, EH, FG의 4개가 남아요. 이 네 모서리는 AB와 만나지도 않고 평행하지도 않아요.",
      },
    },
    {
      id: "make-coincide",
      title: "두 직선을 하나로",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "직선 m을 돌리고 옮겨서 직선 l과 **일치**하게 만들어 보세요.",
        widget: "ParallelTransversal",
        params: { transversal: false, l: 0, m: 25 },
        goal: (s) => !!two(s)?.coincide,
        hints: ["먼저 m을 돌려 l과 평행하게 만들어요.", "그다음 m의 가운데 점을 l 위로 옮겨요."],
        explain: "기울어진 정도가 같아 평행해진 뒤 m이 l 위의 한 점을 지나면 두 직선은 완전히 겹쳐요. 평행하면서 한 점을 함께 지나면 일치해요.",
      },
    },
    {
      id: "prism-skew",
      title: "삼각기둥의 꼬인 위치",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "삼각기둥 ABC-DEF(점 D, E, F는 각각 A, B, C 바로 아래)에서 모서리 AB와 꼬인 위치에 있는 모서리는 몇 개일까요?",
        figure: {
          anim: "M1FigNamedSolid",
          params: { solid: "prism", edge: "AB" },
          alt: "세워 놓은 삼각기둥의 겨냥도예요. 윗면은 삼각형 ABC로 A가 앞 왼쪽, B가 앞 오른쪽, C가 뒤쪽이에요. A, B, C의 바로 아래에 D, E, F가 차례로 있어요. 윗면 앞쪽의 모서리 AB가 굵은 초록 선으로 표시돼 있고, 뒤에 가려진 모서리는 점선이에요.",
        },
        answer: 3,
        unit: "개",
        hints: ["삼각기둥의 모서리는 9개예요.", "AB와 만나는 모서리와 평행한 모서리를 빼 보세요."],
        explain: "AB와 만나는 모서리는 BC, CA, AD, BE로 4개, 평행한 모서리는 DE로 1개예요. $9 - 1 - 4 - 1 = 3$이므로 꼬인 위치의 모서리는 EF, FD, CF의 3개예요.",
      },
    },
    {
      id: "space-statements",
      title: "공간에서 참인 것",
      level: 3,
      question: {
        kind: "choice",
        prompt: "공간에서 서로 다른 세 직선 l, m, n과 평면 P에 대하여 **항상 옳은** 것은 무엇일까요?",
        choices: ["$l \\perp n$, $m \\perp n$이면 $l \\parallel m$", "$l \\parallel P$, $m \\parallel P$이면 $l \\parallel m$", "$l \\parallel n$, $m \\parallel n$이면 $l \\parallel m$", "l과 m이 만나지 않으면 $l \\parallel m$"],
        answer: 2,
        hints: ["직육면체의 모서리로 반례를 찾아보세요.", "모서리 AE에 수직인 모서리 AB와 AD는 평행한가요? 면 EFGH에 평행한 AB와 BC는요?"],
        explain: "직육면체에서 AB와 AD는 모두 AE에 수직이지만 서로 만나요. AB와 BC는 모두 면 EFGH에 평행하지만 서로 만나요. 만나지 않는 두 직선은 꼬인 위치일 수도 있어요. 남은 하나, **한 직선에 평행한 두 직선은 서로 평행하다**는 언제나 옳아요. 예를 들어 BF와 DH는 모두 AE에 평행하고, 서로도 평행해요.",
      },
    },
  ],

  outro: [
    {
      scene: "street",
      actors: [{ who: "harin", mood: "surprised", pose: "point" }, { who: "doyun", mood: "happy" }],
      lines: [
        { who: "harin", text: "안\u00a0만난다고 다 평행은 아니구나. 종이 한\u00a0장에 같이 놓을 수가 없어!" },
        { who: "doyun", text: "그럼 고가도로랑 이\u00a0도로는 꼬인\u00a0위치네." },
      ],
    },
    {
      scene: "street",
      actors: [{ who: "pago", mood: "happy", pose: "point" }, { who: "minseo", mood: "happy" }],
      lines: [{ who: "pago", text: "만나지 않는 두\u00a0직선이 한\u00a0평면에 놓이면 평행, 못\u00a0놓이면 꼬인\u00a0위치예요." }],
    },
  ],
  summary: {
    picture: { anim: "M1SkewSheetTurn" },
    line: "만나지 않는 두 직선이 한 평면에 놓이면 평행, 아니면 꼬인 위치예요.",
  },
};

export default lesson;
