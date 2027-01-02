import type { PracticeSet } from "@/content/types";
import { josa, josaOnly, need, numeric, range } from "@/lib/practice";

/** 식으로 구한 답과 하나하나 세어 본 답이 다르면 틀을 잘못 쓴 것이다(버리지 않고 오류를 낸다) */
function same(formula: number, counted: number, where: string): number {
  if (formula !== counted) throw new Error(`m2-counting/${where}: 식 ${formula} ≠ 센 값 ${counted}`);
  return counted;
}
/** 두 주사위의 36가지 */
const DICE: [number, number][] = range(1, 6).flatMap((x) => range(1, 6).map((y) => [x, y] as [number, number]));
const pairs = (ps: [number, number][]) => ps.map(([x, y]) => `(${x}, ${y})`).join(", ");
/** items에서 k개를 차례로 뽑는(같은 것을 다시 뽑지 않는) 모든 순서 */
function arrangements<T>(items: T[], k: number): T[][] {
  if (k === 0) return [[]];
  return items.flatMap((x, i) => arrangements([...items.slice(0, i), ...items.slice(i + 1)], k - 1).map((rest) => [x, ...rest]));
}
/** 같은 것을 다시 뽑아도 되는 모든 순서 */
function sequences<T>(items: T[], k: number): T[][] {
  if (k === 0) return [[]];
  return items.flatMap((x) => sequences(items, k - 1).map((rest) => [x, ...rest]));
}
const is = (x: number) => josaOnly(x, "이에요/예요");
const NAMES = ["하린", "준우", "서아", "도윤", "지유", "민재", "나은", "시후"];
const PLACE = ["일", "십", "백"];

