import type { PracticeSet } from "@/content/types";
import { choice, divisors, gcd, josa, lcm, need, numeric, pickOne, range, type Rng } from "@/lib/practice";

type Fac = [number, number][]; // [소인수, 지수]
const powTex = (p: number, e: number) => (e === 1 ? `${p}` : `${p}^{${e}}`);
const facTex = (f: Fac) => f.filter(([, e]) => e > 0).map(([p, e]) => powTex(p, e)).join(" \\times ") || "1";
function factorize(n: number): Fac {
  const out: Fac = [];
  for (let p = 2; n > 1; p++) {
    let e = 0;
    while (n % p === 0) {
      n /= p;
      e++;
    }
    if (e) out.push([p, e]);
  }
  return out;
}
const isPrimeLike = (n: number) => factorize(n).length === 1 && factorize(n)[0][1] === 1;
/** "$36 = 2^{2} \times 3^{2}$" (소수면 "$7$") */
const eq = (n: number) => (isPrimeLike(n) || n === 1 ? `$${n}$` : `$${n} = ${facTex(factorize(n))}$`);
/** "2^{2} \times 3 = 12" (거듭제곱이 없고 소인수 하나면 "7") */
const eqRev = (n: number) => (isPrimeLike(n) || n === 1 ? `${n}` : `${facTex(factorize(n))} = ${n}`);
/** 최대공약수가 g인 두 수 (g·x, g·y), x < y는 서로소 */
function pair(r: Rng, gLo: number, gHi: number, kHi: number, max: number, kLo = 1) {
  const g = r.int(gLo, gHi);
  const x = r.int(kLo, kHi);
  const y = r.int(2, kHi);
  need(x < y && gcd(x, y) === 1 && g * y <= max);
  const [a, b] = r.bool() ? [g * x, g * y] : [g * y, g * x];
  return { g, x, y, a, b, l: g * x * y };
}

