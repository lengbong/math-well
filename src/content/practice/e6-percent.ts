import type { PracticeSet } from "@/content/types";
import { comma, gcd, josa, josaOnly, need, num, numeric, pickOne, rawFrac } from "@/lib/practice";

const ITEMS = ["운동화", "모자", "가방", "티셔츠", "우산", "축구공", "바지", "장갑"];
/** 전체 가운데 일부(사람·물건) */
const PARTS = [
  { sizes: [10, 20, 25, 40, 50], whole: (t: number) => `어느 동아리 ${t}명`, part: "6학년", is: "이 6학년이에요", base: "동아리 학생 수", cmp: "6학년 학생 수", unit: "명" },
  { sizes: [20, 25, 40, 50], whole: (t: number) => `전교 어린이회 ${t}명`, part: "5학년", is: "이 5학년이에요", base: "어린이회 학생 수", cmp: "5학년 학생 수", unit: "명" },
  { sizes: [40, 50, 60, 80, 120, 150, 200], whole: (t: number) => `우리 학교 6학년 학생 ${t}명`, part: "자전거를 탈 줄 아는 학생", is: "이 자전거를 탈 줄 알아요", base: "6학년 학생 수", cmp: "자전거를 탈 줄 아는 학생 수", unit: "명" },
  { sizes: [200, 250, 300, 400, 500, 600, 800], whole: (t: number) => `우리 학교 학생 ${t}명`, part: "안경을 쓴 학생", is: "이 안경을 써요", base: "학교 학생 수", cmp: "안경을 쓴 학생 수", unit: "명" },
  { sizes: [200, 400, 500, 600, 800], whole: (t: number) => `학교 도서관의 책 ${t}권`, part: "동화책", is: "이 동화책이에요", base: "도서관의 책 수", cmp: "동화책 수", unit: "권" },
  { sizes: [10, 20, 25, 40, 50], whole: (t: number) => `바구니에 든 과일 ${t}개`, part: "귤", is: "가 귤이에요", base: "과일 수", cmp: "귤 수", unit: "개" },
];
type Part = (typeof PARTS)[number];
/** "… 25명 가운데 9명이 6학년이에요." */
const countLine = (p: Part, t: number, k: number) => `${p.whole(t)} 가운데 ${k}${p.unit}${p.is}.`;
/** "… 400명 가운데 30%가 6학년이에요." */
const rateLine = (p: Part, t: number, rate: number) => `${p.whole(t)} 가운데 ${rate}%${p.is.replace(/^(이|가)/, "가")}.`;

