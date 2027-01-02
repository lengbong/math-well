import type { PracticeSet } from "@/content/types";
import { choice, josa, josaOnly, need, num, numeric, pickOne, range, type Rng } from "@/lib/practice";

const asc = (xs: number[]) => [...xs].sort((a, b) => a - b);
/** 크기순으로 놓인 자료의 중앙값 */
const median = (s: number[]) => (s.length % 2 === 1 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2);
/** 다섯 수. 개수가 홀수이면 중앙값은 아래쪽·위쪽 절반에 넣지 않는다(레슨의 방법) */
function five(xs: number[]) {
  const s = asc(xs);
  const h = Math.floor(s.length / 2);
  const lower = s.slice(0, h);
  const upper = s.slice(s.length - h);
  return { s, lower, upper, min: s[0], q1: median(lower), q2: median(s), q3: median(upper), max: s[s.length - 1] };
}
/** 서로 다른 자료 n개(섞인 순서) */
const data = (r: Rng, n: number, lo: number, hi: number) => r.sample(range(lo, hi), n);
const list = (xs: number[]) => xs.join(",\\ ");
const plain = (xs: number[]) => xs.join(", ");
/** 가운데 값을 어떻게 구했는지 */
const how = (s: number[]) =>
  s.length % 2 === 1
    ? `가운데 값 ${josa(s[(s.length - 1) / 2], "이/가")}`
    : `가운데 두 값 ${josa(s[s.length / 2 - 1], "과/와")} ${s[s.length / 2]}의 평균 ${josa(`$\\frac{${s[s.length / 2 - 1]} + ${s[s.length / 2]}}{2} = ${num(median(s))}$`, "이/가")}`;
const QNAME = { q1: "제1사분위수", q2: "제2사분위수", q3: "제3사분위수" } as const;
const decimalNote = (v: number) => (Number.isInteger(v) ? "" : " 소수로 답하세요.");

const THINGS = [
  { what: "1분 동안 한 윗몸 일으키기 횟수", unit: "회", lo: 12, hi: 50 },
  { what: "통학 시간", unit: "분", lo: 5, hi: 45 },
  { what: "일주일 동안의 독서 시간", unit: "시간", lo: 1, hi: 20 },
  { what: "수학 점수", unit: "점", lo: 40, hi: 99 },
  { what: "1분 동안 넘은 줄넘기 횟수", unit: "회", lo: 40, hi: 130 },
];

const FACTS: { s: string; ok: boolean; why: string }[] = [
  { s: "제2사분위수는 중앙값과 같아요.", ok: true, why: "자료를 크기순으로 놓았을 때 한가운데의 값, 곧 중앙값이 제2사분위수예요." },
  { s: "상자그림의 상자(제1사분위수부터 제3사분위수까지)에는 자료의 약 50%가 들어 있어요.", ok: true, why: "사분위수가 자료를 대략 4등분하니, 상자에는 가운데 두 부분인 약 50%가 들어 있어요." },
  { s: "상자가 길수록 그 안에 들어 있는 자료의 개수가 많아요.", ok: false, why: "상자에는 길이와 관계없이 늘 자료의 약 50%가 들어 있어요. 상자가 길다는 것은 그 자료가 넓게 흩어져 있다는 뜻이에요." },
  { s: "사분위수는 자료에 없는 값일 수도 있어요.", ok: true, why: "가운데 두 값의 평균으로 구할 때가 있어서, 자료에 없는 값이 사분위수가 되기도 해요." },
  { s: "변량의 개수가 홀수일 때는 중앙값을 아래쪽 절반과 위쪽 절반에 모두 넣고 제1·제3사분위수를 구해요.", ok: false, why: "변량의 개수가 홀수이면 중앙값은 어느 쪽 절반에도 넣지 않아요. 넣어 버리면 사분위수가 달라져요." },
  { s: "상자의 길이는 (제3사분위수) − (제1사분위수)예요.", ok: true, why: "상자는 제1사분위수에서 제3사분위수까지 그리므로, 길이는 두 값의 차예요." },
  { s: "상자그림에서 오른쪽 선이 왼쪽 선보다 길면, 큰 쪽에 있는 자료의 개수가 더 많다는 뜻이에요.", ok: false, why: "두 선에는 각각 자료의 약 25%씩 들어 있어요. 선이 길면 그 부분의 자료가 성기게 흩어져 있다는 뜻이에요." },
  { s: "가장 큰 값 하나가 더 커져도 세 사분위수는 바뀌지 않아요.", ok: true, why: "여전히 맨 끝 자리라서 순서가 그대로예요. 순서로 정하는 세 사분위수는 그대로이고 최댓값만 바뀌어요." },
  { s: "상자그림만 보면 자료가 모두 몇 개인지 알 수 있어요.", ok: false, why: "상자그림은 최솟값, 세 사분위수, 최댓값 다섯 수만 보여 줘요. 자료의 개수는 알 수 없어요." },
  { s: "상자 안의 세로선은 제2사분위수(중앙값)의 자리에 그어요.", ok: true, why: "상자는 제1사분위수부터 제3사분위수까지 그리고, 그 안 제2사분위수 자리에 세로선을 그어요." },
  { s: "제1사분위수는 자료 전체의 평균이에요.", ok: false, why: "제1사분위수는 크기순으로 놓은 자료의 아래쪽 절반의 중앙값이에요. 평균과는 달라요." },
  { s: "상자그림의 왼쪽 선(최솟값부터 제1사분위수까지)에는 자료의 약 25%가 들어 있어요.", ok: true, why: "상자그림의 네 부분에는 자료가 대략 같은 개수씩, 곧 약 25%씩 들어 있어요." },
  { s: "상자그림에서 상자의 왼쪽 끝은 최솟값이에요.", ok: false, why: "상자의 왼쪽 끝은 제1사분위수예요. 최솟값은 왼쪽 선의 끝이에요." },
  { s: "상자그림은 같은 축 위에 여러 개를 나란히 그려 여러 집단을 비교하기에 좋아요.", ok: true, why: "집단마다 상자그림을 하나씩 그려 나란히 놓으면 가운데와 흩어진 정도를 한눈에 비교할 수 있어요." },
];

