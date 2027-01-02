import type { PracticeSet } from "@/content/types";
import { choice, josa, josaOnly, need, num, numeric, pickOne, type Rng } from "@/lib/practice";

/** 표준정규분포표의 값 P(0 ≤ Z ≤ z) × 10000 */
const TABLE: Record<string, number> = { "0.5": 1915, "1": 3413, "1.5": 4332, "2": 4772, "2.5": 4938, "3": 4987 };
const ZS = [0.5, 1, 1.5, 2, 2.5, 3];
const T = (z: number) => TABLE[String(z)];
/** 만분율 → 소수 글자 */
const dec = (x: number) => num(x / 10000);
/** 문제에 붙이는 표의 값 */
const note = (zs: number[]) =>
  `(단, ${[...new Set(zs)].sort((a, b) => a - b).map((z) => `$\\mathrm{P}(0 \\le Z \\le ${z}) = ${dec(T(z))}$`).join(", ")})`;
const N = (m: number, s: number) => `\\mathrm{N}(${m}, ${s}^2)`;
/** "N(m, s²)을": 끝을 "…제곱"으로 읽으므로 늘 "을" */
const NJ = (m: number, s: number) => `$${N(m, s)}$을`;
/** 평균 m, 표준편차 s. zs만큼 떨어진 값이 모두 정수여야 한다 */
function params(r: Rng, zs: number[]): [number, number] {
  const s = r.pick([2, 4, 5, 6, 8, 10, 12, 20]);
  const m = r.int(8, 40) * 5;
  need(zs.every((z) => Number.isInteger(z * s)) && m - 3 * s > 0);
  return [m, s];
}
const NAMES = ["준우", "서아", "지유", "민재", "시후", "지호", "서우", "도아"];
const J = (tex: string, pair: `${string}/${string}` = "이에요/예요") => josa(`$${tex}$`, pair);

