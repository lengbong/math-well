import type { PracticeSet } from "@/content/types";
import { choice, frac, josaOnly, need, numeric, pickOne, reduce } from "@/lib/practice";

/*
 * 정육면체 ABCD-EFGH: 아랫면 ABCD, 윗면 EFGH, 세로 모서리 AE, BF, CG, DH(레슨의 그림과 같은 이름).
 * 위치 관계와 각은 좌표로 계산한다.
 */
type V3 = [number, number, number];
const P: Record<string, V3> = { A: [0, 0, 0], B: [1, 0, 0], C: [1, 1, 0], D: [0, 1, 0], E: [0, 0, 1], F: [1, 0, 1], G: [1, 1, 1], H: [0, 1, 1] };
const NAMES = Object.keys(P);
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const vec = (s: string) => sub(P[s[1]], P[s[0]]);
const seg = (p: string, q: string) => [p, q].sort().join("");
const ALL = NAMES.flatMap((p, i) => NAMES.slice(i + 1).map((q) => p + q));
const nonzero = (s: string) => vec(s).filter((x) => x !== 0).length;
const EDGES = ALL.filter((s) => nonzero(s) === 1);
const DIAGS = ALL.filter((s) => nonzero(s) === 2);
const FACES = ["ABCD", "EFGH", "ABFE", "DCGH", "ADHE", "BCGF"];
const parallel = (s: string, t: string) => cross(vec(s), vec(t)).every((x) => x === 0);
const coplanar = (s: string, t: string) => dot(sub(P[t[0]], P[s[0]]), cross(vec(s), vec(t))) === 0;
const share = (s: string, t: string) => [...s].find((c) => t.includes(c));
const skew = (s: string, t: string) => !parallel(s, t) && !coplanar(s, t);
const angle = (s: string, t: string) => {
  const [a, b] = [vec(s), vec(t)];
  return Math.round((Math.acos(Math.abs(dot(a, b)) / Math.sqrt(dot(a, a) * dot(b, b))) * 180) / Math.PI);
};
const axisOf = (edge: string) => vec(edge).findIndex((x) => x !== 0);
const faceAxis = (f: string) => [0, 1, 2].find((i) => [...f].every((c) => P[c][i] === P[f[0]][i])) as number;
const faceOf = (d: string) => FACES.find((f) => f.includes(d[0]) && f.includes(d[1])) as string;
const CUBE = "정육면체 ABCD-EFGH";

/** 모서리 e와 면의 대각선 d가 이루는 각의 까닭 */
function edgeDiagWhy(e: string, d: string): string {
  const f = faceOf(d);
  if (axisOf(e) === faceAxis(f)) return `모서리 ${e}는 면 ${f}에 수직이고, 대각선 ${d}는 그 면 위에 있어요. 평면에 수직인 직선은 그 평면 위의 모든 직선과 수직이니 이루는 각은 $90^\\circ$예요.`;
  const p = d[0];
  const q = [...f].find((c) => c !== p && parallel(seg(p, c), e)) as string;
  const pq = seg(p, q);
  return `${pq === e ? "" : `${e}를 평행이동하면 ${pq}와 겹쳐요. `}정사각형 ${f}에서 변 ${pq}와 대각선 ${d}가 이루는 각은 $45^\\circ$예요.`;
}
/** 면의 대각선 두 개가 이루는 각의 까닭 */
function diagDiagWhy(d1: string, d2: string): string {
  if (angle(d1, d2) === 90) {
    const same = faceOf(d1) === faceOf(d2);
    const other = DIAGS.find((x) => x !== d1 && faceOf(x) === faceOf(d1)) as string;
    return same
      ? `${d1}와 ${d2}는 정사각형 ${faceOf(d1)}의 두 대각선이에요. 정사각형의 두 대각선은 서로 수직이니 $90^\\circ$예요.`
      : `${d2}를 평행이동하면 ${other}와 겹쳐요. ${d1}와 ${other}는 정사각형 ${faceOf(d1)}의 두 대각선이라 서로 수직이에요. 그래서 $90^\\circ$예요.`;
  }
  for (const p of d1) {
    const r0 = d1.replace(p, "");
    const q = NAMES.find((c) => c !== p && c !== r0 && DIAGS.includes(seg(p, c)) && parallel(seg(p, c), d2) && DIAGS.includes(seg(r0, c)));
    if (!q) continue;
    const pq = seg(p, q);
    const tri = [p, q, r0].sort().join("");
    return `${pq === d2 ? `${d1}와 ${d2}는 점 ${p}에서 만나요. ` : `${d2}를 평행이동하면 ${pq}와 겹쳐요. `}삼각형 ${tri}의 세 변 ${d1}, ${pq}, ${seg(r0, q)}는 모두 면의 대각선이라 길이가 같아요. 정삼각형이니 $60^\\circ$예요.`;
  }
  throw new Error(`정삼각형을 못 찾음: ${d1}, ${d2}`);
}

