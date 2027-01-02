import type { PracticeSet } from "@/content/types";
import { choice, josa, josaOnly, need, num, numeric, paren, sum, type Rng } from "@/lib/practice";

/** 합이 0이고 분산이 자연수인 편차 묶음(오름차순)을 모두 만든다. 값은 -6 이상 6 이하, 서로 다른 값이 minKinds개 이상 */
function devSets(n: number, minKinds: number): number[][] {
  const out: number[][] = [];
  const go = (cur: number[], lo: number) => {
    if (cur.length === n) {
      const sq = sum(cur.map((d) => d * d));
      // 같은 값이 너무 많이 겹치는 밋밋한 묶음은 뺀다
      if (sum(cur) === 0 && sq > 0 && sq % n === 0 && new Set(cur).size >= minKinds) out.push([...cur]);
      return;
    }
    for (let d = lo; d <= 6; d++) go([...cur, d], d);
  };
  go([], -6);
  return out;
}
const POOL: Record<number, number[][]> = { 4: devSets(4, 3), 5: devSets(5, 3), 6: devSets(6, 4) };
const variance = (devs: number[]) => sum(devs.map((d) => d * d)) / devs.length;
const isSquare = (v: number) => Number.isInteger(Math.sqrt(v));
/** 분산이 제곱수인(표준편차가 자연수인) 묶음 */
const SQUARE_POOL: Record<number, number[][]> = { 4: devSets(4, 2).filter((d) => isSquare(variance(d))), 5: devSets(5, 2).filter((d) => isSquare(variance(d))), 6: devSets(6, 3).filter((d) => isSquare(variance(d))) };

const listTex = (xs: (number | string)[]) => xs.map((x) => (typeof x === "number" ? num(x) : x)).join(",\\ ");
const squaresTex = (devs: number[]) => devs.map((d) => `${paren(d)}^2`).join(" + ");
const addTex = (xs: (number | string)[]) => xs.map((x) => (typeof x === "number" ? paren(x) : x)).join(" + ");
/** 편차 묶음에서 자료 만들기(섞어서) */
function dataFrom(r: Rng, devs: number[], mean: number) {
  const d = r.shuffle(devs);
  return { devs: d, xs: d.map((v) => mean + v) };
}
const NAMES = ["하린", "준우", "서아", "도윤", "지유", "민재", "나은", "시후"];
const CONTEXTS = [
  { what: "한 달 동안 도서관에 간 횟수", unit: "회", lo: 7, hi: 12 },
  { what: "한 달 동안 읽은 책의 수", unit: "권", lo: 7, hi: 12 },
  { what: "쪽지 시험 점수", unit: "점", lo: 9, hi: 14 },
  { what: "턱걸이 횟수", unit: "회", lo: 7, hi: 12 },
  { what: "하루 동안 받은 문자 메시지의 수", unit: "개", lo: 8, hi: 20 },
];

