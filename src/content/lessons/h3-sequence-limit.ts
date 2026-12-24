/**
 * 수열의 극한(고3 미적분Ⅱ, 수열의 극한).
 * 그림 언어: 수열의 항 = 점 (n, aₙ)(파랑), 극한값 = 주황 점선, '다가간다' = 주황 띠를 아무리 좁혀도 어느 문지기 N(◆) 뒤로는
 * 모든 점이 띠 안에 들어온다(초록 점). 띠 밖은 빨간 점.
 * 흐름: 다가가는 점 → 띠와 문지기(수렴의 뜻) → 가둘 수 없는 수열(발산) → ∞/∞ 꼴 → ∞ − ∞ 꼴 → 샌드위치(대소 관계)
 * 위젯: H3SeqLimitDots
 */
import type { Lesson } from "@/content/types";
import type { H3SeqLimitDotsState } from "@/widgets/H3SeqLimitDots";

const dots = (s: unknown): H3SeqLimitDotsState | null =>
  s && typeof s === "object" && "firstGood" in s && "gate" in s ? (s as H3SeqLimitDotsState) : null;

const lesson: Lesson = {
  conceptId: "h3-sequence-limit",

  hook: {
    title: "0.999…는 어디로 갈까",
    comic: [
      {
        scene: "classroom",
        narration: "준호가 적어 가는 수들",
        actors: [{ who: "junho", mood: "happy", pose: "point" }, { who: "harin", mood: "neutral" }],
        prop: { item: "paper", label: "$0.9,\\ 0.99,\\ 0.999,\\ \\ldots$" },
        lines: [
          { who: "junho", text: "9를 하나씩 끝없이 붙여 갈 거야. 종이가 다 찰 때까지!" },
          { who: "harin", text: "점점 커지는데, 끝없이 커지는 걸까?" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "minseo", mood: "neutral", pose: "think" }, { who: "doyun", mood: "thinking" }],
        lines: [
          { who: "minseo", text: "몇 개를 붙여 봐도 1보다 작아. 그러니 $0.999\\cdots$도 1보다 아주 조금 작은 수야." },
          { who: "doyun", text: "그 ‘아주 조금’은 얼마인데?" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "harin", mood: "thinking", pose: "point" }, { who: "junho", mood: "surprised" }],
        lines: [{ who: "harin", text: "9를 끝없이 붙이면, 이\u00a0수들은 결국 어디로 다가가는 거야?" }],
      },
    ],
    md: "아래 그림은 이 수들을 차례로 점으로 찍은 거예요. 아래쪽 ◆를 오른쪽으로 끌면 그 자리의 수가 보여요.",
    widget: { widget: "H3SeqLimitDots", params: { seq: "nines", nMax: 12, showBand: false, showLimit: false, gateAt: 1 } },
  },

  steps: [
    {
      id: "approach",
      title: "점이 다가가는 높이",
      blocks: [
        {
          type: "widget",
          widget: "H3SeqLimitDots",
          params: { seq: "inv", choices: ["inv", "ratio", "alt"], showBand: false, gate: false },
          caption: "수열을 바꿔 가며 보세요. 오른쪽으로 갈수록 파란 점들은 어느 높이로 모여드나요?",
        },
        {
          type: "text",
          md: "수열은 첫째 항, 둘째 항, …처럼 수를 차례로 늘어놓은 것이에요. $n$번째 항 $a_n$을 점 $(n, a_n)$으로 찍으면 그림이 돼요.\n\n세 수열 모두 $n$이 커질수록 점이 **주황 점선 높이**로 모여요. $\\frac{1}{n}$은 0으로, $\\frac{2n-1}{n+2}$는 2로요. $\\frac{(-1)^n}{n}$은 위아래를 오가지만 그래도 0으로 모여요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "수렴과 극한값",
          md: "수열 $\\{a_n\\}$에서 $n$이 한없이 커질 때 $a_n$의 값이 일정한 값 $\\alpha$에 한없이 가까워지면, 수열 $\\{a_n\\}$은 $\\alpha$에 **수렴**한다고 해요. $\\alpha$를 수열의 **극한값** 또는 **극한**이라 하고, 이렇게 써요.",
        },
        { type: "math", tex: "\\lim_{n \\to \\infty} a_n = \\alpha" },
        {
          type: "text",
          md: "$\\lim$은 '극한'(limit)의 줄임말이고, $n \\to \\infty$는 '$n$이 한없이 커질 때'라고 읽어요. $\\infty$(무한대)는 수가 아니라 '한없이 커지는 상태'를 나타내는 기호예요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "위 그림에서 수열 $a_n = \\frac{2n-1}{n+2}$를 골라 보세요. $\\lim_{n \\to \\infty} a_n$의 값은 얼마일까요?",
            answer: 2,
            hints: ["오른쪽 끝으로 갈수록 파란 점이 어느 점선 높이에 붙나요?", "$n = 1000$이면 $\\frac{1999}{1002}$로 거의 2예요."],
            explain: "점들이 높이 2인 주황 점선으로 모여요. $n = 1000$이면 $\\frac{1999}{1002} \\approx 1.995$예요. 그래서 $\\lim_{n \\to \\infty} \\frac{2n-1}{n+2} = 2$예요.",
          },
        },
      ],
    },
    {
      id: "band",
      title: "띠를 좁혀도 갇혀요",
      blocks: [
        {
          type: "widget",
          widget: "H3SeqLimitDots",
          params: { seq: "inv", nMax: 40, band: 0.5, gateAt: 1 },
          caption: "주황 띠를 좁혀 보세요. 그다음 문지기 ◆를 옮겨, 그 뒤의 점이 모두 초록(띠 안)이 되는 자리를 찾아보세요.",
        },
        {
          type: "anim",
          anim: "H3SeqNinesZoom",
          caption: "도입의 $0.9$, $0.99$, $0.999$, …를 $1$ 둘레에서 10배씩 확대해 가며 지켜보세요.",
        },
        {
          type: "check",
          key: "band.see",
          question: {
            kind: "choice",
            prompt: "마지막 그림의 띠에서 반폭(가운데에서 띠 끝까지의 거리)은 $0.00005$ 그대로 두고, 가운데만 $1$에서 $0.9999$로 옮겨요. 다섯째 항 $0.99999$부터 뒤의 점들은 어떻게 될까요?",
            choices: ["모두 띠 안에 있어요", "모두 띠 밖에 있어요", "처음 몇 개만 밖이고, 뒤로 가면 띠 안에 들어와요", "띠 안과 밖을 번갈아 오가요"],
            answer: 1,
            hints: ["옮긴 띠의 오른쪽 끝은 $0.9999 + 0.00005 = 0.99995$예요.", "$0.99999$는 그 끝보다 큰가요, 작은가요? 그다음 항들은요?"],
            explain: "옮긴 띠의 오른쪽 끝은 $0.99995$예요. $0.99999$도, 그 뒤의 더 큰 항들도 모두 이 끝을 넘어가서 띠 밖이에요. 띠의 가운데가 $1$보다 조금이라도 작으면, 띠를 충분히 좁혔을 때 뒤의 점들을 가둘 수 없어요.",
          },
        },
        {
          type: "text",
          md: "맨 위 그림의 수열 $\\frac{1}{n}$로 돌아가, '한없이 가까워진다'를 그림으로 확인하는 방법을 정리해 봐요. 극한값 0을 가운데로 **주황 띠**를 깔아요. **반폭**은 가운데 점선에서 띠 끝까지의 거리예요. **문지기 ◆**는 '이 항부터 뒤쪽만 볼게요'라는 표시예요.\n\n띠의 반폭이 $0.5$이면 3번째 항부터, $0.1$이면 11번째 항부터 모두 띠 안이에요.\n\n띠를 좁히면 문지기는 뒤로 물러나야 하지만, **어떤 띠를 깔아도 문지기 자리는 늘 있어요.** 이것이 '0에 한없이 가까워진다'의 정확한 뜻이에요.",
        },
        {
          type: "check",
          key: "band.2",
          question: {
            kind: "puzzle",
            prompt: "띠의 반폭이 $0.03$으로 아주 좁아요. 문지기 ◆를 옮겨, **그 뒤의 점이 모두 띠 안**에 들어오는 **가장 앞자리**를 찾아보세요.",
            widget: "H3SeqLimitDots",
            params: { seq: "inv", nMax: 40, band: 0.03, bandLock: true, gateAt: 1 },
            goal: (s) => {
              const m = dots(s);
              return !!m && m.seq === "inv" && Math.abs(m.band - 0.03) < 1e-9 && m.atFirst;
            },
            hints: ["띠 안이려면 $\\frac{1}{n} < 0.03$이어야 해요.", "$\\frac{1}{33} \\approx 0.0303$, $\\frac{1}{34} \\approx 0.0294$예요."],
            explain: "$\\frac{1}{n} < 0.03$이려면 $n > \\frac{100}{3} = 33.3\\cdots$이어야 해요. 그래서 34번째 항부터 모두 띠 안이에요. 띠가 아무리 좁아도 이렇게 문지기 자리를 찾을 수 있으니 $\\lim_{n \\to \\infty} \\frac{1}{n} = 0$이에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          title: "극한값에 '닿을' 필요는 없어요",
          md: "$\\frac{1}{n}$은 아무리 커져도 0이 되지는 않아요. 그래도 극한값은 0이에요. 극한은 '도착하는 값'이 아니라 '**다가가는 값**'이에요.",
        },
      ],
    },
    {
      id: "diverge",
      title: "아무리 해도 못 가두는 수열",
      blocks: [
        {
          type: "widget",
          widget: "H3SeqLimitDots",
          params: { seq: "osc", choices: ["osc", "square", "down"], nMax: 30, moveBand: true, center: 0, band: 0.5, gateAt: 5 },
          caption: "띠의 가운데와 폭, 문지기를 마음대로 바꿔 보세요. 문지기 뒤의 점을 모두 띠 안에 가둘 수 있나요?",
        },
        {
          type: "text",
          md: "$(-1)^n$은 $-1$과 $1$을 끝없이 오가요. 띠를 0에 깔면 두 높이가 다 띠 밖이고, 1에 깔면 $-1$ 쪽 점이 밖이에요. 어디에 깔아도 못 가둬요.\n\n$n^2$은 점이 위로 무대를 뚫고 나가고(▲), $3 - n$은 아래로 뚫고 나가요. 이렇게 수렴하지 않는 수열은 **발산**한다고 해요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "발산의 세 가지 모양",
          md: "· $a_n$이 한없이 커지면 **양의 무한대로 발산**: $\\lim_{n \\to \\infty} a_n = \\infty$\n· $a_n$이 음수이면서 절댓값이 한없이 커지면 **음의 무한대로 발산**: $\\lim_{n \\to \\infty} a_n = -\\infty$\n· 수렴하지도 않고 양·음의 무한대로 발산하지도 않으면 **진동**한다고 해요. 예: $(-1)^n$",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "다음 수열 가운데 **수렴하는** 것은 무엇일까요?",
            choices: ["$a_n = n^2$", "$a_n = (-1)^n$", "$a_n = 3 - n$", "$a_n = \\frac{(-1)^n}{n}$"],
            answer: 3,
            hints: ["위 그림과 첫째 단계 그림에서 각 수열의 점이 어떻게 움직였는지 떠올려 보세요."],
            explain: "$\\frac{(-1)^n}{n}$은 부호가 바뀌어도 크기 $\\frac{1}{n}$이 0으로 줄어 0에 수렴해요. $n^2$은 양의 무한대로, $3 - n$은 음의 무한대로 발산하고, $(-1)^n$은 진동해요.",
          },
        },
      ],
    },
    {
      id: "inf-over-inf",
      title: "∞/∞ 꼴: 분모의 최고차항으로 나누기",
      blocks: [
        {
          type: "widget",
          widget: "H3SeqLimitDots",
          params: { seq: "ratio", nMax: 30, band: 0.3, gateAt: 10 },
          caption: "문지기를 오른쪽 끝으로 옮겨 30번째 항의 값을 보세요. 분자와 분모는 둘 다 커지는데 몫은 어디로 가나요?",
        },
        {
          type: "text",
          md: "$a_n = \\frac{2n - 1}{n + 2}$에서 분자도 분모도 한없이 커져요($\\frac{\\infty}{\\infty}$ 꼴). 이대로는 극한을 알기 어려우니 **분자와 분모를 분모의 최고차항 $n$으로 나눠요.** 분수의 분자와 분모를 같은 수로 나누어도 값은 그대로예요.",
        },
        { type: "math", tex: "\\frac{2n - 1}{n + 2} = \\frac{2 - \\frac{1}{n}}{1 + \\frac{2}{n}}" },
        {
          type: "text",
          md: "$n$이 커지면 $\\frac{1}{n}$과 $\\frac{2}{n}$은 0으로 가요(둘째 단계의 띠 그림). 그래서 분자는 2로, 분모는 1로 가고, 몫은 $\\frac{2}{1} = 2$로 가요. 그림의 점이 2로 모인 것과 같아요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "수열의 극한에 대한 기본 성질",
          md: "$\\lim a_n = \\alpha$, $\\lim b_n = \\beta$($\\alpha$, $\\beta$는 실수)이면\n· $\\lim (a_n \\pm b_n) = \\alpha \\pm \\beta$, $\\lim c\\,a_n = c\\alpha$ ($c$는 상수)\n· $\\lim a_n b_n = \\alpha\\beta$\n· $\\lim \\frac{a_n}{b_n} = \\frac{\\alpha}{\\beta}$ (단, $b_n \\ne 0$, $\\beta \\ne 0$)\n수렴하는 수열끼리는 극한값끼리 계산하면 돼요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$\\lim_{n \\to \\infty} \\frac{3n^2 + 1}{n^2 + n}$의 값은 얼마일까요?",
            answer: 3,
            hints: ["분모의 최고차항은 $n^2$이에요. 분자와 분모를 $n^2$으로 나눠 보세요.", "$\\frac{3 + \\frac{1}{n^2}}{1 + \\frac{1}{n}}$이 돼요."],
            explain: "분자와 분모를 $n^2$으로 나누면 $\\frac{3 + \\frac{1}{n^2}}{1 + \\frac{1}{n}}$이고, $\\frac{1}{n^2} \\to 0$, $\\frac{1}{n} \\to 0$이니 극한값은 $\\frac{3}{1} = 3$이에요. 차수가 같으면 최고차항의 계수의 비가 극한값이에요.",
          },
        },
      ],
    },
    {
      id: "inf-minus-inf",
      title: "∞ − ∞ 꼴: 유리화하기",
      blocks: [
        {
          type: "widget",
          widget: "H3SeqLimitDots",
          params: { seq: "rootdiff", nMax: 30, band: 0.1, gateAt: 1 },
          caption: "√(n²+n)도 n도 한없이 커지는데, 그 차는 어디로 가나요? 띠를 좁히고 문지기를 옮겨 보세요.",
        },
        {
          type: "text",
          md: "$\\sqrt{n^2 + n}$과 $n$은 둘 다 양의 무한대로 발산해요($\\infty - \\infty$ 꼴). 그런데 점은 0이 아니라 **$\\frac{1}{2}$**로 모여요. $\\infty - \\infty$는 0이라고 할 수 없어요.\n\n근호가 있는 차는 분모가 1인 분수로 보고 **분자를 유리화**해요. 곱셈 공식 $(A - B)(A + B) = A^2 - B^2$을 써요.",
        },
        { type: "math", tex: "\\sqrt{n^2 + n} - n = \\frac{n}{\\sqrt{n^2 + n} + n}" },
        { type: "math", tex: "= \\frac{1}{\\sqrt{1 + \\frac{1}{n}} + 1} \\to \\frac{1}{1 + 1}" },
        {
          type: "callout",
          tone: "idea",
          md: "$\\infty - \\infty$ 꼴은 **유리화**해서 $\\frac{\\infty}{\\infty}$ 꼴로 바꾼 뒤, 분모의 최고차항으로 나눠요. 여기서는 $\\lim_{n \\to \\infty} (\\sqrt{n^2 + n} - n) = \\frac{1}{2}$이에요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$\\lim_{n \\to \\infty} (\\sqrt{n^2 + 4n} - n)$의 값은 얼마일까요?",
            answer: 2,
            hints: ["$\\sqrt{n^2 + 4n} + n$을 분자와 분모에 곱해요.", "$\\frac{4n}{\\sqrt{n^2 + 4n} + n}$의 분자와 분모를 $n$으로 나눠요."],
            explain: "$\\sqrt{n^2 + 4n} - n = \\frac{4n}{\\sqrt{n^2 + 4n} + n} = \\frac{4}{\\sqrt{1 + \\frac{4}{n}} + 1}$이고, $n \\to \\infty$이면 $\\frac{4}{1 + 1} = 2$예요.",
          },
        },
      ],
    },
    {
      id: "squeeze",
      title: "양쪽에서 조이면",
      blocks: [
        {
          type: "widget",
          widget: "H3SeqLimitDots",
          params: { seq: "alt", nMax: 30, squeeze: true, band: 0.3, gateAt: 3 },
          caption: "가운데 수열의 점은 보라색 빈 점 두 줄 사이(또는 그 위)에 끼어 있어요. 띠를 좁히면서 문지기를 옮겨 보세요.",
        },
        {
          type: "text",
          md: "가운데 수열 $\\frac{(-1)^n}{n}$의 점은 늘 보라색 두 줄 $-\\frac{1}{n}$과 $\\frac{1}{n}$ 사이에 있어요(한쪽 줄과 겹치기도 해요). 그런데 보라색 두 줄은 모두 0으로 가요.\n\n두 줄이 문지기 뒤에서 띠 안에 들어오면, 그 사이에 낀 점도 띠 밖으로 나갈 수 없어요(초록 점). 그래서 가운데 수열도 0으로 가요.",
        },
        {
          type: "callout",
          tone: "idea",
          title: "수열의 극한의 대소 관계",
          md: "모든 자연수 $n$에 대하여 $a_n \\le c_n \\le b_n$이고 $\\lim a_n = \\lim b_n = \\alpha$이면 $\\lim c_n = \\alpha$예요. 또 $a_n \\le b_n$이고 두 수열이 수렴하면 $\\lim a_n \\le \\lim b_n$이에요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "수열 $\\{c_n\\}$이 모든 자연수 $n$에 대하여 $3 - \\frac{1}{n} \\le c_n \\le 3 + \\frac{2}{n}$을 만족해요. $\\lim_{n \\to \\infty} c_n$의 값은 얼마일까요?",
            answer: 3,
            hints: ["양쪽 끝 수열의 극한값을 각각 구해 보세요."],
            explain: "$\\lim (3 - \\frac{1}{n}) = 3$, $\\lim (3 + \\frac{2}{n}) = 3$이에요. 양쪽이 모두 3으로 조여 오니 그 사이의 $c_n$도 3으로 수렴해요.",
          },
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-use",
      question: "수열의 극한은 이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "'끝없이 계속하면 어디에 닿는가'를 묻는 일은 생각보다 많아요. 원 안에 정다각형을 그리고 변을 끝없이 늘리면 원의 넓이에 다가가고, $\\sqrt{2}$는 $1.4$, $1.41$, $1.414$, …처럼 점점 정확해지는 수열의 극한값으로 볼 수 있어요.\n\n미분(순간의 빠르기)과 적분(곡선 아래 넓이)도 모두 극한으로 정해요. 수열의 극한은 그 출발점이에요.",
        },
      ],
      children: [
        {
          id: "why-nines-one",
          question: "그럼 0.999…는 정말 1이에요?",
          answer: [
            {
              type: "text",
              md: "네. $0.999\\cdots$는 도입의 수열 $0.9, 0.99, 0.999, \\ldots$의 극한값을 뜻하고, 그 극한값이 1이에요. 1과의 차이는 $0.1, 0.01, 0.001, \\ldots$로 0에 한없이 가까워지기 때문이에요. 중학교에서 순환소수 $0.\\dot{9}$를 분수로 바꿨을 때도 $\\frac{9}{9} = 1$이었어요.",
            },
          ],
          leadsTo: "m2-repeating-decimal-to-fraction",
        },
      ],
    },
    {
      id: "why-never-reach",
      question: "1/n은 0이 되지도 않는데 왜 극한값이 0이에요?",
      answer: [
        {
          type: "text",
          md: "극한값은 '언젠가 그 값이 되는 것'이 아니라 '**얼마든지 가까워지는 것**'이에요. $\\frac{1}{n}$은 0이 되지는 않지만, 0과의 거리를 $0.1$보다, $0.001$보다, 어떤 작은 수보다도 작게 만들 수 있어요(둘째 단계의 띠와 문지기).",
        },
      ],
      children: [
        {
          id: "why-close-means",
          question: "'얼마든지 가까워진다'와 '점점 가까워진다'는 달라요?",
          answer: [
            {
              type: "text",
              md: "달라요. $1 + \\frac{1}{n}$은 0에 '점점 가까워지기는' 해요($2, 1.5, 1.33, \\ldots$). 하지만 0과의 거리는 늘 1보다 커서, 반폭 $0.5$인 띠조차 못 들어가요. 그래서 0으로 수렴하지 않고, 실제 극한값은 1이에요. 극한값은 '아무리 좁은 띠라도 결국 들어가는' 단 하나의 값이에요.",
            },
          ],
          leadsTo: "h2-function-limit",
        },
      ],
    },
    {
      id: "why-inf-not-number",
      question: "∞는 수가 아니라면서 lim aₙ = ∞라고 써도 돼요?",
      answer: [
        {
          type: "text",
          md: "$\\lim a_n = \\infty$는 '극한값이 $\\infty$라는 수다'가 아니라 '**한없이 커진다**'는 상태를 짧게 쓴 거예요. 그래서 이때는 수렴한다고 하지 않고 '양의 무한대로 발산한다'고 해요. 극한의 성질(합·곱·몫)도 수렴할 때만 쓸 수 있어요.",
        },
      ],
      children: [
        {
          id: "why-inf-minus-inf",
          question: "그럼 ∞ − ∞는 왜 0이 아니에요?",
          answer: [
            {
              type: "text",
              md: "둘 다 '한없이 커진다'는 것만 알려 줄 뿐, 얼마나 빨리 커지는지는 알려 주지 않기 때문이에요. $n^2 - n$은 $\\infty$로, $(n + 1) - n$은 1로, $\\sqrt{n^2 + n} - n$은 $\\frac{1}{2}$로 가요. 모두 $\\infty - \\infty$ 꼴이지만 극한이 제각각이라, 식을 바꿔(유리화 등) 직접 따져야 해요.",
            },
          ],
          leadsTo: "m3-radical-mul-div",
        },
      ],
    },
    {
      id: "why-divide-top-degree",
      question: "∞/∞ 꼴에서 왜 하필 분모의 최고차항으로 나눠요?",
      answer: [
        {
          type: "text",
          md: "분모의 최고차항으로 나누면 분모가 '상수 + (0으로 가는 것들)'이 되어 0이 아닌 수로 수렴해요. 그러면 극한의 성질(몫의 극한)을 쓸 수 있어요. 다른 것으로 나누면 분모가 0이나 $\\infty$로 가서 성질을 쓸 수 없어요.",
        },
      ],
      children: [
        {
          id: "why-degree-compare",
          question: "분자와 분모의 차수가 다르면 어떻게 돼요?",
          answer: [
            {
              type: "text",
              md: "분모의 차수가 더 높으면 0으로 수렴해요. 예: $\\frac{n + 1}{n^2} = \\frac{1}{n} + \\frac{1}{n^2} \\to 0$. 분자의 차수가 더 높으면 발산해요. 예: $\\frac{n^2}{n + 1} = \\frac{n}{1 + \\frac{1}{n}} \\to \\infty$. 차수가 같으면 최고차항의 계수의 비가 극한값이에요.",
            },
          ],
          leadsTo: "h1-rational-function",
        },
      ],
    },
    {
      id: "why-sequence-vs-function",
      question: "함수의 극한이랑 수열의 극한은 뭐가 달라요?",
      answer: [
        {
          type: "text",
          md: "수열은 자연수 $n$에 수 $a_n$을 대응시키는 함수예요. 그래서 수열의 극한은 '$x$ 대신 자연수 $n$만 한없이 커지는' 함수의 극한이에요. 그래프가 이어진 곡선이 아니라 띄엄띄엄한 점이라는 것만 달라요.",
        },
      ],
      children: [
        {
          id: "why-sequence-is-function",
          question: "수열이 왜 함수예요?",
          answer: [
            {
              type: "text",
              md: "자연수 1, 2, 3, …마다 수가 하나씩 정해지기 때문이에요. 첫째 항 $a_1$, 둘째 항 $a_2$처럼요. 그래서 수열은 정의역이 자연수 전체인 함수 $f(n) = a_n$이라고 볼 수 있어요.",
            },
          ],
          leadsTo: "h2-arithmetic-sequence",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "warm-plus-one-over-n",
      title: "점선 찾기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$\\lim_{n \\to \\infty} \\left(5 + \\frac{1}{n}\\right)$의 값은 얼마일까요?",
        answer: 5,
        hints: ["$n$이 커지면 $\\frac{1}{n}$은 어디로 가나요?"],
        explain: "$\\frac{1}{n} \\to 0$이니 $5 + \\frac{1}{n}$은 5에 한없이 가까워져요. 극한값은 5예요.",
      },
    },
    {
      id: "warm-which-kind",
      title: "어떤 모양일까",
      level: 1,
      question: {
        kind: "choice",
        prompt: "수열 $a_n = 2 \\times (-1)^n$의 점을 찍으면 어떻게 될까요?",
        choices: ["0으로 수렴해요", "2로 수렴해요", "양의 무한대로 발산해요", "진동해요(발산)"],
        answer: 3,
        hints: ["$a_1 = -2$, $a_2 = 2$, $a_3 = -2$, …예요.", "셋째 단계의 $(-1)^n$ 그림과 비교해 보세요."],
        explain: "항이 $-2$, $2$, $-2$, $2$, …로 두 높이를 끝없이 오가요. 어디에 띠를 깔아도 문지기 뒤의 점을 모두 가둘 수 없으니 수렴하지 않고, 커지지도 않으니 진동해요.",
      },
    },
    {
      id: "gate-ratio",
      title: "문지기를 세워라",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "수열 $a_n = \\frac{2n-1}{n+2}$의 극한값 2를 가운데로 반폭 $0.3$인 띠가 있어요. 문지기 ◆를 옮겨, **그 뒤의 점이 모두 띠 안**에 들어오는 **가장 앞자리**를 찾아보세요.",
        widget: "H3SeqLimitDots",
        params: { seq: "ratio", nMax: 30, band: 0.3, bandLock: true, gateAt: 3 },
        goal: (s) => {
          const m = dots(s);
          return !!m && m.seq === "ratio" && Math.abs(m.band - 0.3) < 1e-9 && m.atFirst;
        },
        hints: ["$2 - \\frac{2n-1}{n+2} = \\frac{5}{n+2}$이에요. 이것이 $0.3$보다 작아야 해요.", "$\\frac{5}{n+2} < 0.3$이면 $n + 2 > 16.6\\cdots$이에요."],
        explain: "$2 - a_n = \\frac{5}{n+2}$이고, 이것이 $0.3$보다 작으려면 $n + 2 > \\frac{50}{3} = 16.6\\cdots$, 곧 $n \\ge 15$예요. 14번째 항은 $\\frac{27}{16} = 1.6875$로 띠($1.7$ 초과) 밖이고, 15번째 항 $\\frac{29}{17} \\approx 1.706$부터 모두 띠 안이에요.",
      },
    },
    {
      id: "inf-ratio",
      title: "센 항끼리",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$\\lim_{n \\to \\infty} \\frac{(2n + 1)(3n - 1)}{n^2 + 5}$의 값은 얼마일까요?",
        answer: 6,
        hints: ["분자를 전개하면 최고차항은 $6n^2$이에요.", "분자와 분모를 $n^2$으로 나눠요."],
        explain: "분자는 $6n^2 + n - 1$이에요. 분자와 분모를 $n^2$으로 나누면 $\\frac{6 + \\frac{1}{n} - \\frac{1}{n^2}}{1 + \\frac{5}{n^2}} \\to \\frac{6}{1} = 6$이에요.",
      },
    },
    {
      id: "boss-root-constant",
      title: "근호 속 상수 찾기",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$\\lim_{n \\to \\infty} \\left(\\sqrt{n^2 + an + 1} - n\\right) = 3$일 때, 상수 $a$의 값은 얼마일까요?",
        answer: 6,
        hints: ["분자를 유리화하면 $\\frac{an + 1}{\\sqrt{n^2 + an + 1} + n}$이에요.", "분자와 분모를 $n$으로 나누면 극한값이 $\\frac{a}{2}$로 나와요."],
        explain: "$\\sqrt{n^2 + an + 1} - n = \\frac{an + 1}{\\sqrt{n^2 + an + 1} + n} = \\frac{a + \\frac{1}{n}}{\\sqrt{1 + \\frac{a}{n} + \\frac{1}{n^2}} + 1}$이에요. $n \\to \\infty$이면 $\\frac{a}{1 + 1} = \\frac{a}{2}$이니, $\\frac{a}{2} = 3$에서 $a = 6$이에요.",
      },
    },
    {
      id: "boss-squeeze",
      title: "부등식으로 조이기",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "수열 $\\{a_n\\}$이 모든 자연수 $n$에 대하여 $4n - 1 < n a_n < 4n + 3$을 만족해요. $\\lim_{n \\to \\infty} \\frac{a_n + 2}{3}$의 값은 얼마일까요?",
        answer: 2,
        hints: ["각 변을 $n$으로 나누면 $a_n$이 두 수열 사이에 끼어요.", "$4 - \\frac{1}{n} < a_n < 4 + \\frac{3}{n}$에서 $\\lim a_n$을 구해요."],
        explain: "각 변을 $n(> 0)$으로 나누면 $4 - \\frac{1}{n} < a_n < 4 + \\frac{3}{n}$이에요. 양쪽이 모두 4로 수렴하니 $\\lim a_n = 4$예요. 극한의 성질로 $\\lim \\frac{a_n + 2}{3} = \\frac{4 + 2}{3} = 2$예요.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [{ who: "minseo", mood: "surprised" }, { who: "doyun", mood: "happy", pose: "point" }],
      lines: [
        { who: "minseo", text: "‘아주 조금’을 얼마로 잡아도, 뒤의 항들은 1에 그보다 더 가까워지네." },
        { who: "doyun", text: "띠를 아무리 좁혀도 어느 항부터는 다 들어가. 그러니 극한값은 1이야." },
      ],
    },
    {
      scene: "classroom",
      actors: [{ who: "harin", mood: "happy" }, { who: "minseo", mood: "proud" }],
      lines: [
        { who: "harin", text: "$0.999\\cdots$는 그\u00a0극한값을 뜻하는 거지?" },
        { who: "minseo", text: "응. 1보다 조금 작은 수가 아니라, 꼭 1이었어." },
      ],
    },
  ],
  summary: {
    picture: { anim: "H3SeqNinesZoom" },
    tex: "\\lim_{n \\to \\infty} a_n = \\alpha",
    line: "$\\alpha$ 둘레에 아무리 좁은 띠를 깔아도 어느 항부터 모두 들어오면, $\\alpha$가 극한값이에요.",
  },
};

export default lesson;