const TF: { s: string; ok: boolean; why: string }[] = [
  { s: "한 직선 위에 있지 않은 세 점을 지나는 평면은 하나뿐이에요.", ok: true, why: "한 직선 위에 있지 않은 세 점은 평면을 하나로 정해요. 다리가 셋인 삼각대가 흔들리지 않는 까닭이에요." },
  { s: "한 직선 위에 있는 세 점을 지나는 평면은 하나뿐이에요.", ok: false, why: "세 점이 한 직선 위에 있으면 그 직선을 품는 평면이 문짝처럼 돌아가며 끝없이 많아요." },
  { s: "평행한 두 직선을 포함하는 평면은 하나로 정해져요.", ok: true, why: "평행한 두 직선은 한 평면 위에 있고, 그런 평면은 하나뿐이에요." },
  { s: "한 점에서 만나는 두 직선을 포함하는 평면은 하나로 정해져요.", ok: true, why: "만나는 두 직선은 평면을 하나로 정해요." },
  { s: "한 직선과 그 직선 위에 있지 않은 한 점을 포함하는 평면은 하나로 정해져요.", ok: true, why: "직선 위의 두 점과 직선 밖의 한 점은 한 직선 위에 있지 않은 세 점이라, 평면이 하나로 정해져요." },
  { s: "꼬인 위치에 있는 두 직선을 모두 포함하는 평면이 있어요.", ok: false, why: "꼬인 위치에 있는 두 직선은 한 평면 위에 있지 않아요. 한 평면 위에 있는 것은 만나는 두 직선과 평행한 두 직선이에요." },
  { s: "공간에서 만나지 않는 두 직선은 항상 평행해요.", ok: false, why: "공간에서는 만나지도 않고 평행하지도 않은 꼬인 위치가 있어요. 육교와 그 아래 찻길이 그래요." },
  { s: "꼬인 위치에 있는 두 직선은 서로 수직일 수 없어요.", ok: false, why: "한 직선을 평행이동해 만나게 했을 때 이루는 각이 $90^\\circ$이면 꼬인 위치여도 수직이라고 해요. 정육면체의 모서리 AB와 CG가 그래요." },
  { s: "꼬인 위치에 있는 두 직선이 이루는 각은, 한 직선을 평행이동해 다른 직선과 만나게 한 다음 재요.", ok: true, why: "만나지 않으니 바로 잴 수 없어요. 방향은 그대로 두고 한쪽을 밀어 옮겨 만나게 했을 때 생기는 각이 두 직선이 이루는 각이에요." },
  { s: "직선 $l$이 평면 $\\alpha$ 위의 한 직선과 수직이면 $l$은 $\\alpha$와 수직이에요.", ok: false, why: "한 직선과만 수직이어서는 모자라요. 평면 위의 **만나는 두 직선**과 각각 수직이어야 평면과 수직이에요. 목수가 직각자를 방향을 바꿔 두 번 대는 까닭이에요." },
  { s: "직선 $l$이 평면 $\\alpha$ 위의 만나는 두 직선과 각각 수직이면 $l$은 $\\alpha$ 위의 모든 직선과 수직이에요.", ok: true, why: "만나는 두 직선과 각각 수직이면 $l \\perp \\alpha$이고, 그러면 $l$은 $\\alpha$ 위의 모든 직선과 수직이에요." },
  { s: "직선 $l$이 평면 $\\alpha$와 수직이면, $\\alpha$ 위의 직선 중 $l$과 만나지 않는 직선도 $l$과 수직이에요.", ok: true, why: "직선과 평면이 수직이라는 것은 평면 위의 **모든** 직선과 수직이라는 뜻이에요. 만나지 않는 직선은 평행이동해서 각을 재면 $90^\\circ$예요." },
  { s: "두 평면이 이루는 각은, 교선 위의 한 점에서 각 평면 위에 교선과 수직으로 그은 두 반직선으로 재요.", ok: true, why: "이렇게 잰 각이 이면각이에요. 교선과 수직으로 긋지 않으면 긋는 방향에 따라 각이 달라져요." },
  { s: "공간에서 한 직선에 수직인 두 직선은 항상 서로 평행해요.", ok: false, why: "평면에서는 맞지만 공간에서는 아니에요. 정육면체에서 AD와 AE는 모두 AB에 수직이지만 서로 수직으로 만나요." },
];

