import type { PracticeSet } from "@/content/types";
import { need, numeric, pickOne } from "@/lib/practice";

const seg = (s: string) => `\\overline{${s}}`;
const cm = (n: number) => `${n}\\text{ cm}`;
const WHICH = ["외심", "내심", "외심과 내심 모두", "외심도 내심도 아니에요"];
/** [설명, 정답, 풀이] */
const FACTS: [string, string, string][] = [
  ["세 변의 수직이등분선이 만나는 점", WHICH[0], "삼각형의 세 변의 수직이등분선은 한 점에서 만나고, 그 점이 외심이에요."],
  ["세 내각의 이등분선이 만나는 점", WHICH[1], "삼각형의 세 내각의 이등분선은 한 점에서 만나고, 그 점이 내심이에요."],
  ["세 꼭짓점까지의 거리가 모두 같은 점", WHICH[0], "외심은 변의 수직이등분선 위에 있어서 세 꼭짓점까지의 거리가 같아요. 내심은 세 '변'까지의 거리가 같은 점이에요."],
  ["세 변까지의 거리가 모두 같은 점", WHICH[1], "내심은 각의 이등분선 위에 있어서 세 변까지의 거리가 같아요. 외심은 세 '꼭짓점'까지의 거리가 같은 점이에요."],
  ["외접원의 중심", WHICH[0], "외심을 중심으로 세 꼭짓점을 모두 지나는 원이 외접원이에요."],
  ["내접원의 중심", WHICH[1], "내심을 중심으로 세 변에 모두 접하는 원이 내접원이에요."],
  ["세 꼭짓점을 모두 지나는 원의 중심", WHICH[0], "세 꼭짓점을 모두 지나는 원은 외접원이고, 그 중심이 외심이에요."],
  ["세 변에 모두 접하는 원의 중심", WHICH[1], "세 변에 모두 접하는 원은 내접원이고, 그 중심이 내심이에요."],
  ["어떤 삼각형에서나 삼각형의 안쪽에 있는 점", WHICH[1], "내심은 어떤 삼각형에서나 안쪽에 있어요. 외심은 직각삼각형에서는 빗변 위에, 둔각삼각형에서는 바깥쪽에 있어요."],
  ["직각삼각형에서 빗변의 중점과 같은 점", WHICH[0], "직각삼각형의 외심은 빗변의 중점이에요. 내심은 언제나 삼각형의 안쪽에 있어요."],
  ["둔각삼각형에서 삼각형의 바깥쪽에 있는 점", WHICH[0], "둔각삼각형의 외심은 삼각형의 바깥쪽에 있어요. 내심은 언제나 삼각형의 안쪽에 있어요."],
  ["예각삼각형에서 삼각형의 안쪽에 있는 점", WHICH[2], "예각삼각형의 외심은 삼각형의 안쪽에 있어요. 내심은 어떤 삼각형에서나 안쪽에 있으니, 둘 다 해당해요."],
  ["두 변의 수직이등분선이 만나는 점", WHICH[0], "세 변의 수직이등분선은 한 점(외심)에서 만나니, 두 개만 그어도 만나는 점은 외심이에요."],
  ["두 내각의 이등분선이 만나는 점", WHICH[1], "세 내각의 이등분선은 한 점(내심)에서 만나니, 두 개만 그어도 만나는 점은 내심이에요."],
];
/** 직각삼각형의 세 변(직각을 낀 두 변, 빗변) */
const SIDES: [number, number, number][] = [
  [3, 4, 5], [6, 8, 10], [9, 12, 15], [12, 16, 20], [15, 20, 25], [18, 24, 30],
  [5, 12, 13], [10, 24, 26], [15, 36, 39], [8, 15, 17], [16, 30, 34], [7, 24, 25], [20, 21, 29], [9, 40, 41], [12, 35, 37],
];