const set: PracticeSet = {
  conceptId: "m2-counting",
  templates: [
    {
      id: "dice-event",
      title: "두 주사위의 경우의 수",
      level: 1,
      make: (r) => {
        const v = r.pick([
          ...range(3, 11).map((s) => ({ text: `합이 ${s}인`, ok: (x: number, y: number) => x + y === s })),
          ...range(1, 4).map((d) => ({ text: `차가 ${d}인`, ok: (x: number, y: number) => Math.abs(x - y) === d })),
          ...[4, 6, 8, 12, 18, 20, 24].map((p) => ({ text: `곱이 ${p}인`, ok: (x: number, y: number) => x * y === p })),
          ...range(4, 5).map((s) => ({ text: `합이 ${s} 이하인`, ok: (x: number, y: number) => x + y <= s })),
          ...range(10, 11).map((s) => ({ text: `합이 ${s} 이상인`, ok: (x: number, y: number) => x + y >= s })),
        ]);
        const hit = DICE.filter(([x, y]) => v.ok(x, y));
        need(hit.length >= 2);
        return numeric({
          prompt: `서로 다른 주사위 A, B를 동시에 던질 때, 두 눈의 수의 ${v.text} 경우의 수를 구해 보세요.`,
          answer: hit.length,
          hints: ["주사위 A의 눈을 1부터 차례로 키워 가며, 조건에 맞는 B의 눈을 찾아요.", "(1, 2)와 (2, 1)은 서로 다른 경우예요."],
          explain: `(A의 눈, B의 눈)으로 쓰면 ${pairs(hit)}의 ${hit.length}가지예요. 그래서 경우의 수는 ${hit.length}${is(hit.length)}.`,
        });
      },
    },
    {
      id: "sum-rule",
      title: "'또는'이면 더하기",
      level: 1,
      make: (r) => {
        const a = r.int(2, 7);
        const b = r.int(2, 7);
        need(a !== b);
        const c = r.pick([
          { place: "분식집에", x: "김밥", y: "라면", unit: "종류", act: "김밥 **또는** 라면 중에서 **한 가지만** 주문하는" },
          { place: "책꽂이에", x: "소설책", y: "만화책", unit: "권", act: "소설책 **또는** 만화책 중에서 **한 권만** 골라 읽는" },
          { place: "학교까지 가는 교통편으로", x: "버스 노선", y: "지하철 노선", unit: "가지", act: "버스 **또는** 지하철 중에서 **한 가지만** 골라 타고 가는" },
          { place: "꽃집에", x: "장미", y: "튤립", unit: "종류", act: "장미 **또는** 튤립 중에서 **한 종류만** 사는" },
          { place: "빵집에", x: "식빵", y: "케이크", unit: "종류", act: "식빵 **또는** 케이크 중에서 **한 가지만** 사는" },
        ]);
        return numeric({
          prompt: `${c.place} ${josa(c.x, "이/가")} ${a}${c.unit}, ${josa(c.y, "이/가")} ${b}${c.unit} 있어요. ${c.act} 경우의 수를 구해 보세요.`,
          answer: a + b,
          hints: ["둘 중 한쪽만 고르니, 두 사건은 동시에 일어나지 않아요.", "동시에 일어나지 않는 두 사건의 '또는'은 경우의 수를 더해요."],
          explain: `${josa(c.x, "을/를")} 고르는 경우 ${a}가지와 ${josa(c.y, "을/를")} 고르는 경우 ${b}가지는 동시에 일어나지 않아요. 그래서 $${a} + ${b} = ${a + b}$(가지)예요.`,
        });
      },
    },
    {
      id: "product-rule",
      title: "'동시에'면 곱하기",
      level: 1,
      make: (r) => {
        const c = r.pick([
          { items: ["티셔츠", "바지", "신발"], unit: "벌", units: ["벌", "벌", "켤레"], act: "골라 입는" },
          { items: ["빵", "음료", "쿠키"], units: ["종류", "종류", "종류"], act: "골라 사는" },
          { items: ["모자", "가방", "목도리"], units: ["개", "개", "개"], act: "고르는" },
          { items: ["연필", "지우개", "공책"], units: ["종류", "종류", "종류"], act: "골라 사는" },
        ]);
        const n = r.pick([2, 2, 3]);
        const counts = range(1, n).map(() => r.int(2, 6));
        need(new Set(counts).size >= 2);
        const total = counts.reduce((x, y) => x * y, 1);
        const list = counts.map((k, i) => `${c.items[i]} ${k}${c.units[i]}`).join(", ");
        const names = c.items.slice(0, n);
        const lastName = names[n - 1];
        return numeric({
          prompt: `${list}${josaOnly(c.units[n - 1], "이/가")} 있어요. ${names.slice(0, -1).join(", ")}${josaOnly(names[n - 2], "과/와")} ${josa(lastName, "을/를")} 하나씩 ${c.act} 경우의 수를 구해 보세요.`,
          answer: total,
          hints: [`${c.items[0]} 하나하나에 대해 ${josa(c.items[1], "을/를")} 고르는 방법이 똑같이 ${counts[1]}가지씩 있어요.`, "'그 각각에 대하여'이면 경우의 수를 곱해요."],
          explain: `${c.items[0]} ${counts[0]}가지 각각에 대해 ${josa(c.items[1], "을/를")} ${counts[1]}가지로 고를 수 있${n === 3 ? `고, 또 그 각각에 대해 ${josa(c.items[2], "을/를")} ${counts[2]}가지로 고를 수 있` : ""}어요. $${counts.join(" \\times ")} = ${total}$(가지)예요.`,
        });
      },
    },
    {
      id: "multiples-or",
      title: "배수 또는 배수",
      level: 2,
      make: (r) => {
        const N = r.int(10, 30);
        const [a, b] = r.pick([[2, 3], [2, 5], [3, 4], [3, 5], [4, 6], [2, 7], [3, 7], [4, 5], [5, 6], [6, 7], [4, 7], [5, 7], [6, 8]]);
        const A = range(1, N).filter((x) => x % a === 0);
        const B = range(1, N).filter((x) => x % b === 0);
        const both = A.filter((x) => B.includes(x));
        need(A.length >= 2 && B.length >= 2);
        const union = range(1, N).filter((x) => x % a === 0 || x % b === 0).length;
        same(A.length + B.length - both.length, union, "multiples-or");
        return numeric({
          prompt: `1부터 ${N}까지의 자연수가 하나씩 적힌 카드 ${N}장 중에서 한 장을 뽑을 때, **${a}의 배수 또는 ${b}의 배수**가 나오는 경우의 수를 구해 보세요.`,
          answer: union,
          hints: [`${a}의 배수와 ${b}의 배수를 각각 모두 적어 봐요.`, "두 쪽에 다 들어 있는 수가 있으면 두 번 세지 않게 조심해요."],
          explain:
            `${a}의 배수는 ${A.join(", ")}의 ${A.length}가지, ${b}의 배수는 ${B.join(", ")}의 ${B.length}가지예요. ` +
            (both.length === 0
              ? `겹치는 수가 없으니 $${A.length} + ${B.length} = ${union}$${is(union)}.`
              : `${both.join(", ")}${josaOnly(both[both.length - 1], "은/는")} 양쪽에 다 들어 있어 두 번 세었으니 빼야 해요. $${A.length} + ${B.length} - ${both.length} = ${union}$${is(union)}.`),
        });
      },
    },
    {
      id: "coins-dice",
      title: "동전과 주사위",
      level: 2,
      make: (r) => {
        if (r.bool(0.5)) {
          const [m, n] = r.pick([[2, 0], [3, 0], [4, 0], [5, 0], [1, 1], [2, 1], [3, 1], [0, 2], [1, 2], [2, 2], [0, 3]]);
          const total = 2 ** m * 6 ** n;
          const what = [m ? `동전 ${m}개` : "", n ? `주사위 ${n}개` : ""].filter(Boolean);
          const factors = [...Array(m).fill(2), ...Array(n).fill(6)];
          return numeric({
            prompt: `서로 다른 ${what.join("와 ")}${josaOnly(what[what.length - 1], "을/를")} 동시에 던질 때 일어나는 모든 경우의 수를 구해 보세요.`,
            answer: total,
            hints: ["동전 한 개는 2가지, 주사위 한 개는 6가지예요.", "하나하나의 결과가 동시에 일어나니 곱해요."],
            explain: `동전은 한 개에 2가지, 주사위는 한 개에 6가지 결과가 있고, 모두 동시에 일어나니 곱해요. $${factors.join(" \\times ")} = ${total}$(가지)예요.`,
          });
        }
        const m = r.int(2, 4);
        const k = r.int(1, m - 1);
        const face = r.pick(["앞면", "뒷면"]);
        const ch = face === "앞면" ? "앞" : "뒤";
        const all = sequences(["앞", "뒤"], m);
        const hit = all.filter((s) => s.filter((x) => x === ch).length === k);
        return numeric({
          prompt: `서로 다른 동전 ${m}개를 동시에 던질 때, **${face}이 정확히 ${k}개** 나오는 경우의 수를 구해 보세요.`,
          answer: hit.length,
          hints: ["동전마다 앞, 뒤를 차례로 적어 수형도를 그려 봐요.", "(앞, 뒤)와 (뒤, 앞)은 서로 다른 경우예요."],
          explain: `${face}이 ${k}개인 경우는 ${hit.map((s) => `(${s.join(", ")})`).join(", ")}의 ${hit.length}가지예요. (모든 경우는 $${Array(m).fill(2).join(" \\times ")} = ${all.length}$가지예요.)`,
        });
      },
    },
    {
      id: "arrange",
      title: "한 줄로 세우기와 차례로 뽑기",
      level: 2,
      make: (r) => {
        const kind = r.pick(["line", "two", "two", "three"]);
        if (kind === "line") {
          const n = r.int(3, 5);
          const people = NAMES.slice(0, n);
          const counted = arrangements(people, n).length;
          const f = range(1, n).reverse();
          same(f.reduce((x, y) => x * y, 1), counted, "arrange-line");
          return numeric({
            prompt: `${people.join(", ")} ${n}명을 한 줄로 세우는 경우의 수를 구해 보세요.`,
            answer: counted,
            hints: [`맨 앞에 설 수 있는 사람은 ${n}명이에요.`, "한 사람이 서면 다음 자리에 설 수 있는 사람은 한 명 줄어요."],
            explain: `맨 앞에 ${n}명, 그 각각에 대해 다음 자리에 남은 ${n - 1}명이 설 수 있고, 이렇게 한 명씩 줄어요. $${f.join(" \\times ")} = ${counted}$(가지)예요.`,
          });
        }
        const k = kind === "two" ? 2 : 3;
        const n = r.int(k + 2, k === 2 ? 9 : 7);
        const counted = arrangements(range(1, n), k).length;
        const f = range(0, k - 1).map((i) => n - i);
        same(f.reduce((x, y) => x * y, 1), counted, "arrange-pick");
        const roles = k === 2 ? r.pick(["회장 1명, 부회장 1명", "반장 1명, 부반장 1명", "주장 1명, 골키퍼 1명"]) : r.pick(["회장 1명, 부회장 1명, 총무 1명", "금상 1명, 은상 1명, 동상 1명"]);
        return numeric({
          prompt: `${n}명의 후보 중에서 ${roles}을 뽑는 경우의 수를 구해 보세요. (한 사람이 두 가지를 함께 맡을 수 없어요.)`,
          answer: counted,
          hints: ["먼저 첫 번째 자리에 뽑힐 수 있는 사람이 몇 명인지 생각해요.", "한 번 뽑힌 사람은 다시 뽑을 수 없으니 다음 가지가 하나씩 줄어요."],
          explain: `첫 번째 자리에 ${n}명, 그 각각에 대해 두 번째 자리에 남은 ${n - 1}명${k === 3 ? `, 세 번째 자리에 남은 ${n - 2}명` : ""}이 뽑힐 수 있어요. $${f.join(" \\times ")} = ${counted}$(가지)예요.`,
        });
      },
    },
    {
      id: "routes",
      title: "길을 고르는 방법",
      level: 2,
      make: (r) => {
        const a = r.int(2, 5);
        const b = r.int(2, 5);
        const c = r.int(1, 3);
        need(a !== b);
        const [p, q, s] = r.pick([
          ["집", "학교", "도서관"],
          ["집", "공원", "체육관"],
          ["학교", "서점", "집"],
          ["역", "시장", "박물관"],
          ["집", "편의점", "수영장"],
        ]);
        return numeric({
          prompt: `${p}에서 ${q}까지 가는 길이 ${a}가지, ${q}에서 ${s}까지 가는 길이 ${b}가지 있어요. 또 ${p}에서 ${josa(q, "을/를")} 거치지 않고 ${s}${josaOnly(s, "으로/로")} 바로 가는 길이 ${c}가지 있어요. ${p}에서 ${s}까지 가는 방법은 모두 몇 가지일까요? (같은 곳을 두 번 지나지 않아요.)`,
          answer: a * b + c,
          unit: "가지",
          hints: [`${josa(q, "을/를")} 거쳐 가는 방법부터 세어요. 길 두 개를 이어서 가니 곱해요.`, "거쳐 가는 방법과 바로 가는 방법은 동시에 일어나지 않으니 더해요."],
          explain: `${josa(q, "을/를")} 거쳐 가는 방법은 ${p}→${q} ${a}가지 각각에 대해 ${q}→${s} ${b}가지이니 $${a} \\times ${b} = ${a * b}$(가지)예요. 바로 가는 방법 ${c}가지는 이와 동시에 일어나지 않으니 더해요. $${a * b} + ${c} = ${a * b + c}$(가지)예요.`,
        });
      },
    },
    {
      id: "card-numbers",
      title: "카드로 만드는 수",
      level: 2,
      make: (r) => {
        const n = r.int(4, 7);
        const k = r.pick([2, 3]);
        const repeat = r.bool(0.35);
        const cards = range(1, n);
        const counted = (repeat ? sequences(cards, k) : arrangements(cards, k)).length;
        const f = range(0, k - 1).map((i) => (repeat ? n : n - i));
        same(f.reduce((x, y) => x * y, 1), counted, "card-numbers");
        const word = k === 2 ? "두 자리 자연수" : "세 자리 자연수";
        const places = range(0, k - 1).map((i) => `${PLACE[k - 1 - i]}의 자리에 ${f[i]}가지`);
        return numeric({
          prompt: repeat
            ? `${cards.join(", ")}의 숫자를 써서 ${word}를 만들어요. 같은 숫자를 여러 번 써도 될 때, 만들 수 있는 ${word}는 모두 몇 개일까요?`
            : `${cards.join(", ")}${josaOnly(n, "이/가")} 하나씩 적힌 카드 ${n}장 중에서 서로 다른 ${k}장을 뽑아 만들 수 있는 ${word}는 모두 몇 개일까요?`,
          answer: counted,
          unit: "개",
          hints: [`${PLACE[k - 1]}의 자리부터 차례로, 올 수 있는 숫자가 몇 가지인지 세어요.`, repeat ? "같은 숫자를 다시 쓸 수 있으니 자리마다 가짓수가 같아요." : "한 번 쓴 카드는 다시 쓸 수 없으니 다음 자리의 가짓수가 하나씩 줄어요."],
          explain: `${places.join(", ")}${repeat ? "씩 올 수 있어요" : "가 올 수 있어요"}. $${f.join(" \\times ")} = ${counted}$(개)예요.`,
        });
      },
    },
    {
      id: "zero-digits",
      title: "0이 낀 수 만들기",
      level: 3,
      make: (r) => {
        const n = r.int(3, 6);
        const k = r.pick([2, 3]);
        const repeat = r.bool(0.3);
        const cards = range(0, n);
        const counted = (repeat ? sequences(cards, k) : arrangements(cards, k)).filter((s) => s[0] !== 0).length;
        const f = repeat ? [n, ...Array(k - 1).fill(n + 1)] : range(0, k - 1).map((i) => (i === 0 ? n : n + 1 - i));
        same(f.reduce((x: number, y: number) => x * y, 1), counted, "zero-digits");
        const word = k === 2 ? "두 자리 자연수" : "세 자리 자연수";
        const top = PLACE[k - 1];
        return numeric({
          prompt: repeat
            ? `${cards.join(", ")}의 숫자를 써서 ${word}를 만들어요. 같은 숫자를 여러 번 써도 될 때, 만들 수 있는 ${word}는 모두 몇 개일까요?`
            : `${cards.join(", ")}${josaOnly(n, "이/가")} 하나씩 적힌 카드 ${n + 1}장 중에서 서로 다른 ${k}장을 뽑아 만들 수 있는 ${word}는 모두 몇 개일까요?`,
          answer: counted,
          unit: "개",
          hints: [`${top}의 자리에는 0이 올 수 없어요.`, repeat ? "나머지 자리에는 0을 포함해 어떤 숫자든 올 수 있어요." : `${top}의 자리에 한 장을 쓰고 나면, 남은 카드에는 0도 들어 있어요.`],
          explain: repeat
            ? `${top}의 자리에는 0을 뺀 ${n}가지가 올 수 있고, 나머지 자리에는 0을 포함해 ${n + 1}가지씩 올 수 있어요. $${f.join(" \\times ")} = ${counted}$(개)예요.`
            : `${top}의 자리에는 0을 뺀 ${n}가지가 올 수 있어요. ${k === 3 ? `십의 자리에는 ${top}의 자리에 쓴 카드를 뺀 ${n}가지(0 포함), 일의 자리에는 남은 ${n - 1}가지` : `일의 자리에는 ${top}의 자리에 쓴 카드를 뺀 ${n}가지(0 포함)`}가 올 수 있어요. $${f.join(" \\times ")} = ${counted}$(개)예요.`,
        });
      },
    },
    {
      id: "pairs",
      title: "순서가 상관없는 두 개 뽑기",
      level: 3,
      make: (r) => {
        const n = r.int(4, 10);
        const ordered = arrangements(range(1, n), 2);
        const counted = ordered.filter(([x, y]) => x < y).length;
        same((n * (n - 1)) / 2, counted, "pairs");
        const c = r.pick([
          { q: `${n}명의 후보 중에서 자격이 같은 대표 2명을 뽑는 경우의 수를 구해 보세요.`, unit: undefined, pair: "(가, 나)를 뽑는 것과 (나, 가)를 뽑는 것" },
          { q: `${n}명이 한 사람도 빠짐없이 서로 한 번씩 악수를 하면, 악수는 모두 몇 번 하게 될까요?`, unit: "번", pair: "가가 나와 하는 악수와 나가 가와 하는 악수" },
          { q: `${n}개의 팀이 다른 모든 팀과 한 번씩 경기를 하면, 경기는 모두 몇 번 열릴까요?`, unit: "번", pair: "가 팀 대 나 팀과 나 팀 대 가 팀" },
          { q: `아이스크림 가게에 맛이 ${n}가지 있어요. 서로 다른 두 가지 맛을 골라 한 컵에 담는 경우의 수를 구해 보세요. (담는 순서는 상관없어요.)`, unit: undefined, pair: "(딸기, 초코)와 (초코, 딸기)" },
        ]);
        return numeric({
          prompt: c.q,
          answer: counted,
          unit: c.unit,
          hints: [`먼저 순서를 따져서 차례로 2개를 뽑는 경우의 수 $${n} \\times ${n - 1}$의 값을 구해요.`, "순서가 상관없으면 같은 경우가 둘씩 겹쳐요."],
          explain: `순서를 따져 차례로 뽑으면 $${n} \\times ${n - 1} = ${n * (n - 1)}$가지예요. 하지만 ${josa(c.pair, "은/는")} 같은 경우라서 둘씩 겹쳐요. $${n * (n - 1)} \\div 2 = ${counted}$${is(counted)}.`,
        });
      },
    },
  ],
};
export default set;
