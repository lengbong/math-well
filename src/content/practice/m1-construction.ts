import type { PracticeSet } from "@/content/types";
import { choice, need, numeric, pickOne } from "@/lib/practice";

const seg = (s: string) => `\\overline{${s}}`;
const cm = (x: number) => `${x}\\text{ cm}`;
const isTriangle = (a: number, b: number, c: number) => 2 * Math.max(a, b, c) < a + b + c;
const TRIPLES = [
  ["A", "B", "C"],
  ["D", "E", "F"],
  ["P", "Q", "R"],
  ["X", "Y", "Z"],
];

const RULER = "눈금 없는 자";
const COMPASS = "컴퍼스";
const TOOLS: { task: string; tool: string }[] = [
  { task: "두 점 A, B를 지나는 직선을 그을 때", tool: RULER },
  { task: "선분 AB를 점 B 쪽으로 길게 늘일 때", tool: RULER },
  { task: "점 P에서 시작하는 반직선을 그을 때", tool: RULER },
  { task: "옮겨 그린 각의 두 변을 그을 때", tool: RULER },
  { task: "삼각형의 꼭짓점끼리 이어 변을 그을 때", tool: RULER },
  { task: "두 원이 만난 점과 원의 중심을 선분으로 이을 때", tool: RULER },
  { task: "점 O를 중심으로 하는 원을 그릴 때", tool: COMPASS },
  { task: "선분 AB의 길이를 다른 직선 위로 옮길 때", tool: COMPASS },
  { task: "두 선분의 길이가 같은지 비교할 때", tool: COMPASS },
  { task: "한 점에서 같은 거리에 있는 점들을 찾을 때", tool: COMPASS },
  { task: "주어진 선분을 반지름으로 하는 원을 그릴 때", tool: COMPASS },
  { task: "각을 옮기려고 두 점 사이의 거리를 다른 곳에 옮길 때", tool: COMPASS },
];

