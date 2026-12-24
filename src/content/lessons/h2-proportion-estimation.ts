/**
 * 표본비율의 분포와 모비율의 추정 — 고2 확률과 통계.
 * 그림 비유(앞 레슨과 같다): 국자와 고리 던지기. 이번에는 빨강·흰 구슬 항아리에서 국자로 n개를 떠서
 * 빨간 구슬의 비율(표본비율 p̂, 분홍 점)을 쌓는다. 빨강 = 1, 흰 = 0으로 보면 p̂은 표본평균과 같다.
 * 신뢰구간은 p̂을 가운데로 던지는 고리이고, 기둥은 모비율 p(주황).
 * 단계: 표본비율 → p̂의 평균과 분산 → n이 크면 종 모양 → 모비율의 신뢰구간 → 오차 범위.
 * 위젯: H2StatsSampleScoop(prop 모드), H2StatsRingToss(prop 모드) — 모평균의 추정 레슨에서 만든 것
 */
import type { Lesson } from "@/content/types";
import type { H2StatsScoopState } from "@/widgets/H2StatsSampleScoop";
import type { H2StatsRingState } from "@/widgets/H2StatsRingToss";

const scoop = (s: unknown): H2StatsScoopState | null => (s && typeof s === "object" && (s as { kind?: string }).kind === "scoop" ? (s as H2StatsScoopState) : null);
const ring = (s: unknown): H2StatsRingState | null => (s && typeof s === "object" && (s as { kind?: string }).kind === "ring" ? (s as H2StatsRingState) : null);

