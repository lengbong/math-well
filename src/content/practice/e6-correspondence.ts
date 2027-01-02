import type { PracticeSet } from "@/content/types";
import { choice, josa, josaOnly, need, numeric } from "@/lib/practice";

const NAMES = ["하린", "준우", "서아", "도윤", "지유", "민재", "나은", "시후"];
/** 하나에 k개씩 딸린 것들: □ × k = ○ */
const PER = [
  { thing: "세발자전거", tu: "대", part: "바퀴", pu: "개", k: 3 },
  { thing: "자동차", tu: "대", part: "바퀴", pu: "개", k: 4 },
  { thing: "오리", tu: "마리", part: "다리", pu: "개", k: 2 },
  { thing: "강아지", tu: "마리", part: "다리", pu: "개", k: 4 },
  { thing: "개미", tu: "마리", part: "다리", pu: "개", k: 6 },
  { thing: "문어", tu: "마리", part: "다리", pu: "개", k: 8 },
  { thing: "삼각형", tu: "개", part: "변", pu: "개", k: 3 },
  { thing: "오각형", tu: "개", part: "꼭짓점", pu: "개", k: 5 },
  { thing: "육각형", tu: "개", part: "변", pu: "개", k: 6 },
  { thing: "달걀판", tu: "판", part: "달걀", pu: "개", k: 10 },
];
/** 이어 붙이며 늘어나는 모양: ○ = □ × a + b */
const GROW = [
  { intro: "막대로 정사각형을 옆으로 이어 붙여 만들어요", one: "정사각형", ou: "개", many: "막대", mu: "개", a: 3, b: 1, why: "정사각형이 하나 늘 때마다 막대가 3개씩 늘고, 맨 처음에 세로 막대 1개가 더 있어요" },
  { intro: "막대로 삼각형을 옆으로 이어 붙여 만들어요", one: "삼각형", ou: "개", many: "막대", mu: "개", a: 2, b: 1, why: "삼각형이 하나 늘 때마다 막대가 2개씩 늘고, 맨 처음에 막대 1개가 더 있어요" },
  { intro: "네모난 탁자를 한 줄로 이어 붙이고 둘레에 의자를 놓아요", one: "탁자", ou: "개", many: "의자", mu: "개", a: 2, b: 2, why: "탁자마다 위아래로 의자가 2개씩 놓이고, 줄의 양 끝에 2개가 더 있어요" },
  { intro: "막대로 오각형을 옆으로 이어 붙여 만들어요", one: "오각형", ou: "개", many: "막대", mu: "개", a: 4, b: 1, why: "오각형이 하나 늘 때마다 막대가 4개씩 늘고, 맨 처음에 막대 1개가 더 있어요" },
  { intro: "막대로 육각형을 옆으로 이어 붙여 만들어요", one: "육각형", ou: "개", many: "막대", mu: "개", a: 5, b: 1, why: "육각형이 하나 늘 때마다 막대가 5개씩 늘고, 맨 처음에 막대 1개가 더 있어요" },
];

