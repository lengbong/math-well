/**
 * 삼각형의 외심과 내심(중2 삼각형과 사각형의 성질).
 * 위젯: TriangleCenterFinder(세 꼭짓점·세 변에서 같은 거리인 점을 찾고, 삼각형 모양에 따라 그 점이 어디로 가는지 본다)
 */
import type { Lesson } from "@/content/types";
import type { TriangleCenterFinderState } from "@/widgets/TriangleCenterFinder";

const tc = (s: unknown): TriangleCenterFinderState | null => (s && typeof s === "object" && "atCenter" in s ? (s as TriangleCenterFinderState) : null);

const lesson: Lesson = {
  conceptId: "m2-circumcenter-incenter",

  hook: {
    title: "세 마을에서 똑같이 가까운 학교",
    comic: [
      {
        scene: "outdoors",
        actors: [{ who: "harin", mood: "happy", pose: "point" }, { who: "minseo", mood: "neutral" }],
        prop: { item: "map", label: "세 마을" },
        lines: [
          { who: "harin", text: "세 마을 A, B, C가 함께 쓸 학교를 짓는대." },
          { who: "minseo", text: "어느 마을에서 가도 거리가 같아야 공평하겠다." },
        ],
      },
      {
        scene: "outdoors",
        actors: [{ who: "doyun", mood: "happy" }, { who: "minseo", mood: "worried" }],
        lines: [
          { who: "doyun", text: "친구 만날 때도 중간에서 보잖아. A와 B 한가운데가 딱이야." },
          { who: "minseo", text: "그럼 C 마을 아이들만 훨씬 멀리 걸어야 해." },
        ],
      },
      {
        scene: "outdoors",
        actors: [{ who: "doyun", mood: "surprised" }, { who: "harin", mood: "thinking", pose: "think" }],
        lines: [
          { who: "doyun", text: "아, C 마을도 있었지. 자리를 다시 찾아야겠네." },
          { who: "harin", text: "그런데 세 마을에서 모두 같은 거리인 곳이 있기는 할까?" },
        ],
      },
    ],
    md: `점 P가 학교 자리예요. P를 끌어 세 마을까지의 거리 $\\overline{PA}$, $\\overline{PB}$, $\\overline{PC}$가 모두 같아지는 곳을 찾아보세요.`,
    widget: { widget: "TriangleCenterFinder", params: { mode: "circum", find: true, lock: ["A", "B", "C", "lines"] } },
  },

  steps: [
    {
      id: "circumcenter",
      title: "외심: 세 꼭짓점에서 같은 거리",
      blocks: [
        {
          type: "text",
          md: `두 점 A, B에서 같은 거리에 있는 점은 모두 **선분 AB의 수직이등분선** 위에 있어요. 그러니 세 꼭짓점에서 같은 거리인 점은 변 AB의 수직이등분선 위에도, 변 BC의 수직이등분선 위에도 있어야 해요.

아래에서 '세 변의 수직이등분선 보기'를 켜고, 세 직선이 어떻게 만나는지 본 다음 P를 그곳으로 옮겨 보세요.`,
        },
        {
          type: "widget",
          widget: "TriangleCenterFinder",
          params: { mode: "circum", find: true, A: [1, 3], B: [-3, -1], C: [3, -1], P: [-2, 2] },
          caption: "세 수직이등분선은 몇 개의 점에서 만나나요? 꼭짓점을 옮겨도 그런가요?",
        },
        { type: "anim", anim: "M2CircumcenterCircles", caption: "수직이등분선 위의 점을 중심으로 원을 그리면 어느 꼭짓점을 지나는지 보세요." },
        {
          type: "check",
          key: "circumcenter.see",
          question: {
            kind: "choice",
            prompt: "그림의 마지막 장면에서 점 O를 **변 AB의 수직이등분선을 따라** 조금 옮겨요. 옮긴 점을 중심으로 꼭짓점 A를 지나는 원을 그리면, 이 원은 어느 꼭짓점을 지날까요?",
            choices: ["A만 지나요", "A와 C를 지나요", "A와 B를 지나요", "A, B, C를 모두 지나요"],
            answer: 2,
            hints: ["변 AB의 수직이등분선 위의 점에서는 어느 두 꼭짓점까지의 거리가 같나요?", "옮긴 점이 변 BC의 수직이등분선 위에도 남아 있는지 보세요."],
            explain: "옮긴 점은 아직 변 AB의 수직이등분선 위에 있어서 A와 B까지의 거리가 같아요. 하지만 변 BC의 수직이등분선에서는 벗어났으니 C까지의 거리는 달라요. 그래서 원은 A와 B만 지나요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "외심과 외접원",
          md: "삼각형의 **세 변의 수직이등분선은 한 점에서 만나요.** 이 점 O가 **외심**이고, 외심에서 세 꼭짓점까지의 거리는 같아요. 그래서 O를 중심으로 세 꼭짓점을 모두 지나는 원을 그릴 수 있어요. 이 원이 **외접원**이에요.",
        },
        {
          type: "check",
          key: "circumcenter.2",
          question: {
            kind: "numeric",
            prompt: "점 O가 $\\triangle ABC$의 외심이고 $\\overline{OA} = 5\\text{ cm}$예요. $\\overline{OB} + \\overline{OC}$는 몇 cm일까요?",
            answer: 10,
            unit: "cm",
            hints: ["외심에서 세 꼭짓점까지의 거리는 어떤 관계인가요?"],
            explain: "외심에서 세 꼭짓점까지의 거리는 모두 같아요. $\\overline{OB} = \\overline{OC} = 5\\text{ cm}$이므로 합은 10 cm예요.",
          },
        },
      ],
    },
    {
      id: "circumcenter-position",
      title: "외심은 어디에 있을까",
      blocks: [
        {
          type: "text",
          md: "외심이 늘 삼각형 안에 있을까요? 꼭짓점 A를 끌어 삼각형을 뾰족하게도, 납작하게도 만들어 보세요. 외심 O가 변 위에 딱 올라오는 순간은 언제인가요?",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "꼭짓점 A를 끌어 **외심 O가 삼각형의 변 위에** 오게 해 보세요.",
            widget: "TriangleCenterFinder",
            params: { mode: "circum", find: false, A: [-1, 3], B: [-3, -1], C: [3, -1], lock: ["B", "C"] },
            goal: (s) => {
              const t = tc(s);
              return !!t && t.mode === "circum" && t.where === "on";
            },
            hints: ["A를 움직이면 O도 따라 움직여요. O가 변에 가까워질 때 삼각형의 세 각을 살펴보세요.", "A를 꼭짓점 B의 바로 위로 옮기면 ∠B는 어떤 각이 되나요?"],
            explain: "한 각이 직각이 되는 순간 외심이 변 위에 와요. 직각삼각형의 외심은 **빗변의 중점**이에요. 예각삼각형이면 안쪽, 둔각삼각형이면 바깥쪽에 있어요.",
          },
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "빗변의 길이가 10 cm인 직각삼각형의 외접원의 반지름의 길이는 몇 cm일까요?",
            answer: 5,
            unit: "cm",
            hints: ["직각삼각형의 외심은 어디에 있나요?", "외심에서 빗변의 양 끝 점까지의 거리가 반지름이에요."],
            explain: "직각삼각형의 외심은 빗변의 중점이에요. 반지름은 빗변의 절반인 $10 \\div 2 = 5\\text{ (cm)}$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "외심의 위치",
          md: `- 예각삼각형: 삼각형의 **안쪽**
- 직각삼각형: **빗변의 중점** (외접원의 반지름 = 빗변의 길이의 절반)
- 둔각삼각형: 삼각형의 **바깥쪽**`,
        },
      ],
    },
    {
      id: "incenter",
      title: "내심: 세 변에서 같은 거리",
      blocks: [
        {
          type: "text",
          md: `이번에는 세 **변**에서 같은 거리인 점을 찾아요. 삼각형 모양 공원 안에 세 길에서 똑같이 떨어진 분수대를 놓는 문제예요.

앞에서 배웠듯이 각의 두 변에서 같은 거리에 있는 점은 그 **각의 이등분선** 위에 있어요. '세 내각의 이등분선 보기'를 켜면 도움이 돼요.`,
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "점 P를 끌어 세 변까지의 거리가 모두 같은 곳을 찾아보세요.",
            widget: "TriangleCenterFinder",
            params: { mode: "in", find: true, A: [0, 3], B: [-3, -1], C: [3, -1], P: [-1, -0.2] },
            goal: (s) => {
              const t = tc(s);
              return !!t && t.mode === "in" && t.atCenter;
            },
            hints: ["가장 먼 변 쪽으로 P를 조금씩 옮겨 보세요.", "세 내각의 이등분선을 켜면 세 선이 한 점에서 만나요."],
            explain: "세 내각의 이등분선이 만나는 점에서 세 변까지의 거리가 모두 같아요. 그 거리를 반지름으로 원을 그리면 세 변에 꼭 맞게 닿아요.",
          },
        },
        {
          type: "text",
          md: "원과 직선이 한 점에서만 만날 때 직선이 원에 **접한다**고 하고, 그 직선을 **접선**, 만나는 점을 **접점**이라고 해요. 접선은 접점을 지나는 반지름과 수직이에요.",
        },
        { type: "anim", anim: "M2IncenterCircles", caption: "각의 이등분선 위의 점을 중심으로 원을 그리면 어느 변에 접하는지 보세요." },
        {
          type: "check",
          key: "incenter.see",
          question: {
            kind: "choice",
            prompt: "$\\triangle ABC$의 안쪽에 점 P가 있어요. P에서 세 변 AB, BC, CA까지의 거리는 차례로 5 cm, 3 cm, 3 cm예요. P는 어디에 있을까요?",
            choices: ["세 내각의 이등분선이 만나는 점", "$\\angle A$의 이등분선 위", "$\\angle B$의 이등분선 위", "$\\angle C$의 이등분선 위"],
            answer: 3,
            hints: ["P에서 거리가 같은 두 변을 먼저 찾아보세요.", "그 두 변이 함께 만드는 각은 어느 꼭짓점에 있나요?"],
            explain: "P는 두 변 BC, CA에서 같은 거리에 있으니, 두 변이 만드는 $\\angle C$의 이등분선 위에 있어요. 변 AB까지의 거리는 다르니 세 이등분선이 만나는 점은 아니에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "내심과 내접원",
          md: "삼각형의 **세 내각의 이등분선은 한 점에서 만나요.** 이 점 I가 **내심**이고, 내심에서 세 변까지의 거리는 같아요. I를 중심으로 세 변에 모두 접하는 원이 **내접원**이에요. 내심은 어떤 삼각형에서나 안쪽에 있어요.",
        },
        {
          type: "callout",
          tone: "warn",
          title: "외심과 내심 헷갈리지 않기",
          md: "외심은 **변**의 수직이등분선이 만나는 점이고 **꼭짓점**까지의 거리가 같아요. 내심은 **각**의 이등분선이 만나는 점이고 **변**까지의 거리가 같아요. 외접원은 꼭짓점을 지나고, 내접원은 변에 접해요.",
        },
      ],
    },
    {
      id: "circumcenter-angles",
      title: "외심이 만드는 이등변삼각형",
      blocks: [
        {
          type: "text",
          md: `$\\overline{OA} = \\overline{OB} = \\overline{OC}$이므로 $\\triangle OAB$, $\\triangle OBC$, $\\triangle OCA$는 모두 **이등변삼각형**이에요. 밑각끼리 같으니 같은 각이 세 쌍 생겨요. 이 각들을 $x$, $y$, $z$라고 하면 삼각형의 세 내각의 합에서`,
        },
        { type: "math", tex: "\\begin{gathered} 2x + 2y + 2z = 180^\\circ \\\\ x + y + z = 90^\\circ \\end{gathered}" },
        {
          type: "widget",
          widget: "TriangleCenterFinder",
          params: { mode: "circum", find: false, angles: true, A: [0.5, 3], B: [-3, -1], C: [3, -1], lock: ["lines"] },
          caption: "꼭짓점 A를 옮기며 ∠A와 ∠BOC를 비교해 보세요. 어떤 관계가 있나요?",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "점 O가 예각삼각형 ABC의 외심이고 $\\angle A = 50^\\circ$예요. $\\angle BOC$는 몇 도일까요?",
            answer: 100,
            unit: "°",
            hints: ["위젯에서 ∠BOC는 ∠A의 몇 배였나요?"],
            explain: "$\\angle BOC = 2\\angle A = 100^\\circ$예요. $\\angle OBC = \\angle OCB = y$라고 하면 $\\angle A = x + z = 90^\\circ - y$이고, $\\angle BOC = 180^\\circ - 2y = 2(90^\\circ - y)$이기 때문이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "외심 O가 삼각형 안에 있을 때 $\\angle BOC = 2\\angle A$예요. 외심 문제는 **이등변삼각형 세 개**를 찾는 것에서 시작해요.",
        },
      ],
    },
    {
      id: "incenter-angles-area",
      title: "내심이 알려 주는 각과 넓이",
      blocks: [
        {
          type: "widget",
          widget: "TriangleCenterFinder",
          params: { mode: "in", find: false, angles: true, lines: true, A: [-1, 3], B: [-3, -1], C: [3, -1] },
          caption: "꼭짓점 A를 옮기며 ∠A와 ∠BIC를 비교해 보세요. ∠BIC가 $90^\\circ$보다 작아질 수 있나요?",
        },
        {
          type: "text",
          md: `내심 I는 각의 이등분선 위에 있으니 $\\angle IBC = \\frac{1}{2}\\angle B$, $\\angle ICB = \\frac{1}{2}\\angle C$예요. $\\triangle IBC$에서`,
        },
        { type: "math", tex: "\\begin{aligned} \\angle BIC &= 180^\\circ - \\tfrac{1}{2}(\\angle B + \\angle C) \\\\ &= 180^\\circ - \\tfrac{1}{2}(180^\\circ - \\angle A) \\\\ &= 90^\\circ + \\tfrac{1}{2}\\angle A \\end{aligned}" },
        {
          type: "text",
          md: "넓이도 구할 수 있어요. 내심과 세 꼭짓점을 이으면 삼각형이 셋으로 나뉘고, 세 삼각형의 높이는 모두 내접원의 반지름 $r$이에요. 세 변의 길이를 $a$, $b$, $c$라고 하면",
        },
        { type: "math", tex: "\\begin{aligned} \\triangle ABC &= \\tfrac{1}{2}ar + \\tfrac{1}{2}br + \\tfrac{1}{2}cr \\\\ &= \\tfrac{1}{2}r(a + b + c) \\end{aligned}" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "세 변의 길이의 합이 24 cm이고 내접원의 반지름의 길이가 2 cm인 삼각형의 넓이는 몇 $\\text{cm}^2$일까요?",
            answer: 24,
            unit: "cm²",
            hints: ["내심과 세 꼭짓점을 이어 만든 세 삼각형의 높이는 모두 2 cm예요."],
            explain: "$\\frac{1}{2} \\times 2 \\times 24 = 24\\ (\\text{cm}^2)$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "내심 I에 대하여 $\\angle BIC = 90^\\circ + \\frac{1}{2}\\angle A$이고, 삼각형의 넓이는 $\\frac{1}{2} \\times (\\text{내접원의 반지름}) \\times (\\text{세 변의 길이의 합})$이에요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-three-meet",
      question: "수직이등분선 두 개는 만나겠지만, 세 번째가 꼭 그 점을 지난다는 보장이 있어요?",
      answer: [
        {
          type: "text",
          md: "있어요. 변 AB와 변 BC의 수직이등분선이 만나는 점을 O라고 해요. O는 AB의 수직이등분선 위에 있으니 $\\overline{OA} = \\overline{OB}$, BC의 수직이등분선 위에 있으니 $\\overline{OB} = \\overline{OC}$예요. 그러면 $\\overline{OA} = \\overline{OC}$이고, A와 C에서 같은 거리인 점은 변 AC의 수직이등분선 위에 있어요. 세 번째 직선도 O를 지날 수밖에 없어요.",
        },
      ],
      children: [
        {
          id: "why-perp-bisector-equal",
          question: "수직이등분선 위의 점은 왜 양 끝 점에서 같은 거리예요?",
          answer: [
            {
              type: "text",
              md: "선분 AB의 중점을 M, 수직이등분선 위의 점을 P라고 해요. $\\triangle PAM$과 $\\triangle PBM$에서 $\\overline{AM} = \\overline{BM}$, $\\angle PMA = \\angle PMB = 90^\\circ$, $\\overline{PM}$은 공통이에요. SAS 합동이므로 $\\overline{PA} = \\overline{PB}$예요.",
            },
          ],
          leadsTo: "m1-triangle-congruence",
        },
        {
          id: "why-equal-then-on-bisector",
          question: "거꾸로, 같은 거리에 있으면 꼭 수직이등분선 위에 있어요?",
          answer: [
            {
              type: "text",
              md: "네. $\\overline{PA} = \\overline{PB}$이면 $\\triangle PAB$는 이등변삼각형이에요. 꼭지각 P의 이등분선은 밑변 AB를 수직이등분하니, P는 AB의 수직이등분선 위에 있어요.",
            },
          ],
          leadsTo: "m2-isosceles-triangle",
        },
      ],
    },
    {
      id: "why-right-midpoint",
      question: "직각삼각형의 외심은 왜 빗변의 중점이에요?",
      answer: [
        {
          type: "text",
          md: "$\\angle C = 90^\\circ$인 직각삼각형 ABC의 빗변 AB 위에 $\\angle MCA = \\angle A$가 되는 점 M을 잡아요. 두 각이 같으니 $\\triangle MCA$는 이등변삼각형이고 $\\overline{MA} = \\overline{MC}$예요. 한편 $\\angle MCB = 90^\\circ - \\angle A = \\angle B$이므로 $\\triangle MBC$도 이등변삼각형이고 $\\overline{MB} = \\overline{MC}$예요. 그래서 $\\overline{MA} = \\overline{MB} = \\overline{MC}$, 곧 M은 빗변의 중점이면서 외심이에요.",
        },
        { type: "widget", widget: "TriangleCenterFinder", params: { mode: "circum", find: false, A: [-3, 2], B: [-3, -1], C: [3, -1], lock: ["lines"] }, caption: "꼭짓점 A를 위아래로 움직여 보세요. ∠B가 직각인 동안 외심은 늘 빗변 AC의 중점인가요?" },
      ],
      children: [
        {
          id: "why-two-angles-isosceles",
          question: "두 각이 같으면 왜 두 변의 길이가 같다고 할 수 있죠?",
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
    {
      id: "why-incenter-inside",
      question: "외심은 밖으로 나가기도 하는데, 내심은 왜 항상 삼각형 안에 있어요?",
      answer: [
        {
          type: "text",
          md: "각의 이등분선은 그 각의 **안쪽**을 지나요. 세 각의 안쪽이 겹치는 곳이 바로 삼각형의 내부라서, 세 이등분선이 만나는 점은 안에 있을 수밖에 없어요. 반면 변의 수직이등분선은 맞은편 꼭짓점이 어디 있는지 상관하지 않고 변의 중점에서 곧게 뻗어서, 납작한 삼각형에서는 밖에서 만나요.",
        },
      ],
      children: [
        {
          id: "why-three-bisectors-meet",
          question: "세 각의 이등분선도 정말 한 점에서 만나요?",
          answer: [
            {
              type: "text",
              md: "$\\angle A$와 $\\angle B$의 이등분선이 만나는 점을 I라고 해요. I는 $\\angle A$의 이등분선 위에 있으니 변 AB, AC까지의 거리가 같고, $\\angle B$의 이등분선 위에 있으니 변 AB, BC까지의 거리가 같아요. 그러면 변 AC, BC까지의 거리도 같아요. 각의 두 변에서 같은 거리에 있는 점은 그 각의 이등분선 위에 있으므로(RHS 합동) I는 $\\angle C$의 이등분선 위에도 있어요.",
            },
          ],
          leadsTo: "m2-right-triangle-congruence",
        },
      ],
    },
    {
      id: "why-same-point",
      question: "외심과 내심이 같은 점일 때도 있어요?",
      answer: [
        {
          type: "text",
          md: "정삼각형일 때 그래요. 이등변삼각형에서는 꼭지각의 이등분선이 밑변의 수직이등분선이기도 해서, 외심과 내심이 모두 그 선 위에 놓여요. 정삼각형은 어느 꼭짓점에서 봐도 이등변삼각형이라 세 방향의 선이 모두 겹치고, 두 점이 한 점으로 모여요.",
        },
        { type: "widget", widget: "TriangleCenterFinder", params: { mode: "in", find: false, lines: true, A: [0, 3], B: [-3, -1], C: [3, -1] }, caption: "A를 좌우로 움직여 보세요. 이등변삼각형일 때 내심은 어느 선 위에 있나요?" },
      ],
      children: [
        {
          id: "why-isosceles-axis",
          question: "꼭지각의 이등분선이 밑변의 수직이등분선이라는 건 어디서 나왔죠?",
          answer: [
            {
              type: "text",
              md: "이등변삼각형의 성질이에요. 꼭지각의 이등분선으로 나뉜 두 삼각형이 SAS 합동이라서, 그 선은 밑변을 수직이등분해요.",
            },
          ],
          leadsTo: "m2-isosceles-triangle",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "circumcenter-property",
      title: "외심의 성질",
      level: 1,
      question: {
        kind: "choice",
        prompt: "삼각형의 **외심**에 대한 설명으로 옳은 것은 무엇일까요?",
        choices: [
          "세 내각의 이등분선이 만나는 점이에요",
          "세 변까지의 거리가 같아요",
          "세 꼭짓점까지의 거리가 같아요",
          "항상 삼각형의 안쪽에 있어요",
        ],
        answer: 2,
        hints: ["외접원은 삼각형의 무엇을 지나는 원인가요?"],
        explain: "외심은 세 변의 수직이등분선이 만나는 점이고, 세 꼭짓점까지의 거리가 같아요. 첫째와 둘째는 내심의 성질이고, 외심은 직각삼각형에서는 빗변 위, 둔각삼각형에서는 바깥에 있어요.",
      },
    },
    {
      id: "right-circumradius",
      title: "직각삼각형의 외접원",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "빗변의 길이가 13 cm인 직각삼각형의 외접원의 반지름의 길이는 몇 cm일까요?",
        answer: 6.5,
        unit: "cm",
        hints: ["직각삼각형의 외심은 빗변의 중점이에요."],
        explain: "외접원의 반지름은 빗변의 길이의 절반이므로 $13 \\div 2 = 6.5\\text{ (cm)}$예요.",
      },
    },
    {
      id: "xyz-ninety",
      title: "세 각의 합이 $90^\\circ$",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "점 O가 예각삼각형 ABC의 외심이에요. $\\angle OBC = 30^\\circ$, $\\angle OCA = 25^\\circ$일 때 $\\angle OAB$는 몇 도일까요?",
        figure: {
          anim: "M2FigCenterAngles",
          params: { center: "circum" },
          alt: "꼭짓점 A가 위에, B와 C가 왼쪽 아래와 오른쪽 아래에 있는 삼각형 ABC예요. 안쪽의 점 O에서 세 꼭짓점으로 선분이 그어져 있어요. 각 OBC는 30도, 각 OCA는 25도이고, 각 OAB에 물음표가 표시돼 있어요.",
        },
        answer: 35,
        unit: "°",
        hints: ["$\\triangle OAB$, $\\triangle OBC$, $\\triangle OCA$는 모두 이등변삼각형이에요.", "$\\angle OAB + \\angle OBC + \\angle OCA$는 몇 도인가요?"],
        explain: "외심이 만드는 세 이등변삼각형의 밑각을 하나씩 더하면 $90^\\circ$예요. $\\angle OAB = 90^\\circ - 30^\\circ - 25^\\circ = 35^\\circ$예요.",
      },
    },
    {
      id: "circumcenter-outside",
      title: "외심을 밖으로",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "꼭짓점 A를 끌어 **외심 O가 삼각형의 바깥쪽**에 오게 해 보세요.",
        widget: "TriangleCenterFinder",
        params: { mode: "circum", find: false, A: [1, 3], B: [-3, -1], C: [3, -1], lock: ["B", "C", "lines"] },
        goal: (s) => {
          const t = tc(s);
          return !!t && t.mode === "circum" && t.where === "outside";
        },
        hints: ["외심의 위치는 삼각형이 예각·직각·둔각삼각형 중 무엇인지에 따라 달라요.", "한 각이 $90^\\circ$보다 커지도록 삼각형을 납작하게 만들어 보세요."],
        explain: "둔각삼각형의 외심은 삼각형의 바깥쪽에 있어요. 예를 들어 A를 변 BC 가까이로 내리면 $\\angle A$가 둔각이 되고, O는 변 BC 아래로 나가요.",
      },
    },
    {
      id: "incenter-angle",
      title: "내심과 각",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "점 I가 $\\triangle ABC$의 내심이고 $\\angle BIC = 125^\\circ$예요. $\\angle A$는 몇 도일까요?",
        figure: {
          anim: "M2FigCenterAngles",
          params: { center: "in" },
          alt: "꼭짓점 A가 위에, B와 C가 왼쪽 아래와 오른쪽 아래에 있는 삼각형 ABC예요. 안쪽의 점 I에서 B와 C로 선분이 그어져 있어요. 각 BIC는 125도이고, 각 A에 물음표가 표시돼 있어요.",
        },
        answer: 70,
        unit: "°",
        hints: ["$\\angle BIC = 90^\\circ + \\frac{1}{2}\\angle A$예요.", "$\\triangle IBC$에서 $\\angle IBC + \\angle ICB$를 먼저 구해도 돼요."],
        explain: "$90^\\circ + \\frac{1}{2}\\angle A = 125^\\circ$에서 $\\frac{1}{2}\\angle A = 35^\\circ$, $\\angle A = 70^\\circ$예요. 다르게 풀면 $\\angle IBC + \\angle ICB = 55^\\circ$이므로 $\\angle B + \\angle C = 110^\\circ$, $\\angle A = 70^\\circ$예요.",
      },
    },
    {
      id: "inradius",
      title: "내접원의 반지름",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "세 변의 길이가 6 cm, 8 cm, 10 cm인 직각삼각형이 있어요. 이 삼각형의 내접원의 반지름의 길이는 몇 cm일까요?",
        figure: {
          anim: "M2FigInradius",
          alt: "왼쪽 아래가 직각인 직각삼각형이에요. 세로 변은 6 cm, 가로 변은 8 cm, 비스듬한 변은 10 cm예요. 안쪽에 세 변에 모두 닿는 원이 있고, 원의 중심에서 가로 변에 그은 반지름에 물음표가 표시돼 있어요.",
        },
        answer: 2,
        unit: "cm",
        hints: [
          "직각을 낀 두 변은 6 cm와 8 cm예요. 넓이를 먼저 구해 보세요.",
          "넓이는 $\\frac{1}{2} \\times r \\times (\\text{세 변의 길이의 합})$으로도 쓸 수 있어요.",
        ],
        explain: "빗변이 가장 긴 10 cm이니 직각을 낀 두 변은 6 cm, 8 cm이고 넓이는 $\\frac{1}{2} \\times 6 \\times 8 = 24\\ (\\text{cm}^2)$예요. 내접원의 반지름을 $r$라고 하면 $\\frac{1}{2} \\times r \\times (6 + 8 + 10) = 24$에서 $12r = 24$, $r = 2\\text{ (cm)}$예요.",
      },
    },
  ],

  outro: [
    {
      scene: "outdoors",
      actors: [{ who: "doyun", mood: "surprised", pose: "point" }],
      prop: { anim: "M2CircumcenterCircles" },
      lines: [{ who: "doyun", text: "A와 B 한가운데가 아니라, 세\u00a0수직이등분선이 만나는 여기가 학교 자리네!" }],
    },
    {
      scene: "outdoors",
      actors: [{ who: "harin", mood: "happy", pose: "cheer" }, { who: "pago", mood: "happy" }],
      lines: [
        { who: "harin", text: "세 마을에서 거리가 똑같은 곳이 정말 있었어." },
        { who: "pago", text: "세 꼭짓점에서 같은 거리에 있는 그 점이 외심이에요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "M2CircumcenterCircles" },
    line: "외심은 세 꼭짓점에서, 내심은 세 변에서 같은 거리에 있는 점이에요.",
  },
};

export default lesson;
