import type { PracticeSet } from "@/content/types";
import { choice, josa, josaOnly, need, num, numeric, reduce, round, sqrtTex } from "@/lib/practice";

const rad = (d: number) => (d * Math.PI) / 180;
type Fn = "sin" | "cos" | "tan";
/** 문제에 적어 주는 삼각비의 값(소수 둘째 자리까지 반올림) */
const V = (fn: Fn, d: number) => round(Math[fn](rad(d)), 2);
const f2 = (x: number) => x.toFixed(2);
const given = (fns: Fn[], d: number) => fns.map((fn) => `$\\${fn} ${d}° = ${f2(V(fn, d))}$`).join(", ");

/** 보기 하나: 글(수식)과 그 값 */
type Opt = [tex: string, value: number];
/** 정답과 값이 같은 오답, 서로 값이 같은 오답, 0 이하인 오답을 뺀다 */
function wrongs(correct: Opt, cands: Opt[]): string[] {
  const used = [correct[1]];
  const out: string[] = [];
  for (const [t, v] of cands) {
    if (v <= 0 || used.some((u) => Math.abs(u - v) < 1e-6)) continue;
    used.push(v);
    out.push(t);
  }
  return out;
}
/** p√n/q 꼴(기약). 예: rootOver(6, 3, 4) → "\\dfrac{3\\sqrt{3}}{2}" */
function rootOver(p: number, n: number, q: number): Opt {
  const [a, b] = reduce(p, q);
  const top = n === 1 ? String(a) : `${a === 1 ? "" : a}\\sqrt{${n}}`;
  return [`$${b === 1 ? top : `\\dfrac{${top}}{${b}}`}$`, (p * Math.sqrt(n)) / q];
}
/** a√3 ± b 꼴 */
const k3 = (a: number) => `${a === 1 ? "" : a}\\sqrt{3}`;
const SPECIAL: Record<number, { sin: string; n: number }> = {
  30: { sin: "\\dfrac{1}{2}", n: 1 },
  45: { sin: "\\dfrac{\\sqrt{2}}{2}", n: 2 },
  60: { sin: "\\dfrac{\\sqrt{3}}{2}", n: 3 },
};
const PLACES = ["등대", "전망대", "절벽", "건물 옥상"];

