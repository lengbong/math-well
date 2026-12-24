/**
 * 평행이동과 대칭이동(고1 공통수학2, 도형의 이동).
 * 레슨 내내 쓰는 그림: "투명 종이에 그린 깃발". 평행이동 = 종이 밀기, 대칭이동 = 거울(축)에 대고 종이 뒤집기.
 * 좌표 색: x좌표 주황, y좌표 보라(두 점 사이의 거리·원의 방정식 레슨과 같은 색). y = x 대칭은 두 색이 자리를 바꾼다.
 * 도형의 식은 "되돌리기"로 설명한다: 새 도형 위의 점 Q를 거꾸로 되돌리면 원래 도형 위에 떨어진다.
 * 그래서 새 식 = 원래 식의 x, y 자리에 되돌린 좌표(x − m, y − n, −y, …)를 넣은 것.
 * 위젯: FigureMoveMirror(point: 점과 깃발 / chain: 이동을 쌓아 목표 깃발에 겹치기 / equation: 포물선·원·직선의 식 옮기기)
 */
import type { Lesson } from "@/content/types";
import type { FigureMoveMirrorState } from "@/widgets/FigureMoveMirror";

const st = (s: unknown): FigureMoveMirrorState | null => (s && typeof s === "object" && "ops" in s && "sideways" in s ? (s as FigureMoveMirrorState) : null);

