/**
 * 정규분포 — 고2 확률과 통계.
 * 그림 비유(레슨 내내 같다): 갈톤 보드와 종 모양 곡선 아래의 넓이.
 * 구슬이 핀에서 좌우로 튕겨 쌓인 막대(분홍)가 줄이 많아질수록 매끈한 종 모양 곡선(파랑)이 된다.
 * 연속확률변수의 확률은 곡선 아래 넓이(분홍으로 칠한 부분). 평균 m은 가운데 주황 점선, σ는 퍼짐(눈금 한 칸).
 * 표준화는 눈금을 'σ 몇 칸'으로 다시 읽는 것(보라 z 눈금).
 * 단계: 갈톤 보드 → 확률 = 넓이 → m과 σ → σ 한·두·세 칸 → 표준화와 표.
 * 위젯: H2StatsGaltonBoard, H2StatsNormalArea(새로 만듦)
 */
import type { Lesson } from "@/content/types";
import type { H2StatsNormalState } from "@/widgets/H2StatsNormalArea";

const nor = (s: unknown): H2StatsNormalState | null => (s && typeof s === "object" && (s as { kind?: string }).kind === "normal" ? (s as H2StatsNormalState) : null);

const lesson: Lesson = {
  conceptId: "h2-normal-distribution",

  hook: {
    title: "구슬이 그리는 종",
    md: "이런 장치를 **갈톤 보드**라고 해요. 구슬을 100개씩 떨어뜨려 바닥 9칸에 쌓이는 모양을 보세요.",
    widget: { widget: "H2StatsGaltonBoard", params: { rows: 8, lockRows: true, curveToggle: false } },

    comic: [
      {
        scene: "lab",
        narration: "과학관의 갈톤 보드",
        actors: [
          { who: "doyun", mood: "happy", pose: "point" },
          { who: "harin", mood: "thinking", pose: "think" },
        ],
        lines: [
          { who: "doyun", text: "핀이 8줄이야. 구슬은 핀마다 왼쪽이나 오른쪽으로 반반씩\u00a0튕긴대." },
          { who: "harin", text: "바닥 칸은 9개네." },
        ],
      },
      {
        scene: "lab",
        actors: [
          { who: "harin", mood: "happy", pose: "point" },
          { who: "junho", mood: "neutral" },
        ],
        lines: [
          { who: "harin", text: "반반이면 치우칠 까닭이 없잖아? 9칸에 고르게 쌓여서 평평해지겠다!" },
          { who: "junho", text: "일단 떨어뜨려 볼게." },
        ],
      },
      {
        scene: "lab",
        actors: [
          { who: "junho", mood: "surprised", pose: "point" },
          { who: "harin", mood: "worried" },
        ],
        lines: [
          { who: "junho", text: "구슬 몇십\u00a0개를 넣었는데 양 끝 칸은 거의 비었어." },
          { who: "harin", text: "우연일까? 더 넣으면 골고루 차지 않을까?" },
        ],
      },
      {
        scene: "lab",
        actors: [
          { who: "harin", mood: "thinking", pose: "think" },
          { who: "pago", mood: "neutral", pose: "peek" },
        ],
        lines: [
          { who: "pago", text: "구슬 수백\u00a0개를 떨어뜨리면, 바닥에 어떤 모양이 생길까요?" },
        ],
      },
    ],
  },

  steps: [
    {
      id: "galton",
      title: "막대가 종 모양이 돼요",
      blocks: [
        {
          type: "widget",
          widget: "H2StatsGaltonBoard",
          params: { rows: 4, seed: 3 },
          caption: "구슬을 100개씩 떨어뜨려 보세요. 핀의 줄 수를 12까지 늘리면 막대 더미의 윤곽이 어떻게 되나요? 곡선도 겹쳐 보세요.",
        },
        {
          type: "text",
          md: "구슬이 떨어진 칸 번호는 **오른쪽으로 튕긴 횟수**예요. 핀이 $n$줄이면 구슬은 핀을 $n$번 만나고, 만날 때마다 성공 확률 $\\frac{1}{2}$인 시행을 하는 셈이니, 칸 번호는 이항분포 $\\mathrm{B}(n, \\frac{1}{2})$를 따라요. 가운데 칸으로 가는 길이 가장 많아서 가운데가 높아요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "핀의 줄 수를 늘려 가면 바닥의 막대 더미는 어떤 모양에 가까워지나요?",
            choices: ["평평한 직사각형", "가운데가 높고 양쪽으로 갈수록 낮아지는 좌우 대칭인 종 모양", "한쪽 끝이 가장 높은 계단 모양", "가운데가 움푹 파인 모양"],
            answer: 1,
            hints: ["갈톤 보드의 '종 모양 곡선 겹치기'를 켜 보세요."],
            explain: "가운데 칸이 가장 높고 양쪽으로 갈수록 낮아지는 좌우 대칭인 종 모양이 돼요. 이 곡선이 정규분포의 그래프예요.",
          },
        },
        {
          type: "callout",
          tone: "history",
          md: "18세기에 드무아브르는 동전을 아주 많이 던질 때 앞면 개수의 확률이 종 모양 곡선에 가까워진다는 것을 밝혔어요. 뒤에 가우스가 천문 관측의 오차를 연구하며 이 곡선을 썼기 때문에 정규분포를 '가우스 분포'라고도 불러요.",
        },
      ],
    },
    {
      id: "area",
      title: "확률은 곡선 아래 넓이",
      blocks: [
        {
          type: "widget",
          widget: "H2StatsNormalArea",
          params: { m: 170, sigma: 5, bins: [5, 2.5, 1, 0.5], unit: "cm" },
          caption: "키를 폭이 같은 계급으로 나눈 히스토그램이에요. 막대 넓이 = 그 계급의 상대도수예요. 막대 폭을 줄이면 막대 꼭대기가 무엇에 가까워지나요?",
        },
        {
          type: "text",
          md: "키는 170 cm, 170.3 cm, 170.31 cm처럼 어떤 실수 값이든 될 수 있어요. 이렇게 **어떤 구간의 모든 실수 값**을 가질 수 있는 확률변수를 **연속확률변수**라고 해요. 값이 너무 많아서 하나하나의 확률을 막대로 그릴 수 없어요.",
        },
        {
          type: "text",
          md: "계급을 잘게 나눌수록 막대 꼭대기가 곡선(파랑)에 붙어요. 막대 넓이의 합은 늘 1이에요. 그래서 연속확률변수에서는 이 곡선 아래 **넓이**로 확률을 나타내요. 이 곡선을 그래프로 하는 함수 $f(x)$를 **확률밀도함수**라고 해요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "키 $X$가 연속확률변수일 때, $\\mathrm{P}(X = 170)$은 얼마일까요?",
            choices: ["0", "곡선의 꼭대기 높이", "0.5", "구할 수 없다"],
            answer: 0,
            hints: ["폭이 0인 막대의 넓이를 생각해 보세요."],
            explain: "딱 한 점은 폭이 0인 선분이라 넓이가 0이에요. 그래서 $\\mathrm{P}(X = 170) = 0$이고, $\\mathrm{P}(a \\le X \\le b)$와 $\\mathrm{P}(a < X < b)$는 같아요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "연속확률변수 $X$의 확률밀도함수 $f(x)$: 늘 $f(x) \\ge 0$이고, 그래프와 $x$축 사이 넓이 전체가 **1**이에요.\n$\\mathrm{P}(a \\le X \\le b)$는 $x = a$부터 $x = b$까지 곡선 아래의 넓이예요.",
        },
      ],
    },
    {
      id: "m-and-sigma",
      title: "평균 m은 가운데, σ는 퍼짐",
      blocks: [
        {
          type: "text",
          md: "종 모양 곡선은 두 수로 정해져요. 가운데 자리(주황 점선)를 정하는 평균 $m$과, 퍼진 정도를 정하는 표준편차 $\\sigma$예요. 두 슬라이더를 직접 움직여 보세요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "평균 $m$과 표준편차 $\\sigma$를 바꿔 파란 곡선을 **회색 점선 곡선**에 딱 겹쳐 보세요.",
            widget: "H2StatsNormalArea",
            params: { m: 50, sigma: 12, lockM: false, lockS: false, mMin: 40, mMax: 80, sMin: 5, sMax: 15, xMin: 10, xMax: 110, target: { m: 65, sigma: 8 } },
            goal: (s) => {
              const n = nor(s);
              return !!n && n.m === 65 && n.sigma === 8;
            },
            hints: ["먼저 $m$으로 꼭대기의 위치를 맞춰요.", "그다음 $\\sigma$로 폭을 맞춰요. $\\sigma$가 작을수록 뾰족하고 높아요."],
            explain: "점선 곡선은 평균 $m = 65$, 표준편차 $\\sigma = 8$인 곡선이에요. $m$은 곡선의 가운데 자리를, $\\sigma$는 퍼진 정도를 정해요.",
          },
        },
        {
          type: "text",
          md: "$m$을 바꾸면 모양은 그대로 옆으로 옮겨 가요. $\\sigma$를 크게 하면 낮고 넓게 퍼지고, 작게 하면 높고 뾰족해져요. 넓이 전체는 늘 1이라서 넓게 퍼지면 그만큼 낮아져요. 이렇게 $m$과 $\\sigma$로 정해지는 종 모양 분포를 **정규분포**라 하고 $\\mathrm{N}(m, \\sigma^2)$으로 써요. N은 정규(Normal)의 첫 글자예요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "정규분포 $\\mathrm{N}(m, \\sigma^2)$의 곡선은\n- 직선 $x = m$에 대하여 **대칭**이고, $x = m$에서 가장 높아요.\n- $\\sigma$가 클수록 **낮고 넓게**, 작을수록 **높고 뾰족하게** 퍼져요.",
        },
        {
          type: "callout",
          tone: "warn",
          md: "$\\mathrm{N}(65, 8^2)$에서 괄호 안 둘째 자리는 **분산** $8^2 = 64$예요. 표준편차는 8이에요. $\\mathrm{N}(65, 64)$라고 써도 같은 분포예요.",
        },
      ],
    },
    {
      id: "sigma-steps",
      title: "σ 한 칸, 두 칸, 세 칸",
      blocks: [
        {
          type: "text",
          md: "고등학생 키가 $\\mathrm{N}(170, 5^2)$을 따른다고 해요. 아래 눈금은 평균 170에서 $\\sigma = 5$씩 떨어진 자리에 찍혀 있어요. 분홍 손잡이로 구간을 골라 넓이를 재 보세요.",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "평균을 가운데 두고 양쪽으로 **σ 한 칸씩**(165 cm부터 175 cm까지) 구간을 칠해 보세요. 넓이는 얼마인가요?",
            widget: "H2StatsNormalArea",
            params: { m: 170, sigma: 5, interval: true, a: 170, b: 180, step: 2.5, unit: "cm" },
            goal: (s) => {
              const n = nor(s);
              return !!n && n.m === 170 && n.sigma === 5 && n.a === 165 && n.b === 175;
            },
            hints: ["왼쪽 손잡이를 165로, 오른쪽 손잡이를 175로 옮겨요."],
            explain: "$\\mathrm{P}(165 \\le X \\le 175) \\approx 0.6827$로, 학생의 약 68%가 이 구간에 있어요. 손잡이를 두 칸(160~180), 세 칸(155~185)으로 넓혀 보면 약 95%, 99.7%가 돼요.",
          },
        },
        {
          type: "text",
          md: "어떤 정규분포든 평균에서 **σ 몇 칸**까지인지만 같으면 넓이가 같아요. 곡선 모양이 늘이고 옮긴 것일 뿐 모두 같기 때문이에요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "$\\mathrm{P}(m - \\sigma \\le X \\le m + \\sigma) \\approx 0.6827$\n$\\mathrm{P}(m - 2\\sigma \\le X \\le m + 2\\sigma) \\approx 0.9545$\n$\\mathrm{P}(m - 3\\sigma \\le X \\le m + 3\\sigma) \\approx 0.9973$",
        },
      ],
    },
    {
      id: "standardize",
      title: "표준화: σ 몇 칸인지로 읽기",
      blocks: [
        {
          type: "widget",
          widget: "H2StatsNormalArea",
          params: { m: 170, sigma: 5, interval: true, a: 170, b: 180, step: 2.5, zAxis: true, table: true, unit: "cm" },
          caption: "보라 눈금은 '평균에서 σ 몇 칸인지'예요. 180 cm는 몇 칸인가요? 아래 표에서 그 넓이를 찾아보세요.",
        },
        {
          type: "anim",
          anim: "H2StatsStandardize",
          caption: "눈금에서 평균을 빼고 σ로 나눌 때 무엇이 바뀌고 무엇이 그대로인지 보세요.",
        },
        {
          type: "check",
          key: "standardize.see",
          question: {
            kind: "numeric",
            prompt: "통학 시간 $X$(분)가 $\\mathrm{N}(40, 4^2)$을 따라요. $\\mathrm{P}(40 \\le X \\le 50) = \\mathrm{P}(0 \\le Z \\le \\square)$에서 $\\square$에 알맞은 수는?",
            answer: 2.5,
            hints: ["먼저 50에서 평균을 빼요.", "그 값을 표준편차로 나눠요."],
            explain: "$\\dfrac{50 - 40}{4} = 2.5$예요. 평균에서 $\\sigma$ 2.5칸이에요.",
          },
        },
        {
          type: "text",
          md: "방금처럼 $x$를 '평균에서 $\\sigma$ 몇 칸 떨어졌는지'로 바꾸는 것을 **표준화**라고 해요. 180 cm는 $\\frac{180 - 170}{5} = 2$칸이에요. 표준화한 $Z$는 평균 0, 표준편차 1인 정규분포 $\\mathrm{N}(0, 1)$을 따르고, 이것을 **표준정규분포**라고 해요.",
        },
        {
          type: "math",
          tex: "Z = \\frac{X - m}{\\sigma}",
        },
        {
          type: "text",
          md: "표준정규분포표에는 $\\mathrm{P}(0 \\le Z \\le z)$, 곧 가운데(0)부터 $z$까지의 넓이가 적혀 있어요. 곡선이 0에 대하여 대칭이라 왼쪽 넓이는 오른쪽에서 찾으면 되고, 한쪽 절반의 넓이는 0.5예요.",
        },
        {
          type: "check",
          key: "standardize.4",
          question: {
            kind: "numeric",
            prompt: "키 $X$가 $\\mathrm{N}(170, 5^2)$을 따를 때, $\\mathrm{P}(170 \\le X \\le 180)$을 표준정규분포표로 구해 보세요.",
            answer: 0.4772,
            tolerance: 0.0001,
            hints: ["170과 180을 각각 $z$로 바꿔요."],
            explain: "$\\mathrm{P}(170 \\le X \\le 180) = \\mathrm{P}(0 \\le Z \\le 2) = 0.4772$예요.",
          },
        },
        {
          type: "check",
          key: "standardize.5",
          question: {
            kind: "numeric",
            prompt: "같은 분포에서 키가 **180 cm 이상**일 확률 $\\mathrm{P}(X \\ge 180)$을 구해 보세요.",
            answer: 0.0228,
            tolerance: 0.0001,
            hints: ["오른쪽 절반의 넓이는 0.5예요. 그중 170~180 부분을 빼요."],
            explain: "$\\mathrm{P}(X \\ge 180) = \\mathrm{P}(Z \\ge 2) = 0.5 - 0.4772 = 0.0228$이에요. 100명 중 2명쯤이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$X$가 $\\mathrm{N}(m, \\sigma^2)$을 따르면 $Z = \\dfrac{X - m}{\\sigma}$는 $\\mathrm{N}(0, 1)$을 따라요.\n① $z$로 바꾸고 ② 그림을 그려 칠할 곳을 정하고 ③ 표와 0.5, 대칭을 써서 넓이를 구해요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-bell",
      question: "갈톤 보드는 왜 종 모양이 돼요?",
      answer: [
        {
          type: "text",
          md: "구슬이 끝 칸으로 가려면 모든 핀에서 한쪽으로만 튕겨야 해서 길이 딱 하나예요. 가운데 칸으로 가는 길은 아주 많아요. 칸마다 확률이 (길의 개수) × (길 하나의 확률)이니 가운데가 높고 양 끝이 낮아요.",
        },
      ],
      children: [
        {
          id: "why-paths",
          question: "가운데로 가는 길은 몇 개예요?",
          answer: [
            {
              type: "text",
              md: "핀이 $n$줄이면 $k$번 칸으로 가는 길은 $n$번의 튕김 중 오른쪽으로 갈 $k$번을 고르는 ${}_{n}\\mathrm{C}_{k}$개예요. 이항분포에서 O·X 줄을 세던 것과 같아요.",
            },
          ],
          leadsTo: "h2-binomial-distribution",
        },
      ],
    },
    {
      id: "why-zero",
      question: "연속확률변수에서 P(X = a)는 왜 0이에요?",
      answer: [
        {
          type: "text",
          md: "확률이 넓이인데, 한 점 위에는 폭이 없는 선분밖에 없어서 넓이가 0이에요. 키가 정확히 170.000… cm인 사람은 사실상 없다고 생각하면 돼요.",
        },
      ],
      children: [
        {
          id: "why-hist",
          question: "넓이로 확률을 나타낸다는 생각은 어디서 왔어요?",
          answer: [
            {
              type: "text",
              md: "상대도수의 히스토그램에서 계급의 폭이 같으면 막대 넓이는 상대도수에 비례하고, 넓이의 합을 1로 맞출 수 있어요. 계급을 한없이 잘게 나누면 막대 꼭대기가 곡선이 되고, 막대 넓이가 곡선 아래 넓이가 돼요.",
            },
          ],
          leadsTo: "m1-relative-frequency",
        },
      ],
    },
    {
      id: "why-standardize",
      question: "왜 굳이 표준화를 해요?",
      answer: [
        {
          type: "text",
          md: "정규분포는 $m$과 $\\sigma$에 따라 끝없이 많아요. 그런데 모두 같은 모양을 옮기고 늘인 것이라, '평균에서 $\\sigma$ 몇 칸'으로 다시 읽으면 하나의 분포 $\\mathrm{N}(0, 1)$이 돼요. 그래서 표 **하나**로 모든 정규분포의 확률을 구할 수 있어요.",
        },
      ],
      children: [
        {
          id: "why-z-meaning",
          question: "Z = (X − m)/σ는 무슨 뜻이에요?",
          answer: [
            {
              type: "text",
              md: "$X - m$은 평균에서 떨어진 거리(편차)이고, 그것을 $\\sigma$로 나누면 '표준편차 몇 개만큼 떨어졌는지'가 돼요. 국어 80점과 수학 70점처럼 평균과 퍼짐이 다른 점수를 비교할 때도 써요.",
            },
          ],
          leadsTo: "m3-dispersion",
        },
      ],
    },
    {
      id: "why-real",
      question: "실제 자료가 정말 정규분포를 따라요?",
      answer: [
        {
          type: "text",
          md: "딱 맞지는 않지만 많은 자료가 **가깝게** 따라요. 키, 같은 물건을 여러 번 잰 측정값, 많은 사람이 본 시험 점수가 그래요. 하지만 소득처럼 한쪽으로 길게 늘어진 자료는 정규분포가 아니에요.",
        },
      ],
      children: [
        {
          id: "why-sum-small",
          question: "왜 측정값은 정규분포에 가까워요?",
          answer: [
            {
              type: "text",
              md: "측정값에는 손떨림, 온도, 눈금 읽기 같은 작은 오차가 많이 더해져요. 작은 것이 여러 번 더해지는 모습이 갈톤 보드에서 구슬이 핀마다 조금씩 튕기는 것과 같아서 종 모양이 돼요.",
            },
          ],
          leadsTo: "h2-binomial-distribution",
        },
      ],
    },
    {
      id: "why-learn",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "시험 점수가 상위 몇 %인지, 공장에서 만든 과자 무게가 기준에서 벗어날 확률이 얼마인지, 옷 회사가 치수별로 몇 벌씩 만들지 정할 때 써요. 다음에 배울 '추정'도 모두 정규분포 위에서 해요.",
        },
      ],
      leadsTo: "m1-relative-frequency",
    },
  ],

  challenges: [
    {
      id: "read-n",
      title: "N(50, 4²) 읽기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "확률변수 $X$가 정규분포 $\\mathrm{N}(50, 4^2)$을 따를 때, $X$의 평균과 표준편차는?",
        choices: ["평균 50, 표준편차 4", "평균 50, 표준편차 16", "평균 4, 표준편차 50", "평균 50, 표준편차 2"],
        answer: 0,
        hints: ["$\\mathrm{N}(m, \\sigma^2)$의 둘째 자리는 분산이에요."],
        explain: "$m = 50$, $\\sigma^2 = 4^2$이니 표준편차는 4예요. 분산은 16이에요.",
      },
    },
    {
      id: "half",
      title: "평균 이상일 확률",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$X$가 $\\mathrm{N}(170, 6^2)$을 따를 때 $\\mathrm{P}(X \\ge 170)$을 구해 보세요.",
        answer: 0.5,
        hints: ["곡선은 평균을 기준으로 좌우 대칭이에요."],
        explain: "곡선이 $x = 170$에 대하여 대칭이니 오른쪽 절반의 넓이는 0.5예요.",
      },
    },
    {
      id: "score-range",
      title: "60점에서 75점 사이",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "시험 점수 $X$가 $\\mathrm{N}(60, 10^2)$을 따를 때 $\\mathrm{P}(60 \\le X \\le 75)$를 구해 보세요. ($\\mathrm{P}(0 \\le Z \\le 1.5) = 0.4332$)",
        answer: 0.4332,
        tolerance: 0.0001,
        hints: ["75점은 평균에서 σ 몇 칸인가요?"],
        explain: "$z = \\frac{75 - 60}{10} = 1.5$라서 $\\mathrm{P}(0 \\le Z \\le 1.5) = 0.4332$예요.",
      },
    },
    {
      id: "find-left-end",
      title: "넓이 0.8185 만들기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "키 $X$가 $\\mathrm{N}(170, 5^2)$을 따라요. 오른쪽 끝은 180 cm로 고정되어 있어요. 왼쪽 손잡이를 옮겨 $\\mathrm{P}(a \\le X \\le 180) = 0.8185$가 되게 해 보세요. ($\\mathrm{P}(0 \\le Z \\le 1) = 0.3413$, $\\mathrm{P}(0 \\le Z \\le 2) = 0.4772$)",
        widget: "H2StatsNormalArea",
        params: { m: 170, sigma: 5, interval: true, a: 172.5, b: 180, lockB: true, step: 2.5, zAxis: true, unit: "cm" },
        goal: (s) => {
          const n = nor(s);
          return !!n && n.m === 170 && n.sigma === 5 && n.a === 165 && n.b === 180;
        },
        hints: ["0.8185 = 0.4772 + 0.3413이에요. 평균의 오른쪽과 왼쪽으로 나눠 생각해요.", "평균 왼쪽으로 σ 몇 칸이 0.3413인가요?"],
        explain: "오른쪽(170~180)은 $\\mathrm{P}(0 \\le Z \\le 2) = 0.4772$, 왼쪽이 $0.3413 = \\mathrm{P}(-1 \\le Z \\le 0)$이어야 하니 $a$는 평균에서 왼쪽으로 σ 한 칸, 곧 165 cm예요.",
      },
    },
    {
      id: "boss-top",
      title: "85점 이상은 몇 명?",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "학생 1000명의 시험 점수가 정규분포 $\\mathrm{N}(65, 10^2)$을 따른다고 해요. 85점 이상인 학생은 약 몇 명일까요? (반올림해 자연수로, $\\mathrm{P}(0 \\le Z \\le 2) = 0.4772$)",
        answer: 23,
        tolerance: 0.5,
        unit: "명",
        hints: ["85점을 $z$로 바꿔요.", "$\\mathrm{P}(Z \\ge 2) = 0.5 - 0.4772$예요. 여기에 1000을 곱해요."],
        explain: "$z = \\frac{85 - 65}{10} = 2$이고 $\\mathrm{P}(Z \\ge 2) = 0.5 - 0.4772 = 0.0228$이에요. $1000 \\times 0.0228 = 22.8$이라 약 23명이에요.",
      },
    },
  ],

  outro: [
    {
      scene: "lab",
      actors: [
        { who: "harin", mood: "surprised", pose: "point" },
        { who: "junho", mood: "happy" },
      ],
      lines: [
        { who: "harin", text: "평평해지긴커녕 가운데 칸이 제일 높아!" },
        { who: "junho", text: "끝 칸으로 가는 길은 딱\u00a0하나라 잘 안 갔던 거야." },
      ],
    },
    {
      scene: "lab",
      actors: [
        { who: "harin", mood: "happy", pose: "cheer" },
        { who: "pago", mood: "proud" },
      ],
      lines: [
        { who: "harin", text: "좌우가 대칭인 종 모양이네. 구슬 하나는 몰라도 모양은 늘 비슷해." },
        { who: "pago", text: "맞아요. 핀의 줄이 늘수록 가까워지는 그\u00a0곡선이 정규분포예요." },
      ],
    },
  ],

  summary: {
    picture: { anim: "H2StatsStandardize" },
    tex: "Z = \\frac{X - m}{\\sigma}",
    line: "확률은 종 모양 곡선 아래 넓이예요. 평균에서 $\\sigma$ 몇 칸인지로 읽으면 표 하나로 구해요.",
  },
};

export default lesson;
