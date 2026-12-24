/**
 * 표본평균의 분포와 모평균의 추정 — 고2 확률과 통계.
 * 그림 비유(레슨 내내 같다): 국자와 고리 던지기.
 * 국 맛을 볼 때 한 국자만 떠 보듯, 모집단(카드 주머니)에서 국자로 n개를 떠서 평균을 낸다(표본평균 X̄, 분홍 점).
 * 여러 번 뜨면 점 더미가 모평균(주황 받침점) 둘레에 쌓이고, 국자가 클수록 좁아진다(σ/√n).
 * 신뢰구간은 표본마다 던지는 고리: 기둥(모평균 m)은 그대로이고, 신뢰도 95%의 고리는 약 95%가 기둥에 걸린다.
 * 단계: 모집단과 표본 → 표본평균의 분포(모든 경우) → 국자가 클수록 좁아요 → 고리 던지기 → 고리의 길이.
 * 위젯: H2StatsSampleScoop, H2StatsRingToss(새로 만듦)
 */
import type { Lesson } from "@/content/types";
import type { H2StatsScoopState } from "@/widgets/H2StatsSampleScoop";
import type { H2StatsRingState } from "@/widgets/H2StatsRingToss";

const scoop = (s: unknown): H2StatsScoopState | null => (s && typeof s === "object" && (s as { kind?: string }).kind === "scoop" ? (s as H2StatsScoopState) : null);
const ring = (s: unknown): H2StatsRingState | null => (s && typeof s === "object" && (s as { kind?: string }).kind === "ring" ? (s as H2StatsRingState) : null);

const DICE = { values: [1, 2, 3, 4, 5, 6], weights: [1, 1, 1, 1, 1, 1] };

