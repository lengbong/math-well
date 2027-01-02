import type { PracticeSet } from "@/content/types";
import { choice, frac, josa, josaOnly, need, numeric, pickOne, reduce, type Rng } from "@/lib/practice";

/** 특수각의 sin은 √s / 2 꼴이다. 각 → s */
const S: Record<number, number> = { 30: 1, 45: 2, 60: 3, 90: 4, 120: 3, 135: 2, 150: 1 };
const ANGLES = [30, 45, 60, 90, 120, 135, 150];
const deg = (x: number) => `${x}^\\circ`;

/** (n/d)·√rad 를 가장 간단한 꼴로: [KaTeX, 마지막에 읽히는 수(조사용)] */
function surdParts(n: number, d: number, rad: number): [string, number] {
  let out = 1;
  let inn = rad;
  for (let k = Math.floor(Math.sqrt(rad)); k >= 2; k--) {
    if (inn % (k * k) === 0) {
      out *= k;
      inn /= k * k;
    }
  }
  const [p, q] = reduce(n * out, d);
  const top = inn === 1 ? `${p}` : `${p === 1 ? "" : p}\\sqrt{${inn}}`;
  return [q === 1 ? top : `\\frac{${top}}{${q}}`, inn === 1 ? p : inn];
}
const surd = (n: number, d: number, rad: number) => surdParts(n, d, rad)[0];
/** `$식 = (n/d)√rad$` 뒤에 알맞은 "이에요/예요"를 붙인다 */
const surdEnd = (lhs: string, n: number, d: number, rad: number) => {
  const [tex, last] = surdParts(n, d, rad);
  return `$${lhs}${tex}$${josaOnly(last, "이에요/예요")}`;
};
const sinTex = (a: number) => surd(1, 2, S[a]);

/** 한 각이 60°·90°·120°인 정수 변 삼각형 (b, c, a, A): a가 ∠A의 맞은편 */
const TRIPLES: { b: number; c: number; a: number; A: number }[] = [];
for (let b = 2; b <= 24; b++) {
  for (let c = b + 1; c <= 24; c++) {
    for (const [A, sq] of [
      [60, b * b + c * c - b * c],
      [90, b * b + c * c],
      [120, b * b + c * c + b * c],
    ]) {
      const a = Math.round(Math.sqrt(sq));
      if (a * a === sq && a <= 40) TRIPLES.push({ b, c, a, A });
    }
  }
}
const OBLIQUE = TRIPLES.filter((t) => t.A !== 90);

