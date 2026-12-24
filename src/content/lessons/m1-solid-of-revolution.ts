/**
 * 회전체(중1, 입체도형의 성질).
 * 위젯: RevolutionSpinner
 * 문제 그림: M1FigSpinRect(회전축과 돌리기 전의 직사각형), E6FigSpinPaper(직각삼각형). 돌린 입체와 단면은 그리지 않는다.
 * 레슨 내내 한 그림: 물레. 회전축 오른쪽에 놓인 "옆모습 절반"을 축 둘레로 한 바퀴 돌리면 입체가 된다.
 */
import type { Lesson } from "@/content/types";
import type { RevolutionState } from "@/widgets/RevolutionSpinner";

const rev = (s: unknown): RevolutionState | null =>
  s && typeof s === "object" && "sweep" in s && "solid" in s ? (s as RevolutionState) : null;
const eq = (a: number | null, b: number) => a !== null && Math.abs(a - b) < 1e-9;

const lesson: Lesson = {
  conceptId: "m1-solid-of-revolution",

  hook: {
    title: "물레 위의 흙덩이",
    comic: [
      {
        scene: "workshop",
        narration: "도자기 공방 체험",
        actors: [{ who: "teacher", name: "도예 선생님", mood: "happy" }, { who: "junho", mood: "surprised" }],
        lines: [
          { who: "teacher", text: "물레를 돌리며 옆모습만 손으로 잡으면 둥근 그릇이 돼요." },
          { who: "junho", text: "손은 한쪽에만 댔는데 그릇 전체가 생겼어요!" },
        ],
      },
      {
        scene: "workshop",
        actors: [{ who: "teacher", name: "도예 선생님" }, { who: "harin", mood: "thinking" }],
        lines: [
          { who: "teacher", text: "다 빚은 그릇을 실로 세로로 반\u00a0갈라 볼게요. 한가운데를 지나게요." },
          { who: "harin", text: "한쪽 옆모습만 잡았으니, 자른 면에도 그 모양 하나만 나오겠죠?" },
        ],
      },
      {
        scene: "workshop",
        actors: [{ who: "doyun", mood: "thinking", pose: "think" }, { who: "teacher", name: "도예 선생님", mood: "happy" }],
        lines: [
          { who: "doyun", text: "어? 반대쪽에도 흙이 있었는데…" },
          { who: "teacher", text: "옆모습이 한\u00a0바퀴 도는 동안, 반대쪽에는 무엇이 지나갔을까요?" },
        ],
      },
    ],
    md: "아래에서 직사각형을 회전축 둘레로 돌려 보세요. 어떤 입체가 될까요? 다른 도형도 골라 보세요.",
    widget: { widget: "RevolutionSpinner", params: { shape: "rect", shapes: ["rect", "tri", "semi"], editable: false, section: false } },
  },

  steps: [
    {
      id: "what-revolution",
      title: "돌려서 만드는 입체: 회전체",
      blocks: [
        {
          type: "widget",
          widget: "RevolutionSpinner",
          params: { shape: "tri", shapes: ["rect", "tri"], editable: false, section: false },
          caption: "물레를 돌리듯 직각삼각형을 세로 축 둘레로 돌려 보세요. 직사각형도 돌려 보세요. 어느 변이 지나간 자리가 옆면이 되나요?",
        },
        {
          type: "text",
          md: `물레 위의 흙처럼, 평면도형을 한 직선 둘레로 **한 바퀴 돌려** 만든 입체를 **회전체**라고 해요. 물레의 가운데 막대처럼 도형이 도는 중심이 되는 직선이 **회전축**이에요.

돌면서 **옆면을 그려 내는 변**을 **모선**이라고 해요. 직사각형에서는 회전축과 마주 보는 변, 직각삼각형에서는 빗변이 모선이에요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "직각삼각형을 **직각을 낀 한 변**을 회전축으로 하여 한 바퀴 돌리면 어떤 입체가 될까요?",
            choices: ["원기둥", "원뿔", "구", "삼각뿔"],
            answer: 1,
            hints: ["회전축에 붙은 꼭짓점은 제자리에서 돌고, 축에서 먼 꼭짓점은 원을 그려요."],
            explain: "축 위의 꼭짓점은 원뿔의 꼭짓점이 되고, 축에 수직인 변이 돌아 밑면인 원을, 빗변이 돌아 옆면을 만들어요. 그래서 **원뿔**이에요. 이때 빗변이 원뿔의 모선이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "회전체 = 평면도형을 **회전축** 둘레로 한 바퀴 돌린 입체. 원기둥·원뿔의 옆면을 만드는 선분이 **모선**이에요.",
        },
      ],
    },
    {
      id: "frustum-sphere",
      title: "원뿔대와 구",
      blocks: [
        {
          type: "widget",
          widget: "RevolutionSpinner",
          params: { shape: "trap", shapes: ["trap", "semi"], editable: false, section: false },
          caption: "사다리꼴을 돌려 보세요. 화분이나 양동이를 닮았나요? 반원도 돌려 보세요. 무엇이 되나요?",
        },
        {
          type: "text",
          md: `사다리꼴을 돌려 생긴 양동이 모양이 **원뿔대**예요. 원뿔의 꼭대기를 밑면과 평행하게 잘라 낸 모양이라 이런 이름이 붙었어요. 위아래 두 변이 각각 돌아 크기가 다른 두 밑면(원)이 돼요.

반원을 **지름**을 회전축으로 하여 돌리면 공 모양, 곧 **구**가 생겨요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "원뿔대에 대한 설명으로 옳은 것은 무엇일까요?",
            choices: ["두 밑면이 합동인 원이에요", "두 밑면은 평행하고 크기가 다른 원이에요", "옆면이 평평한 사다리꼴이에요", "꼭짓점이 하나 있어요"],
            answer: 1,
            hints: ["사다리꼴의 위·아래 두 변이 각각 돌아서 밑면이 돼요. 두 변의 길이를 견주어 보세요."],
            explain: "사다리꼴의 평행한 두 변이 돌아 두 밑면을 만들어요. 두 변은 길이가 다르니 두 밑면은 **평행하고 크기가 다른 원**이에요. 옆면은 굽은 면이고, 원뿔의 꼭짓점 부분은 잘려 나가서 없어요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "사다리꼴(두 내각이 직각) → **원뿔대**, 반원(지름이 축) → **구**. 원뿔대의 두 밑면은 평행하지만 합동이 아니에요.",
        },
      ],
    },
    {
      id: "reshape",
      title: "도형을 바꾸면 입체도 바뀌어요",
      blocks: [
        {
          type: "widget",
          widget: "RevolutionSpinner",
          params: { shape: "hole", shapes: ["hole", "kite", "rect"], sweep: 360, section: false },
          caption: "도형의 꼭짓점을 끌어 다양한 회전체를 만들어 보세요. 입체 그림을 끌어 돌리며 안쪽도 들여다보세요.",
        },
        {
          type: "text",
          md: "**떨어진 직사각형**처럼 회전축에서 떨어진 도형을 돌리면 축 둘레가 비어서 **가운데가 뚫린** 입체가 돼요. **삼각형**처럼 두 꼭짓점은 축 위에, 한 꼭짓점은 축에서 떨어져 있으면 원뿔 두 개를 밑면끼리 붙인 모양이 돼요. 꼭짓점 하나만 옮겨도 입체가 달라져요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "직사각형의 꼭짓점을 하나만 옮겨서, 한 바퀴 돌렸을 때 **원뿔대**가 되게 만들어 보세요.",
            widget: "RevolutionSpinner",
            params: { shape: "rect", shapes: ["rect"], sweep: 360, section: false },
            goal: (s) => {
              const m = rev(s);
              return !!m && m.complete && m.solid === "frustum";
            },
            hints: ["원뿔대를 만드는 평면도형은 어떤 사각형이었나요?", "축에서 먼 위쪽 꼭짓점을 같은 높이에서 축 쪽으로 옮겨 보세요."],
            explain: "축에서 먼 꼭짓점 하나를 같은 높이에서 옆으로 옮기면 위·아래 변의 길이가 다른 사다리꼴(두 내각이 직각)이 돼요. 이것을 돌리면 두 밑면의 크기가 다른 **원뿔대**가 돼요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "도형이 회전축에서 **떨어져 있으면** 축 둘레가 비어서 가운데가 뚫린 입체가 돼요. 같은 도형이라도 **어느 직선을 축으로 하느냐**에 따라 회전체가 달라져요.",
        },
      ],
    },
    {
      id: "perp-section",
      title: "회전축에 수직으로 자르면",
      blocks: [
        {
          type: "text",
          md: "회전체를 한 바퀴 다 돌린 뒤 '축에 수직'을 골라 자르는 높이를 바꿔 보세요. 어느 회전체든 단면이 어떤 모양인가요?",
        },
        {
          type: "widget",
          widget: "RevolutionSpinner",
          params: { shape: "trap", sweep: 360 },
          caption: "도형을 바꾸고 '축에 수직'을 골라 여러 높이에서 잘라 보세요. 평면도형 그림에서 파란 선분이 단면 원의 반지름이 돼요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "원뿔을 회전축에 수직인 평면으로 자를 때, 단면에 대한 설명으로 옳은 것은 무엇일까요?",
            choices: ["항상 이등변삼각형이에요", "항상 원이고, 꼭짓점에 가까울수록 작아요", "항상 크기가 같은 원이에요", "자르는 높이에 따라 원이 되기도 하고 삼각형이 되기도 해요"],
            answer: 1,
            hints: ["평면도형 그림에서 가로로 자른 선분이 단면 원의 반지름이에요. 위로 갈수록 그 선분은 어떻게 되나요?"],
            explain: "회전축에 수직인 평면으로 자르면 단면은 항상 **원**이에요. 원뿔에서는 꼭짓점에 가까울수록 자른 선분이 짧아지니 원의 반지름도 작아져요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "회전체를 **회전축에 수직인 평면**으로 자르면 단면의 경계는 항상 **원**이에요. (도형이 축에서 떨어져 있으면 가운데가 빈 고리 모양이 돼요.)",
        },
      ],
    },
    {
      id: "axial-section",
      title: "회전축을 품은 평면으로 자르면",
      blocks: [
        {
          type: "text",
          md: "이번에는 '축을 품은'을 골라 회전축을 포함하는 평면으로 잘라 보세요. 단면은 처음 도형과 어떤 관계가 있나요?",
        },
        {
          type: "widget",
          widget: "RevolutionSpinner",
          params: { shape: "tri", sweep: 360 },
          caption: "도형을 바꿔 가며 '축을 품은' 단면을 보세요. 평면도형 그림에 나타난 점선 도형은 무엇인가요?",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "원뿔을 회전축을 포함하는 평면으로 자른 단면은 어떤 도형일까요?",
            choices: ["원", "직사각형", "이등변삼각형", "사다리꼴"],
            answer: 2,
            hints: ["처음 직각삼각형과, 그것을 회전축에 대해 뒤집은 직각삼각형을 붙여 보세요."],
            explain: "회전축을 품은 평면으로 자르면 처음 직각삼각형과 그것을 축에 대해 뒤집은 직각삼각형이 붙은 모양이 나와요. 두 빗변(모선)의 길이가 같으니 **이등변삼각형**이에요.",
          },
        },
        { type: "anim", anim: "M1RevolutionMirror" },
        {
          type: "check",
          key: "axial-section.see",
          question: {
            kind: "choice",
            prompt: "회전축에서 **떨어진** 직사각형을 한 바퀴 돌려 가운데가 뚫린 입체를 만들었어요. 이 입체를 회전축을 포함하는 평면으로 자르면 단면은 어떤 모양일까요?",
            figure: {
              anim: "M1FigSpinRect",
              params: { width: 2.2, height: 4, gap: 1.6 },
              alt: "세로로 곧게 선 회전축과, 그 오른쪽에 조금 떨어져 놓인 직사각형 하나가 있어요. 회전축 위쪽에는 도는 방향을 나타내는 화살표가 있어요.",
            },
            choices: ["처음 직사각형 하나", "회전축 양쪽에 하나씩, 떨어져 있는 합동인 직사각형 두 개", "회전축까지 꽉 찬 커다란 직사각형 하나", "가운데가 빈 고리 모양"],
            answer: 1,
            hints: ["처음 직사각형이 반 바퀴 돌면 어디에 오나요?", "회전축 둘레는 비어 있어요. 그 자리는 잘라도 단면이 생기지 않아요."],
            explain: "반 바퀴 돌면 회전축 반대쪽에 뒤집힌 직사각형이 와요. 회전축 둘레는 비어 있으니, 단면은 양쪽에 하나씩 떨어져 있는 합동인 직사각형 두 개예요. 이 단면도 회전축이 대칭축인 선대칭도형이에요. 고리 모양은 회전축에 **수직**인 평면으로 자를 때 나와요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "회전체를 **회전축을 포함하는 평면**으로 자르면 단면은 처음 도형을 축에 대해 뒤집어 붙인 모양, 곧 **회전축을 대칭축으로 하는 선대칭도형**이에요. 원기둥은 직사각형, 원뿔은 이등변삼각형, 원뿔대는 사다리꼴, 구는 원이에요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-use-revolution",
      question: "회전체는 어디에 써요?",
      answer: [
        {
          type: "text",
          md: `도자기를 빚는 물레처럼, 공장의 **선반**이라는 기계는 쇠막대를 빙글빙글 돌리면서 칼날을 대어 깎아요. 칼날이 그리는 옆모습 하나만 정하면 나사, 축, 야구 방망이 같은 둥근 물건이 만들어져요.

컴퓨터로 3D 모양을 그릴 때도 옆모습 절반을 그리고 '회전' 명령을 쓰면 컵이나 꽃병이 한 번에 만들어져요.`,
        },
      ],
      children: [
        {
          id: "why-half-profile",
          question: "왜 옆모습의 '절반'만 그려요?",
          answer: [
            {
              type: "text",
              md: "회전축의 한쪽에 있는 도형이 한 바퀴 돌면 반대쪽은 저절로 채워져요. 그래서 축 한쪽의 절반만 그리면 돼요. 회전축을 품은 평면으로 자른 단면이 처음 도형을 뒤집어 붙인 모양인 것도 이 때문이에요.",
            },
          ],
          leadsTo: "e6-cylinder",
        },
      ],
    },
    {
      id: "why-circle-section",
      question: "축에 수직으로 자르면 왜 늘 원이에요?",
      answer: [
        {
          type: "text",
          md: "도형 위의 점 하나하나는 회전축 둘레를 돌며 **원**을 그려요. 이 원은 모두 회전축에 수직인 평면 위에 놓여요. 그래서 회전축에 수직인 평면으로 자르면 그 높이에 있던 점들이 그린 원이 그대로 단면에 나타나요.",
        },
      ],
      children: [
        {
          id: "why-ring",
          question: "가운데가 빈 고리 모양도 원이라고 할 수 있어요?",
          answer: [
            {
              type: "text",
              md: "고리 모양은 중심이 같은 큰 원과 작은 원 사이의 부분이에요. 단면 자체는 원이 아니지만 **경계는 원**이에요. 그래서 교과서에서는 '단면의 경계가 원'이라고 말해요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-symmetric",
      question: "축을 품은 단면은 왜 선대칭도형이에요?",
      answer: [
        {
          type: "text",
          md: "회전축을 품은 평면은 회전체를 정확히 반대쪽 두 곳에서 지나요. 한쪽에는 처음 도형이, 반대쪽에는 반 바퀴 돈 도형이 놓여 있어요. 반 바퀴 돈 도형을 평면 위에서 보면 처음 도형을 회전축에 대해 뒤집은 모양이라서, 두 쪽이 축을 사이에 두고 꼭 포개져요.",
        },
      ],
      children: [
        {
          id: "why-section-size",
          question: "축을 품은 단면은 어느 방향으로 잘라도 같아요?",
          answer: [
            {
              type: "text",
              md: "네. 회전체는 축 둘레로 얼마만큼 돌려도 처음과 똑같은 모양이라서, 회전축을 품은 평면이라면 어느 방향이든 단면이 모두 **합동**이에요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-sphere-axis",
      question: "구는 회전축이 하나뿐이에요?",
      answer: [
        {
          type: "text",
          md: "아니에요. 반원은 지름을 축으로 돌리는데, 구는 중심을 지나는 어떤 직선을 축으로 생각해도 똑같은 구가 돼요. 그래서 구의 회전축은 **셀 수 없이 많아요**.",
        },
      ],
      children: [
        {
          id: "why-sphere-any-cut",
          question: "그럼 구는 어떻게 잘라도 단면이 원이에요?",
          answer: [
            {
              type: "text",
              md: "네. 어떤 평면으로 잘라도 그 평면에 수직인 회전축을 고를 수 있으니 단면은 늘 원이에요. 중심을 지나게 자를 때 단면이 가장 커요. 지구본의 적도가 그런 단면의 둘레예요.",
            },
          ],
          leadsTo: "e6-cone-sphere",
        },
      ],
    },
    {
      id: "why-generatrix",
      question: "'모선'은 왜 그런 이름이에요?",
      answer: [
        {
          type: "text",
          md: "모선의 '모(母)'는 '어머니'라는 뜻이에요. 돌면서 옆면을 **만들어 내는** 선분이라서 이런 이름이 붙었어요. 원뿔에서는 꼭짓점과 밑면의 둘레 위의 한 점을 이은 선분이 모두 모선이에요.",
        },
      ],
      children: [
        {
          id: "why-cone-parts",
          question: "원뿔의 높이와 모선은 어떻게 달라요?",
          answer: [
            {
              type: "text",
              md: "높이는 꼭짓점에서 밑면에 **수직으로** 내린 선분의 길이, 모선은 꼭짓점에서 밑면의 **둘레**까지 비스듬히 이은 선분이에요. 직각삼각형을 돌린 원뿔이라면 높이는 회전축 위의 변, 모선은 빗변이니 모선이 높이보다 길어요.",
            },
          ],
          leadsTo: "e6-cone-sphere",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "not-revolution",
      title: "회전체가 아닌 것",
      level: 1,
      question: {
        kind: "choice",
        prompt: "다음 중 회전체가 **아닌** 것은 무엇일까요?",
        choices: ["원뿔대", "구", "삼각뿔", "원기둥"],
        answer: 2,
        hints: ["회전체를 회전축에 수직으로 자르면 단면이 원이에요."],
        explain: "삼각뿔은 면이 모두 삼각형인 다면체예요. 회전축에 수직으로 잘라도 원이 나오지 않으니 회전체가 아니에요.",
      },
    },
    {
      id: "cylinder-axial",
      title: "원기둥의 단면",
      level: 1,
      question: {
        kind: "choice",
        prompt: "원기둥을 회전축을 포함하는 평면으로 자른 단면은 어떤 도형일까요?",
        choices: ["원", "직사각형", "삼각형", "사다리꼴"],
        answer: 1,
        hints: ["원기둥을 만든 직사각형을 회전축에 대해 뒤집어 붙여 보세요."],
        explain: "처음 직사각형과 뒤집은 직사각형을 붙이면 큰 **직사각형**이 돼요. 가로는 밑면의 지름, 세로는 원기둥의 높이예요.",
      },
    },
    {
      id: "make-cylinder-2-3",
      title: "주문 제작 원기둥",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "꼭짓점을 옮겨 한 바퀴 돌렸을 때 **밑면의 반지름이 2, 높이가 3인 원기둥**이 되게 만들어 보세요.",
        widget: "RevolutionSpinner",
        params: { shape: "rect", shapes: ["rect"], sweep: 360, section: false },
        goal: (s) => {
          const m = rev(s);
          return !!m && m.complete && m.solid === "cylinder" && eq(m.r, 2) && eq(m.h, 3);
        },
        hints: ["밑면의 반지름은 회전축에서 떨어진 거리, 높이는 축 위의 변의 길이예요.", "축에서 먼 두 꼭짓점을 축에서 2만큼 떨어지게, 위의 두 꼭짓점은 아래보다 3만큼 높게 옮겨요."],
        explain: "직사각형의 가로(축에서 떨어진 거리)가 밑면의 반지름, 회전축 위의 세로가 높이가 돼요. 가로 2, 세로 3인 직사각형을 돌리면 밑면의 반지름이 2, 높이가 3인 원기둥이에요.",
      },
    },
    {
      id: "axial-area",
      title: "단면의 넓이",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "가로 3 cm, 세로 5 cm인 직사각형을 세로 변을 회전축으로 하여 돌렸어요. 이 회전체를 회전축을 포함하는 평면으로 자른 단면의 넓이는 몇 $\\text{cm}^2$일까요?",
        figure: {
          anim: "M1FigSpinRect",
          params: { width: 3, height: 5, labels: true },
          alt: "세로로 곧게 선 회전축에 직사각형의 세로 변이 붙어 있어요. 직사각형의 가로에 3 cm, 세로에 5 cm라고 적혀 있고, 회전축 위쪽에는 도는 방향을 나타내는 화살표가 있어요.",
        },
        answer: 30,
        unit: "cm²",
        hints: ["단면은 처음 직사각형과 뒤집은 직사각형을 붙인 모양이에요.", "가로가 $3 \\times 2 = 6$ cm가 돼요."],
        explain: "단면은 가로 $3 \\times 2 = 6$ cm, 세로 5 cm인 직사각형이니 넓이는 $6 \\times 5 = 30\\,(\\text{cm}^2)$예요.",
      },
    },
    {
      id: "make-frustum-1-3",
      title: "주문 제작 원뿔대",
      level: 3,
      question: {
        kind: "puzzle",
        prompt: "꼭짓점을 옮겨 **두 밑면의 반지름이 3과 1, 높이가 4인 원뿔대**를 만들어 보세요.",
        widget: "RevolutionSpinner",
        params: { shape: "rect", shapes: ["rect"], points: [[0, 0.5], [2, 0.5], [2, 3.5], [0, 3.5]], sweep: 360, section: false },
        goal: (s) => {
          const m = rev(s);
          if (!m || !m.complete || m.solid !== "frustum" || m.r === null || m.r2 === null) return false;
          const pair = [m.r, m.r2].sort((a, b) => a - b);
          return eq(pair[0], 1) && eq(pair[1], 3) && eq(m.h, 4);
        },
        hints: ["원뿔대를 만드는 사다리꼴은 회전축 위에 한 변이 있고, 위·아래 변이 축에 수직이에요.", "아래 변의 길이를 3, 위 변의 길이를 1, 축 위의 변의 길이를 4로 맞춰요."],
        explain: "회전축 위의 변이 4, 축에 수직인 아래 변이 3, 위 변이 1인 사다리꼴을 돌리면 두 밑면의 반지름이 3과 1, 높이가 4인 원뿔대가 돼요.",
      },
    },
    {
      id: "cone-axial-area",
      title: "원뿔의 단면",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "직각을 낀 두 변의 길이가 3 cm, 4 cm인 직각삼각형을 길이가 4 cm인 변을 회전축으로 하여 돌렸어요. 이 원뿔을 회전축을 포함하는 평면으로 자른 단면의 넓이는 몇 $\\text{cm}^2$일까요?",
        figure: {
          anim: "E6FigSpinPaper",
          params: { paper: "triangle", height: 4, radius: 3 },
          alt: "세로로 곧게 선 회전축에 직각삼각형이 붙어 있어요. 회전축에 붙은 변에 4 cm, 바닥에 놓인 변에 3 cm라고 적혀 있고, 두 변이 만나는 곳에 직각 표시가 있어요.",
        },
        answer: 12,
        unit: "cm²",
        hints: ["단면은 이등변삼각형이에요. 밑변과 높이를 찾아요.", "밑변은 밑면의 지름 $3 \\times 2$, 높이는 4예요."],
        explain: "단면은 밑변이 $3 \\times 2 = 6$ cm, 높이가 4 cm인 이등변삼각형이에요. 넓이는 $\\frac{1}{2} \\times 6 \\times 4 = 12\\,(\\text{cm}^2)$예요.",
      },
    },
  ],

  outro: [
    {
      scene: "workshop",
      actors: [{ who: "harin", mood: "surprised" }, { who: "doyun", mood: "happy" }],
      lines: [
        { who: "harin", text: "반\u00a0바퀴 돌면 옆모습이 반대쪽에 뒤집혀 오네! 자른 면은 하나가 아니라 양쪽이야." },
        { who: "doyun", text: "가운데 선을 따라 접으면 꼭 겹치겠다." },
      ],
    },
    {
      scene: "workshop",
      actors: [{ who: "teacher", name: "도예 선생님", mood: "happy" }, { who: "junho", mood: "proud" }],
      lines: [
        { who: "teacher", text: "그 가운데 선이 회전축이에요. 축을 품은 단면은 언제나 선대칭도형이지요." },
        { who: "junho", text: "물레는 반만 잡아도 나머지 반을 그려 주네요!" },
      ],
    },
  ],
  summary: {
    picture: { anim: "M1RevolutionMirror" },
    line: "축에 수직으로 자르면 원, 축을 품게 자르면 축이 대칭축인 선대칭도형이에요.",
  },
};

export default lesson;
