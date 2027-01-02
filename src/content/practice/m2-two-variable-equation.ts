import type { PracticeSet } from "@/content/types";
import { choice, comma, josa, josaOnly, linear, need, num, numeric, paren, pickOne, poly, signed, type Rng } from "@/lib/practice";

const lhs = (a: number, b: number) => linear([[a, "x"], [b, "y"]]);
const eq = (a: number, b: number, c: number) => `${lhs(a, b)} = ${num(c)}`;
const pair = (x: number | string, y: number | string) => `$(${x}, ${y})$`;
/** ax + by = c의 자연수 해 (x, y) 모두 */
function naturalSolutions(a: number, b: number, c: number): [number, number][] {
  const out: [number, number][] = [];
  for (let x = 1; a * x < c; x++) {
    const rest = c - a * x;
    if (rest % b === 0) out.push([x, rest / b]);
  }
  return out;
}
/** 대입한 모습. 예: plug(3, 2, -1, 4) → 3 \times 2 - (-1) \times 4 꼴 대신 읽기 쉬운 3 \times 2 + (-1) \times 4 */
const plug = (a: number, x: number, b: number, y: number) => `${a} \\times ${paren(x)} ${b < 0 ? "-" : "+"} ${Math.abs(b)} \\times ${paren(y)}`;
const coefs = (r: Rng): [number, number] => {
  const a = r.pick([1, 2, 3, 4, 5]);
  const b = r.pick([-4, -3, -2, -1, 1, 2, 3, 4, 5]);
  need(!(a === 1 && Math.abs(b) === 1));
  return [a, b];
};