interface Idea {
  q: string;
  ok: string;
  no: string[];
  why: string;
}
const IDEAS: Idea[] = [
  {
    q: "선분 AB와 길이가 같은 선분 PQ를 작도하려고 해요. (가) 컴퍼스로 선분 AB의 길이를 재요. (나) 자로 직선을 긋고 그 위에 점 P를 잡아요. (다) P를 중심으로 반지름이 $\\overline{AB}$인 원을 그려 직선과 만나는 점을 Q라 해요. 알맞은 순서는 무엇일까요?",
    ok: "(나) → (가) → (다)",
    no: ["(가) → (다) → (나)", "(다) → (나) → (가)", "(다) → (가) → (나)"],
    why: "먼저 선분을 놓을 직선과 시작점 P를 정하고(나), 컴퍼스로 선분 AB의 길이를 잰 다음(가), 그 벌림 그대로 P에서 원을 그려 Q를 찾아요(다).",
  },
  {
    q: "점 P를 중심으로 반지름이 $\\overline{AB}$인 원을 그려 반직선과 만나는 점을 Q라 했어요. $\\overline{PQ} = \\overline{AB}$인 까닭은 무엇일까요?",
    ok: "원 위의 점은 중심에서 반지름만큼 떨어져 있어서",
    no: ["눈으로 보기에 길이가 비슷해서", "자의 눈금으로 길이를 재어서", "Q가 반직선 위에 있어서"],
    why: "Q는 P를 중심으로 하고 반지름이 $\\overline{AB}$인 원 위의 점이에요. 원 위의 점은 중심에서 반지름만큼 떨어져 있으니 $\\overline{PQ} = \\overline{AB}$예요.",
  },
  {
    q: "크기가 같은 각의 작도에서는 컴퍼스로 길이를 옮겨 두 삼각형을 만들어요. 이 두 삼각형은 어떤 관계일까요?",
    ok: "세 변의 길이가 각각 같아요",
    no: ["세 각의 크기만 같고 변의 길이는 달라요", "한 변의 길이만 같아요", "넓이만 같아요"],
    why: "같은 벌림으로 그린 원의 반지름 두 쌍과, 컴퍼스로 옮긴 길이 한 쌍이 같아요. 세 변의 길이가 각각 같은 삼각형이라 모양이 같고, 그래서 각의 크기도 같아져요.",
  },
  {
    q: "직선 l 밖의 점 P를 지나고 l에 평행한 직선을 작도했어요. 이 작도가 옳은 까닭이 되는 성질은 무엇일까요?",
    ok: "동위각의 크기가 같으면 두 직선은 평행해요",
    no: ["맞꼭지각의 크기는 서로 같아요", "삼각형의 세 내각의 합은 180°예요", "두 점을 지나는 직선은 하나뿐이에요"],
    why: "P에 작도한 각과 l 위의 교점에 있는 각은 동위각이고 크기가 같아요. 동위각의 크기가 같으면 두 직선은 평행해요.",
  },
  {
    q: "평행선을 작도할 때 그대로 이용하는 작도는 무엇일까요?",
    ok: "크기가 같은 각의 작도",
    no: ["정삼각형의 작도", "길이가 2배인 선분의 작도", "세 변의 길이가 주어진 삼각형의 작도"],
    why: "가로지르는 직선을 하나 그은 뒤, 교점에 생긴 각과 크기가 같은 각을 점 P에 동위각 자리로 옮겨요. 평행선의 작도는 크기가 같은 각의 작도를 이용해요.",
  },
  {
    q: "선분 AB를 한 변으로 하는 정삼각형을 작도하려고 해요. A를 중심으로 하는 원과 B를 중심으로 하는 원을 그려 만나는 점을 C로 잡을 때, 두 원의 반지름은 각각 얼마여야 할까요?",
    ok: "둘 다 선분 AB의 길이",
    no: ["둘 다 선분 AB의 길이의 절반", "하나는 선분 AB의 길이, 하나는 그 절반", "아무 길이나 상관없어요"],
    why: "두 원의 반지름이 모두 $\\overline{AB}$이면 $\\overline{AC} = \\overline{AB}$, $\\overline{BC} = \\overline{AB}$가 되어 세 변의 길이가 모두 같아요.",
  },
  {
    q: "A를 중심으로 B를 지나는 원과, B를 중심으로 A를 지나는 원이 점 C에서 만나요. 삼각형 ABC는 어떤 삼각형일까요?",
    ok: "세 변의 길이가 모두 같은 정삼각형",
    no: ["두 변의 길이만 같은 삼각형", "세 변의 길이가 모두 다른 삼각형", "한 각이 직각인 삼각형"],
    why: "C는 두 원 위에 모두 있으니 $\\overline{AC} = \\overline{AB}$이고 $\\overline{BC} = \\overline{BA}$예요. 세 변의 길이가 모두 같으니 정삼각형이에요.",
  },
  {
    q: "세 변의 길이 a, b, c가 주어진 $\\triangle ABC$를 작도하려고 해요. (가) B를 중심으로 반지름 c인 원, C를 중심으로 반지름 b인 원을 그려요. (나) 반직선 위에 길이가 a인 변 BC를 옮겨요. (다) 두 원이 만난 점 A를 B, C와 이어요. 알맞은 순서는 무엇일까요?",
    ok: "(나) → (가) → (다)",
    no: ["(가) → (나) → (다)", "(다) → (가) → (나)", "(가) → (다) → (나)"],
    why: "먼저 변 BC를 옮겨 B, C를 정해요(나). 그다음 B, C에서 각각 c, b만큼 떨어진 점을 두 원으로 찾고(가), 그 점 A를 B, C와 이어요(다).",
  },
  {
    q: "다음 중 삼각형이 하나로 작도되지 **않는** 경우는 무엇일까요?",
    ok: "세 각의 크기를 알 때",
    no: ["세 변의 길이를 알 때", "두 변의 길이와 그 끼인각의 크기를 알 때", "한 변의 길이와 그 양 끝각의 크기를 알 때"],
    why: "세 각의 크기만 알면 모양은 정해져도 크기가 정해지지 않아서, 크기가 다른 삼각형을 얼마든지 그릴 수 있어요. 나머지 세 경우에는 삼각형이 하나로 작도돼요.",
  },
  {
    q: "$\\triangle ABC$를 작도하려고 해요. 변 AB와 변 BC의 길이를 알 때, 어느 각의 크기를 더 알아야 삼각형이 하나로 작도될까요?",
    ok: "$\\angle B$",
    no: ["$\\angle A$", "$\\angle C$", "어느 각이든 하나만 알면 돼요"],
    why: "두 변의 길이를 알 때는 그 **끼인각**의 크기를 알아야 해요. 변 AB와 변 BC는 꼭짓점 B에서 만나니 끼인각은 $\\angle B$예요.",
  },
  {
    q: "$\\triangle ABC$를 작도하려고 해요. 변 BC의 길이를 알 때, 어느 두 각의 크기를 더 알면 '한 변과 그 양 끝각'으로 작도할 수 있을까요?",
    ok: "$\\angle B$와 $\\angle C$",
    no: ["$\\angle A$와 $\\angle B$", "$\\angle A$와 $\\angle C$", "$\\angle A$ 하나"],
    why: "변 BC의 양 끝점은 B와 C예요. 그래서 변 BC의 양 끝각은 $\\angle B$와 $\\angle C$예요.",
  },
  {
    q: "길이가 3 cm, 4 cm, 7 cm인 세 선분으로 삼각형을 작도하려고 해요. 7 cm인 변의 양 끝점에서 반지름이 3 cm, 4 cm인 원을 그리면 어떻게 될까요?",
    ok: "두 원이 7 cm인 변 위의 한 점에서만 만나 삼각형이 생기지 않아요",
    no: ["두 원이 변의 위쪽과 아래쪽 두 점에서 만나 삼각형이 생겨요", "두 원이 전혀 만나지 않아요", "두 원이 완전히 겹쳐요"],
    why: "$3 + 4 = 7$이라서 두 원은 7 cm인 변 위의 한 점에서 딱 닿기만 해요. 세 점이 한 직선 위에 놓여 납작해지니 삼각형이 되지 않아요.",
  },
];

