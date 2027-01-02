import type { PracticeSet } from "@/content/types";
import { choice, comma, josa, josaOnly, need, num, numeric, round, type Rng } from "@/lib/practice";

const seg = (s: string) => `\\overline{${s}}`;
const cm = (x: number) => `${num(x)}\\text{ cm}`;
/** 닮음비로 쓸 서로소인 두 수(서로 다름) */
const RATIOS: [number, number][] = [[1, 2], [2, 3], [3, 4], [3, 5], [2, 5], [4, 5], [1, 3], [3, 2], [5, 3], [4, 3], [5, 2], [5, 4], [2, 1], [3, 1]];
const ratio = (r: Rng) => r.pick(RATIOS);

const ALWAYS = ["두 원", "두 정삼각형", "두 정사각형", "두 직각이등변삼각형", "두 정오각형", "두 정육각형"];
const NOT_ALWAYS = ["두 직사각형", "두 이등변삼각형", "두 마름모", "두 평행사변형", "두 직각삼각형", "두 사다리꼴"];

const set: PracticeSet = {
  conceptId: "m2-similarity",
  templates: [
    {
      id: "corresponding",
      title: "대응변과 대응각 찾기",
      level: 1,
      make: (r) => {
        const first = ["A", "B", "C", "D"];
        const second = r.shuffle(["E", "F", "G", "H"]);
        const to = (p: string) => second[first.indexOf(p)];
        const askSide = r.bool(0.6);
        const i = r.int(0, 3);
        const name2 = second.join("");
        if (askSide) {
          const side = (k: number) => [first[k], first[(k + 1) % 4]];
          const [p, q] = r.bool() ? side(i) : [...side(i)].reverse();
          const mapped = (k: number) => {
            const [a, b] = side(k);
            return `변 $${to(a)}${to(b)}$`;
          };
          return choice(r, {
            prompt: `$\\square ABCD \\backsim \\square ${name2}$일 때, 변 $${p}${q}$의 대응변은 무엇일까요?`,
            correct: `변 $${to(p)}${to(q)}$`,
            wrong: [1, 2, 3].map((d) => mapped((i + d) % 4)),
            hints: ["닮음 기호에서는 대응점을 같은 순서로 써요.", `${p}와 ${q}가 각각 몇 번째 글자인지 보고, 뒤 도형에서 같은 자리의 글자를 찾아요.`],
            explain: `${p}↔${to(p)}, ${q}↔${to(q)}이므로 변 $${p}${q}$의 대응변은 변 $${to(p)}${to(q)}$예요.`,
          });
        }
        const p = first[i];
        return choice(r, {
          prompt: `$\\square ABCD \\backsim \\square ${name2}$일 때, $\\angle ${p}$의 대응각은 무엇일까요?`,
          correct: `$\\angle ${to(p)}$`,
          wrong: first.filter((x) => x !== p).map((x) => `$\\angle ${to(x)}$`),
          hints: ["닮음 기호에서는 대응점을 같은 순서로 써요.", `${p}가 앞 도형의 몇 번째 글자인지 보고, 뒤 도형에서 같은 자리의 글자를 찾아요.`],
          explain: `${p}는 $\\square ABCD$의 ${i + 1}번째 글자이고, $\\square ${name2}$의 ${i + 1}번째 글자는 ${to(p)}예요. 그래서 $\\angle ${p}$의 대응각은 $\\angle ${to(p)}$예요.`,
        });
      },
    },
    {
      id: "ratio-length",
      title: "닮음비로 길이 구하기",
      level: 1,
      make: (r) => {
        const [m, n] = ratio(r);
        const k = r.int(2, 7);
        const [s1, s2] = r.pick([["AB", "EF"], ["BC", "FG"], ["CD", "GH"], ["DA", "HE"]]);
        const forward = r.bool();
        const [given, gv, ask, av] = forward ? [s1, m * k, s2, n * k] : [s2, n * k, s1, m * k];
        const eq = forward ? `${m} : ${n} = ${gv} : ${seg(ask)}` : `${m} : ${n} = ${seg(ask)} : ${gv}`;
        const step = forward ? `${m} \\times ${seg(ask)} = ${n * gv}` : `${n} \\times ${seg(ask)} = ${m * gv}`;
        return numeric({
          prompt: `$\\square ABCD \\backsim \\square EFGH$이고 닮음비가 ${josa(`$${m} : ${n}$`, "이에요/예요")}. $${seg(given)} = ${cm(gv)}$일 때 $${seg(ask)}$의 길이는 몇 cm일까요?`,
          answer: av,
          unit: "cm",
          hints: [`변 $${s1}$의 대응변은 변 $${s2}$예요.`, `닮음비 $${m} : ${n}$에서 앞의 수가 $\\square ABCD$ 쪽이에요. 비례식을 세워요.`],
          explain: `$${eq}$에서 $${step}$이므로 $${seg(ask)} = ${cm(av)}$예요.`,
        });
      },
    },
    {
      id: "find-ratio",
      title: "닮음비 구하기",
      level: 1,
      make: (r) => {
        const [m, n] = ratio(r);
        const k = r.pick([0.5, 1.5, 2, 3, 4, 5, 6, 7, 8]);
        need(!(m === 1 && k === 0.5) && !(n === 1 && k === 0.5));
        const a = round(m * k);
        const b = round(n * k);
        const [s1, s2] = r.pick([["AB", "DE"], ["BC", "EF"], ["CA", "FD"]]);
        const rt = (x: number, y: number) => `$${x} : ${y}$`;
        return choice(r, {
          prompt: `$\\triangle ABC \\backsim \\triangle DEF$이고 $${seg(s1)} = ${cm(a)}$, $${seg(s2)} = ${cm(b)}$예요. $\\triangle ABC$와 $\\triangle DEF$의 닮음비를 가장 간단한 자연수의 비로 나타내면 무엇일까요?`,
          correct: rt(m, n),
          wrong: [rt(n, m), rt(m, m + n), rt(n, m + n), rt(m + 1, n + 1), rt(m, n + 1)],
          hints: ["닮음비는 대응변의 길이의 비예요.", `${josa(`$${num(a)} : ${num(b)}$`, "을/를")} 가장 간단한 자연수의 비로 고쳐요. 순서는 $\\triangle ABC$ 쪽이 먼저예요.`],
          explain: `변 $${s1}$, 변 $${s2}$는 서로 대응변이에요. $${num(a)} : ${num(b)} = ${m} : ${n}$이므로 닮음비는 ${josa(rt(m, n), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "other-side",
      title: "다른 대응변의 길이",
      level: 2,
      make: (r) => {
        const [m, n] = ratio(r);
        const k = r.int(2, 6);
        const j = r.int(2, 7);
        need(k !== j && m * j !== n * k);
        const forward = r.bool();
        const [given, gv, ask, av] = forward ? ["EF", n * j, "BC", m * j] : ["BC", m * j, "EF", n * j];
        return numeric({
          prompt: `$\\triangle ABC \\backsim \\triangle DEF$이고 $${seg("AB")} = ${cm(m * k)}$, $${seg("DE")} = ${cm(n * k)}$, $${seg(given)} = ${cm(gv)}$예요. $${seg(ask)}$의 길이는 몇 cm일까요?`,
          answer: av,
          unit: "cm",
          hints: ["먼저 대응변 $AB$와 $DE$의 길이로 닮음비를 구해요.", "변 $BC$의 대응변은 변 $EF$예요. 닮음비로 비례식을 세워요."],
          explain: `닮음비는 $${m * k} : ${n * k} = ${m} : ${n}$${josaOnly(n, "이에요/예요")}. $${m} : ${n} = ${forward ? `${seg("BC")} : ${gv}` : `${gv} : ${seg("EF")}`}$에서 $${seg(ask)} = ${cm(av)}$예요.`,
        });
      },
    },
    {
      id: "perimeter",
      title: "닮은 도형의 둘레",
      level: 2,
      make: (r) => {
        const [m, n] = ratio(r);
        const t = r.int(3, 12);
        const shape = r.pick([
          { a: "\\triangle ABC", b: "\\triangle DEF" },
          { a: "\\square ABCD", b: "\\square EFGH" },
        ]);
        const forward = r.bool();
        const [g, gv, q, av] = forward ? [shape.a, m * t, shape.b, n * t] : [shape.b, n * t, shape.a, m * t];
        return numeric({
          prompt: `$${shape.a} \\backsim ${shape.b}$이고 닮음비가 ${josa(`$${m} : ${n}$`, "이에요/예요")}. $${g}$의 둘레의 길이가 ${gv} cm일 때, $${q}$의 둘레의 길이는 몇 cm일까요?`,
          answer: av,
          unit: "cm",
          hints: ["모든 변이 같은 비율로 늘거나 줄면, 그 합인 둘레도 같은 비율로 변해요.", "둘레의 길이의 비는 닮음비와 같아요."],
          explain: `닮은 도형에서 둘레의 길이의 비는 닮음비와 같아요. $${m} : ${n} = ${forward ? `${gv} : x` : `x : ${gv}`}$에서 $x = ${av}$이므로 ${av} cm예요.`,
        });
      },
    },
    {
      id: "map-scale",
      title: "지도의 축척",
      level: 2,
      make: (r) => {
        const scale = r.pick([10000, 20000, 25000, 50000]);
        const c = r.int(2, 12);
        const real = round((c * scale) / 100000);
        const [p, q] = r.pick([["학교", "도서관"], ["집", "공원"], ["역", "박물관"], ["시청", "체육관"], ["버스 정류장", "수영장"]]);
        const toReal = r.bool(0.6);
        if (toReal) {
          return numeric({
            prompt: `축척이 $1 : ${scale}$인 지도에서 ${josa(p, "과/와")} ${q} 사이의 거리가 ${c} cm예요. 실제 거리는 몇 km일까요?${Number.isInteger(real) ? "" : " 소수로 답하세요."}`,
            answer: real,
            unit: "km",
            hints: [`지도에서 1 cm는 실제로 ${comma(scale)} cm예요.`, "100 cm = 1 m, 1000 m = 1 km로 단위를 바꿔요."],
            explain: `$${c} \\times ${scale} = ${c * scale}\\text{ (cm)}$이고, $${c * scale}\\text{ cm} = ${num((c * scale) / 100)}\\text{ m} = ${num(real)}\\text{ km}$예요.`,
          });
        }
        return numeric({
          prompt: `${p}에서 ${q}까지의 실제 거리는 ${num(real)} km예요. 축척이 $1 : ${scale}$인 지도에서 이 거리는 몇 cm로 나타날까요?`,
          answer: c,
          unit: "cm",
          hints: ["먼저 실제 거리를 cm로 바꿔요. 1 km = 100000 cm예요.", `지도에서의 길이는 실제 길이를 ${comma(scale)}으로 나눈 것이에요.`],
          explain: `$${num(real)}\\text{ km} = ${c * scale}\\text{ cm}$예요. $${c * scale} \\div ${scale} = ${c}$이므로 지도에서는 ${c} cm예요.`,
        });
      },
    },
    {
      id: "solid",
      title: "닮은 입체도형",
      level: 2,
      make: (r) => {
        const [m, n] = ratio(r);
        const k = r.int(1, 4);
        const j = r.int(2, 6);
        need(k !== j);
        const solid = r.pick(["원기둥", "원뿔"]);
        const askHeight = r.bool();
        const [g1, g2, g3, ans] = askHeight ? [m * k, m * j, n * k, n * j] : [m * j, m * k, n * j, n * k];
        const [w1, w2] = askHeight ? ["밑면의 반지름", "높이"] : ["높이", "밑면의 반지름"];
        return numeric({
          prompt: `닮은 두 ${solid} 가, 나가 있어요. 가의 ${josa(w1, "은/는")} ${g1} cm, ${josa(w2, "은/는")} ${g2} cm이고, 나의 ${josa(w1, "은/는")} ${g3} cm예요. 나의 ${josa(w2, "은/는")} 몇 cm일까요?`,
          answer: ans,
          unit: "cm",
          hints: [`두 ${solid}의 ${w1}끼리 비교해 닮음비를 구해요.`, "닮은 입체도형에서도 대응하는 선분의 길이의 비는 모두 같아요."],
          explain: `닮음비는 $${g1} : ${g3} = ${m} : ${n}$${josaOnly(n, "이에요/예요")}. $${m} : ${n} = ${g2} : x$에서 $${m}x = ${n * g2}$, $x = ${ans}$이므로 ${ans} cm예요.`,
        });
      },
    },
    {
      id: "always-similar",
      title: "항상 닮은 도형 세기",
      level: 2,
      make: (r) => {
        const k = r.int(1, 4);
        const yes = r.sample(ALWAYS, k);
        const no = r.sample(NOT_ALWAYS, 5 - k);
        const list = r.shuffle([...yes, ...no]);
        const hit = list.filter((s) => yes.includes(s));
        return numeric({
          prompt: `다음 가운데 **항상** 닮은 도형인 것은 모두 몇 가지일까요?\n\n${list.join(", ")}`,
          answer: k,
          unit: "가지",
          hints: ["모양이 한 가지뿐인 도형은 크기가 달라도 항상 닮음이에요.", "직사각형은 가로와 세로의 비가, 마름모와 이등변삼각형은 각의 크기가 서로 다를 수 있어요."],
          explain: `원, 변의 개수가 같은 정다각형, 직각이등변삼각형은 모양이 한 가지뿐이라 항상 닮음이에요. 여기서는 ${hit.join(", ")}의 ${k}가지예요. 나머지는 각의 크기나 변의 길이의 비가 서로 다를 수 있어요.`,
        });
      },
    },
    {
      id: "quad-angle",
      title: "닮은 사각형의 각",
      level: 3,
      make: (r) => {
        const xs = [0, 1, 2].map(() => r.int(13, 25) * 5);
        const d = 360 - xs[0] - xs[1] - xs[2];
        need(d >= 55 && d <= 130 && new Set([...xs, d]).size === 4);
        const angles = [...xs, d];
        const first = ["A", "B", "C", "D"];
        const second = ["E", "F", "G", "H"];
        const askIdx = r.int(0, 3);
        const askSecond = r.bool();
        const given = [0, 1, 2, 3].filter((i) => i !== askIdx).map((i) => ({ i, inSecond: r.bool() }));
        need(given.some((g) => g.inSecond !== askSecond));
        const name = (i: number, inSecond: boolean) => `\\angle ${(inSecond ? second : first)[i]}`;
        const ask = name(askIdx, askSecond);
        const own = askSecond ? "EFGH" : "ABCD";
        const moved = given.filter((g) => g.inSecond !== askSecond);
        return numeric({
          prompt: `$\\square ABCD \\backsim \\square EFGH$이고 ${given.map((g) => `$${name(g.i, g.inSecond)} = ${angles[g.i]}°$`).join(", ")}예요. $${ask}$는 몇 도일까요?`,
          answer: angles[askIdx],
          unit: "°",
          hints: ["닮은 도형에서 대응각의 크기는 서로 같아요. A↔E, B↔F, C↔G, D↔H예요.", "사각형의 네 내각의 크기의 합은 $360°$예요."],
          explain: `대응각의 크기는 같으므로 ${moved.map((g) => `$${name(g.i, askSecond)} = ${name(g.i, g.inSecond)} = ${angles[g.i]}°$`).join(", ")}예요. $\\square ${own}$의 네 내각의 합은 $360°$이므로 $${ask} = 360° - (${given.map((g) => `${angles[g.i]}°`).join(" + ")}) = ${angles[askIdx]}°$예요.`,
        });
      },
    },
    {
      id: "longest-shortest",
      title: "가장 긴 변과 가장 짧은 변",
      level: 3,
      make: (r) => {
        const [m, n] = ratio(r);
        const p = r.int(2, 6);
        const q = p + r.int(1, 3);
        const w = q + r.int(1, 3);
        need(p + q > w && m * w !== n * p);
        const sides = r.shuffle([
          ["AB", m * p],
          ["BC", m * q],
          ["CA", m * w],
        ] as [string, number][]);
        const askShort = r.bool();
        const [gWord, gv, aWord, av] = askShort ? ["가장 긴", n * w, "가장 짧은", n * p] : ["가장 짧은", n * p, "가장 긴", n * w];
        return numeric({
          prompt: `$\\triangle ABC$에서 ${sides.map(([s, v]) => `$${seg(s)} = ${cm(v)}$`).join(", ")}예요. $\\triangle ABC$와 닮은 삼각형 DEF의 ${gWord} 변의 길이가 ${gv} cm일 때, 삼각형 DEF의 ${aWord} 변의 길이는 몇 cm일까요?`,
          answer: av,
          unit: "cm",
          hints: ["닮은 두 삼각형에서 가장 긴 변끼리, 가장 짧은 변끼리 대응해요.", `$\\triangle ABC$의 ${gWord} 변과 비교해 닮음비를 구해요.`],
          explain: `$\\triangle ABC$의 ${gWord} 변은 ${askShort ? m * w : m * p} cm이므로 닮음비는 $${askShort ? m * w : m * p} : ${gv} = ${m} : ${n}$${josaOnly(n, "이에요/예요")}. $\\triangle ABC$의 ${aWord} 변은 ${askShort ? m * p : m * w} cm이므로 $${m} : ${n} = ${askShort ? m * p : m * w} : x$에서 $x = ${av}$, 곧 ${av} cm예요.`,
        });
      },
    },
  ],
};
export default set;
