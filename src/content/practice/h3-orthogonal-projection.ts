import type { PracticeSet } from "@/content/types";
import { choice, frac, josa, need, num, numeric, pickOne, sqrtTex, type Rng } from "@/lib/practice";

/** 피타고라스 수 */
const TRI: [number, number, number][] = [
  [3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [9, 12, 15], [7, 24, 25], [12, 16, 20], [20, 21, 29],
];
function tri(r: Rng): [number, number, number] {
  const [a, b, c] = r.pick(TRI);
  return r.bool() ? [a, b, c] : [b, a, c];
}
/** cos θ = √root / 2 (30° → 3, 45° → 2, 60° → 1) */
const ROOT: Record<number, number> = { 30: 3, 45: 2, 60: 1 };
const COS: Record<number, string> = { 30: "\\frac{\\sqrt{3}}{2}", 45: "\\frac{\\sqrt{2}}{2}", 60: "\\frac{1}{2}" };
/** k × √root ÷ 2 */
function half(k: number, root: number): string {
  if (root === 1) return frac(k, 2);
  if (k % 2 === 0) return sqrtTex(root, k / 2);
  return `\\frac{${sqrtTex(root, k)}}{2}`;
}
/** k ÷ cos θ */
function over(k: number, deg: number): string {
  if (deg === 60) return num(2 * k);
  if (deg === 45) return sqrtTex(2, k);
  return k % 3 === 0 ? sqrtTex(3, (2 * k) / 3) : `\\frac{${sqrtTex(3, 2 * k)}}{3}`;
}
const ang = (d: number) => `$${d}^\\circ$`;

const FACTS: { s: string; ok: boolean; why: string }[] = [
  { s: "평면에 수직인 선분의 그 평면 위로의 정사영은 한 점이에요.", ok: true, why: "선분 위의 모든 점이 수직으로 내려가 같은 한 점에 떨어져요. $\\cos 90^\\circ = 0$이라 길이가 0이에요." },
  { s: "평면과 평행한 선분의 그 평면 위로의 정사영은 원래 선분과 길이가 같아요.", ok: true, why: "이루는 각이 $0^\\circ$이고 $\\cos 0^\\circ = 1$이라 길이가 그대로예요." },
  { s: "선분의 정사영의 길이는 원래 선분의 길이보다 길어질 수 있어요.", ok: false, why: "정사영의 길이는 $l\\cos\\theta$이고 $\\cos\\theta \\le 1$이라 원래 길이보다 길어질 수 없어요." },
  { s: "넓이가 $S$인 도형이 평면과 $\\theta$의 각을 이루면 정사영의 넓이는 $S\\sin\\theta$예요.", ok: false, why: "정사영의 넓이는 $S\\cos\\theta$예요. 그림자는 각 $\\theta$에 붙어 있는 변(밑변) 쪽이에요." },
  { s: "원 모양 판이 평면과 $60^\\circ$의 각을 이루면 정사영의 넓이는 원의 넓이의 절반이에요.", ok: true, why: "모양과 상관없이 넓이는 $\\cos 60^\\circ = \\frac{1}{2}$배가 돼요. 정사영은 타원이에요." },
  { s: "평면과 $45^\\circ$의 각을 이루는 선분의 정사영의 길이는 원래 길이의 절반이에요.", ok: false, why: "$\\cos 45^\\circ = \\frac{\\sqrt{2}}{2}$배예요. 절반이 되는 것은 $60^\\circ$일 때예요." },
  { s: "도형의 정사영의 넓이가 원래 넓이와 같으면, 도형이 있는 평면과 정사영을 내린 평면이 이루는 각은 $0^\\circ$예요.", ok: true, why: "$\\cos\\theta = \\frac{S'}{S} = 1$이므로 $\\theta = 0^\\circ$, 곧 두 평면이 평행하거나 같아요." },
  { s: "평면 $\\alpha$에 수직인 평면 위에 놓인 삼각형의 $\\alpha$ 위로의 정사영은 넓이가 0이에요.", ok: true, why: "$\\cos 90^\\circ = 0$이라 넓이가 0이에요. 정사영은 선분이 돼요." },
  { s: "같은 각으로 기울어져 있어도 삼각형 판과 원 판은 정사영의 넓이가 줄어드는 비율이 서로 달라요.", ok: false, why: "어떤 모양이든 넓이는 똑같이 $\\cos\\theta$배가 돼요." },
  { s: "저녁에 비스듬한 햇빛으로 생긴 긴 그림자도 정사영이에요.", ok: false, why: "정사영은 빛이 평면에 수직으로 비칠 때의 그림자만 말해요." },
  { s: "점 P의 평면 $\\alpha$ 위로의 정사영은 P에서 $\\alpha$에 내린 수선의 발이에요.", ok: true, why: "정사영의 뜻 그대로예요." },
  { s: "선분이 평면과 이루는 각이 $0^\\circ$에서 $90^\\circ$로 커질수록 정사영의 길이는 짧아져요.", ok: true, why: "정사영의 길이는 $l\\cos\\theta$이고, $\\theta$가 커질수록 $\\cos\\theta$는 작아져요." },
];

const set: PracticeSet = {
  conceptId: "h3-orthogonal-projection",
  templates: [
    {
      id: "segment-length",
      title: "선분의 정사영의 길이",
      level: 1,
      make: (r) => {
        const L = r.int(2, 20);
        const d = r.pick([30, 45, 60]);
        return choice(r, {
          prompt: `길이가 ${L}인 선분이 평면과 ${ang(d)}의 각을 이뤄요. 이 선분의 평면 위로의 정사영의 길이는 무엇일까요?`,
          correct: `$${half(L, ROOT[d])}$`,
          wrong: [`$${half(L, 1)}$`, `$${half(L, 2)}$`, `$${half(L, 3)}$`, `$${L}$`, `$${2 * L}$`],
          hints: ["정사영의 길이 = (선분의 길이) $\\times \\cos\\theta$예요.", `$\\cos ${d}^\\circ = ${COS[d]}$이에요.`],
          explain: `(선분의 길이) $\\times \\cos ${d}^\\circ$를 계산하면 $${L} \\times ${COS[d]} = ${half(L, ROOT[d])}$, 이 값이 정사영의 길이예요.`,
        });
      },
    },
    {
      id: "shape-area",
      title: "판의 정사영의 넓이",
      level: 1,
      make: (r) => {
        const d = r.pick([30, 45, 60]);
        const kind = r.pick(["rect", "tri", "circle"]);
        const p = r.int(2, 9);
        const q = r.int(2, 9);
        need(p !== q && (kind !== "tri" || (p * q) % 2 === 0));
        const S = kind === "rect" ? p * q : kind === "tri" ? (p * q) / 2 : p * p;
        const pi = kind === "circle" ? "\\pi" : "";
        const what = kind === "rect" ? `가로가 ${p}, 세로가 ${q}인 직사각형 판` : kind === "tri" ? `밑변이 ${p}, 높이가 ${q}인 삼각형 판` : `반지름이 ${p}인 원 판`;
        const area = kind === "rect" ? `${p} \\times ${q} = ${S}` : kind === "tri" ? `\\frac{1}{2} \\times ${p} \\times ${q} = ${S}` : `\\pi \\times ${p}^2 = ${S}\\pi`;
        return choice(r, {
          prompt: `${what}이 바닥과 ${ang(d)}의 각을 이뤄요. 이 판의 바닥 위로의 정사영의 넓이는 무엇일까요?`,
          correct: `$${half(S, ROOT[d])}${pi}$`,
          wrong: [`$${half(S, 1)}${pi}$`, `$${half(S, 2)}${pi}$`, `$${half(S, 3)}${pi}$`, `$${S}${pi}$`, `$${2 * S}${pi}$`],
          hints: ["먼저 판의 넓이 $S$를 구해요.", `정사영의 넓이는 $S\\cos\\theta$예요. $\\cos ${d}^\\circ = ${COS[d]}$이에요.`],
          explain: `판의 넓이를 구하면 $${area}$, 여기에 $\\cos ${d}^\\circ$의 값을 곱하면 정사영의 넓이는 ${josa(`$${S}${pi} \\times ${COS[d]} = ${half(S, ROOT[d])}${pi}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "find-angle",
      title: "정사영으로 각 찾기",
      level: 1,
      make: (r) => {
        const d = r.pick([30, 45, 60]);
        const k = 2 * r.int(2, 12);
        const isLen = r.bool();
        const sh = half(k, ROOT[d]);
        return numeric({
          prompt: isLen
            ? `길이가 $${k}$인 선분의 평면 $\\alpha$ 위로의 정사영의 길이가 $${sh}$일 때, 이 선분과 평면 $\\alpha$가 이루는 각은 몇 도일까요?`
            : `넓이가 $${k}$인 도형의 평면 $\\alpha$ 위로의 정사영의 넓이가 $${sh}$일 때, 도형이 있는 평면과 $\\alpha$가 이루는 각은 몇 도일까요?`,
          answer: d,
          unit: "°",
          hints: [isLen ? "$\\cos\\theta = \\frac{(\\text{정사영의 길이})}{(\\text{선분의 길이})}$예요." : "$\\cos\\theta = \\frac{S'}{S}$예요.", "$\\cos 30^\\circ = \\frac{\\sqrt{3}}{2}$, $\\cos 45^\\circ = \\frac{\\sqrt{2}}{2}$, $\\cos 60^\\circ = \\frac{1}{2}$ 가운데 어느 것인지 봐요."],
          explain: `$\\cos\\theta = \\frac{${sh}}{${k}} = ${COS[d]}$이므로 $\\theta = ${d}^\\circ$예요.`,
        });
      },
    },
    {
      id: "cos-from-height",
      title: "높이와 그림자로 cos 구하기",
      level: 2,
      make: (r) => {
        const [h, d, c] = tri(r);
        return numeric({
          prompt: `선분 AB의 한 끝 A는 평면 $\\alpha$ 위에 있고, 점 B에서 $\\alpha$에 내린 수선의 발을 H라 해요. $BH = ${h}$, $AH = ${d}$일 때, 직선 AB와 평면 $\\alpha$가 이루는 각 $\\theta$에 대하여 $\\cos\\theta$의 값을 분수로 답하세요.`,
          answer: d / c,
          hints: ["선분 AB의 정사영은 선분 AH예요. 삼각형 ABH는 H에서 직각이에요.", "$\\cos\\theta = \\frac{AH}{AB}$예요. AB부터 구해요."],
          explain: `$AB = \\sqrt{${h}^2 + ${d}^2} = ${c}$이고, 정사영이 AH이므로 $\\cos\\theta = \\frac{AH}{AB} = ${frac(d, c)}$이에요.`,
        });
      },
    },
    {
      id: "hinged-rectangle",
      title: "들어 올린 직사각형의 그림자",
      level: 2,
      make: (r) => {
        const p = r.int(3, 12);
        const q = 2 * r.int(2, 8);
        need(p !== q);
        const wide = r.bool();
        return numeric({
          prompt: `가로가 ${p}, 세로가 ${q}인 직사각형 판이 ${wide ? "가로" : "세로"} 변 하나를 바닥에 붙인 채 바닥과 $60^\\circ$의 각을 이루고 있어요. 이 판의 바닥 위로의 정사영의 둘레의 길이는 얼마일까요?`,
          answer: wide ? 2 * p + q : 2 * q + p,
          hints: ["바닥에 붙은 변과 평행한 방향의 길이는 그대로예요.", "그 변에 수직인 방향의 길이만 $\\cos 60^\\circ = \\frac{1}{2}$배가 돼요."],
          explain: wide
            ? `가로의 길이 ${josa(p, "은/는")} 그대로이고 세로의 길이는 ${josa(`$${q} \\times \\frac{1}{2} = ${q / 2}$`, "으로/로")} 줄어요. 정사영은 가로 ${p}, 세로 ${q / 2}인 직사각형이라 둘레는 ${josa(`$2 \\times (${p} + ${q / 2}) = ${2 * p + q}$`, "이에요/예요")}.`
            : `세로의 길이 ${josa(q, "은/는")} 그대로이고 가로의 길이는 절반으로 줄어요($${p} \\times \\frac{1}{2} = ${frac(p, 2)}$). 정사영의 둘레는 ${josa(`$2 \\times ${q} + 2 \\times ${frac(p, 2)} = ${2 * q + p}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "true-false",
      title: "정사영의 성질 옳은지 판단하기",
      level: 2,
      make: (r) => {
        const f = r.pick(FACTS);
        return pickOne({
          prompt: `다음 설명은 옳을까요?\n\n${f.s}`,
          choices: ["옳아요", "옳지 않아요"],
          correct: f.ok ? "옳아요" : "옳지 않아요",
          hints: ["정사영은 평면에 수직으로 비춘 그림자예요. 길이와 넓이는 $\\cos\\theta$배가 돼요."],
          explain: `${f.ok ? "옳아요." : "옳지 않아요."} ${f.why}`,
        });
      },
    },
    {
      id: "true-area",
      title: "정사영에서 원래 넓이 구하기",
      level: 2,
      make: (r) => {
        const d = r.pick([30, 45, 60]);
        const S = r.int(3, 24);
        const roof = r.bool();
        return choice(r, {
          prompt: roof
            ? `기울어진 지붕이 수평인 바닥과 ${ang(d)}의 각을 이뤄요. 지붕의 바닥 위로의 정사영의 넓이가 $${S}$일 때, 지붕의 실제 넓이는 무엇일까요?`
            : `밑면의 넓이가 $${S}$인 원기둥을 밑면과 ${ang(d)}의 각을 이루는 평면으로 잘랐더니, 단면이 두 밑면과 만나지 않았어요. 단면의 넓이는 무엇일까요?`,
          correct: `$${over(S, d)}$`,
          wrong: [`$${over(S, 60)}$`, `$${over(S, 45)}$`, `$${over(S, 30)}$`, `$${half(S, ROOT[d])}$`, `$${S}$`],
          hints: [roof ? "$S' = S\\cos\\theta$에서 $S'$을 알고 $S$를 구하는 문제예요." : "단면의 밑면 위로의 정사영이 바로 밑면이에요. $S' = S\\cos\\theta$에서 $S$를 구해요.", `$S = \\frac{S'}{\\cos\\theta}$이고 $\\cos ${d}^\\circ = ${COS[d]}$이에요.`],
          explain: `${roof ? "실제 넓이" : "단면의 넓이"}를 $S$라 하면 ${josa(`$S \\times ${COS[d]} = ${S}$`, "이에요/예요")}. 그래서 ${josa(`$S = ${over(S, d)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "cos-two-planes",
      title: "두 평면이 이루는 각의 cos",
      level: 3,
      make: (r) => {
        const [a, b, c] = tri(r);
        return numeric({
          prompt: `평면 $\\alpha$ 위의 삼각형 ABC에서 점 A와 직선 BC 사이의 거리는 ${josa(b, "이에요/예요")}. $\\alpha$ 밖의 점 P에 대하여 $PA \\perp \\alpha$, $PA = ${a}$일 때, 평면 PBC와 평면 $\\alpha$가 이루는 각 $\\theta$에 대하여 $\\cos\\theta$의 값을 분수로 답하세요.`,
          answer: b / c,
          hints: [
            "삼각형 PBC의 $\\alpha$ 위로의 정사영은 삼각형 ABC예요. $\\cos\\theta = \\frac{S'}{S}$를 써요.",
            "A에서 BC에 내린 수선의 발을 H라 하면 삼수선 정리로 $PH \\perp BC$예요. 두 삼각형은 밑변 BC가 같으니 넓이의 비는 높이의 비 $AH : PH$예요.",
          ],
          explain: `A에서 BC에 내린 수선의 발을 H라 하면 $AH = ${b}$이고, 삼수선 정리로 $PH \\perp BC$, ${josa(`$PH = \\sqrt{${a}^2 + ${b}^2} = ${c}$`, "이에요/예요")}. 삼각형 PBC의 정사영이 삼각형 ABC이므로 $\\cos\\theta = \\frac{\\frac{1}{2} \\times BC \\times ${b}}{\\frac{1}{2} \\times BC \\times ${c}} = ${frac(b, c)}$이에요.`,
        });
      },
    },
    {
      id: "floating-segment",
      title: "평면에 닿지 않는 선분의 정사영",
      level: 3,
      make: (r) => {
        const [dh, d, c] = tri(r);
        const h2 = r.int(1, 9);
        const h1 = h2 + dh;
        return numeric({
          prompt: `선분 AB의 두 끝 A, B는 평면 $\\alpha$의 같은 쪽에 있고, $\\alpha$까지의 거리가 각각 ${h1}, ${josa(h2, "이에요/예요")}. 선분 AB의 길이가 ${c}일 때, 선분 AB의 $\\alpha$ 위로의 정사영의 길이는 얼마일까요?`,
          answer: d,
          hints: ["B를 지나고 $\\alpha$와 평행한 평면을 생각하면, 그 평면 위로의 정사영도 길이가 같아요.", `두 끝의 높이 차는 ${josa(`$${h1} - ${h2} = ${dh}$`, "이에요/예요")}. 선분, 높이 차, 정사영이 직각삼각형을 만들어요.`],
          explain: `두 끝의 높이 차는 ${josa(`$${h1} - ${h2} = ${dh}$`, "이에요/예요")}. 선분 AB를 빗변, 높이 차를 한 변으로 하는 직각삼각형에서 정사영의 길이는 ${josa(`$\\sqrt{${c}^2 - ${dh}^2} = ${d}$`, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
