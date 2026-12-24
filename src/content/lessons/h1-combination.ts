/**
 * 조합 — 고1 공통수학1 경우의 수.
 * 그림 비유(레슨 내내 같다): 순서 지운 묶음(바구니). 바구니는 담은 순서를 모르므로,
 * 순서 있게 늘어놓은 줄(파랑 수 nPr) 가운데 같은 것들로 이루어진 줄(분홍 수 r!개)이 한 묶음이 된다.
 * 묶음의 수 = 파랑 ÷ 분홍 = nCr. 선택된 바구니는 금색으로, 찾은 묶음은 분홍으로 칠해진다.
 * 단계: 모든 묶음 찾기 → 순서 지우기(nPr ÷ r!) → 고르는 것 = 남기는 것 → 두 바구니(조합 × 조합) → 도형 속 조합.
 * 위젯: CombinationBundleSorter(새로 만듦), SumProductMenuBoard(합·곱의 법칙 레슨 위젯 재사용)
 */
import type { Lesson } from "@/content/types";
import type { CombinationBundleState } from "@/widgets/CombinationBundleSorter";

const bundle = (s: unknown): CombinationBundleState | null =>
  s && typeof s === "object" && "basket" in s && "found" in s && "perBundle" in s ? (s as CombinationBundleState) : null;

const FOUR = ["지민", "서준", "하윤", "도윤"];
const FIVE = ["지민", "서준", "하윤", "도윤", "수아"];

