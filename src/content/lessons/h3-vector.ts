/**
 * 벡터의 뜻과 연산(고3 기하).
 * 레슨 내내 쓰는 그림: 벡터 = "이렇게 움직여라"를 적은 화살표. 덧셈은 화살표를 꼬리에 머리를 대고 이어 붙이기.
 * 색: 파란 화살표 a, 주황 화살표 b, 결과는 언제나 초록 화살표.
 * 위젯: H3VecArrowChain(move / add / scale / sub / combo)
 */
import type { Lesson } from "@/content/types";
import type { H3VecArrowChainState } from "@/widgets/H3VecArrowChain";

const st = (s: unknown): H3VecArrowChainState | null => (s && typeof s === "object" && "result" in s && "end" in s ? (s as H3VecArrowChainState) : null);
const at = (p: number[], x: number, y: number) => Math.abs(p[0] - x) < 1e-9 && Math.abs(p[1] - y) < 1e-9;

const A = (t: string) => `\\textcolor{#2563eb}{${t}}`;
const B = (t: string) => `\\textcolor{#d97706}{${t}}`;
const G = (t: string) => `\\textcolor{#059669}{${t}}`;
const va = A("\\vec{a}");
const vb = B("\\vec{b}");

const lesson: Lesson = {
  conceptId: "h3-vector",

  hook: {
    title: "강을 건너는 배는 어디로 갈까",
    md: "아래에서 파란 화살표(배가 젓는 만큼)에 주황 화살표(물이 미는 만큼)를 이어 붙여 보세요. 초록 화살표가 배가 실제로 움직인 길이에요.",
    widget: { widget: "H3VecArrowChain", params: { mode: "add", a: [4, 0], b: [0, 3], view: [-2, 7, -2, 5] } },
    comic: [
      {
        scene: "outdoors",
        narration: "강가에서",
        actors: [{ who: "junho", mood: "happy", pose: "point" }, { who: "harin" }],
        lines: [
          { who: "junho", text: "내가 저을게! 강 건너편까지 오른쪽으로 4칸이야." },
          { who: "harin", text: "그동안 강물이 배를 위로 3칸 떠밀 텐데?" },
        ],
        prop: { anim: "H3BoatRiverArrows", t: 0 },
      },
      {
        scene: "outdoors",
        actors: [{ who: "doyun", mood: "neutral", pose: "think" }, { who: "harin", mood: "thinking" }],
        lines: [
          { who: "doyun", text: "만보기처럼 세면 되지. 4칸에\u00a03칸, 합쳐서 7칸 가는 거네." },
          { who: "harin", text: "배는 꺾지 않고 비스듬히 가는데, 그래도 7칸일까?" },
        ],
      },
      {
        scene: "outdoors",
        actors: [{ who: "junho", mood: "happy", pose: "point" }, { who: "doyun", mood: "surprised" }],
        lines: [{ who: "junho", text: "일단 건너 보자! 내가 간\u00a0길을 화살표로 그리면, 길이는 몇\u00a0칸일까?" }],
      },
    ],
  },

  steps: [
    {
      id: "arrow",
      title: "벡터는 '움직임'을 적은 화살표",
      blocks: [
        {
          type: "widget",
          widget: "H3VecArrowChain",
          params: { mode: "move", a: [3, 1], tail: [-3, -2], view: [-5, 6, -4, 5] },
          caption: "회색 시작점을 끌어 화살표를 다른 곳으로 옮겨 보세요. 값 표시줄의 '움직임'은 바뀌나요?",
        },
        {
          type: "text",
          md: `화살표 하나에는 두 가지가 들어 있어요. **얼마나 긴지(크기)**와 **어느 쪽을 가리키는지(방향)**예요. 이렇게 크기와 방향을 함께 가진 양을 **벡터**라고 해요. 몸무게나 온도처럼 크기만 있는 양과 달라요.

시작점이 A, 끝점이 B인 벡터는 $\\overrightarrow{AB}$로, 한 글자로는 $${va}$처럼 써요. 화살표의 길이가 벡터의 **크기**이고 $|${va}|$로 써요.

화살표를 통째로 옮겨도 '오른쪽 3칸, 위로 1칸'이라는 움직임은 그대로예요. 그래서 **크기와 방향이 같으면 자리가 달라도 같은 벡터**예요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "점 A$(1, 1)$에서 B$(4, 3)$으로 가는 화살표와 같은 벡터는 어느 것일까요?",
            choices: ["C$(-2, 0)$에서 D$(1, 2)$로 가는 화살표", "C$(-2, 0)$에서 D$(0, 3)$으로 가는 화살표", "B$(4, 3)$에서 A$(1, 1)$로 가는 화살표", "A$(1, 1)$에서 E$(4, -1)$로 가는 화살표"],
            answer: 0,
            hints: ["A에서 B로 가려면 오른쪽 몇 칸, 위로 몇 칸 가나요?", "오른쪽 3칸, 위로 2칸인 화살표를 찾아요. 시작점은 달라도 돼요."],
            explain: "A → B는 오른쪽 3칸, 위로 2칸이에요. C$(-2, 0)$ → D$(1, 2)$도 오른쪽 3칸, 위로 2칸이라 같은 벡터예요. B → A는 크기는 같지만 방향이 반대라 다른 벡터예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "**벡터** = 크기와 방향을 함께 가진 양 = '이만큼, 이쪽으로 움직여라'를 적은 화살표. 크기와 방향이 같으면 어디에 그려도 **서로 같은 벡터**예요.",
        },
      ],
    },
    {
      id: "add",
      title: "더하기 = 화살표 이어 붙이기",
      blocks: [
        {
          type: "widget",
          widget: "H3VecArrowChain",
          params: { mode: "add", a: [3, 1], b: [1, 2] },
          caption: "파란 끝점과 주황 끝점을 끌어 보세요. 그다음 '평행사변형' 스위치를 켜 보세요. b를 먼저 가도 같은 곳에 도착하나요?",
        },
        {
          type: "anim",
          anim: "H3BoatRiverArrows",
          caption: "배가 젓는 화살표와 물이 미는 화살표를 어떻게 합치는지, 순서를 바꾸면 어떻게 되는지 보세요.",
        },
        {
          type: "check",
          key: "add.3",
          question: {
            kind: "choice",
            prompt: "$\\vec{a}$는 '오른쪽 2칸, 위로 1칸', $\\vec{b}$는 '오른쪽 1칸, 아래로 3칸'인 벡터예요. $\\vec{a} + \\vec{b}$는 어떤 움직임일까요?",
            choices: ["오른쪽 3칸, 아래로 2칸", "오른쪽 3칸, 위로 4칸", "오른쪽 1칸, 위로 4칸", "오른쪽 3칸, 아래로 4칸"],
            answer: 0,
            hints: ["두 움직임을 차례로 해요. 가로는 가로끼리 모아요.", "세로: 위로 1칸 갔다가 아래로 3칸 가면 결국 어디인가요?"],
            explain: "가로는 오른쪽 $2 + 1 = 3$칸, 세로는 위로 1칸 갔다가 아래로 3칸이라 결국 아래로 2칸이에요.",
          },
        },
        {
          type: "text",
          md: `그림에서 한 일을 정리해 볼게요. 파란 화살표 $${va}$만큼 간 다음, **그 끝에서** 주황 화살표 $${vb}$만큼 더 가요. 처음 자리에서 마지막 자리로 가는 초록 화살표가 $${G("\\vec{a} + \\vec{b}")}$예요.

순서를 바꿔 $${vb}$를 먼저 가도 같은 곳에 닿아요(점선). 두 길이 평행사변형의 두 변을 따라가니까요. 그래서 $${va} + ${vb} = ${vb} + ${va}$예요.

화살표를 점 이름으로 쓰면 더 짧아요. A에서 B로 간 다음 B에서 C로 가면, 결국 A에서 C로 간 것이에요.`,
        },
        { type: "math", tex: "\\overrightarrow{AB} + \\overrightarrow{BC} = \\overrightarrow{AC}" },
        {
          type: "callout",
          tone: "idea",
          md: `$${va} + ${vb}$ = $${va}$의 끝에 $${vb}$의 시작을 대고 이어 붙였을 때, 처음 시작점에서 마지막 끝점으로 가는 화살표. 평행사변형의 대각선으로 봐도 같아요.`,
        },
      ],
    },
    {
      id: "scale",
      title: "실수배 = 늘이고, 줄이고, 뒤집기",
      blocks: [
        {
          type: "widget",
          widget: "H3VecArrowChain",
          params: { mode: "scale", a: [2, 1], k: 2, view: [-6, 7, -4, 5] },
          caption: "k를 3, 0.5, −1, −2로 바꿔 보세요. 초록 화살표의 길이와 방향은 파란 화살표와 어떤 관계인가요?",
        },
        {
          type: "text",
          md: `$${G("2\\vec{a}")}$는 $${va}$를 두 번 이어 붙인 것, 곧 $${va} + ${va}$예요. 방향은 같고 길이는 2배예요. $\\frac{1}{2}${va}$는 같은 방향으로 길이만 절반이에요.

$k$가 음수면 방향이 **반대**로 뒤집혀요. 특히 $-${va}$는 크기는 같고 방향만 반대인 벡터예요. $k = 0$이면 길이가 0인 화살표, **영벡터** $\\vec{0}$이 돼요.

그래서 $k${va}$는 언제나 $${va}$와 같은 직선 위에 놓여요. 0이 아닌 두 벡터가 $${vb} = k${va}$이면 두 벡터는 **평행**하다고 해요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$|\\vec{a}| = 3$일 때, $-2\\vec{a}$의 크기는 얼마일까요?",
            answer: 6,
            hints: ["음수는 방향만 뒤집어요. 길이는 몇 배가 되나요?", "길이는 $|-2| = 2$배예요."],
            explain: "$|-2\\vec{a}| = |-2| \\times |\\vec{a}| = 2 \\times 3 = 6$이에요. 방향은 $\\vec{a}$와 반대예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$k\\vec{a}$의 크기는 $|k|\\,|\\vec{a}|$. $k > 0$이면 $\\vec{a}$와 같은 방향, $k < 0$이면 반대 방향, $k = 0$이면 $\\vec{0}$. 크기가 1인 벡터를 **단위벡터**라고 하는데, $\\frac{1}{|\\vec{a}|}\\vec{a}$가 $\\vec{a}$ 방향의 단위벡터예요.",
        },
      ],
    },
    {
      id: "sub",
      title: "빼기 = 반대 화살표 이어 붙이기",
      blocks: [
        {
          type: "widget",
          widget: "H3VecArrowChain",
          params: { mode: "sub", a: [3, 3], b: [4, -1] },
          caption: "두 끝점을 끌어 보세요. 초록 화살표는 누구의 끝에서 누구의 끝으로 가나요? '−b 이어 붙이기'도 켜 보세요.",
        },
        {
          type: "text",
          md: `수에서 $5 - 2 = 5 + (-2)$였던 것처럼 $${va} - ${vb} = ${va} + (-${vb})$예요. $${va}$ 끝에 뒤집은 주황 화살표 $-${vb}$를 이어 붙이면 돼요(점선).

더 빠른 방법도 있어요. 두 화살표를 **같은 점에서** 출발시키면, $${G("\\vec{a} - \\vec{b}")}$는 **$${vb}$의 끝에서 $${va}$의 끝으로** 가는 화살표예요. 왜냐하면 $${vb}$만큼 간 뒤 초록만큼 더 가면 $${va}$의 끝에 닿으니까요. 점 O에서 A, B로 가는 화살표로 쓰면 아래와 같아요.`,
        },
        { type: "math", tex: "\\overrightarrow{OA} - \\overrightarrow{OB} = \\overrightarrow{BA}" },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "삼각형 OAB에서 $\\overrightarrow{OB} - \\overrightarrow{OA}$와 같은 벡터는 어느 것일까요?",
            choices: ["$\\overrightarrow{AB}$", "$\\overrightarrow{BA}$", "$\\overrightarrow{OB}$", "$\\overrightarrow{AO}$"],
            answer: 0,
            hints: ["빼는 쪽(뒤에 쓴 것)의 끝에서, 빼지는 쪽(앞에 쓴 것)의 끝으로 가요.", "뒤에 쓴 것은 $\\overrightarrow{OA}$, 그 끝은 A예요."],
            explain: "같은 점 O에서 출발한 두 화살표의 차는 '빼는 벡터의 끝 → 빼지는 벡터의 끝'이에요. A에서 B로 가니 $\\overrightarrow{AB}$예요. 확인: $\\overrightarrow{OA} + \\overrightarrow{AB} = \\overrightarrow{OB}$.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          title: "방향을 거꾸로 쓰기 쉬워요",
          md: "$\\vec{a} - \\vec{b}$는 **b의 끝 → a의 끝**이에요. a의 끝 → b의 끝으로 그리면 $\\vec{b} - \\vec{a}$, 곧 정반대 벡터가 돼요. 헷갈리면 '$\\vec{b}$에 무엇을 더해야 $\\vec{a}$가 되나?'를 떠올려요.",
        },
      ],
    },
    {
      id: "combo",
      title: "두 화살표로 어디든 가기",
      blocks: [
        {
          type: "check",
          key: "combo.2",
          question: {
            kind: "puzzle",
            prompt: "파란 화살표를 $m$번, 주황 화살표를 $n$번 이어 붙이면 어디에 닿나요? $m$과 $n$을 바꿔 초록 화살표의 끝이 별(★) $(3, 4)$에 닿게 해 보세요.",
            widget: "H3VecArrowChain",
            params: { mode: "combo", a: [2, 1], b: [-1, 2], m: 1, n: 1, target: [3, 4], view: [-6, 7, -4, 7] },
            goal: (s) => {
              const t = st(s);
              return !!t && t.mode === "combo" && at(t.end, 3, 4);
            },
            hints: ["지금은 $(1, 3)$에 있어요. 파란 화살표 $(2, 1)$을 한 번 더 이어 붙이면 어디일까요?", "$2\\vec{a} + \\vec{b}$를 계산해 봐요."],
            explain: "$2\\vec{a} + \\vec{b}$는 파란 화살표로 오른쪽 4칸·위로 2칸, 주황으로 왼쪽 1칸·위로 2칸이라 $(3, 4)$예요. 그래서 $m = 2$, $n = 1$이에요.",
          },
        },
        {
          type: "text",
          md: `$${va}$를 $m$번, $${vb}$를 $n$번 이어 붙인 화살표가 $m${va} + n${vb}$예요(음수 번은 반대로 가기). 순서를 섞어도 도착점은 같아요.

$${va}$와 $${vb}$가 **평행하지 않으면**, $m$과 $n$에 분수 같은 실수까지 쓸 때 평면의 **어느 곳이든** 이렇게 갈 수 있어요. 가로·세로 말고 비스듬한 두 방향으로 걷는 것과 같아요. 공간에서도 덧셈·뺄셈·실수배의 규칙은 똑같아요(공간에서는 같은 평면에 있지 않은 화살표 세 개면 어디든 가요).`,
        },
        {
          type: "callout",
          tone: "idea",
          md: "평행하지 않은 두 벡터 $\\vec{a}$, $\\vec{b}$가 있으면 평면의 모든 벡터를 $m\\vec{a} + n\\vec{b}$ ($m$, $n$은 실수) 꼴로 나타낼 수 있어요. 그리고 그 $m$, $n$은 하나로 정해져요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-same",
      question: "그려진 자리가 다른데 왜 같은 벡터라고 해요?",
      answer: [
        {
          type: "text",
          md: "벡터는 '어디에 있는지'가 아니라 '어떻게 움직이는지'만 적은 것이에요. '오른쪽 3칸, 위로 1칸'이라는 길 안내는 학교 앞에서 읽어도, 집 앞에서 읽어도 같은 안내예요.",
        },
      ],
      children: [
        {
          id: "why-same-parallelogram",
          question: "AB 화살표와 DC 화살표가 같은 벡터이면 네 점은 어떤 모양이 돼요?",
          answer: [
            {
              type: "text",
              md: "두 화살표가 크기도 같고 방향도 같으니 선분 AB와 DC는 **평행하고 길이가 같아요**. 네 점이 한 직선 위에 있지 않으면, 한 쌍의 대변이 평행하고 길이가 같은 사각형 ABCD는 평행사변형이에요(중2). 벡터가 같다는 것은 평행사변형을 하나 그린 것과 같아요.",
            },
          ],
          leadsTo: "m2-parallelogram",
        },
      ],
    },
    {
      id: "why-length",
      question: "왜 |a + b|는 |a| + |b|가 아니에요?",
      answer: [
        {
          type: "text",
          md: "도입의 배는 4칸 저었고 3칸 떠밀렸지만 실제로 간 거리는 7칸이 아니라 5칸이에요. 파랑·주황·초록 화살표가 삼각형을 만드니까요. 삼각형에서 한 변은 다른 두 변의 합보다 짧아요. 그래서 $|\\vec{a} + \\vec{b}| \\le |\\vec{a}| + |\\vec{b}|$예요.",
        },
      ],
      children: [
        {
          id: "why-length-equal",
          question: "그럼 언제 |a + b| = |a| + |b|가 돼요?",
          answer: [
            {
              type: "text",
              md: "두 화살표가 **같은 방향**일 때예요. 그때는 삼각형이 납작하게 한 줄로 펴져서 길이가 그대로 더해져요. 도입처럼 직각으로 만나면 피타고라스 정리로 $\\sqrt{4^2 + 3^2} = 5$예요.",
            },
          ],
          leadsTo: "m2-pythagorean",
        },
      ],
    },
    {
      id: "why-minus",
      question: "왜 −b는 b를 뒤집은 화살표예요?",
      answer: [
        {
          type: "text",
          md: "$\\vec{b} + (-\\vec{b})$는 '갔다가 그대로 돌아오기'라서 제자리, 곧 $\\vec{0}$이어야 해요. 그렇게 되는 화살표는 크기가 같고 방향이 반대인 화살표뿐이에요.",
        },
      ],
      children: [
        {
          id: "why-minus-number",
          question: "수에서 음수랑 비슷해요?",
          answer: [
            {
              type: "text",
              md: "네. 수직선에서 $+3$은 오른쪽으로 3칸, $-3$은 왼쪽으로 3칸이었어요. 수는 한 줄 위의 방향(오른쪽·왼쪽)만 있고, 벡터는 평면이나 공간의 모든 방향이 있다는 것만 달라요. 빼기를 '반대로 더하기'로 바꾸는 것도 똑같아요.",
            },
          ],
          leadsTo: "m1-integer-add-sub",
        },
      ],
    },
    {
      id: "why-learn",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "바람 속을 나는 비행기, 강물 위의 배처럼 **움직임이 겹칠 때** 실제로 어디로 가는지를 화살표 이어 붙이기로 구해요. 게임 속 캐릭터의 이동, 로봇 팔의 움직임, 지도 앱의 경로 계산도 모두 벡터의 덧셈이에요.",
        },
      ],
      children: [
        {
          id: "why-learn-force",
          question: "힘도 벡터예요?",
          answer: [
            {
              type: "text",
              md: "네. 힘은 '얼마나 세게(크기)'와 '어느 쪽으로(방향)'가 함께 있어요. 두 사람이 줄을 다른 방향으로 당기면 합쳐진 힘은 두 힘을 두 변으로 하는 평행사변형의 대각선이에요. 물리에서 '힘의 합성'이라고 불러요.",
            },
          ],
          leadsTo: "m2-parallelogram",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "warmup-chain",
      title: "몸풀기: 이어 붙이기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "$\\overrightarrow{AB} + \\overrightarrow{BC}$와 같은 벡터는 어느 것일까요?",
        choices: ["$\\overrightarrow{AC}$", "$\\overrightarrow{CA}$", "$\\overrightarrow{BA}$", "$\\overrightarrow{AB}$"],
        answer: 0,
        hints: ["A에서 B로 간 다음, B에서 C로 가요.", "처음 출발한 곳과 마지막에 도착한 곳은 어디인가요?"],
        explain: "A에서 출발해 B를 거쳐 C에 도착했으니, 처음 → 마지막인 $\\overrightarrow{AC}$예요.",
      },
    },
    {
      id: "warmup-star",
      title: "몸풀기: 주황 화살표 맞추기",
      level: 1,
      question: {
        kind: "puzzle",
        prompt: "파란 화살표는 그대로 두고, 주황 끝점을 끌어 초록 화살표 $\\vec{a} + \\vec{b}$의 끝이 별(★) $(1, 4)$에 닿게 해 보세요.",
        widget: "H3VecArrowChain",
        params: { mode: "add", a: [3, 1], b: [1, 2], target: [1, 4], lock: ["a"] },
        goal: (s) => {
          const t = st(s);
          return !!t && t.mode === "add" && at(t.end, 1, 4) && at(t.a, 3, 1);
        },
        hints: ["주황 화살표는 파란 화살표의 끝 $(3, 1)$에서 출발해요.", "$(3, 1)$에서 별 $(1, 4)$까지 가려면 왼쪽 몇 칸, 위로 몇 칸인가요?"],
        explain: "주황 화살표는 $(3, 1)$에서 별까지, 곧 왼쪽 2칸·위로 3칸이에요. 주황 끝점을 별 위에 놓으면 돼요.",
      },
    },
    {
      id: "right-angle",
      title: "직각으로 만나는 두 화살표",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$|\\vec{a}| = 5$, $|\\vec{b}| = 12$이고, $\\vec{a}$의 끝에 $\\vec{b}$를 이어 붙였더니 두 화살표가 직각으로 꺾였어요. $|\\vec{a} + \\vec{b}|$는 얼마일까요?",
        answer: 13,
        hints: ["파랑·주황·초록 화살표가 직각삼각형을 만들어요. 초록은 어느 변인가요?", "빗변의 길이는 $\\sqrt{5^2 + 12^2}$이에요."],
        explain: "초록 화살표는 직각삼각형의 빗변이에요. $\\sqrt{25 + 144} = \\sqrt{169} = 13$이에요. $5 + 12 = 17$이 아니에요.",
      },
    },
    {
      id: "combo-star",
      title: "두 화살표로 별까지",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "파란 화살표 $\\vec{a} = $ '오른쪽 2칸, 위로 1칸', 주황 화살표 $\\vec{b} = $ '왼쪽 1칸, 위로 2칸'이에요. $m$, $n$을 바꿔 $m\\vec{a} + n\\vec{b}$의 끝이 별(★) $(-1, 7)$에 닿게 해 보세요.",
        widget: "H3VecArrowChain",
        params: { mode: "combo", a: [2, 1], b: [-1, 2], m: 1, n: 1, target: [-1, 7], view: [-6, 7, -4, 8] },
        goal: (s) => {
          const t = st(s);
          return !!t && t.mode === "combo" && at(t.end, -1, 7);
        },
        hints: ["가로: $2m - n = -1$, 세로: $m + 2n = 7$이 되어야 해요.", "주황 화살표를 많이 쓰면 위로 빨리 올라가요. $n = 3$이면 $m$은?"],
        explain: "$2m - n = -1$, $m + 2n = 7$을 풀면 $m = 1$, $n = 3$이에요. 확인: $\\vec{a} + 3\\vec{b}$는 가로 $2 - 3 = -1$, 세로 $1 + 6 = 7$이에요.",
      },
    },
    {
      id: "boss-midpoint",
      title: "보스: 평행사변형 속 화살표",
      level: 3,
      question: {
        kind: "choice",
        prompt: "평행사변형 ABCD에서 $\\overrightarrow{AB} = \\vec{a}$, $\\overrightarrow{AD} = \\vec{b}$예요. 변 CD의 중점을 M이라 할 때, $\\overrightarrow{AM}$을 $\\vec{a}$, $\\vec{b}$로 나타내면 무엇일까요?",
        figure: {
          anim: "H3FigMidpointArrow",
          alt: "평행사변형 ABCD예요. A는 왼쪽 아래, B는 오른쪽 아래, C는 오른쪽 위, D는 왼쪽 위에 있어요. A에서 B로 가는 화살표에 벡터 a, A에서 D로 가는 화살표에 벡터 b라고 적혀 있어요. 변 CD의 가운데에 점 M이 있고, A에서 M으로 가는 화살표에 물음표가 있어요.",
        },
        choices: ["$\\vec{b} + \\frac{1}{2}\\vec{a}$", "$\\vec{a} + \\frac{1}{2}\\vec{b}$", "$\\frac{1}{2}\\vec{a} + \\frac{1}{2}\\vec{b}$", "$\\vec{b} - \\frac{1}{2}\\vec{a}$"],
        answer: 0,
        hints: ["A에서 M까지 화살표를 이어 붙여 가요. 먼저 A → D, 그다음 D → M이에요.", "$\\overrightarrow{DC}$는 $\\overrightarrow{AB}$와 같은 벡터예요. M은 그 절반 지점이에요."],
        explain: "$\\overrightarrow{AM} = \\overrightarrow{AD} + \\overrightarrow{DM}$이에요. $\\overrightarrow{DC} = \\overrightarrow{AB} = \\vec{a}$(평행사변형의 마주 보는 변)이고 M은 DC의 중점이라 $\\overrightarrow{DM} = \\frac{1}{2}\\vec{a}$예요. 그래서 $\\vec{b} + \\frac{1}{2}\\vec{a}$예요.",
      },
    },
    {
      id: "boss-angle",
      title: "보스: 60°로 벌어진 두 화살표",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$|\\vec{a}| = 2$, $|\\vec{b}| = 3$이고, 두 벡터를 같은 점에서 출발시켰을 때 벌어진 각이 $60^\\circ$예요. $|\\vec{a} + \\vec{b}|^2$의 값은 얼마일까요?",
        figure: {
          anim: "H3FigTwoArrows",
          params: { a: 2, b: 3, deg: 60 },
          alt: "한 점에서 출발하는 두 화살표예요. 벡터 a의 크기는 2, 벡터 b의 크기는 3이고, 두 화살표 사이의 각이 60도예요.",
        },
        answer: 19,
        hints: [
          "비스듬한 $\\vec{a}$를 가로와 세로로 나눠 보면 어떨까요? $\\vec{b}$는 가로로 놓고, $\\vec{a}$는 그 위로 $60^\\circ$ 세워 그려요.",
          "$\\vec{a}$를 빗변으로, 가로선에 수선을 내려요. 각이 $30^\\circ$, $60^\\circ$, $90^\\circ$인 삼각형의 변의 비로 $\\vec{a}$의 가로·세로를 구한 다음, 가로끼리 더해 새 직각삼각형을 만들어요.",
        ],
        explain: "$\\vec{b}$는 오른쪽으로 3이에요. $\\vec{a}$는 길이 2로 $60^\\circ$ 세워져 있어서, $30^\\circ$, $60^\\circ$, $90^\\circ$ 직각삼각형의 비 $1 : \\sqrt{3} : 2$로 가로 1, 세로 $\\sqrt{3}$이에요. 더하면 $\\vec{a} + \\vec{b}$는 가로 4, 세로 $\\sqrt{3}$이고, 피타고라스 정리로 $|\\vec{a} + \\vec{b}|^2 = 4^2 + (\\sqrt{3})^2 = 19$예요. (코사인법칙을 배웠다면 $4 + 9 - 12\\cos 120^\\circ = 19$로도 구할 수 있어요.)",
      },
    },
  ],

  outro: [
    {
      scene: "outdoors",
      actors: [{ who: "doyun", mood: "surprised" }, { who: "junho", mood: "happy", pose: "cheer" }],
      lines: [
        { who: "doyun", text: "7칸이 아니라 5칸이네. 만보기처럼 더하는 게 아니었어." },
        { who: "junho", text: "건너 보니 비스듬히 곧장 갔어. 화살표 셋이 직각삼각형이야!" },
      ],
    },
    {
      scene: "outdoors",
      actors: [{ who: "harin", mood: "happy" }, { who: "pago", pose: "peek" }],
      lines: [
        { who: "harin", text: "움직임을 합칠 땐 길이가 아니라 화살표를 이어 붙이는구나." },
        { who: "pago", text: "그게 벡터의 덧셈이에요." },
      ],
    },
  ],

  summary: {
    picture: { anim: "H3BoatRiverArrows" },
    tex: "\\begin{gathered} \\overrightarrow{AB} + \\overrightarrow{BC} = \\overrightarrow{AC} \\\\ \\overrightarrow{OA} - \\overrightarrow{OB} = \\overrightarrow{BA} \\end{gathered}",
    line: "벡터를 더할 때는 화살표를 이어 붙여요. 방향이 다르면 길이는 그냥 더해지지 않아요.",
  },
};

export default lesson;
