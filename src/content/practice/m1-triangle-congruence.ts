import type { PracticeSet } from "@/content/types";
import { choice, need, numeric, pickOne, type Rng } from "@/lib/practice";

const seg = (s: string) => `$\\overline{${s}}$`;
const ang = (s: string) => `$\\angle ${s}$`;
const tri = (s: string[] | string) => `$\\triangle ${typeof s === "string" ? s : s.join("")}$`;
/** 꼭짓점 이름은 받침 없이 읽히는 글자만 쓴다(조사를 와/가/예요로 고정하려고) */
const PAIRS: [string[], string[]][] = [
  [["A", "B", "C"], ["D", "E", "F"]],
  [["A", "B", "C"], ["S", "T", "U"]],
  [["D", "E", "F"], ["S", "T", "U"]],
  [["A", "B", "C"], ["X", "Y", "Z"]],
];
const SIDES: [number, number][] = [[0, 1], [1, 2], [2, 0]];
const side = (t: string[], k: number) => t[SIDES[k][0]] + t[SIDES[k][1]];
/** 두 번째 삼각형의 꼭짓점을 섞어 쓴다: △ABC ≡ △QRP이면 A↔Q, B↔R, C↔P */
function pair(r: Rng): [string[], string[]] {
  const [a, b] = r.pick(PAIRS);
  const rot = r.int(0, 2);
  return [a, [b[rot], b[(rot + 1) % 3], b[(rot + 2) % 3]]];
}
const match = (a: string[], b: string[]) => `${a[0]}↔${b[0]}, ${a[1]}↔${b[1]}, ${a[2]}↔${b[2]}`;

