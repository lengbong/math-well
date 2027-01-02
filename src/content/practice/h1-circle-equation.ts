import type { PracticeSet } from "@/content/types";
import { choice, josa, linear, need, num, numeric, paren, pickOne, sqrtTex } from "@/lib/practice";

const pt = (x: number, y: number) => `$(${num(x)}, ${num(y)})$`;
const sub = (v: string, a: number) => (a === 0 ? v : a > 0 ? `${v} - ${num(a)}` : `${v} + ${num(-a)}`);
const sq = (v: string, a: number) => (a === 0 ? `${v}^2` : `(${sub(v, a)})^2`);
/** (x − a)² + (y − b)² = k */
const circle = (a: number, b: number, k: number) => `${sq("x", a)} + ${sq("y", b)} = ${num(k)}`;
/** x² + y² + Ax + By + C = 0 */
const expanded = (a: number, b: number, r2: number) => `${linear([[1, "x^2"], [1, "y^2"], [-2 * a, "x"], [-2 * b, "y"], [a * a + b * b - r2, ""]])} = 0`;
/** x² + y² = n인 격자점 */
function lattice(n: number): [number, number][] {
  const out: [number, number][] = [];
  for (let x = -12; x <= 12; x++) for (let y = -12; y <= 12; y++) if (x * x + y * y === n) out.push([x, y]);
  return out;
}
const STEPS: [number, number, number][] = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13]];
const WHERE = ["원의 안쪽에 있어요", "원 위에 있어요", "원의 바깥쪽에 있어요"];

