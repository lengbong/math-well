import type { PracticeSet } from "@/content/types";
import { choice, comma, josa, linear, need, num, numeric, paren, pickOne, poly, signed, term, type Rng } from "@/lib/practice";

const PAIRS: [string, string][] = [["a", "b"], ["x", "y"], ["b", "c"], ["a", "x"], ["p", "q"], ["m", "n"]];
/** 계수 × (대입한 수): 첫 항이면 부호를 붙인 채로, 아니면 "+ 3 \times (-2)"처럼 이어 붙인다. 계수 1은 숨긴다 */
function ct(c: number, px: string, first: boolean): string {
  const body = Math.abs(c) === 1 ? px : `${Math.abs(c)} \\times ${px}`;
  if (first) return c < 0 ? (Math.abs(c) === 1 ? `(-1) \\times ${px}` : `-${body}`) : body;
  return `${c < 0 ? "-" : "+"} ${body}`;
}

/** 식 세우기 문제의 장면들 */
function story(r: Rng): { prompt: string; correct: string; wrong: string[]; explain: string } {
  const kind = r.int(0, 5);
  if (kind === 0) {
    const p = r.int(5, 15) * 100;
    const q = r.int(8, 20) * 100;
    need(p !== q);
    return {
      prompt: `한 개에 ${comma(p)}원인 빵 $x$개와 ${comma(q)}원짜리 우유 1개를 샀어요. 내야 할 돈을 식으로 나타낸 것은 어느 것일까요?`,
      correct: `$(${p}x + ${q})$원`,
      wrong: [`$(${p} + x + ${q})$원`, `$${p + q}x$원`, `$(${p}x - ${q})$원`, `$(${q}x + ${p})$원`],
      explain: `빵값은 $${p} \\times x = ${p}x$(원)이에요. 여기에 우유값 ${comma(q)}원을 더하면 $(${p}x + ${q})$원이에요. $x = 2$를 넣어 보면 $${p * 2} + ${q} = ${p * 2 + q}$(원)으로 실제 계산과 맞아요.`,
    };
  }
  if (kind === 1) {
    const n = r.int(2, 6);
    const m = r.pick([5000, 10000, 20000]);
    return {
      prompt: `한 권에 $a$원인 공책 ${n}권을 사고 ${comma(m)}원을 냈어요. 거스름돈을 식으로 나타낸 것은 어느 것일까요?`,
      correct: `$(${m} - ${n}a)$원`,
      wrong: [`$(${n}a - ${m})$원`, `$(${m} - a - ${n})$원`, `$${n}(${m} - a)$원`, `$(${m} + ${n}a)$원`],
      explain: `공책값은 $a \\times ${n} = ${n}a$(원)이에요. 거스름돈은 낸 돈에서 공책값을 뺀 $(${m} - ${n}a)$원이에요.`,
    };
  }
  if (kind === 2) {
    const [n, name] = r.pick<[number, string]>([[3, "정삼각형"], [4, "정사각형"], [5, "정오각형"], [6, "정육각형"], [8, "정팔각형"]]);
    const v = r.pick(["a", "x"]);
    return {
      prompt: `한 변의 길이가 $${v}$ cm인 ${name}의 둘레를 식으로 나타낸 것은 어느 것일까요?`,
      correct: `$${n}${v}$ cm`,
      wrong: [`$(${v} + ${n})$ cm`, `$${v}^{${n}}$ cm`, `$\\frac{${v}}{${n}}$ cm`],
      explain: `${name}은 길이가 같은 변이 ${n}개예요. 둘레는 $${v} \\times ${n}$이고, 수를 앞에 쓰고 곱셈 기호를 생략하면 $${n}${v}$ cm예요.`,
    };
  }
  if (kind === 3) {
    const [how, v] = r.pick<[string, number]>([["걸어서", r.int(3, 5)], ["자전거를 타고", r.int(12, 24)], ["자동차를 타고", r.int(12, 20) * 5]]);
    return {
      prompt: `${how} 시속 ${v} km로 $t$시간 동안 간 거리를 식으로 나타낸 것은 어느 것일까요?`,
      correct: `$${v}t$ km`,
      wrong: [`$(${v} + t)$ km`, `$\\frac{${v}}{t}$ km`, `$\\frac{t}{${v}}$ km`],
      explain: `(거리) = (속력) × (시간)이에요. $${v} \\times t$에서 곱셈 기호를 생략하면 $${v}t$ km예요.`,
    };
  }
  if (kind === 4) {
    const n = r.int(3, 8);
    const p = r.int(5, 30) * 1000;
    return {
      prompt: `${n}명이 $x$원씩 모아 ${comma(p)}원짜리 선물을 샀어요. 선물을 사고 남은 돈을 식으로 나타낸 것은 어느 것일까요?`,
      correct: `$(${n}x - ${p})$원`,
      wrong: [`$(${p} - ${n}x)$원`, `$(${n} + x - ${p})$원`, `$${n}(x - ${p})$원`],
      explain: `모은 돈은 $x \\times ${n} = ${n}x$(원)이에요. 여기에서 선물값 ${comma(p)}원을 빼면 남은 돈은 $(${n}x - ${p})$원이에요.`,
    };
  }
  const n = r.int(2, 7);
  const len = r.int(10, 40) * 5;
  return {
    prompt: `길이가 ${len} cm인 끈에서 $x$ cm씩 ${n}번 잘라 냈어요. 남은 끈의 길이를 식으로 나타낸 것은 어느 것일까요?`,
    correct: `$(${len} - ${n}x)$ cm`,
    wrong: [`$(${len} - x - ${n})$ cm`, `$${n}(${len} - x)$ cm`, `$(${n}x - ${len})$ cm`],
    explain: `잘라 낸 길이는 모두 $x \\times ${n} = ${n}x$(cm)예요. 처음 길이에서 빼면 남은 끈은 $(${len} - ${n}x)$ cm예요.`,
  };
}

