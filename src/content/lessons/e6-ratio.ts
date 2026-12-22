/**
 * 견본 레슨: 비와 비율(초6).
 * 콘텐츠 작가는 이 파일을 본보기로 삼는다. 구조는 docs/DESIGN.md 3장 "레슨의 구조",
 * 블록 사용법은 src/components/lesson/README.md.
 */
import type { Lesson } from "@/content/types";
import type { RatioMixerState } from "@/widgets/RatioMixer";

/** 퍼즐 goal에서 위젯 상태를 안전하게 꺼낸다(상태가 아직 없거나 모양이 다르면 false) */
const mix = (s: unknown): RatioMixerState | null =>
  s && typeof s === "object" && "a" in s && "b" in s ? (s as RatioMixerState) : null;

const lesson: Lesson = {
  conceptId: "e6-ratio",

  hook: {
    title: "똑같은 맛, 더 많이 만들기",
    comic: [
      {
        scene: "kitchen",
        narration: "지난 토요일, 레모네이드 만들기",
        actors: [{ who: "minseo", mood: "happy" }],
        prop: { item: "cup", count: 5, label: "원액 2 · 물 3" },
        lines: [{ who: "minseo", text: "원액 2컵에 물 3컵, 딱 좋은 맛이야!" }],
      },
      {
        scene: "kitchen",
        narration: "오늘은 친구들이 더 왔어요",
        actors: [{ who: "harin", mood: "happy", pose: "cheer" }, { who: "doyun", mood: "happy" }],
        prop: { item: "cup", count: 6, label: "물 6컵" },
        lines: [{ who: "harin", text: "우리도 마실래! 물은 6컵 쓰자." }],
      },
      {
        scene: "kitchen",
        actors: [{ who: "doyun", mood: "happy", pose: "point" }, { who: "junho", mood: "worried", pose: "think" }],
        lines: [
          { who: "doyun", text: "물을 3컵 더 넣으니까 원액도 3컵 더 넣으면 딱이야!" },
          { who: "junho", text: "진짜? 왠지 너무 진할 것 같은데…" },
        ],
      },
      {
        scene: "kitchen",
        actors: [{ who: "harin", mood: "thinking" }, { who: "pago", mood: "thinking", pose: "peek" }],
        lines: [{ who: "pago", text: "원액을 5컵 넣으면 견본과 정말 같은 맛일까요?" }],
      },
    ],
    md: "아래 잔은 도윤이 말대로 원액 5컵, 물 6컵이에요. 오른쪽 견본 잔과 맛이 같은지 보고, 컵 수를 직접 바꿔 보며 먼저 짐작해 보세요.",
    widget: { widget: "RatioMixer", params: { a: 5, b: 6, compare: { a: 2, b: 3 }, show: [] } },
  },

  steps: [
    {
      id: "compare-two-ways",
      title: "빼서 볼까, 나눠서 볼까?",
      blocks: [
        {
          type: "text",
          md: "원액 2컵에 물 3컵을 섞은 견본 잔이 있어요. 이번에는 **원액과 물을 모두 두 배로** 늘려 보세요. 맛이 어떻게 될까요?",
        },
        {
          type: "widget",
          widget: "RatioMixer",
          params: { a: 4, b: 3, compare: { a: 2, b: 3 }, show: [] },
          caption: "원액은 이미 4컵이에요. 물을 몇 컵으로 하면 견본과 맛이 같아질까요?",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: `(가) 원액 2컵 + 물 3컵, (나) 원액 4컵 + 물 6컵
물과 원액의 차이는 (가)가 1컵, (나)가 2컵이에요. 두 레모네이드의 맛은 어떨까요?`,
            choices: ["(가)가 더 진해요", "(나)가 더 진해요", "맛이 같아요", "차이가 다르니 알 수 없어요"],
            answer: 2,
            hints: ["차이 말고, 물이 원액의 **몇 배**인지 견주어 봐요.", "(가)는 $3 \\div 2$, (나)는 $6 \\div 4$예요. 두 값을 비교해 보세요."],
            explain:
              "(나)는 (가)를 두 번 섞은 것과 같아요. 뺄셈으로 본 차이는 1컵에서 2컵으로 달라졌지만, 나눗셈으로 본 값은 $3 \\div 2 = 6 \\div 4 = 1.5$로 같아요. 맛을 정하는 건 **몇 배인지**예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          title: "두 가지 비교",
          md: `**뺄셈으로 비교**하면 "얼마나 더 많은지"를, **나눗셈으로 비교**하면 "몇 배인지"를 알 수 있어요.
섞인 맛이나 진하기처럼 *정도*를 견줄 때는 나눗셈으로 비교해요.`,
        },
      ],
    },
    {
      id: "ratio-notation",
      title: "비: 기호 : 로 나타내기",
      blocks: [
        {
          type: "widget",
          widget: "RatioMixer",
          params: { a: 2, b: 3, show: ["ratio", "terms"] },
          caption: "주황 컵이 원액, 파란 컵이 물이에요. 컵 수를 바꾸면 아래 '비' 칸의 두 수가 어떻게 바뀌나요?",
        },
        {
          type: "text",
          md: "주황 원액 2컵과 파란 물 3컵을 **나눗셈으로 견주겠다**는 뜻으로 두 수 사이에 기호 **:** 를 넣어 $2 : 3$이라고 써요. 이렇게 나타낸 것을 **비**라고 하고, **2 대 3**이라고 읽어요.",
        },
        {
          type: "text",
          md: `$2 : 3$은 이렇게도 읽어요.

- 3에 대한 2의 비
- 2의 3에 대한 비
- 2와 3의 비`,
        },
        {
          type: "text",
          md: "기호 : 의 **오른쪽** 수(파란 물 3컵)는 견주는 기준이라서 **기준량**, **왼쪽** 수(주황 원액 2컵)는 기준량과 견주는 쪽이라서 **비교하는 양**이에요.",
        },
        {
          type: "callout",
          tone: "warn",
          md: "$2 : 3$과 $3 : 2$는 **다른 비**예요. 앞뒤를 바꾸면 기준량이 바뀌거든요. 문장에서는 **'~에 대한'**이 붙은 쪽이 기준량이에요.",
        },
        {
          type: "check",
          question: {
            kind: "choice",
            prompt: "물 5컵에 대한 원액 2컵의 비를 바르게 쓴 것은 무엇일까요?",
            choices: ["$5 : 2$", "$2 : 5$", "$2 : 7$", "$7 : 2$"],
            answer: 1,
            hints: ["'~에 대한'이 붙은 쪽이 기준량이에요.", "기준량은 기호 : 의 오른쪽에 써요."],
            explain: "'물 5컵**에 대한**'이니 기준량은 물 5컵이에요. 기준량을 오른쪽에 쓰면 $2 : 5$예요.",
          },
        },
      ],
    },
    {
      id: "ratio-value",
      title: "비율: 비를 하나의 수로",
      blocks: [
        {
          type: "widget",
          widget: "E6RatioPerCup",
          params: { a: 2, b: 3 },
          caption: "주황 원액 2컵을 파란 물 3컵에 똑같이 나눠 얹었어요. 원액을 늘리면 물컵 위의 주황 높이는 언제 '1컵' 선을 넘을까요?",
        },
        {
          type: "text",
          md: "원액 컵을 하나씩 똑같이 3조각으로 잘라, 원액 컵마다 물컵 하나에 한 조각씩 얹어요. 원액이 2컵이니 물 1컵 위에는 조각이 2개, 곧 원액 $\\frac{2}{3}$컵이 올라가요. 이렇게 **기준량 1마다 비교하는 양이 얼마인지**를 나타낸 수를 **비율**이라고 해요. 똑같이 나누는 것이니 나눗셈으로 구해요.",
        },
        { type: "math", tex: "\\begin{gathered} (\\text{비율}) = (\\text{비교하는 양}) \\div (\\text{기준량}) \\\\ = \\frac{(\\text{비교하는 양})}{(\\text{기준량})} \\end{gathered}" },
        {
          type: "text",
          md: "$2 : 3$의 비율은 $2 \\div 3 = \\frac{2}{3}$이고, 소수로는 약 $0.67$이에요. (자연수)÷(자연수)의 몫은 분수로 쓸 수 있었죠. 비율은 **분수로도, 소수로도** 나타낼 수 있어요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "원액 : 물 = $3 : 4$일 때, 비율을 분수나 소수로 써 보세요.",
            answer: 3 / 4,
            hints: ["비율 = 비교하는 양 ÷ 기준량", "$3 \\div 4$를 계산해요. 분수로 3/4처럼 써도 돼요."],
            explain: "비교하는 양 3을 기준량 4로 나누면 $3 \\div 4 = \\frac{3}{4} = 0.75$예요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "비율은 **기준량을 1로 볼 때 비교하는 양이 얼마인지**를 나타내요. 그림에서는 **물컵 하나 위의 주황 높이**예요. 비율이 $\\frac{2}{3}$이면 '물 1컵마다 원액 $\\frac{2}{3}$컵꼴'이라는 뜻이고, 높이가 높을수록(비율이 클수록) 진해요.",
        },
      ],
    },
    {
      id: "same-ratio",
      title: "맛이 같은 짝 찾기",
      blocks: [
        {
          type: "widget",
          widget: "E6RatioPerCup",
          params: { a: 4, b: 6, max: 9, compare: { a: 2, b: 3 } },
          caption: "원액 4컵, 물 6컵이에요. 물컵 위 주황 높이를 견본(2 : 3) 점선과 견주어 보세요. 6 : 9로 바꾸면요?",
        },
        {
          type: "text",
          md: "$4 : 6$도, $6 : 9$도 물 1컵 위의 주황 높이가 견본 점선과 똑같아요. 비율을 구하면 모두 $\\frac{2}{3}$이에요. **비율이 같으면 맛도 같아요.**",
        },
        {
          type: "check",
          question: {
            kind: "puzzle",
            prompt: "물이 **9컵**으로 정해져 있어요. 원액을 알맞게 넣어 견본 잔($2 : 3$)과 맛이 같게 만들어 보세요.",
            widget: "RatioMixer",
            params: { a: 1, b: 9, lockB: true, compare: { a: 2, b: 3 }, show: ["ratio"] },
            goal: (s) => {
              const m = mix(s);
              return !!m && m.a * 3 === m.b * 2;
            },
            hints: ["물이 3컵에서 9컵으로 **몇 배**가 되었나요?", "물이 3배가 되었으니 원액도 2컵의 3배만큼 넣어요."],
            explain: "물이 3컵에서 9컵으로 3배가 되었으니 원액도 2컵의 3배인 6컵이에요. $6 : 9$의 비율은 $\\frac{6}{9} = \\frac{2}{3}$로 견본과 같아요.",
          },
        },
        {
          type: "anim",
          anim: "E6RatioSameTaste",
          caption: "같은 수를 곱한 짝과 더한 짝, 색을 견주어 보세요.",
        },
        {
          type: "check",
          key: "same-ratio.see",
          question: {
            kind: "choice",
            prompt: "그림에서 견본에 3컵씩 더 부었더니 진해졌어요. 견본($2 : 3$)과 색이 똑같은 것은 어느 것일까요? (원액 : 물)",
            choices: ["$8 : 12$", "$4 : 5$", "$7 : 8$", "$3 : 2$"],
            answer: 0,
            hints: ["색은 원액이 물의 몇 배인지에 따라 정해져요.", "견본 한 묶음(2컵, 3컵)을 몇 번 부으면 되는지 찾아봐요."],
            explain: "견본 묶음을 4번 부으면 원액 8컵, 물 12컵이라 색이 같아요. $4 : 5$와 $7 : 8$은 양쪽에 같은 컵 수를 **더한** 것이라 더 진해요.",
          },
        },
        {
          type: "callout",
          tone: "idea",
          md: "비의 두 수에 0이 아닌 **같은 수를 곱하거나** **같은 수로 나누어도** 비율은 같아요. 이 성질은 다음 개념인 비례식에서 다시 만나요.",
        },
        {
          type: "callout",
          tone: "warn",
          md: "두 수에 같은 수를 **더하면** 비율이 달라져요. $2 : 3$에 1씩 더한 $3 : 4$는 비율이 $\\frac{3}{4}$으로 커져서 더 진해요. 도입의 '3컵 더 넣기'가 실패한 까닭이에요.",
        },
      ],
    },
    {
      id: "percent",
      title: "백분율: 기준량을 100으로",
      blocks: [
        {
          type: "widget",
          widget: "RatioMixer",
          params: { a: 3, b: 4, show: ["ratio", "rate", "percent"] },
          caption: "'비율' 칸과 '백분율' 칸의 수를 견주어 보세요. 원액과 물을 같은 양으로 맞추면 몇 %일까요? 100%를 넘길 수도 있을까요?",
        },
        {
          type: "text",
          md: "비율은 물 **1**컵마다의 원액이었어요. 물 1컵을 **100**칸으로 잘게 나누어 본다고 생각해 보세요. 비율 $0.75$는 100칸 가운데 75칸이에요. 이렇게 **기준량을 100으로 볼 때의 비율**을 **백분율**이라고 하고, 기호 **%**(퍼센트)를 붙여 $75\\%$라고 써요.",
        },
        { type: "math", tex: "\\begin{gathered} \\frac{3}{4} = \\frac{75}{100} = 0.75 \\\\ \\Longrightarrow\\quad 0.75 \\times 100 = 75\\,(\\%) \\end{gathered}" },
        {
          type: "callout",
          tone: "story",
          title: "생활 속 백분율",
          md: "할인율, 득표율, 휴대 전화 배터리, 강수 확률은 모두 백분율이에요. 기준량이 제각각이어도 100으로 맞춰 놓으니 한눈에 견줄 수 있어요.",
        },
        {
          type: "check",
          question: {
            kind: "numeric",
            prompt: "우리 반 20명 가운데 7명이 안경을 써요. 반 학생 수에 대한 안경 쓴 학생 수의 비율을 백분율로 나타내 보세요.",
            answer: 35,
            unit: "%",
            hints: ["기준량은 반 학생 수 20명, 비교하는 양은 7명이에요.", "비율 $\\frac{7}{20}$에 100을 곱해요."],
            explain: "$\\frac{7}{20} \\times 100 = 35$이니 35%예요. $\\frac{7}{20} = \\frac{35}{100}$로 바꿔 생각해도 같아요.",
          },
        },
        {
          type: "callout",
          tone: "warn",
          md: "비율 $0.5$를 백분율로 나타내면 $5\\%$가 아니라 $50\\%$예요. **100을 곱하는 것**을 잊지 마세요.",
        },
      ],
    },
  ],

  whys: [
    {
      id: "why-not-subtract",
      question: "왜 빼서 비교하면 안 돼요?",
      answer: [
        {
          type: "text",
          md: `빼서 비교하는 것도 틀린 방법은 아니에요. 다만 **알려 주는 것이 달라요.** 뺄셈은 "얼마나 더 많은지", 나눗셈은 "몇 배인지"를 알려 줘요.

원액 2컵·물 3컵과 원액 4컵·물 6컵은 차이가 1컵과 2컵으로 다르지만 맛은 같았어요. 섞인 정도는 '몇 배'가 정하기 때문이에요.`,
        },
      ],
      children: [
        {
          id: "why-when-subtract",
          question: "그럼 뺄셈 비교는 언제 써요?",
          answer: [
            {
              type: "text",
              md: "차이 자체가 궁금할 때요. \"형이 나보다 몇 살 많아?\", \"어제보다 기온이 몇 도 올랐어?\"에는 뺄셈이 딱 맞아요. 질문이 **'얼마나 더?'**면 뺄셈, **'몇 배?'**나 **'얼마나 진해?'**면 나눗셈이에요.",
            },
          ],
        },
        {
          id: "why-division-times",
          question: "나눗셈이 왜 '몇 배'를 알려 줘요?",
          answer: [
            {
              type: "text",
              md: "$6 \\div 2 = 3$은 '6 안에 2가 3번 들어간다', 곧 **'6은 2의 3배'**라는 뜻이에요. 그래서 나눗셈의 몫은 나누는 수를 기준으로 몇 배인지를 말해 줘요. 비율에서 기준량으로 나누는 것도 같은 까닭이에요.",
            },
          ],
          children: [
            {
              id: "why-not-divisible",
              question: "2 ÷ 3처럼 나누어떨어지지 않으면요?",
              answer: [
                {
                  type: "text",
                  md: "그럴 때는 몫을 분수로 나타내요. $2 \\div 3 = \\frac{2}{3}$이니 '2는 3의 $\\frac{2}{3}$배'예요. 1배가 안 되는 '몇 배'도 있는 거예요.",
                },
                {
                  type: "callout",
                  tone: "idea",
                  md: "$(\\text{자연수}) \\div (\\text{자연수})$의 몫은 언제나 분수로 쓸 수 있어요: $a \\div b = \\frac{a}{b}$. 분수로 나누는 감각이 흐릿하다면 뿌리 개념을 다시 만져 보세요.",
                },
              ],
              leadsTo: "e6-fraction-division",
            },
          ],
        },
      ],
    },
    {
      id: "why-base-right",
      question: "왜 기준량을 오른쪽에 써요?",
      answer: [
        {
          type: "text",
          md: "모두가 똑같이 읽도록 정한 **약속**이에요. 약속 덕분에 $2 : 3$을 보면 누구나 '3을 기준으로 2를 본다'고 알 수 있어요. 게다가 비율을 구할 때 $2 : 3 \\to 2 \\div 3$처럼 **쓰인 순서 그대로 나누면** 되니 편해요.",
        },
      ],
      children: [
        {
          id: "why-find-base",
          question: "문장에서 기준량은 어떻게 찾아요?",
          answer: [
            {
              type: "text",
              md: `**'~에 대한'**이 붙은 쪽이 기준량이에요. "반 학생 수에 대한 안경 쓴 학생 수의 비"라면 기준량은 반 학생 수예요.
"~의 몇 배인가?"에서 '~'도 기준량이에요. 헷갈리면 "무엇과 견주고 있지?" 하고 스스로 물어보세요.`,
            },
          ],
          children: [
            {
              id: "why-whole-base",
              question: "전체가 늘 기준량이에요?",
              answer: [
                {
                  type: "text",
                  md: "아니에요. 반 전체와 안경 쓴 학생처럼 **전체와 부분**을 견줄 때가 많지만, 원액과 물처럼 **부분과 부분**을 견줄 수도 있어요.",
                },
                {
                  type: "math",
                  tex: "\\begin{gathered} \\text{물에 대한 원액의 비} \\\\ = 2 : 3 \\\\[6pt] \\text{전체에 대한 원액의 비} \\\\ = 2 : 5 \\end{gathered}",
                },
                {
                  type: "text",
                  md: "원액 2컵, 물 3컵인 같은 잔인데도 무엇을 기준으로 삼느냐에 따라 비가 달라져요.",
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: "why-multiply-same",
      question: "왜 두 수에 같은 수를 곱해도 비율이 같아요?",
      answer: [
        {
          type: "text",
          md: `$2 : 3$을 '원액 2컵 + 물 3컵' **한 묶음**으로 생각해 보세요. $4 : 6$은 그 묶음을 두 번, $6 : 9$는 세 번 넣은 거예요. 똑같은 묶음을 여러 번 넣어도 맛은 그대로죠.

수로 봐도 $\\frac{4}{6} = \\frac{2 \\times 2}{3 \\times 2} = \\frac{2}{3}$이에요.`,
        },
        { type: "widget", widget: "RatioMixer", params: { a: 2, b: 3, show: ["ratio", "rate", "pairs"] }, caption: "짝을 하나 골라 그대로 만들어 보세요. 비율이 바뀌나요?" },
      ],
      children: [
        {
          id: "why-not-add",
          question: "같은 수를 더하면 왜 안 돼요?",
          answer: [
            {
              type: "text",
              md: "더하기는 묶음을 늘리는 게 아니라 재료를 **따로따로 1컵씩** 넣는 거예요. $2 : 3$에 1씩 더하면 $3 : 4$가 되고, 비율은 약 $0.67$에서 $0.75$로 커져요. 원액은 2컵에서 1.5배가 되었는데 물은 3컵에서 $\\frac{4}{3}$배밖에 안 됐거든요.",
            },
            {
              type: "widget",
              widget: "E6RatioPerCup",
              params: { a: 3, b: 4, compare: { a: 2, b: 3 } },
              caption: "3 : 4는 물컵 위 주황 높이가 견본(2 : 3) 점선보다 높아요. 그래서 더 진해요.",
            },
          ],
        },
        {
          id: "why-equal-fraction",
          question: "크기가 같은 분수랑 같은 이야기예요?",
          answer: [
            {
              type: "text",
              md: "맞아요! 비율을 분수로 쓰면, 비율이 같은 비들은 바로 **크기가 같은 분수**가 돼요. $\\frac{2}{3} = \\frac{4}{6} = \\frac{6}{9}$. 분모와 분자에 같은 수를 곱해도 분수의 크기가 그대로인 것과 같은 이유예요.",
            },
          ],
        },
      ],
    },
    {
      id: "why-hundred",
      question: "백분율은 왜 하필 100을 기준으로 해요?",
      answer: [
        {
          type: "text",
          md: "기준량이 제각각이면 비교가 어려워요. '20명 중 7명'과 '25명 중 9명' 중 어느 쪽이 더 많은 편일까요? 둘 다 기준량을 100으로 맞추면 35%와 36%라서 바로 보여요. 100은 십진법을 쓰는 우리에게 다루기 쉬운 수라서 기준으로 자리 잡았어요.",
        },
        {
          type: "callout",
          tone: "history",
          md: "'퍼센트(percent)'는 라틴어 *per centum*, 곧 '100마다'라는 말에서 왔어요. 옛 로마에서는 팔린 물건값의 $\\frac{1}{100}$을 세금으로 걷기도 했어요.",
        },
      ],
      children: [
        {
          id: "why-over-100",
          question: "100%보다 클 수도 있어요?",
          answer: [
            {
              type: "text",
              md: "네. 비교하는 양이 기준량보다 크면 비율이 1보다 크고, 백분율은 100%보다 커요. 작년에 20명이던 동아리가 올해 30명이 되면, 작년 회원 수에 대한 올해 회원 수의 비율은 $\\frac{30}{20} = 1.5$, 곧 **150%**예요.",
            },
          ],
          children: [
            {
              id: "why-under-1",
              question: "그럼 1%보다 작은 백분율도 있어요?",
              answer: [
                {
                  type: "text",
                  md: "있어요. 기준량이 1000이고 비교하는 양이 5라면 비율은 $\\frac{5}{1000} = 0.005$, 100을 곱하면 **0.5%**예요. 아주 작은 비율도 백분율로 나타낼 수 있어요.",
                },
              ],
            },
          ],
        },
      ],
    },
  ],

  challenges: [
    {
      id: "find-base",
      title: "기준량 찾기",
      level: 1,
      question: {
        kind: "choice",
        prompt: "비 $8 : 5$에서 기준량은 어느 것일까요?",
        choices: ["8", "5", "13", "3"],
        answer: 1,
        hints: ["기호 : 의 어느 쪽이 기준량이었는지 떠올려 봐요."],
        explain: "기호 : 의 오른쪽 수가 기준량이에요. $8 : 5$는 '5에 대한 8의 비'이므로 기준량은 5, 비교하는 양은 8이에요.",
      },
    },
    {
      id: "puppy-rate",
      title: "강아지를 키우는 친구들",
      level: 1,
      question: {
        kind: "numeric",
        prompt: "어느 반 25명 가운데 10명이 강아지를 키워요. 반 학생 수에 대한 강아지를 키우는 학생 수의 비율을 소수로 나타내 보세요.",
        answer: 0.4,
        hints: ["기준량은 반 학생 수 25명이에요.", "$10 \\div 25$를 계산해요."],
        explain: "$10 \\div 25 = \\frac{10}{25} = \\frac{2}{5} = 0.4$예요.",
      },
    },
    {
      id: "big-jug",
      title: "16컵짜리 큰 통",
      level: 2,
      question: {
        kind: "puzzle",
        prompt: "견본 레모네이드는 원액 : 물 = $3 : 5$예요. 원액과 물을 합해 **모두 16컵**이 되면서 맛은 견본과 같게 만들어 보세요.",
        widget: "RatioMixer",
        params: { a: 1, b: 1, max: 12, compare: { a: 3, b: 5 }, show: ["ratio"] },
        goal: (s) => {
          const m = mix(s);
          return !!m && m.a * 5 === m.b * 3 && m.a + m.b === 16;
        },
        hints: ["$3 : 5$ 한 묶음은 모두 몇 컵인가요?", "한 묶음이 8컵이니 16컵은 묶음 두 개예요."],
        explain: "$3 : 5$ 한 묶음은 8컵이에요. 16컵은 그 두 배이니 원액 $3 \\times 2 = 6$컵, 물 $5 \\times 2 = 10$컵이에요. $6 : 10$의 비율은 $\\frac{6}{10} = \\frac{3}{5}$으로 견본과 같아요.",
      },
    },
    {
      id: "discount",
      title: "할인율 구하기",
      level: 2,
      question: {
        kind: "numeric",
        prompt: "12000원짜리 티셔츠를 3000원 깎아 준대요. 원래 가격에 대한 깎아 준 금액의 비율, 곧 할인율은 몇 %일까요?",
        answer: 25,
        unit: "%",
        hints: ["기준량은 원래 가격 12000원이에요.", "$\\frac{3000}{12000}$을 간단히 한 뒤 100을 곱해요."],
        explain: "$\\frac{3000}{12000} = \\frac{1}{4} = 0.25$이고, 100을 곱하면 25%예요.",
      },
    },
    {
      id: "which-stronger",
      title: "더 진한 쪽은?",
      level: 3,
      question: {
        kind: "choice",
        prompt: `(가) 원액 3컵 + 물 5컵
(나) 원액 5컵 + 물 8컵
어느 레모네이드가 더 진할까요?`,
        choices: ["(가)가 더 진해요", "(나)가 더 진해요", "맛이 같아요", "양이 달라서 비교할 수 없어요"],
        answer: 1,
        hints: ["두 레모네이드에서 물에 대한 원액의 비율을 각각 구해 봐요.", "$\\frac{3}{5}$과 $\\frac{5}{8}$를 소수로 바꾸면 얼마인가요?"],
        explain:
          "(가)의 비율은 $\\frac{3}{5} = 0.6$, (나)의 비율은 $\\frac{5}{8} = 0.625$예요. 물 1컵마다 들어 있는 원액이 (나) 쪽이 조금 더 많으니 (나)가 더 진해요. 양이 달라도 비율로 바꾸면 견줄 수 있어요.",
      },
    },
  ],

  outro: [
    {
      scene: "kitchen",
      actors: [{ who: "doyun", mood: "surprised" }, { who: "junho", mood: "happy", pose: "point" }],
      prop: { item: "cup", count: 10, label: "원액 4 · 물 6" },
      lines: [
        { who: "doyun", text: "물이 3컵에서 6컵, **2배**니까 원액도 2배인 4컵이네!" },
        { who: "junho", text: "어쩐지 5컵은 너무 진할 것 같더라." },
      ],
    },
    {
      scene: "kitchen",
      actors: [{ who: "harin", mood: "happy", pose: "cheer" }, { who: "minseo", mood: "happy" }],
      lines: [{ who: "harin", text: "맛을 정하는 건 '얼마나 더'가 아니라 **몇 배**구나!" }],
    },
  ],
  summary: {
    picture: { anim: "E6RatioSameTaste" },
    tex: "(\\text{비율}) = \\frac{(\\text{비교하는 양})}{(\\text{기준량})}",
    line: "맛(진하기)을 정하는 건 '얼마나 더'가 아니라 '몇 배'예요.",
  },
};

export default lesson;
