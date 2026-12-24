/**
 * 합의 법칙과 곱의 법칙 — 고1 공통수학1 경우의 수의 첫 개념.
 * 그림 비유(레슨 내내 같다): "또는(하나만)" = 두 무리를 한 줄로 이어 붙이기 → 길이가 더해진다,
 * "그리고(하나씩)" = 두 무리를 가로·세로로 펼친 표 → 칸 수가 곱해진다. 첫째 무리는 분홍, 둘째 파랑, 셋째 초록.
 * 단계: 또는(합) → 그리고(곱) → 셋 이상과 수형도 → 약수·전개 속의 곱 → 더하기와 곱하기를 함께.
 * 위젯: SumProductMenuBoard(새로 만듦), CaseTreeBuilder(중2 위젯 재사용)
 */
import type { Lesson } from "@/content/types";
import type { SumProductMenuState } from "@/widgets/SumProductMenuBoard";

const board = (s: unknown): SumProductMenuState | null =>
  s && typeof s === "object" && "mode" in s && "counts" in s && "total" in s && "picked" in s ? (s as SumProductMenuState) : null;

const KIMBAP = { name: "김밥", items: ["참치", "치즈", "야채", "소고기", "멸치", "새우"] };
const RAMEN = { name: "라면", items: ["매운", "순한", "짜장", "해물", "카레", "떡"] };

