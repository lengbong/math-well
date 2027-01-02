import type { PracticeSet } from "@/content/types";
import { choice, comma, frac, josa, josaOnly, lcm, need, numeric, reduce, type Rng } from "@/lib/practice";

const sys = (e1: string, e2: string) => `$\\begin{cases} ${e1} \\\\ ${e2} \\end{cases}$`;
const NAMES = ["하린", "준우", "서아", "도윤", "지유", "민재", "나은", "시후", "가은", "현우"];
const two = (r: Rng) => r.sample(NAMES, 2);
/** "3시간 30분", "2시간", "45분" */
function duration(mins: number): string {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return [h ? `${h}시간` : "", m ? `${m}분` : ""].filter(Boolean).join(" ");
}
const dfrac = (n: number, d: number) => frac(n, d).replace("\\frac", "\\dfrac");

const set: PracticeSet = {
  conceptId: "m2-simultaneous-application",
  templates: [
    {
      id: "set-up",
      title: "식 세우기",
      level: 1,
      make: (r) => {
        const kind = r.pick(["ticket", "fruit", "numbers"] as const);
        if (kind === "numbers") {
          const k = r.int(2, 5);
          const extra = r.pick([0, 0, r.int(1, 6)]);
          const y = r.int(3, 12);
          const x = k * y + extra;
          const S = x + y;
          const rel = extra === 0 ? `작은 수의 ${k}배예요` : `작은 수의 ${k}배보다 ${extra}만큼 커요`;
          const second = extra === 0 ? `x = ${k}y` : `x = ${k}y + ${extra}`;
          return choice(r, {
            prompt: `두 자연수가 있어요. 두 수의 합은 ${S}이고, 큰 수는 ${rel}. 큰 수를 $x$, 작은 수를 $y$라 할 때 알맞은 연립방정식은 무엇일까요?`,
            correct: sys(`x + y = ${S}`, second),
            wrong: [sys(`x + y = ${S}`, extra === 0 ? `y = ${k}x` : `y = ${k}x + ${extra}`), sys(`x - y = ${S}`, second), sys(`x + y = ${S}`, extra === 0 ? `x = y + ${k}` : `x = ${k}y - ${extra}`), sys(`xy = ${S}`, second)],
            hints: ["'합'에서 식 하나, '몇 배'에서 식 하나가 나와요.", "큰 수가 $x$예요. 어느 쪽에 배수를 곱해야 할까요?"],
            explain: `두 수의 합이 ${S}이므로 ${josa(`$x + y = ${S}$`, "이에요/예요")}. 큰 수 $x$가 작은 수 $y$의 ${k}배${extra ? `보다 ${extra}만큼 크므로` : "이므로"} ${josa(`$${second}$`, "이에요/예요")}.`,
          });
        }
        const t =
          kind === "ticket"
            ? { a: "어른", b: "어린이", unit: "명", pa: r.pick([3000, 4000, 5000, 6000]), pb: r.pick([1000, 1500, 2000, 2500]), verb: "입장했어요", pay: "한 명의 입장료는" }
            : { a: r.pick(["사과", "복숭아", "배"]), b: r.pick(["귤", "자두", "키위"]), unit: "개", pa: r.pick([800, 1000, 1200, 1500]), pb: r.pick([300, 400, 500, 600]), verb: "샀어요", pay: "한 개의 값은" };
        const x = r.int(2, 7);
        const y = r.int(2, 8);
        const n = x + y;
        const T = t.pa * x + t.pb * y;
        return choice(r, {
          prompt: `${t.a} $x$${t.unit}${kind === "ticket" ? "과" : "와"} ${t.b} $y$${t.unit}${kind === "ticket" ? "이" : "를"} 합해서 ${n}${t.unit} ${t.verb}. ${t.pay} ${t.a} ${comma(t.pa)}원, ${t.b} ${comma(t.pb)}원이고 모두 ${comma(T)}원을 냈어요. 알맞은 연립방정식은 무엇일까요?`,
          correct: sys(`x + y = ${n}`, `${t.pa}x + ${t.pb}y = ${T}`),
          wrong: [sys(`x + y = ${n}`, `${t.pb}x + ${t.pa}y = ${T}`), sys(`x + y = ${T}`, `${t.pa}x + ${t.pb}y = ${n}`), sys(`x - y = ${n}`, `${t.pa}x + ${t.pb}y = ${T}`), sys(`x + y = ${n}`, `${t.pa + t.pb}xy = ${T}`)],
          hints: [`'합해서 ${n}${t.unit}'에서 식 하나, '모두 ${comma(T)}원'에서 식 하나가 나와요.`, `${t.unit === "명" ? "사람 수는 사람 수끼리" : "개수는 개수끼리"}, 금액은 금액끼리 등호로 이어요.`],
          explain: `${t.unit === "명" ? "사람 수" : "개수"}의 합이 ${n}이므로 ${josa(`$x + y = ${n}$`, "이에요/예요")}. ${t.a} $x$${t.unit}의 값은 $${t.pa}x$원, ${t.b} $y$${t.unit}의 값은 $${t.pb}y$원이므로 ${josa(`$${t.pa}x + ${t.pb}y = ${T}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "sum-and-difference",
      title: "두 수 구하기",
      level: 1,
      make: (r) => {
        const y = r.int(3, 25);
        const D = r.int(2, 15);
        const x = y + D;
        const S = x + y;
        const askBig = r.bool();
        return numeric({
          prompt: `합이 ${S}이고 차가 ${D}인 두 자연수가 있어요. 두 수 중 ${askBig ? "큰" : "작은"} 수를 구하세요.`,
          answer: askBig ? x : y,
          hints: ["큰 수를 $x$, 작은 수를 $y$라 하고 식을 두 개 세워요.", `$x + y = ${S}$, ${josa(`$x - y = ${D}$`, "을/를")} 변끼리 더하거나 빼요.`],
          explain: `큰 수를 $x$, 작은 수를 $y$라 하면 $x + y = ${S}$, ${josa(`$x - y = ${D}$`, "이에요/예요")}. 두 식을 더하면 $2x = ${S + D}$에서 $x = ${x}$, 빼면 $2y = ${S - D}$에서 ${josa(`$y = ${y}$`, "이에요/예요")}. ${askBig ? "큰" : "작은"} 수는 ${josa(askBig ? x : y, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "heads-and-legs",
      title: "머리 수와 다리 수",
      level: 1,
      make: (r) => {
        const t = r.pick([
          { a: "닭", b: "토끼", ka: 2, kb: 4, unit: "마리", all: "머리가 모두", part: "다리가", pu: "개", where: "농장에 닭과 토끼가 있어요." },
          { a: "오리", b: "염소", ka: 2, kb: 4, unit: "마리", all: "머리가 모두", part: "다리가", pu: "개", where: "목장에 오리와 염소가 있어요." },
          { a: "두발자전거", b: "세발자전거", ka: 2, kb: 3, unit: "대", all: "모두", part: "바퀴가", pu: "개", where: "자전거 보관소에 두발자전거와 세발자전거가 있어요." },
          { a: "오토바이", b: "자동차", ka: 2, kb: 4, unit: "대", all: "모두", part: "바퀴가", pu: "개", where: "주차장에 오토바이와 자동차가 있어요." },
        ]);
        const x = r.int(2, 12);
        const y = r.int(2, 12);
        need(x !== y);
        const n = x + y;
        const L = t.ka * x + t.kb * y;
        const askB = r.bool(0.6);
        const headText = t.all === "모두" ? `모두 ${n}${t.unit}` : `머리가 모두 ${n}개`;
        return numeric({
          prompt: `${t.where} ${headText}이고 ${t.part} 모두 ${L}${t.pu}예요. ${askB ? t.b : t.a}${josaOnly(askB ? t.b : t.a, "은/는")} 몇 ${t.unit}일까요?`,
          answer: askB ? y : x,
          unit: t.unit,
          hints: [`${t.a}${josaOnly(t.a, "을/를")} $x$${t.unit}, ${t.b}${josaOnly(t.b, "을/를")} $y$${t.unit}라 해요.`, `$x + y = ${n}$, ${josa(`$${t.ka}x + ${t.kb}y = ${L}$`, "을/를")} 풀어요.`],
          explain: `${t.a}${josaOnly(t.a, "을/를")} $x$${t.unit}, ${t.b}${josaOnly(t.b, "을/를")} $y$${t.unit}라 하면 $x + y = ${n}$, ${josa(`$${t.ka}x + ${t.kb}y = ${L}$`, "이에요/예요")}. 첫째 식에 ${josa(t.ka, "을/를")} 곱해 둘째 식에서 빼면 $${t.kb - t.ka === 1 ? "" : t.kb - t.ka}y = ${L - t.ka * n}$이므로 $y = ${y}$, ${josa(`$x = ${x}$`, "이에요/예요")}. ${askB ? t.b : t.a}${josaOnly(askB ? t.b : t.a, "은/는")} ${askB ? y : x}${t.unit}예요.`,
        });
      },
    },
    {
      id: "count-and-price",
      title: "개수와 값",
      level: 2,
      make: (r) => {
        const t = r.pick([
          { a: "사과", b: "귤", unit: "개", pa: [800, 1000, 1200, 1500], pb: [300, 400, 500] },
          { a: "볼펜", b: "연필", unit: "자루", pa: [900, 1000, 1200], pb: [400, 500, 600] },
          { a: "샌드위치", b: "우유", unit: "개", pa: [2500, 3000, 3500], pb: [900, 1000, 1200] },
          { a: "장미", b: "튤립", unit: "송이", pa: [2000, 2500, 3000], pb: [1200, 1500, 1800] },
          { a: "초콜릿", b: "사탕", unit: "개", pa: [1000, 1200, 1500], pb: [200, 300, 500] },
        ]);
        const pa = r.pick(t.pa);
        const pb = r.pick(t.pb);
        const x = r.int(2, 9);
        const y = r.int(2, 9);
        need(x !== y);
        const n = x + y;
        const T = pa * x + pb * y;
        const askA = r.bool(0.6);
        return numeric({
          prompt: `한 ${t.unit}에 ${comma(pa)}원인 ${josa(t.a, "과/와")} 한 ${t.unit}에 ${comma(pb)}원인 ${josa(t.b, "을/를")} 합해 ${n}${t.unit} 사고 ${comma(T)}원을 냈어요. ${askA ? t.a : t.b}${josaOnly(askA ? t.a : t.b, "은/는")} 몇 ${t.unit} 샀을까요?`,
          answer: askA ? x : y,
          unit: t.unit,
          hints: [`${josa(t.a, "을/를")} $x$${t.unit}, ${josa(t.b, "을/를")} $y$${t.unit} 샀다고 해요.`, `'합해 ${n}${t.unit}'에서 $x + y = ${n}$, '${comma(T)}원'에서 ${josa(`$${pa}x + ${pb}y = ${T}$`, "이/가")} 나와요.`],
          explain: `${josa(t.a, "을/를")} $x$${t.unit}, ${josa(t.b, "을/를")} $y$${t.unit} 샀다고 하면 $x + y = ${n}$, $${pa}x + ${pb}y = ${T}$이에요. 첫째 식에서 $y = ${n} - x$를 둘째 식에 넣으면 $${pa}x + ${pb}(${n} - x) = ${T}$, 곧 $${pa - pb}x = ${T - pb * n}$이므로 ${josa(`$x = ${x}$`, "이고/고")} ${josa(`$y = ${y}$`, "이에요/예요")}. ${askA ? t.a : t.b}${josaOnly(askA ? t.a : t.b, "은/는")} ${askA ? x : y}${t.unit} 샀어요.`,
        });
      },
    },
    {
      id: "ages",
      title: "나이 문제",
      level: 2,
      make: (r) => {
        const parent = r.pick(["어머니", "아버지", "이모", "삼촌"]);
        const child = r.pick(["딸", "아들", "조카"]);
        need((parent === "이모" || parent === "삼촌") === (child === "조카"));
        const c = r.int(7, 16);
        const t = r.int(2, 9);
        const k = r.pick([2, 3]);
        const p = k * (c + t) - t;
        need(p - c >= 24 && p - c <= 38);
        const S = p + c;
        const askChild = r.bool(0.6);
        return numeric({
          prompt: `현재 ${josa(parent, "과/와")} ${child}의 나이의 합은 ${S}살이에요. ${t}년 후에는 ${parent}의 나이가 ${child}의 나이의 ${k}배가 돼요. 현재 ${askChild ? child : parent}${josaOnly(askChild ? child : parent, "은/는")} 몇 살일까요?`,
          answer: askChild ? c : p,
          unit: "살",
          hints: [`현재 ${parent}의 나이를 $x$살, ${child}의 나이를 $y$살이라 해요.`, `${t}년 후에는 두 사람 모두 ${t}살씩 많아져요. $x + ${t} = ${k}(y + ${t})$`],
          explain: `현재 ${parent}의 나이를 $x$살, ${child}의 나이를 $y$살이라 하면 $x + y = ${S}$, ${josa(`$x + ${t} = ${k}(y + ${t})$`, "이에요/예요")}. 둘째 식을 정리하면 ${josa(`$x = ${k}y + ${k * t - t}$`, "이에요/예요")}. 첫째 식에 넣으면 $${k + 1}y + ${k * t - t} = ${S}$에서 $y = ${c}$, ${josa(`$x = ${p}$`, "이에요/예요")}. 확인: ${t}년 후 ${p + t}살과 ${c + t}살로 ${k}배가 맞아요.`,
        });
      },
    },
    {
      id: "digits",
      title: "자리를 바꾼 수",
      level: 2,
      make: (r) => {
        const a = r.int(1, 9);
        const b = r.int(1, 9);
        need(a !== b);
        const orig = 10 * a + b;
        const swapped = 10 * b + a;
        const diff = Math.abs(swapped - orig);
        const bigger = swapped > orig;
        return numeric({
          prompt: `각 자리의 숫자의 합이 ${a + b}인 두 자리 자연수가 있어요. 십의 자리의 숫자와 일의 자리의 숫자를 바꾼 수는 처음 수보다 ${diff}만큼 ${bigger ? "커요" : "작아요"}. 처음 수를 구하세요.`,
          answer: orig,
          hints: ["십의 자리의 숫자를 $x$, 일의 자리의 숫자를 $y$라 하면 처음 수는 $10x + y$예요.", `바꾼 수는 $10y + x$예요. $10y + x = (10x + y) ${bigger ? "+" : "-"} ${diff}$`],
          explain: `십의 자리의 숫자를 $x$, 일의 자리의 숫자를 $y$라 하면 ${josa(`$x + y = ${a + b}$`, "이고/고")}, ${josa(`$10y + x = (10x + y) ${bigger ? "+" : "-"} ${diff}$`, "이에요/예요")}. 둘째 식을 정리하면 $9y - 9x = ${bigger ? diff : -diff}$, 곧 ${josa(`$y - x = ${(swapped - orig) / 9}$`, "이에요/예요")}. 두 식을 풀면 $x = ${a}$, ${josa(`$y = ${b}$`, "이라서/라서")} 처음 수는 ${josa(orig, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "quiz-score",
      title: "맞힌 문제 수",
      level: 2,
      make: (r) => {
        const N = r.pick([10, 15, 20, 25]);
        const plus = r.pick([3, 4, 5, 10]);
        const minus = r.pick([1, 2, 3]);
        const x = r.int(Math.ceil(N / 2), N - 2);
        const y = N - x;
        const T = plus * x - minus * y;
        need(minus < plus && T > 0);
        const who = r.pick(NAMES);
        const askRight = r.bool(0.7);
        return numeric({
          prompt: `퀴즈 대회에서 한 문제를 맞히면 ${plus}점을 얻고, 틀리면 ${minus}점을 잃어요. ${josa(who, "이/가")} ${N}문제를 모두 풀어 ${T}점을 얻었다면, ${askRight ? "맞힌" : "틀린"} 문제는 몇 개일까요?`,
          answer: askRight ? x : y,
          unit: "개",
          hints: ["맞힌 문제를 $x$개, 틀린 문제를 $y$개라 해요.", `$x + y = ${N}$, ${josa(`$${plus}x - ${minus === 1 ? "" : minus}y = ${T}$`, "을/를")} 풀어요.`],
          explain: `맞힌 문제를 $x$개, 틀린 문제를 $y$개라 하면 $x + y = ${N}$, ${josa(`$${plus}x - ${minus === 1 ? "" : minus}y = ${T}$`, "이에요/예요")}. ${minus === 1 ? "두 식을 더하면" : `첫째 식에 ${josa(minus, "을/를")} 곱해 둘째 식과 더하면`} $${plus + minus}x = ${T + minus * N}$이므로 $x = ${x}$, ${josa(`$y = ${y}$`, "이에요/예요")}. ${askRight ? "맞힌" : "틀린"} 문제는 ${askRight ? x : y}개예요.`,
        });
      },
    },
    {
      id: "rectangle",
      title: "직사각형의 가로와 세로",
      level: 2,
      make: (r) => {
        const k = r.pick([1, 1, 2, 3]);
        const d = r.int(1, 9);
        const shorter = k > 1 && r.bool();
        const h = r.int(3, 15);
        const w = k * h + (shorter ? -d : d);
        need(w > h && w <= 40);
        const P = 2 * (w + h);
        const rel = k === 1 ? `세로의 길이보다 ${d} cm 길어요` : `세로의 길이의 ${k}배보다 ${d} cm ${shorter ? "짧아요" : "길어요"}`;
        const second = `x = ${k === 1 ? "" : k}y ${shorter ? "-" : "+"} ${d}`;
        const askW = r.bool(0.6);
        return numeric({
          prompt: `둘레의 길이가 ${P} cm인 직사각형이 있어요. 가로의 길이는 ${rel}. 이 직사각형의 ${askW ? "가로" : "세로"}의 길이는 몇 cm일까요?`,
          answer: askW ? w : h,
          unit: "cm",
          hints: ["가로의 길이를 $x$ cm, 세로의 길이를 $y$ cm라 해요.", `둘레에서 $2x + 2y = ${P}$, 길이의 관계에서 ${josa(`$${second}$`, "이/가")} 나와요.`],
          explain: `가로를 $x$ cm, 세로를 $y$ cm라 하면 $2x + 2y = ${P}$, 곧 ${josa(`$x + y = ${P / 2}$`, "이고/고")} ${josa(`$${second}$`, "이에요/예요")}. 둘째 식을 첫째 식에 넣으면 $${k + 1}y ${shorter ? "-" : "+"} ${d} = ${P / 2}$에서 $y = ${h}$, ${josa(`$x = ${w}$`, "이에요/예요")}. ${askW ? "가로" : "세로"}의 길이는 ${askW ? w : h} cm예요.`,
        });
      },
    },
    {
      id: "hiking",
      title: "거리·속력·시간",
      level: 3,
      make: (r) => {
        const v1 = r.pick([2, 3]);
        const v2 = r.pick([4, 5, 6]);
        const u = r.int(2, 9);
        const d = r.int(2, 12);
        const mins = (60 * u) / v1 + (60 * d) / v2;
        need(Number.isInteger(mins) && mins % 10 === 0 && u !== d && mins <= 330);
        const D = u + d;
        const L = lcm(v1, v2);
        const rhs = (L * mins) / 60;
        const askUp = r.bool(0.6);
        const T = dfrac(mins, 60);
        return numeric({
          prompt: `등산을 하는데 올라갈 때는 시속 ${v1} km로, 내려올 때는 다른 길을 시속 ${v2} km로 걸었어요. 걸은 거리는 모두 ${D} km이고 걸린 시간은 모두 ${josa(duration(mins), "이에요/예요")}. ${askUp ? "올라간" : "내려온"} 거리는 몇 km일까요?`,
          answer: askUp ? u : d,
          unit: "km",
          hints: ["올라간 거리를 $x$ km, 내려온 거리를 $y$ km라 해요. (시간) = (거리) ÷ (속력)이에요.", `${mins % 60 === 0 ? "" : `단위를 맞춰요. ${duration(mins)}은 $${T}$시간이에요. `}거리의 합으로 식 하나, 시간의 합으로 식 하나를 세워요.`],
          explain: `올라간 거리를 $x$ km, 내려온 거리를 $y$ km라 하면 $x + y = ${D}$, $\\dfrac{x}{${v1}} + \\dfrac{y}{${v2}} = ${T}$${josaOnly(reduce(mins, 60)[0], "이에요/예요")}. 둘째 식의 양변에 ${josa(L, "을/를")} 곱하면 ${josa(`$${L / v1}x + ${L / v2 === 1 ? "" : L / v2}y = ${rhs}$`, "이에요/예요")}. 두 식을 풀면 $x = ${u}$, ${josa(`$y = ${d}$`, "이에요/예요")}. ${askUp ? "올라간" : "내려온"} 거리는 ${askUp ? u : d} km예요.`,
        });
      },
    },
    {
      id: "lake",
      title: "호수 둘레 돌기",
      level: 3,
      make: (r) => {
        const b = r.pick([50, 60, 70, 80, 90]);
        const a = b + r.pick([10, 20, 30, 40, 50]);
        const t1 = r.int(5, 20);
        const L = (a + b) * t1;
        const t2 = L / (a - b);
        need(Number.isInteger(t2) && t2 <= 120 && L >= 1000 && L <= 3600 && L % 100 === 0);
        const [fast, slow] = two(r);
        const askFast = r.bool(0.6);
        return numeric({
          prompt: `둘레가 ${comma(L)} m인 호수의 같은 곳에서 ${josa(fast, "과/와")} ${josa(slow, "이/가")} 동시에 출발해요. 서로 반대 방향으로 돌면 ${t1}분 후에 처음 만나고, 같은 방향으로 돌면 ${t2}분 후에 ${josa(fast, "이/가")} ${josa(slow, "을/를")} 처음 따라잡아요. ${askFast ? fast : slow}의 속력은 분속 몇 m일까요?`,
          answer: askFast ? a : b,
          unit: "m",
          hints: [`${fast}의 속력을 분속 $x$ m, ${slow}의 속력을 분속 $y$ m라 해요.`, "반대 방향이면 두 사람이 간 거리의 **합**이, 같은 방향이면 간 거리의 **차**가 호수 한 바퀴예요."],
          explain: `${fast}의 속력을 분속 $x$ m, ${slow}의 속력을 분속 $y$ m라 하면 $${t1}x + ${t1}y = ${L}$, $${t2}x - ${t2}y = ${L}$이에요. 각각 나누면 $x + y = ${a + b}$, ${josa(`$x - y = ${a - b}$`, "이에요/예요")}. 두 식을 더하면 $2x = ${2 * a}$에서 $x = ${a}$, ${josa(`$y = ${b}$`, "이에요/예요")}. ${askFast ? fast : slow}의 속력은 분속 ${askFast ? a : b} m예요.`,
        });
      },
    },
  ],
};
export default set;
