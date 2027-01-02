import type { PracticeSet } from "@/content/types";
import { choice, need, numeric, pickOne, type Rng } from "@/lib/practice";

type P3 = [number, number, number];
interface Solid {
  intro: string;
  v: Record<string, P3>;
  edges: string[];
}
type Rel = "meet" | "parallel" | "skew";

const CUBOID: Solid = {
  intro: "직육면체 ABCD-EFGH(점 E, F, G, H는 각각 A, B, C, D 바로 아래)",
  v: { A: [0, 0, 1], B: [2, 0, 1], C: [2, 3, 1], D: [0, 3, 1], E: [0, 0, 0], F: [2, 0, 0], G: [2, 3, 0], H: [0, 3, 0] },
  edges: ["AB", "BC", "CD", "AD", "EF", "FG", "GH", "EH", "AE", "BF", "CG", "DH"],
};
const FACES = ["ABCD", "EFGH", "ABFE", "BFGC", "CGHD", "AEHD"];
const PRISM: Solid = {
  intro: "삼각기둥 ABC-DEF(점 D, E, F는 각각 A, B, C 바로 아래)",
  v: { A: [0, 0, 1], B: [2, 0, 1], C: [0, 3, 1], D: [0, 0, 0], E: [2, 0, 0], F: [0, 3, 0] },
  edges: ["AB", "BC", "CA", "DE", "EF", "FD", "AD", "BE", "CF"],
};
const PYRAMID: Solid = {
  intro: "밑면이 직사각형 ABCD이고 뿔의 꼭짓점이 O인 사각뿔",
  v: { O: [1, 1.5, 2], A: [0, 0, 0], B: [2, 0, 0], C: [2, 3, 0], D: [0, 3, 0] },
  edges: ["OA", "OB", "OC", "OD", "AB", "BC", "CD", "AD"],
};
const TETRA: Solid = {
  intro: "밑면이 삼각형 ABC이고 뿔의 꼭짓점이 O인 삼각뿔",
  v: { O: [0.5, 0.7, 2], A: [0, 0, 0], B: [2, 0, 0], C: [0, 3, 0] },
  edges: ["OA", "OB", "OC", "AB", "BC", "CA"],
};

function rel(s: Solid, e: string, f: string): Rel {
  if ([...e].some((c) => f.includes(c))) return "meet";
  const d = (x: string): P3 => [s.v[x[1]][0] - s.v[x[0]][0], s.v[x[1]][1] - s.v[x[0]][1], s.v[x[1]][2] - s.v[x[0]][2]];
  const [a, b] = [d(e), d(f)];
  const cross = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  return cross.every((c) => Math.abs(c) < 1e-9) ? "parallel" : "skew";
}
const others = (s: Solid, e: string, k: Rel) => s.edges.filter((f) => f !== e && rel(s, e, f) === k);
/** 직육면체의 모서리와 면: 포함 / 한 점에서 만남(수직) / 평행 */
type FRel = "in" | "perp" | "parallel";
function faceRel(e: string, face: string): FRel {
  const n = [...e].filter((c) => face.includes(c)).length;
  return n === 2 ? "in" : n === 1 ? "perp" : "parallel";
}
const REL_KO: Record<Rel, string> = { meet: "한 점에서 만나요", parallel: "평행해요", skew: "꼬인 위치에 있어요" };
const REL_ASK: Record<Rel, string> = { meet: "한 점에서 만나는", parallel: "평행한", skew: "꼬인 위치에 있는" };
const list = (xs: string[]) => xs.join(", ");
const pickEdge = (r: Rng, s: Solid) => r.pick(s.edges);

