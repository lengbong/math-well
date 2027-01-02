import type { PracticeSet } from "@/content/types";
import { frac, josa, josaOnly, need, num, numeric, pickOne, reduce, round } from "@/lib/practice";

type Pair = `${string}/${string}`;
/** 수·식 뒤에 조사를 붙인다 */
const J = (tex: string, pair: Pair = "이에요/예요") => josa(`$${tex}$`, pair);
/** 분수로 끝나는 문장의 끝말(분자로 고른다) */
const E = (n: number, d: number, pair: Pair = "이에요/예요") => josaOnly(reduce(n, d)[0], pair);
/** 표준정규분포표의 값 P(0 ≤ Z ≤ z) × 10000 */
const TABLE: Record<string, number> = { "0.5": 1915, "1": 3413, "1.5": 4332, "2": 4772, "2.5": 4938, "3": 4987 };
const ZS = [0.5, 1, 1.5, 2, 2.5, 3];
const T = (z: number) => TABLE[String(z)];
const dec = (x: number) => num(x / 10000);
const zNote = (z: number) => `(단, $\\mathrm{P}(0 \\le Z \\le ${z}) = ${dec(T(z))}$)`;
/** 신뢰도(95, 99)에 맞는 z와 문제에 붙이는 말 */
const CONF = {
  95: { z: 1.96, note: "(단, $\\mathrm{P}(-1.96 \\le Z \\le 1.96) = 0.95$)" },
  99: { z: 2.58, note: "(단, $\\mathrm{P}(-2.58 \\le Z \\le 2.58) = 0.99$)" },
} as const;
const XB = "\\overline{X}";
/** 소수 둘째 자리 안에서 끝나는 수인지 */
const short = (x: number) => Number.isInteger(round(x * 100, 6));