const set: PracticeSet = {
  conceptId: "e6-correspondence",
  templates: [
    {
      id: "apply-rule",
      title: "식에 수를 넣어 구하기",
      level: 1,
      make: (r) => {
        const t = r.pick(PER);
        const n = r.int(6, 25);
        return numeric({
          prompt: `${t.thing}의 수를 □, ${t.part}의 수를 ○라고 하면 ○ = □ × ${josa(t.k, "이에요/예요")}. ${josa(t.thing, "이/가")} ${n}${t.tu}일 때 ${josa(t.part, "은/는")} 모두 몇 ${t.pu}일까요?`,
          answer: n * t.k,
          unit: t.pu,
          hints: [`□가 ${t.thing}의 수예요. □에 ${josa(n, "을/를")} 넣어요.`],
          explain: `□에 ${josa(n, "을/를")} 넣으면 ○ = ${n} × ${t.k} = ${n * t.k}이니 ${josa(t.part, "은/는")} ${n * t.k}${t.pu}예요.`,
        });
      },
    },
    {
      id: "table-to-formula",
      title: "표를 보고 식 세우기",
      level: 1,
      make: (r) => {
        const s = r.int(1, 5);
        const xs = [s, s + 1, s + 2, s + 3];
        const times = r.bool();
        const k = times ? r.int(2, 9) : r.int(2, 15);
        const ys = xs.map((x) => (times ? x * k : x + k));
        const correct = times ? `○ = □ × ${k}` : `○ = □ + ${k}`;
        const first = ys[0] - xs[0];
        const wrong = times
          ? [`○ = □ + ${first}`, `□ = ○ × ${k}`, `○ = □ + ${k}`, `○ = □ × ${k + 1}`, `○ = □ ÷ ${k}`]
          : [...(ys[0] % xs[0] === 0 && xs[0] > 0 ? [`○ = □ × ${ys[0] / xs[0]}`] : []), `□ = ○ + ${k}`, `○ = □ + ${k + 1}`, `○ = □ × ${k}`, `○ = □ - ${k}`];
        const trap = times ? `'+ ${first}'${josaOnly(first, "은/는")} 첫 칸에서만 맞아요.` : ys[0] % xs[0] === 0 ? `'× ${ys[0] / xs[0]}'${josaOnly(ys[0] / xs[0], "은/는")} 첫 칸에서만 맞아요.` : "";
        need(!(times && first === k) && !(!times && ys[0] / xs[0] === k));
        return choice(r, {
          prompt: `□와 ○ 사이의 대응표예요.\n□: ${xs.join(", ")}\n○: ${ys.join(", ")}\n두 양 사이의 대응 관계를 나타낸 식은 무엇일까요?`,
          correct,
          wrong: wrong.map((w) => w.replace(" - ", " − ")),
          hints: ["□가 1 커질 때 ○는 얼마씩 커지나요?", "표의 한 칸만 보지 말고 모든 칸에 맞는 식을 찾아요."],
          explain: times
            ? `모든 칸에서 ○는 □의 ${k}배예요($${xs[0]} \\times ${k} = ${ys[0]}$, $${xs[3]} \\times ${k} = ${ys[3]}$). 그래서 ${josa(correct, "이에요/예요")}. ${trap}`.trim()
            : `모든 칸에서 ○는 □보다 ${k} 커요($${xs[0]} + ${k} = ${ys[0]}$, $${xs[3]} + ${k} = ${ys[3]}$). 그래서 ${josa(correct, "이에요/예요")}. ${trap}`.trim(),
        });
      },
    },
    {
      id: "reverse-rule",
      title: "○를 알고 □ 구하기",
      level: 1,
      make: (r) => {
        const t = r.pick(PER);
        const n = r.int(7, 30);
        return numeric({
          prompt: `${t.thing}의 수를 □, ${t.part}의 수를 ○라고 하면 ○ = □ × ${josa(t.k, "이에요/예요")}. ${josa(t.part, "이/가")} 모두 ${n * t.k}${t.pu}라면 ${josa(t.thing, "은/는")} 몇 ${t.tu}일까요?`,
          answer: n,
          unit: t.tu,
          hints: ["이번에는 ○를 알고 □를 구해야 해요.", `□ = ○ ÷ ${josa(t.k, "으로/로")} 바꿔 생각해요.`],
          explain: `□ = ○ ÷ ${t.k} = ${n * t.k} ÷ ${t.k} = ${n}이니 ${josa(t.thing, "은/는")} ${josa(`${n}${t.tu}`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "age-difference",
      title: "나이의 대응 관계",
      level: 2,
      make: (r) => {
        const who = r.pick(NAMES);
        const older = r.pick([
          { name: "어머니", lo: 26, hi: 34 },
          { name: "아버지", lo: 27, hi: 36 },
          { name: "이모", lo: 18, hi: 28 },
          { name: "삼촌", lo: 15, hi: 27 },
          { name: "선생님", lo: 20, hi: 38 },
        ]);
        const age = r.int(10, 13);
        const gap = r.int(older.lo, older.hi);
        const forward = r.bool();
        const later = age + r.int(5, 20);
        return numeric({
          prompt: forward
            ? `올해 ${josa(who, "은/는")} ${age}살, ${josa(older.name, "은/는")} ${age + gap}살이에요. ${josa(who, "이/가")} ${later}살이 되면 ${josa(older.name, "은/는")} 몇 살일까요?`
            : `올해 ${josa(who, "은/는")} ${age}살, ${josa(older.name, "은/는")} ${age + gap}살이에요. ${josa(older.name, "이/가")} ${later + gap}살이 되면 ${josa(who, "은/는")} 몇 살일까요?`,
          answer: forward ? later + gap : later,
          unit: "살",
          hints: ["두 사람의 나이 차이는 해가 바뀌어도 변하지 않아요.", `나이 차이는 $${age + gap} - ${age}$(살)이에요.`],
          explain: forward
            ? `${josa(older.name, "은/는")} ${who}보다 늘 $${age + gap} - ${age} = ${gap}$(살) 많아요. ${who}의 나이를 □, ${older.name}의 나이를 ○라고 하면 ○ = □ + ${gap}이니 $${later} + ${gap} = ${later + gap}$(살)이에요.`
            : `${josa(older.name, "은/는")} ${who}보다 늘 $${age + gap} - ${age} = ${gap}$(살) 많아요. ${who}의 나이를 □, ${older.name}의 나이를 ○라고 하면 □ = ○ − ${gap}이니 $${later + gap} - ${gap} = ${later}$(살)이에요.`,
        });
      },
    },
    {
      id: "growing-pattern",
      title: "이어 붙인 모양의 규칙",
      level: 2,
      make: (r) => {
        const g = r.pick(GROW);
        const n = r.int(6, 30);
        const v = (x: number) => x * g.a + g.b;
        return numeric({
          prompt: `${g.intro}. ${josa(g.one, "이/가")} 1${g.ou}일 때 ${josa(g.many, "은/는")} ${v(1)}${g.mu}, 2${g.ou}일 때 ${v(2)}${g.mu}, 3${g.ou}일 때 ${v(3)}${g.mu}예요. ${josa(g.one, "이/가")} ${n}${g.ou}일 때 ${josa(g.many, "은/는")} 몇 ${g.mu}일까요?`,
          answer: v(n),
          unit: g.mu,
          hints: [`${josa(g.one, "이/가")} 1${g.ou} 늘 때 ${josa(g.many, "은/는")} 몇 ${g.mu}씩 늘어나나요?`, `'× ${g.a}'만으로는 모자라요. 모든 칸에 맞도록 더할 수를 찾아요.`],
          explain: `${g.why}. ${g.one} 수를 □, ${g.many} 수를 ○라고 하면 ○ = □ × ${g.a} + ${josa(g.b, "이에요/예요")}. $${n} \\times ${g.a} + ${g.b} = ${v(n)}$이니 ${v(n)}${g.mu}예요.`,
        });
      },
    },
    {
      id: "rule-box",
      title: "규칙 상자의 식 찾기",
      level: 2,
      make: (r) => {
        const a = r.int(2, 7);
        const b = r.int(1, 9);
        const v = (x: number) => x * a + b;
        const correct = `○ = □ × ${a} + ${b}`;
        return choice(r, {
          prompt: `수를 넣으면 규칙에 따라 다른 수가 나오는 상자가 있어요. 1을 넣으면 ${v(1)}, 2를 넣으면 ${v(2)}, 3을 넣으면 ${josa(v(3), "이/가")} 나와요. 넣은 수를 □, 나온 수를 ○라고 할 때 알맞은 식은 무엇일까요?`,
          correct,
          wrong: [`○ = □ + ${v(1) - 1}`, `○ = □ × ${v(1)}`, `○ = □ × ${a}`, `○ = □ × ${a + 1} + ${b - 1}`.replace(" + 0", ""), `○ = □ × ${a - 1} + ${b + 1}`.replace("× 1 ", "")],
          hints: ["넣는 수가 1 커질 때 나오는 수는 얼마씩 커지나요? 그 수가 곱하는 수예요.", "곱한 다음 얼마를 더해야 나온 수와 같아지는지 찾아요. 세 칸 모두 확인해요."],
          explain: `넣는 수가 1 커질 때마다 나오는 수가 ${a}씩 커지니 □ × ${josa(a, "이/가")} 들어 있어요. $1 \\times ${a} = ${a}$인데 나온 수는 ${v(1)}이니 ${josa(b, "을/를")} 더해요. ${correct}에 넣어 보면 $2 \\times ${a} + ${b} = ${v(2)}$, $3 \\times ${a} + ${b} = ${v(3)}$${josaOnly(v(3), "으로/로")} 모두 맞아요.`,
        });
      },
    },
    {
      id: "same-relation",
      title: "같은 관계를 나타낸 식",
      level: 2,
      make: (r) => {
        const op = r.pick(["×", "+", "−"] as const);
        const k = op === "×" ? r.int(2, 12) : r.int(2, 20);
        const given = `○ = □ ${op} ${k}`;
        const inv = { "×": "÷", "+": "−", "−": "+" }[op];
        const correct = `□ = ○ ${inv} ${k}`;
        const others = ["×", "÷", "+", "−"].filter((o) => o !== inv);
        const how = {
          "×": `○가 □의 ${k}배이면, □는 ○를 ${josa(k, "으로/로")} 나눈 수예요`,
          "+": `○가 □보다 ${k} 크면, □는 ○보다 ${k} 작아요`,
          "−": `○가 □보다 ${k} 작으면, □는 ○보다 ${k} 커요`,
        }[op];
        const x = r.int(3, 9) + (op === "−" ? k : 0);
        const y = op === "×" ? x * k : op === "+" ? x + k : x - k;
        return choice(r, {
          prompt: `□와 ○ 사이의 대응 관계를 ${josa(given, "으로/로")} 나타냈어요. 같은 대응 관계를 나타낸 식은 무엇일까요?`,
          correct,
          wrong: [`□ = ○ ${op} ${k}`, `○ = □ ${inv} ${k}`, ...others.filter((o) => o !== op).map((o) => `□ = ○ ${o} ${k}`)],
          hints: ["같은 대응 관계를 ○ 쪽에서 거꾸로 본 식을 찾아요.", `□에 ${josa(x, "을/를")} 넣어 ○를 구한 다음, 그 두 수가 보기의 식에도 맞는지 확인해요.`],
          explain: `${how}. 그래서 ${josa(correct, "이에요/예요")}. □가 ${x}일 때 ○는 ${y}인데, 이 두 수를 넣으면 ${josa(correct.replace("□", String(x)).replace("○", String(y)), "으로/로")} 맞아요.`,
        });
      },
    },
    {
      id: "reverse-two-step",
      title: "두 단계 식에서 □ 구하기",
      level: 3,
      make: (r) => {
        const g = r.pick(GROW);
        const n = r.int(8, 40);
        const total = n * g.a + g.b;
        return numeric({
          prompt: `${g.intro}. ${g.one} 수(□)와 ${g.many} 수(○) 사이에는 ○ = □ × ${g.a} + ${g.b}인 관계가 있어요. ${josa(g.many, "이/가")} ${total}${g.mu}라면 ${josa(g.one, "은/는")} 몇 ${g.ou}일까요?`,
          answer: n,
          unit: g.ou,
          hints: [`○가 ${josa(total, "이/가")} 되려면 □ × ${josa(g.a, "은/는")} 얼마여야 할까요?`, `먼저 ${josa(g.b, "을/를")} 빼고, 그다음 ${josa(g.a, "으로/로")} 나눠요.`],
          explain: `□ × ${g.a} + ${g.b} = ${josa(total, "이/가")} 되려면 □ × ${g.a} = ${total - g.b}이고, □ = ${total - g.b} ÷ ${g.a} = ${josa(n, "이에요/예요")}. 확인하면 $${n} \\times ${g.a} + ${g.b} = ${total}$(${g.mu})로 맞아요.`,
        });
      },
    },
    {
      id: "one-more-one-less",
      title: "자른 횟수와 도막 수",
      level: 3,
      make: (r) => {
        if (r.bool()) {
          const pieces = r.int(5, 16);
          const t = r.int(3, 9);
          const thing = r.pick(["통나무", "긴 철근", "가래떡", "긴 대나무"]);
          return numeric({
            prompt: `${josa(thing, "을/를")} 한 번 자르는 데 ${t}분이 걸려요. 쉬지 않고 잘라서 ${pieces}도막으로 나누려면 모두 몇 분이 걸릴까요?`,
            answer: (pieces - 1) * t,
            unit: "분",
            hints: ["1번 자르면 2도막, 2번 자르면 3도막이에요. 자른 횟수와 도막 수 사이의 규칙을 찾아요.", "자른 횟수를 □, 도막 수를 ○라고 하면 ○ = □ + 1이에요."],
            explain: `도막 수는 자른 횟수보다 늘 1 커요(○ = □ + 1). ${pieces}도막이 되려면 $${pieces} - 1 = ${pieces - 1}$(번) 잘라야 하니 $${pieces - 1} \\times ${t} = ${(pieces - 1) * t}$(분)이 걸려요.`,
          });
        }
        const gap = r.int(3, 9);
        const gaps = r.int(6, 20);
        const [thing, verb, unit] = r.pick([
          ["나무", "심으려고", "그루"],
          ["가로등", "세우려고", "개"],
          ["깃발", "꽂으려고", "개"],
          ["화분", "놓으려고", "개"],
        ]);
        return numeric({
          prompt: `길이가 ${gap * gaps} m인 곧은 길의 한쪽에 처음부터 끝까지 ${gap} m 간격으로 ${josa(thing, "을/를")} ${verb} 해요. ${josa(thing, "은/는")} 모두 몇 ${unit} 필요할까요?`,
          answer: gaps + 1,
          unit,
          hints: ["먼저 간격이 몇 군데 생기는지 구해요.", `간격이 1군데면 ${josa(thing, "은/는")} 2${unit}, 2군데면 3${unit}예요. 간격 수를 □, ${thing} 수를 ○라고 하면 ○ = □ + 1이에요.`],
          explain: `간격은 $${gap * gaps} \\div ${gap} = ${gaps}$(군데)예요. 길의 처음과 끝에도 하나씩 있으니 ${thing} 수는 간격 수보다 1 커요(○ = □ + 1). $${gaps} + 1 = ${gaps + 1}$(${unit})예요.`,
        });
      },
    },
  ],
};
export default set;