const lesson: Lesson = {
  conceptId: "h1-figure-transform",

  hook: {
    title: "투명 종이에 그린 깃발",
    comic: [
      {
        scene: "classroom",
        narration: "투명 종이에 깃발을 그렸어요",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "harin", mood: "happy" }],
        prop: { item: "paper", label: "투명 종이 깃발" },
        lines: [
          { who: "doyun", text: "종이를 밀거나 축에 대고 뒤집으면 깃발이 옮겨 가." },
          { who: "harin", text: "깃대 밑동 P는 $(2, 1)$이야. 비스듬한 선에 대고 뒤집어 볼래!" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "junho", mood: "happy", pose: "cheer" }, { who: "minseo", mood: "thinking" }],
        prop: { item: "paper", label: "거울 y = x" },
        lines: [
          { who: "junho", text: "뒤집으면 부호가 바뀌잖아. $y = x$에 뒤집어도 $(-2, -1)$이지!" },
          { who: "minseo", text: "거긴 원점 건너편인데? 거울은 비스듬한 선이잖아." },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "harin", mood: "thinking", pose: "think" }, { who: "doyun", mood: "neutral" }],
        lines: [{ who: "harin", text: "그럼 거울 $y = x$ 건너편은 어디지? P$(2, 1)$은 어디로 갈까?" }],
      },
    ],
    md: `아래에서 이동을 하나씩 골라 보세요. 특히 $y = x$에 대한 대칭을 고르면 P$(2, 1)$이 어디로 가는지, 주황 $x$좌표와 보라 $y$좌표를 지켜보세요.`,
    widget: { widget: "FigureMoveMirror", params: { mode: "point", P: [2, 1], move: "yx" } },
  },

  steps: [
    {
      id: "slide-point",
      title: "종이 밀기: 점의 평행이동",
      blocks: [
        {
          type: "widget",
          widget: "FigureMoveMirror",
          params: { mode: "point", P: [-1, 2], moves: ["shift"], m: 3, n: -2 },
          caption: "m과 n을 바꿔 보세요. 주황 화살표만큼 x좌표가, 보라 화살표만큼 y좌표가 바뀌나요? 깃발의 모양과 방향은요?",
        },
        {
          type: "text",
          md: `종이를 오른쪽으로 $m$칸, 위로 $n$칸 밀면 모든 점이 똑같이 움직여요. 그래서 점 $(x, y)$는 $(x + m, y + n)$으로 가요. 왼쪽이나 아래로 밀면 $m$, $n$이 음수예요.

이렇게 도형을 모양과 방향은 그대로 두고 일정한 방향으로 일정한 거리만큼 옮기는 것을 **평행이동**이라고 해요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "점 $(-1, 4)$를 $x$축의 방향으로 3만큼, $y$축의 방향으로 $-5$만큼 평행이동한 점은 무엇일까요?",
            choices: ["$(2, -1)$", "$(-4, 9)$", "$(2, 9)$", "$(-1, -1)$"],
            answer: 0,
            hints: ["주황 $x$좌표에 3을 더하고, 보라 $y$좌표에 $-5$를 더해요."],
            explain: "$(-1 + 3, 4 + (-5)) = (2, -1)$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "점의 평행이동",
          md: "$x$축의 방향으로 $m$만큼, $y$축의 방향으로 $n$만큼: $(x, y) \\to (x + m, y + n)$",
        },
      ],
    },
    {
      id: "flip-point",
      title: "종이 뒤집기: 네 가지 대칭이동",
      blocks: [
        {
          type: "widget",
          widget: "FigureMoveMirror",
          params: { mode: "point", P: [3, 1], moves: ["xAxis", "yAxis", "origin", "yx"], move: "xAxis" },
          caption: "네 가지 대칭을 차례로 골라 보세요. 분홍색이 거울이에요. 숫자의 부호가 바뀌는 것은 언제이고, 두 숫자가 자리를 바꾸는 것은 언제인가요?",
        },
        {
          type: "text",
          md: `분홍 거울에 대고 종이를 뒤집으면 점은 거울 건너편 같은 거리에 생겨요. 이것을 **대칭이동**이라고 해요.

- $x$축이 거울이면 위아래만 뒤집혀서 보라 $y$좌표의 부호만 바뀌어요.
- $y$축이 거울이면 좌우만 뒤집혀서 주황 $x$좌표의 부호만 바뀌어요.
- 원점 대칭은 원점을 가운데 두고 반 바퀴 돌린 것이라 두 부호가 모두 바뀌어요.
- $y = x$가 거울이면 주황과 보라가 **자리를 바꿔요**.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "점 $(3, -2)$를 직선 $y = x$에 대하여 대칭이동한 점은 무엇일까요?",
            choices: ["$(-2, 3)$", "$(3, 2)$", "$(-3, 2)$", "$(2, -3)$"],
            answer: 0,
            hints: ["$y = x$ 대칭은 부호는 그대로, $x$좌표와 $y$좌표의 자리만 바꿔요."],
            explain: "자리를 바꾸면 $(-2, 3)$이에요. 두 점을 이은 선분의 중점 $(\\frac{1}{2}, \\frac{1}{2})$이 직선 $y = x$ 위에 있어요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "점의 대칭이동",
          md: "- $x$축: $(x, y) \\to (x, -y)$\n- $y$축: $(x, y) \\to (-x, y)$\n- 원점: $(x, y) \\to (-x, -y)$\n- 직선 $y = x$: $(x, y) \\to (y, x)$",
        },
      ],
    },
    {
      id: "flag-chain",
      title: "두 번 뒤집으면?",
      blocks: [
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "이번엔 이동을 여러 번 이어서 해 봐요. 점선 깃발은 처음 깃발을 **원점에 대하여** 대칭이동한 자리인데, '원점에 뒤집기' 단추는 숨겨 두었어요. 남은 단추들로 파란 깃발을 점선 깃발에 딱 겹쳐 보세요. 깃발이 향하는 방향까지 맞아야 해요.",
            widget: "FigureMoveMirror",
            params: { mode: "chain", P: [2, 1], target: ["origin"], hide: ["origin"] },
            goal: (s) => {
              const t = st(s);
              return !!t && t.mode === "chain" && t.match && !t.ops.includes("origin");
            },
            hints: ["원점 대칭은 주황, 보라 두 부호를 모두 바꾸는 것이에요. 한 번에 부호 하나씩 바꾸는 단추는 무엇인가요?", "밀기 단추로 옮겨도 깃발의 방향은 안 바뀌어요. 방향을 맞추려면 뒤집기가 필요해요."],
            explain: "'x축에 뒤집기' 다음에 'y축에 뒤집기'를 하면 $(x, y) \\to (x, -y) \\to (-x, -y)$로 원점 대칭과 같아요. 순서를 바꿔도 같아요.",
          },
        },
        {
          type: "text",
          md: "$x$축 대칭은 보라 부호를, $y$축 대칭은 주황 부호를 바꿔요. 둘을 이어서 하면 두 부호가 다 바뀌니 원점 대칭이에요. 한편 평행이동은 깃발의 방향을 바꾸지 못하고, 대칭이동은 깃발을 **뒤집어서** 방향을 바꿔요.",
        },
        {
          type: "callout",
          tone: "warn",
          title: "뒤집기와 밀기는 순서가 중요해요",
          md: "오른쪽으로 1칸 민 다음 $y$축에 뒤집는 것과, $y$축에 뒤집은 다음 오른쪽으로 1칸 미는 것은 결과가 달라요. 앞의 것은 $(x, y) \\to (x + 1, y) \\to (-x - 1, y)$, 뒤의 것은 $(-x + 1, y)$예요. 단추로 직접 비교해 보세요.",
        },
      ],
    },
    {
      id: "slide-figure",
      title: "도형 밀기: 왜 x 대신 x − m을 넣을까",
      blocks: [
        {
          type: "widget",
          widget: "FigureMoveMirror",
          params: { mode: "equation", figure: "parabola", shape: [1, 0, 0], moves: ["shift"], m: 2, n: 1 },
          caption: "점 Q를 움직여 보세요. 초록 화살표는 Q를 거꾸로 밀어 되돌린 길이에요. 되돌린 점은 언제나 어디에 떨어지나요? '넣으면'과 '정리한 새 식'도 비교해 보세요.",
        },
        {
          type: "anim",
          anim: "H1ParabolaShiftBack",
          caption: "새 포물선 위의 점 Q를 거꾸로 되돌리면 어디에 떨어지는지, 그래서 식에 무엇이 들어가는지 보세요.",
        },
        {
          type: "check",
          key: "slide-figure.see",
          question: {
            kind: "choice",
            prompt: "이번에는 포물선 $y = x^2$을 왼쪽으로 1, 아래로 3 밀었어요. 새 포물선의 식은 무엇일까요?",
            choices: ["$y - 3 = (x - 1)^2$", "$y + 3 = (x - 1)^2$", "$y - 3 = (x + 1)^2$", "$y + 3 = (x + 1)^2$"],
            answer: 3,
            hints: ["새 포물선 위의 점 Q를 원래 포물선으로 되돌리려면 어느 쪽으로 몇 칸 옮겨야 하나요?", "되돌린 점의 좌표를 $y = x^2$의 $x$, $y$ 자리에 넣어요."],
            explain: "새 포물선 위의 점 $(x, y)$를 오른쪽으로 1, 위로 3 되돌리면 $(x + 1, y + 3)$이고, 이 점이 $y = x^2$ 위에 있어요. 그래서 $y + 3 = (x + 1)^2$이에요. 꼭짓점도 $(-1, -3)$으로 맞게 가요.",
          },
        },
        {
          type: "text",
          md: `다시 그림의 포물선이에요. $y = x^2$을 오른쪽으로 2, 위로 1 밀었어요. 새 포물선 위의 점 Q$(x, y)$를 **거꾸로** 왼쪽으로 2, 아래로 1 되돌리면 $(x - 2, y - 1)$이고, 이 점은 원래 포물선 위에 떨어져요.

원래 포물선 위에 있다는 것은 $y = x^2$에 넣어도 맞는다는 뜻이에요. 그래서 새 포물선의 식은 원래 식의 $x$ 자리에 $x - 2$를, $y$ 자리에 $y - 1$을 넣은 것이에요.`,
        },
        { type: "math", tex: "y - 1 = (x - 2)^2" },
        {
          type: "text",
          md: "정리하면 $y = (x - 2)^2 + 1$, 꼭짓점이 $(2, 1)$인 포물선이에요. 중3에서 배운 이차함수의 평행이동과 똑같아요. 원도 마찬가지예요. 원을 밀면 말뚝(중심)만 옮겨져요.",
        },
        {
          type: "check",
          key: "slide-figure.4",
          question: {
            kind: "choice",
            prompt: "원 $(x - 1)^2 + (y + 2)^2 = 4$를 $x$축의 방향으로 $-3$만큼, $y$축의 방향으로 5만큼 평행이동한 원의 방정식은 무엇일까요?",
            choices: ["$(x + 2)^2 + (y - 3)^2 = 4$", "$(x - 4)^2 + (y + 7)^2 = 4$", "$(x + 2)^2 + (y + 7)^2 = 4$", "$(x - 4)^2 + (y - 3)^2 = 4$"],
            answer: 0,
            hints: ["말뚝(중심) $(1, -2)$을 점처럼 옮겨 보세요.", "또는 $x$ 자리에 $x + 3$, $y$ 자리에 $y - 5$를 넣어도 돼요."],
            explain: "중심 $(1, -2)$가 $(1 - 3, -2 + 5) = (-2, 3)$으로 가니 $(x + 2)^2 + (y - 3)^2 = 4$예요. 식으로 하면 $(x + 3 - 1)^2 + (y - 5 + 2)^2 = 4$로 같은 답이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "도형의 평행이동",
          md: "$f(x, y) = 0$은 '$x$, $y$가 들어 있는 도형의 식'을 줄여 쓴 이름이에요. 예: $y - x^2 = 0$\n방정식 $f(x, y) = 0$이 나타내는 도형을 $x$축의 방향으로 $m$, $y$축의 방향으로 $n$만큼 평행이동하면\n$f(x - m, y - n) = 0$\n점은 $+m$인데 식은 $-m$인 까닭: 새 점을 **되돌려야** 원래 도형에 닿기 때문이에요.",
        },
      ],
    },
    {
      id: "flip-figure",
      title: "도형 뒤집기: 식에서 무엇을 바꿀까",
      blocks: [
        {
          type: "widget",
          widget: "FigureMoveMirror",
          params: { mode: "equation", figure: "line", shape: [2, 1], moves: ["xAxis", "yAxis", "origin", "yx"], move: "xAxis" },
          caption: "직선 y = 2x + 1을 네 가지 거울에 뒤집어 보세요. '규칙'에서 x와 y 자리에 무엇이 들어가는지 보세요.",
        },
        {
          type: "text",
          md: `뒤집기도 되돌리기로 생각해요. $x$축에 뒤집은 도형 위의 점 $(x, y)$를 다시 뒤집으면 $(x, -y)$이고, 이 점이 원래 직선 위에 있어요. 그래서 $y$ 자리에 $-y$를 넣어요.`,
        },
        { type: "math", tex: "-y = 2x + 1" },
        {
          type: "text",
          md: "정리하면 $y = -2x - 1$이에요. 뒤집기는 한 번 더 하면 제자리로 돌아오니, 되돌리는 방법이 점을 옮기는 방법과 똑같아요. 그래서 대칭이동은 점의 규칙을 그대로 식에 쓰면 돼요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "직선 $y = 3x - 6$을 직선 $y = x$에 대하여 대칭이동한 직선의 $y$절편은 얼마일까요?",
            answer: 2,
            hints: ["$x$와 $y$를 맞바꾸면 $x = 3y - 6$이에요.", "$y$절편은 $x = 0$일 때의 $y$ 값이에요."],
            explain: "$x = 3y - 6$에 $x = 0$을 넣으면 $3y = 6$, $y = 2$예요. 원래 직선의 $x$절편 $(2, 0)$이 자리를 바꿔 $(0, 2)$가 된 거예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "도형의 대칭이동",
          md: "방정식 $f(x, y) = 0$이 나타내는 도형을\n\n- $x$축에 대하여: $f(x, -y) = 0$\n- $y$축에 대하여: $f(-x, y) = 0$\n- 원점에 대하여: $f(-x, -y) = 0$\n- 직선 $y = x$에 대하여: $f(y, x) = 0$",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-minus-m",
      question: "점은 +m만큼 옮기는데, 왜 식에서는 x 대신 x − m을 넣어요? 거꾸로 아니에요?",
      answer: [
        {
          type: "text",
          md: "식은 '이 점이 도형 위에 있나?'를 검사하는 시험지예요. 새 도형 위의 점이 맞는지 알려면, 그 점을 **거꾸로 되돌려서** 원래 시험지(원래 식)에 넣어 봐야 해요. 오른쪽으로 2 민 도형이면 왼쪽으로 2 되돌리니 $x - 2$를 넣어요.\n\n예: $y = x^2$을 오른쪽으로 2 밀면 꼭짓점이 $x = 2$에 와야 해요. $(x - 2)^2$은 $x = 2$에서 0이 되니 맞고, $(x + 2)^2$은 $x = -2$에서 0이 되어 왼쪽으로 가 버려요.",
        },
      ],
      children: [
        {
          id: "why-parabola-shift",
          question: "중3에서 본 y = a(x − p)² + q가 바로 이거예요?",
          answer: [
            {
              type: "text",
              md: "네. $y = ax^2$을 $x$축의 방향으로 $p$, $y$축의 방향으로 $q$만큼 평행이동하면 $y - q = a(x - p)^2$, 곧 $y = a(x - p)^2 + q$예요. 꼭짓점 $(0, 0)$이 $(p, q)$로 옮겨져요.",
            },
          ],
          leadsTo: "m3-quadratic-translation",
        },
      ],
    },
    {
      id: "why-swap",
      question: "직선 y = x에 대칭이동하면 왜 x좌표와 y좌표가 자리를 바꿔요?",
      answer: [
        {
          type: "text",
          md: "P$(2, 1)$과 P′$(1, 2)$를 보세요. 두 점은 정사각형 $(1, 1), (2, 1), (2, 2), (1, 2)$의 마주 보는 꼭짓점이고, 직선 $y = x$는 이 정사각형의 대각선이에요. 정사각형을 대각선으로 접으면 가로와 세로가 포개지듯, 주황과 보라가 자리를 바꿔요.",
        },
      ],
      children: [
        {
          id: "why-swap-check",
          question: "정말 대칭인지 식으로 확인할 수 있어요?",
          answer: [
            {
              type: "text",
              md: "대칭이면 두 가지가 맞아야 해요. ① PP′의 중점 $(\\frac{3}{2}, \\frac{3}{2})$이 거울 $y = x$ 위에 있다. ② PP′의 기울기 $\\frac{2 - 1}{1 - 2} = -1$과 거울의 기울기 1의 곱이 $-1$, 곧 수직이다. 둘 다 맞아요.",
            },
          ],
          leadsTo: "h1-parallel-perpendicular",
        },
      ],
    },
    {
      id: "why-two-flips",
      question: "x축에 뒤집고 y축에 또 뒤집으면 왜 원점 대칭이 돼요?",
      answer: [
        {
          type: "text",
          md: "$x$축 대칭은 $y$좌표의 부호를, $y$축 대칭은 $x$좌표의 부호를 바꿔요. 이어서 하면 $(x, y) \\to (x, -y) \\to (-x, -y)$로 두 부호가 다 바뀌어요. 그림으로는 위아래로 한 번, 좌우로 한 번 뒤집은 것이 원점을 가운데 두고 반 바퀴 돌린 것과 같아요.",
        },
      ],
      children: [
        {
          id: "why-quadrant",
          question: "부호가 바뀌면 점이 어느 사분면으로 가요?",
          answer: [
            {
              type: "text",
              md: "제1사분면은 $(+, +)$, 제2사분면은 $(-, +)$, 제3사분면은 $(-, -)$, 제4사분면은 $(+, -)$예요. 원점 대칭은 두 부호를 다 바꾸니 제1사분면의 점은 제3사분면으로 가요.",
            },
          ],
          leadsTo: "m1-coordinate-plane",
        },
      ],
    },
    {
      id: "why-use",
      question: "이걸 왜 배워요? 도형의 이동은 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "기본 그래프 몇 개만 알면, 나머지는 밀고 뒤집어서 그릴 수 있어요. 곧 배울 유리함수 $y = \\dfrac{1}{x - 2} + 3$은 $y = \\dfrac{1}{x}$를 민 것이고, 역함수의 그래프는 $y = x$에 뒤집은 것이에요.\n\n화면 속에서도 써요. 게임 캐릭터가 왼쪽을 보게 할 때는 그림의 모든 점에 $x \\to -x$(y축 대칭)를 하고, 사진 앱의 '좌우 반전'도 같은 계산이에요.",
        },
      ],
      children: [
        {
          id: "why-use-hyperbola",
          question: "y = 1/x 그래프는 어떤 모양이었죠?",
          answer: [
            {
              type: "text",
              md: "중1에서 배운 반비례 그래프예요. $x$가 커지면 $y$는 0에 가까워지고, $x$가 0에 가까워지면 $y$가 아주 커지거나($x$가 양수일 때) 아주 작아지는($x$가 음수일 때) 두 갈래의 곡선이에요. 이 곡선을 통째로 밀면 다가가는 선(축)도 함께 밀려요.",
            },
          ],
          leadsTo: "m1-inverse-proportion",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "flip-x",
      title: "x축에 뒤집은 점",
      level: 1,
      question: {
        kind: "choice",
        prompt: "점 $(4, -3)$을 $x$축에 대하여 대칭이동한 점은 무엇일까요?",
        choices: ["$(4, 3)$", "$(-4, -3)$", "$(-4, 3)$", "$(-3, 4)$"],
        answer: 0,
        hints: ["$x$축이 거울이면 위아래만 뒤집혀요. 어느 좌표의 부호가 바뀌나요?"],
        explain: "$x$축 대칭은 $y$좌표의 부호만 바꿔요. $(4, -3) \\to (4, 3)$이에요.",
      },
    },
    {
      id: "slide-point-sum",
      title: "점 밀기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "점 $(1, 4)$를 $x$축의 방향으로 2만큼, $y$축의 방향으로 $-3$만큼 평행이동한 점을 $(a, b)$라 할 때, $a + b$의 값은 얼마일까요?",
        answer: 4,
        hints: ["주황 $x$좌표에 2를, 보라 $y$좌표에 $-3$을 더해요."],
        explain: "$(1 + 2, 4 - 3) = (3, 1)$이니 $a + b = 3 + 1 = 4$예요.",
      },
    },
    {
      id: "move-circle",
      title: "원을 목표 자리로 밀기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "원 $(x - 1)^2 + (y - 2)^2 = 4$를 평행이동해서 원 $(x + 2)^2 + (y - 3)^2 = 4$가 되게 $m$, $n$을 맞춰 보세요.",
        widget: "FigureMoveMirror",
        params: { mode: "equation", figure: "circle", shape: [1, 2, 2], moves: ["shift"], m: 0, n: 0 },
        goal: (s) => {
          const t = st(s);
          return !!t && t.mode === "equation" && t.figure === "circle" && t.shape[0] === -2 && t.shape[1] === 3;
        },
        hints: ["새 원의 말뚝(중심)은 어디인가요? $(x + 2)^2$을 잘 보세요.", "말뚝을 $(1, 2)$에서 $(-2, 3)$으로 옮기려면 오른쪽(왼쪽)으로, 위(아래)로 몇 칸인가요?"],
        explain: "중심이 $(1, 2)$에서 $(-2, 3)$으로 가야 하니 $m = -3$, $n = 1$이에요.",
      },
    },
    {
      id: "slide-line",
      title: "직선 밀기",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "직선 $y = 2x + 1$을 $x$축의 방향으로 1만큼, $y$축의 방향으로 $-4$만큼 평행이동한 직선의 $y$절편은 얼마일까요?",
        answer: -5,
        hints: ["$x$ 자리에 $x - 1$을, $y$ 자리에 $y + 4$를 넣어요.", "$y + 4 = 2(x - 1) + 1$을 정리해요."],
        explain: "$y + 4 = 2(x - 1) + 1$이니 $y = 2x - 5$예요. $y$절편은 $-5$예요. 확인: 원래 직선 위의 점 $(0, 1)$을 밀면 $(1, -3)$이고, $2 \\cdot 1 - 5 = -3$으로 새 직선 위에 있어요.",
      },
    },
    {
      id: "triangle-area",
      title: "뒤집어 만든 삼각형",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "점 A$(3, 1)$을 직선 $y = x$에 대하여 대칭이동한 점을 B, 점 B를 원점에 대하여 대칭이동한 점을 C라 해요. 삼각형 ABC의 넓이는 얼마일까요?",
        answer: 8,
        hints: [
          "B는 자리 바꾸기, C는 두 부호 바꾸기예요. 세 점의 좌표를 먼저 구해요.",
          "B와 C는 원점에 대칭이라 선분 BC의 중점이 원점이에요. 삼각형을 원점으로 나눠 보거나, 큰 직사각형에서 세 직각삼각형을 빼 보세요.",
        ],
        explain: "B$(1, 3)$, C$(-1, -3)$이에요. 세 점을 둘러싼 직사각형(가로 $-1$부터 3까지 4, 세로 $-3$부터 3까지 6)의 넓이 24에서 둘레의 세 직각삼각형 $\\frac{1}{2} \\cdot 2 \\cdot 2 = 2$, $\\frac{1}{2} \\cdot 2 \\cdot 6 = 6$, $\\frac{1}{2} \\cdot 4 \\cdot 4 = 8$을 빼면 $24 - 16 = 8$이에요.",
      },
    },
    {
      id: "parabola-shift",
      title: "포물선은 얼마나 밀렸을까",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "포물선 $y = x^2 - 4x + 5$를 $x$축의 방향으로 $m$만큼, $y$축의 방향으로 $n$만큼 평행이동했더니 포물선 $y = x^2 + 2x + 3$이 되었어요. $m + n$의 값은 얼마일까요?",
        answer: -2,
        hints: ["두 식을 $y = (x - p)^2 + q$ 꼴로 바꿔 꼭짓점을 찾아요.", "평행이동하면 꼭짓점이 점처럼 $(+m, +n)$만큼 움직여요."],
        explain: "$y = (x - 2)^2 + 1$의 꼭짓점은 $(2, 1)$, $y = (x + 1)^2 + 2$의 꼭짓점은 $(-1, 2)$예요. $m = -1 - 2 = -3$, $n = 2 - 1 = 1$이니 $m + n = -2$예요.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [{ who: "junho", mood: "surprised", pose: "point" }, { who: "minseo", mood: "happy" }],
      prop: { item: "paper", label: "P(2, 1) → P′(1, 2)" },
      lines: [
        { who: "junho", text: "부호는 그대로고, 두 수가 자리만 바꿨네! $(1, 2)$로 갔어." },
        { who: "minseo", text: "거울 $y = x$에서 똑같이 떨어진 건너편이야." },
      ],
    },
    {
      scene: "classroom",
      actors: [{ who: "doyun", mood: "neutral" }, { who: "harin", mood: "happy", pose: "cheer" }],
      lines: [
        { who: "doyun", text: "포물선을 오른쪽으로 2 밀었더니 식에는 거꾸로 $x - 2$가 들어갔어." },
        { who: "harin", text: "새 점을 되돌려야 원래 식에 맞으니까!" },
      ],
    },
  ],
  summary: {
    picture: { anim: "H1ParabolaShiftBack" },
    tex: "f(x - m, y - n) = 0",
    line: "도형을 밀면 식에는 거꾸로 되돌린 좌표를 넣어요. 뒤집기는 점의 규칙 그대로 넣어요.",
  },
};

export default lesson;
