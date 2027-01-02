import type { PracticeSet } from "@/content/types";
import { choice, frac, gcd, josa, josaOnly, lcm, need, numeric, paren, reduce, sum, type Rng } from "@/lib/practice";

/** 부호와 괄호를 함께 쓴 수: (+3), (-5) */
const sp = (n: number) => `(${n > 0 ? "+" : ""}${n})`;
const signName = (n: number) => (n > 0 ? "+" : "−");
/** 0이 아닌 정수 둘. 둘 다 양수인 쉬운 경우는 뺀다 */
function two(r: Rng, hi: number): [number, number] {
  const a = r.nonzero(-hi, hi);
  const b = r.nonzero(-hi, hi);
  need(a < 0 || b < 0);
  return [a, b];
}
/** 분수 하나: 부호 s, 기약, 분모 d */
function pickFrac(r: Rng, d: number): [number, number] {
  const n = r.int(1, 2 * d - 1);
  need(gcd(n, d) === 1);
  return [(r.bool() ? 1 : -1) * n, d];
}
const fracParen = (n: number, d: number) => `\\left(${n > 0 ? "+" : "-"}\\frac{${Math.abs(n)}}{${d}}\\right)`;

const set: PracticeSet = {
  conceptId: "m1-integer-add-sub",
  templates: [
    {
      id: "add-two",
      title: "두 수의 덧셈",
      level: 1,
      make: (r) => {
        const [a, b] = two(r, 15);
        need(a + b !== 0);
        const ans = a + b;
        const [x, y] = [Math.abs(a), Math.abs(b)];
        const same = a * b > 0;
        const big = x > y ? a : b;
        return numeric({
          prompt: `${josa(`$${sp(a)} + ${sp(b)}$`, "을/를")} 계산해 보세요.`,
          answer: ans,
          hints: same ? ["두 수의 부호가 같아요.", "절댓값을 더하고 공통인 부호를 붙여요."] : ["두 수의 부호가 달라요.", "절댓값의 차를 구하고, 절댓값이 큰 수의 부호를 붙여요."],
          explain: same
            ? `부호가 같으니 절댓값의 합 $${x} + ${y} = ${x + y}$에 공통인 부호 ${signName(a)}를 붙여요. 답은 ${josa(`$${ans}$`, "이에요/예요")}.`
            : `부호가 다르니 절댓값의 차 $${Math.max(x, y)} - ${Math.min(x, y)} = ${Math.abs(x - y)}$에 절댓값이 큰 수 $${big}$의 부호 ${signName(big)}를 붙여요. 답은 ${josa(`$${ans}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "sub-two",
      title: "두 수의 뺄셈",
      level: 1,
      make: (r) => {
        const a = r.nonzero(-15, 15);
        const b = r.nonzero(-15, 15);
        const ans = a - b;
        need(ans !== 0 && !(a > 0 && b > 0 && a > b));
        return numeric({
          prompt: `${josa(`$${sp(a)} - ${sp(b)}$`, "을/를")} 계산해 보세요.`,
          answer: ans,
          hints: ["뺄셈은 빼는 수의 부호를 바꾸어 덧셈으로 고쳐요.", `${josa(`$${sp(b)}$`, "을/를")} 빼는 것은 ${josa(`$${sp(-b)}$`, "을/를")} 더하는 것과 같아요.`],
          explain: `빼는 수의 부호를 바꾸어 더해요. ${josa(`$${sp(a)} - ${sp(b)} = ${sp(a)} + ${sp(-b)} = ${ans}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "up-and-down",
      title: "오르고 내리는 양",
      level: 1,
      make: (r) => {
        const kind = r.int(0, 2);
        let start: number;
        let up: number;
        let down: number;
        let prompt: string;
        let unit: string;
        if (kind === 0) {
          [start, up, down] = [r.int(-12, 6), r.int(2, 12), r.int(3, 15)];
          need(start !== 0);
          prompt = `어느 날 아침 기온이 $${start}$ ℃였어요. 낮에는 아침보다 ${up} ℃ 올랐고, 밤에는 낮보다 ${down} ℃ 내려갔어요. 밤의 기온은 몇 ℃일까요?`;
          unit = "℃";
        } else if (kind === 1) {
          [start, up, down] = [r.int(-15, -1), r.int(2, 15), r.int(3, 20)];
          prompt = `게임에서 지금 점수가 $${start}$점이에요. 다음 판에서 ${up}점을 얻고, 그다음 판에서 ${down}점을 잃었어요. 점수는 몇 점이 되었을까요?`;
          unit = "점";
        } else {
          [start, up, down] = [-r.int(6, 30) * 10, r.int(1, 12) * 10, r.int(2, 15) * 10];
          need(start + up < 0);
          prompt = `해수면의 높이를 0 m라 할 때, 잠수함이 $${start}$ m 높이에 있어요. 잠수함이 ${up} m 올라갔다가 다시 ${down} m 내려갔어요. 지금 잠수함의 높이는 몇 m일까요?`;
          unit = "m";
        }
        const ans = start + up - down;
        need(ans !== 0 && up !== down);
        return numeric({
          prompt,
          answer: ans,
          unit,
          hints: ["오르는 것은 더하기, 내리는 것은 빼기예요.", `$${start} + ${up}$을 먼저 계산해요.`.replace(`${up}$을`, josa(`${up}$`, "을/를"))],
          explain: `올라간 만큼 더하고 내려간 만큼 빼요. $${start} + ${up} - ${down}$에서 ${josa(`$${start} + ${up} = ${start + up}$`, "이고/고")}, ${josa(`$${start + up} - ${down} = ${ans}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "to-addition",
      title: "뺄셈을 덧셈으로 고치기",
      level: 2,
      make: (r) => {
        const a = r.nonzero(-15, 15);
        const b = r.nonzero(-15, 15);
        need(Math.abs(a) !== Math.abs(b) && (a < 0 || b < 0));
        return choice(r, {
          prompt: `${josa(`$${sp(a)} - ${sp(b)}$`, "을/를")} 덧셈으로 바르게 고친 것은 어느 것일까요?`,
          correct: `$${sp(a)} + ${sp(-b)}$`,
          wrong: [`$${sp(a)} + ${sp(b)}$`, `$${sp(-a)} + ${sp(-b)}$`, `$${sp(-a)} + ${sp(b)}$`],
          hints: ["어떤 수를 빼는 것은 그 수의 부호를 바꾼 수를 더하는 것과 같아요.", "부호를 바꾸는 것은 빼는 수(뒤의 수)뿐이에요."],
          explain: `빼는 수 $${sp(b)}$의 부호만 바꾸어 ${josa(`$${sp(-b)}$`, "을/를")} 더해요. 앞의 수 $${sp(a)}$${josaOnly(Math.abs(a), "은/는")} 그대로 둬요. 계산하면 ${josa(`$${sp(a)} + ${sp(-b)} = ${a - b}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "mixed-four",
      title: "덧셈과 뺄셈이 섞인 계산",
      level: 2,
      make: (r) => {
        const first = r.nonzero(-9, 9);
        const vals = [first];
        let tex = `${first}`;
        const special = r.int(1, 4); // 괄호가 붙는 항의 자리(4면 없음)
        for (let i = 1; i <= 3; i++) {
          const n = r.int(1, 9);
          const plus = r.bool();
          if (i === special) {
            tex += ` ${plus ? "+" : "-"} (-${n})`;
            vals.push(plus ? -n : n);
          } else {
            tex += ` ${plus ? "+" : "-"} ${n}`;
            vals.push(plus ? n : -n);
          }
        }
        const pos = vals.filter((v) => v > 0);
        const neg = vals.filter((v) => v < 0);
        const ans = sum(vals);
        need(pos.length >= 1 && neg.length >= 1 && ans !== 0 && sum(pos) !== -sum(neg));
        return numeric({
          prompt: `${josa(`$${tex}$`, "을/를")} 계산해 보세요.`,
          answer: ans,
          hints: ["수마다 바로 앞의 부호를 데리고 있다고 보고, 모두 덧셈으로 고쳐요.", "양수끼리, 음수끼리 모아서 더해요."],
          explain: `모두 덧셈으로 고치면 ${josa(`$${vals.map(sp).join(" + ")}$`, "이에요/예요")}. 양수끼리, 음수끼리 모으면 ${josa(`$${sp(sum(pos))} + ${sp(sum(neg))} = ${ans}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "find-blank",
      title: "□에 알맞은 수",
      level: 2,
      make: (r) => {
        const kind = r.int(0, 3);
        const k = r.nonzero(-12, 12); // 식에 보이는 수
        const x = r.nonzero(-12, 12); // □
        const c = kind === 0 || kind === 1 ? x + k : kind === 2 ? x - k : k - x;
        need(c !== 0 && Math.abs(x) !== Math.abs(k));
        const sq = "\\square";
        const shape = (b: string) => (kind === 0 ? `${b} + ${sp(k)}` : kind === 1 ? `${sp(k)} + ${b}` : kind === 2 ? `${b} - ${sp(k)}` : `${sp(k)} - ${b}`);
        const how =
          kind <= 1
            ? `${josa(`$${sp(k)}$`, "을/를")} 더해서 ${josa(`$${c}$`, "이/가")} 되었으니, □는 $${c}$에서 ${josa(`$${sp(k)}$`, "을/를")} 뺀 수예요. ${josa(`$${sp(c)} - ${sp(k)} = ${sp(c)} + ${sp(-k)} = ${x}$`, "이에요/예요")}.`
            : kind === 2
              ? `${josa(`$${sp(k)}$`, "을/를")} 빼서 ${josa(`$${c}$`, "이/가")} 되었으니, □는 $${c}$에 ${josa(`$${sp(k)}$`, "을/를")} 더한 수예요. ${josa(`$${sp(c)} + ${sp(k)} = ${x}$`, "이에요/예요")}.`
              : `$${sp(k)}$에서 □를 빼서 ${josa(`$${c}$`, "이/가")} 되었으니, □는 $${sp(k)}$에서 ${josa(`$${c}$`, "을/를")} 뺀 수예요. ${josa(`$${sp(k)} - ${sp(c)} = ${sp(k)} + ${sp(-c)} = ${x}$`, "이에요/예요")}.`;
        return numeric({
          prompt: `$${shape(sq)} = ${c}$에서 □에 알맞은 수를 구하세요.`,
          answer: x,
          hints: ["계산을 거꾸로 되돌려요. 더한 것은 빼고, 뺀 것은 더해요.", "구한 수를 □에 넣어 식이 맞는지 확인해요."],
          explain: `${how} 확인: $${shape(sp(x))} = ${c}$`,
        });
      },
    },
    {
      id: "rational-add-sub",
      title: "유리수의 덧셈과 뺄셈",
      level: 2,
      make: (r) => {
        const [d1, d2] = r.sample([2, 3, 4, 5, 6, 8], 2);
        const [n1] = pickFrac(r, d1);
        const [n2] = pickFrac(r, d2);
        const minus = r.bool();
        const l = lcm(d1, d2);
        need(l <= 24 && (n1 < 0 || n2 < 0));
        const m1 = (n1 * l) / d1;
        const m2 = ((minus ? -n2 : n2) * l) / d2;
        const total = m1 + m2;
        need(total !== 0 && total % l !== 0);
        const [rn, rd] = reduce(total, l);
        const raw = `${total < 0 ? "-" : ""}\\frac{${Math.abs(total)}}{${l}}`;
        return numeric({
          prompt: `다음을 계산해 기약분수로 답하세요.\n\n$$${fracParen(n1, d1)} ${minus ? "-" : "+"} ${fracParen(n2, d2)}$$`,
          answer: total / l,
          hints: [minus ? "먼저 빼는 수의 부호를 바꾸어 덧셈으로 고쳐요." : "분모가 다르니 먼저 통분해요.", `분모를 ${josa(l, "으로/로")} 통분한 뒤 분자끼리 부호 규칙대로 더해요.`],
          explain: `${minus ? `빼는 수의 부호를 바꾸어 $${fracParen(n1, d1)} + ${fracParen(-n2, d2)}$로 고쳐요. ` : ""}분모를 ${josa(l, "으로/로")} 통분하면 $\\frac{${paren(m1)} + ${paren(m2)}}{${l}} = ${raw}$${rd !== l ? `, 약분하면 $${frac(rn, rd)}$` : ""}${josaOnly(Math.abs(rn), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "wrong-calculation",
      title: "잘못 계산한 수 바로잡기",
      level: 3,
      make: (r) => {
        const b = r.nonzero(-9, 9);
        const c = r.int(-12, 12);
        const addedByMistake = r.bool();
        const x = addedByMistake ? c - b : c + b;
        const right = addedByMistake ? x - b : x + b;
        need(x !== 0 && right !== 0 && c !== 0 && (b < 0 || c < 0 || x < 0));
        return numeric({
          prompt: addedByMistake
            ? `어떤 수에서 ${josa(`$${b}$`, "을/를")} 빼야 할 것을 잘못하여 더했더니 ${josa(`$${c}$`, "이/가")} 되었어요. 바르게 계산한 값은 얼마일까요?`
            : `어떤 수에 ${josa(`$${b}$`, "을/를")} 더해야 할 것을 잘못하여 뺐더니 ${josa(`$${c}$`, "이/가")} 되었어요. 바르게 계산한 값은 얼마일까요?`,
          answer: right,
          hints: ["먼저 잘못 계산한 식을 거꾸로 되돌려 어떤 수를 구해요.", "구한 어떤 수로 처음에 하려던 계산을 해요."],
          explain: addedByMistake
            ? `어떤 수에 ${josa(`$${b}$`, "을/를")} 더해 ${josa(`$${c}$`, "이/가")} 되었으니 어떤 수는 ${josa(`$${sp(c)} - ${sp(b)} = ${x}$`, "이에요/예요")}. 바르게 계산하면 ${josa(`$${sp(x)} - ${sp(b)} = ${sp(x)} + ${sp(-b)} = ${right}$`, "이에요/예요")}.`
            : `어떤 수에서 ${josa(`$${b}$`, "을/를")} 빼서 ${josa(`$${c}$`, "이/가")} 되었으니 어떤 수는 ${josa(`$${sp(c)} + ${sp(b)} = ${x}$`, "이에요/예요")}. 바르게 계산하면 ${josa(`$${sp(x)} + ${sp(b)} = ${right}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "bigger-smaller",
      title: "~만큼 큰 수, 작은 수",
      level: 3,
      make: (r) => {
        const p = r.nonzero(-9, 9);
        const k = r.nonzero(-7, 7);
        const q = r.nonzero(-9, 9);
        const m = r.nonzero(-7, 7);
        const A = p + k;
        const B = q - m;
        const minus = r.bool();
        const ans = minus ? A - B : A + B;
        need((k < 0 || m < 0) && A !== 0 && B !== 0 && ans !== 0 && A !== B);
        return numeric({
          prompt: `$${p}$보다 $${k}$만큼 큰 수를 $A$, $${q}$보다 $${m}$만큼 작은 수를 $B$라고 해요. $A ${minus ? "-" : "+"} B$의 값을 구하세요.`,
          answer: ans,
          hints: ["‘~만큼 큰 수’는 더하고, ‘~만큼 작은 수’는 빼요. 음수만큼이어도 똑같이 해요.", `$A = ${sp(p)} + ${sp(k)}$, $B = ${sp(q)} - ${sp(m)}$를 먼저 계산해요.`.replace(`${sp(m)}$를`, josa(`${sp(m)}$`, "을/를"))],
          explain: `$A = ${sp(p)} + ${sp(k)} = ${A}$, $B = ${sp(q)} - ${sp(m)} = ${sp(q)} + ${sp(-m)} = ${B}$${josaOnly(Math.abs(B), "이에요/예요")}. 그래서 ${josa(`$A ${minus ? "-" : "+"} B = ${sp(A)} ${minus ? "-" : "+"} ${sp(B)} = ${ans}$`, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
