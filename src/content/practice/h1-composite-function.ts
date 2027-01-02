import type { PracticeSet } from "@/content/types";
import { choice, comma, josa, linear, need, num, numeric, paren, poly, range, type Rng } from "@/lib/practice";

/** "…$이에요/예요" */
const be = (tex: string) => josa(`$${tex}$`, "이에요/예요");
const lin = (a: number, b: number) => linear([[a, "x"], [b, ""]]);
interface Fn {
  tex: string;
  at: (x: number) => number;
}
/** 간단한 함수 하나: 일차식이거나 x² + c */
function simple(r: Rng, allowSquare: boolean): Fn {
  const t = r.int(0, allowSquare ? 3 : 2);
  if (t === 0) {
    const b = r.nonzero(-6, 7);
    return { tex: lin(1, b), at: (x) => x + b };
  }
  if (t === 1) {
    const a = r.pick([-3, -2, 2, 3, 4, 5]);
    return { tex: lin(a, 0), at: (x) => a * x };
  }
  if (t === 2) {
    const a = r.pick([-2, 2, 3, 4]);
    const b = r.nonzero(-5, 5);
    return { tex: lin(a, b), at: (x) => a * x + b };
  }
  const c = r.int(-4, 4);
  return { tex: poly([1, 0, c]), at: (x) => x * x + c };
}
const NAMES = ["하린", "준우", "서아", "도윤", "지유", "민재"];

