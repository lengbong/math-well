/**
 * 이등변삼각형의 성질(중2 삼각형과 사각형의 성질).
 * 위젯: IsoscelesBaseAngles(꼭짓점을 끌거나 각을 바꿔 두 변·두 밑각·꼭지각의 이등분선을 살핀다)
 */
import type { Lesson } from "@/content/types";
import type { IsoscelesBaseAnglesState } from "@/widgets/IsoscelesBaseAngles";

const iso = (s: unknown): IsoscelesBaseAnglesState | null => (s && typeof s === "object" && "isosceles" in s ? (s as IsoscelesBaseAnglesState) : null);

const lesson: Lesson = {
  conceptId: "m2-isosceles-triangle",

  hook: {
    title: "지붕의 양쪽 경사는 왜 똑같을까?",
    comic: [
      {
        scene: "workshop",
        actors: [{ who: "worker", name: "목수", mood: "happy", pose: "point" }, { who: "harin", mood: "surprised" }],
        prop: { item: "ruler", label: "같은 길이" },
        lines: [
          { who: "worker", text: "서까래 두 개를 똑같은 길이로 잘라 지붕 꼭대기에서 맞대요." },
          { who: "harin", text: "그럼 양쪽 기울기는 언제 맞춰요?" },
        ],
      },
      {
        scene: "workshop",
        actors: [{ who: "harin", mood: "thinking", pose: "think" }, { who: "doyun", mood: "neutral" }],
        lines: [
          { who: "harin", kind: "think", text: "길이를 맞췄다고 각까지 맞진 않지. 각도기로 또 재실 거야." },
          { who: "doyun", text: "이상하다. 각도기는 보이지도 않는데?" },
        ],
      },
      {
        scene: "workshop",
        actors: [{ who: "worker", name: "목수", mood: "proud" }, { who: "harin", mood: "surprised" }, { who: "pago", mood: "thinking", pose: "peek" }],
        lines: [
          { who: "worker", text: "각도기는 안 대요. 그래도 양쪽 기울기가 똑같아져요." },
          { who: "pago", text: "길이만 맞췄는데 왜 기울기까지 같아질까요?" },
        ],
      },
    ],
    md: "아래 삼각형에서 밑변 BC는 고정되어 있어요. 꼭짓점 A를 끌어 $\\overline{AB} = \\overline{AC}$로 만들고, 그 순간 $\\angle B$와 $\\angle C$를 견주어 보세요.",
    widget: { widget: "IsoscelesBaseAngles", params: { mode: "free", A: [1.5, 3], lock: ["bisector"] } },
  },

  steps: [
    {
      id: "terms",
      title: "이등변삼각형의 이름표",
      blocks: [
        {
          type: "text",
          md: `**두 변의 길이가 같은 삼각형**을 이등변삼각형이라고 해요. $\\overline{AB} = \\overline{AC}$인 이등변삼각형 ABC에서

- 길이가 같은 두 변이 만드는 각 $\\angle A$를 **꼭지각**
- 꼭지각과 마주 보는 변 BC를 **밑변**
- 밑변의 양 끝 각 $\\angle B$, $\\angle C$를 **밑각**

이라고 해요.`,
        },
        {
          type: "widget",
          widget: "IsoscelesBaseAngles",
          params: { mode: "apex", apex: 40, lock: ["bisector"] },
          caption: "꼭지각을 넓혔다 좁혔다 해 보세요. 두 밑각은 서로 어떤 관계인가요?",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$\\overline{AB} = \\overline{BC}$인 이등변삼각형 ABC의 **꼭지각**은 무엇일까요?",
            choices: ["$\\angle A$", "$\\angle B$", "$\\angle C$", "가장 위에 그려진 각"],
            answer: 1,
            hints: ["꼭지각은 길이가 같은 두 변이 만나서 만드는 각이에요.", "변 AB와 변 BC가 함께 지나는 꼭짓점을 찾아보세요."],
            explain: "길이가 같은 두 변 AB, BC는 꼭짓점 B에서 만나요. 그래서 꼭지각은 $\\angle B$, 밑변은 AC, 밑각은 $\\angle A$와 $\\angle C$예요. 꼭지각은 그림의 위쪽이 아니라 **같은 두 변 사이**에 있어요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "꼭지각·밑변·밑각은 삼각형이 놓인 방향이 아니라 **길이가 같은 두 변**을 기준으로 정해요.",
        },
      ],
    },
    {
      id: "base-angles",
      title: "두 밑각의 크기는 같아요",
      blocks: [
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "꼭짓점 A를 끌어 $\\overline{AB} = \\overline{AC}$인 이등변삼각형을 만들어 보세요. 높이를 바꿔 여러 개 만들어 보고, 그때마다 두 밑각을 비교해 보세요.",
            widget: "IsoscelesBaseAngles",
            params: { mode: "free", A: [-2, 2.5] },
            goal: (s) => !!iso(s)?.isosceles,
            hints: ["B와 C에서 똑같이 떨어진 곳은 어디일까요?", "밑변 BC의 한가운데 위쪽으로 A를 옮겨 보세요."],
            explain: "A가 밑변의 한가운데 위에 오면 $\\overline{AB} = \\overline{AC}$가 되고, 그때마다 $\\angle B = \\angle C$예요. 높이를 바꿔도 늘 그래요.",
          },
        },
        {
          type: "anim",
          anim: "M2IsoscelesFold",
          caption: "꼭지각의 이등분선으로 접으면 B가 어디에 닿는지 보세요.",
        },
        {
          type: "check",
          key: "base-angles.2",
          question: {
            kind: "numeric",
            prompt: "$\\overline{AB} = \\overline{AC}$인 이등변삼각형 ABC에서 꼭지각 $\\angle A = 40^\\circ$예요. $\\angle B$는 몇 도일까요?",
            answer: 70,
            unit: "°",
            hints: ["세 내각의 합은 $180^\\circ$예요.", "두 밑각의 크기는 같아요. 남은 각을 똑같이 둘로 나눠요."],
            explain: "$\\angle B + \\angle C = 180^\\circ - 40^\\circ = 140^\\circ$이고 $\\angle B = \\angle C$이므로 $\\angle B = 140^\\circ \\div 2 = 70^\\circ$예요.",
          },
        },
        {
          type: "text",
          md: `방금은 두 밑각의 크기가 같다는 것을 썼어요. 그런데 몇 번 재 본 것만으로는 '언제나'라고 말할 수 없어요. 그래서 이미 아는 사실만 써서 까닭을 밝히는데, 이것을 **증명**이라고 해요.

꼭지각 $\\angle A$의 이등분선을 그어 밑변과 만나는 점을 D라고 해요(위젯에서 이등분선을 켜 보세요). $\\triangle ABD$와 $\\triangle ACD$에서

- $\\overline{AB} = \\overline{AC}$ (이등변삼각형)
- $\\angle BAD = \\angle CAD$ (이등분선)
- $\\overline{AD}$는 공통

이므로 SAS 합동이에요. 합동인 삼각형의 대응각이니 $\\angle B = \\angle C$예요.`,
        },
        {
          type: "callout",
          tone: "idea",
          title: "이등변삼각형의 성질 ①",
          md: "이등변삼각형의 **두 밑각의 크기는 같아요.** 지붕의 서까래 길이만 맞추면 양쪽 기울기가 저절로 같아지는 까닭이에요.",
        },
      ],
    },
    {
      id: "bisector",
      title: "꼭지각의 이등분선이 하는 일",
      blocks: [
        {
          type: "text",
          md: "이번에는 꼭지각의 이등분선 AD가 밑변을 어떻게 나누는지 보세요. 꼭지각을 바꿔 가며 $\\overline{BD}$와 $\\overline{DC}$, 그리고 $\\angle ADB$를 살펴보세요.",
        },
        {
          type: "widget",
          widget: "IsoscelesBaseAngles",
          params: { mode: "apex", apex: 50, bisector: true },
          caption: "꼭지각이 달라져도 변하지 않는 것은 무엇인가요?",
        },
        {
          type: "text",
          md: `앞에서 $\\triangle ABD \\equiv \\triangle ACD$임을 보였어요. 그러면 대응변이니 $\\overline{BD} = \\overline{CD}$예요.

또 대응각이니 $\\angle ADB = \\angle ADC$인데, 두 각을 더하면 평각 $180^\\circ$예요. 그래서 둘 다 $90^\\circ$, 곧 $\\overline{AD} \\perp \\overline{BC}$예요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$\\overline{AB} = \\overline{AC}$인 이등변삼각형 ABC에서 $\\angle A$의 이등분선이 밑변 BC와 만나는 점을 D라고 해요. $\\overline{BC} = 12\\text{ cm}$일 때 $\\overline{BD}$의 길이는 몇 cm일까요?",
            answer: 6,
            unit: "cm",
            hints: ["꼭지각의 이등분선은 밑변을 어떻게 나누나요?"],
            explain: "꼭지각의 이등분선은 밑변을 이등분하므로 $\\overline{BD} = 12 \\div 2 = 6\\text{ (cm)}$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "이등변삼각형의 성질 ②",
          md: "이등변삼각형의 **꼭지각의 이등분선은 밑변을 수직이등분해요.** 한 선분이 '각을 반으로', '밑변을 반으로', '밑변과 수직으로'를 한꺼번에 해내요.",
        },
      ],
    },
    {
      id: "converse",
      title: "거꾸로: 두 각이 같으면 이등변삼각형",
      blocks: [
        {
          type: "text",
          md: "이제 거꾸로 생각해요. 변의 길이는 모르고 **두 내각의 크기가 같다**는 것만 알 때, 그 삼각형은 이등변삼각형일까요? $\\angle B$는 $50^\\circ$로 두고 $\\angle C$를 바꿔 보세요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "$\\angle C$의 크기를 바꿔 $\\overline{AB} = \\overline{AC}$가 되게 해 보세요.",
            widget: "IsoscelesBaseAngles",
            params: { mode: "angles", B: 50, C: 30, lock: ["B", "bisector"] },
            goal: (s) => {
              const t = iso(s);
              return !!t && t.mode === "angles" && t.isosceles && t.angB === 50;
            },
            hints: ["∠C가 커질수록 변 AB의 길이는 어떻게 변하나요?", "∠C를 ∠B와 같게 맞춰 보세요."],
            explain: "$\\angle C = 50^\\circ = \\angle B$가 되는 순간 $\\overline{AB} = \\overline{AC}$가 돼요. 조금이라도 다르면 두 변의 길이도 달라요.",
          },
        },
        {
          type: "text",
          md: `증명도 비슷해요. $\\angle B = \\angle C$인 $\\triangle ABC$에서 $\\angle A$의 이등분선을 그어 변 BC와 만나는 점을 D라고 하면, $\\triangle ABD$와 $\\triangle ACD$에서

- $\\angle BAD = \\angle CAD$ (이등분선), $\\overline{AD}$는 공통
- $\\angle B = \\angle C$이니 나머지 각도 같아서 $\\angle ADB = \\angle ADC$

한 변과 그 양 끝각이 같으니 ASA 합동이고, $\\overline{AB} = \\overline{AC}$예요.`,
        },
        {
          type: "callout",
          tone: "warn",
          title: "한 각이 50°인 이등변삼각형?",
          md: "$50^\\circ$가 **꼭지각**이면 밑각은 $65^\\circ$, $65^\\circ$예요. $50^\\circ$가 **밑각**이면 세 각은 $50^\\circ$, $50^\\circ$, $80^\\circ$예요. 어느 각인지 정해 주지 않으면 답이 두 가지라는 것을 놓치기 쉬워요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "이등변삼각형이 되는 조건",
          md: "**두 내각의 크기가 같은 삼각형은 이등변삼각형이에요.** 길이를 재지 않고 각만 보고도 두 변이 같다고 말할 수 있어요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-prove",
      question: "재 보면 같은데 왜 굳이 증명을 해요?",
      answer: [
        {
          type: "text",
          md: "재 볼 수 있는 삼각형은 몇 개뿐이고, 자와 각도기에는 늘 오차가 있어요. $69.9^\\circ$와 $70^\\circ$는 눈으로 구별하기 어려워요. 증명은 '두 변이 같다'는 사실 하나에서 출발해 **모든** 이등변삼각형에 통하는 까닭을 보여 줘요. 그래서 한 번 증명하면 다시 재 볼 필요가 없어요.",
        },
      ],
      children: [
        {
          id: "why-congruence-tool",
          question: "증명에 왜 자꾸 합동을 써요?",
          answer: [
            {
              type: "text",
              md: "합동인 두 삼각형은 대응변의 길이와 대응각의 크기가 모두 같아요. 그래서 '이 변과 저 변이 같다', '이 각과 저 각이 같다'를 보이고 싶을 때, 그 둘을 대응변·대응각으로 갖는 두 삼각형을 찾아 합동임을 보이면 돼요. 중1에서 배운 SSS, SAS, ASA가 그 도구예요.",
            },
          ],
          leadsTo: "m1-triangle-congruence",
        },
      ],
    },
    {
      id: "why-bisector-line",
      question: "왜 하필 꼭지각의 이등분선을 그어요?",
      answer: [
        {
          type: "text",
          md: "삼각형 하나만으로는 합동을 쓸 수 없어요. 선을 하나 그어 삼각형을 **둘로 나눠야** 비교할 짝이 생겨요. 꼭지각의 이등분선을 그으면 '같은 변, 같은 각, 공통인 변'이 차례로 놓여 SAS 합동을 바로 쓸 수 있어요.",
        },
        { type: "widget", widget: "IsoscelesBaseAngles", params: { mode: "apex", apex: 60, bisector: true, lock: ["bisector"] }, caption: "선분 AD 양쪽의 두 삼각형이 늘 포개어질 모양인지 보세요." },
      ],
      children: [
        {
          id: "why-midpoint-line",
          question: "A와 밑변의 중점을 이어도 되나요?",
          answer: [
            {
              type: "text",
              md: "돼요. 밑변 BC의 중점을 M이라고 하면 $\\overline{AB} = \\overline{AC}$, $\\overline{BM} = \\overline{CM}$, $\\overline{AM}$은 공통이라 세 변이 각각 같아요. SSS 합동으로 $\\angle B = \\angle C$가 나와요. 길은 달라도 결론은 같아요.",
            },
          ],
          children: [
            {
              id: "why-perpendicular-line",
              question: "A에서 밑변에 수선을 내려도 되나요?",
              answer: [
                {
                  type: "text",
                  md: "이번에는 조금 달라요. 수선의 발을 H라고 하면 $\\overline{AB} = \\overline{AC}$, $\\overline{AH}$는 공통, $\\angle AHB = \\angle AHC = 90^\\circ$예요. 그런데 직각이 두 변 사이에 **끼어 있지 않아서** SAS가 아니에요. 중1의 세 조건으로는 안 되고, 바로 다음에 배우는 **직각삼각형의 합동 조건**이 있어야 해요.",
                },
              ],
              leadsTo: "m1-triangle-congruence",
            },
          ],
        },
      ],
    },
    {
      id: "why-equilateral",
      question: "정삼각형도 이등변삼각형이에요?",
      answer: [
        {
          type: "text",
          md: "네. 이등변삼각형은 '두 변의 길이가 같은 삼각형'이고, 정삼각형은 세 변이 다 같으니 그 조건을 넉넉히 만족해요. 덕분에 정삼각형의 세 각이 같은 것도 설명돼요. $\\overline{AB} = \\overline{AC}$이니 $\\angle B = \\angle C$, $\\overline{BA} = \\overline{BC}$이니 $\\angle A = \\angle C$예요. 세 각이 모두 같고 합이 $180^\\circ$이니 하나는 $60^\\circ$예요.",
        },
      ],
      children: [
        {
          id: "why-angle-sum",
          question: "세 내각의 합은 왜 $180^\\circ$였죠?",
          answer: [
            {
              type: "text",
              md: "한 꼭짓점을 지나고 마주 보는 변에 평행한 직선을 그으면, 엇각의 크기가 같아서 세 내각이 그 직선 위에 나란히 모여요. 일직선이 되니 합이 $180^\\circ$예요.",
            },
          ],
          leadsTo: "m1-parallel-lines",
        },
      ],
    },
    {
      id: "why-converse",
      question: "'두 변이 같으면 두 각이 같다'와 '두 각이 같으면 두 변이 같다'는 같은 말 아니에요?",
      answer: [
        {
          type: "text",
          md: "다른 말이에요. 앞뒤를 바꾼 문장은 따로 확인해야 해요. 예를 들어 '정사각형이면 네 변의 길이가 같다'는 참이지만, 거꾸로 '네 변의 길이가 같으면 정사각형이다'는 거짓이에요. 찌그러진 마름모가 있으니까요. 이등변삼각형은 다행히 거꾸로도 참이고, 그래서 한 번 더 증명했어요.",
        },
      ],
      children: [
        {
          id: "why-converse-asa",
          question: "거꾸로를 증명할 때는 왜 SAS가 아니라 ASA예요?",
          answer: [
            {
              type: "text",
              md: "이번에는 두 변이 같다는 것을 **아직 모르기** 때문이에요. 아는 것은 각뿐이에요. 이등분선으로 생긴 두 각, 처음에 주어진 두 각, 그리고 공통인 변 AD. 그래서 각 둘과 변 하나로 쓰는 ASA 합동이 맞는 도구예요.",
            },
          ],
          leadsTo: "m1-triangle-congruence",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "base-angle",
      title: "밑각 구하기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$\\overline{AB} = \\overline{AC}$인 이등변삼각형 ABC에서 $\\angle A = 50^\\circ$예요. $\\angle C$는 몇 도일까요?",
        answer: 65,
        unit: "°",
        hints: ["두 밑각의 크기는 같아요."],
        explain: "$\\angle B = \\angle C$이고 둘의 합이 $180^\\circ - 50^\\circ = 130^\\circ$이므로 $\\angle C = 65^\\circ$예요.",
      },
    },
    {
      id: "apex-angle",
      title: "꼭지각 구하기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$\\overline{AB} = \\overline{AC}$인 이등변삼각형 ABC에서 $\\angle B = 72^\\circ$예요. $\\angle A$는 몇 도일까요?",
        answer: 36,
        unit: "°",
        hints: ["$\\angle C$의 크기부터 구해 보세요."],
        explain: "$\\angle C = \\angle B = 72^\\circ$이므로 $\\angle A = 180^\\circ - 72^\\circ \\times 2 = 36^\\circ$예요.",
      },
    },
    {
      id: "make-base-55",
      title: "밑각을 $55^\\circ$로",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "꼭지각을 조절해서 **밑각이 $55^\\circ$**인 이등변삼각형을 만들어 보세요.",
        widget: "IsoscelesBaseAngles",
        params: { mode: "apex", apex: 40, lock: ["bisector"] },
        goal: (s) => {
          const t = iso(s);
          return !!t && t.mode === "apex" && t.angB === 55;
        },
        hints: ["밑각 두 개를 더하면 몇 도인가요?", "꼭지각은 $180^\\circ$에서 두 밑각의 합을 뺀 값이에요."],
        explain: "두 밑각의 합이 $55^\\circ \\times 2 = 110^\\circ$이므로 꼭지각은 $180^\\circ - 110^\\circ = 70^\\circ$예요.",
      },
    },
    {
      id: "exterior-angle",
      title: "외각이 주어졌을 때",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$\\overline{AB} = \\overline{AC}$인 이등변삼각형 ABC에서 꼭짓점 C의 외각의 크기가 $110^\\circ$예요. $\\angle A$는 몇 도일까요?",
        figure: {
          anim: "M2FigIsoscelesExterior",
          alt: "꼭짓점 A가 위에, 밑변 BC가 아래에 있는 삼각형 ABC예요. 변 AB와 변 AC에 길이가 같다는 표시가 있어요. 변 BC를 C 쪽으로 늘인 점선과 변 AC 사이의 각은 110도이고, 각 A에 물음표가 표시돼 있어요.",
        },
        answer: 40,
        unit: "°",
        hints: ["한 꼭짓점에서 내각과 외각의 합은 $180^\\circ$예요.", "$\\angle C$를 구하면 $\\angle B$도 알 수 있어요."],
        explain: "$\\angle C = 180^\\circ - 110^\\circ = 70^\\circ$이고 $\\angle B = \\angle C = 70^\\circ$예요. 그래서 $\\angle A = 180^\\circ - 140^\\circ = 40^\\circ$예요.",
      },
    },
    {
      id: "right-isosceles",
      title: "직각이등변삼각형 만들기",
      level: 3,
      question: {
        kind: "puzzle",
        prompt: "꼭짓점 A를 끌어 $\\overline{AB} = \\overline{AC}$이면서 **꼭지각 $\\angle A$가 $90^\\circ$**인 삼각형을 만들어 보세요. (밑변 BC의 길이는 6이에요.)",
        widget: "IsoscelesBaseAngles",
        params: { mode: "free", A: [-2, 4], bisector: true },
        goal: (s) => {
          const t = iso(s);
          return !!t && t.mode === "free" && t.isosceles && Math.abs(t.angA - 90) < 1e-3;
        },
        hints: ["꼭지각이 $90^\\circ$이면 밑각은 몇 도여야 하나요?", "꼭지각의 이등분선 AD를 그으면 △ABD의 세 각은 $45^\\circ$, $45^\\circ$, $90^\\circ$예요. 그러면 △ABD도 이등변삼각형이에요."],
        explain: "밑각은 $(180^\\circ - 90^\\circ) \\div 2 = 45^\\circ$예요. 꼭지각의 이등분선 AD는 밑변을 수직이등분하므로 $\\overline{BD} = 3$이고, $\\triangle ABD$에서 $\\angle B = \\angle BAD = 45^\\circ$이니 $\\overline{AD} = \\overline{BD} = 3$이에요. A를 밑변의 한가운데에서 3칸 위에 두면 돼요.",
      },
    },
    {
      id: "three-equal-segments",
      title: "같은 길이가 세 번",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$\\overline{AB} = \\overline{AC}$인 이등변삼각형 ABC의 변 AC 위에 점 D가 있고, $\\overline{AD} = \\overline{BD} = \\overline{BC}$예요. $\\angle A$는 몇 도일까요?",
        figure: {
          anim: "M2FigThreeEqualSegments",
          alt: "꼭짓점 A가 위에, 밑변 BC가 아래에 있는 뾰족한 이등변삼각형 ABC예요. 변 AC 위에 점 D가 있고 선분 BD가 그어져 있어요. 선분 AD, BD, BC에 길이가 같다는 표시가 있고, 각 A에 물음표가 표시돼 있어요.",
        },
        answer: 36,
        unit: "°",
        hints: [
          "$\\angle A = x$라고 놓아요. $\\triangle DAB$는 $\\overline{DA} = \\overline{DB}$인 이등변삼각형이에요.",
          "$\\angle BDC$는 $\\triangle ABD$의 외각이에요. 그리고 $\\triangle BCD$도 이등변삼각형이에요.",
          "세 내각 $\\angle A$, $\\angle ABC$, $\\angle C$를 모두 $x$로 나타내 더해 보세요.",
        ],
        explain: "$\\angle A = x$라고 하면 $\\overline{DA} = \\overline{DB}$이므로 $\\angle ABD = x$이고, 외각 $\\angle BDC = x + x = 2x$예요. $\\overline{BD} = \\overline{BC}$이므로 $\\angle C = \\angle BDC = 2x$, 또 $\\overline{AB} = \\overline{AC}$이므로 $\\angle ABC = \\angle C = 2x$예요. 세 내각의 합에서 $x + 2x + 2x = 180^\\circ$, $x = 36^\\circ$예요.",
      },
    },
  ],

  outro: [
    {
      scene: "workshop",
      actors: [{ who: "harin", mood: "happy", pose: "point" }],
      prop: { anim: "M2IsoscelesFold" },
      lines: [{ who: "harin", text: "각은 따로 맞춰야 하는 줄 알았어. 그런데 접으니 B가 C에 꼭\u00a0닿아!" }],
    },
    {
      scene: "workshop",
      actors: [{ who: "doyun", mood: "surprised" }, { who: "worker", name: "목수", mood: "proud" }],
      lines: [
        { who: "doyun", text: "그래서 각도기가 필요 없으셨군요!" },
        { who: "worker", text: "두 변의 길이가 같으면 두\u00a0밑각의 크기도 같으니까요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "M2IsoscelesFold" },
    tex: "\\angle B = \\angle C",
    line: "이등변삼각형은 꼭지각의 이등분선으로 접으면 꼭 포개어져요. 그래서 두 밑각의 크기가 같아요.",
  },
};

export default lesson;
