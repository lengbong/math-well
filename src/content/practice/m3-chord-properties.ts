import type { PracticeSet } from "@/content/types";
import { choice, josa, need, numeric, pickOne, sqrtTex, type Rng } from "@/lib/practice";

/** 피타고라스 수 [직각을 낀 두 변, 빗변] */
const TRIPLES: [number, number, number][] = [
  [3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20], [7, 24, 25], [15, 20, 25],
  [10, 24, 26], [20, 21, 29], [18, 24, 30], [16, 30, 34], [21, 28, 35], [12, 35, 37], [9, 40, 41],
];
/** 반지름 r, 중심에서 현까지의 거리 d, 현의 절반 h */
function chord(r: Rng) {
  const [p, q, hyp] = r.pick(TRIPLES);
  const [d, h] = r.bool() ? [p, q] : [q, p];
  return { rad: hyp, d, h, len: 2 * h };
}

const FACTS: { s: string; ok: boolean; why: string }[] = [
  { s: "원의 중심에서 현에 내린 수선은 그 현을 이등분해요.", ok: true, why: "두 반지름과 수선이 만드는 두 직각삼각형이 RHS 합동이라서, 수선의 발은 현의 중점이에요." },
  { s: "현의 수직이등분선은 언제나 원의 중심을 지나요.", ok: true, why: "원의 중심은 현의 두 끝 점에서 같은 거리(반지름)에 있으니, 현의 수직이등분선 위에 있어요." },
  { s: "한 원에서 가장 긴 현은 지름이에요.", ok: true, why: "원의 중심을 지나는 현이 지름이고, 지름은 그 원에서 가장 긴 현이에요." },
  { s: "한 원에서 길이가 같은 두 현은 원의 중심에서 같은 거리에 있어요.", ok: true, why: "현의 절반과 반지름이 각각 같아 두 직각삼각형이 합동이 되고, 중심에서 현까지의 거리도 같아져요." },
  { s: "한 원에서 중심으로부터 같은 거리에 있는 두 현의 길이는 같아요.", ok: true, why: "빗변(반지름)과 다른 한 변(중심에서 현까지의 거리)이 같은 두 직각삼각형이 RHS 합동이라, 현의 절반끼리 길이가 같아요." },
  { s: "한 원에서 현의 길이는 지름의 길이보다 길 수 없어요.", ok: true, why: "지름이 가장 긴 현이기 때문에 어떤 현도 지름보다 길 수 없어요." },
  { s: "원의 중심에서 현 AB에 내린 수선의 발을 M이라 하면 $\\triangle OAM$과 $\\triangle OBM$은 합동이에요.", ok: true, why: "두 삼각형은 직각삼각형이고 빗변 $\\overline{OA} = \\overline{OB}$(반지름), $\\overline{OM}$은 공통이라 RHS 합동이에요." },
  { s: "현을 이등분하는 직선은 언제나 원의 중심을 지나요.", ok: false, why: "현의 중점을 지나더라도 현에 수직이 아니면 중심을 지나지 않을 수 있어요. 중심을 지나는 것은 현의 **수직**이등분선이에요." },
  { s: "원의 중심과 현 사이의 거리는 중심에서 현의 한 끝 점까지의 길이예요.", ok: false, why: "중심에서 현의 끝 점까지의 길이는 반지름이에요. 중심과 현 사이의 거리는 중심에서 현에 내린 수선의 길이예요." },
  { s: "원의 중심을 지나는 현을 반지름이라고 해요.", ok: false, why: "원의 중심을 지나는 현은 지름이에요. 반지름은 중심과 원 위의 한 점을 이은 선분이에요." },
  { s: "현 하나의 수직이등분선만 그으면 원의 중심을 한 점으로 정할 수 있어요.", ok: false, why: "중심은 그 직선 위 어딘가에 있을 뿐이에요. 현을 두 개 그어 두 수직이등분선이 만나는 점을 찾아야 중심이 한 점으로 정해져요." },
  { s: "한 원에서 길이가 다른 두 현이 원의 중심에서 같은 거리에 있을 수 있어요.", ok: false, why: "중심에서 같은 거리에 있는 두 현은 길이가 언제나 같아요. 길이가 다르면 중심까지의 거리도 달라요." },
  { s: "원의 중심에서 현 AB에 내린 수선의 발을 M이라 하면 언제나 $\\overline{OM} = \\overline{AM}$이에요.", ok: false, why: "언제나 같은 것은 $\\overline{AM} = \\overline{BM}$이에요. $\\overline{OM}$의 길이는 현의 위치에 따라 달라져요." },
];