const set: PracticeSet = {
  conceptId: "m2-circumcenter-incenter",
  templates: [
    {
      id: "circum-equal",
      title: "외심에서 꼭짓점까지의 거리",
      level: 1,
      make: (r) => {
        const n = r.int(3, 15);
        const kind = r.pick(["two", "sum", "diameter"] as const);
        const why = "외심에서 세 꼭짓점까지의 거리는 모두 같아요.";
        if (kind === "two") {
          return numeric({
            prompt: `점 O가 $\\triangle ABC$의 외심이고 $${seg("OA")} = ${cm(n)}$예요. $${seg("OB")} + ${seg("OC")}$는 몇 cm일까요?`,
            answer: 2 * n,
            unit: "cm",
            hints: ["외심은 세 꼭짓점에서 같은 거리에 있는 점이에요."],
            explain: `${why} $${seg("OB")} = ${seg("OC")} = ${cm(n)}$이므로 합은 ${2 * n} cm예요.`,
          });
        }
        if (kind === "sum") {
          return numeric({
            prompt: `점 O가 $\\triangle ABC$의 외심이고 $${seg("OA")} + ${seg("OB")} + ${seg("OC")} = ${cm(3 * n)}$예요. $\\triangle ABC$의 외접원의 반지름의 길이는 몇 cm일까요?`,
            answer: n,
            unit: "cm",
            hints: ["외심에서 세 꼭짓점까지의 거리는 모두 같고, 그 거리가 외접원의 반지름의 길이예요."],
            explain: `${why} 그 거리가 외접원의 반지름의 길이이므로 $${3 * n} \\div 3 = ${n}\\text{ (cm)}$예요.`,
          });
        }
        return numeric({
          prompt: `점 O가 $\\triangle ABC$의 외심이고 $${seg("OB")} = ${cm(n)}$예요. $\\triangle ABC$의 외접원의 지름의 길이는 몇 cm일까요?`,
          answer: 2 * n,
          unit: "cm",
          hints: ["외심에서 꼭짓점까지의 거리가 외접원의 반지름의 길이예요."],
          explain: `${why} 그 거리 ${n} cm가 외접원의 반지름의 길이이므로 지름은 $${n} \\times 2 = ${2 * n}\\text{ (cm)}$예요.`,
        });
      },
    },
    {
      id: "right-circumradius",
      title: "직각삼각형의 외접원",
      level: 1,
      make: (r) => {
        const n = r.int(3, 20);
        if (r.bool()) {
          return numeric({
            prompt: `빗변의 길이가 ${2 * n} cm인 직각삼각형의 외접원의 반지름의 길이는 몇 cm일까요?`,
            answer: n,
            unit: "cm",
            hints: ["직각삼각형의 외심은 어디에 있을까요?"],
            explain: `직각삼각형의 외심은 빗변의 중점이에요. 반지름은 빗변의 길이의 절반인 $${2 * n} \\div 2 = ${n}\\text{ (cm)}$예요.`,
          });
        }
        return numeric({
          prompt: `외접원의 반지름의 길이가 ${n} cm인 직각삼각형의 빗변의 길이는 몇 cm일까요?`,
          answer: 2 * n,
          unit: "cm",
          hints: ["직각삼각형의 외심은 어디에 있을까요?"],
          explain: `직각삼각형의 외심은 빗변의 중점이에요. 빗변은 외접원의 지름이 되므로 $${n} \\times 2 = ${2 * n}\\text{ (cm)}$예요.`,
        });
      },
    },
    {
      id: "which-center",
      title: "외심일까, 내심일까",
      level: 1,
      make: (r) => {
        const [text, correct, why] = r.pick(FACTS);
        return pickOne({
          prompt: `삼각형에서 '${text}'은 외심과 내심 가운데 무엇에 대한 설명일까요?`,
          choices: WHICH,
          correct,
          hints: ["외심은 변의 수직이등분선과 꼭짓점, 내심은 각의 이등분선과 변을 떠올려요."],
          explain: why,
        });
      },
    },
    {
      id: "circum-angle",
      title: "외심과 각",
      level: 2,
      make: (r) => {
        const a = r.int(32, 86);
        const [v, p, q] = r.pick([["A", "B", "C"], ["B", "A", "C"], ["C", "A", "B"]]);
        const why = `외심 O가 삼각형의 안쪽에 있을 때 $\\angle ${p}O${q} = 2\\angle ${v}$예요.`;
        if (r.bool()) {
          return numeric({
            prompt: `점 O가 예각삼각형 ABC의 외심이고 $\\angle ${v} = ${a}°$예요. $\\angle ${p}O${q}$는 몇 도일까요?`,
            answer: 2 * a,
            unit: "°",
            hints: [`$${seg("OA")} = ${seg("OB")} = ${seg("OC")}$이니 이등변삼각형이 세 개 생겨요.`, `$\\angle ${p}O${q}$와 $\\angle ${v}$ 사이의 관계를 떠올려요.`],
            explain: `${why} 그래서 $\\angle ${p}O${q} = 2 \\times ${a}° = ${2 * a}°$예요.`,
          });
        }
        return numeric({
          prompt: `점 O가 예각삼각형 ABC의 외심이고 $\\angle ${p}O${q} = ${2 * a}°$예요. $\\angle ${v}$는 몇 도일까요?`,
          answer: a,
          unit: "°",
          hints: [`$\\angle ${p}O${q}$와 $\\angle ${v}$ 사이의 관계를 떠올려요.`],
          explain: `${why} 그래서 $\\angle ${v} = ${2 * a}° \\div 2 = ${a}°$예요.`,
        });
      },
    },
    {
      id: "circum-sum90",
      title: "외심이 만드는 세 각",
      level: 2,
      make: (r) => {
        const x = r.int(10, 60);
        const y = r.int(10, 60);
        const z = 90 - x - y;
        need(z >= 10 && new Set([x, y, z]).size === 3);
        const all: [string, number][] = [["OAB", x], ["OBC", y], ["OCA", z]];
        const [g1, g2, ask] = r.shuffle(all);
        return numeric({
          prompt: `점 O가 예각삼각형 ABC의 외심이에요. $\\angle ${g1[0]} = ${g1[1]}°$, $\\angle ${g2[0]} = ${g2[1]}°$일 때 $\\angle ${ask[0]}$는 몇 도일까요?`,
          answer: ask[1],
          unit: "°",
          hints: ["삼각형 OAB, OBC, OCA는 모두 이등변삼각형이에요. 밑각끼리 크기가 같아요.", "세 이등변삼각형의 밑각을 하나씩 더하면 몇 도일까요?"],
          explain: `$\\angle OAB = \\angle OBA$, $\\angle OBC = \\angle OCB$, $\\angle OCA = \\angle OAC$이고 여섯 각의 합이 180°이니, $\\angle OAB + \\angle OBC + \\angle OCA = 90°$예요. 그래서 $\\angle ${ask[0]} = 90° - ${g1[1]}° - ${g2[1]}° = ${ask[1]}°$예요.`,
        });
      },
    },
    {
      id: "incenter-angle",
      title: "내심과 각",
      level: 2,
      make: (r) => {
        const a = r.int(15, 65) * 2;
        const bic = 90 + a / 2;
        const why = "내심 I에 대하여 $\\angle BIC = 90° + \\frac{1}{2}\\angle A$예요.";
        if (r.bool()) {
          return numeric({
            prompt: `점 I가 $\\triangle ABC$의 내심이고 $\\angle A = ${a}°$예요. $\\angle BIC$는 몇 도일까요?`,
            answer: bic,
            unit: "°",
            hints: ["내심은 세 내각의 이등분선이 만나는 점이에요.", "$\\angle IBC + \\angle ICB$는 $\\angle B + \\angle C$의 절반이에요."],
            explain: `${why} 그래서 $\\angle BIC = 90° + ${a / 2}° = ${bic}°$예요. 다르게 풀면 $\\angle B + \\angle C = ${180 - a}°$이므로 $\\angle IBC + \\angle ICB = ${(180 - a) / 2}°$이고, $\\angle BIC = 180° - ${(180 - a) / 2}° = ${bic}°$예요.`,
          });
        }
        return numeric({
          prompt: `점 I가 $\\triangle ABC$의 내심이고 $\\angle BIC = ${bic}°$예요. $\\angle A$는 몇 도일까요?`,
          answer: a,
          unit: "°",
          hints: ["$\\angle BIC = 90° + \\frac{1}{2}\\angle A$를 써요.", "삼각형 IBC에서 $\\angle IBC + \\angle ICB$를 먼저 구해도 돼요."],
          explain: `${why} $90° + \\frac{1}{2}\\angle A = ${bic}°$에서 $\\frac{1}{2}\\angle A = ${a / 2}°$, $\\angle A = ${a}°$예요.`,
        });
      },
    },
    {
      id: "incenter-halves",
      title: "내심이 나눈 각",
      level: 2,
      make: (r) => {
        const p = r.int(10, 55);
        const q = r.int(10, 55);
        const s = 90 - p - q;
        need(s >= 10 && new Set([p, q, s]).size === 3);
        const all: [string, number][] = [["IAB", p], ["IBC", q], ["ICA", s]];
        const [g1, g2, ask] = r.shuffle(all);
        return numeric({
          prompt: `점 I가 $\\triangle ABC$의 내심이에요. $\\angle ${g1[0]} = ${g1[1]}°$, $\\angle ${g2[0]} = ${g2[1]}°$일 때 $\\angle ${ask[0]}$는 몇 도일까요?`,
          answer: ask[1],
          unit: "°",
          hints: ["내심은 세 내각의 이등분선 위에 있어요. 주어진 각은 각각 $\\angle A$, $\\angle B$, $\\angle C$의 절반이에요.", "세 내각의 크기의 합이 180°이니, 그 절반끼리의 합은 90°예요."],
          explain: `$\\angle IAB = \\frac{1}{2}\\angle A$, $\\angle IBC = \\frac{1}{2}\\angle B$, $\\angle ICA = \\frac{1}{2}\\angle C$이고 $\\angle A + \\angle B + \\angle C = 180°$이니 $\\angle IAB + \\angle IBC + \\angle ICA = 90°$예요. 그래서 $\\angle ${ask[0]} = 90° - ${g1[1]}° - ${g2[1]}° = ${ask[1]}°$예요.`,
        });
      },
    },
    {
      id: "inradius-area",
      title: "내접원의 반지름과 넓이",
      level: 2,
      make: (r) => {
        const per = r.int(6, 30) * 2;
        const rad = r.int(1, 5);
        need(rad * 11 <= per);
        const area = (rad * per) / 2;
        if (r.bool()) {
          return numeric({
            prompt: `세 변의 길이의 합이 ${per} cm이고 내접원의 반지름의 길이가 ${rad} cm인 삼각형의 넓이는 몇 $\\text{cm}^2$일까요?`,
            answer: area,
            unit: "cm²",
            hints: ["내심과 세 꼭짓점을 이으면 삼각형이 셋으로 나뉘어요. 세 삼각형의 높이는 모두 내접원의 반지름이에요."],
            explain: `삼각형의 넓이는 $\\frac{1}{2} \\times (\\text{내접원의 반지름}) \\times (\\text{세 변의 길이의 합})$이에요. $\\frac{1}{2} \\times ${rad} \\times ${per} = ${area}\\ (\\text{cm}^2)$예요.`,
          });
        }
        return numeric({
          prompt: `세 변의 길이의 합이 ${per} cm이고 넓이가 $${area}\\text{ cm}^2$인 삼각형의 내접원의 반지름의 길이는 몇 cm일까요?`,
          answer: rad,
          unit: "cm",
          hints: ["삼각형의 넓이는 $\\frac{1}{2} \\times (\\text{내접원의 반지름}) \\times (\\text{세 변의 길이의 합})$이에요."],
          explain: `내접원의 반지름의 길이를 $r$ cm라고 하면 $\\frac{1}{2} \\times r \\times ${per} = ${area}$에서 $${per / 2}r = ${area}$이므로 반지름의 길이는 ${rad} cm예요.`,
        });
      },
    },
    {
      id: "right-inradius",
      title: "직각삼각형의 내접원의 반지름",
      level: 3,
      make: (r) => {
        const [a, b, c] = r.pick(SIDES);
        const shown = r.shuffle([a, b, c]);
        const area = (a * b) / 2;
        const per = a + b + c;
        const rad = (2 * area) / per;
        return numeric({
          prompt: `세 변의 길이가 ${shown[0]} cm, ${shown[1]} cm, ${shown[2]} cm인 직각삼각형이 있어요. 이 삼각형의 내접원의 반지름의 길이는 몇 cm일까요?`,
          answer: rad,
          unit: "cm",
          hints: ["빗변은 가장 긴 변이에요. 나머지 두 변이 직각을 끼고 있으니 넓이를 구할 수 있어요.", "넓이 $= \\frac{1}{2} \\times (\\text{내접원의 반지름}) \\times (\\text{세 변의 길이의 합})$을 써요."],
          explain: `빗변이 가장 긴 ${c} cm이니 직각을 낀 두 변은 ${a} cm, ${b} cm이고 넓이는 $\\frac{1}{2} \\times ${a} \\times ${b} = ${area}\\ (\\text{cm}^2)$예요. 내접원의 반지름의 길이를 $r$ cm라고 하면 $\\frac{1}{2} \\times r \\times (${a} + ${b} + ${c}) = ${area}$에서 $${per / 2}r = ${area}$이므로 반지름의 길이는 ${rad} cm예요.`,
        });
      },
    },
    {
      id: "right-circum-angle",
      title: "직각삼각형의 외심과 각",
      level: 3,
      make: (r) => {
        const t = r.int(15, 75);
        need(t !== 45 && t !== 30 && t !== 60);
        const base = `$\\angle C = 90°$인 직각삼각형 ABC의 외심을 O라고 해요. $\\angle A = ${t}°$일 때`;
        const why = `직각삼각형의 외심 O는 빗변 AB의 중점이고 $${seg("OA")} = ${seg("OB")} = ${seg("OC")}$예요.`;
        if (r.bool()) {
          return numeric({
            prompt: `${base} $\\angle BOC$는 몇 도일까요?`,
            answer: 2 * t,
            unit: "°",
            hints: ["직각삼각형의 외심은 빗변의 중점이에요.", "삼각형 OCA는 이등변삼각형이에요. $\\angle BOC$는 이 삼각형의 외각이에요."],
            explain: `${why} 삼각형 OCA는 이등변삼각형이니 $\\angle OCA = \\angle A = ${t}°$예요. $\\angle BOC$는 삼각형 OCA의 외각이므로 $${t}° + ${t}° = ${2 * t}°$예요.`,
          });
        }
        return numeric({
          prompt: `${base} $\\angle AOC$는 몇 도일까요?`,
          answer: 180 - 2 * t,
          unit: "°",
          hints: ["직각삼각형의 외심은 빗변의 중점이에요.", "삼각형 OCA는 $\\overline{OA} = \\overline{OC}$인 이등변삼각형이에요."],
          explain: `${why} 삼각형 OCA는 이등변삼각형이니 $\\angle OCA = \\angle A = ${t}°$예요. 그래서 $\\angle AOC = 180° - ${t}° \\times 2 = ${180 - 2 * t}°$예요.`,
        });
      },
    },
  ],
};
export default set;
