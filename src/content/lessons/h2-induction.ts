/**
 * 수열의 귀납적 정의와 수학적 귀납법 — 고2 대수 수열.
 * 그림 비유(레슨 내내 같다):
 *  - 귀납적 정의 = 다음 항 기계. 첫째항(주황)을 넣고, 나온 항을 다시 넣어 다음 항을 만든다.
 *  - 수학적 귀납법 = 도미노 줄. 도미노 k가 명제 P(k)이고, 첫 도미노를 미는 것이 P(1) 확인(파랑),
 *    이웃한 두 도미노가 가까운 것이 'P(k)이면 P(k+1)'(초록)이다.
 * 단계: 다음 항 기계 → 여러 가지 귀납적 정의 → 도미노 → 수학적 귀납법의 두 단계 → 증명해 보기 → 시작이 1이 아닐 때.
 * 위젯: H2SeqNextTermMachine, H2SeqDominoRow(새로 만듦), H2SeqSigmaStack(Σ 레슨과 함께 씀)
 */
import type { Lesson } from "@/content/types";
import type { H2SeqDominoState } from "@/widgets/H2SeqDominoRow";
import type { H2SeqMachineState } from "@/widgets/H2SeqNextTermMachine";

const dom = (s: unknown): H2SeqDominoState | null =>
  s && typeof s === "object" && "fallen" in s && "broken" in s && "settled" in s ? (s as H2SeqDominoState) : null;
const mach = (s: unknown): H2SeqMachineState | null => (s && typeof s === "object" && "terms" in s && "rule" in s ? (s as H2SeqMachineState) : null);
const exactly = (xs: number[], lo: number, hi: number) => xs.length === hi - lo + 1 && xs.every((x, i) => x === lo + i);

