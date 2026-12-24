/**
 * 점·선·면과 각(중1 기본 도형).
 * 위젯: CuboidRelations(교점·교선 세기), LineRaySegment, AngleCrossing, PerpendicularFoot
 * 비유: 직선 = 양쪽 끝이 없는 길, 반직선 = 한쪽에서 출발하는 손전등 빛, 선분 = 양 끝이 있는 막대.
 * 각 = 가위 두 날이 벌어진 정도(도입의 가위를 끝까지 쓴다). 각의 크기는 날의 길이와 상관없다.
 */
import type { Lesson } from "@/content/types";
import type { AngleCrossingState } from "@/widgets/AngleCrossing";
import type { LineRaySegmentState } from "@/widgets/LineRaySegment";
import type { PerpendicularFootState } from "@/widgets/PerpendicularFoot";

const cross = (s: unknown): Extract<AngleCrossingState, { mode: "vertical" }> | null =>
  s && typeof s === "object" && (s as AngleCrossingState).mode === "vertical" ? (s as Extract<AngleCrossingState, { mode: "vertical" }>) : null;
const lrs = (s: unknown): LineRaySegmentState | null => (s && typeof s === "object" && "pOn" in s ? (s as LineRaySegmentState) : null);
const foot = (s: unknown): PerpendicularFootState | null => (s && typeof s === "object" && "isFoot" in s ? (s as PerpendicularFootState) : null);

