import type { PracticeSet } from "@/content/types";
import { choice, comma, josa, josaOnly, lcm, linear, need, numeric, term } from "@/lib/practice";

const NAMES = ["하린", "준우", "서아", "도윤", "지유", "민재", "나은", "시후"];
/** 일차식 ax + b */
const lin = (a: number, b: number) => linear([[a, "x"], [b, ""]]);

const set: PracticeSet = {
  conceptId: "m1-linear-equation-application",
  templates: [
    {
      id: "some-number",
      title: "어떤 수 구하기",
      level: 1,
      make: (r) => {
        const a = r.int(2, 4);
        const c = a + r.int(1, 3);
        const x = r.int(2, 15);
        const b = r.int(1, 12);
        const d = (c - a) * x - b;
        need(d >= 1 && d <= 20 && b !== d);
        return numeric({
          prompt: `어떤 수의 ${a}배에 ${josa(b, "을/를")} 더한 수는 그 수의 ${c}배에서 ${josa(d, "을/를")} 뺀 수와 같아요. 어떤 수는 얼마일까요?`,
          answer: x,
          hints: ["어떤 수를 $x$로 놓아요.", `'${a}배에 ${josa(b, "을/를")} 더한 수'는 $${lin(a, b)}$, '${c}배에서 ${josa(d, "을/를")} 뺀 수'는 $${lin(c, -d)}$ 꼴이에요.`],
          explain: `어떤 수를 $x$라 하면 $${lin(a, b)} = ${lin(c, -d)}$ 꼴의 방정식이 돼요. 이항하면 $${term(a - c, "x")} = ${-d - b}$이므로 ${josa(`$x = ${x}$`, "이에요/예요")}. 확인: 양변이 모두 ${josa(`$${a * x + b}$`, "으로/로")} 같아요.`,
        });
      },
    },
    {
      id: "sum-and-difference",
      title: "합과 차가 주어진 두 양",
      level: 1,
      make: (r) => {
        const kind = r.int(0, 2);
        const askBig = r.bool();
        if (kind === 0) {
          const x = r.int(7, 15);
          const k = r.int(2, 6);
          const total = 2 * x + k;
          return numeric({
            prompt: `형과 동생의 나이를 더하면 ${total}살이고, 형이 동생보다 ${k}살 많아요. ${askBig ? "형" : "동생"}은 몇 살일까요?`,
            answer: askBig ? x + k : x,
            unit: "살",
            hints: ["동생의 나이를 $x$살로 놓으면 형은 $(x + " + k + ")$살이에요.", "두 사람의 나이를 더한 식이 합과 같다고 놓아요."],
            explain: `동생을 $x$살이라 하면 $x + (x + ${k}) = ${total}$, 곧 $2x = ${total - k}$이므로 ${josa(`$x = ${x}$`, "이에요/예요")}. 동생은 ${x}살, 형은 ${x + k}살이에요.`,
          });
        }
        if (kind === 1) {
          const x = r.int(8, 40);
          const k = r.int(2, 14);
          const total = 2 * x + k;
          return numeric({
            prompt: `길이가 ${total} cm인 리본을 두 도막으로 잘랐더니 긴 도막이 짧은 도막보다 ${k} cm 길었어요. ${askBig ? "긴" : "짧은"} 도막의 길이는 몇 cm일까요?`,
            answer: askBig ? x + k : x,
            unit: "cm",
            hints: ["짧은 도막의 길이를 $x$ cm로 놓으면 긴 도막은 $(x + " + k + ")$ cm예요.", "두 도막을 이으면 처음 리본의 길이가 돼요."],
            explain: `짧은 도막을 $x$ cm라 하면 $x + (x + ${k}) = ${total}$, 곧 $2x = ${total - k}$이므로 ${josa(`$x = ${x}$`, "이에요/예요")}. 짧은 도막은 ${x} cm, 긴 도막은 ${x + k} cm예요.`,
          });
        }
        const x = r.int(9, 16);
        const k = r.int(1, 6);
        const total = 2 * x + k;
        return numeric({
          prompt: `${r.pick(NAMES)}네 반 학생은 모두 ${total}명이고, 남학생이 여학생보다 ${k}명 많아요. ${askBig ? "남학생" : "여학생"}은 몇 명일까요?`,
          answer: askBig ? x + k : x,
          unit: "명",
          hints: ["여학생 수를 $x$명으로 놓으면 남학생은 $(x + " + k + ")$명이에요.", "남학생 수와 여학생 수를 더하면 반 전체 학생 수예요."],
          explain: `여학생을 $x$명이라 하면 $x + (x + ${k}) = ${total}$, 곧 $2x = ${total - k}$이므로 ${josa(`$x = ${x}$`, "이에요/예요")}. 여학생은 ${x}명, 남학생은 ${x + k}명이에요.`,
        });
      },
    },
    {
      id: "consecutive",
      title: "연속하는 수",
      level: 1,
      make: (r) => {
        const kind = r.int(0, 3);
        if (kind === 0 || kind === 3) {
          // 연속하는 세 자연수 / 세 짝수
          const step = kind === 0 ? 1 : 2;
          const x = kind === 0 ? r.int(5, 40) : 2 * r.int(3, 20);
          const total = 3 * x + 3 * step;
          const which = r.pick(["가장 작은 수", "가운데 수", "가장 큰 수"]);
          const idx = ["가장 작은 수", "가운데 수", "가장 큰 수"].indexOf(which);
          const nums = [x, x + step, x + 2 * step];
          return numeric({
            prompt: `연속하는 세 ${kind === 0 ? "자연수" : "짝수"}의 합이 ${josa(total, "이에요/예요")}. 세 수 가운데 ${which}는 얼마일까요?`,
            answer: nums[idx],
            hints: [`가장 작은 수를 $x$로 놓으면 세 수는 $x$, $x + ${step}$, $x + ${2 * step}$ 꼴이에요.`, "방정식의 해가 곧 답인지, 문제가 물은 수가 무엇인지 다시 읽어요."],
            explain: `가장 작은 수를 $x$라 하면 $x + (x + ${step}) + (x + ${2 * step}) = ${total}$, 곧 $3x + ${3 * step} = ${total}$이므로 ${josa(`$x = ${x}$`, "이에요/예요")}. 세 수는 ${nums[0]}, ${nums[1]}, ${josa(nums[2], "이고/이고")} ${which}는 ${josa(nums[idx], "이에요/예요")}.`,
          });
        }
        // 연속하는 두 짝수 / 두 홀수
        const even = kind === 1;
        const x = even ? 2 * r.int(4, 30) : 2 * r.int(4, 30) + 1;
        const total = 2 * x + 2;
        const big = r.bool();
        return numeric({
          prompt: `연속하는 두 ${even ? "짝수" : "홀수"}의 합이 ${josa(total, "이에요/예요")}. 두 수 가운데 ${big ? "큰" : "작은"} 수는 얼마일까요?`,
          answer: big ? x + 2 : x,
          hints: [`연속하는 두 ${even ? "짝수" : "홀수"}는 2만큼 차이 나요. 작은 수를 $x$로 놓으면 큰 수는 $x + 2$예요.`, "방정식을 푼 다음, 문제가 물은 수가 무엇인지 다시 읽어요."],
          explain: `작은 수를 $x$라 하면 $x + (x + 2) = ${total}$, 곧 $2x = ${total - 2}$이므로 ${josa(`$x = ${x}$`, "이에요/예요")}. 두 수는 ${x}, ${josa(x + 2, "이고/이고")} ${big ? "큰" : "작은"} 수는 ${josa(big ? x + 2 : x, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "set-up-equation",
      title: "알맞은 방정식 세우기",
      level: 2,
      make: (r) => {
        const [first, second] = r.pick([["사과", "귤"], ["복숭아", "자두"], ["빵", "우유"], ["초콜릿", "사탕"], ["컵케이크", "쿠키"]] as const);
        const unit = "개";
        const p = r.int(6, 15) * 100;
        const q = r.int(3, 9) * 100;
        const n = r.int(8, 15);
        const k = r.int(2, n - 2);
        need(p > q);
        const total = p * k + q * (n - k);
        const askFirst = r.bool();
        const [px, qx] = askFirst ? [p, q] : [q, p];
        return choice(r, {
          prompt: `한 ${unit}에 ${comma(p)}원인 ${first}${josaOnly(first, "과/와")} ${q}원인 ${josa(second, "을/를")} 합해서 ${n}${unit} 사고 ${comma(total)}원을 냈어요. ${askFirst ? first : second}의 수를 $x$로 놓을 때 알맞은 방정식은 무엇일까요?`,
          correct: `$${px}x + ${qx}(${n} - x) = ${total}$`,
          wrong: [`$${qx}x + ${px}(${n} - x) = ${total}$`, `$${px}x + ${qx}x = ${total}$`, `$${px}x + ${qx}(x - ${n}) = ${total}$`, `$${px} + ${qx}(${n} - x) = ${total}$`],
          hints: [`${askFirst ? first : second}${josaOnly(askFirst ? first : second, "이/가")} $x$${unit}이면 ${askFirst ? second : first}의 수는 $(${n} - x)$개예요.`, "(값) = (한 개의 값) × (개수)로 두 물건의 값을 각각 식으로 써서 더해요."],
          explain: `${askFirst ? first : second}의 값은 $${px}x$원, ${askFirst ? second : first}의 값은 $${qx}(${n} - x)$원이에요. 두 값을 더하면 ${comma(total)}원이므로 ${josa(`$${px}x + ${qx}(${n} - x) = ${total}$`, "이에요/예요")}. 풀면 ${josa(`$x = ${askFirst ? k : n - k}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "surplus-shortage",
      title: "남거나 모자랄 때",
      level: 2,
      make: (r) => {
        const thing = r.pick([["사탕", "개"], ["귤", "개"], ["공책", "권"], ["연필", "자루"], ["색종이", "장"]] as const);
        const [name, unit] = thing;
        const x = r.int(5, 15);
        const a = r.int(2, 7);
        const g = r.pick([1, 1, 2, 3]);
        const p = r.int(1, Math.min(12, g * x - 1));
        const q = g * x - p;
        need(q >= 1 && q <= 12 && p !== q);
        const total = a * x + p;
        const askPeople = r.bool();
        return numeric({
          prompt: `${name}${josaOnly(name, "을/를")} 학생들에게 나누어 주려고 해요. 한 학생에게 ${a}${unit}씩 주면 ${p}${unit}${josaOnly(unit, "이/가")} 남고, ${a + g}${unit}씩 주면 ${q}${unit}${josaOnly(unit, "이/가")} 모자라요. ${askPeople ? "학생은 모두 몇 명일까요?" : `${name}${josaOnly(name, "은/는")} 모두 몇 ${unit}일까요?`}`,
          answer: askPeople ? x : total,
          unit: askPeople ? "명" : unit,
          hints: ["학생 수를 $x$명으로 놓고, " + name + "의 수를 두 가지 방법으로 나타내요.", `${a}${unit}씩 주고 남으면 $${lin(a, p)}$, ${a + g}${unit}씩 주고 모자라면 $${lin(a + g, -q)}$ 꼴이에요.`],
          explain: `학생 수를 $x$명이라 하면 ${name}의 수는 하나이므로 $${lin(a, p)} = ${lin(a + g, -q)}$ 꼴의 방정식이 돼요. 이항하면 $${term(-g, "x")} = ${-q - p}$이므로 ${josa(`$x = ${x}$`, "이에요/예요")}. ${name}의 수는 $${a} \\times ${x} + ${p} = ${total}$(${unit})이고, $${a + g} \\times ${x} - ${q} = ${total}$${josaOnly(total, "으로/로")} 같아요.`,
        });
      },
    },
    {
      id: "age-multiple",
      title: "나이가 몇 배가 될 때",
      level: 2,
      make: (r) => {
        const k = r.pick([2, 3]);
        const x = r.int(2, 12);
        const child = r.int(6, 16);
        const parent = k * (child + x) - x;
        need(parent - child >= 24 && parent - child <= 38 && parent <= 55);
        const who = r.pick(["아버지", "어머니"]);
        const kid = r.pick(["아들", "딸"]);
        return numeric({
          prompt: `지금 ${who}는 ${parent}살, ${kid}${josaOnly(kid, "은/는")} ${child}살이에요. 몇 년 뒤에 ${who}의 나이가 ${kid} 나이의 ${k}배가 될까요?`,
          answer: x,
          unit: "년",
          hints: ["$x$년 뒤에는 두 사람 모두 $x$살씩 더 먹어요.", `$x$년 뒤 ${who}는 $(${parent} + x)$살, ${kid}${josaOnly(kid, "은/는")} $(${child} + x)$살이에요.`],
          explain: `$x$년 뒤라 하면 $${parent} + x = ${k}(${child} + x) = ${k * child} + ${k}x$ 꼴이에요. 이항하면 $${term(1 - k, "x")} = ${k * child - parent}$이므로 ${josa(`$x = ${x}$`, "이에요/예요")}. ${x}년 뒤 ${who}는 ${parent + x}살, ${kid}${josaOnly(kid, "은/는")} ${child + x}살이고 ${josa(`$${parent + x} = ${k} \\times ${child + x}$`, "이에요/예요")}.`,
        });
      },
    },
    {
      id: "savings-equal",
      title: "저금한 돈이 같아질 때",
      level: 2,
      make: (r) => {
        const x = r.int(3, 12);
        const a = r.int(2, 6) * 500;
        const b = a + r.int(1, 4) * 500;
        const low = r.int(4, 20) * 1000;
        const high = low + (b - a) * x;
        need(high <= 40000);
        const [n1, n2] = r.sample(NAMES, 2);
        return numeric({
          prompt: `지금 ${n1}의 저금통에는 ${comma(high)}원, ${n2}의 저금통에는 ${comma(low)}원이 들어 있어요. 다음 달부터 매달 ${n1}${josaOnly(n1, "은/는")} ${comma(a)}원씩, ${n2}${josaOnly(n2, "은/는")} ${comma(b)}원씩 넣는다면 몇 달 뒤에 두 저금통의 돈이 같아질까요?`,
          answer: x,
          unit: "달",
          hints: ["$x$달 뒤 두 사람의 돈을 각각 식으로 써요.", `${n1}: $${high} + ${a}x$(원), ${n2}: $${low} + ${b}x$(원)`],
          explain: `$x$달 뒤라 하면 $${high} + ${a}x = ${low} + ${b}x$ 꼴이에요. 이항하면 $${a - b}x = ${low - high}$이므로 ${josa(`$x = ${x}$`, "이에요/예요")}. ${x}달 뒤 두 사람 모두 ${comma(high + a * x)}원이 돼요.`,
        });
      },
    },
    {
      id: "round-trip",
      title: "같은 길을 다녀오기",
      level: 3,
      make: (r) => {
        if (r.bool(0.6)) {
          const va = r.pick([60, 70, 75, 80, 90]);
          const vb = r.pick([40, 45, 50, 60].filter((v) => v < va));
          const t1 = r.int(5, 30);
          const dist = va * t1;
          need(dist % vb === 0 && dist <= 3000);
          const t2 = dist / vb;
          const total = t1 + t2;
          need(total <= 90);
          const place = r.pick(["도서관", "공원", "학교", "체육관", "서점"]);
          const L = lcm(va, vb);
          return numeric({
            prompt: `집에서 ${place}까지 갈 때는 분속 ${va} m로, 같은 길을 돌아올 때는 분속 ${vb} m로 걸었더니 모두 ${total}분이 걸렸어요. 집에서 ${place}까지의 거리는 몇 m일까요?`,
            answer: dist,
            unit: "m",
            hints: ["구하려는 거리를 $x$ m로 놓아요. (시간) = (거리) ÷ (속력)이에요.", `갈 때 걸린 시간은 $\\frac{x}{${va}}$분, 올 때 걸린 시간은 $\\frac{x}{${vb}}$분이에요.`],
            explain: `거리를 $x$ m라 하면 $\\frac{x}{${va}} + \\frac{x}{${vb}} = ${total}$ 꼴의 방정식이 돼요. 양변에 ${josa(L, "을/를")} 곱하면 $${term(L / va, "x")} + ${term(L / vb, "x")} = ${total * L}$이므로 ${josa(`$x = ${dist}$`, "이에요/예요")}. 확인: 갈 때 ${t1}분, 올 때 ${t2}분으로 모두 ${total}분이에요.`,
          });
        }
        const va = r.pick([2, 3, 4]);
        const vb = r.pick([4, 5, 6].filter((v) => v > va));
        const L = lcm(va, vb);
        const dist = L * r.int(1, 2);
        const t1 = dist / va;
        const t2 = dist / vb;
        const total = t1 + t2;
        need(total <= 9);
        return numeric({
          prompt: `산 정상까지 같은 길을 올라갈 때는 시속 ${va} km, 내려올 때는 시속 ${vb} km로 걸었더니 모두 ${total}시간이 걸렸어요. 산 정상까지의 거리는 몇 km일까요?`,
          answer: dist,
          unit: "km",
          hints: ["구하려는 거리를 $x$ km로 놓아요. (시간) = (거리) ÷ (속력)이에요.", `올라갈 때 걸린 시간은 $\\frac{x}{${va}}$시간, 내려올 때 걸린 시간은 $\\frac{x}{${vb}}$시간이에요.`],
          explain: `거리를 $x$ km라 하면 $\\frac{x}{${va}} + \\frac{x}{${vb}} = ${total}$ 꼴의 방정식이 돼요. 양변에 ${josa(L, "을/를")} 곱하면 $${term(L / va, "x")} + ${term(L / vb, "x")} = ${total * L}$이므로 ${josa(`$x = ${dist}$`, "이에요/예요")}. 확인: 올라갈 때 ${t1}시간, 내려올 때 ${t2}시간으로 모두 ${total}시간이에요.`,
        });
      },
    },
    {
      id: "catch-up",
      title: "뒤따라가서 만나기",
      level: 3,
      make: (r) => {
        const a = r.pick([50, 60, 70, 80]);
        const b = r.pick([150, 180, 200, 210, 240, 250]);
        const m = r.int(4, 15);
        need((a * m) % (b - a) === 0);
        const x = (a * m) / (b - a);
        need(x >= 2 && x <= 15);
        const [n1, n2] = r.sample(NAMES, 2);
        return numeric({
          prompt: `${n1}${josaOnly(n1, "이/가")} 집을 나서 분속 ${a} m로 걸어간 지 ${m}분 뒤에, ${n2}${josaOnly(n2, "이/가")} 자전거를 타고 분속 ${b} m로 같은 길을 따라갔어요. ${n2}${josaOnly(n2, "은/는")} 출발한 지 몇 분 뒤에 ${n1}${josaOnly(n1, "을/를")} 만날까요?`,
          answer: x,
          unit: "분",
          hints: [`${n2}${josaOnly(n2, "이/가")} 출발한 지 $x$분 뒤에 만난다면, ${n1}${josaOnly(n1, "은/는")} $(x + ${m})$분 동안 걸었어요.`, "만날 때까지 두 사람이 간 거리는 같아요. (거리) = (속력) × (시간)"],
          explain: `${n2}${josaOnly(n2, "이/가")} 출발한 지 $x$분 뒤에 만난다고 하면 두 사람이 간 거리가 같으므로 $${a}(x + ${m}) = ${b}x$ 꼴이에요. 괄호를 풀면 $${a}x + ${a * m} = ${b}x$, 이항하면 $${a - b}x = ${-a * m}$이므로 ${josa(`$x = ${x}$`, "이에요/예요")}. 확인: 두 사람 모두 ${comma(b * x)} m를 갔어요.`,
        });
      },
    },
  ],
};

export default set;