const lesson: Lesson = {
  conceptId: "h2-mean-estimation",

  hook: {
    title: "국 맛은 한 국자로 봐요",
    md: "아래 주머니에는 1부터 6까지 카드가 한 장씩 있어요. 한 장 뽑고 다시 넣기를 4번 하는 것이 한 국자예요. 몇 번 떠서 평균이 어떻게 달라지는지 보세요.",
    widget: { widget: "H2StatsSampleScoop", params: { ...DICE, n: 4, lockN: true } },

    comic: [
      {
        scene: "kitchen",
        narration: "할머니의 된장국",
        actors: [
          { who: "grandparent", mood: "happy", pose: "point" },
          { who: "doyun", mood: "surprised" },
        ],
        lines: [
          { who: "grandparent", text: "잘 저어서 한 국자만 맛보면 돼." },
          { who: "doyun", text: "냄비를 다 안 마셔도 짠지 알 수 있네요!" },
        ],
      },
      {
        scene: "classroom",
        narration: "카드로도 해 보기",
        actors: [
          { who: "minseo", mood: "proud", pose: "point" },
          { who: "junho", mood: "worried", pose: "think" },
        ],
        lines: [
          { who: "minseo", text: "1~6 카드에서 4장을 뜨니 평균이 4.25. 주머니 평균도 4.25야." },
          { who: "junho", text: "이상한데? 내가 떠 보니까 2.75가 나왔어." },
        ],
      },
      {
        scene: "classroom",
        actors: [
          { who: "doyun", mood: "thinking", pose: "think" },
          { who: "minseo", mood: "thinking" },
        ],
        lines: [
          { who: "doyun", text: "한 국자의 평균으로 주머니의 평균을 얼마나 믿고 짐작할\u00a0수 있을까?" },
        ],
      },
    ],
  },

  steps: [
    {
      id: "population-sample",
      title: "모집단과 표본",
      blocks: [
        {
          type: "widget",
          widget: "H2StatsSampleScoop",
          params: { values: [1, 2, 3], weights: [1, 1, 1], n: 2, lockN: true },
          caption: "주머니에 1, 2, 3 카드가 있어요. 한 국자에 2장을 떠요(한 장 뽑고 다시 넣고, 또 한 장). 뜰 때마다 표본평균은 같나요?",
        },
        {
          type: "text",
          md: "조사하려는 전체(주머니 속 카드)를 **모집단**, 그중에서 뽑은 일부(국자 속 카드)를 **표본**이라고 해요. 뽑은 개수 $n$이 **표본의 크기**예요. 전체를 다 조사하면 전수조사, 일부만 조사하면 표본조사예요.",
        },
        {
          type: "text",
          md: "모집단의 평균 $m$을 **모평균**이라고 해요. 이 주머니는 $m = 2$로 정해져 있어요. 국자 속 카드의 평균은 **표본평균** $\\overline{X}$라고 하는데, 뜰 때마다 달라지는 **확률변수**예요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "모평균 $m$: 하나로 정해진 값(대개 우리가 모르는 값).\n표본평균 $\\overline{X}$: 표본을 뽑을 때마다 달라지는 확률변수.\n표본은 모집단을 고루 닮도록 **임의로**(아무 쪽으로도 치우치지 않게) 뽑아요.",
        },
      ],
    },
    {
      id: "exact",
      title: "표본평균의 분포를 모두 따져 봐요",
      blocks: [
        {
          type: "widget",
          widget: "H2StatsSampleScoop",
          params: { values: [1, 2, 3], weights: [1, 1, 1], n: 1, nChoices: [1, 2, 3], exact: true, sim: false },
          caption: "막대는 모든 경우를 따진 표본평균의 확률분포예요. 국자 크기를 1 → 2 → 3으로 키우면 막대가 받침점 둘레로 어떻게 모이나요?",
        },
        {
          type: "text",
          md: "국자 크기 2일 때 두 장을 뽑는 경우는 $3 \\times 3 = 9$가지예요. 평균이 1인 경우는 (1, 1) 하나, 1.5인 경우는 (1, 2), (2, 1) 둘…이라 $\\overline{X}$의 확률분포는 $\\frac{1}{9}, \\frac{2}{9}, \\frac{3}{9}, \\frac{2}{9}, \\frac{1}{9}$이에요. 받침점(평균)은 모평균과 같은 2예요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "모집단(1, 2, 3 카드)의 분산은 $\\sigma^2 = \\frac{2}{3}$이에요. 크기 2인 표본의 표본평균 $\\overline{X}$의 분산 $\\mathrm{V}(\\overline{X})$를 위의 확률분포로 구해 보세요.",
            answer: 1 / 3,
            hints: ["편차는 −1, −0.5, 0, 0.5, 1이에요.", "(편차)² × 확률을 모두 더해요."],
            explain: "$1 \\times \\frac{1}{9} + \\frac{1}{4} \\times \\frac{2}{9} + 0 + \\frac{1}{4} \\times \\frac{2}{9} + 1 \\times \\frac{1}{9} = \\frac{3}{9} = \\frac{1}{3}$이에요. 모집단의 분산 $\\frac{2}{3}$를 2로 나눈 값이에요.",
          },
        },
        {
          type: "math",
          tex: "\\mathrm{E}(\\overline{X}) = m, \\quad \\mathrm{V}(\\overline{X}) = \\frac{\\sigma^2}{n}",
        },
        {
          type: "callout",
          tone: "idea",
          md: "모평균 $m$, 모표준편차 $\\sigma$인 모집단에서 크기 $n$인 표본을 임의추출하면\n$\\mathrm{E}(\\overline{X}) = m$, $\\mathrm{V}(\\overline{X}) = \\dfrac{\\sigma^2}{n}$, $\\sigma(\\overline{X}) = \\dfrac{\\sigma}{\\sqrt{n}}$\n받침점은 그대로, 퍼짐은 $\\sqrt{n}$으로 나눈 만큼 줄어요.",
        },
      ],
    },
    {
      id: "bigger-scoop",
      title: "국자가 클수록 더미가 좁아요",
      blocks: [
        {
          type: "widget",
          widget: "H2StatsSampleScoop",
          params: { ...DICE, n: 1, nChoices: [1, 4, 16] },
          caption: "주사위 눈 1~6이 한 장씩 든 주머니예요. 국자 크기마다 50번씩 떠서 분홍 점 더미의 폭과 모양을 비교해 보세요.",
        },
        {
          type: "text",
          md: "국자 크기 1이면 점이 1~6에 고르게 흩어져요. 크기 4, 16으로 키우면 점이 모평균 3.5 둘레에 좁게 모이고, 더미가 **종 모양**이 돼요. 모집단이 종 모양이 아니어도 그래요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "표본의 크기 $n$을 4배로 늘리면 표본평균의 표준편차 $\\sigma(\\overline{X})$는 어떻게 될까요?",
            choices: ["4배가 된다", "$\\frac{1}{4}$배가 된다", "$\\frac{1}{2}$배가 된다", "변하지 않는다"],
            answer: 2,
            hints: ["$\\sigma(\\overline{X}) = \\frac{\\sigma}{\\sqrt{n}}$에서 $\\sqrt{4n} = 2\\sqrt{n}$이에요."],
            explain: "$\\frac{\\sigma}{\\sqrt{4n}} = \\frac{1}{2} \\times \\frac{\\sigma}{\\sqrt{n}}$이라 절반이 돼요. 4배로 많이 뽑아야 퍼짐이 반으로 줄어요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "모집단이 정규분포 $\\mathrm{N}(m, \\sigma^2)$을 따르면 $\\overline{X}$는 정규분포 $\\mathrm{N}\\left(m, \\dfrac{\\sigma^2}{n}\\right)$을 따라요.\n모집단이 정규분포가 아니어도 $n$이 충분히 크면 $\\overline{X}$는 거의 이 정규분포를 따라요.",
        },
      ],
    },
    {
      id: "ring-toss",
      title: "고리 던지기: 신뢰구간",
      blocks: [
        {
          type: "text",
          md: "이제 거꾸로 생각해요. 우리는 모평균 $m$을 몰라요. 가진 것은 표본 하나의 평균 $\\overline{x}$뿐이에요. 그래서 $\\overline{x}$를 가운데 두고 **양쪽으로 넉넉하게** 구간(고리)을 만들어, 그 안에 $m$이 있으리라고 짐작해요.",
        },
        {
          type: "widget",
          widget: "H2StatsRingToss",
          params: { m: 50, sigma: 10, n: 25, lockN: true, lockLevel: true },
          caption: "주황 기둥이 모평균이에요. 고리를 20개씩 여러 번 던져 보세요. 기둥에 걸린 고리는 대략 몇 %인가요?",
        },
        {
          type: "anim",
          anim: "H2StatsRingCatch",
          caption: "점(표본평균)이 어디에 떨어질 때 고리가 기둥에 걸리는지 보세요.",
        },
        {
          type: "check",
          key: "ring-toss.see",
          question: {
            kind: "choice",
            prompt: "그림처럼 기둥이 $m = 50$이고 고리를 양쪽으로 3.92씩 만들어요. 다음 표본평균 중 고리가 기둥에 **걸리지 않는** 것은?",
            choices: ["46.5", "53", "45.5", "51"],
            answer: 2,
            hints: ["점과 기둥 사이의 거리를 구해 보세요.", "거리가 3.92보다 크면 빗나가요."],
            explain: "45.5는 기둥에서 4.5 떨어져 있어 3.92보다 멀어요. 고리의 오른쪽 끝이 $45.5 + 3.92 = 49.42$라 50에 닿지 않아요.",
          },
        },
        {
          type: "text",
          md: "표준정규분포표에서 $\\mathrm{P}(-1.96 \\le Z \\le 1.96) = 0.95$예요. 그래서 고리를 $\\overline{x}$에서 양쪽으로 $1.96 \\times \\frac{\\sigma}{\\sqrt{n}}$만큼 만들면, 표본을 뽑을 때마다 고리를 던지는 것 중 약 95%가 기둥에 걸려요. 이 고리를 **신뢰도 95%의 신뢰구간**이라고 해요.",
        },
        {
          type: "math",
          tex: "\\overline{x} - 1.96\\frac{\\sigma}{\\sqrt{n}} \\le m \\le \\overline{x} + 1.96\\frac{\\sigma}{\\sqrt{n}}",
        },
        {
          type: "check",
          key: "ring-toss.4",
          question: {
            kind: "numeric",
            prompt: "표준편차가 5 cm인 모집단에서 크기 25인 표본을 뽑았더니 평균 키가 168 cm였어요. 모평균 $m$의 신뢰도 95%의 신뢰구간의 **오른쪽 끝**은 몇 cm일까요?",
            answer: 169.96,
            tolerance: 0.001,
            unit: "cm",
            hints: ["$\\frac{\\sigma}{\\sqrt{n}} = \\frac{5}{5} = 1$이에요."],
            explain: "$168 + 1.96 \\times \\frac{5}{\\sqrt{25}} = 168 + 1.96 = 169.96$이에요. 신뢰구간은 $166.04 \\le m \\le 169.96$이에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "기둥($m$)은 움직이지 않아요. 움직이는 것은 고리(신뢰구간)예요. '신뢰도 95%'는 **이 방법으로 고리를 여러 번 던지면 약 95%가 기둥에 걸린다**는 뜻이에요.",
        },
        {
          type: "text",
          md: "실제로는 모표준편차 $\\sigma$도 모를 때가 많아요. 그때 표본의 크기 $n$이 충분히 크면(보통 30 이상) $\\sigma$ 대신 표본에서 구한 표준편차(표본표준편차)를 넣어요.",
        },
      ],
    },
    {
      id: "ring-length",
      title: "고리의 길이",
      blocks: [
        {
          type: "text",
          md: "고리가 짧을수록 $m$의 자리를 좁게 짚어 낸 거예요. 고리의 길이는 $2 \\times z \\times \\frac{\\sigma}{\\sqrt{n}}$이에요. 신뢰도 99%이면 $z$가 2.58로 커져 고리가 길어지고, $n$이 커지면 짧아져요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "신뢰도 95%에서 고리의 길이가 지금($n = 25$)의 **절반**이 되도록 표본의 크기 $n$을 바꿔 보세요.",
            widget: "H2StatsRingToss",
            params: { m: 50, sigma: 10, n: 25 },
            goal: (s) => {
              const r = ring(s);
              return !!r && r.mode === "mean" && r.level === 95 && r.n === 100;
            },
            hints: ["고리의 길이는 $\\sqrt{n}$에 반비례해요.", "$\\sqrt{n}$이 2배가 되려면 $n$은 몇 배가 되어야 할까요?"],
            explain: "길이 $2 \\times 1.96 \\times \\frac{10}{\\sqrt{n}}$이 절반이 되려면 $\\sqrt{n}$이 2배, 곧 $n = 4 \\times 25 = 100$이어야 해요. 길이는 7.84에서 3.92가 돼요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "신뢰구간의 길이 $= 2z\\dfrac{\\sigma}{\\sqrt{n}}$ (신뢰도 95%이면 $z = 1.96$, 99%이면 $z = 2.58$)\n더 믿을 만하게(신뢰도 ↑) 하면 길어지고, 표본을 크게(n ↑) 하면 짧아져요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-shrink",
      question: "표본평균은 왜 모집단보다 덜 퍼져요?",
      answer: [
        {
          type: "text",
          md: "국자 안에는 큰 값과 작은 값이 섞여 들어와서 서로 상쇄돼요. 6만 4번 연달아 뽑히는 일은 드물어요. 그래서 평균은 극단으로 잘 가지 않고 가운데로 모여요.",
        },
      ],
      children: [
        {
          id: "why-sqrt-n",
          question: "왜 n이 아니라 √n으로 나눠요?",
          answer: [
            {
              type: "text",
              md: "서로 독립인 $n$개를 더하면 분산이 $n\\sigma^2$이 되고, $n$으로 나누면 분산은 $n^2$으로 나눠져 $\\frac{\\sigma^2}{n}$이에요. 분산이 $\\frac{1}{n}$배이니 표준편차는 $\\frac{1}{\\sqrt{n}}$배예요.",
            },
          ],
          leadsTo: "h2-random-variable",
        },
      ],
    },
    {
      id: "why-196",
      question: "1.96은 어디서 나온 수예요?",
      answer: [
        {
          type: "text",
          md: "표준정규분포표에서 $\\mathrm{P}(0 \\le Z \\le 1.96) = 0.4750$이에요. 양쪽을 합치면 $\\mathrm{P}(-1.96 \\le Z \\le 1.96) = 0.95$예요. 가운데 넓이가 95%가 되는 경계가 1.96이에요.",
        },
      ],
      children: [
        {
          id: "why-258",
          question: "99%는 왜 2.58이에요?",
          answer: [
            {
              type: "text",
              md: "$\\mathrm{P}(0 \\le Z \\le 2.58) \\approx 0.495$라서 양쪽을 합치면 약 0.99예요. 가운데 넓이를 99%로 넓히려면 경계를 2.58까지 벌려야 해요.",
            },
          ],
          leadsTo: "h2-normal-distribution",
        },
      ],
    },
    {
      id: "why-95-meaning",
      question: "95% 신뢰구간이면 m이 그 안에 있을 확률이 95%예요?",
      answer: [
        {
          type: "text",
          md: "조심해야 해요. $m$은 정해진 값이라, 구간을 하나 만들고 나면 $m$은 그 안에 있거나 없거나 둘 중 하나예요. 95%는 고리를 던지는 **방법**의 성공률이에요. 이 방법으로 100번 구간을 만들면 약 95개가 $m$을 품어요.",
        },
      ],
      children: [
        {
          id: "why-one-ring",
          question: "그럼 고리 하나로는 아무것도 알 수 없어요?",
          answer: [
            {
              type: "text",
              md: "아니에요. 95%의 확률로 성공하는 방법으로 만든 고리라서 '이 안에 $m$이 있다'고 믿을 근거가 있어요. 다만 빗나갔을 가능성도 늘 5%쯤 남아 있다는 걸 알고 쓰는 거예요.",
            },
          ],
          leadsTo: "m2-probability",
        },
      ],
    },
    {
      id: "why-random",
      question: "표본을 왜 아무렇게나(임의로) 뽑아야 해요?",
      answer: [
        {
          type: "text",
          md: "치우치게 뽑으면 국을 젓지 않고 위만 뜬 것과 같아요. 예를 들어 도서관 앞에서만 독서량을 조사하면 실제보다 크게 나와요. 임의로 뽑아야 표본평균의 받침점이 모평균과 같아져요.",
        },
      ],
      leadsTo: "h2-probability-def",
    },
    {
      id: "why-learn",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "과자 공장은 과자를 몇 봉지만 뽑아 무게를 재고, 전체 평균 무게가 기준에 맞는지 판단해요. 전국 학생의 평균 키, 건전지의 평균 수명, 새 약의 평균 효과도 이렇게 추정해요.",
        },
      ],
      children: [
        {
          id: "why-not-census",
          question: "전부 조사하면 더 정확하지 않아요?",
          answer: [
            {
              type: "text",
              md: "정확하지만 시간과 돈이 너무 많이 들어요. 또 건전지 수명이나 통조림 맛처럼 **조사하면 망가지는** 것은 전부 조사하면 팔 것이 남지 않아요. 그래서 표본조사가 꼭 필요해요.",
            },
          ],
          leadsTo: "m1-representative-values",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "which-changes",
      title: "뽑을 때마다 달라지는 것",
      level: 1,
      question: {
        kind: "choice",
        prompt: "같은 모집단에서 크기가 같은 표본을 여러 번 뽑을 때, 뽑을 때마다 **달라질 수 있는** 것은?",
        choices: ["모평균 $m$", "모표준편차 $\\sigma$", "표본평균 $\\overline{X}$", "$\\mathrm{E}(\\overline{X})$"],
        answer: 2,
        hints: ["모집단에 대한 값은 정해져 있어요."],
        explain: "모평균, 모표준편차, 그리고 $\\mathrm{E}(\\overline{X}) = m$은 정해진 값이에요. 표본평균만 국자마다 달라지는 확률변수예요.",
      },
    },
    {
      id: "sd-xbar",
      title: "표본평균의 표준편차",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "모표준편차가 12인 모집단에서 크기 16인 표본을 임의추출할 때 $\\sigma(\\overline{X})$를 구해 보세요.",
        answer: 3,
        hints: ["$\\sigma(\\overline{X}) = \\frac{\\sigma}{\\sqrt{n}}$이에요."],
        explain: "$\\frac{12}{\\sqrt{16}} = \\frac{12}{4} = 3$이에요.",
      },
    },
    {
      id: "xbar-prob",
      title: "표본평균이 52 이상일 확률",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "정규분포 $\\mathrm{N}(50, 8^2)$을 따르는 모집단에서 크기 16인 표본을 임의추출할 때 $\\mathrm{P}(\\overline{X} \\ge 52)$를 구해 보세요. ($\\mathrm{P}(0 \\le Z \\le 1) = 0.3413$)",
        answer: 0.1587,
        tolerance: 0.0001,
        hints: ["$\\overline{X}$는 $\\mathrm{N}(50, 2^2)$을 따라요. 표준편차가 $\\frac{8}{4} = 2$예요."],
        explain: "$\\overline{X}$는 $\\mathrm{N}(50, 2^2)$을 따르고, $z = \\frac{52 - 50}{2} = 1$이에요. $\\mathrm{P}(Z \\ge 1) = 0.5 - 0.3413 = 0.1587$이에요.",
      },
    },
    {
      id: "half-spread",
      title: "더미의 폭을 절반으로",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "주사위 눈 주머니에서 표본평균 더미의 표준편차가 **모집단 표준편차의 절반**이 되는 국자 크기를 고르고, 50번 이상 떠서 확인해 보세요.",
        widget: "H2StatsSampleScoop",
        params: { ...DICE, n: 1, nChoices: [1, 2, 3, 4, 6, 9], seed: 21 },
        goal: (s) => {
          const c = scoop(s);
          return !!c && c.mode === "mean" && c.popMean === 3.5 && c.n === 4 && c.draws >= 50;
        },
        hints: ["$\\frac{\\sigma}{\\sqrt{n}} = \\frac{\\sigma}{2}$이 되려면 $\\sqrt{n} = 2$예요."],
        explain: "$\\sqrt{n} = 2$에서 $n = 4$예요. 50번 떠 보면 표본평균들의 표준편차가 모집단 표준편차 약 1.71의 절반인 약 0.85 가까이 나와요.",
      },
    },
    {
      id: "ci-upper",
      title: "신뢰구간 구하기",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "모표준편차가 8인 모집단에서 크기 64인 표본을 뽑았더니 표본평균이 50이었어요. 모평균의 신뢰도 95%의 신뢰구간이 $a \\le m \\le b$일 때 $b$의 값은?",
        answer: 51.96,
        tolerance: 0.001,
        hints: ["$\\frac{\\sigma}{\\sqrt{n}} = \\frac{8}{8} = 1$이에요."],
        explain: "$b = 50 + 1.96 \\times \\frac{8}{\\sqrt{64}} = 51.96$이에요.",
      },
    },
    {
      id: "boss-min-n",
      title: "고리를 2 이하로",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "모표준편차가 6인 모집단의 모평균을 신뢰도 95%로 추정해요. 신뢰구간의 길이가 **2 이하**가 되게 하려면 표본의 크기 $n$은 적어도 얼마여야 할까요?",
        answer: 139,
        hints: ["길이는 $2 \\times 1.96 \\times \\frac{6}{\\sqrt{n}}$이에요.", "$\\sqrt{n} \\ge 11.76$이에요. 양변을 제곱해요."],
        explain: "$2 \\times 1.96 \\times \\frac{6}{\\sqrt{n}} \\le 2$에서 $\\sqrt{n} \\ge 11.76$, $n \\ge 138.2976$이에요. $n$은 자연수이니 적어도 139예요.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [
        { who: "minseo", mood: "happy", pose: "point" },
        { who: "junho", mood: "surprised" },
      ],
      lines: [
        { who: "minseo", text: "4.25는 내 국자의 평균이었어. 거기서 $1.96 \\times \\frac{\\sigma}{\\sqrt{n}}$씩 양쪽으로 고리를 만들어야 해." },
        { who: "junho", text: "그런 고리 100개면 95개쯤은 기둥에 걸리는구나!" },
      ],
    },
    {
      scene: "classroom",
      actors: [
        { who: "doyun", mood: "happy", pose: "cheer" },
        { who: "minseo", mood: "happy" },
      ],
      lines: [
        { who: "doyun", text: "국자를 크게 할수록 고리가 짧아지고." },
        { who: "minseo", text: "그\u00a0고리가 신뢰구간이었어." },
      ],
    },
  ],

  summary: {
    picture: { anim: "H2StatsRingCatch" },
    tex: "\\begin{aligned} \\sigma(\\overline{X}) &= \\frac{\\sigma}{\\sqrt{n}} \\\\ m &\\ge \\overline{x} - 1.96\\frac{\\sigma}{\\sqrt{n}} \\\\ m &\\le \\overline{x} + 1.96\\frac{\\sigma}{\\sqrt{n}} \\end{aligned}",
    line: "표본평균에서 양쪽으로 $1.96\\frac{\\sigma}{\\sqrt{n}}$씩 고리를 만들면, 그런 고리의 약 95%가 모평균에 걸려요.",
  },
};

export default lesson;