const set: PracticeSet = {
  conceptId: "h1-circle-equation",
  templates: [
    {
      id: "read-center-radius",
      title: "식에서 중심과 반지름 읽기",
      level: 1,
      make: (r) => {
        const a = r.nonzero(-6, 6);
        const b = r.nonzero(-6, 6);
        const r2 = r.pick([4, 9, 16, 25, 36, 49, 2, 3, 5, 6, 7, 10, 12]);
        need(a !== b);
        const rad = sqrtTex(r2);
        const opt = (x: number, y: number, rr: string) => `중심 ${pt(x, y)}, 반지름 $${rr}$`;
        return choice(r, {
          prompt: `원 $${circle(a, b, r2)}$의 중심과 반지름은 무엇일까요?`,
          correct: opt(a, b, rad),
          wrong: [opt(-a, -b, rad), opt(a, b, String(r2)), opt(-a, -b, String(r2)), opt(b, a, rad)],
          hints: ["$(x - a)^2 + (y - b)^2 = r^2$에서 중심은 $(a, b)$예요. 괄호 안의 부호와 반대예요.", "오른쪽의 수는 반지름이 아니라 반지름의 제곱이에요."],
          explain: `괄호 안을 $x - \\square$, $y - \\square$ 꼴로 보면 $${sq("x", a)} = (x - ${paren(a)})^2$, $${sq("y", b)} = (y - ${paren(b)})^2$이니 중심은 ${josa(pt(a, b), "이에요/예요")}. $r^2 = ${r2}$이니 반지름은 ${josa(`$${rad}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "write-standard",
      title: "중심과 반지름으로 식 쓰기",
      level: 1,
      make: (r) => {
        const a = r.nonzero(-6, 6);
        const b = r.nonzero(-6, 6);
        const rad = r.int(2, 7);
        return choice(r, {
          prompt: `중심이 ${pt(a, b)}이고 반지름이 ${rad}인 원의 방정식은 무엇일까요?`,
          correct: `$${circle(a, b, rad * rad)}$`,
          wrong: [`$${circle(-a, -b, rad * rad)}$`, `$${circle(a, b, rad)}$`, `$${circle(-a, -b, rad)}$`, `$${circle(a, b, 2 * rad)}$`],
          hints: ["중심이 $(a, b)$, 반지름이 $r$인 원은 $(x - a)^2 + (y - b)^2 = r^2$이에요.", "괄호 안은 '$x$ 빼기 중심의 $x$좌표'예요."],
          explain: `$(x - ${paren(a)})^2 + (y - ${paren(b)})^2 = ${rad}^2$을 정리하면 ${josa(`$${circle(a, b, rad * rad)}$`, "이에요/예요")}. 오른쪽은 반지름의 제곱 ${josa(rad * rad, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "point-on-circle",
      title: "원 위의 점 고르기",
      level: 1,
      make: (r) => {
        const n = r.pick([5, 8, 10, 13, 17, 18, 20, 25, 26, 29, 32, 34, 37, 40, 41, 45, 50, 52]);
        const [x, y] = r.pick(lattice(n));
        need(x !== 0 && y !== 0);
        const cands: [number, number][] = [
          [x, y + 1],
          [x + 1, y],
          [x - 1, y],
          [y + 1, x - 1],
          [x, y - 1],
          [y, x + 1],
        ];
        const wrong = r.shuffle(cands.filter(([u, v]) => u * u + v * v !== n));
        return choice(r, {
          prompt: `원 $x^2 + y^2 = ${n}$ 위에 있는 점은 어느 것일까요?`,
          correct: pt(x, y),
          wrong: wrong.map(([u, v]) => pt(u, v)),
          hints: ["원 위의 점은 좌표를 식에 넣으면 등호가 맞아요.", "음수도 제곱하면 양수가 돼요."],
          explain: `$${paren(x)}^2 + ${paren(y)}^2 = ${x * x} + ${y * y} = ${n}$이니 ${josa(pt(x, y), "은/는")} 원 위에 있어요. 나머지 점은 제곱해서 더한 값이 ${josa(n, "이/가")} 아니에요.`,
        });
      },
    },
    {
      id: "radius-from-point",
      title: "지나는 점으로 반지름 구하기",
      level: 2,
      make: (r) => {
        const [dx0, dy0, rad] = r.pick(STEPS);
        const dx = r.bool() ? dx0 : -dx0;
        const dy = r.bool() ? dy0 : -dy0;
        const a = r.int(-5, 5);
        const b = r.int(-5, 5);
        need(a !== 0 || b !== 0);
        return numeric({
          prompt: `중심이 ${pt(a, b)}인 원이 점 ${josa(pt(a + dx, b + dy), "을/를")} 지나요. 이 원의 반지름을 구하세요.`,
          answer: rad,
          hints: ["반지름은 중심에서 원 위의 점까지의 거리예요.", "가로로 몇 칸, 세로로 몇 칸 떨어졌는지 구해 피타고라스 정리를 써요."],
          explain: `가로 $${num(a + dx)} - ${paren(a)} = ${num(dx)}$, 세로 $${num(b + dy)} - ${paren(b)} = ${num(dy)}$만큼 떨어져 있어요. $${paren(dx)}^2 + ${paren(dy)}^2 = ${rad * rad}$이니 반지름은 ${josa(`$\\sqrt{${rad * rad}} = ${rad}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "find-k",
      title: "원 위의 점의 좌표 구하기",
      level: 2,
      make: (r) => {
        const [dx0, dy, rad] = r.pick(STEPS);
        const dx = r.bool() ? dx0 : -dx0;
        const a = r.int(-4, 4);
        const b = r.int(-dy + 1, dy - 1);
        need(b !== 0);
        return numeric({
          prompt: `중심이 ${pt(a, b)}, 반지름이 ${rad}인 원이 점 $(${num(a + dx)}, k)$를 지나요. $k$가 양수일 때 $k$의 값을 구하세요.`,
          answer: b + dy,
          hints: [`원의 방정식 $${circle(a, b, rad * rad)}$에 점의 좌표를 넣어요.`, "제곱해서 같은 수가 되는 수는 양수와 음수 두 개예요."],
          explain: `$(${num(a + dx)} - ${paren(a)})^2 + (k - ${paren(b)})^2 = ${rad * rad}$에서 ${josa(`$(${sub("k", b)})^2 = ${dy * dy}$`, "이에요/예요")}. $${sub("k", b)} = ${dy}$ 또는 $${sub("k", b)} = ${-dy}$이니 $k = ${num(b + dy)}$ 또는 $k = ${num(b - dy)}$이고, 양수는 ${josa(`$${num(b + dy)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "expanded-radius",
      title: "펼친 식에서 반지름 구하기",
      level: 2,
      make: (r) => {
        const a = r.int(-5, 5);
        const b = r.int(-5, 5);
        const rad = r.int(2, 7);
        need(a !== 0 && b !== 0 && a * a + b * b !== rad * rad);
        return numeric({
          prompt: `원 $${expanded(a, b, rad * rad)}$의 반지름을 구하세요.`,
          answer: rad,
          hints: ["$x$항과 $y$항을 각각 완전제곱식으로 묶어요.", `$${linear([[1, "x^2"], [-2 * a, "x"]])} = ${sq("x", a)} - ${a * a}$이에요.`.replace(/\$이에요\.$/, "$로 바꿀 수 있어요.").replace(`${a * a}$로`, josa(`${a * a}$`, "으로/로"))],
          explain: `$${sq("x", a)} - ${a * a} + ${sq("y", b)} - ${b * b} ${a * a + b * b - rad * rad < 0 ? "-" : "+"} ${Math.abs(a * a + b * b - rad * rad)} = 0$이니 ${josa(`$${circle(a, b, rad * rad)}$`, "이에요/예요")}. 중심은 ${pt(a, b)}, 반지름은 ${josa(`$\\sqrt{${rad * rad}} = ${rad}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "inside-outside",
      title: "점이 원의 안에 있을까, 밖에 있을까",
      level: 2,
      make: (r) => {
        const rad = r.pick([5, 10, 13]);
        const kind = r.int(0, 2);
        const a = r.int(-4, 4);
        const b = r.int(-4, 4);
        let [u, v] = r.pick(lattice(rad * rad));
        for (let i = 0; i < 40 && kind !== 1; i++) {
          [u, v] = [r.int(-rad - 3, rad + 3), r.int(-rad - 3, rad + 3)];
          const w = u * u + v * v;
          if (u !== 0 && v !== 0 && w >= 10 && Math.abs(w - rad * rad) <= 45 && (kind === 0 ? w < rad * rad : w > rad * rad)) break;
        }
        const val = u * u + v * v;
        const where = val < rad * rad ? 0 : val === rad * rad ? 1 : 2;
        need(where === kind && u !== 0 && v !== 0 && Math.abs(val - rad * rad) <= 45 && val >= 10);
        return pickOne({
          prompt: `점 ${josa(pt(a + u, b + v), "은/는")} 원 $${circle(a, b, rad * rad)}$의 어디에 있을까요?`,
          choices: WHERE,
          correct: WHERE[where],
          hints: ["중심에서 그 점까지의 거리를 반지름과 비교해요.", "점의 좌표를 식의 왼쪽에 넣은 값을 오른쪽 수와 비교해도 돼요."],
          explain: `점의 좌표를 왼쪽에 넣으면 $${paren(u)}^2 + ${paren(v)}^2 = ${val}$이에요. 이 값은 중심에서 점까지의 거리의 제곱인데, 반지름의 제곱 ${rad * rad}${where === 0 ? "보다 작으니 점은 원의 안쪽에 있어요" : where === 1 ? "과 같으니 점은 원 위에 있어요" : "보다 크니 점은 원의 바깥쪽에 있어요"}.`.replace(`= ${val}$이에요.`, `= ${val}$${josa(val, "이에요/예요").slice(String(val).length)}.`).replace(`${rad * rad}과 같으니`, `${josa(rad * rad, "과/와")} 같으니`),
        });
      },
    },
    {
      id: "tangent-to-axis",
      title: "축에 접하는 원",
      level: 2,
      make: (r) => {
        const a = r.nonzero(-7, 7);
        const b = r.nonzero(-7, 7);
        need(Math.abs(a) !== Math.abs(b) && Math.abs(a) > 1 && Math.abs(b) > 1);
        const xAxis = r.bool();
        const rad = Math.abs(xAxis ? b : a);
        const other = Math.abs(xAxis ? a : b);
        return choice(r, {
          prompt: `중심이 ${pt(a, b)}이고 $${xAxis ? "x" : "y"}$축에 접하는(딱 한 점에서만 닿는) 원의 방정식은 무엇일까요?`,
          correct: `$${circle(a, b, rad * rad)}$`,
          wrong: [`$${circle(a, b, other * other)}$`, `$${circle(a, b, rad)}$`, `$${circle(-a, -b, rad * rad)}$`, `$${circle(a, b, a * a + b * b)}$`],
          hints: [`$${xAxis ? "x" : "y"}$축에 딱 닿으려면 중심에서 $${xAxis ? "x" : "y"}$축까지의 거리가 반지름과 같아야 해요.`, `중심에서 $${xAxis ? "x" : "y"}$축까지의 거리는 중심의 $${xAxis ? "y" : "x"}$좌표의 크기예요.`],
          explain: `중심 ${pt(a, b)}에서 $${xAxis ? "x" : "y"}$축까지의 거리는 $|${num(xAxis ? b : a)}| = ${rad}$이고, 이것이 반지름이에요. 그래서 원의 방정식은 ${josa(`$${circle(a, b, rad * rad)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "center-on-axis",
      title: "축 위에 중심이 있는 원",
      level: 3,
      make: (r) => {
        const r2 = r.pick([5, 10, 13, 17, 20, 25, 26, 29, 34, 37, 40, 41, 45, 50]);
        const pts = lattice(r2).filter(([, v]) => v !== 0);
        const [[u1, v1], [u2, v2]] = r.sample(pts, 2);
        const c = r.int(-3, 3);
        need(u1 !== u2 && Math.abs(v1) !== Math.abs(v2));
        const xAxis = r.bool();
        const A = xAxis ? pt(c + u1, v1) : pt(v1, c + u1);
        const B = xAxis ? pt(c + u2, v2) : pt(v2, c + u2);
        const [p1, p2] = [c + u1, c + u2];
        const ax = xAxis ? "x" : "y";
        return numeric({
          prompt: `중심이 $${ax}$축 위에 있고 두 점 A${A}, B${josa(B, "을/를")} 지나는 원이 있어요. 이 원의 반지름의 제곱을 구하세요.`,
          answer: r2,
          hints: [`중심을 ${xAxis ? "$(c, 0)$이라" : "$(0, c)$라"} 하면, 중심에서 A까지의 거리와 B까지의 거리가 같아요.`, "두 거리의 제곱이 같다는 식을 세우면 $c^2$이 양쪽에서 지워져요."],
          explain: `중심을 ${xAxis ? "$(c, 0)$이라" : "$(0, c)$라"} 하면 ${josa(`$(${num(p1)} - c)^2 + ${v1 * v1} = (${num(p2)} - c)^2 + ${v2 * v2}$`, "이에요/예요")}. 이것을 풀면 $c = ${num(c)}$이고, 중심에서 A까지의 거리의 제곱은 $${paren(u1)}^2 + ${paren(v1)}^2 = ${r2}$이니 반지름의 제곱은 ${josa(r2, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "tangent-both-axes",
      title: "두 축에 접하는 원",
      level: 3,
      make: (r) => {
        const [p, q] = r.pick<[number, number]>([[1, 2], [2, 1], [2, 4], [4, 2], [1, 8], [8, 1], [2, 9], [9, 2], [3, 6], [6, 3], [4, 8], [8, 4]]);
        const root = Math.round(Math.sqrt(2 * p * q));
        need(root * root === 2 * p * q);
        const [r1, r2] = [p + q - root, p + q + root];
        const ask = r.int(0, 2);
        const what = ["두 원의 반지름의 합", "두 원 가운데 큰 원의 반지름", "두 원 가운데 작은 원의 반지름"][ask];
        const ans = [r1 + r2, r2, r1][ask];
        return numeric({
          prompt: `중심이 제1사분면에 있고 $x$축과 $y$축에 모두 접하면서 점 ${josa(pt(p, q), "을/를")} 지나는 원은 두 개예요. ${what}을 구하세요.`,
          answer: ans,
          hints: ["두 축에 모두 접하면 중심에서 두 축까지의 거리가 모두 반지름과 같아요. 그래서 중심은 $(r, r)$이에요.", `$(${p} - r)^2 + (${q} - r)^2 = r^2$을 정리해요.`],
          explain: `중심이 $(r, r)$이니 $(${p} - r)^2 + (${q} - r)^2 = r^2$, 곧 $r^2 - ${2 * (p + q)}r + ${p * p + q * q} = 0$이에요. $(r - ${r1})(r - ${r2}) = 0$에서 반지름은 ${r1} 또는 ${josa(r2, "이에요/예요")}. 그래서 답은 ${josa(ans, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
