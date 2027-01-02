import type { PracticeSet } from "@/content/types";
import { choice, josa, lcm, linear, need, num, numeric, poly, term } from "@/lib/practice";

const NONSQUARE = [2, 3, 5, 6, 7, 10, 11, 13, 14, 15];
const FENCES = [
  { thing: "울타리", make: "직사각형 모양의 밭을 두르려고", unit: "m", lo: 5, hi: 20 },
  { thing: "끈", make: "직사각형 모양을 만들려고", unit: "cm", lo: 3, hi: 15 },
  { thing: "철사", make: "직사각형 모양의 틀을 만들려고", unit: "cm", lo: 4, hi: 18 },
];
/** "…$이에요/예요" */
const be = (tex: string) => josa(`$${tex}$`, "이에요/예요");

const set: PracticeSet = {
  conceptId: "h1-proof",
  templates: [
    {
      id: "odd-product-box",
      title: "홀수는 2 × □ + 1",
      level: 1,
      make: (r) => {
        const m = 2 * r.int(1, 9) + 1;
        const n = r.bool(0.4) ? m : 2 * r.int(1, 9) + 1;
        const k = m * n;
        const left = m === n ? `${m}^2` : `${m} \\times ${n}`;
        return numeric({
          prompt: `홀수끼리 곱하면 홀수예요. $${left} = ${k} = 2 \\times \\square + 1$에서 $\\square$에 들어갈 수를 구하세요.`,
          answer: (k - 1) / 2,
          hints: ["홀수는 둘씩 짝짓고 하나가 남는 수예요.", `${k}에서 1을 뺀 다음 2로 나눠요.`],
          explain: `$${k} - 1 = ${k - 1}$이고 ${be(`${k - 1} \\div 2 = ${(k - 1) / 2}`)}. 그래서 $${k} = 2 \\times ${(k - 1) / 2} + 1$이고, ${josa(k, "은/는")} '둘씩 묶음 + 하나'인 홀수예요.`,
        });
      },
    },
    {
      id: "two-means",
      title: "산술평균과 기하평균",
      level: 1,
      make: (r) => {
        const s = r.pick([1, 1, 2, 3, 5]);
        const u = r.int(1, 4);
        const v = r.int(u + 1, 6);
        const [a, b] = r.shuffle([s * u * u, s * v * v]);
        need((a + b) % 2 === 0 && a + b <= 120);
        const am = (a + b) / 2;
        const gm = s * u * v;
        return numeric({
          prompt: `$a = ${a}$, $b = ${b}$일 때 (산술평균) − (기하평균)의 값을 구하세요.`,
          answer: am - gm,
          hints: ["산술평균은 $\\frac{a + b}{2}$, 기하평균은 $\\sqrt{ab}$예요.", `$ab = ${a * b}$의 양의 제곱근을 구해요.`],
          explain: `산술평균은 $\\frac{${a} + ${b}}{2} = ${am}$, 기하평균은 ${be(`\\sqrt{${a} \\times ${b}} = \\sqrt{${a * b}} = ${gm}`)}. 차는 ${be(`${am} - ${gm} = ${am - gm}`)}. 산술평균이 기하평균보다 크거나 같다는 것도 확인돼요.`,
        });
      },
    },
    {
      id: "contradiction-first-line",
      title: "귀류법의 첫 줄",
      level: 1,
      make: (r) => {
        const k = r.pick(NONSQUARE);
        const c = r.int(1, 6);
        const form = r.int(0, 2);
        const x = form === 0 ? `$\\sqrt{${k}}$` : form === 1 ? `$${c} + \\sqrt{${k}}$` : `$${c + 1}\\sqrt{${k}}$`;
        return choice(r, {
          prompt: `귀류법으로 '${josa(x, "은/는")} 무리수이다'를 증명하려고 해요. 첫 줄에 쓸 가정은 어느 것일까요?`,
          correct: `${josa(x, "이/가")} 유리수라고 가정한다`,
          wrong: [
            `${josa(x, "이/가")} 무리수라고 가정한다`,
            `${josa(x, "이/가")} 정수가 아니라고 가정한다`,
            `${josa(x, "이/가")} 0보다 크다고 가정한다`,
            `${josa(`$${k}$`, "이/가")} 유리수라고 가정한다`,
          ],
          hints: ["귀류법은 결론을 부정하는 데서 시작해요.", "'무리수이다'의 부정은 '무리수가 아니다', 곧 '유리수이다'예요."],
          explain: `귀류법은 **결론을 부정**해서 모순을 끌어내는 방법이에요. 결론 '무리수이다'를 부정하면 '유리수이다'이니, 첫 줄은 '${josa(x, "이/가")} 유리수라고 가정한다'예요.`,
        });
      },
    },
    {
      id: "contrapositive-to-prove",
      title: "대우를 이용한 증명",
      level: 2,
      make: (r) => {
        if (r.bool(0.45)) {
          const k = r.pick([2, 3, 5, 7, 11, 13]);
          return choice(r, {
            prompt: `자연수 $n$에 대하여 '$n^2$이 ${k}의 배수이면 $n$은 ${k}의 배수이다'를 대우를 이용해 증명하려고 해요. 대신 증명할 명제는 어느 것일까요?`,
            correct: `$n$이 ${k}의 배수가 아니면 $n^2$은 ${k}의 배수가 아니다`,
            wrong: [
              `$n$이 ${k}의 배수이면 $n^2$은 ${k}의 배수이다`,
              `$n^2$이 ${k}의 배수가 아니면 $n$은 ${k}의 배수가 아니다`,
              `$n^2$이 ${k}의 배수이면 $n$은 ${k}의 배수가 아니다`,
            ],
            hints: ["대우는 가정과 결론을 모두 부정하고 자리를 바꾼 것이에요.", `결론 '$n$은 ${k}의 배수이다'의 부정이 대우의 가정이 돼요.`],
            explain: `$p \\to q$의 대우는 $\\mathord{\\sim}q \\to \\mathord{\\sim}p$예요. 결론의 부정 '$n$이 ${k}의 배수가 아니다'가 가정으로, 가정의 부정 '$n^2$은 ${k}의 배수가 아니다'가 결론으로 가요. 명제와 대우는 참·거짓이 같아서 대우를 증명하면 돼요.`,
          });
        }
        const k = r.nonzero(-6, 12);
        const s = 2 * k;
        return choice(r, {
          prompt: `실수 $a$, $b$에 대하여 '$a + b > ${num(s)}$이면 $a > ${num(k)}$ 또는 $b > ${num(k)}$이다'를 대우를 이용해 증명하려고 해요. 대신 증명할 명제는 어느 것일까요?`,
          correct: `$a \\le ${num(k)}$이고 $b \\le ${num(k)}$이면 $a + b \\le ${num(s)}$이다`,
          wrong: [
            `$a \\le ${num(k)}$ 또는 $b \\le ${num(k)}$이면 $a + b \\le ${num(s)}$이다`,
            `$a > ${num(k)}$ 또는 $b > ${num(k)}$이면 $a + b > ${num(s)}$이다`,
            `$a + b \\le ${num(s)}$이면 $a \\le ${num(k)}$이고 $b \\le ${num(k)}$이다`,
            `$a \\le ${num(k)}$이고 $b \\le ${num(k)}$이면 $a + b > ${num(s)}$이다`,
          ],
          hints: ["대우는 가정과 결론을 모두 부정하고 자리를 바꾼 것이에요.", "'A 또는 B'의 부정은 'A가 아니고 B도 아니다'예요."],
          explain: `결론 '$a > ${num(k)}$ 또는 $b > ${num(k)}$'의 부정은 '$a \\le ${num(k)}$이고 $b \\le ${num(k)}$'이고, 가정 '$a + b > ${num(s)}$'의 부정은 '$a + b \\le ${num(s)}$'가 돼요. 자리를 바꾸면 대우예요. 실제로 두 수가 모두 $${num(k)}$ 이하이면 합은 $${num(s)}$ 이하라서 대우가 참이에요.`,
        });
      },
    },
    {
      id: "square-remainder",
      title: "문자로 모든 경우 다루기",
      level: 2,
      make: (r) => {
        const m = r.int(3, 9);
        const rem = r.int(2, m - 1);
        const sq = rem * rem;
        const ans = sq % m;
        need(ans !== 0 && ans !== rem);
        const q = (sq - ans) / m;
        return numeric({
          prompt: `정수 $k$에 대하여 $n = ${m}k + ${rem}$일 때, $n^2$을 ${josa(m, "으로/로")} 나눈 나머지를 구하세요.`,
          answer: ans,
          hints: [`$n^2 = (${m}k + ${rem})^2$을 전개해요.`, `전개한 식을 $${m} \\times (\\text{정수}) + (\\text{나머지})$ 꼴로 묶어요. 나머지는 ${m}보다 작아야 해요.`],
          explain: `$n^2 = (${m}k + ${rem})^2 = ${poly([m * m, 2 * m * rem, sq], "k")} = ${m}(${poly([m, 2 * rem, q], "k")}) + ${ans}$ 꼴로 쓸 수 있어요. 괄호 안은 정수이니 $k$가 무엇이든 나머지는 ${josa(ans, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "tile-identity",
      title: "바람개비 타일의 넓이",
      level: 2,
      make: (r) => {
        const b = r.int(1, 7);
        const a = b + r.int(1, 6);
        const [P, D, S] = [a * b, (a - b) ** 2, a + b];
        if (r.bool()) {
          return numeric({
            prompt: `양수 $a$, $b$에 대하여 $ab = ${P}$, $(a - b)^2 = ${D}$일 때 $a + b$의 값을 구하세요.`,
            answer: S,
            hints: ["$(a + b)^2 = 4ab + (a - b)^2$이에요. 큰 정사각형 = 타일 네 장 + 구멍.", "$a + b$는 양수예요."],
            explain: `$(a + b)^2 = 4ab + (a - b)^2 = 4 \\times ${P} + ${D} = ${S * S}$에서, $a + b > 0$이니 ${be(`a + b = ${S}`)}.`,
          });
        }
        return numeric({
          prompt: `양수 $a$, $b$에 대하여 $a + b = ${S}$, $ab = ${P}$일 때 $(a - b)^2$의 값을 구하세요.`,
          answer: D,
          hints: ["$(a + b)^2 = 4ab + (a - b)^2$이에요. 큰 정사각형 = 타일 네 장 + 구멍.", "구멍의 넓이는 큰 정사각형에서 타일 네 장을 뺀 것이에요."],
          explain: `${be(`(a - b)^2 = (a + b)^2 - 4ab = ${S * S} - 4 \\times ${P} = ${D}`)}. 이 값이 0 이상이라서 $(a + b)^2 \\ge 4ab$가 늘 성립해요.`,
        });
      },
    },
    {
      id: "min-sum",
      title: "곱이 일정할 때 합의 최솟값",
      level: 2,
      make: (r) => {
        const a = r.pick([1, 1, 1, 2, 3, 4]);
        const t = r.int(1, 7);
        const b = a * t * t;
        need(!(a === 1 && t === 1));
        const ax = term(a, "x");
        return numeric({
          prompt: `$x > 0$일 때 $${ax} + \\frac{${b}}{x}$의 최솟값을 구하세요.`,
          answer: 2 * a * t,
          hints: [`두 양수 $${ax}$와 $\\frac{${b}}{x}$의 곱은 늘 ${josa(a * b, "이에요/예요")}.`, `산술평균과 기하평균의 관계: $${ax} + \\frac{${b}}{x} \\ge 2\\sqrt{${a * b}}$`],
          explain: `$${ax} + \\frac{${b}}{x} \\ge 2\\sqrt{${ax} \\cdot \\frac{${b}}{x}} = 2\\sqrt{${a * b}} = ${2 * a * t}$. 곧 합은 늘 ${2 * a * t} 이상이에요. 등호는 $${ax} = \\frac{${b}}{x}$, 곧 $x = ${t}$일 때 성립하니 최솟값은 ${josa(2 * a * t, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "fence",
      title: "둘레가 일정한 직사각형",
      level: 2,
      make: (r) => {
        const f = r.pick(FENCES);
        const s = r.int(f.lo, f.hi);
        const L = 4 * s;
        return numeric({
          prompt: `길이 ${L} ${f.unit}인 ${josa(f.thing, "을/를")} 모두 써서 ${f.make} 해요. 이 직사각형의 넓이의 최댓값은 몇 ${f.unit}²일까요?`,
          answer: s * s,
          unit: `${f.unit}²`,
          hints: [`가로를 $a$, 세로를 $b$라 하면 ${be(`a + b = ${2 * s}`)}.`, "합이 일정하면 곱은 두 수가 같을 때 가장 커요."],
          explain: `가로 $a$, 세로 $b$에 대하여 ${be(`a + b = ${2 * s}`)}. $\\frac{a + b}{2} \\ge \\sqrt{ab}$에서 $\\sqrt{ab} \\le ${s}$, 곧 ${be(`ab \\le ${s * s}`)}. 등호는 $a = b = ${s}$(정사각형)일 때 성립하니 넓이의 최댓값은 ${josa(`${s * s} ${f.unit}²`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "weighted-max-product",
      title: "합이 일정할 때 곱의 최댓값",
      level: 3,
      make: (r) => {
        const [p, q] = [r.int(1, 5), r.int(1, 5)];
        need(p !== q);
        const t = lcm(p, q) * r.int(1, 4);
        const [a0, b0] = [t / p, t / q];
        const ans = a0 * b0;
        need(ans >= 2 && ans <= 200);
        const [pa, qb] = [term(p, "a"), term(q, "b")];
        const sum = linear([[p, "a"], [q, "b"]]);
        const pqab = term(p * q, "ab");
        return numeric({
          prompt: `양수 $a$, $b$가 ${josa(`$${sum} = ${2 * t}$`, "을/를")} 만족할 때 $ab$의 최댓값을 구하세요.`,
          answer: ans,
          hints: [`두 양수 $${pa}$와 $${qb}$에 산술평균과 기하평균의 관계를 써요.`, `$${sum} \\ge 2\\sqrt{${pa} \\cdot ${qb}} = 2\\sqrt{${pqab}}$`],
          explain: `$${2 * t} = ${sum} \\ge 2\\sqrt{${pqab}}$에서 $\\sqrt{${pqab}} \\le ${t}$, 곧 $${pqab} \\le ${t * t}$이라 ${be(`ab \\le ${ans}`)}. 등호는 $${pa} = ${qb} = ${t}$, 곧 $a = ${a0}$, $b = ${b0}$일 때 성립하니 최댓값은 ${josa(ans, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "weighted-min-sum",
      title: "두 문자의 곱이 일정할 때",
      level: 3,
      make: (r) => {
        const [p, q] = [r.int(1, 5), r.int(1, 5)];
        need(p !== q);
        const t = lcm(p, q) * r.int(1, 4);
        const [a0, b0] = [t / p, t / q];
        const K = a0 * b0;
        need(K >= 2 && K <= 150);
        const [pa, qb] = [term(p, "a"), term(q, "b")];
        const sum = linear([[p, "a"], [q, "b"]]);
        const pqab = term(p * q, "ab");
        return numeric({
          prompt: `양수 $a$, $b$가 ${josa(`$ab = ${K}$`, "을/를")} 만족할 때 $${sum}$의 최솟값을 구하세요.`,
          answer: 2 * t,
          hints: [`두 양수 $${pa}$와 $${qb}$에 산술평균과 기하평균의 관계를 써요.`, `$${sum} \\ge 2\\sqrt{${pa} \\cdot ${qb}} = 2\\sqrt{${pqab}}$이고 ${be(`ab = ${K}`)}.`],
          explain: `$${sum} \\ge 2\\sqrt{${pqab}} = 2\\sqrt{${p * q} \\times ${K}} = 2\\sqrt{${p * q * K}} = ${2 * t}$. 곧 합은 늘 ${2 * t} 이상이에요. 등호는 $${pa} = ${qb}$, 곧 $a = ${a0}$, $b = ${b0}$일 때 성립하니 최솟값은 ${josa(2 * t, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
