import type { PracticeSet } from "@/content/types";
import { choice, comma, josa, need, numeric, sum, type Rng } from "@/lib/practice";

/** 합이 n으로 나누어떨어지는 서로 다른 자료 n개(lo 이상 hi 이하, step 단위) */
function values(r: Rng, n: number, lo: number, hi: number, step = 1): number[] {
  const xs = Array.from({ length: n }, () => r.int(lo / step, hi / step) * step);
  need(new Set(xs).size === n && (sum(xs) / step) % n === 0);
  return xs;
}
const NAMES = ["하린", "준우", "서아", "도윤", "지유", "민재", "나은", "시후"];
const THINGS = [
  { did: "읽은 책은", unit: "쪽", lo: 12, hi: 48, each: "하루에 읽은 쪽수" },
  { did: "넘은 줄넘기는", unit: "번", lo: 30, hi: 95, each: "하루에 넘은 줄넘기 횟수" },
  { did: "모은 붙임딱지는", unit: "장", lo: 4, hi: 25, each: "하루에 모은 붙임딱지 수" },
  { did: "마신 물은", unit: "mL", lo: 300, hi: 900, step: 50, each: "하루에 마신 물의 양" },
  { did: "걸은 걸음은", unit: "걸음", lo: 3000, hi: 9000, step: 500, each: "하루에 걸은 걸음 수" },
];
const list = (xs: number[], unit: string) => xs.map((x) => `${comma(x)}${unit}`).join(", ");
const addTex = (xs: number[]) => xs.join(" + ");