interface Case {
  q: string;
  ok: "SSS 합동" | "SAS 합동" | "ASA 합동";
  why: string;
}
const CASES: Case[] = [
  {
    q: "두 선분 AB와 CD가 서로의 중점 O에서 만나요. 이때 $\\triangle AOC \\equiv \\triangle BOD$예요.",
    ok: "SAS 합동",
    why: "O가 두 선분의 중점이니 $\\overline{OA} = \\overline{OB}$, $\\overline{OC} = \\overline{OD}$이고, 그 끼인각 $\\angle AOC$와 $\\angle BOD$는 맞꼭지각이라 같아요. 두 변과 끼인각이 같으니 SAS 합동이에요.",
  },
  {
    q: "$\\triangle ABC$에서 $\\overline{AB} = \\overline{AC}$이고 점 M은 변 BC의 중점이에요. 이때 $\\triangle ABM \\equiv \\triangle ACM$이에요.",
    ok: "SSS 합동",
    why: "$\\overline{AB} = \\overline{AC}$, $\\overline{BM} = \\overline{CM}$(중점)이고 변 AM은 두 삼각형에 함께 들어 있어요. 세 변의 길이가 각각 같으니 SSS 합동이에요.",
  },
  {
    q: "$\\triangle ABC$에서 $\\overline{AB} = \\overline{AC}$이고, $\\angle A$를 똑같이 둘로 나누는 선이 변 BC와 점 D에서 만나요. 이때 $\\triangle ABD \\equiv \\triangle ACD$예요.",
    ok: "SAS 합동",
    why: "$\\overline{AB} = \\overline{AC}$, 변 AD는 함께 들어 있고, 그 끼인각 $\\angle BAD$와 $\\angle CAD$가 같아요. 두 변과 끼인각이 같으니 SAS 합동이에요.",
  },
  {
    q: "사각형 ABCD에서 $\\overline{AB} = \\overline{CD}$, $\\overline{BC} = \\overline{DA}$예요. 대각선 AC를 그으면 $\\triangle ABC \\equiv \\triangle CDA$예요.",
    ok: "SSS 합동",
    why: "$\\overline{AB} = \\overline{CD}$, $\\overline{BC} = \\overline{DA}$이고 변 AC는 두 삼각형에 함께 들어 있어요. 세 변의 길이가 각각 같으니 SSS 합동이에요.",
  },
  {
    q: "사각형 ABCD에서 변 AB와 변 DC가 평행하고, 변 AD와 변 BC도 평행해요. 대각선 AC를 그으면 $\\triangle ABC \\equiv \\triangle CDA$예요.",
    ok: "ASA 합동",
    why: "변 AC는 함께 들어 있어요. AB와 DC가 평행하니 엇각 $\\angle BAC = \\angle DCA$, AD와 BC가 평행하니 엇각 $\\angle BCA = \\angle DAC$예요. 한 변과 그 양 끝각이 같으니 ASA 합동이에요.",
  },
  {
    q: "사각형 ABCD에서 변 AB와 변 DC가 평행하고 $\\overline{AB} = \\overline{DC}$예요. 대각선 AC를 그으면 $\\triangle ABC \\equiv \\triangle CDA$예요.",
    ok: "SAS 합동",
    why: "$\\overline{AB} = \\overline{CD}$, 변 AC는 함께 들어 있고, AB와 DC가 평행하니 그 끼인각인 엇각 $\\angle BAC = \\angle DCA$예요. 두 변과 끼인각이 같으니 SAS 합동이에요.",
  },
  {
    q: "정사각형 ABCD에서 변 BC 위의 점 E와 변 CD 위의 점 F를 $\\overline{BE} = \\overline{CF}$가 되게 잡았어요. 이때 $\\triangle ABE \\equiv \\triangle BCF$예요.",
    ok: "SAS 합동",
    why: "정사각형이니 $\\overline{AB} = \\overline{BC}$이고 $\\angle ABE = \\angle BCF = 90°$예요. 여기에 $\\overline{BE} = \\overline{CF}$이니 두 변과 끼인각이 같아서 SAS 합동이에요.",
  },
  {
    q: "정삼각형 ABC에서 변 BC 위의 점 D와 변 CA 위의 점 E를 $\\overline{BD} = \\overline{CE}$가 되게 잡았어요. 이때 $\\triangle ABD \\equiv \\triangle BCE$예요.",
    ok: "SAS 합동",
    why: "정삼각형이니 $\\overline{AB} = \\overline{BC}$이고 $\\angle ABD = \\angle BCE = 60°$예요. 여기에 $\\overline{BD} = \\overline{CE}$이니 두 변과 끼인각이 같아서 SAS 합동이에요.",
  },
  {
    q: "크기가 같은 각을 작도할 때, O를 중심으로 그린 원이 각의 두 변과 만나는 점을 A, B라 하고, 같은 벌림으로 P를 중심으로 그린 원 위에 $\\overline{CD} = \\overline{AB}$가 되게 두 점 C, D를 잡아요. 이때 $\\triangle OAB \\equiv \\triangle PCD$예요.",
    ok: "SSS 합동",
    why: "같은 벌림으로 그린 원의 반지름이라 $\\overline{OA} = \\overline{PC}$, $\\overline{OB} = \\overline{PD}$이고, 컴퍼스로 옮겨 $\\overline{AB} = \\overline{CD}$예요. 세 변의 길이가 각각 같으니 SSS 합동이에요.",
  },
  {
    q: "두 선분 AB와 CD가 점 O에서 만나요. $\\overline{OA} = \\overline{OB}$이고 선분 AC와 선분 DB가 평행해요. 이때 $\\triangle AOC \\equiv \\triangle BOD$예요.",
    ok: "ASA 합동",
    why: "$\\overline{OA} = \\overline{OB}$이고, AC와 DB가 평행하니 엇각 $\\angle OAC = \\angle OBD$, 맞꼭지각 $\\angle AOC = \\angle BOD$예요. 한 변과 그 양 끝각이 같으니 ASA 합동이에요.",
  },
  {
    q: "원 O 위에 네 점 A, B, C, D가 있고 $\\overline{AB} = \\overline{CD}$예요. 이때 $\\triangle OAB \\equiv \\triangle OCD$예요.",
    ok: "SSS 합동",
    why: "OA, OB, OC, OD는 모두 원의 반지름이라 길이가 같고, $\\overline{AB} = \\overline{CD}$예요. 세 변의 길이가 각각 같으니 SSS 합동이에요.",
  },
  {
    q: "원 O 위에 네 점 A, B, C, D가 있고 $\\angle AOB = \\angle COD$예요. 이때 $\\triangle OAB \\equiv \\triangle OCD$예요.",
    ok: "SAS 합동",
    why: "OA, OB, OC, OD는 모두 원의 반지름이라 $\\overline{OA} = \\overline{OC}$, $\\overline{OB} = \\overline{OD}$이고, 그 끼인각 $\\angle AOB = \\angle COD$예요. 두 변과 끼인각이 같으니 SAS 합동이에요.",
  },
  {
    q: "$\\angle XOY$를 똑같이 둘로 나누는 반직선 위에 점 P가 있어요. 반직선 OX 위의 점 A와 반직선 OY 위의 점 B를 $\\overline{OA} = \\overline{OB}$가 되게 잡으면 $\\triangle AOP \\equiv \\triangle BOP$예요.",
    ok: "SAS 합동",
    why: "$\\overline{OA} = \\overline{OB}$, 변 OP는 함께 들어 있고, 그 끼인각 $\\angle AOP$와 $\\angle BOP$가 같아요. 두 변과 끼인각이 같으니 SAS 합동이에요.",
  },
];

