import type { PracticeSet } from "@/content/types";
import { choice, gcd, josa, linear, need, numeric } from "@/lib/practice";

const LAYOUT =
  "두 직선 l(위), m(아래)이 직선 n과 만나요. 위 교점의 네 각을 $\\angle a$(왼쪽 위), $\\angle b$(오른쪽 위), $\\angle c$(왼쪽 아래), $\\angle d$(오른쪽 아래), 아래 교점의 네 각을 같은 순서로 $\\angle e$, $\\angle f$, $\\angle g$, $\\angle h$라 해요.";
const ang = (x: string) => `$\\angle ${x}$`;
const WHERE: Record<string, string> = {
  a: "위 교점의 왼쪽 위",
  b: "위 교점의 오른쪽 위",
  c: "위 교점의 왼쪽 아래",
  d: "위 교점의 오른쪽 아래",
  e: "아래 교점의 왼쪽 위",
  f: "아래 교점의 오른쪽 위",
  g: "아래 교점의 왼쪽 아래",
  h: "아래 교점의 오른쪽 아래",
};
const PAIRS: Record<string, string[][]> = {
  동위각: [["a", "e"], ["b", "f"], ["c", "g"], ["d", "h"]],
  엇각: [["c", "f"], ["d", "e"]],
  맞꼭지각: [["a", "d"], ["b", "c"], ["e", "h"], ["f", "g"]],
};
/** 합이 180의 약수이고 서로 다른 세 수의 비 */
const TRI_RATIOS: [number, number, number][] = [];
for (let p = 1; p <= 7; p++)
  for (let q = p + 1; q <= 8; q++)
    for (let s = q + 1; s <= 9; s++) if (180 % (p + q + s) === 0 && gcd(gcd(p, q), s) === 1) TRI_RATIOS.push([p, q, s]);

