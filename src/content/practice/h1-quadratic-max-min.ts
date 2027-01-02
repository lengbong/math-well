import type { PracticeSet } from "@/content/types";
import { comma, josa, linear, need, num, numeric, paren, poly, signed, type Rng } from "@/lib/practice";

/** 수식에 조사를 붙인다: J("x = 3", "을/를") → "$x = 3$을" */
const J = (tex: string, pair: `${string}/${string}` = "이에요/예요") => josa(`$${tex}$`, pair);
/** 꼭짓점 꼴 a(x − h)² + k (h ≠ 0) */
const vform = (a: number, h: number, k: number) => `${a === 1 ? "" : a === -1 ? "-" : num(a)}(x ${signed(-h)})^{2} ${signed(k)}`.trim();
/** 일반형 계수 */
const general = (a: number, h: number, k: number) => [a, -2 * a * h, a * h * h + k];
const val = (a: number, h: number, k: number, x: number) => a * (x - h) ** 2 + k;
const range = (lo: number, hi: number) => `${num(lo)} \\le x \\le ${num(hi)}`;
/** 꼭짓점을 품는 범위 [h − d1, h + d2] (d1 ≠ d2) */
function around(r: Rng, h: number): [number, number] {
  const d1 = r.int(1, 4);
  const d2 = r.int(1, 4);
  need(d1 !== d2);
  return [h - d1, h + d2];
}
/** 꼭짓점이 밖에 있는 범위 */
function beside(r: Rng, h: number): [number, number] {
  const d = r.int(1, 3);
  const w = r.int(2, 3);
  return r.bool() ? [h + d, h + d + w] : [h - d - w, h - d];
}

