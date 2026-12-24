/**
 * 조건부확률과 사건의 독립 — 고2 확률과 통계, 확률.
 * 그림 비유(레슨 내내 같다): 표에서 한 줄만 남기기. "B가 일어났다"는 정보를 받으면 B가 아닌 줄을 지우고,
 * 남은 줄을 새 '전체'로 본다. P(A|B) = 주황 칸(A∩B) ÷ 남은 줄(B).
 * 색: A∩B 주황, Aᶜ∩B 분홍, A∩Bᶜ 파랑, 나머지 회색. 독립시행은 이항정리의 "괄호에서 하나씩 고르기"를 그대로 쓴다.
 * 위젯: H2ProbTableFilter(새로 만듦), H2ProbBracketPicker(이항정리 레슨과 함께 씀)
 */
import type { Lesson } from "@/content/types";
import type { H2ProbTableFilterState } from "@/widgets/H2ProbTableFilter";

const tbl = (s: unknown): H2ProbTableFilterState | null =>
  s && typeof s === "object" && "counts" in s && "independent" in s ? (s as H2ProbTableFilterState) : null;

const CLASS = { rows: ["B: 안경을 씀", "Bᶜ: 안경을 안 씀"], cols: ["A: 지각한 적 있음", "Aᶜ: 없음"], counts: [6, 4, 9, 11] };
const BALLS = { rows: ["B: 첫째가 빨강", "Bᶜ: 첫째가 흰색"], cols: ["A: 둘째가 빨강", "Aᶜ: 둘째가 흰색"], counts: [6, 6, 6, 2], unit: "가지" };