const set: PracticeSet = {
  conceptId: "m1-triangle-congruence",
  templates: [
    {
      id: "corresponding-part",
      title: "대응변과 대응각 찾기",
      level: 1,
      make: (r) => {
        const [a, b] = pair(r);
        if (r.bool()) {
          const k = r.int(0, 2);
          const others = [0, 1, 2].filter((i) => i !== k);
          return choice(r, {
            prompt: `$\\triangle ${a.join("")} \\equiv \\triangle ${b.join("")}$일 때, 변 ${side(a, k)}의 대응변은 무엇일까요?`,
            correct: seg(side(b, k)),
            wrong: [seg(side(b, others[0])), seg(side(b, others[1])), "알 수 없어요"],
            hints: ["합동 기호 양쪽에 쓴 꼭짓점의 순서가 대응하는 순서예요.", `대응점은 ${match(a, b)}예요.`],
            explain: `꼭짓점을 쓴 순서대로 ${match(a, b)}가 대응해요. 그래서 변 ${side(a, k)}의 대응변은 변 ${side(b, k)}예요.`,
          });
        }
        const k = r.int(0, 2);
        const others = [0, 1, 2].filter((i) => i !== k);
        return choice(r, {
          prompt: `$\\triangle ${a.join("")} \\equiv \\triangle ${b.join("")}$일 때, ${ang(a[k])}의 대응각은 무엇일까요?`,
          correct: ang(b[k]),
          wrong: [ang(b[others[0]]), ang(b[others[1]]), "알 수 없어요"],
          hints: ["합동 기호 양쪽에 쓴 꼭짓점의 순서가 대응하는 순서예요.", `대응점은 ${match(a, b)}예요.`],
          explain: `꼭짓점을 쓴 순서대로 ${match(a, b)}가 대응해요. 그래서 ${ang(a[k])}의 대응각은 ${ang(b[k])}예요.`,
        });
      },
    },
    {
      id: "corresponding-length",
      title: "대응변의 길이",
      level: 1,
      make: (r) => {
        const [a, b] = pair(r);
        const ls = r.sample([4, 5, 6, 7, 8, 9, 10, 11, 12, 13], 3);
        need(2 * Math.max(...ls) < ls[0] + ls[1] + ls[2]);
        const k = r.int(0, 2);
        return numeric({
          prompt: `$\\triangle ${a.join("")} \\equiv \\triangle ${b.join("")}$이고 ${[0, 1, 2].map((i) => `$\\overline{${side(a, i)}} = ${ls[i]}\\text{ cm}$`).join(", ")}예요. 변 ${side(b, k)}의 길이는 몇 cm일까요?`,
          answer: ls[k],
          unit: "cm",
          hints: [`대응점은 ${match(a, b)}예요.`, `변 ${side(b, k)}의 대응변을 찾아요. 합동인 도형의 대응변은 길이가 같아요.`],
          explain: `${match(a, b)}가 대응하니 변 ${side(b, k)}의 대응변은 변 ${side(a, k)}예요. 대응변의 길이는 같으므로 ${ls[k]} cm예요.`,
        });
      },
    },
    {
      id: "included-angle",
      title: "끼인각과 양 끝각",
      level: 1,
      make: (r) => {
        const t = r.pick(PAIRS)[r.int(0, 1)];
        const k = r.int(0, 2);
        const [p, q, s] = [t[k], t[(k + 1) % 3], t[(k + 2) % 3]];
        if (r.bool()) {
          return choice(r, {
            prompt: `${tri(t)}에서 변 ${p}${q}와 변 ${q}${s}의 **끼인각**은 무엇일까요?`,
            correct: ang(q),
            wrong: [ang(p), ang(s), "끼인각이 없어요"],
            hints: ["끼인각은 두 변이 만나는 꼭짓점에 있는 각이에요.", "두 변의 이름에 함께 들어 있는 꼭짓점을 찾아요."],
            explain: `변 ${p}${q}와 변 ${q}${s}는 꼭짓점 ${q}에서 만나요. 그래서 두 변의 끼인각은 ${ang(q)}예요.`,
          });
        }
        return choice(r, {
          prompt: `${tri(t)}에서 변 ${p}${q}의 **양 끝각**은 무엇일까요?`,
          correct: `${ang(p)}와 ${ang(q)}`,
          wrong: [`${ang(q)}와 ${ang(s)}`, `${ang(p)}와 ${ang(s)}`, `${ang(s)} 하나`],
          hints: ["양 끝각은 변의 두 끝점에 있는 각이에요.", `변 ${p}${q}의 끝점은 어느 꼭짓점일까요?`],
          explain: `변 ${p}${q}의 두 끝점은 ${p}와 ${q}예요. 그래서 양 끝각은 ${ang(p)}와 ${ang(q)}예요. ${ang(s)}는 이 변과 마주 보는 각(대각)이에요.`,
        });
      },
    },
    {
      id: "angle-via-congruence",
      title: "합동으로 각의 크기 구하기",
      level: 2,
      make: (r) => {
        const [a, b] = pair(r);
        const x = r.int(30, 85);
        const y = r.int(30, 85);
        const z = 180 - x - y;
        need(z >= 25 && x !== y && y !== z && x !== z);
        const [i, j, k] = r.shuffle([0, 1, 2]);
        return numeric({
          prompt: `$\\triangle ${a.join("")} \\equiv \\triangle ${b.join("")}$이고 $\\angle ${a[i]} = ${x}°$, $\\angle ${b[j]} = ${y}°$예요. $\\angle ${b[k]}$의 크기는 몇 도일까요?`,
          answer: z,
          unit: "°",
          hints: [`대응점은 ${match(a, b)}예요. $\\angle ${b[j]}$의 대응각을 찾아요.`, "한 삼각형의 세 내각의 합은 180°예요."],
          explain: `대응각의 크기는 같으니 $\\angle ${a[j]} = \\angle ${b[j]} = ${y}°$예요. 그래서 $\\angle ${a[k]} = 180° - (${x}° + ${y}°) = ${z}°$이고, 그 대응각인 $\\angle ${b[k]}$도 ${z}°예요.`,
        });
      },
    },
    {
      id: "which-condition",
      title: "어떤 합동 조건일까?",
      level: 2,
      make: (r) => {
        const [a, b] = r.pick(PAIRS);
        const eqS = (k: number) => `$\\overline{${side(a, k)}} = \\overline{${side(b, k)}}$`;
        const eqA = (v: number) => `$\\angle ${a[v]} = \\angle ${b[v]}$`;
        const kind = r.pick(["SSS", "SAS", "SAS", "ASA", "ASA", "SSA", "SSA", "SSA", "AAA"] as const);
        const v = r.int(0, 2); // 기준 꼭짓점
        const [v1, v2] = [(v + 1) % 3, (v + 2) % 3];
        // 꼭짓점 v에서 만나는 두 변: SIDES에서 v를 포함하는 것
        const at = (u: number) => [0, 1, 2].filter((k) => SIDES[k].includes(u));
        const oppo = (u: number) => [0, 1, 2].find((k) => !SIDES[k].includes(u)) as number;
        let conds: string[];
        let correct: string;
        let why: string;
        if (kind === "SSS") {
          conds = [eqS(0), eqS(1), eqS(2)];
          correct = "SSS 합동이에요";
          why = "대응하는 세 변의 길이가 각각 같으니 SSS 합동이에요.";
        } else if (kind === "SAS") {
          const [s1, s2] = at(v);
          conds = [eqS(s1), eqS(s2), eqA(v)];
          correct = "SAS 합동이에요";
          why = `변 ${side(a, s1)}와 변 ${side(a, s2)}는 꼭짓점 ${a[v]}에서 만나니 ${ang(a[v])}가 끼인각이에요. 두 변과 그 끼인각이 같으니 SAS 합동이에요.`;
        } else if (kind === "ASA") {
          const s = oppo(v);
          conds = [eqS(s), eqA(v1), eqA(v2)];
          correct = "ASA 합동이에요";
          why = `${ang(a[v1])}와 ${ang(a[v2])}는 변 ${side(a, s)}의 양 끝각이에요. 한 변과 그 양 끝각이 같으니 ASA 합동이에요.`;
        } else if (kind === "SSA") {
          const [s1, s2] = at(v);
          const u = r.pick([v1, v2]);
          conds = [eqS(s1), eqS(s2), eqA(u)];
          correct = "합동이라고 할 수 없어요";
          why = `변 ${side(a, s1)}와 변 ${side(a, s2)}의 끼인각은 ${ang(a[v])}인데, 주어진 각은 ${ang(a[u])}예요. 끼인각이 아닌 각이 같을 때는 모양이 다른 삼각형이 생길 수 있어서 합동이라고 할 수 없어요.`;
        } else {
          conds = [eqA(0), eqA(1), eqA(2)];
          correct = "합동이라고 할 수 없어요";
          why = "세 각의 크기가 같으면 모양은 같지만 크기가 다를 수 있어요. 변의 길이가 하나도 주어지지 않아서 합동이라고 할 수 없어요.";
        }
        return pickOne({
          prompt: `${tri(a)}와 ${tri(b)}에서 ${r.shuffle(conds).join(", ")}일 때, 두 삼각형에 대해 옳은 것은 무엇일까요?`,
          choices: ["SSS 합동이에요", "SAS 합동이에요", "ASA 합동이에요", "합동이라고 할 수 없어요"],
          correct,
          hints: ["같은 것이 변 몇 개, 각 몇 개인지 먼저 세어요.", "각이 있으면 그 각이 두 변의 끼인각인지, 한 변의 양 끝각인지 확인해요."],
          explain: why,
        });
      },
    },
    {
      id: "add-condition",
      title: "조건 하나 더하기",
      level: 2,
      make: (r) => {
        const [a, b] = r.pick(PAIRS);
        const eqS = (k: number) => `$\\overline{${side(a, k)}} = \\overline{${side(b, k)}}$`;
        const eqA = (v: number) => `$\\angle ${a[v]} = \\angle ${b[v]}$`;
        const v = r.int(0, 2);
        const [s1, s2] = [0, 1, 2].filter((k) => SIDES[k].includes(v));
        const s3 = [0, 1, 2].find((k) => !SIDES[k].includes(v)) as number;
        const [v1, v2] = [(v + 1) % 3, (v + 2) % 3];
        const byAngle = r.bool();
        return choice(r, {
          prompt: `${tri(a)}와 ${tri(b)}에서 ${eqS(s1)}, ${eqS(s2)}예요. 조건을 하나 더해 두 삼각형이 합동이 되게 하려면 다음 중 어떤 조건이 필요할까요?`,
          correct: byAngle ? eqA(v) : eqS(s3),
          wrong: [eqA(v1), eqA(v2), "더 필요한 조건이 없어요"],
          hints: ["두 변의 길이가 같을 때 쓸 수 있는 합동 조건은 SSS와 SAS예요.", "SAS에서 각은 꼭 두 변 사이에 끼인각이어야 해요."],
          explain: byAngle
            ? `변 ${side(a, s1)}와 변 ${side(a, s2)}의 끼인각은 ${ang(a[v])}예요. ${eqA(v)}라는 조건을 더하면 두 변과 그 끼인각이 같아 SAS 합동이에요. 끼인각이 아닌 각이 같을 때는 합동이라고 할 수 없어요.`
            : `나머지 한 변까지 같아서 ${eqS(s3)}라는 조건을 더하면 세 변의 길이가 각각 같아 SSS 합동이에요. ${ang(a[v1])}와 ${ang(a[v2])}는 두 변의 끼인각이 아니라서 같아도 합동이라고 할 수 없어요.`,
        });
      },
    },
    {
      id: "third-angle-asa",
      title: "한 변과 두 각이 같을 때",
      level: 2,
      make: (r) => {
        const [a, b] = r.pick(PAIRS);
        const m = r.int(0, 2); // 크기가 주어지지 않은 꼭짓점
        const [g1, g2] = [(m + 1) % 3, (m + 2) % 3];
        const s = r.pick([0, 1, 2].filter((k) => SIDES[k].includes(m)));
        const x = r.int(35, 85);
        const y = r.int(30, 80);
        const z = 180 - x - y;
        need(z >= 25 && x !== y && z !== x && z !== y);
        return numeric({
          prompt: `${tri(a)}와 ${tri(b)}에서 $\\overline{${side(a, s)}} = \\overline{${side(b, s)}}$, $\\angle ${a[g1]} = \\angle ${b[g1]} = ${x}°$, $\\angle ${a[g2]} = \\angle ${b[g2]} = ${y}°$예요. ASA 합동임을 보이는 데 필요한 $\\angle ${b[m]}$의 크기는 몇 도일까요?`,
          answer: z,
          unit: "°",
          hints: ["삼각형의 세 내각의 합은 180°예요.", "두 각을 알면 나머지 한 각은 저절로 정해져요."],
          explain: `$\\angle ${b[m]} = 180° - (${x}° + ${y}°) = ${z}°$이고, 같은 계산으로 $\\angle ${a[m]}$도 ${z}°예요. 그러면 변 ${side(a, s)}와 그 양 끝각이 각각 같아져서 ASA 합동이에요.`,
        });
      },
    },
    {
      id: "famous-situations",
      title: "도형 속에서 합동 조건 찾기",
      level: 3,
      make: (r) => {
        const c = r.pick(CASES);
        return pickOne({
          prompt: `${c.q} 어떤 합동 조건으로 알 수 있을까요?`,
          choices: ["SSS 합동", "SAS 합동", "ASA 합동"],
          correct: c.ok,
          hints: ["두 삼각형에서 길이가 같은 변과 크기가 같은 각을 하나씩 찾아 적어 보세요.", "함께 들어 있는 변, 맞꼭지각, 평행선의 엇각을 놓치지 마세요."],
          explain: c.why,
        });
      },
    },
    {
      id: "bisecting-segments",
      title: "서로를 이등분하는 두 선분",
      level: 3,
      make: (r) => {
        const intro = "두 선분 AB와 CD가 서로의 중점 O에서 만나요.";
        const base = "$\\overline{OA} = \\overline{OB}$, $\\overline{OC} = \\overline{OD}$이고 맞꼭지각 $\\angle AOC = \\angle BOD$이니 $\\triangle AOC \\equiv \\triangle BOD$(SAS 합동)예요.";
        const v = r.pick(["ODB", "BOD", "perimeter"] as const);
        if (v === "perimeter") {
          const [p, q, s] = r.sample([3, 4, 5, 6, 7, 8, 9, 10, 11], 3);
          need(2 * Math.max(p, q, s) < p + q + s);
          return numeric({
            prompt: `${intro} $\\overline{OA} = ${p}\\text{ cm}$, $\\overline{OC} = ${q}\\text{ cm}$, $\\overline{AC} = ${s}\\text{ cm}$일 때, $\\triangle BOD$의 세 변의 길이의 합은 몇 cm일까요?`,
            answer: p + q + s,
            unit: "cm",
            hints: ["$\\triangle AOC$와 $\\triangle BOD$가 합동인지 먼저 살펴요.", "합동인 두 삼각형은 대응변의 길이가 같아요."],
            explain: `${base} 대응변의 길이가 같으니 $\\triangle BOD$의 세 변도 ${p} cm, ${q} cm, ${s} cm이고, 합은 $${p} + ${q} + ${s} = ${p + q + s}$(cm)예요.`,
          });
        }
        const x = r.int(30, 80);
        const y = r.int(30, 80);
        const z = 180 - x - y;
        need(z >= 25 && x !== y && z !== x && z !== y);
        if (v === "ODB") {
          return numeric({
            prompt: `${intro} $\\angle OAC = ${x}°$, $\\angle AOC = ${y}°$일 때, $\\angle ODB$의 크기는 몇 도일까요?`,
            answer: z,
            unit: "°",
            hints: ["$\\triangle AOC$와 $\\triangle BOD$가 합동인지 먼저 살펴요.", "$\\angle ODB$의 대응각은 $\\angle OCA$예요."],
            explain: `${base} $\\angle OCA = 180° - (${x}° + ${y}°) = ${z}°$이고, $\\angle ODB$는 그 대응각이라 ${z}°예요.`,
          });
        }
        return numeric({
          prompt: `${intro} $\\angle OAC = ${x}°$, $\\angle ODB = ${y}°$일 때, $\\angle BOD$의 크기는 몇 도일까요?`,
          answer: z,
          unit: "°",
          hints: ["$\\triangle AOC$와 $\\triangle BOD$가 합동인지 먼저 살펴요.", "$\\angle OAC$의 대응각은 $\\angle OBD$예요."],
          explain: `${base} 대응각이라 $\\angle OBD = \\angle OAC = ${x}°$예요. $\\triangle BOD$에서 $\\angle BOD = 180° - (${x}° + ${y}°) = ${z}°$예요.`,
        });
      },
    },
  ],
};
export default set;