const set: PracticeSet = {
  conceptId: "h1-composite-function",
  templates: [
    {
      id: "value",
      title: "합성함수의 값",
      level: 1,
      make: (r) => {
        const f = simple(r, true);
        const g = simple(r, true);
        need(f.tex !== g.tex);
        const k = r.int(-3, 5);
        const gf = r.bool();
        const [first, second, n1, n2] = gf ? [f, g, "f", "g"] : [g, f, "g", "f"];
        const mid = first.at(k);
        const ans = second.at(mid);
        need(mid !== k && ans !== mid && Math.abs(ans) <= 150);
        return numeric({
          prompt: `$f(x) = ${f.tex}$, $g(x) = ${g.tex}$일 때 $(${n2} \\circ ${n1})(${num(k)})$의 값을 구하세요.`,
          answer: ans,
          hints: [`${be(`(${n2} \\circ ${n1})(${num(k)}) = ${n2}(${n1}(${num(k)}))`)}. 안쪽의 $${n1}$부터 계산해요.`, `$${n1}(${num(k)}) = ${num(mid)}$`],
          explain: `먼저 ${be(`${n1}(${num(k)}) = ${num(mid)}`)}. 이 값을 $${n2}$에 넣으면 ${be(`(${n2} \\circ ${n1})(${num(k)}) = ${n2}(${num(mid)}) = ${num(ans)}`)}.`,
        });
      },
    },
    {
      id: "table",
      title: "대응을 따라가기",
      level: 1,
      make: (r) => {
        const n = r.pick([3, 4]);
        const X = range(1, n);
        const f = r.shuffle(X);
        const g = X.map(() => r.pick(X));
        need(new Set(g).size >= 2 && f.some((v, i) => v !== g[i]) && f.some((v, i) => v !== i + 1));
        const k = r.pick(X);
        const fg = r.bool();
        const [n2, n1, second, first] = fg ? ["f", "g", f, g] : ["g", "f", g, f];
        const mid = first[k - 1];
        const ans = second[mid - 1];
        need(mid !== k);
        const row = (name: string, v: number[]) => X.map((x) => `$${name}(${x}) = ${v[x - 1]}$`).join(", ");
        return numeric({
          prompt: `집합 $\\{${X.join(", ")}\\}$에서 정의된 두 함수 $f$, $g$가 다음과 같아요.\n\n${row("f", f)}\n\n${row("g", g)}\n\n$(${n2} \\circ ${n1})(${k})$의 값을 구하세요.`,
          answer: ans,
          hints: [`${be(`(${n2} \\circ ${n1})(${k}) = ${n2}(${n1}(${k}))`)}. 오른쪽에 있는 $${n1}$부터 지나요.`, `$${n1}(${k}) = ${mid}$`],
          explain: `$${n1}(${k}) = ${mid}$이고, 이어서 ${be(`${n2}(${mid}) = ${ans}`)}. 그래서 ${be(`(${n2} \\circ ${n1})(${k}) = ${ans}`)}.`,
        });
      },
    },
    {
      id: "triple",
      title: "기계 세 대 잇기",
      level: 1,
      make: (r) => {
        const [f, g, h] = [simple(r, false), simple(r, false), simple(r, false)];
        need(new Set([f.tex, g.tex, h.tex]).size === 3);
        const k = r.int(-2, 6);
        const a = f.at(k);
        const b = g.at(a);
        const c = h.at(b);
        need(a !== k && b !== a && c !== b && Math.abs(c) <= 120);
        return numeric({
          prompt: `$f(x) = ${f.tex}$, $g(x) = ${g.tex}$, $h(x) = ${h.tex}$일 때 $(h \\circ g \\circ f)(${num(k)})$의 값을 구하세요.`,
          answer: c,
          hints: ["$x$에 가까운 $f$부터 차례로 지나요: $f$ → $g$ → $h$.", `$f(${num(k)}) = ${num(a)}$`],
          explain: `차례로 지나면 ${be(`${num(k)} \\to ${num(a)} \\to ${num(b)} \\to ${num(c)}`)}. $f(${num(k)}) = ${num(a)}$, $g(${num(a)}) = ${num(b)}$, $h(${num(b)}) = ${num(c)}$이니 답은 ${josa(`$${num(c)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "order-difference",
      title: "순서에 따른 차이",
      level: 2,
      make: (r) => {
        const a = r.pick([-3, -2, 2, 3, 4]);
        const b = r.nonzero(-4, 5);
        const c = r.int(-3, 3);
        const k = r.nonzero(-3, 4);
        const f = (x: number) => a * x + b;
        const g = (x: number) => x * x + c;
        const fg = f(g(k));
        const gf = g(f(k));
        need(fg !== gf && Math.abs(gf) <= 300);
        return numeric({
          prompt: `$f(x) = ${lin(a, b)}$, $g(x) = ${poly([1, 0, c])}$일 때 $(f \\circ g)(${num(k)}) - (g \\circ f)(${num(k)})$의 값을 구하세요.`,
          answer: fg - gf,
          hints: [`$(f \\circ g)(${num(k)}) = f(g(${num(k)}))$, ${josa(`$(g \\circ f)(${num(k)}) = g(f(${num(k)}))$`, "을/를")} 따로 구해요.`, `$g(${num(k)}) = ${num(g(k))}$, $f(${num(k)}) = ${num(f(k))}$`],
          explain: `$(f \\circ g)(${num(k)}) = f(${num(g(k))}) = ${num(fg)}$, $(g \\circ f)(${num(k)}) = g(${num(f(k))}) = ${num(gf)}$. 잇는 순서에 따라 값이 달라요. 차는 ${be(`${num(fg)} - ${paren(gf)} = ${num(fg - gf)}`)}.`,
        });
      },
    },
    {
      id: "expression",
      title: "합성함수의 식",
      level: 2,
      make: (r) => {
        const a = r.pick([-3, -2, -1, 2, 3]);
        const b = r.nonzero(-4, 4);
        const c = r.nonzero(-5, 5);
        const gf = [a * a, 2 * a * b, b * b + c];
        const fg = [a, 0, a * c + b];
        const askGf = r.bool(0.6);
        const fT = lin(a, b);
        const gT = poly([1, 0, c]);
        const t = (cs: number[]) => `$${poly(cs)}$`;
        return choice(r, {
          prompt: `$f(x) = ${fT}$, $g(x) = ${gT}$일 때 $(${askGf ? "g \\circ f" : "f \\circ g"})(x)$를 전개한 식은 어느 것일까요?`,
          correct: t(askGf ? gf : fg),
          wrong: askGf
            ? [t(fg), t([a * a, 0, b * b + c]), t([a * a, a * b, b * b + c]), t([a, 2 * a * b, b * b + c]), t([a * a, 2 * a * b, b + c]), t([a * a, 2 * a * b, b * b])]
            : [t(gf), t([a, 0, c + b]), t([a, 0, a * c]), t([a * a, 0, a * c + b]), t([a, 0, a * c - b]), t([a, b, c])],
          hints: askGf
            ? ["$(g \\circ f)(x) = g(f(x))$예요. $g$의 식에서 $x$ 자리에 $f(x)$를 괄호째 넣어요.", `$(${fT})^2$을 전개할 때 가운데 항을 빠뜨리지 않아요.`]
            : ["$(f \\circ g)(x) = f(g(x))$예요. $f$의 식에서 $x$ 자리에 $g(x)$를 괄호째 넣어요.", `괄호 앞의 ${josa(`$${num(a)}$`, "은/는")} 괄호 안의 모든 항에 곱해요.`],
          explain: askGf
            ? `$(g \\circ f)(x) = g(${fT}) = (${fT})^2 ${c > 0 ? "+" : "-"} ${Math.abs(c)} = ${poly([a * a, 2 * a * b, b * b])} ${c > 0 ? "+" : "-"} ${Math.abs(c)} = ${poly(gf)}$. 먼저 지나는 $f$의 식을 $g$에 넣는 것이에요.`
            : `$(f \\circ g)(x) = f(${gT}) = ${a === -1 ? "-" : num(a)}(${gT}) ${b > 0 ? "+" : "-"} ${Math.abs(b)} = ${poly(fg)}$. 먼저 지나는 $g$의 식을 $f$에 넣는 것이에요.`,
        });
      },
    },
    {
      id: "solve-input",
      title: "넣은 수 거꾸로 찾기",
      level: 2,
      make: (r) => {
        const a = r.pick([-3, -2, 2, 3, 4]);
        const b = r.nonzero(-5, 5);
        const c = r.pick([-3, -2, 2, 3, 5]);
        const d = r.nonzero(-6, 6);
        const t = r.nonzero(-4, 6);
        const K = c * (a * t + b) + d;
        need(K !== t);
        const comp = [a * c, c * b + d];
        return numeric({
          prompt: `$f(x) = ${lin(a, b)}$, $g(x) = ${lin(c, d)}$에 대하여 $(g \\circ f)(a) = ${num(K)}$일 때, 상수 $a$의 값을 구하세요.`,
          answer: t,
          hints: ["$(g \\circ f)(x)$의 식을 먼저 구해요.", `$(g \\circ f)(x) = ${num(c)}(${lin(a, b)}) ${d > 0 ? "+" : "-"} ${Math.abs(d)} = ${poly(comp)}$`],
          explain: `$(g \\circ f)(x) = ${num(c)}(${lin(a, b)}) ${d > 0 ? "+" : "-"} ${Math.abs(d)} = ${poly(comp)}$. 방정식 ${josa(`$${poly(comp, "a")} = ${num(K)}$`, "을/를")} 풀면 $${num(a * c)}a = ${num(K - c * b - d)}$에서 ${be(`a = ${num(t)}`)}.`,
        });
      },
    },
    {
      id: "coupons",
      title: "쿠폰 두 장의 순서",
      level: 2,
      make: (r) => {
        const rate = r.pick([10, 20, 30, 40, 50]);
        const c = r.pick([1000, 2000, 3000, 4000, 5000]);
        const P = r.int(2, 12) * 5000;
        const keep = (100 - rate) / 100;
        const fFirst = r.bool();
        const ans = fFirst ? P * keep - c : (P - c) * keep;
        need(Number.isInteger(ans) && ans > 0);
        const who = r.pick(NAMES);
        const mid = fFirst ? P * keep : P - c;
        return numeric({
          prompt: `가격이 $x$원일 때 ${rate}% 할인 쿠폰을 쓰면 $f(x) = ${num(keep)}x$(원), ${comma(c)}원 할인 쿠폰을 쓰면 $g(x) = x - ${c}$(원)이 돼요. ${who}가 정가 ${comma(P)}원인 물건에 ${fFirst ? `${rate}% 쿠폰을 먼저, ${comma(c)}원 쿠폰을 나중에` : `${comma(c)}원 쿠폰을 먼저, ${rate}% 쿠폰을 나중에`} 쓰면 내는 돈은 몇 원일까요?`,
          answer: ans,
          unit: "원",
          hints: [`먼저 쓰는 쿠폰의 함수가 안쪽이에요. 구하는 값은 ${be(`(${fFirst ? "g \\circ f" : "f \\circ g"})(${P})`)}.`, `먼저 쓴 쿠폰으로 ${comma(mid)}원이 돼요.`],
          explain: fFirst
            ? `먼저 $f(${P}) = ${num(keep)} \\times ${P} = ${mid}$(원)이 되고, 여기에 $g$를 쓰면 $${mid} - ${c} = ${ans}$(원)이에요. $(g \\circ f)(${P}) = ${ans}$이니 ${comma(ans)}원을 내요.`
            : `먼저 $g(${P}) = ${P} - ${c} = ${mid}$(원)이 되고, 여기에 $f$를 쓰면 $${num(keep)} \\times ${mid} = ${ans}$(원)이에요. $(f \\circ g)(${P}) = ${ans}$이니 ${comma(ans)}원을 내요.`,
        });
      },
    },
    {
      id: "commute",
      title: "순서를 바꿔도 같으려면",
      level: 3,
      make: (r) => {
        const p = r.pick([-3, -2, 2, 3, 4, 5]);
        const q = r.pick([-3, -2, 2, 3, 4, 5]);
        const a = r.nonzero(-6, 6);
        need(p !== q && (a * (q - 1)) % (p - 1) === 0);
        const c = (a * (q - 1)) / (p - 1);
        need(c !== 0 && Math.abs(c) <= 12);
        const gT = lin(q, c);
        const fgT = linear([[p * q, "x"], [p * c, ""], [1, "a"]]);
        const gfT = linear([[p * q, "x"], [q, "a"], [c, ""]]);
        return numeric({
          prompt: `두 함수 $f(x) = ${lin(p, 0)} + a$, $g(x) = ${gT}$에 대하여 $f \\circ g = g \\circ f$가 성립할 때, 상수 $a$의 값을 구하세요.`,
          answer: a,
          hints: ["$(f \\circ g)(x)$와 $(g \\circ f)(x)$를 각각 식으로 구해요.", `$(f \\circ g)(x) = ${fgT}$, $(g \\circ f)(x) = ${gfT}$. 모든 $x$에서 같아야 해요.`],
          explain: `$(f \\circ g)(x) = ${num(p)}(${gT}) + a = ${fgT}$, $(g \\circ f)(x) = ${num(q)}(${lin(p, 0)} + a) ${c > 0 ? "+" : "-"} ${Math.abs(c)} = ${gfT}$. 상수항이 같아야 하니 $${linear([[p * c, ""], [1, "a"]])} = ${linear([[q, "a"], [c, ""]])}$, 곧 $${linear([[1 - q, "a"]])} = ${num(c - p * c)}$에서 ${be(`a = ${num(a)}`)}.`,
        });
      },
    },
    {
      id: "find-h",
      title: "끼워 넣은 함수 찾기",
      level: 3,
      make: (r) => {
        const a = r.pick([-3, -2, 2, 3, 4]);
        const b = r.nonzero(-5, 5);
        const c = r.pick([-4, -3, -2, 2, 3, 4, 6]);
        const d = r.nonzero(-7, 7);
        const k = r.int(-3, 6);
        const fT = lin(a, b);
        const gT = lin(c, d);
        const outer = r.bool();
        if (outer) {
          // f(h(x)) = g(x) → a·h(k) + b = g(k)
          const gk = c * k + d;
          need((gk - b) % a === 0);
          const ans = (gk - b) / a;
          need(ans !== k);
          return numeric({
            prompt: `세 함수 $f$, $g$, $h$에 대하여 $f(x) = ${fT}$, $g(x) = ${gT}$이고 $(f \\circ h)(x) = g(x)$예요. $h(${num(k)})$의 값을 구하세요.`,
            answer: ans,
            hints: [`${be(`(f \\circ h)(${num(k)}) = f(h(${num(k)}))`)}. 이 값이 ${josa(`$g(${num(k)})$`, "과/와")} 같아요.`, `$h(${num(k)}) = t$라 하면 $f(t) = ${num(gk)}$`],
            explain: `$g(${num(k)}) = ${num(gk)}$이니 $f(h(${num(k)})) = ${num(gk)}$이어야 해요. $h(${num(k)}) = t$라 하면 $${lin(a, b).replace(/x/g, "t")} = ${num(gk)}$에서 ${be(`t = ${num(ans)}`)}. 그래서 ${be(`h(${num(k)}) = ${num(ans)}`)}.`,
          });
        }
        // h(f(x)) = g(x) → f(x0) = k인 x0을 찾아 g(x0)
        need((k - b) % a === 0);
        const x0 = (k - b) / a;
        const ans = c * x0 + d;
        need(ans !== k && x0 !== k);
        return numeric({
          prompt: `세 함수 $f$, $g$, $h$에 대하여 $f(x) = ${fT}$, $g(x) = ${gT}$이고 $(h \\circ f)(x) = g(x)$예요. $h(${num(k)})$의 값을 구하세요.`,
          answer: ans,
          hints: [`$h(f(x)) = g(x)$예요. $h$ 안에 ${josa(`$${num(k)}$`, "이/가")} 들어가려면 $f(x) = ${num(k)}$이어야 해요.`, `$${fT} = ${num(k)}$인 $x$를 먼저 구해요.`],
          explain: `$f(x) = ${num(k)}$이려면 $${fT} = ${num(k)}$에서 ${be(`x = ${num(x0)}`)}. 이 값을 $h(f(x)) = g(x)$에 넣으면 ${be(`h(${num(k)}) = g(${num(x0)}) = ${num(ans)}`)}.`,
        });
      },
    },
  ],
};
export default set;
