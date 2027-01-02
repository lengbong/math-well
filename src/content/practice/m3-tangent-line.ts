import type { PracticeSet } from "@/content/types";
import { josa, josaOnly, need, numeric, pickOne, type Rng } from "@/lib/practice";

/** 피타고라스 수 [직각을 낀 두 변, 빗변] */
const TRIPLES: [number, number, number][] = [
  [3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20], [7, 24, 25], [15, 20, 25],
  [10, 24, 26], [20, 21, 29], [18, 24, 30], [16, 30, 34], [21, 28, 35], [12, 35, 37], [9, 40, 41],
];
/** 반지름 rad, 중심에서 점 P까지의 거리 op, 접선의 길이 pa */
function tangent(r: Rng) {
  const [p, q, hyp] = r.pick(TRIPLES);
  const [rad, pa] = r.bool() ? [p, q] : [q, p];
  return { rad, pa, op: hyp };
}
const MEET = ["서로 다른 두 점에서 만나요", "한 점에서 만나요(접해요)", "만나지 않아요"];

const set: PracticeSet = {
  conceptId: "m3-tangent-line",
  templates: [
    {
      id: "position",
      title: "원과 직선의 위치 관계",
      level: 1,
      make: (r) => {
        const rad = r.int(3, 15);
        const kind = r.int(0, 2);
        const d = kind === 0 ? r.int(1, rad - 1) : kind === 1 ? rad : r.int(rad + 1, rad + 8);
        return pickOne({
          prompt: `반지름의 길이가 ${rad} cm인 원의 중심에서 직선 $l$까지의 거리가 ${d} cm예요. 원과 직선 $l$은 어떻게 만날까요?`,
          choices: MEET,
          correct: MEET[kind],
          hints: ["중심과 직선 사이의 거리 $d$를 반지름 $r$와 비교해요."],
          explain: `중심과 직선 사이의 거리 ${d} cm가 반지름 ${rad} cm${kind === 0 ? "보다 짧으니 직선이 원의 안쪽을 지나 서로 다른 두 점에서 만나요" : kind === 1 ? "와 같으니 원과 직선은 한 점에서 만나요. 곧 직선 $l$은 원의 접선이에요" : "보다 기니 원과 직선은 만나지 않아요"}.`,
        });
      },
    },
    {
      id: "right-angle",
      title: "접선과 반지름이 이루는 각",
      level: 1,
      make: (r) => {
        const a = r.int(18, 72);
        const back = r.bool();
        const [givenName, askName] = back ? ["OPT", "TOP"] : ["TOP", "OPT"];
        need(a !== 45);
        return numeric({
          prompt: `원 O 밖의 점 P에서 원 O에 그은 접선의 접점이 T예요. $\\angle ${givenName} = ${a}°$일 때 $\\angle ${askName}$는 몇 도일까요?`,
          answer: 90 - a,
          unit: "°",
          hints: ["접선은 접점을 지나는 반지름과 어떤 각을 이룰까요?", "$\\triangle OTP$의 세 각의 합은 180°예요."],
          explain: `접선은 접점을 지나는 반지름에 수직이라 $\\angle OTP = 90°$예요. $\\angle ${askName} = 180° - 90° - ${a}° = ${90 - a}°$예요.`,
        });
      },
    },
    {
      id: "tangent-length",
      title: "접선의 길이",
      level: 1,
      make: (r) => {
        const t = tangent(r);
        return numeric({
          prompt: `반지름의 길이가 ${t.rad} cm인 원 O 밖의 점 P에서 원에 그은 접선의 접점이 A예요. $\\overline{OP} = ${t.op}\\text{ cm}$일 때 접선의 길이 $\\overline{PA}$는 몇 cm일까요?`,
          answer: t.pa,
          unit: "cm",
          hints: ["$\\angle OAP = 90°$인 직각삼각형 OAP를 떠올려요. 빗변은 어느 변일까요?", "$\\overline{PA}^2 = \\overline{OP}^2 - \\overline{OA}^2$"],
          explain: `접선은 반지름에 수직이라 $\\angle OAP = 90°$예요. $\\overline{PA}^2 = ${t.op}^2 - ${t.rad}^2 = ${t.pa * t.pa}$이므로 $\\overline{PA} = ${t.pa}$ (cm)예요.`,
        });
      },
    },
    {
      id: "two-tangent-angles",
      title: "두 접선이 만드는 각",
      level: 2,
      make: (r) => {
        const a = r.int(12, 60) * 2;
        const ask = r.pick([
          { name: "AOB", v: 180 - a, h: "사각형 PAOB의 네 각의 합은 360°이고, 두 각은 90°예요.", e: `$\\angle PAO = \\angle PBO = 90°$이므로 $\\angle AOB = 360° - 90° - 90° - ${a}° = ${180 - a}°$예요.` },
          { name: "PAB", v: (180 - a) / 2, h: "두 접선의 길이는 같아요. $\\triangle PAB$는 어떤 삼각형일까요?", e: `$\\overline{PA} = \\overline{PB}$이므로 $\\triangle PAB$는 이등변삼각형이에요. $\\angle PAB = (180° - ${a}°) \\div 2 = ${(180 - a) / 2}°$예요.` },
          { name: "APO", v: a / 2, h: "$\\triangle PAO$와 $\\triangle PBO$는 합동이에요.", e: `$\\triangle PAO \\equiv \\triangle PBO$(RHS 합동)이므로 OP는 $\\angle APB$를 이등분해요. $\\angle APO = ${a}° \\div 2 = ${a / 2}°$예요.` },
        ]);
        return numeric({
          prompt: `원 O 밖의 점 P에서 원 O에 그은 두 접선의 접점이 A, B예요. $\\angle APB = ${a}°$일 때 $\\angle ${ask.name}$는 몇 도일까요?`,
          answer: ask.v,
          unit: "°",
          hints: ["접선은 접점을 지나는 반지름에 수직이고, 두 접선의 길이는 같아요.", ask.h],
          explain: ask.e,
        });
      },
    },
    {
      id: "kite-area",
      title: "두 접선과 두 반지름이 만드는 사각형",
      level: 2,
      make: (r) => {
        const t = tangent(r);
        need(t.op <= 30);
        const area = t.rad * t.pa;
        return numeric({
          prompt: `반지름의 길이가 ${t.rad} cm인 원 O 밖의 점 P에서 원에 그은 두 접선의 접점이 A, B예요. $\\overline{OP} = ${t.op}\\text{ cm}$일 때 사각형 PAOB의 넓이는 몇 cm²일까요?`,
          answer: area,
          unit: "cm²",
          hints: ["선분 OP를 그으면 사각형이 합동인 직각삼각형 두 개로 나뉘어요.", "먼저 접선의 길이 $\\overline{PA}$를 피타고라스 정리로 구해요."],
          explain: `$\\overline{PA}^2 = ${t.op}^2 - ${t.rad}^2 = ${t.pa * t.pa}$에서 $\\overline{PA} = ${t.pa}$ cm예요. $\\triangle PAO$의 넓이는 $\\dfrac{1}{2} \\times ${t.pa} \\times ${t.rad} = ${area / 2}$이고, 합동인 $\\triangle PBO$와 합하면 $${area / 2} \\times 2 = ${area}$ (cm²)예요.`,
        });
      },
    },
    {
      id: "incircle-piece",
      title: "내접원과 접선의 길이",
      level: 2,
      make: (r) => {
        const [x, y, z] = [r.int(2, 9), r.int(2, 9), r.int(2, 9)];
        need(new Set([x, y, z]).size >= 2 && new Set([x + y, y + z, z + x]).size === 3);
        const [ab, bc, ca] = [x + y, y + z, z + x];
        const s = x + y + z;
        const ask = r.pick([
          { name: "AP", v: x, opp: bc },
          { name: "BQ", v: y, opp: ca },
          { name: "CR", v: z, opp: ab },
        ]);
        return numeric({
          prompt: `$\\triangle ABC$의 내접원이 변 AB, BC, CA와 각각 점 P, Q, R에서 접해요. $\\overline{AB} = ${ab}$, $\\overline{BC} = ${bc}$, $\\overline{CA} = ${ca}$일 때 $\\overline{${ask.name}}$의 길이를 구하세요.`,
          answer: ask.v,
          hints: ["$\\overline{AP} = \\overline{AR} = x$, $\\overline{BP} = \\overline{BQ} = y$, $\\overline{CQ} = \\overline{CR} = z$로 놓아요.", "세 변의 길이를 $x$, $y$, $z$로 나타내고 모두 더하면 $x + y + z$를 알 수 있어요."],
          explain: `$\\overline{AP} = \\overline{AR} = x$, $\\overline{BP} = \\overline{BQ} = y$, $\\overline{CQ} = \\overline{CR} = z$라고 하면 $x + y = ${ab}$, $y + z = ${bc}$, $z + x = ${ca}$${josaOnly(ca, "이에요/예요")}. 세 식을 더하면 $2(x + y + z) = ${2 * s}$, 곧 $x + y + z = ${s}$이므로 $\\overline{${ask.name}} = ${s} - ${ask.opp} = ${ask.v}$${josaOnly(ask.v, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "incircle-perimeter",
      title: "내접원과 삼각형의 둘레",
      level: 2,
      make: (r) => {
        const [x, y, z] = [r.int(2, 9), r.int(2, 9), r.int(2, 9)];
        const c = r.pick([
          { piece: "AP", pv: x, side: "BC", sv: y + z, same: "AR" },
          { piece: "BQ", pv: y, side: "CA", sv: z + x, same: "BP" },
          { piece: "CR", pv: z, side: "AB", sv: x + y, same: "CQ" },
        ]);
        const per = 2 * (x + y + z);
        return numeric({
          prompt: `$\\triangle ABC$의 내접원이 변 AB, BC, CA와 각각 점 P, Q, R에서 접해요. $\\overline{${c.piece}} = ${c.pv}$, $\\overline{${c.side}} = ${c.sv}$일 때 $\\triangle ABC$의 둘레의 길이를 구하세요.`,
          answer: per,
          hints: [`$\\overline{${c.piece}} = \\overline{${c.same}}$예요. 한 꼭짓점에서 두 접점까지의 거리는 같아요.`, `변 ${c.side}를 이루는 두 조각과 길이가 같은 조각이 나머지 두 변에 하나씩 있어요.`],
          explain: `한 꼭짓점에서 두 접점까지의 거리는 같아요. 그래서 둘레는 길이가 같은 조각 세 쌍으로 이루어지고, 그 가운데 두 쌍의 합이 $2 \\times \\overline{${c.side}} = ${2 * c.sv}$, 나머지 한 쌍이 $2 \\times \\overline{${c.piece}} = ${2 * c.pv}$${josaOnly(2 * c.pv, "이에요/예요")}. 둘레는 $${2 * c.sv} + ${2 * c.pv} = ${per}$${josaOnly(per, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "circumscribed-quad",
      title: "원에 외접하는 사각형",
      level: 2,
      make: (r) => {
        const [a, b, c, d] = [r.int(2, 9), r.int(2, 9), r.int(2, 9), r.int(2, 9)];
        const sides = [
          { n: "AB", v: a + b },
          { n: "BC", v: b + c },
          { n: "CD", v: c + d },
          { n: "DA", v: d + a },
        ];
        need(new Set(sides.map((s) => s.v)).size === 4);
        const i = r.int(0, 3);
        const ask = sides[i];
        const opp = sides[(i + 2) % 4];
        const [p, q] = [sides[(i + 1) % 4], sides[(i + 3) % 4]];
        const known = sides.filter((s) => s !== ask);
        return numeric({
          prompt: `네 변이 모두 원 O에 접하는 사각형 ABCD에서 ${known.map((s) => `$\\overline{${s.n}} = ${s.v}$`).join(", ")}${josaOnly(known[2].v, "이에요/예요")}. $\\overline{${ask.n}}$의 길이를 구하세요.`,
          answer: ask.v,
          hints: ["꼭짓점마다 길이가 같은 접선 조각이 두 개씩 있어요.", "원에 외접하는 사각형에서는 마주 보는 두 변의 길이의 합이 같아요."],
          explain: `원에 외접하는 사각형에서는 마주 보는 두 변의 길이의 합이 같아요. $\\overline{${ask.n}} + \\overline{${opp.n}} = \\overline{${p.n}} + \\overline{${q.n}}$이므로 $\\overline{${ask.n}} = ${p.v} + ${q.v} - ${opp.v} = ${ask.v}$${josaOnly(ask.v, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "third-tangent",
      title: "세 번째 접선과 삼각형의 둘레",
      level: 3,
      make: (r) => {
        const t = tangent(r);
        return numeric({
          prompt: `반지름의 길이가 ${t.rad} cm인 원 O 밖의 점 P에서 원에 그은 두 접선의 접점이 A, B이고 $\\overline{OP} = ${t.op}\\text{ cm}$예요. P에 가까운 쪽 호 AB 위의 점 C에서 그은 접선이 선분 PA, PB와 만나는 점을 각각 D, E라고 할 때, $\\triangle PDE$의 둘레의 길이는 몇 cm일까요?`,
          answer: 2 * t.pa,
          unit: "cm",
          hints: ["점 D에서 원에 그은 두 접선은 DA와 DC예요. 점 E에서는 EB와 EC예요.", "$\\overline{DE} = \\overline{DC} + \\overline{CE}$를 길이가 같은 선분으로 바꾸면 둘레가 $\\overline{PA} + \\overline{PB}$가 돼요."],
          explain: `$\\overline{DC} = \\overline{DA}$, $\\overline{EC} = \\overline{EB}$이므로 둘레는 $(\\overline{PD} + \\overline{DA}) + (\\overline{EB} + \\overline{PE}) = \\overline{PA} + \\overline{PB}$예요. $\\overline{PA}^2 = ${t.op}^2 - ${t.rad}^2 = ${t.pa * t.pa}$에서 $\\overline{PA} = \\overline{PB} = ${t.pa}$ cm이니 둘레는 $${t.pa} + ${t.pa} = ${2 * t.pa}$ (cm)예요.`,
        });
      },
    },
    {
      id: "right-triangle-incircle",
      title: "직각삼각형의 내접원의 반지름",
      level: 3,
      make: (r) => {
        const [p, q, hyp] = r.pick(TRIPLES);
        const [bc, ca] = r.bool() ? [p, q] : [q, p];
        const rad = (p + q - hyp) / 2;
        return numeric({
          prompt: `$\\angle C = 90°$인 직각삼각형 ABC에서 $\\overline{AB} = ${hyp}$, $\\overline{BC} = ${bc}$, $\\overline{CA} = ${ca}$${josaOnly(ca, "이에요/예요")}. 이 삼각형의 내접원의 반지름의 길이를 구하세요.`,
          answer: rad,
          hints: ["내접원이 변 BC, CA와 접하는 점을 Q, R이라고 하면, 반지름 OQ, OR은 두 변에 수직이에요. 사각형 OQCR은 어떤 사각형일까요?", `반지름을 $r$라고 하면 $\\overline{CQ} = \\overline{CR} = r$이고, 빗변은 $(${bc} - r) + (${ca} - r)$예요.`],
          explain: `내접원이 변 BC, CA와 접하는 점을 Q, R이라고 하면 사각형 OQCR은 네 각이 직각이고 $\\overline{OQ} = \\overline{OR}$인 정사각형이라 $\\overline{CQ} = \\overline{CR} = r$예요. 접선의 길이가 같으므로 $\\overline{AB} = (${bc} - r) + (${ca} - r) = ${hyp}$이고, $${bc + ca} - 2r = ${hyp}$에서 ${josa(`$r = ${rad}$`, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
