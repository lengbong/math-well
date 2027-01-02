import type { PracticeSet } from "@/content/types";
import { choice, josa, need, numeric } from "@/lib/practice";

const POLY = ["삼", "사", "오", "육", "칠", "팔", "구", "십"]; // 3~10각형
const TRIPLES = [
  ["A", "B", "C"],
  ["P", "Q", "R"],
  ["L", "M", "N"],
  ["D", "E", "F"],
  ["X", "Y", "Z"],
];
/** 합이 180의 약수가 되는 서로소인 비 */
const RATIOS: [number, number][] = [
  [1, 2], [1, 3], [1, 4], [2, 3], [1, 5], [1, 8], [2, 7], [4, 5], [1, 9], [3, 7], [1, 11], [5, 7],
  [2, 13], [4, 11], [7, 8], [1, 17], [5, 13], [7, 11], [3, 17], [7, 13],
];
const seg = (s: string) => `\\overline{${s}}`;
const ray = (s: string) => `\\overrightarrow{${s}}`;

const set: PracticeSet = {
  conceptId: "m1-points-lines-angles",
  templates: [
    {
      id: "count-intersections",
      title: "교점과 교선의 개수",
      level: 1,
      make: (r) => {
        const n = r.int(3, 9);
        const prism = r.bool();
        const name = `${POLY[n - 3]}각${prism ? "기둥" : "뿔"}`;
        const v = prism ? 2 * n : n + 1;
        const e = prism ? 3 * n : 2 * n;
        const ask = r.pick(["v", "e", "sum"] as const);
        const how = prism
          ? `꼭짓점은 두 밑면에 ${n}개씩 있어 $${n} \\times 2 = ${v}$개, 모서리는 두 밑면에 ${n}개씩과 옆에 ${n}개가 있어 $${n} \\times 3 = ${e}$개예요.`
          : `꼭짓점은 밑면의 ${n}개와 뿔의 꼭짓점 1개로 $${n} + 1 = ${v}$개, 모서리는 밑면에 ${n}개, 옆에 ${n}개가 있어 $${n} \\times 2 = ${e}$개예요.`;
        const q =
          ask === "v" ? "교점의 개수는 몇 개일까요?" : ask === "e" ? "교선의 개수는 몇 개일까요?" : "교점의 개수와 교선의 개수를 더하면 몇 개일까요?";
        const tail = ask === "v" ? `교점은 ${v}개예요.` : ask === "e" ? `교선은 ${e}개예요.` : `합은 $${v} + ${e} = ${v + e}$개예요.`;
        return numeric({
          prompt: `${name}에서 ${q}`,
          answer: ask === "v" ? v : ask === "e" ? e : v + e,
          unit: "개",
          hints: ["입체도형에서 교점은 꼭짓점, 교선은 모서리예요.", `${name}의 꼭짓점과 모서리를 밑면과 옆으로 나누어 세어 보세요.`],
          explain: `교점은 꼭짓점, 교선은 모서리예요. ${how} 그래서 ${tail}`,
        });
      },
    },
    {
      id: "vertical-adjacent",
      title: "맞꼭지각과 이웃한 각",
      level: 1,
      make: (r) => {
        const x = r.int(16, 164);
        need(x !== 90);
        const y = 180 - x;
        if (r.bool()) {
          return numeric({
            prompt: `두 직선이 한 점에서 만나 생긴 네 각 중 하나가 ${x}°예요. 이 각과 **이웃한** 각의 크기는 몇 도일까요?`,
            answer: y,
            unit: "°",
            hints: ["이웃한 두 각은 한 직선 위에서 평각을 이뤄요.", `180°에서 ${x}°를 빼요.`],
            explain: `이웃한 두 각의 합은 평각인 180°예요. $180° - ${x}° = ${y}°$예요.`,
          });
        }
        return numeric({
          prompt: `두 직선이 한 점에서 만나요. $\\angle a$와 이웃한 각의 크기가 ${x}°일 때, $\\angle a$의 **맞꼭지각**의 크기는 몇 도일까요?`,
          answer: y,
          unit: "°",
          hints: ["먼저 $\\angle a$의 크기를 구해요. 이웃한 각과 합쳐서 180°예요.", "맞꼭지각의 크기는 서로 같아요."],
          explain: `$\\angle a = 180° - ${x}° = ${y}°$예요. 맞꼭지각의 크기는 서로 같으니 $\\angle a$의 맞꼭지각도 ${y}°예요.`,
        });
      },
    },
    {
      id: "angle-kind-count",
      title: "예각과 둔각 세기",
      level: 1,
      make: (r) => {
        const pool = Array.from({ length: 35 }, (_, i) => 5 * (i + 1)).filter((a) => a !== 90);
        const xs = r.sample(pool, 5);
        if (r.bool(0.6)) xs[0] = 90;
        if (r.bool(0.5)) xs[1] = 180;
        const list = r.shuffle(xs);
        const kind = r.pick(["예각", "둔각"] as const);
        const ok = (a: number) => (kind === "예각" ? a < 90 : a > 90 && a < 180);
        const hit = list.filter(ok);
        need(hit.length >= 1 && hit.length <= 4);
        const extra = [list.includes(90) ? "90°는 직각" : "", list.includes(180) ? "180°는 평각" : ""].filter(Boolean).join(", ");
        return numeric({
          prompt: `${list.map((a) => `$${a}°$`).join(", ")} 가운데 **${kind}**은 모두 몇 개일까요?`,
          answer: hit.length,
          unit: "개",
          hints: [kind === "예각" ? "예각은 0°보다 크고 90°보다 작은 각이에요." : "둔각은 90°보다 크고 180°보다 작은 각이에요.", "90°는 직각, 180°는 평각이라 예각도 둔각도 아니에요."],
          explain: `${kind === "예각" ? "0°보다 크고 90°보다 작은" : "90°보다 크고 180°보다 작은"} 각을 찾으면 ${hit.map((a) => `${a}°`).join(", ")}의 ${hit.length}개예요.${extra ? ` ${extra}이라 ${kind}이 아니에요.` : ""}`,
        });
      },
    },
    {
      id: "point-line-distance",
      title: "점과 직선 사이의 거리",
      level: 1,
      make: (r) => {
        const h = r.int(3, 12);
        const a = h + r.int(1, 6);
        const b = h + r.int(2, 9);
        need(a !== b);
        const given = r.shuffle([`$${seg("PA")} = ${a}\\text{ cm}$`, `$${seg("PH")} = ${h}\\text{ cm}$`, `$${seg("PB")} = ${b}\\text{ cm}$`]);
        return numeric({
          prompt: `점 P에서 직선 l에 내린 수선의 발을 H라 하고, 직선 l 위에 다른 두 점 A, B를 잡았어요. ${given.join(", ")}일 때, 점 P와 직선 l 사이의 거리는 몇 cm일까요?`,
          answer: h,
          unit: "cm",
          hints: ["점과 직선 사이의 거리는 그 점에서 직선까지 가는 가장 짧은 길의 길이예요.", "가장 짧은 길은 수선이에요."],
          explain: `점 P와 직선 l 사이의 거리는 P에서 l에 내린 수선의 발 H까지의 거리예요. 그래서 $${seg("PH")} = ${h}\\text{ cm}$가 답이에요. 비스듬히 그은 선분 PA, PB는 이보다 길어요.`,
        });
      },
    },
    {
      id: "midpoint",
      title: "중점과 선분의 길이",
      level: 2,
      make: (r) => {
        const k = r.int(2, 12);
        const L = 4 * k;
        const v = r.pick(["NB", "AN", "back-MN", "back-NB"] as const);
        if (v === "NB") {
          return numeric({
            prompt: `$${seg("AB")} = ${L}\\text{ cm}$이고 점 M은 선분 AB의 중점, 점 N은 선분 AM의 중점이에요. $${seg("NB")}$의 길이는 몇 cm일까요?`,
            answer: 3 * k,
            unit: "cm",
            hints: ["중점은 선분을 똑같이 둘로 나누는 점이에요.", `$${seg("AN")}$의 길이를 구해 전체에서 빼요.`],
            explain: `$${seg("AM")} = ${L} \\div 2 = ${2 * k}$, $${seg("AN")} = ${2 * k} \\div 2 = ${k}$. 따라서 $${seg("NB")} = ${L} - ${k} = ${3 * k}\\,(\\text{cm})$예요.`,
          });
        }
        if (v === "AN") {
          return numeric({
            prompt: `$${seg("AB")} = ${L}\\text{ cm}$이고 점 M은 선분 AB의 중점, 점 N은 선분 MB의 중점이에요. $${seg("AN")}$의 길이는 몇 cm일까요?`,
            answer: 3 * k,
            unit: "cm",
            hints: ["중점은 선분을 똑같이 둘로 나누는 점이에요.", `$${seg("AM")}$과 $${seg("MN")}$의 길이를 구해 더해요.`],
            explain: `$${seg("AM")} = ${seg("MB")} = ${L} \\div 2 = ${2 * k}$, $${seg("MN")} = ${2 * k} \\div 2 = ${k}$. 따라서 $${seg("AN")} = ${2 * k} + ${k} = ${3 * k}\\,(\\text{cm})$예요.`,
          });
        }
        if (v === "back-MN") {
          return numeric({
            prompt: `점 M은 선분 AB의 중점, 점 N은 선분 AM의 중점이에요. $${seg("MN")} = ${k}\\text{ cm}$일 때, $${seg("AB")}$의 길이는 몇 cm일까요?`,
            answer: L,
            unit: "cm",
            hints: [`$${seg("AM")}$은 $${seg("MN")}$의 2배예요.`, `$${seg("AB")}$는 $${seg("AM")}$의 2배예요.`],
            explain: `N이 선분 AM의 중점이니 $${seg("AM")} = 2 \\times ${k} = ${2 * k}$, M이 선분 AB의 중점이니 $${seg("AB")} = 2 \\times ${2 * k} = ${L}\\,(\\text{cm})$예요.`,
          });
        }
        return numeric({
          prompt: `점 M은 선분 AB의 중점, 점 N은 선분 AM의 중점이에요. $${seg("NB")} = ${3 * k}\\text{ cm}$일 때, $${seg("AB")}$의 길이는 몇 cm일까요?`,
          answer: L,
          unit: "cm",
          hints: ["선분 AB를 똑같이 4칸으로 나누어 생각해요. N은 A에서 1칸 간 자리예요.", `$${seg("NB")}$는 4칸 중 3칸이에요.`],
          explain: `$${seg("AN")}$은 $${seg("AB")}$의 $\\frac{1}{4}$이니 $${seg("NB")}$는 $${seg("AB")}$의 $\\frac{3}{4}$이에요. 한 칸은 $${3 * k} \\div 3 = ${k}$이므로 $${seg("AB")} = ${k} \\times 4 = ${L}\\,(\\text{cm})$예요.`,
        });
      },
    },
    {
      id: "same-ray",
      title: "같은 반직선 찾기",
      level: 2,
      make: (r) => {
        const [x, y, z] = r.pick(TRIPLES);
        const [base, same] = r.pick([
          [x + y, x + z],
          [x + z, x + y],
          [z + y, z + x],
          [z + x, z + y],
        ]);
        const all = [x + y, x + z, y + x, y + z, z + x, z + y];
        const wrong = r.shuffle(all.filter((s) => s !== base && s !== same));
        return choice(r, {
          prompt: `한 직선 위에 세 점이 ${x}, ${y}, ${z}의 순서로 놓여 있어요. 다음 중 $${ray(base)}$와 같은 도형은 무엇일까요?`,
          correct: `$${ray(same)}$`,
          wrong: wrong.map((s) => `$${ray(s)}$`),
          hints: ["반직선은 앞에 쓴 점이 시작점이고, 뒤에 쓴 점 쪽으로 뻗어요.", "시작점과 뻗는 방향이 모두 같아야 같은 반직선이에요."],
          explain: `$${ray(base)}$는 ${base[0]}에서 시작해 ${base[1]} 쪽으로 뻗어요. $${ray(same)}$도 ${same[0]}에서 시작해 같은 쪽으로 뻗으니 같은 반직선이에요. 나머지는 시작점이 다르거나 방향이 반대예요.`,
        });
      },
    },
    {
      id: "ratio-angle",
      title: "이웃한 두 각의 비",
      level: 2,
      make: (r) => {
        const [p, q] = r.pick(RATIOS);
        const unit = 180 / (p + q);
        const small = r.bool();
        const ans = unit * (small ? p : q);
        return numeric({
          prompt: `두 직선이 한 점에서 만날 때 생기는 이웃한 두 각의 크기의 비가 ${josa(`$${p} : ${q}$`, "이에요/예요")}. 두 각 중 **${small ? "작은" : "큰"}** 각의 크기는 몇 도일까요?`,
          answer: ans,
          unit: "°",
          hints: ["이웃한 두 각의 크기의 합은 180°예요.", `180°를 $${p} + ${q} = ${p + q}$묶음으로 나눠요.`],
          explain: `이웃한 두 각의 합은 180°이고, 한 묶음은 $180° \\div ${p + q} = ${unit}°$예요. ${small ? "작은" : "큰"} 각은 $${unit}° \\times ${small ? p : q} = ${ans}°$예요.`,
        });
      },
    },
    {
      id: "straight-split",
      title: "평각을 나눈 각",
      level: 2,
      make: (r) => {
        const x = r.int(20, 80);
        if (r.bool(0.35)) {
          const y = 90 - x;
          need(y >= 15 && y !== x);
          return numeric({
            prompt: `직선 AB 위의 점 O에서 직선의 같은 쪽으로 반직선 OC와 OD를 그었어요. $\\angle AOC = ${x}°$, $\\angle COD = 90°$일 때, $\\angle DOB$의 크기는 몇 도일까요?`,
            answer: y,
            unit: "°",
            hints: ["$\\angle AOC$, $\\angle COD$, $\\angle DOB$를 이어 붙이면 평각 $\\angle AOB$가 돼요.", "세 각의 합이 180°예요."],
            explain: `세 각을 이으면 평각이니 $\\angle DOB = 180° - ${x}° - 90° = ${y}°$예요.`,
          });
        }
        const y = r.int(20, 80);
        const ans = 180 - x - y;
        need(ans >= 20 && ans !== x && ans !== y && x !== y);
        return numeric({
          prompt: `직선 AB 위의 점 O에서 직선의 같은 쪽으로 반직선 OC와 OD를 그었어요. $\\angle AOC = ${x}°$, $\\angle BOD = ${y}°$이고 두 각은 서로 겹치지 않아요. $\\angle COD$의 크기는 몇 도일까요?`,
          answer: ans,
          unit: "°",
          hints: ["$\\angle AOC$, $\\angle COD$, $\\angle DOB$를 이어 붙이면 평각 $\\angle AOB$가 돼요.", "180°에서 두 각을 빼요."],
          explain: `세 각을 이으면 평각이니 $\\angle COD = 180° - ${x}° - ${y}° = ${ans}°$예요.`,
        });
      },
    },
    {
      id: "sum-of-three",
      title: "세 각의 합으로 네 각 찾기",
      level: 3,
      make: (r) => {
        const s = r.int(20, 85);
        const big = 180 - s;
        const missing = r.bool() ? s : big;
        const total = 360 - missing;
        const askSmall = r.bool();
        return numeric({
          prompt: `두 직선이 한 점에서 만나 네 각이 생겼어요. 그중 세 각의 크기의 합이 ${total}°일 때, 네 각 중 **가장 ${askSmall ? "작은" : "큰"} 각**의 크기는 몇 도일까요?`,
          answer: askSmall ? s : big,
          unit: "°",
          hints: ["네 각을 모두 더하면 평각 두 개, 곧 360°예요.", "빠진 한 각을 구한 다음, 이웃한 각은 180°에서 빼서 구해요."],
          explain: `네 각의 합은 360°이므로 빠진 한 각은 $360° - ${total}° = ${missing}°$예요. 이웃한 각은 $180° - ${missing}° = ${180 - missing}°$이고 맞꼭지각끼리 같으니, 네 각은 ${missing}°, ${180 - missing}°, ${missing}°, ${180 - missing}°예요. 가장 ${askSmall ? "작은" : "큰"} 각은 ${askSmall ? s : big}°예요.`,
        });
      },
    },
    {
      id: "two-midpoints",
      title: "두 중점 사이의 거리",
      level: 3,
      make: (r) => {
        const a = r.int(2, 10);
        const b = r.int(2, 10);
        need(a !== b);
        const k = a + b;
        const intro = `점 C는 선분 AB 위의 점이고, 선분 AC의 중점을 M, 선분 CB의 중점을 N이라 해요.`;
        const v = r.pick(["parts", "whole", "back"] as const);
        if (v === "parts") {
          return numeric({
            prompt: `${intro} $${seg("AC")} = ${2 * a}\\text{ cm}$, $${seg("CB")} = ${2 * b}\\text{ cm}$일 때, $${seg("MN")}$의 길이는 몇 cm일까요?`,
            answer: k,
            unit: "cm",
            hints: [`$${seg("MC")}$와 $${seg("CN")}$의 길이를 따로 구해요.`, `$${seg("MN")} = ${seg("MC")} + ${seg("CN")}$예요.`],
            explain: `$${seg("MC")} = ${2 * a} \\div 2 = ${a}$, $${seg("CN")} = ${2 * b} \\div 2 = ${b}$. 따라서 $${seg("MN")} = ${a} + ${b} = ${k}\\,(\\text{cm})$예요.`,
          });
        }
        if (v === "whole") {
          return numeric({
            prompt: `${intro} $${seg("AB")} = ${2 * k}\\text{ cm}$일 때, $${seg("MN")}$의 길이는 몇 cm일까요?`,
            answer: k,
            unit: "cm",
            hints: [`$${seg("MC")}$는 $${seg("AC")}$의 절반, $${seg("CN")}$은 $${seg("CB")}$의 절반이에요.`, "절반끼리 더하면 전체의 절반이에요."],
            explain: `$${seg("MN")} = ${seg("MC")} + ${seg("CN")}$이고, 각각 $${seg("AC")}$와 $${seg("CB")}$의 절반이에요. 그래서 $${seg("MN")}$은 $${seg("AB")}$의 절반인 $${2 * k} \\div 2 = ${k}\\,(\\text{cm})$예요. C가 어디에 있어도 같아요.`,
          });
        }
        return numeric({
          prompt: `${intro} $${seg("MN")} = ${k}\\text{ cm}$일 때, $${seg("AB")}$의 길이는 몇 cm일까요?`,
          answer: 2 * k,
          unit: "cm",
          hints: [`$${seg("AC")}$는 $${seg("MC")}$의 2배, $${seg("CB")}$는 $${seg("CN")}$의 2배예요.`, `$${seg("AB")}$는 $${seg("MN")}$의 몇 배일까요?`],
          explain: `$${seg("AC")} = 2${seg("MC")}$, $${seg("CB")} = 2${seg("CN")}$이므로 $${seg("AB")} = 2(${seg("MC")} + ${seg("CN")}) = 2${seg("MN")}$이에요. 따라서 $${seg("AB")} = 2 \\times ${k} = ${2 * k}\\,(\\text{cm})$예요.`,
        });
      },
    },
  ],
};
export default set;
