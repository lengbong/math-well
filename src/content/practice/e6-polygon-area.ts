import type { PracticeSet } from "@/content/types";
import { josa, josaOnly, need, numeric, type Rng } from "@/lib/practice";

interface Shape {
  /** "밑변이 6 cm, 높이가 4 cm인 삼각형" */
  text: string;
  name: string;
  area: number;
  /** 넓이를 구하는 식(KaTeX) */
  tex: string;
}
function triangle(r: Rng): Shape {
  const b = r.int(4, 16);
  const h = r.int(3, 12);
  need((b * h) % 2 === 0 && b !== h);
  return { text: `밑변이 ${b} cm, 높이가 ${h} cm인 삼각형`, name: "삼각형", area: (b * h) / 2, tex: `${b} \\times ${h} \\div 2 = ${(b * h) / 2}` };
}
function parallelogram(r: Rng): Shape {
  const b = r.int(4, 14);
  const h = r.int(3, 11);
  need(b !== h);
  return { text: `밑변이 ${b} cm, 높이가 ${h} cm인 평행사변형`, name: "평행사변형", area: b * h, tex: `${b} \\times ${h} = ${b * h}` };
}
function rhombus(r: Rng): Shape {
  const p = r.int(4, 16);
  const q = r.int(3, 14);
  need((p * q) % 2 === 0 && p !== q);
  return { text: `두 대각선이 ${p} cm, ${q} cm인 마름모`, name: "마름모", area: (p * q) / 2, tex: `${p} \\times ${q} \\div 2 = ${(p * q) / 2}` };
}
function trapezoid(r: Rng): Shape {
  const a = r.int(3, 10);
  const b = a + r.int(2, 8);
  const h = r.int(3, 10);
  need(((a + b) * h) % 2 === 0);
  return { text: `윗변이 ${a} cm, 아랫변이 ${b} cm, 높이가 ${h} cm인 사다리꼴`, name: "사다리꼴", area: ((a + b) * h) / 2, tex: `(${a} + ${b}) \\times ${h} \\div 2 = ${((a + b) * h) / 2}` };
}