const set: PracticeSet = {
  conceptId: "e6-average",
  templates: [
    {
      id: "mean-3",
      title: "자료 3개의 평균",
      level: 1,
      make: (r) => {
        const t = r.pick(THINGS);
        const xs = values(r, 3, t.lo, t.hi, t.step);
        const who = r.pick(NAMES);
        const total = sum(xs);
        return numeric({
          prompt: `${who}네 모둠 친구 한 명이 사흘 동안 ${t.did} 날마다 ${list(xs, t.unit)}이에요. ${t.each}의 평균은 몇 ${t.unit}일까요?`,
          answer: total / 3,
          unit: t.unit,
          hints: ["사흘의 기록을 모두 더해요.", "합계를 날수 3으로 나눠요."],
          explain: `$${addTex(xs)} = ${total}$이고 $${total} \\div 3 = ${total / 3}$이니 평균은 ${comma(total / 3)}${t.unit}이에요.`,
        });
      },
    },
    {
      id: "mean-many",
      title: "자료 4~5개의 평균",
      level: 1,
      make: (r) => {
        const n = r.pick([4, 5]);
        const xs = values(r, n, 60, 100);
        const total = sum(xs);
        return numeric({
          prompt: `${r.pick(NAMES)}네 모둠 ${n}명의 수학 점수는 ${list(xs, "점")}이에요. 이 모둠의 평균 점수는 몇 점일까요?`,
          answer: total / n,
          unit: "점",
          hints: [`${n}명의 점수를 모두 더해요.`, `합계를 사람 수 ${josa(n, "으로/로")} 나눠요.`],
          explain: `점수의 합은 $${addTex(xs)} = ${total}$(점)이에요. $${total} \\div ${n} = ${total / n}$이니 평균은 ${total / n}점이에요.`,
        });
      },
    },
    {
      id: "total-from-mean",
      title: "평균으로 합계 구하기",
      level: 1,
      make: (r) => {
        const n = r.int(4, 9);
        const m = r.int(12, 45);
        return numeric({
          prompt: `${r.pick(NAMES)}네 반은 ${n}일 동안 하루 평균 ${m}쪽씩 책을 읽었어요. ${n}일 동안 읽은 쪽수는 모두 몇 쪽일까요?`,
          answer: n * m,
          unit: "쪽",
          hints: ["평균은 합계를 날수로 나눈 값이에요.", "거꾸로, 합계는 평균에 날수를 곱하면 돼요."],
          explain: `(합계) = (평균) × (자료의 수)예요. $${m} \\times ${n} = ${n * m}$이니 모두 ${n * m}쪽이에요.`,
        });
      },
    },
    {
      id: "compare-groups",
      title: "두 모둠의 평균 비교",
      level: 2,
      make: (r) => {
        const na = r.int(3, 5);
        const nb = r.pick([3, 4, 5].filter((k) => k !== na));
        const a = values(r, na, 5, 20);
        const b = values(r, nb, 5, 20);
        const ma = sum(a) / na;
        const mb = sum(b) / nb;
        need(ma !== mb && sum(a) !== sum(b) && ma > mb === sum(a) < sum(b), "합계가 큰 쪽과 평균이 큰 쪽이 달라야 재미있음");
        const win = ma > mb ? "가 모둠" : "나 모둠";
        return choice(r, {
          prompt: `가 모둠 ${na}명이 넣은 공은 ${list(a, "개")}이고, 나 모둠 ${nb}명이 넣은 공은 ${list(b, "개")}예요. 한 사람당 넣은 공의 수가 더 많은 모둠은 어디일까요?`,
          correct: `${win} (평균 ${Math.max(ma, mb)}개)`,
          wrong: [
            `${win === "가 모둠" ? "나 모둠" : "가 모둠"} (합계가 더 커서)`,
            "두 모둠이 같아요",
            `${win === "가 모둠" ? "나 모둠" : "가 모둠"} (사람이 더 많아서)`,
            "알 수 없어요",
          ],
          hints: ["사람 수가 다르면 합계로 비교할 수 없어요.", "모둠마다 평균을 구해 비교해요."],
          explain: `가 모둠의 평균은 $${sum(a)} \\div ${na} = ${ma}$(개), 나 모둠의 평균은 $${sum(b)} \\div ${nb} = ${mb}$(개)예요. 합계는 ${sum(a) > sum(b) ? "가" : "나"} 모둠이 더 크지만, 한 사람당으로 보면 ${win}이 더 많아요.`,
        });
      },
    },
    {
      id: "missing-value",
      title: "빠진 자료 찾기",
      level: 2,
      make: (r) => {
        const n = r.pick([4, 5]);
        const xs = values(r, n, 70, 100);
        const m = sum(xs) / n;
        const known = xs.slice(0, n - 1);
        const last = xs[n - 1];
        return numeric({
          prompt: `${n}번 본 시험의 평균이 ${m}점이에요. ${n - 1}번의 점수가 ${list(known, "점")}일 때, 나머지 한 번의 점수는 몇 점일까요?`,
          answer: last,
          unit: "점",
          hints: [`${n}번의 점수 합계는 (평균) × ${josa(n, "이에요/예요")}.`, `합계에서 아는 점수 ${n - 1}개를 모두 빼요.`],
          explain: `합계는 $${m} \\times ${n} = ${m * n}$(점)이에요. 아는 점수의 합은 $${addTex(known)} = ${sum(known)}$(점)이니 나머지는 $${m * n} - ${sum(known)} = ${last}$(점)이에요.`,
        });
      },
    },
    {
      id: "mean-after-join",
      title: "자료가 하나 늘었을 때의 평균",
      level: 2,
      make: (r) => {
        const n = r.int(3, 7);
        const m = r.int(20, 40);
        const m2 = m + r.pick([-3, -2, -1, 1, 2, 3]);
        const x = m2 * (n + 1) - m * n;
        need(x >= 15 && x <= 60);
        return numeric({
          prompt: `${n}명의 평균 몸무게가 ${m} kg인 모둠에 몸무게가 ${x} kg인 친구가 들어왔어요. ${n + 1}명의 평균 몸무게는 몇 kg일까요?`,
          answer: m2,
          unit: "kg",
          hints: [`처음 ${n}명의 몸무게 합계부터 구해요. (평균) × (사람 수)예요.`, `새 친구의 몸무게를 더한 다음 ${josa(n + 1, "으로/로")} 나눠요.`],
          explain: `처음 합계는 $${m} \\times ${n} = ${m * n}$(kg)이에요. 새 친구를 더하면 $${m * n} + ${x} = ${m * n + x}$(kg)이고, $${m * n + x} \\div ${n + 1} = ${m2}$이니 평균은 ${m2} kg이에요.`,
        });
      },
    },
    {
      id: "needed-score",
      title: "목표 평균에 필요한 점수",
      level: 3,
      make: (r) => {
        const n = r.int(3, 5);
        const xs = Array.from({ length: n }, () => r.int(70, 95));
        const goal = r.int(80, 92);
        const x = goal * (n + 1) - sum(xs);
        need(x > Math.max(...xs) && x <= 100 && new Set(xs).size === n);
        return numeric({
          prompt: `${r.pick(NAMES)}의 지난 ${n}번 시험 점수는 ${list(xs, "점")}이에요. 다음 시험까지 ${n + 1}번의 평균이 ${goal}점이 되려면 다음 시험에서 몇 점을 받아야 할까요?`,
          answer: x,
          unit: "점",
          hints: [`평균이 ${goal}점이 되려면 ${n + 1}번의 합계가 $${goal} \\times ${n + 1}$이어야 해요.`, "필요한 합계에서 지금까지의 합계를 빼요."],
          explain: `필요한 합계는 $${goal} \\times ${n + 1} = ${goal * (n + 1)}$(점)이에요. 지금까지의 합은 $${addTex(xs)} = ${sum(xs)}$(점)이니 $${goal * (n + 1)} - ${sum(xs)} = ${x}$(점)을 받아야 해요.`,
        });
      },
    },
    {
      id: "combined-mean",
      title: "두 모둠을 합친 평균",
      level: 3,
      make: (r) => {
        const na = r.int(2, 6);
        const nb = r.int(2, 6);
        const ma = r.int(10, 30);
        const mb = r.int(10, 30);
        const total = na * ma + nb * mb;
        need(na !== nb && ma !== mb && total % (na + nb) === 0);
        const m = total / (na + nb);
        return choice(r, {
          prompt: `가 모둠 ${na}명의 평균 독서량은 ${ma}권, 나 모둠 ${nb}명의 평균 독서량은 ${mb}권이에요. 두 모둠을 합친 ${na + nb}명의 평균 독서량은 몇 권일까요?`,
          correct: `${m}권`,
          wrong: [`${(ma + mb) / 2}권`, `${m + 1}권`, `${m - 1}권`, `${ma + mb}권`],
          hints: ["두 평균을 더해 2로 나누면 안 돼요. 사람 수가 다르니까요.", "모둠마다 합계(평균 × 사람 수)를 구해 모두 더한 뒤, 전체 사람 수로 나눠요."],
          explain: `가 모둠의 합계는 $${ma} \\times ${na} = ${ma * na}$(권), 나 모둠의 합계는 $${mb} \\times ${nb} = ${mb * nb}$(권)이에요. 모두 $${total}$권을 ${na + nb}명이 읽었으니 평균은 $${total} \\div ${na + nb} = ${m}$(권)이에요.`,
        });
      },
    },
  ],
};
export default set;