const set: PracticeSet = {
  conceptId: "m3-box-plot",
  templates: [
    {
      id: "second-quartile",
      title: "제2사분위수 구하기",
      level: 1,
      make: (r) => {
        const n = r.pick([7, 8, 9, 10]);
        const xs = data(r, n, 2, 30);
        const f = five(xs);
        need(Number.isInteger(f.q2));
        return numeric({
          prompt: `자료 $${list(xs)}$의 제2사분위수를 구하세요.`,
          answer: f.q2,
          hints: ["먼저 자료를 작은 값부터 크기순으로 늘어놓아요.", "제2사분위수는 중앙값이에요."],
          explain: `크기순으로 놓으면 $${list(f.s)}$${josaOnly(list(f.s), "이에요/예요")}. 변량이 ${n}개이므로 ${how(f.s)} 중앙값, 곧 제2사분위수예요.`,
        });
      },
    },
    {
      id: "quartile-odd",
      title: "개수가 홀수일 때의 사분위수",
      level: 1,
      make: (r) => {
        const n = r.pick([7, 9, 11]);
        const f = five(data(r, n, 2, 40));
        const k = r.pick(["q1", "q3"] as const);
        const half = k === "q1" ? f.lower : f.upper;
        need(Number.isInteger(f[k]));
        return numeric({
          prompt: `크기순으로 늘어놓은 자료 $${list(f.s)}$의 ${QNAME[k]}를 구하세요.`,
          answer: f[k],
          hints: [`변량이 ${n}개(홀수)이니 중앙값 ${josa(f.q2, "을/를")} 빼고 아래쪽 절반과 위쪽 절반으로 나눠요.`, `${k === "q1" ? "아래쪽" : "위쪽"} 절반의 중앙값을 구해요.`],
          explain: `중앙값 ${josa(f.q2, "을/를")} 빼면 ${k === "q1" ? "아래쪽" : "위쪽"} 절반은 $${list(half)}$${josaOnly(list(half), "이에요/예요")}. 이 절반의 ${how(half)} ${QNAME[k]}예요.`,
        });
      },
    },
    {
      id: "box-length-five",
      title: "다섯 수로 상자의 길이 구하기",
      level: 1,
      make: (r) => {
        const t = r.pick(THINGS);
        const [mn, q1, q2, q3, mx] = asc(r.sample(range(t.lo, t.hi), 5));
        need(q3 - q1 !== mx - mn && q1 - mn >= 1 && q3 - q2 !== q2 - q1);
        return numeric({
          prompt: `학생들의 ${josa(t.what, "을/를")} 상자그림으로 나타냈더니 최솟값 ${mn}, 제1사분위수 ${q1}, 제2사분위수 ${q2}, 제3사분위수 ${q3}, 최댓값 ${mx}(${t.unit})${josaOnly(t.unit, "이었어요/였어요")}. 이 상자그림에서 상자의 길이는 몇 ${t.unit}일까요?`,
          answer: q3 - q1,
          unit: t.unit,
          hints: ["상자는 어느 값에서 어느 값까지 그릴까요?"],
          explain: `상자는 제1사분위수에서 제3사분위수까지 그려요. 상자의 길이는 $${q3} - ${q1} = ${q3 - q1}$(${t.unit})${josaOnly(t.unit, "이에요/예요")}. 최댓값과 최솟값의 차 ${mx - mn}${josaOnly(mx - mn, "은/는")} 그림 전체의 길이예요.`,
        });
      },
    },
    {
      id: "quartile-even",
      title: "개수가 짝수일 때의 사분위수",
      level: 2,
      make: (r) => {
        const n = r.pick([8, 10, 12]);
        const xs = data(r, n, 2, 40);
        const f = five(xs);
        const k = r.pick(["q1", "q3"] as const);
        const half = k === "q1" ? f.lower : f.upper;
        return numeric({
          prompt: `자료 $${list(xs)}$의 ${QNAME[k]}를 구하세요.${decimalNote(f[k])}`,
          answer: f[k],
          hints: ["자료를 크기순으로 늘어놓아요.", `변량이 ${n}개(짝수)이니 그대로 ${n / 2}개씩 나눠요. ${k === "q1" ? "아래쪽" : "위쪽"} 절반의 중앙값을 구해요.`],
          explain: `크기순으로 놓으면 $${list(f.s)}$${josaOnly(list(f.s), "이에요/예요")}. ${n}개이니 그대로 반으로 나누면 ${k === "q1" ? "아래쪽" : "위쪽"} 절반은 $${list(half)}$이고, 이 절반의 ${how(half)} ${QNAME[k]}예요.`,
        });
      },
    },
    {
      id: "box-length-data",
      title: "자료에서 상자의 길이 구하기",
      level: 2,
      make: (r) => {
        const t = r.pick(THINGS.slice(0, 4));
        const n = r.pick([10, 11]);
        const xs = data(r, n, t.lo, t.hi);
        const f = five(xs);
        return numeric({
          prompt: `학생 ${n}명의 ${josa(t.what, "이/가")} $${list(xs)}$(${t.unit})${josaOnly(t.unit, "이에요/예요")}. 상자그림을 그렸을 때 상자의 길이(제3사분위수 − 제1사분위수)는 몇 ${t.unit}일까요?`,
          answer: f.q3 - f.q1,
          unit: t.unit,
          hints: [`크기순: $${list(f.s)}$`, n === 10 ? "10개(짝수)이니 그대로 5개씩 나눠요. 각 절반의 중앙값을 구해요." : "11개(홀수)이니 중앙값을 빼고 5개씩 나눠요. 각 절반의 중앙값을 구해요."],
          explain: `${n === 11 ? `중앙값 ${josa(f.q2, "을/를")} 빼고 나누면 ` : ""}아래쪽 절반 $${list(f.lower)}$의 중앙값 ${josa(f.q1, "이/가")} 제1사분위수, 위쪽 절반 $${list(f.upper)}$의 중앙값 ${josa(f.q3, "이/가")} 제3사분위수예요. 상자의 길이는 $${f.q3} - ${f.q1} = ${f.q3 - f.q1}$(${t.unit})${josaOnly(t.unit, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "change-extreme",
      title: "끝 값이 바뀌면",
      level: 2,
      make: (r) => {
        const n = r.pick([9, 11]);
        const f = five(data(r, n, 10, 50));
        const top = r.bool();
        const old = top ? f.max : f.min;
        const now = top ? old + r.int(3, 9) : old - r.int(3, 8);
        const ok = top ? "최댓값만" : "최솟값만";
        return choice(r, {
          prompt: `학생 ${n}명의 윗몸 일으키기 기록을 크기순으로 놓으면 ${plain(f.s)}(회)예요. 그런데 ${old}회인 기록이 사실은 ${now}회였어요. 최솟값, 세 사분위수, 최댓값 가운데 바뀌는 것은 무엇일까요?`,
          correct: ok,
          wrong: r.shuffle([top ? "최솟값만" : "최댓값만", top ? "최댓값과 제3사분위수" : "최솟값과 제1사분위수", "제2사분위수만", "다섯 수 모두", "세 사분위수 모두"]),
          hints: [`${now}회로 고쳐도 그 기록은 여전히 맨 ${top ? "끝" : "앞"} 자리예요.`, "사분위수는 크기순으로 놓았을 때의 자리로 정해져요."],
          explain: `${now}회도 여전히 가장 ${top ? "큰" : "작은"} 값이라 크기순에서 자리가 바뀌지 않아요. 자리로 정하는 세 사분위수는 그대로이고, ${top ? "최댓값" : "최솟값"}만 ${old}회에서 ${now}회로 바뀌어요.`,
        });
      },
    },
    {
      id: "percent",
      title: "상자그림에서 비율 읽기",
      level: 2,
      make: (r) => {
        const [mn, q1, q2, q3, mx] = asc(r.sample(range(8, 19), 5)).map((v) => v * 5);
        const q = r.pick([
          { t: `${q3}점 이상`, v: 25, why: `제3사분위수 ${q3}점부터 최댓값까지는 상자그림의 오른쪽 선 부분이에요. 네 부분 가운데 하나이니 약 25%예요.` },
          { t: `${q1}점 이하`, v: 25, why: `최솟값부터 제1사분위수 ${q1}점까지는 상자그림의 왼쪽 선 부분이에요. 네 부분 가운데 하나이니 약 25%예요.` },
          { t: `${q1}점 이상`, v: 75, why: `제1사분위수 ${q1}점부터 최댓값까지는 상자와 오른쪽 선, 곧 네 부분 가운데 셋이에요. 약 75%예요.` },
          { t: `${q3}점 이하`, v: 75, why: `최솟값부터 제3사분위수 ${q3}점까지는 왼쪽 선과 상자, 곧 네 부분 가운데 셋이에요. 약 75%예요.` },
          { t: `${q2}점 이상`, v: 50, why: `제2사분위수 ${q2}점은 중앙값이에요. 중앙값 이상인 자료는 전체의 약 절반, 곧 약 50%예요.` },
          { t: `${q1}점 이상 ${q3}점 이하`, v: 50, why: `제1사분위수 ${q1}점부터 제3사분위수 ${q3}점까지는 상자 부분이에요. 네 부분 가운데 둘이니 약 50%예요.` },
        ]);
        return numeric({
          prompt: `어느 학년의 수학 점수를 상자그림으로 나타냈더니 최솟값 ${mn}, 제1사분위수 ${q1}, 제2사분위수 ${q2}, 제3사분위수 ${q3}, 최댓값 ${mx}(점)이었어요. 점수가 ${q.t}인 학생은 전체의 약 몇 %일까요?`,
          answer: q.v,
          unit: "%",
          hints: ["상자그림의 네 부분(왼쪽 선, 상자의 왼쪽 칸, 상자의 오른쪽 칸, 오른쪽 선)에는 자료가 약 25%씩 들어 있어요.", "묻는 범위가 네 부분 가운데 몇 부분인지 세어요."],
          explain: q.why,
        });
      },
    },
    {
      id: "true-false",
      title: "상자그림, 옳을까 그를까",
      level: 2,
      make: (r) => {
        const f = r.pick(FACTS);
        return pickOne({
          prompt: `다음 설명은 옳을까요?\n\n${f.s}`,
          choices: ["옳아요", "옳지 않아요"],
          correct: f.ok ? "옳아요" : "옳지 않아요",
          hints: ["상자그림은 최솟값, 제1·제2·제3사분위수, 최댓값 다섯 수로 그려요. 네 부분에는 자료가 대략 같은 개수씩 들어 있어요."],
          explain: f.why,
        });
      },
    },
    {
      id: "compare-two",
      title: "두 집단의 상자그림 비교",
      level: 3,
      make: (r) => {
        const mk = () => asc(r.sample(range(8, 19), 5)).map((v) => v * 5);
        const [A, B] = [mk(), mk()];
        const cls = [
          { n: "A반", v: A, len: A[3] - A[1] },
          { n: "B반", v: B, len: B[3] - B[1] },
        ];
        need(A[4] !== B[4] && cls[0].len !== cls[1].len && A[0] <= B[4] && B[0] <= A[4] && A[2] !== B[2]);
        const [x, y] = r.shuffle(cls);
        const hiMax = A[4] > B[4] ? cls[0] : cls[1];
        const loMax = hiMax === cls[0] ? cls[1] : cls[0];
        const narrow = cls[0].len < cls[1].len ? cls[0] : cls[1];
        const wide = narrow === cls[0] ? cls[1] : cls[0];
        const truths = [
          { s: `${x.n}은 학생의 절반 이상이 ${x.v[2]}점 이상이에요`, why: `${x.n}의 중앙값(제2사분위수)이 ${x.v[2]}점이니 절반 이상이 ${x.v[2]}점 이상이에요.` },
          { s: `가운데 절반의 점수는 ${narrow.n}이 더 좁게 모여 있어요`, why: `상자의 길이가 ${narrow.n}은 ${narrow.len}점, ${wide.n}은 ${wide.len}점이에요. 상자가 짧은 ${narrow.n}의 가운데 절반이 더 좁게 모여 있어요.` },
          { s: `최고 점수는 ${hiMax.n}이 더 높아요`, why: `최댓값이 ${hiMax.n}은 ${hiMax.v[4]}점, ${loMax.n}은 ${loMax.v[4]}점이에요.` },
        ];
        const t = r.pick(truths);
        const lies = [
          `${wide.n}은 상자가 더 길어서 학생 수가 더 많아요`,
          `${y.n}에는 ${y.v[0]}점 미만인 학생이 있어요`,
          `${x.n}의 모든 학생이 ${y.n}의 모든 학생보다 점수가 높아요`,
          ...(t === truths[2] ? [] : [`최고 점수는 ${loMax.n}이 더 높아요`]),
          ...(t === truths[1] ? [] : [`가운데 절반의 점수는 ${wide.n}이 더 좁게 모여 있어요`]),
        ];
        const line = (c: (typeof cls)[number]) => `- ${c.n}: 최솟값 ${c.v[0]}, 제1사분위수 ${c.v[1]}, 제2사분위수 ${c.v[2]}, 제3사분위수 ${c.v[3]}, 최댓값 ${c.v[4]}`;
        return choice(r, {
          prompt: `두 반의 수학 점수를 상자그림으로 나타냈더니 다섯 수가 다음과 같았어요. 반드시 옳은 것은 무엇일까요?\n\n${line(cls[0])}\n${line(cls[1])}`,
          correct: t.s,
          wrong: r.shuffle(lies),
          hints: ["중앙값으로 가운데를, 상자의 길이(제3사분위수 − 제1사분위수)로 가운데 절반이 흩어진 정도를 읽어요.", "상자나 선의 길이로는 학생 수를 알 수 없어요."],
          explain: `${t.why} 상자의 길이로 학생 수를 알 수는 없고, 최솟값보다 낮은 점수의 학생은 없어요. 또 두 반의 점수 범위가 겹치니 한 반의 모든 학생이 다른 반보다 높다고 할 수 없어요.`,
        });
      },
    },
    {
      id: "find-unknown",
      title: "사분위수로 모르는 값 찾기",
      level: 3,
      make: (r) => {
        const s = asc(data(r, 8, 2, 40));
        const k = r.pick(["q1", "q2", "q3"] as const);
        // 8개: 제1사분위수는 2·3번째, 제2사분위수는 4·5번째, 제3사분위수는 6·7번째 값의 평균
        const [i, j] = { q1: [1, 2], q2: [3, 4], q3: [5, 6] }[k];
        const hide = r.bool() ? i : j;
        const other = hide === i ? j : i;
        const q = (s[i] + s[j]) / 2;
        const shown = s.map((v, idx) => (idx === hide ? "a" : String(v)));
        need(s[j] - s[i] >= 2);
        return numeric({
          prompt: `크기순으로 늘어놓은 자료 $${shown.join(",\\ ")}$의 ${QNAME[k]}가 ${num(q)}일 때, $a$의 값을 구하세요.`,
          answer: s[hide],
          hints: ["변량이 8개(짝수)이니 그대로 4개씩 나눠요.", `${QNAME[k]}는 크기순으로 ${i + 1}번째 값과 ${j + 1}번째 값의 평균이에요.`],
          explain: `변량이 8개이므로 ${QNAME[k]}는 ${i + 1}번째 값과 ${j + 1}번째 값의 평균이에요. $\\dfrac{a + ${s[other]}}{2} = ${num(q)}$에서 $a + ${s[other]} = ${2 * q}$이므로 ${josa(`$a = ${s[hide]}$`, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
