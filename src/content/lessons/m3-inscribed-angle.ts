/**
 * 원주각의 성질과 활용(중3 원의 성질).
 * 위젯: InscribedAngleExplorer(원 위의 점을 끌어 원주각과 중심각을 비교하고, 같은 호·지름에 대한 원주각을 살핀다)
 * 범위: 핵심은 원주각과 중심각의 관계, 같은 호에 대한 원주각, 지름에 대한 원주각.
 * 원에 내접하는 사각형과 접선과 현이 이루는 각은 2022 개정 포함 여부가 확인되지 않아(docs/CURRICULUM.md 6장)
 * "더 알아보기"와 왜? 나무 깊은 곳에서만 짧게 다룬다.
 */
import type { Lesson } from "@/content/types";
import type { InscribedAngleExplorerState } from "@/widgets/InscribedAngleExplorer";

const ia = (s: unknown): InscribedAngleExplorerState | null => (s && typeof s === "object" && "angP" in s ? (s as InscribedAngleExplorerState) : null);

const lesson: Lesson = {
  conceptId: "m3-inscribed-angle",

  hook: {
    title: "어느 자리에서 무대가 더 넓게 보일까?",
    comic: [
      {
        scene: "outdoors",
        narration: "원 모양으로 둘러앉는 야외 공연장",
        actors: [{ who: "minseo", mood: "neutral", pose: "point" }, { who: "doyun", mood: "happy" }],
        lines: [
          { who: "minseo", text: "객석도 무대 양\u00a0끝도 모두 한\u00a0원 위에 있대." },
          { who: "doyun", text: "어디 앉아야 무대가 제일 넓게 보일까?" },
        ],
      },
      {
        scene: "outdoors",
        actors: [{ who: "doyun", mood: "happy" }, { who: "harin", mood: "neutral" }],
        lines: [
          { who: "doyun", text: "정면 한가운데지. 축구 골대도 정면에서 봐야 제일 넓잖아." },
          { who: "harin", text: "옆자리는 무대\u00a0끝이 바로 코앞이야. 거기가 더 넓게 보이지 않을까?" },
        ],
        prop: { anim: "M3InscribedSameArc", params: { closeup: true } },
      },
      {
        scene: "outdoors",
        actors: [{ who: "junho", mood: "thinking" }, { who: "minseo", mood: "thinking", pose: "think" }],
        lines: [
          { who: "junho", text: "둘 다 맞는 말 같은데?" },
          { who: "minseo", text: "무대 양\u00a0끝을 바라보는 각을 재 보자. 어느\u00a0자리가 더 클까?" },
        ],
      },
    ],
    md: "무대 양 끝이 A, B예요. 관객 P를 원 위의 여러 자리로 옮기며 $\\angle APB$를 재 보세요. 무대가 가장 넓게 보이는 자리는 어디인가요?",
    widget: { widget: "InscribedAngleExplorer", params: { mode: "one", A: 210, B: 330, P: 150, central: false, lock: ["A", "B", "central", "proof"] } },
  },

  steps: [
    {
      id: "terms",
      title: "원주각과 중심각",
      blocks: [
        {
          type: "text",
          md: `원 O에서 호 AB 위에 있지 않은 원 위의 점 P에 대하여 $\\angle APB$를 **호 AB에 대한 원주각**이라고 해요. 중1에서 배운 $\\angle AOB$는 **호 AB에 대한 중심각**이에요.

노란 호가 원주각 $\\angle APB$가 바라보는 호예요. P를 움직이고, A나 B도 옮겨 보며 두 각을 비교해 보세요.`,
        },
        {
          type: "widget",
          widget: "InscribedAngleExplorer",
          params: { mode: "one", A: 210, B: 330, P: 100, lock: ["proof"] },
          caption: "원주각 ∠APB와 중심각 ∠AOB 사이에 어떤 관계가 있나요? P를 옮기면 원주각이 바뀌나요?",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "원 O에서 호 AB에 대한 중심각 $\\angle AOB$가 $80^\\circ$예요. 호 AB에 대한 원주각 $\\angle APB$는 몇 도일까요?",
            answer: 40,
            unit: "°",
            hints: ["위젯에서 중심각이 원주각의 몇 배였는지 떠올려 보세요."],
            explain: "원주각은 중심각의 $\\frac{1}{2}$이에요. $\\angle APB = 80^\\circ \\div 2 = 40^\\circ$예요.",
          },
        },
        {
          type: "anim",
          anim: "M3InscribedHalfCentral",
          caption: "원주각 ∠APB를 두 장 떠서 중심 O로 옮기면 중심각 ∠AOB와 어떻게 되는지 봐요.",
        },
        {
          type: "check",
          key: "terms.see",
          question: {
            kind: "numeric",
            prompt: "그림의 마지막 장면에서 B를 조금 더 옮겨 호 AB를 넓혔더니 원주각 $\\angle APB$가 $85^\\circ$가 됐어요. 이때 중심각 $\\angle AOB$는 몇 도일까요?",
            answer: 170,
            unit: "°",
            hints: ["그림에서 원주각을 몇 장 떠서 옮기니 중심각이 꼭 채워졌나요?", "호를 넓혀도 원주각과 중심각의 관계는 그대로였어요."],
            explain: "원주각 두 장이 중심각을 꼭 채우니 $\\angle AOB = 85^\\circ \\times 2 = 170^\\circ$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "한 호에 대한 **원주각의 크기는 그 호에 대한 중심각의 크기의 $\\frac{1}{2}$**이에요. $\\angle APB = \\frac{1}{2}\\angle AOB$",
        },
      ],
    },
    {
      id: "proof",
      title: "왜 절반일까요",
      blocks: [
        {
          type: "text",
          md: "가장 쉬운 경우부터 봐요. 중심 O가 현 PB 위에 있을 때예요. $\\overline{OP} = \\overline{OA}$(반지름)이니 $\\triangle OPA$는 이등변삼각형이고 두 밑각이 같아요. $\\angle AOB$는 $\\triangle OPA$의 외각이라 이웃하지 않은 두 내각의 합이에요.",
        },
        {
          type: "math",
          tex: "\\begin{aligned} \\angle AOB &= \\angle OPA + \\angle OAP \\\\ &= 2\\angle OPA = 2\\angle APB \\end{aligned}",
        },
        {
          type: "text",
          md: "O가 각의 안쪽에 있으면 P를 지나는 지름 PQ를 그어 두 조각으로 나눠요. 조각마다 위의 쉬운 경우가 되니까 더하면 돼요. O가 각의 바깥에 있으면 같은 방법으로 빼면 돼요. 아래에서 '지름 긋기'를 켜고 확인해 보세요.",
        },
        {
          type: "math",
          tex: "\\begin{aligned} \\angle APB &= \\angle APQ + \\angle QPB \\\\ &= \\tfrac{1}{2}\\angle AOQ + \\tfrac{1}{2}\\angle QOB \\\\ &= \\tfrac{1}{2}\\angle AOB \\end{aligned}",
        },
        {
          type: "widget",
          widget: "InscribedAngleExplorer",
          params: { mode: "one", A: 220, B: 320, P: 90, proof: true },
          caption: "P를 옮겨 지름 PQ가 각 APB의 안쪽, 변 위, 바깥쪽을 지나는 경우를 모두 만들어 보세요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "위 증명에서 $\\angle OPA = \\angle OAP$라고 할 수 있는 까닭은 무엇일까요?",
            choices: ["$\\overline{OP}$와 $\\overline{OA}$가 모두 반지름이라서", "$\\angle AOB$가 직각이라서", "$\\overline{PA}$가 지름이라서", "$\\overline{PA} = \\overline{AB}$라서"],
            answer: 0,
            hints: ["$\\triangle OPA$의 두 변 OP, OA는 원에서 무엇인가요?"],
            explain: "$\\overline{OP} = \\overline{OA}$(반지름)이므로 $\\triangle OPA$는 이등변삼각형이고, 이등변삼각형의 두 밑각은 크기가 같아요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "원주각의 성질은 **반지름이 만드는 이등변삼각형**과 **삼각형의 외각**으로 증명해요. 중심이 각의 안쪽·변 위·바깥쪽 어디에 있어도 성립해요.",
        },
      ],
    },
    {
      id: "same-arc",
      title: "같은 호에 대한 원주각",
      blocks: [
        {
          type: "text",
          md: "이번에는 원 위에 관객이 두 명 P, Q 있어요. 둘 다 같은 호 AB를 바라봐요. P와 Q를 노란 호가 아닌 쪽에서 이리저리 옮기며 $\\angle APB$와 $\\angle AQB$를 비교해 보세요.",
        },
        {
          type: "widget",
          widget: "InscribedAngleExplorer",
          params: { mode: "two", A: 210, B: 330, P: 100, Q: 45 },
          caption: "P와 Q가 같은 호를 바라보는 동안 두 각이 달라지는 때가 있나요?",
        },
        {
          type: "anim",
          anim: "M3InscribedSameArc",
          caption: "관객 P가 옆자리, 정면 한가운데, 무대 끝 가까이로 옮겨 앉을 때 ∠APB를 재 봐요.",
        },
        {
          type: "check",
          key: "same-arc.2",
          question: {
            kind: "numeric",
            prompt: "원 O에서 $\\angle AOB = 100^\\circ$이고, 점 P, Q는 중심각 쪽 호 AB 위에 있지 않은 원 위의 점이에요. $\\angle APB + \\angle AQB$는 몇 도일까요?",
            answer: 100,
            unit: "°",
            hints: ["$\\angle APB$와 $\\angle AQB$는 모두 같은 호 AB에 대한 원주각이에요."],
            explain: "두 각은 같은 호 AB에 대한 원주각이라 모두 $100^\\circ \\div 2 = 50^\\circ$예요. 합은 $50^\\circ + 50^\\circ = 100^\\circ$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "**한 호에 대한 원주각의 크기는 모두 같아요.** 모두 같은 중심각의 절반이기 때문이에요. 그래서 도입의 객석에서는 노란 호 반대편 어느 자리에 앉아도 무대가 같은 각으로 보여요.",
        },
        {
          type: "callout",
          tone: "story",
          title: "같은 각으로 보이는 자리",
          md: "사진을 찍을 때 피사체 양 끝을 같은 각으로 담고 싶다면, 피사체 양 끝을 지나는 원 위 어디에 서도 돼요. 원 안쪽으로 들어가면 더 넓게, 원 밖으로 물러나면 더 좁게 보여요.",
        },
      ],
    },
    {
      id: "diameter",
      title: "지름에 대한 원주각은 90°",
      blocks: [
        {
          type: "text",
          md: "선분 AB가 지름이면 중심각 $\\angle AOB$는 평각, 곧 $180^\\circ$예요. 그러면 원주각은 몇 도일까요? 직접 만들어 확인해 봐요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "점 A와 B를 옮겨 $\\angle APB = 90^\\circ$가 되게 만들어 보세요. 점 P는 고정되어 있어요.",
            widget: "InscribedAngleExplorer",
            params: { mode: "one", A: 200, B: 330, P: 90, lock: ["P", "proof"] },
            goal: (s) => {
              const t = ia(s);
              return !!t && t.mode === "one" && Math.abs(t.angP - 90) < 1e-3;
            },
            hints: ["원주각이 90°이려면 중심각은 몇 도여야 하나요?", "중심각이 180°이면 A, O, B는 어떻게 놓이나요?"],
            explain: "중심각이 $180^\\circ$일 때, 곧 **AB가 지름일 때** 원주각이 $90^\\circ$가 돼요. A, O, B가 한 직선 위에 놓여요.",
          },
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "선분 AB가 원 O의 지름이고 점 C는 원 위의 점이에요. $\\angle CAB = 28^\\circ$일 때 $\\angle ABC$는 몇 도일까요?",
            answer: 62,
            unit: "°",
            hints: ["지름 AB에 대한 원주각 $\\angle ACB$는 몇 도인가요?"],
            explain: "지름에 대한 원주각이므로 $\\angle ACB = 90^\\circ$예요. $\\triangle ABC$에서 $\\angle ABC = 180^\\circ - 90^\\circ - 28^\\circ = 62^\\circ$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "**반원에 대한 원주각은 $90^\\circ$**예요. 거꾸로, 원주각이 $90^\\circ$이면 그 원주각이 바라보는 현은 지름이에요.",
        },
        {
          type: "callout",
          tone: "history",
          title: "탈레스",
          md: "지름에 대한 원주각이 직각이라는 사실은 고대 그리스의 탈레스가 처음 증명했다고 전해져서, '탈레스의 정리'라고 부르기도 해요.",
        },
        {
          type: "reveal",
          label: "더 알아보기: 원에 내접하는 사각형",
          blocks: [
            {
              type: "text",
              md: "네 꼭짓점이 모두 한 원 위에 있는 사각형을 그 원에 **내접하는 사각형**이라고 해요. 마주 보는 두 각 $\\angle A$와 $\\angle C$는 원을 둘로 나눈 두 호를 하나씩 바라보는 원주각이에요. 두 호의 중심각을 더하면 $360^\\circ$이니, 원주각을 더하면 그 절반인 $180^\\circ$예요.",
            },
            { type: "widget", widget: "InscribedAngleExplorer", params: { mode: "quad" }, caption: "꼭짓점을 옮겨 보세요. ∠A + ∠C와 ∠B + ∠D는 늘 얼마인가요?" },
          ],
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-half",
      question: "원주각은 왜 하필 중심각의 절반이에요?",
      answer: [
        {
          type: "text",
          md: "중심과 원 위의 점을 이으면 반지름이 두 개 생기고, 반지름 두 개로 만든 삼각형은 늘 이등변삼각형이에요. 같은 밑각 두 개가 모여 중심의 외각 하나를 만드니, 외각(중심각)은 밑각(원주각)의 두 배가 돼요.",
        },
      ],
      children: [
        {
          id: "why-exterior-angle",
          question: "삼각형의 외각은 왜 이웃하지 않은 두 내각의 합이에요?",
          answer: [
            {
              type: "text",
              md: "한 꼭짓점에서 내각과 외각을 더하면 $180^\\circ$예요. 삼각형의 세 내각을 더해도 $180^\\circ$예요. 두 식에서 같은 내각을 빼면, 외각 = 나머지 두 내각의 합이 나와요.",
            },
          ],
          leadsTo: "m1-polygon-angles",
        },
        {
          id: "why-base-angles",
          question: "두 변이 같으면 왜 두 밑각도 같아요?",
          answer: [
            {
              type: "text",
              md: "이등변삼각형의 성질이에요. 꼭지각의 이등분선으로 나눈 두 삼각형이 SAS 합동이라서 두 밑각이 같아요.",
            },
          ],
          leadsTo: "m2-isosceles-triangle",
        },
      ],
    },
    {
      id: "why-same-arc",
      question: "같은 호에 대한 원주각은 정말 모두 같아요? 점이 아무리 멀리 있어도요?",
      answer: [
        {
          type: "text",
          md: "네. P가 어디에 있든 $\\angle APB$는 같은 중심각 $\\angle AOB$의 절반이에요. 중심각은 호 AB만 정해지면 하나로 정해지니, 원주각도 모두 같아요. P가 A, B에서 멀어지면 두 변이 길어지지만 벌어진 정도는 그대로예요.",
        },
      ],
      children: [
        {
          id: "why-arc-central",
          question: "호가 정해지면 중심각이 정해지는 건요?",
          answer: [
            {
              type: "text",
              md: "한 원에서 호의 길이는 중심각에 정비례해요. 그래서 호가 같으면 중심각도 같고, 길이가 같은 두 호에 대한 원주각도 서로 같아요.",
            },
          ],
          leadsTo: "m1-sector",
        },
      ],
    },
    {
      id: "why-diameter",
      question: "지름에 대한 원주각은 왜 꼭 90°예요?",
      answer: [
        {
          type: "text",
          md: "지름 AB에 대한 중심각 $\\angle AOB$는 한 직선이 만드는 평각 $180^\\circ$예요. 원주각은 그 절반이니 $90^\\circ$예요.",
        },
      ],
      children: [
        {
          id: "why-right-triangle-circumcenter",
          question: "직각삼각형의 외심이 빗변의 중점이라는 것과 같은 얘기예요?",
          answer: [
            {
              type: "text",
              md: "맞아요. 직각삼각형 ABC($\\angle C = 90^\\circ$)의 외심은 빗변 AB의 중점이라서, 외접원의 지름이 AB예요. 곧 C는 지름 AB를 바라보는 원 위의 점이에요. 같은 사실을 원 쪽에서 보면 '지름에 대한 원주각은 90°', 삼각형 쪽에서 보면 '직각삼각형의 외심은 빗변의 중점'이에요.",
            },
          ],
          leadsTo: "m2-circumcenter-incenter",
        },
      ],
    },
    {
      id: "why-other-arc",
      question: "P를 노란 호 쪽으로 넘기면 어떻게 돼요?",
      answer: [
        {
          type: "text",
          md: "그러면 P가 바라보는 호가 바뀌어요. 이제 P는 원의 나머지 부분, 곧 반대쪽 호를 바라봐요. 두 호의 중심각을 더하면 $360^\\circ$라서, 반대쪽 호 위의 점에서 본 각과 원래 각을 더하면 $180^\\circ$가 돼요.",
        },
        { type: "widget", widget: "InscribedAngleExplorer", params: { mode: "two", A: 210, B: 330, P: 100, Q: 270 }, caption: "P와 Q가 서로 다른 호 위에 있을 때 ∠APB + ∠AQB는 얼마인가요?" },
      ],
      children: [
        {
          id: "why-cyclic-quad",
          question: "그럼 원에 내접하는 사각형의 마주 보는 각은요?",
          answer: [
            {
              type: "text",
              md: "사각형 APBQ가 원에 내접하면 $\\angle P$와 $\\angle Q$는 서로 다른 호를 바라보는 원주각이라 합이 $180^\\circ$예요. 사각형의 네 내각의 합이 $360^\\circ$이니 나머지 두 각의 합도 $180^\\circ$예요.",
            },
          ],
          leadsTo: "m1-polygon-angles",
        },
        {
          id: "why-tangent-chord",
          question: "P를 A에 아주 가까이 가져가면 선분 PA는 어떻게 돼요?",
          answer: [
            {
              type: "text",
              md: "P가 A에 다가갈수록 직선 PA는 점 A에서의 **접선**에 가까워져요. 그래서 접선과 현 AB가 이루는 각은 그 각 안에 있는 호 AB에 대한 원주각과 크기가 같아요. 이것을 '접선과 현이 이루는 각'이라고 해요. 지금은 이런 것이 있다는 정도만 알아 두어도 충분해요.",
            },
          ],
          leadsTo: "m3-tangent-line",
        },
      ],
    },
    {
      id: "why-outside-inside",
      question: "원 밖이나 원 안에서 보면 각이 어떻게 달라져요?",
      answer: [
        {
          type: "text",
          md: "원 밖의 점 X에서 보면 원주각보다 **작고**, 원 안의 점에서 보면 **커요**. X가 원 밖에 있으면 선분 XA가 원과 만나는 점 C가 생겨요. $\\angle ACB$는 원주각이고, $\\triangle XCB$의 외각이라서 $\\angle ACB = \\angle AXB + \\angle CBX$예요. 그래서 $\\angle AXB$는 원주각보다 작아요.",
        },
      ],
      children: [
        {
          id: "why-exterior-bigger",
          question: "외각이 왜 한 내각보다 커요?",
          answer: [
            {
              type: "text",
              md: "외각은 이웃하지 않은 두 내각의 합이고, 다른 내각은 0보다 크니까 외각은 그중 어느 한 내각보다도 커요.",
            },
          ],
          leadsTo: "m1-polygon-angles",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "half-of-central",
      title: "중심각의 절반",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "원 O에서 $\\angle AOB = 140^\\circ$예요. 호 AB에 대한 원주각 $\\angle APB$는 몇 도일까요?",
        answer: 70,
        unit: "°",
        hints: ["원주각은 중심각의 몇 배인가요?"],
        explain: "원주각은 중심각의 $\\frac{1}{2}$이므로 $\\angle APB = 140^\\circ \\div 2 = 70^\\circ$예요.",
      },
    },
    {
      id: "diameter-angle",
      title: "지름을 바라보는 각",
      level: 1,
      question: {
        kind: "choice",
        prompt: "선분 AB가 원 O의 지름이고 점 P는 A, B가 아닌 원 위의 점이에요. $\\angle APB$의 크기는 얼마일까요?",
        choices: ["$45^\\circ$", "$60^\\circ$", "$90^\\circ$", "P의 위치에 따라 달라요"],
        answer: 2,
        hints: ["지름 AB에 대한 중심각은 몇 도인가요?"],
        explain: "지름에 대한 중심각은 $180^\\circ$이므로 원주각은 늘 $90^\\circ$예요. P가 원 위 어디에 있어도 같아요.",
      },
    },
    {
      id: "isosceles-obc",
      title: "원주각에서 이등변삼각형으로",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "원 O 위의 세 점 A, B, C에 대하여 $\\angle BAC = 40^\\circ$예요. $\\angle OBC$는 몇 도일까요? (점 A는 $\\angle BAC$가 바라보는 호 BC 위에 있지 않아요.)",
        figure: {
          anim: "M3FigCircleTriangle",
          params: { mode: "radius" },
          alt: "원 O 위에 세 점 A, B, C가 있어요. A는 위쪽에, B와 C는 아래쪽에 있고 선분 AB, AC, BC가 그어져 있어요. 중심 O와 B를 이은 선분도 있어요. 각 BAC에 40도, 선분 OB와 BC가 이루는 각 OBC에 물음표가 표시돼 있어요.",
        },
        answer: 50,
        unit: "°",
        hints: ["호 BC에 대한 중심각 $\\angle BOC$부터 구해 보세요.", "$\\triangle OBC$에서 $\\overline{OB}$와 $\\overline{OC}$는 무엇인가요?"],
        explain: "$\\angle BOC = 2 \\times 40^\\circ = 80^\\circ$예요. $\\overline{OB} = \\overline{OC}$(반지름)이라 $\\triangle OBC$는 이등변삼각형이고, $\\angle OBC = (180^\\circ - 80^\\circ) \\div 2 = 50^\\circ$예요.",
      },
    },
    {
      id: "make-30",
      title: "30°로 보이게",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "점 A와 P는 고정되어 있어요. 점 B를 옮겨 $\\angle APB = 30^\\circ$가 되게 만들어 보세요.",
        widget: "InscribedAngleExplorer",
        params: { mode: "one", A: 200, B: 330, P: 90, lock: ["A", "P", "proof"] },
        goal: (s) => {
          const t = ia(s);
          return !!t && t.mode === "one" && Math.abs(t.angP - 30) < 1e-3;
        },
        hints: ["원주각이 30°이려면 중심각은 몇 도여야 하나요?", "중심각을 보면서 ∠AOB가 60°가 되는 곳으로 B를 옮겨 보세요."],
        explain: "원주각이 $30^\\circ$이려면 P가 없는 쪽 호 AB의 중심각이 $60^\\circ$여야 해요. A에서 $60^\\circ$만큼 떨어진 곳(P 반대쪽)에 B를 놓으면 돼요.",
      },
    },
    {
      id: "diameter-same-arc",
      title: "지름과 같은 호",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "선분 AB는 원 O의 지름이고, 점 C는 지름 AB의 위쪽 반원 위에, 점 D는 아래쪽 반원 위에 있어요. $\\angle CAB = 25^\\circ$일 때 $\\angle ADC$는 몇 도일까요?",
        figure: {
          anim: "M3FigInscribedDiameter",
          alt: "원 O에 지름 AB가 가로로 놓여 있어요. 점 C는 위쪽 반원의 오른쪽에, 점 D는 아래쪽 반원의 오른쪽에 있고, 선분 AC, AD, CD가 그어져 있어요. 각 CAB에 25도, 각 ADC에 물음표가 표시돼 있어요.",
        },
        answer: 65,
        unit: "°",
        hints: [
          "먼저 $\\triangle ABC$에서 $\\angle ACB$와 $\\angle ABC$를 구해 보세요.",
          "$\\angle ADC$와 $\\angle ABC$는 모두 어떤 호에 대한 원주각인가요? B와 D는 같은 쪽에 있나요?",
        ],
        explain: "AB가 지름이라 $\\angle ACB = 90^\\circ$이고 $\\angle ABC = 180^\\circ - 90^\\circ - 25^\\circ = 65^\\circ$예요. B와 D는 모두 호 AC(위쪽 반원 쪽의 짧은 호)가 아닌 쪽에 있으니, $\\angle ADC$와 $\\angle ABC$는 같은 호 AC에 대한 원주각이에요. 그래서 $\\angle ADC = 65^\\circ$예요.",
      },
    },
  ],

  outro: [
    {
      scene: "outdoors",
      actors: [{ who: "doyun", mood: "surprised" }, { who: "harin", mood: "happy", pose: "point" }],
      lines: [
        { who: "doyun", text: "정면이 제일 넓은 줄 알았는데, 어느\u00a0자리에서 재도 60°야!" },
        { who: "harin", text: "코앞이라고 더 넓지도 않아. 모두 같은\u00a0호를 바라보니까." },
      ],
    },
    {
      scene: "outdoors",
      actors: [{ who: "junho", mood: "happy", pose: "cheer" }, { who: "minseo", mood: "happy" }],
      lines: [
        { who: "junho", text: "그럼 매점에서 가까운 자리로 가자!" },
        { who: "minseo", text: "좋아. 무대 반대쪽 원\u00a0위라면 보이는 각이 다 중심각의 절반이야." },
      ],
    },
  ],
  summary: {
    picture: { anim: "M3InscribedSameArc" },
    tex: "\\begin{gathered} \\angle APB = \\frac{1}{2}\\angle AOB \\\\ \\angle APB = \\angle AQB \\end{gathered}",
    line: "원주각은 같은 호에 대한 중심각의 절반이고, 한 호에 대한 원주각은 모두 같아요.",
  },
};

export default lesson;
