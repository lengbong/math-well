/**
 * 평행선의 성질(중1 기본 도형).
 * 위젯: ParallelTransversal(동위각·엇각), M1FigSlideAngle(각 미끄러뜨리기), PolygonAngleWalk(삼각형 내각의 합)
 * 한 가지 그림을 끝까지 쓴다: 평행 = "방향이 같아서 미끄러뜨리면 포개지는 두 직선".
 * 직선 l을 n을 따라 아래로 미끄러뜨리면 각도 그대로 따라 내려와 m의 각(동위각)에 포개진다.
 * 동위각은 'F 모양', 엇각은 'Z 모양'으로 찾는다.
 *
 * ParallelTransversal의 각 이름: 위 교점에서 a(왼쪽 위) b(오른쪽 위) c(왼쪽 아래) d(오른쪽 아래),
 * 아래 교점에서 e f g h(같은 순서). 동위각 a–e, b–f, c–g, d–h, 엇각 c–f, d–e.
 */
import type { Lesson } from "@/content/types";
import type { ParallelTransversalState } from "@/widgets/ParallelTransversal";

const pt = (s: unknown): ParallelTransversalState | null => (s && typeof s === "object" && "parallel" in s ? (s as ParallelTransversalState) : null);

const lesson: Lesson = {
  conceptId: "m1-parallel-lines",

  hook: {
    title: "선반 두 개를 나란히",
    comic: [
      {
        scene: "workshop",
        narration: "선반 달기",
        actors: [{ who: "worker", name: "목수", mood: "happy", pose: "point" }, { who: "doyun", mood: "neutral" }],
        prop: { item: "ruler" },
        lines: [
          { who: "worker", text: "선반이 길어도 끝까지 잴\u00a0필요 없어. 비스듬한 막대를\u00a0대고 각\u00a0두\u00a0개만 견주면 돼." },
          { who: "doyun", text: "막대랑 두 선반이 만나는 곳마다 각이 생기네요." },
        ],
      },
      {
        scene: "workshop",
        actors: [{ who: "junho", mood: "proud", pose: "cheer" }, { who: "minseo", mood: "thinking" }],
        lines: [
          { who: "junho", text: "그럼 위에서 하나, 아래에서 하나, 아무\u00a0각이나 재서 같으면 평행이죠!" },
          { who: "minseo", text: "각이 여덟 개나 생기는데, 아무거나 괜찮을까?" },
        ],
      },
      {
        scene: "workshop",
        actors: [{ who: "worker", name: "목수", mood: "neutral", pose: "think" }, { who: "junho", mood: "thinking" }],
        lines: [{ who: "worker", text: "나도 아무\u00a0각이나 재지는 않지. 여덟\u00a0각 가운데 어떤\u00a0둘을 견줘야 할까?" }],
      },
    ],
    md: "아래에서 직선 l, m이 두 선반이고 직선 n이 막대예요. 각을 눌러 보고, 직선 m을 돌려 보세요.",
    widget: { widget: "ParallelTransversal", params: { l: 0, m: 15, n: 65, lock: ["l"] } },
  },

  steps: [
    {
      id: "corresponding-alternate",
      title: "동위각과 엇각",
      blocks: [
        {
          type: "widget",
          widget: "ParallelTransversal",
          params: { l: 0, m: 15, n: 65 },
          caption: "각을 하나씩 눌러 보세요. 고른 각(주황)의 동위각(초록)과 엇각(청록)은 어디에 있나요? 엇각이 없는 각도 있나요?",
        },
        {
          type: "text",
          md: `세 직선이 만나 각이 **8개** 생겼어요. 이 각들에 짝 이름을 붙여 볼게요.

- **동위각**: 두 교점에서 **같은 위치**에 있는 두 각이에요. 둘 다 '오른쪽 위'인 $\\angle b$와 $\\angle f$처럼요. 직선 n과 함께 보면 알파벳 **F 모양** 안에 들어 있어요.
- **엇각**: 두 직선 l, m **사이**에서 n을 사이에 두고 **엇갈린 위치**에 있는 두 각이에요. $\\angle d$와 $\\angle e$처럼 **Z 모양**(또는 거꾸로 된 Z)의 두 구석에 있어요.

위젯에서 각을 고르면 고른 각은 주황, 그 동위각은 초록, 엇각은 청록으로 보여요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "위 그림에서 $\\angle d$(위 교점의 오른쪽 아래 각)의 **엇각**은 무엇일까요?",
            choices: ["$\\angle h$", "$\\angle e$", "$\\angle f$", "$\\angle b$"],
            answer: 1,
            hints: ["엇각은 두 직선 l, m **사이**에 있어요.", "$\\angle d$는 n의 오른쪽에 있어요. 엇갈린 위치이니 아래 교점에서 n의 왼쪽 위를 보세요."],
            explain: "$\\angle d$는 l의 아래, n의 오른쪽에 있어요. 엇갈린 자리는 m의 위, n의 왼쪽인 $\\angle e$예요. $\\angle h$는 같은 위치이니 동위각이에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "동위각과 엇각은 **위치**로 붙인 이름이에요. 두 직선이 평행하지 않아도 동위각과 엇각은 있지만, 그때는 크기가 서로 달라요.",
        },
      ],
    },
    {
      id: "parallel-property",
      title: "평행하면 같아요",
      blocks: [
        {
          type: "widget",
          widget: "M1FigSlideAngle",
          params: { l: 0, m: 0, n: 65, lock: ["m"] },
          caption: "l과 m은 평행해요. 주황 점선 직선(l의 복사본)을 직선 n을 따라 아래로 끝까지 끌어 보세요. 주황 각은 내려가면서 바뀌나요? 아래에 닿으면 어떻게 되나요?",
        },
        {
          type: "text",
          md: `점선 직선은 **방향을 바꾸지 않고** 미끄러지기만 해요. 그래서 n과 이루는 주황 각 $\\angle b$도 크기가 그대로 따라 내려와요.

평행한 두 직선은 방향이 같아요. 그래서 끝까지 내려오면 점선이 m에 딱 포개지고, 주황 각 $\\angle b$가 청록 각 $\\angle f$에 그대로 겹쳐요. 같은 위치의 두 각, 곧 **동위각**이 같아요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$l \\parallel m$이고 $\\angle b = 70°$예요. $\\angle e$(아래 교점의 왼쪽 위 각)의 크기는 몇 도일까요?",
            answer: 110,
            unit: "°",
            hints: ["$\\angle e$의 동위각은 $\\angle a$예요.", "$\\angle a$와 $\\angle b$는 합쳐서 평각이에요."],
            explain: "$\\angle a = 180° - 70° = 110°$이고, $\\angle e$는 $\\angle a$의 동위각이에요. $l \\parallel m$이니 $\\angle e = \\angle a = 110°$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "평행선의 성질",
          md: "평행한 두 직선이 다른 한 직선과 만날 때 **동위각의 크기는 같고**, **엇각의 크기도 같아요.** (엇각이 같은 까닭은 4단계에서 볼게요.)",
        },
        {
          type: "widget",
          widget: "ParallelTransversal",
          params: { l: 0, m: 0, n: 60, select: "b", showValues: true, lock: ["l", "m"] },
          caption: "이번엔 n을 마음대로 돌려 보세요. 각의 크기는 바뀌어도, 동위각끼리·엇각끼리는 언제나 같나요?",
        },
      ],
    },
    {
      id: "parallel-test",
      title: "같으면 평행해요",
      blocks: [
        {
          type: "widget",
          widget: "ParallelTransversal",
          params: { l: 0, m: 25, n: 70, select: "b", show: "corresponding", lock: ["l", "n"] },
          caption: "직선 l과 n은 고정이에요. m을 돌려서 ∠f를 ∠b와 같게 만들어 보세요. 같아지는 순간, l과 m은 어떻게 되나요?",
        },
        {
          type: "text",
          md: `방금 m을 돌리다 보면 $\\angle f$가 $\\angle b$와 **같아지는 순간이 딱 한 번** 있었어요. 바로 그때 m이 l과 같은 방향, 곧 평행해졌어요.

미끄러뜨리기로 보면 당연해요. $\\angle b$를 n을 따라 내려 보냈을 때 $\\angle f$와 딱 겹친다면, 내려온 l과 m은 같은 방향이니 한 직선으로 포개지거든요. 그래서 거꾸로도 성립해요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "두 직선 l, m이 다른 한 직선과 만나서 생긴 **엇각의 크기가 같아요.** 두 직선 l, m은 어떤 관계일까요?",
            choices: ["반드시 평행해요", "반드시 한 점에서 만나요", "수직이에요", "알 수 없어요"],
            answer: 0,
            hints: ["엇각이 같으면 동위각은 어떻게 될까요? 맞꼭지각을 떠올려 보세요."],
            explain: "엇각이 같으면 맞꼭지각을 거쳐 동위각도 같아져요. 동위각이 같아지는 것은 두 직선이 평행할 때뿐이에요. 그래서 l, m은 평행해요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "두 직선이 평행할 조건",
          md: "서로 다른 두 직선이 다른 한 직선과 만날 때 **동위각의 크기가 같거나, 엇각의 크기가 같으면** 두 직선은 평행해요. 목수는 바로 이것으로 선반이 평행한지 확인해요.",
        },
      ],
    },
    {
      id: "why-alternate",
      title: "엇각이 같은 까닭",
      blocks: [
        {
          type: "widget",
          widget: "ParallelTransversal",
          params: { l: 10, m: 10, n: 75, select: "c", lock: ["l", "m"] },
          caption: "∠c를 골라 보세요. 동위각 ∠g, 엇각 ∠f가 함께 보여요. 마주 보는 ∠b는 ∠c와 크기가 어떤가요?",
        },
        {
          type: "anim",
          anim: "M1AlternateAnglesBridge",
          caption: "$\\angle c$를 반 바퀴 돌리고, 다시 $n$을 따라 미끄러뜨려 봐요. 어느 각에 차례로 포개지나요?",
        },
        {
          type: "check",
          key: "why-alternate.see",
          question: {
            kind: "choice",
            prompt: "이번에는 다른 엇각 $\\angle d$(위 교점의 오른쪽 아래)와 $\\angle e$(아래 교점의 왼쪽 위)를 같은 방법으로 견줘요. $\\angle d$를 꼭짓점을 중심으로 반 바퀴 돌리면 어느 각에 포개질까요?",
            choices: ["$\\angle a$ (위 교점의 왼쪽 위)", "$\\angle b$ (위 교점의 오른쪽 위)", "$\\angle c$ (위 교점의 왼쪽 아래)", "$\\angle h$ (아래 교점의 오른쪽 아래)"],
            answer: 0,
            hints: ["그림에서 왼쪽 아래에 있던 $\\angle c$는 반 바퀴 돌아 어느 쪽으로 갔나요?", "반 바퀴 돌면 꼭짓점을 사이에 두고 마주 보는 자리로 가요."],
            explain: "오른쪽 아래에 있던 $\\angle d$는 반 바퀴 돌아 마주 보는 왼쪽 위, $\\angle a$에 포개져요. 여기서 $n$을 따라 미끄러뜨리면 같은 위치인 $\\angle e$에 닿아요. 그래서 엇각 $\\angle d$와 $\\angle e$도 같아요.",
          },
        },
        {
          type: "text",
          md: `어느 엇각으로 해도 길은 같아요. 그림의 $\\angle c$와 $\\angle f$로 정리해 볼게요. $\\angle c$에서 $\\angle f$로 바로 가는 대신 **징검다리**를 하나 거쳐 볼게요.

- $\\angle c$와 $\\angle b$는 마주 보는 **맞꼭지각**이라 같아요.
- $\\angle b$와 $\\angle f$는 평행선의 **동위각**이라 같아요.`,
        },
        { type: "math", tex: "\\begin{gathered} \\angle c = \\angle b\\ (\\text{맞꼭지각}),\\quad \\angle b = \\angle f\\ (\\text{동위각}) \\\\ \\Longrightarrow\\quad \\angle c = \\angle f\\ (\\text{엇각}) \\end{gathered}" },
        {
          type: "check",
          // 움직이는 그림이 앞에 들어가 자리가 하나 밀렸다. 기록 키는 옛 자리 그대로
          key: "why-alternate.3",
          question: {
            kind: "choice",
            prompt: "$l \\parallel m$일 때 $\\angle c = \\angle f$임을 보이는 데 쓰인 두 가지 사실은 무엇일까요?",
            choices: ["맞꼭지각과 동위각", "평각과 직각", "두 점 사이의 거리와 중점", "수선과 수선의 발"],
            answer: 0,
            hints: ["위의 식을 다시 읽어 보세요."],
            explain: "$\\angle c$와 $\\angle b$는 맞꼭지각이라 같고, $\\angle b$와 $\\angle f$는 평행선의 동위각이라 같아요. 그래서 엇각 $\\angle c$와 $\\angle f$가 같아요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "엇각이 같다는 성질은 새로 외울 것이 아니라 **동위각 + 맞꼭지각**에서 저절로 나와요.",
        },
      ],
    },
    {
      id: "triangle-sum",
      title: "삼각형의 세 내각의 합",
      blocks: [
        {
          type: "widget",
          widget: "PolygonAngleWalk",
          params: { mode: "interior", n: 3, lock: ["n"] },
          caption: "'A를 지나고 BC에 평행한 직선'을 켜고, 꼭짓점을 끌어 모양을 바꿔 보세요. A에 모인 세 각은 늘 무엇을 이루나요?",
        },
        {
          type: "text",
          md: `꼭짓점 A를 지나고 변 BC에 **평행한 직선**을 그었더니, B의 각과 C의 각이 A로 옮겨 왔어요. 평행선의 엇각은 같으니까요.

- B의 각은 Z 모양을 따라 A의 왼쪽으로 옮겨 와요(엇각).
- C의 각은 거꾸로 된 Z 모양을 따라 A의 오른쪽으로 옮겨 와요(엇각).

그러면 A에 세 각이 나란히 모여 한 직선, 곧 **평각**을 채워요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "삼각형 ABC에서 $\\angle A = 50°$, $\\angle B = 65°$일 때 $\\angle C$는 몇 도일까요?",
            answer: 65,
            unit: "°",
            hints: ["세 내각의 합은 180°예요."],
            explain: "$\\angle C = 180° - (50° + 65°) = 65°$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "A에 모인 $\\angle B$의 엇각, $\\angle A$, $\\angle C$의 엇각은 한 직선 위에서 평각을 이뤄요. 그래서 $\\angle A + \\angle B + \\angle C = 180°$예요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-corresponding-equal",
      question: "평행하면 왜 동위각이 같아요?",
      answer: [
        {
          type: "text",
          md: "직선 l을 직선 n을 따라 아래로 쭉 미끄러뜨린다고 생각해 보세요. l은 방향을 바꾸지 않고 내려오다가 m에 딱 포개져요. 평행하니까요. 그때 l과 n이 만든 각도 그대로 내려와 m과 n이 만든 각에 포개지니, 동위각은 같아요.",
        },
        { type: "widget", widget: "M1FigSlideAngle", params: { l: 10, m: 10, n: 70, t: 0.4, lock: ["m"] }, caption: "점선 직선을 끝까지 내려 보세요." },
      ],
      children: [
        {
          id: "why-what-is-parallel",
          question: "평행하다는 게 정확히 무슨 뜻이었죠?",
          answer: [
            {
              type: "text",
              md: "한 평면 위의 두 직선이 아무리 늘여도 **만나지 않을 때** 평행하다고 해요. 그래서 평행한 두 직선은 기울어진 방향이 같아요. 방향이 조금이라도 다르면 언젠가는 만나거든요.",
            },
          ],
          leadsTo: "m1-positional-relations",
        },
        {
          id: "why-non-parallel-diff",
          question: "평행하지 않으면 동위각은 얼마나 달라요?",
          answer: [
            {
              type: "text",
              md: "두 직선의 방향이 어긋난 만큼 달라요. 위젯에서 m을 5°씩 돌리면 $\\angle f$도 5°씩 바뀌고, $\\angle b$는 그대로예요. 점선 직선을 내려 보내면 m과 어긋난 각이 그대로 보여요. 어긋남이 0이 되는 순간이 바로 평행할 때예요.",
            },
            { type: "widget", widget: "M1FigSlideAngle", params: { l: 0, m: 20, n: 70, t: 1 }, caption: "m을 한 칸씩 돌리며 ∠f와 어긋난 각을 보세요." },
          ],
        },
      ],
    },
    {
      id: "why-converse",
      question: "동위각이 같으면 왜 꼭 평행해요?",
      answer: [
        {
          type: "text",
          md: "l과 n을 고정하고 m만 돌리면 $\\angle f$는 계속 커지거나 작아져요. 그러다 $\\angle b$와 같아지는 순간은 **딱 한 번**이고, 그때가 m이 l과 같은 방향, 곧 평행한 때예요. 그래서 동위각이 같다는 것만으로 평행하다고 말할 수 있어요.",
        },
      ],
      children: [
        {
          id: "why-alt-via-vertical",
          question: "엇각이 같아도 평행인 건 왜예요?",
          answer: [
            {
              type: "text",
              md: "엇각 $\\angle c$와 $\\angle f$가 같다고 해 봐요. $\\angle c$의 맞꼭지각이 $\\angle b$이니 $\\angle b = \\angle c = \\angle f$, 곧 동위각이 같아져요. 동위각이 같으니 평행해요. 맞꼭지각이 다리를 놓아 줘요.",
            },
          ],
          leadsTo: "m1-points-lines-angles",
        },
      ],
    },
    {
      id: "why-triangle-always",
      question: "정말 모든 삼각형의 내각의 합이 180°예요?",
      answer: [
        {
          type: "text",
          md: "네, 평면 위의 삼각형이라면 모두 그래요. A를 지나 BC에 평행한 직선을 긋는 방법은 삼각형의 모양과 상관없이 늘 쓸 수 있고, 엇각과 평각이라는 이유도 그대로예요. 그래서 재 보지 않아도 '모든' 삼각형에 대해 말할 수 있어요.",
        },
      ],
      children: [
        {
          id: "why-globe",
          question: "지구본 위에 큰 삼각형을 그리면요?",
          answer: [
            {
              type: "text",
              md: "재미있는 질문이에요. 공처럼 둥근 면 위에서는 '직선'에 해당하는 선이 평면과 달라서, 평행선의 성질이 그대로 성립하지 않아요. 그래서 둥근 면 위의 삼각형은 내각의 합이 180°보다 커요. 이 레슨의 180°는 **평면 위의 삼각형** 이야기예요.",
            },
          ],
        },
        {
          id: "why-straight-angle-again",
          question: "세 각이 모여 평각이 되면 왜 180°예요?",
          answer: [
            {
              type: "text",
              md: "평각은 한 직선 위에서 반 바퀴 돈 각이고, 그 크기를 180°로 정했어요. A에 모인 세 각이 빈틈없이 한 직선을 채우니 합이 180°예요.",
            },
          ],
          leadsTo: "m1-points-lines-angles",
        },
      ],
    },
    {
      id: "why-use-parallel",
      question: "평행선의 성질은 어디에 써요?",
      answer: [
        {
          type: "text",
          md: `생각보다 많은 곳에 써요.

- **목수와 건축**: 선반이나 창틀이 평행한지, 끝까지 재지 않고 가로지르는 막대와 각 하나로 확인해요.
- **주차선·철길 긋기**: 같은 각으로 비스듬히 선을 여러 개 그으면 모두 평행해요.
- **도형의 성질 밝히기**: 삼각형의 세 각의 합이 180°인 까닭도, 다음에 배울 다각형의 각의 합도 모두 평행선의 엇각에서 출발해요.`,
        },
      ],
      children: [
        {
          id: "why-polygon-next",
          question: "다각형의 각의 합이랑은 어떻게 이어져요?",
          answer: [
            {
              type: "text",
              md: "사각형은 대각선 하나로 삼각형 2개, 오각형은 삼각형 3개로 나눌 수 있어요. 삼각형 하나의 각의 합이 180°라는 것만 알면 사각형은 $180° \\times 2 = 360°$처럼 구할 수 있어요. 그 출발점이 이 레슨의 평행선이에요.",
            },
          ],
        },
      ],
    },
  ],

  challenges: [
    {
      id: "alt-angle-value",
      title: "엇각 찾기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$l \\parallel m$이에요. 직선 n이 l, m과 만나서 생긴 엇각 중 하나가 125°일 때, 그 엇각과 짝을 이루는 다른 엇각의 크기는 몇 도일까요?",
        figure: {
          anim: "M1FigTransversal",
          params: { n: 55, marks: { d: "125^\\circ", e: "?" } },
          alt: "위쪽 직선 엘과 아래쪽 직선 엠이 나란히 가로로 놓여 있고, 직선 엔이 두 직선을 비스듬히 가로질러요. 위 교점의 오른쪽 아래 각에 125도라고 적혀 있고, 아래 교점의 왼쪽 위 각에 물음표가 표시돼 있어요.",
        },
        answer: 125,
        unit: "°",
        hints: ["평행선에서 엇각의 크기는 어떤가요?"],
        explain: "평행선에서 엇각의 크기는 같으므로 125°예요.",
      },
    },
    {
      id: "name-the-pair",
      title: "이름 붙이기",
      level: 1,
      question: {
        kind: "choice",
        prompt: `두 직선 l(위), m(아래)이 직선 n과 만나요. 위 교점의 네 각을 왼쪽 위부터 $\\angle a$(왼쪽 위), $\\angle b$(오른쪽 위), $\\angle c$(왼쪽 아래), $\\angle d$(오른쪽 아래), 아래 교점도 같은 순서로 $\\angle e, \\angle f, \\angle g, \\angle h$라 해요.
다음 중 **동위각**끼리 짝 지은 것은 무엇일까요?`,
        figure: {
          anim: "M1FigTransversal",
          params: { names: true, n: 65, tilt: 8 },
          alt: "위쪽 직선 엘과 아래쪽 직선 엠을 직선 엔이 비스듬히 가로질러 각이 여덟 개 생겼어요. 위 교점에는 왼쪽 위 a, 오른쪽 위 b, 왼쪽 아래 c, 오른쪽 아래 d, 아래 교점에는 왼쪽 위 e, 오른쪽 위 f, 왼쪽 아래 g, 오른쪽 아래 h라고 적혀 있어요. 두 직선 엘과 엠은 나란하지 않아요.",
        },
        choices: ["$\\angle c$와 $\\angle f$", "$\\angle d$와 $\\angle h$", "$\\angle d$와 $\\angle e$", "$\\angle b$와 $\\angle c$"],
        answer: 1,
        hints: ["동위각은 두 교점에서 **같은 위치**에 있는 각이에요."],
        explain: "$\\angle d$와 $\\angle h$는 둘 다 각 교점의 오른쪽 아래에 있어 동위각이에요. $\\angle c$와 $\\angle f$, $\\angle d$와 $\\angle e$는 엇각, $\\angle b$와 $\\angle c$는 맞꼭지각이에요.",
      },
    },
    {
      id: "make-parallel",
      title: "선반 평행하게 달기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "직선 m을 돌려 l과 평행하게 만들어 보세요. 각을 하나 골라 그 동위각을 보면서 맞추면 쉬워요.",
        widget: "ParallelTransversal",
        params: { l: 15, m: -20, n: 80, lock: ["l", "n"] },
        goal: (s) => !!pt(s)?.parallel,
        hints: ["$\\angle b$를 눌러 고르면 동위각 $\\angle f$가 함께 보여요.", "두 각의 크기가 같아지도록 m을 돌려요."],
        explain: "동위각이 같아지면 두 직선은 평행해요. 이때 m은 l과 같은 방향으로 15°만큼 기울어져 있어요.",
      },
    },
    {
      id: "alt-fifty",
      title: "엇각이 50°인 평행선",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "세 직선을 돌려서 **$l \\parallel m$이면서 엇각 $\\angle c$와 $\\angle f$가 50°**가 되게 만들어 보세요.",
        widget: "ParallelTransversal",
        params: { l: 0, m: 15, n: 65, select: "c", showValues: true },
        goal: (s) => {
          const t = pt(s);
          return !!t && t.parallel && !!t.values && t.values.c === 50 && t.values.f === 50;
        },
        hints: ["먼저 l과 m을 평행하게 만들어요.", "$\\angle c$는 직선 n과 l이 이루는 각이에요. n을 돌려 50°로 맞춰요."],
        explain: "l과 m이 평행하면 엇각 $\\angle c$와 $\\angle f$는 늘 같아요. 그 상태에서 n을 돌려 $\\angle c$를 50°로 맞추면 $\\angle f$도 저절로 50°가 돼요.",
      },
    },
    {
      id: "zigzag",
      title: "꺾인 선의 각",
      level: 3,
      question: {
        kind: "numeric",
        prompt: `평행한 두 직선 l(위), m(아래) 사이에 점 P가 있어요. l 위의 점 A와 m 위의 점 B를 P와 이었더니, P는 선분 AB보다 오른쪽에 있었어요.
선분 AP와 직선 l이 오른쪽에서 이루는 각이 40°, 선분 BP와 직선 m이 오른쪽에서 이루는 각이 35°일 때, $\\angle APB$는 몇 도일까요?`,
        figure: {
          anim: "M1FigParallelZigzag",
          alt: "위쪽에 직선 엘, 아래쪽에 직선 엠이 나란히 가로로 그어져 있어요. 직선 엘 위의 점 A와 직선 엠 위의 점 B에서 오른쪽으로 뻗은 두 선분이 두 직선 사이의 점 P에서 만나, 오른쪽으로 뾰족하게 꺾인 모양이에요. 점 A에서 선분 AP와 직선 엘 사이의 오른쪽 각에 40도, 점 B에서 선분 BP와 직선 엠 사이의 오른쪽 각에 35도라고 적혀 있고, 꺾인 점 P의 각에 물음표가 표시돼 있어요.",
        },
        answer: 75,
        unit: "°",
        hints: ["점 P를 지나고 l에 평행한 직선을 하나 더 그어 보세요.", "새 직선은 m과도 평행해요. 엇각을 두 번 써요."],
        explain: "P를 지나고 l에 평행한 직선을 그으면, 이 직선은 m과도 평행해요. $\\angle APB$는 이 직선 위쪽 부분과 아래쪽 부분으로 나뉘는데, 위쪽은 l과의 엇각이라 40°, 아래쪽은 m과의 엇각이라 35°예요. 따라서 $\\angle APB = 40° + 35° = 75°$예요.",
      },
    },
    {
      id: "ratio-triangle",
      title: "비로 나눈 삼각형",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "삼각형의 세 내각의 크기의 비가 $2 : 3 : 4$예요. 가장 큰 내각의 크기는 몇 도일까요?",
        answer: 80,
        unit: "°",
        hints: ["세 내각의 합은 180°예요.", "180°를 $2 + 3 + 4 = 9$로 나누어 한 묶음의 크기를 구해 보세요."],
        explain: "한 묶음은 $180° \\div 9 = 20°$이므로 세 내각은 40°, 60°, 80°예요. 가장 큰 내각은 $20° \\times 4 = 80°$예요.",
      },
    },
  ],

  outro: [
    {
      scene: "workshop",
      actors: [{ who: "junho", mood: "surprised", pose: "point" }, { who: "worker", name: "목수", mood: "happy" }],
      lines: [
        { who: "junho", text: "위에서 오른쪽\u00a0위를 쟀으면 아래에서도 오른쪽\u00a0위! 짝을 맞춰야 했네요." },
        { who: "worker", text: "그렇지. 그 동위각이 같으면 두\u00a0선반은 평행해." },
      ],
    },
    {
      scene: "workshop",
      actors: [{ who: "minseo", mood: "happy", pose: "point" }, { who: "doyun", mood: "happy" }],
      lines: [
        { who: "minseo", text: "Z\u00a0모양의 엇각을 견줘도\u00a0돼." },
        { who: "doyun", text: "선반이 아무리 길어도 각\u00a0두\u00a0개면 되겠다." },
      ],
    },
  ],
  summary: {
    picture: { anim: "M1AlternateAnglesBridge" },
    line: "평행한 두 직선과 다른 한 직선이 만나면 동위각·엇각이 같고, 같으면 평행해요.",
  },
};

export default lesson;
