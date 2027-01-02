import type { PracticeSet } from "@/content/types";
import { josa, need, numeric, range } from "@/lib/practice";

/** 수식에 조사를 붙인다 */
const J = (tex: string | number, pair: `${string}/${string}` = "이에요/예요") => josa(`$${tex}$`, pair);
const fact = (n: number): number => (n <= 1 ? 1 : n * fact(n - 1));
const perm = (n: number, r: number) => fact(n) / fact(n - r);
const comb = (n: number, r: number) => (r < 0 || r > n ? 0 : perm(n, r) / fact(r));
/** 조합 기호 ₙCᵣ */
const C = (n: number | string, r: number | string) => `_{${n}}\\mathrm{C}_{${r}}`;
const P = (n: number | string, r: number | string) => `_{${n}}\\mathrm{P}_{${r}}`;
const falling = (n: number, r: number) => range(0, r - 1).map((i) => n - i).join(" \\times ");
/** ₙCᵣ = (n × …)/(r × … × 1) = 값 */
const combEq = (n: number, r: number): string =>
  r === 0 || r === n
    ? `${C(n, r)} = 1`
    : r === 1
      ? `${C(n, r)} = ${n}`
      : r > n - r
        ? `${C(n, r)} = ${combEq(n, n - r)}`
        : `${C(n, r)} = \\dfrac{${falling(n, r)}}{${falling(r, r)}} = ${comb(n, r)}`;
const factEq = (n: number) => (n <= 2 ? `${n}! = ${fact(n)}` : `${n}! = ${falling(n, n)} = ${fact(n)}`);

