import type { PracticeSet } from "@/content/types";
import { choice, gcd, josa, need, num, numeric, reduce } from "@/lib/practice";

/** (n/d)π 를 레슨의 표기로: π/2, 2π/3 → \frac{2}{3}\pi, 2π */
function piFrac(n: number, d: number): string {
  const [a, b] = reduce(n, d);
  if (a === 0) return "0";
  const s = a < 0 ? "-" : "";
  const k = Math.abs(a);
  if (b === 1) return `${s}${k === 1 ? "" : k}\\pi`;
  return k === 1 ? `${s}\\frac{\\pi}{${b}}` : `${s}\\frac{${k}}{${b}}\\pi`;
}
const deg = (x: number) => `${num(x)}^\\circ`;

const set: PracticeSet = {
  conceptId: "h2-radian",
  templates: [
    {
      id: "degree-to-radian",
      title: "도를 라디안으로",
      level: 1,
      make: (r) => {
        const d = r.pick([15, 20, 30, 36, 40, 45, 60, 72, 75, 90, 105, 108, 120, 135, 144, 150, 210, 225, 240, 270, 300, 315, 330, 540, -30, -45, -60, -90, -120, -150]);
        return choice(r, {
          prompt: `$${deg(d)}$를 호도법으로 나타낸 것은?`,
          correct: `$${piFrac(d, 180)}$`,
          wrong: [`$${piFrac(d, 360)}$`, `$${piFrac(d, 90)}$`, `$${num(d)}\\pi$`, `$${piFrac(d + (d > 0 ? 30 : -30), 180)}$`, `$${piFrac(d, 120)}$`],
          hints: ["$180^\\circ = \\pi$예요.", "$1^\\circ = \\dfrac{\\pi}{180}$이니, 도에 $\\dfrac{\\pi}{180}$를 곱해요."],
          explain: `$180^\\circ = \\pi$이니 $1^\\circ = \\dfrac{\\pi}{180}$예요. 그래서 $${deg(d)} = ${d < 0 ? `(${d})` : d} \\times \\dfrac{\\pi}{180} = ${piFrac(d, 180)}$예요.`,
        });
      },
    },
    {
      id: "radian-to-degree",
      title: "라디안을 도로",
      level: 1,
      make: (r) => {
        const d = r.pick([2, 3, 4, 5, 6, 9, 10, 12, 18]);
        const n = r.nonzero(-d, 3 * d);
        need(gcd(n, d) === 1 && (n > 0 || r.bool(0.5)));
        const ans = (180 * n) / d;
        return numeric({
          prompt: `$${piFrac(n, d)}$를 도(°)로 나타내면 몇 도일까요?`,
          answer: ans,
          unit: "°",
          hints: ["$\\pi = 180^\\circ$예요.", "$\\pi$ 자리에 $180^\\circ$를 넣어 계산해요."],
          explain: `$\\pi = 180^\\circ$이니 $${piFrac(n, d)} = ${n < 0 ? "-" : ""}\\dfrac{${Math.abs(n) === 1 ? "" : `${Math.abs(n)} \\times `}180^\\circ}{${d}} = ${deg(ans)}$예요.`,
        });
      },
    },
    {
      id: "arc-length",
      title: "호의 길이와 중심각",
      level: 1,
      make: (r) => {
        const rad = r.int(2, 12);
        const th = r.pick([0.5, 1.5, 2, 2.5, 3, 4, 1.2, 0.8]);
        const l = rad * th;
        const kind = r.pick(["l", "theta", "r"] as const);
        need(Number.isInteger(l) && l !== rad);
        if (kind === "l")
          return numeric({
            prompt: `반지름이 ${rad} cm이고 중심각이 ${th} 라디안인 부채꼴의 호의 길이는 몇 cm일까요?`,
            answer: l,
            unit: "cm",
            hints: ["호의 길이는 $l = r\\theta$예요.", "1 라디안은 호의 길이가 반지름과 같을 때의 중심각이에요."],
            explain: `$l = r\\theta = ${rad} \\times ${th} = ${l}$이니 호의 길이는 ${l} cm예요.`,
          });
        if (kind === "theta")
          return numeric({
            prompt: `반지름이 ${rad} cm인 부채꼴의 호의 길이가 ${l} cm예요. 중심각은 몇 라디안일까요? (정수가 아니면 소수로 답하세요.)`,
            answer: th,
            unit: "라디안",
            hints: ["$l = r\\theta$에서 $\\theta = \\dfrac{l}{r}$이에요.", "호의 길이가 반지름의 몇 배인지 구해요."],
            explain: `$\\theta = \\dfrac{l}{r} = \\dfrac{${l}}{${rad}} = ${th}$이니 중심각은 ${th} 라디안이에요. 호가 반지름의 ${th}배라는 뜻이에요.`,
          });
        return numeric({
          prompt: `중심각이 ${th} 라디안이고 호의 길이가 ${l} cm인 부채꼴의 반지름은 몇 cm일까요?`,
          answer: rad,
          unit: "cm",
          hints: ["$l = r\\theta$에서 $r = \\dfrac{l}{\\theta}$예요."],
          explain: `$l = r\\theta$에서 $r = \\dfrac{l}{\\theta} = \\dfrac{${l}}{${th}} = ${rad}$이니 반지름은 ${rad} cm예요.`,
        });
      },
    },
    {
      id: "coterminal-degree",
      title: "동경이 일치하는 각",
      level: 2,
      make: (r) => {
        const alpha = r.int(1, 35) * 10;
        const k = r.pick([-3, -2, -1, 1, 2, 3]);
        const shown = alpha + 360 * k;
        return numeric({
          prompt: `$${deg(shown)}$와 동경이 일치하는 각 중에서 $0^\\circ$ 이상 $360^\\circ$ 미만인 것은 몇 도일까요?`,
          answer: alpha,
          unit: "°",
          hints: ["한 바퀴($360^\\circ$)를 더하거나 빼도 동경은 같은 자리에 와요.", k > 0 ? "$360^\\circ$를 몇 번 뺄 수 있는지 봐요." : "$360^\\circ$를 0 이상이 될 때까지 더해요."],
          explain: `$${deg(shown)} = 360^\\circ \\times ${k < 0 ? `(${k})` : k} + ${deg(alpha)}$예요. ${k > 0 ? `한 바퀴를 ${k}번 돌고` : `거꾸로 ${-k}바퀴를 돈 뒤`} $${deg(alpha)}$만큼 더 간 자리라, 동경은 $${deg(alpha)}$와 같아요.`,
        });
      },
    },
    {
      id: "general-angle-radian",
      title: "일반각 꼴로 나타내기",
      level: 2,
      make: (r) => {
        const d = r.pick([2, 3, 4, 6]);
        const a = r.int(1, 2 * d - 1);
        const k = r.pick([-2, -1, 1, 2]);
        need(gcd(a, d) === 1);
        const shown = a + 2 * k * d;
        const mod = (x: number) => ((x % (2 * d)) + 2 * d) % (2 * d);
        return choice(r, {
          prompt: `각 $${piFrac(shown, d)}$를 $2n\\pi + \\alpha$ ($n$은 정수, $0 \\le \\alpha < 2\\pi$) 꼴로 나타낼 때, $\\alpha$의 값은?`,
          correct: `$${piFrac(a, d)}$`,
          wrong: [`$${piFrac(2 * d - a, d)}$`, `$${piFrac(mod(a + d), d)}$`, `$${piFrac(mod(a + 1), d)}$`, `$${piFrac(mod(a - 1), d)}$`, `$${piFrac(a, 2 * d)}$`],
          hints: ["$2\\pi$(한 바퀴)를 더하거나 빼도 동경은 같아요.", `$2\\pi = ${`\\frac{${2 * d}}{${d}}\\pi`}$로 통분해서 ${k > 0 ? "빼" : "더해"} 보세요.`],
          explain: `$${piFrac(shown, d)} = 2\\pi \\times ${k < 0 ? `(${k})` : k} + ${piFrac(a, d)}$예요. $0 \\le ${piFrac(a, d)} < 2\\pi$이니 $n = ${k}$, $\\alpha = ${piFrac(a, d)}$예요.`,
        });
      },
    },
    {
      id: "sector-area",
      title: "부채꼴의 넓이",
      level: 2,
      make: (r) => {
        const rad = r.int(2, 12);
        const kind = r.pick(["r-theta", "r-l", "s-r"] as const);
        if (kind === "r-l") {
          const l = r.int(3, 20);
          need((rad * l) % 2 === 0 && l !== rad);
          return numeric({
            prompt: `반지름이 ${rad} cm이고 호의 길이가 ${l} cm인 부채꼴의 넓이는 몇 cm²일까요?`,
            answer: (rad * l) / 2,
            unit: "cm²",
            hints: ["$S = \\dfrac{1}{2}rl$이에요. 중심각을 몰라도 구할 수 있어요."],
            explain: `$S = \\dfrac{1}{2}rl = \\dfrac{1}{2} \\times ${rad} \\times ${l} = ${(rad * l) / 2}$이니 넓이는 ${(rad * l) / 2} cm²예요.`,
          });
        }
        const th = r.pick([0.5, 1.5, 2, 2.5, 3, 4]);
        const S = (rad * rad * th) / 2;
        need(Number.isInteger(S));
        if (kind === "r-theta")
          return numeric({
            prompt: `반지름이 ${rad} cm이고 중심각이 ${th} 라디안인 부채꼴의 넓이는 몇 cm²일까요?`,
            answer: S,
            unit: "cm²",
            hints: ["$S = \\dfrac{1}{2}r^{2}\\theta$예요."],
            explain: `$S = \\dfrac{1}{2}r^{2}\\theta = \\dfrac{1}{2} \\times ${rad}^{2} \\times ${th} = ${S}$이니 넓이는 ${S} cm²예요.`,
          });
        return numeric({
          prompt: `반지름이 ${rad} cm이고 넓이가 ${S} cm²인 부채꼴의 중심각은 몇 라디안일까요? (정수가 아니면 소수로 답하세요.)`,
          answer: th,
          unit: "라디안",
          hints: ["$S = \\dfrac{1}{2}r^{2}\\theta$에 아는 값을 넣어요.", "$\\theta = \\dfrac{2S}{r^{2}}$예요."],
          explain: `$S = \\dfrac{1}{2}r^{2}\\theta$에서 $\\theta = \\dfrac{2S}{r^{2}} = \\dfrac{${2 * S}}{${rad * rad}} = ${th}$이니 중심각은 ${th} 라디안이에요.`,
        });
      },
    },
    {
      id: "sector-from-degree",
      title: "도로 주어진 부채꼴",
      level: 2,
      make: (r) => {
        const d = r.pick([30, 45, 60, 90, 120, 135, 150, 210, 240, 270]);
        const rad = r.pick([2, 3, 4, 6, 8, 9, 10, 12]);
        const th = piFrac(d, 180);
        if (r.bool())
          return choice(r, {
            prompt: `반지름이 ${rad} cm이고 중심각이 $${deg(d)}$인 부채꼴의 호의 길이는?`,
            correct: `$${piFrac(rad * d, 180)}$ cm`,
            wrong: [`$${rad * d}$ cm`, `$${piFrac(rad * d, 360)}$ cm`, `$${piFrac(rad * rad * d, 360)}$ cm`, `$${piFrac(rad * d, 90)}$ cm`, `$${piFrac(d, 180)}$ cm`],
            hints: ["$l = r\\theta$의 $\\theta$는 라디안이어야 해요.", `먼저 $${deg(d)}$를 라디안으로 바꿔요.`],
            explain: `$${deg(d)} = ${th}$예요. 그래서 $l = r\\theta = ${rad} \\times ${th} = ${piFrac(rad * d, 180)}$(cm)예요. 도를 그대로 곱하면 안 돼요.`,
          });
        return choice(r, {
          prompt: `반지름이 ${rad} cm이고 중심각이 $${deg(d)}$인 부채꼴의 넓이는?`,
          correct: `$${piFrac(rad * rad * d, 360)}$ cm²`,
          wrong: [`$${(rad * rad * d) / 2}$ cm²`, `$${piFrac(rad * rad * d, 180)}$ cm²`, `$${piFrac(rad * d, 180)}$ cm²`, `$${piFrac(rad * rad * d, 720)}$ cm²`, `$${piFrac(rad * d, 360)}$ cm²`],
          hints: ["$S = \\dfrac{1}{2}r^{2}\\theta$의 $\\theta$는 라디안이어야 해요.", `먼저 $${deg(d)}$를 라디안으로 바꿔요.`],
          explain: `$${deg(d)} = ${th}$예요. 그래서 $S = \\dfrac{1}{2}r^{2}\\theta = \\dfrac{1}{2} \\times ${rad}^{2} \\times ${th} = ${piFrac(rad * rad * d, 360)}$(cm²)예요.`,
        });
      },
    },
    {
      id: "same-terminal-multiple",
      title: "θ와 kθ의 동경이 일치할 때",
      level: 3,
      make: (r) => {
        const k = r.int(3, 9);
        const m = k - 1;
        // 범위는 π의 배수로: [lo, hi] = [분자, 분모] 쌍
        const [lo, hi] = r.pick<[[number, number], [number, number]]>([
          [[0, 1], [1, 2]], [[1, 2], [1, 1]], [[0, 1], [1, 1]], [[1, 1], [3, 2]], [[3, 2], [2, 1]], [[1, 1], [2, 1]],
        ]);
        const [loV, hiV] = [lo[0] / lo[1], hi[0] / hi[1]];
        const inside = (v: number) => v > loV + 1e-9 && v < hiV - 1e-9;
        // 해: θ = 2n/m (π 단위)
        const sols: number[] = [];
        for (let n = 1; n <= 2 * m; n++) if (inside((2 * n) / m)) sols.push(n);
        need(sols.length === 1);
        const n0 = sols[0];
        const wrong: string[] = [];
        for (const den of r.shuffle([k, k + 1, m, 2 * m, k + 2]))
          for (let j = 1; j < 2 * den; j++) {
            const v = j / den;
            const isSol = Math.abs((v * m) / 2 - Math.round((v * m) / 2)) < 1e-9;
            if (inside(v) && !isSol) wrong.push(`$${piFrac(j, den)}$`);
          }
        const [cn, cd] = reduce(2, m);
        const general = cd === 1 ? `${cn === 1 ? "" : cn}n\\pi` : `\\dfrac{${cn === 1 ? "" : cn}n\\pi}{${cd}}`;
        return choice(r, {
          prompt: `$${piFrac(lo[0], lo[1])} < \\theta < ${piFrac(hi[0], hi[1])}$인 각 $\\theta$에 대하여, 각 $\\theta$를 나타내는 동경과 각 $${k}\\theta$를 나타내는 동경이 일치해요. $\\theta$의 값은?`,
          correct: `$${piFrac(2 * n0, m)}$`,
          wrong: r.shuffle(wrong),
          hints: ["두 동경이 일치하면 두 각의 차는 $2\\pi$의 정수배예요.", `$${k}\\theta - \\theta = 2n\\pi$ ($n$은 정수)로 놓고 $\\theta$를 구해요.`],
          explain: `$${k}\\theta - \\theta = ${m}\\theta = 2n\\pi$ ($n$은 정수)이니 $\\theta = ${general}$예요. 주어진 범위에 들어가는 것은 $n = ${n0}$일 때뿐이라 $\\theta = ${piFrac(2 * n0, m)}$예요.`,
        });
      },
    },
    {
      id: "max-area",
      title: "둘레가 정해진 부채꼴의 최대 넓이",
      level: 3,
      make: (r) => {
        const q = r.int(2, 15);
        const P = 4 * q;
        const askArea = r.bool(0.6);
        return numeric({
          prompt: askArea
            ? `둘레의 길이(반지름 2개와 호)가 ${P} cm인 부채꼴 중에서 넓이가 가장 큰 것의 넓이는 몇 cm²일까요?`
            : `둘레의 길이(반지름 2개와 호)가 ${P} cm인 부채꼴의 넓이가 가장 클 때, 반지름은 몇 cm일까요?`,
          answer: askArea ? q * q : q,
          unit: askArea ? "cm²" : "cm",
          hints: [`반지름을 $r$로 놓으면 호의 길이는 $l = ${P} - 2r$로 쓸 수 있어요.`, "$S = \\dfrac{1}{2}rl$을 $r$에 대한 이차식으로 쓰고 완전제곱식 꼴로 고쳐요."],
          explain: `호의 길이는 $l = ${P} - 2r$이니 ${josa(`$S = \\dfrac{1}{2}r(${P} - 2r) = -r^{2} + ${2 * q}r = -(r - ${q})^{2} + ${q * q}$`, "이에요/예요")}. 그래서 $r = ${q}$일 때 넓이가 가장 크고, 그 값은 ${q * q} cm²예요. 이때 $l = ${2 * q}$, 중심각은 2 라디안이에요.`,
        });
      },
    },
  ],
};
export default set;
