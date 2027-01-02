import type { PracticeSet } from "@/content/types";
import { choice, comma, gcd, josa, need, numeric, pickOne, type Rng } from "@/lib/practice";

type Pair = [number, number];
/** 비례식 글자(달러 없이) */
const eq = (t: (number | string)[]) => `${t[0]} : ${t[1]} = ${t[2]} : ${t[3]}`;
function coprime(r: Rng, lo = 1, hi = 9): Pair {
  const a = r.int(lo, hi);
  const b = r.int(lo, hi);
  need(a !== b && gcd(a, b) === 1);
  return [a, b];
}
/** 비례식의 네 항: (p×m) : (q×m) = (p×n) : (q×n) */
function terms(r: Rng, lo = 1, hi = 9, kmax = 6): number[] {
  const [p, q] = coprime(r, lo, hi);
  const m = r.int(1, kmax);
  const n = r.int(1, kmax);
  need(m !== n);
  return [p * m, q * m, p * n, q * n];
}
const MIXES = [
  { x: "밀가루", y: "설탕", unit: "g", s: 10, verb: "넣어요", what: "쿠키 반죽" },
  { x: "물", y: "매실청", unit: "mL", s: 10, verb: "섞어요", what: "매실차" },
  { x: "쌀", y: "보리", unit: "g", s: 20, verb: "섞어요", what: "잡곡밥" },
  { x: "흰색 페인트", y: "파란색 페인트", unit: "mL", s: 50, verb: "섞어요", what: "하늘색 페인트" },
  { x: "우유", y: "딸기청", unit: "mL", s: 10, verb: "섞어요", what: "딸기 우유" },
];
const PLACES = ["학교와 도서관", "집과 공원", "역과 박물관", "캠핑장과 매점", "우체국과 시장", "학교와 수영장"];