/** 직육면체(AB = p, AD = q, AE = r)의 대각면과 옆면: [평면, 면, 교선, 각의 꼭짓점, 면 위의 끝, 평면 위의 끝, 분자, 분모] */
const DIHEDRAL: [string, string, string, string, string, string, "p" | "q" | "r", "p" | "q" | "r"][] = [
  ["ABGH", "ABCD", "AB", "A", "D", "H", "r", "q"],
  ["ABGH", "ABFE", "AB", "A", "E", "H", "q", "r"],
  ["ABGH", "EFGH", "GH", "H", "E", "A", "r", "q"],
  ["ABGH", "DCGH", "GH", "H", "D", "A", "q", "r"],
  ["CDEF", "ABCD", "CD", "D", "A", "E", "r", "q"],
  ["CDEF", "DCGH", "CD", "D", "H", "E", "q", "r"],
  ["ADGF", "ABCD", "AD", "A", "B", "F", "r", "p"],
  ["ADGF", "ADHE", "AD", "A", "E", "F", "p", "r"],
  ["BCHE", "ABCD", "BC", "B", "A", "E", "r", "p"],
  ["BCHE", "BCGF", "BC", "B", "F", "E", "p", "r"],
  ["AEGC", "ABFE", "AE", "A", "B", "C", "q", "p"],
  ["AEGC", "ADHE", "AE", "A", "D", "C", "p", "q"],
  ["BFHD", "ABFE", "BF", "B", "A", "D", "q", "p"],
  ["BFHD", "BCGF", "BF", "B", "C", "D", "p", "q"],
];
/** (n/d)√2 */
const root2 = (n: number, d: number) => {
  const [a, b] = reduce(n, d);
  return b === 1 ? `${a === 1 ? "" : a}\\sqrt{2}` : `\\frac{${a === 1 ? "" : a}\\sqrt{2}}{${b}}`;
};
const REL = ["한 점에서 만나요", "평행해요", "꼬인 위치에 있어요"];

