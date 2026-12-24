/**
 * 직선과 평면의 위치 관계(고3 기하, 공간도형).
 * 레슨 내내 쓰는 그림: 정육면체 방(모서리 = 직선, 면 = 평면)과 바닥에 세운 막대.
 * - 꼬인 위치의 두 직선은 한쪽을 평행이동(분홍 점선)해 만나게 한 뒤 각을 잰다.
 * - 막대(직선)가 바닥(평면)에 수직인지는 바닥의 '만나는 두 직선'(빨강·파랑)만 확인하면 된다.
 * - 두 평면이 이루는 각은 교선에 수직으로 그은 두 반직선의 사잇각(노트북 펼치기).
 * 위젯: H3SpaceCubeLines(정육면체 속 두 직선), H3SpacePoleFloor(pole: 막대 / hinge: 두 판)
 */
import type { Lesson } from "@/content/types";
import type { H3SpaceCubeLinesState } from "@/widgets/H3SpaceCubeLines";

const cube = (s: unknown): H3SpaceCubeLinesState | null => (s && typeof s === "object" && "relation" in s ? (s as H3SpaceCubeLinesState) : null);

const lesson: Lesson = {
  conceptId: "h3-space-lines-planes",

  hook: {
    title: "기둥이 똑바로 섰는지 어떻게 알까요?",
    comic: [
      {
        scene: "workshop",
        actors: [{ who: "worker", name: "목수", mood: "happy", pose: "point" }, { who: "harin", mood: "surprised" }],
        prop: { item: "ruler", label: "직각자" },
        lines: [
          { who: "worker", text: "기둥에 직각자를 대 보고, 방향을 바꿔 한 번 더 대요." },
          { who: "harin", text: "벌써 딱 맞던데, 왜 한 번 더 대요?" },
        ],
      },
      {
        scene: "workshop",
        actors: [{ who: "minseo", mood: "neutral" }, { who: "doyun", mood: "thinking", pose: "think" }],
        lines: [
          { who: "minseo", text: "한 번을 꼼꼼히 재서 정확히 $90^\\circ$면 똑바로 선\u00a0거지. 또 댈 필요는 없어." },
          { who: "doyun", text: "내 텐트 기둥은 앞에서 볼 땐 곧았는데, 옆에서 보니 기울어 있었어." },
        ],
      },
      {
        scene: "workshop",
        actors: [{ who: "harin", mood: "thinking", pose: "point" }, { who: "minseo", mood: "thinking" }],
        lines: [{ who: "harin", text: "사방을 다 댈 수도 없잖아. 직각자를 몇\u00a0번 대야 똑바로 섰다고 할 수 있을까?" }],
      },
    ],
    md: "아래 주황 막대가 기둥이에요. 막대를 이리저리 기울이며 바닥의 빨강·파랑·회색 직선과 이루는 각을 보세요.",
    widget: { widget: "H3SpacePoleFloor", params: { mode: "pole", tx: 0, ty: 20 } },
  },

  steps: [
    {
      id: "plane-decide",
      title: "평면은 언제 하나로 정해질까요?",
      blocks: [
        {
          type: "widget",
          widget: "H3SpaceCubeLines",
          params: { a: "AE", b: "CG", plane: ["A", "C", "G", "E"], moveToggle: false },
          caption: "파랑 AE와 분홍 CG는 평행해요. 두 직선을 모두 품는 평면(초록)은 몇 개일까요? 돌려 보며 생각해 보세요.",
        },
        {
          type: "text",
          md: `다리가 셋인 카메라 삼각대는 울퉁불퉁한 땅에서도 흔들리지 않아요. 다리 끝 **세 점**을 지나는 평면이 딱 하나로 정해지기 때문이에요. 다리가 넷인 의자는 네 끝이 한 평면에 있지 않으면 덜컹거려요.

공간에서 평면 하나가 정해지는 경우는 네 가지예요.

- 한 직선 위에 있지 않은 세 점
- 한 직선과 그 위에 있지 않은 한 점
- 한 점에서 만나는 두 직선
- 평행한 두 직선(그림의 AE와 CG)`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "다음 중 평면이 **하나로 정해지지 않는** 것은 무엇일까요?",
            choices: ["한 직선 위에 있는 세 점", "한 점에서 만나는 두 직선", "평행한 두 직선", "한 직선과 그 위에 있지 않은 한 점"],
            answer: 0,
            hints: ["책 한 권을 떠올려 보세요. 한 줄로 늘어선 세 점에 책을 대면 책이 어떻게 될 수 있나요?", "세 점이 한 직선 위에 있으면 그 직선을 축으로 책이 빙글빙글 돌 수 있어요."],
            explain: "세 점이 한 직선 위에 있으면 그 직선을 품는 평면이 문짝처럼 돌아가며 끝없이 많아요. 그래서 '한 직선 위에 있지 않은' 세 점이어야 평면이 하나로 정해져요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "평면을 하나로 정하는 것: 한 직선 위에 있지 않은 세 점, 직선과 그 밖의 한 점, 만나는 두 직선, 평행한 두 직선.",
        },
      ],
    },
    {
      id: "skew",
      title: "꼬인 위치: 만나지도 평행하지도 않아요",
      blocks: [
        {
          type: "widget",
          widget: "H3SpaceCubeLines",
          params: { fixed: "AB" },
          caption: "파랑 AB는 고정이에요. 다른 모서리를 하나씩 눌러 위치 관계를 보세요. 어떤 모서리가 '꼬인 위치'인가요?",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "모서리 AB와 **꼬인 위치**에 있는 모서리를 하나 찾아 눌러 보세요.",
            widget: "H3SpaceCubeLines",
            params: { fixed: "AB", moveToggle: false, move: false },
            goal: (s) => {
              const c = cube(s);
              return !!c && c.a === "AB" && c.relation === "skew";
            },
            hints: ["AB와 같은 면에 있는 모서리는 만나거나 평행해요.", "AB가 있는 면(앞면, 아랫면)에 들어 있지 않은 모서리를 찾아요. 세로 모서리 중 뒤쪽에 있는 것을 눌러 보세요."],
            explain: "CG, DH, EH, FG가 AB와 꼬인 위치예요. 아무리 늘여도 AB와 만나지 않고, 방향도 달라서 평행하지도 않아요.",
          },
        },
        {
          type: "text",
          md: `평면 위의 두 직선은 **만나거나 평행하거나** 둘 중 하나였어요. 공간에는 세 번째 경우가 있어요. 육교와 그 아래 찻길처럼 **만나지도 않고 평행하지도 않은** 두 직선이에요. 이것을 **꼬인 위치**에 있다고 해요.

꼬인 위치의 두 직선은 한 평면 위에 놓을 수 없어요. 한 평면 위에 있었다면 만나거나 평행했을 테니까요.`,
        },
        {
          type: "callout",
          tone: "idea",
          md: "공간의 두 직선: **한 점에서 만난다 / 평행하다 / 꼬인 위치에 있다**. 앞의 둘은 한 평면 위에 있고, 꼬인 위치는 한 평면 위에 있지 않아요.",
        },
      ],
    },
    {
      id: "skew-angle",
      title: "꼬인 두 직선이 이루는 각: 한쪽을 밀어 옮겨요",
      blocks: [
        {
          type: "widget",
          widget: "H3SpaceCubeLines",
          params: { fixed: "AB", b: "CH", lines: "faces" },
          caption: "분홍 CH를 그대로 밀어 옮긴 분홍 점선이 AB와 만나요. 그때 생기는 주황 각이 몇 도인가요? 다른 대각선도 눌러 보세요.",
        },
        {
          type: "text",
          md: `꼬인 두 직선은 만나지 않으니 각을 바로 잴 수 없어요. 그래서 한 직선을 **방향은 그대로 두고 밀어 옮겨서**(평행이동) 다른 직선과 만나게 해요. 그때 생기는 각을 **두 직선이 이루는 각**이라고 해요.

그림에서 CH를 밀어 옮기면 BE와 겹쳐요. 그래서 AB와 CH가 이루는 각은 $\\angle ABE = 45^\\circ$예요. 각은 보통 $0^\\circ$보다 크고 $90^\\circ$ 이하인 쪽으로 재요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "정육면체 ABCD-EFGH에서 모서리 AE와 면의 대각선 BG가 이루는 각은 몇 도일까요?",
            answer: 45,
            unit: "°",
            hints: ["BG를 밀어 옮겨 A나 E를 지나게 해 보세요. 어느 대각선과 겹치나요?", "BG를 옮기면 AH와 겹쳐요. 정사각형 ADHE에서 AE와 AH가 이루는 각은요?"],
            explain: "BG를 평행이동하면 AH와 겹쳐요. 정사각형 ADHE에서 대각선 AH와 변 AE가 이루는 각은 $45^\\circ$예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          title: "만나지 않아도 수직일 수 있어요",
          md: "AB와 CG는 꼬인 위치지만, CG를 밀어 옮기면 BF와 겹쳐 $90^\\circ$를 이뤄요. 이루는 각이 $90^\\circ$이면 꼬인 위치여도 **수직**이라고 하고 $AB \\perp CG$로 써요. '수직이면 꼭 만난다'는 평면에서만 맞는 말이에요.",
        },
      ],
    },
    {
      id: "perp-plane",
      title: "직선과 평면의 수직: 두 직선만 확인해요",
      blocks: [
        {
          type: "widget",
          widget: "H3SpacePoleFloor",
          params: { mode: "pole", tx: 0, ty: 15 },
          caption: "막대가 빨강과는 90°예요. 회색 선을 돌려 보세요. 그다음 '좌우로 기울기'를 0°로 맞추고 다시 회색 선을 돌려 보세요.",
        },
        {
          type: "anim",
          anim: "H3PoleTwoRightAngles",
          caption: "바로 위에서 비춘 그림자를 따라가며, 직각자를 두 번 대면 왜 충분한지 보세요.",
        },
        {
          type: "check",
          key: "perp-plane.see",
          question: {
            kind: "choice",
            prompt: "기둥이 빨강 선과 $90^\\circ$이고, 빨강 선에 **평행한** 다른 선과도 $90^\\circ$예요. 이 둘만 재 봤을 때, 기둥에 대해 알맞은 말은 무엇일까요?",
            choices: ["두 번 쟀으니 똑바로 섰어요", "아직 기울어 있을 수 있어요", "빨강 선 쪽으로 기울어 있어요"],
            answer: 1,
            hints: ["평행한 두 선은 방향이 같아요. 방향이 같은 선을 한 번 더 재면 새로 알게 되는 것이 있나요?", "빨강 선과 $90^\\circ$를 지킨 채 기둥이 이쪽저쪽 기울던 장면을 떠올려 보세요."],
            explain: "빨강 선과 평행한 선은 방향이 같아서, 같은 방향을 두 번 잰 셈이에요. 기둥은 빨강 선과 $90^\\circ$를 지킨 채로 옆으로 기울어 있을 수 있어요. 방향이 다른 선까지 재야 해요.",
          },
        },
        {
          type: "text",
          md: `막대가 바닥에 똑바로 섰다는 것은 막대가 **바닥 위의 모든 직선과 수직**이라는 뜻이에요. 막대를 직선 $l$, 바닥을 평면 $\\alpha$라 하면, 이것을 **직선과 평면이 수직**이라 하고 $l \\perp \\alpha$로 써요. 이때 막대가 바닥과 만나는 점 O를 **수선의 발**이라고 해요.

그런데 모든 직선을 하나하나 확인할 수는 없어요. 그림에서 본 것처럼 **만나는 두 직선**(빨강·파랑)과 수직이면, 회색 선을 어디로 돌려도 늘 $90^\\circ$예요. 목수가 직각자를 두 방향으로 대는 까닭이에요.`,
        },
        {
          type: "check",
          key: "perp-plane.2",
          question: {
            kind: "choice",
            prompt: "막대가 바닥의 빨강 선과는 수직인데, 파랑 선과는 수직이 아니에요. 막대와 바닥은 어떤 관계일까요?",
            choices: ["바닥에 수직이 아니에요", "바닥에 수직이에요", "회색 선을 돌려 봐야 알 수 있어요", "막대가 바닥과 평행해요"],
            answer: 0,
            hints: ["바닥에 수직이려면 바닥 위의 **모든** 직선과 수직이어야 해요.", "파랑 선도 바닥 위의 직선이에요."],
            explain: "바닥 위의 직선 하나(파랑)와 수직이 아니니, '모든 직선과 수직'이 깨져요. 그래서 바닥에 수직이 아니에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "직선 $l$이 평면 $\\alpha$ 위의 **만나는 두 직선**과 각각 수직이면 $l \\perp \\alpha$예요. 그러면 $l$은 $\\alpha$ 위의 모든 직선과 수직이에요.",
        },
      ],
    },
    {
      id: "dihedral",
      title: "두 평면이 이루는 각: 노트북을 펼쳐요",
      blocks: [
        {
          type: "widget",
          widget: "H3SpacePoleFloor",
          params: { mode: "hinge", theta: 110 },
          caption: "판을 펼쳐 보세요. 초록·파랑 반직선은 경첩(교선)과 수직이에요. 90°를 넘게 펼치면 '두 평면이 이루는 각'은 어떻게 되나요? '비스듬히 긋기'를 켜면 분홍 각은 어떻게 다른가요?",
        },
        {
          type: "text",
          md: `노트북 화면을 펼친 정도는 두 판이 이루는 각으로 말해요. 두 평면 $\\alpha$, $\\beta$가 만나는 직선을 **교선**이라고 해요. 교선 위의 한 점 O에서 각 평면 위에 **교선에 수직인** 반직선 OA, OB를 그어요. 주황 $\\angle AOB$를 **이면각**의 크기라고 해요.

**두 평면이 이루는 각**은 두 직선이 이루는 각처럼 $90^\\circ$ 이하인 쪽으로 재요. 이면각이 $110^\\circ$이면 반대쪽 $180^\\circ - 110^\\circ = 70^\\circ$가 두 평면이 이루는 각이에요. 이 각이 $90^\\circ$이면 두 평면은 **수직**이에요.

반직선을 비스듬히 그으면 분홍 각처럼 다른 값이 나와요. 그래서 꼭 교선에 수직으로 그어야 해요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "정육면체 ABCD-EFGH에서 평면 ABCD(아랫면)와 평면 ABGH가 이루는 각은 몇 도일까요?",
            figure: {
              anim: "H3FigCube",
              params: { planes: ["ABCD", "ABGH"] },
              alt: "정육면체 ABCD-EFGH가 있어요. ABCD는 아랫면이고 A, B, C, D 바로 위에 E, F, G, H가 있어요. 아랫면 ABCD와, 네 점 A, B, G, H를 이은 평면 ABGH가 서로 다른 색으로 칠해져 있어요.",
            },
            choices: ["$45^\\circ$", "$30^\\circ$", "$60^\\circ$", "$90^\\circ$"],
            answer: 0,
            hints: ["두 평면의 교선은 AB예요. A에서 각 평면 위에 AB와 수직인 선을 찾아요.", "아랫면에서는 AD, 평면 ABGH에서는 AH가 AB와 수직이에요. 정사각형 ADHE에서 $\\angle DAH$는요?"],
            explain: "교선 AB에 수직인 선은 아랫면의 AD와 평면 ABGH의 AH예요. $\\angle DAH$는 정사각형 ADHE의 변과 대각선이 이루는 각이라 $45^\\circ$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "이면각 = 교선 위의 한 점에서 **각 평면 위에 교선과 수직으로** 그은 두 반직선의 사잇각. 두 평면이 이루는 각 = 이면각과 ($180^\\circ$ − 이면각) 가운데 $90^\\circ$ 이하인 쪽.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-two-lines",
      question: "왜 바닥의 직선 두 개만 확인해도 돼요?",
      answer: [
        {
          type: "text",
          md: "막대가 기울면 위에서 비친 그림자가 생기고, 그 그림자는 바닥의 어떤 방향을 가리켜요. 막대가 빨강 선과 수직이면 그림자도 빨강 선과 수직이고, 파랑 선과 수직이면 그림자도 파랑 선과 수직이에요. 그런데 바닥에서 **방향이 다른 두 직선에 동시에 수직인 방향**은 없어요. 그러니 그림자가 없는 것, 곧 막대가 똑바로 선 것뿐이에요.",
        },
      ],
      children: [
        {
          id: "why-meeting-lines",
          question: "평행한 두 직선과 수직이면 안 돼요?",
          answer: [
            {
              type: "text",
              md: "안 돼요. 평행한 두 직선은 방향이 같아서 사실상 한 번 확인한 것과 같아요. 막대를 그 직선 방향과 수직인 쪽으로 기울이면 두 직선 모두와 $90^\\circ$를 유지한 채 바닥에는 비스듬히 서요. 그래서 **만나는** 두 직선이어야 해요.",
            },
          ],
          leadsTo: "m1-positional-relations",
        },
      ],
    },
    {
      id: "why-skew-only-space",
      question: "꼬인 위치는 왜 평면에는 없어요?",
      answer: [
        {
          type: "text",
          md: "한 평면 위의 두 직선은 방향이 같으면 평행하고, 방향이 다르면 언젠가 반드시 만나요. 비켜 갈 '위아래'가 없기 때문이에요. 공간에서는 한 직선이 다른 직선 위로 지나갈 수 있어서 꼬인 위치가 생겨요.",
        },
      ],
      children: [
        {
          id: "why-parallel-plane",
          question: "평면 위의 두 직선이 평행하다는 건 정확히 뭐예요?",
          answer: [
            {
              type: "text",
              md: "한 평면 위에 있으면서 아무리 늘여도 만나지 않는 두 직선이에요. 그래서 공간에서 '평행'이라고 할 때는 **한 평면 위에 있다**는 조건이 들어 있어요. 꼬인 위치와 다른 점이 바로 이거예요.",
            },
          ],
          leadsTo: "m1-parallel-lines",
        },
      ],
    },
    {
      id: "why-perp-to-edge",
      question: "두 평면이 이루는 각은 왜 꼭 교선에 수직으로 그어서 재요?",
      answer: [
        {
          type: "text",
          md: "비스듬히 그으면 기울인 정도에 따라 각이 제멋대로 바뀌어요. 위젯에서 두 판이 $90^\\circ$일 때 $45^\\circ$로 비스듬히 그은 분홍 각은 $60^\\circ$였어요. 교선에 수직으로 그으면 O를 교선 위 어디에 잡아도 같은 각이 나와서, 두 평면의 벌어진 정도를 하나의 수로 말할 수 있어요.",
        },
      ],
      children: [
        {
          id: "why-angle-same-everywhere",
          question: "O를 다른 곳에 잡아도 정말 같은 각이에요?",
          answer: [
            {
              type: "text",
              md: "네. O를 교선을 따라 옮기면 두 반직선도 방향을 그대로 둔 채 함께 밀려 옮겨져요. 평행이동은 각의 크기를 바꾸지 않아요. 평행선의 동위각이 같은 것과 같은 이유예요.",
            },
          ],
          leadsTo: "m1-parallel-lines",
        },
      ],
    },
    {
      id: "why-learn",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "건물의 기둥과 벽이 바닥에 수직인지, 지붕이 얼마나 기울었는지를 정확히 말하려면 직선과 평면 사이의 관계를 정해 둬야 해요. 3D 게임이나 설계 프로그램도 물체가 벽에 부딪혔는지, 두 면이 몇 도로 꺾였는지 이 약속대로 계산해요. 그리고 다음에 배울 **삼수선 정리**와 **정사영**의 바탕이 돼요.",
        },
      ],
      children: [
        {
          id: "why-point-line-plane",
          question: "점, 직선, 평면은 원래 어떻게 배웠죠?",
          answer: [
            {
              type: "text",
              md: "중학교 1학년에서 점·직선·평면의 위치 관계를 처음 배웠어요. 그때는 그림으로 '만난다, 평행하다, 꼬인 위치'를 구별했고, 고등학교에서는 각과 수직까지 정확히 정해요.",
            },
          ],
          leadsTo: "m1-positional-relations",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "count-skew",
      title: "몸풀기: 꼬인 모서리 세기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "정육면체 ABCD-EFGH에서 모서리 AB와 꼬인 위치에 있는 모서리는 몇 개일까요?",
        answer: 4,
        unit: "개",
        hints: ["모서리는 12개예요. AB 자신, AB와 만나는 것, AB와 평행한 것을 먼저 빼요.", "만나는 모서리 4개(BC, DA, AE, BF), 평행한 모서리 3개(CD, EF, GH)예요."],
        explain: "12개 중 AB 자신 1개, 만나는 모서리 4개, 평행한 모서리 3개를 빼면 $12 - 1 - 4 - 3 = 4$개예요. CG, DH, EH, FG예요.",
      },
    },
    {
      id: "plane-from-what",
      title: "몸풀기: 흔들리지 않는 삼각대",
      level: 1,
      question: {
        kind: "choice",
        prompt: "카메라 삼각대가 울퉁불퉁한 땅에서도 흔들리지 않는 까닭으로 알맞은 것은 무엇일까요?",
        choices: ["한 직선 위에 있지 않은 세 점은 평면을 하나로 정하기 때문에", "세 점은 언제나 한 직선 위에 있기 때문에", "꼬인 위치의 두 직선은 평면을 정하기 때문에", "다리가 서로 평행하기 때문에"],
        answer: 0,
        hints: ["다리 끝 세 점을 떠올려 보세요. 그 세 점이 한 줄로 서 있나요?"],
        explain: "세 다리 끝은 한 직선 위에 있지 않은 세 점이라 이 세 점을 지나는 평면이 하나뿐이에요. 그래서 세 다리가 모두 땅에 닿을 수 있어요.",
      },
    },
    {
      id: "skew-45",
      title: "꼬여 있으면서 45°",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "AB와 **꼬인 위치**에 있으면서 AB와 이루는 각이 $45^\\circ$인 선분을 하나 골라 보세요. 면의 대각선도 누를 수 있어요.",
        widget: "H3SpaceCubeLines",
        params: { fixed: "AB", lines: "faces" },
        goal: (s) => {
          const c = cube(s);
          return !!c && c.a === "AB" && c.relation === "skew" && c.angle === 45;
        },
        hints: ["모서리는 꼬인 위치여도 모두 $90^\\circ$예요. 면의 대각선을 살펴봐요.", "AB와 같은 면에 있지 않은 면의 대각선 가운데, 밀어 옮기면 AB와 $45^\\circ$를 이루는 것을 찾아요. 뒷면이나 윗면을 보세요."],
        explain: "CH, DG(뒷면), EG, FH(윗면)가 답이에요. 예를 들어 CH를 밀어 옮기면 BE가 되고 $\\angle ABE = 45^\\circ$예요.",
      },
    },
    {
      id: "af-bd",
      title: "정삼각형이 숨어 있어요",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "정육면체 ABCD-EFGH에서 면의 대각선 AF와 BD가 이루는 각은 몇 도일까요?",
        figure: {
          anim: "H3FigCube",
          params: { lines: ["AF", "BD"] },
          alt: "정육면체 ABCD-EFGH가 있어요. ABCD는 아랫면이고 A, B, C, D 바로 위에 E, F, G, H가 있어요. 앞면의 대각선 AF와 아랫면의 대각선 BD가 굵게 그려져 있어요.",
        },
        answer: 60,
        unit: "°",
        hints: ["BD를 밀어 옮겨 F를 지나게 하면 어느 대각선과 겹치나요?", "BD를 옮기면 FH가 돼요. 삼각형 AFH의 세 변은 모두 무엇인가요?"],
        explain: "BD를 평행이동하면 FH와 겹쳐요. 삼각형 AFH의 세 변 AF, FH, HA는 모두 면의 대각선이라 길이가 같아요. 정삼각형이니 $\\angle AFH = 60^\\circ$예요.",
      },
    },
    {
      id: "boss-dihedral",
      title: "보스: 잘린 모서리의 기울기",
      level: 3,
      question: {
        kind: "choice",
        prompt: "한 모서리의 길이가 2인 정육면체 ABCD-EFGH에서 평면 AFH와 평면 EFGH(윗면)가 이루는 각을 $\\theta$라 할 때, $\\tan\\theta$의 값은 무엇일까요?",
        figure: {
          anim: "H3FigCube",
          params: { planes: ["EFGH", "AFH"], edge: 2 },
          alt: "한 모서리에 2라고 적힌 정육면체 ABCD-EFGH가 있어요. ABCD는 아랫면이고 A, B, C, D 바로 위에 E, F, G, H가 있어요. 윗면 EFGH와, 세 점 A, F, H를 이은 삼각형이 서로 다른 색으로 칠해져 있어요.",
        },
        choices: ["$\\sqrt{2}$", "$1$", "$\\dfrac{\\sqrt{2}}{2}$", "$\\sqrt{3}$"],
        answer: 0,
        hints: [
          "두 평면의 교선은 FH예요. FH의 중점을 M이라 하고, 각 평면 위에서 FH에 수직인 선을 M에서 그어요.",
          "윗면에서는 ME, 평면 AFH에서는 MA가 FH에 수직이에요(AF = AH라서). 직각삼각형 AEM에서 AE와 EM의 길이를 구해요.",
        ],
        explain: "M을 FH의 중점이라 하면 윗면은 정사각형이라 $EM \\perp FH$, 삼각형 AFH는 $AF = AH$라 $AM \\perp FH$예요. 그래서 $\\theta = \\angle AME$예요. AE는 윗면에 수직이라 $\\angle AEM = 90^\\circ$이고, $AE = 2$, $EM = \\frac{1}{2} \\times 2\\sqrt{2} = \\sqrt{2}$예요. $\\tan\\theta = \\frac{2}{\\sqrt{2}} = \\sqrt{2}$예요.",
      },
    },
  ],

  outro: [
    {
      scene: "workshop",
      actors: [{ who: "minseo", mood: "surprised" }, { who: "doyun", mood: "happy" }],
      lines: [
        { who: "minseo", text: "한 방향만 재면, $90^\\circ$인 채로 옆으로 기울어 있을 수도 있었네." },
        { who: "doyun", text: "내 텐트 기둥이 딱 그랬어." },
      ],
    },
    {
      scene: "workshop",
      actors: [{ who: "harin", mood: "happy", pose: "cheer" }, { who: "worker", name: "목수", mood: "happy" }],
      lines: [
        { who: "harin", text: "사방을 다 잴 필요 없이, 방향을 바꿔 두\u00a0번이면 충분하네요!" },
        { who: "worker", text: "바닥의 만나는 두 직선과 수직이면, 기둥은 바닥에 수직이에요." },
      ],
    },
  ],
  summary: {
    picture: { anim: "H3PoleTwoRightAngles" },
    tex: "\\begin{gathered} l \\perp m,\\ l \\perp n \\implies l \\perp \\alpha \\\\ (m,\\ n\\text{은 } \\alpha \\text{ 위의 만나는 직선}) \\end{gathered}",
    line: "직선이 평면 위의 만나는 두 직선과 수직이면 그 평면에 수직이에요.",
  },
};

export default lesson;
