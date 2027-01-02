import type { PracticeSet } from "@/content/types";
import { choice, josa, need, num, numeric, pickOne, poly, signed, sqrtTex } from "@/lib/practice";

const isSquare = (n: number) => n >= 0 && Number.isInteger(Math.sqrt(n));
/** 일차식 인수 (v − p) */
const fac = (p: number, v = "x") => (p === 0 ? v : `(${v} ${signed(-p)})`);
const area = (a: number) => `$${a}\\text{ m}^2$`;

const set: PracticeSet = {
  conceptId: "m3-quadratic-application",
  templates: [
    {
      id: "consecutive-numbers",
      title: "연속하는 두 수",
      level: 1,
      make: (r) => {
        const kind = r.pick(["자연수", "짝수(자연수)", "홀수(자연수)"] as const);
        const d = kind === "자연수" ? 1 : 2;
        const x = r.int(4, 21);
        need(kind === "자연수" || (x % 2 === 0) === (kind === "짝수(자연수)"));
        const p = x * (x + d);
        const small = r.bool();
        return numeric({
          prompt: `연속하는 두 ${kind}의 곱이 ${josa(p, "이에요/예요")}. 두 수 중 **${small ? "작은" : "큰"} 수**를 구하세요.`,
          answer: small ? x : x + d,
          hints: [`작은 수를 $x$라 하면 큰 수는 ${josa(`$x + ${d}$`, "이에요/예요")}.`, `${josa(`$x(x + ${d}) = ${p}$`, "을/를")} 정리해서 풀고, 자연수인 근을 골라요.`],
          explain: `작은 수를 $x$라 하면 $x(x + ${d}) = ${p}$, 곧 $${poly([1, d, -p])} = 0$이에요. $${fac(-(x + d))}${fac(x)} = 0$에서 $x = ${num(-(x + d))}$ 또는 $x = ${x}$인데, 자연수이므로 ${josa(`$x = ${x}$`, "이에요/예요")}. 두 수 ${x}, ${x + d} 중 ${small ? "작은" : "큰"} 수는 ${josa(small ? x : x + d, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "number-condition",
      title: "조건에 맞는 자연수",
      level: 1,
      make: (r) => {
        const x = r.int(3, 15);
        const k = r.int(2, 9);
        const minus = r.bool();
        need(!minus || x > k);
        const m = minus ? x * x - k * x : x * x + k * x;
        const other = minus ? k - x : -(x + k);
        return numeric({
          prompt: minus
            ? `어떤 자연수를 제곱한 수에서 그 수의 ${k}배를 뺐더니 ${josa(m, "이/가")} 되었어요. 이 자연수를 구하세요.`
            : `어떤 자연수를 제곱한 수에 그 수의 ${k}배를 더했더니 ${josa(m, "이/가")} 되었어요. 이 자연수를 구하세요.`,
          answer: x,
          hints: ["구하려는 자연수를 $x$로 놓고 식을 세워요.", "방정식을 풀어 나온 두 근 중 자연수인 것을 골라요."],
          explain: `자연수를 $x$라 하면 $x^2 ${minus ? "-" : "+"} ${k}x = ${m}$, 곧 $${poly([1, minus ? -k : k, -m])} = 0$이에요. $${fac(x)}${fac(other)} = 0$에서 $x = ${x}$ 또는 $x = ${num(other)}$인데, 자연수는 ${josa(x, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "rectangle-sides",
      title: "직사각형의 변의 길이",
      level: 1,
      make: (r) => {
        const x = r.int(3, 15);
        const d = r.int(1, 9);
        const item = r.pick(["꽃밭", "텃밭", "잔디밭", "주차장", "놀이터"]);
        const askWidth = r.bool(0.4);
        const a = x * (x + d);
        return numeric({
          prompt: `가로가 세로보다 ${d} m 긴 직사각형 모양 ${item}의 넓이가 ${area(a)}예요. ${askWidth ? "가로" : "세로"}의 길이는 몇 m일까요?`,
          answer: askWidth ? x + d : x,
          unit: "m",
          hints: [`세로를 $x$ m라 하면 가로는 $(x + ${d})$ m예요.`, "길이는 양수여야 해요. 음수인 근은 버려요."],
          explain: `세로를 $x$ m라 하면 $x(x + ${d}) = ${a}$, 곧 $${poly([1, d, -a])} = 0$이에요. $${fac(-(x + d))}${fac(x)} = 0$에서 $x > 0$이니 ${josa(`$x = ${x}$`, "이에요/예요")}. 세로는 ${x} m, 가로는 ${x + d} m예요.`,
        });
      },
    },
    {
      id: "ball-height-time",
      title: "공이 어떤 높이를 지나는 때",
      level: 2,
      make: (r) => {
        const t1 = r.int(1, 7);
        const t2 = r.int(2, 9);
        need(t1 < t2 && t1 + t2 <= 12);
        const v = 5 * (t1 + t2);
        const h = 5 * t1 * t2;
        const first = r.bool();
        return numeric({
          prompt: `지면에서 초속 ${v} m로 똑바로 위로 던진 공의 $t$초 뒤 높이는 $(${v}t - 5t^2)$ m예요. 공이 높이 ${h} m인 곳을 **${first ? "처음으로" : "두 번째로"}** 지나는 것은 던진 지 몇 초 뒤일까요?`,
          answer: first ? t1 : t2,
          unit: "초",
          hints: [`${josa(`$${v}t - 5t^2 = ${h}$`, "을/를")} 세우고, 양변을 $-5$로 나누어 정리해요.`, "공은 올라가면서 한 번, 내려오면서 한 번 그 높이를 지나요."],
          explain: `${josa(`$${v}t - 5t^2 = ${h}$`, "을/를")} 정리하면 $${poly([1, -(t1 + t2), t1 * t2], "t")} = 0$, 곧 $${fac(t1, "t")}${fac(t2, "t")} = 0$이라 $t = ${t1}$ 또는 ${josa(`$t = ${t2}$`, "이에요/예요")}. ${t1}초 뒤에 올라가며 한 번, ${t2}초 뒤에 내려오며 한 번 지나니 ${first ? "처음은" : "두 번째는"} ${first ? t1 : t2}초 뒤예요.`,
        });
      },
    },
    {
      id: "ball-how-many-times",
      title: "그 높이를 몇 번 지날까",
      level: 2,
      make: (r) => {
        const s = r.pick([4, 6, 8, 10, 12]);
        const v = 5 * s;
        const top = (5 * s * s) / 4;
        const kind = r.pick([2, 2, 1, 0, 0]);
        const h = kind === 1 ? top : kind === 2 ? top - 5 * r.int(1, Math.min(8, top / 5 - 1)) : top + 5 * r.int(1, 6);
        const c = h / 5;
        const d = s * s - 4 * c;
        const choices = ["두 번 지나요", "한 번만 닿아요", "한 번도 닿지 않아요"];
        return pickOne({
          prompt: `지면에서 초속 ${v} m로 똑바로 위로 던진 공의 $t$초 뒤 높이는 $(${v}t - 5t^2)$ m예요. 이 공은 높이 ${h} m인 곳을 몇 번 지날까요?`,
          choices,
          correct: choices[2 - kind],
          hints: [`높이가 ${h} m라는 조건을 식으로 쓰고 $t^2$의 계수가 1이 되게 정리해요.`, "근호 안의 수 $b^2 - 4ac$가 양수인지, 0인지, 음수인지 봐요."],
          explain:
            `조건을 식으로 쓰고 양변을 $-5$로 나누어 정리하면 $${poly([1, -s, c], "t")} = 0$이에요. 근호 안의 수는 $${s * s} - ${4 * c} = ${num(d)}$` +
            (kind === 2
              ? `, 곧 양수라서 근이 2개예요. 올라가며 한 번, 내려오며 한 번, 모두 두 번 지나요.`
              : kind === 1
                ? `이라 중근 ${josa(`$t = ${s / 2}$`, "을/를")} 가져요. 가장 높은 곳이라 ${s / 2}초 뒤에 한 번만 닿아요.`
                : `, 곧 음수라서 해가 없어요. 공은 높이 ${h} m까지 올라가지 못해요.`),
        });
      },
    },
    {
      id: "rooftop-landing",
      title: "옥상에서 던진 공",
      level: 2,
      make: (r) => {
        const land = r.int(3, 9);
        const s = r.int(1, 3);
        const v = 5 * (land - s);
        const h0 = 5 * land * s;
        need(v >= 5 && v <= 40 && h0 <= 100);
        return numeric({
          prompt: `높이 ${h0} m인 건물 옥상에서 초속 ${v} m로 똑바로 위로 던진 공의 $t$초 뒤 높이는 $(${h0} + ${v}t - 5t^2)$ m예요. 공이 땅에 떨어지는 것은 던진 지 몇 초 뒤일까요?`,
          answer: land,
          unit: "초",
          hints: ["땅에 떨어지는 순간의 높이는 0 m예요.", "시간은 양수여야 해요. 음수인 근은 버려요."],
          explain: `높이가 0이 되는 때이니 $${h0} + ${v}t - 5t^2 = 0$이에요. 양변을 $-5$로 나누면 $${poly([1, -(land - s), -land * s], "t")} = 0$, 곧 $${fac(land, "t")}${fac(-s, "t")} = 0$이에요. $t > 0$이니 ${josa(`$t = ${land}$`, "이에요/예요")}. 공은 ${land}초 뒤에 땅에 떨어져요.`,
        });
      },
    },
    {
      id: "path-width",
      title: "길의 폭",
      level: 2,
      make: (r) => {
        const w = r.int(12, 30);
        const h = r.int(8, 20);
        const x = r.int(1, 5);
        need(w > h && x * 3 <= h);
        const a = (w - x) * (h - x);
        const other = w + h - x;
        return numeric({
          prompt: `가로 ${w} m, 세로 ${h} m인 직사각형 모양 땅에 폭이 같은 길을 가로·세로로 하나씩 냈더니 남은 땅의 넓이가 ${area(a)}였어요. 길의 폭은 몇 m일까요?`,
          answer: x,
          unit: "m",
          hints: [`길을 가장자리로 밀면, 남은 땅은 가로 $(${w} - x)$ m, 세로 $(${h} - x)$ m인 직사각형이에요.`, `길의 폭은 땅의 세로 ${h} m보다 좁아야 해요.`],
          explain: `길의 폭을 $x$ m라 하면 $(${w} - x)(${h} - x) = ${a}$, 곧 $${poly([1, -(w + h), w * h - a])} = 0$이에요. $${fac(x)}${fac(other)} = 0$에서 $x = ${x}$ 또는 $x = ${other}$인데, 폭 ${other} m인 길은 이 땅에 낼 수 없으니 길의 폭은 ${x} m예요. 확인: $${w - x} \\times ${h - x} = ${a}$.`,
        });
      },
    },
    {
      id: "counting-formula",
      title: "공식에 맞는 자연수",
      level: 2,
      make: (r) => {
        if (r.bool()) {
          const n = r.int(5, 20);
          const d = (n * (n - 3)) / 2;
          return numeric({
            prompt: `$n$각형의 대각선의 개수는 $\\frac{n(n - 3)}{2}$개예요. 대각선이 ${d}개인 다각형은 몇각형일까요?`,
            answer: n,
            unit: "각형",
            hints: [`$\\frac{n(n - 3)}{2} = ${d}$의 양변에 2를 곱해 정리해요.`, "$n$은 3 이상의 자연수여야 해요."],
            explain: `$n(n - 3) = ${2 * d}$에서 $${poly([1, -3, -2 * d], "n")} = 0$, 곧 $${fac(n, "n")}${fac(3 - n, "n")} = 0$이에요. $n = ${n}$ 또는 $n = ${num(3 - n)}$인데 $n$은 자연수이므로 ${n}각형이에요.`,
          });
        }
        const n = r.int(4, 16);
        const g = (n * (n - 1)) / 2;
        return numeric({
          prompt: `$n$개 팀이 서로 한 번씩 모두 경기를 하면 경기 수는 $\\frac{n(n - 1)}{2}$예요. 모두 ${g}경기를 했다면 팀은 몇 개일까요?`,
          answer: n,
          unit: "개",
          hints: [`$\\frac{n(n - 1)}{2} = ${g}$의 양변에 2를 곱해 정리해요.`, "팀의 수는 자연수여야 해요."],
          explain: `$n(n - 1) = ${2 * g}$에서 $${poly([1, -1, -2 * g], "n")} = 0$, 곧 $${fac(n, "n")}${fac(1 - n, "n")} = 0$이에요. $n = ${n}$ 또는 $n = ${num(1 - n)}$인데 $n$은 자연수이므로 팀은 ${n}개예요.`,
        });
      },
    },
    {
      id: "frame-width",
      title: "테두리의 폭",
      level: 3,
      make: (r) => {
        const a = r.int(12, 40);
        const b = r.int(8, 30);
        const x = r.int(1, 5);
        need(a > b && b * 2 >= a && (a + b) % 2 === 0);
        const total = (a + 2 * x) * (b + 2 * x);
        const half = (a + b) / 2;
        return numeric({
          prompt: `가로 ${a} cm, 세로 ${b} cm인 사진 둘레에 폭이 일정한 테두리를 둘렀더니 전체 넓이가 $${total}\\text{ cm}^2$가 되었어요. 테두리의 폭은 몇 cm일까요?`,
          answer: x,
          unit: "cm",
          hints: [`테두리의 폭을 $x$ cm라 하면 전체는 가로 $(${a} + 2x)$ cm, 세로 $(${b} + 2x)$ cm예요. 양쪽에 붙으니 $2x$씩 늘어요.`, "전개한 뒤 양변을 4로 나누면 계수가 작아져요."],
          explain: `${josa(`$(${a} + 2x)(${b} + 2x) = ${total}$`, "을/를")} 전개해 정리하면 $${poly([4, 2 * (a + b), a * b - total])} = 0$, 양변을 4로 나누면 $${poly([1, half, -x * (half + x)])} = 0$이에요. $${fac(-(half + x))}${fac(x)} = 0$에서 $x > 0$이니 테두리의 폭은 ${x} cm예요. 확인: $${a + 2 * x} \\times ${b + 2 * x} = ${total}$.`,
        });
      },
    },
    {
      id: "irrational-length",
      title: "근호가 남는 길이",
      level: 3,
      make: (r) => {
        const k = r.int(1, 5);
        const a = r.int(6, 40);
        const n = k * k + a;
        need(!isSquare(n) && !isSquare(a));
        const s = sqrtTex(n);
        const wrong = [`$(${-k} - ${s})$ m`, `$(${k} + ${s})$ m`, `$${sqrtTex(a)}$ m`, `$(${-2 * k} + ${sqrtTex(4 * n)})$ m`];
        return choice(r, {
          prompt: `가로가 세로보다 ${2 * k} m 긴 직사각형 모양 텃밭의 넓이가 ${area(a)}예요. 세로의 길이는 몇 m일까요?`,
          correct: `$(${-k} + ${s})$ m`,
          wrong,
          hints: [`세로를 $x$ m라 하면 ${josa(`$x(x + ${2 * k}) = ${a}$`, "이에요/예요")}. 인수분해가 안 되면 완전제곱식이나 근의 공식을 써요.`, "두 근 중 양수인 것만 길이가 될 수 있어요."],
          explain: `$${poly([1, 2 * k, -a])} = 0$에서 $(x + ${k})^2 = ${n}$이라 ${josa(`$x = ${-k} \\pm ${s}$`, "이에요/예요")}. 길이는 양수여야 하는데 $${-k} - ${s} < 0$이니 세로는 $(${-k} + ${s})$ m예요.`,
        });
      },
    },
  ],
};
export default set;