const NOTATION: { s: string; ok: boolean; why: string }[] = [
  { s: "$0.1 \\times a$는 곱셈 기호를 생략하여 $0.a$로 써요.", ok: false, why: "$0.1 \\times a = 0.1a$예요. 1을 생략하는 것은 곱하는 수가 딱 1이거나 $-1$일 때뿐이에요." },
  { s: "$a \\times a \\times a$는 $3a$로 써요.", ok: false, why: "같은 문자의 곱은 거듭제곱으로 나타내요. $a \\times a \\times a = a^3$이고, $3a$는 $a + a + a$예요." },
  { s: "$1 \\times x$는 $x$로 써요.", ok: true, why: "1과의 곱에서는 1을 생략해요. 그래서 $1 \\times x = x$예요." },
  { s: "$(-1) \\times x$는 $-x$로 써요.", ok: true, why: "$-1$과의 곱에서도 1을 생략하고 부호만 남겨 $-x$로 써요." },
  { s: "$x \\times 3$은 $x3$으로 써요.", ok: false, why: "수와 문자의 곱에서는 수를 문자 앞에 써요. $x \\times 3 = 3x$예요." },
  { s: "$a \\div 5$는 $\\frac{a}{5}$로 써요.", ok: true, why: "나눗셈은 나눗셈 기호를 쓰지 않고 분수 꼴로 나타내요." },
  { s: "$3 \\times a + 2$는 $5a$로 써요.", ok: false, why: "곱셈 기호만 생략할 수 있어요. $3 \\times a + 2 = 3a + 2$이고, 덧셈 기호는 생략하지 않아요." },
  { s: "$b \\times a$는 $ab$로 써요.", ok: true, why: "문자끼리의 곱은 곱셈 기호를 생략하고 알파벳 순서로 써요." },
  { s: "$x \\times x$는 $2x$로 써요.", ok: false, why: "같은 문자의 곱은 거듭제곱으로 나타내요. $x \\times x = x^2$이고, $2x$는 $x + x$예요." },
  { s: "$a \\div b$는 $\\frac{b}{a}$로 써요.", ok: false, why: "나누는 수가 분모로 가요. $a \\div b = \\frac{a}{b}$예요." },
  { s: "$2 \\times (a + b)$는 $2(a + b)$로 써요.", ok: true, why: "수와 괄호의 곱에서도 곱셈 기호를 생략하고 수를 괄호 앞에 써요." },
  { s: "$x = -2$일 때 $x^2$의 값은 $-4$예요.", ok: false, why: "음수는 괄호로 감싸서 넣어요. $(-2)^2 = (-2) \\times (-2) = 4$예요." },
  { s: "$x = -3$일 때 $-x$의 값은 $3$이에요.", ok: true, why: "$-x = (-1) \\times x$예요. $x = -3$을 넣으면 $(-1) \\times (-3) = 3$이에요." },
  { s: "$a \\times (-3)$은 $-3a$로 써요.", ok: true, why: "수를 문자 앞에 쓰고 곱셈 기호를 생략하면 $-3a$예요." },
  { s: "$a \\times b \\div c$는 $\\frac{ab}{c}$로 써요.", ok: true, why: "앞에서부터 차례로 $a \\times b = ab$, 이것을 $c$로 나누니 $\\frac{ab}{c}$예요." },
  { s: "$a \\div b \\times c$는 $\\frac{a}{bc}$로 써요.", ok: false, why: "앞에서부터 차례로 계산해요. $a \\div b = \\frac{a}{b}$에 $c$를 곱하면 $\\frac{ac}{b}$예요." },
];