const lesson: Lesson = {
  conceptId: "h2-conditional-probability",

  hook: {
    title: "안경 쓴 학생 중에서 뽑으면?",
    md: "민서의 설문을 표로 옮겼어요. 보는 범위를 **안경을 쓴 줄**로 바꾸면 전체가 몇 명이 되는지 세어 보세요.",
    widget: { widget: "H2ProbTableFilter", params: CLASS },
    comic: [
      {
        scene: "classroom",
        narration: "우리 반 30명 설문",
        actors: [
          { who: "minseo", mood: "happy", pose: "point" },
          { who: "doyun", mood: "neutral" },
        ],
        prop: { item: "paper", label: "30명" },
        lines: [
          { who: "minseo", text: "30명 중 지각해 본 사람은 15명, 안경 쓴 사람은 10명이야." },
          { who: "doyun", text: "그럼 아무나 뽑으면 지각해 본 사람일 확률은 $\\frac{1}{2}$이네." },
        ],
      },
      {
        scene: "classroom",
        actors: [
          { who: "doyun", mood: "thinking", pose: "think" },
          { who: "minseo", mood: "proud", pose: "point" },
        ],
        lines: [
          { who: "doyun", text: "뽑힌 애가 안경을 썼대. 그럼 지각해 봤을 확률은?" },
          { who: "minseo", text: "안경 쓰고 지각해 본 사람은 6명. $\\frac{6}{30}$이니까 $\\frac{1}{5}$이야." },
        ],
      },
      {
        scene: "classroom",
        actors: [
          { who: "doyun", mood: "surprised", pose: "point" },
          { who: "minseo", mood: "worried", pose: "think" },
        ],
        lines: [
          { who: "doyun", text: "안경 쓴 애들만 모았더니 지각해 본 애가 반도 넘는데?" },
          { who: "minseo", text: "$\\frac{1}{5}$이면 5명에 1명꼴이어야 하는데…" },
        ],
      },
      {
        scene: "classroom",
        actors: [
          { who: "harin", mood: "thinking", pose: "think" },
          { who: "minseo", mood: "thinking" },
        ],
        lines: [
          { who: "harin", text: "안경을 썼다는 걸 알면, 몇\u00a0명 중에서 뽑은 셈일까?" },
        ],
      },
    ],
  },

  steps: [
    {
      id: "keep-one-row",
      title: "한 줄만 남기기",
      blocks: [
        {
          type: "widget",
          widget: "H2ProbTableFilter",
          params: CLASS,
          caption: "'B인 줄만 남기기'를 누르면 아래 줄이 지워져요. 이제 '전체'는 몇 명인가요? 그중 주황 칸은 몇 명인가요?",
        },
        {
          type: "text",
          md: `안경을 쓴 학생은 위 줄의 **10명**뿐이에요. 이제 뽑힌 학생은 이 10명 중 하나예요. 그중 지각한 적 있는 학생은 **주황** 칸의 6명이라 확률은 $\\frac{6}{10} = \\frac{3}{5}$이에요. 처음 $\\frac{1}{2}$에서 바뀌었어요.

사건 $B$가 일어났을 때 사건 $A$가 일어날 확률을 **$B$가 일어났을 때 $A$의 조건부확률**이라 하고 $P(A \\mid B)$로 써요.`,
        },
        { type: "math", tex: "P(A \\mid B) = \\frac{n(A \\cap B)}{n(B)}" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "같은 표에서, 뽑힌 학생이 **안경을 안 썼다**는 것을 알 때 지각한 적 있는 학생일 확률 $P(A \\mid B^c)$는?",
            answer: 9 / 20,
            hints: ["이번에는 아래 줄(안경을 안 씀)만 남겨요. 그 줄은 모두 몇 명인가요?"],
            explain: "아래 줄은 $9 + 11 = 20$명이고, 그중 지각한 적 있는 학생은 파란 칸의 9명이에요. $\\dfrac{9}{20}$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "조건부확률은 **조건에 맞는 줄만 남기고, 그 줄을 새 전체로** 보는 확률이에요. 분모가 전체 30이 아니라 남은 줄 10이에요.",
        },
      ],
    },
    {
      id: "prob-form",
      title: "확률로 쓰기, 그리고 순서의 함정",
      blocks: [
        {
          type: "widget",
          widget: "H2ProbTableFilter",
          params: { ...CLASS, filters: ["all", "B", "A"] },
          caption: "'B인 줄만 남기기'와 'A인 칸만 남기기'를 번갈아 눌러 보세요. 주황 칸은 같은데 분모가 어떻게 달라지나요?",
        },
        {
          type: "text",
          md: `$\\frac{6}{10}$의 분자와 분모를 전체 30으로 나누면 $\\frac{6/30}{10/30}$이에요. 그래서 조건부확률을 확률만으로도 쓸 수 있어요(단, $P(B) > 0$).`,
        },
        { type: "math", tex: "P(A \\mid B) = \\frac{P(A \\cap B)}{P(B)}" },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "같은 표에서, 지각한 적 있는 학생 중에서 뽑았을 때 안경을 쓴 학생일 확률 $P(B \\mid A)$는?",
            choices: ["$\\dfrac{3}{5}$", "$\\dfrac{2}{5}$", "$\\dfrac{1}{5}$", "$\\dfrac{1}{2}$"],
            answer: 1,
            hints: ["이번에는 A인 칸(왼쪽 세로줄)만 남겨요. 그 칸은 모두 몇 명인가요?"],
            explain: "A인 칸은 $6 + 9 = 15$명이고 그중 주황 칸이 6명이에요. $P(B \\mid A) = \\dfrac{6}{15} = \\dfrac{2}{5}$로, $P(A \\mid B) = \\dfrac{3}{5}$과 달라요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "$P(A \\mid B)$와 $P(B \\mid A)$는 **분자(주황 칸)는 같지만 분모가 달라요**. 세로 막대(|) **뒤**에 쓴 사건이 '남기는 쪽(새 전체)'이에요.",
        },
      ],
    },
    {
      id: "multiplication-rule",
      title: "곱셈정리: 두 번 연달아 일어날 확률",
      blocks: [
        {
          type: "widget",
          widget: "H2ProbTableFilter",
          params: BALLS,
          caption: "빨간 공 3개, 흰 공 2개가 든 주머니에서 공을 하나 꺼내고, 다시 넣지 않고 하나 더 꺼내요. 공에 빨1, 빨2, 빨3, 흰1, 흰2처럼 번호를 붙이면 (첫째, 둘째)로 꺼내는 방법은 5 × 4 = 20가지이고, 표의 칸은 이것을 나눈 거예요. 'B인 줄만 남기기'를 눌러 보세요.",
        },
        {
          type: "anim",
          anim: "H2CondAreaSquare",
          caption: "20가지를 칸으로 늘어놓고 첫째가 빨강인 줄만 남겨요. 둘 다 빨강인 주황 칸이 전체의 얼마인지 보세요.",
        },
        {
          type: "check",
          key: "multiplication-rule.3",
          question: {
            kind: "numeric",
            prompt: "같은 주머니에서 공을 다시 넣지 않고 두 번 꺼낼 때, **두 번 모두 흰 공**일 확률은?",
            answer: 1 / 10,
            hints: ["첫째가 흰 공일 확률, 그다음 남은 4개 중 흰 공이 몇 개인지 생각해요."],
            explain: "$\\dfrac{2}{5} \\times \\dfrac{1}{4} = \\dfrac{1}{10}$이에요. 표에서도 오른쪽 아래 칸 2가지 ÷ 20가지 $= \\dfrac{1}{10}$이에요.",
          },
        },
        {
          type: "text",
          md: `다시 위의 표에서 첫째가 빨강인 줄을 볼게요. 이 줄은 $6 + 6 = 12$가지라서 $P(B) = \\frac{12}{20} = \\frac{3}{5}$이에요. 그 줄만 남기면 둘째도 빨강인 주황 칸이 6가지라서 $P(A \\mid B) = \\frac{6}{12} = \\frac{1}{2}$이에요. 빨간 공 하나가 빠져서 4개 중 2개가 빨강이니 당연해요.

둘 다 빨강일 확률은 주황 칸 $\\frac{6}{20} = \\frac{3}{10}$인데, 이것은 $\\frac{3}{5} \\times \\frac{1}{2}$과 같아요. 조건부확률의 식을 거꾸로 쓴 **확률의 곱셈정리**예요.`,
        },
        { type: "math", tex: "P(A \\cap B) = P(B)\\,P(A \\mid B)" },
        {
          type: "callout",
          tone: "idea",
          md: "'먼저 $B$, 그다음 $A$'가 연달아 일어날 확률 = (먼저 $B$일 확률) × ($B$가 일어난 뒤 $A$일 확률).",
        },
      ],
    },
    {
      id: "independence",
      title: "줄을 남겨도 비율이 그대로이면: 독립",
      blocks: [
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "아래 줄은 그대로 두고, 위 줄의 **주황 칸** 수만 바꿔서 'B인 줄'에서의 A의 비율이 'B가 아닌 줄'과 같아지게 만들어 보세요.",
            widget: "H2ProbTableFilter",
            params: { rows: ["B: 1반", "Bᶜ: 2반"], cols: ["A: 안경을 씀", "Aᶜ: 안 씀"], counts: [1, 6, 6, 9], edit: [0], independence: true, filters: ["all", "B"] },
            goal: (s) => {
              const t = tbl(s);
              return !!t && t.independent && t.counts[1] === 6 && t.counts[2] === 6 && t.counts[3] === 9;
            },
            hints: ["아래 줄에서 안경 쓴 학생의 비율은 $\\frac{6}{15} = \\frac{2}{5}$예요.", "위 줄에서 주황 칸을 $x$라 하면 $\\frac{x}{x + 6} = \\frac{2}{5}$가 되어야 해요."],
            explain: "$\\dfrac{x}{x+6} = \\dfrac{2}{5}$에서 $x = 4$예요. 그러면 1반에서도 2반에서도 전체에서도 안경 쓴 학생의 비율이 $\\dfrac{2}{5}$로 같아요.",
          },
        },
        {
          type: "text",
          md: `주황 칸이 4명이면 'B인 줄'만 남겨도 A의 비율은 $\\frac{4}{10} = \\frac{2}{5}$로 전체 비율 $\\frac{10}{25} = \\frac{2}{5}$와 같아요. **$B$가 일어났다는 정보가 $A$의 확률을 바꾸지 않아요.**

이렇게 $P(A \\mid B) = P(A)$이면 두 사건 $A$와 $B$는 서로 **독립**이라고 해요. 독립이 아니면 **종속**이라고 해요. 곱셈정리에 넣으면 독립일 때 $P(A \\cap B) = P(A)P(B)$가 돼요.`,
        },
        { type: "math", tex: "A, B \\text{가 독립} \\iff P(A \\cap B) = P(A)\\,P(B)" },
        {
          type: "callout",
          tone: "idea",
          md: "독립 = 줄을 남겨도 **비율이 그대로**. 확인할 때는 $P(A \\cap B)$와 $P(A)P(B)$가 같은지 계산해요. 예: $\\frac{4}{25} = \\frac{10}{25} \\times \\frac{10}{25}$.",
        },
      ],
    },
    {
      id: "independent-trials",
      title: "독립시행: 같은 시행을 여러 번",
      blocks: [
        {
          type: "widget",
          widget: "H2ProbBracketPicker",
          params: { n: 4, nControl: false, labels: ["성공", "실패"], prob: 1 / 3 },
          caption: "주사위를 4번 던져 3의 배수가 나오면 성공(확률 1/3), 아니면 실패(확률 2/3)예요. 괄호 하나가 던지기 한 번이에요. 괄호를 눌러 성공이 2번인 결과를 만들어 보세요. 그 결과 하나의 확률은 얼마인가요? 이런 결과는 몇 가지인가요?",
        },
        {
          type: "text",
          md: `주사위를 던질 때마다 앞의 결과는 다음 결과에 영향을 주지 않아요. 이렇게 같은 시행을 되풀이하는데 매번의 결과가 서로 독립인 시행을 **독립시행**이라고 해요.

'성공, 성공, 실패, 실패'처럼 정해진 순서 하나의 확률은 독립이니 곱해서 $\\left(\\frac{1}{3}\\right)^2\\left(\\frac{2}{3}\\right)^2 = \\frac{4}{81}$이에요. 성공이 2번인 순서는 4번 중 성공 자리 2개를 고르는 \${}_{4}\\mathrm{C}_{2} = 6$가지라서, 성공이 정확히 2번 나올 확률은 $6 \\times \\frac{4}{81} = \\frac{8}{27}$이에요.`,
        },
        { type: "math", tex: "{}_{n}\\mathrm{C}_{r}\\,p^{r}(1-p)^{n-r}" },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "동전 한 개를 5번 던질 때 앞면이 **정확히 3번** 나올 확률은?",
            answer: 5 / 16,
            hints: ["앞면이 나올 자리 3개를 고르는 방법의 수와, 순서 하나의 확률을 곱해요."],
            explain: "${}_{5}\\mathrm{C}_{3}\\left(\\dfrac{1}{2}\\right)^3\\left(\\dfrac{1}{2}\\right)^2 = 10 \\times \\dfrac{1}{32} = \\dfrac{5}{16}$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "한 번에 확률이 $p$인 사건이 $n$번의 독립시행에서 **정확히 $r$번** 일어날 확률은 ${}_{n}\\mathrm{C}_{r}\\,p^{r}(1-p)^{n-r}$이에요. 이항정리의 일반항과 모양이 같아요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-new-whole",
      question: "조건이 붙으면 왜 분모(전체)가 바뀌어요?",
      answer: [
        {
          type: "text",
          md: "'안경을 썼다'는 것을 알면 안경을 안 쓴 20명은 **이제 뽑힐 수 없는** 사람이에요. 일어날 수 없는 경우를 분모에 남겨 두면 확률이 틀려져요. 그래서 일어날 수 있는 경우만 남긴 줄이 새 전체예요.",
        },
      ],
      children: [
        {
          id: "why-ab-ba",
          question: "P(A|B)와 P(B|A)는 왜 서로 달라요?",
          answer: [
            {
              type: "text",
              md: "남기는 범위가 달라서예요. $P(A \\mid B)$는 B인 줄(10명)을, $P(B \\mid A)$는 A인 칸(15명)을 전체로 봐요. 주황 칸 6명은 같지만 무엇으로 나누느냐가 달라요. 중학교의 '전체 경우의 수'가 무엇인지부터 정하는 것과 같은 생각이에요.",
            },
          ],
          leadsTo: "h2-probability-def",
        },
      ],
    },
    {
      id: "why-multiply",
      question: "곱셈정리에서 왜 확률을 곱해요?",
      answer: [
        {
          type: "text",
          md: "첫째가 빨강인 경우가 전체의 $\\frac{3}{5}$이고, 그 안에서 다시 $\\frac{1}{2}$만큼이 둘째도 빨강이에요. '전체의 $\\frac{3}{5}$의 $\\frac{1}{2}$'은 곱셈이에요. 분수의 '~의 ~배'가 곱셈인 것과 같아요.",
        },
      ],
      children: [
        {
          id: "why-count-form",
          question: "경우의 수로 보면요?",
          answer: [
            {
              type: "text",
              md: "첫째 빨강은 3가지, 그 각각에 대하여 둘째 빨강은 남은 2가지라서 $3 \\times 2 = 6$가지예요. 전체 $5 \\times 4 = 20$가지로 나누면 $\\frac{6}{20}$이에요. 곱의 법칙을 확률로 쓴 것이에요.",
            },
          ],
          leadsTo: "h1-sum-product-rule",
        },
      ],
    },
    {
      id: "why-indep-exclusive",
      question: "독립과 배반은 같은 말이에요?",
      answer: [
        {
          type: "text",
          md: "아니에요. **배반**은 '동시에 일어날 수 없다'(주황 칸이 0), **독립**은 '한쪽이 일어나도 다른 쪽 확률이 그대로'예요. 확률이 0이 아닌 두 사건이 배반이면, $B$가 일어난 순간 $A$의 확률이 0으로 바뀌니 오히려 **종속**이에요.",
        },
      ],
      children: [
        {
          id: "why-indep-example",
          question: "예를 들면요?",
          answer: [
            {
              type: "text",
              md: "주사위 한 개에서 '짝수'와 '홀수'는 배반이에요. 짝수가 나왔다는 걸 알면 홀수일 확률은 0이 되니 종속이에요. 반면 주사위 두 개에서 '첫째가 짝수'와 '둘째가 짝수'는 동시에 일어날 수 있고 서로 영향이 없으니 독립이에요.",
            },
          ],
          leadsTo: "h2-probability-def",
        },
      ],
    },
    {
      id: "why-replace",
      question: "꺼낸 공을 다시 넣으면 어떻게 돼요?",
      answer: [
        {
          type: "text",
          md: "다시 넣으면 둘째에도 주머니가 처음과 똑같아서, 첫째 결과와 상관없이 빨강일 확률이 늘 $\\frac{3}{5}$예요. 그러면 두 번의 꺼내기는 독립이고, 둘 다 빨강일 확률은 $\\frac{3}{5} \\times \\frac{3}{5} = \\frac{9}{25}$예요.",
        },
      ],
      children: [
        {
          id: "why-replace-table",
          question: "표로 보면 무엇이 달라져요?",
          answer: [
            {
              type: "text",
              md: "넣지 않을 때는 '첫째가 빨강인 줄'에서 둘째 빨강의 비율이 $\\frac{1}{2}$, '첫째가 흰색인 줄'에서는 $\\frac{3}{4}$으로 달랐어요. 다시 넣으면 두 줄 모두 $\\frac{3}{5}$으로 같아져요. 줄마다 비율이 같은 것이 독립의 모습이에요.",
            },
          ],
          leadsTo: "h1-sum-product-rule",
        },
      ],
    },
    {
      id: "why-learn",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "새 정보가 들어올 때 판단을 고치는 데 써요. 1000명 중 10명이 걸리는 병이 있고, 검사는 병이 있으면 9명을 양성으로, 병이 없는 990명 중에서도 99명을 양성으로 잘못 알려 준다고 해 봐요. 양성이 나온 108명만 남기면 실제로 병이 있는 사람은 9명이라 $P(\\text{병} \\mid \\text{양성}) = \\frac{9}{108} = \\frac{1}{12}$밖에 안 돼요.",
        },
      ],
      children: [
        {
          id: "why-surprise",
          question: "검사가 꽤 정확한데 왜 이렇게 낮아요?",
          answer: [
            {
              type: "text",
              md: "병에 걸린 사람이 워낙 적어서, 병이 없는 많은 사람 중 일부만 잘못 양성이 나와도 그 수가 더 커지기 때문이에요. 그래서 의사는 양성이 나오면 다른 검사를 한 번 더 해요. '양성일 때 병일 확률'과 '병일 때 양성일 확률'을 헷갈리지 않는 것이 조건부확률의 핵심이에요.",
            },
          ],
          leadsTo: "h2-probability-def",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "boys-glasses",
      title: "남학생 중에서",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "어느 반 학생 25명 중 남학생이 12명이고, 남학생 중 안경을 쓴 학생은 5명이에요. 남학생 한 명을 뽑았을 때 그 학생이 안경을 썼을 확률은?",
        answer: 5 / 12,
        hints: ["'남학생 한 명을 뽑았을 때'이니 남학생 줄만 남겨요. 전체는 몇 명인가요?"],
        explain: "남학생 12명만 남기면 그중 안경을 쓴 학생은 5명이에요. $\\dfrac{5}{12}$예요.",
      },
    },
    {
      id: "formula-direct",
      title: "식에 넣기",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "두 사건 $A$, $B$에 대하여 $P(B) = \\dfrac{1}{2}$, $P(A \\cap B) = \\dfrac{1}{5}$일 때 $P(A \\mid B)$는?",
        answer: 2 / 5,
        hints: ["$P(A \\mid B) = \\dfrac{P(A \\cap B)}{P(B)}$예요."],
        explain: "$\\dfrac{1/5}{1/2} = \\dfrac{2}{5}$예요.",
      },
    },
    {
      id: "make-independent",
      title: "독립이 되게",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "1학년(B)과 2학년(Bᶜ) 학생을 운동부(A)인지로 나눈 표예요. **아래 줄의 파란 칸** 수만 바꿔서 A와 B가 서로 독립이 되게 만들어 보세요.",
        widget: "H2ProbTableFilter",
        params: { rows: ["B: 1학년", "Bᶜ: 2학년"], cols: ["A: 운동부", "Aᶜ: 운동부 아님"], counts: [3, 9, 8, 12], edit: [2], independence: true, filters: ["all", "B"] },
        goal: (s) => {
          const t = tbl(s);
          return !!t && t.independent && t.counts[0] === 3 && t.counts[1] === 9 && t.counts[3] === 12;
        },
        hints: ["1학년에서 운동부의 비율은 $\\frac{3}{12} = \\frac{1}{4}$이에요. 2학년에서도 같아야 해요.", "파란 칸을 $x$라 하면 $\\frac{x}{x + 12} = \\frac{1}{4}$이에요."],
        explain: "$\\dfrac{x}{x+12} = \\dfrac{1}{4}$에서 $x = 4$예요. 그러면 $P(A) = \\dfrac{7}{28} = \\dfrac{1}{4} = P(A \\mid B)$라서 독립이에요.",
      },
    },
    {
      id: "second-red",
      title: "둘째가 빨강일 확률",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "빨간 공 4개와 파란 공 2개가 든 주머니에서 공을 하나씩 두 번 꺼내요(꺼낸 공은 다시 넣지 않아요). **둘째에 꺼낸 공이 빨강**일 확률은?",
        answer: 2 / 3,
        hints: ["첫째가 빨강인 경우와 파랑인 경우로 나누어, 각각 곱셈정리로 구한 뒤 더해요."],
        explain: "첫째 빨강·둘째 빨강: $\\dfrac{4}{6} \\times \\dfrac{3}{5} = \\dfrac{12}{30}$, 첫째 파랑·둘째 빨강: $\\dfrac{2}{6} \\times \\dfrac{4}{5} = \\dfrac{8}{30}$이에요. 합은 $\\dfrac{20}{30} = \\dfrac{2}{3}$로, 첫째의 빨강 확률과 같아요.",
      },
    },
    {
      id: "free-throw",
      title: "자유투 네 번",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "자유투 성공률이 $\\dfrac{2}{3}$인 선수가 자유투를 4번 던져요(매번의 결과는 서로 독립이에요). **3번 이상** 성공할 확률은?",
        answer: 16 / 27,
        hints: ["'3번 이상'은 정확히 3번인 경우와 4번인 경우예요.", "정확히 $r$번 성공할 확률은 ${}_{4}\\mathrm{C}_{r}\\left(\\frac{2}{3}\\right)^{r}\\left(\\frac{1}{3}\\right)^{4-r}$이에요."],
        explain: "3번: ${}_{4}\\mathrm{C}_{3}\\left(\\dfrac{2}{3}\\right)^3\\dfrac{1}{3} = \\dfrac{32}{81}$, 4번: $\\left(\\dfrac{2}{3}\\right)^4 = \\dfrac{16}{81}$이에요. 합은 $\\dfrac{48}{81} = \\dfrac{16}{27}$이에요.",
      },
    },
    {
      id: "test-positive",
      title: "양성이면 병일 확률",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "어떤 병에 걸린 사람은 전체의 2%예요. 이 병의 검사는 병에 걸린 사람의 90%를 양성으로, 병에 걸리지 않은 사람의 5%를 양성으로 판정해요. 검사 결과가 양성인 사람이 실제로 병에 걸렸을 확률은?",
        answer: 18 / 67,
        hints: ["10000명이라고 생각하고 표를 만들어 보세요. 병이 있는 사람 200명, 없는 사람 9800명이에요.", "양성인 줄만 남기면: 병이 있고 양성 180명, 병이 없고 양성 490명이에요."],
        explain: "10000명 중 병이 있고 양성인 사람은 $200 \\times 0.9 = 180$명, 병이 없고 양성인 사람은 $9800 \\times 0.05 = 490$명이에요. 양성인 670명만 남기면 $\\dfrac{180}{670} = \\dfrac{18}{67}$ (약 27%)이에요.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [
        { who: "minseo", mood: "surprised", pose: "point" },
        { who: "doyun", mood: "happy" },
      ],
      lines: [
        { who: "minseo", text: "안경 안 쓴 애까지 분모에 넣었구나. 10명 중 6명, $\\frac{3}{5}$이야!" },
        { who: "doyun", text: "$\\frac{1}{2}$보다 오히려 커졌네." },
      ],
    },
    {
      scene: "classroom",
      actors: [
        { who: "harin", mood: "happy" },
        { who: "pago", mood: "proud" },
      ],
      lines: [
        { who: "harin", text: "아는 게 생기면 전체가 그 줄로 줄어드는구나." },
        { who: "pago", text: "조건에 맞는 줄만 남겨 새 전체로 보는 확률, 조건부확률이에요." },
      ],
    },
  ],

  summary: {
    picture: { anim: "H2CondAreaSquare" },
    tex: "\\begin{aligned} P(A \\mid B) &= \\frac{P(A \\cap B)}{P(B)} \\\\ P(A \\cap B) &= P(B)\\,P(A \\mid B) \\end{aligned}",
    line: "조건에 맞는 줄만 남겨 새 전체로 봐요(단, $P(B) > 0$). 줄을 남겨도 비율이 그대로이면 독립이에요.",
  },
};

export default lesson;
