import type { PracticeSet } from "@/content/types";
import { choice, josa, need, numeric, range } from "@/lib/practice";

/** 수식에 조사를 붙인다 */
const J = (tex: string | number, pair: `${string}/${string}` = "이에요/예요") => josa(`$${tex}$`, pair);
const fact = (n: number): number => (n <= 1 ? 1 : n * fact(n - 1));
const perm = (n: number, r: number) => fact(n) / fact(n - r);
/** 순열 기호 ₙPᵣ */
const P = (n: number | string, r: number | string) => `_{${n}}\\mathrm{P}_{${r}}`;
/** n × (n-1) × … (r개) */
const falling = (n: number, r: number) => range(0, r - 1).map((i) => n - i).join(" \\times ");
/** ₙPᵣ = n × … = 값 (r이 1이면 곱셈식은 뺀다) */
const permEq = (n: number, r: number) => (r === 1 ? `${P(n, r)} = ${n}` : `${P(n, r)} = ${falling(n, r)} = ${perm(n, r)}`);
const factEq = (n: number) => (n <= 2 ? `${n}! = ${fact(n)}` : `${n}! = ${falling(n, n)} = ${fact(n)}`);
const DIGITS = ["", "한", "두", "세", "네"];

const set: PracticeSet = {
  conceptId: "h1-permutation",
  templates: [
    {
      id: "npr-value",
      title: "순열의 수 계산하기",
      level: 1,
      make: (r) => {
        const n = r.int(4, 9);
        const k = r.int(2, 4);
        need(k < n);
        return numeric({
          prompt: `$${P(n, k)}$의 값을 구하세요.`,
          answer: perm(n, k),
          hints: [`$${n}$부터 하나씩 줄여 가며 수를 곱해요.`, `곱하는 수의 개수는 칸 수인 ${k}개예요.`],
          explain: `$${n}$부터 하나씩 줄여 가며 ${k}개를 곱해요. ${J(permEq(n, k))}.`,
        });
      },
    },
    {
      id: "line-up",
      title: "순서 있게 늘어놓기",
      level: 1,
      make: (r) => {
        const kind = r.int(0, 4);
        const n = kind <= 1 ? r.int(3, 6) : kind === 2 ? r.int(5, 12) : r.int(5, 9);
        const k = kind <= 1 ? n : kind === 2 ? 2 : 3;
        const text = [
          `서로 다른 책 ${n}권을 책꽂이에 한 줄로 꽂는 방법은 몇 가지일까요?`,
          `${n}명이 이어달리기를 해요. 달리는 순서를 정하는 방법은 몇 가지일까요?`,
          `${n}명의 동아리 회원 중에서 회장 1명과 부회장 1명을 뽑는 방법은 몇 가지일까요?`,
          `${n}명의 후보 중에서 회장, 부회장, 총무를 1명씩 뽑는 방법은 몇 가지일까요?`,
          `서로 다른 깃발 ${n}개 중에서 3개를 골라 깃대 세 곳에 하나씩 다는 방법은 몇 가지일까요? (깃대는 서로 구별돼요.)`,
        ][kind];
        return numeric({
          prompt: text,
          answer: perm(n, k),
          unit: "가지",
          hints: ["칸을 하나씩 채울 때마다 고를 수 있는 것이 하나씩 줄어요.", k === n ? "끝까지 다 채우니 1까지 모두 곱해요." : `칸이 ${k}개이니 수를 ${k}개만 곱해요.`],
          explain:
            k === n
              ? `${n}개를 모두 한 줄로 늘어놓는 방법의 수는 $${factEq(n)}$(가지)예요.`
              : `자리(역할)가 구별되니 순서가 중요해요. ${n}에서 ${k}만큼 뽑아 늘어놓는 순열의 수는 $${permEq(n, k)}$(가지)예요.`,
        });
      },
    },
    {
      id: "factorial-form",
      title: "계승으로 나타내기",
      level: 1,
      make: (r) => {
        const n = r.int(5, 11);
        const k = r.int(2, 5);
        need(k <= n - 2 && n - k !== k);
        const correct = `$\\dfrac{${n}!}{${n - k}!}$`;
        const cands: [string, number][] = [
          [`$\\dfrac{${n}!}{${k}!}$`, fact(n) / fact(k)],
          [`$${n} \\times ${k}$`, n * k],
          [`$\\dfrac{${n}!}{${k}! \\, ${n - k}!}$`, fact(n) / fact(k) / fact(n - k)],
          [`$${n - k}!$`, fact(n - k)],
          [`$${n}!$`, fact(n)],
        ];
        return choice(r, {
          prompt: `${J(P(n, k), "과/와")} 같은 것은?`,
          correct,
          wrong: cands.filter(([, v]) => v !== perm(n, k)).map(([t]) => t),
          hints: [`$${P(n, k)} = ${falling(n, k)}$ 꼴이에요. $${n}!$에서 어느 부분을 지워야 이 식이 남을까요?`, `칸에 앉지 못한 것은 $${n} - ${k} = ${n - k}$(개)예요.`],
          explain: `$${n}!$에서 앞의 ${k}개 $${falling(n, k)}$만 남기려면 뒤쪽의 $${n - k}!$ 부분을 나누어 없애면 돼요. 그래서 $${P(n, k)} = \\dfrac{${n}!}{${n - k}!}$, 곧 $\\dfrac{n!}{(n-r)!}$ 꼴이에요.`,
        });
      },
    },
    {
      id: "adjacent",
      title: "이웃하면 묶어서",
      level: 2,
      make: (r) => {
        const m = r.int(2, 3);
        const w = r.int(2, 4);
        const [A, B] = r.bool() ? ["남학생", "여학생"] : ["여학생", "남학생"];
        const ans = fact(w + 1) * fact(m);
        return numeric({
          prompt: `${A} ${m}명과 ${B} ${w}명이 한 줄로 설 때, ${A} ${m}명이 ${m === 2 ? "" : "모두 "}이웃하여 서는 방법은 몇 가지일까요?`,
          answer: ans,
          unit: "가지",
          hints: [`이웃해야 하는 ${A} ${m}명을 끈으로 묶어 한 덩어리로 봐요.`, "묶음을 늘어놓은 다음, 묶음 안에서 자리를 바꾸는 방법의 수를 곱해요."],
          explain: `${A} ${m}명을 한 묶음으로 보면 묶음 1개와 ${B} ${w}명, 모두 ${w + 1}개를 늘어놓으니 $${factEq(w + 1)}$(가지)예요. 묶음 안에서 ${A}끼리 자리를 바꾸는 방법이 $${factEq(m)}$(가지)이니 $${fact(w + 1)} \\times ${fact(m)} = ${ans}$(가지)예요.`,
        });
      },
    },
    {
      id: "both-ends",
      title: "조건이 있는 자리부터",
      level: 2,
      make: (r) => {
        const m = r.int(2, 4);
        const w = r.int(2, 4);
        need(m + w <= 7);
        const [A, B] = r.bool() ? ["남학생", "여학생"] : ["여학생", "남학생"];
        const rest = m + w - 2;
        const ans = perm(w, 2) * fact(rest);
        return numeric({
          prompt: `${A} ${m}명과 ${B} ${w}명이 한 줄로 설 때, 양 끝에 모두 ${B}이 서는 방법은 몇 가지일까요?`,
          answer: ans,
          unit: "가지",
          hints: ["조건이 있는 자리인 양 끝부터 먼저 채워요.", `양 끝에 설 ${B} 2명을 순서 있게 정한 다음, 남은 ${rest}명을 가운데에 세워요.`],
          explain: `양 끝에 ${B} ${w}명 중 2명을 순서 있게 세우는 방법은 $${permEq(w, 2)}$(가지)예요. 가운데에 남은 ${rest}명을 세우는 방법은 $${factEq(rest)}$(가지)이니 $${perm(w, 2)} \\times ${fact(rest)} = ${ans}$(가지)예요.`,
        });
      },
    },
    {
      id: "digit-cards",
      title: "카드로 만드는 수",
      level: 2,
      make: (r) => {
        const n = r.int(5, 7);
        const k = r.int(3, 4);
        const kind = r.pick(["짝수", "홀수", "5의 배수"]);
        const last = range(1, n).filter((d) => (kind === "짝수" ? d % 2 === 0 : kind === "홀수" ? d % 2 === 1 : d === 5));
        const rest = perm(n - 1, k - 1);
        const ans = last.length * rest;
        return numeric({
          prompt: `1부터 ${n}까지의 자연수가 하나씩 적힌 카드 ${n}장 중 서로 다른 ${k}장을 뽑아 한 줄로 놓아 ${DIGITS[k]} 자리 수를 만들어요. 만들 수 있는 ${kind}는 모두 몇 개일까요?`,
          answer: ans,
          unit: "개",
          hints: [`${kind}인지는 일의 자리 숫자로 정해져요. 일의 자리부터 먼저 채워요.`, `남은 ${n - 1}장 중 ${k - 1}장을 나머지 자리에 순서 있게 놓아요.`],
          explain: `일의 자리에 올 수 있는 카드는 ${last.join(", ")}의 ${last.length}가지예요. 나머지 ${k - 1}자리에는 남은 ${n - 1}장 중 ${k - 1}장을 늘어놓으니 $${permEq(n - 1, k - 1)}$(가지)예요. ${last.length === 1 ? `그래서 모두 ${ans}개예요.` : `그래서 $${last.length} \\times ${rest} = ${ans}$(개)예요.`}`,
        });
      },
    },
    {
      id: "solve-n",
      title: "n의 값 구하기",
      level: 2,
      make: (r) => {
        if (r.bool()) {
          const n = r.int(4, 13);
          const v = n * (n - 1);
          return numeric({
            prompt: `${J(`${P("n", 2)} = ${v}`, "을/를")} 만족하는 자연수 $n$의 값을 구하세요.`,
            answer: n,
            hints: [`$${P("n", 2)} = n(n - 1)$이에요.`, `이웃한 두 자연수의 곱이 ${J(v, "이/가")} 되는 경우를 찾아요.`],
            explain: `$${P("n", 2)} = n(n - 1)$이니 $n(n - 1) = ${v}$에서 이웃한 두 자연수의 곱이 ${v}인 것을 찾아요. $${n} \\times ${n - 1} = ${v}$에서 ${J(`n = ${n}`)}.`,
          });
        }
        const k = r.int(2, 9);
        return numeric({
          prompt: `등식 $${P("n", 3)} = ${k} \\times ${P("n", 2)}$가 성립하도록 하는 자연수 $n$의 값을 구하세요.`,
          answer: k + 2,
          hints: [`$${P("n", 3)} = n(n - 1)(n - 2)$, $${P("n", 2)} = n(n - 1)$이에요.`, "양변을 똑같이 $n(n - 1)$로 나눠요."],
          explain: `$n(n - 1)(n - 2) = ${k} \\times n(n - 1)$이에요. $n \\ge 3$이라 $n(n - 1)$은 0이 아니니 양변을 나누면 $n - 2 = ${k}$, 곧 ${J(`n = ${k + 2}`)}.`,
        });
      },
    },
    {
      id: "zero-cards",
      title: "0이 낀 카드로 만드는 수",
      level: 3,
      make: (r) => {
        const n = r.int(4, 6);
        const k = r.int(3, 4);
        const kind = r.int(0, 2);
        const word = `${DIGITS[k]} 자리 수`;
        const what = [word, "홀수", "짝수"][kind];
        const odd = range(1, n).filter((d) => d % 2 === 1);
        const even = range(1, n).filter((d) => d % 2 === 0);
        const X = perm(n, k - 1);
        const Y = perm(n - 1, k - 2);
        const ans = kind === 0 ? n * X : kind === 1 ? odd.length * (n - 1) * Y : X + even.length * (n - 1) * Y;
        const explain =
          kind === 0
            ? `맨 앞자리에는 0이 올 수 없어 ${n}가지예요. 나머지 ${k - 1}자리에는 0을 포함해 남은 ${n}장 중 ${k - 1}장을 늘어놓으니 $${permEq(n, k - 1)}$(가지)예요. 그래서 $${n} \\times ${X} = ${ans}$(개)예요.`
            : kind === 1
              ? `일의 자리는 ${odd.join(", ")}의 ${odd.length}가지예요. 맨 앞자리에는 0과 일의 자리 카드를 뺀 ${n - 1}가지가 와요. 나머지 ${k - 2}자리에는 남은 ${n - 1}장 중 ${k - 2}장을 늘어놓으니 $${permEq(n - 1, k - 2)}$(가지)예요. 그래서 $${odd.length} \\times ${n - 1} \\times ${Y} = ${ans}$(개)예요.`
              : `일의 자리가 0이면 나머지 ${k - 1}자리에 남은 ${n}장 중 ${k - 1}장을 늘어놓아 $${permEq(n, k - 1)}$(가지)예요. 일의 자리가 ${even.join(", ")} 중 하나이면 맨 앞자리는 0과 그 카드를 뺀 ${n - 1}가지, 나머지 자리는 $${P(n - 1, k - 2)} = ${Y}$(가지)라서 $${even.length} \\times ${n - 1} \\times ${Y} = ${even.length * (n - 1) * Y}$(가지)예요. 더하면 $${X} + ${even.length * (n - 1) * Y} = ${ans}$(개)예요.`;
        return numeric({
          prompt: `0부터 ${n}까지의 정수가 하나씩 적힌 카드 ${n + 1}장 중 서로 다른 ${k}장을 뽑아 한 줄로 놓아 ${word}를 만들어요. 만들 수 있는 ${what}는 모두 몇 개일까요?`,
          answer: ans,
          unit: "개",
          hints: [kind === 0 ? "맨 앞자리에는 0이 올 수 없어요. 맨 앞자리부터 채워요." : "조건이 있는 자리부터 채워요. 일의 자리, 그다음 맨 앞자리(0은 안 돼요) 순서예요.", kind === 2 ? "일의 자리가 0일 때와 0이 아닌 짝수일 때는 맨 앞자리의 가짓수가 달라요. 경우를 나눠요." : "남은 자리에는 0도 올 수 있어요."],
          explain,
        });
      },
    },
    {
      id: "not-adjacent",
      title: "떨어져 서기",
      level: 3,
      make: (r) => {
        const m = r.int(2, 5);
        const w = r.int(2, 3);
        need(w <= m + 1 && m + w <= 8);
        const [A, B] = r.bool() ? ["남학생", "여학생"] : ["여학생", "남학생"];
        const ans = fact(m) * perm(m + 1, w);
        return numeric({
          prompt: `${A} ${m}명과 ${B} ${w}명이 한 줄로 설 때, ${B}끼리 이웃하지 않도록 서는 방법은 몇 가지일까요?`,
          answer: ans,
          unit: "가지",
          hints: [`이웃해도 되는 ${A}부터 먼저 한 줄로 세워요.`, `${A} ${m}명의 사이사이와 양 끝에 생기는 자리 ${m + 1}개 중 ${w}개에 ${B}을 한 명씩 세워요.`],
          explain: `먼저 ${A} ${m}명을 세우는 방법이 $${factEq(m)}$(가지)예요. ${A}의 사이사이와 양 끝에 자리가 ${m + 1}개 생기고, 그중 ${w}자리에 ${B}을 순서 있게 세우는 방법이 $${permEq(m + 1, w)}$(가지)예요. 그래서 $${fact(m)} \\times ${perm(m + 1, w)} = ${ans}$(가지)예요.`,
        });
      },
    },
  ],
};
export default set;
