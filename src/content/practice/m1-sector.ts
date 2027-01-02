import type { PracticeSet } from "@/content/types";
import { choice, frac, josa, need, numeric } from "@/lib/practice";

const ANGLES = [30, 36, 40, 45, 60, 72, 90, 120, 135, 144, 150, 180, 216, 240, 270];
const BOX = "□에 알맞은 수를 쓰세요.";
const cm2 = "\\text{cm}^2";
const NAMES = ["하린", "준우", "서아", "도윤", "지유", "민재"];

const set: PracticeSet = {
  conceptId: "m1-sector",
  templates: [
    {
      id: "proportional",
      title: "중심각에 정비례",
      level: 1,
      make: (r) => {
        const a = r.pick([20, 25, 30, 35, 40, 45, 50, 60]);
        const k = r.int(2, 5);
        const p = r.int(2, 12);
        need(a * k <= 300);
        const arc = r.bool();
        const what = arc ? "호의 길이" : "넓이";
        const u = arc ? "cm" : "cm²";
        const uTex = arc ? "\\text{cm}" : cm2;
        if (r.bool()) {
          return numeric({
            prompt: `한 원에서 중심각이 ${a}°인 부채꼴의 ${what}가 $${p}\\,${uTex}$예요. 같은 원에서 중심각이 ${a * k}°인 부채꼴의 ${what}는 몇 ${u}일까요?`,
            answer: p * k,
            unit: u,
            hints: [`한 원에서 부채꼴의 ${what}는 중심각의 크기에 정비례해요.`, `먼저 $${a * k} \\div ${a}$의 값으로 중심각이 몇 배가 되었는지 알아봐요.`],
            explain: `$${a * k} \\div ${a} = ${k}$이니 중심각이 ${k}배예요. ${what}도 중심각에 정비례하므로 $${p} \\times ${k} = ${p * k}\\,(${uTex})$예요.`,
          });
        }
        return numeric({
          prompt: `한 원에서 중심각이 ${a * k}°인 부채꼴의 ${what}가 $${p * k}\\,${uTex}$예요. 같은 원에서 중심각이 ${a}°인 부채꼴의 ${what}는 몇 ${u}일까요?`,
          answer: p,
          unit: u,
          hints: [`한 원에서 부채꼴의 ${what}는 중심각의 크기에 정비례해요.`, `먼저 $${a * k} \\div ${a}$의 값으로 중심각이 몇 분의 1이 되었는지 알아봐요.`],
          explain: `$${a * k} \\div ${a} = ${k}$이니 중심각이 $\\frac{1}{${k}}$배예요. ${what}도 중심각에 정비례하므로 $${p * k} \\div ${k} = ${p}\\,(${uTex})$예요.`,
        });
      },
    },
    {
      id: "arc-length",
      title: "호의 길이 구하기",
      level: 1,
      make: (r) => {
        const rad = r.int(2, 18);
        const x = r.pick(ANGLES);
        need((2 * rad * x) % 360 === 0);
        const k = (2 * rad * x) / 360;
        return numeric({
          prompt: `반지름이 ${rad} cm, 중심각이 ${x}°인 부채꼴의 호의 길이는 $\\square\\pi$ cm예요. ${BOX}`,
          answer: k,
          unit: "π",
          hints: ["원의 둘레 $2\\pi r$을 먼저 구해요.", `중심각이 ${x}°인 부채꼴은 원 전체의 $\\frac{${x}}{360}$이에요.`],
          explain: `$2\\pi \\times ${rad} \\times \\frac{${x}}{360} = ${2 * rad}\\pi \\times ${frac(x, 360)} = ${k}\\pi\\,(\\text{cm})$예요.`,
        });
      },
    },
    {
      id: "area",
      title: "부채꼴의 넓이 구하기",
      level: 1,
      make: (r) => {
        const rad = r.int(2, 12);
        const x = r.pick(ANGLES);
        need((rad * rad * x) % 360 === 0);
        const k = (rad * rad * x) / 360;
        return numeric({
          prompt: `반지름이 ${rad} cm, 중심각이 ${x}°인 부채꼴의 넓이는 $\\square\\pi\\,${cm2}$예요. ${BOX}`,
          answer: k,
          unit: "π",
          hints: ["원의 넓이 $\\pi r^2$을 먼저 구해요. $r^2$은 반지름 × 반지름이에요.", `중심각이 ${x}°인 부채꼴은 원 전체의 $\\frac{${x}}{360}$이에요.`],
          explain: `$\\pi \\times ${rad}^2 \\times \\frac{${x}}{360} = ${rad * rad}\\pi \\times ${frac(x, 360)} = ${k}\\pi\\,(${cm2})$예요.`,
        });
      },
    },
    {
      id: "area-from-arc",
      title: "호의 길이로 넓이 구하기",
      level: 2,
      make: (r) => {
        const rad = r.int(3, 14);
        const l = r.int(2, 12);
        need((rad * l) % 2 === 0 && l < 2 * rad);
        return numeric({
          prompt: `반지름이 ${rad} cm, 호의 길이가 $${l}\\pi$ cm인 부채꼴의 넓이는 $\\square\\pi\\,${cm2}$예요. ${BOX}`,
          answer: (rad * l) / 2,
          unit: "π",
          hints: ["중심각을 몰라도 돼요. 반지름과 호의 길이로 넓이를 구하는 식을 떠올려요.", "$S = \\frac{1}{2} r l$"],
          explain: `$S = \\frac{1}{2} \\times ${rad} \\times ${l}\\pi = ${(rad * l) / 2}\\pi\\,(${cm2})$예요.`,
        });
      },
    },
    {
      id: "find-angle",
      title: "중심각 구하기",
      level: 2,
      make: (r) => {
        const rad = r.int(3, 12);
        const x = r.pick(ANGLES);
        if (r.bool()) {
          need((2 * rad * x) % 360 === 0);
          const k = (2 * rad * x) / 360;
          return numeric({
            prompt: `반지름이 ${rad} cm이고 호의 길이가 $${k}\\pi$ cm인 부채꼴의 중심각의 크기는 몇 도일까요?`,
            answer: x,
            unit: "°",
            hints: [`원의 둘레는 $2\\pi \\times ${rad} = ${2 * rad}\\pi$ (cm)예요.`, "호의 길이가 원의 둘레의 몇 분의 몇인지 구해 360°에 곱해요."],
            explain: `원의 둘레는 $${2 * rad}\\pi$ cm이고, 호는 그 $\\frac{${k}}{${2 * rad}} = ${frac(k, 2 * rad)}$이에요. 중심각도 360°의 $${frac(k, 2 * rad)}$이므로 $360° \\times ${frac(k, 2 * rad)} = ${x}°$예요.`,
          });
        }
        need((rad * rad * x) % 360 === 0);
        const k = (rad * rad * x) / 360;
        return numeric({
          prompt: `반지름이 ${rad} cm이고 넓이가 $${k}\\pi\\,${cm2}$인 부채꼴의 중심각의 크기는 몇 도일까요?`,
          answer: x,
          unit: "°",
          hints: [`원의 넓이는 $\\pi \\times ${rad}^2 = ${rad * rad}\\pi$ ($${cm2}$)예요.`, "부채꼴의 넓이가 원의 넓이의 몇 분의 몇인지 구해 360°에 곱해요."],
          explain: `원의 넓이는 $${rad * rad}\\pi\\,${cm2}$이고, 부채꼴은 그 $\\frac{${k}}{${rad * rad}} = ${frac(k, rad * rad)}$이에요. 중심각도 360°의 $${frac(k, rad * rad)}$이므로 $360° \\times ${frac(k, rad * rad)} = ${x}°$예요.`,
        });
      },
    },
    {
      id: "proportional-reverse",
      title: "정비례로 중심각·원 전체 구하기",
      level: 2,
      make: (r) => {
        const arc = r.bool();
        const what = arc ? "호의 길이" : "넓이";
        const uTex = arc ? "\\text{cm}" : cm2;
        if (r.bool()) {
          const g = r.pick([10, 15, 20, 30]);
          const [i, j] = r.sample([1, 2, 3, 4, 5, 6, 7, 8], 2);
          const c = r.int(1, 4);
          need(g * i <= 300 && g * j <= 300 && c * i !== 1 && g % c === 0);
          return numeric({
            prompt: `한 원에서 중심각이 ${g * i}°인 부채꼴의 ${what}가 $${c * i}\\,${uTex}$예요. 같은 원에서 ${what}가 $${c * j}\\,${uTex}$인 부채꼴의 중심각의 크기는 몇 도일까요?`,
            answer: g * j,
            unit: "°",
            hints: [`한 원에서 부채꼴의 ${what}는 중심각의 크기에 정비례해요.`, `${what} $1\\,${uTex}$에 해당하는 중심각을 먼저 구해 보세요.`],
            explain: `${what} $${c * i}\\,${uTex}$에 중심각 ${g * i}°이니, $1\\,${uTex}$마다 중심각은 $${g * i}° \\div ${c * i} = ${frac(g, c)}°$예요. 그래서 $${frac(g, c)}° \\times ${c * j} = ${g * j}°$예요.`,
          });
        }
        const a = r.pick([20, 30, 36, 40, 45, 60, 72, 90, 120]);
        const p = r.int(2, 9);
        const n = 360 / a;
        return numeric({
          prompt: `한 원에서 중심각이 ${a}°인 부채꼴의 ${what}가 $${p}\\,${uTex}$예요. 이 원의 ${arc ? "둘레의 길이는 몇 cm" : "넓이는 몇 cm²"}일까요?`,
          answer: p * n,
          unit: arc ? "cm" : "cm²",
          hints: ["원은 중심각이 360°인 부채꼴이라고 생각할 수 있어요.", `360°는 ${a}°의 몇 배일까요?`],
          explain: `$360 \\div ${a} = ${n}$이니 원 전체는 이 부채꼴의 ${n}배예요. ${what}가 중심각에 정비례하므로 $${p} \\times ${n} = ${p * n}\\,(${uTex})$예요.`,
        });
      },
    },
    {
      id: "real-life",
      title: "시곗바늘과 피자",
      level: 2,
      make: (r) => {
        if (r.bool()) {
          const rad = r.pick([6, 9, 10, 12, 15, 18]);
          const m = r.pick([5, 10, 15, 20, 25, 30, 35, 40, 45, 50]);
          need((rad * m) % 30 === 0);
          const x = 6 * m;
          return numeric({
            prompt: `길이가 ${rad} cm인 분침이 ${m}분 동안 움직였어요. 분침의 끝이 지나간 길이는 $\\square\\pi$ cm예요. ${BOX}`,
            answer: (rad * m) / 30,
            unit: "π",
            hints: ["분침은 60분에 한 바퀴(360°) 돌아요.", `${m}분 동안 돈 각을 중심각으로 하는 부채꼴의 호의 길이를 구해요.`],
            explain: `${m}분 동안 분침은 $360° \\times \\frac{${m}}{60} = ${x}°$ 돌아요. 반지름이 ${rad} cm이니 $2\\pi \\times ${rad} \\times \\frac{${x}}{360} = ${(rad * m) / 30}\\pi\\,(\\text{cm})$예요.`,
          });
        }
        const rad = r.pick([6, 8, 10, 12, 14, 16, 18, 20]);
        const n = r.pick([4, 5, 6, 8, 9, 10, 12]);
        need((rad * rad) % n === 0);
        return numeric({
          prompt: `${r.pick(NAMES)}네 가족은 반지름이 ${rad} cm인 원 모양 피자를 똑같이 ${n}조각으로 나눴어요. 한 조각의 넓이는 $\\square\\pi\\,${cm2}$예요. ${BOX}`,
          answer: (rad * rad) / n,
          unit: "π",
          hints: [`한 조각은 중심각이 $360° \\div ${n}$인 부채꼴이에요.`, `원의 넓이를 구해 ${josa(n, "으로/로")} 나누어도 돼요.`],
          explain: `한 조각의 중심각은 $360° \\div ${n} = ${360 / n}°$예요. 피자 전체의 넓이는 $\\pi \\times ${rad}^2 = ${rad * rad}\\pi$이고, 한 조각은 그 $\\frac{1}{${n}}$이므로 $${rad * rad}\\pi \\div ${n} = ${(rad * rad) / n}\\pi\\,(${cm2})$예요.`,
        });
      },
    },
    {
      id: "radius-from-arc-area",
      title: "호의 길이와 넓이로 반지름 구하기",
      level: 3,
      make: (r) => {
        const rad = r.int(3, 15);
        const l = r.int(2, 12);
        need((rad * l) % 2 === 0 && l < 2 * rad && l !== rad);
        const s = (rad * l) / 2;
        return numeric({
          prompt: `호의 길이가 $${l}\\pi$ cm이고 넓이가 $${s}\\pi\\,${cm2}$인 부채꼴의 반지름의 길이는 몇 cm일까요?`,
          answer: rad,
          unit: "cm",
          hints: ["반지름과 호의 길이로 넓이를 구하는 식 $S = \\frac{1}{2} r l$을 써요.", `$\\frac{1}{2} \\times r \\times ${l}\\pi = ${s}\\pi$가 되는 r을 찾아요.`],
          explain: `$S = \\frac{1}{2} r l$에 넣으면 $\\frac{1}{2} \\times r \\times ${l}\\pi = ${s}\\pi$예요. 양쪽을 $\\pi$로 나누고 2를 곱하면 $${l} \\times r = ${2 * s}$이므로 $r = ${rad}$ (cm)예요.`,
        });
      },
    },
    {
      id: "perimeter-to-area",
      title: "둘레로 넓이 구하기",
      level: 3,
      make: (r) => {
        const rad = r.int(3, 14);
        const l = r.int(2, 12);
        need((rad * l) % 2 === 0 && l < 2 * rad);
        return numeric({
          prompt: `반지름이 ${rad} cm인 부채꼴의 둘레의 길이가 $(${2 * rad} + ${l}\\pi)$ cm예요. 이 부채꼴의 넓이는 $\\square\\pi\\,${cm2}$예요. ${BOX}`,
          answer: (rad * l) / 2,
          unit: "π",
          hints: ["부채꼴의 둘레는 반지름 두 개와 호 하나로 되어 있어요.", "호의 길이를 찾은 다음 $S = \\frac{1}{2} r l$을 써요."],
          explain: `둘레는 $${rad} + ${rad} + l = ${2 * rad} + ${l}\\pi$이니 호의 길이는 $l = ${l}\\pi$ cm예요. 넓이는 $\\frac{1}{2} \\times ${rad} \\times ${l}\\pi = ${(rad * l) / 2}\\pi\\,(${cm2})$예요.`,
        });
      },
    },
    {
      id: "perimeter",
      title: "부채꼴의 둘레의 길이",
      level: 3,
      make: (r) => {
        const rad = r.int(3, 15);
        const x = r.pick(ANGLES);
        need((2 * rad * x) % 360 === 0);
        const k = (2 * rad * x) / 360;
        need(k !== rad && k !== 2 * rad);
        return choice(r, {
          prompt: `반지름이 ${rad} cm, 중심각이 ${x}°인 부채꼴의 둘레의 길이는 얼마일까요?`,
          correct: `$(${2 * rad} + ${k}\\pi)$ cm`,
          wrong: [`$${k}\\pi$ cm`, `$(${rad} + ${k}\\pi)$ cm`, `$(${2 * rad} + ${2 * k}\\pi)$ cm`, `$${2 * rad + k}\\pi$ cm`],
          hints: ["부채꼴의 둘레는 호 하나와 반지름 두 개로 되어 있어요.", "호의 길이를 구한 뒤 반지름 두 개의 길이를 더해요."],
          explain: `호의 길이는 $2\\pi \\times ${rad} \\times \\frac{${x}}{360} = ${k}\\pi$ (cm)예요. 여기에 반지름 두 개 $${rad} \\times 2 = ${2 * rad}$ (cm)를 더하면 둘레는 $(${2 * rad} + ${k}\\pi)$ cm예요. $\\pi$가 붙은 수와 붙지 않은 수는 더 이상 합칠 수 없어요.`,
        });
      },
    },
  ],
};
export default set;