const set: PracticeSet = {
  conceptId: "h1-combination",
  templates: [
    {
      id: "ncr-value",
      title: "조합의 수 계산하기",
      level: 1,
      make: (r) => {
        const n = r.int(5, 10);
        const k = r.int(2, 4);
        need(k <= n - 2);
        return numeric({
          prompt: `$${C(n, k)}$의 값을 구하세요.`,
          answer: comb(n, k),
          hints: [`먼저 순서 있게 늘어놓는 수 $${P(n, k)} = ${falling(n, k)}$ 꼴을 생각해요.`, `한 묶음이 $${k}!$번씩 세어졌으니 그 수로 나눠요.`],
          explain: `순열의 수 ${J(P(n, k), "을/를")} 한 묶음 안의 순서의 수 ${J(`${k}! = ${fact(k)}`, "으로/로")} 나눠요. ${J(combEq(n, k))}.`,
        });
      },
    },
    {
      id: "complement",
      title: "고르는 것은 남기는 것",
      level: 1,
      make: (r) => {
        const n = r.int(8, 15);
        const left = r.int(1, 3);
        const k = n - left;
        return numeric({
          prompt: `$${C(n, k)}$의 값을 구하세요.`,
          answer: comb(n, left),
          hints: [`${n}개에서 ${k}개를 고르는 것은 남길 ${left}개를 고르는 것과 같아요.`, `$${C(n, k)} = ${C(n, left)}$`],
          explain: `고를 ${k}개를 정하면 남길 ${left}개도 저절로 정해지니 $${C(n, k)} = ${C(n, left)}$ 꼴로 바꿔 계산해요. ${J(combEq(n, left))}.`,
        });
      },
    },
    {
      id: "order-or-not",
      title: "순열일까, 조합일까",
      level: 1,
      make: (r) => {
        const n = r.int(5, 10);
        const items = [
          { text: `${n}명 중에서 청소 당번 2명을 뽑는`, k: 2, order: false, why: "당번 2명은 자리를 바꿔도 같은 결과" },
          { text: `${n}명 중에서 회장 1명과 부회장 1명을 뽑는`, k: 2, order: true, why: "회장과 부회장은 자리를 바꾸면 다른 결과" },
          { text: `${n}명 중에서 대표 3명을 뽑는`, k: 3, order: false, why: "대표 3명은 자리를 바꿔도 같은 결과" },
          { text: `${n}명 중에서 1등, 2등, 3등을 한 명씩 정하는`, k: 3, order: true, why: "1등, 2등, 3등은 자리를 바꾸면 다른 결과" },
          { text: `아이스크림 ${n}가지 맛 중에서 3가지 맛을 골라 한 컵에 담는`, k: 3, order: false, why: "컵에는 담은 순서가 없어 바꿔도 같은 결과" },
          { text: `서로 다른 책 ${n}권 중에서 2권을 골라 가방에 넣는`, k: 2, order: false, why: "가방에 넣은 2권은 자리를 바꿔도 같은 결과" },
          { text: `서로 다른 책 ${n}권 중에서 2권을 골라 형과 동생에게 한 권씩 주는`, k: 2, order: true, why: "누가 어느 책을 받는지가 바뀌면 다른 결과" },
          { text: `${n}개의 팀 중에서 결승전에서 맞붙을 두 팀을 정하는`, k: 2, order: false, why: "맞붙는 두 팀은 자리를 바꿔도 같은 결과" },
        ];
        const t = r.pick(items);
        const ans = t.order ? perm(n, t.k) : comb(n, t.k);
        return numeric({
          prompt: `${t.text} 방법은 몇 가지일까요?`,
          answer: ans,
          unit: "가지",
          hints: ["뽑은 것끼리 자리를 바꿔 보세요. 결과가 같으면 조합, 다르면 순열이에요.", t.order ? "역할이나 자리 이름이 붙으면 칸이 구별돼요." : "그냥 '뽑힌 것들'이면 바구니에 담는 것과 같아요."],
          explain: `${t.why}라서 ${t.order ? "순열" : "조합"}이에요. ${t.order ? `$${P(n, t.k)} = ${falling(n, t.k)} = ${ans}$(가지)예요.` : `$${combEq(n, t.k)}$(가지)예요.`}`,
        });
      },
    },
    {
      id: "two-baskets",
      title: "바구니가 둘이면 곱해요",
      level: 2,
      make: (r) => {
        const m = r.int(3, 6);
        const w = r.int(3, 6);
        const a = r.int(1, 3);
        const b = r.int(1, 2);
        need(a < m && b < w && a + b >= 3);
        const ans = comb(m, a) * comb(w, b);
        return numeric({
          prompt: `남학생 ${m}명, 여학생 ${w}명 중에서 남학생 ${a}명과 여학생 ${b}명을 뽑아 모둠을 만드는 방법은 몇 가지일까요?`,
          answer: ans,
          unit: "가지",
          hints: ["남학생 바구니와 여학생 바구니를 따로 채워요.", "바구니마다 조합으로 세고, 두 바구니를 하나씩 정하니 곱해요."],
          explain: `남학생을 뽑는 방법은 $${combEq(m, a)}$(가지), 여학생을 뽑는 방법은 $${combEq(w, b)}$(가지)예요. 곱의 법칙으로 $${comb(m, a)} \\times ${comb(w, b)} = ${ans}$(가지)예요.`,
        });
      },
    },
    {
      id: "circle-points",
      title: "도형 속의 조합",
      level: 2,
      make: (r) => {
        const kind = r.int(0, 3);
        if (kind === 3) {
          const n = r.int(5, 12);
          const ans = comb(n, 2) - n;
          const name = ["", "", "", "", "", "오", "육", "칠", "팔", "구", "십", "십일", "십이"][n];
          return numeric({
            prompt: `${name}각형의 대각선은 모두 몇 개일까요?`,
            answer: ans,
            unit: "개",
            hints: [`꼭짓점 ${n}개 중 두 점을 이으면 선분이 하나 생겨요.`, "그 선분 중 이웃한 두 꼭짓점을 이은 것은 대각선이 아니라 변이에요."],
            explain: `꼭짓점 ${n}개 중 두 점을 잇는 선분은 $${combEq(n, 2)}$(개)예요. 이 가운데 변 ${n}개를 빼면 대각선은 $${comb(n, 2)} - ${n} = ${ans}$(개)예요.`,
          });
        }
        const n = r.int(5, 10);
        const k = kind + 2;
        const shape = ["선분", "삼각형", "사각형"][kind];
        const num = ["두", "세", "네"][kind];
        return numeric({
          prompt: `원 위의 서로 다른 ${n}개의 점 중 ${num} 점을 이어 만들 수 있는 ${shape}은 모두 몇 개일까요?`,
          answer: comb(n, k),
          unit: "개",
          hints: [`${shape}은 ${num} 점만 정하면 하나로 정해져요. 점을 고르는 순서는 상관없어요.`, `원 위의 점은 어느 세 점도 한 직선 위에 있지 않아요.`],
          explain: `${num} 점의 묶음 하나에 ${shape} 하나가 정해지고, 고른 순서는 상관없으니 조합이에요. $${combEq(n, k)}$(개)예요.`,
        });
      },
    },
    {
      id: "at-least-one",
      title: "적어도 한 명",
      level: 2,
      make: (r) => {
        const m = r.int(3, 6);
        const w = r.int(2, 5);
        const k = r.int(2, 4);
        need(k <= m && k < m + w - 1);
        const [A, B] = r.bool() ? ["남학생", "여학생"] : ["여학생", "남학생"];
        const all = comb(m + w, k);
        const none = comb(m, k);
        return numeric({
          prompt: `${A} ${m}명, ${B} ${w}명 중에서 ${k}명을 뽑을 때, ${B}이 적어도 한 명 뽑히는 방법은 몇 가지일까요?`,
          answer: all - none,
          unit: "가지",
          hints: [`'적어도 한 명'의 반대는 '${B}이 한 명도 없다', 곧 모두 ${A}인 경우예요.`, "전체 경우의 수에서 반대 경우의 수를 빼요."],
          explain: `${m + w}명 중 ${k}명을 뽑는 방법은 $${combEq(m + w, k)}$(가지)예요. ${k}명 모두 ${A}인 경우는 $${combEq(m, k)}$(가지)이니, 이것을 빼면 $${all} - ${none} = ${all - none}$(가지)예요.`,
        });
      },
    },
    {
      id: "solve-n",
      title: "몇 명이었을까",
      level: 2,
      make: (r) => {
        const n = r.int(5, 14);
        const v = comb(n, 2);
        const kind = r.int(0, 2);
        const text = [
          `모임에 온 사람들이 서로 한 번씩 빠짐없이 악수를 했더니 악수가 모두 ${v}번이었어요. 모임에 온 사람은 몇 명일까요?`,
          `축구 대회에서 모든 팀이 서로 한 번씩 빠짐없이 경기를 했더니 경기가 모두 ${v}번이었어요. 대회에 나온 팀은 몇 팀일까요?`,
          `원 위에 점을 몇 개 찍고 두 점을 잇는 선분을 모두 그었더니 선분이 ${v}개였어요. 원 위에 찍은 점은 몇 개일까요?`,
        ][kind];
        return numeric({
          prompt: text,
          answer: n,
          unit: ["명", "팀", "개"][kind],
          hints: [`구하는 수를 $n$이라 하면 둘씩 짝짓는 방법의 수는 $${C("n", 2)} = \\dfrac{n(n - 1)}{2}$이에요.`, `이웃한 두 자연수의 곱 $n(n - 1)$이 ${J(2 * v, "이/가")} 되는 경우를 찾아요.`],
          explain: `둘씩 짝지으면 순서가 없으니 $${C("n", 2)} = \\dfrac{n(n - 1)}{2} = ${v}$에서 $n(n - 1) = ${2 * v}$ 꼴이 돼요. $${n} \\times ${n - 1} = ${2 * v}$에서 ${J(`n = ${n}`)}.`,
        });
      },
    },
    {
      id: "choose-then-arrange",
      title: "뽑은 다음 줄 세우기",
      level: 3,
      make: (r) => {
        const m = r.int(3, 5);
        const w = r.int(3, 5);
        const a = r.int(1, 2);
        const b = r.int(1, 2);
        need(m !== w || a !== b);
        const ca = comb(m, a);
        const cb = comb(w, b);
        const ans = ca * cb * fact(a + b);
        return numeric({
          prompt: `남학생 ${m}명, 여학생 ${w}명 중에서 남학생 ${a}명과 여학생 ${b}명을 뽑아 한 줄로 세우는 방법은 몇 가지일까요?`,
          answer: ans,
          unit: "가지",
          hints: ["먼저 누구를 뽑을지 정해요(조합). 그다음 뽑힌 사람들을 한 줄로 세워요(순열).", `뽑힌 ${a + b}명을 한 줄로 세우는 방법은 $${a + b}!$가지예요.`],
          explain: `뽑는 방법은 $${C(m, a)} \\times ${C(w, b)} = ${ca} \\times ${cb} = ${ca * cb}$(가지)예요. 그 각각에 대하여 뽑힌 ${a + b}명을 한 줄로 세우는 방법이 $${factEq(a + b)}$(가지)이니 $${ca * cb} \\times ${fact(a + b)} = ${ans}$(가지)예요.`,
        });
      },
    },
    {
      id: "parallel-lines",
      title: "한 직선 위의 세 점은 빼요",
      level: 3,
      make: (r) => {
        const a = r.int(2, 6);
        const b = r.int(2, 6);
        need(a !== b && a + b <= 10);
        const all = comb(a + b, 3);
        const bad = comb(a, 3) + comb(b, 3);
        const ans = all - bad;
        if (ans !== a * comb(b, 2) + b * comb(a, 2)) throw new Error("삼각형의 수가 다름");
        return numeric({
          prompt: `평행한 두 직선 가운데 한 직선 위에 점이 ${a}개, 다른 직선 위에 점이 ${b}개 있어요. 이 ${a + b}개의 점 중 세 점을 꼭짓점으로 하는 삼각형은 모두 몇 개일까요?`,
          answer: ans,
          unit: "개",
          hints: [`${a + b}개의 점 중 세 점을 고르는 방법의 수를 먼저 구해요.`, "한 직선 위에 있는 세 점은 삼각형이 안 되니 빼요."],
          explain: `세 점을 고르는 방법은 $${combEq(a + b, 3)}$(가지)예요. 같은 직선 위의 세 점을 고른 경우는 ${a >= 3 ? `$${C(a, 3)} = ${comb(a, 3)}$` : "0"}가지와 ${b >= 3 ? `$${C(b, 3)} = ${comb(b, 3)}$` : "0"}가지로 삼각형이 안 돼요. 그래서 $${all} - ${bad} = ${ans}$(개)예요.`,
        });
      },
    },
  ],
};
export default set;