const lesson: Lesson = {
  conceptId: "h1-combination",

  hook: {
    title: "대표 두 명은 회장·부회장과 무엇이 다를까?",
    comic: [
      {
        scene: "classroom",
        narration: "축제 준비 회의",
        actors: [{ who: "minseo", mood: "neutral", pose: "point" }, { who: "junho", mood: "happy" }],
        prop: { item: "paper", label: "후보 4명 · 대표 2명" },
        lines: [{ who: "minseo", text: "지민, 서준, 하윤, 도윤 중에서 축제 대표 2명을 뽑아야 해." }],
      },
      {
        scene: "classroom",
        actors: [{ who: "harin", mood: "happy", pose: "point" }, { who: "junho", mood: "worried", pose: "think" }],
        lines: [
          { who: "harin", text: "회장·부회장이 $4 \\times 3 = 12$가지였으니\n이것도 12가지네!" },
          { who: "junho", text: "적어 보는데, 아까\n그 두 명이 또 나오는 것 같아." },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "minseo", mood: "thinking", pose: "think" }, { who: "harin", mood: "thinking" }],
        lines: [{ who: "minseo", text: "회장·부회장 뽑기와 대표 뽑기는 무엇이 다를까?" }],
      },
    ],
    md: "두 사람을 바구니에 담아 보세요. 아래 줄 목록에서 **같은 두 사람의 줄이 몇 개씩** 빛나는지 보세요.",
    widget: {
      widget: "CombinationBundleSorter",
      params: { items: FOUR, r: 2, nControl: false, rControl: false, mergeToggle: false },
    },
  },

  steps: [
    {
      id: "all-bundles",
      title: "바구니는 담은 순서를 몰라요",
      blocks: [
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "네 명 중 대표 2명을 뽑는 방법을 **모두** 찾아보세요. 두 명을 바구니에 담으면 그 묶음이 기록돼요. '바구니 비우기'로 비우고 다시 담아요.",
            widget: "CombinationBundleSorter",
            params: { items: FOUR, r: 2, nControl: false, rControl: false, mergeToggle: false },
            goal: (s) => {
              const b = bundle(s);
              return !!b && b.n === 4 && b.r === 2 && b.foundCount === 6;
            },
            hints: ["지민과 짝이 될 수 있는 사람부터 차례로 담아 보세요.", "'서준, 지민' 순서로 담으면 '이미 찾은 묶음'이라고 나와요. 아직 짝지어 보지 않은 두 사람은 누구인가요?"],
            explain: "묶음은 {지민, 서준}, {지민, 하윤}, {지민, 도윤}, {서준, 하윤}, {서준, 도윤}, {하윤, 도윤}의 6가지예요. 순서 있게 늘어놓은 줄 12개가 두 개씩 짝을 지어 한 묶음이 돼요. 그래서 $12 \\div 2 = 6$이에요.",
          },
        },
        {
          type: "text",
          md: "묶음 하나를 찾을 때마다 아래 줄 목록에서 **두 줄**이 함께 칠해져요. '지민 서준'과 '서준 지민'이에요. 바구니는 누구를 먼저 담았는지 모르니까, 순서만 다른 두 줄이 한 묶음이에요.",
        },
        {
          type: "callout",
          tone: "idea",
          md: "서로 다른 $n$개에서 순서를 생각하지 않고 $r$개를 택하는 것을 $n$개에서 $r$개를 택하는 **조합**이라고 해요. 그림으로는 **바구니**예요. 바구니에 담긴 것이 같으면 같은 조합이에요.",
        },
      ],
    },
    {
      id: "erase-order",
      title: "순서 지우기: 순열 ÷ r!",
      blocks: [
        {
          type: "widget",
          widget: "CombinationBundleSorter",
          params: { items: FOUR, r: 3, nControl: false },
          caption: "바구니 크기를 3으로 했어요. '순서 지우기'를 켜면 순서 있게 늘어놓은 24줄이 같은 묶음끼리 모여요. 한 묶음에 몇 줄씩 있나요?",
        },
        {
          type: "anim",
          anim: "H1CombBundleSort",
          caption: "순서 있게 세운 24줄이 같은 세 사람끼리 모이는 것을 지켜보세요.",
        },
        {
          type: "check",
          key: "erase-order.see",
          question: {
            kind: "numeric",
            prompt: "6명 중 3명을 순서 있게 세운 줄은 120줄이에요. 그림처럼 같은 세 사람끼리 모으면 묶음은 몇 개일까요?",
            answer: 20,
            unit: "묶음",
            hints: ["한 묶음에 든 세 사람을 늘어놓는 줄은 몇 가지일까요?", "모든 묶음의 줄 수가 같으니 전체 줄 수를 그 수로 나눠요."],
            explain: "세 사람 한 묶음에는 순서만 다른 줄이 $3! = 6$줄씩 있어요. 그래서 묶음은 $120 \\div 6 = 20$개예요.",
          },
        },
        {
          type: "text",
          md: `그림의 네 사람으로 돌아가면, 순서 있게 늘어놓은 줄은 \${}_{4}\\mathrm{P}_{3} = 24$줄(파랑 수)이에요. 한 묶음, 예를 들어 {지민, 서준, 하윤} 안에는 세 사람을 늘어놓는 $3! = 6$줄(분홍 수)이 들어 있어요.

어느 묶음이든 똑같이 6줄씩이니, 묶음의 수는 $24 \\div 6 = 4$예요.

$n$개에서 $r$개를 택하는 조합의 수, 곧 묶음의 수를 기호 \${}_{n}\\mathrm{C}_{r}$로 써요. 위의 계산은 \${}_{4}\\mathrm{C}_{3} = 24 \\div 6 = 4$예요. 이것을 기호로만 쓰면 아래와 같아요.`,
        },
        {
          type: "math",
          tex: "{}_{n}\\mathrm{C}_{r} = \\frac{{}_{n}\\mathrm{P}_{r}}{r!}",
        },
        {
          type: "math",
          tex: "= \\frac{n!}{r!\\,(n-r)!}",
        },
        {
          type: "check",
          key: "erase-order.4",
          question: {
            kind: "numeric",
            prompt: "5명 중에서 청소 당번 2명을 뽑는 방법의 수 ${}_{5}\\mathrm{C}_{2}$를 구해 보세요.",
            answer: 10,
            unit: "가지",
            hints: ["먼저 순서 있게 뽑는 방법 ${}_{5}\\mathrm{P}_{2}$를 구해요.", "한 묶음 안에서 두 사람의 순서는 $2!$가지예요."],
            explain: "${}_{5}\\mathrm{P}_{2} = 5 \\times 4 = 20$이고, 한 묶음 안의 순서가 $2! = 2$가지이니 ${}_{5}\\mathrm{C}_{2} = 20 \\div 2 = 10$가지예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "조합의 수",
          md: "${}_{n}\\mathrm{C}_{r} = \\dfrac{n(n-1)\\cdots(n-r+1)}{r!}$\n위는 **순서 있는 줄의 수**(파랑), 아래는 **한 묶음 안의 순서의 수**(분홍)예요. C는 조합을 뜻하는 영어 Combination의 첫 글자예요.",
        },
        {
          type: "callout",
          tone: "warn",
          md: "뽑은 것끼리 자리를 바꿔 보세요. 결과가 **같으면 조합**(대표 2명, 당번, 팀), **다르면 순열**(회장·부회장, 1등·2등, 줄 서기)이에요. 문제마다 이것부터 확인해요.",
        },
      ],
    },
    {
      id: "choose-is-leave",
      title: "고르는 것은 남기는 것",
      blocks: [
        {
          type: "widget",
          widget: "CombinationBundleSorter",
          params: { items: FIVE, r: 2, nControl: false, leftover: true, ordered: false },
          caption: "5명 중 2명을 담으면 남는 3명도 저절로 정해져요. 바구니 크기를 3으로 바꾸면 묶음의 수는 어떻게 되나요?",
        },
        {
          type: "text",
          md: "담을 2명을 고르는 것과 **남길 3명**을 고르는 것은 같은 일이에요. 그래서 ${}_{5}\\mathrm{C}_{2}$와 ${}_{5}\\mathrm{C}_{3}$은 둘 다 10이에요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "${}_{10}\\mathrm{C}_{8}$의 값을 구해 보세요.",
            answer: 45,
            hints: ["10개 중 8개를 담는 것은 몇 개를 남기는 것과 같나요?"],
            explain: "8개를 담는 것은 2개를 남기는 것과 같으니 ${}_{10}\\mathrm{C}_{8} = {}_{10}\\mathrm{C}_{2} = \\dfrac{10 \\times 9}{2 \\times 1} = 45$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "${}_{n}\\mathrm{C}_{r} = {}_{n}\\mathrm{C}_{n-r}$\n하나도 담지 않는 방법(모두 남기기)은 1가지라서 ${}_{n}\\mathrm{C}_{0} = 1$, 모두 담는 방법도 1가지라서 ${}_{n}\\mathrm{C}_{n} = 1$이에요.",
        },
      ],
    },
    {
      id: "two-baskets",
      title: "바구니가 둘이면 표로 펼쳐요",
      blocks: [
        {
          type: "widget",
          widget: "SumProductMenuBoard",
          params: {
            groups: [
              { name: "남학생 2명", items: ["준·민", "준·호", "준·석", "민·호", "민·석", "호·석"] },
              { name: "여학생 1명", items: ["유나", "소이", "하은"] },
            ],
            mode: "and",
            modeChoice: false,
            editable: false,
          },
          caption: "남학생 준, 민, 호, 석 4명 중 2명(분홍 바구니), 여학생 유나, 소이, 하은 3명 중 1명(파랑 바구니)을 뽑아요. 분홍 줄 하나가 남학생 바구니 하나예요. 표의 칸이 한 가지 모둠이에요.",
        },
        {
          type: "text",
          md: "남학생 바구니는 ${}_{4}\\mathrm{C}_{2} = 6$가지(분홍 줄), 여학생 바구니는 ${}_{3}\\mathrm{C}_{1} = 3$가지(파랑 칸)예요. 두 바구니를 **하나씩** 정하니 곱의 법칙으로 $6 \\times 3 = 18$가지예요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "남학생 5명, 여학생 3명 중에서 남학생 2명과 여학생 1명을 뽑아 모둠을 만드는 방법은 몇 가지일까요?",
            answer: 30,
            unit: "가지",
            hints: ["남학생 바구니와 여학생 바구니를 따로 세고, 표로 펼쳐요."],
            explain: "남학생 2명을 뽑는 방법 ${}_{5}\\mathrm{C}_{2} = 10$가지, 여학생 1명을 뽑는 방법 ${}_{3}\\mathrm{C}_{1} = 3$가지예요. 곱의 법칙으로 $10 \\times 3 = 30$가지예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "무리마다 따로 바구니를 채우면, 바구니마다 조합으로 세고 **곱해요**. '적어도 한 명'처럼 경우가 많을 때는 전체에서 반대 경우를 빼는 것이 빨라요.",
        },
      ],
    },
    {
      id: "shapes",
      title: "도형 속의 조합: 선분과 삼각형",
      blocks: [
        {
          type: "widget",
          widget: "CombinationBundleSorter",
          params: { items: ["A", "B", "C", "D", "E"], r: 2, nControl: false, rControl: true, ordered: false, shape: true },
          caption: "원 위의 점 두 개를 담으면 선분 하나가 생겨요. 바구니 크기를 3으로 하면 삼각형이 생겨요. 몇 개씩 만들 수 있나요?",
        },
        {
          type: "text",
          md: "선분 AB와 선분 BA는 같은 선분이에요. 그래서 선분의 수는 순서를 따지지 않는 조합 ${}_{5}\\mathrm{C}_{2} = 10$이에요. 한 직선 위에 있는 세 점이 없으면 삼각형의 수는 ${}_{5}\\mathrm{C}_{3} = 10$이에요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "원 위의 서로 다른 8개의 점 중 두 점을 이어 만들 수 있는 선분은 몇 개일까요?",
            answer: 28,
            unit: "개",
            hints: ["선분은 두 점을 담은 바구니예요."],
            explain: "선분 하나는 두 점의 묶음이라서 ${}_{8}\\mathrm{C}_{2} = \\dfrac{8 \\times 7}{2} = 28$개예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "점 몇 개를 골라 도형을 만들 때 **고른 점의 순서는 상관없으니** 조합이에요. 단, 한 직선 위에 있는 세 점은 삼각형이 안 되니 빼야 해요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-divide-r-factorial",
      question: "조합은 왜 순열을 r!로 나눠요?",
      answer: [
        {
          type: "text",
          md: "순열은 같은 묶음을 **순서만 바꿔 여러 번** 세요. 묶음 하나에 든 $r$개를 한 줄로 늘어놓는 방법이 $r!$가지라서, 순열에서는 한 묶음이 $r!$번 세어져요. 그래서 $r!$로 나누면 묶음 하나를 한 번씩만 세게 돼요.",
        },
      ],
      children: [
        {
          id: "why-same-size-bundle",
          question: "모든 묶음에 줄이 꼭 똑같이 r!개씩 들어 있어요?",
          answer: [
            {
              type: "text",
              md: "네. 어떤 묶음이든 서로 다른 $r$개로 되어 있으니, 늘어놓는 방법은 늘 $r!$가지예요. '순서 지우기'를 켜면 모든 묶음의 줄 수가 똑같은 것을 볼 수 있어요. 크기가 같은 묶음으로 나누었으니 나눗셈으로 묶음의 수를 셀 수 있어요.",
            },
          ],
          leadsTo: "h1-permutation",
        },
      ],
    },
    {
      id: "why-perm-or-comb",
      question: "순열인지 조합인지 헷갈려요. 어떻게 구별해요?",
      answer: [
        {
          type: "text",
          md: "뽑은 것 두 개의 **자리를 바꿔 보세요**. '대표 지민, 서준'과 '대표 서준, 지민'은 같은 결과라서 조합이에요. '회장 지민, 부회장 서준'과 '회장 서준, 부회장 지민'은 다른 결과라서 순열이에요.",
        },
      ],
      children: [
        {
          id: "why-roles",
          question: "자리를 바꿔도 같은지 다른지 어떻게 알아요?",
          answer: [
            {
              type: "text",
              md: "뽑힌 것들에게 **역할이나 자리 이름**(회장, 1등, 첫째)이 붙는지 보세요. 이름이 붙으면 칸이 구별되니 순열(자리 채우기 칸), 그냥 '뽑힌 사람들'이면 바구니(조합)예요.",
            },
          ],
          leadsTo: "h1-permutation",
        },
      ],
    },
    {
      id: "why-complement",
      question: "${}_{n}\\mathrm{C}_{r}$과 ${}_{n}\\mathrm{C}_{n-r}$은 왜 같아요?",
      answer: [
        {
          type: "text",
          md: "바구니에 담을 $r$개를 고르면 **남길 $n - r$개도 저절로** 정해지기 때문이에요. 담을 것을 고르는 방법과 남길 것을 고르는 방법이 하나씩 짝지어지니 그 수가 같아요.",
        },
      ],
      children: [
        {
          id: "why-nc0",
          question: "${}_{n}\\mathrm{C}_{0}$은 왜 1이에요?",
          answer: [
            {
              type: "text",
              md: "하나도 담지 않는 방법은 '빈 바구니' 하나뿐이에요. 곧 모두 남기는 방법 1가지라서 ${}_{n}\\mathrm{C}_{n} = 1$과 같아요. 식으로도 $\\dfrac{n!}{0! \\, n!} = 1$이 되도록 $0! = 1$로 약속했어요.",
            },
          ],
          leadsTo: "h1-permutation",
        },
      ],
    },
    {
      id: "why-learn",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "로또처럼 '어떤 번호들이 뽑히느냐'만 중요한 경우를 셀 때 써요. 1부터 45까지에서 6개를 고르는 방법은 ${}_{45}\\mathrm{C}_{6} = 8145060$가지예요. 팀 나누기, 악수 횟수, 메뉴에서 몇 가지 고르기도 모두 조합이에요.",
        },
      ],
      children: [
        {
          id: "why-lotto-hard",
          question: "로또 1등이 왜 그렇게 어려워요?",
          answer: [
            {
              type: "text",
              md: "가능한 묶음이 8145060개이고 그중 딱 하나만 1등이에요. 한 장을 사면 1등일 확률은 $\\dfrac{1}{8145060}$이에요. 매주 한 장씩 산다면 한 번 맞히기까지 평균 15만 년이 넘게 걸리는 셈이에요.",
            },
          ],
          leadsTo: "m2-probability",
        },
      ],
    },
    {
      id: "why-shapes",
      question: "선분이나 삼각형의 개수를 셀 때 왜 조합을 써요?",
      answer: [
        {
          type: "text",
          md: "선분은 **두 점만 정하면** 하나로 정해지고, 선분 AB와 BA는 같은 선분이에요. 점을 고르는 순서가 상관없으니 조합이에요. 삼각형도 세 꼭짓점의 묶음으로 정해져요.",
        },
      ],
      children: [
        {
          id: "why-collinear",
          question: "세 점이 한 직선 위에 있으면요?",
          answer: [
            {
              type: "text",
              md: "한 직선 위의 세 점을 이으면 삼각형이 아니라 선분이 돼요. 그래서 삼각형의 수를 셀 때는 ${}_{n}\\mathrm{C}_{3}$에서 한 직선 위에 있는 세 점의 묶음을 빼요. 두 점을 지나는 직선은 오직 하나라는 성질과 연결돼요.",
            },
          ],
          leadsTo: "m1-points-lines-angles",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "clean-duty",
      title: "청소 당번",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "6명 중에서 청소 당번 2명을 뽑는 방법은 몇 가지일까요?",
        answer: 15,
        unit: "가지",
        hints: ["당번 두 명은 자리를 바꿔도 같아요. 순서 있게 뽑는 수를 먼저 구해요."],
        explain: "${}_{6}\\mathrm{C}_{2} = \\dfrac{6 \\times 5}{2 \\times 1} = 15$가지예요. 순서 있게 뽑으면 30가지인데, 한 묶음이 2번씩 세어졌어요.",
      },
    },
    {
      id: "value-7c3",
      title: "아이스크림 세 가지 맛",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "아이스크림 7가지 맛 중에서 3가지 맛을 골라 한 컵에 담아요. 컵에는 담은 순서가 없어요. 고르는 방법의 수 ${}_{7}\\mathrm{C}_{3}$을 구해 보세요.",
        answer: 35,
        unit: "가지",
        hints: ["먼저 순서 있게 고르는 수 $7 \\times 6 \\times 5$를 구해요.", "한 컵(묶음) 안에서 세 맛의 순서는 $3! = 6$가지예요. 그만큼 나눠요."],
        explain: "순서 있게 고르면 $7 \\times 6 \\times 5 = 210$가지인데, 같은 세 맛이 $3! = 6$번씩 세어졌어요. 그래서 ${}_{7}\\mathrm{C}_{3} = \\dfrac{210}{6} = 35$가지예요.",
      },
    },
    {
      id: "triangle-hunt",
      title: "삼각형 사냥",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "원 위의 다섯 점 중 세 점을 이어 만들 수 있는 삼각형을 **모두** 찾아보세요.",
        widget: "CombinationBundleSorter",
        params: { items: ["A", "B", "C", "D", "E"], r: 3, nControl: false, rControl: false, ordered: false, shape: true },
        goal: (s) => {
          const b = bundle(s);
          return !!b && b.n === 5 && b.r === 3 && b.foundCount === 10;
        },
        hints: ["A가 들어간 삼각형부터 빠짐없이 찾아요. A와 함께 고를 두 점은 B, C, D, E 중 2개예요.", "A가 들어가지 않는 삼각형은 B, C, D, E 중 3개를 고른 것이에요."],
        explain: "A가 들어간 삼각형은 나머지 4점 중 2개를 고르는 ${}_{4}\\mathrm{C}_{2} = 6$개, A가 없는 삼각형은 ${}_{4}\\mathrm{C}_{3} = 4$개예요. 모두 $6 + 4 = 10 = {}_{5}\\mathrm{C}_{3}$개예요.",
      },
    },
    {
      id: "at-least-one-girl",
      title: "적어도 한 명",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "남학생 4명, 여학생 3명 중에서 3명을 뽑을 때, **여학생이 적어도 한 명** 뽑히는 방법은 몇 가지일까요?",
        answer: 31,
        unit: "가지",
        hints: ["'적어도 한 명'의 반대는 '여학생이 한 명도 없음', 곧 남학생만 3명이에요.", "전체 ${}_{7}\\mathrm{C}_{3}$에서 반대 경우를 빼요."],
        explain: "전체는 ${}_{7}\\mathrm{C}_{3} = 35$가지, 남학생만 3명을 뽑는 경우는 ${}_{4}\\mathrm{C}_{3} = 4$가지예요. 그래서 $35 - 4 = 31$가지예요.",
      },
    },
    {
      id: "decagon-diagonals",
      title: "십각형의 대각선",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "십각형의 대각선은 모두 몇 개일까요?",
        answer: 35,
        unit: "개",
        hints: ["꼭짓점 10개 중 두 개를 이으면 변 또는 대각선이 돼요.", "두 꼭짓점을 잇는 선분의 수에서 변의 수를 빼요."],
        explain: "꼭짓점 10개 중 2개를 고르는 방법은 ${}_{10}\\mathrm{C}_{2} = 45$가지예요. 그중 10개는 변이니 대각선은 $45 - 10 = 35$개예요.",
      },
    },
    {
      id: "solve-nc2",
      title: "몇 명이었을까?",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "모임에 온 사람들이 서로 한 번씩 빠짐없이 악수를 했더니 악수가 모두 28번이었어요. 모임에 온 사람은 몇 명일까요?",
        answer: 8,
        unit: "명",
        hints: ["악수 한 번은 두 사람의 묶음이에요. 사람이 $n$명이면 악수는 ${}_{n}\\mathrm{C}_{2}$번이에요.", "$\\dfrac{n(n-1)}{2} = 28$, 곧 $n(n-1) = 56$이 되는 자연수 $n$을 찾아요."],
        explain: "${}_{n}\\mathrm{C}_{2} = \\dfrac{n(n-1)}{2} = 28$이니 $n(n-1) = 56$이에요. 연속한 두 자연수의 곱이 56인 것은 $8 \\times 7$이라서 $n = 8$명이에요.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [{ who: "harin", mood: "surprised", pose: "point" }, { who: "junho", mood: "happy" }],
      lines: [
        { who: "harin", text: "대표는 순서가 없으니까 두 줄이 한 묶음이었어!" },
        { who: "junho", text: "그럼 $12 \\div 2 = 6$가지!" },
      ],
    },
    {
      scene: "classroom",
      actors: [{ who: "minseo", mood: "proud" }, { who: "harin", mood: "happy" }],
      lines: [{ who: "minseo", text: "순서 있게 센 다음, 한 묶음 안의 순서의 수로 나누면 돼." }],
    },
  ],
  summary: {
    picture: { anim: "H1CombBundleSort" },
    tex: "{}_{n}\\mathrm{C}_{r} = \\dfrac{{}_{n}\\mathrm{P}_{r}}{r!} = \\dfrac{n!}{r!\\,(n-r)!}",
    line: "순서 있게 늘어놓은 줄의 수를 한 묶음 안의 순서의 수 $r!$로 나누면 묶음의 수예요.",
  },
};

export default lesson;