const lesson: Lesson = {
  conceptId: "h2-proportion-estimation",

  hook: {
    title: "1000명에게 물었는데 왜 '오차 ±3.1%p'일까?",
    md: "여론조사는 항아리에서 구슬을 한 국자 떠 보는 것과 같아요. 아래 항아리에는 빨간 구슬이 40% 들어 있어요. 그 사실을 모른다고 치고, 국자로 50개씩 떠서 빨간 구슬의 비율을 짐작해 보세요.",
    widget: { widget: "H2StatsSampleScoop", params: { mode: "prop", p: 0.4, n: 50, lockN: true } },

    comic: [
      {
        scene: "home",
        narration: "저녁 뉴스",
        actors: [
          { who: "harin", mood: "neutral", pose: "point" },
          { who: "junho", mood: "thinking", pose: "think" },
        ],
        prop: { item: "phone" },
        lines: [
          { who: "harin", text: "전국 1000명에게 물었더니 찬성 52%, 표본오차는 ±3.1%p래." },
        ],
      },
      {
        scene: "home",
        actors: [
          { who: "junho", mood: "proud", pose: "point" },
          { who: "minseo", mood: "thinking", pose: "think" },
        ],
        lines: [
          { who: "junho", text: "5000만\u00a0명 중 겨우 1000명? 5만\u00a0명에 1명꼴이니 오차가 엄청 클\u00a0거야!" },
          { who: "minseo", text: "뉴스는 늘 1000명쯤만 묻던데, 다 엉터리일까?" },
        ],
      },
      {
        scene: "home",
        actors: [
          { who: "minseo", mood: "thinking" },
          { who: "pago", mood: "neutral", pose: "peek" },
        ],
        lines: [
          { who: "pago", text: "±3.1%p를 정하는 건 물어본 1000명일까요, 5000만\u00a0명 전체일까요?" },
        ],
      },
    ],
  },

  steps: [
    {
      id: "sample-proportion",
      title: "국자 속 빨간 구슬의 비율",
      blocks: [
        {
          type: "widget",
          widget: "H2StatsSampleScoop",
          params: { mode: "prop", p: 0.4, n: 25, lockN: true },
          caption: "한 국자에 구슬 25개를 떠요. 몇 번 떠 보고, 빨간 구슬의 비율이 뜰 때마다 어떻게 달라지는지 보세요.",
        },
        {
          type: "text",
          md: "모집단에서 어떤 성질(빨강, 찬성)을 가진 것의 비율을 **모비율** $p$, 표본에서의 비율을 **표본비율** $\\hat{p}$이라고 해요. $\\hat{p}$은 '피 햇'이라고 읽어요. 표본평균처럼 뜰 때마다 달라지는 확률변수예요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "구슬 50개를 떴더니 빨간 구슬이 18개였어요. 표본비율 $\\hat{p}$은 얼마일까요?",
            answer: 0.36,
            hints: ["(빨간 구슬 수) ÷ (뜬 구슬 수)예요."],
            explain: "$\\hat{p} = \\frac{18}{50} = 0.36$이에요. 모비율 0.4와는 조금 달라요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "크기 $n$인 표본에서 그 성질을 가진 것이 $X$개이면 $\\hat{p} = \\dfrac{X}{n}$\n빨강을 1, 흰색을 0으로 적으면 $\\hat{p}$은 그 수들의 **표본평균**이에요.",
        },
      ],
    },
    {
      id: "mean-variance",
      title: "p̂의 받침점과 퍼짐",
      blocks: [
        {
          type: "widget",
          widget: "H2StatsSampleScoop",
          params: { mode: "prop", p: 0.4, n: 10, nChoices: [10, 25, 100], exact: true, sim: false },
          caption: "모든 경우를 따진 표본비율의 확률분포예요. 국자 크기를 키우면 막대는 받침점 0.4 둘레로 어떻게 모이나요?",
        },
        {
          type: "text",
          md: "국자 속 빨간 구슬의 개수 $X$는 '빨강이면 성공'인 시행을 $n$번 한 것이라 이항분포 $\\mathrm{B}(n, p)$를 따라요. 그래서 $\\mathrm{E}(X) = np$, $\\mathrm{V}(X) = npq$이고, $\\hat{p} = \\frac{X}{n}$이니 평균은 $n$으로, 분산은 $n^2$으로 나눠요.",
        },
        {
          type: "math",
          tex: "\\mathrm{E}(\\hat{p}) = p, \\quad \\mathrm{V}(\\hat{p}) = \\frac{pq}{n}",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "모비율이 $p = 0.5$인 모집단에서 크기 100인 표본을 뽑을 때 표본비율의 표준편차 $\\sigma(\\hat{p})$를 구해 보세요.",
            answer: 0.05,
            hints: ["$\\sigma(\\hat{p}) = \\sqrt{\\frac{pq}{n}}$이에요."],
            explain: "$\\sqrt{\\frac{0.5 \\times 0.5}{100}} = \\sqrt{0.0025} = 0.05$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$\\mathrm{E}(\\hat{p}) = p$, $\\mathrm{V}(\\hat{p}) = \\dfrac{pq}{n}$, $\\sigma(\\hat{p}) = \\sqrt{\\dfrac{pq}{n}}$ $(q = 1 - p)$\n앞에서 본 표본평균과 같아요. 0·1 구슬의 분산이 $pq$이기 때문이에요.",
        },
      ],
    },
    {
      id: "bell",
      title: "n이 크면 종 모양",
      blocks: [
        {
          type: "widget",
          widget: "H2StatsSampleScoop",
          params: { mode: "prop", p: 0.2, n: 10, nChoices: [10, 100, 400], seed: 4 },
          caption: "빨강 비율 0.2인 항아리예요. 국자 크기 10, 100, 400에서 50번씩 떠 보세요. 점 더미의 모양과 폭이 어떻게 달라지나요?",
        },
        {
          type: "text",
          md: "$n$이 작으면 더미가 한쪽으로 쏠리고 울퉁불퉁하지만, $n$이 커지면 0.2를 가운데로 한 좁은 종 모양이 돼요. $n$이 충분히 크면 $\\hat{p}$은 근사적으로 정규분포 $\\mathrm{N}\\left(p, \\frac{pq}{n}\\right)$을 따라요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "모비율이 0.2인 모집단에서 크기 400인 표본을 뽑을 때 $\\mathrm{P}(\\hat{p} \\ge 0.24)$를 구해 보세요. ($\\mathrm{P}(0 \\le Z \\le 2) = 0.4772$)",
            answer: 0.0228,
            tolerance: 0.0001,
            hints: ["$\\sigma(\\hat{p}) = \\sqrt{\\frac{0.2 \\times 0.8}{400}} = 0.02$예요.", "0.24는 평균 0.2에서 σ 몇 칸인가요?"],
            explain: "$\\sigma(\\hat{p}) = 0.02$이고 $z = \\frac{0.24 - 0.2}{0.02} = 2$예요. $\\mathrm{P}(Z \\ge 2) = 0.5 - 0.4772 = 0.0228$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$n$이 충분히 크면 $\\hat{p}$은 근사적으로 $\\mathrm{N}\\left(p, \\dfrac{pq}{n}\\right)$을 따르고, $Z = \\dfrac{\\hat{p} - p}{\\sqrt{pq/n}}$으로 표준화해 표로 확률을 구해요.",
        },
      ],
    },
    {
      id: "ring-proportion",
      title: "모비율의 신뢰구간",
      blocks: [
        {
          type: "widget",
          widget: "H2StatsRingToss",
          params: { mode: "prop", p: 0.4, n: 100, lockN: true, lockLevel: true },
          caption: "주황 기둥이 모비율 0.4예요. 고리를 20개씩 던져 보세요. 기둥에 걸리는 고리는 대략 몇 %인가요?",
        },
        {
          type: "text",
          md: "모평균의 추정과 같은 방법이에요. 다만 고리의 반지름 $1.96\\sqrt{\\frac{pq}{n}}$에 들어가는 $p$를 모르니, $n$이 클 때는 그 자리에 표본비율 $\\hat{p}$을 넣어요. 그래서 고리마다 길이가 조금씩 달라요.",
        },
        {
          type: "math",
          tex: "\\hat{p} - 1.96\\sqrt{\\frac{\\hat{p}\\hat{q}}{n}} \\le p \\le \\hat{p} + 1.96\\sqrt{\\frac{\\hat{p}\\hat{q}}{n}}",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "400명을 조사했더니 찬성이 200명이었어요. 모비율 $p$의 신뢰도 95%의 신뢰구간의 **오른쪽 끝**을 구해 보세요.",
            answer: 0.549,
            tolerance: 0.0001,
            hints: ["$\\hat{p} = 0.5$이고 $\\sqrt{\\frac{0.5 \\times 0.5}{400}} = 0.025$예요."],
            explain: "$0.5 + 1.96 \\times 0.025 = 0.5 + 0.049 = 0.549$예요. 신뢰구간은 $0.451 \\le p \\le 0.549$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "모비율 $p$의 신뢰구간(표본이 클 때, $\\hat{q} = 1 - \\hat{p}$)\n신뢰도 95%: $\\hat{p} \\pm 1.96\\sqrt{\\dfrac{\\hat{p}\\hat{q}}{n}}$, 신뢰도 99%: $\\hat{p} \\pm 2.58\\sqrt{\\dfrac{\\hat{p}\\hat{q}}{n}}$",
        },
      ],
    },
    {
      id: "margin",
      title: "오차 범위 ±3%p의 뜻",
      blocks: [
        {
          type: "text",
          md: "뉴스의 '표본오차 ±3.1%p'는 신뢰도 95%의 **고리 반쪽 길이**예요. 고리가 표본비율에서 한쪽으로 얼마나 뻗는지를 말해요. 아래에서 $n$을 바꾸며 고리 길이가 어떻게 변하는지 보세요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "찬성률이 반반쯤인 조사예요. 신뢰도 95%에서 오차 범위(고리 반쪽 길이)가 **0.07 이하**가 되도록 표본의 크기 $n$을 정한 다음, 고리를 20개 이상 던져 확인해 보세요.",
            widget: "H2StatsRingToss",
            params: { mode: "prop", p: 0.5, n: 50, nMin: 10, nMax: 600, xMin: 0.2, xMax: 0.8 },
            goal: (s) => {
              const r = ring(s);
              return !!r && r.mode === "prop" && r.level === 95 && r.n >= 196 && r.total >= 20;
            },
            hints: ["$1.96 \\times \\sqrt{\\frac{0.25}{n}} = \\frac{0.98}{\\sqrt{n}}$이에요.", "$\\frac{0.98}{\\sqrt{n}} \\le 0.07$이면 $\\sqrt{n} \\ge 14$예요."],
            explain: "$\\frac{0.98}{\\sqrt{n}} \\le 0.07$에서 $\\sqrt{n} \\ge 14$, 곧 $n \\ge 196$이에요. 오차 범위를 절반으로 줄이려면 $n$을 4배로 늘려야 해요.",
          },
        },
        {
          type: "anim",
          anim: "H2StatsMarginShrink",
          caption: "물어보는 사람 수를 늘릴 때 종과 오차 범위가 어떻게 달라지는지 보세요.",
        },
        {
          type: "check",
          key: "margin.see",
          question: {
            kind: "choice",
            prompt: "같은 방식으로 **1600명**에게 물으면 오차 범위는 약 몇 %p일까요?",
            choices: ["약 1.2%p", "약 2.5%p", "약 3.1%p", "약 4.9%p"],
            answer: 1,
            hints: ["1600명은 400명의 몇 배인가요?", "사람 수가 4배면 오차 범위는 반이 돼요."],
            explain: "1600명은 400명의 4배라 4.9%p의 절반인 약 2.5%p예요. $1.96 \\times \\sqrt{\\frac{0.25}{1600}} = 0.0245$예요.",
          },
        },
        {
          type: "text",
          md: "고리 반쪽 길이는 $1.96\\sqrt{\\frac{\\hat{p}\\hat{q}}{n}}$이에요. $\\hat{p}\\hat{q}$은 $\\hat{p} = 0.5$일 때 가장 커서, 보통 0.5를 넣어 넉넉하게 말해요. $n = 1000$이면 $1.96 \\times \\sqrt{\\frac{0.25}{1000}} \\approx 0.031$, 곧 ±3.1%p예요.",
        },
        {
          type: "callout",
          tone: "warn",
          md: "두 후보의 지지율 차이가 오차 범위보다 작으면 '오차 범위 안의 접전'이라 누가 앞선다고 말하기 어려워요. 또 오차 범위는 **임의로 뽑았을 때**의 이야기예요. 한쪽으로 치우친 사람들만 조사하면 $n$이 아무리 커도 소용없어요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-pq-n",
      question: "p̂의 분산은 왜 pq/n이에요?",
      answer: [
        {
          type: "text",
          md: "빨간 구슬 수 $X$는 $\\mathrm{B}(n, p)$를 따라서 $\\mathrm{V}(X) = npq$예요. $\\hat{p} = \\frac{1}{n}X$이니 $\\mathrm{V}(aX) = a^2\\mathrm{V}(X)$로 $\\mathrm{V}(\\hat{p}) = \\frac{1}{n^2} \\times npq = \\frac{pq}{n}$이에요.",
        },
      ],
      children: [
        {
          id: "why-binom-again",
          question: "X가 왜 이항분포를 따라요?",
          answer: [
            {
              type: "text",
              md: "구슬을 하나 뜨는 것이 '빨강이면 성공(확률 $p$)'인 시행이고, 다시 넣으며 뜨니 매번 확률이 같고 서로 독립이에요. 이런 시행을 $n$번 할 때의 성공 횟수가 바로 이항분포예요.",
            },
          ],
          leadsTo: "h2-binomial-distribution",
        },
      ],
    },
    {
      id: "why-phat-in",
      question: "p를 모르는데 식에 p̂을 넣어도 돼요?",
      answer: [
        {
          type: "text",
          md: "$n$이 크면 $\\hat{p}$은 $p$ 가까이 좁게 모여서, $\\sqrt{\\hat{p}\\hat{q}/n}$과 $\\sqrt{pq/n}$의 차이가 아주 작아요. 그래서 표본이 충분히 클 때만 이렇게 해요.",
        },
      ],
      children: [
        {
          id: "why-small-n",
          question: "n이 작으면요?",
          answer: [
            {
              type: "text",
              md: "$n$이 작으면 $\\hat{p}$이 $p$에서 멀리 떨어질 수 있고, 분포도 종 모양이 아니라서 1.96을 쓰는 방법이 잘 맞지 않아요. 고리 던지기에서 $n$을 작게 해 보면 걸리는 비율이 95%에서 벗어나기 쉬워요.",
            },
          ],
          leadsTo: "h2-mean-estimation",
        },
      ],
    },
    {
      id: "why-1000",
      question: "1000명만 조사해도 5000만 명을 알 수 있어요?",
      answer: [
        {
          type: "text",
          md: "오차 범위 $1.96\\sqrt{\\frac{\\hat{p}\\hat{q}}{n}}$에는 **표본의 크기 $n$만** 있고 모집단의 크기는 없어요. 국 맛을 볼 때 냄비가 크든 작든 잘 저었다면 한 국자로 충분한 것과 같아요. 중요한 건 얼마나 많이가 아니라 얼마나 **고르게** 뽑았느냐예요.",
        },
      ],
      children: [
        {
          id: "why-no-N",
          question: "정말 모집단 크기는 아무 상관이 없어요?",
          answer: [
            {
              type: "text",
              md: "모집단이 표본보다 훨씬 클 때는 거의 상관없어요. 모집단이 작아서 표본이 그 상당 부분을 차지하면 조금 달라지지만, 고등학교에서는 모집단이 충분히 크다고 보고 계산해요.",
            },
          ],
          leadsTo: "h2-mean-estimation",
        },
      ],
    },
    {
      id: "why-quarter",
      question: "오차 범위를 말할 때 왜 p̂ = 0.5를 넣어요?",
      answer: [
        {
          type: "text",
          md: "$\\hat{p}(1 - \\hat{p})$는 $\\hat{p} = 0.5$일 때 $0.25$로 가장 커요. 이차함수 $y = x(1 - x)$의 꼭짓점이 $x = 0.5$이기 때문이에요. 가장 큰 값을 넣으면 어떤 결과가 나와도 오차 범위가 그보다 커지지 않아요.",
        },
      ],
      leadsTo: "h1-quadratic-max-min",
    },
    {
      id: "why-learn",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "선거 여론조사와 출구조사, TV 시청률, 공장의 불량률, 새 백신을 맞은 사람 중 효과가 있는 비율처럼 '몇 %'를 알고 싶은 곳 어디에나 써요. 뉴스의 숫자를 제대로 읽는 힘이 돼요.",
        },
      ],
      leadsTo: "h2-probability-def",
    },
  ],

  challenges: [
    {
      id: "phat",
      title: "찬성 비율",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "학생 200명에게 물었더니 50명이 급식 메뉴 변경에 찬성했어요. 표본비율 $\\hat{p}$은?",
        answer: 0.25,
        hints: ["찬성한 사람 수를 조사한 사람 수로 나눠요."],
        explain: "$\\hat{p} = \\frac{50}{200} = 0.25$예요.",
      },
    },
    {
      id: "bigger-n",
      title: "표본을 키우면",
      level: 1,
      question: {
        kind: "choice",
        prompt: "신뢰도는 그대로 두고 표본의 크기 $n$을 늘리면 모비율의 신뢰구간의 길이는 대체로 어떻게 될까요?",
        choices: ["길어진다", "짧아진다", "변하지 않는다", "$n$배가 된다"],
        answer: 1,
        hints: ["고리 반쪽 길이에서 $n$은 분모의 제곱근 안에 있어요."],
        explain: "길이 $2 \\times 1.96\\sqrt{\\frac{\\hat{p}\\hat{q}}{n}}$에서 $n$이 커지면 짧아져요. 4배로 늘리면 약 절반이 돼요.",
      },
    },
    {
      id: "sd-phat",
      title: "표본비율의 표준편차",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "모비율이 0.1인 모집단에서 크기 900인 표본을 뽑을 때 $\\sigma(\\hat{p})$를 구해 보세요.",
        answer: 0.01,
        hints: ["$\\sqrt{\\frac{pq}{n}}$에 $p = 0.1$, $q = 0.9$를 넣어요."],
        explain: "$\\sqrt{\\frac{0.1 \\times 0.9}{900}} = \\sqrt{0.0001} = 0.01$이에요.",
      },
    },
    {
      id: "pick-scoop",
      title: "국자 크기 고르기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "빨강 비율 0.3인 항아리예요. 표본비율의 표준편차 $\\sqrt{\\frac{pq}{n}}$이 **0.05 이하**가 되는 국자 크기 중 **가장 작은 것**을 고르고, 50번 이상 떠 보세요.",
        widget: "H2StatsSampleScoop",
        params: { mode: "prop", p: 0.3, n: 10, nChoices: [10, 25, 50, 100, 400], seed: 9 },
        goal: (s) => {
          const c = scoop(s);
          return !!c && c.mode === "prop" && c.popMean === 0.3 && c.n === 100 && c.draws >= 50;
        },
        hints: ["$pq = 0.3 \\times 0.7 = 0.21$이에요.", "$\\frac{0.21}{n} \\le 0.0025$이면 $n \\ge 84$예요."],
        explain: "$\\sqrt{\\frac{0.21}{n}} \\le 0.05$에서 $n \\ge 84$예요. 고를 수 있는 것 중 가장 작은 것은 100이고, 이때 표준편차는 약 0.046이에요.",
      },
    },
    {
      id: "ci-lower",
      title: "신뢰구간의 왼쪽 끝",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "100명을 조사했더니 60명이 찬성했어요. 모비율의 신뢰도 95%의 신뢰구간의 **왼쪽 끝**을 소수 셋째 자리까지 구해 보세요. ($\\sqrt{0.24} \\approx 0.49$)",
        answer: 0.504,
        tolerance: 0.001,
        hints: ["$\\hat{p} = 0.6$, $\\sqrt{\\frac{0.6 \\times 0.4}{100}} = \\frac{\\sqrt{0.24}}{10}$이에요."],
        explain: "$\\sqrt{\\frac{0.24}{100}} \\approx 0.049$이라 $0.6 - 1.96 \\times 0.049 \\approx 0.6 - 0.096 = 0.504$예요.",
      },
    },
    {
      id: "boss-margin",
      title: "오차 범위 ±5%p",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "어떤 정당의 지지율을 신뢰도 95%로 조사해 오차 범위(신뢰구간 길이의 절반)를 **0.05 이하**로 하려고 해요. 지지율을 모르므로 $\\hat{p} = 0.5$로 생각할 때 표본의 크기는 적어도 몇 명이어야 할까요?",
        answer: 385,
        unit: "명",
        hints: ["$1.96\\sqrt{\\frac{0.25}{n}} = \\frac{0.98}{\\sqrt{n}} \\le 0.05$예요.", "$\\sqrt{n} \\ge 19.6$이에요."],
        explain: "$\\frac{0.98}{\\sqrt{n}} \\le 0.05$에서 $\\sqrt{n} \\ge 19.6$, $n \\ge 384.16$이에요. 그래서 적어도 385명이에요.",
      },
    },
  ],

  outro: [
    {
      scene: "home",
      actors: [
        { who: "minseo", mood: "happy", pose: "point" },
        { who: "junho", mood: "surprised" },
      ],
      prop: { item: "paper", label: "$1.96\\sqrt{\\frac{0.5 \\times 0.5}{1000}} \\approx 0.031$" },
      lines: [
        { who: "minseo", text: "1000명을 넣어 계산하니 약 0.031, 곧 ±3.1%p야." },
        { who: "junho", text: "식 어디에도 5000만이 없네! 내가 괜히 의심했다." },
      ],
    },
    {
      scene: "home",
      actors: [
        { who: "harin", mood: "happy", pose: "cheer" },
        { who: "pago", mood: "proud" },
      ],
      lines: [
        { who: "harin", text: "고르게 뽑기만 하면 1000명으로 충분하구나." },
        { who: "pago", text: "맞아요. 오차 범위는 뽑은 사람 수가 정해요." },
      ],
    },
  ],

  summary: {
    picture: { anim: "H2StatsMarginShrink" },
    tex: "\\begin{aligned} \\sigma(\\hat{p}) &= \\sqrt{\\frac{pq}{n}} \\quad (q = 1 - p) \\\\ p &\\ge \\hat{p} - 1.96\\sqrt{\\frac{\\hat{p}\\hat{q}}{n}} \\\\ p &\\le \\hat{p} + 1.96\\sqrt{\\frac{\\hat{p}\\hat{q}}{n}} \\end{aligned}",
    line: "오차 범위 $1.96\\sqrt{\\frac{\\hat{p}\\hat{q}}{n}}$는 $n$을 4배로 하면 반이 돼요. 모집단의 크기는 식에 없어요.",
  },
};

export default lesson;