const set: PracticeSet = {
  conceptId: "h3-space-lines-planes",
  templates: [
    {
      id: "count-relations",
      title: "모서리의 위치 관계 세기",
      level: 1,
      make: (r) => {
        const e = r.pick(EDGES);
        const kind = r.pick(["meet", "parallel", "skew", "skew"] as const);
        const others = EDGES.filter((x) => x !== e);
        const meet = others.filter((x) => share(x, e));
        const par = others.filter((x) => parallel(x, e));
        const sk = others.filter((x) => skew(x, e));
        const list = { meet, parallel: par, skew: sk }[kind];
        const word = { meet: "한 점에서 만나는", parallel: "평행한", skew: "꼬인 위치에 있는" }[kind];
        return numeric({
          prompt: `${CUBE}에서 모서리 ${e}와 ${word} 모서리는 모두 몇 개일까요?`,
          answer: list.length,
          unit: "개",
          hints: [`모서리 12개에서 ${e} 자신을 빼고, 나머지 11개를 만나는 것 · 평행한 것 · 꼬인 위치로 나눠요.`, kind === "skew" ? "꼬인 위치는 만나지도 않고 평행하지도 않은 것이에요." : kind === "meet" ? `${e}의 두 끝점에서 각각 몇 개씩 만나는지 세요.` : `${e}와 방향이 같은 모서리를 찾아요.`],
          explain: `${e}와 만나는 모서리는 ${meet.join(", ")}의 ${meet.length}개, 평행한 모서리는 ${par.join(", ")}의 ${par.length}개예요. 나머지 ${sk.join(", ")}의 ${sk.length}개는 만나지도 평행하지도 않은 꼬인 위치예요. 그래서 답은 ${list.length}개예요.`,
        });
      },
    },
    {
      id: "relation-two-edges",
      title: "두 모서리의 위치 관계",
      level: 1,
      make: (r) => {
        const want = r.int(0, 2);
        const [e1, e2] = r.sample(EDGES, 2);
        const kind = share(e1, e2) ? 0 : parallel(e1, e2) ? 1 : 2;
        need(kind === want);
        const why = [
          `두 모서리는 점 ${share(e1, e2)}에서 만나요.`,
          `두 모서리는 방향이 같고 만나지 않아요. 한 평면 위에 있는 평행한 두 직선이에요.`,
          `두 모서리는 아무리 늘여도 만나지 않고, 방향도 달라서 평행하지도 않아요. 한 평면 위에 있지 않은 꼬인 위치예요.`,
        ][kind];
        return pickOne({
          prompt: `${CUBE}에서 두 모서리 ${e1}와 ${e2}의 위치 관계는 무엇일까요?`,
          choices: REL,
          correct: REL[kind],
          hints: ["먼저 두 모서리가 같은 꼭짓점을 지나는지 봐요.", "만나지 않으면 방향이 같은지 봐요. 방향도 다르면 꼬인 위치예요."],
          explain: why,
        });
      },
    },
    {
      id: "perpendicular-face",
      title: "직선과 평면의 수직",
      level: 1,
      make: (r) => {
        const e = r.pick(EDGES);
        const perp = FACES.filter((f) => faceAxis(f) === axisOf(e));
        const f = r.pick(perp);
        const p = [...e].find((c) => f.includes(c)) as string;
        const nb = [...f].filter((c) => EDGES.includes(seg(p, c))).map((c) => seg(p, c));
        const why = `${e}는 면 ${f} 위의 만나는 두 직선 ${nb[0]}, ${nb[1]}와 각각 수직이에요. 그래서 ${e}는 면 ${f}와 수직이에요.`;
        if (r.bool()) {
          return choice(r, {
            prompt: `${CUBE}에서 모서리 ${e}와 수직인 면은 무엇일까요?`,
            correct: `면 ${f}`,
            wrong: r.shuffle(FACES.filter((x) => !perp.includes(x))).map((x) => `면 ${x}`),
            hints: [`면 위의 만나는 두 직선이 모두 ${e}와 수직인 면을 찾아요.`, `${e}를 품고 있거나 ${e}와 평행한 면은 수직이 아니에요.`],
            explain: `${why} 나머지 보기의 면은 ${e}를 품고 있거나 ${e}와 평행해요.`,
          });
        }
        const wrong = r.sample(EDGES.filter((x) => axisOf(x) !== axisOf(e)), 3);
        const shown = r.shuffle([e, ...wrong]);
        return choice(r, {
          prompt: `${CUBE}의 모서리 ${shown.join(", ")} 가운데 면 ${f}와 수직인 것은 무엇일까요?`,
          correct: `모서리 ${e}`,
          wrong: wrong.map((x) => `모서리 ${x}`),
          hints: [`면 ${f} 위의 만나는 두 직선과 각각 수직인 모서리를 찾아요.`, `면 ${f} 위에 있거나 면 ${f}와 평행한 모서리는 수직이 아니에요.`],
          explain: `${why} 나머지 모서리는 면 ${f} 위에 있거나 면 ${f}와 평행해요.`,
        });
      },
    },
    {
      id: "true-false",
      title: "옳은 설명 가려내기",
      level: 2,
      make: (r) => {
        const t = r.pick(TF);
        return pickOne({
          prompt: `다음 설명은 옳을까요?\n\n"${t.s}"`,
          choices: ["옳아요", "옳지 않아요"],
          correct: t.ok ? "옳아요" : "옳지 않아요",
          hints: ["정육면체의 모서리나 교실의 벽, 바닥, 기둥을 떠올려 확인해 봐요.", "'항상', '하나뿐', '모든' 같은 말에 주의해요. 반례가 하나라도 있으면 옳지 않아요."],
          explain: t.why,
        });
      },
    },
    {
      id: "angle-edge-diagonal",
      title: "모서리와 면의 대각선이 이루는 각",
      level: 2,
      make: (r) => {
        const e = r.pick(EDGES);
        const d = r.pick(DIAGS);
        const want = r.pick([45, 45, 90]);
        need(angle(e, d) === want);
        return numeric({
          prompt: `${CUBE}에서 모서리 ${e}와 면의 대각선 ${d}가 이루는 각은 몇 도일까요?`,
          answer: want,
          unit: "°",
          hints: ["만나지 않는 두 선분은 한쪽을 평행이동해서 만나게 한 다음 각을 재요.", `대각선 ${d}는 면 ${faceOf(d)} 위에 있어요. 모서리 ${e}가 그 면과 어떤 관계인지 봐요.`],
          explain: edgeDiagWhy(e, d),
        });
      },
    },
    {
      id: "angle-two-diagonals",
      title: "면의 대각선끼리 이루는 각",
      level: 2,
      make: (r) => {
        const [d1, d2] = r.sample(DIAGS, 2);
        const want = r.pick([60, 60, 90]);
        need(!parallel(d1, d2) && angle(d1, d2) === want);
        return numeric({
          prompt: `${CUBE}에서 면의 대각선 ${d1}와 ${d2}가 이루는 각은 몇 도일까요?`,
          answer: want,
          unit: "°",
          hints: ["한 대각선을 평행이동해서 다른 대각선과 한 점에서 만나게 해요.", "면의 대각선은 어느 면에서나 길이가 같아요. 세 변이 모두 면의 대각선인 삼각형이 생기는지 봐요."],
          explain: diagDiagWhy(d1, d2),
        });
      },
    },
    {
      id: "skew-with-angle",
      title: "꼬인 위치이면서 각이 주어진 선분",
      level: 2,
      make: (r) => {
        const e = r.pick(EDGES);
        const want = r.pick([45, 90]);
        const good = DIAGS.filter((d) => skew(d, e) && angle(d, e) === want);
        const c = r.pick(good);
        const pool = [
          ...r.sample(DIAGS.filter((d) => !skew(d, e)), 2),
          ...r.sample(DIAGS.filter((d) => skew(d, e) && angle(d, e) !== want), 1),
          ...(want === 45 ? r.sample(EDGES.filter((x) => x !== e && skew(x, e)), 1) : r.sample(EDGES.filter((x) => x !== e && parallel(x, e)), 1)),
        ];
        return choice(r, {
          prompt: `${CUBE}에서 모서리 ${e}와 **꼬인 위치**에 있으면서 ${e}와 이루는 각이 $${want}^\\circ$인 선분은 무엇일까요?`,
          correct: `선분 ${c}`,
          wrong: r.shuffle(pool).map((x) => `선분 ${x}`),
          hints: [`먼저 ${e}와 만나거나 평행한 선분을 지워요.`, `남은 선분을 평행이동해 ${e}와 만나게 한 다음 각을 재요.`],
          explain: `${c}는 ${e}와 만나지도 평행하지도 않아서 꼬인 위치예요. ${edgeDiagWhy(e, c)} 나머지 보기는 ${e}와 만나거나 평행하거나, 이루는 각이 달라요.`,
        });
      },
    },
    {
      id: "dihedral-tan",
      title: "직육면체에서 두 평면이 이루는 각",
      level: 3,
      make: (r) => {
        const [plane, face, line, o, x, y, nk, dk] = r.pick(DIHEDRAL);
        const dims = { p: r.int(1, 6), q: r.int(1, 6), r: r.int(1, 6) };
        need(dims[nk] !== dims[dk] && new Set(Object.values(dims)).size >= 2);
        const [n, d] = [dims[nk], dims[dk]];
        const [rn, rd] = reduce(n, d);
        return numeric({
          prompt: `$\\overline{AB} = ${dims.p}$, $\\overline{AD} = ${dims.q}$, $\\overline{AE} = ${dims.r}$인 직육면체 ABCD-EFGH에서 평면 ${plane}와 평면 ${face}가 이루는 각을 $\\theta$라 할 때, $\\tan\\theta$의 값을 구하세요. (정수가 아니면 분수로 답하세요.)`,
          answer: n / d,
          hints: [`두 평면의 교선은 ${line}예요. 교선 위의 한 점에서 각 평면 위에 교선과 수직인 선분을 찾아요.`, `평면 ${face} 위의 ${seg(o, x)}와 평면 ${plane} 위의 ${seg(o, y)}가 모두 ${line}와 수직이에요.`],
          explain: `교선 ${line}에 수직인 선은 평면 ${face}의 ${seg(o, x)}와 평면 ${plane}의 ${seg(o, y)}예요. 그래서 $\\theta = \\angle ${x}${o}${y}$예요. 삼각형 ${[o, x, y].sort().join("")}는 $\\angle ${o}${x}${y} = 90^\\circ$인 직각삼각형이고 $\\overline{${o}${x}} = ${d}$, $\\overline{${x}${y}} = ${n}$이니 $\\tan\\theta = \\frac{${n}}{${d}}${rd === 1 || rn !== n ? ` = ${frac(n, d)}` : ""}$${josaOnly(rn, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "isosceles-tan",
      title: "이등변삼각형이 숨은 이면각",
      level: 3,
      make: (r) => {
        const s = r.int(1, 6);
        const h = r.int(1, 6);
        const [apex, top, chord, topFace] = r.pick([
          ["A", "E", "FH", "EFGH"],
          ["B", "F", "EG", "EFGH"],
          ["C", "G", "FH", "EFGH"],
          ["D", "H", "EG", "EFGH"],
        ]);
        const plane = [apex, ...chord].sort().join("");
        const [u, v] = [...chord];
        const ans = root2(h, s);
        const [hn, hd] = reduce(s, 2);
        const half = hd === 1 ? `${hn === 1 ? "" : hn}\\sqrt{2}` : `\\frac{${hn === 1 ? "" : hn}\\sqrt{2}}{${hd}}`;
        return choice(r, {
          prompt: `밑면 ABCD가 한 변의 길이가 ${s}인 정사각형이고 높이 $\\overline{AE} = ${h}$인 직육면체 ABCD-EFGH에서 평면 ${plane}와 평면 ${topFace}가 이루는 각을 $\\theta$라 할 때, $\\tan\\theta$의 값은 무엇일까요?`,
          correct: `$${ans}$`,
          wrong: [`$${frac(h, s)}$`, `$${root2(s, 2 * h)}$`, `$${root2(h, 2 * s)}$`, `$${frac(2 * h, s)}$`],
          hints: [`두 평면의 교선은 ${chord}예요. ${chord}의 중점을 M이라 하고, M에서 각 평면 위에 ${chord}와 수직인 선분을 찾아요.`, `삼각형 ${plane}는 $\\overline{${apex}${u}} = \\overline{${apex}${v}}$인 이등변삼각형이라 $${apex}M \\perp ${chord}$예요. 윗면에서는 $${top}M \\perp ${chord}$예요.`],
          explain: `${chord}의 중점을 M이라 하면 윗면은 정사각형이라 $${top}M \\perp ${chord}$, 삼각형 ${plane}는 이등변삼각형이라 $${apex}M \\perp ${chord}$예요. 그래서 $\\theta = \\angle ${apex}M${top}$예요. ${apex}${top}는 윗면에 수직이라 $\\angle ${apex}${top}M = 90^\\circ$이고, $\\overline{${apex}${top}} = ${h}$, $\\overline{${top}M} = \\frac{1}{2} \\times ${s === 1 ? "" : s}\\sqrt{2} = ${half}$예요. $\\tan\\theta = \\frac{${h}}{${half}} = ${ans}$예요.`,
        });
      },
    },
  ],
};
export default set;