const lesson: Lesson = {
  conceptId: "h1-sum-product-rule",

  hook: {
    title: "분식집 차림표의 두 가지 질문",
    comic: [
      {
        scene: "shop",
        narration: "분식집에서",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "harin", mood: "neutral" }],
        prop: { item: "paper", label: "김밥 4가지 · 라면 3가지" },
        lines: [{ who: "doyun", text: "김밥 4가지, 라면 3가지! 하나만 시키면 7가지 중 하나야." }],
      },
      {
        scene: "shop",
        actors: [{ who: "junho", mood: "proud", pose: "cheer" }, { who: "harin", mood: "thinking", pose: "think" }],
        lines: [
          { who: "junho", text: "하나씩 같이 시켜도\n4랑 3이니까 $4 + 3 = 7$가지!" },
          { who: "harin", text: "참치김밥을 골라도 라면은 또 골라야 하잖아?" },
        ],
      },
      {
        scene: "shop",
        actors: [{ who: "junho", mood: "thinking" }, { who: "pago", mood: "neutral", pose: "peek" }],
        lines: [{ who: "pago", text: "'하나만'일 때와 '하나씩'일 때, 정말 똑같이 7가지일까요?" }],
      },
    ],
    md: "아래 판에서 '고르는 방식'을 바꿔 가며 칸이 어떻게 늘어서는지 보세요. 분홍은 김밥, 파랑은 라면이에요.",
    widget: {
      widget: "SumProductMenuBoard",
      params: { groups: [KIMBAP, RAMEN], counts: [4, 3], mode: "or", editable: false },
    },
  },

  steps: [
    {
      id: "or-line",
      title: "'또는'이면 한 줄로 이어 붙여요",
      blocks: [
        {
          type: "widget",
          widget: "SumProductMenuBoard",
          params: { groups: [KIMBAP, RAMEN], counts: [4, 3], mode: "or", modeChoice: false },
          caption: "분홍 칸과 파랑 칸이 한 줄로 이어져 있어요. 가짓수를 바꾸면 줄이 어떻게 길어지나요?",
        },
        {
          type: "text",
          md: `하나만 고를 때는 분홍 칸 중 하나이거나, 파랑 칸 중 하나예요. 두 무리를 **한 줄로 이어 붙이면** 칸의 수는 분홍 4칸에 파랑 3칸을 더한 $4 + 3 = 7$칸이에요.

김밥을 고르면서 동시에 라면을 고를 수는 없어요. 그래서 같은 칸이 두 번 세어질 일이 없어요.`,
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "책꽂이에 동화책 6권과 만화책 5권이 있어요. 이 중에서 **한 권만** 고르는 방법은 몇 가지일까요?",
            answer: 11,
            unit: "가지",
            hints: ["동화책 6칸과 만화책 5칸을 한 줄로 이어 붙인다고 생각해 보세요."],
            explain: "동화책을 고르는 6가지와 만화책을 고르는 5가지는 동시에 일어나지 않아요. 한 줄로 이어 붙이면 $6 + 5 = 11$가지예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "합의 법칙",
          md: "두 사건 A, B가 **동시에 일어나지 않을 때**, A가 일어나는 경우의 수가 $m$, B가 일어나는 경우의 수가 $n$이면 A **또는** B가 일어나는 경우의 수는 $m + n$이에요.\n(사건, 곧 '김밥을 고른다'처럼 일어나는 일이에요. 그림으로는 분홍 $m$칸과 파랑 $n$칸을 한 줄로 이어 붙인 길이예요.)",
        },
        {
          type: "callout",
          tone: "warn",
          md: "겹치는 칸이 있으면 그냥 더하면 안 돼요. 1부터 10까지 카드에서 '2의 배수 또는 3의 배수'는 $5 + 3 = 8$이 아니에요. **6**이 양쪽에 다 들어 있어 두 번 세었어요. 실제로는 2, 3, 4, 6, 8, 9, 10의 7가지예요.",
        },
      ],
    },
    {
      id: "and-table",
      title: "'그리고'면 표로 펼쳐요",
      blocks: [
        {
          type: "widget",
          widget: "SumProductMenuBoard",
          params: { groups: [KIMBAP, RAMEN], counts: [4, 3], mode: "and", modeChoice: false },
          caption: "왼쪽 분홍 줄은 김밥, 위쪽 파랑 칸은 라면이에요. 칸 하나를 눌러 보세요. 어떤 짝인가요?",
        },
        {
          type: "anim",
          anim: "H1MenuLineToTable",
          caption: "하나만 고를 때와 하나씩 짝지을 때, 칸이 어떻게 늘어서는지 지켜보세요.",
        },
        {
          type: "check",
          key: "and-table.2",
          question: {
            kind: "numeric",
            prompt: "필통이 3종류, 연필이 6종류 있어요. 필통 하나 **그리고** 연필 하나를 고르는 방법은 몇 가지일까요?",
            answer: 18,
            unit: "가지",
            hints: ["필통 3줄, 줄마다 연필 6칸인 표를 떠올려 보세요."],
            explain: "필통 하나를 고를 때마다 연필을 6가지로 고를 수 있어요. 표의 칸은 $3 \\times 6 = 18$개예요.",
          },
        },
        {
          type: "text",
          md: `분식집 표로 돌아가 볼게요. 김밥 하나 **그리고** 라면 하나를 고르면 '김밥과 라면의 짝'이 생겨요. 짝을 빠짐없이 늘어놓으면 **표**가 돼요. 분홍 줄이 4줄, 줄마다 파랑 칸이 3칸씩이에요.

그래서 칸의 수는 $4 \\times 3 = 12$예요. 초등학교에서 배운 것처럼, 직사각형으로 늘어선 칸의 수는 (줄 수) × (한 줄의 칸 수)예요.`,
        },
        {
          type: "callout",
          tone: "idea",
          title: "곱의 법칙",
          md: "사건 A가 일어나는 경우의 수가 $m$이고, 그 **각각에 대하여** 사건 B가 일어나는 경우의 수가 $n$이면, 두 사건 A, B가 잇달아 일어나는 경우의 수는 $m \\times n$이에요. 동전과 주사위를 함께 던지는 것처럼 동시에 정해지는 것도 같아요.\n그림으로는 분홍 $m$줄 × 파랑 $n$칸인 표의 칸 수예요.",
        },
      ],
    },
    {
      id: "three-and-tree",
      title: "셋을 고르면 표가 여러 장, 그리고 수형도",
      blocks: [
        {
          type: "widget",
          widget: "SumProductMenuBoard",
          params: {
            groups: [
              { name: "빵", items: ["식빵", "호밀", "모닝"] },
              { name: "속", items: ["햄", "달걀"] },
              { name: "소스", items: ["머스터드", "마요"] },
            ],
            mode: "and",
            modeChoice: false,
          },
          caption: "샌드위치를 만들어요. 소스(초록) 하나마다 빵 × 속 표가 한 장씩 생겨요. 표는 몇 장이고, 한 장에 몇 칸인가요?",
        },
        {
          type: "text",
          md: "빵 3가지 × 속 2가지인 표가 소스 가짓수만큼 **2장** 있어요. 칸은 모두 $3 \\times 2 \\times 2 = 12$개예요. 같은 일을 나뭇가지 그림(**수형도**)으로 그리면 가지가 단계마다 똑같이 갈라져요.",
        },
        {
          type: "widget",
          widget: "CaseTreeBuilder",
          params: {
            stages: [
              { name: "빵", options: ["식빵", "호밀", "모닝"] },
              { name: "속", options: ["햄", "달걀"] },
              { name: "소스", options: ["머스터드", "마요"] },
            ],
            depth: 1,
          },
          caption: "'펼친 단계'를 하나씩 늘려 보세요. 가지 끝이 3개 → 6개 → 12개로 몇 배씩 늘어나나요?",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "동전 2개와 주사위 1개를 함께 던질 때 일어나는 모든 경우의 수를 구해 보세요.",
            answer: 24,
            unit: "가지",
            hints: ["동전 하나는 2가지, 주사위 하나는 6가지예요. 세 가지가 동시에 정해져요."],
            explain: "첫째 동전 2가지, 둘째 동전 2가지, 주사위 6가지가 모두 동시에 정해지므로 $2 \\times 2 \\times 6 = 24$가지예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "곱의 법칙은 셋 이상에서도 그대로예요. 단계마다 가짓수가 $m$, $n$, $l$이면 모두 $m \\times n \\times l$가지예요. 수형도에서는 가지 끝의 수, 표에서는 (표 한 장의 칸 수) × (표의 장수)예요.",
        },
      ],
    },
    {
      id: "hidden-product",
      title: "곱의 법칙이 숨어 있는 곳: 약수와 전개",
      blocks: [
        {
          type: "widget",
          widget: "SumProductMenuBoard",
          params: {
            groups: [
              { name: "2의 거듭제곱", items: ["1", "2", "4", "8"] },
              { name: "3의 거듭제곱", items: ["1", "3", "9"] },
            ],
            mode: "and",
            modeChoice: false,
            editable: false,
            cell: "product",
          },
          caption: "칸마다 분홍 수 × 파랑 수가 적혀 있어요. 이 12개의 수는 모두 72의 약수예요. 빠진 약수가 있나요?",
        },
        {
          type: "text",
          md: `$72 = 2^3 \\times 3^2$이에요(소인수분해). 72의 약수는 **2를 몇 번 곱할지**(0번, 1번, 2번, 3번: 4가지) 그리고 **3을 몇 번 곱할지**(0번, 1번, 2번: 3가지)를 하나씩 골라 곱한 수예요.

그래서 약수의 개수는 $(3 + 1) \\times (2 + 1) = 12$개예요. '+1'은 하나도 곱하지 않는 경우(곧 1)를 세기 때문이에요.`,
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "$108 = 2^2 \\times 3^3$이에요. 표의 칸에 **108의 약수가 빠짐없이** 나오도록 분홍과 파랑의 가짓수를 맞춰 보세요.",
            widget: "SumProductMenuBoard",
            params: {
              groups: [
                { name: "2의 거듭제곱", items: ["1", "2", "4", "8", "16"] },
                { name: "3의 거듭제곱", items: ["1", "3", "9", "27"] },
              ],
              counts: [2, 2],
              mode: "and",
              modeChoice: false,
              cell: "product",
            },
            goal: (s) => {
              const b = board(s);
              return !!b && b.mode === "and" && b.counts.length === 2 && b.counts[0] === 3 && b.counts[1] === 4;
            },
            hints: ["2는 0번부터 몇 번까지 곱할 수 있나요? 1, 2, 4까지예요.", "3은 0번부터 3번까지 곱할 수 있어요. 분홍과 파랑에 각각 몇 가지가 있어야 할까요?"],
            explain: "108의 약수는 분홍 1, 2, 4 중 하나(2를 0번·1번·2번 곱한 수, 3가지)와 파랑 1, 3, 9, 27 중 하나(3을 0번~3번 곱한 수, 4가지)를 골라 곱한 수예요. 그래서 $3 \\times 4 = 12$개예요. 8을 넣으면 $8 \\times 1 = 8$처럼 108의 약수가 아닌 수가 생기고, 27을 빼면 27, 54, 108이 빠져요.",
          },
        },
        {
          type: "widget",
          widget: "SumProductMenuBoard",
          params: {
            groups: [
              { name: "앞 괄호", items: ["a", "b"] },
              { name: "뒤 괄호", items: ["x", "y", "z"] },
            ],
            mode: "and",
            modeChoice: false,
            editable: false,
            cell: "concat",
          },
          caption: "$(a+b)(x+y+z)$를 전개하면 앞 괄호에서 하나, 뒤 괄호에서 하나를 골라 곱한 항이 생겨요. 항은 몇 개인가요?",
        },
        {
          type: "callout",
          tone: "idea",
          md: "'하나씩 골라 짝짓기'가 보이면 곱의 법칙이에요. 약수의 개수는 (지수 + 1)끼리의 곱, $(a+b)(x+y+z)$의 전개식은 $2 \\times 3 = 6$개의 항이에요(같은 문자가 없어서 묶이는 항이 없을 때).",
        },
      ],
    },
    {
      id: "mix",
      title: "더하기와 곱하기를 함께",
      blocks: [
        {
          type: "widget",
          widget: "SumProductMenuBoard",
          params: {
            groups: [
              { name: "집→학교", items: ["가", "나", "다"] },
              { name: "학교→도서관", items: ["1", "2"] },
            ],
            mode: "and",
            modeChoice: false,
            editable: false,
            cell: "concat",
          },
          caption: "집에서 학교까지 길이 가·나·다 3가지, 학교에서 도서관까지 길이 1·2의 2가지예요. 학교를 거쳐 도서관에 가는 길을 모두 펼쳤어요.",
        },
        {
          type: "text",
          md: "학교를 거쳐 가려면 앞길 **그리고** 뒷길을 골라야 해요. 그래서 표로 펼쳐 $3 \\times 2 = 6$가지예요. 그런데 집에서 도서관으로 **바로 가는 지름길**이 하나 더 있다면요?",
        },
        {
          type: "widget",
          widget: "SumProductMenuBoard",
          params: {
            groups: [
              { name: "학교를 거쳐", items: ["가1", "가2", "나1", "나2", "다1", "다2"] },
              { name: "바로", items: ["지름길"] },
            ],
            mode: "or",
            modeChoice: false,
            editable: false,
          },
          caption: "학교를 거쳐 가는 6가지(분홍)와 바로 가는 1가지(파랑)는 동시에 일어나지 않아요. 그래서 한 줄로 이어 붙이면 $6 + 1 = 7$가지예요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "집에서 서점까지 길이 2가지, 서점에서 공원까지 길이 4가지 있어요. 또 집에서 서점을 거치지 않고 공원으로 바로 가는 길이 3가지 있어요. 집에서 공원까지 가는 방법은 모두 몇 가지일까요? (같은 곳을 두 번 지나지 않아요.)",
            answer: 11,
            unit: "가지",
            hints: ["서점을 거쳐 가는 방법(그리고)과 바로 가는 방법(또는)으로 나눠요.", "서점을 거쳐 가는 방법은 표로 펼치면 2줄 × 4칸이에요."],
            explain: "서점을 거쳐 가는 방법은 $2 \\times 4 = 8$가지, 바로 가는 방법은 3가지예요. 두 경우는 동시에 일어나지 않으니 $8 + 3 = 11$가지예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "먼저 '동시에 일어나지 않는 경우'로 **나누고**(더하기), 나눈 경우마다 '잇달아 고르는 것'을 **곱해요**. 문장에서 '또는/이거나'는 이어 붙이기, '그리고/잇달아/동시에'는 표로 펼치기를 떠올리면 돼요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-add-vs-multiply",
      question: "왜 '또는'은 더하고 '그리고'는 곱해요?",
      answer: [
        {
          type: "text",
          md: "'또는'은 두 무리 중 **어느 한 무리에서 하나**를 고르는 거라서, 두 무리를 한 줄로 이어 붙인 칸 중 하나를 고르는 것과 같아요. 줄의 길이는 더해져요.\n'그리고'는 **두 무리에서 하나씩** 골라 짝을 만드는 거라서, 짝을 다 늘어놓으면 직사각형 표가 돼요. 표의 칸 수는 곱해져요.",
        },
      ],
      children: [
        {
          id: "why-rectangle-multiply",
          question: "직사각형 표의 칸 수가 왜 곱셈이에요?",
          answer: [
            {
              type: "text",
              md: "줄마다 칸이 똑같이 3개씩 있으니, 4줄이면 $3 + 3 + 3 + 3$이에요. 같은 수를 여러 번 더하는 것을 짧게 쓴 것이 곱셈 $4 \\times 3$이에요. '각각에 대하여 같은 수'라는 말이 바로 '줄마다 칸 수가 같다'는 뜻이에요.",
            },
          ],
          leadsTo: "m2-counting",
        },
      ],
    },
    {
      id: "why-not-overlap",
      question: "합의 법칙에 왜 '동시에 일어나지 않을 때'라는 조건이 붙어요?",
      answer: [
        {
          type: "text",
          md: "겹치는 경우가 있으면 한 줄로 이어 붙일 때 **같은 칸이 두 번** 들어가기 때문이에요. 1부터 10까지에서 '2의 배수 또는 3의 배수'를 세면 6이 두 무리에 다 있어요. 그냥 더하면 6을 두 번 세게 돼요.",
        },
      ],
      children: [
        {
          id: "why-overlap-subtract",
          question: "그럼 겹칠 때는 어떻게 세요?",
          answer: [
            {
              type: "text",
              md: "더한 다음 **두 번 센 만큼 한 번 빼요**. $5 + 3 - 1 = 7$이에요. 겹치는 수는 2의 배수이면서 3의 배수인 수, 곧 2와 3의 공배수(6의 배수)예요.",
            },
          ],
          leadsTo: "e6-divisors-multiples",
        },
      ],
    },
    {
      id: "why-each",
      question: "곱의 법칙에서 '각각에 대하여'는 왜 꼭 있어야 해요?",
      answer: [
        {
          type: "text",
          md: "앞에서 무엇을 골랐든 뒤의 가짓수가 **똑같아야** 표가 반듯한 직사각형이 되기 때문이에요. 가짓수가 줄마다 다르면 표가 들쭉날쭉해져서 곱셈 한 번으로 셀 수 없어요.",
        },
      ],
      children: [
        {
          id: "why-each-uneven",
          question: "줄마다 가짓수가 다르면 어떻게 세요?",
          answer: [
            {
              type: "text",
              md: "줄별로 나눠서 **더해요**. 예를 들어 서로 다른 주사위 A, B를 던져 A의 눈이 B의 눈보다 큰 경우는, A가 2이면 1가지, 3이면 2가지, …, 6이면 5가지예요. 그래서 $1 + 2 + 3 + 4 + 5 = 15$가지예요. 나눈 경우끼리는 동시에 일어나지 않으니 합의 법칙이에요.",
            },
          ],
          leadsTo: "m2-counting",
        },
      ],
    },
    {
      id: "why-learn",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "비밀번호가 얼마나 안전한지 따질 때 써요. 숫자 4자리 비밀번호는 자리마다 0~9의 10가지이니 $10 \\times 10 \\times 10 \\times 10 = 10000$가지예요. 또 곧 배울 순열과 조합의 공식도 모두 곱의 법칙에서 나와요.",
        },
      ],
      children: [
        {
          id: "why-longer-password",
          question: "비밀번호가 한 자리 길어지면 왜 그렇게 많이 안전해져요?",
          answer: [
            {
              type: "text",
              md: "한 자리가 늘면 표가 10장으로 늘어나는 것과 같아서 경우의 수가 **10배**가 돼요. 4자리는 $10^4$, 6자리는 $10^6 = 1000000$가지예요. 같은 수를 거듭 곱한 것을 거듭제곱으로 짧게 써요.",
            },
          ],
          leadsTo: "m2-exponent-laws",
        },
      ],
    },
    {
      id: "why-divisor-plus-one",
      question: "약수의 개수를 셀 때 왜 지수에 1을 더해서 곱해요?",
      answer: [
        {
          type: "text",
          md: "$72 = 2^3 \\times 3^2$의 약수는 2를 0번·1번·2번·3번 곱하는 4가지 중 하나, 3을 0번·1번·2번 곱하는 3가지 중 하나를 골라 곱한 수예요. 지수가 3이면 고를 수 있는 것은 0부터 3까지 **4가지**라서 1을 더해요.",
        },
      ],
      children: [
        {
          id: "why-zero-times",
          question: "'0번 곱한다'는 게 무슨 뜻이에요?",
          answer: [
            {
              type: "text",
              md: "그 소인수를 **하나도 쓰지 않는다**는 뜻이에요. 표의 맨 윗줄과 맨 왼쪽 칸이 1인 것이 그 경우예요. 예를 들어 9는 2를 0번, 3을 2번 쓴 약수예요. 약수를 찾으려면 먼저 소인수분해를 해야 해요.",
            },
          ],
          leadsTo: "m1-prime-factorization",
        },
      ],
    },
  ],

  challenges: [
    {
      id: "bread-or-drink",
      title: "빵 또는 음료",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "매점에 빵이 5종류, 음료가 3종류 있어요. 빵이나 음료 중 **한 가지만** 사는 방법은 몇 가지일까요?",
        answer: 8,
        unit: "가지",
        hints: ["빵 5칸과 음료 3칸을 한 줄로 이어 붙여 보세요."],
        explain: "빵을 사는 5가지와 음료를 사는 3가지는 동시에 일어나지 않으니 $5 + 3 = 8$가지예요.",
      },
    },
    {
      id: "hat-and-shoes",
      title: "모자와 운동화",
      level: 1,
      question: {
        kind: "numeric",
        // 도입·마무리의 4가지와 3가지(12가지)와 다른 수
        prompt: "모자가 4개, 운동화가 5켤레 있어요. 모자 하나 **그리고** 운동화 한 켤레를 골라 신고 쓰는 방법은 몇 가지일까요?",
        answer: 20,
        unit: "가지",
        hints: ["모자 4줄, 줄마다 운동화 5칸인 표를 떠올려 보세요."],
        explain: "모자 하나마다 운동화를 5가지로 고를 수 있으니 $4 \\times 5 = 20$가지예요.",
      },
    },
    {
      id: "seven-and-twelve",
      title: "8가지와 15가지",
      level: 2,
      question: {
        kind: "puzzle",
        // 도입·마무리의 4가지와 3가지(7가지·12가지)와 다른 수
        prompt: "김밥과 라면의 가짓수를 정해서, **하나만** 고르는 방법은 8가지, 김밥 하나 **그리고** 라면 하나를 고르는 방법은 15가지가 되게 해 보세요. 고르는 방식을 바꿔 가며 두 수를 모두 확인해요.",
        widget: "SumProductMenuBoard",
        params: { groups: [KIMBAP, RAMEN], counts: [2, 2], mode: "or" },
        goal: (s) => {
          const b = board(s);
          if (!b || b.counts.length !== 2) return false;
          const [m, n] = b.counts;
          return m + n === 8 && m * n === 15;
        },
        hints: ["더해서 8, 곱해서 15가 되는 두 수를 찾아요.", "곱해서 15인 짝: 1과 15, 3과 5. 이 중 더해서 8인 것은?"],
        explain: "김밥 3가지, 라면 5가지(또는 그 반대)예요. 하나만 고르면 $3 + 5 = 8$가지, 하나씩 고르면 $3 \\times 5 = 15$가지예요. 같은 두 수라도 '또는'이면 한 줄, '그리고'면 표가 돼서 답이 달라요.",
      },
    },
    {
      id: "dice-sum-multiple-3",
      title: "합이 3의 배수",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "서로 다른 주사위 두 개를 던질 때, 두 눈의 수의 **합이 3의 배수**가 되는 경우의 수를 구해 보세요.",
        answer: 12,
        unit: "가지",
        hints: ["합이 될 수 있는 3의 배수는 3, 6, 9, 12예요. 각각 따로 세어요.", "합이 3, 6, 9, 12인 경우는 동시에 일어나지 않아요."],
        explain: "합이 3: (1, 2), (2, 1)의 2가지. 합이 6: (1, 5), (2, 4), (3, 3), (4, 2), (5, 1)의 5가지. 합이 9: (3, 6), (4, 5), (5, 4), (6, 3)의 4가지. 합이 12: (6, 6)의 1가지. 합의 법칙으로 $2 + 5 + 4 + 1 = 12$가지예요.",
      },
    },
    {
      id: "divisors-360",
      title: "360의 약수",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "360의 양의 약수는 모두 몇 개일까요?",
        answer: 24,
        unit: "개",
        hints: ["먼저 360을 소인수분해해 보세요.", "$360 = 2^3 \\times 3^2 \\times 5$예요. 소인수마다 몇 번 곱할지를 고르는 가짓수를 세어 봐요."],
        explain: "$360 = 2^3 \\times 3^2 \\times 5$예요. 약수는 2를 0~3번(4가지), 3을 0~2번(3가지), 5를 0~1번(2가지) 골라 곱한 수예요. 곱의 법칙으로 $4 \\times 3 \\times 2 = 24$개예요. 표로 그리면 4 × 3 칸짜리 표가 2장이에요.",
      },
    },
    {
      id: "coins-pay",
      title: "동전으로 값 치르기",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "100원짜리 동전 3개, 500원짜리 동전 2개, 1000원짜리 지폐 1장이 있어요. 이 돈의 일부 또는 전부를 써서 **값을 치르는 방법**은 몇 가지일까요? (0원을 내는 것은 빼요. 같은 종류의 돈은 서로 구별하지 않아요.)",
        answer: 23,
        unit: "가지",
        hints: ["100원짜리를 몇 개 낼지는 0개, 1개, 2개, 3개의 4가지예요.", "세 종류 모두 0개를 고르면 0원이에요. 그 경우를 빼야 해요."],
        explain: "100원짜리는 0~3개(4가지), 500원짜리는 0~2개(3가지), 1000원짜리는 0~1장(2가지)을 낼 수 있어요. 곱의 법칙으로 $4 \\times 3 \\times 2 = 24$가지이고, 모두 0개인 1가지(0원)를 빼면 $24 - 1 = 23$가지예요. (내는 **금액**의 수는 500원 2개와 1000원 1장이 같은 금액이라 이보다 적어요.)",
      },
    },
  ],

  outro: [
    {
      scene: "shop",
      actors: [{ who: "junho", mood: "surprised", pose: "point" }, { who: "harin", mood: "happy" }],
      lines: [
        { who: "junho", text: "김밥마다 라면이 3가지씩이네. 그러면 $4 \\times 3$가지야!" },
        { who: "harin", text: "하나만 시킬 때는 그대로 7가지고." },
      ],
    },
    {
      scene: "shop",
      actors: [{ who: "harin", mood: "proud", pose: "point" }, { who: "pago", mood: "happy" }],
      lines: [{ who: "harin", text: "'또는'은 이어서 더하고, '그리고'는 표로 펼쳐 곱하는구나." }],
    },
  ],
  summary: {
    picture: { anim: "H1MenuLineToTable" },
    tex: "\\begin{gathered} \\text{또는: } m + n \\\\ \\text{그리고: } m \\times n \\end{gathered}",
    line: "겹치지 않는 '또는'은 이어 붙여 더하고, 하나씩 짝짓는 '그리고'는 표로 펼쳐 곱해요.",
  },
};

export default lesson;