const set: PracticeSet = {
  conceptId: "h2-sine-cosine-law",
  templates: [
    {
      id: "side-from-radius",
      title: "외접원의 반지름으로 변 구하기",
      level: 1,
      make: (r: Rng) => {
        const R = r.int(2, 9);
        const A = r.pick(ANGLES);
        const s = S[A];
        return choice(r, {
          prompt: `외접원의 반지름이 ${R}인 삼각형 ABC에서 $A = ${deg(A)}$일 때, 변 $a$의 길이는?`,
          correct: `$${surd(R, 1, s)}$`,
          wrong: [`$${surd(R, 2, s)}$`, `$${surd(R, 1, 1)}$`, `$${surd(R, 1, 3)}$`, `$${surd(R, 1, 2)}$`, `$${surd(2 * R, 1, 1)}$`, `$${surd(2 * R, 1, s)}$`],
          hints: ["사인법칙에서 $\\frac{a}{\\sin A} = 2R$, 곧 $a = 2R\\sin A$예요.", `$\\sin ${deg(A)} = ${sinTex(A)}$`],
          explain: `$a = 2R\\sin A$에 넣으면 ${surdEnd(`a = 2 \\times ${R} \\times ${sinTex(A)} = `, R, 1, s)}.`,
        });
      },
    },
    {
      id: "cosine-law-square",
      title: "두 변과 끼인각으로 a² 구하기",
      level: 1,
      make: (r) => {
        const b = r.int(2, 9);
        const c = r.int(2, 9);
        need(b !== c);
        const A = r.pick([60, 120]);
        const sign = A === 60 ? -1 : 1;
        const ans = b * b + c * c + sign * b * c;
        const cosT = A === 60 ? "\\frac{1}{2}" : "\\left(-\\frac{1}{2}\\right)";
        return numeric({
          prompt: `삼각형 ABC에서 $b = ${b}$, $c = ${c}$, $A = ${deg(A)}$예요. $a^2$의 값을 구하세요.`,
          answer: ans,
          hints: ["두 변과 그 끼인각을 알면 코사인법칙 $a^2 = b^2 + c^2 - 2bc\\cos A$를 써요.", `$\\cos ${deg(A)} = ${A === 60 ? "\\frac{1}{2}" : "-\\frac{1}{2}"}$`],
          explain: `${josa(`$a^2 = ${b * b} + ${c * c} - 2 \\times ${b} \\times ${c} \\times ${cosT} = ${b * b + c * c} ${sign < 0 ? "-" : "+"} ${b * c} = ${ans}$`, "이에요/예요")}.${A === 120 ? " 둔각이면 $\\cos A$가 음수라서 $2bc\\cos A$만큼이 오히려 더해져요." : ""}`,
        });
      },
    },
    {
      id: "radius-from-side",
      title: "외접원의 반지름 구하기",
      level: 1,
      make: (r) => {
        const a = r.int(2, 12);
        const A = r.pick(ANGLES);
        const s = S[A];
        return choice(r, {
          prompt: `삼각형 ABC에서 $a = ${a}$, $A = ${deg(A)}$일 때, 외접원의 반지름 $R$의 길이는?`,
          correct: `$${surd(a, s, s)}$`,
          wrong: [`$${surd(2 * a, s, s)}$`, `$${surd(a, 2, s)}$`, `$${surd(a, 4, s)}$`, `$${surd(a, 1, 1)}$`, `$${surd(a, 2, 1)}$`, `$${surd(2 * a, 1, 1)}$`],
          hints: ["마주 보는 변과 각 한 쌍을 알면 $\\frac{a}{\\sin A} = 2R$을 쓸 수 있어요.", `$\\sin ${deg(A)} = ${sinTex(A)}$ 값을 넣어요. 구한 값은 지름 $2R$이니 반으로 나눠요.`],
          explain: `${surdEnd(`2R = \\frac{a}{\\sin A} = ${a} \\div ${sinTex(A)} = `, 2 * a, s, s)}. 반지름은 그 절반이라 ${surdEnd("R = ", a, s, s)}.`,
        });
      },
    },
    {
      id: "sine-law-side",
      title: "사인법칙으로 변 구하기",
      level: 2,
      make: (r) => {
        const A = r.pick(ANGLES);
        const B = r.pick(ANGLES);
        need(A + B < 180 && S[A] !== S[B]);
        const a = r.int(2, 12);
        const [sa, sb] = [S[A], S[B]];
        return choice(r, {
          prompt: `삼각형 ABC에서 $a = ${a}$, $A = ${deg(A)}$, $B = ${deg(B)}$일 때, 변 $b$의 길이는?`,
          correct: `$${surd(a, sa, sa * sb)}$`,
          wrong: [`$${surd(a, sb, sa * sb)}$`, `$${surd(a, 2, sb)}$`, `$${surd(a, 2, sa)}$`, `$${surd(a, 1, sa * sb)}$`, `$${surd(2 * a, sa, sa * sb)}$`, `$${surd(a, 1, sb)}$`],
          hints: ["$\\frac{a}{\\sin A} = \\frac{b}{\\sin B}$이니 $b = \\frac{a\\sin B}{\\sin A}$예요.", `$\\sin ${deg(A)} = ${sinTex(A)}$, $\\sin ${deg(B)} = ${sinTex(B)}$`],
          explain: `$b = \\frac{a\\sin B}{\\sin A}$에 넣으면 ${surdEnd(`b = ${a} \\times ${sinTex(B)} \\div ${sinTex(A)} = `, a, sa, sa * sb)}.`,
        });
      },
    },
    {
      id: "angle-from-sides",
      title: "세 변으로 각 구하기",
      level: 2,
      make: (r) => {
        const ang = r.pick([60, 90, 120]);
        const t = r.pick(TRIPLES.filter((u) => u.A === ang));
        const k = t.c <= 8 ? r.pick([1, 2]) : 1;
        const [b, c] = r.bool() ? [t.b * k, t.c * k] : [t.c * k, t.b * k];
        const a = t.a * k;
        const top = b * b + c * c - a * a;
        return numeric({
          prompt: `세 변의 길이가 $a = ${a}$, $b = ${b}$, $c = ${c}$인 삼각형 ABC에서 ∠A는 몇 도일까요?`,
          answer: t.A,
          unit: "°",
          hints: ["세 변을 알면 $\\cos A = \\frac{b^2 + c^2 - a^2}{2bc}$로 각을 구해요.", `$\\cos A = \\frac{${b * b} + ${c * c} - ${a * a}}{2 \\times ${b} \\times ${c}}$의 값을 계산해요.`],
          explain: `$\\cos A = \\frac{${b * b} + ${c * c} - ${a * a}}{2 \\times ${b} \\times ${c}} = \\frac{${top}}{${2 * b * c}} = ${frac(top, 2 * b * c)}$이에요. $\\cos A$가 이 값인 각은 $${deg(t.A)}$예요.`,
        });
      },
    },
    {
      id: "triangle-kind",
      title: "예각·직각·둔각삼각형 가리기",
      level: 2,
      make: (r) => {
        const want = r.pick(["예각삼각형", "직각삼각형", "둔각삼각형", "예각삼각형", "둔각삼각형"]);
        let x: number, y: number, z: number;
        if (want === "직각삼각형") {
          const k = r.int(1, 3);
          [x, y, z] = r.pick([
            [3, 4, 5],
            [5, 12, 13],
            [8, 15, 17],
            [7, 24, 25],
          ]).map((v) => v * k);
        } else {
          x = r.int(3, 12);
          y = r.int(x, 14);
          z = r.int(y + 1, 18);
        }
        need(z < x + y);
        const d = x * x + y * y - z * z;
        const kind = d > 0 ? "예각삼각형" : d === 0 ? "직각삼각형" : "둔각삼각형";
        need(kind === want);
        const shown = r.shuffle([x, y, z]);
        return pickOne({
          prompt: `세 변의 길이가 ${shown.join(", ")}인 삼각형은 어떤 삼각형일까요?`,
          choices: ["예각삼각형", "직각삼각형", "둔각삼각형"],
          correct: kind,
          hints: [`가장 큰 각은 가장 긴 변 ${z}의 맞은편에 있어요. 그 각만 확인하면 돼요.`, "코사인법칙의 분자 (나머지 두 변의 제곱의 합) − (가장 긴 변의 제곱)의 부호를 봐요."],
          explain: `가장 긴 변은 ${josa(z, "이에요/예요")}. $${x}^2 + ${y}^2 = ${x * x + y * y}$, $${z}^2 = ${z * z}$이므로 (나머지 두 변의 제곱의 합) ${d > 0 ? ">" : d === 0 ? "=" : "<"} (가장 긴 변의 제곱)이에요. 가장 큰 각의 cos 값이 ${d > 0 ? "양수라서 그 각이 예각" : d === 0 ? "0이라서 그 각이 직각" : "음수라서 그 각이 둔각"}이고, 이 삼각형은 ${kind}이에요.`,
        });
      },
    },
    {
      id: "sine-of-angle",
      title: "두 변과 sin A로 sin B 구하기",
      level: 2,
      make: (r) => {
        const q = r.pick([3, 4, 5, 6, 7]);
        const p = r.int(1, q - 1);
        const a = r.int(3, 12);
        const b = r.int(2, 12);
        const [n, d] = reduce(b * p, a * q);
        need(reduce(p, q)[1] === q && a !== b && n < d && d <= 40);
        return numeric({
          prompt: `삼각형 ABC에서 $a = ${a}$, $b = ${b}$, $\\sin A = \\frac{${p}}{${q}}$일 때, $\\sin B$의 값을 분수로 답하세요.`,
          answer: n / d,
          hints: ["변의 길이는 마주 보는 각의 sin에 비례해요: $\\frac{a}{\\sin A} = \\frac{b}{\\sin B}$", "$\\sin B = \\frac{b\\sin A}{a}$예요."],
          explain: `$\\frac{a}{\\sin A} = \\frac{b}{\\sin B}$에서 $\\sin B = \\frac{b\\sin A}{a} = ${b} \\times \\frac{${p}}{${q}} \\div ${a} = \\frac{${n}}{${d}}$${josaOnly(n, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "product-from-sum",
      title: "합을 알 때 곱 구하기",
      level: 3,
      make: (r) => {
        const t = r.pick(OBLIQUE);
        const sum = t.b + t.c;
        const m = t.A === 60 ? 3 : 1;
        const bc = t.b * t.c;
        return numeric({
          prompt: `삼각형 ABC에서 $A = ${deg(t.A)}$, $a = ${t.a}$, $b + c = ${sum}$일 때, $bc$의 값을 구하세요.`,
          answer: bc,
          hints: [
            `코사인법칙으로 $${t.a}^2 = b^2 + c^2 ${t.A === 60 ? "-" : "+"} bc$예요.`,
            "$b^2 + c^2 = (b + c)^2 - 2bc$로 바꿔 써요.",
          ],
          explain: `$\\cos ${deg(t.A)} = ${t.A === 60 ? "\\frac{1}{2}" : "-\\frac{1}{2}"}$이라 코사인법칙은 $${t.a * t.a} = b^2 + c^2 ${t.A === 60 ? "-" : "+"} bc$예요. $b^2 + c^2 = (b + c)^2 - 2bc$를 넣으면 $${t.a * t.a} = ${sum * sum} - ${m === 1 ? "" : m}bc$이고, ${josa(`$bc = ${m === 1 ? `${sum * sum} - ${t.a * t.a}` : `\\frac{${sum * sum} - ${t.a * t.a}}{${m}}`} = ${bc}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "survey-distance",
      title: "잴 수 없는 거리 구하기",
      level: 3,
      make: (r) => {
        const A = r.pick([30, 45, 60, 90, 120]);
        const B = r.pick([30, 45, 60, 90, 120]);
        const C = 180 - A - B;
        need(C > 0 && S[C] !== undefined && S[B] !== S[C]);
        const c = r.int(2, 12) * 10;
        const [sa, sb, sc] = [S[A], S[B], S[C]];
        const place = r.pick(["강 건너편의 나무", "바다 위의 등대", "호수 건너편의 정자", "골짜기 건너편의 바위"]);
        const m = (tex: string) => `$${tex}$ m`;
        return choice(r, {
          prompt: `${place} C까지의 거리를 알아보려고, ${c} m 떨어진 두 지점 A, B에서 각을 쟀더니 $\\angle A = ${deg(A)}$, $\\angle B = ${deg(B)}$였어요. A에서 C까지의 거리는?`,
          correct: m(surd(c, sc, sb * sc)),
          wrong: [m(surd(c, sb, sb * sc)), m(surd(c, sa, sa * sb)), m(surd(c, 2, sb)), m(surd(c, 1, 1)), m(surd(c, 2, sc)), m(surd(c, sa, sa * sc)), m(surd(2 * c, 1, 1))],
          hints: [`먼저 세 번째 각을 구해요: $\\angle C = 180^\\circ - ${deg(A)} - ${deg(B)}$`, "AB는 ∠C와, AC는 ∠B와 마주 봐요. 사인법칙 $\\frac{\\overline{AC}}{\\sin B} = \\frac{\\overline{AB}}{\\sin C}$를 써요."],
          explain: `$\\angle C = 180^\\circ - ${deg(A)} - ${deg(B)} = ${deg(C)}$예요. 사인법칙으로 $\\overline{AC} = \\frac{\\overline{AB}\\sin B}{\\sin C} = ${c} \\times ${sinTex(B)} \\div ${sinTex(C)} = ${surd(c, sc, sb * sc)}$ (m)예요.`,
        });
      },
    },
    {
      id: "circumcircle-area",
      title: "외접원의 넓이",
      level: 3,
      make: (r) => {
        const A = r.pick(ANGLES);
        const B = r.int(2, 30) * 5;
        const C = 180 - A - B;
        need(C >= 10 && B !== C);
        const a = r.int(2, 9);
        const s = S[A];
        const piT = (n: number, d: number) => `$${frac(n, d)}\\pi$`;
        const [rn, rd] = reduce(a * a, s);
        return choice(r, {
          prompt: `삼각형 ABC에서 $a = ${a}$, $B = ${deg(B)}$, $C = ${deg(C)}$일 때, 이 삼각형의 외접원의 넓이는?`,
          correct: piT(a * a, s),
          wrong: [piT(4 * a * a, s), piT(a * a, 1), piT(a * a, 4), piT(2 * a * a, s), piT(a * a, 2 * s), piT(a * a, 4 * s)],
          hints: [`먼저 $A = 180^\\circ - ${deg(B)} - ${deg(C)}$를 구해요.`, "$\\frac{a}{\\sin A} = 2R$에서 반지름 $R$을 구하고, 넓이 $\\pi R^2$을 계산해요."],
          explain: `$A = 180^\\circ - ${deg(B)} - ${deg(C)} = ${deg(A)}$예요. $2R = \\frac{a}{\\sin A} = ${a} \\div ${sinTex(A)} = ${surd(2 * a, s, s)}$이니 $R = ${surd(a, s, s)}$, 외접원의 넓이는 $\\pi R^2 = ${frac(rn, rd)}\\pi$예요.`,
        });
      },
    },
  ],
};
export default set;
