import type { PracticeSet } from "@/content/types";
import { choice, frac, josa, josaOnly, need, numeric, reduce, sqrtTex } from "@/lib/practice";

/** 수식 뒤에 조사 붙이기 */
const J = (tex: string, pair: `${string}/${string}`) => josa(`$${tex}$`, pair);
/** 타원 x²/A + y²/B = 1 */
const ell = (A: number, B: number) => `\\frac{x^{2}}{${A}} + \\frac{y^{2}}{${B}} = 1`;
/** (긴 반지름, 짧은 반지름, 중심에서 초점까지) */
const TRIPLES: [number, number, number][] = [
  [5, 3, 4], [5, 4, 3], [10, 6, 8], [10, 8, 6], [13, 5, 12], [13, 12, 5], [17, 8, 15], [17, 15, 8], [15, 9, 12], [15, 12, 9], [20, 12, 16], [20, 16, 12],
];
const onX = (c: string) => `(\\pm ${c},\\ 0)`;
const onY = (c: string) => `(0,\\ \\pm ${c})`;

const set: PracticeSet = {
  conceptId: "h3-ellipse",
  templates: [
    {
      id: "other-string",
      title: "다른 쪽 줄의 길이",
      level: 1,
      make: (r) => {
        const S = r.pick([8, 10, 12, 14, 16, 18, 20]);
        const s = r.int(2, S - 2);
        need(2 * s !== S);
        return numeric({
          prompt: `두 초점 F, F′에서의 거리의 합이 ${S}인 타원 위의 점 P에 대하여 ${J(`\\overline{PF} = ${s}`, "이에요/예요")}. $\\overline{PF'}$의 값을 구하세요.`,
          answer: S - s,
          hints: ["타원 위의 점은 두 초점까지의 거리의 합이 늘 같아요.", `$\\overline{PF} + \\overline{PF'} = ${S}$${josaOnly(S, "이에요/예요")}.`],
          explain: `$\\overline{PF} + \\overline{PF'} = ${S}$이니 ${J(`\\overline{PF'} = ${S} - ${s} = ${S - s}`, "이에요/예요")}. 한쪽 줄이 길어지면 다른 쪽 줄이 그만큼 짧아져요.`,
        });
      },
    },
    {
      id: "focus-gap",
      title: "두 초점 사이의 거리",
      level: 1,
      make: (r) => {
        const [a, b, c] = r.pick(TRIPLES.slice(0, 8));
        const wide = r.bool();
        const [A, B] = wide ? [a * a, b * b] : [b * b, a * a];
        return numeric({
          prompt: `타원 $${ell(A, B)}$의 두 초점 사이의 거리를 구하세요.`,
          answer: 2 * c,
          hints: ["$c^{2}$ = (큰 분모) − (작은 분모)예요. $c$는 중심에서 초점까지의 거리예요.", "두 초점은 중심의 양쪽에 $c$만큼씩 떨어져 있어요."],
          explain: `$c^{2} = ${a * a} - ${b * b} = ${c * c}$이니 ${J(`c = ${c}`, "이에요/예요")}. 초점은 $${wide ? onX(`${c}`) : onY(`${c}`)}$이고, 두 초점 사이의 거리는 ${J(`2c = ${2 * c}`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "axis-length",
      title: "장축과 단축의 길이",
      level: 1,
      make: (r) => {
        const a = r.int(2, 9);
        const b = r.int(2, 9);
        need(a !== b);
        const askLong = r.bool();
        const [hi, lo] = [Math.max(a, b), Math.min(a, b)];
        const ans = 2 * (askLong ? hi : lo);
        return numeric({
          prompt: `타원 $${ell(a * a, b * b)}$의 ${askLong ? "장축" : "단축"}의 길이를 구하세요.`,
          answer: ans,
          hints: [`분모 ${a * a}${josaOnly(a * a, "과/와")} ${b * b}의 양의 제곱근이 가로, 세로 반지름이에요.`, `${askLong ? "장축은 긴 쪽 지름" : "단축은 짧은 쪽 지름"}이에요. 반지름의 2배예요.`],
          explain: `가로 반지름은 ${a}, 세로 반지름은 ${b}${josaOnly(b, "이에요/예요")}. ${a > b ? "가로" : "세로"}가 더 길어서 장축의 길이는 $2 \\times ${hi} = ${2 * hi}$, 단축의 길이는 ${J(`2 \\times ${lo} = ${2 * lo}`, "이에요/예요")}. 답은 ${josa(ans, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "focus-position",
      title: "초점의 좌표",
      level: 2,
      make: (r) => {
        const A = r.int(2, 20);
        const B = r.int(2, 20);
        need(A !== B);
        const wide = A > B;
        const c = sqrtTex(Math.abs(A - B));
        const s = sqrtTex(A + B);
        const v = sqrtTex(Math.max(A, B));
        const [me, you] = wide ? [onX, onY] : [onY, onX];
        return choice(r, {
          prompt: `타원 $${ell(A, B)}$의 초점의 좌표는 무엇일까요?`,
          correct: `$${me(c)}$`,
          wrong: [`$${you(c)}$`, `$${me(s)}$`, `$${you(s)}$`, `$${me(v)}$`],
          hints: ["분모가 큰 쪽 축 위에 초점이 있어요.", "$c^{2}$ = (큰 분모) − (작은 분모)예요."],
          explain: `${wide ? "$x^{2}$" : "$y^{2}$"}의 분모가 더 커서 ${wide ? "가로" : "세로"}로 긴 타원이고, 초점은 $${wide ? "x" : "y"}$축 위에 있어요. $c^{2} = ${Math.max(A, B)} - ${Math.min(A, B)} = ${Math.abs(A - B)}$이니 초점은 ${J(me(c), "이에요/예요")}.`,
        });
      },
    },
    {
      id: "squash-ratio",
      title: "원을 눌러 만든 타원",
      level: 2,
      make: (r) => {
        const a = r.int(2, 9);
        const b = r.int(2, 9);
        need(a !== b);
        const [n, d] = reduce(b, a);
        return numeric({
          prompt: `원 $x^{2} + y^{2} = ${a * a}$ 위의 점마다 높이($y$좌표)만 몇 배 하면 타원 $${ell(a * a, b * b)}$${josaOnly(1, "이/가")} 될까요? (정수가 아니면 분수로 답하세요.)`,
          answer: b / a,
          hints: ["가로 폭은 그대로예요. 세로 반지름이 얼마에서 얼마로 바뀌는지 봐요.", `원의 반지름은 ${a}, 타원의 세로 반지름은 ${josa(b, "이에요/예요")}.`],
          explain: `세로 반지름이 ${a}에서 ${josa(b, "으로/로")} 바뀌었으니 $\\frac{${b}}{${a}}${d === 1 || n !== b ? ` = ${frac(b, a)}` : ""}$배예요. ${b < a ? "높이를 줄여 납작하게 만든" : "높이를 늘여 세로로 길게 만든"} 모양이에요.`,
        });
      },
    },
    {
      id: "find-denominator",
      title: "초점과 축의 길이로 식 찾기",
      level: 2,
      make: (r) => {
        const c = r.int(1, 6);
        const k = r.int(2, 7);
        const kind = r.pick(["xShort", "yShort", "xLong", "yLong"] as const);
        const general = "\\frac{x^{2}}{a^{2}} + \\frac{y^{2}}{b^{2}} = 1";
        const isX = kind === "xShort" || kind === "xLong";
        const isShort = kind === "xShort" || kind === "yShort";
        need(isShort || k > c);
        // 초점이 x축 위면 긴 반지름이 a, y축 위면 긴 반지름이 b
        const [longV, shortV] = isX ? ["a", "b"] : ["b", "a"];
        const ask = isShort ? longV : shortV;
        const ans = isShort ? k * k + c * c : k * k - c * c;
        return numeric({
          prompt: `타원 $${general}$의 초점이 $${isX ? onX(`${c}`) : onY(`${c}`)}$이고 ${isShort ? "단축" : "장축"}의 길이가 ${josa(2 * k, "이에요/예요")}. $${ask}^{2}$의 값을 구하세요.`,
          answer: ans,
          hints: [`초점이 $${isX ? "x" : "y"}$축 위에 있으니 ${isX ? "가로" : "세로"}로 긴 타원이에요. 긴 반지름은 $${longV}$예요.`, `(긴 반지름)$^{2}$ = (짧은 반지름)$^{2}$ + $c^{2}$이에요.`],
          explain: `${isShort ? "단축" : "장축"}의 길이 $2${isShort ? shortV : longV} = ${2 * k}$에서 $${isShort ? shortV : longV} = ${k}$이고 ${J(`c = ${c}`, "이에요/예요")}. $${longV}^{2} = ${shortV}^{2} + c^{2}$이니 ${J(`${ask}^{2} = ${k * k} ${isShort ? "+" : "-"} ${c * c} = ${ans}`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "triangle-perimeter",
      title: "초점 삼각형의 둘레",
      level: 2,
      make: (r) => {
        const [a, b, c] = r.pick(TRIPLES);
        const wide = r.bool();
        const [A, B] = wide ? [a * a, b * b] : [b * b, a * a];
        return numeric({
          prompt: `타원 $${ell(A, B)}$의 두 초점 F, F′과 타원 위의 점 P를 꼭짓점으로 하는 삼각형 $PFF'$의 둘레의 길이를 구하세요. (단, P는 장축 위에 있지 않아요.)`,
          answer: 2 * a + 2 * c,
          hints: ["$\\overline{PF} + \\overline{PF'}$은 P가 어디에 있든 장축의 길이와 같아요.", "남은 한 변 $\\overline{FF'}$은 두 초점 사이의 거리 $2c$예요."],
          explain: `긴 반지름이 ${a}이니 $\\overline{PF} + \\overline{PF'} = ${2 * a}$${josaOnly(2 * a, "이에요/예요")}. $c^{2} = ${a * a} - ${b * b} = ${c * c}$에서 $c = ${c}$이니 $\\overline{FF'} = ${2 * c}$${josaOnly(2 * c, "이에요/예요")}. 둘레는 ${J(`${2 * a} + ${2 * c} = ${2 * a + 2 * c}`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "right-angle-product",
      title: "직각으로 벌린 두 줄",
      level: 3,
      make: (r) => {
        const B = r.int(2, 12);
        const c = r.int(2, 6);
        need(c * c >= B);
        const A = B + c * c;
        const wide = r.bool(0.7);
        return numeric({
          prompt: `타원 $${wide ? ell(A, B) : ell(B, A)}$의 두 초점 F, F′과 타원 위의 점 P에 대하여 $\\angle FPF' = 90^\\circ$예요. $\\overline{PF} \\times \\overline{PF'}$의 값을 구하세요.`,
          answer: 2 * B,
          hints: [`$\\overline{PF} = s$, $\\overline{PF'} = t$라 하면 $s + t$는 장축의 길이 $2a$와 같아요. 이 타원에서 ${J(`a^{2} = ${A}`, "이에요/예요")}.`, `직각삼각형이니 $s^{2} + t^{2} = \\overline{FF'}^{2}$이에요. $(s + t)^{2} = s^{2} + t^{2} + 2st$를 써요.`],
          explain: `$(s + t)^{2} = (2a)^{2} = 4 \\times ${A} = ${4 * A}$이고, $c^{2} = ${A} - ${B} = ${c * c}$이니 $s^{2} + t^{2} = (2c)^{2} = ${4 * c * c}$${josaOnly(4 * c * c, "이에요/예요")}. $2st = ${4 * A} - ${4 * c * c} = ${4 * B}$에서 ${J(`st = ${2 * B}`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "focal-chord-perimeter",
      title: "초점을 지나는 현이 만드는 삼각형",
      level: 3,
      make: (r) => {
        const a = r.int(3, 9);
        const B = r.int(2, a * a - 1);
        const wide = r.bool(0.7);
        return numeric({
          prompt: `타원 $${wide ? ell(a * a, B) : ell(B, a * a)}$의 한 초점 F′을 지나고 장축과 겹치지 않는 직선이 타원과 두 점 A, B에서 만나요. 다른 초점을 F라 할 때, 삼각형 $ABF$의 둘레의 길이를 구하세요.`,
          answer: 4 * a,
          hints: ["변 AB는 F′을 지나니 $\\overline{AB} = \\overline{AF'} + \\overline{BF'}$이에요.", "둘레를 $(\\overline{AF} + \\overline{AF'}) + (\\overline{BF} + \\overline{BF'})$으로 묶어요."],
          explain: `둘레는 $\\overline{AF} + \\overline{BF} + \\overline{AB} = (\\overline{AF} + \\overline{AF'}) + (\\overline{BF} + \\overline{BF'})$이에요. A도 B도 타원 위의 점이라 괄호는 각각 장축의 길이 $2 \\times ${a} = ${2 * a}$${josaOnly(2 * a, "이에요/예요")}. 그래서 둘레는 ${J(`${2 * a} + ${2 * a} = ${4 * a}`, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