const set: PracticeSet = {
  conceptId: "e6-percent",
  templates: [
    {
      id: "fraction-to-percent",
      title: "분수를 백분율로",
      level: 1,
      make: (r) => {
        const d = r.pick([2, 4, 5, 10, 20, 25, 50]);
        const n = r.int(1, d - 1);
        need(gcd(n, d) === 1);
        const k = 100 / d;
        return numeric({
          prompt: `비율 $${rawFrac(n, d)}$${josaOnly(n, "을/를")} 백분율로 나타내면 몇 %일까요?`,
          answer: n * k,
          unit: "%",
          hints: ["분모가 100인 크기가 같은 분수로 바꾸면 분자가 바로 백분율이에요.", `분모와 분자에 똑같이 ${josa(k, "을/를")} 곱해요.`],
          explain: `분모가 100이 되도록 분모와 분자에 ${josa(k, "을/를")} 곱하면 $${rawFrac(n, d)} = ${rawFrac(n * k, 100)}$${josaOnly(n * k, "이에요/예요")}. 100칸 가운데 ${n * k}칸이니 ${n * k}%예요.`,
        });
      },
    },
    {
      id: "decimal-and-percent",
      title: "소수와 백분율 오가기",
      level: 1,
      make: (r) => {
        const k = r.int(1, 99);
        const toPercent = r.bool();
        need(k % 10 !== 0 || k >= 20);
        const dec = num(k / 100);
        return toPercent
          ? pickOne({
              prompt: `비율 ${josa(dec, "을/를")} 백분율로 나타내면 얼마일까요?`,
              choices: [k / 10, k, k * 10, k * 100].map((x) => `${num(x)}%`),
              correct: `${k}%`,
              hints: ["비율에 100을 곱하면 백분율이에요."],
              explain: `$${dec} \\times 100 = ${k}$이니 ${k}%예요. 기준량 1을 100칸으로 나누면 ${josa(dec, "은/는")} ${k}칸이에요.`,
            })
          : pickOne({
              prompt: `${k}%를 소수로 나타내면 얼마일까요?`,
              choices: [k / 1000, k / 100, k / 10, k].map(num),
              correct: dec,
              hints: ["백분율을 100으로 나누면 비율이에요."],
              explain: `${k}%는 100칸 가운데 ${k}칸이에요. ${josa(`$${rawFrac(k, 100)} = ${dec}$`, "이에요/예요")}.`,
            });
      },
    },
    {
      id: "count-to-percent",
      title: "몇 %일까?",
      level: 1,
      make: (r) => {
        const p = r.pick(PARTS);
        const t = r.pick(p.sizes);
        const k = r.int(1, t - 1);
        need((k * 100) % t === 0 && k * 100 !== t * 50);
        const rate = (k * 100) / t;
        need(t <= 50 || rate % 5 === 0);
        return numeric({
          prompt: `${countLine(p, t, k)} ${p.base}에 대한 ${p.cmp}의 비율을 백분율로 나타내면 몇 %일까요?`,
          answer: rate,
          unit: "%",
          hints: [`기준량은 ${t}, 비교하는 양은 ${josa(k, "이에요/예요")}.`, "비율을 구한 다음 100을 곱해요."],
          explain: `비율은 $${rawFrac(k, t)}$${josaOnly(k, "이에요/예요")}. 100을 곱하면 $${rawFrac(k, t)} \\times 100 = ${rate}$이니 ${rate}%예요.`,
        });
      },
    },
    {
      id: "percent-of",
      title: "백분율로 양 구하기",
      level: 2,
      make: (r) => {
        const p = r.pick(PARTS);
        const t = r.pick(p.sizes);
        const rate = r.int(1, 19) * 5;
        need(t >= 20 && (t * rate) % 100 === 0 && rate !== 50);
        const one = num(t / 100);
        const ans = (t * rate) / 100;
        return numeric({
          prompt: `${rateLine(p, t, rate)} ${josa(p.part, "은/는")} 몇 ${p.unit}일까요?`,
          answer: ans,
          unit: p.unit,
          hints: [`${rate}%를 비율로 바꾸면 $${rawFrac(rate, 100)}$${josaOnly(rate, "이에요/예요")}.`, "전체에 그 비율을 곱해요. 전체의 1%가 얼마인지 먼저 구해도 좋아요."],
          explain:
            t % 100 === 0
              ? `전체의 1%는 $${t} \\div 100 = ${one}$(${p.unit})이에요. ${rate}%는 그 ${rate}배이니 $${one} \\times ${rate} = ${ans}$(${p.unit})이에요.`
              : `${rate}%는 비율로 $${rawFrac(rate, 100)}$${josaOnly(rate, "이에요/예요")}. 전체에 곱하면 $${t} \\times ${rawFrac(rate, 100)} = ${ans}$(${p.unit})이에요.`,
        });
      },
    },
    {
      id: "discount-price",
      title: "할인된 가격",
      level: 2,
      make: (r) => {
        const price = r.int(4, 50) * 1000;
        const rate = r.pick([5, 10, 15, 20, 25, 30, 35, 40]);
        const off = (price * rate) / 100;
        need(off % 100 === 0);
        const item = r.pick(ITEMS);
        return numeric({
          prompt: `${comma(price)}원짜리 ${josa(item, "을/를")} ${rate}% 할인해서 산다면 얼마를 내야 할까요?`,
          answer: price - off,
          unit: "원",
          hints: [`먼저 할인 금액을 구해요. 가격의 1%는 ${comma(price / 100)}원이에요.`, "원래 가격에서 할인 금액을 빼요."],
          explain: `가격의 1%는 $${price} \\div 100 = ${price / 100}$(원)이에요. 할인 금액은 $${price / 100} \\times ${rate} = ${off}$(원)이니 내는 돈은 $${price} - ${off} = ${price - off}$(원)이에요.`,
        });
      },
    },
    {
      id: "discount-rate",
      title: "할인율 구하기",
      level: 2,
      make: (r) => {
        const price = r.int(4, 50) * 1000;
        const rate = r.pick([5, 10, 15, 20, 25, 30, 35, 40, 45]);
        const off = (price * rate) / 100;
        need(off % 100 === 0);
        const item = r.pick(ITEMS);
        return numeric({
          prompt: `원래 ${comma(price)}원인 ${josa(item, "을/를")} ${comma(price - off)}원에 판대요. 할인율은 몇 %일까요?`,
          answer: rate,
          unit: "%",
          hints: ["먼저 할인 금액(깎아 준 돈)을 구해요.", "할인율은 **원래 가격**에 대한 할인 금액의 비율이에요."],
          explain: `할인 금액은 $${price} - ${price - off} = ${off}$(원)이에요. 기준량은 원래 가격이니 비율은 $${off} \\div ${price} = ${num(rate / 100)}$이고, 할인율은 ${rate}%예요. 판매 가격 ${comma(price - off)}원으로 나누면 안 돼요.`,
        });
      },
    },
    {
      id: "compare-rates",
      title: "어느 반의 비율이 더 높을까?",
      level: 2,
      make: (r) => {
        const [n1, n2] = r.sample([20, 25, 40, 50], 2);
        const y1 = r.int(5, n1 - 2);
        const y2 = r.int(5, n2 - 2);
        need((y1 * 100) % n1 === 0 && (y2 * 100) % n2 === 0);
        const [p1, p2] = [(y1 * 100) / n1, (y2 * 100) / n2];
        need(p1 !== p2 && y1 !== y2 && p1 > p2 !== y1 > y2 && Math.abs(p1 - p2) <= 20);
        const win = p1 > p2 ? "1반" : "2반";
        const lose = p1 > p2 ? "2반" : "1반";
        const choices = [`${win} (찬성률 ${Math.max(p1, p2)}%)`, `${lose} (찬성한 학생이 더 많아서)`, "두 반의 찬성률이 같아요", "학생 수가 달라서 견줄 수 없어요"];
        const order = r.shuffle(choices);
        return pickOne({
          prompt: `체험 학습 장소에 1반은 ${n1}명 가운데 ${y1}명이, 2반은 ${n2}명 가운데 ${y2}명이 찬성했어요. 찬성률이 더 높은 반은 어디일까요?`,
          choices: order,
          correct: choices[0],
          hints: ["학생 수가 다르면 찬성한 사람 수만으로는 견줄 수 없어요.", "반마다 찬성률을 백분율로 구해 견줘요."],
          explain: `1반은 $${rawFrac(y1, n1)} \\times 100 = ${p1}$(%), 2반은 $${rawFrac(y2, n2)} \\times 100 = ${p2}$(%)예요. 찬성한 학생은 ${lose}이 더 많지만, 기준량을 100으로 맞추면 ${win}의 찬성률이 더 높아요.`,
        });
      },
    },
    {
      id: "which-store",
      title: "어느 가게가 더 쌀까?",
      level: 3,
      make: (r) => {
        const price = r.int(4, 40) * 1000;
        const rate = r.pick([10, 15, 20, 25, 30]);
        const off = (price * rate) / 100;
        const flat = off + r.pick([-1000, -500, 0, 500, 1000]);
        need(off % 100 === 0 && flat >= 500);
        const item = r.pick(ITEMS);
        const choices = ["(가) 가게", "(나) 가게", "두 가게가 같아요"];
        return pickOne({
          prompt: `${comma(price)}원짜리 같은 ${josa(item, "을/를")} (가) 가게는 ${rate}% 할인해서, (나) 가게는 ${comma(flat)}원 깎아서 팔아요. 어느 가게에서 사는 것이 더 쌀까요?`,
          choices,
          correct: choices[off > flat ? 0 : off < flat ? 1 : 2],
          hints: [`(가) 가게의 할인 금액이 얼마인지 구해요. ${comma(price)}원의 1%는 ${comma(price / 100)}원이에요.`, "할인 금액이 더 큰 가게가 더 싸요."],
          explain: `(가) 가게의 할인 금액은 $${price / 100} \\times ${rate} = ${off}$(원)이에요. (나) 가게는 ${comma(flat)}원을 깎아 주니 ${off === flat ? "두 가게의 할인 금액이 같아요." : `${off > flat ? "(가)" : "(나)"} 가게가 $${Math.max(off, flat)} - ${Math.min(off, flat)} = ${Math.abs(off - flat)}$(원) 더 싸요.`}`,
        });
      },
    },
    {
      id: "two-discounts",
      title: "두 번 할인",
      level: 3,
      make: (r) => {
        const price = r.int(4, 40) * 1000;
        const r1 = r.pick([10, 20, 25, 30, 50]);
        const r2 = r.pick([10, 20, 25, 30, 50]);
        const mid = (price * (100 - r1)) / 100;
        const last = (mid * (100 - r2)) / 100;
        need(mid % 100 === 0 && last % 100 === 0 && r1 + r2 < 100);
        const item = r.pick(ITEMS);
        const off2 = mid - last;
        return numeric({
          prompt: `${comma(price)}원짜리 ${josa(item, "을/를")} ${r1}% 할인한 가격에서 다시 ${r2}%를 더 할인해 준대요. 마지막에 내는 돈은 얼마일까요?`,
          answer: last,
          unit: "원",
          hints: [`먼저 ${r1}% 할인한 가격을 구해요.`, `두 번째 ${r2}%는 원래 가격이 아니라 **한 번 할인한 가격**에 대한 ${r2}%예요.`],
          explain: `${r1}% 할인하면 $${price} - ${price - mid} = ${mid}$(원)이에요. 두 번째 할인은 ${comma(mid)}원의 ${r2}%인 ${comma(off2)}원이라서 $${mid} - ${off2} = ${last}$(원)을 내요. 기준량이 바뀌었으니 한꺼번에 ${r1 + r2}%를 할인한 것과 달라요.`,
        });
      },
    },
  ],
};
export default set;
