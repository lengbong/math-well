import type { PracticeSet } from "@/content/types";
import { choice, josaOnly, need, num, numeric, pickOne, round, type Rng } from "@/lib/practice";

const seg = (s: string) => `\\overline{${s}}`;
const cm = (x: number) => `${num(x)}\\text{ cm}`;
const RATIOS: [number, number][] = [[1, 2], [2, 3], [3, 4], [3, 5], [2, 5], [4, 5], [1, 3], [3, 2], [5, 3], [4, 3], [5, 2], [2, 1]];
/** 세 변의 길이가 서로 다른 삼각형(작은 것부터) */
function triangle(r: Rng): [number, number, number] {
  const p = r.int(2, 6);
  const q = p + r.int(1, 3);
  const w = q + r.int(1, 3);
  need(p + q > w);
  return [p, q, w];
}
/** 빗변 위의 수선: BD × BC = AB² 이 되는 (BD, AB, BC) */
const ALTITUDE: [number, number, number][] = [];
for (let c = 5; c <= 40; c++)
  for (let d = 2; d < c; d++) {
    const ab = Math.round(Math.sqrt(d * c));
    if (ab * ab === d * c && ab <= 30) ALTITUDE.push([d, ab, c]);
  }

const set: PracticeSet = {
  conceptId: "m2-triangle-similarity",
  templates: [
    {
      id: "which-condition",
      title: "어떤 닮음 조건일까",
      level: 1,
      make: (r) => {
        const [m, n] = r.pick(RATIOS);
        const [p, q, w] = triangle(r);
        const kind = r.pick(["SSS 닮음", "SAS 닮음", "AA 닮음", "닮음이 아니에요"]);
        const rt = `${m} : ${n}`;
        let given: string;
        let why: string;
        if (kind === "SSS 닮음") {
          given = `$\\triangle ABC$의 세 변의 길이는 $${seg("AB")} = ${m * p}$, $${seg("BC")} = ${m * q}$, $${seg("CA")} = ${m * w}$이고, $\\triangle DEF$의 세 변의 길이는 $${seg("DE")} = ${n * p}$, $${seg("EF")} = ${n * q}$, $${seg("FD")} = ${n * w}$${josaOnly(n * w, "이에요/예요")}.`;
          why = `$${m * p} : ${n * p} = ${m * q} : ${n * q} = ${m * w} : ${n * w} = ${rt}$${josaOnly(n, "으로/로")} 세 쌍의 대응변의 길이의 비가 같으니 SSS 닮음이에요.`;
        } else if (kind === "SAS 닮음") {
          const t = r.int(7, 22) * 5;
          given = `$\\triangle ABC$에서 $${seg("AB")} = ${m * p}$, $${seg("BC")} = ${m * q}$, $\\angle B = ${t}°$이고, $\\triangle DEF$에서 $${seg("DE")} = ${n * p}$, $${seg("EF")} = ${n * q}$, $\\angle E = ${t}°$예요.`;
          why = `$${m * p} : ${n * p} = ${m * q} : ${n * q} = ${rt}$${josaOnly(n, "으로/로")} 두 쌍의 대응변의 길이의 비가 같고, 그 끼인각 $\\angle B$와 $\\angle E$의 크기가 같으니 SAS 닮음이에요.`;
        } else if (kind === "AA 닮음") {
          const a = r.int(7, 16) * 5;
          const b = r.int(7, 16) * 5;
          need(a !== b && a + b <= 145);
          given = `$\\triangle ABC$에서 $\\angle A = ${a}°$, $\\angle B = ${b}°$, $${seg("AB")} = ${m * p}$이고, $\\triangle DEF$에서 $\\angle D = ${a}°$, $\\angle E = ${b}°$, $${seg("DE")} = ${n * p}$${josaOnly(n * p, "이에요/예요")}.`;
          why = `$\\angle A = \\angle D$, $\\angle B = \\angle E$로 두 쌍의 대응각의 크기가 각각 같으니 AA 닮음이에요. 변의 길이는 몰라도 돼요.`;
        } else {
          const w2 = n * w + r.pick([-2, -1, 1, 2]);
          need(w2 > n * q && n * p + n * q > w2);
          given = `$\\triangle ABC$의 세 변의 길이는 $${seg("AB")} = ${m * p}$, $${seg("BC")} = ${m * q}$, $${seg("CA")} = ${m * w}$이고, $\\triangle DEF$의 세 변의 길이는 $${seg("DE")} = ${n * p}$, $${seg("EF")} = ${n * q}$, $${seg("FD")} = ${w2}$${josaOnly(w2, "이에요/예요")}.`;
          why = `$${m * p} : ${n * p} = ${m * q} : ${n * q} = ${rt}$이지만 가장 긴 변끼리는 $${m * w} : ${w2}$로 비가 달라요. 세 쌍의 변의 길이의 비가 같지 않으니 닮음이 아니에요.`;
        }
        return pickOne({
          prompt: `${given} 두 삼각형은 어떤 조건으로 닮음일까요?`,
          choices: ["SSS 닮음", "SAS 닮음", "AA 닮음", "닮음이 아니에요"],
          correct: kind,
          hints: ["주어진 것이 변 세 쌍인지, 변 두 쌍과 끼인각인지, 각 두 쌍인지 살펴봐요.", "변이 주어졌으면 대응변끼리 길이의 비가 모두 같은지 확인해요."],
          explain: why,
        });
      },
    },
    {
      id: "aa-length",
      title: "닮은 삼각형에서 변의 길이",
      level: 1,
      make: (r) => {
        const [m, n] = r.pick(RATIOS);
        const k = r.int(2, 6);
        const j = r.int(2, 7);
        need(k !== j && m * j !== n * k);
        const forward = r.bool();
        const [given, gv, ask, av] = forward ? ["BC", m * j, "EF", n * j] : ["EF", n * j, "BC", m * j];
        return numeric({
          prompt: `$\\triangle ABC$와 $\\triangle DEF$에서 $\\angle A = \\angle D$, $\\angle B = \\angle E$예요. $${seg("AB")} = ${cm(m * k)}$, $${seg("DE")} = ${cm(n * k)}$, $${seg(given)} = ${cm(gv)}$일 때 $${seg(ask)}$의 길이는 몇 cm일까요?`,
          answer: av,
          unit: "cm",
          hints: ["두 쌍의 각이 같으니 AA 닮음이에요. 대응변 $AB$와 $DE$로 닮음비를 구해요.", "변 $BC$의 대응변은 변 $EF$예요."],
          explain: `AA 닮음이고 닮음비는 $${seg("AB")} : ${seg("DE")} = ${m * k} : ${n * k} = ${m} : ${n}$${josaOnly(n, "이에요/예요")}. $${m} : ${n} = ${forward ? `${gv} : ${seg("EF")}` : `${seg("BC")} : ${gv}`}$에서 $${seg(ask)} = ${cm(av)}$예요.`,
        });
      },
    },
    {
      id: "sas-angle",
      title: "SAS 닮음의 끼인각",
      level: 1,
      make: (r) => {
        const [m, n] = r.pick(RATIOS);
        const v = r.pick([
          { s: [["AB", "DE"], ["BC", "EF"]], a: "B", d: "E" },
          { s: [["AB", "DE"], ["AC", "DF"]], a: "A", d: "D" },
          { s: [["BC", "EF"], ["CA", "FD"]], a: "C", d: "F" },
          { s: [["BC", "EF"], ["AB", "DE"]], a: "B", d: "E" },
          { s: [["CA", "FD"], ["AB", "DE"]], a: "A", d: "D" },
        ]);
        const eq = (a: string, d: string) => `$\\angle ${a} = \\angle ${d}$`;
        const [[x1, y1], [x2, y2]] = v.s;
        return choice(r, {
          prompt: `$\\triangle ABC$와 $\\triangle DEF$에서 $${seg(x1)} : ${seg(y1)} = ${seg(x2)} : ${seg(y2)} = ${m} : ${n}$${josaOnly(n, "이에요/예요")}. 어떤 각이 같으면 SAS 닮음이라고 할 수 있을까요?`,
          correct: eq(v.a, v.d),
          wrong: [...[["A", "D"], ["B", "E"], ["C", "F"]].filter(([a]) => a !== v.a).map(([a, d]) => eq(a, d)), "어떤 각이든 한 쌍만 같으면 돼요"],
          hints: ["SAS 닮음에서는 두 변 사이에 **끼인각**이 같아야 해요.", `변 $${x1}$${josaOnly(x1, "과/와")} 변 $${x2}$가 함께 만나는 꼭짓점을 찾아요.`],
          explain: `변 $${x1}$${josaOnly(x1, "과/와")} 변 $${x2}$의 끼인각은 $\\angle ${v.a}$, 변 $${y1}$${josaOnly(y1, "과/와")} 변 $${y2}$의 끼인각은 $\\angle ${v.d}$예요. 끼인각이 아닌 각이 같을 때는 닮음이 아닐 수도 있어요.`,
        });
      },
    },
    {
      id: "aa-correspondence",
      title: "두 각으로 닮음 가려내기",
      level: 2,
      make: (r) => {
        const a = r.int(6, 17) * 5;
        const b = r.int(6, 17) * 5;
        const c = 180 - a - b;
        need(c >= 30 && new Set([a, b, c]).size === 3);
        const kind = r.pick(["DEF", "DFE", "no"]);
        let f: number;
        if (kind === "DEF") f = c;
        else if (kind === "DFE") f = b;
        else {
          f = r.int(6, 17) * 5;
          need(f !== a && f !== b && f !== c && a + f <= 150 && 180 - a - f !== a);
        }
        const e = 180 - a - f;
        const choices = ["$\\triangle ABC \\backsim \\triangle DEF$", "$\\triangle ABC \\backsim \\triangle DFE$", "닮음이 아니에요", "변의 길이를 몰라서 알 수 없어요"];
        const correct = kind === "DEF" ? choices[0] : kind === "DFE" ? choices[1] : choices[2];
        const why =
          kind === "DEF"
            ? `$\\angle A = \\angle D = ${a}°$, $\\angle C = \\angle F = ${c}°$로 두 쌍의 각이 같으니 AA 닮음이에요. A↔D, C↔F이므로 B↔E이고, $\\triangle ABC \\backsim \\triangle DEF$로 써요.`
            : kind === "DFE"
              ? `$\\angle A = \\angle D = ${a}°$, $\\angle B = \\angle F = ${b}°$로 두 쌍의 각이 같으니 AA 닮음이에요. A↔D, B↔F이므로 C↔E이고, 대응점의 순서를 맞춰 $\\triangle ABC \\backsim \\triangle DFE$로 써요.`
              : `$\\triangle DEF$의 세 각은 $${a}°$, $${e}°$, $${f}°$예요. $\\triangle ABC$의 세 각 $${a}°$, $${b}°$, $${c}°$와 견주면 같은 각이 한 쌍뿐이라 닮음이 아니에요.`;
        return pickOne({
          prompt: `$\\triangle ABC$에서 $\\angle A = ${a}°$, $\\angle B = ${b}°$이고, $\\triangle DEF$에서 $\\angle D = ${a}°$, $\\angle F = ${f}°$예요. 두 삼각형에 대해 옳은 것은 무엇일까요?`,
          choices,
          correct,
          hints: ["삼각형의 세 내각의 합은 $180°$예요. $\\angle C$의 크기부터 구해요.", "크기가 같은 각끼리 짝 지어, 대응점의 순서대로 기호를 써요."],
          explain: `$\\angle C = 180° - (${a}° + ${b}°) = ${c}°$예요. ${why}`,
        });
      },
    },
    {
      id: "shadow",
      title: "그림자로 높이 재기",
      level: 2,
      make: (r) => {
        const h1 = r.pick([1, 1.2, 1.5, 1.6, 1.8, 2]);
        const s1 = r.pick([0.8, 1, 1.2, 1.5, 2, 2.4, 2.5, 3]);
        const t = r.int(3, 12);
        const H = round(h1 * t);
        const s2 = round(s1 * t);
        need(h1 !== s1 && Number.isInteger(H) && H >= 4 && H <= 30 && s2 <= 40);
        const thing = H <= 10 ? r.pick(["나무", "가로등", "깃대"]) : r.pick(["건물", "탑", "굴뚝"]);
        const stick = h1 >= 1.5 && h1 <= 1.8 ? `키가 ${num(h1)} m인 ${r.pick(["지호", "서아", "민재", "하린"])}` : `길이가 ${num(h1)} m인 막대`;
        const stickNote = stick.startsWith("키") ? "" : "(막대는 땅에 수직으로 세웠어요.) ";
        return numeric({
          prompt: `같은 시각에 ${stick}의 그림자의 길이는 ${num(s1)} m, 옆에 있는 ${thing}의 그림자의 길이는 ${num(s2)} m였어요. ${stickNote}${thing}의 높이는 몇 m일까요?`,
          answer: H,
          unit: "m",
          hints: ["같은 시각에 높이와 그림자가 만드는 두 직각삼각형은 AA 닮음이에요.", "(높이) : (그림자의 길이)의 비가 서로 같아요. 비례식을 세워요."],
          explain: `두 직각삼각형은 직각과 햇빛이 땅과 이루는 각이 각각 같아서 AA 닮음이에요. $${num(h1)} : ${num(s1)} = h : ${num(s2)}$에서 $${num(s1)} \\times h = ${num(round(h1 * s2))}$이므로 $h = ${H}\\text{ m}$예요.`,
        });
      },
    },
    {
      id: "sas-third-side",
      title: "SAS 닮음으로 나머지 변 구하기",
      level: 2,
      make: (r) => {
        const [m, n] = r.pick(RATIOS);
        const [p, q, w] = r.shuffle(triangle(r));
        const forward = r.bool();
        const [given, gv, ask, av] = forward ? ["AC", m * w, "DF", n * w] : ["DF", n * w, "AC", m * w];
        return numeric({
          prompt: `$\\triangle ABC$와 $\\triangle DEF$에서 $${seg("AB")} = ${cm(m * p)}$, $${seg("BC")} = ${cm(m * q)}$, $${seg("DE")} = ${cm(n * p)}$, $${seg("EF")} = ${cm(n * q)}$, $\\angle B = \\angle E$예요. $${seg(given)} = ${cm(gv)}$일 때 $${seg(ask)}$의 길이는 몇 cm일까요?`,
          answer: av,
          unit: "cm",
          hints: ["$\\overline{AB} : \\overline{DE}$와 $\\overline{BC} : \\overline{EF}$를 각각 간단히 해 보세요.", "두 쌍의 변의 길이의 비가 같고 끼인각이 같으면 SAS 닮음이에요. 나머지 변도 같은 비예요."],
          explain: `$${m * p} : ${n * p} = ${m * q} : ${n * q} = ${m} : ${n}$이고 끼인각 $\\angle B = \\angle E$이므로 SAS 닮음이에요. 변 $AC$와 변 $DF$도 대응변이므로 $${m} : ${n} = ${forward ? `${gv} : ${seg("DF")}` : `${seg("AC")} : ${gv}`}$에서 $${seg(ask)} = ${cm(av)}$예요.`,
        });
      },
    },
    {
      id: "sss-ordering",
      title: "대응점의 순서 맞추기",
      level: 3,
      make: (r) => {
        const [m, n] = r.pick(RATIOS);
        const [x, y, z] = r.shuffle(triangle(r));
        const perm = r.shuffle(["D", "E", "F"]);
        need(perm.join("") !== "DEF");
        const [X, Y, Z] = perm;
        // XY = n·x (AB의 대응변), YZ = n·y, ZX = n·z
        const len = new Map<string, number>([
          [[X, Y].sort().join(""), n * x],
          [[Y, Z].sort().join(""), n * y],
          [[Z, X].sort().join(""), n * z],
        ]);
        const tri = (s: string[]) => `$\\triangle ABC \\backsim \\triangle ${s.join("")}$`;
        const all = [["D", "E", "F"], ["D", "F", "E"], ["E", "D", "F"], ["E", "F", "D"], ["F", "D", "E"], ["F", "E", "D"]];
        return choice(r, {
          prompt: `$\\triangle ABC$에서 $${seg("AB")} = ${m * x}$, $${seg("BC")} = ${m * y}$, $${seg("CA")} = ${m * z}$이고, $\\triangle DEF$에서 $${seg("DE")} = ${len.get("DE")}$, $${seg("EF")} = ${len.get("EF")}$, $${seg("FD")} = ${len.get("DF")}$${josaOnly(len.get("DF") ?? 0, "이에요/예요")}. 두 삼각형의 닮음을 기호로 바르게 나타낸 것은 무엇일까요?`,
          correct: tri(perm),
          wrong: r.shuffle(all.filter((s) => s.join("") !== perm.join(""))).map(tri),
          hints: ["가장 짧은 변끼리, 가장 긴 변끼리 대응해요. 세 쌍의 비가 같은지 확인해요.", "대응변을 찾았으면, 두 대응변이 만나는 꼭짓점끼리 대응점이에요."],
          explain:
            `길이의 비가 $${m} : ${n}$${josaOnly(n, "으로/로")} 같아지도록 짝 지으면 변 $AB$↔변 $${X}${Y}$ ($${m * x} : ${n * x}$), 변 $BC$↔변 $${Y}${Z}$ ($${m * y} : ${n * y}$), 변 $CA$↔변 $${Z}${X}$ ($${m * z} : ${n * z}$)예요. ` +
            `세 쌍의 비가 같으니 SSS 닮음이고, A↔${X}, B↔${Y}, C↔${Z}이므로 $\\triangle ABC \\backsim \\triangle ${perm.join("")}$로 써요.`,
        });
      },
    },
    {
      id: "shared-angle",
      title: "한 각을 함께 가진 두 삼각형",
      level: 3,
      make: (r) => {
        const [m, n] = r.pick(RATIOS.filter(([a, b]) => a < b));
        const u = r.int(1, 6);
        const v = r.int(1, 6);
        need(u !== v && m * u < n * v && m * v < n * u);
        const [ad, ac, ae, ab] = [m * u, n * u, m * v, n * v];
        const askDB = r.bool(0.4);
        return numeric({
          prompt: `$\\triangle ABC$의 변 $AB$ 위에 점 D, 변 $AC$ 위에 점 E가 있고 $\\angle ADE = \\angle ACB$예요. $${seg("AD")} = ${ad}$, $${seg("AE")} = ${ae}$, $${seg("AC")} = ${ac}$일 때 $${seg(askDB ? "DB" : "AB")}$의 길이는 얼마일까요?`,
          answer: askDB ? ab - ad : ab,
          hints: ["$\\triangle ADE$와 $\\triangle ACB$는 $\\angle A$를 함께 가지고 있어요. 어떤 닮음일까요?", "대응점은 A↔A, D↔C, E↔B예요. 변 $AD$의 대응변은 변 $AC$, 변 $AE$의 대응변은 변 $AB$예요."],
          explain:
            `$\\angle A$는 공통이고 $\\angle ADE = \\angle ACB$이므로 $\\triangle ADE \\backsim \\triangle ACB$ (AA 닮음)예요. $${seg("AD")} : ${seg("AC")} = ${seg("AE")} : ${seg("AB")}$, 곧 $${ad} : ${ac} = ${ae} : ${seg("AB")}$에서 $${ad} \\times ${seg("AB")} = ${ac * ae}$, $${seg("AB")} = ${ab}$${josaOnly(ab, "이에요/예요")}.` +
            (askDB ? ` 그래서 $${seg("DB")} = ${ab} - ${ad} = ${ab - ad}$${josaOnly(ab - ad, "이에요/예요")}.` : ""),
        });
      },
    },
    {
      id: "altitude",
      title: "직각삼각형 속의 닮음",
      level: 3,
      make: (r) => {
        const [d, ab, c] = r.pick(ALTITUDE);
        const kind = r.pick(["BD", "DC", "BC"]);
        const base = `$\\triangle ABC$와 $\\triangle DBA$에서 $\\angle BAC = \\angle BDA = 90°$이고 $\\angle B$는 공통이므로 AA 닮음이에요. 대응변끼리 $${seg("AB")} : ${seg("DB")} = ${seg("BC")} : ${seg("BA")}$예요. `;
        const given = kind === "BC" ? `$${seg("AB")} = ${cm(ab)}$, $${seg("BD")} = ${cm(d)}$` : `$${seg("AB")} = ${cm(ab)}$, $${seg("BC")} = ${cm(c)}$`;
        const ans = kind === "BD" ? d : kind === "DC" ? c - d : c;
        const why =
          kind === "BC"
            ? `$${ab} : ${d} = ${seg("BC")} : ${ab}$에서 $${d} \\times ${seg("BC")} = ${ab * ab}$이므로 $${seg("BC")} = ${cm(c)}$예요.`
            : `$${ab} : ${seg("BD")} = ${c} : ${ab}$에서 $${c} \\times ${seg("BD")} = ${ab * ab}$이므로 $${seg("BD")} = ${cm(d)}$예요.` + (kind === "DC" ? ` 그래서 $${seg("DC")} = ${c} - ${d} = ${c - d}\\text{ (cm)}$예요.` : "");
        return numeric({
          prompt: `$\\angle A = 90°$인 직각삼각형 ABC에서 꼭짓점 A에서 빗변 BC에 내린 수선의 발을 D라고 해요. ${given}일 때 $${seg(kind)}$의 길이는 몇 cm일까요?`,
          answer: ans,
          unit: "cm",
          hints: ["$\\triangle ABC$와 $\\triangle DBA$는 직각이 하나씩 있고 $\\angle B$를 함께 가져요.", "대응점은 A↔D, B↔B, C↔A예요. $\\overline{AB} : \\overline{DB} = \\overline{BC} : \\overline{BA}$로 비례식을 세워요."],
          explain: base + why,
        });
      },
    },
  ],
};
export default set;