const set: PracticeSet = {
  conceptId: "m1-gcd-lcm",
  templates: [
    {
      id: "gcd-basic",
      title: "최대공약수 구하기",
      level: 1,
      make: (r) => {
        const { g, a, b } = pair(r, 2, 18, 9, 120, 2);
        return numeric({
          prompt: `${josa(a, "과/와")} ${b}의 최대공약수를 구하세요.`,
          answer: g,
          hints: ["두 수를 각각 소인수분해해요.", "공통인 소인수만 곱해요. 지수가 다르면 작은 쪽을 골라요."],
          explain: `${eq(a)}, ${eq(b)}에서 공통인 소인수만 모아 곱해요. 지수가 다르면 작은 쪽을 고르니 최대공약수는 ${josa(`$${eqRev(g)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "lcm-basic",
      title: "최소공배수 구하기",
      level: 1,
      make: (r) => {
        const a = r.int(4, 30);
        const b = r.int(4, 30);
        const l = lcm(a, b);
        need(a < b && gcd(a, b) > 1 && b % a !== 0 && l <= 240);
        return numeric({
          prompt: `${josa(a, "과/와")} ${b}의 최소공배수를 구하세요.`,
          answer: l,
          hints: ["두 수를 각각 소인수분해해요.", "나온 소인수를 모두 곱해요. 지수가 다르면 큰 쪽을 골라요."],
          explain: `${eq(a)}, ${eq(b)}에서 소인수를 모두 모으고, 지수가 다르면 큰 쪽을 골라 곱해요. 최소공배수는 ${josa(`$${eqRev(l)}$`, "이에요/예요")}. 두 수를 그냥 곱한 ${josa(a * b, "은/는")} 공통인 소인수를 두 번 센 값이에요.`,
        });
      },
    },
    {
      id: "coprime-pick",
      title: "서로소인 수 찾기",
      level: 1,
      make: (r) => {
        const a = r.pick([6, 10, 12, 14, 15, 18, 20, 21, 22, 24, 26, 28, 30, 33, 35, 36, 40, 42, 45]);
        const pool = range(4, 55).filter((n) => n !== a && !isPrimeLike(n));
        const ok = r.pick(pool.filter((n) => gcd(a, n) === 1));
        const bad = r.sample(pool.filter((n) => gcd(a, n) > 1 && n % a !== 0 && a % n !== 0), 3);
        // 짝수·홀수만 보고 답이 드러나지 않게, 공통인 약수가 여러 가지가 되게
        need(new Set(bad.map((n) => gcd(a, n))).size >= 2 && bad.some((n) => n % 2 === ok % 2));
        const all = [ok, ...bad].sort((x, y) => x - y);
        return pickOne({
          prompt: `${all.join(", ")} 가운데 ${josa(a, "과/와")} 서로소인 수는 어느 것일까요?`,
          choices: all.map(String),
          correct: String(ok),
          hints: ["서로소는 최대공약수가 1인 두 수예요.", `${a}의 소인수 가운데 하나라도 함께 가지면 서로소가 아니에요.`],
          explain: `${bad
            .sort((x, y) => x - y)
            .map((n) => `${josa(n, "은/는")} ${josa(gcd(a, n), "으로/로")}`)
            .join(", ")} ${josa(a, "과/와")} 함께 나누어떨어지니 서로소가 아니에요. ${eq(ok)}에는 ${a}의 소인수가 하나도 없어 최대공약수가 1이에요. 그래서 ${josa(ok, "이/가")} ${josa(a, "과/와")} 서로소예요.`,
        });
      },
    },
    {
      id: "from-factorization",
      title: "소인수분해 꼴에서 구하기",
      level: 2,
      make: (r) => {
        const ps = r.sample([2, 3, 5, 7], 3).sort((a, b) => a - b);
        const ea = ps.map(() => r.int(0, 3));
        const eb = ps.map(() => r.int(0, 3));
        const used = (e: number[]) => e.filter((x) => x > 0).length;
        need(used(ea) >= 2 && used(eb) >= 2 && ea.some((x, i) => x > 0 && eb[i] > 0) && ea.some((x, i) => x !== eb[i]));
        need(ea.some((x, i) => x > 0 && eb[i] > 0 && x !== eb[i]));
        const fac = (e: number[]): Fac => ps.map((p, i) => [p, e[i]]);
        const g = ea.map((x, i) => Math.min(x, eb[i]));
        const l = ea.map((x, i) => Math.max(x, eb[i]));
        const same = (u: number[], v: number[]) => u.every((x, i) => x === v[i]);
        need(!same(g, ea) && !same(g, eb) && !same(l, ea) && !same(l, eb), "답이 문제에 그대로 보임");
        const askGcd = r.bool();
        const t = (e: number[]) => `$${facTex(fac(e))}$`;
        return choice(r, {
          prompt: `두 수 $${facTex(fac(ea))}$, $${facTex(fac(eb))}$의 ${askGcd ? "최대공약수" : "최소공배수"}를 소인수의 곱으로 나타낸 것은 어느 것일까요?`,
          correct: t(askGcd ? g : l),
          wrong: [
            t(askGcd ? l : g),
            // 공통인 소인수만 쓰되 지수는 반대쪽을 고름
            t(ea.map((x, i) => (x > 0 && eb[i] > 0 ? (askGcd ? Math.max(x, eb[i]) : Math.min(x, eb[i])) : askGcd ? 0 : Math.max(x, eb[i])))),
            // 모든 소인수를 쓰되 지수는 작은 쪽(0이 아닌)
            t(ea.map((x, i) => (x > 0 && eb[i] > 0 ? Math.min(x, eb[i]) : Math.max(x, eb[i])))),
            t(ea.map((x, i) => x + eb[i])),
          ],
          hints: [
            askGcd ? "최대공약수는 두 수에 공통으로 들어 있는 소인수만 곱해요." : "최소공배수는 두 수에 나오는 소인수를 모두 곱해요.",
            askGcd ? "지수가 다르면 작거나 같은 쪽을 골라요." : "지수가 다르면 크거나 같은 쪽을 골라요.",
          ],
          explain: askGcd
            ? `최대공약수는 공통인 소인수만 곱하고, 지수가 다르면 작거나 같은 쪽을 골라요. 그래서 $${facTex(fac(g))}$ 꼴이 답이에요. 한쪽에만 있는 소인수는 넣지 않아요.`
            : `최소공배수는 두 수에 나오는 소인수를 모두 곱하고, 지수가 다르면 크거나 같은 쪽을 골라요. 그래서 $${facTex(fac(l))}$ 꼴이 답이에요.`,
        });
      },
    },
    {
      id: "common-divisor-count",
      title: "공약수의 개수",
      level: 2,
      make: (r) => {
        const g = r.pick([6, 8, 10, 12, 14, 15, 16, 18, 20, 24, 28, 30, 36]);
        const x = r.int(1, 7);
        const y = r.int(2, 7);
        need(x < y && gcd(x, y) === 1 && g * y <= 200);
        const [a, b] = [g * x, g * y];
        const ds = divisors(g);
        return numeric({
          prompt: `${josa(a, "과/와")} ${b}의 공약수는 모두 몇 개일까요?`,
          answer: ds.length,
          unit: "개",
          hints: ["먼저 두 수의 최대공약수를 구해요.", "공약수는 모두 최대공약수의 약수예요."],
          explain: `${josa(a, "과/와")} ${b}의 최대공약수는 ${josa(g, "이에요/예요")}. 공약수는 최대공약수의 약수이니 ${josa(ds.join(", "), "으로/로")} ${ds.length}개예요.`,
        });
      },
    },
    {
      id: "gcd-story",
      title: "똑같이 나누기",
      level: 2,
      make: (r) => {
        const { g, a, b } = pair(r, 4, 18, 7, 126, 2);
        const kind = r.int(0, 2);
        const [prompt, unit, tail] =
          kind === 0
            ? [
                `사과 ${a}개와 귤 ${b}개를 남김없이, 될 수 있는 대로 많은 학생에게 똑같이 나누어 주려고 해요. 몇 명에게 나누어 줄 수 있을까요?`,
                "명",
                `${g}명에게 나누어 줄 수 있어요`,
              ]
            : kind === 1
              ? [
                  `가로 ${a} cm, 세로 ${b} cm인 직사각형 종이를 남는 부분 없이 크기가 같은 정사각형으로 자르려고 해요. 될 수 있는 대로 큰 정사각형으로 자를 때, 정사각형의 한 변은 몇 cm일까요?`,
                  "cm",
                  `한 변은 ${g} cm예요`,
                ]
              : [
                  `연필 ${a}자루와 지우개 ${b}개를 남김없이 똑같이 나누어 담아 선물 꾸러미를 만들려고 해요. 꾸러미를 될 수 있는 대로 많이 만들면 몇 개일까요?`,
                  "개",
                  `꾸러미는 ${g}개예요`,
                ];
        return numeric({
          prompt,
          answer: g,
          unit,
          hints: [`구하는 수는 ${a}도 ${b}도 나누어떨어지게 해야 해요.`, "그런 수 가운데 가장 큰 수, 곧 최대공약수를 구해요."],
          explain: `남김없이 똑같이 나누려면 ${josa(a, "과/와")} ${b}의 공약수여야 하고, 그 가운데 가장 큰 수는 최대공약수예요. ${eq(a)}, ${eq(b)}에서 최대공약수는 ${josa(`$${eqRev(g)}$`, "이니/니")} ${tail}.`,
        });
      },
    },
    {
      id: "lcm-story",
      title: "다시 함께 만나는 때",
      level: 2,
      make: (r) => {
        const a = r.int(4, 30);
        const b = r.int(4, 30);
        const l = lcm(a, b);
        need(a < b && gcd(a, b) > 1 && b % a !== 0 && l <= 180);
        const kind = r.int(0, 2);
        const [prompt, unit, tail] =
          kind === 0
            ? [`정류장에서 가 버스는 ${a}분마다, 나 버스는 ${b}분마다 출발해요. 방금 두 버스가 함께 출발했다면, 다음에 다시 함께 출발하는 것은 몇 분 뒤일까요?`, "분", `${l}분 뒤에 다시 함께 출발해요`]
            : kind === 1
              ? [`빨간 전구는 ${a}초마다, 파란 전구는 ${b}초마다 한 번씩 깜박여요. 방금 두 전구가 함께 깜박였다면, 다음에 다시 함께 깜박이는 것은 몇 초 뒤일까요?`, "초", `${l}초 뒤에 다시 함께 깜박여요`]
              : [`가로 ${a} cm, 세로 ${b} cm인 직사각형 카드를 같은 방향으로 빈틈없이 이어 붙여 될 수 있는 대로 작은 정사각형을 만들려고 해요. 이 정사각형의 한 변은 몇 cm일까요?`, "cm", `정사각형의 한 변은 ${l} cm예요`];
        return numeric({
          prompt,
          answer: l,
          unit,
          hints: [`구하는 수는 ${a}의 배수이면서 ${b}의 배수예요.`, "그런 수 가운데 가장 작은 수, 곧 최소공배수를 구해요."],
          explain: `구하는 수는 ${josa(a, "과/와")} ${b}의 공배수 가운데 가장 작은 수, 곧 최소공배수예요. ${eq(a)}, ${eq(b)}에서 최소공배수는 ${josa(`$${eqRev(l)}$`, "이니/니")} ${tail}.`,
        });
      },
    },
    {
      id: "other-number",
      title: "다른 한 수 찾기",
      level: 3,
      make: (r) => {
        const g = r.int(2, 12);
        const x = r.int(2, 9);
        const y = r.int(2, 9);
        need(x !== y && gcd(x, y) === 1 && g * x * y <= 400);
        const [a, b, l] = [g * x, g * y, g * x * y];
        return numeric({
          prompt: `두 자연수의 최대공약수는 ${g}, 최소공배수는 ${josa(l, "이에요/예요")}. 두 수 가운데 하나가 ${josa(a, "이면/면")} 다른 하나는 얼마일까요?`,
          answer: b,
          hints: [`두 수는 모두 최대공약수 ${g}의 배수예요. ${josa(a, "을/를")} ${josa(g, "으로/로")} 나누어 보세요.`, "최소공배수는 (최대공약수) × (서로소인 두 몫)이에요."],
          explain: `${josa(`$${a} = ${g} \\times ${x}$`, "이에요/예요")}. 다른 수를 $${g} \\times \\square$라 하면 최소공배수는 $${g} \\times ${x} \\times \\square = ${l}$이어야 하니 □는 ${josa(`$${l} \\div ${a} = ${y}$`, "이에요/예요")}. 그래서 다른 수는 ${josa(`$${g} \\times ${y} = ${b}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "tile-count",
      title: "가장 큰 타일로 채우기",
      level: 3,
      make: (r) => {
        const { g, a, b } = pair(r, 6, 30, 9, 240, 2);
        const cnt = (a / g) * (b / g);
        return numeric({
          prompt: `가로 ${a} cm, 세로 ${b} cm인 직사각형 벽에 크기가 같은 정사각형 타일을 빈틈없이 붙이려고 해요. 될 수 있는 대로 큰 타일을 쓸 때, 타일은 모두 몇 장 필요할까요?`,
          answer: cnt,
          unit: "장",
          hints: [`타일 한 변의 길이는 ${josa(a, "과/와")} ${b}의 최대공약수예요.`, "가로와 세로에 타일이 몇 장씩 들어가는지 구해 곱해요."],
          explain: `타일 한 변은 ${josa(a, "과/와")} ${b}의 최대공약수인 ${g} cm예요. 가로에 $${a} \\div ${g} = ${a / g}$(장), 세로에 $${b} \\div ${g} = ${b / g}$(장)이 들어가니 모두 $${a / g} \\times ${b / g} = ${cnt}$(장)이에요.`,
        });
      },
    },
    {
      id: "common-multiple-count",
      title: "범위 안의 공배수 세기",
      level: 3,
      make: (r) => {
        const a = r.int(4, 24);
        const b = r.int(4, 24);
        const l = lcm(a, b);
        const top = r.pick([100, 150, 200, 250, 300]);
        const cnt = Math.floor(top / l);
        need(a < b && gcd(a, b) > 1 && b % a !== 0 && cnt >= 2 && cnt <= 9);
        const ms = range(1, cnt).map((k) => k * l);
        return numeric({
          prompt: `${josa(a, "과/와")} ${b}의 공배수 가운데 ${top} 이하인 수는 모두 몇 개일까요?`,
          answer: cnt,
          unit: "개",
          hints: ["먼저 두 수의 최소공배수를 구해요.", "공배수는 모두 최소공배수의 배수예요."],
          explain: `${josa(a, "과/와")} ${b}의 최소공배수는 ${l}이고, 공배수는 ${l}의 배수예요. ${top} 이하에서는 ${josa(ms.join(", "), "으로/로")} ${cnt}개예요.`.replace(`${l}이고`, josa(l, "이고/고")),
        });
      },
    },
  ],
};
export default set;