const set: PracticeSet = {
  conceptId: "m3-chord-properties",
  templates: [
    {
      id: "longest-chord",
      title: "가장 긴 현",
      level: 1,
      make: (r) => {
        const rad = r.int(3, 30);
        const back = r.bool(0.4);
        return numeric({
          prompt: back
            ? `어떤 원에서 가장 긴 현의 길이가 ${2 * rad} cm예요. 이 원의 반지름의 길이는 몇 cm일까요?`
            : `반지름의 길이가 ${rad} cm인 원에서 가장 긴 현의 길이는 몇 cm일까요?`,
          answer: back ? rad : 2 * rad,
          unit: "cm",
          hints: ["현이 원의 어디를 지날 때 가장 길어질까요?"],
          explain: back
            ? `가장 긴 현은 원의 중심을 지나는 현, 곧 지름이에요. 지름이 ${2 * rad} cm이니 반지름은 $${2 * rad} \\div 2 = ${rad}$ (cm)예요.`
            : `가장 긴 현은 원의 중심을 지나는 현, 곧 지름이에요. 길이는 반지름의 2배인 $${rad} \\times 2 = ${2 * rad}$ (cm)예요.`,
        });
      },
    },
    {
      id: "bisect",
      title: "수선은 현을 이등분해요",
      level: 1,
      make: (r) => {
        const h = r.int(2, 24);
        const kind = r.int(0, 2);
        const lead = "원 O의 중심에서 현 AB에 내린 수선의 발을 M이라고 해요.";
        const q = [
          { p: `$\\overline{AM} = ${h}\\text{ cm}$일 때 현 AB의 길이는 몇 cm일까요?`, a: 2 * h, e: `수선은 현을 이등분하므로 $\\overline{AM} = \\overline{BM}$이에요. $\\overline{AB} = 2 \\times ${h} = ${2 * h}$ (cm)예요.` },
          { p: `$\\overline{AB} = ${2 * h}\\text{ cm}$일 때 $\\overline{BM}$의 길이는 몇 cm일까요?`, a: h, e: `수선은 현을 이등분하므로 M은 현 AB의 중점이에요. $\\overline{BM} = ${2 * h} \\div 2 = ${h}$ (cm)예요.` },
          { p: `$\\overline{BM} = ${h}\\text{ cm}$일 때 $\\overline{AM} + \\overline{AB}$는 몇 cm일까요?`, a: 3 * h, e: `수선은 현을 이등분하므로 $\\overline{AM} = \\overline{BM} = ${h}$ cm, $\\overline{AB} = ${2 * h}$ cm예요. 합은 $${h} + ${2 * h} = ${3 * h}$ (cm)예요.` },
        ][kind];
        return numeric({ prompt: `${lead} ${q.p}`, answer: q.a, unit: "cm", hints: ["원의 중심에서 현에 내린 수선은 그 현을 이등분해요."], explain: q.e });
      },
    },
    {
      id: "chord-length",
      title: "현의 길이 구하기",
      level: 1,
      make: (r) => {
        const c = chord(r);
        return numeric({
          prompt: `반지름의 길이가 ${c.rad} cm인 원 O에서 중심 O와 현 AB 사이의 거리가 ${c.d} cm예요. 현 AB의 길이는 몇 cm일까요?`,
          answer: c.len,
          unit: "cm",
          hints: ["중심 O에서 현에 내린 수선의 발을 M이라 하면 $\\triangle OAM$은 직각삼각형이에요. 빗변은 반지름이에요.", "피타고라스 정리로 $\\overline{AM}$을 구한 다음 2배 해요."],
          explain: `$\\overline{AM}^2 = ${c.rad}^2 - ${c.d}^2 = ${c.h * c.h}$이므로 $\\overline{AM} = ${c.h}$ cm예요. 수선은 현을 이등분하니 $\\overline{AB} = 2 \\times ${c.h} = ${c.len}$ (cm)예요.`,
        });
      },
    },
    {
      id: "radius-from-chord",
      title: "반지름 거꾸로 구하기",
      level: 2,
      make: (r) => {
        const c = chord(r);
        return numeric({
          prompt: `원 O에서 길이가 ${c.len} cm인 현 AB가 중심으로부터 ${c.d} cm 떨어져 있어요. 이 원의 반지름의 길이는 몇 cm일까요?`,
          answer: c.rad,
          unit: "cm",
          hints: ["중심에서 현에 내린 수선은 현을 이등분해요. 현의 절반의 길이부터 구해요.", "현의 절반, 중심에서 현까지의 거리, 반지름이 직각삼각형을 이뤄요."],
          explain: `$\\overline{AM} = ${c.len} \\div 2 = ${c.h}$ (cm)이고, $\\overline{OA}^2 = ${c.h}^2 + ${c.d}^2 = ${c.rad * c.rad}$이므로 반지름은 ${c.rad} cm예요.`,
        });
      },
    },
    {
      id: "chord-root",
      title: "현의 길이(근호가 있는 답)",
      level: 2,
      make: (r) => {
        const rad = r.int(3, 12);
        const d = r.int(1, rad - 1);
        const sq = rad * rad - d * d;
        need(!Number.isInteger(Math.sqrt(sq)));
        const o = (n: number) => `$${sqrtTex(n)}$`;
        const cands = [sq, 4 * (rad * rad + d * d), rad * rad + d * d, 4 * (rad - d) * (rad - d), 2 * sq];
        need(new Set(cands.map((n) => o(n))).size === cands.length && !cands.includes(4 * sq));
        return choice(r, {
          prompt: `반지름의 길이가 ${rad}인 원 O에서 중심 O와 현 AB 사이의 거리가 ${josa(d, "이에요/예요")}. 현 AB의 길이는 얼마일까요?`,
          correct: o(4 * sq),
          wrong: cands.map(o),
          hints: ["중심에서 현에 내린 수선의 발을 M이라 하면 $\\overline{AM}^2 = \\overline{OA}^2 - \\overline{OM}^2$이에요.", "$\\overline{AM}$을 구한 다음 2배 하는 것을 잊지 마세요."],
          explain: `$\\overline{AM}^2 = ${rad}^2 - ${d}^2 = ${sq}$이므로 $\\overline{AM} = ${sqrtTex(sq)}$. 수선은 현을 이등분하니 $\\overline{AB} = 2\\overline{AM} = ${sqrtTex(4 * sq)}$.`,
        });
      },
    },
    {
      id: "equal-chords",
      title: "길이가 같은 두 현",
      level: 2,
      make: (r) => {
        const c = chord(r);
        const back = r.bool();
        return numeric({
          prompt: back
            ? `반지름의 길이가 ${c.rad} cm인 원 O에서 중심 O와 두 현 AB, CD 사이의 거리가 모두 ${c.d} cm예요. $\\overline{AB} + \\overline{CD}$는 몇 cm일까요?`
            : `반지름의 길이가 ${c.rad} cm인 원 O에 길이가 같은 두 현 AB, CD가 있어요. $\\overline{AB} = ${c.len}\\text{ cm}$일 때, 중심 O와 현 CD 사이의 거리는 몇 cm일까요?`,
          answer: back ? 2 * c.len : c.d,
          unit: "cm",
          hints: back
            ? ["중심에서 같은 거리에 있는 두 현의 길이는 같아요.", "현 하나의 길이를 피타고라스 정리로 구해요."]
            : ["길이가 같은 두 현은 중심에서 같은 거리에 있어요.", "중심과 현 AB 사이의 거리를 피타고라스 정리로 구하면 돼요."],
          explain: back
            ? `현의 절반은 $${c.rad}^2 - ${c.d}^2 = ${c.h * c.h}$에서 ${c.h} cm이니 $\\overline{AB} = ${c.len}$ cm예요. 중심에서 같은 거리에 있는 두 현은 길이가 같으므로 $\\overline{AB} + \\overline{CD} = ${2 * c.len}$ (cm)예요.`
            : `현 AB의 절반은 ${c.h} cm이고, 중심과 현 AB 사이의 거리는 $${c.rad}^2 - ${c.h}^2 = ${c.d * c.d}$에서 ${c.d} cm예요. 길이가 같은 두 현은 중심에서 같은 거리에 있으므로 현 CD까지의 거리도 ${c.d} cm예요.`,
        });
      },
    },
    {
      id: "isosceles-angle",
      title: "같은 거리의 두 현과 삼각형",
      level: 2,
      make: (r) => {
        const base = r.int(25, 80);
        const apex = 180 - 2 * base;
        const back = r.bool(0.4);
        const other = r.pick(["ABC", "ACB"]);
        return numeric({
          prompt: back
            ? `원 O에 내접하는 $\\triangle ABC$에서 중심 O와 두 현 AB, AC 사이의 거리가 같아요. $\\angle ${other} = ${base}°$일 때 $\\angle BAC$는 몇 도일까요?`
            : `원 O에 내접하는 $\\triangle ABC$에서 중심 O와 두 현 AB, AC 사이의 거리가 같아요. $\\angle BAC = ${apex}°$일 때 $\\angle ${other}$는 몇 도일까요?`,
          answer: back ? apex : base,
          unit: "°",
          hints: ["중심에서 같은 거리에 있는 두 현의 길이는 같아요. $\\triangle ABC$는 어떤 삼각형일까요?", "이등변삼각형의 두 밑각은 크기가 같아요."],
          explain: back
            ? `중심에서 같은 거리에 있으니 $\\overline{AB} = \\overline{AC}$이고, $\\triangle ABC$는 이등변삼각형이에요. 두 밑각이 ${base}°씩이므로 $\\angle BAC = 180° - 2 \\times ${base}° = ${apex}°$예요.`
            : `중심에서 같은 거리에 있으니 $\\overline{AB} = \\overline{AC}$이고, $\\triangle ABC$는 이등변삼각형이에요. 두 밑각이 같으므로 $\\angle ${other} = (180° - ${apex}°) \\div 2 = ${base}°$예요.`,
        });
      },
    },
    {
      id: "true-false",
      title: "현의 성질, 옳을까 그를까",
      level: 2,
      make: (r) => {
        const f = r.pick(FACTS);
        return pickOne({
          prompt: `다음 설명은 옳을까요?\n\n${f.s}`,
          choices: ["옳아요", "옳지 않아요"],
          correct: f.ok ? "옳아요" : "옳지 않아요",
          hints: ["중심에서 현에 수선을 내리고 두 반지름을 그어 직각삼각형 두 개를 떠올려요."],
          explain: f.why,
        });
      },
    },
    {
      id: "arch-radius",
      title: "원의 일부로 반지름 구하기",
      level: 3,
      make: (r) => {
        const c = chord(r);
        const high = c.rad - c.d;
        const t = r.pick([
          { what: "원의 일부 모양인 아치가 있어요. 아치", top: "아치 꼭대기", u: "m" },
          { what: "원 모양 접시의 깨진 조각이 있어요. 조각의 테두리", top: "테두리의 가장 볼록한 점", u: "cm" },
          { what: "원의 일부 모양인 터널 입구가 있어요. 입구", top: "입구의 가장 높은 점", u: "m" },
        ]);
        need(high < c.h && (t.u === "cm" || c.rad <= 30));
        return numeric({
          prompt: `${t.what}의 양 끝을 이은 현 AB의 길이는 ${c.len} ${t.u}이고, AB의 중점 M에서 AB에 수직으로 잰 ${t.top} C까지의 거리 $\\overline{MC}$는 ${high} ${t.u}예요. 이 원의 반지름의 길이는 몇 ${t.u}일까요?`,
          answer: c.rad,
          unit: t.u,
          hints: ["현 AB의 수직이등분선은 원의 중심 O를 지나요. 그러니 O, M, C는 한 직선 위에 있어요.", `반지름을 $r$라고 하면 ${josa(`$\\overline{OM} = r - ${high}$`, "이에요/예요")}. 직각삼각형 OAM에서 식을 세워요.`],
          explain: `현의 수직이등분선 MC를 늘이면 중심 O를 지나요. 반지름을 $r$라고 하면 $\\overline{OA} = r$, $\\overline{OM} = r - ${high}$, ${josa(`$\\overline{AM} = ${c.h}$`, "이에요/예요")}. $(r - ${high})^2 + ${c.h}^2 = r^2$을 전개하면 $${2 * high}r = ${high * high + c.h * c.h}$이므로 $r = ${c.rad}$ (${t.u})예요.`,
        });
      },
    },
    {
      id: "parallel-chords",
      title: "평행한 두 현 사이의 거리",
      level: 3,
      make: (r) => {
        const [p, q, rad] = r.pick(TRIPLES.filter((t) => t[2] <= 30));
        const between = r.bool();
        // 현 AB(길이 2q)는 중심에서 p, 현 CD(길이 2p)는 중심에서 q만큼 떨어져 있다
        const ans = between ? p + q : q - p;
        return numeric({
          prompt: `반지름의 길이가 ${rad} cm인 원 O에 평행한 두 현 AB, CD가 있고, $\\overline{AB} = ${2 * q}\\text{ cm}$, $\\overline{CD} = ${2 * p}\\text{ cm}$예요. ${between ? "원의 중심 O가 두 현 사이에 있을" : "두 현이 원의 중심 O에 대하여 같은 쪽에 있을"} 때, 두 현 사이의 거리는 몇 cm일까요?`,
          answer: ans,
          unit: "cm",
          hints: ["중심 O에서 두 현까지의 거리를 각각 피타고라스 정리로 구해요.", between ? "중심이 두 현 사이에 있으면 두 거리를 더해요." : "두 현이 중심의 같은 쪽에 있으면 두 거리의 차를 구해요."],
          explain: `중심에서 현 AB까지의 거리는 $${rad}^2 - ${q}^2 = ${p * p}$에서 ${p} cm, 현 CD까지의 거리는 $${rad}^2 - ${p}^2 = ${q * q}$에서 ${q} cm예요. ${between ? `중심이 두 현 사이에 있으니 $${p} + ${q} = ${ans}$ (cm)예요.` : `두 현이 중심의 같은 쪽에 있으니 $${q} - ${p} = ${ans}$ (cm)예요.`}`,
        });
      },
    },
  ],
};
export default set;