const set: PracticeSet = {
  conceptId: "e6-proportion",
  templates: [
    {
      id: "inner-outer",
      title: "외항과 내항 찾기",
      level: 1,
      make: (r) => {
        const t = terms(r);
        need(new Set(t).size === 4);
        const askInner = r.bool();
        const pair = (x: number, y: number) => `${josa(x, "과/와")} ${y}`;
        const inner = pair(t[1], t[2]);
        const outer = pair(t[0], t[3]);
        return choice(r, {
          prompt: `비례식 $${eq(t)}$에서 ${askInner ? "내항" : "외항"}을 모두 고른 것은 어느 것일까요?`,
          correct: askInner ? inner : outer,
          wrong: [askInner ? outer : inner, pair(t[0], t[2]), pair(t[1], t[3]), pair(t[0], t[1])],
          hints: ["바깥쪽에 있는 두 항이 외항, 안쪽에 있는 두 항이 내항이에요."],
          explain: `바깥쪽에 있는 두 수(${t[0]}, ${t[3]})가 외항이고, 안쪽에 있는 두 수(${t[1]}, ${t[2]})가 내항이에요.`,
        });
      },
    },
    {
      id: "term-product",
      title: "외항의 곱과 내항의 곱",
      level: 1,
      make: (r) => {
        const t = terms(r);
        const askOuter = r.bool();
        const prod = t[0] * t[3];
        const outerTex = `$${t[0]} \\times ${t[3]} = ${prod}$`;
        const innerTex = `$${t[1]} \\times ${t[2]} = ${prod}$`;
        return numeric({
          prompt: `비례식 $${eq(t)}$에서 ${askOuter ? "외항" : "내항"}의 곱은 얼마일까요?`,
          answer: prod,
          hints: [askOuter ? "외항은 바깥쪽에 있는 두 항이에요." : "내항은 안쪽에 있는 두 항이에요.", "두 항을 찾아 곱해요."],
          explain: askOuter
            ? `외항은 바깥쪽의 두 수(${t[0]}, ${t[3]})예요. 외항의 곱을 계산하면 ${outerTex}. 내항의 곱 ${innerTex}도 같은 값이에요.`
            : `내항은 안쪽의 두 수(${t[1]}, ${t[2]})예요. 내항의 곱을 계산하면 ${innerTex}. 외항의 곱 ${outerTex}도 같은 값이에요.`,
        });
      },
    },
    {
      id: "make-proportion",
      title: "비례식 만들기",
      level: 1,
      make: (r) => {
        const [a, b] = coprime(r, 2, 9);
        const k = r.int(2, 7);
        const cands: Pair[] = [
          [a + k, b + k],
          [b * k, a * k],
          [a * k, b * (k + 1)],
          [a * k, b],
          [a * (k + 1), b * k],
        ];
        const wrong = cands.filter(([x, y]) => x * b !== y * a).map(([x, y]) => `$${x} : ${y}$`);
        return choice(r, {
          prompt: `$${a} : ${b} = □$에서 □에 넣으면 비례식이 되는 비는 어느 것일까요?`,
          correct: `$${a * k} : ${b * k}$`,
          wrong,
          hints: ["비례식은 비율이 같은 두 비를 등호로 이은 식이에요.", "외항의 곱과 내항의 곱이 같은지 확인해도 돼요."],
          explain: `$${a} : ${b} = ${a * k} : ${b * k}$에서 외항의 곱을 계산하면 $${a} \\times ${b * k} = ${a * b * k}$, 내항의 곱을 계산하면 $${b} \\times ${a * k} = ${a * b * k}$. 두 곱이 같으니 비례식이 돼요.`,
        });
      },
    },
    {
      id: "fill-blank",
      title: "□에 알맞은 수",
      level: 2,
      make: (r) => {
        const t = terms(r);
        const pos = r.int(0, 3);
        const shown: (number | string)[] = [...t];
        shown[pos] = "□";
        const isOuter = pos === 0 || pos === 3;
        // □와 짝이 되는 항(외항이면 다른 외항, 내항이면 다른 내항)과 나머지 두 항
        const mate = t[3 - pos];
        const [u, v] = isOuter ? [t[1], t[2]] : [t[0], t[3]];
        return numeric({
          prompt: `$${eq(shown)}$에서 □에 알맞은 수를 구해 보세요.`,
          answer: t[pos],
          hints: ["비례식에서 외항의 곱과 내항의 곱은 같아요.", `${isOuter ? "내항" : "외항"}의 곱 $${u} \\times ${v}$부터 계산해요.`],
          explain: `${isOuter ? "내항" : "외항"}의 곱을 계산하면 $${u} \\times ${v} = ${u * v}$. ${isOuter ? "외항" : "내항"}의 곱 $${mate} \\times □$도 같은 값이어야 하니 $□ = ${u * v} \\div ${mate} = ${t[pos]}$.`,
        });
      },
    },
    {
      id: "right-equation",
      title: "바르게 세운 곱셈식 고르기",
      level: 2,
      make: (r) => {
        const t = terms(r);
        const pos = r.int(0, 3);
        const s: (number | string)[] = [...t];
        s[pos] = "□";
        need(new Set(t).size === 4 && t[0] * t[1] !== t[2] * t[3] && t[0] * t[2] !== t[1] * t[3] && t[0] + t[3] !== t[1] + t[2]);
        return choice(r, {
          prompt: `비례식 $${eq(s)}$에서 □에 알맞은 수를 구하려고 해요. 바르게 세운 식은 어느 것일까요?`,
          correct: `$${s[0]} \\times ${s[3]} = ${s[1]} \\times ${s[2]}$`,
          wrong: [`$${s[0]} \\times ${s[1]} = ${s[2]} \\times ${s[3]}$`, `$${s[0]} \\times ${s[2]} = ${s[1]} \\times ${s[3]}$`, `$${s[0]} + ${s[3]} = ${s[1]} + ${s[2]}$`],
          hints: ["외항과 내항을 섞어 곱하면 안 돼요.", "바깥끼리, 안끼리 곱해요."],
          explain: `비례식에서는 외항의 곱과 내항의 곱이 같아요. 바깥쪽 두 항끼리, 안쪽 두 항끼리 곱해서 $${s[0]} \\times ${s[3]} = ${s[1]} \\times ${s[2]}$ 꼴로 세워요. 이 식을 풀면 □에 알맞은 수는 ${josa(t[pos], "이에요/예요")}.`,
        });
      },
    },
    {
      id: "recipe",
      title: "재료의 양 맞추기",
      level: 2,
      make: (r) => {
        const mix = r.pick(MIXES);
        const [p, q] = coprime(r, 1, 9);
        const m = r.int(1, 5);
        const n = r.int(2, 8);
        need(m !== n && p > q);
        const [a, b, c, d] = [p * m * mix.s, q * m * mix.s, p * n * mix.s, q * n * mix.s];
        return numeric({
          prompt: `${mix.what}에는 ${mix.x} ${comma(a)} ${mix.unit}에 ${mix.y} ${comma(b)} ${mix.unit}의 비율로 ${mix.verb}. ${mix.x}의 양이 ${josa(`${comma(c)} ${mix.unit}`, "이라면/라면")} ${mix.y}의 양은 몇 ${mix.unit} 필요할까요?`,
          answer: d,
          unit: mix.unit,
          hints: [`비례식으로 쓰면 $${a} : ${b} = ${c} : □$ 꼴이에요.`, "외항의 곱과 내항의 곱이 같다는 성질을 써요."],
          explain: `$${a} : ${b} = ${c} : □$에서 $${a} \\times □ = ${b} \\times ${c} = ${b * c}$. 그래서 $□ = ${b * c} \\div ${a} = ${d}$, 곧 ${josa(`${comma(d)} ${mix.unit}`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "map-distance",
      title: "지도에서 실제 거리 구하기",
      level: 2,
      make: (r) => {
        const [p, q] = coprime(r, 1, 6);
        const m = r.int(1, 3);
        const n = r.int(2, 9);
        need(m !== n);
        const [a, b, c, d] = [p * m, q * m, p * n, q * n];
        need(c <= 30 && d <= 40);
        return numeric({
          prompt: `어느 안내 지도에서 ${a} cm는 실제로 ${b} km예요. 이 지도에서 ${r.pick(PLACES)} 사이를 재었더니 ${c} cm였어요. 실제 거리는 몇 km일까요?`,
          answer: d,
          unit: "km",
          hints: [`지도 거리 : 실제 거리는 늘 같으니 $${a} : ${b} = ${c} : □$ 꼴로 쓸 수 있어요.`, "외항의 곱과 내항의 곱이 같아요."],
          explain: `$${a} : ${b} = ${c} : □$에서 $${a} \\times □ = ${b} \\times ${c} = ${b * c}$. 그래서 $□ = ${b * c} \\div ${a} = ${d}$, 곧 실제 거리는 ${d} km예요.`,
        });
      },
    },
    {
      id: "is-proportion",
      title: "비례식인지 가리기",
      level: 2,
      make: (r) => {
        const t = terms(r);
        const ok = r.bool();
        const s = [...t];
        if (!ok) {
          const i = r.pick([2, 3]);
          s[i] += r.pick([-1, 1, 2]);
          need(s[i] > 0);
        }
        const [outer, inner] = [s[0] * s[3], s[1] * s[2]];
        need(ok === (outer === inner) && new Set(s).size >= 3);
        return pickOne({
          prompt: `${josa(`$${eq(s)}$`, "은/는")} 비례식일까요? 외항의 곱과 내항의 곱을 견주어 보세요.`,
          choices: ["비례식이에요", "비례식이 아니에요"],
          correct: ok ? "비례식이에요" : "비례식이 아니에요",
          hints: [`외항의 곱 $${s[0]} \\times ${s[3]}$, 내항의 곱 $${s[1]} \\times ${s[2]}$ 두 값을 계산해요.`],
          explain: `외항의 곱을 계산하면 $${s[0]} \\times ${s[3]} = ${outer}$, 내항의 곱을 계산하면 $${s[1]} \\times ${s[2]} = ${inner}$. ${ok ? "두 곱이 같으니 비례식이에요." : "두 곱이 다르니 두 비의 비율이 달라요. 비례식이 아니에요."}`,
        });
      },
    },
    {
      id: "scale",
      title: "축척으로 실제 거리 구하기",
      level: 3,
      make: (r) => {
        const s = r.pick([5000, 10000, 20000, 25000, 40000, 50000]);
        const d = r.int(2, 9);
        const cm = d * s;
        return numeric({
          prompt: `축척이 $1 : ${s}$인 지도에서 ${r.pick(PLACES)} 사이의 거리가 ${d} cm예요. 실제 거리는 몇 m일까요?`,
          answer: cm / 100,
          unit: "m",
          hints: [`축척이 $1 : ${s}$이면 지도에서 1 cm가 실제로 ${comma(s)} cm라는 뜻이에요.`, "실제 거리를 cm로 구한 다음, 100 cm = 1 m로 단위를 바꿔요."],
          explain: `$1 : ${s} = ${d} : □$에서 $□ = ${s} \\times ${d} = ${cm}$, 곧 ${comma(cm)} cm예요. 100 cm가 1 m이니 실제 거리는 ${comma(cm / 100)} m예요.`,
        });
      },
    },
    {
      id: "how-much-more",
      title: "더 넣어야 하는 양",
      level: 3,
      make: (r) => {
        const mix = r.pick(MIXES);
        const [p, q] = coprime(r, 1, 9);
        const m = r.int(1, 4);
        const n = r.int(3, 9);
        need(m < n && p > q);
        const [a, b, c, d] = [p * m * mix.s, q * m * mix.s, p * n * mix.s, q * n * mix.s];
        const have = q * mix.s * r.int(m, n - 1);
        return numeric({
          prompt: `${mix.what}에는 ${mix.x} ${comma(a)} ${mix.unit}에 ${mix.y} ${comma(b)} ${mix.unit}의 비율로 ${mix.verb}. ${mix.x} ${comma(c)} ${mix.unit}에 ${mix.y} ${comma(have)} ${mix.unit}만 넣었다면, ${mix.y}의 양을 몇 ${mix.unit} 더 넣어야 할까요?`,
          answer: d - have,
          unit: mix.unit,
          hints: [`먼저 ${mix.x} ${comma(c)} ${mix.unit}에 알맞은 ${mix.y}의 양을 비례식으로 구해요.`, "알맞은 양에서 이미 넣은 양을 빼요."],
          explain: `$${a} : ${b} = ${c} : □$에서 $□ = ${b} \\times ${c} \\div ${a} = ${d}$, 곧 ${mix.y}의 양은 모두 ${comma(d)} ${mix.unit} 필요해요. 이미 ${comma(have)} ${mix.unit} 넣었으니 $${d} - ${have} = ${d - have}$(${mix.unit}) 더 넣어야 해요.`,
        });
      },
    },
  ],
};
export default set;