const set: PracticeSet = {
  conceptId: "m1-variables",
  templates: [
    {
      id: "omit-times",
      title: "곱셈 기호 생략하기",
      level: 1,
      make: (r) => {
        const [u, w] = r.pick(PAIRS);
        const k = r.nonzero(-9, 9);
        const kt = k < 0 ? `(${k})` : `${k}`;
        const kind = r.int(0, 9);
        let factors: string[];
        let correct: string;
        let wrong: string[];
        let rule: string;
        if (kind <= 5) {
          factors = r.shuffle([u, w, kt]);
          need(factors.join("") !== [kt, u, w].join(""));
          correct = term(k, u + w);
          wrong = [`${w}${u}${kt}`, Math.abs(k) === 1 ? `${k}${u}${w}` : term(k, w + u), `${u}${w} ${signed(k)}`, `${kt}${w}${u}`];
          rule = "수를 맨 앞에 쓰고, 문자는 알파벳 순서로 써요.";
        } else if (kind <= 8) {
          need(Math.abs(k) >= 2);
          factors = r.shuffle([u, u, kt]);
          correct = term(k, `${u}^2`);
          wrong = [term(2 * k, u), term(k, u), `2${u} ${signed(k)}`, `${u}${u}${kt}`];
          rule = "수를 맨 앞에 쓰고, 같은 문자의 곱은 거듭제곱으로 나타내요.";
        } else {
          factors = r.pick([[u, w, u], [w, u, u], [u, u, w]]);
          correct = `${u}^2${w}`;
          wrong = [`2${u}${w}`, `${u}${w}^2`, factors.join(""), `${u}^2 + ${w}`];
          rule = "같은 문자의 곱은 거듭제곱으로 나타내고, 문자는 알파벳 순서로 써요.";
        }
        const expr = factors.join(" \\times ");
        return choice(r, {
          prompt: `${josa(`$${expr}$`, "을/를")} 곱셈 기호를 생략하여 나타낸 것은 어느 것일까요?`,
          correct: `$${correct}$`,
          wrong: wrong.map((t) => `$${t}$`),
          hints: ["수는 문자 앞에 써요.", "문자는 알파벳 순서로 쓰고, 같은 문자의 곱은 거듭제곱으로 나타내요."],
          explain: `${rule} 그래서 $${expr}$의 곱셈 기호를 생략하면 $${correct}$ 꼴이 돼요.${Math.abs(k) === 1 && kind <= 5 ? " 1은 생략해요." : ""}`,
        });
      },
    },
    {
      id: "value-linear",
      title: "식의 값 구하기",
      level: 1,
      make: (r) => {
        const v = r.pick(["x", "a", "y"]);
        const a = r.nonzero(-6, 6);
        const b = r.nonzero(-9, 9);
        const x = r.bool(0.65) ? -r.int(1, 6) : r.int(2, 6);
        const ans = a * x + b;
        need(Math.abs(a) >= 2 || r.bool(0.3));
        const constFirst = r.bool(0.35) && b > 0;
        const expr = constFirst ? linear([[b, ""], [a, v]]) : linear([[a, v], [b, ""]]);
        const px = paren(x);
        const work = constFirst ? `${b} ${ct(a, px, false)} = ${b} ${signed(a * x)} = ${ans}` : `${ct(a, px, true)} ${signed(b)} = ${a * x} ${signed(b)} = ${ans}`;
        return numeric({
          prompt: `$${v} = ${x}$일 때, $${expr}$의 값을 구하세요.`,
          answer: ans,
          hints: ["생략된 곱셈 기호를 다시 쓰고, 문자 자리에 수를 넣어요.", x < 0 ? "음수를 넣을 때는 괄호로 감싸요." : "곱셈을 먼저 계산해요."],
          explain: `문자 $${v}$ 자리에 ${josa(`$${x}$`, "을/를")} 넣어요. ${josa(`$${work}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "write-expression",
      title: "문자를 써서 식 세우기",
      level: 1,
      make: (r) => {
        const s = story(r);
        return choice(r, {
          prompt: s.prompt,
          correct: s.correct,
          wrong: s.wrong,
          hints: ["문자 자리에 2나 3 같은 수를 넣어 계산해 본 뒤, 그 수를 다시 문자로 바꿔요.", "곱셈 기호는 생략하고 수를 문자 앞에 써요."],
          explain: s.explain,
        });
      },
    },
    {
      id: "omit-division",
      title: "나눗셈 기호 생략하기",
      level: 2,
      make: (r) => {
        const [u, w] = r.pick(PAIRS);
        const k = r.int(2, 9);
        const kind = r.int(0, 5);
        const f = (top: string, bottom: string) => `\\frac{${top}}{${bottom}}`;
        let expr: string;
        let correct: string;
        let wrong: string[];
        let why: string;
        if (kind === 0) {
          expr = `${u} \\div ${w} \\times ${k}`;
          correct = f(`${k}${u}`, w);
          wrong = [f(u, `${k}${w}`), f(`${k}${w}`, u), f(`${u}${w}`, `${k}`)];
          why = `앞에서부터 차례로 계산해요. $${u} \\div ${w} = ${f(u, w)}$이고, 여기에 ${k}를 곱하면 분자에 곱해져요.`.replace(`${k}를`, josa(k, "을/를"));
        } else if (kind === 1) {
          expr = `${u} \\div (${w} \\times ${k})`;
          correct = f(u, `${k}${w}`);
          wrong = [f(`${k}${u}`, w), f(`${u}${w}`, `${k}`), f(`${k}${w}`, u)];
          why = `괄호 안을 먼저 계산하면 ${josa(`$${w} \\times ${k} = ${k}${w}$`, "이에요/예요")}. $${u}$를 이것으로 나누니 괄호 안 전체가 분모로 가요.`.replace(`$${u}$를`, josa(`$${u}$`, "을/를"));
        } else if (kind === 2) {
          expr = `(${u} + ${w}) \\div ${k}`;
          correct = f(`${u} + ${w}`, `${k}`);
          wrong = [`${u} + ${f(w, `${k}`)}`, f(`${k}`, `${u} + ${w}`), `${k}(${u} + ${w})`];
          why = `괄호 안 전체를 ${k}로 나누니, 괄호 안 전체가 분자로 가요.`.replace(`${k}로`, josa(k, "으로/로"));
        } else if (kind === 3) {
          expr = `${u} \\div ${k} + ${w}`;
          correct = `${f(u, `${k}`)} + ${w}`;
          wrong = [f(u, `${k} + ${w}`), f(`${u} + ${w}`, `${k}`), `${f(`${k}`, u)} + ${w}`];
          why = `나눗셈을 덧셈보다 먼저 계산해요. $${u} \\div ${k} = ${f(u, `${k}`)}$이고, 덧셈 기호는 생략하지 않아요.`;
        } else if (kind === 4) {
          expr = `${u} \\div ${w} \\div ${k}`;
          correct = f(u, `${k}${w}`);
          wrong = [f(`${k}${u}`, w), f(`${u}${w}`, `${k}`), f(`${k}${w}`, u)];
          why = `앞에서부터 차례로 계산해요. $${u} \\div ${w} = ${f(u, w)}$이고, 이것을 다시 ${k}로 나누면 분모에 곱해져요.`.replace(`${k}로`, josa(k, "으로/로"));
        } else {
          expr = `${u} \\times ${k} \\div ${w}`;
          correct = f(`${k}${u}`, w);
          wrong = [f(u, `${k}${w}`), f(`${k}${w}`, u), f(w, `${k}${u}`)];
          why = `앞에서부터 차례로 계산해요. $${u} \\times ${k} = ${k}${u}$이고, 이것을 $${w}$로 나누면 분모로 가요.`.replace(`$${w}$로`, josa(`$${w}$`, "으로/로"));
        }
        return choice(r, {
          prompt: `${josa(`$${expr}$`, "을/를")} 곱셈 기호와 나눗셈 기호를 생략하여 나타낸 것은 어느 것일까요?`,
          correct: `$${correct}$`,
          wrong: wrong.map((t) => `$${t}$`),
          hints: ["나눗셈은 분수 꼴로 나타내요. 나누는 수가 분모로 가요.", "괄호가 없으면 앞에서부터 차례로 계산해요."],
          explain: `${why} 그래서 $${correct}$ 꼴이 돼요.`,
        });
      },
    },
    {
      id: "value-square",
      title: "제곱이 있는 식의 값",
      level: 2,
      make: (r) => {
        const v = r.pick(["x", "a"]);
        const lead = r.pick([1, 1, -1, 2, 3, -2]);
        const b = r.int(-5, 5);
        const c = r.int(-6, 6);
        const x = r.bool(0.75) ? -r.int(1, 4) : r.int(2, 4);
        need((b !== 0 || c !== 0) && !(b !== 0 && c !== 0 && r.bool(0.5)));
        const ans = lead * x * x + b * x + c;
        const px = paren(x);
        const sq = `${px}^{2}`;
        const first = lead === 1 ? sq : lead === -1 ? `-${sq}` : `${lead} \\times ${sq}`;
        const work = [first, b !== 0 ? ct(b, px, false) : "", signed(c)].filter(Boolean).join(" ");
        const vals = [`${lead * x * x}`, signed(b * x), signed(c)].filter(Boolean).join(" ");
        return numeric({
          prompt: `$${v} = ${x}$일 때, $${poly([lead, b, c], v)}$의 값을 구하세요.`,
          answer: ans,
          hints: [x < 0 ? `음수는 괄호로 감싸서 넣어요. $${v}^{2}$은 $(${x})^{2}$이에요.` : `$${v}^{2}$은 ${josa(`$${x} \\times ${x}$`, "이에요/예요")}.`, "거듭제곱 → 곱셈 → 덧셈과 뺄셈의 순서로 계산해요."],
          explain: `$${v}$ 자리에 ${josa(`$${x}$`, "을/를")} 넣으면 ${josa(`$${work} = ${vals} = ${ans}$`, "이에요/예요")}.${x < 0 ? ` $${sq} = ${x * x}$인 것에 주의해요.` : ""}`,
        });
      },
    },
    {
      id: "value-two-letters",
      title: "문자가 두 개인 식의 값",
      level: 2,
      make: (r) => {
        const [u, w] = r.pick<[string, string]>([["a", "b"], ["x", "y"]]);
        const a = r.nonzero(-5, 5);
        const b = r.nonzero(-5, 5);
        need((a < 0 || b < 0) && a !== b);
        const [pa, pb] = [paren(a), paren(b)];
        let expr: string;
        let work: string;
        let ans: number;
        if (r.bool(0.6)) {
          const p = r.nonzero(-5, 5);
          const q = r.nonzero(-5, 5);
          need(Math.abs(p) + Math.abs(q) > 2);
          ans = p * a + q * b;
          expr = linear([[p, u], [q, w]]);
          work = `${ct(p, pa, true)} ${ct(q, pb, false)} = ${p * a} ${signed(q * b)} = ${ans}`;
        } else {
          const k = r.nonzero(-4, 4);
          const c = r.nonzero(-9, 9);
          ans = k * a * b + c;
          expr = linear([[k, u + w], [c, ""]]);
          work = `${k === 1 ? "" : `${paren(k)} \\times `}${pa} \\times ${pb} ${signed(c)} = ${k * a * b} ${signed(c)} = ${ans}`;
        }
        need(ans !== 0);
        return numeric({
          prompt: `$${u} = ${a}$, $${w} = ${b}$일 때, $${expr}$의 값을 구하세요.`,
          answer: ans,
          hints: ["생략된 곱셈 기호를 다시 쓰고, 문자마다 제 수를 넣어요.", "음수를 넣을 때는 괄호로 감싸요."],
          explain: `$${u}$ 자리에 $${a}$, $${w}$ 자리에 ${josa(`$${b}$`, "을/를")} 넣어요. ${josa(`$${work}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "notation-true-false",
      title: "약속에 맞게 썼을까",
      level: 2,
      make: (r) => {
        const q = r.pick(NOTATION);
        return pickOne({
          prompt: `다음 설명은 옳을까요?\n\n“${q.s}”`,
          choices: ["옳아요", "옳지 않아요"],
          correct: q.ok ? "옳아요" : "옳지 않아요",
          hints: ["문자에 2 같은 수를 넣어 양쪽의 값이 같은지 확인해 보세요."],
          explain: q.why,
        });
      },
    },
    {
      id: "target-value",
      title: "식의 값이 되게 하는 수",
      level: 3,
      make: (r) => {
        const a = r.nonzero(-6, 6);
        const c = r.nonzero(-9, 9);
        const x = r.nonzero(-6, 6);
        need(Math.abs(a) >= 2 && (a < 0 || x < 0));
        const target = c + a * x;
        const constFirst = r.bool();
        const expr = constFirst ? linear([[c, ""], [a, "x"]]) : linear([[a, "x"], [c, ""]]);
        return numeric({
          prompt: `식 $${expr}$의 값이 ${josa(`$${target}$`, "이/가")} 되게 하려면 $x$에 어떤 수를 넣어야 할까요?`,
          answer: x,
          hints: [`$${term(a, "x")}$의 값이 얼마가 되어야 하는지 먼저 구해요.`, `그 값을 ${josa(`$${a}$`, "으로/로")} 나누면 $x$예요. 넣어서 확인해 보세요.`],
          explain: `$${expr}$의 값이 ${josa(`$${target}$`, "이/가")} 되려면 $${term(a, "x")}$의 값이 ${josa(`$${target} - ${paren(c)} = ${target - c}$`, "이어야/여야")} 해요. $${a} \\times x = ${target - c}$이니 $x$는 ${josa(`$${paren(target - c)} \\div ${paren(a)} = ${x}$`, "이에요/예요")}. 확인: $${constFirst ? `${c} ${ct(a, paren(x), false)}` : `${ct(a, paren(x), true)} ${signed(c)}`} = ${target}$`,
        });
      },
    },
    {
      id: "largest-value",
      title: "가장 큰 값, 가장 작은 값",
      level: 3,
      make: (r) => {
        const a = r.nonzero(-5, 5);
        const c = r.nonzero(-9, 9);
        const lo = -r.int(2, 6);
        const hi = r.int(2, 6);
        const askMax = r.bool(0.6);
        need(Math.abs(a) >= 2 || r.bool(0.3));
        // a > 0이면 x가 클수록 값이 크다
        const best = a > 0 === askMax ? hi : lo;
        const ans = c + a * best;
        const constFirst = r.bool(0.6);
        const expr = constFirst ? linear([[c, ""], [a, "x"]]) : linear([[a, "x"], [c, ""]]);
        return numeric({
          prompt: `$x$에 $${lo}$부터 $${hi}$까지의 정수를 넣을 수 있어요. 식 $${expr}$의 값 가운데 가장 ${askMax ? "큰" : "작은"} 값은 얼마일까요?`,
          answer: ans,
          hints: [`$x$가 1 커질 때 식의 값이 커지는지 작아지는지 알아봐요.`, `$x$에 가장 작은 수 ${josa(`$${lo}$`, "과/와")} 가장 큰 수 ${josa(`$${hi}$`, "을/를")} 넣어 견주어 보세요.`],
          explain: `$x$가 1 커질 때마다 식의 값은 ${Math.abs(a)}씩 ${a > 0 ? "커져요" : "작아져요"}. 그래서 값이 가장 ${askMax ? "크려면" : "작으려면"} $x$가 가장 ${best === hi ? "커야" : "작아야"} 해요. ${josa(`$x = ${best}$`, "을/를")} 넣으면 ${josa(`$${constFirst ? `${c} ${ct(a, paren(best), false)}` : `${ct(a, paren(best), true)} ${signed(c)}`} = ${ans}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "fraction-substitution",
      title: "분수를 대입하기",
      level: 3,
      make: (r) => {
        const d = r.pick([2, 3]);
        const n = (r.bool(0.75) ? -1 : 1) * r.pick(d === 2 ? [1, 3] : [1, 2]);
        const k1 = r.nonzero(-3, 3);
        const k2 = r.nonzero(-4, 4);
        const [p, q] = [k1 * d * d, k2 * d];
        const ans = k1 * n * n + k2 * n;
        need(ans !== 0 && p <= 36 && p >= -36);
        const v = r.pick(["a", "x"]);
        const inside = `${n < 0 ? "-" : ""}\\frac{${Math.abs(n)}}{${d}}`;
        const P = `\\left(${inside}\\right)`;
        return numeric({
          prompt: `$${v} = ${inside}$일 때, $${poly([p, q, 0], v)}$의 값을 구하세요.`,
          answer: ans,
          hints: [`분수는 괄호로 감싸서 넣어요. $${v}^{2}$은 $${P}^{2} = \\frac{${n * n}}{${d * d}}$이에요.`, "거듭제곱을 먼저 계산하고, 곱셈을 한 다음 더하거나 빼요."],
          explain: `$${v}$ 자리에 분수를 괄호로 감싸 넣으면 $${p} \\times ${P}^{2} ${q > 0 ? "+" : "-"} ${Math.abs(q)} \\times ${P}$ 꼴이에요. $${P}^{2} = \\frac{${n * n}}{${d * d}}$이니 ${josa(`$${p} \\times \\frac{${n * n}}{${d * d}} ${q > 0 ? "+" : "-"} ${Math.abs(q)} \\times ${P} = ${num(k1 * n * n)} ${signed(k2 * n)} = ${ans}$`, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
