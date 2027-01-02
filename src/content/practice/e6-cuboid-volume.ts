import type { PracticeSet } from "@/content/types";
import { comma, josa, need, numeric, pickOne, type Rng } from "@/lib/practice";

/** 서로 다른 세 길이(가로, 세로, 높이) */
function dims(r: Rng, lo: number, hi: number): [number, number, number] {
  const [a, b, c] = [r.int(lo, hi), r.int(lo, hi), r.int(lo, hi)];
  need(new Set([a, b, c]).size === 3);
  return [a, b, c];
}
const CUBES = ["정육면체", "정육면체 모양 상자", "정육면체 모양 나무토막", "정육면체 모양 얼음", "정육면체 모양 선물 상자"];
const BOXES = ["직육면체", "직육면체 모양 상자", "직육면체 모양 나무토막", "직육면체 모양 필통", "직육면체 모양 어항"];
const BIG = ["창고", "물탱크", "컨테이너", "수영장"];

const set: PracticeSet = {
  conceptId: "e6-cuboid-volume",
  templates: [
    {
      id: "volume",
      title: "직육면체의 부피",
      level: 1,
      make: (r) => {
        const [a, b, c] = dims(r, 2, 12);
        const box = r.pick(BOXES);
        return numeric({
          prompt: `가로 ${a} cm, 세로 ${b} cm, 높이 ${c} cm인 ${box}의 부피는 몇 cm³일까요?`,
          answer: a * b * c,
          unit: "cm³",
          hints: ["(직육면체의 부피) = (가로) × (세로) × (높이)예요.", `먼저 한 층에 놓이는 쌓기나무의 수 $${a} \\times ${b}$부터 구해요.`],
          explain: `(부피) = (가로) × (세로) × (높이)예요. $${a} \\times ${b} \\times ${c} = ${a * b * c}$이니 부피는 ${comma(a * b * c)} cm³예요.`,
        });
      },
    },
    {
      id: "cube",
      title: "정육면체의 부피",
      level: 1,
      make: (r) => {
        const n = r.int(2, 12);
        const cube = r.pick(CUBES);
        return numeric({
          prompt: `한 모서리가 ${n} cm인 ${cube}의 부피는 몇 cm³일까요?`,
          answer: n ** 3,
          unit: "cm³",
          hints: ["정육면체는 가로, 세로, 높이가 모두 같아요.", `한 모서리의 길이 ${josa(n, "을/를")} 세 번 곱해요.`],
          explain: `정육면체는 가로, 세로, 높이가 모두 ${n} cm예요. $${n} \\times ${n} \\times ${n} = ${n ** 3}$이니 부피는 ${comma(n ** 3)} cm³예요.`,
        });
      },
    },
    {
      id: "layers",
      title: "쌓기나무로 부피 세기",
      level: 1,
      make: (r) => {
        const [a, b, c] = dims(r, 2, 9);
        return numeric({
          prompt: `부피가 1 cm³인 쌓기나무를 한 줄에 ${a}개씩 ${b}줄로 놓아 한 층을 만들고, 똑같이 ${c}층으로 쌓았어요. 쌓은 직육면체의 부피는 몇 cm³일까요?`,
          answer: a * b * c,
          unit: "cm³",
          hints: ["한 층에 놓인 쌓기나무가 몇 개인지 먼저 구해요.", "(쌓기나무의 수) = (한 층의 개수) × (층 수)이고, 쌓기나무 1개가 1 cm³예요."],
          explain: `한 층에 $${a} \\times ${b} = ${a * b}$(개)씩 ${c}층이니 쌓기나무는 $${a * b} \\times ${c} = ${a * b * c}$(개)예요. 쌓기나무 1개가 1 cm³이니 부피는 ${comma(a * b * c)} cm³예요.`,
        });
      },
    },
    {
      id: "missing-length",
      title: "모르는 길이 찾기",
      level: 2,
      make: (r) => {
        const [a, b, c] = dims(r, 2, 12);
        const names = ["가로", "세로", "높이"];
        const i = r.int(0, 2);
        const vals = [a, b, c];
        const known = [0, 1, 2].filter((k) => k !== i);
        const V = a * b * c;
        const base = vals[known[0]] * vals[known[1]];
        return numeric({
          prompt: `부피가 ${comma(V)} cm³인 직육면체의 ${names[known[0]]}가 ${vals[known[0]]} cm, ${names[known[1]]}가 ${vals[known[1]]} cm예요. ${names[i]}는 몇 cm일까요?`,
          answer: vals[i],
          unit: "cm",
          hints: ["(부피) = (가로) × (세로) × (높이)예요.", `아는 두 길이를 곱한 다음, 부피를 그 수로 나눠요.`],
          explain: `아는 두 길이의 곱은 ${josa(`$${vals[known[0]]} \\times ${vals[known[1]]} = ${base}$`, "이에요/예요")}. $${V} \\div ${base} = ${vals[i]}$이니 ${names[i]}는 ${vals[i]} cm예요.`,
        });
      },
    },
    {
      id: "unit-change",
      title: "m³와 cm³",
      level: 2,
      make: (r) => {
        const n = r.int(2, 30);
        const toCm = r.bool();
        return toCm
          ? pickOne({
              prompt: `${n} m³는 몇 cm³일까요?`,
              choices: [n * 100, n * 10000, n * 1000000, n * 100000000].map((x) => `${comma(x)} cm³`),
              correct: `${comma(n * 1000000)} cm³`,
              hints: ["1 m = 100 cm예요. 부피는 가로, 세로, 높이 세 방향 모두 100배가 돼요.", "1 m³ = 1,000,000 cm³예요."],
              explain: `1 m³는 한 모서리가 100 cm인 정육면체의 부피라서 $100 \\times 100 \\times 100 = 1000000$(cm³)이에요. 그래서 ${n} m³는 ${comma(n * 1000000)} cm³예요.`,
            })
          : numeric({
              prompt: `${comma(n * 1000000)} cm³는 몇 m³일까요?`,
              answer: n,
              unit: "m³",
              hints: ["1 m³ = 1,000,000 cm³예요.", "1,000,000 cm³가 몇 번 들어가는지 세어 봐요."],
              explain: `1 m³ = 1,000,000 cm³예요. ${comma(n * 1000000)} cm³는 1,000,000 cm³의 ${n}배이니 ${n} m³예요.`,
            });
      },
    },
    {
      id: "difference",
      title: "두 상자의 부피 차",
      level: 2,
      make: (r) => {
        const [a, b, c] = dims(r, 2, 10);
        const [d, e, f] = dims(r, 2, 10);
        const [v1, v2] = [a * b * c, d * e * f];
        need(v1 !== v2 && Math.abs(v1 - v2) <= 200 && a + b + c !== d + e + f);
        return numeric({
          prompt: `상자 가는 가로 ${a} cm, 세로 ${b} cm, 높이 ${c} cm이고, 상자 나는 가로 ${d} cm, 세로 ${e} cm, 높이 ${f} cm예요. 두 상자의 부피의 차는 몇 cm³일까요?`,
          answer: Math.abs(v1 - v2),
          unit: "cm³",
          hints: ["두 상자의 부피를 각각 구해요.", "큰 부피에서 작은 부피를 빼요."],
          explain: `상자 가는 $${a} \\times ${b} \\times ${c} = ${v1}$(cm³), 상자 나는 $${d} \\times ${e} \\times ${f} = ${v2}$(cm³)예요. 상자 ${v1 > v2 ? "가" : "나"}가 $${Math.max(v1, v2)} - ${Math.min(v1, v2)} = ${Math.abs(v1 - v2)}$(cm³) 더 커요.`,
        });
      },
    },
    {
      id: "mixed-units",
      title: "단위가 섞인 부피",
      level: 2,
      make: (r) => {
        const cm = r.pick([50, 200, 300, 400, 500]);
        const x = r.int(1, 6);
        const y = r.int(1, 6);
        need(x !== y && (x * y * cm) % 100 === 0 && cm / 100 !== x && cm / 100 !== y);
        const pos = r.int(0, 2);
        const names = ["가로", "세로", "높이"];
        const lens = [`${x} m`, `${y} m`];
        lens.splice(pos, 0, `${cm} cm`);
        const inM = cm / 100;
        const ans = (x * y * cm) / 100;
        const factors = [String(x), String(y)];
        factors.splice(pos, 0, String(inM));
        return numeric({
          prompt: `${names.map((nm, i) => `${nm} ${lens[i]}`).join(", ")}인 직육면체 모양 ${r.pick(BIG)}의 부피는 몇 m³일까요?`,
          answer: ans,
          unit: "m³",
          hints: ["곱하기 전에 단위를 모두 m로 맞춰요.", `${cm} cm는 몇 m일까요? 100 cm = 1 m예요.`],
          explain: `${cm} cm = ${inM} m로 단위를 맞춰요. $${factors.join(" \\times ")} = ${ans}$이니 부피는 ${ans} m³예요.`,
        });
      },
    },
    {
      id: "stretch",
      title: "길이를 늘이면 부피는?",
      level: 3,
      make: (r) => {
        const [a, b, c] = dims(r, 2, 9);
        const k = r.pick([2, 3]);
        const which = r.pick([
          [0],
          [1],
          [2],
          [0, 1],
          [0, 2],
          [1, 2],
          [0, 1, 2],
        ]);
        const names = ["가로", "세로", "높이"];
        const after = [a, b, c].map((v, i) => (which.includes(i) ? v * k : v));
        const said = which.length === 3 ? "가로, 세로, 높이를 모두" : which.length === 2 ? `${names[which[0]]}와 ${names[which[1]]}를 각각` : `${names[which[0]]}만`;
        const V = after[0] * after[1] * after[2];
        return numeric({
          prompt: `가로 ${a} cm, 세로 ${b} cm, 높이 ${c} cm인 직육면체가 있어요. ${said} ${k}배로 늘인 직육면체의 부피는 몇 cm³일까요?`,
          answer: V,
          unit: "cm³",
          hints: ["늘인 뒤의 가로, 세로, 높이를 먼저 구해요.", "(부피) = (가로) × (세로) × (높이)예요."],
          explain: `늘인 뒤에는 가로 ${after[0]} cm, 세로 ${after[1]} cm, 높이 ${after[2]} cm예요. $${after.join(" \\times ")} = ${V}$이니 부피는 ${comma(V)} cm³예요. 처음 부피 ${comma(a * b * c)} cm³의 ${k ** which.length}배예요.`,
        });
      },
    },
    {
      id: "small-cubes",
      title: "작은 정육면체로 채우기",
      level: 3,
      make: (r) => {
        const k = r.int(2, 5);
        const [a, b, c] = dims(r, 2, 6);
        return numeric({
          prompt: `가로 ${a * k} cm, 세로 ${b * k} cm, 높이 ${c * k} cm인 직육면체 모양 상자에 한 모서리가 ${k} cm인 정육면체 모양 쌓기나무를 빈틈없이 가득 채우려고 해요. 쌓기나무는 몇 개 들어갈까요?`,
          answer: a * b * c,
          unit: "개",
          hints: [`가로, 세로, 높이 방향으로 쌓기나무가 각각 몇 개씩 놓이는지 구해요. 가로에는 $${a * k} \\div ${k}$개예요.`, "세 방향의 개수를 모두 곱해요."],
          explain: `가로에 $${a * k} \\div ${k} = ${a}$(개), 세로에 $${b * k} \\div ${k} = ${b}$(개), 높이에 $${c * k} \\div ${k} = ${c}$(층)이 놓여요. 그래서 $${a} \\times ${b} \\times ${c} = ${a * b * c}$(개)가 들어가요.`,
        });
      },
    },
  ],
};
export default set;
