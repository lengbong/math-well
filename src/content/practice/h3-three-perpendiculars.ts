import type { PracticeSet } from "@/content/types";
import { choice, josa, need, num, numeric, sqrtTex, type Rng } from "@/lib/practice";

/** 피타고라스 수 (a, b, c): a² + b² = c² */
const TRI: [number, number, number][] = [
  [3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [9, 12, 15], [7, 24, 25], [12, 16, 20], [15, 20, 25], [10, 24, 26], [20, 21, 29],
];
/** a² + b² + c² = d² */
const QUAD: [number, number, number, number][] = [
  [1, 2, 2, 3], [2, 3, 6, 7], [1, 4, 8, 9], [4, 4, 7, 9], [2, 6, 9, 11], [6, 6, 7, 11], [3, 4, 12, 13], [2, 4, 4, 6], [2, 10, 11, 15], [2, 5, 14, 15], [4, 6, 12, 14], [3, 6, 6, 9], [8, 9, 12, 17],
];
/** 두 직각변의 순서를 섞은 피타고라스 수 */
function tri(r: Rng): [number, number, number] {
  const [a, b, c] = r.pick(TRI);
  return r.bool() ? [a, b, c] : [b, a, c];
}

const set: PracticeSet = {
  conceptId: "h3-three-perpendiculars",
  templates: [
    {
      id: "distance-to-line",
      title: "점과 직선 사이의 거리",
      level: 1,
      make: (r) => {
        const [a, b, c] = tri(r);
        return numeric({
          prompt: `평면 $\\alpha$ 밖의 점 P에서 $\\alpha$에 내린 수선의 발이 O이고 ${josa(`$PO = ${a}$`, "이에요/예요")}. O에서 $\\alpha$ 위의 직선 $l$에 내린 수선의 발이 H이고 $OH = ${b}$일 때, 점 P와 직선 $l$ 사이의 거리는 얼마일까요?`,
          answer: c,
          hints: ["삼수선 정리로 $PH \\perp l$이에요. 그러니 구하는 거리는 PH예요.", `삼각형 POH는 O에서 직각이에요. $PH^2 = ${a}^2 + ${b}^2$이에요.`],
          explain: `$PO \\perp \\alpha$, $OH \\perp l$이므로 삼수선 정리로 $PH \\perp l$이에요. 거리는 ${josa(`$PH = \\sqrt{${a * a} + ${b * b}} = \\sqrt{${c * c}} = ${c}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "right-angle-at-foot",
      title: "수선의 발에서 생기는 직각",
      level: 1,
      make: (r) => {
        const a = r.int(2, 9);
        const b = r.int(2, 9);
        const s = a * a + b * b;
        need(a !== b && Math.sqrt(s) % 1 !== 0);
        return choice(r, {
          prompt: `평면 $\\alpha$ 밖의 점 P에서 $\\alpha$에 내린 수선의 발이 O이고 ${josa(`$PO = ${a}$`, "이에요/예요")}. $\\alpha$ 위의 점 A에 대하여 $OA = ${b}$일 때, 선분 PA의 길이는 무엇일까요?`,
          correct: `$${sqrtTex(s)}$`,
          wrong: [`$${a + b}$`, `$${sqrtTex(Math.abs(a * a - b * b))}$`, `$${sqrtTex(a + b)}$`, `$${sqrtTex(2 * a * b)}$`, `$${Math.max(a, b)}$`],
          hints: ["PO는 평면 $\\alpha$에 수직이라 $\\alpha$ 위의 모든 직선과 수직이에요.", "삼각형 POA는 O에서 직각이에요. $PA^2 = PO^2 + OA^2$이에요."],
          explain: `$PO \\perp \\alpha$이므로 $\\angle POA = 90^\\circ$예요. 그래서 ${josa(`$PA = \\sqrt{${a}^2 + ${b}^2} = ${sqrtTex(s)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "three-forms",
      title: "삼수선 정리의 세 가지 꼴",
      level: 1,
      make: (r) => {
        const [P, O, H] = r.pick([
          ["P", "O", "H"], ["A", "B", "C"], ["Q", "R", "S"], ["D", "E", "F"], ["P", "A", "B"], ["A", "O", "H"],
        ]);
        const form = r.int(1, 3);
        const po = `$${P}${O} \\perp \\alpha$`;
        const oh = `$${O}${H} \\perp l$`;
        const ph = `$${P}${H} \\perp l$`;
        const given = form === 1 ? `${po}, ${oh}` : form === 2 ? `${po}, ${ph}` : `${ph}, ${oh}, $${P}${O} \\perp ${O}${H}$`;
        const correct = form === 1 ? ph : form === 2 ? oh : po;
        const why =
          form === 1
            ? `직선 $l$은 ${P}${O}, ${O}${H}와 모두 수직이라 평면 ${P}${O}${H}에 수직이고, 그 평면 위의 ${P}${H}와도 수직이에요.`
            : form === 2
              ? `직선 $l$은 ${P}${O}, ${P}${H}와 모두 수직이라 평면 ${P}${O}${H}에 수직이고, 그 평면 위의 ${O}${H}와도 수직이에요.`
              : `직선 $l$은 ${P}${H}, ${O}${H}와 모두 수직이라 평면 ${P}${O}${H}에 수직이에요. 그래서 ${P}${O}는 $l$과 수직이고, ${O}${H}와도 수직이니 평면 $\\alpha$에 수직이에요.`;
        return choice(r, {
          prompt: `평면 $\\alpha$ 위에 직선 $l$과 $l$ 위에 있지 않은 점 ${O}, $l$ 위의 점 ${H}, 그리고 $\\alpha$ 밖의 점 ${P}에 대하여 ${given}일 때, 항상 성립하는 것은 무엇일까요?`,
          correct,
          wrong: [`$${P}${H} \\perp \\alpha$`, `$${P}${O} \\perp ${P}${H}$`, `$${P}${O} = ${O}${H}$`, `$${P}${H} = ${O}${H}$`].filter((w) => w !== correct),
          hints: ["삼수선 정리의 세 꼴 가운데 조건이 같은 것을 찾아요.", `세 수선은 ${P}${O}(평면에 수직), ${O}${H}, ${P}${H}(둘 다 $l$에 수직)예요. 둘을 알면 나머지 하나가 나와요.`],
          explain: `삼수선 정리의 ${"①②③"[form - 1]} 꼴이에요. ${why} 길이가 같은지는 조건만으로 알 수 없어요.`,
        });
      },
    },
    {
      id: "converse-distance",
      title: "수선의 발과 직선 사이의 거리",
      level: 2,
      make: (r) => {
        const [a, b, c] = tri(r);
        return numeric({
          prompt: `평면 $\\alpha$ 밖의 점 P에서 $\\alpha$에 내린 수선의 발이 O이고 ${josa(`$PO = ${a}$`, "이에요/예요")}. $\\alpha$ 위의 직선 $l$ 위의 점 H에 대하여 $PH \\perp l$이고 $PH = ${c}$일 때, 점 O와 직선 $l$ 사이의 거리는 얼마일까요?`,
          answer: b,
          hints: ["$PO \\perp \\alpha$, $PH \\perp l$이면 삼수선 정리로 $OH \\perp l$이에요.", `삼각형 POH는 O에서 직각이에요. $OH^2 = ${c}^2 - ${a}^2$이에요.`],
          explain: `삼수선 정리로 $OH \\perp l$이니 O와 $l$ 사이의 거리는 OH예요. ${josa(`$OH = \\sqrt{${c * c} - ${a * a}} = \\sqrt{${b * b}} = ${b}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "triangle-area",
      title: "비스듬한 삼각형의 넓이",
      level: 2,
      make: (r) => {
        const [a, b, c] = tri(r);
        const d = r.int(2, 12);
        need((d * c) % 2 === 0 && d !== a && d !== b);
        return numeric({
          prompt: `평면 $\\alpha$ 위의 삼각형 ABC에서 $BC = ${d}$이고, 점 A에서 직선 BC에 내린 수선의 발을 H라 하면 ${josa(`$AH = ${b}$`, "이에요/예요")}. $\\alpha$ 밖의 점 P에 대하여 $PA \\perp \\alpha$, $PA = ${a}$일 때, 삼각형 PBC의 넓이는 얼마일까요?`,
          answer: (d * c) / 2,
          hints: ["BC를 밑변으로 보면 높이는 P에서 직선 BC까지의 거리예요.", "$PA \\perp \\alpha$, $AH \\perp BC$이므로 삼수선 정리로 $PH \\perp BC$예요."],
          explain: `삼수선 정리로 $PH \\perp BC$이고 ${josa(`$PH = \\sqrt{${a}^2 + ${b}^2} = ${c}$`, "이에요/예요")}. 넓이는 ${josa(`$\\frac{1}{2} \\times ${d} \\times ${c} = ${(d * c) / 2}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "cube-vertex-diagonal",
      title: "정육면체 속 거리",
      level: 2,
      make: (r) => {
        const a = 2 * r.int(1, 7);
        const h = a / 2;
        const [V, diag, F] = r.pick([
          ["E", "BD", "A"], ["G", "BD", "C"], ["F", "AC", "B"], ["H", "AC", "D"],
        ]);
        return choice(r, {
          prompt: `한 모서리의 길이가 ${a}인 정육면체 ABCD-EFGH에서 아랫면은 ABCD이고 모서리 AE, BF, CG, DH는 아랫면에 수직이에요. 꼭짓점 ${V}와 아랫면의 대각선 ${diag} 사이의 거리는 무엇일까요?`,
          correct: `$${sqrtTex(6 * h * h)}$`,
          wrong: [`$${sqrtTex(2 * a * a)}$`, `$${sqrtTex(5 * h * h)}$`, `$${num(3 * h)}$`, `$${sqrtTex(3 * a * a)}$`, `$${a}$`],
          hints: [`${V}에서 아랫면에 내린 수선의 발은 ${F}예요.`, `${F}에서 ${diag}에 내린 수선의 발은 정사각형 ABCD의 중심 M이에요. 삼수선 정리로 $${V}M \\perp ${diag}$예요.`],
          explain: `$${V}${F} \\perp$ (아랫면), $${F}M \\perp ${diag}$(M은 정사각형 ABCD의 중심)이므로 삼수선 정리로 $${V}M \\perp ${diag}$예요. $${F}M = ${sqrtTex(2 * h * h)}$이므로 ${josa(`$${V}M = \\sqrt{${a * a} + ${2 * h * h}} = ${sqrtTex(6 * h * h)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "two-step-length",
      title: "피타고라스 정리 두 번",
      level: 3,
      make: (r) => {
        const q = r.pick(QUAD);
        const [a, b, d] = r.shuffle(q.slice(0, 3));
        const e = q[3];
        return numeric({
          prompt: `평면 $\\alpha$ 밖의 점 P에서 $\\alpha$에 내린 수선의 발이 O이고 ${josa(`$PO = ${a}$`, "이에요/예요")}. O에서 $\\alpha$ 위의 직선 $l$에 내린 수선의 발이 H이고 $OH = ${b}$, $l$ 위의 점 A에 대하여 $HA = ${d}$일 때, 선분 PA의 길이는 얼마일까요?`,
          answer: e,
          hints: ["삼수선 정리로 $PH \\perp l$이에요. 그래서 삼각형 PHA는 H에서 직각이에요.", `$PH^2 = ${a}^2 + ${b}^2$을 먼저 구하고, $PA^2 = PH^2 + HA^2$을 써요.`],
          explain: `삼수선 정리로 $PH \\perp l$이고 ${josa(`$PH^2 = ${a * a} + ${b * b} = ${a * a + b * b}$`, "이에요/예요")}. 삼각형 PHA는 H에서 직각이라 $PA^2 = ${a * a + b * b} + ${d * d} = ${e * e}$, ${josa(`$PA = ${e}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "rectangle-diagonal",
      title: "직사각형의 대각선까지의 거리",
      level: 3,
      make: (r) => {
        const [p, q, dist, hs] = r.pick<[number, number, number, number[]]>([
          [15, 20, 12, [5, 9, 16, 35]],
          [20, 15, 12, [5, 9, 16, 35]],
          [30, 40, 24, [7, 10, 18, 32, 45]],
          [40, 30, 24, [7, 10, 18, 32, 45]],
        ]);
        const h = r.pick(hs);
        const bd = Math.sqrt(p * p + q * q);
        const ans = Math.sqrt(h * h + dist * dist);
        need(Number.isInteger(bd) && Number.isInteger(ans) && p * q === bd * dist);
        return numeric({
          prompt: `평면 $\\alpha$ 위에 $AB = ${p}$, $AD = ${q}$인 직사각형 ABCD가 있어요. $\\alpha$ 밖의 점 P에 대하여 $PA \\perp \\alpha$, $PA = ${h}$일 때, 점 P와 대각선 BD 사이의 거리는 얼마일까요?`,
          answer: ans,
          hints: [
            `A에서 BD에 내린 수선의 발을 H라 해요. 직각삼각형 ABD의 넓이를 두 가지로 쓰면 $\\frac{1}{2} \\times ${p} \\times ${q} = \\frac{1}{2} \\times BD \\times AH$예요.`,
            "삼수선 정리로 $PH \\perp BD$예요. $PH^2 = PA^2 + AH^2$이에요.",
          ],
          explain: `$BD = \\sqrt{${p}^2 + ${q}^2} = ${bd}$이고, A에서 BD에 내린 수선의 발을 H라 하면 ${josa(`$AH = \\frac{${p} \\times ${q}}{${bd}} = ${dist}$`, "이에요/예요")}. 삼수선 정리로 $PH \\perp BD$이므로 거리는 ${josa(`$PH = \\sqrt{${h}^2 + ${dist}^2} = ${ans}$`, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
