import type { PracticeSet } from "@/content/types";
import { choice, need, numeric, pickOne } from "@/lib/practice";

const seg = (s: string) => `\\overline{${s}}`;
const cm = (n: number) => `${n}\\text{ cm}`;
const TRIPLES = [["A", "B", "C"], ["D", "E", "F"], ["X", "Y", "Z"]] as const;
/** 직각삼각형의 세 변으로 쓸 수 있는 길이(직각을 낀 두 변, 빗변) */
const SIDES: [number, number, number][] = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [7, 24, 25], [12, 16, 20], [10, 24, 26], [15, 20, 25], [20, 21, 29]];
const KINDS = ["RHA 합동", "RHS 합동", "SAS 합동", "ASA 합동", "합동이라고 할 수 없어요"];

const set: PracticeSet = {
  conceptId: "m2-right-triangle-congruence",
  templates: [
    {
      id: "other-acute",
      title: "직각삼각형의 두 예각",
      level: 1,
      make: (r) => {
        const t = r.int(8, 82);
        need(t !== 45);
        return numeric({
          prompt: `직각삼각형의 한 예각의 크기가 ${t}°예요. 다른 예각은 몇 도일까요?`,
          answer: 90 - t,
          unit: "°",
          hints: ["세 내각의 크기의 합은 180°이고, 그 가운데 하나가 90°예요."],
          explain: `두 예각의 크기의 합은 $180° - 90° = 90°$이므로 다른 예각은 $90° - ${t}° = ${90 - t}°$예요.`,
        });
      },
    },
    {
      id: "hypotenuse-name",
      title: "빗변 찾기",
      level: 1,
      make: (r) => {
        const t = r.pick(TRIPLES);
        const i = r.int(0, 2);
        const [right, o1, o2] = [t[i], ...t.filter((_, k) => k !== i)];
        const s = (x: string, y: string) => `$${seg([x, y].sort().join(""))}$`;
        return choice(r, {
          prompt: `$\\angle ${right} = 90°$인 직각삼각형 ${t.join("")}의 빗변은 무엇일까요?`,
          correct: s(o1, o2),
          wrong: [s(right, o1), s(right, o2), "가장 아래에 놓인 변"],
          hints: ["빗변은 직각과 마주 보는 변이에요."],
          explain: `직각 $\\angle ${right}$와 마주 보는 변은 꼭짓점 ${right}를 지나지 않는 ${s(o1, o2)}예요. 빗변은 그림에서 비스듬히 놓였는지가 아니라 직각의 맞은편인지로 정해요.`,
        });
      },
    },
    {
      id: "which-condition",
      title: "어떤 합동 조건일까",
      level: 1,
      make: (r) => {
        const [T1, T2] = [["A", "B", "C"], ["D", "E", "F"]];
        const k = r.int(0, 2);
        const [p, q] = [0, 1, 2].filter((i) => i !== k);
        const S = (i: number, j: number) => {
          const [a, b] = [i, j].sort();
          return `$${seg(T1[a] + T1[b])} = ${seg(T2[a] + T2[b])}$`;
        };
        const A = (i: number) => `$\\angle ${T1[i]} = \\angle ${T2[i]}$`;
        const hyp = `빗변은 $${seg(T1[p] + T1[q])}$와 $${seg(T2[p] + T2[q])}$예요.`;
        const items: [string[], string, string][] = [
          [[S(p, q), A(p)], KINDS[0], `${hyp} 빗변의 길이와 한 예각의 크기가 각각 같으니 RHA 합동이에요.`],
          [[S(p, q), A(q)], KINDS[0], `${hyp} 빗변의 길이와 한 예각의 크기가 각각 같으니 RHA 합동이에요.`],
          [[S(p, q), S(q, k)], KINDS[1], `${hyp} 빗변의 길이와 다른 한 변의 길이가 각각 같으니 RHS 합동이에요.`],
          [[S(p, q), S(p, k)], KINDS[1], `${hyp} 빗변의 길이와 다른 한 변의 길이가 각각 같으니 RHS 합동이에요.`],
          [[S(q, k), S(p, k)], KINDS[2], `${hyp} 주어진 두 변은 빗변이 아니라 직각을 끼고 있는 두 변이에요. 두 변의 길이와 그 끼인각(직각)의 크기가 각각 같으니 SAS 합동이에요.`],
          [[A(p), A(q)], KINDS[4], "세 각의 크기가 각각 같아도 크기가 다른 삼각형이 있을 수 있어요. 변의 길이에 대한 조건이 없으니 합동이라고 할 수 없어요."],
          [[S(q, k), A(q)], KINDS[3], `${hyp} 주어진 변은 빗변이 아니에요. 이 변의 양 끝 각(직각과 $\\angle ${T1[q]}$)의 크기가 각각 같으니 ASA 합동이에요.`],
          [[S(p, k), A(p)], KINDS[3], `${hyp} 주어진 변은 빗변이 아니에요. 이 변의 양 끝 각(직각과 $\\angle ${T1[p]}$)의 크기가 각각 같으니 ASA 합동이에요.`],
        ];
        const [parts, correct, why] = r.pick(items);
        return pickOne({
          prompt: `$\\angle ${T1[k]} = \\angle ${T2[k]} = 90°$인 두 직각삼각형 ABC, DEF에서 ${r.shuffle(parts).join(", ")}일 때, 두 삼각형의 관계를 바르게 말한 것은 무엇일까요?`,
          choices: KINDS,
          correct,
          hints: ["먼저 빗변(직각과 마주 보는 변)이 어느 변인지 찾아요.", "RHA와 RHS는 빗변의 길이가 같다는 조건이 꼭 들어가야 해요."],
          explain: why,
        });
      },
    },
    {
      id: "congruent-angle",
      title: "합동을 써서 각 구하기",
      level: 2,
      make: (r) => {
        const t = r.int(15, 75);
        need(t !== 45);
        const leg = r.pick([["BC", "EF"], ["AC", "DF"]]);
        const [given, ask, mid] = r.pick([["A", "E", "B"], ["B", "D", "A"]]);
        return numeric({
          prompt: `$\\triangle ABC$와 $\\triangle DEF$에서 $\\angle C = \\angle F = 90°$, $${seg("AB")} = ${seg("DE")}$, $${seg(leg[0])} = ${seg(leg[1])}$예요. $\\angle ${given} = ${t}°$일 때 $\\angle ${ask}$는 몇 도일까요?`,
          answer: 90 - t,
          unit: "°",
          hints: ["빗변의 길이와 다른 한 변의 길이가 각각 같아요. 어떤 합동일까요?", `$\\angle ${ask}$의 대응각은 $\\angle ${mid}$예요.`],
          explain: `빗변과 다른 한 변의 길이가 각각 같으니 RHS 합동이고, $\\angle ${ask}$의 대응각은 $\\angle ${mid}$예요. $\\angle ${mid} = 90° - ${t}° = ${90 - t}°$이므로 $\\angle ${ask} = ${90 - t}°$예요.`,
        });
      },
    },
    {
      id: "congruent-length",
      title: "합동을 써서 변의 길이 구하기",
      level: 2,
      make: (r) => {
        const [x, y, h] = r.pick(SIDES);
        const [bc, ac] = r.bool() ? [x, y] : [y, x];
        const ang = r.pick(["A", "B"]);
        const angD = ang === "A" ? "D" : "E";
        const askEF = r.bool();
        return numeric({
          prompt: `$\\angle C = \\angle F = 90°$인 두 직각삼각형 ABC, DEF에서 $${seg("AB")} = ${seg("DE")} = ${cm(h)}$, $\\angle ${ang} = \\angle ${angD}$예요. $${seg("BC")} = ${cm(bc)}$, $${seg("AC")} = ${cm(ac)}$일 때 $${seg(askEF ? "EF" : "DF")}$의 길이는 몇 cm일까요?`,
          answer: askEF ? bc : ac,
          unit: "cm",
          hints: ["빗변의 길이와 한 예각의 크기가 각각 같아요. 어떤 합동일까요?", "꼭짓점 A, B, C에 대응하는 꼭짓점은 차례로 D, E, F예요."],
          explain: `빗변의 길이와 한 예각의 크기가 각각 같으니 $\\triangle ABC \\equiv \\triangle DEF$ (RHA 합동)예요. $${seg(askEF ? "EF" : "DF")}$의 대응변은 $${seg(askEF ? "BC" : "AC")}$이므로 길이는 ${askEF ? bc : ac} cm예요.`,
        });
      },
    },
    {
      id: "leg-shorter",
      title: "빗변은 가장 긴 변",
      level: 2,
      make: (r) => {
        const h = r.int(5, 16);
        const bad = h + r.pick([0, 0, 1, 2]);
        const good = r.sample([h - 1, h - 2, h - 3, h - 4].filter((v) => v >= 1), 3);
        return choice(r, {
          prompt: `빗변의 길이가 ${h} cm인 직각삼각형이 있어요. 이 삼각형의 다른 한 변의 길이가 될 수 **없는** 것은 무엇일까요?`,
          correct: `${bad} cm`,
          wrong: good.map((v) => `${v} cm`),
          hints: ["빗변은 직각삼각형의 세 변 가운데 가장 긴 변이에요."],
          explain: `빗변은 세 변 가운데 가장 길어요. 그래서 다른 변의 길이는 ${h} cm보다 짧아야 해요. ${bad} cm는 ${bad === h ? "빗변과 길이가 같아서" : "빗변보다 길어서"} 될 수 없어요.`,
        });
      },
    },
    {
      id: "bisector-distance",
      title: "각의 이등분선 위의 점",
      level: 2,
      make: (r) => {
        const n = r.int(2, 9);
        const m = r.int(3, 14);
        need(m !== n);
        return numeric({
          prompt: `$\\angle XOY$의 이등분선 위의 점 P에서 두 변 OX, OY에 내린 수선의 발을 각각 A, B라고 해요. $${seg("PA")} = ${cm(n)}$, $${seg("OA")} = ${cm(m)}$일 때 사각형 OAPB의 둘레의 길이는 몇 cm일까요?`,
          answer: 2 * (n + m),
          unit: "cm",
          hints: ["삼각형 POA와 삼각형 POB는 빗변 OP가 공통인 직각삼각형이에요.", "두 삼각형이 합동이면 대응변의 길이가 같아요."],
          explain: `$\\triangle POA$와 $\\triangle POB$에서 $\\angle PAO = \\angle PBO = 90°$, 빗변 $${seg("OP")}$는 공통, $\\angle POA = \\angle POB$이니 RHA 합동이에요. 그래서 $${seg("PB")} = ${seg("PA")} = ${cm(n)}$, $${seg("OB")} = ${seg("OA")} = ${cm(m)}$이고, 둘레는 $2 \\times (${n} + ${m}) = ${2 * (n + m)}\\text{ (cm)}$예요.`,
        });
      },
    },
    {
      id: "converse-bisector",
      title: "두 변에서 같은 거리에 있는 점",
      level: 2,
      make: (r) => {
        const half = r.int(12, 80);
        const full = 2 * half;
        const base = "$\\angle XOY$ 안의 점 P에서 두 변 OX, OY에 내린 수선의 발을 각각 A, B라고 할 때 $\\overline{PA} = \\overline{PB}$예요.";
        const why = "각의 두 변에서 같은 거리에 있는 점은 그 각의 이등분선 위에 있어요. 그래서 반직선 OP는 $\\angle XOY$의 이등분선이에요.";
        if (r.bool()) {
          return numeric({
            prompt: `${base} $\\angle XOY = ${full}°$일 때 $\\angle POA$는 몇 도일까요?`,
            answer: half,
            unit: "°",
            hints: ["두 변까지의 거리가 같은 점은 어떤 선 위에 있을까요?"],
            explain: `${why} $\\angle POA = ${full}° \\div 2 = ${half}°$예요.`,
          });
        }
        return numeric({
          prompt: `${base} $\\angle POB = ${half}°$일 때 $\\angle XOY$는 몇 도일까요?`,
          answer: full,
          unit: "°",
          hints: ["두 변까지의 거리가 같은 점은 어떤 선 위에 있을까요?"],
          explain: `${why} $\\angle XOY = ${half}° \\times 2 = ${full}°$예요.`,
        });
      },
    },
    {
      id: "bisector-area",
      title: "이등분선과 넓이",
      level: 3,
      make: (r) => {
        const h = r.int(8, 30);
        const d = r.int(2, 8);
        need(d * 10 <= h * 3 && (h * d) % 2 === 0);
        const area = (h * d) / 2;
        const base = `$\\angle C = 90°$인 직각삼각형 ABC에서 $\\angle A$의 이등분선이 변 BC와 만나는 점을 D라고 해요.`;
        const why = `D에서 변 AB에 내린 수선의 발을 E라고 해요. D는 $\\angle A$의 이등분선 위에 있으니 두 변 AC, AB까지의 거리가 같아서 $${seg("DE")} = ${seg("DC")}$예요.`;
        if (r.bool()) {
          return numeric({
            prompt: `${base} $${seg("AB")} = ${cm(h)}$, $${seg("CD")} = ${cm(d)}$일 때 $\\triangle ABD$의 넓이는 몇 $\\text{cm}^2$일까요?`,
            answer: area,
            unit: "cm²",
            hints: ["D에서 변 AB에 수선을 내려 봐요. 그 길이가 삼각형 ABD의 높이예요.", "각의 이등분선 위의 점은 그 각의 두 변에서 같은 거리에 있어요."],
            explain: `${why} 높이가 ${d} cm이니 넓이는 $\\frac{1}{2} \\times ${h} \\times ${d} = ${area}\\ (\\text{cm}^2)$예요.`,
          });
        }
        return numeric({
          prompt: `${base} $${seg("AB")} = ${cm(h)}$이고 $\\triangle ABD$의 넓이가 $${area}\\text{ cm}^2$일 때 $${seg("CD")}$의 길이는 몇 cm일까요?`,
          answer: d,
          unit: "cm",
          hints: ["D에서 변 AB에 수선을 내려 봐요. 넓이에서 그 수선의 길이를 구할 수 있어요.", "각의 이등분선 위의 점은 그 각의 두 변에서 같은 거리에 있어요."],
          explain: `${why} $\\frac{1}{2} \\times ${h} \\times ${seg("DE")} = ${area}$에서 $${seg("DE")} = ${cm(d)}$이므로 $${seg("CD")} = ${cm(d)}$예요.`,
        });
      },
    },
    {
      id: "perp-feet",
      title: "직각이등변삼각형과 두 수선",
      level: 3,
      make: (r) => {
        const p = r.int(2, 12);
        const q = r.int(2, 12);
        need(p !== q);
        const base = `$\\angle A = 90°$이고 $${seg("AB")} = ${seg("AC")}$인 직각이등변삼각형 ABC가 있어요. 꼭짓점 A를 지나고 변 BC와 만나지 않는 직선 $l$에 B, C에서 내린 수선의 발을 각각 D, E라고 해요.`;
        const why = `D, A, E는 한 직선 위에 있고 $\\angle BAC = 90°$이므로 $\\angle DAB + \\angle EAC = 90°$예요. $\\triangle ABD$에서 $\\angle DAB + \\angle DBA = 90°$이니 $\\angle DBA = \\angle EAC$예요. 빗변 $${seg("AB")} = ${seg("CA")}$이므로 $\\triangle ABD \\equiv \\triangle CAE$ (RHA 합동)예요.`;
        if (r.bool(0.6)) {
          return numeric({
            prompt: `${base} $${seg("BD")} = ${cm(p)}$, $${seg("CE")} = ${cm(q)}$일 때 $${seg("DE")}$의 길이는 몇 cm일까요?`,
            answer: p + q,
            unit: "cm",
            hints: ["직각삼각형 ABD와 CAE를 비교해요. 빗변의 길이가 같아요.", "$\\angle DBA$와 $\\angle EAC$의 크기가 같은지 따져 봐요."],
            explain: `${why} 그래서 $${seg("AD")} = ${seg("CE")} = ${q}$, $${seg("AE")} = ${seg("BD")} = ${p}$이고 $${seg("DE")} = ${q} + ${p} = ${p + q}\\text{ (cm)}$예요.`,
          });
        }
        return numeric({
          prompt: `${base} $${seg("BD")} = ${cm(p)}$, $${seg("DE")} = ${cm(p + q)}$일 때 $${seg("CE")}$의 길이는 몇 cm일까요?`,
          answer: q,
          unit: "cm",
          hints: ["직각삼각형 ABD와 CAE를 비교해요. 빗변의 길이가 같아요.", "합동이면 $\\overline{AE} = \\overline{BD}$, $\\overline{AD} = \\overline{CE}$예요."],
          explain: `${why} 그래서 $${seg("AE")} = ${seg("BD")} = ${p}$이고 $${seg("AD")} = ${p + q} - ${p} = ${q}$예요. $${seg("CE")} = ${seg("AD")} = ${cm(q)}$예요.`,
        });
      },
    },
  ],
};
export default set;
