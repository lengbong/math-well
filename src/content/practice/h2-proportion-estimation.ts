import type { PracticeSet } from "@/content/types";
import { comma, josa, josaOnly, need, num, numeric, round, type Rng } from "@/lib/practice";

/** 수 글자 뒤의 끝말 */
const end = (x: number, pair: `${string}/${string}` = "이에요/예요") => josaOnly(num(x), pair);
/** 표준정규분포표의 값 P(0 ≤ Z ≤ z) × 10000 */
const TABLE: Record<string, number> = { "0.5": 1915, "1": 3413, "1.5": 4332, "2": 4772, "2.5": 4938, "3": 4987 };
const ZS = [0.5, 1, 1.5, 2, 2.5, 3];
const T = (z: number) => TABLE[String(z)];
const dec = (x: number) => num(x / 10000);
const CONF = {
  95: { z: 1.96, note: "(단, $\\mathrm{P}(-1.96 \\le Z \\le 1.96) = 0.95$)" },
  99: { z: 2.58, note: "(단, $\\mathrm{P}(-2.58 \\le Z \\le 2.58) = 0.99$)" },
} as const;
const PH = "\\hat{p}";
/** √(pq)가 깔끔한 비율: [p, √(pq)] */
const NICE: [number, number][] = [[0.5, 0.5], [0.2, 0.4], [0.8, 0.4], [0.1, 0.3], [0.9, 0.3], [0.36, 0.48], [0.64, 0.48]];
/** 소수 d자리 안에서 끝나는 수인지 */
const ends = (x: number, d: number) => Number.isInteger(round(x * 10 ** d, 6));
/** 조사 이야기 */
const SURVEYS = [
  { pop: "어느 도시의 시민", u: "명", has: "새 도서관을 짓는 데 찬성한 사람", rate: "찬성률" },
  { pop: "어느 학교의 학생", u: "명", has: "급식 메뉴 변경에 찬성한 학생", rate: "찬성률" },
  { pop: "어느 공장에서 만든 제품", u: "개", has: "불량품", rate: "불량률" },
  { pop: "어느 지역의 유권자", u: "명", has: "어떤 후보를 지지한 사람", rate: "지지율" },
  { pop: "어느 지역의 가구", u: "가구", has: "어떤 프로그램을 본 가구", rate: "시청률" },
  { pop: "어느 회사의 직원", u: "명", has: "대중교통으로 출근하는 직원", rate: "대중교통 이용률" },
];
/** 불량률처럼 작아야 자연스러운 비율은 0.2 이하만 쓴다 */
const okFor = (s: (typeof SURVEYS)[number], p: number) => s.u !== "개" || p <= 0.2;
/** "…시민 400명을 임의추출해 조사했더니 …찬성한 사람이 200명이었어요." */
const surveyed = (s: (typeof SURVEYS)[number], n: number, x: number) =>
  `${s.pop} ${comma(n)}${josa(s.u, "을/를")} 임의추출해 조사했더니 ${josa(s.has, "이/가")} ${comma(x)}${josa(s.u, "이었어요/였어요")}.`;
/** 표본비율이 p, √(pq) = root이고 표본의 크기가 k²인 조사. 해당 개수가 자연수여야 한다 */
function niceSurvey(r: Rng, ks: number[]) {
  const [p, root] = r.pick(NICE);
  const k = r.pick(ks);
  const n = k * k;
  const x = round(n * p);
  need(Number.isInteger(x));
  return { p, q: round(1 - p), root, k, n, x, se: round(root / k) };
}