const set: PracticeSet = {
  conceptId: "e6-polygon-area",
  templates: [
    {
      id: "parallelogram-area",
      title: "평행사변형의 넓이",
      level: 1,
      make: (r) => {
        const b = r.int(4, 15);
        const h = r.int(3, 12);
        const side = h + r.int(1, 3);
        need(b !== h && b !== side);
        return numeric({
          prompt: `밑변이 ${b} cm, 높이가 ${h} cm이고 비스듬한 옆변이 ${side} cm인 평행사변형이 있어요. 이 평행사변형의 넓이는 몇 cm²일까요?`,
          answer: b * h,
          unit: "cm²",
          hints: ["(평행사변형의 넓이) = (밑변) × (높이)예요.", "높이는 밑변과 수직으로 잰 길이예요. 비스듬한 옆변은 쓰지 않아요."],
          explain: `밑변과 높이를 곱해요. $${b} \\times ${h} = ${b * h}$이니 넓이는 ${b * h} cm²예요. 옆변 ${side} cm는 높이가 아니라서 곱하지 않아요.`,
        });
      },
    },
    {
      id: "triangle-area",
      title: "삼각형의 넓이",
      level: 1,
      make: (r) => {
        const b = r.int(4, 18);
        const h = r.int(3, 14);
        need((b * h) % 2 === 0 && b !== h);
        return numeric({
          prompt: `밑변이 ${b} cm, 높이가 ${h} cm인 삼각형의 넓이는 몇 cm²일까요?`,
          answer: (b * h) / 2,
          unit: "cm²",
          hints: ["똑같은 삼각형 두 개를 붙이면 밑변과 높이가 같은 평행사변형이 돼요.", "(삼각형의 넓이) = (밑변) × (높이) ÷ 2예요."],
          explain: `두 개를 붙인 평행사변형의 넓이가 $${b} \\times ${h} = ${b * h}$(cm²)이고, 삼각형은 그 절반이니 $${b * h} \\div 2 = ${(b * h) / 2}$(cm²)예요.`,
        });
      },
    },
    {
      id: "trapezoid-area",
      title: "사다리꼴의 넓이",
      level: 1,
      make: (r) => {
        const a = r.int(3, 11);
        const b = a + r.int(2, 9);
        const h = r.int(3, 12);
        need(((a + b) * h) % 2 === 0);
        return numeric({
          prompt: `윗변이 ${a} cm, 아랫변이 ${b} cm, 높이가 ${h} cm인 사다리꼴의 넓이는 몇 cm²일까요?`,
          answer: ((a + b) * h) / 2,
          unit: "cm²",
          hints: ["윗변과 아랫변을 먼저 더해요.", "(사다리꼴의 넓이) = ((윗변) + (아랫변)) × (높이) ÷ 2예요."],
          explain: `$(${a} + ${b}) \\times ${h} \\div 2 = ${a + b} \\times ${h} \\div 2 = ${((a + b) * h) / 2}$이니 넓이는 ${((a + b) * h) / 2} cm²예요.`,
        });
      },
    },
    {
      id: "rhombus-diagonal",
      title: "마름모의 숨은 대각선",
      level: 2,
      make: (r) => {
        const p = r.int(4, 18);
        const q = r.int(3, 16);
        need((p * q) % 2 === 0 && p !== q);
        const area = (p * q) / 2;
        return numeric({
          prompt: `넓이가 ${area} cm²인 마름모의 한 대각선이 ${p} cm예요. 다른 대각선은 몇 cm일까요?`,
          answer: q,
          unit: "cm",
          hints: ["(마름모의 넓이) = (한 대각선) × (다른 대각선) ÷ 2예요.", "마름모를 감싼 직사각형의 넓이는 마름모의 2배예요. 그 넓이부터 구해요."],
          explain: `마름모를 감싼 직사각형의 넓이는 $${area} \\times 2 = ${area * 2}$(cm²)예요. 직사각형의 한 변이 ${p} cm이니 다른 대각선은 $${area * 2} \\div ${p} = ${q}$(cm)예요.`,
        });
      },
    },
    {
      id: "triangle-missing-length",
      title: "넓이로 삼각형의 높이·밑변 구하기",
      level: 2,
      make: (r) => {
        const b = r.int(4, 18);
        const h = r.int(3, 15);
        need((b * h) % 2 === 0 && b !== h);
        const area = (b * h) / 2;
        const askH = r.bool();
        const [known, knownName, ans, ansName] = askH ? [b, "밑변", h, "높이"] : [h, "높이", b, "밑변"];
        return numeric({
          prompt: `넓이가 ${area} cm²인 삼각형의 ${josa(knownName, "이/가")} ${known} cm예요. 이 삼각형의 ${josa(ansName, "은/는")} 몇 cm일까요?`,
          answer: ans,
          unit: "cm",
          hints: ["(밑변) × (높이)는 삼각형 넓이의 2배예요.", `넓이의 2배를 ${knownName} ${josa(known, "으로/로")} 나눠요.`],
          explain: `(밑변) × (높이)는 넓이의 2배인 $${area} \\times 2 = ${area * 2}$${josaOnly(area * 2, "이에요/예요")}. ${josa(knownName, "이/가")} ${known} cm이니 ${josa(ansName, "은/는")} $${area * 2} \\div ${known} = ${ans}$(cm)예요.`,
        });
      },
    },
    {
      id: "area-difference",
      title: "두 도형의 넓이 비교",
      level: 2,
      make: (r) => {
        const [ma, mb] = r.sample([triangle, parallelogram, rhombus, trapezoid], 2);
        const [a, b] = [ma(r), mb(r)];
        const diff = Math.abs(a.area - b.area);
        need(diff >= 2 && diff <= 30);
        const big = a.area > b.area ? a : b;
        return numeric({
          prompt: `${josa(a.text, "과/와")} ${josa(b.text, "이/가")} 있어요. 두 도형의 넓이의 차는 몇 cm²일까요?`,
          answer: diff,
          unit: "cm²",
          hints: ["두 도형의 넓이를 각각 구해요.", "큰 넓이에서 작은 넓이를 빼요."],
          explain: `${a.name}의 넓이는 $${a.tex}$(cm²), ${b.name}의 넓이는 $${b.tex}$(cm²)예요. ${josa(big.name, "이/가")} 더 넓고, 차는 $${Math.max(a.area, b.area)} - ${Math.min(a.area, b.area)} = ${diff}$(cm²)예요.`,
        });
      },
    },
    {
      id: "area-from-perimeter",
      title: "둘레로 넓이 구하기",
      level: 2,
      make: (r) => {
        if (r.bool()) {
          const s = r.int(4, 15);
          return numeric({
            prompt: `둘레가 ${4 * s} cm인 정사각형의 넓이는 몇 cm²일까요?`,
            answer: s * s,
            unit: "cm²",
            hints: ["정사각형은 네 변의 길이가 모두 같아요. 한 변의 길이부터 구해요.", "(정사각형의 넓이) = (한 변) × (한 변)이에요."],
            explain: `한 변은 $${4 * s} \\div 4 = ${s}$(cm)예요. 넓이는 $${s} \\times ${s} = ${s * s}$(cm²)예요.`,
          });
        }
        const w = r.int(5, 16);
        const h = r.int(3, 12);
        need(w > h);
        const per = 2 * (w + h);
        return numeric({
          prompt: `둘레가 ${per} cm이고 가로가 ${w} cm인 직사각형의 넓이는 몇 cm²일까요?`,
          answer: w * h,
          unit: "cm²",
          hints: ["(가로) + (세로)는 둘레의 절반이에요.", "세로를 구한 다음 (가로) × (세로)를 계산해요."],
          explain: `(가로) + (세로)는 $${per} \\div 2 = ${w + h}$(cm)이니 세로는 $${w + h} - ${w} = ${h}$(cm)예요. 넓이는 $${w} \\times ${h} = ${w * h}$(cm²)예요.`,
        });
      },
    },
    {
      id: "trapezoid-missing-side",
      title: "사다리꼴의 숨은 변",
      level: 3,
      make: (r) => {
        const a = r.int(3, 11);
        const b = a + r.int(2, 9);
        const h = r.int(4, 12);
        need(((a + b) * h) % 2 === 0);
        const area = ((a + b) * h) / 2;
        const askTop = r.bool();
        const [known, knownName, ans, ansName] = askTop ? [b, "아랫변", a, "윗변"] : [a, "윗변", b, "아랫변"];
        return numeric({
          prompt: `넓이가 ${area} cm²인 사다리꼴의 높이가 ${h} cm, ${josa(knownName, "이/가")} ${known} cm예요. 이 사다리꼴의 ${josa(ansName, "은/는")} 몇 cm일까요?`,
          answer: ans,
          unit: "cm",
          hints: ["똑같은 사다리꼴 두 개를 붙인 평행사변형의 넓이는 사다리꼴의 2배예요.", "그 평행사변형의 밑변이 (윗변) + (아랫변)이에요. 넓이의 2배를 높이로 나눠요."],
          explain: `(윗변 + 아랫변) × (높이)는 넓이의 2배인 $${area} \\times 2 = ${area * 2}$${josaOnly(area * 2, "이에요/예요")}. 높이가 ${h} cm이니 윗변과 아랫변의 합은 $${area * 2} \\div ${h} = ${a + b}$(cm)이고, ${josa(ansName, "은/는")} $${a + b} - ${known} = ${ans}$(cm)예요.`,
        });
      },
    },
    {
      id: "parallelogram-two-heights",
      title: "밑변을 바꾼 평행사변형의 높이",
      level: 3,
      make: (r) => {
        const a = r.int(6, 20);
        const b = r.int(5, 18);
        const h1 = r.int(3, b - 1);
        need(a !== b && (a * h1) % b === 0);
        const h2 = (a * h1) / b;
        need(h2 !== h1 && h2 >= 3);
        const area = a * h1;
        return numeric({
          prompt: `이웃한 두 변이 ${a} cm, ${b} cm인 평행사변형이 있어요. ${a} cm인 변을 밑변으로 하면 높이가 ${h1} cm예요. ${b} cm인 변을 밑변으로 하면 높이는 몇 cm일까요?`,
          answer: h2,
          unit: "cm",
          hints: ["어느 변을 밑변으로 해도 넓이는 같아요. 먼저 넓이를 구해요.", `넓이를 새 밑변 ${josa(b, "으로/로")} 나누면 그때의 높이예요.`],
          explain: `넓이는 $${a} \\times ${h1} = ${area}$(cm²)예요. 밑변을 ${b} cm로 바꿔도 넓이는 그대로이니 높이는 $${area} \\div ${b} = ${h2}$(cm)예요.`,
        });
      },
    },
    {
      id: "land-minus-shape",
      title: "도형을 빼고 남은 넓이",
      level: 3,
      make: (r) => {
        const w = r.int(8, 20);
        const h = r.int(6, 15);
        need(w > h);
        const p = r.int(4, w - 2);
        const q = r.int(3, h - 1);
        need((p * q) % 2 === 0);
        const t = r.pick([
          { land: "밭", inner: `밑변이 ${p} m, 높이가 ${q} m인 삼각형 모양의 꽃밭`, name: "꽃밭", rest: "꽃밭을 뺀 나머지 밭" },
          { land: "공원", inner: `두 대각선이 ${p} m, ${q} m인 마름모 모양의 연못`, name: "연못", rest: "연못을 뺀 나머지 공원" },
          { land: "마당", inner: `밑변이 ${p} m, 높이가 ${q} m인 삼각형 모양의 텃밭`, name: "텃밭", rest: "텃밭을 뺀 나머지 마당" },
          { land: "운동장", inner: `두 대각선이 ${p} m, ${q} m인 마름모 모양의 잔디밭`, name: "잔디밭", rest: "잔디밭을 뺀 나머지 운동장" },
        ]);
        const inner = (p * q) / 2;
        return numeric({
          prompt: `가로 ${w} m, 세로 ${h} m인 직사각형 모양의 ${t.land} 안에 ${josa(t.inner, "이/가")} 있어요. ${t.rest}의 넓이는 몇 m²일까요?`,
          answer: w * h - inner,
          unit: "m²",
          hints: [`직사각형 모양 ${t.land} 전체의 넓이를 구해요.`, `${t.name}의 넓이를 구해서 전체에서 빼요. 삼각형과 마름모는 모두 곱한 다음 2로 나눠요.`],
          explain: `전체는 $${w} \\times ${h} = ${w * h}$(m²)이고, ${josa(t.name, "은/는")} $${p} \\times ${q} \\div 2 = ${inner}$(m²)예요. 나머지는 $${w * h} - ${inner} = ${w * h - inner}$(m²)예요.`,
        });
      },
    },
  ],
};
export default set;