interface Claim {
  s: string;
  ok: boolean;
  why: string;
}
const CLAIMS: Claim[] = [
  { s: "$l \\parallel n$, $m \\parallel n$이면 $l \\parallel m$이에요.", ok: true, why: "한 직선에 평행한 두 직선은 서로 평행해요. 직육면체 ABCD-EFGH에서 BF와 DH는 모두 AE에 평행하고, 서로도 평행해요." },
  { s: "$l \\perp n$, $m \\perp n$이면 $l \\parallel m$이에요.", ok: false, why: "직육면체 ABCD-EFGH에서 AB와 AD는 모두 AE에 수직이지만 점 A에서 만나요. 평행하지 않은 경우가 있어요." },
  { s: "$l \\parallel P$, $m \\parallel P$이면 $l \\parallel m$이에요.", ok: false, why: "직육면체 ABCD-EFGH에서 AB와 BC는 모두 면 EFGH에 평행하지만 점 B에서 만나요. 평행하지 않은 경우가 있어요." },
  { s: "$l \\perp P$, $m \\perp P$이면 $l \\parallel m$이에요.", ok: true, why: "한 평면에 수직인 두 직선은 서로 평행해요. 직육면체 ABCD-EFGH에서 AE와 BF는 모두 면 EFGH에 수직이고, 서로 평행해요." },
  { s: "$P \\parallel R$, $Q \\parallel R$이면 $P \\parallel Q$예요.", ok: true, why: "한 평면에 평행한 두 평면은 서로 평행해요. 책장의 선반들이 바닥과 평행하면 선반끼리도 평행한 것과 같아요." },
  { s: "l과 m이 만나지 않으면 $l \\parallel m$이에요.", ok: false, why: "공간에서 만나지 않는 두 직선은 평행하거나 꼬인 위치에 있어요. 직육면체 ABCD-EFGH에서 AB와 CG는 만나지 않지만 평행하지도 않아요." },
  { s: "$l \\parallel P$, $l \\parallel Q$이면 $P \\parallel Q$예요.", ok: false, why: "직육면체 ABCD-EFGH에서 EF는 면 ABCD와도, 면 CGHD와도 평행해요. 하지만 두 면은 모서리 CD에서 만나요." },
  { s: "$l \\perp P$, $l \\perp Q$이면 $P \\parallel Q$예요.", ok: true, why: "한 직선에 수직인 두 평면은 서로 평행해요. 직육면체 ABCD-EFGH에서 AE는 면 ABCD와 면 EFGH에 모두 수직이고, 두 면은 평행해요." },
  { s: "$l \\perp P$, $P \\parallel Q$이면 $l \\perp Q$예요.", ok: true, why: "평행한 두 평면은 기울어진 방향이 같아서, 한쪽에 똑바로 선 직선은 다른 쪽에도 똑바로 서요. 직육면체 ABCD-EFGH에서 AE는 면 ABCD에 수직이고, 평행한 면 EFGH에도 수직이에요." },
  { s: "$l \\parallel m$, $l \\parallel P$이면 $m \\parallel P$예요.", ok: false, why: "직육면체 ABCD-EFGH에서 EF는 AB와 평행하고 면 ABCD와도 평행해요. 하지만 AB는 면 ABCD에 포함되어 있어서 평행하다고 할 수 없어요." },
  { s: "l과 m이 꼬인 위치에 있으면, l과 m을 모두 포함하는 평면은 없어요.", ok: true, why: "꼬인 위치는 두 직선을 한 평면 위에 함께 놓을 수 없는 경우예요. 한 평면 위에 있는 두 직선은 만나거나 평행하거나 일치해요." },
  { s: "$l \\parallel P$이고 m이 P에 포함되면 $l \\parallel m$이에요.", ok: false, why: "직육면체 ABCD-EFGH에서 EF는 면 ABCD와 평행하지만, 면 ABCD 위의 BC와는 꼬인 위치에 있어요. 평행하지 않은 경우가 있어요." },
  { s: "P와 Q가 만나면, 만나는 곳은 직선 하나예요.", ok: true, why: "서로 다른 두 평면이 만나면 한 직선(교선)에서 만나요. 한 점에서만 만날 수는 없어요." },
  { s: "l이 P와 만나지 않으면 $l \\parallel P$예요.", ok: true, why: "직선과 평면의 위치 관계는 포함되거나, 한 점에서 만나거나, 평행하거나 셋 중 하나예요. 만나지 않는 경우는 평행뿐이에요." },
];