const lesson: Lesson = {
  conceptId: "h2-induction",

  hook: {
    title: "도미노 천 개를 다 쓰러뜨리려면",
    comic: [
      {
        scene: "classroom",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "minseo", mood: "thinking" }],
        lines: [
          { who: "doyun", text: "도미노 천 개를 한 줄로 세웠어. 다 쓰러지는지 보자!" },
          { who: "minseo", text: "중간에 간격이 하나라도 넓으면 거기서 멈출 텐데." },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "junho", mood: "proud", pose: "point" }, { who: "harin", mood: "thinking", pose: "think" }],
        lines: [
          { who: "junho", text: "첫 도미노만 밀면 천 개 다 쓰러지지! 그거면 충분해." },
          { who: "harin", text: "그럼 천 개를 하나하나 다 확인해 봐야 해?" },
        ],
      },
      {
        scene: "classroom",
        actors: [{ who: "junho", mood: "worried" }, { who: "pago", pose: "peek", mood: "neutral" }],
        lines: [{ who: "pago", text: "천 개가 모두 쓰러진다고 확신하려면 무엇을 확인해야 할까요?" }],
      },
    ],
    md: "아래 도미노에서 첫 도미노를 밀어 보세요. 그리고 사이의 칸을 눌러 간격을 벌린 뒤 다시 해 보세요.",
    widget: { widget: "H2SeqDominoRow", params: { count: 8, labelP: false } },
  },

  steps: [
    {
      id: "machine",
      title: "앞의 항으로 다음 항 만들기",
      blocks: [
        {
          type: "widget",
          widget: "H2SeqNextTermMachine",
          params: { a1: 2, p: 1, q: 3 },
          caption: "'다음 항 만들기'를 여러 번 눌러 보세요. 기계는 매번 무엇을 하나요? 첫째항이나 더하는 수를 바꾸면 수열 전체가 어떻게 되나요? (곱하는 수를 2, 더하는 수를 1로 하면 아래 문제를 기계로 확인할 수 있어요.)",
        },
        {
          type: "text",
          md: `기계는 **바로 앞의 항**에 3을 더해 다음 항을 내놓아요. 나온 항은 다시 기계에 들어가요. 그래서 **첫째항**과 **규칙** 두 가지만 정하면 수열이 끝까지 정해져요.

이렇게 첫째항과, 이웃한 항 사이의 관계식으로 수열을 정하는 것을 수열의 **귀납적 정의**라고 해요.`,
        },
        {
          type: "math",
          tex: "a_1 = 2,\\quad a_{n+1} = a_n + 3",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "$a_1 = 1$, $a_{n+1} = 2a_n + 1$로 정의된 수열에서 $a_4$를 구해 보세요.",
            answer: 15,
            hints: ["기계에 1을 넣으면 $2 \\times 1 + 1 = 3$이 나와요. 그 3을 다시 넣어요."],
            explain: "$a_2 = 2 \\times 1 + 1 = 3$, $a_3 = 2 \\times 3 + 1 = 7$, $a_4 = 2 \\times 7 + 1 = 15$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "**귀납적 정의** = 첫째항 + '앞의 항으로 다음 항을 만드는 규칙'. $n = 1, 2, 3, \\dots$을 차례로 넣으면 모든 항이 하나씩 정해져요.",
        },
      ],
    },
    {
      id: "forms",
      title: "여러 가지 귀납적 정의",
      blocks: [
        {
          type: "widget",
          widget: "H2SeqNextTermMachine",
          params: { rule: "fib", a1: 1, a2: 1, start: 2, maxTerms: 10, lock: ["a1"] },
          caption: "이번 기계는 앞의 **두** 항을 더해요. 다음 항을 계속 만들어 보세요.",
        },
        {
          type: "text",
          md: `등차수열과 등비수열도 귀납적으로 쓸 수 있어요. '앞의 항에 $d$를 더한다'는 $a_{n+1} = a_n + d$, '앞의 항에 $r$을 곱한다'는 $a_{n+1} = ra_n$이에요.

위젯처럼 앞의 두 항을 쓰는 규칙도 있어요. $a_1 = a_2 = 1$, $a_{n+2} = a_{n+1} + a_n$으로 정한 수열 $1, 1, 2, 3, 5, 8, \\dots$을 **피보나치 수열**이라고 해요. 이때는 첫째항과 둘째항, 두 개를 먼저 정해야 해요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "$a_1 = 5$, $a_{n+1} = a_n - 2$로 정의된 수열은 어떤 수열일까요?",
            choices: ["공차가 $-2$인 등차수열", "공비가 $-2$인 등비수열", "공차가 5인 등차수열", "피보나치 수열"],
            answer: 0,
            hints: ["기계는 앞의 항에 무엇을 하나요? 더하기인가요, 곱하기인가요?"],
            explain: "앞의 항에서 늘 2를 빼니(−2를 더하니) 첫째항 5, 공차 $-2$인 등차수열 $5, 3, 1, -1, \\dots$이에요. 일반항은 $a_n = 5 + (n-1)(-2) = 7 - 2n$이에요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "$a_{n+1} - a_n = d$이면 등차수열, $a_{n+1} \\div a_n = r$이면 등비수열이에요. 규칙이 앞의 두 항을 쓰면 처음 두 항을 정해 줘야 해요.",
        },
      ],
    },
    {
      id: "domino",
      title: "도미노가 모두 쓰러지려면",
      blocks: [
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "도미노 10개를 **모두** 쓰러뜨려 보세요. 빨간 ✕ 칸은 간격이 멀어서 앞 도미노가 다음 도미노에 닿지 않는 곳이에요.",
            widget: "H2SeqDominoRow",
            params: { count: 10, broken: [4], labelP: false },
            goal: (s) => {
              const d = dom(s);
              return !!d && d.allFallen;
            },
            hints: ["먼저 밀어 보고, 어디서 멈추는지 보세요.", "빨간 ✕ 칸을 눌러 간격을 좁힌 다음, 다시 세우고 첫 도미노를 밀어요."],
            explain: "4번과 5번 사이가 멀어서 4번에서 멈췄어요. 간격을 좁히면 **모든 이웃한 두 도미노가 가까우니**, 첫 도미노만 밀어도 끝까지 쓰러져요.",
          },
        },
        {
          type: "text",
          md: `도미노가 모두 쓰러지는 데 필요한 것은 딱 두 가지예요.

- (1) **첫 도미노를 민다.**
- (2) **어느 도미노든 쓰러지면 그다음 도미노도 쓰러진다.** (모든 간격이 가깝다)

천 개든 만 개든 이 두 가지만 확인하면, 하나하나 밀어 보지 않아도 모두 쓰러진다고 확신할 수 있어요.`,
        },
        {
          type: "callout",
          tone: "idea",
          md: "(1) 첫째가 쓰러지고 (2) 앞의 것이 쓰러질 때마다 다음 것도 쓰러지면, **모두** 쓰러져요. 둘 중 하나라도 없으면 안 돼요.",
        },
      ],
    },
    {
      id: "induction-steps",
      title: "수학적 귀납법의 두 단계",
      blocks: [
        {
          type: "widget",
          widget: "H2SeqDominoRow",
          params: { count: 8 },
          caption: "이번에는 도미노마다 명제 P(1), P(2), …가 적혀 있어요. 도미노가 쓰러진다 = 그 명제가 참임이 보여진다는 뜻이에요.",
        },
        {
          type: "text",
          md: `자연수 $n$에 대한 명제 $P(n)$이 **모든 자연수** $n$에 대해 참임을 보이려면, 도미노처럼 두 가지를 보여요.

- (i) $n = 1$일 때 $P(1)$이 참이다. (**파랑**: 첫 도미노 밀기)
- (ii) $n = k$일 때 $P(k)$가 참이라고 가정하면, $n = k + 1$일 때 $P(k+1)$도 참이다. (**초록**: 가까운 간격)

이렇게 증명하는 방법을 **수학적 귀납법**이라고 해요.`,
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "어떤 학생이 '$P(k)$가 참이면 $P(k+1)$도 참'만 보이고 끝냈어요. 도미노로 말하면 무엇이 빠졌나요?",
            choices: ["첫 도미노를 밀지 않았다", "어떤 간격이 멀다", "도미노가 너무 많다", "빠진 것이 없다"],
            answer: 0,
            hints: ["(i)과 (ii) 중 무엇을 보였나요?"],
            explain: "(ii)만 보였으니 간격은 모두 가깝지만 **첫 도미노를 밀지 않은** 거예요. 아무것도 쓰러지지 않아요. $P(1)$을 확인해야 해요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "(ii)에서 '$P(k)$가 참이라고 **가정**'하는 것은 증명하려는 것을 미리 믿는 게 아니에요. '앞 도미노가 쓰러졌다면 다음 것도 쓰러지는가'라는 **간격**만 확인하는 거예요. 실제로 쓰러뜨리는 출발점은 (i)이에요.",
        },
      ],
    },
    {
      id: "proof-example",
      title: "증명해 보기: 홀수의 합은 n²",
      blocks: [
        {
          type: "widget",
          widget: "H2SeqSigmaStack",
          params: { kind: "odd", n: 3, nMax: 8, reshapeControl: true },
          caption: "'ㄱ자로 다시 놓기'를 켜고 끝 번호를 3에서 4로 늘려 보세요. 3×3 정사각형에 몇 개짜리 ㄱ자가 붙어 4×4가 되나요?",
        },
        {
          type: "anim",
          anim: "H2InductionDominoSquare",
          caption: "도미노 하나가 쓰러질 때마다 정사각형에 ㄱ자 한 겹이 붙어요. 두 가지만으로 끝까지 가는지 지켜보세요.",
        },
        {
          type: "text",
          md: `$P(n)$: $1 + 3 + 5 + \\cdots + (2n - 1) = n^2$을 증명해요.

(i) $n = 1$이면 좌변 $1$, 우변 $1^2 = 1$이라 참이에요.

(ii) $P(k)$가 참, 곧 $1 + 3 + \\cdots + (2k - 1) = k^2$이라고 가정해요. 양변에 다음 홀수 $2k + 1$(ㄱ자 한 겹)을 더하면`,
        },
        {
          type: "math",
          tex: "k^2 + (2k+1) = (k+1)^2",
        },
        {
          type: "text",
          md: "이니 $P(k + 1)$도 참이에요. (i), (ii)에서 모든 자연수 $n$에 대해 $P(n)$이 참이에요. 그림으로는 '$k \\times k$ 정사각형에 ㄱ자 $2k + 1$개를 붙이면 $(k+1) \\times (k+1)$ 정사각형'이에요.",
        },
        {
          type: "check",
          key: "proof-example.4",
          question: {
            kind: "numeric",
            prompt: "$k = 4$일 때, $4 \\times 4$ 정사각형을 $5 \\times 5$로 만들려면 ㄱ자에 블록이 몇 개 있어야 할까요?",
            answer: 9,
            unit: "개",
            hints: ["$5^2 - 4^2$를 계산하거나, $2k + 1$에 $k = 4$를 넣어요."],
            explain: "$2 \\times 4 + 1 = 9$개예요. $25 - 16 = 9$와 같아요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "(ii)의 요령: $P(k)$의 식에서 출발해 **다음 항 하나를 더한 뒤**, 그것이 $P(k+1)$의 우변이 되는지 보여요.",
        },
      ],
    },
    {
      id: "start-elsewhere",
      title: "1이 아닌 곳에서 시작하기",
      blocks: [
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "$P(n)$: $2^n > n^2$은 $n = 2, 3, 4$에서 거짓이지만 $n \\ge 5$인 모든 자연수에서 참이에요. 그래서 $P(5)$를 첫 도미노로 잡아요. 이번에는 아무 도미노나 밀 수 있어요. **P(5)부터 끝까지만** 쓰러지고 P(1)~P(4)는 서 있게 해 보세요.",
            widget: "H2SeqDominoRow",
            params: { count: 8, pushAny: true },
            goal: (s) => {
              const d = dom(s);
              return !!d && d.settled && exactly(d.fallen, 5, 8);
            },
            hints: ["어느 도미노를 밀어야 그 뒤만 쓰러질까요?"],
            explain: "P(5)를 밀면 P(5), P(6), P(7), P(8)만 쓰러져요. 수학적 귀납법도 (i)을 $n = 5$에서 확인하면 '$n \\ge 5$인 모든 자연수'에 대해 증명돼요.",
          },
        },
        {
          type: "text",
          md: `$2^n > n^2$은 $n = 4$에서 $16 > 16$이 아니라서 거짓이에요($n = 1$에서는 $2 > 1$로 참이지만, 그 뒤 $n = 2, 3, 4$에서 끊겨요). 그래서 첫 도미노를 $P(5)$로 잡아요.

(i) $n = 5$: $2^5 = 32 > 25 = 5^2$이라 참이에요.

(ii) $k \\ge 5$일 때 $2^k > k^2$이라고 가정하면, 양변에 2를 곱해 $2^{k+1} > 2k^2$이에요. 그런데 $2k^2 - (k+1)^2 = (k-1)^2 - 2$는 $k \\ge 5$이면 양수라 $2k^2 > (k+1)^2$이에요. 그래서 $2^{k+1} > (k+1)^2$이에요.`,
        },
        {
          type: "callout",
          tone: "idea",
          md: "'$n \\ge m$인 모든 자연수'에 대한 증명: (i) $P(m)$이 참, (ii) $k \\ge m$일 때 $P(k)$이면 $P(k+1)$. 첫 도미노의 자리만 바뀌어요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-not-circular",
      question: "P(k)가 참이라고 가정하는 건 증명하려는 걸 그냥 믿는 거 아니에요?",
      answer: [
        {
          type: "text",
          md: "아니에요. (ii)는 '$P(k)$가 참**이라면** $P(k+1)$도 참'이라는 **연결**을 보이는 거예요. 도미노 간격이 가깝다는 것을 확인할 뿐, 아직 아무것도 쓰러뜨리지 않았어요. 실제로 참이 되는 출발점은 (i)이에요.",
        },
      ],
      children: [
        {
          id: "why-chain",
          question: "그럼 P(100)이 참인 건 어떻게 알아요?",
          answer: [
            {
              type: "text",
              md: "(i)에서 $P(1)$이 참이에요. (ii)에 $k = 1$을 넣으면 $P(2)$가 참, $k = 2$를 넣으면 $P(3)$이 참, …. 이렇게 99번 이어 가면 $P(100)$에 닿아요. 어떤 자연수든 유한 번 만에 닿으니 모두 참이에요. '$p$이면 $q$'와 '$p$가 참'에서 '$q$가 참'을 끌어내는 것은 고1에서 배운 증명의 기본이에요.",
            },
          ],
          leadsTo: "h1-proof",
        },
      ],
    },
    {
      id: "why-not-check-many",
      question: "몇 개만 확인해서 다 맞으면 되지 않아요?",
      answer: [
        {
          type: "text",
          md: "안 돼요. $n^2 - n + 41$은 $n = 1, 2, \\dots, 40$일 때 모두 소수예요. 그런데 $n = 41$이면 $41^2 - 41 + 41 = 41^2$이라 소수가 아니에요. 40번 맞아도 41번째에서 틀릴 수 있어요.",
        },
      ],
      children: [
        {
          id: "why-counterexample",
          question: "하나만 틀려도 명제가 거짓이에요?",
          answer: [
            {
              type: "text",
              md: "'모든 자연수 $n$에 대해 ~'라는 명제는 **하나라도** 성립하지 않는 $n$이 있으면 거짓이에요. 그런 예를 반례라고 해요. 그래서 '모두'를 보이려면 수학적 귀납법처럼 빠짐없이 덮는 방법이 필요해요.",
            },
          ],
          leadsTo: "h1-proposition",
        },
      ],
    },
    {
      id: "why-need-first",
      question: "(i)을 빼먹으면 정말 틀린 게 증명될 수 있어요?",
      answer: [
        {
          type: "text",
          md: "네. $P(n)$: '$n + 1 < n$'을 봐요. $k + 1 < k$라고 가정하면 양변에 1을 더해 $k + 2 < k + 1$이니 (ii)는 성립해요. 하지만 $P(1)$: $2 < 1$이 거짓이라 첫 도미노가 안 쓰러져요. 이 명제는 모든 $n$에 대해 거짓이에요.",
        },
      ],
      children: [
        {
          id: "why-need-step",
          question: "(ii)를 빼먹으면요?",
          answer: [
            {
              type: "text",
              md: "첫 도미노만 쓰러지고 멈출 수 있어요. 위의 $n^2 - n + 41$도 $n = 1$에서는 소수라 (i)은 맞지만, (ii)가 늘 성립하지는 않아서 41에서 멈춰요. 두 단계가 **모두** 있어야 해요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-recursive",
      question: "일반항이 있는데 귀납적 정의는 왜 써요?",
      answer: [
        {
          type: "text",
          md: "일반항을 찾기 어려운 수열이 많아요. 피보나치 수열은 귀납적으로 쓰면 아주 간단하지만 일반항은 복잡해요. 또 '이번 달 잔액 = 지난달 잔액 × 1.01 + 10만 원'처럼, 실제 상황은 대개 '앞의 것으로 다음 것'의 꼴로 주어져요.",
        },
      ],
      children: [
        {
          id: "why-to-general",
          question: "귀납적 정의에서 일반항을 구할 수도 있어요?",
          answer: [
            {
              type: "text",
              md: "꼴에 따라 돼요. $a_{n+1} = a_n + d$는 등차수열이니 $a_n = a_1 + (n-1)d$, $a_{n+1} = ra_n$은 등비수열이니 $a_n = a_1 r^{n-1}$이에요. 구한 일반항이 맞는지는 수학적 귀납법으로 증명할 수 있어요.",
            },
          ],
          leadsTo: "h2-geometric-sequence",
        },
      ],
    },
    {
      id: "why-learn",
      question: "이걸 왜 배워요? 어디에 써요?",
      answer: [
        {
          type: "text",
          md: "자연수는 끝없이 많아서 하나씩 다 확인할 수 없어요. 수학적 귀납법은 무한히 많은 경우를 **단 두 단계**로 증명해요. 컴퓨터가 같은 일을 되풀이하는 반복문이 언제나 맞게 동작하는지 확인할 때도 같은 생각을 써요.",
        },
      ],
      children: [
        {
          id: "why-hanoi",
          question: "원판 n개짜리 하노이의 탑은 몇 번 옮겨야 해요?",
          answer: [
            {
              type: "text",
              md: "원판 $n + 1$개를 옮기려면 위의 $n$개를 옆으로 옮기고($a_n$번), 맨 아래 원판을 한 번 옮기고, $n$개를 다시 위로 옮겨요($a_n$번). 그래서 $a_1 = 1$, $a_{n+1} = 2a_n + 1$이에요. $1, 3, 7, 15, \\dots$로 $a_n = 2^n - 1$이고, 이것도 수학적 귀납법으로 증명할 수 있어요.",
            },
          ],
        },
      ],
    },
  ],

  challenges: [
    {
      id: "add-four",
      title: "4씩 더하는 기계",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$a_1 = 3$, $a_{n+1} = a_n + 4$로 정의된 수열에서 $a_5$를 구해 보세요.",
        answer: 19,
        hints: ["기계를 네 번 돌려요: 3 → 7 → …"],
        explain: "$3, 7, 11, 15, 19$이니 $a_5 = 19$예요. 첫째항 3, 공차 4인 등차수열이라 $3 + 4 \\times 4 = 19$로 구해도 돼요.",
      },
    },
    {
      id: "fib-seven",
      title: "앞의 두 항을 더하는 기계",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "$a_1 = 1$, $a_2 = 1$, $a_{n+2} = a_{n+1} + a_n$으로 정의된 수열에서 $a_7$을 구해 보세요.",
        answer: 13,
        hints: ["$a_3 = 1 + 1 = 2$, $a_4 = 1 + 2 = 3$, …"],
        explain: "$1, 1, 2, 3, 5, 8, 13$이니 $a_7 = 13$이에요.",
      },
    },
    {
      id: "find-first",
      title: "첫째항 거꾸로 찾기",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "규칙은 $a_{n+1} = 2a_n - 1$이에요. 첫째항을 정하고 기계를 돌려 **$a_5 = 33$**이 되게 해 보세요.",
        widget: "H2SeqNextTermMachine",
        params: { a1: 1, p: 2, q: -1, lock: ["p", "q"] },
        goal: (s) => {
          const m = mach(s);
          return !!m && m.rule === "lin" && m.p === 2 && m.q === -1 && m.terms.length >= 5 && m.terms[4] === 33;
        },
        hints: ["끝에서 거꾸로 가 봐요. $2a_4 - 1 = 33$이면 $a_4$는?", "거꾸로 가는 규칙은 '1을 더하고 2로 나누기'예요."],
        explain: "거꾸로 가면 $a_4 = (33 + 1) \\div 2 = 17$, $a_3 = 9$, $a_2 = 5$, $a_1 = 3$이에요. 첫째항 3을 넣고 돌리면 $3, 5, 9, 17, 33$이에요.",
      },
    },
    {
      id: "stop-at-five",
      title: "다섯까지만",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "첫 도미노만 밀 수 있어요. **P(1)부터 P(5)까지만** 쓰러지고 나머지는 서 있게 해 보세요.",
        widget: "H2SeqDominoRow",
        params: { count: 8 },
        goal: (s) => {
          const d = dom(s);
          return !!d && d.settled && exactly(d.fallen, 1, 5);
        },
        hints: ["(ii)가 어디서 끊기면 그 뒤가 서 있을까요?"],
        explain: "P(5)와 P(6) 사이 간격을 벌리고 첫 도미노를 밀면 P(5)에서 멈춰요. (ii)가 $k = 5$에서 성립하지 않으면 P(6) 이후는 보장되지 않아요.",
      },
    },
    {
      id: "square-step",
      title: "제곱의 합을 귀납법으로",
      level: 3,
      question: {
        kind: "choice",
        prompt: "$P(n)$: $\\displaystyle\\sum_{i=1}^{n} i^2 = \\frac{n(n+1)(2n+1)}{6}$을 수학적 귀납법으로 증명해요. (ii)에서 $P(k)$를 가정하고 양변에 무엇을 더해야 $P(k+1)$의 좌변이 될까요?",
        choices: ["$(k+1)^2$", "$k^2$", "$k + 1$", "$2k + 1$"],
        answer: 0,
        hints: ["$P(k+1)$의 좌변은 $1^2 + 2^2 + \\cdots + k^2 + (\\ \\ ?\\ \\ )$예요."],
        explain: "$P(k+1)$의 좌변은 $P(k)$의 좌변에 다음 항 $(k+1)^2$을 더한 거예요. $\\dfrac{k(k+1)(2k+1)}{6} + (k+1)^2 = \\dfrac{(k+1)\\{k(2k+1) + 6(k+1)\\}}{6} = \\dfrac{(k+1)(k+2)(2k+3)}{6}$이 되어 $P(k+1)$의 우변과 같아요.",
      },
    },
    {
      id: "add-two-n",
      title: "점점 더 많이 더하는 기계",
      level: 3,
      question: {
        kind: "numeric",
        prompt: "$a_1 = 1$, $a_{n+1} = a_n + 2n$으로 정의된 수열에서 $a_{10}$을 구해 보세요.",
        answer: 91,
        hints: ["$a_{10} = a_1 + (2 \\times 1) + (2 \\times 2) + \\cdots + (2 \\times 9)$예요.", "Σ로 쓰면 $1 + \\sum_{k=1}^{9} 2k$예요."],
        explain: "$a_{10} = 1 + \\displaystyle\\sum_{k=1}^{9} 2k = 1 + 2 \\times \\frac{9 \\times 10}{2} = 1 + 90 = 91$이에요. 앞부분은 $1, 3, 7, 13, 21, \\dots$예요.",
      },
    },
  ],

  outro: [
    {
      scene: "classroom",
      actors: [{ who: "junho", mood: "surprised" }, { who: "minseo", mood: "happy", pose: "point" }],
      lines: [
        { who: "junho", text: "첫 도미노만으로는 부족했어. 간격이 하나만 넓어도 멈추잖아." },
        { who: "minseo", text: "첫 도미노와 모든 이웃 간격, 이 두 가지면 천 개가 다 쓰러져." },
      ],
    },
    {
      scene: "classroom",
      actors: [{ who: "harin", mood: "happy" }, { who: "pago", mood: "proud" }],
      lines: [
        { who: "harin", text: "하나하나 밀어 보지 않아도 확신할 수 있구나." },
        { who: "pago", text: "첫째가 참이고, 앞이 참일 때 다음도 참이면 모두 참이에요." },
      ],
    },
  ],

  summary: {
    picture: { anim: "H2InductionDominoSquare" },
    tex: "\\begin{gathered} (\\text{i})\\ P(1) \\text{이 참} \\\\ (\\text{ii})\\ P(k) \\Rightarrow P(k+1) \\end{gathered}",
    line: "첫 도미노를 밀고 모든 간격이 가까우면 끝까지 쓰러지듯, 두 단계로 모든 $n$을 증명해요.",
  },
};

export default lesson;
