/**
 * 유리수와 순환소수(중2).
 * RepeatingDecimalDivider로 분수를 한 자리씩 나누며 '나머지가 되풀이되면 몫도 되풀이된다'를 보고,
 * DenominatorPowerOfTenMaker로 분모를 10의 거듭제곱으로 만들 수 있는 조건(소인수가 2, 5뿐)을 찾는다.
 */
import type { Lesson } from "@/content/types";
import type { RepeatingDecimalDividerState } from "@/widgets/RepeatingDecimalDivider";
import type { DenominatorPowerOfTenMakerState } from "@/widgets/DenominatorPowerOfTenMaker";

const divider = (s: unknown): RepeatingDecimalDividerState | null =>
  s && typeof s === "object" && "repeating" in s && "period" in s ? (s as RepeatingDecimalDividerState) : null;
const maker = (s: unknown): DenominatorPowerOfTenMakerState | null =>
  s && typeof s === "object" && "isPowerOfTen" in s && "den" in s ? (s as DenominatorPowerOfTenMakerState) : null;

const lesson: Lesson = {
  conceptId: "m2-repeating-decimal",

  hook: {
    title: "끝나지 않는 나눗셈",
    comic: [
      {
        scene: "classroom",
        actors: [{ who: "harin", mood: "neutral" }, { who: "doyun", mood: "happy", pose: "point" }],
        prop: { item: "calculator", label: "$1 \\div 4 = 0.25$" },
        lines: [
          { who: "doyun", text: "나눗셈은 해 보면 몇 자리 안 가서 딱\u00a0끝나." },
          { who: "harin", text: "그럼 1을 7로 나눠도?" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "doyun", mood: "proud" }, { who: "minseo", mood: "neutral" }],
        prop: { item: "calculator", label: "$0.1428571$" },
        lines: [{ who: "doyun", text: "아직 안 끝났네. 자릿수를 늘리면 금방 끝날\u00a0거야!" }],
      },
      {
        scene: "classroom",
        narration: "자릿수를 더 늘려 봤더니",
        actors: [{ who: "doyun", mood: "surprised" }, { who: "minseo", mood: "thinking", pose: "think" }],
        prop: { item: "paper", label: "$0.142857142857\\cdots$" },
        lines: [
          { who: "doyun", text: "어? 늘려도 늘려도 안\u00a0끝나!" },
          { who: "minseo", text: "그런데 142857이 또 나왔어." },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "harin", mood: "thinking", pose: "think" }, { who: "pago", mood: "neutral", pose: "point" }],
        lines: [
          { who: "harin", text: "계속 나누면 언젠가 끝나기는 할까?" },
          { who: "pago", text: "나눌 때마다 남는 **나머지**를 지켜볼까요?" },
        ],
      },
    ],
    md: "아래 기계로 $1 \\div 7$을 한 자리씩 직접 나눠 보세요. 몫의 숫자보다 **나머지**를 눈여겨보세요.",
    widget: { widget: "RepeatingDecimalDivider", params: { num: 1, den: 7 } },
  },

  steps: [
    {
      id: "finite-infinite",
      title: "끝나는 소수, 끝나지 않는 소수",
      blocks: [
        {
          type: "text",
          md: "분수 $\\dfrac{3}{8}$은 $3 \\div 8$이에요. 끝까지 나눠 보세요. 그다음 분모를 6으로 바꿔서 또 나눠 보세요. 두 나눗셈은 어떻게 다른가요?",
        },
        {
          type: "widget",
          widget: "RepeatingDecimalDivider",
          params: { num: 3, den: 8 },
          caption: "나머지가 0이 되면 어떻게 되나요? 0이 영영 안 나오는 분모도 있나요?",
        },
        {
          type: "text",
          md: `- 0.375처럼 소수점 아래에 0이 아닌 숫자가 **유한 번** 나타나는 소수를 **유한소수**라고 해요.
- 0.5333…처럼 소수점 아래에 0이 아닌 숫자가 **무한 번** 나타나는 소수를 **무한소수**라고 해요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "다음 분수 가운데 소수로 나타내면 **무한소수**가 되는 것은 어느 것일까요?",
            choices: ["$\\dfrac{1}{4}$", "$\\dfrac{3}{5}$", "$\\dfrac{2}{3}$", "$\\dfrac{7}{8}$"],
            answer: 2,
            hints: ["분자를 분모로 직접 나눠 보세요.", "$2 \\div 3$에서 나머지가 0이 되는 때가 있나요?"],
            explain: "$\\dfrac{1}{4} = 0.25$, $\\dfrac{3}{5} = 0.6$, $\\dfrac{7}{8} = 0.875$는 유한소수예요. $\\dfrac{2}{3} = 0.666\\cdots$은 나머지가 계속 2라서 끝나지 않아요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "나눗셈에서 **나머지가 0**이 되면 유한소수, 나머지가 끝내 0이 되지 않으면 무한소수예요.",
        },
      ],
    },
    {
      id: "repetend",
      title: "되풀이되는 토막, 순환마디",
      blocks: [
        {
          type: "text",
          md: "$\\dfrac{5}{11}$를 나눠 보세요. 몫에 어떤 숫자들이 어떤 순서로 나오나요?",
        },
        {
          type: "widget",
          widget: "RepeatingDecimalDivider",
          params: { num: 5, den: 11, lock: ["num", "den"] },
          caption: "몇 자리마다 같은 숫자가 돌아오나요?",
        },
        {
          type: "text",
          md: `무한소수 가운데 소수점 아래의 어떤 자리에서부터 **일정한 숫자의 배열이 끝없이 되풀이되는** 소수를 **순환소수**라고 해요. 되풀이되는 가장 짧은 한 토막이 **순환마디**예요.

순환소수는 순환마디의 **양 끝 숫자 위에 점**을 찍어 나타내요.`,
        },
        {
          type: "math",
          tex: "0.4545\\cdots = 0.\\dot{4}\\dot{5} \\qquad 0.1666\\cdots = 0.1\\dot{6} \\qquad 1.234234\\cdots = 1.\\dot{2}3\\dot{4}",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$\\dfrac{2}{7} = 0.\\dot{2}8571\\dot{4}$예요. 소수점 아래 **20번째 자리**의 숫자는 무엇일까요?",
            answer: 8,
            hints: ["순환마디는 몇 자리인가요?", "20을 순환마디의 길이로 나눈 나머지를 구해 보세요."],
            explain: "순환마디 285714는 6자리예요. $20 = 6 \\times 3 + 2$이므로 20번째 자리는 순환마디의 2번째 숫자인 8이에요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "$0.3555\\cdots$의 순환마디는 5뿐이에요. 3은 되풀이되지 않으니 $0.\\dot{3}\\dot{5}$가 아니라 $0.3\\dot{5}$예요. 또 $2.132132\\cdots$의 순환마디는 **소수점 아래에서** 찾아요. 213이 아니라 132라서 $2.\\dot{1}3\\dot{2}$예요.",
        },
      ],
    },
    {
      id: "why-repeat",
      title: "나머지가 돌아오면 몫도 돌아와요",
      blocks: [
        {
          type: "text",
          md: "$1 \\div 7$을 순환마디가 보일 때까지 나눠 보세요. 아래쪽 **나머지 칸**에 불이 켜지는 것을 지켜보세요. 불이 켜질 수 있는 칸은 모두 몇 개인가요?",
        },
        {
          type: "widget",
          widget: "RepeatingDecimalDivider",
          params: { num: 1, den: 7, lock: ["num"] },
          caption: "나머지가 처음으로 다시 나오는 것은 몇 번째 자리에서인가요? 분모를 바꿔도 해 보세요.",
        },
        {
          type: "anim",
          anim: "M2RemainderRing",
          caption: "나머지 칸이 다 찬 뒤에 무슨 일이 생기는지 지켜보세요.",
        },
        {
          type: "check",
          key: "why-repeat.3",
          question: {
            kind: "numeric",
            prompt: "어떤 자연수를 13으로 나누는 나눗셈이 나누어떨어지지 않아요. 이 나눗셈을 계속할 때 나올 수 있는 **서로 다른 나머지**는 최대 몇 가지일까요?",
            answer: 12,
            unit: "가지",
            hints: ["13으로 나눈 나머지는 13보다 작아요.", "나누어떨어지지 않으니 0은 나오지 않아요."],
            explain: "13으로 나눈 나머지는 0부터 12까지인데, 0은 나오지 않으니 1부터 12까지 최대 12가지예요. 그래서 순환마디는 12자리를 넘을 수 없어요.",
          },
        },
        {
          type: "text",
          md: `그림의 $1 \\div 7$로 돌아가 볼까요? 7로 나눈 나머지는 0, 1, 2, 3, 4, 5, 6의 **7가지뿐**이에요. 나누어떨어지지 않는다면 0을 뺀 6가지만 나올 수 있어요. 그러니 늦어도 7번째 나머지에서는 **앞에서 나온 나머지가 또 나올 수밖에** 없어요.

같은 나머지가 나오면 그다음 계산(나머지에 0을 붙여 7로 나누기)도 똑같아요. 그래서 몫의 숫자도 똑같이 되풀이돼요.`,
        },
        {
          type: "callout",
          tone: "idea",
          md: "분수를 소수로 나타내면 **유한소수** 아니면 **순환소수**예요. 나머지의 종류가 유한해서, 0이 나오지 않으면 언젠가 같은 나머지가 다시 나오기 때문이에요.",
        },
      ],
    },
    {
      id: "finite-condition",
      title: "어떤 분모가 유한소수를 만들까",
      blocks: [
        {
          type: "text",
          md: `유한소수는 분모가 10, 100, 1000… 인 분수로 고칠 수 있어요. 예를 들어 $0.375 = \\dfrac{375}{1000}$이에요.

거꾸로 생각해 봐요. $\\dfrac{3}{40}$의 분자와 분모에 같은 수를 곱해서 분모를 10의 거듭제곱으로 만들 수 있을까요? 분모를 12나 14로 바꾸면요?`,
        },
        {
          type: "widget",
          widget: "DenominatorPowerOfTenMaker",
          params: { num: 3, den: 40 },
          caption: "2와 5가 짝을 이루면 10이 돼요. 분모를 여러 가지로 바꿔 보세요. 어떤 소인수가 있으면 끝내 안 되나요?",
        },
        {
          type: "math",
          tex: "\\frac{3}{40} = \\frac{3}{2^{3} \\times 5} = \\frac{3 \\times 5^{2}}{2^{3} \\times 5 \\times 5^{2}} = \\frac{75}{10^{3}} = 0.075",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "다음 기약분수 가운데 **유한소수**로 나타낼 수 있는 것은 어느 것일까요?",
            choices: ["$\\dfrac{5}{12}$", "$\\dfrac{7}{30}$", "$\\dfrac{9}{40}$", "$\\dfrac{4}{15}$"],
            answer: 2,
            hints: ["분모를 각각 소인수분해해 보세요.", "$12 = 2^{2} \\times 3$, $30 = 2 \\times 3 \\times 5$, $40 = 2^{3} \\times 5$, $15 = 3 \\times 5$"],
            explain: "$40 = 2^{3} \\times 5$는 소인수가 2와 5뿐이에요. $\\dfrac{9}{40} = \\dfrac{9 \\times 25}{1000} = 0.225$예요. 12, 30, 15에는 소인수 3이 있어서 분모를 10의 거듭제곱으로 만들 수 없어요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "**기약분수**의 분모를 소인수분해했을 때 소인수가 **2나 5뿐**이면 유한소수로 나타낼 수 있어요. 2나 5가 아닌 소인수가 있으면 순환소수가 돼요.",
        },
      ],
    },
    {
      id: "reduce-first",
      title: "먼저 약분부터",
      blocks: [
        {
          type: "text",
          md: "$\\dfrac{21}{60}$의 분모 $60 = 2^{2} \\times 3 \\times 5$에는 소인수 3이 있어요. 그러면 순환소수일까요? 아래에서 확인해 보세요.",
        },
        {
          type: "widget",
          widget: "DenominatorPowerOfTenMaker",
          params: { num: 21, den: 60 },
          caption: "그대로는 안 돼요. ‘약분하기’를 누르면 분모의 3은 어떻게 되나요?",
        },
        {
          type: "math",
          tex: "\\frac{21}{60} = \\frac{7}{20} = \\frac{7 \\times 5}{2^{2} \\times 5 \\times 5} = \\frac{35}{100} = 0.35",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$\\dfrac{a}{2^{2} \\times 3 \\times 5}$를 유한소수로 나타낼 수 있게 하는 **가장 작은 자연수** $a$는 무엇일까요?",
            answer: 3,
            hints: ["분모에서 없어져야 하는 소인수는 무엇인가요?", "분자가 그 소인수의 배수이면 약분돼요."],
            explain: "분모의 3이 약분되어 없어져야 해요. $a$가 3의 배수이면 되고, 가장 작은 것은 3이에요. $\\dfrac{3}{60} = \\dfrac{1}{20} = 0.05$예요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "분모만 보고 바로 판단하면 틀리기 쉬워요. $\\dfrac{6}{15}$의 분모에는 3이 있지만, 약분하면 $\\dfrac{2}{5} = 0.4$로 유한소수예요. **기약분수로 고친 다음** 분모의 소인수를 봐요.",
        },
      ],
    },
    {
      id: "rational",
      title: "유리수와 소수",
      blocks: [
        {
          type: "text",
          md: "이제 나누기 전에 미리 알 수 있어요. 아래에서 분자와 분모를 정하고, **값 표시줄의 분모 소인수**를 보고 유한소수인지 순환소수인지 먼저 짐작한 다음 나눠서 확인해 보세요.",
        },
        {
          type: "widget",
          widget: "RepeatingDecimalDivider",
          params: { num: 7, den: 12, showFactors: true },
          caption: "짐작이 맞았나요? 분모가 20, 15, 16일 때도 해 보세요.",
        },
        {
          type: "text",
          md: `유리수는 $\\dfrac{\\text{(정수)}}{\\text{(0이 아닌 정수)}}$ 꼴로 나타낼 수 있는 수예요. 지금까지 본 것을 모으면 이래요.

- 정수가 아닌 유리수를 소수로 나타내면 **유한소수** 또는 **순환소수**가 돼요.
- 거꾸로 유한소수와 순환소수는 모두 분수로 나타낼 수 있어요(순환소수는 다음 개념에서 해 봐요).`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "다음 설명 가운데 **옳은** 것은 어느 것일까요?",
            choices: [
              "무한소수는 모두 순환소수예요.",
              "분모에 소인수 3이 있는 분수는 모두 순환소수가 돼요.",
              "기약분수의 분모의 소인수가 2나 5뿐이면 유한소수로 나타낼 수 있어요.",
              "순환소수는 유리수가 아니에요.",
            ],
            answer: 2,
            hints: ["$\\dfrac{6}{15}$을 떠올려 보세요.", "원주율 3.141592…는 순환하나요?"],
            explain: "원주율처럼 순환하지 않는 무한소수도 있어요. $\\dfrac{6}{15} = 0.4$처럼 약분하면 3이 없어지는 분수도 있어요. 순환소수는 분수로 나타낼 수 있으니 유리수예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "소수는 세 가지예요. **유한소수**, **순환소수**, 그리고 **순환하지 않는 무한소수**. 앞의 둘이 유리수예요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-same-remainder",
      question: "왜 나머지가 같으면 그 뒤가 똑같아져요?",
      answer: [
        {
          type: "text",
          md: `나눗셈의 다음 걸음은 **지금의 나머지 하나만으로** 정해져요. 나머지에 0을 붙이고(10배 하고) 분모로 나누는 것뿐이니까요.

$1 \\div 7$에서 나머지 1이 다시 나오면, 그다음은 맨 처음과 똑같이 $10 \\div 7$이에요. 그 뒤도 줄줄이 똑같아요. 앞에서 무슨 일이 있었는지는 상관이 없어요.`,
        },
        { type: "widget", widget: "RepeatingDecimalDivider", params: { num: 1, den: 7, lock: true }, caption: "처음 칸과 되풀이가 시작되는 칸의 나머지를 견줘 보세요." },
      ],
      children: [
        {
          id: "why-remainder-small",
          question: "나머지는 왜 꼭 분모보다 작아요?",
          answer: [
            {
              type: "text",
              md: "나머지가 나누는 수와 같거나 크면 한 번 더 덜어 낼 수 있어요. 그러면 몫을 1 더 크게 잡아야 해요. 더 덜어 낼 수 없을 때 남은 것이 나머지라서, 나머지는 늘 나누는 수보다 작아요.",
            },
          ],
          leadsTo: "e6-quotient-rounding",
        },
        {
          id: "why-longest",
          question: "순환마디는 얼마나 길어질 수 있어요?",
          answer: [
            {
              type: "text",
              md: `분모가 $n$이면 0이 아닌 나머지는 $n - 1$가지라서, 순환마디는 길어야 $n - 1$자리예요.

$\\dfrac{1}{7}$은 6자리를 꽉 채워요. 하지만 늘 꽉 차는 것은 아니에요. $\\dfrac{1}{13} = 0.\\dot{0}7692\\dot{3}$은 12자리가 아니라 6자리예요.`,
            },
          ],
        },
      ],
    },
    {
      id: "why-two-five",
      question: "왜 하필 2와 5예요?",
      answer: [
        {
          type: "text",
          md: `우리가 쓰는 소수는 **10씩 묶는** 방식이에요. 소수 첫째 자리는 $\\dfrac{1}{10}$, 둘째 자리는 $\\dfrac{1}{100}$이에요. 그래서 유한소수는 분모가 10의 거듭제곱인 분수와 같아요.

그런데 $10 = 2 \\times 5$예요. 10을 몇 번 곱해도 소인수는 2와 5뿐이에요.`,
        },
        { type: "math", tex: "10^{n} = 2^{n} \\times 5^{n}" },
      ],
      children: [
        {
          id: "why-three-never",
          question: "분모에 3이 있으면 정말 절대로 안 돼요? 엄청 큰 수를 곱하면요?",
          answer: [
            {
              type: "text",
              md: `기약분수 $\\dfrac{1}{3}$이 $\\dfrac{N}{10^{n}}$과 같다고 해 봐요. 그러면 $10^{n} = 3 \\times N$이어야 해요. 오른쪽에는 소인수 3이 있는데 왼쪽 $10^{n} = 2^{n} \\times 5^{n}$에는 3이 없어요.

소인수분해는 한 가지뿐이라서 이런 일은 일어날 수 없어요. 아무리 큰 수를 곱해도 안 돼요.`,
            },
          ],
          leadsTo: "m1-prime-factorization",
        },
        {
          id: "why-reduce",
          question: "왜 기약분수로 고친 다음에 봐야 해요?",
          answer: [
            {
              type: "text",
              md: "분모의 3이 분자의 3과 약분되어 **사라질 수도** 있어서예요. $\\dfrac{9}{12}$는 분모에 3이 있지만 $\\dfrac{3}{4} = 0.75$예요. 약분은 수의 크기를 바꾸지 않으니, 가장 간단한 모습으로 만든 뒤에 판단해야 정확해요.",
            },
          ],
          leadsTo: "e6-reduce-common-denominator",
        },
      ],
    },
    {
      id: "why-non-repeating",
      question: "순환하지 않는 무한소수도 정말 있어요?",
      answer: [
        {
          type: "text",
          md: `있어요. 직접 만들 수도 있어요.

$0.101001000100001\\cdots$

1 사이의 0을 하나씩 늘려 가면 규칙은 있지만 **같은 토막이 되풀이되지는 않아요**. 이런 소수는 순환소수가 아니에요. 그리고 분수로 나타낼 수도 없어요. 분수는 반드시 유한소수나 순환소수가 되니까요.`,
        },
      ],
      children: [
        {
          id: "why-pi",
          question: "원주율 3.14…도 그런 수예요?",
          answer: [
            {
              type: "text",
              md: "네. 원주율 $\\pi = 3.141592\\cdots$는 순환하지 않는 무한소수예요. 그래서 3.14나 $\\dfrac{22}{7}$는 원주율에 가까운 값일 뿐, 원주율 그 자체는 아니에요. 이런 수는 중학교 3학년에서 본격적으로 만나요.",
            },
            {
              type: "callout",
              tone: "history",
              md: "원주율을 분수로 나타낼 수 없다는 사실은 18세기에 수학자 람베르트가 처음 증명했어요.",
            },
          ],
          leadsTo: "e6-circumference",
        },
      ],
    },
    {
      id: "why-sevenths",
      question: "1/7, 2/7, 3/7은 왜 같은 숫자들이 자리만 바꿔서 나와요?",
      answer: [
        {
          type: "math",
          tex: "\\frac{1}{7} = 0.\\dot{1}4285\\dot{7} \\qquad \\frac{2}{7} = 0.\\dot{2}8571\\dot{4} \\qquad \\frac{3}{7} = 0.\\dot{4}2857\\dot{1}",
        },
        {
          type: "text",
          md: `$1 \\div 7$의 나머지는 $1 \\to 3 \\to 2 \\to 6 \\to 4 \\to 5 \\to 1$로 돌아요. 1부터 6까지가 **하나의 고리**를 이뤄요.

$2 \\div 7$은 이 고리의 2에서, $3 \\div 7$은 3에서 출발하는 것뿐이에요. 같은 고리를 다른 곳에서 타기 시작하니 같은 숫자들이 순서를 지키며 나와요.`,
        },
        { type: "widget", widget: "RepeatingDecimalDivider", params: { num: 2, den: 7, maxNum: 6, lock: ["den"] }, caption: "분자를 1부터 6까지 바꿔 가며 나머지의 순서를 견줘 보세요." },
      ],
    },
  ],

  challenges: [
    {
      id: "dot-notation",
      title: "점 찍기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "순환소수 $0.2535353\\cdots$을 점을 찍어 바르게 나타낸 것은 어느 것일까요?",
        choices: ["$0.\\dot{2}5\\dot{3}$", "$0.2\\dot{5}\\dot{3}$", "$0.25\\dot{3}$", "$0.\\dot{2}\\dot{5}$"],
        answer: 1,
        hints: ["되풀이되는 가장 짧은 토막을 찾아요.", "2는 한 번만 나와요."],
        explain: "소수점 아래 둘째 자리부터 53이 되풀이돼요. 순환마디 53의 양 끝 숫자 위에 점을 찍어 $0.2\\dot{5}\\dot{3}$으로 써요.",
      },
    },
    {
      id: "pick-finite",
      title: "유한소수 고르기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "다음 분수 가운데 유한소수로 나타낼 수 있는 것은 어느 것일까요?",
        choices: ["$\\dfrac{3}{14}$", "$\\dfrac{6}{25}$", "$\\dfrac{5}{18}$", "$\\dfrac{2}{9}$"],
        answer: 1,
        hints: ["모두 기약분수예요. 분모를 소인수분해해 보세요."],
        explain: "$25 = 5^{2}$이라 $\\dfrac{6}{25} = \\dfrac{24}{100} = 0.24$예요. $14 = 2 \\times 7$, $18 = 2 \\times 3^{2}$, $9 = 3^{2}$에는 2나 5가 아닌 소인수가 있어요.",
      },
    },
    {
      id: "period-six",
      title: "순환마디가 6자리인 분수",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "분모가 20 이하인 분수 가운데 **순환마디가 6자리**인 것을 하나 찾아, 순환마디가 드러날 때까지 나눠 보세요.",
        widget: "RepeatingDecimalDivider",
        params: { num: 1, den: 3, maxDen: 20 },
        goal: (s) => {
          const d = divider(s);
          return !!d && d.repeating && d.period === 6;
        },
        hints: ["분모가 $n$이면 순환마디는 길어야 $n - 1$자리예요. 그러니 분모는 적어도 7이에요.", "도입에서 나눠 본 분수를 떠올려 보세요."],
        explain: "$\\dfrac{1}{7} = 0.\\dot{1}4285\\dot{7}$이 6자리예요. $\\dfrac{1}{13} = 0.\\dot{0}7692\\dot{3}$, $\\dfrac{1}{14} = 0.0\\dot{7}1428\\dot{5}$도 순환마디가 6자리예요.",
      },
    },
    {
      id: "fiftieth-digit",
      title: "50번째 자리",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "$\\dfrac{3}{7}$을 소수로 나타낼 때, 소수점 아래 **50번째 자리**의 숫자는 무엇일까요?",
        answer: 2,
        hints: ["먼저 $3 \\div 7$의 순환마디를 구해요.", "순환마디가 6자리이면 $50 = 6 \\times 8 + 2$예요."],
        explain: "$\\dfrac{3}{7} = 0.\\dot{4}2857\\dot{1}$이고 순환마디는 6자리예요. $50 = 6 \\times 8 + 2$이므로 순환마디의 2번째 숫자인 2예요.",
      },
    },
    {
      id: "make-thousand",
      title: "분모를 1000으로",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "$\\dfrac{21}{56}$을 분모가 **1000**인 분수로 만들어 보세요.",
        widget: "DenominatorPowerOfTenMaker",
        params: { num: 21, den: 56, lock: ["num", "den"] },
        goal: (s) => {
          const m = maker(s);
          return !!m && m.isPowerOfTen && m.den === 1000;
        },
        hints: ["분모 $56 = 2^{3} \\times 7$의 7을 먼저 없애야 해요.", "약분한 뒤에는 2가 3개예요. 짝이 될 5가 몇 개 필요한가요?"],
        explain: "$\\dfrac{21}{56} = \\dfrac{3}{8}$으로 약분하면 분모가 $2^{3}$이에요. 5를 세 번 곱하면 $\\dfrac{3 \\times 125}{8 \\times 125} = \\dfrac{375}{1000} = 0.375$예요.",
      },
    },
    {
      id: "smallest-x",
      title: "가장 작은 분자",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$\\dfrac{x}{420}$를 유한소수로 나타낼 수 있게 하는 **가장 작은 자연수** $x$를 구해 보세요.",
        answer: 21,
        hints: ["420을 소인수분해해요.", "$420 = 2^{2} \\times 3 \\times 5 \\times 7$에서 약분되어 없어져야 하는 소인수를 모두 찾아요."],
        explain: "$420 = 2^{2} \\times 3 \\times 5 \\times 7$이에요. 3과 7이 모두 약분되어야 하니 $x$는 21의 배수여야 해요. 가장 작은 것은 21이고, $\\dfrac{21}{420} = \\dfrac{1}{20} = 0.05$예요.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [{ who: "doyun", mood: "surprised" }, { who: "minseo", mood: "happy" }],
      prop: { item: "paper", label: "$\\frac{1}{7} = 0.\\dot{1}4285\\dot{7}$" },
      lines: [
        { who: "doyun", text: "자릿수를 늘려도 안 끝날 만했네. 나머지가 1로 돌아오잖아!" },
        { who: "minseo", text: "나머지 칸이 6개뿐이라 다시 나올 수밖에 없어." },
      ],
    },
    {
      scene: "classroom",
      actors: [{ who: "harin", mood: "happy" }, { who: "pago", mood: "proud" }],
      lines: [{ who: "pago", text: "분수는 나누어떨어지거나, 같은\u00a0토막이 끝없이 되풀이돼요." }],
    },
  ],
  summary: {
    picture: { anim: "M2RemainderRing" },
    tex: "\\frac{1}{7} = 0.\\dot{1}4285\\dot{7}",
    line: "나머지가 $0$이 되면 유한소수, 같은 나머지가 돌아오면 순환소수예요.",
  },
};

export default lesson;