const set: PracticeSet = {
  conceptId: "h2-mean-estimation",
  templates: [
    {
      id: "standard-error",
      title: "표본평균의 표준편차",
      level: 1,
      make: (r) => {
        const k = r.int(2, 10);
        const s = r.int(2, 40);
        const ans = s / k;
        need(short(ans) && s !== k);
        return numeric({
          prompt: `모표준편차가 ${s}인 모집단에서 크기 ${k * k}인 표본을 임의추출할 때, 표본평균 $${XB}$의 표준편차 $\\sigma(${XB})$를 구하세요.${Number.isInteger(ans) ? "" : " (소수로 답하세요.)"}`,
          answer: round(ans),
          hints: ["$\\sigma(\\overline{X}) = \\dfrac{\\sigma}{\\sqrt{n}}$예요.", `$\\sqrt{${k * k}} = ${k}$${josaOnly(k, "이에요/예요")}.`],
          explain: `$\\sigma(${XB}) = \\frac{${s}}{\\sqrt{${k * k}}} = \\frac{${s}}{${k}} = ${num(ans)}$${josaOnly(num(ans), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "mean-var",
      title: "표본평균의 평균과 분산",
      level: 1,
      make: (r) => {
        const m = r.int(10, 90);
        const s = r.int(2, 12);
        const n = r.int(4, 50);
        const askE = r.bool(0.35);
        const isInt = askE || (s * s) % n === 0;
        need(n !== s && n !== s * s);
        return numeric({
          prompt: `모평균이 ${m}, 모표준편차가 ${s}인 모집단에서 크기 ${n}인 표본을 임의추출할 때, $\\mathrm{${askE ? "E" : "V"}}(${XB})$를 구하세요.${isInt ? "" : " (분수로 답하세요.)"}`,
          answer: askE ? m : (s * s) / n,
          hints: ["$\\mathrm{E}(\\overline{X}) = m$, $\\mathrm{V}(\\overline{X}) = \\dfrac{\\sigma^2}{n}$이에요."],
          explain: askE
            ? `표본평균의 평균은 표본의 크기와 상관없이 모평균과 같아요. ${J(`\\mathrm{E}(${XB}) = ${m}`)}.`
            : `모분산은 ${J(`${s}^2 = ${s * s}`)}. $\\mathrm{V}(${XB}) = \\frac{${s * s}}{${n}}${reduce(s * s, n)[1] === n ? "" : ` = ${frac(s * s, n)}`}$${E(s * s, n)}. 표준편차 ${s}${josaOnly(s, "을/를")} 그대로 나누지 않도록 주의해요.`,
        });
      },
    },
    {
      id: "size-change",
      title: "표본의 크기와 퍼짐",
      level: 1,
      make: (r) => {
        const k = r.int(2, 6);
        const n1 = r.pick([4, 9, 16, 25, 36, 50, 100]);
        const up = r.bool(0.6);
        const n2 = up ? n1 * k * k : n1 / (k * k);
        need(Number.isInteger(n2) && n2 >= 4 && n2 <= 2500);
        return numeric({
          prompt: `같은 모집단에서 임의추출하는 표본의 크기를 ${n1}에서 ${josa(n2, "으로/로")} ${up ? "늘리면" : "줄이면"}, 표본평균의 표준편차 $\\sigma(${XB})$는 처음의 몇 배가 될까요?${up ? " (분수로 답하세요.)" : ""}`,
          answer: up ? 1 / k : k,
          hints: ["$\\sigma(\\overline{X}) = \\dfrac{\\sigma}{\\sqrt{n}}$에서 $\\sqrt{n}$이 몇 배가 되는지 봐요.", `표본의 크기는 ${up ? `${k * k}배` : `$\\frac{1}{${k * k}}$배`}가 됐어요.`],
          explain: up
            ? `표본의 크기가 ${k * k}배가 되면 $\\sqrt{n}$은 ${k}배가 돼요. $\\sqrt{n}$으로 나누는 값이니 $\\sigma(${XB})$는 $\\frac{1}{${k}}$배가 돼요.`
            : `표본의 크기가 $\\frac{1}{${k * k}}$배가 되면 $\\sqrt{n}$은 $\\frac{1}{${k}}$배가 돼요. $\\sqrt{n}$으로 나누는 값이니 $\\sigma(${XB})$는 ${k}배가 돼요.`,
        });
      },
    },
    {
      id: "facts",
      title: "추정의 뜻 바로 알기",
      level: 1,
      make: (r) => {
        const n = r.pick([16, 25, 36, 49, 64, 100]);
        const m = r.int(20, 80);
        const ok = r.bool(0.5);
        const items: { t: string; f: string; why: string }[] = [
          {
            t: `같은 모집단에서 크기 ${n}인 표본을 여러 번 뽑으면, 표본평균은 뽑을 때마다 달라질 수 있다.`,
            f: `같은 모집단에서 크기 ${n}인 표본을 여러 번 뽑으면, 모평균도 뽑을 때마다 달라진다.`,
            why: "모평균은 하나로 정해진 값이고, 표본평균은 표본을 뽑을 때마다 달라지는 확률변수예요.",
          },
          {
            t: `신뢰도 95%로 모평균을 추정하는 일을 100번 되풀이하면, 신뢰구간 100개 중 약 95개가 모평균을 포함한다.`,
            f: `신뢰도 95%로 모평균을 추정하는 일을 100번 되풀이하면, 신뢰구간 100개가 모두 반드시 모평균을 포함한다.`,
            why: "신뢰도 95%는 이 방법으로 신뢰구간을 여러 번 만들면 그중 약 95%가 모평균을 포함한다는 뜻이에요. 빗나가는 구간도 약 5% 생겨요.",
          },
          {
            t: `신뢰도를 그대로 두고 표본의 크기를 ${n}에서 ${josa(4 * n, "으로/로")} 늘리면 모평균의 신뢰구간의 길이는 짧아진다.`,
            f: `신뢰도를 그대로 두고 표본의 크기를 ${n}에서 ${josa(4 * n, "으로/로")} 늘리면 모평균의 신뢰구간의 길이는 길어진다.`,
            why: "신뢰구간의 길이는 $2z\\dfrac{\\sigma}{\\sqrt{n}}$이에요. $n$이 커지면 길이가 짧아져요. 4배로 늘리면 절반이 돼요.",
          },
          {
            t: `크기 ${n}인 같은 표본으로 모평균을 추정할 때, 신뢰도를 95%에서 99%로 높이면 신뢰구간의 길이는 길어진다.`,
            f: `크기 ${n}인 같은 표본으로 모평균을 추정할 때, 신뢰도를 95%에서 99%로 높이면 신뢰구간의 길이는 짧아진다.`,
            why: "신뢰도 95%에서는 $z = 1.96$, 99%에서는 $z = 2.58$을 써요. 더 믿을 만하게 하려면 구간을 더 길게 잡아야 해요.",
          },
          {
            t: `모평균이 ${m}인 모집단에서 크기 ${n}인 표본을 임의추출하면 $\\mathrm{E}(${XB}) = ${m}$이다.`,
            f: `모평균이 ${m}인 모집단에서 크기 ${n}인 표본을 임의추출하면 $\\mathrm{E}(${XB}) = \\frac{${m}}{${n}}$이다.`,
            why: `표본평균의 평균은 표본의 크기와 상관없이 모평균과 같아요. $n$으로 나누는 것은 분산이에요.`,
          },
          {
            t: `모집단이 정규분포를 따르지 않아도 표본의 크기가 충분히 크면 표본평균은 거의 정규분포를 따른다.`,
            f: `모집단이 정규분포를 따르지 않으면 표본의 크기가 아무리 커도 표본평균의 분포는 종 모양에 가까워지지 않는다.`,
            why: "모집단이 정규분포가 아니어도 $n$이 충분히 크면 표본평균은 거의 정규분포 $\\mathrm{N}\\left(m, \\dfrac{\\sigma^2}{n}\\right)$을 따라요.",
          },
          {
            t: `표본평균이 ${m}일 때 만든 모평균의 신뢰구간은 ${m}${josaOnly(m, "을/를")} 한가운데에 둔 구간이다.`,
            f: `모평균의 신뢰구간은 언제나 모평균을 한가운데에 둔 구간이다.`,
            why: "신뢰구간은 표본평균 $\\overline{x}$를 가운데 두고 양쪽으로 $z\\dfrac{\\sigma}{\\sqrt{n}}$만큼 벌린 구간이에요. 모평균은 모르는 값이라 가운데에 둘 수 없어요.",
          },
          {
            t: `표본평균으로 모평균을 추정하려면 표본을 어느 쪽으로도 치우치지 않게 임의로 뽑아야 한다.`,
            f: `표본의 크기가 ${n * 100}처럼 크기만 하면, 조사하기 쉬운 곳에서만 뽑아도 모평균을 잘 추정할 수 있다.`,
            why: "치우치게 뽑으면 표본평균의 평균이 모평균과 달라져요. 표본은 모집단을 고루 닮도록 임의로 뽑아야 해요.",
          },
          {
            t: `모표준편차, 표본의 크기, 신뢰도가 같으면, 표본평균이 ${m}이든 ${m + 5}이든 신뢰구간의 길이는 같다.`,
            f: `모표준편차, 표본의 크기, 신뢰도가 같아도, 표본평균이 ${m}일 때보다 ${m + 5}일 때 신뢰구간의 길이가 더 길다.`,
            why: "신뢰구간의 길이 $2z\\dfrac{\\sigma}{\\sqrt{n}}$에는 표본평균이 들어 있지 않아요. 표본평균은 구간의 자리만 정해요.",
          },
          {
            t: `표본의 크기를 ${n}에서 ${josa(4 * n, "으로/로")} 늘리면 표본평균의 표준편차는 절반이 된다.`,
            f: `표본의 크기를 ${n}에서 ${josa(4 * n, "으로/로")} 늘리면 표본평균의 표준편차는 $\\frac{1}{4}$배가 된다.`,
            why: "$\\sigma(\\overline{X}) = \\dfrac{\\sigma}{\\sqrt{n}}$이라, $n$이 4배가 되면 $\\sqrt{n}$이 2배가 되어 표준편차는 절반이 돼요.",
          },
        ];
        const it = r.pick(items);
        return pickOne({
          prompt: `다음 설명이 옳은지 고르세요.\n\n${ok ? it.t : it.f}`,
          choices: ["옳다", "옳지 않다"],
          correct: ok ? "옳다" : "옳지 않다",
          hints: ["모평균은 정해진 값, 표본평균은 뽑을 때마다 달라지는 값이에요.", "신뢰구간은 표본평균을 가운데 두고 양쪽으로 $z\\dfrac{\\sigma}{\\sqrt{n}}$만큼 벌린 구간이에요."],
          explain: `${ok ? "옳아요." : "옳지 않아요."} ${it.why}`,
        });
      },
    },
    {
      id: "xbar-prob",
      title: "표본평균의 확률",
      level: 2,
      make: (r) => {
        const k = r.pick([2, 3, 4, 5, 6, 8, 10]);
        const se = r.pick([1, 2, 3, 4, 5]);
        const s = se * k;
        const m = r.int(6, 40) * 5;
        const z = r.pick(ZS);
        need(Number.isInteger(z * se) && 3 * s <= m);
        const kind = r.pick(["hiTail", "loTail", "mid", "body"] as const);
        const c = kind === "loTail" ? m - z * se : m + z * se;
        const [cond, p] = {
          hiTail: [`${XB} \\ge ${c}`, 5000 - T(z)],
          loTail: [`${XB} \\le ${c}`, 5000 - T(z)],
          mid: [`${m} \\le ${XB} \\le ${c}`, T(z)],
          body: [`${XB} \\le ${c}`, 5000 + T(z)],
        }[kind] as [string, number];
        const zc = kind === "loTail" ? -z : z;
        const last = {
          hiTail: `$\\mathrm{P}(Z \\ge ${z}) = 0.5 - ${dec(T(z))} = ${dec(p)}$`,
          loTail: `$\\mathrm{P}(Z \\le ${-z}) = \\mathrm{P}(Z \\ge ${z}) = 0.5 - ${dec(T(z))} = ${dec(p)}$`,
          mid: `$\\mathrm{P}(0 \\le Z \\le ${z}) = ${dec(p)}$`,
          body: `$\\mathrm{P}(Z \\le ${z}) = 0.5 + ${dec(T(z))} = ${dec(p)}$`,
        }[kind];
        return numeric({
          prompt: `정규분포 $\\mathrm{N}(${m}, ${s}^2)$을 따르는 모집단에서 크기 ${k * k}인 표본을 임의추출할 때, ${josa(`$\\mathrm{P}(${cond})$`, "을/를")} 소수로 답하세요. ${zNote(z)}`,
          answer: p / 10000,
          hints: [`$${XB}$의 표준편차는 $\\frac{${s}}{\\sqrt{${k * k}}} = ${se}$${josaOnly(se, "이에요/예요")}. 모표준편차 ${s}${josaOnly(s, "이/가")} 아니에요.`, `$Z = \\frac{${XB} - ${m}}{${se}}$로 표준화해요.`],
          explain: `$${XB}$는 $\\mathrm{N}(${m}, ${se}^2)$을 따라요. ${c}${josaOnly(c, "을/를")} 표준화하면 $\\frac{${c} - ${m}}{${se}} = ${zc}$${josaOnly(z, "이라/라")} ${last}${josaOnly(dec(p), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "ci-end",
      title: "신뢰구간의 끝",
      level: 2,
      make: (r) => {
        const conf = r.bool(0.65) ? 95 : 99;
        const { z, note } = CONF[conf];
        const k = r.pick([2, 4, 5, 6, 8, 10, 20]);
        const s = r.int(2, 30);
        const se = s / k;
        need(Number.isInteger(se * 2) && s !== k);
        const xbar = r.int(20, 180);
        const right = r.bool(0.5);
        const half = round(z * se);
        const ans = round(right ? xbar + half : xbar - half);
        return numeric({
          prompt: `모표준편차가 ${s}인 모집단에서 크기 ${k * k}인 표본을 임의추출했더니 표본평균이 ${xbar}${josaOnly(xbar, "이었어요/였어요")}. 모평균 $m$의 신뢰도 ${conf}%의 신뢰구간이 $a \\le m \\le b$일 때, $${right ? "b" : "a"}$의 값을 소수로 답하세요. ${note}`,
          answer: ans,
          hints: [`신뢰구간은 $\\overline{x} - ${z}\\dfrac{\\sigma}{\\sqrt{n}} \\le m \\le \\overline{x} + ${z}\\dfrac{\\sigma}{\\sqrt{n}}$이에요.`, `$\\frac{\\sigma}{\\sqrt{n}} = \\frac{${s}}{${k}} = ${num(se)}$`],
          explain: `$${right ? "b" : "a"} = ${xbar} ${right ? "+" : "-"} ${z} \\times \\frac{${s}}{\\sqrt{${k * k}}} = ${xbar} ${right ? "+" : "-"} ${z} \\times ${num(se)} = ${xbar} ${right ? "+" : "-"} ${num(half)} = ${num(ans)}$${josaOnly(num(ans), "이에요/예요")}. 신뢰구간은 $${num(round(xbar - half))} \\le m \\le ${num(round(xbar + half))}$${josaOnly(num(round(xbar + half)), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "ci-length",
      title: "신뢰구간의 길이",
      level: 2,
      make: (r) => {
        const conf = r.bool(0.5) ? 95 : 99;
        const { z, note } = CONF[conf];
        const k = r.pick([2, 4, 5, 8, 10, 20]);
        const s = r.int(2, 40);
        const se = s / k;
        need(Number.isInteger(se * 2) && s !== k);
        const len = round(2 * z * se);
        return numeric({
          prompt: `모표준편차가 ${s}인 모집단에서 크기 ${k * k}인 표본을 임의추출해 모평균을 신뢰도 ${conf}%로 추정할 때, 신뢰구간의 길이를 소수로 답하세요. ${note}`,
          answer: len,
          hints: ["표본평균을 몰라도 길이는 구할 수 있어요.", `신뢰구간의 길이는 $2 \\times ${z} \\times \\dfrac{\\sigma}{\\sqrt{n}}$이에요.`],
          explain: `구간은 표본평균에서 양쪽으로 $${z} \\times \\frac{${s}}{\\sqrt{${k * k}}}$만큼 뻗어요. 길이는 $2 \\times ${z} \\times ${num(se)} = ${num(len)}$${josaOnly(num(len), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "length-scale",
      title: "표본의 크기와 신뢰구간의 길이",
      level: 2,
      make: (r) => {
        const k = r.int(2, 5);
        const n1 = r.pick([16, 25, 36, 49, 64, 100, 144, 400]);
        const up = r.bool(0.6);
        const n2 = up ? n1 * k * k : n1 / (k * k);
        need(Number.isInteger(n2) && n2 >= 4);
        const unit = r.int(1, 9) / 5;
        const [l1, l2] = up ? [round(unit * k), unit] : [unit, round(unit * k)];
        const conf = r.pick([95, 99]);
        return numeric({
          prompt: `어떤 모집단에서 크기 ${n1}인 표본으로 구한 모평균의 신뢰도 ${conf}%의 신뢰구간의 길이가 ${num(l1)}${josaOnly(num(l1), "이었어요/였어요")}. 같은 신뢰도로 크기 ${n2}인 표본을 쓰면 신뢰구간의 길이는 얼마가 될까요?${Number.isInteger(l2) ? "" : " (소수로 답하세요.)"}`,
          answer: l2,
          hints: ["신뢰구간의 길이는 $2z\\dfrac{\\sigma}{\\sqrt{n}}$이에요. 바뀌는 것은 $\\sqrt{n}$뿐이에요.", `표본의 크기가 ${up ? `${k * k}배` : `$\\frac{1}{${k * k}}$배`}가 되면 $\\sqrt{n}$은 몇 배가 될까요?`],
          explain: up
            ? `표본의 크기가 ${k * k}배가 되면 $\\sqrt{n}$이 ${k}배가 되어 길이는 $\\frac{1}{${k}}$배가 돼요. $${num(l1)} \\div ${k} = ${num(l2)}$${josaOnly(num(l2), "이에요/예요")}.`
            : `표본의 크기가 $\\frac{1}{${k * k}}$배가 되면 $\\sqrt{n}$이 $\\frac{1}{${k}}$배가 되어 길이는 ${k}배가 돼요. $${num(l1)} \\times ${k} = ${num(l2)}$${josaOnly(num(l2), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "min-size",
      title: "필요한 표본의 크기",
      level: 3,
      make: (r) => {
        const conf = r.bool(0.65) ? 95 : 99;
        const { z, note } = CONF[conf];
        const s = r.int(2, 20);
        const len = r.int(1, 8);
        const z100 = Math.round(z * 100);
        need((2 * z100 * s) % len === 0 && s !== len);
        // √n ≥ 2zσ/L = root100/100
        const root100 = (2 * z100 * s) / len;
        const sq = root100 * root100;
        const nMin = Math.ceil(sq / 10000);
        need(nMin >= 20 && nMin <= 3000);
        return numeric({
          prompt: `모표준편차가 ${s}인 모집단의 모평균을 신뢰도 ${conf}%로 추정해요. 신뢰구간의 길이가 ${len} 이하가 되게 하려면 표본의 크기 $n$은 적어도 얼마여야 할까요? ${note}`,
          answer: nMin,
          hints: [`신뢰구간의 길이는 $2 \\times ${z} \\times \\dfrac{${s}}{\\sqrt{n}}$이에요.`, "이 길이가 주어진 값 이하라는 부등식을 $\\sqrt{n}$에 대해 풀어요. $n$은 자연수예요."],
          explain: `$2 \\times ${z} \\times \\frac{${s}}{\\sqrt{n}} \\le ${len}$에서 $\\sqrt{n} \\ge ${num(root100 / 100)}$, 곧 $n \\ge ${num(sq / 10000)}$${josaOnly(num(sq / 10000), "이에요/예요")}. $n$은 자연수이니 적어도 ${josa(nMin, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "recover",
      title: "신뢰구간에서 거꾸로 찾기",
      level: 3,
      make: (r) => {
        const { z, note } = CONF[95];
        const k = r.pick([4, 5, 6, 7, 8, 9, 10, 12]);
        const s = k * r.pick([0.5, 1, 1.5, 2, 2.5, 3]);
        need(Number.isInteger(s) && s !== k);
        const se = s / k;
        const xbar = r.int(20, 150);
        const half = round(z * se);
        const [a, b] = [round(xbar - half), round(xbar + half)];
        const askSigma = r.bool(0.5);
        return numeric({
          prompt: askSigma
            ? `어떤 모집단에서 크기 ${k * k}인 표본을 임의추출해 구한 모평균 $m$의 신뢰도 95%의 신뢰구간이 $${num(a)} \\le m \\le ${num(b)}$${josaOnly(num(b), "이었어요/였어요")}. 모표준편차 $\\sigma$의 값을 구하세요. ${note}`
            : `모표준편차가 ${s}인 모집단에서 표본을 임의추출해 구한 모평균 $m$의 신뢰도 95%의 신뢰구간이 $${num(a)} \\le m \\le ${num(b)}$${josaOnly(num(b), "이었어요/였어요")}. 표본의 크기 $n$을 구하세요. ${note}`,
          answer: askSigma ? s : k * k,
          hints: ["구간의 길이를 먼저 구해요. 길이는 $2 \\times 1.96 \\times \\dfrac{\\sigma}{\\sqrt{n}}$과 같아요.", "길이를 $2 \\times 1.96 = 3.92$로 나누면 $\\dfrac{\\sigma}{\\sqrt{n}}$이 나와요."],
          explain:
            `구간의 길이는 $${num(b)} - ${num(a)} = ${num(round(b - a))}$이고, 이것이 $2 \\times 1.96 \\times \\frac{\\sigma}{\\sqrt{n}}$이니 $\\frac{\\sigma}{\\sqrt{n}} = ${num(round(b - a))} \\div 3.92 = ${num(se)}$${josaOnly(num(se), "이에요/예요")}. ` +
            (askSigma
              ? `$\\sqrt{${k * k}} = ${k}$이므로 ${J(`\\sigma = ${num(se)} \\times ${k} = ${s}`)}.`
              : `$\\sqrt{n} = ${s} \\div ${num(se)} = ${k}$이므로 ${J(`n = ${k * k}`)}.`),
        });
      },
    },
  ],
};
export default set;
