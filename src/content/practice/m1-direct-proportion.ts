import type { PracticeSet } from "@/content/types";
import { choice, comma, frac, josa, need, num, numeric, paren, pickOne, reduce, term } from "@/lib/practice";

/** 순서쌍 (x, y) */
const pt = (x: number, y: number) => `(${num(x)}, ${num(y)})`;
/** 정비례 식 y = (n/d)x */
const eq = (n: number, d = 1) => {
  const [p, q] = reduce(n, d);
  return q === 1 ? `y = ${term(p, "x")}` : `y = ${frac(p, q)}x`;
};
const NAMES = ["하린", "준우", "서아", "도윤", "지유", "민재", "나은", "시후"];

const set: PracticeSet = {
  conceptId: "m1-direct-proportion",
  templates: [
    {
      id: "scale-up",
      title: "몇 배가 되면 함께 몇 배",
      level: 1,
      make: (r) => {
        const k = r.int(2, 6);
        const x = r.int(2, 6);
        const kind = r.int(0, 2);
        if (kind === 0) {
          const g = r.int(2, 9);
          return numeric({
            prompt: `무게가 똑같은 구슬이 있어요. 구슬 ${x}개의 무게는 ${x * g} g이에요. 구슬 수가 ${k}배인 ${x * k}개가 되면 무게는 몇 g일까요?`,
            answer: x * g * k,
            unit: "g",
            hints: [`구슬 수가 ${k}배가 되면 무게도 ${k}배가 돼요.`],
            explain: `구슬 수가 ${k}배가 되면 무게도 ${k}배가 돼요. ${josa(`$${x * g} \\times ${k} = ${x * g * k}$`, "이니/이니")} ${x * g * k} g이에요. 구슬 하나가 ${g} g이니 ${josa(`$${g} \\times ${x * k} = ${x * g * k}$`, "으로/로")} 확인할 수도 있어요.`,
          });
        }
        if (kind === 1) {
          const p = r.int(3, 12) * 100;
          return numeric({
            prompt: `값이 똑같은 공책 ${x}권의 값은 ${comma(x * p)}원이에요. 공책 수가 ${k}배인 ${x * k}권이 되면 값은 얼마일까요?`,
            answer: x * p * k,
            unit: "원",
            hints: [`공책 수가 ${k}배가 되면 값도 ${k}배가 돼요.`],
            explain: `공책 수가 ${k}배가 되면 값도 ${k}배가 돼요. ${josa(`$${x * p} \\times ${k} = ${x * p * k}$`, "이니/이니")} ${comma(x * p * k)}원이에요.`,
          });
        }
        const v = r.int(3, 9);
        return numeric({
          prompt: `수도에서 물이 일정하게 나와요. ${x}분 동안 받은 물은 ${x * v} L예요. 시간이 ${k}배인 ${x * k}분이 되면 받은 물은 몇 L일까요?`,
          answer: x * v * k,
          unit: "L",
          hints: [`물을 받는 시간이 ${k}배가 되면 받은 물의 양도 ${k}배가 돼요.`],
          explain: `시간이 ${k}배가 되면 받은 물의 양도 ${k}배가 돼요. ${josa(`$${x * v} \\times ${k} = ${x * v * k}$`, "이니/이니")} ${x * v * k} L예요.`,
        });
      },
    },
    {
      id: "equation-from-pair",
      title: "정비례 관계의 식 찾기",
      level: 1,
      make: (r) => {
        const a = r.pick([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7, 8]);
        const p = r.int(2, 6);
        const q = a * p;
        return choice(r, {
          prompt: `$y$가 $x$에 정비례하고, $x = ${p}$일 때 ${josa(`$y = ${num(q)}$`, "이에요/예요")}. $x$와 $y$ 사이의 관계를 나타낸 식은 무엇일까요?`,
          correct: `$${eq(a)}$`,
          wrong: [`$y = x ${q - p < 0 ? "-" : "+"} ${Math.abs(q - p)}$`, `$${eq(1, a)}$`, `$${eq(q)}$`, `$y = \\frac{${p * q}}{x}$`],
          hints: ["정비례 관계는 $y = ax$ 꼴로 나타나요.", `$a$는 $\\frac{y}{x}$의 값이에요. ${josa(`$${num(q)} \\div ${p}$`, "을/를")} 계산해요.`],
          explain: `정비례 관계의 식은 $y = ax$ 꼴이에요. $x = ${p}$, $y = ${num(q)}$일 때 ${josa(`$${num(q)} = a \\times ${p}$`, "이니/이니")} $a = ${num(a)}$, 곧 ${josa(`$${eq(a)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "find-y",
      title: "y의 값 구하기",
      level: 1,
      make: (r) => {
        const a = r.pick([-7, -6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7, 8, 9]);
        const p = r.int(2, 6);
        const x = r.pick([-5, -4, -3, -2, 3, 4, 5, 6, 7, 8, 9].filter((v) => v !== p));
        return numeric({
          prompt: `$y$가 $x$에 정비례하고, $x = ${p}$일 때 ${josa(`$y = ${num(a * p)}$`, "이에요/예요")}. $x = ${num(x)}$일 때 $y$의 값은 얼마일까요?`,
          answer: a * x,
          hints: ["$\\frac{y}{x}$의 값이 늘 같아요. 먼저 그 값 $a$를 구해요.", "$y = ax$에 $x$의 값을 넣어요."],
          explain: `${josa(`$\\frac{${num(a * p)}}{${p}} = ${num(a)}$`, "이니/이니")} ${josa(`$${eq(a)}$`, "이에요/예요")}. $x = ${num(x)}$일 때 ${josa(`$y = ${paren(a)} \\times ${paren(x)} = ${num(a * x)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "point-on-graph",
      title: "그래프 위의 점 고르기",
      level: 2,
      make: (r) => {
        const a = r.pick([-5, -4, -3, -2, 2, 3, 4, 5]);
        const p = r.nonzero(-4, 4);
        const ts = r.sample([-3, -2, -1, 1, 2, 3].filter((v) => v !== p), 4);
        const bad = [pt(ts[1], -a * ts[1]), pt(a * ts[2], ts[2]), pt(ts[3], a * ts[3] + 1), pt(-ts[0], a * ts[0])];
        return choice(r, {
          prompt: `정비례 관계 $y = ax$의 그래프가 점 ${josa(`$${pt(p, a * p)}$`, "을/를")} 지나요. 다음 중 이 그래프 위에 있는 점은 무엇일까요?`,
          correct: `$${pt(ts[0], a * ts[0])}$`,
          wrong: bad.map((b) => `$${b}$`),
          hints: ["지나는 점의 좌표를 $y = ax$에 넣어 먼저 $a$를 구해요.", "보기의 $x$좌표를 식에 넣어 $y$좌표가 맞는지 확인해요."],
          explain: `$${num(a * p)} = a \\times ${paren(p)}$에서 ${josa(`$a = ${num(a)}$`, "이니/이니")} ${josa(`$${eq(a)}$`, "이에요/예요")}. $x = ${num(ts[0])}$일 때 $y = ${num(a * ts[0])}$이므로 ${josa(`$${pt(ts[0], a * ts[0])}$`, "이/가")} 그래프 위에 있어요. 나머지 점은 $y$좌표가 맞지 않아요.`,
        });
      },
    },
    {
      id: "graph-properties",
      title: "그래프의 성질",
      level: 2,
      make: (r) => {
        const a = r.pick([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]);
        const pos = a > 0;
        const q13 = "제1사분면과 제3사분면을 지나요";
        const q24 = "제2사분면과 제4사분면을 지나요";
        const inc = "$x$의 값이 커지면 $y$의 값도 커져요";
        const dec = "$x$의 값이 커지면 $y$의 값은 작아져요";
        const up = "오른쪽 위로 향하는 직선이에요";
        const down = "오른쪽 아래로 향하는 직선이에요";
        const through = `점 ${josa(`$${pt(1, a)}$`, "을/를")} 지나요`;
        const trues = [pos ? q13 : q24, pos ? inc : dec, pos ? up : down, through, "원점을 지나는 직선이에요"];
        const falses = [pos ? q24 : q13, pos ? dec : inc, pos ? down : up, `점 ${josa(`$${pt(a, 1)}$`, "을/를")} 지나요`, "원점을 지나지 않아요", `점 ${josa(`$${pt(1, -a)}$`, "을/를")} 지나요`];
        const ok = r.pick(trues);
        return choice(r, {
          prompt: `정비례 관계 $${eq(a)}$의 그래프에 대한 설명으로 옳은 것은 무엇일까요?`,
          correct: ok,
          wrong: r.sample(falses, 4),
          hints: ["정비례 관계 $y = ax$의 그래프는 원점을 지나는 직선이에요.", "$a$가 양수인지 음수인지에 따라 직선이 향하는 쪽과 지나는 사분면이 달라져요."],
          explain: `$a = ${num(a)}$, 곧 ${pos ? "양수" : "음수"}이므로 그래프는 원점을 지나고 ${pos ? "오른쪽 위로" : "오른쪽 아래로"} 향하는 직선이에요. ${pos ? "제1사분면과 제3사분면" : "제2사분면과 제4사분면"}을 지나고, $x$의 값이 커지면 $y$의 값${pos ? "도 커져요" : "은 작아져요"}. $x = 1$일 때 ${josa(`$y = ${num(a)}$`, "이니/이니")} 점 $${pt(1, a)}$도 지나요.`,
        });
      },
    },
    {
      id: "word-problem",
      title: "생활 속 정비례",
      level: 2,
      make: (r) => {
        const kind = r.int(0, 3);
        const x = r.int(4, 15);
        if (kind === 0) {
          const a = r.int(2, 9);
          return numeric({
            prompt: `1분에 ${a} L씩 물이 나오는 수도로 빈 물통에 물을 받아요. $x$분 동안 받은 물의 양을 $y$ L라 할 때, 물 ${a * x} L를 받는 데 몇 분이 걸릴까요?`,
            answer: x,
            unit: "분",
            hints: ["먼저 $x$와 $y$ 사이의 관계를 식으로 써요.", `$y = ${a}x$에서 $y$의 값이 ${a * x}일 때의 $x$를 구해요.`],
            explain: `1분에 ${a} L씩이니 식은 $y = ${a}x$ 꼴이에요. $${a * x} = ${a} \\times x$에서 ${josa(`$x = ${x}$`, "이에요/예요")}. ${x}분이 걸려요.`,
          });
        }
        if (kind === 1) {
          const a = r.int(4, 15) * 100;
          return numeric({
            prompt: `한 자루에 ${comma(a)}원인 연필을 $x$자루 살 때 내는 돈을 $y$원이라 해요. ${comma(a * x)}원으로는 연필을 몇 자루 살 수 있을까요?`,
            answer: x,
            unit: "자루",
            hints: ["먼저 $x$와 $y$ 사이의 관계를 식으로 써요.", `$y = ${a}x$에서 $y$의 값이 ${a * x}일 때의 $x$를 구해요.`],
            explain: `한 자루에 ${comma(a)}원이니 식은 $y = ${a}x$ 꼴이에요. $${a * x} = ${a} \\times x$에서 ${josa(`$x = ${x}$`, "이에요/예요")}. ${x}자루를 살 수 있어요.`,
          });
        }
        if (kind === 2) {
          const a = r.int(12, 20);
          const h = r.int(2, 6);
          return numeric({
            prompt: `${r.pick(NAMES)}네 가족이 자전거로 시속 ${a} km로 달려요. $x$시간 동안 달린 거리를 $y$ km라 할 때, ${a * h} km를 달리는 데 몇 시간이 걸릴까요?`,
            answer: h,
            unit: "시간",
            hints: ["(거리) = (속력) × (시간)이에요. $x$와 $y$ 사이의 관계를 식으로 써요.", `$y = ${a}x$에서 $y$의 값이 ${a * h}일 때의 $x$를 구해요.`],
            explain: `시속 ${a} km이니 식은 $y = ${a}x$ 꼴이에요. $${a * h} = ${a} \\times x$에서 ${josa(`$x = ${h}$`, "이에요/예요")}. ${h}시간이 걸려요.`,
          });
        }
        const a = r.int(3, 9) * 5;
        return numeric({
          prompt: `철사 1 m의 무게가 ${a} g이에요. 이 철사 $x$ m의 무게를 $y$ g이라 할 때, 무게가 ${a * x} g인 철사의 길이는 몇 m일까요?`,
          answer: x,
          unit: "m",
          hints: ["먼저 $x$와 $y$ 사이의 관계를 식으로 써요.", `$y = ${a}x$에서 $y$의 값이 ${a * x}일 때의 $x$를 구해요.`],
          explain: `1 m에 ${a} g이니 식은 $y = ${a}x$ 꼴이에요. $${a * x} = ${a} \\times x$에서 ${josa(`$x = ${x}$`, "이에요/예요")}. 철사의 길이는 ${x} m예요.`,
        });
      },
    },
    {
      id: "closest-to-axis",
      title: "직선이 기울어진 정도 견주기",
      level: 2,
      make: (r) => {
        const pool: [number, number][] = [[1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [6, 1], [1, 2], [1, 3], [3, 2], [2, 3], [1, 4], [5, 2]];
        const picked = r.sample(pool, 4).map(([n, d]): [number, number] => [r.bool() ? n : -n, d]);
        const abs = picked.map(([n, d]) => Math.abs(n) / d);
        const toY = r.bool();
        const target = toY ? Math.max(...abs) : Math.min(...abs);
        const best = abs.indexOf(target);
        need(picked[best][0] < 0 || r.bool(0.5));
        const eqs = picked.map(([n, d]) => `$${eq(n, d)}$`);
        return pickOne({
          prompt: `정비례 관계 ${eqs.join(", ")}의 그래프 가운데 ${toY ? "$y$축" : "$x$축"}에 가장 가까운 것은 무엇일까요?`,
          choices: eqs,
          correct: eqs[best],
          hints: ["$y = ax$에서 $a$의 절댓값이 클수록 직선은 $y$축에 가까워져요.", "부호는 떼고 절댓값끼리 견주어요."],
          explain: `$a$의 절댓값을 차례로 쓰면 이래요: ${picked.map(([n, d]) => `$${frac(Math.abs(n), d)}$`).join(", ")}. 절댓값이 클수록 $y$축에, 작을수록 $x$축에 가까우니 절댓값이 가장 ${toY ? "큰" : "작은"} ${eqs[best]}의 그래프가 ${toY ? "$y$축" : "$x$축"}에 가장 가까워요.`,
        });
      },
    },
    {
      id: "find-x-fraction",
      title: "거꾸로 x 찾기",
      level: 3,
      make: (r) => {
        const d = r.pick([2, 3, 4]);
        const n = r.pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5].filter((v) => reduce(v, d)[1] === d));
        const k1 = r.nonzero(-3, 3);
        const k2 = r.pick([-5, -4, -3, -2, 2, 3, 4, 5].filter((v) => v !== k1));
        const [p, q] = [d * k1, n * k1];
        const [x, y] = [d * k2, n * k2];
        return numeric({
          prompt: `$y$가 $x$에 정비례하고, 그 그래프가 점 ${josa(`$${pt(p, q)}$`, "을/를")} 지나요. $y = ${num(y)}$일 때 $x$의 값은 얼마일까요?`,
          answer: x,
          hints: ["지나는 점의 좌표를 $y = ax$에 넣어 $a$를 구해요. $a$가 분수여도 괜찮아요.", `구한 식에 $y$의 값 ${josa(`$${num(y)}$`, "을/를")} 넣어 $x$에 대한 방정식을 풀어요.`],
          explain: `$a = \\frac{${num(q)}}{${num(p)}} = ${frac(n, d)}$ 꼴이니 식은 ${josa(`$${eq(n, d)}$`, "이에요/예요")}. $${num(y)} = ${frac(n, d)}x$에서 ${josa(`$x = ${paren(y)} \\div ${n < 0 ? `\\left(${frac(n, d)}\\right)` : frac(n, d)} = ${num(x)}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "triangle-area",
      title: "그래프와 삼각형의 넓이",
      level: 3,
      make: (r) => {
        const [n, d] = r.pick([[1, 1], [2, 1], [3, 1], [4, 1], [1, 2], [3, 2], [1, 3], [2, 3], [5, 2]] as const);
        const s = r.bool(0.35) ? -1 : 1;
        const x = d * r.int(1, 4) * (d === 1 ? r.int(1, 2) : 1);
        const y = (s * n * x) / d;
        need(x >= 2 && (x * Math.abs(y)) % 2 === 0 && Math.abs(y) <= 16 && Math.abs(y) !== x);
        const area = (x * Math.abs(y)) / 2;
        return numeric({
          prompt: `정비례 관계 $${eq(s * n, d)}$의 그래프 위에 $x$좌표가 ${josa(x, "인/인")} 점 A가 있어요. 원점 O, 점 A, 점 $\\text{B}${pt(x, 0)}$을 꼭짓점으로 하는 삼각형 OAB의 넓이를 구해 보세요.`,
          answer: area,
          hints: [`먼저 점 A의 $y$좌표를 구해요. 식에 $x$의 값 ${josa(x, "을/를")} 넣어요.`, "점 B는 점 A의 바로 아래(또는 위)에 있는 $x$축 위의 점이에요. 변 OB가 밑변, 변 AB가 높이예요."],
          explain: `$x = ${x}$일 때 ${josa(`$y = ${num(y)}$`, "이니/이니")} 점 A의 좌표는 ${josa(`$${pt(x, y)}$`, "이에요/예요")}. 밑변 OB의 길이는 ${x}, 높이 AB의 길이는 ${josa(Math.abs(y), "이므로/이므로")} 넓이는 ${josa(`$${x} \\times ${Math.abs(y)} \\div 2 = ${area}$`, "이에요/예요")}.`,
        });
      },
    },
  ],
};
export default set;