const set: PracticeSet = {
  conceptId: "m3-dispersion",
  templates: [
    {
      id: "deviation",
      title: "편차 구하기",
      level: 1,
      make: (r) => {
        const mean = r.int(6, 40);
        const { xs } = dataFrom(r, r.pick(POOL[5]), mean);
        const v = r.pick(xs.filter((x) => x !== mean));
        need(new Set(xs).size >= 4);
        return numeric({
          prompt: `자료 $${listTex(xs)}$에서 변량 **${v}**의 편차를 구하세요.`,
          answer: v - mean,
          hints: ["먼저 평균을 구해요.", "편차는 (변량) − (평균)이에요. 평균보다 작은 변량의 편차는 음수예요."],
          explain: `평균은 $${sum(xs)} \\div 5 = ${mean}$${josaOnly(mean, "이에요/예요")}. ${v}의 편차는 ${josa(`$${v} - ${mean} = ${num(v - mean)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "deviation-sum",
      title: "편차의 합은 0",
      level: 1,
      make: (r) => {
        const n = r.pick([4, 5, 6]);
        const known = Array.from({ length: n - 1 }, () => r.nonzero(-6, 6));
        const x = -sum(known);
        need(x !== 0 && Math.abs(x) <= 7);
        const at = r.int(0, n - 1);
        const shown: (number | string)[] = [...known];
        shown.splice(at, 0, "x");
        const s = sum(known);
        return numeric({
          prompt: `변량 ${n}개의 편차가 $${listTex(shown)}$${josaOnly(listTex(shown), "이에요/예요")}. $x$의 값을 구하세요.`,
          answer: x,
          hints: ["편차를 모두 더하면 언제나 얼마일까요?"],
          explain: `편차의 합은 0이에요. $${addTex(shown)} = 0$에서 $${num(s)} + x = 0$이니 ${josa(`$x = ${num(x)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "variance-from-deviations",
      title: "편차로 분산 구하기",
      level: 1,
      make: (r) => {
        const n = r.pick([4, 5, 6]);
        const devs = r.shuffle(r.pick(POOL[n]));
        const sq = sum(devs.map((d) => d * d));
        return numeric({
          prompt: `변량 ${n}개의 편차가 $${listTex(devs)}$일 때, 이 자료의 분산을 구하세요.`,
          answer: sq / n,
          hints: ["편차를 하나씩 제곱해서 모두 더해요.", `그 총합을 변량의 개수 ${josa(n, "으로/로")} 나눠요.`],
          explain: `편차의 제곱의 총합은 $${squaresTex(devs)} = ${sq}$${josaOnly(sq, "이에요/예요")}. 분산은 ${josa(`$${sq} \\div ${n} = ${sq / n}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "variance-of-data",
      title: "자료의 분산 구하기",
      level: 2,
      make: (r) => {
        const mean = r.int(5, 30);
        const { devs, xs } = dataFrom(r, r.pick(POOL[5]), mean);
        const sq = sum(devs.map((d) => d * d));
        need(new Set(xs).size >= 3 && Math.min(...xs) >= 1);
        return numeric({
          prompt: `자료 $${listTex(xs)}$의 분산을 구하세요.`,
          answer: sq / 5,
          hints: ["평균을 구한 다음, 변량마다 편차 (변량) − (평균)을 구해요.", "편차를 제곱해서 더한 총합을 변량의 개수 5로 나눠요."],
          explain: `평균은 $${sum(xs)} \\div 5 = ${mean}$이고 편차는 $${listTex(devs)}$${josaOnly(listTex(devs), "이에요/예요")}. 편차의 제곱의 총합이 $${squaresTex(devs)} = ${sq}$이므로 분산은 ${josa(`$${sq} \\div 5 = ${sq / 5}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "standard-deviation",
      title: "표준편차 구하기",
      level: 2,
      make: (r) => {
        const n = r.pick([4, 5, 6]);
        const c = r.pick(CONTEXTS);
        const mean = r.int(c.lo, c.hi);
        const { devs, xs } = dataFrom(r, r.pick(SQUARE_POOL[n]), mean);
        const sq = sum(devs.map((d) => d * d));
        const sd = Math.sqrt(sq / n);
        need(Math.min(...xs) >= 1 && new Set(xs).size >= 3);
        return numeric({
          prompt: `학생 ${n}명의 ${c.what}를 조사했더니 $${listTex(xs)}$(${c.unit})${josaOnly(c.unit, "이었어요/였어요")}. 이 자료의 표준편차는 몇 ${c.unit}일까요?`,
          answer: sd,
          unit: c.unit,
          hints: [`평균은 $${sum(xs)} \\div ${n}$${josaOnly(n, "이에요/예요")}. 편차를 구해 제곱하고 모두 더해요.`, "분산을 구한 뒤, 제곱하여 분산이 되는 양수를 찾아요."],
          explain: `평균은 $${sum(xs)} \\div ${n} = ${mean}$(${c.unit})이고 편차는 $${listTex(devs)}$${josaOnly(listTex(devs), "이에요/예요")}. 편차의 제곱의 총합이 ${sq}이므로 분산은 $${sq} \\div ${n} = ${sq / n}$이고, $${sd}^2 = ${sq / n}$이니 표준편차는 ${josa(`${sd}${c.unit}`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "compare-spread",
      title: "누가 더 고를까",
      level: 2,
      make: (r) => {
        const n = r.pick([4, 5]);
        const mean = r.int(6, 8);
        const [da, db] = r.sample(POOL[n], 2);
        const [va, vb] = [variance(da), variance(db)];
        const a = dataFrom(r, da, mean);
        const b = dataFrom(r, db, mean);
        need(va !== vb && Math.max(...a.xs, ...b.xs) <= 10 && Math.min(...a.xs, ...b.xs) >= 1 && Math.max(va, vb) <= 8);
        const [who, other] = va < vb ? ["가 선수", "나 선수"] : ["나 선수", "가 선수"];
        const pts = (xs: number[]) => xs.map((x) => `${x}점`).join(", ");
        return choice(r, {
          prompt: `양궁 선수 두 명이 화살을 ${n}발씩 쐈어요. 가 선수는 ${pts(a.xs)}, 나 선수는 ${pts(b.xs)}을 얻었어요. 점수가 더 고른 선수와 그 까닭을 바르게 말한 것은 무엇일까요?`,
          correct: `${who}, 분산이 더 작아서`,
          wrong: [`${other}, 분산이 더 작아서`, `${who}, 분산이 더 커서`, `${other}, 분산이 더 커서`, "두 선수가 똑같이 고르다, 평균이 같아서"],
          hints: [`두 선수의 평균은 모두 ${mean}점이에요. 평균만으로는 알 수 없어요.`, "선수마다 분산을 구해요. 분산이 작을수록 점수가 평균 가까이에 모여 있어요."],
          explain: `두 선수 모두 평균은 ${mean}점이에요. 가 선수의 편차는 $${listTex(a.devs)}$라서 분산이 $${sum(a.devs.map((d) => d * d))} \\div ${n} = ${va}$, 나 선수의 편차는 $${listTex(b.devs)}$라서 분산이 $${sum(b.devs.map((d) => d * d))} \\div ${n} = ${vb}$${josaOnly(vb, "이에요/예요")}. 분산이 작은 ${who}의 점수가 더 고르게 모여 있어요.`,
        });
      },
    },
    {
      id: "shift-all",
      title: "모든 변량에 같은 수를 더하면",
      level: 2,
      make: (r) => {
        const mean = r.int(10, 70);
        const sd = r.int(2, 9);
        const c = r.int(2, 10);
        const up = r.bool(0.7);
        const k = up ? c : -c;
        const who = r.pick(NAMES);
        need(mean + k > sd + c && sd !== c);
        const opt = (m: number, s: number) => `평균 ${m}점, 표준편차 ${s}점`;
        return choice(r, {
          prompt: `${who}네 반 수행평가 점수의 평균이 ${mean}점, 표준편차가 ${sd}점이었어요. 선생님이 모든 학생의 점수${up ? `에 ${c}점씩 더했어요` : `에서 ${c}점씩 뺐어요`}. 새 점수의 평균과 표준편차는 어떻게 될까요?`,
          correct: opt(mean + k, sd),
          wrong: [opt(mean + k, sd + c), opt(mean, sd), opt(mean, sd + c), opt(mean + k, Math.abs(sd - c))],
          hints: ["모든 변량이 똑같이 바뀌면 평균은 어떻게 될까요?", "편차 (변량) − (평균)은 바뀔까요?"],
          explain: `모든 변량이 ${c}점씩 ${up ? "커지니 평균도" : "작아지니 평균도"} ${c}점 ${up ? "커져" : "작아져"} ${mean + k}점이 돼요. 변량과 평균이 똑같이 바뀌어 편차는 그대로예요. 편차가 그대로니 분산과 표준편차도 그대로 ${sd}점이에요.`,
        });
      },
    },
    {
      id: "square-sum-reverse",
      title: "표준편차에서 거꾸로",
      level: 2,
      make: (r) => {
        const n = r.int(4, 12);
        const sd = r.int(2, 6);
        const total = n * sd * sd;
        const kind = r.int(0, 1);
        return kind === 0
          ? numeric({
              prompt: `변량이 ${n}개인 자료의 표준편차가 ${josa(sd, "이에요/예요")}. 이 자료의 편차의 제곱의 총합을 구하세요.`,
              answer: total,
              hints: ["표준편차를 제곱하면 분산이에요.", "분산은 (편차의 제곱의 총합) ÷ (변량의 개수)예요. 거꾸로 생각해요."],
              explain: `분산은 $${sd}^2 = ${sd * sd}$${josaOnly(sd * sd, "이에요/예요")}. 분산은 편차의 제곱의 총합을 변량의 개수로 나눈 값이므로, 총합은 ${josa(`$${sd * sd} \\times ${n} = ${total}$`, "이에요/예요")}.`,
            })
          : numeric({
              prompt: `어떤 자료의 편차의 제곱의 총합이 ${total}이고 표준편차가 ${josa(sd, "이에요/예요")}. 이 자료의 변량은 모두 몇 개일까요?`,
              answer: n,
              unit: "개",
              hints: ["표준편차를 제곱하면 분산이에요.", "분산은 (편차의 제곱의 총합) ÷ (변량의 개수)예요."],
              explain: `분산은 $${sd}^2 = ${sd * sd}$${josaOnly(sd * sd, "이에요/예요")}. $${total} \\div (\\text{변량의 개수}) = ${sd * sd}$이므로 변량의 개수는 $${total} \\div ${sd * sd} = ${n}$(개)예요.`,
            });
      },
    },
    {
      id: "unknown-value-variance",
      title: "모르는 변량이 있는 자료의 분산",
      level: 3,
      make: (r) => {
        const mean = r.int(5, 25);
        const { devs, xs } = dataFrom(r, r.pick(POOL[5]), mean);
        const sq = sum(devs.map((d) => d * d));
        const at = r.int(0, 4);
        const shown: (number | string)[] = xs.map((x, i) => (i === at ? "x" : x));
        const known = xs.filter((_, i) => i !== at);
        need(Math.min(...xs) >= 1 && new Set(xs).size >= 4);
        return numeric({
          prompt: `자료 $${listTex(shown)}$의 평균이 ${mean}일 때, 이 자료의 분산을 구하세요.`,
          answer: sq / 5,
          hints: [`평균이 ${mean}이면 변량의 총합은 $${mean} \\times 5$예요. 먼저 $x$의 값을 구해요.`, "$x$를 구한 다음 편차를 제곱해 평균을 내요."],
          explain: `총합이 $${mean} \\times 5 = ${mean * 5}$이므로 $x = ${mean * 5} - ${sum(known)} = ${xs[at]}$${josaOnly(xs[at], "이에요/예요")}. 편차는 $${listTex(devs)}$이고 편차의 제곱의 총합이 ${sq}이므로 분산은 ${josa(`$${sq} \\div 5 = ${sq / 5}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "unknown-deviation-sd",
      title: "모르는 편차가 있을 때의 표준편차",
      level: 3,
      make: (r) => {
        const n = r.pick([5, 6]);
        const devs = r.shuffle(r.pick(SQUARE_POOL[n]));
        need(new Set(devs).size >= 3);
        const at = r.int(0, n - 1);
        const shown: (number | string)[] = devs.map((d, i) => (i === at ? "x" : d));
        const sq = sum(devs.map((d) => d * d));
        const sd = Math.sqrt(sq / n);
        need(devs[at] !== 0);
        return numeric({
          prompt: `변량 ${n}개의 편차가 $${listTex(shown)}$${josaOnly(listTex(shown), "이에요/예요")}. 이 자료의 표준편차를 구하세요.`,
          answer: sd,
          hints: ["편차의 합은 0이에요. 먼저 $x$의 값을 구해요.", "편차를 모두 제곱해 평균을 내면 분산이고, 제곱하여 분산이 되는 양수가 표준편차예요."],
          explain: `편차의 합이 0이므로 $x = ${num(devs[at])}$${josaOnly(num(devs[at]), "이에요/예요")}. 편차의 제곱의 총합은 $${squaresTex(devs)} = ${sq}$, 분산은 $${sq} \\div ${n} = ${sq / n}$${josaOnly(sq / n, "이에요/예요")}. $${sd}^2 = ${sq / n}$이니 표준편차는 ${josa(sd, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