const set: PracticeSet = {
  conceptId: "h2-normal-distribution",
  templates: [
    {
      id: "read-n",
      title: "N(m, σ²) 읽기",
      level: 1,
      make: (r) => {
        const s = r.int(2, 12);
        const m = r.int(4, 40) * 5;
        const squared = r.bool(0.5);
        const ask = r.pick(squared ? (["분산", "분산", "표준편차"] as const) : (["표준편차", "표준편차", "분산"] as const));
        const tex = squared ? N(m, s) : `\\mathrm{N}(${m}, ${s * s})`;
        const ans = ask === "분산" ? s * s : s;
        return numeric({
          prompt: `확률변수 $X$가 정규분포 ${squared ? `$${tex}$을` : josa(`$${tex}$`, "을/를")} 따를 때, $X$의 ${ask}${ask === "분산" ? "을" : "를"} 구하세요.`,
          answer: ans,
          hints: ["$\\mathrm{N}(m, \\sigma^2)$에서 앞의 수는 평균, 뒤의 수는 분산(표준편차의 제곱)이에요."],
          explain: squared
            ? `괄호 안 둘째 자리 $${s}^2$은 분산이에요. 그래서 분산은 $${s}^2 = ${s * s}$, 표준편차는 ${J(String(s))}.`
            : `괄호 안 둘째 자리 $${s * s}$${josaOnly(s * s, "은/는")} 분산이에요. 표준편차는 그 양의 제곱근 ${J(`\\sqrt{${s * s}} = ${s}`)}.`,
        });
      },
    },
    {
      id: "curve-facts",
      title: "정규분포 곡선의 성질",
      level: 1,
      make: (r) => {
        const s = r.int(2, 9);
        const s2 = s + r.int(1, 5);
        const m = r.int(4, 30) * 5;
        const a = r.int(1, 9);
        const ok = r.bool(0.5);
        const X = `정규분포 $${N(m, s)}$`;
        const items: { t: string; f: string; why: string }[] = [
          {
            t: `${X}의 곡선은 직선 $x = ${m}$에 대하여 대칭이다.`,
            f: `${X}의 곡선은 직선 $x = ${s}$에 대하여 대칭이다.`,
            why: `정규분포 곡선은 평균을 지나는 직선 $x = ${m}$에 대하여 대칭이에요. ${s}${josaOnly(s, "은/는")} 표준편차예요.`,
          },
          {
            t: `확률변수 $X$가 ${X}을 따르면 $\\mathrm{P}(X \\ge ${m}) = 0.5$이다.`,
            f: `확률변수 $X$가 ${X}을 따르면 $\\mathrm{P}(X \\le ${m}) = 1$이다.`,
            why: `곡선이 $x = ${m}$에 대하여 대칭이고 넓이 전체가 1이라, 평균의 왼쪽과 오른쪽 넓이는 0.5씩이에요.`,
          },
          {
            t: `확률변수 $X$가 ${X}을 따르면 $\\mathrm{P}(X = ${m + a}) = 0$이다.`,
            f: `확률변수 $X$가 ${X}을 따르면 $\\mathrm{P}(X = ${m}) = 0.5$이다.`,
            why: "연속확률변수에서 확률은 넓이예요. 딱 한 점 위에는 폭이 없어서 넓이가 0, 곧 확률이 0이에요.",
          },
          {
            t: `평균이 같을 때, $${N(m, s)}$의 곡선이 $${N(m, s2)}$의 곡선보다 높고 뾰족하다.`,
            f: `평균이 같을 때, $${N(m, s2)}$의 곡선이 $${N(m, s)}$의 곡선보다 높고 뾰족하다.`,
            why: `표준편차가 작을수록 평균 가까이에 모여 곡선이 높고 뾰족해요. 표준편차가 ${s}인 쪽이 ${s2}인 쪽보다 뾰족해요.`,
          },
          {
            t: `${X}의 분산은 ${s * s}이다.`,
            f: `정규분포 $\\mathrm{N}(${m}, ${s * s})$의 표준편차는 ${s * s}이다.`,
            why: `$\\mathrm{N}(m, \\sigma^2)$의 둘째 자리는 분산이에요. $${N(m, s)}$과 ${josa(`$\\mathrm{N}(${m}, ${s * s})$`, "은/는")} 같은 분포로, 분산이 ${s * s}, 표준편차가 ${josa(s, "이에요/예요")}.`,
          },
          {
            t: `확률변수 $X$가 ${X}을 따르면 $\\mathrm{P}(${m - a} \\le X \\le ${m + a}) = \\mathrm{P}(${m - a} < X < ${m + a})$이다.`,
            f: `확률변수 $X$가 ${X}을 따르면 $\\mathrm{P}(${m - a} \\le X \\le ${m + a}) = 1$이다.`,
            why: `한 점의 확률이 0이라 끝점을 넣든 빼든 확률이 같아요. 또 이 구간의 넓이는 전체 넓이 1보다 작아요.`,
          },
          {
            t: `$${N(m, s)}$에서 표준편차는 그대로 두고 평균만 ${josa(m + 10, "으로/로")} 바꾸면 곡선은 모양 그대로 오른쪽으로 옮겨 간다.`,
            f: `$${N(m, s)}$에서 표준편차는 그대로 두고 평균만 ${josa(m + 10, "으로/로")} 바꾸면 곡선은 낮고 넓게 퍼진다.`,
            why: "평균은 곡선의 가운데 자리만 정해요. 평균을 바꾸면 모양은 그대로 옆으로 옮겨 가요. 퍼진 정도를 바꾸는 것은 표준편차예요.",
          },
          {
            t: `$${N(m, s)}$에서 표준편차를 ${josa(s2, "으로/로")} 키워도 곡선과 $x$축 사이의 넓이 전체는 1이다.`,
            f: `$${N(m, s)}$에서 표준편차를 ${josa(s2, "으로/로")} 키우면 곡선과 $x$축 사이의 넓이 전체도 커진다.`,
            why: "확률밀도함수의 그래프와 $x$축 사이의 넓이 전체는 늘 1이에요. 넓게 퍼지면 그만큼 낮아져요.",
          },
          {
            t: `확률변수 $X$가 ${X}을 따르면 $\\mathrm{P}(X \\le ${m - a}) = \\mathrm{P}(X \\ge ${m + a})$이다.`,
            f: `확률변수 $X$가 ${X}을 따르면 $\\mathrm{P}(X \\le ${m - a}) = \\mathrm{P}(X \\le ${m + a})$이다.`,
            why: `곡선이 $x = ${m}$에 대하여 대칭이라, 평균에서 왼쪽으로 ${a}만큼 간 곳의 왼쪽 넓이와 오른쪽으로 ${a}만큼 간 곳의 오른쪽 넓이가 같아요.`,
          },
          {
            t: `확률변수 $X$가 ${X}을 따르면 $Z = \\frac{X - ${m}}{${s}}$는 표준정규분포 $\\mathrm{N}(0, 1)$을 따른다.`,
            f: `확률변수 $X$가 ${X}을 따르면 $Z = \\frac{X - ${s}}{${m}}$는 표준정규분포 $\\mathrm{N}(0, 1)$을 따른다.`,
            why: `표준화는 평균 ${m}${josaOnly(m, "을/를")} 빼고 표준편차 ${josa(s, "으로/로")} 나눠요. $Z = \\frac{X - ${m}}{${s}}$가 $\\mathrm{N}(0, 1)$을 따라요.`,
          },
        ];
        const it = r.pick(items);
        return pickOne({
          prompt: `다음 설명이 옳은지 고르세요.\n\n${ok ? it.t : it.f}`,
          choices: ["옳다", "옳지 않다"],
          correct: ok ? "옳다" : "옳지 않다",
          hints: ["평균 $m$은 곡선의 가운데 자리를, 표준편차 $\\sigma$는 퍼진 정도를 정해요.", "확률은 곡선 아래의 넓이이고, 넓이 전체는 1이에요."],
          explain: `${ok ? "옳아요." : "옳지 않아요."} ${it.why}`,
        });
      },
    },
    {
      id: "standardize",
      title: "표준화한 값",
      level: 1,
      make: (r) => {
        const z = r.pick(ZS) * (r.bool(0.4) ? -1 : 1);
        const [m, s] = params(r, [z]);
        const x = m + z * s;
        return numeric({
          prompt: `확률변수 $X$가 정규분포 ${NJ(m, s)} 따를 때, $Z = \\frac{X - ${m}}{${s}}$로 표준화하면 ${josa(`$X = ${x}$`, "은/는")} $Z$의 어떤 값이 될까요?${Number.isInteger(z) ? "" : " (소수로 답하세요.)"}`,
          answer: z,
          hints: ["평균에서 얼마나 떨어졌는지 구해 표준편차로 나눠요.", "평균보다 작은 값은 음수가 돼요."],
          explain: `$\\frac{${x} - ${m}}{${s}} = \\frac{${num(x - m)}}{${s}} = ${num(z)}$${josaOnly(num(z), "이에요/예요")}. 평균에서 ${z > 0 ? "오른쪽" : "왼쪽"}으로 표준편차 ${num(Math.abs(z))}칸 떨어진 값이에요.`,
        });
      },
    },
    {
      id: "symmetry",
      title: "대칭인 자리 찾기",
      level: 1,
      make: (r) => {
        const s = r.int(2, 12);
        const m = r.int(4, 40) * 5;
        const d = r.int(1, 15);
        const left = r.bool(0.5);
        const a = left ? m - d : m + d;
        const k = 2 * m - a;
        return numeric({
          prompt: `확률변수 $X$가 정규분포 ${NJ(m, s)} 따르고 $\\mathrm{P}(X ${left ? "\\le" : "\\ge"} ${a}) = \\mathrm{P}(X ${left ? "\\ge" : "\\le"} k)$일 때, 상수 $k$의 값을 구하세요.`,
          answer: k,
          hints: [`정규분포 곡선은 직선 $x = ${m}$에 대하여 대칭이에요.`, `${a}${josaOnly(a, "이/가")} 평균에서 얼마나 떨어져 있는지 보고, 반대쪽으로 같은 만큼 가요.`],
          explain: `${a}${josaOnly(a, "은/는")} 평균 ${m}에서 ${left ? "왼쪽" : "오른쪽"}으로 ${d}만큼 떨어져 있어요. 곡선이 $x = ${m}$에 대하여 대칭이니 반대쪽으로 ${d}만큼 간 ${J(`k = ${m} ${left ? "+" : "-"} ${d} = ${k}`)}.`,
        });
      },
    },
    {
      id: "from-mean",
      title: "평균부터 어떤 값까지",
      level: 2,
      make: (r) => {
        const z = r.pick(ZS);
        const [m, s] = params(r, [z]);
        const right = r.bool(0.5);
        const x = right ? m + z * s : m - z * s;
        const range = right ? `${m} \\le X \\le ${x}` : `${x} \\le X \\le ${m}`;
        return numeric({
          prompt: `확률변수 $X$가 정규분포 ${NJ(m, s)} 따를 때, ${josa(`$\\mathrm{P}(${range})$`, "을/를")} 소수로 답하세요. ${note([z])}`,
          answer: T(z) / 10000,
          hints: [`$Z = \\frac{X - ${m}}{${s}}$로 표준화해요.`, right ? "평균은 $Z = 0$이 돼요." : "표준정규분포 곡선은 0에 대하여 대칭이라 왼쪽 넓이는 오른쪽에서 찾아요."],
          explain: right
            ? `${josa(`$${x}$`, "을/를")} 표준화하면 $\\frac{${x} - ${m}}{${s}} = ${z}$${josaOnly(z, "이라/라")} $\\mathrm{P}(0 \\le Z \\le ${z}) = ${dec(T(z))}$${josaOnly(dec(T(z)), "이에요/예요")}.`
            : `${josa(`$${x}$`, "을/를")} 표준화하면 $\\frac{${x} - ${m}}{${s}} = ${-z}$${josaOnly(z, "이라/라")} $\\mathrm{P}(${-z} \\le Z \\le 0)$이에요. 대칭이라 $\\mathrm{P}(0 \\le Z \\le ${z}) = ${dec(T(z))}$${josaOnly(dec(T(z)), "과/와")} 같아요.`,
        });
      },
    },
    {
      id: "tail",
      title: "어떤 값 이상·이하일 확률",
      level: 2,
      make: (r) => {
        const z = r.pick(ZS);
        const [m, s] = params(r, [z]);
        const kind = r.pick(["hiTail", "loTail", "hiBody", "loBody"] as const);
        const x = kind === "hiTail" || kind === "hiBody" ? m + z * s : m - z * s;
        const zz = (x - m) / s;
        const isTail = kind === "hiTail" || kind === "loTail";
        const sign = kind === "hiTail" || kind === "loBody" ? "\\ge" : "\\le";
        const ans = isTail ? 5000 - T(z) : 5000 + T(z);
        return numeric({
          prompt: `확률변수 $X$가 정규분포 ${NJ(m, s)} 따를 때, ${josa(`$\\mathrm{P}(X ${sign} ${x})$`, "을/를")} 소수로 답하세요. ${note([z])}`,
          answer: ans / 10000,
          hints: ["표준화한 다음 그림을 그려 칠할 곳을 정해요.", "곡선의 한쪽 절반의 넓이는 0.5예요."],
          explain: `표준화하면 $\\mathrm{P}(Z ${sign} ${num(zz)})$${josaOnly(num(zz), "이에요/예요")}. ${
            isTail ? `절반의 넓이 0.5에서 가운데부터 ${z}까지의 넓이를 빼면` : `절반의 넓이 0.5에 가운데부터 ${z}까지의 넓이를 더하면`
          } $0.5 ${isTail ? "-" : "+"} ${dec(T(z))} = ${dec(ans)}$${josaOnly(dec(ans), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "between",
      title: "두 값 사이의 확률",
      level: 2,
      make: (r) => {
        const [z1, z2] = [r.pick(ZS), r.pick(ZS)];
        const [m, s] = params(r, [z1, z2]);
        const across = r.bool(0.55);
        if (across) {
          const [a, b] = [m - z1 * s, m + z2 * s];
          const ans = T(z1) + T(z2);
          return numeric({
            prompt: `확률변수 $X$가 정규분포 ${NJ(m, s)} 따를 때, ${josa(`$\\mathrm{P}(${a} \\le X \\le ${b})$`, "을/를")} 소수로 답하세요. ${note([z1, z2])}`,
            answer: ans / 10000,
            hints: ["두 끝을 표준화해요.", "평균(0)을 기준으로 왼쪽 넓이와 오른쪽 넓이로 나눠 더해요."],
            explain: `표준화하면 $\\mathrm{P}(${-z1} \\le Z \\le ${z2})$${josaOnly(z2, "이에요/예요")}. 왼쪽은 대칭으로 $\\mathrm{P}(0 \\le Z \\le ${z1}) = ${dec(T(z1))}$, 오른쪽은 ${dec(T(z2))}${josaOnly(dec(T(z2)), "이라/라")} $${dec(T(z1))} + ${dec(T(z2))} = ${dec(ans)}$${josaOnly(dec(ans), "이에요/예요")}.`,
          });
        }
        need(z1 < z2);
        const right = r.bool(0.5);
        const [a, b] = right ? [m + z1 * s, m + z2 * s] : [m - z2 * s, m - z1 * s];
        const [za, zb] = right ? [z1, z2] : [-z2, -z1];
        const ans = T(z2) - T(z1);
        return numeric({
          prompt: `확률변수 $X$가 정규분포 ${NJ(m, s)} 따를 때, ${josa(`$\\mathrm{P}(${a} \\le X \\le ${b})$`, "을/를")} 소수로 답하세요. ${note([z1, z2])}`,
          answer: ans / 10000,
          hints: ["두 끝을 표준화해요.", "두 끝이 평균의 같은 쪽에 있으면 큰 넓이에서 작은 넓이를 빼요."],
          explain: `표준화하면 $\\mathrm{P}(${za} \\le Z \\le ${zb})$${josaOnly(zb, "이에요/예요")}. ${right ? "" : "대칭이라 $\\mathrm{P}(" + z1 + " \\le Z \\le " + z2 + ")$" + josaOnly(z2, "과/와") + " 같아요. "}가운데부터 ${z2}까지의 넓이에서 ${z1}까지의 넓이를 빼면 $${dec(T(z2))} - ${dec(T(z1))} = ${dec(ans)}$${josaOnly(dec(ans), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "compare-subjects",
      title: "표준화로 비교하기",
      level: 2,
      make: (r) => {
        const [A, B] = r.sample(["국어", "수학", "영어", "과학", "사회"], 2);
        const [z1, z2] = r.sample([0.5, 1, 1.5, 2, 2.5], 2);
        const s1 = r.pick([4, 6, 8, 10, 12]);
        const s2 = r.pick([4, 6, 8, 10, 12]);
        const m1 = r.int(50, 70);
        const m2 = r.int(50, 70);
        const [x1, x2] = [m1 + z1 * s1, m2 + z2 * s2];
        // 점수가 높은 과목(B)과 상대적으로 잘 본 과목(A)이 달라야 생각할 거리가 생긴다
        need(z1 > z2 && x1 < x2 && x2 <= 100 && s1 !== s2);
        const opt = (name: string, z: number) => `${name}, $z = ${num(z)}$`;
        const a = { name: A, x: x1, m: m1, s: s1, z: z1 };
        const b = { name: B, x: x2, m: m2, s: s2, z: z2 };
        // 문제에 적는 순서는 섞는다(정답이 늘 먼저 적힌 과목이 되지 않게)
        const [p, q] = r.bool(0.5) ? [a, b] : [b, a];
        return choice(r, {
          prompt: `${r.pick(NAMES)}는 ${p.name} ${p.x}점, ${q.name} ${q.x}점을 받았어요. ${p.name} 점수는 $${N(p.m, p.s)}$을, ${q.name} 점수는 ${NJ(q.m, q.s)} 따른다고 할 때, 표준화한 값 $z$로 보아 상대적으로 더 잘 본 과목과 그 $z$의 값은?`,
          correct: opt(A, z1),
          wrong: [opt(B, z2), opt(B, x2 - m2), opt(A, x1 - m1), opt(B, z1)],
          hints: ["점수가 높다고 더 잘 본 것은 아니에요. 평균과 퍼짐이 다르니까요.", "과목마다 $z = \\frac{(\\text{점수}) - (\\text{평균})}{(\\text{표준편차})}$를 구해 비교해요."],
          explain: `${p.name}: $\\frac{${p.x} - ${p.m}}{${p.s}} = ${num(p.z)}$, ${q.name}: $\\frac{${q.x} - ${q.m}}{${q.s}} = ${num(q.z)}$${josaOnly(num(q.z), "이에요/예요")}. 점수는 ${B}${josaOnly(B, "이/가")} 높지만, 평균에서 표준편차 몇 칸 위인지로 보면 ${A}${josaOnly(A, "이/가")} 더 높아요.`,
        });
      },
    },
    {
      id: "count-people",
      title: "몇 명쯤일까",
      level: 3,
      make: (r) => {
        const z = r.pick([1, 1.5, 2, 2.5]);
        const t = r.pick([
          { who: "학생", what: "시험 점수", unit: "점", cnt: "명", m: r.int(11, 14) * 5, s: r.pick([4, 6, 8, 10]) },
          { who: "학생", what: "키", unit: " cm", cnt: "명", m: r.int(160, 172), s: r.pick([4, 6]) },
          { who: "과자", what: "무게", unit: " g", cnt: "봉지", m: r.int(19, 30) * 5, s: r.pick([2, 4]) },
          { who: "건전지", what: "수명", unit: "시간", cnt: "개", m: r.int(8, 16) * 5, s: r.pick([2, 4, 6]) },
        ]);
        const total = r.pick([200, 400, 500, 1000, 2000, 5000]);
        const high = r.bool(0.5);
        const x = high ? t.m + z * t.s : t.m - z * t.s;
        const p = 5000 - T(z);
        need((total * p) % 10000 !== 5000);
        const exactCount = (total * p) / 10000;
        const ans = Math.round(exactCount);
        return numeric({
          prompt: `${t.who} ${total}${t.cnt}의 ${josa(t.what, "이/가")} 정규분포 ${NJ(t.m, t.s)} 따른다고 해요. ${josa(t.what, "이/가")} ${x}${t.unit} ${high ? "이상" : "이하"}인 ${t.who}${josaOnly(t.who, "은/는")} 약 몇 ${t.cnt}일까요? 반올림해 자연수로 답하세요. ${note([z])}`,
          answer: ans,
          unit: t.cnt,
          hints: ["먼저 표준화해서 확률을 구해요.", `확률에 전체 ${total}${t.cnt}${josaOnly(t.cnt, "을/를")} 곱해요.`],
          explain: `$z = \\frac{${x} - ${t.m}}{${t.s}} = ${num(high ? z : -z)}$이고, 대칭을 쓰면 확률은 $0.5 - ${dec(T(z))} = ${dec(p)}$${josaOnly(dec(p), "이에요/예요")}. $${total} \\times ${dec(p)} = ${num(exactCount)}$${josaOnly(num(exactCount), "이라/라")} 약 ${ans}${t.cnt}${josaOnly(t.cnt, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "inverse",
      title: "확률에서 값 찾기",
      level: 3,
      make: (r) => {
        const [z, other] = r.sample(ZS, 2);
        const [m, s] = params(r, [z]);
        const kind = r.pick(["hiTail", "loTail", "hiBody", "mid"] as const);
        const p = { hiTail: 5000 - T(z), loTail: 5000 - T(z), hiBody: 5000 + T(z), mid: T(z) }[kind];
        const k = kind === "loTail" ? m - z * s : m + z * s;
        const cond = {
          hiTail: `\\mathrm{P}(X \\ge k) = ${dec(p)}`,
          loTail: `\\mathrm{P}(X \\le k) = ${dec(p)}`,
          hiBody: `\\mathrm{P}(X \\le k) = ${dec(p)}`,
          mid: `\\mathrm{P}(${m} \\le X \\le k) = ${dec(p)}`,
        }[kind];
        const step = {
          hiTail: `$0.5 - ${dec(p)} = ${dec(T(z))}$이니 $k$는 평균에서 오른쪽으로 표준편차 ${z}칸 떨어진 값이에요.`,
          loTail: `$0.5 - ${dec(p)} = ${dec(T(z))}$이니 $k$는 평균에서 왼쪽으로 표준편차 ${z}칸 떨어진 값이에요.`,
          hiBody: `확률이 0.5보다 크니 $k$는 평균의 오른쪽에 있어요. $${dec(p)} - 0.5 = ${dec(T(z))}$이니 평균에서 오른쪽으로 표준편차 ${z}칸 떨어진 값이에요.`,
          mid: `평균부터 $k$까지의 넓이가 ${dec(p)}${josaOnly(dec(p), "이니/니")} $k$는 평균에서 오른쪽으로 표준편차 ${z}칸 떨어진 값이에요.`,
        }[kind];
        return numeric({
          prompt: `확률변수 $X$가 정규분포 ${NJ(m, s)} 따르고 $${cond}$일 때, 상수 $k$의 값을 구하세요. ${note([z, other])}`,
          answer: k,
          hints: ["먼저 $k$가 평균의 어느 쪽에 있는지, 가운데부터의 넓이가 얼마인지 알아내요.", "표에서 그 넓이에 맞는 $z$를 찾고, $k = m + z\\sigma$로 되돌려요."],
          explain: `${step} ${J(`k = ${m} ${kind === "loTail" ? "-" : "+"} ${z} \\times ${s} = ${k}`)}.`,
        });
      },
    },
  ],
};
export default set;