const set: PracticeSet = {
  conceptId: "h2-proportion-estimation",
  templates: [
    {
      id: "phat",
      title: "표본비율 구하기",
      level: 1,
      make: (r) => {
        const s = r.pick(SURVEYS);
        const n = r.pick([50, 80, 100, 200, 250, 400, 500, 800, 1000]);
        const pct = r.int(4, 92);
        need((n * pct) % 100 === 0 && pct % 10 !== 0 && okFor(s, pct / 100));
        const x = (n * pct) / 100;
        return numeric({
          prompt: `${surveyed(s, n, x)} 표본비율 $${PH}$을 소수로 답하세요.`,
          answer: pct / 100,
          hints: [`$${PH} = \\dfrac{X}{n}$예요. $n$은 표본의 크기, $X$는 그 성질을 가진 것의 수예요.`],
          explain: `$${PH} = \\frac{${x}}{${n}} = ${num(pct / 100)}$${end(pct / 100)}.`,
        });
      },
    },
    {
      id: "count-from-phat",
      title: "표본비율에서 개수 찾기",
      level: 1,
      make: (r) => {
        const s = r.pick(SURVEYS);
        const n = r.pick([40, 50, 80, 120, 150, 200, 250, 300, 400, 500, 600]);
        const pct = r.int(4, 92);
        need((n * pct) % 100 === 0 && pct % 10 !== 0 && okFor(s, pct / 100));
        const x = (n * pct) / 100;
        return numeric({
          prompt: `${s.pop} ${n}${josa(s.u, "을/를")} 임의추출해 조사했더니 ${s.has}의 표본비율이 $${PH} = ${num(pct / 100)}$${josaOnly(num(pct / 100), "이었어요/였어요")}. 표본 중 ${josa(s.has, "은/는")} 몇 ${s.u}일까요?`,
          answer: x,
          unit: s.u,
          hints: [`$${PH} = \\dfrac{X}{n}$이니 $X = n \\times ${PH}$예요.`],
          explain: `$X = n \\times ${PH} = ${n} \\times ${num(pct / 100)} = ${x}$(${s.u})${josaOnly(s.u, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "mean-var",
      title: "표본비율의 평균과 분산",
      level: 1,
      make: (r) => {
        const p10 = r.pick([1, 2, 3, 4, 5, 6, 7, 8, 9]);
        const n = r.pick([10, 20, 25, 40, 50, 100, 200, 250, 400, 500]);
        const p = p10 / 10;
        const q = (10 - p10) / 10;
        const askE = r.bool(0.3);
        const v = round((p10 * (10 - p10)) / (100 * n), 8);
        need(askE || ends(v, 4));
        return numeric({
          prompt: `모비율이 ${num(p)}인 모집단에서 크기 ${n}인 표본을 임의추출할 때, 표본비율 $${PH}$의 ${askE ? `평균 $\\mathrm{E}(${PH})$` : `분산 $\\mathrm{V}(${PH})$`}를 소수로 답하세요.`,
          answer: askE ? p : v,
          hints: [`$\\mathrm{E}(${PH}) = p$, $\\mathrm{V}(${PH}) = \\dfrac{pq}{n}$ $(q = 1 - p)$예요.`],
          explain: askE
            ? `표본비율의 평균은 표본의 크기와 상관없이 모비율과 같아요. $\\mathrm{E}(${PH}) = ${num(p)}$${end(p)}.`
            : `$q = 1 - ${num(p)} = ${num(q)}$${end(q, "이라/라")} $\\mathrm{V}(${PH}) = \\frac{${num(p)} \\times ${num(q)}}{${n}} = \\frac{${num(round(p * q))}}{${n}} = ${num(v)}$${end(v)}.`,
        });
      },
    },
    {
      id: "sigma",
      title: "표본비율의 표준편차",
      level: 2,
      make: (r) => {
        const [p, root] = r.pick(NICE);
        const k = r.pick([5, 8, 10, 12, 15, 16, 20, 24, 25, 30, 40, 50]);
        const se = round(root / k, 8);
        need(ends(se, 4));
        const q = round(1 - p);
        return numeric({
          prompt: `모비율이 ${num(p)}인 모집단에서 크기 ${comma(k * k)}인 표본을 임의추출할 때, 표본비율의 표준편차 $\\sigma(${PH})$를 소수로 답하세요.`,
          answer: se,
          hints: [`$\\sigma(${PH}) = \\sqrt{\\dfrac{pq}{n}}$ $(q = 1 - p)$예요.`, `$pq = ${num(p)} \\times ${num(q)} = ${num(round(p * q))}$이고 $\\sqrt{${num(round(p * q))}} = ${num(root)}$${end(root)}.`],
          explain: `$\\sigma(${PH}) = \\sqrt{\\frac{${num(p)} \\times ${num(q)}}{${k * k}}} = \\frac{${num(root)}}{${k}} = ${num(se)}$${end(se)}.`,
        });
      },
    },
    {
      id: "phat-prob",
      title: "표본비율의 확률",
      level: 2,
      make: (r) => {
        const [p, root] = r.pick(NICE);
        const k = r.pick([10, 12, 15, 16, 20, 24, 30, 40]);
        const se = round(root / k, 8);
        const z = r.pick(ZS);
        const kind = r.pick(["hiTail", "loTail", "mid", "body"] as const);
        const c = round(kind === "loTail" ? p - z * se : p + z * se, 8);
        need(ends(se, 3) && ends(c, 3) && c > 0 && c < 1);
        const [cond, pr] = {
          hiTail: [`${PH} \\ge ${num(c)}`, 5000 - T(z)],
          loTail: [`${PH} \\le ${num(c)}`, 5000 - T(z)],
          mid: [`${num(p)} \\le ${PH} \\le ${num(c)}`, T(z)],
          body: [`${PH} \\le ${num(c)}`, 5000 + T(z)],
        }[kind] as [string, number];
        const last = {
          hiTail: `$\\mathrm{P}(Z \\ge ${z}) = 0.5 - ${dec(T(z))} = ${dec(pr)}$`,
          loTail: `$\\mathrm{P}(Z \\le ${-z}) = \\mathrm{P}(Z \\ge ${z}) = 0.5 - ${dec(T(z))} = ${dec(pr)}$`,
          mid: `$\\mathrm{P}(0 \\le Z \\le ${z}) = ${dec(pr)}$`,
          body: `$\\mathrm{P}(Z \\le ${z}) = 0.5 + ${dec(T(z))} = ${dec(pr)}$`,
        }[kind];
        return numeric({
          prompt: `모비율이 ${num(p)}인 모집단에서 크기 ${comma(k * k)}인 표본을 임의추출할 때, ${josa(`$\\mathrm{P}(${cond})$`, "을/를")} 소수로 답하세요. (단, $\\mathrm{P}(0 \\le Z \\le ${z}) = ${dec(T(z))}$)`,
          answer: pr / 10000,
          hints: [`표본이 크니 $${PH}$은 근사적으로 정규분포 $\\mathrm{N}\\left(p, \\dfrac{pq}{n}\\right)$을 따라요.`, `$\\sigma(${PH}) = \\sqrt{\\frac{${num(p)} \\times ${num(round(1 - p))}}{${k * k}}} = ${num(se)}$`],
          explain: `$\\sigma(${PH}) = \\frac{${num(root)}}{${k}} = ${num(se)}$${end(se)}. ${josa(num(c), "을/를")} 표준화하면 $\\frac{${num(c)} - ${num(p)}}{${num(se)}} = ${kind === "loTail" ? -z : z}$${josaOnly(z, "이라/라")} ${last}${josaOnly(dec(pr), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "ci-end",
      title: "모비율의 신뢰구간의 끝",
      level: 2,
      make: (r) => {
        const conf = r.bool(0.65) ? 95 : 99;
        const { z, note } = CONF[conf];
        const sv = niceSurvey(r, [10, 15, 20, 25, 30, 40, 50]);
        const s = r.pick(SURVEYS);
        const half = round(z * sv.se, 8);
        need(ends(half, 4) && okFor(s, sv.p));
        const right = r.bool(0.5);
        const ans = round(right ? sv.p + half : sv.p - half);
        return numeric({
          prompt: `${surveyed(s, sv.n, sv.x)} 모비율 $p$의 신뢰도 ${conf}%의 신뢰구간이 $a \\le p \\le b$일 때, $${right ? "b" : "a"}$의 값을 소수로 답하세요. ${note}`,
          answer: ans,
          hints: [`먼저 표본비율 $${PH} = \\frac{${sv.x}}{${sv.n}}$${josaOnly(sv.x, "을/를")} 구해요.`, `신뢰구간은 $${PH} \\pm ${z}\\sqrt{\\dfrac{${PH}\\hat{q}}{n}}$이에요. $(\\hat{q} = 1 - ${PH})$`],
          explain: `$${PH} = ${num(sv.p)}$, $\\sqrt{\\frac{${num(sv.p)} \\times ${num(sv.q)}}{${sv.n}}} = \\frac{${num(sv.root)}}{${sv.k}} = ${num(sv.se)}$${end(sv.se)}. 그래서 $${right ? "b" : "a"} = ${num(sv.p)} ${right ? "+" : "-"} ${z} \\times ${num(sv.se)} = ${num(sv.p)} ${right ? "+" : "-"} ${num(half)} = ${num(ans)}$${end(ans)}.`,
        });
      },
    },
    {
      id: "margin",
      title: "오차 범위 읽기",
      level: 2,
      make: (r) => {
        const conf = r.bool(0.6) ? 95 : 99;
        const { z, note } = CONF[conf];
        const sv = niceSurvey(r, [10, 12, 15, 20, 24, 25, 30, 40, 50]);
        const s = r.pick(SURVEYS);
        const half = round(z * sv.se * 100, 8);
        need(ends(half, 2) && okFor(s, sv.p));
        return numeric({
          prompt: `${s.pop} ${comma(sv.n)}${josa(s.u, "을/를")} 임의추출해 조사한 ${s.rate}이 ${num(round(sv.p * 100))}%였어요. 신뢰도 ${conf}%에서 오차 범위(신뢰구간 길이의 절반)는 ±몇 %p일까요? ${note}`,
          answer: half,
          unit: "%p",
          hints: [`오차 범위는 $${z}\\sqrt{\\dfrac{${PH}\\hat{q}}{n}}$이에요.`, "소수로 구한 다음 100을 곱해 %p로 바꿔요."],
          explain: `$\\sqrt{\\frac{${num(sv.p)} \\times ${num(sv.q)}}{${sv.n}}} = \\frac{${num(sv.root)}}{${sv.k}} = ${num(sv.se)}$이고 $${z} \\times ${num(sv.se)} = ${num(round(half / 100, 8))}$${end(round(half / 100, 8))}. 100을 곱하면 ±${num(half)}%p예요.`,
        });
      },
    },
    {
      id: "margin-scale",
      title: "표본의 크기와 오차 범위",
      level: 2,
      make: (r) => {
        // 신뢰도 95%, 표본비율 0.5일 때의 실제 오차 범위(%p)는 98 ÷ √n. 두 표본의 크기는 k1², k2²
        const [ka, kb] = r.pick([[10, 20], [10, 40], [10, 50], [10, 70], [14, 28], [14, 70], [20, 40], [35, 70], [7, 14], [7, 28], [7, 35]]);
        const up = r.bool(0.6);
        const [k1, k2] = up ? [ka, kb] : [kb, ka];
        const [n1, n2] = [k1 * k1, k2 * k2];
        const k = kb / ka;
        const [m1, m2] = [round(98 / k1), round(98 / k2)];
        const s = r.pick(SURVEYS.filter((x) => x.u !== "개"));
        return numeric({
          prompt: `${comma(n1)}${josa(s.u, "을/를")} 조사한 ${s.rate}의 오차 범위가 ±${num(m1)}%p였어요. 신뢰도와 표본비율이 같다고 할 때, ${comma(n2)}${josa(s.u, "을/를")} 조사하면 오차 범위는 ±몇 %p가 될까요?`,
          answer: m2,
          unit: "%p",
          hints: [`오차 범위는 $z\\sqrt{\\dfrac{${PH}\\hat{q}}{n}}$이에요. 바뀌는 것은 $\\sqrt{n}$뿐이에요.`, `표본의 크기가 ${up ? `${k * k}배` : `$\\frac{1}{${k * k}}$배`}가 되면 $\\sqrt{n}$은 몇 배가 될까요?`],
          explain: up
            ? `표본의 크기가 ${k * k}배가 되면 $\\sqrt{n}$이 ${k}배가 되어 오차 범위는 $\\frac{1}{${k}}$배가 돼요. $${num(m1)} \\div ${k} = ${num(m2)}$${josaOnly(num(m2), "이라/라")} ±${num(m2)}%p예요.`
            : `표본의 크기가 $\\frac{1}{${k * k}}$배가 되면 $\\sqrt{n}$이 $\\frac{1}{${k}}$배가 되어 오차 범위는 ${k}배가 돼요. $${num(m1)} \\times ${k} = ${num(m2)}$${josaOnly(num(m2), "이라/라")} ±${num(m2)}%p예요.`,
        });
      },
    },
    {
      id: "min-size",
      title: "필요한 표본의 크기",
      level: 3,
      make: (r) => {
        const conf = r.bool(0.55) ? 95 : 99;
        const { z, note } = CONF[conf];
        // z × 0.5를 100배 한 값: 98 또는 129
        const zh = conf === 95 ? 98 : 129;
        const e = r.int(1, 14);
        need((zh * 100) % e === 0);
        // √n ≥ (zh/100) ÷ (e/100) = zh/e
        const nMin = Math.ceil((zh * zh) / (e * e));
        need(nMin >= 40);
        const s = r.pick(SURVEYS.filter((x) => x.u === "명"));
        return numeric({
          prompt: `${josa(s.pop, "을/를")} 대상으로 ${s.rate}을 신뢰도 ${conf}%로 조사해 오차 범위(신뢰구간 길이의 절반)를 ${num(e / 100)} 이하로 하려고 해요. ${s.rate}을 모르므로 $${PH} = 0.5$로 생각할 때, 표본의 크기는 적어도 몇 명이어야 할까요? ${note}`,
          answer: nMin,
          unit: "명",
          hints: [`오차 범위는 $${z}\\sqrt{\\dfrac{0.5 \\times 0.5}{n}} = \\dfrac{${num(zh / 100)}}{\\sqrt{n}}$이에요.`, "이 값이 주어진 값 이하라는 부등식을 $\\sqrt{n}$에 대해 풀어요. 사람 수는 자연수예요."],
          explain: `$\\frac{${num(zh / 100)}}{\\sqrt{n}} \\le ${num(e / 100)}$에서 $\\sqrt{n} \\ge ${num(round(zh / e))}$, 곧 $n \\ge ${num(round((zh * zh) / (e * e)))}$${end(round((zh * zh) / (e * e)))}. 그래서 적어도 ${comma(nMin)}명이에요.`,
        });
      },
    },
    {
      id: "recover-count",
      title: "신뢰구간에서 거꾸로 찾기",
      level: 3,
      make: (r) => {
        const conf = r.bool(0.6) ? 95 : 99;
        const { z } = CONF[conf];
        const sv = niceSurvey(r, [10, 15, 20, 25, 30, 40, 50]);
        const s = r.pick(SURVEYS);
        const half = round(z * sv.se, 8);
        need(ends(half, 4) && okFor(s, sv.p));
        const [a, b] = [round(sv.p - half), round(sv.p + half)];
        return numeric({
          prompt: `${s.pop} ${comma(sv.n)}${josa(s.u, "을/를")} 임의추출해 구한 모비율 $p$의 신뢰도 ${conf}%의 신뢰구간이 $${num(a)} \\le p \\le ${num(b)}$${josaOnly(num(b), "이었어요/였어요")}. 표본 중 ${josa(s.has, "은/는")} 몇 ${josa(s.u, "이었을까요/였을까요")}?`,
          answer: sv.x,
          unit: s.u,
          hints: [`신뢰구간은 표본비율 $${PH}$을 한가운데에 둔 구간이에요.`, `$${PH}$을 찾으면 $X = n \\times ${PH}$예요.`],
          explain: `신뢰구간의 한가운데가 표본비율이에요. $${PH} = \\frac{${num(a)} + ${num(b)}}{2} = ${num(sv.p)}$${end(sv.p, "이라/라")} $${sv.n} \\times ${num(sv.p)} = ${sv.x}$(${s.u})${josaOnly(s.u, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