const lesson: Lesson = {
  conceptId: "m1-points-lines-angles",

  hook: {
    title: "가위를 벌리면",
    comic: [
      {
        scene: "classroom",
        narration: "미술 시간",
        actors: [{ who: "minseo", mood: "neutral", pose: "point" }, { who: "doyun", mood: "happy" }],
        prop: { item: "paper" },
        lines: [
          { who: "minseo", text: "가위를 벌리면 날\u00a0사이에도, 손잡이\u00a0사이에도 각이 생기네." },
          { who: "doyun", text: "정말이네! 종이 자를\u00a0땐 날\u00a0쪽만 봤는데." },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "doyun", mood: "thinking", pose: "point" }, { who: "harin", mood: "thinking", pose: "think" }],
        lines: [
          { who: "doyun", text: "날이 손잡이보다 기니까, 날\u00a0쪽\u00a0각이 더 크게 벌어지겠지." },
          { who: "harin", text: "같은 나사를 축으로 같이 도는데, 다를까?" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "minseo", mood: "thinking" }, { who: "doyun", mood: "neutral" }],
        lines: [{ who: "minseo", text: "가위를 활짝 벌리면 날\u00a0쪽\u00a0각과 손잡이\u00a0쪽\u00a0각, 어느\u00a0쪽이 더\u00a0커질까?" }],
      },
    ],
    md: "아래 두 직선을 가위의 두 날이라고 생각하고 끝점을 끌어 돌려 보세요. 각의 크기는 숨겨 두었으니 먼저 눈으로 짐작해 보세요.",
    widget: { widget: "AngleCrossing", params: { mode: "vertical", a: 15, b: 60, showValues: false } },
  },

  steps: [
    {
      id: "point-line-plane",
      title: "점·선·면, 그리고 교점과 교선",
      blocks: [
        {
          type: "widget",
          widget: "CuboidRelations",
          params: { mode: "edges", ref: "none" },
          caption: "빈 곳을 끌어 상자를 돌려 보세요. 판과 판이 만나는 선(모서리)은 몇 개이고, 그 선들이 만나는 점(꼭짓점)은 몇 개일까요?",
        },
        {
          type: "text",
          md: `상자를 돌려 보면 **납작한 판(면)** 6개, 판과 판이 만나는 **모서리(선)** 12개, 모서리끼리 만나는 **꼭짓점(점)** 8개가 보여요. 도형을 이루는 가장 기본은 이 **점, 선, 면**이에요. 점이 움직인 자리는 선이 되고, 선이 움직인 자리는 면이 돼요.

만나서 생긴 것에는 이름이 있어요.
- 선과 선(또는 선과 면)이 만나 생긴 **점** → **교점** (사귈 교, 만난다는 뜻)
- 면과 면이 만나 생긴 **선** → **교선**`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "직육면체에서 교점의 개수와 교선의 개수를 더하면 얼마일까요?",
            answer: 20,
            hints: ["입체도형에서 교점은 꼭짓점, 교선은 모서리예요.", "직육면체의 꼭짓점과 모서리를 각각 세어 보세요."],
            explain: "교점은 꼭짓점이니 8개, 교선은 모서리니 12개예요. 합은 $8 + 12 = 20$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "입체도형에서 **교점 = 꼭짓점**, **교선 = 모서리**예요. 면이 평면이면 교선은 직선이 돼요.",
        },
      ],
    },
    {
      id: "line-ray-segment",
      title: "직선, 반직선, 선분",
      blocks: [
        {
          type: "widget",
          widget: "LineRaySegment",
          params: { A: [-2, 0], B: [2, 1], shape: "ray", compare: "ray" },
          caption: "첫 도형과 둘째 도형을 골라 겹쳐 보세요. 반직선 AB와 반직선 BA는 어디서 출발하나요? 어떤 짝이 완전히 포개어지나요?",
        },
        {
          type: "text",
          md: `세 도형은 **끝이 있느냐 없느냐**로 구별해요.

- **직선 AB**: A와 B를 지나 **양쪽으로 끝없이** 뻗은 길이에요. 기호 $\\overleftrightarrow{AB}$, 화살표가 양쪽에 있어요.
- **반직선 AB**: A에서 **출발**해 B 쪽으로만 끝없이 뻗어요. 손전등 빛처럼 시작점이 있고 한쪽으로만 가요. 기호 $\\overrightarrow{AB}$
- **선분 AB**: A에서 B까지, **양 끝이 있는** 막대예요. 기호 $\\overline{AB}$

서로 다른 두 점을 지나는 직선은 오직 하나예요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "다음 중 **서로 다른** 도형끼리 짝 지은 것은 무엇일까요?",
            choices: ["$\\overleftrightarrow{AB}$와 $\\overleftrightarrow{BA}$", "$\\overline{AB}$와 $\\overline{BA}$", "$\\overrightarrow{AB}$와 $\\overrightarrow{BA}$", "모두 같은 도형이에요"],
            answer: 2,
            hints: ["위젯에서 반직선 AB와 반직선 BA를 겹쳐 보세요.", "반직선은 어디에서 시작해 어느 쪽으로 뻗나요?"],
            explain: "반직선 AB는 A에서 시작해 B 쪽으로, 반직선 BA는 B에서 시작해 A 쪽으로 뻗어요. 시작점도 방향도 달라서 다른 도형이에요. 직선과 선분은 두 점의 순서를 바꿔도 같아요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "$\\overrightarrow{AB} \\ne \\overrightarrow{BA}$예요. 반직선은 **앞에 쓴 점이 시작점**이고, 뒤에 쓴 점 쪽으로 뻗어요.",
        },
        {
          type: "widget",
          widget: "LineRaySegment",
          params: { A: [-3, -1], B: [0, 0], shape: "segment", showP: true, P: [2, 2] },
          caption: "점 P를 끌어 직선 AB 위에는 있지만 선분 AB 위에는 없는 자리를 찾아보세요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "선분 AB는 반직선 AB에 포함되고, 반직선 AB는 직선 AB에 포함돼요. 직선 위의 점이라고 모두 선분 위의 점은 아니에요.",
        },
      ],
    },
    {
      id: "distance-midpoint",
      title: "두 점 사이의 거리와 중점",
      blocks: [
        {
          type: "widget",
          widget: "LineRaySegment",
          params: { A: [-4, -1], B: [2, -1], shape: "segment", measure: true, lock: ["shape"] },
          caption: "A와 B를 옮기며 길이를 재고, 중점 M을 켜 보세요. M은 늘 어디에 있나요? AM과 MB의 길이를 비교해 보세요.",
        },
        {
          type: "text",
          md: `A에서 B로 가는 길은 구불구불하게 얼마든지 그을 수 있지만, **가장 짧은 길은 곧은 선분 AB**예요. 그래서 선분 AB의 길이를 **두 점 A, B 사이의 거리**라고 해요. 기호 $\\overline{AB}$는 선분의 길이를 나타낼 때도 써요.

방금 본 점 M처럼 선분 AB를 **똑같이 둘로 나누는 점**, 곧 $\\overline{AM} = \\overline{MB}$인 점을 선분 AB의 **중점**이라고 해요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$\\overline{AB} = 10\\text{ cm}$이고 점 M은 선분 AB의 중점, 점 N은 선분 AM의 중점이에요. $\\overline{NB}$의 길이는 몇 cm일까요?",
            figure: {
              anim: "M1FigMidpoints",
              alt: "가로로 놓인 선분 AB 위에 왼쪽부터 A, N, M, B가 차례로 있어요. 선분 AB의 길이에 10 cm라고 적혀 있고, 점 M은 선분 AB의 한가운데, 점 N은 선분 AM의 한가운데에 있어요. N에서 B까지의 길이에 물음표가 표시돼 있어요.",
            },
            answer: 7.5,
            unit: "cm",
            hints: ["먼저 $\\overline{AM}$을 구해요.", "$\\overline{AN} = \\frac{1}{2}\\overline{AM}$이고, $\\overline{NB} = \\overline{AB} - \\overline{AN}$이에요."],
            explain: "$\\overline{AM} = \\frac{1}{2} \\times 10 = 5$, $\\overline{AN} = \\frac{1}{2} \\times 5 = 2.5$예요. 따라서 $\\overline{NB} = 10 - 2.5 = 7.5\\,(\\text{cm})$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "점 M이 선분 AB의 중점이면 $\\overline{AM} = \\overline{MB} = \\frac{1}{2}\\overline{AB}$예요.",
        },
      ],
    },
    {
      id: "angles",
      title: "각과 각의 크기",
      blocks: [
        {
          type: "widget",
          widget: "AngleCrossing",
          params: { mode: "angle", a: 50 },
          caption: "점 B를 돌려 가위를 벌리듯 예각, 직각, 둔각, 평각을 차례로 만들어 보세요.",
        },
        {
          type: "text",
          md: `한 점 O에서 출발하는 두 반직선 OA, OB가 만든 도형을 **각 AOB**라 하고 $\\angle AOB$로 나타내요. 꼭짓점 O를 가운데에 써요.

각의 크기는 가위의 두 날처럼 **두 반직선이 벌어진 정도**예요. 날이 길든 짧든 벌어진 정도가 같으면 각의 크기도 같아요.

- 쫙 펴서 한 직선이 되면 **평각**(180°), 그 절반은 **직각**(90°)
- 직각보다 덜 벌어지면 **예각**(0°보다 크고 90°보다 작은 각)
- 직각보다 더 벌어지면 **둔각**(90°보다 크고 180°보다 작은 각)`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "다음 각 중 **둔각**은 무엇일까요?",
            choices: ["$45°$", "$90°$", "$135°$", "$180°$"],
            answer: 2,
            hints: ["둔각은 직각보다 크고 평각보다 작은 각이에요."],
            explain: "$90° < 135° < 180°$이므로 135°가 둔각이에요. 45°는 예각, 90°는 직각, 180°는 평각이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "**예각** $(0° < x < 90°)$, **직각** $(90°)$, **둔각** $(90° < x < 180°)$, **평각** $(180°)$",
        },
      ],
    },
    {
      id: "vertical-angles",
      title: "맞꼭지각은 늘 같아요",
      blocks: [
        {
          type: "widget",
          widget: "AngleCrossing",
          params: { mode: "vertical", a: 20, b: 75 },
          caption: "두 직선을 이리저리 돌려 보세요. 같은 색 두 각(마주 보는 각)은 언제나 같나요? 이웃한 초록 각과 주황 각을 더하면요?",
        },
        {
          type: "text",
          md: `가위의 두 날처럼 두 직선이 한 점에서 만나면 각이 **네 개** 생겨요. 이 네 각을 **교각**이라 하고, 그중 **서로 마주 보는** 두 각을 **맞꼭지각**이라고 해요. 위젯에서 초록 $\\angle a$와 $\\angle c$, 주황 $\\angle b$와 $\\angle d$가 맞꼭지각이에요.

가위를 벌리면 날 쪽 각과 손잡이 쪽 각이 **똑같이** 커지죠? 마주 보는 두 각은 언제나 같이 움직여요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "두 직선이 만나서 생긴 각 중 $\\angle a = 38°$예요. $\\angle a$의 맞꼭지각 $\\angle c$와, $\\angle a$ 옆의 $\\angle b$를 더하면 몇 도일까요?",
            answer: 180,
            unit: "°",
            hints: ["$\\angle c$는 $\\angle a$와 크기가 같아요.", "$\\angle a$와 $\\angle b$는 합쳐서 평각을 이뤄요."],
            explain: "$\\angle c = \\angle a = 38°$이고 $\\angle b = 180° - 38° = 142°$예요. 그래서 $\\angle c + \\angle b = 38° + 142° = 180°$예요. 사실 $\\angle b$와 $\\angle c$도 합쳐서 평각을 이루니 계산하지 않아도 180°예요.",
          },
        },
        {
          type: "anim",
          anim: "M1VerticalAnglesScissors",
          caption: "$\\angle a$와 $\\angle c$를 각각 $\\angle b$와 합쳐 보는 모습을 보세요. 가위를 더 벌리면 두 각은 어떻게 되나요?",
        },
        {
          type: "check",
          key: "vertical-angles.see",
          question: {
            kind: "numeric",
            prompt: "그림의 가위를 조금 더 벌렸더니, 마주 보는 $\\angle a$와 $\\angle c$를 **더한** 값이 100°가 됐어요. 이때 $\\angle b$는 몇 도일까요?",
            answer: 130,
            unit: "°",
            hints: ["$\\angle a$와 $\\angle c$는 크기가 같아요. 하나는 몇 도일까요?", "$\\angle a$와 $\\angle b$를 합치면 직선 하나, 평각이 돼요."],
            explain: "$\\angle a = \\angle c$이니 $\\angle a = 100° \\div 2 = 50°$예요. $\\angle a$와 $\\angle b$는 합쳐서 평각이므로 $\\angle b = 180° - 50° = 130°$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "맞꼭지각의 성질",
          md: `$\\angle a + \\angle b = 180°$(평각), $\\angle b + \\angle c = 180°$(평각)이니까 $\\angle a = 180° - \\angle b = \\angle c$예요.
직선을 어떻게 돌려도 이 이유는 그대로라서 **맞꼭지각의 크기는 언제나 같아요.**`,
        },
      ],
    },
    {
      id: "perpendicular",
      title: "수직과 수선, 가장 짧은 길",
      blocks: [
        {
          type: "widget",
          widget: "PerpendicularFoot",
          params: { P: [1, 2.5], q: -3.5 },
          caption: "점 Q를 직선 위에서 움직이며 PQ가 가장 짧아지는 곳을 찾아보세요. 그때 PQ와 직선이 이루는 각은 몇 도인가요?",
        },
        {
          type: "text",
          md: `PQ가 가장 짧아지는 순간, PQ와 직선이 이루는 각은 **90°**였어요. 이 모습에 이름을 붙여요.

- 두 직선이 만나서 생긴 각이 직각이면, 두 직선은 서로 **수직**(또는 **직교한다**)이라 하고 $\\overleftrightarrow{AB} \\perp \\overleftrightarrow{CD}$로 써요. 한 직선은 다른 직선의 **수선**이에요.
- 점 P에서 직선 l에 수선을 그어 만나는 점 H를 **수선의 발**이라고 해요.
- 선분 AB의 중점을 지나면서 AB에 수직인 직선은 선분 AB의 **수직이등분선**이에요(수직 + 둘로 똑같이 나누기).`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "점 P와 직선 l 사이의 거리는 무엇의 길이일까요?",
            choices: ["P에서 l 위의 아무 점까지 그은 선분", "P에서 l에 내린 수선 PH (H는 수선의 발)", "P를 지나고 l에 평행한 직선", "P에서 l까지 그은 가장 긴 선분"],
            answer: 1,
            hints: ["위젯에서 PQ가 가장 짧았던 순간을 떠올려 보세요."],
            explain: "P에서 l 위의 점까지 그은 선분 중 가장 짧은 것은 수선 PH예요. 그래서 **점 P와 직선 l 사이의 거리**는 선분 PH의 길이로 정해요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "점 P와 직선 l 사이의 거리 = 점 P에서 l에 내린 **수선의 발 H까지의 거리** $\\overline{PH}$",
        },
        {
          type: "callout",
          tone: "story",
          title: "가장 빨리 닿는 길",
          md: "운동장 끝 선까지 가장 빨리 뛰어가려면 선과 직각이 되는 방향으로 달려요. 비스듬히 달리면 언제나 더 멀어요. 횡단보도가 길과 수직으로 그어진 것도 건너는 거리를 가장 짧게 하려는 거예요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-vertical-equal",
      question: "왜 맞꼭지각은 언제나 같아요?",
      answer: [
        {
          type: "text",
          md: "맞꼭지각 $\\angle a$와 $\\angle c$는 둘 다 같은 각 $\\angle b$와 합쳐서 평각(180°)이 돼요. 180°에서 똑같은 $\\angle b$를 뺀 것이니 $\\angle a = \\angle c$일 수밖에 없어요. 직선을 아무리 돌려도 '평각을 이룬다'는 사실은 변하지 않아요.",
        },
        { type: "widget", widget: "AngleCrossing", params: { mode: "vertical", a: 30, b: 100 }, caption: "∠a와 ∠b를 더해 보고, ∠b와 ∠c를 더해 보세요." },
      ],
      children: [
        {
          id: "why-straight-180",
          question: "평각은 왜 180°예요?",
          answer: [
            {
              type: "text",
              md: "한 점을 중심으로 한 바퀴 도는 각을 360°로 정했기 때문이에요. 평각은 반 바퀴라서 $360° \\div 2 = 180°$, 직각은 그 절반인 90°예요. 180°라는 수는 자연에서 저절로 나온 게 아니라 **약속**이에요.",
            },
          ],
          children: [
            {
              id: "why-360",
              question: "한 바퀴는 왜 하필 360°예요?",
              answer: [
                {
                  type: "text",
                  md: "360은 2, 3, 4, 5, 6, 8, 9, 10, 12 등 약수가 아주 많아서 한 바퀴를 여러 가지로 똑같이 나누기 좋아요. 반 바퀴는 180°, 3등분은 120°, 4등분은 90°처럼 모두 자연수로 떨어져요.",
                },
                {
                  type: "callout",
                  tone: "history",
                  md: "한 바퀴를 360으로 나누는 방법은 아주 오래전 메소포타미아(바빌로니아)의 천문학에서 이어져 왔다고 알려져 있어요. 그들은 60을 한 묶음으로 세는 60진법을 썼어요.",
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: "why-ray-order",
      question: "왜 직선 AB와 직선 BA는 같은데 반직선은 순서가 중요해요?",
      answer: [
        {
          type: "text",
          md: "직선은 양쪽으로 끝없이 뻗으니 어느 점을 먼저 부르든 같은 선이에요. 선분도 두 끝점이 같으면 같은 선분이에요. 그런데 반직선은 **시작점과 방향**이 있어요. 반직선 AB는 A에서 출발하고, 반직선 BA는 B에서 출발해 반대쪽으로 뻗어요.",
        },
      ],
      children: [
        {
          id: "why-ray-same-start",
          question: "시작점만 같으면 같은 반직선이에요?",
          answer: [
            {
              type: "text",
              md: "아니에요. 시작점과 뻗는 방향이 **둘 다** 같아야 해요. 직선 위에 A, B, C가 차례로 있으면 $\\overrightarrow{AB}$와 $\\overrightarrow{AC}$는 시작점이 A이고 방향도 같아서 같은 반직선이에요. 하지만 $\\overrightarrow{BA}$와 $\\overrightarrow{BC}$는 시작점은 같아도 방향이 반대라서 달라요.",
            },
          ],
        },
        {
          id: "why-line-unique",
          question: "두 점을 지나는 직선이 정말 하나뿐이에요?",
          answer: [
            {
              type: "text",
              md: "네. 종이에 점 두 개를 찍고 자를 대 보세요. 두 점을 모두 지나게 자를 놓는 방법은 한 가지뿐이에요. 반면 한 점만 지나는 직선은 그 점을 중심으로 돌리면 무수히 많아요. 그래서 직선을 정할 때는 두 점이 필요해요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-dot-size",
      question: "점은 크기가 없다면서 왜 종이에 찍으면 보여요?",
      answer: [
        {
          type: "text",
          md: "종이에 찍은 점은 '여기에 점이 있다'는 표시예요. 수학의 점은 **위치만 있고 크기는 없어요.** 같은 이유로 수학의 선은 길이만 있고 굵기가 없고, 면은 넓이만 있고 두께가 없어요. 우리는 그것을 보이게 하려고 굵기를 빌려 그릴 뿐이에요.",
        },
      ],
      children: [
        {
          id: "why-solid-points",
          question: "상자의 꼭짓점이나 모서리도 점과 선이에요?",
          answer: [
            {
              type: "text",
              md: "네. 입체도형의 꼭짓점은 모서리끼리 만난 교점이고, 모서리는 면끼리 만난 교선이에요. 각기둥의 면, 모서리, 꼭짓점의 수를 세었던 것이 바로 면, 교선, 교점을 센 거예요.",
            },
          ],
          leadsTo: "e6-prism",
        },
      ],
    },
    {
      id: "why-perp-shortest",
      question: "왜 수선이 가장 짧은 길이에요?",
      answer: [
        {
          type: "text",
          md: "P를 중심으로 반지름이 $\\overline{PH}$인 원을 그려 보세요. 이 원은 직선 l에 H 한 점에서만 닿고, 직선의 나머지 점은 모두 **원 밖**에 있어요. 원 밖의 점은 중심 P에서 반지름보다 멀어요. 그래서 H가 아닌 어떤 점 Q를 잡아도 $\\overline{PQ} > \\overline{PH}$예요.",
        },
        { type: "widget", widget: "PerpendicularFoot", params: { P: [0, 2], q: 2.5, showFoot: true }, caption: "Q를 H에서 멀리 보낼수록 PQ가 어떻게 되나요?" },
      ],
      children: [
        {
          id: "why-circle-same",
          question: "원 위의 점은 왜 중심에서 거리가 같아요?",
          answer: [
            {
              type: "text",
              md: "원이 바로 그렇게 생긴 도형이기 때문이에요. 한 점(중심)에서 같은 거리에 있는 점들을 모두 모은 것이 원이고, 그 거리가 반지름이에요. 컴퍼스로 원을 그릴 때 벌린 폭을 바꾸지 않는 것도 이 때문이에요.",
            },
          ],
          leadsTo: "e6-circumference",
        },
      ],
    },
    {
      id: "why-learn-names",
      question: "점·선·각에 왜 이렇게 꼼꼼히 이름을 붙여요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "설계도, 지도, 건물 도면은 모두 점·선·각으로 그려요. '이 벽은 저 벽과 **수직**', '이 길은 저 점까지 **선분**으로'처럼 말이 정확해야 다른 사람이 똑같이 만들 수 있어요. 이름과 기호는 수학자끼리, 그리고 만드는 사람끼리 오해 없이 말하기 위한 약속이에요. 이 레슨의 말들은 앞으로 배울 평행선, 작도, 합동에서 계속 쓰여요.",
        },
      ],
      children: [
        {
          id: "why-angle-use",
          question: "각의 크기는 실제로 어디에서 재요?",
          answer: [
            {
              type: "text",
              md: "경사로의 기울어진 정도, 시곗바늘이 벌어진 정도, 축구공을 차는 방향처럼 '얼마나 벌어졌나'를 말할 때 각을 써요. 시계의 긴바늘은 1분에 $360° \\div 60 = 6°$씩 돌아요.",
            },
          ],
        },
      ],
    },
  ],

  challenges: [
    {
      id: "prism-count",
      title: "삼각기둥의 교점과 교선",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "삼각기둥에서 교점의 개수를 $a$, 교선의 개수를 $b$라 할 때 $a + b$의 값을 구하세요.",
        answer: 15,
        hints: ["교점은 꼭짓점, 교선은 모서리예요.", "삼각기둥은 위아래에 삼각형 판 2개, 옆에 네모 판 3개예요. 위 삼각형의 꼭짓점 3개, 아래 3개를 세고, 모서리는 위 3개·아래 3개·옆으로 선 3개를 세어 보세요."],
        explain: "삼각기둥의 꼭짓점은 $3 \\times 2 = 6$개, 모서리는 $3 \\times 3 = 9$개예요. 따라서 $a + b = 6 + 9 = 15$예요.",
      },
    },
    {
      id: "neighbor-angle",
      title: "이웃한 각",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "두 직선이 한 점에서 만나 생긴 네 각 중 하나가 52°예요. 이 각과 **이웃한** 각의 크기는 몇 도일까요?",
        figure: {
          anim: "M1FigCrossAngles",
          params: { given: 52 },
          alt: "두 직선이 한 점에서 비스듬히 엇갈려 만나 각이 네 개 생겼어요. 오른쪽에 있는 각에 52도라고 적혀 있고, 바로 옆에 붙은 위쪽 각에 물음표가 표시돼 있어요.",
        },
        answer: 128,
        unit: "°",
        hints: ["이웃한 두 각은 합쳐서 어떤 각이 되나요?"],
        explain: "이웃한 두 각은 한 직선 위에서 평각을 이루어요. $180° - 52° = 128°$예요.",
      },
    },
    {
      id: "double-angle",
      title: "두 배가 되는 각",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "두 직선을 돌려서 $\\angle b$가 $\\angle a$의 **두 배**가 되게 만들어 보세요.",
        widget: "AngleCrossing",
        params: { mode: "vertical", a: 20, b: 75 },
        goal: (s) => {
          const c = cross(s);
          return !!c && c.b === 2 * c.a;
        },
        hints: ["$\\angle a + \\angle b = 180°$예요.", "180°를 1 : 2로 나누면 $\\angle a$는 얼마일까요?"],
        explain: "$\\angle a + \\angle b = 180°$이고 $\\angle b = 2\\angle a$이니 $3\\angle a = 180°$, $\\angle a = 60°$, $\\angle b = 120°$예요. 이때 맞꼭지각인 $\\angle c = 60°$, $\\angle d = 120°$도 저절로 정해져요.",
      },
    },
    {
      id: "ray-not-segment",
      title: "반직선 위, 선분 밖",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "점 P를 옮겨서 **반직선 AB 위에는 있지만 선분 AB 위에는 없게** 만들어 보세요.",
        widget: "LineRaySegment",
        params: { A: [-4, -2], B: [-1, -1], shape: "ray", showP: true, P: [1, 2], lock: ["A", "B"] },
        goal: (s) => {
          const t = lrs(s);
          return !!t && !!t.pOn && t.pOn.rayAB && !t.pOn.segment;
        },
        hints: ["반직선 AB는 A에서 시작해 B를 지나 계속 뻗어요.", "B를 지나 더 나아간 쪽에서, 직선 AB 위에 놓인 격자점을 찾아보세요. A에서 B로 갈 때 오른쪽으로 3칸, 위로 1칸 가요."],
        explain: "A에서 B로 가는 방향(오른쪽 3칸, 위 1칸)으로 B를 지나 한 번 더 가면 $(2, 0)$, 또 가면 $(5, 1)$이에요. 이 점들은 반직선 AB 위에 있지만 B를 지나쳤으므로 선분 AB 위에는 없어요.",
      },
    },
    {
      id: "find-foot",
      title: "가장 짧은 다리",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "강가(직선 l)의 어느 곳에 다리를 놓아야 마을 P에서 강까지 가는 길이 가장 짧을까요? 점 Q를 그곳으로 옮겨 보세요.",
        widget: "PerpendicularFoot",
        params: { P: [-1.5, 2.5], q: 3, tilt: -10, lock: ["P"] },
        goal: (s) => !!foot(s)?.isFoot,
        hints: ["Q를 움직이며 'PQ와 l이 이루는 작은 각'을 보세요.", "가장 짧을 때 PQ와 l은 수직이에요."],
        explain: "P에서 직선 l에 내린 수선의 발이 가장 가까운 곳이에요. 그때 $\\overline{PQ} \\perp l$이고, $\\overline{PQ}$의 길이가 점 P와 직선 l 사이의 거리예요.",
      },
    },
    {
      id: "three-angles",
      title: "세 각의 합",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "두 직선이 한 점에서 만나 네 각이 생겼어요. 그중 세 각의 크기의 합이 250°일 때, 네 각 중 **가장 작은 각**의 크기는 몇 도일까요?",
        answer: 70,
        unit: "°",
        hints: ["네 각을 모두 더하면 몇 도일까요?", "빠진 한 각을 먼저 구하고, 그 각과 이웃한 각을 생각해 보세요."],
        explain: "네 각의 합은 $180° + 180° = 360°$이므로 빠진 한 각은 $360° - 250° = 110°$예요. 이웃한 각은 $180° - 110° = 70°$이고, 맞꼭지각끼리 같으니 네 각은 $110°, 70°, 110°, 70°$예요. 가장 작은 각은 70°예요.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [{ who: "doyun", mood: "surprised" }, { who: "harin", mood: "happy", pose: "point" }],
      prop: { item: "paper", label: "$\\angle a = \\angle c$" },
      lines: [
        { who: "doyun", text: "날이 길면 끝\u00a0사이만 멀어지지, 각이 더 커지는 건 아니네." },
        { who: "harin", text: "두 각 다 $180^\\circ$에서 같은\u00a0각을\u00a0뺀\u00a0거라서 그래!" },
      ],
    },
    {
      scene: "classroom",
      actors: [{ who: "junho", mood: "happy" }, { who: "minseo", mood: "proud" }],
      lines: [
        { who: "junho", text: "젓가락 두 개를 엇갈려 벌려도 똑같아!" },
        { who: "minseo", text: "응, 맞꼭지각은 얼마나 벌려도 크기가 늘 같아." },
      ],
    },
  ],
  summary: {
    picture: { anim: "M1VerticalAnglesScissors" },
    tex: "\\angle a = 180° - \\angle b = \\angle c",
    line: "두 직선이 만나 생긴 맞꼭지각은 크기가 언제나 같아요.",
  },
};

export default lesson;