const set: PracticeSet = {
  conceptId: "m1-construction",
  templates: [
    {
      id: "tool-role",
      title: "자와 컴퍼스가 하는 일",
      level: 1,
      make: (r) => {
        const t = r.pick(TOOLS);
        return pickOne({
          prompt: `작도에서 ${t.task} 쓰는 도구는 무엇일까요?`,
          choices: [RULER, COMPASS, "각도기", "눈금 있는 자"],
          correct: t.tool,
          hints: ["작도는 눈금 없는 자와 컴퍼스만 써요.", "선을 긋는 일과, 원을 그리거나 길이를 옮기는 일을 나누어 생각해요."],
          explain:
            t.tool === RULER
              ? "눈금 없는 자는 두 점을 잇는 선을 긋거나 선분을 늘일 때 써요. 길이를 재는 데는 쓰지 않아요. 각도기와 눈금 있는 자는 작도에 쓰지 않아요."
              : "컴퍼스는 원을 그리거나 선분의 길이를 재어 옮길 때 써요. 벌림을 바꾸지 않으면 어디로 옮겨도 길이가 같아요. 각도기와 눈금 있는 자는 작도에 쓰지 않아요.",
        });
      },
    },
    {
      id: "opposite-side",
      title: "대변과 대각",
      level: 1,
      make: (r) => {
        const [x, y, z] = r.pick(TRIPLES);
        const i = r.int(0, 2);
        const v = [x, y, z][i];
        const opp = [y + z, z + x, x + y][i];
        if (r.bool()) {
          const ls = r.sample([3, 4, 5, 6, 7, 8, 9, 10, 11, 12], 3);
          need(isTriangle(ls[0], ls[1], ls[2]));
          const sides = [x + y, y + z, z + x];
          const len = ls[sides.indexOf(opp)];
          return numeric({
            prompt: `$\\triangle ${x}${y}${z}$에서 ${sides.map((s, k) => `$${seg(s)} = ${cm(ls[k])}$`).join(", ")}일 때, $\\angle ${v}$의 대변의 길이는 몇 cm일까요?`,
            answer: len,
            unit: "cm",
            hints: ["대변은 그 각과 마주 보는 변이에요.", `꼭짓점 ${v}를 지나지 않는 변을 찾아요.`],
            explain: `$\\angle ${v}$와 마주 보는 변은 꼭짓점 ${v}를 지나지 않는 변 ${opp}예요. 그래서 대변의 길이는 $${seg(opp)} = ${cm(len)}$예요.`,
          });
        }
        const a = r.int(30, 80);
        const b = r.int(30, 80);
        const c = 180 - a - b;
        need(c >= 25 && a !== b && b !== c && a !== c);
        const angs = [a, b, c];
        return numeric({
          prompt: `$\\triangle ${x}${y}${z}$에서 $\\angle ${x} = ${a}°$, $\\angle ${y} = ${b}°$, $\\angle ${z} = ${c}°$일 때, 변 ${opp}의 대각의 크기는 몇 도일까요?`,
          answer: angs[i],
          unit: "°",
          hints: ["대각은 그 변과 마주 보는 각이에요.", `변 ${opp}의 끝점이 아닌 꼭짓점을 찾아요.`],
          explain: `변 ${opp}와 마주 보는 각은 변의 끝점이 아닌 꼭짓점 ${v}의 각이에요. 그래서 대각의 크기는 $\\angle ${v} = ${angs[i]}°$예요.`,
        });
      },
    },
    {
      id: "third-side-choice",
      title: "나머지 한 변이 될 수 있는 길이",
      level: 1,
      make: (r) => {
        const a = r.int(3, 12);
        const b = r.int(2, 11);
        need(a > b);
        const x = r.int(a - b + 1, a + b - 1);
        need(x !== a && x !== b);
        const wrong = r.shuffle([a + b, a - b, a + b + r.int(1, 4)]);
        if (a - b > 1) wrong.push(a - b - 1);
        return choice(r, {
          prompt: `두 변의 길이가 ${a} cm, ${b} cm인 삼각형이 있어요. 다음 중 나머지 한 변의 길이가 될 수 있는 것은 무엇일까요?`,
          correct: `${x} cm`,
          wrong: wrong.map((w) => `${w} cm`),
          hints: ["삼각형에서 가장 긴 변의 길이는 나머지 두 변의 길이의 합보다 짧아야 해요.", "보기의 길이를 하나씩 넣어 가장 긴 변과 나머지 두 변의 합을 비교해요."],
          explain: `나머지 한 변은 $${a} - ${b} = ${a - b}$(cm)보다 길고 $${a} + ${b} = ${a + b}$(cm)보다 짧아야 해요. 보기 중 이 조건에 맞는 것은 ${x} cm예요. 합이나 차와 같을 때는 납작해져서 삼각형이 되지 않아요.`,
        });
      },
    },
    {
      id: "third-side-extreme",
      title: "가장 긴 막대, 가장 짧은 막대",
      level: 2,
      make: (r) => {
        const a = r.int(4, 15);
        const b = r.int(2, 12);
        need(a > b + 1);
        const long = r.bool();
        return numeric({
          prompt: `길이가 ${a} cm, ${b} cm인 두 막대에 막대 하나를 더해 삼각형을 만들려고 해요. 더할 막대의 길이가 자연수(cm)일 때, 가장 ${long ? "긴" : "짧은"} 것은 몇 cm일까요?`,
          answer: long ? a + b - 1 : a - b + 1,
          unit: "cm",
          hints: [
            long ? "더할 막대가 가장 긴 변이 되는 경우를 생각해요." : `${a} cm인 막대가 가장 긴 변이 되는 경우를 생각해요.`,
            "가장 긴 변의 길이는 나머지 두 변의 길이의 합보다 짧아야 해요.",
          ],
          explain: long
            ? `더할 막대가 가장 길다면 그 길이는 $${a} + ${b} = ${a + b}$(cm)보다 짧아야 해요. 자연수 중 가장 긴 것은 ${a + b - 1} cm예요.`
            : `더할 막대를 x cm라 하면, ${a} cm가 가장 긴 변일 때 $${a} < ${b} + x$여야 하니 x는 $${a} - ${b} = ${a - b}$보다 커야 해요. 자연수 중 가장 짧은 것은 ${a - b + 1} cm예요.`,
        });
      },
    },
    {
      id: "sticks-count",
      title: "막대 네 개로 만드는 삼각형",
      level: 2,
      make: (r) => {
        const xs = r.sample([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13], 4).sort((p, q) => p - q);
        const triples = [0, 1, 2, 3].map((skip) => xs.filter((_, i) => i !== 3 - skip));
        const good = triples.filter((t) => isTriangle(t[0], t[1], t[2]));
        need(good.length >= 1 && good.length <= 3);
        const show = (t: number[]) => `(${t.join(", ")})`;
        const bad = triples.filter((t) => !isTriangle(t[0], t[1], t[2]));
        return numeric({
          prompt: `길이가 ${xs.map((x) => `${x} cm`).join(", ")}인 막대가 하나씩 있어요. 이 중 세 개를 골라 만들 수 있는 삼각형은 모두 몇 가지일까요?`,
          answer: good.length,
          unit: "가지",
          hints: ["네 개 중 세 개를 고르는 방법은 4가지예요. 모두 적어 보세요.", "묶음마다 가장 긴 막대가 나머지 두 막대의 합보다 짧은지 확인해요."],
          explain: `세 개를 고르는 방법은 4가지예요. 삼각형이 되는 것은 ${good.map(show).join(", ")}의 ${good.length}가지예요. 나머지는 ${bad.map((t) => `${show(t)}에서 $${t[2]} ${t[2] === t[0] + t[1] ? "=" : ">"} ${t[0]} + ${t[1]}$`).join(", ")}처럼 가장 긴 막대가 나머지 두 막대의 합보다 짧지 않아서 삼각형이 되지 않아요.`,
        });
      },
    },
    {
      id: "construction-ideas",
      title: "작도의 순서와 까닭",
      level: 2,
      make: (r) => {
        const it = r.pick(IDEAS);
        return choice(r, {
          prompt: it.q,
          correct: it.ok,
          wrong: it.no,
          hints: ["컴퍼스는 길이를 옮기고, 눈금 없는 자는 선을 그어요.", "작도한 도형에서 길이가 같은 선분이 어디에 있는지 찾아보세요."],
          explain: it.why,
        });
      },
    },
    {
      id: "third-side-count",
      title: "셋째 변은 몇 가지?",
      level: 3,
      make: (r) => {
        const a = r.int(3, 12);
        const b = r.int(2, 11);
        need(a > b);
        const lo = a - b + 1;
        const hi = a + b - 1;
        return numeric({
          prompt: `두 변의 길이가 ${b} cm, ${a} cm인 삼각형이 있어요. 나머지 한 변의 길이가 자연수(cm)일 때, 가능한 길이는 모두 몇 가지일까요?`,
          answer: hi - lo + 1,
          unit: "가지",
          hints: [`나머지 변을 x cm라 하면, ${a} cm가 가장 길 때와 x cm가 가장 길 때를 나누어 생각해요.`, `$${a} < ${b} + x$이고 $x < ${b} + ${a}$여야 해요.`],
          explain: `$${a} < ${b} + x$에서 x는 ${a - b}보다 크고, $x < ${b} + ${a}$에서 x는 ${a + b}보다 작아요. 그래서 x는 ${lo}부터 ${hi}까지의 자연수이고, 모두 $${hi} - ${lo} + 1 = ${hi - lo + 1}$(가지)예요.`,
        });
      },
    },
    {
      id: "x-range",
      title: "문자로 나타낸 세 변",
      level: 3,
      make: (r) => {
        const a = r.int(1, 5);
        const b = a + r.int(2, 8);
        const x = b - a + 1;
        return numeric({
          prompt: `세 변의 길이가 $x$ cm, $(x + ${a})$ cm, $(x + ${b})$ cm인 삼각형을 만들려고 해요. 자연수 $x$ 중 가장 작은 값을 구하세요.`,
          answer: x,
          hints: [`가장 긴 변은 $(x + ${b})$ cm예요.`, `$x + ${b} < x + (x + ${a})$가 되어야 해요.`],
          explain: `가장 긴 변이 나머지 두 변의 합보다 짧아야 하니 $x + ${b} < x + (x + ${a})$, 이 식의 양쪽에서 x를 빼면 $${b} < x + ${a}$. x는 ${b - a}보다 커야 하므로 가장 작은 자연수 x의 값은 ${x}, 이때 세 변은 ${x} cm, ${x + a} cm, ${x + b} cm예요. 확인: $${x + b} < ${x} + ${x + a}$`,
        });
      },
    },
    {
      id: "determined-condition",
      title: "삼각형이 하나로 정해지는 조건",
      level: 3,
      make: (r) => {
        const c = r.int(6, 12);
        const a = r.int(3, c - 2);
        const y = r.pick([35, 40, 45, 50, 55, 65]);
        need(Math.abs(a - c * Math.sin((y * Math.PI) / 180)) > 0.2);
        const byAngle = r.bool();
        const x = r.pick([40, 50, 60, 70, 80, 100, 110]);
        const v = r.int(c - a + 1, c + a - 1);
        const correct = byAngle ? `$\\angle B = ${x}°$` : `$${seg("CA")} = ${cm(v)}$`;
        const wrong = [`$\\angle A = ${y}°$`, `$${seg("CA")} = ${cm(c + a)}$`, `$${seg("CA")} = ${cm(c - a)}$`, `$${seg("CA")} = ${cm(c + a + 2)}$`];
        return choice(r, {
          prompt: `$\\triangle ABC$에서 $${seg("AB")} = ${cm(c)}$, $${seg("BC")} = ${cm(a)}$예요. 조건을 하나 더해서 삼각형이 하나로 정해지게 하려고 해요. 다음 중 알맞은 조건은 무엇일까요?`,
          correct,
          wrong: byAngle ? wrong : [wrong[0], wrong[1], wrong[2]],
          hints: ["두 변의 길이를 알 때는 그 끼인각을 알거나, 나머지 한 변의 길이를 알면 돼요.", "세 변의 길이가 주어질 때는 삼각형이 만들어지는 길이인지도 확인해요."],
          explain:
            (byAngle
              ? `$\\angle B$는 두 변 AB, BC의 끼인각이라, 두 변의 길이와 끼인각의 크기가 주어져 삼각형이 하나로 정해져요. `
              : `$${c} - ${a} < ${v} < ${c} + ${a}$이므로 세 변의 길이로 삼각형이 하나로 정해져요. `) +
            `$\\angle A$는 두 변 AB, BC의 끼인각이 아니라서 삼각형이 하나로 정해지지 않아요. 변 CA의 길이가 ${c + a} cm 이상이거나 ${c - a} cm 이하이면 삼각형이 만들어지지 않아요.`,
        });
      },
    },
  ],
};
export default set;