const set: PracticeSet = {
  conceptId: "m3-trig-application",
  templates: [
    {
      id: "side-from-hypotenuse",
      title: "빗변으로 다른 변 구하기",
      level: 1,
      make: (r) => {
        const d = r.int(12, 78);
        const hyp = r.pick([5, 10, 20, 30, 40]);
        const fn: Fn = r.bool() ? "sin" : "cos";
        const side = fn === "sin" ? "BC" : "AC";
        const ans = round(hyp * V(fn, d));
        need(!Number.isInteger(ans) && d !== 45);
        return numeric({
          prompt: `$\\angle C = 90°$, $\\angle A = ${d}°$, $\\overline{AB} = ${hyp}$인 직각삼각형 ABC에서 $\\overline{${side}}$의 길이를 구하세요. 소수로 답하세요. (${given(["sin", "cos"], d)})`,
          answer: ans,
          hints: [`$\\overline{${side}}$는 $\\angle A$${fn === "sin" ? "와 마주 보는 변" : "에 붙어 있는(빗변이 아닌) 변"}이에요.`, `$\\overline{${side}} = \\overline{AB} \\${fn} A$`],
          explain: `빗변을 알 때는 sin이나 cos을 곱해요. $\\overline{${side}} = ${hyp} \\${fn} ${d}° = ${hyp} \\times ${f2(V(fn, d))}$, 곧 ${josa(num(ans), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "which-formula",
      title: "변의 길이를 나타내는 식 고르기",
      level: 1,
      make: (r) => {
        const d = r.int(15, 75);
        const n = r.int(3, 20);
        need(d !== 45);
        const mul = (fn: Fn): Opt => [`$${n} \\${fn} ${d}°$`, n * Math[fn](rad(d))];
        const div = (fn: Fn): Opt => [`$\\dfrac{${n}}{\\${fn} ${d}°}$`, n / Math[fn](rad(d))];
        const cases: { known: string; ask: string; ok: Opt; why: string }[] = [
          { known: "AB", ask: "BC", ok: mul("sin"), why: `$\\sin ${d}° = \\dfrac{\\overline{BC}}{\\overline{AB}}$에서 $\\overline{BC} = ${n} \\sin ${d}°$` },
          { known: "AB", ask: "AC", ok: mul("cos"), why: `$\\cos ${d}° = \\dfrac{\\overline{AC}}{\\overline{AB}}$에서 $\\overline{AC} = ${n} \\cos ${d}°$` },
          { known: "AC", ask: "BC", ok: mul("tan"), why: `$\\tan ${d}° = \\dfrac{\\overline{BC}}{\\overline{AC}}$에서 $\\overline{BC} = ${n} \\tan ${d}°$` },
          { known: "AC", ask: "AB", ok: div("cos"), why: `$\\cos ${d}° = \\dfrac{\\overline{AC}}{\\overline{AB}}$에서 $\\overline{AB} = \\dfrac{${n}}{\\cos ${d}°}$` },
          { known: "BC", ask: "AB", ok: div("sin"), why: `$\\sin ${d}° = \\dfrac{\\overline{BC}}{\\overline{AB}}$에서 $\\overline{AB} = \\dfrac{${n}}{\\sin ${d}°}$` },
          { known: "BC", ask: "AC", ok: div("tan"), why: `$\\tan ${d}° = \\dfrac{\\overline{BC}}{\\overline{AC}}$에서 $\\overline{AC} = \\dfrac{${n}}{\\tan ${d}°}$` },
        ];
        const c = r.pick(cases);
        const all = r.shuffle([mul("sin"), mul("cos"), mul("tan"), div("sin"), div("cos"), div("tan")]);
        return choice(r, {
          prompt: `$\\angle C = 90°$, $\\angle A = ${d}°$, $\\overline{${c.known}} = ${n}$인 직각삼각형 ABC에서 $\\overline{${c.ask}}$의 길이를 나타낸 식은 무엇일까요?`,
          correct: c.ok[0],
          wrong: wrongs(c.ok, all),
          hints: ["빗변은 AB, 각 A와 마주 보는 변은 BC, 각 A에 붙은 변은 AC예요.", `아는 변 $\\overline{${c.known}}$와 구할 변 $\\overline{${c.ask}}$가 함께 들어 있는 삼각비는 sin, cos, tan 가운데 무엇일까요?`],
          explain: `${c.why}.`,
        });
      },
    },
    {
      id: "area-two-sides",
      title: "두 변과 끼인각으로 넓이 구하기",
      level: 1,
      make: (r) => {
        const B = r.pick([30, 45, 60]);
        const [c, a] = [r.int(3, 12), r.int(3, 12)];
        need(a !== c);
        const n = SPECIAL[B].n;
        const ok = rootOver(a * c, n, 4);
        // cos을 쓴 실수: 30°와 60°가 서로 바뀐다
        const cosN = B === 30 ? 3 : B === 60 ? 1 : 2;
        return choice(r, {
          prompt: `$\\triangle ABC$에서 $\\overline{AB} = ${c}$, $\\overline{BC} = ${a}$, $\\angle B = ${B}°$일 때 넓이는 얼마일까요?`,
          correct: ok[0],
          wrong: wrongs(ok, [rootOver(a * c, n, 2), rootOver(a * c, cosN, 4), rootOver(a * c, 1, 2), rootOver(a * c, n, 1), rootOver(a * c, cosN, 2), rootOver(a * c, 1, 1)]),
          hints: ["두 변과 그 끼인각을 알면 $S = \\dfrac{1}{2}ac \\sin B$예요.", `$\\sin ${B}° = ${SPECIAL[B].sin}$`],
          explain: `$S = \\dfrac{1}{2} \\times ${a} \\times ${c} \\times \\sin ${B}° = \\dfrac{1}{2} \\times ${a} \\times ${c} \\times ${SPECIAL[B].sin} = ${ok[0].slice(1, -1)}$. 꼭짓점 A에서 변 BC에 그은 높이가 $${c} \\sin ${B}°$라서 이렇게 구해요.`,
        });
      },
    },
    {
      id: "real-length",
      title: "생활 속 길이 구하기",
      level: 2,
      make: (r) => {
        const kind = r.int(0, 3);
        const ctx = [
          () => {
            const [L, d] = [r.pick([5, 8, 10, 12, 15, 20]), r.int(5, 18)];
            return { d, L, fn: "sin" as Fn, text: `길이가 ${L} m인 경사로가 땅과 ${d}°의 각을 이루고 있어요. 경사로의 위쪽 끝은 땅에서 몇 m 높이에 있을까요?`, why: "경사로가 빗변이고 높이는 각과 마주 보는 변이라 sin을 써요." };
          },
          () => {
            const [L, d] = [r.pick([3, 4, 5, 6, 8, 10]), r.int(58, 76)];
            return { d, L, fn: "cos" as Fn, text: `길이가 ${L} m인 사다리를 벽에 기대었더니 땅과 이루는 각이 ${d}°였어요. 사다리의 아래 끝은 벽에서 몇 m 떨어져 있을까요?`, why: "사다리가 빗변이고 벽까지의 거리는 각에 붙은 변이라 cos을 써요." };
          },
          () => {
            const [L, d] = [r.pick([20, 30, 40, 50, 60, 80]), r.int(28, 62)];
            return { d, L, fn: "sin" as Fn, text: `길이가 ${L} m인 연줄이 팽팽하게 당겨져 땅과 ${d}°의 각을 이루고 있어요. 연은 땅에서 몇 m 높이에 떠 있을까요? (연줄을 잡은 손의 높이는 생각하지 않아요)`, why: "연줄이 빗변이고 높이는 각과 마주 보는 변이라 sin을 써요." };
          },
          () => {
            const [L, d] = [r.pick([4, 5, 6, 8, 10, 12, 15]), r.int(25, 60)];
            return { d, L, fn: "tan" as Fn, text: `땅에 수직으로 선 나무의 그림자 길이가 ${L} m이고, 그림자 끝에서 나무 꼭대기를 올려본각이 ${d}°예요. 나무의 높이는 몇 m일까요?`, why: "그림자가 밑변이고 나무의 높이는 각과 마주 보는 변이라 tan를 써요." };
          },
        ][kind]();
        const ans = round(ctx.L * V(ctx.fn, ctx.d));
        need(!Number.isInteger(ans) && ctx.d !== 45);
        return numeric({
          prompt: `${ctx.text} 소수로 답하세요. (${given(["sin", "cos", "tan"], ctx.d)})`,
          answer: ans,
          unit: "m",
          hints: ["직각삼각형을 그려서 아는 변과 구할 변이 빗변인지, 각과 마주 보는 변인지, 각에 붙은 변인지 정해요.", `세 값 가운데 $\\${ctx.fn} ${ctx.d}°$를 써요.`],
          explain: `${ctx.why} $${ctx.L} \\${ctx.fn} ${ctx.d}° = ${ctx.L} \\times ${f2(V(ctx.fn, ctx.d))}$이므로 답은 ${num(ans)} m예요.`,
        });
      },
    },
    {
      id: "elevation-height",
      title: "올려본각으로 높이 구하기",
      level: 2,
      make: (r) => {
        const eye = r.pick([1.5, 1.6, 1.4]);
        const dist = r.pick([10, 15, 20, 25, 30, 40, 50]);
        const d = r.int(22, 58);
        const what = r.pick(["나무", "건물", "탑", "가로등", "국기 게양대"]);
        const up = round(dist * V("tan", d));
        const ans = round(up + eye);
        need(d !== 45 && ans <= 60 && ans >= 6);
        return numeric({
          prompt: `눈높이가 ${num(eye)} m인 사람이 ${what}에서 ${dist} m 떨어진 곳에서 ${what} 꼭대기를 올려본각이 ${d}°였어요. ${what}의 높이는 몇 m일까요? 소수로 답하세요. (${given(["tan"], d)})`,
          answer: ans,
          unit: "m",
          hints: [`눈높이 위로 올라간 높이는 $${dist} \\tan ${d}°$예요.`, "눈높이를 더하는 것을 잊지 마세요."],
          explain: `눈높이 위의 높이는 $${dist} \\tan ${d}° = ${dist} \\times ${f2(V("tan", d))}$, 곧 ${num(up)} m예요. 눈높이 ${num(eye)} m를 더하면 ${num(ans)} m예요.`,
        });
      },
    },
    {
      id: "depression-distance",
      title: "내려본각으로 거리 구하기",
      level: 2,
      make: (r) => {
        const h = r.int(2, 30) * 3;
        const B = r.pick([30, 45, 60]);
        const place = r.pick(PLACES);
        const form = (b: number): Opt => (b === 30 ? rootOver(h, 3, 1) : b === 45 ? rootOver(h, 1, 1) : rootOver(h, 3, 3));
        const ok = form(B);
        const tanTex = { 30: "\\dfrac{\\sqrt{3}}{3}", 45: "1", 60: "\\sqrt{3}" }[B];
        const m = (o: Opt): Opt => [o[0].replace(/\$$/, "$ m"), o[1]];
        return choice(r, {
          prompt: `높이가 ${h} m인 ${place} 꼭대기에서 바다 위의 배를 내려다본 내려본각이 ${B}°였어요. ${place}의 바로 밑에서 배까지의 거리는 얼마일까요? (눈높이는 생각하지 않아요)`,
          correct: m(ok)[0],
          wrong: wrongs(ok, [form(30), form(45), form(60), rootOver(h, 3, 2), rootOver(h, 1, 2), rootOver(h, 2, 1)].map(m)),
          hints: [`배에서 ${place} 꼭대기를 올려본각도 ${B}°예요(엇각).`, `구하는 거리를 $x$ m라 하면 $\\tan ${B}° = \\dfrac{${h}}{x}$예요.`],
          explain: `배에서 꼭대기를 올려본각도 ${B}°(엇각)예요. 거리를 $x$ m라 하면 $\\tan ${B}° = \\dfrac{${h}}{x}$이고 $\\tan ${B}° = ${tanTex}$이므로 $x = ${h} \\div ${tanTex}$, 곧 ${m(ok)[0]}예요.`,
        });
      },
    },
    {
      id: "third-side",
      title: "두 변과 끼인각으로 나머지 변 구하기",
      level: 2,
      make: (r) => {
        const c = r.pick([4, 6, 8, 10, 12]);
        const a = r.int(c / 2 + 1, 15);
        need(a !== c);
        const half = c / 2;
        const ch = a - half;
        const sq = 3 * half * half + ch * ch;
        const opt = (n: number): Opt => [`$${sqrtTex(n)}$`, Math.sqrt(n)];
        const ok = opt(sq);
        return choice(r, {
          prompt: `$\\triangle ABC$에서 $\\overline{AB} = ${c}$, $\\overline{BC} = ${a}$, $\\angle B = 60°$일 때 $\\overline{AC}$의 길이는 얼마일까요?`,
          correct: ok[0],
          wrong: wrongs(ok, [opt(a * a + c * c), opt(3 * half * half + a * a), opt(half * half + ch * ch), opt(a * a + c * c + a * c), opt(3 * half * half + half * half + ch * ch)]),
          hints: ["꼭짓점 A에서 변 BC에 수선 AH를 그어 직각삼각형 두 개로 나눠요.", `$\\overline{AH} = ${c} \\sin 60°$, $\\overline{BH} = ${c} \\cos 60°$를 구하고, $\\overline{CH} = ${a} - \\overline{BH}$로 피타고라스 정리를 써요.`],
          explain: `A에서 BC에 내린 수선의 발을 H라 하면 $\\overline{AH} = ${c} \\sin 60° = ${sqrtTex(3, half)}$, $\\overline{BH} = ${c} \\cos 60° = ${half}$, $\\overline{CH} = ${a} - ${half} = ${ch}$${josaOnly(ch, "이에요/예요")}. $\\overline{AC}^2 = ${3 * half * half} + ${ch * ch} = ${sq}$이므로 $\\overline{AC}$의 길이는 ${josa(ok[0], "이에요/예요")}.`,
        });
      },
    },
    {
      id: "angle-from-area",
      title: "넓이로 끼인각 구하기",
      level: 2,
      make: (r) => {
        const B = r.pick([30, 45, 60]);
        const [c, a] = [r.int(2, 12), r.int(2, 12)];
        need(a !== c && (a * c) % 4 === 0);
        const k = (a * c) / 4;
        const n = SPECIAL[B].n;
        const area = sqrtTex(n, k);
        return numeric({
          prompt: `$\\triangle ABC$에서 $\\overline{AB} = ${c}$, $\\overline{BC} = ${a}$이고 넓이가 ${josa(`$${area}$`, "이에요/예요")}. $\\angle B$가 예각일 때 $\\angle B$는 몇 도일까요?`,
          answer: B,
          unit: "°",
          hints: [`$\\dfrac{1}{2} \\times ${a} \\times ${c} \\times \\sin B = ${area}$에서 $\\sin B$의 값을 구해요.`, "$\\sin 30° = \\dfrac{1}{2}$, $\\sin 45° = \\dfrac{\\sqrt{2}}{2}$, $\\sin 60° = \\dfrac{\\sqrt{3}}{2}$"],
          explain: `$\\dfrac{1}{2} \\times ${a} \\times ${c} \\times \\sin B = ${(a * c) / 2} \\sin B = ${area}$에서 양변을 ${josa((a * c) / 2, "으로/로")} 나누면 $\\sin B = ${SPECIAL[B].sin}$. 예각 가운데 sin의 값이 이것인 각은 ${B}°예요.`,
        });
      },
    },
    {
      id: "antenna",
      title: "두 올려본각으로 높이의 차 구하기",
      level: 3,
      make: (r) => {
        const k = r.int(2, 16);
        const d = 3 * k;
        const [lo, hi] = r.pick([[45, 60], [30, 45], [30, 60]]);
        const top = r.pick(["안테나", "깃대", "광고판 기둥"]);
        const ok: Opt =
          lo === 45 ? [`$${k3(d)} - ${d}$`, d * Math.sqrt(3) - d] : hi === 45 ? [`$${d} - ${k3(k)}$`, d - k * Math.sqrt(3)] : [`$${k3(2 * k)}$`, 2 * k * Math.sqrt(3)];
        const hTex = (b: number) => (b === 30 ? k3(k) : b === 45 ? String(d) : k3(d));
        const m = (o: Opt): Opt => [`${o[0]} m`, o[1]];
        const cands: Opt[] = [
          [`$${k3(d)} - ${d}$`, d * Math.sqrt(3) - d],
          [`$${d} - ${k3(k)}$`, d - k * Math.sqrt(3)],
          [`$${k3(2 * k)}$`, 2 * k * Math.sqrt(3)],
          [`$${k3(d)}$`, d * Math.sqrt(3)],
          [`$${k3(k)}$`, k * Math.sqrt(3)],
          [`$${d}$`, d],
        ];
        return choice(r, {
          prompt: `건물에서 ${d} m 떨어진 땅 위의 한 점에서 건물 옥상 끝을 올려본각이 ${lo}°, 옥상 끝에 수직으로 세운 ${top}의 꼭대기를 올려본각이 ${hi}°였어요. ${top}의 길이는 얼마일까요? (눈높이는 생각하지 않아요)`,
          correct: m(ok)[0],
          wrong: wrongs(ok, cands).map((t) => `${t} m`),
          hints: [`건물의 높이와, 땅에서 ${top} 꼭대기까지의 높이를 따로 구해요. 밑변은 둘 다 ${d} m예요.`, `높이는 $${d} \\tan ${lo}°$와 $${d} \\tan ${hi}°$예요. 둘의 차를 구해요.`],
          explain: `건물의 높이는 $${d} \\tan ${lo}° = ${hTex(lo)}$ (m), ${top} 꼭대기까지의 높이는 $${d} \\tan ${hi}° = ${hTex(hi)}$ (m)예요. 두 높이의 차가 ${top}의 길이이므로 답은 ${m(ok)[0]}예요.`,
        });
      },
    },
    {
      id: "height-two-angles",
      title: "양 끝 각으로 높이 구하기",
      level: 3,
      make: (r) => {
        const m = r.int(2, 20);
        const L = 2 * m;
        const [B, C] = r.pick([[45, 60], [60, 45], [45, 30], [30, 45], [30, 60], [60, 30]]);
        const key = [B, C].sort((x, y) => x - y).join("-");
        const f4560: Opt = [`$${3 * m} - ${k3(m)}$`, m * (3 - Math.sqrt(3))];
        const f3045: Opt = [`$${k3(m)} - ${m}$`, m * (Math.sqrt(3) - 1)];
        const f3060 = rootOver(L, 3, 4);
        const ok = key === "45-60" ? f4560 : key === "30-45" ? f3045 : f3060;
        const part = (b: number) => (b === 45 ? "h" : b === 30 ? "\\sqrt{3}h" : "\\dfrac{h}{\\sqrt{3}}");
        return choice(r, {
          prompt: `$\\triangle ABC$에서 $\\overline{BC} = ${L}$, $\\angle B = ${B}°$, $\\angle C = ${C}°$예요. 꼭짓점 A에서 변 BC에 내린 수선 AH의 길이는 얼마일까요?`,
          correct: ok[0],
          wrong: wrongs(ok, [f4560, f3045, f3060, rootOver(L, 3, 2), [`$${k3(m)} + ${m}$`, m * (Math.sqrt(3) + 1)], rootOver(L, 1, 2), [`$${3 * m} + ${k3(m)}$`, m * (3 + Math.sqrt(3))]]),
          hints: ["$\\overline{AH} = h$라 하고 $\\overline{BH}$와 $\\overline{CH}$를 각각 $h$로 나타내요.", `$\\overline{BH} = \\dfrac{h}{\\tan ${B}°} = ${part(B)}$, $\\overline{CH} = \\dfrac{h}{\\tan ${C}°} = ${part(C)}$이고, 둘을 더하면 ${josa(L, "이에요/예요")}.`],
          explain: `$\\overline{AH} = h$라 하면 $\\overline{BH} = \\dfrac{h}{\\tan ${B}°} = ${part(B)}$, $\\overline{CH} = \\dfrac{h}{\\tan ${C}°} = ${part(C)}$예요. $${part(B)} + ${part(C)} = ${L}$${josaOnly(L, "을/를")} 풀고 분모를 유리화하면 $h = ${ok[0].slice(1, -1)}$.`,
        });
      },
    },
  ],
};
export default set;