const set: PracticeSet = {
  conceptId: "m1-parallel-lines",
  templates: [
    {
      id: "name-pair",
      title: "동위각·엇각·맞꼭지각 찾기",
      level: 1,
      make: (r) => {
        const kind = r.pick(["동위각", "동위각", "엇각", "엇각", "맞꼭지각"] as const);
        const pair = r.pick(PAIRS[kind]);
        const [x, y] = r.bool() ? [pair[0], pair[1]] : [pair[1], pair[0]];
        const wrong = r.shuffle("abcdefgh".split("").filter((c) => c !== x && c !== y));
        const why =
          kind === "동위각"
            ? `${ang(x)}는 ${WHERE[x]}에 있어요. 다른 교점에서 같은 위치인 ${WHERE[y]}의 각 ${ang(y)}가 동위각이에요.`
            : kind === "엇각"
              ? `엇각은 두 직선 l, m 사이에서 n을 사이에 두고 엇갈린 자리에 있어요. ${ang(x)}는 ${WHERE[x]}에 있으니, 엇갈린 자리인 ${WHERE[y]}의 각 ${ang(y)}가 엇각이에요.`
              : `맞꼭지각은 같은 교점에서 서로 마주 보는 각이에요. ${WHERE[x]}의 각 ${ang(x)}와 마주 보는 각은 ${WHERE[y]}의 ${ang(y)}예요.`;
        return choice(r, {
          prompt: `${LAYOUT} ${ang(x)}의 **${kind}**은 무엇일까요?`,
          correct: ang(y),
          wrong: wrong.map(ang),
          hints: [
            kind === "동위각" ? "동위각은 두 교점에서 같은 위치에 있는 각이에요." : kind === "엇각" ? "엇각은 두 직선 l, m 사이에서 엇갈린 위치에 있는 각이에요." : "맞꼭지각은 한 교점에서 서로 마주 보는 각이에요.",
            `${ang(x)}는 ${WHERE[x]}에 있어요.`,
          ],
          explain: why,
        });
      },
    },
    {
      id: "pair-value",
      title: "평행선에서 각의 크기",
      level: 1,
      make: (r) => {
        const x = r.int(25, 155);
        need(x !== 90);
        const kind = r.pick(["동위각", "엇각"] as const);
        const y = 180 - x;
        if (r.bool()) {
          return numeric({
            prompt: `평행한 두 직선 l, m이 다른 한 직선과 만나요. 이때 생긴 한 쌍의 ${kind} 중 하나가 ${x}°일 때, 짝이 되는 다른 ${kind}과 **이웃한 각**의 크기는 몇 도일까요?`,
            answer: y,
            unit: "°",
            hints: [`두 직선이 평행하면 ${kind}의 크기는 서로 같아요.`, "이웃한 두 각은 합쳐서 180°예요."],
            explain: `평행선에서 ${kind}의 크기는 같으니 짝이 되는 ${kind}도 ${x}°예요. 그 각과 이웃한 각은 $180° - ${x}° = ${y}°$예요.`,
          });
        }
        return numeric({
          prompt: `평행한 두 직선 l, m이 다른 한 직선과 만나요. $\\angle p$와 $\\angle q$는 한 쌍의 ${kind}이고, $\\angle p$와 이웃한 각의 크기가 ${x}°예요. $\\angle q$의 크기는 몇 도일까요?`,
          answer: y,
          unit: "°",
          hints: ["먼저 $\\angle p$의 크기를 구해요. 이웃한 각과 합쳐서 180°예요.", `두 직선이 평행하면 ${kind}의 크기는 서로 같아요.`],
          explain: `$\\angle p = 180° - ${x}° = ${y}°$예요. 평행선에서 ${kind}의 크기는 같으니 $\\angle q = ${y}°$예요.`,
        });
      },
    },
    {
      id: "triangle-third",
      title: "삼각형의 나머지 한 각",
      level: 1,
      make: (r) => {
        const a = r.int(25, 110);
        const b = r.int(20, 80);
        const c = 180 - a - b;
        need(c >= 15 && a !== b && c !== a && c !== b);
        const [p, q, t] = r.shuffle(["A", "B", "C"]);
        return numeric({
          prompt: `삼각형 ABC에서 $\\angle ${p} = ${a}°$, $\\angle ${q} = ${b}°$일 때 $\\angle ${t}$의 크기는 몇 도일까요?`,
          answer: c,
          unit: "°",
          hints: ["삼각형의 세 내각의 크기의 합은 180°예요.", "180°에서 두 각의 합을 빼요."],
          explain: `세 내각의 합이 180°이므로 $\\angle ${t} = 180° - (${a}° + ${b}°) = ${c}°$예요.`,
        });
      },
    },
    {
      id: "equation-angles",
      title: "식으로 나타낸 동위각·엇각",
      level: 2,
      make: (r) => {
        const kind = r.pick(["동위각", "엇각"] as const);
        const a = r.int(2, 5);
        const c = r.int(1, a - 1);
        const x = r.int(8, 40);
        const v = r.int(40, 150);
        const [b, d] = [v - a * x, v - c * x];
        need(b !== 0 && d !== 0 && Math.abs(b) <= 90 && Math.abs(d) <= 90 && v !== 90);
        const [e1, e2] = [linear([[a, "x"], [b, ""]]), linear([[c, "x"], [d, ""]])];
        const askX = r.bool();
        return numeric({
          prompt: `$l \\parallel m$인 두 직선이 다른 한 직선과 만나서 생긴 한 쌍의 ${kind}의 크기가 각각 $(${e1})°$, $(${e2})°$예요. ${askX ? "$x$의 값을 구하세요." : `이 ${kind}의 크기는 몇 도일까요?`}`,
          answer: askX ? x : v,
          unit: askX ? undefined : "°",
          hints: [`두 직선이 평행하면 ${kind}의 크기는 서로 같아요.`, `방정식 $${e1} = ${e2}$의 해를 구해요.`],
          explain: `평행선에서 ${kind}의 크기는 같으니 방정식 ${josa(`$${e1} = ${e2}$`, "이/가")} 성립해요. ${a - c === 1 ? "" : `$${linear([[a - c, "x"]])} = ${d - b}$에서 `}$x = ${x}$이고, ${askX ? "이때" : "그래서"} 각의 크기는 $${c === 1 ? "" : `${c} \\times `}${x} ${d > 0 ? "+" : "-"} ${Math.abs(d)} = ${v}$(°)예요.`,
        });
      },
    },
    {
      id: "find-parallel-pair",
      title: "평행한 두 직선 고르기",
      level: 2,
      make: (r) => {
        const x = r.int(35, 145);
        need(Math.abs(x - 90) >= 4);
        const near = x + r.pick([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]);
        need(near !== 180 - x);
        const names = ["p", "q", "r", "s"];
        const vals = r.shuffle([x, x, 180 - x, near]);
        const same = names.filter((_, i) => vals[i] === x);
        const supp = names[vals.indexOf(180 - x)];
        const pairName = (u: string, w: string) => `${u}${u === "r" ? "과" : "와"} ${w}`;
        const all: string[] = [];
        for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) all.push(pairName(names[i], names[j]));
        const correct = pairName(same[0], same[1]);
        const tempting = all.filter((s) => s.includes(supp) && (s.includes(same[0]) || s.includes(same[1])));
        return choice(r, {
          prompt: `네 직선 p, q, r, s가 한 직선 n과 만나요. 교점마다 오른쪽 위에 생긴 각의 크기가 p부터 차례로 ${vals.map((v) => `${v}°`).join(", ")}일 때, 서로 평행한 두 직선은 무엇일까요?`,
          correct,
          wrong: [tempting[0], ...r.shuffle(all.filter((s) => s !== correct && s !== tempting[0]))],
          hints: ["교점마다 같은 위치에 있는 각이니 서로 동위각이에요.", "동위각의 크기가 같은 두 직선이 평행해요."],
          explain: `교점마다 같은 위치(오른쪽 위)에 있는 각은 동위각이에요. 동위각의 크기가 ${x}°로 같은 ${correct}${correct.endsWith("r") ? "이" : "가"} 평행해요. 합이 180°인 ${x}°와 ${180 - x}°는 크기가 같은 것이 아니니 평행하지 않아요.`,
        });
      },
    },
    {
      id: "ratio-triangle",
      title: "내각의 비가 주어진 삼각형",
      level: 2,
      make: (r) => {
        const t = r.pick(TRI_RATIOS);
        const unit = 180 / (t[0] + t[1] + t[2]);
        const big = r.bool();
        const k = big ? t[2] : t[0];
        const [p, q, s] = r.shuffle(t);
        return numeric({
          prompt: `삼각형의 세 내각의 크기의 비가 ${josa(`$${p} : ${q} : ${s}$`, "이에요/예요")}. 가장 ${big ? "큰" : "작은"} 내각의 크기는 몇 도일까요?`,
          answer: unit * k,
          unit: "°",
          hints: ["세 내각의 크기의 합은 180°예요.", `180°를 $${p} + ${q} + ${s} = ${p + q + s}$묶음으로 나눠요.`],
          explain: `한 묶음은 $180° \\div ${p + q + s} = ${unit}°$예요. 가장 ${big ? "큰" : "작은"} 내각은 $${unit}° \\times ${k} = ${unit * k}°$예요.`,
        });
      },
    },
    {
      id: "triangle-multiple",
      title: "몇 배인 각이 있는 삼각형",
      level: 2,
      make: (r) => {
        const k = r.int(2, 4);
        const b = r.int(15, 50);
        const c = 180 - (k + 1) * b;
        need(c >= 20 && c !== b && c !== k * b);
        const askA = r.bool();
        return numeric({
          prompt: `삼각형 ABC에서 $\\angle A$의 크기는 $\\angle B$의 크기의 ${k}배이고, $\\angle C = ${c}°$예요. $\\angle ${askA ? "A" : "B"}$의 크기는 몇 도일까요?`,
          answer: askA ? k * b : b,
          unit: "°",
          hints: [`$\\angle A + \\angle B = 180° - ${c}°$예요.`, `$\\angle B$를 한 묶음으로 보면 $\\angle A + \\angle B$는 ${k + 1}묶음이에요.`],
          explain: `$\\angle A + \\angle B = 180° - ${c}° = ${180 - c}°$예요. $\\angle A$가 $\\angle B$의 ${k}배이니 $\\angle B = ${180 - c}° \\div ${k + 1} = ${b}°$, $\\angle A = ${b}° \\times ${k} = ${k * b}°$예요.`,
        });
      },
    },
    {
      id: "bent-line",
      title: "평행선 사이의 꺾인 선",
      level: 3,
      make: (r) => {
        const a = r.int(20, 70);
        const b = r.int(20, 70);
        need(a !== b && a + b !== 90);
        const intro = "평행한 두 직선 l(위), m(아래) 사이에 점 P가 있어요. l 위의 점 A와 m 위의 점 B를 P와 이었더니, P는 선분 AB보다 오른쪽에 있었어요.";
        if (r.bool()) {
          return numeric({
            prompt: `${intro}\n선분 AP와 직선 l이 오른쪽에서 이루는 각이 ${a}°, 선분 BP와 직선 m이 오른쪽에서 이루는 각이 ${b}°일 때, $\\angle APB$는 몇 도일까요?`,
            answer: a + b,
            unit: "°",
            hints: ["P를 지나고 l에 평행한 직선을 그어 보세요. 이 직선은 m과도 평행해요.", "$\\angle APB$가 두 부분으로 나뉘어요. 각 부분은 엇각으로 구해요."],
            explain: `P를 지나고 l에 평행한 직선을 그으면 $\\angle APB$가 위아래 두 부분으로 나뉘어요. 위쪽은 l과의 엇각이라 ${a}°, 아래쪽은 m과의 엇각이라 ${b}°예요. 따라서 $\\angle APB = ${a}° + ${b}° = ${a + b}°$예요.`,
          });
        }
        return numeric({
          prompt: `${intro}\n선분 AP와 직선 l이 오른쪽에서 이루는 각이 ${a}°이고 $\\angle APB = ${a + b}°$일 때, 선분 BP와 직선 m이 오른쪽에서 이루는 각은 몇 도일까요?`,
          answer: b,
          unit: "°",
          hints: ["P를 지나고 l에 평행한 직선을 그어 보세요. 이 직선은 m과도 평행해요.", "$\\angle APB$의 위쪽 부분은 l과의 엇각, 아래쪽 부분은 m과의 엇각이에요."],
          explain: `P를 지나고 l에 평행한 직선을 그으면 $\\angle APB$의 위쪽 부분은 l과의 엇각이라 ${a}°예요. 아래쪽 부분은 $${a + b}° - ${a}° = ${b}°$이고, 이 각이 m과의 엇각이니 구하는 각도 ${b}°예요.`,
        });
      },
    },
    {
      id: "triangle-parallel",
      title: "삼각형 안의 평행선",
      level: 3,
      make: (r) => {
        const a = r.int(30, 80);
        const b = r.int(30, 80);
        const c = 180 - a - b;
        need(c >= 25 && a !== b && a !== c && b !== c);
        const intro = "삼각형 ABC에서 변 AB 위의 점 D와 변 AC 위의 점 E를 이은 선분 DE가 변 BC와 평행해요.";
        const v = r.pick(["AED", "DEC", "C"] as const);
        if (v === "AED") {
          return numeric({
            prompt: `${intro} $\\angle A = ${a}°$, $\\angle B = ${b}°$일 때 $\\angle AED$의 크기는 몇 도일까요?`,
            answer: c,
            unit: "°",
            hints: ["먼저 $\\angle C$의 크기를 구해요.", "$\\angle AED$와 $\\angle C$는 평행선 DE, BC가 직선 AC와 만나 생긴 동위각이에요."],
            explain: `$\\angle C = 180° - (${a}° + ${b}°) = ${c}°$예요. DE와 BC가 평행하니 동위각인 $\\angle AED$와 $\\angle C$의 크기가 같아서 $\\angle AED = ${c}°$예요.`,
          });
        }
        if (v === "DEC") {
          return numeric({
            prompt: `${intro} $\\angle A = ${a}°$, $\\angle B = ${b}°$일 때 $\\angle DEC$의 크기는 몇 도일까요?`,
            answer: a + b,
            unit: "°",
            hints: ["먼저 $\\angle C$를 구하고, 동위각으로 $\\angle AED$를 구해요.", "$\\angle AED$와 $\\angle DEC$는 직선 AC 위에서 평각을 이뤄요."],
            explain: `$\\angle C = 180° - (${a}° + ${b}°) = ${c}°$이고, 동위각이라 $\\angle AED = ${c}°$예요. $\\angle DEC = 180° - ${c}° = ${a + b}°$예요.`,
          });
        }
        return numeric({
          prompt: `${intro} $\\angle A = ${a}°$, $\\angle ADE = ${b}°$일 때 $\\angle C$의 크기는 몇 도일까요?`,
          answer: c,
          unit: "°",
          hints: ["$\\angle ADE$와 $\\angle B$는 평행선 DE, BC가 직선 AB와 만나 생긴 동위각이에요.", "삼각형 ABC의 세 내각의 합은 180°예요."],
          explain: `DE와 BC가 평행하니 동위각인 $\\angle B = \\angle ADE = ${b}°$예요. 따라서 $\\angle C = 180° - (${a}° + ${b}°) = ${c}°$예요.`,
        });
      },
    },
  ],
};
export default set;