const set: PracticeSet = {
  conceptId: "h1-quadratic-max-min",
  templates: [
    {
      id: "vertex-value",
      title: "범위가 없을 때의 최대·최소",
      level: 1,
      make: (r) => {
        const a = r.pick([1, 1, -1, -1, 2, -2]);
        const h = r.nonzero(-4, 4);
        const k = r.nonzero(-9, 9);
        const c = general(a, h, k);
        const word = a > 0 ? "최솟값" : "최댓값";
        return numeric({
          prompt: `이차함수 $y = ${poly(c)}$의 ${word}을 구하세요.`,
          answer: k,
          hints: ["$y = a(x - p)^{2} + q$ 꼴로 고쳐 꼭짓점을 찾아요.", a > 0 ? "아래로 볼록한 포물선은 꼭짓점에서 가장 낮아요." : "위로 볼록한 포물선은 꼭짓점에서 가장 높아요."],
          explain: `$y = ${poly(c)} = ${vform(a, h, k)}$. 꼭짓점은 $(${num(h)},\\ ${num(k)})$. ${a > 0 ? "아래로" : "위로"} 볼록하므로, $x = ${num(h)}$일 때 ${word}은 ${J(num(k))}.`,
        });
      },
    },
    {
      id: "vertex-inside",
      title: "꼭짓점이 범위 안에 있을 때",
      level: 1,
      make: (r) => {
        const a = r.pick([1, 1, -1, 2]);
        const h = r.nonzero(-3, 3);
        const k = r.int(-6, 6);
        const [lo, hi] = around(r, h);
        const askMax = r.bool();
        const [fl, fh] = [val(a, h, k, lo), val(a, h, k, hi)];
        const atVertex = askMax === a < 0;
        const ans = atVertex ? k : askMax ? Math.max(fl, fh) : Math.min(fl, fh);
        const xs = atVertex ? h : (askMax ? fl > fh : fl < fh) ? lo : hi;
        return numeric({
          prompt: `$${range(lo, hi)}$에서 이차함수 $y = ${vform(a, h, k)}$의 ${askMax ? "최댓값" : "최솟값"}을 구하세요.`,
          answer: ans,
          hints: [`꼭짓점의 $x$좌표 ${J(num(h), "이/가")} 범위 안에 있는지 먼저 확인해요.`, "꼭짓점과 양 끝, 세 곳의 함숫값을 비교해요."],
          explain: `꼭짓점의 $x$좌표 ${J(num(h), "은/는")} 범위 안에 있어요. 꼭짓점에서 $y = ${num(k)}$, 양 끝에서 $x = ${num(lo)}$일 때 $y = ${num(fl)}$, $x = ${num(hi)}$일 때 $y = ${num(fh)}$. 셋 중 가장 ${askMax ? "큰" : "작은"} 값은 $x = ${num(xs)}$일 때의 ${J(num(ans))}.`,
        });
      },
    },
    {
      id: "vertex-outside",
      title: "꼭짓점이 범위 밖에 있을 때",
      level: 1,
      make: (r) => {
        const a = r.pick([1, 1, -1, -1, 2]);
        const h = r.nonzero(-3, 3);
        const k = r.int(-6, 6);
        const [lo, hi] = beside(r, h);
        const askMax = r.bool();
        const [fl, fh] = [val(a, h, k, lo), val(a, h, k, hi)];
        const ans = askMax ? Math.max(fl, fh) : Math.min(fl, fh);
        return numeric({
          prompt: `$${range(lo, hi)}$에서 이차함수 $y = ${vform(a, h, k)}$의 ${askMax ? "최댓값" : "최솟값"}을 구하세요.`,
          answer: ans,
          hints: [`꼭짓점의 $x$좌표 ${J(num(h), "이/가")} 범위 안에 있는지 먼저 확인해요.`, "꼭짓점이 범위 밖이면 양 끝의 함숫값만 비교하면 돼요."],
          explain: `꼭짓점의 $x$좌표 ${J(num(h), "은/는")} 범위 밖에 있어서, 이 범위에서는 $x$가 커질수록 함숫값이 계속 ${fl < fh ? "커져요" : "작아져요"}. $x = ${num(lo)}$일 때 $y = ${num(fl)}$, $x = ${num(hi)}$일 때 $y = ${num(fh)}$. 그래서 ${askMax ? "최댓값" : "최솟값"}은 ${J(num(ans))}. 꼭짓점의 $y$좌표 ${J(num(k), "은/는")} 답이 될 수 없어요.`,
        });
      },
    },
    {
      id: "general-range-sum",
      title: "최댓값과 최솟값의 합",
      level: 2,
      make: (r) => {
        const a = r.pick([1, 1, -1, 2]);
        const h = r.nonzero(-3, 3);
        const k = r.int(-7, 7);
        const inside = r.bool(0.7);
        const [lo, hi] = inside ? around(r, h) : beside(r, h);
        const c = general(a, h, k);
        const vals = [val(a, h, k, lo), val(a, h, k, hi), ...(inside ? [k] : [])];
        const [M, m] = [Math.max(...vals), Math.min(...vals)];
        need(M + m !== 0);
        return numeric({
          prompt: `$${range(lo, hi)}$에서 이차함수 $y = ${poly(c)}$의 최댓값과 최솟값의 합을 구하세요.`,
          answer: M + m,
          hints: ["먼저 $y = a(x - p)^{2} + q$ 꼴로 고쳐 꼭짓점을 찾아요.", "꼭짓점이 범위 안이면 꼭짓점과 양 끝을, 밖이면 양 끝만 비교해요."],
          explain: `$y = ${vform(a, h, k)}$ 꼴로 고치면 꼭짓점의 $x$좌표는 $${num(h)}$, 범위 ${inside ? "안" : "밖"}이에요. ${inside ? `꼭짓점에서 $y = ${num(k)}$, ` : ""}$x = ${num(lo)}$일 때 $y = ${num(vals[0])}$, $x = ${num(hi)}$일 때 $y = ${num(vals[1])}$. 최댓값 $${num(M)}$, 최솟값 $${num(m)}$. 합은 ${J(`${num(M)} + ${paren(m)} = ${num(M + m)}`)}.`,
        });
      },
    },
    {
      id: "find-k",
      title: "최댓값·최솟값으로 상수 찾기",
      level: 2,
      make: (r) => {
        const a = r.pick([1, 1, -1, -1, 2]);
        const h = r.nonzero(-5, 5);
        const K = r.nonzero(-9, 9);
        const k = a * h * h + K;
        need(k !== K);
        const word = a > 0 ? "최솟값" : "최댓값";
        const f = linear([[a, "x^{2}"], [-2 * a * h, "x"], [1, "k"]]);
        return numeric({
          prompt: `이차함수 $y = ${f}$의 ${word}이 $${num(K)}$일 때, 상수 $k$의 값을 구하세요.`,
          answer: k,
          hints: ["$k$를 그대로 둔 채 $y = a(x - p)^{2} + q$ 꼴로 고쳐요.", `${word}은 꼭짓점의 $y$좌표예요. 그 값을 $k$로 나타내요.`],
          explain: `$y = ${vform(a, h, 0)} ${signed(-a * h * h)} + k$. ${word}은 꼭짓점의 $y$좌표 $k ${signed(-a * h * h)}$. 이 값이 ${J(num(K), "이어야/여야")} 하므로 ${J(`k = ${num(k)}`)}.`,
        });
      },
    },
    {
      id: "fence",
      title: "울타리로 가장 넓게",
      level: 2,
      make: (r) => {
        const t = r.int(2, 15);
        const L = 4 * t;
        if (r.bool(0.6)) {
          return numeric({
            prompt: `길이가 ${L} m인 철망으로 한쪽 벽을 이용해 직사각형 모양의 우리를 만들려고 해요. 벽 쪽에는 철망을 치지 않을 때, 우리의 넓이의 최댓값은 몇 m²일까요?`,
            answer: 2 * t * t,
            unit: "m²",
            hints: [`벽과 수직인 변의 길이를 $x$ m라 하면, 벽과 나란한 변은 $(${L} - 2x)$ m예요.`, `넓이 $x(${L} - 2x)$를 꼭짓점 꼴로 고쳐요.`],
            explain: `벽과 수직인 변을 $x$ m라 하면 넓이는 $x(${L} - 2x) = -2x^{2} + ${L}x = -2(x - ${t})^{2} + ${2 * t * t}$. $0 < x < ${2 * t}$에서 $x = ${t}$일 때 가장 커서 최댓값은 ${2 * t * t} m²예요.`,
          });
        }
        return numeric({
          prompt: `길이가 ${L} m인 끈을 모두 써서 직사각형 모양의 텃밭 둘레를 두르려고 해요. 텃밭의 넓이의 최댓값은 몇 m²일까요?`,
          answer: t * t,
          unit: "m²",
          hints: [`가로를 $x$ m라 하면 세로는 $(${2 * t} - x)$ m예요.`, `넓이 $x(${2 * t} - x)$를 꼭짓점 꼴로 고쳐요.`],
          explain: `가로를 $x$ m라 하면 넓이는 $x(${2 * t} - x) = -x^{2} + ${2 * t}x = -(x - ${t})^{2} + ${t * t}$. $0 < x < ${2 * t}$에서 $x = ${t}$일 때 가장 커서 최댓값은 ${t * t} m²예요. 이때 텃밭은 정사각형이에요.`,
        });
      },
    },
    {
      id: "ball",
      title: "가장 높이 올라간 순간",
      level: 2,
      make: (r) => {
        const t0 = r.int(1, 4);
        const c = r.int(0, 12);
        const top = 5 * t0 * t0 + c;
        const f = poly([-5, 10 * t0, c], "t");
        const askTime = r.bool(0.35);
        return numeric({
          prompt: `물 로켓을 쏘아 올린 지 $t$초 후의 높이가 $(${f})$ m예요. ${askTime ? "물 로켓이 가장 높이 올라가는 것은 쏘아 올린 지 몇 초 후일까요?" : "물 로켓이 가장 높이 올라갔을 때의 높이는 몇 m일까요?"}`,
          answer: askTime ? t0 : top,
          unit: askTime ? "초" : "m",
          hints: ["높이를 나타내는 식은 $t$에 대한 이차함수예요. 꼭짓점 꼴로 고쳐요.", `$-5t^{2} + ${10 * t0}t = -5(t^{2} - ${2 * t0}t)$로 묶어 시작해요.`],
          explain: `$${f} = -5(t - ${t0})^{2} + ${top}$. 위로 볼록하므로 $t = ${t0}$일 때 가장 높고, 그 높이는 ${top} m예요.${askTime ? ` 답은 ${t0}초 후예요.` : ""}`,
        });
      },
    },
    {
      id: "find-k-range",
      title: "한쪽 값으로 다른 쪽 값 찾기",
      level: 3,
      make: (r) => {
        const a = r.pick([1, -1]);
        const h = r.nonzero(-3, 3);
        const K = r.int(-8, 9);
        const [lo, hi] = around(r, h);
        const k = a * h * h + K;
        need(k !== 0 && k !== K);
        const d = Math.max(h - lo, hi - h);
        const far = h - lo > hi - h ? lo : hi;
        const ans = K + a * d * d;
        const given = a > 0 ? "최솟값" : "최댓값";
        const asked = a > 0 ? "최댓값" : "최솟값";
        const f = linear([[a, "x^{2}"], [-2 * a * h, "x"], [1, "k"]]);
        return numeric({
          prompt: `$${range(lo, hi)}$에서 이차함수 $y = ${f}$의 ${given}이 $${num(K)}$일 때, ${asked}을 구하세요. (단, $k$는 상수)`,
          answer: ans,
          hints: [`꼭짓점 꼴로 고치면 꼭짓점의 $x$좌표는 $${num(h)}$, 범위 안이에요. ${given}은 꼭짓점에서 생겨요.`, `$k$를 구한 다음, 꼭짓점에서 더 먼 쪽 끝의 함숫값을 계산해요.`],
          explain: `$y = ${vform(a, h, 0)} ${signed(-a * h * h)} + k$. 꼭짓점이 범위 안이라 ${given}은 $k ${signed(-a * h * h)} = ${num(K)}$, 곧 $k = ${num(k)}$. ${asked}은 꼭짓점에서 더 먼 끝 $x = ${num(far)}$에서 생기고, 그 값은 ${J(`${a === 1 ? "" : "-"}${paren(far - h)}^{2} ${signed(K)} = ${num(ans)}`)}.`,
        });
      },
    },
    {
      id: "price",
      title: "매출이 가장 커지는 값",
      level: 3,
      make: (r) => {
        const A = r.int(10, 30);
        const x0 = r.int(1, 8);
        const q = r.pick([2, 5, 10]);
        const B = A + 2 * x0;
        const [P, N] = [100 * A, q * B];
        const item = r.pick(["빵", "공책", "주스", "샌드위치", "머핀"]);
        const best = P + 100 * x0;
        return numeric({
          prompt: `한 개에 ${comma(P)}원인 ${josa(item, "이/가")} 하루에 ${N}개 팔려요. 값을 100원 올릴 때마다 하루 판매량이 ${q}개씩 줄어든다고 할 때, 하루 매출이 가장 커지는 한 개의 값은 얼마일까요?`,
          answer: best,
          unit: "원",
          hints: [`값을 100원씩 $x$번 올리면 한 개의 값은 $(${P} + 100x)$원, 판매량은 $(${N} - ${q}x)$개예요.`, "매출 = (한 개의 값) × (판매량)을 $x$에 대한 이차함수로 나타내요."],
          explain: `값을 100원씩 $x$번 올리면 매출은 $(${P} + 100x)(${N} - ${q}x) = ${100 * q}(${A} + x)(${B} - x)$원이에요. $(${A} + x)(${B} - x) = -(x - ${x0})^{2} + ${(A + x0) ** 2}$. 그래서 $x = ${x0}$일 때 가장 커요. 이때 한 개의 값은 ${comma(best)}원이에요.`,
        });
      },
    },
  ],
};
export default set;