const set: PracticeSet = {
  conceptId: "m2-two-variable-equation",
  templates: [
    {
      id: "is-solution",
      title: "해 고르기",
      level: 1,
      make: (r) => {
        const [a, b] = coefs(r);
        const x = r.int(-2, 5);
        const y = r.int(-3, 5);
        need(x !== y && x !== 0);
        const c = a * x + b * y;
        const ok = (p: number, q: number) => a * p + b * q === c;
        const cands: [number, number][] = [[y, x], [x, y + 1], [x + 1, y], [x, -y], [x - 1, y + 1], [-x, y], [x + 1, y + 1]];
        return choice(r, {
          prompt: `다음 순서쌍 중 방정식 $${eq(a, b, c)}$의 해는 무엇일까요?`,
          correct: pair(x, y),
          wrong: cands.filter(([p, q]) => !ok(p, q)).map(([p, q]) => pair(p, q)),
          hints: ["순서쌍 $(x, y)$의 앞의 수를 $x$에, 뒤의 수를 $y$에 넣어요.", `좌변의 값이 ${josa(num(c), "이/가")} 되는지 확인해요.`],
          explain: `${josa(`$x = ${x}$, $y = ${y}$`, "을/를")} 넣으면 $${plug(a, x, b, y)} = ${num(c)}$${josaOnly(Math.abs(c), "으로/로")} 등식이 성립해요. 그래서 ${josa(pair(x, y), "이/가")} 해예요. 나머지 순서쌍은 넣었을 때 좌변이 ${josa(num(c), "이/가")} 되지 않아요.`,
        });
      },
    },
    {
      id: "find-other",
      title: "짝이 되는 값 찾기",
      level: 1,
      make: (r) => {
        const [a, b] = coefs(r);
        const x = r.nonzero(-3, 6);
        const y = r.nonzero(-4, 6);
        const c = a * x + b * y;
        const giveX = r.bool();
        need(c !== 0 && x !== y);
        return numeric({
          prompt: `방정식 $${eq(a, b, c)}$에서 ${giveX ? `$x = ${x}$일 때 $y$` : `$y = ${y}$일 때 $x$`}의 값을 구하세요.`,
          answer: giveX ? y : x,
          hints: [`${giveX ? `$x$에 ${josa(x, "을/를")}` : `$y$에 ${josa(y, "을/를")}`} 넣으면 미지수가 1개인 일차방정식이 돼요.`],
          explain: giveX
            ? `${josa(`$x = ${x}$`, "을/를")} 넣으면 ${josa(`$${linear([[a * x, ""], [b, "y"]])} = ${num(c)}$`, "이에요/예요")}. ${b === 1 ? "그래서" : `$${linear([[b, "y"]])} = ${num(c - a * x)}$이므로`} ${josa(`$y = ${y}$`, "이에요/예요")}.`
            : `${josa(`$y = ${y}$`, "을/를")} 넣으면 ${josa(`$${a === 1 ? "x" : `${a}x`} ${signed(b * y)} = ${num(c)}$`, "이에요/예요")}. ${a === 1 ? "그래서" : `$${a}x = ${num(c - b * y)}$이므로`} ${josa(`$x = ${x}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "is-two-variable",
      title: "미지수가 2개인 일차방정식일까",
      level: 1,
      make: (r) => {
        const a = r.int(2, 6);
        const b = r.nonzero(-5, 5);
        const c = r.nonzero(-9, 9);
        const d = r.int(1, 9);
        const kind = r.pick(["plain", "y-form", "zero-form", "both-sides", "x-cancel", "product", "square", "expression", "one-variable", "inequality"] as const);
        const item = {
          plain: { tex: eq(a, b, d), ok: true, why: "미지수가 $x$, $y$ 2개이고 차수가 모두 1인 방정식이에요." },
          "y-form": { tex: `y = ${linear([[a, "x"], [c, ""]])}`, ok: true, why: `이항하면 $${linear([[a, "x"], [-1, "y"], [c, ""]])} = 0$으로, 미지수가 2개이고 차수가 모두 1이에요.` },
          "zero-form": { tex: `${linear([[a, "x"], [b, "y"], [c, ""]])} = 0`, ok: true, why: "$ax + by + c = 0$ 꼴이고 $x$, $y$의 계수가 모두 0이 아니에요." },
          "both-sides": { tex: `${lhs(a + 1, b)} = ${linear([[1, "x"], [c, ""]])}`, ok: true, why: `정리하면 $${linear([[a, "x"], [b, "y"], [-c, ""]])} = 0$으로, 미지수가 여전히 2개예요.` },
          "x-cancel": { tex: `${lhs(a, b)} = ${linear([[a, "x"], [c, ""]])}`, ok: false, why: `정리하면 $x$가 사라져 $${linear([[b, "y"], [-c, ""]])} = 0$이 돼요. 미지수가 1개인 일차방정식이에요.` },
          product: { tex: `${a}xy = ${d * a}`, ok: false, why: "$xy$는 문자가 두 번 곱해진 항이라 차수가 2예요. 일차방정식이 아니에요." },
          square: { tex: `${poly([1, 0, 0])} ${signed(b)}y = ${d}`, ok: false, why: "$x^{2}$이 있어서 $x$의 차수가 2예요. 일차방정식이 아니에요." },
          expression: { tex: linear([[a, "x"], [b, "y"], [c, ""]]), ok: false, why: "등호가 없으니 방정식이 아니라 그냥 일차식이에요." },
          "one-variable": { tex: `${linear([[a, "x"], [c, ""]])} = ${d}`, ok: false, why: "미지수가 $x$ 하나뿐이에요. 미지수가 1개인 일차방정식이에요." },
          inequality: { tex: `${lhs(a, b)} > ${d}`, ok: false, why: "등호가 아니라 부등호가 있으니 방정식이 아니에요." },
        }[kind];
        return pickOne({
          prompt: `다음이 미지수가 2개인 일차방정식이면 ○, 아니면 ×를 고르세요.\n\n$$${item.tex}$$`,
          choices: ["○", "×"],
          correct: item.ok ? "○" : "×",
          hints: ["등호가 있는지, 미지수가 2개인지, 차수가 모두 1인지 살펴요.", "꼭 정리한 뒤에 판단해요."],
          explain: `${item.ok ? "미지수가 2개인 일차방정식이에요." : "미지수가 2개인 일차방정식이 아니에요."} ${item.why}`,
        });
      },
    },
    {
      id: "sentence-to-equation",
      title: "문장을 방정식으로",
      level: 2,
      make: (r) => {
        const kind = r.pick(["buy", "legs", "score", "perimeter", "number"] as const);
        const E = (a: number, b: number, c: number) => `$${eq(a, b, c)}$`;
        if (kind === "buy") {
          const [hi, lo] = r.pick([["빵", "우유"], ["초콜릿", "사탕"], ["사과", "귤"], ["김밥", "음료수"]]);
          const p = r.pick([800, 1000, 1200, 1500, 2000]);
          const q = r.pick([300, 400, 500, 600, 700]);
          const T = p * r.int(2, 5) + q * r.int(2, 6);
          return choice(r, {
            prompt: `한 개에 ${comma(p)}원인 ${hi} $x$개와 한 개에 ${comma(q)}원인 ${lo} $y$개를 사고 ${comma(T)}원을 냈어요. 이것을 방정식으로 나타내면 무엇일까요?`,
            correct: E(p, q, T),
            wrong: [E(q, p, T), E(1, 1, T), E(p, -q, T), `$${p + q}(x + y) = ${T}$`],
            hints: [`${hi} $x$개의 값은 $${p}x$원이에요.`, "두 값을 더한 것이 낸 돈과 같아요."],
            explain: `${hi} $x$개의 값은 $${p}x$원, ${lo} $y$개의 값은 $${q}y$원이에요. 합이 ${comma(T)}원이므로 ${josa(E(p, q, T), "이에요/예요")}.`,
          });
        }
        if (kind === "legs") {
          const [two, four] = r.pick([["닭", "토끼"], ["오리", "돼지"], ["타조", "염소"]]);
          const L = 2 * r.int(3, 9) + 4 * r.int(2, 8);
          return choice(r, {
            prompt: `농장에 ${two} $x$마리와 ${four} $y$마리가 있어요. 다리 수의 합이 ${L}개일 때, 이것을 방정식으로 나타내면 무엇일까요?`,
            correct: E(2, 4, L),
            wrong: [E(4, 2, L), E(1, 1, L), E(2, 2, L), E(4, 4, L)],
            hints: [`${two} 한 마리의 다리는 2개, ${four} 한 마리의 다리는 4개예요.`],
            explain: `${two} $x$마리의 다리는 $2x$개, ${four} $y$마리의 다리는 $4y$개예요. 합이 ${L}개이므로 ${josa(E(2, 4, L), "이에요/예요")}.`,
          });
        }
        if (kind === "score") {
          const N = r.int(11, 30);
          return choice(r, {
            prompt: `농구 경기에서 2점 슛 $x$개와 3점 슛 $y$개를 넣어 모두 ${N}점을 얻었어요. 이것을 방정식으로 나타내면 무엇일까요?`,
            correct: E(2, 3, N),
            wrong: [E(3, 2, N), E(1, 1, N), `$5(x + y) = ${N}$`, `$6xy = ${N}$`],
            hints: ["2점 슛 $x$개로 얻은 점수는 $2x$점이에요."],
            explain: `2점 슛으로 $2x$점, 3점 슛으로 $3y$점을 얻었어요. 합이 ${N}점이므로 ${josa(E(2, 3, N), "이에요/예요")}.`,
          });
        }
        if (kind === "perimeter") {
          const P = 2 * r.int(8, 30);
          return choice(r, {
            prompt: `가로의 길이가 $x$ cm, 세로의 길이가 $y$ cm인 직사각형의 둘레의 길이가 ${P} cm예요. 이것을 방정식으로 나타내면 무엇일까요?`,
            correct: E(2, 2, P),
            wrong: [E(1, 1, P), `$xy = ${P}$`, E(2, 1, P), E(4, 4, P)],
            hints: ["(둘레의 길이) = 2 × (가로) + 2 × (세로)예요."],
            explain: `직사각형에는 가로가 2개, 세로가 2개 있으니 둘레는 $(2x + 2y)$ cm예요. 그래서 ${josa(E(2, 2, P), "이에요/예요")}.`,
          });
        }
        const a = r.int(2, 5);
        const b = r.int(2, 5);
        const c = r.int(8, 30);
        const minus = r.bool();
        need(a !== b);
        return choice(r, {
          prompt: `"$x$의 ${a}배${minus ? "에서" : "와"} $y$의 ${b}배${minus ? "를 뺀 값은" : "의 합은"} ${josa(c, "이에요/예요")}"를 방정식으로 나타내면 무엇일까요?`,
          correct: E(a, minus ? -b : b, c),
          wrong: [E(a, minus ? b : -b, c), E(b, minus ? -a : a, c), `$${a * b}xy = ${c}$`, `$${a + b}(x ${minus ? "-" : "+"} y) = ${c}$`],
          hints: [`$x$의 ${a}배는 $${a}x$, $y$의 ${b}배는 $${b}y$예요.`],
          explain: `$x$의 ${a}배는 $${a}x$, $y$의 ${b}배는 $${b}y$예요. ${minus ? "앞의 것에서 뒤의 것을 뺀" : "두 값을 더한"} 것이 ${josa(c, "이므로/므로")} ${josa(E(a, minus ? -b : b, c), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "count-natural",
      title: "자연수 해의 개수",
      level: 2,
      make: (r) => {
        const a = r.int(1, 5);
        const b = r.int(1, 5);
        const c = r.int(7, 30);
        need(a !== b && (a === 1 || b === 1 || c % 2 === 0 || a % 2 === 1 || b % 2 === 1));
        const sols = naturalSolutions(a, b, c);
        need(sols.length >= 2 && sols.length <= 6);
        return numeric({
          prompt: `$x$, $y$가 자연수일 때, 방정식 $${eq(a, b, c)}$의 해는 모두 몇 쌍일까요?`,
          answer: sols.length,
          unit: "쌍",
          hints: [`${a >= b ? "$x$" : "$y$"}에 1, 2, 3, …을 차례로 넣어 표를 만들어요.`, "짝이 되는 값이 자연수가 아니면 해가 아니에요."],
          explain: `${a >= b ? "$x$" : "$y$"}에 자연수를 차례로 넣어 짝이 자연수가 되는 것만 모으면 ${sols.map(([x, y]) => pair(x, y)).join(", ")}의 ${sols.length}쌍이에요.`,
        });
      },
    },
    {
      id: "pair-with-unknown",
      title: "해가 주어졌을 때 좌표 구하기",
      level: 2,
      make: (r) => {
        const [a, b] = coefs(r);
        const x = r.nonzero(-4, 6);
        const y = r.nonzero(-4, 6);
        const c = a * x + b * y;
        const hideX = r.bool();
        need(c !== 0);
        return numeric({
          prompt: `순서쌍 ${josa(hideX ? pair("a", y) : pair(x, "a"), "이/가")} 방정식 $${eq(a, b, c)}$의 해일 때, $a$의 값을 구하세요.`,
          answer: hideX ? x : y,
          hints: ["'해이다'라는 말을 보면 대입을 떠올려요.", hideX ? `$x = a$, $y = ${y}$${josaOnly(Math.abs(y), "을/를")} 방정식에 넣어요.` : `$x = ${x}$, $y = a$를 방정식에 넣어요.`],
          explain: hideX
            ? `$x = a$, $y = ${y}$${josaOnly(Math.abs(y), "을/를")} 넣으면 ${josa(`$${linear([[a, "a"]])} ${signed(b * y)} = ${num(c)}$`, "이에요/예요")}. ${a === 1 ? "그래서" : `$${linear([[a, "a"]])} = ${num(c - b * y)}$이므로`} ${josa(`$a = ${x}$`, "이에요/예요")}.`
            : `$x = ${x}$, $y = a$를 넣으면 ${josa(`$${linear([[a * x, ""], [b, "a"]])} = ${num(c)}$`, "이에요/예요")}. ${b === 1 ? "그래서" : `$${linear([[b, "a"]])} = ${num(c - a * x)}$이므로`} ${josa(`$a = ${y}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "find-constant",
      title: "해가 주어졌을 때 상수 구하기",
      level: 2,
      make: (r) => {
        const a = r.nonzero(-5, 6);
        const b = r.nonzero(-5, 5);
        const x = r.nonzero(-4, 5);
        const y = r.nonzero(-4, 5);
        const c = a * x + b * y;
        const where = r.pick(["x", "y", "rhs"] as const);
        need(Math.abs(a) !== 1 && Math.abs(b) !== 1 && c !== 0);
        const shown = where === "x" ? `kx ${signed(b)}y = ${num(c)}` : where === "y" ? `${a}x + ky = ${num(c)}` : `${lhs(a, b)} = k`;
        const ans = where === "x" ? a : where === "y" ? b : c;
        const after = where === "x" ? `${x === 1 ? "" : x === -1 ? "-" : x}k ${signed(b * y)} = ${num(c)}` : where === "y" ? `${a * x} ${y < 0 ? "-" : "+"} ${Math.abs(y) === 1 ? "" : Math.abs(y)}k = ${num(c)}` : `${plug(a, x, b, y)} = k`;
        return numeric({
          prompt: `순서쌍 ${josa(pair(x, y), "이/가")} 방정식 $${shown}$의 해일 때, 상수 $k$의 값을 구하세요.`,
          answer: ans,
          hints: [`$x = ${x}$, $y = ${y}$${josaOnly(Math.abs(y), "을/를")} 방정식에 넣어요.`, "그러면 $k$에 대한 일차방정식이 돼요."],
          explain: `$x = ${x}$, $y = ${y}$${josaOnly(Math.abs(y), "을/를")} 넣으면 ${josa(`$${after}$`, "이에요/예요")}. 이것을 풀면 ${josa(`$k = ${ans}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "ways",
      title: "방법의 수",
      level: 3,
      make: (r) => {
        const kind = r.pick(["coins", "score", "bundle", "seats"] as const);
        const [a, b, total, prompt, xName, yName] = ((): [number, number, number, string, string, string] => {
          if (kind === "coins") {
            const [p, q] = r.pick([[500, 100], [500, 100], [100, 50], [500, 50]]);
            const T = q * r.int(12, 60);
            return [p, q, T, `${p}원짜리 동전과 ${q}원짜리 동전으로 ${comma(T)}원을 만들려고 해요. 두 동전을 각각 1개 이상 쓸 때, 만드는 방법은 모두 몇 가지일까요?`, `${p}원짜리 동전의 개수`, `${q}원짜리 동전의 개수`];
          }
          if (kind === "score") {
            const N = r.int(12, 30);
            return [3, 2, N, `농구 경기에서 2점 슛과 3점 슛만으로 ${N}점을 넣었어요. 두 가지 슛을 각각 1개 이상 넣었다면, 넣는 방법은 모두 몇 가지일까요?`, "3점 슛의 개수", "2점 슛의 개수"];
          }
          if (kind === "bundle") {
            const [p, q] = r.pick([[5, 3], [4, 3], [5, 2], [6, 4], [7, 3]]);
            const N = r.int(20, 50);
            return [p, q, N, `사탕을 ${p}개씩 담은 봉지와 ${q}개씩 담은 봉지를 사서 사탕을 정확히 ${N}개 마련하려고 해요. 두 가지 봉지를 각각 1개 이상 살 때, 사는 방법은 모두 몇 가지일까요?`, `${p}개들이 봉지의 수`, `${q}개들이 봉지의 수`];
          }
          const [p, q] = r.pick([[6, 4], [5, 3], [4, 3], [5, 4]]);
          const N = r.int(24, 60);
          return [p, q, N, `${N}명이 ${p}인용 보트와 ${q}인용 보트에 빈자리 없이 나누어 타려고 해요. 두 가지 보트를 각각 1대 이상 쓸 때, 타는 방법은 모두 몇 가지일까요?`, `${p}인용 보트의 수`, `${q}인용 보트의 수`];
        })();
        const sols = naturalSolutions(a, b, total);
        need(sols.length >= 2 && sols.length <= 6);
        return numeric({
          prompt,
          answer: sols.length,
          unit: "가지",
          hints: [`${xName}를 $x$, ${yName}를 $y$라 하면 ${josa(`$${a}x + ${b}y = ${total}$`, "이에요/예요")}.`, "$x$에 1, 2, 3, …을 차례로 넣어 $y$가 자연수가 되는 것만 세어요."],
          explain: `${xName}를 $x$, ${yName}를 $y$라 하면 $${a}x + ${b}y = ${total}$이고, $x$, $y$는 자연수예요. $x$에 수를 차례로 넣어 보면 해는 ${sols.map(([x, y]) => pair(x, y)).join(", ")}의 ${sols.length}쌍이라서 방법은 ${sols.length}가지예요.`,
        });
      },
    },
    {
      id: "two-solutions",
      title: "두 해와 두 상수",
      level: 3,
      make: (r) => {
        const b = r.pick([-4, -3, -2, 2, 3, 4, 5]);
        const c = r.int(-6, 12);
        const q1 = r.nonzero(-3, 4);
        const q2 = r.nonzero(-3, 5);
        need(q1 !== q2);
        const p1 = c - b * q1;
        const a = c - b * q2;
        need(p1 !== 0 && a !== 0 && a + b !== 0 && Math.abs(p1) <= 12 && Math.abs(a) <= 15);
        return numeric({
          prompt: `두 순서쌍 ${pair(p1, q1)}, ${josa(pair("a", q2), "이/가")} 모두 방정식 $x + by = ${num(c)}$의 해일 때, $a + b$의 값을 구하세요. ($b$는 상수)`,
          answer: a + b,
          hints: [`먼저 ${pair(p1, q1)}${josaOnly(Math.abs(q1), "을/를")} 넣어 $b$를 구해요.`, `그다음 $b$의 값을 넣은 방정식에 $x = a$, $y = ${q2}$${josaOnly(Math.abs(q2), "을/를")} 넣어요.`],
          explain: `${pair(p1, q1)}${josaOnly(Math.abs(q1), "을/를")} 넣으면 $${p1} ${q1 < 0 ? "-" : "+"} ${Math.abs(q1) === 1 ? "" : Math.abs(q1)}b = ${num(c)}$에서 ${josa(`$b = ${b}$`, "이에요/예요")}. 방정식 $x ${signed(b)}y = ${num(c)}$에 $x = a$, $y = ${q2}$${josaOnly(Math.abs(q2), "을/를")} 넣으면 $a ${signed(b * q2)} = ${num(c)}$에서 ${josa(`$a = ${a}$`, "이에요/예요")}. 그래서 ${josa(`$a + b = ${num(a + b)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "related-solution",
      title: "조건에 맞는 해",
      level: 3,
      make: (r) => {
        const a = r.int(1, 5);
        const b = r.nonzero(-3, 5);
        const k = r.pick([1, 2, 3, 2, 3]);
        const x = r.nonzero(-4, 6);
        const sumCoef = a + b * k;
        need(sumCoef !== 0 && sumCoef !== 1 && !(a === 1 && Math.abs(b) === 1));
        const c = sumCoef * x;
        const askY = r.bool(0.4) && k > 1;
        const cond = k === 1 ? "$x$의 값과 $y$의 값이 같은" : `$y$의 값이 $x$의 값의 ${k}배인`;
        const ySub = k === 1 ? "x" : `${k}x`;
        return numeric({
          prompt: `방정식 $${eq(a, b, c)}$의 해 가운데 ${cond} 해에서 $${askY ? "y" : "x"}$의 값을 구하세요.`,
          answer: askY ? k * x : x,
          hints: [`조건을 식으로 쓰면 $y = ${ySub}$예요.`, `방정식의 $y$ 자리에 $${ySub}$를 넣으면 $x$만 남아요.`],
          explain: `조건에서 $y = ${ySub}$예요. 방정식에 넣으면 $${a === 1 ? "x" : `${a}x`} ${b < 0 ? "-" : "+"} ${Math.abs(b) === 1 ? "" : Math.abs(b)}${k === 1 ? "x" : ` \\times ${k}x`} = ${num(c)}$, 곧 ${josa(`$${sumCoef === -1 ? "-" : sumCoef}x = ${num(c)}$`, "이에요/예요")}. 그래서 ${josa(`$x = ${x}$`, "이에요/예요")}${askY ? `, ${josa(`$y = ${k} \\times ${paren(x)} = ${k * x}$`, "이에요/예요")}` : ""}.`,
        });
      },
    },
  ],
};
export default set;