const set: PracticeSet = {
  conceptId: "m1-positional-relations",
  templates: [
    {
      id: "edge-pair",
      title: "두 모서리의 위치 관계",
      level: 1,
      make: (r) => {
        const k = r.pick(["meet", "parallel", "skew"] as const);
        const e = pickEdge(r, CUBOID);
        const f = r.pick(others(CUBOID, e, k));
        const common = [...e].find((c) => f.includes(c));
        const why =
          k === "meet"
            ? `두 모서리는 꼭짓점 ${common}에서 만나요.`
            : k === "parallel"
              ? "두 모서리는 같은 방향으로 나란히 뻗어 있어서 아무리 늘여도 만나지 않아요. 그래서 평행해요."
              : "두 모서리는 만나지 않고 나란하지도 않아요. 한 평면 위에 함께 놓을 수 없으니 꼬인 위치예요.";
        return pickOne({
          prompt: `${CUBOID.intro}에서 모서리 ${e}와 모서리 ${f}의 위치 관계는 무엇일까요?`,
          choices: [REL_KO.meet, REL_KO.parallel, REL_KO.skew],
          correct: REL_KO[k],
          hints: ["먼저 두 모서리가 같은 꼭짓점을 지나는지 봐요.", "만나지 않으면 나란한지(평행), 엇갈려 있는지(꼬인 위치) 살펴요."],
          explain: why,
        });
      },
    },
    {
      id: "find-edge",
      title: "조건에 맞는 모서리 찾기",
      level: 1,
      make: (r) => {
        const k = r.pick(["meet", "parallel", "skew", "skew"] as const);
        const e = pickEdge(r, CUBOID);
        const right = r.pick(others(CUBOID, e, k));
        const wrong = r.shuffle(CUBOID.edges.filter((f) => f !== e && rel(CUBOID, e, f) !== k));
        return choice(r, {
          prompt: `${CUBOID.intro}에서 모서리 ${e}와 **${REL_ASK[k]}** 모서리는 어느 것일까요?`,
          correct: `모서리 ${right}`,
          wrong: wrong.map((f) => `모서리 ${f}`),
          hints: [`모서리 ${e}와 만나는 모서리는 꼭짓점 ${e[0]}나 ${e[1]}를 지나요.`, "만나지 않는 모서리는 평행하거나 꼬인 위치에 있어요."],
          explain: `모서리 ${e}와 만나는 모서리는 ${list(others(CUBOID, e, "meet"))}, 평행한 모서리는 ${list(others(CUBOID, e, "parallel"))}, 꼬인 위치에 있는 모서리는 ${list(others(CUBOID, e, "skew"))}예요. 보기 중에서는 모서리 ${right}가 ${REL_ASK[k]} 모서리예요.`,
        });
      },
    },
    {
      id: "edge-face",
      title: "모서리와 면의 위치 관계",
      level: 1,
      make: (r) => {
        const k = r.pick(["in", "perp", "parallel"] as const);
        const face = r.pick(FACES);
        const e = r.pick(CUBOID.edges.filter((x) => faceRel(x, face) === k));
        const ko: Record<FRel, string> = { in: "면에 포함돼요", perp: "면과 한 점에서 만나요", parallel: "면과 평행해요" };
        const touch = [...e].find((c) => face.includes(c));
        const why =
          k === "in"
            ? `꼭짓점 ${e[0]}와 ${e[1]}가 모두 면 ${face} 위에 있으니 모서리 ${e}는 면 ${face}에 포함돼요.`
            : k === "perp"
              ? `모서리 ${e}는 꼭짓점 ${touch}에서만 면 ${face}와 만나요. 직육면체에서는 이때 모서리가 면에 수직으로 서 있어요.`
              : `모서리 ${e}의 두 꼭짓점이 모두 면 ${face} 위에 있지 않아요. 맞은편 면의 모서리라서 면 ${face}와 만나지 않고 평행해요.`;
        return pickOne({
          prompt: `${CUBOID.intro}에서 모서리 ${e}와 면 ${face}의 위치 관계는 무엇일까요?`,
          choices: [ko.in, ko.perp, ko.parallel],
          correct: ko[k],
          hints: [`모서리 ${e}의 두 꼭짓점이 면 ${face} 위에 있는지 하나씩 확인해요.`, "둘 다 있으면 포함, 하나만 있으면 한 점에서 만나고, 하나도 없으면 평행해요."],
          explain: why,
        });
      },
    },
    {
      id: "perp-foot",
      title: "면에 내린 수선의 발",
      level: 2,
      make: (r) => {
        const face = r.pick(FACES);
        const p = r.pick(Object.keys(CUBOID.v).filter((c) => !face.includes(c)));
        const foot = [...face].find((c) => CUBOID.edges.includes(p + c) || CUBOID.edges.includes(c + p));
        need(foot !== undefined);
        const e = CUBOID.edges.includes(p + foot) ? p + foot : foot + p;
        return choice(r, {
          prompt: `${CUBOID.intro}에서 꼭짓점 ${p}에서 면 ${face}에 내린 수선의 발은 어느 점일까요?`,
          correct: `점 ${foot}`,
          wrong: r.shuffle([...face].filter((c) => c !== foot)).map((c) => `점 ${c}`),
          hints: [`꼭짓점 ${p}를 지나는 세 모서리 중 면 ${face}와 수직으로 만나는 것을 찾아요.`, "그 모서리가 면과 만나는 점이 수선의 발이에요."],
          explain: `꼭짓점 ${p}를 지나는 모서리 중 모서리 ${e}가 면 ${face}와 수직으로 만나요. 그래서 수선의 발은 점 ${foot}예요. 점 ${p}와 면 ${face} 사이의 거리는 모서리 ${e}의 길이예요.`,
        });
      },
    },
    {
      id: "lines-through-points",
      title: "점을 이어 만드는 직선의 개수",
      level: 2,
      make: (r) => {
        const n = r.int(3, 6);
        const names = ["A", "B", "C", "D", "E", "F"].slice(0, n).join(", ");
        const kind = r.pick(["직선", "선분", "반직선"] as const);
        const pairs = (n * (n - 1)) / 2;
        const verb = kind === "직선" ? "두 점을 지나는 직선" : kind === "선분" ? "두 점을 이은 선분" : "한 점에서 시작해 다른 한 점을 지나는 반직선";
        return numeric({
          prompt: `어느 세 점도 한 직선 위에 있지 않은 ${n}개의 점 ${names}가 있어요. ${verb}은 모두 몇 개일까요?`,
          answer: kind === "반직선" ? 2 * pairs : pairs,
          unit: "개",
          hints: [`한 점에서 나머지 ${n - 1}개의 점으로 하나씩 그을 수 있어요.`, kind === "반직선" ? "반직선 AB와 반직선 BA는 서로 다른 도형이에요." : `${kind} AB와 ${kind} BA는 같은 도형이라 두 번 세면 안 돼요.`],
          explain:
            kind === "반직선"
              ? `한 점에서 나머지 ${n - 1}개의 점 쪽으로 반직선을 하나씩 그을 수 있어요. 반직선 AB와 반직선 BA는 시작점이 달라 서로 다르니 $${n} \\times ${n - 1} = ${2 * pairs}$개예요.`
              : `한 점에서 나머지 ${n - 1}개의 점으로 하나씩 그으면 $${n} \\times ${n - 1} = ${2 * pairs}$개를 세게 돼요. ${kind} AB와 ${kind} BA는 같은 도형이라 두 번씩 센 셈이니 $${2 * pairs} \\div 2 = ${pairs}$개예요.`,
        });
      },
    },
    {
      id: "cuboid-count",
      title: "직육면체에서 개수 세기",
      level: 2,
      make: (r) => {
        const kind = r.pick(["face-par-edge", "face-perp-edge", "edge-par-face", "edge-perp-face", "edge-in-face", "face-meet-face", "edge-skew", "edge-par", "edge-meet"] as const);
        const face = r.pick(FACES);
        const e = pickEdge(r, CUBOID);
        let what = "";
        let found: string[] = [];
        let tip = "";
        if (kind === "face-par-edge" || kind === "face-perp-edge") {
          const k: FRel = kind === "face-par-edge" ? "parallel" : "perp";
          what = `면 ${face}와 **${k === "parallel" ? "평행한" : "수직인"}** 모서리`;
          found = CUBOID.edges.filter((x) => faceRel(x, face) === k);
          tip = k === "parallel" ? "면과 평행한 모서리는 맞은편 면 위에 있어요." : "면에 똑바로 서 있는 모서리를 찾아요.";
        } else if (kind === "edge-par-face" || kind === "edge-perp-face" || kind === "edge-in-face") {
          const k: FRel = kind === "edge-par-face" ? "parallel" : kind === "edge-perp-face" ? "perp" : "in";
          what = k === "in" ? `모서리 ${e}를 **포함하는** 면` : `모서리 ${e}와 **${k === "parallel" ? "평행한" : "수직인"}** 면`;
          found = FACES.filter((f) => faceRel(e, f) === k).map((f) => `면 ${f}`);
          tip = `여섯 면을 하나씩 보며 꼭짓점 ${e[0]}, ${e[1]}가 그 면 위에 있는지 확인해요.`;
        } else if (kind === "face-meet-face") {
          what = `면 ${face}와 **만나는** 면`;
          found = FACES.filter((f) => f !== face && [...f].some((c) => face.includes(c))).map((f) => `면 ${f}`);
          tip = "마주 보는 면은 평행해서 만나지 않아요.";
        } else {
          const k: Rel = kind === "edge-skew" ? "skew" : kind === "edge-par" ? "parallel" : "meet";
          what = `모서리 ${e}와 **${REL_ASK[k]}** 모서리`;
          found = others(CUBOID, e, k);
          tip = `모서리 ${e}와 만나는 모서리, 평행한 모서리를 차례로 찾고 나머지를 살펴요.`;
        }
        return numeric({
          prompt: `${CUBOID.intro}에서 ${what}${what.endsWith("면") ? "은" : "는"} 모두 몇 개일까요?`,
          answer: found.length,
          unit: "개",
          hints: [tip, "빠뜨리지 않게 이름을 하나씩 적어 보세요."],
          explain: `${what.replace(/\*\*/g, "")}${what.endsWith("면") ? "은" : "는"} ${list(found)}의 ${found.length}개예요.`,
        });
      },
    },
    {
      id: "other-solids-skew",
      title: "기둥과 뿔에서 꼬인 위치",
      level: 2,
      make: (r) => {
        const s = r.pick([PRISM, PRISM, PYRAMID, PYRAMID, TETRA]);
        const e = pickEdge(r, s);
        const [meet, par, skew] = [others(s, e, "meet"), others(s, e, "parallel"), others(s, e, "skew")];
        return numeric({
          prompt: `${s.intro}에서 모서리 ${e}와 꼬인 위치에 있는 모서리는 모두 몇 개일까요?`,
          answer: skew.length,
          unit: "개",
          hints: [`모서리 ${e}와 만나는 모서리와 평행한 모서리를 먼저 지워요.`, "남은 모서리가 꼬인 위치에 있어요."],
          explain: `모서리는 모두 ${s.edges.length}개예요. ${e}와 만나는 모서리는 ${list(meet)}의 ${meet.length}개, 평행한 모서리는 ${par.length ? `${list(par)}의 ${par.length}개` : "없어요"}${par.length ? "예요" : ""}. 남은 ${list(skew)}의 ${skew.length}개가 꼬인 위치에 있어요.`,
        });
      },
    },
    {
      id: "two-conditions",
      title: "두 조건을 모두 만족하는 모서리",
      level: 3,
      make: (r) => {
        const e = pickEdge(r, CUBOID);
        const face = r.pick(FACES);
        const k = r.pick(["skew", "skew", "parallel", "meet"] as const);
        const fk = r.pick(["parallel", "perp", "in"] as const);
        const first = others(CUBOID, e, k);
        const both = first.filter((x) => faceRel(x, face) === fk);
        need(both.length >= 1 && both.length < first.length);
        const fko = fk === "parallel" ? `면 ${face}와 평행한` : fk === "perp" ? `면 ${face}와 수직인` : `면 ${face}에 포함되는`;
        return numeric({
          prompt: `${CUBOID.intro}에서 모서리 ${e}와 ${REL_ASK[k]} 모서리 중 ${fko} 것은 모두 몇 개일까요?`,
          answer: both.length,
          unit: "개",
          hints: [`먼저 모서리 ${e}와 ${REL_ASK[k]} 모서리를 모두 찾아요.`, `그중에서 ${fko} 것만 골라요.`],
          explain: `모서리 ${e}와 ${REL_ASK[k]} 모서리는 ${list(first)}예요. 이 가운데 ${fko} 것은 ${list(both)}의 ${both.length}개예요.`,
        });
      },
    },
    {
      id: "always-true",
      title: "공간에서 항상 옳을까?",
      level: 3,
      make: (r) => {
        const c = r.pick(CLAIMS);
        return pickOne({
          prompt: `공간에서 서로 다른 세 직선 l, m, n과 서로 다른 세 평면 P, Q, R에 대하여 다음 설명은 항상 옳을까요?\n\n${c.s}`,
          choices: ["항상 옳아요", "옳지 않을 때가 있어요"],
          correct: c.ok ? "항상 옳아요" : "옳지 않을 때가 있어요",
          hints: ["직육면체의 모서리와 면으로 예를 찾아보세요.", "옳지 않은 예가 하나라도 있으면 '항상 옳다'고 할 수 없어요."],
          explain: c.why,
        });
      },
    },
  ],
};
export default set;
