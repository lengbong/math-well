import type { PracticeSet } from "@/content/types";
import { gcd, josaOnly, need, num, numeric, pickOne, round, type Rng } from "@/lib/practice";

const seg = (s: string) => `\\overline{${s}}`;
const is = (x: number) => josaOnly(x, "이에요/예요");
const INTRO = `$\\triangle ABC$에서 변 $AB$, $AC$ 위의 점 D, E에 대하여 $${seg("BC")} \\parallel ${seg("DE")}$예요.`;
/** 서로소인 두 수 m, n(1 ≤ m, n ≤ 5, 서로 다름) */
function coprime(r: Rng): [number, number] {
  const m = r.int(1, 5);
  const n = r.int(1, 5);
  need(m !== n && gcd(m, n) === 1);
  return [m, n];
}
const ORD = ["첫째", "둘째", "셋째", "넷째", "다섯째", "여섯째", "일곱째", "여덟째", "아홉째", "열째"];

const set: PracticeSet = {
  conceptId: "m2-parallel-line-ratio",
  templates: [
    {
      id: "part-part",
      title: "나뉜 선분의 길이",
      level: 1,
      make: (r) => {
        const [m, n] = coprime(r);
        const u = r.int(1, 5);
        const v = r.int(1, 5);
        need(u !== v);
        const val: Record<string, number> = { AD: m * u, DB: n * u, AE: m * v, EC: n * v };
        const ask = r.pick(["AD", "DB", "AE", "EC"]);
        const shown = ["AD", "DB", "AE", "EC"].filter((k) => k !== ask);
        const t = (k: string) => (k === ask ? seg(k) : String(val[k]));
        const cross = ask === "AD" || ask === "EC" ? val.DB * val.AE : val.AD * val.EC;
        const coef = ask === "AD" ? val.EC : ask === "EC" ? val.AD : ask === "DB" ? val.AE : val.DB;
        return numeric({
          prompt: `${INTRO} ${shown.map((k) => `$${seg(k)} = ${val[k]}$`).join(", ")}일 때 $${seg(ask)}$의 길이는 얼마일까요?`,
          answer: val[ask],
          hints: ["평행선은 두 변을 같은 비로 나눠요.", `$${seg("AD")} : ${seg("DB")} = ${seg("AE")} : ${seg("EC")}$에 아는 길이를 넣어요.`],
          explain: `$${seg("AD")} : ${seg("DB")} = ${seg("AE")} : ${seg("EC")}$이므로 $${t("AD")} : ${t("DB")} = ${t("AE")} : ${t("EC")}$이고, $${coef} \\times ${seg(ask)} = ${cross}$에서 $${seg(ask)} = ${val[ask]}$${is(val[ask])}.`,
        });
      },
    },
    {
      id: "three-lines",
      title: "평행한 세 직선 사이의 선분",
      level: 1,
      make: (r) => {
        const [m, n] = coprime(r);
        const u = r.int(1, 5);
        const v = r.int(2, 6);
        need(u !== v);
        const [a, b, c, d] = [m * u, n * u, m * v, n * v];
        const askTop = r.bool();
        const ans = askTop ? c : d;
        return numeric({
          prompt: `평행한 세 직선이 두 직선과 만나요. 한 직선에 생긴 두 선분의 길이는 위부터 ${a}, ${b}이고, 다른 직선에 생긴 두 선분의 길이는 위부터 ${askTop ? `$x$, ${d}${is(d)}` : `${c}, $x$예요`}. $x$의 값은 얼마일까요?`,
          answer: ans,
          hints: ["평행선 사이에 생기는 선분의 길이의 비는 같아요.", `$${a} : ${b}$${josaOnly(b, "과/와")} 같은 비가 되도록 비례식을 세워요.`],
          explain: `평행선 사이의 선분의 길이의 비는 같으므로 $${a} : ${b} = ${askTop ? `x : ${d}` : `${c} : x`}$이고, $${askTop ? b : a} \\times x = ${askTop ? a * d : b * c}$에서 $x = ${ans}$${is(ans)}.`,
        });
      },
    },
    {
      id: "whole-base",
      title: "평행한 선분의 길이",
      level: 1,
      make: (r) => {
        const [a, b] = coprime(r);
        const [m, n] = a < b ? [a, b] : [b, a];
        const u = r.int(1, 5);
        const w = r.int(2, 6);
        need(u !== w);
        const side = r.pick([
          { part: "AD", whole: "AB" },
          { part: "AE", whole: "AC" },
        ]);
        const askDE = r.bool(0.6);
        const [gName, gv, aName, av] = askDE ? ["BC", n * w, "DE", m * w] : ["DE", m * w, "BC", n * w];
        return numeric({
          prompt: `${INTRO} $${seg(side.part)} = ${m * u}$, $${seg(side.whole)} = ${n * u}$, $${seg(gName)} = ${gv}$일 때 $${seg(aName)}$의 길이는 얼마일까요?`,
          answer: av,
          hints: ["$\\triangle ADE$와 $\\triangle ABC$는 닮은 삼각형이에요.", `$${seg(side.part)} : ${seg(side.whole)} = ${seg("DE")} : ${seg("BC")}$예요.`],
          explain: `$${seg(side.part)} : ${seg(side.whole)} = ${seg("DE")} : ${seg("BC")}$이므로 $${m * u} : ${n * u} = ${askDE ? `${seg("DE")} : ${gv}` : `${gv} : ${seg("BC")}`}$이고, $${askDE ? n * u : m * u} \\times ${seg(aName)} = ${askDE ? m * u * gv : n * u * gv}$에서 $${seg(aName)} = ${av}$${is(av)}.`,
        });
      },
    },
    {
      id: "trap",
      title: "함정 조심: DE와 BC",
      level: 2,
      make: (r) => {
        const [m, k] = coprime(r);
        const n = m + k;
        const u = r.int(1, 4);
        const w = r.int(2, 6);
        need(u !== w);
        const askBC = r.bool(0.6);
        const [gName, gv, aName, av] = askBC ? ["DE", m * w, "BC", n * w] : ["BC", n * w, "DE", m * w];
        const wrong = askBC ? round((k * u * gv) / (m * u)) : round((m * u * gv) / (k * u));
        return numeric({
          prompt: `${INTRO} $${seg("AD")} = ${m * u}$, $${seg("DB")} = ${k * u}$, $${seg(gName)} = ${gv}$일 때 $${seg(aName)}$의 길이는 얼마일까요?`,
          answer: av,
          hints: ["$\\overline{DE}$와 $\\overline{BC}$는 삼각형의 변이에요. 짝이 되는 것은 $\\overline{AD} : \\overline{DB}$가 아니라 $\\overline{AD} : \\overline{AB}$예요.", `먼저 $${seg("AB")} = ${m * u} + ${k * u}$${josaOnly(k * u, "을/를")} 구해요.`],
          explain:
            `$${seg("AB")} = ${m * u} + ${k * u} = ${n * u}$${is(n * u)}. $${seg("AD")} : ${seg("AB")} = ${seg("DE")} : ${seg("BC")}$이므로 $${m * u} : ${n * u} = ${askBC ? `${gv} : ${seg("BC")}` : `${seg("DE")} : ${gv}`}$에서 $${seg(aName)} = ${av}$${is(av)}.` +
            (Number.isInteger(wrong) && wrong !== av ? ` ($${m * u} : ${k * u}$로 풀어 ${wrong}${josaOnly(wrong, "이라고/라고")} 하면 틀려요.)` : ""),
        });
      },
    },
    {
      id: "parallel-check",
      title: "평행한지 알아보기",
      level: 2,
      make: (r) => {
        const parallel = r.bool();
        let ad: number, db: number, ae: number, ec: number;
        if (parallel) {
          const [m, n] = coprime(r);
          const u = r.int(1, 5);
          const v = r.int(1, 5);
          need(u !== v);
          [ad, db, ae, ec] = [m * u, n * u, m * v, n * v];
        } else {
          ad = r.int(2, 9);
          db = r.int(2, 9);
          const d = r.int(1, 4);
          [ae, ec] = r.bool(0.6) ? [ad + d, db + d] : [r.int(2, 12), r.int(2, 12)];
          need(ad !== db && ad * ec !== db * ae && ae !== ad);
        }
        const g1 = gcd(ad, db);
        const g2 = gcd(ae, ec);
        const r1 = `${ad / g1} : ${db / g1}`;
        const r2 = `${ae / g2} : ${ec / g2}`;
        const simp = (x: number, y: number, g: number, rr: string, ro = false) => (g === 1 ? `$${x} : ${y}$` : `$${x} : ${y} = ${rr}$`) + (ro ? josaOnly(y / g, "으로/로") : "");
        return pickOne({
          prompt: `$\\triangle ABC$의 변 $AB$, $AC$ 위에 점 D, E가 있어요. $${seg("AD")} = ${ad}$, $${seg("DB")} = ${db}$, $${seg("AE")} = ${ae}$, $${seg("EC")} = ${ec}$일 때, 선분 $DE$는 변 $BC$와 평행할까요?`,
          choices: ["평행해요", "평행하지 않아요"],
          correct: parallel ? "평행해요" : "평행하지 않아요",
          hints: ["두 변이 같은 비로 나뉘면 평행해요.", "$\\overline{AD} : \\overline{DB}$와 $\\overline{AE} : \\overline{EC}$를 각각 가장 간단한 자연수의 비로 고쳐 견줘요."],
          explain: parallel
            ? `$${seg("AD")} : ${seg("DB")}$는 ${simp(ad, db, g1, r1)}, $${seg("AE")} : ${seg("EC")}$는 ${simp(ae, ec, g2, r2, true)} 두 비가 같아요. 두 변을 같은 비로 나누니 $${seg("DE")} \\parallel ${seg("BC")}$예요.`
            : `$${seg("AD")} : ${seg("DB")}$는 ${simp(ad, db, g1, r1)}, $${seg("AE")} : ${seg("EC")}$는 ${simp(ae, ec, g2, r2, true)} 두 비가 서로 달라요. 그래서 평행하지 않아요.${ae - ad === ec - db ? " 길이가 똑같이 늘었다고 비가 같은 것은 아니에요." : ""}`,
        });
      },
    },
    {
      id: "whole-part",
      title: "전체와 부분을 섞어 쓰기",
      level: 2,
      make: (r) => {
        const [m, k] = coprime(r);
        const n = m + k;
        const u = r.int(1, 4);
        const v = r.int(1, 5);
        need(u !== v);
        const flip = r.bool();
        // flip이면 변 AC 쪽의 전체·부분을 주고 DB를 묻는다
        const [w1, p1, w2, ask, rest] = flip ? ["AC", "AE", "AB", "DB", "AD"] : ["AB", "AD", "AC", "EC", "AE"];
        return numeric({
          prompt: `${INTRO} $${seg(w1)} = ${n * u}$, $${seg(p1)} = ${m * u}$, $${seg(w2)} = ${n * v}$일 때 $${seg(ask)}$의 길이는 얼마일까요?`,
          answer: k * v,
          hints: [`$${seg(w1)} : ${seg(p1)} = ${seg(w2)} : ${seg(rest)}$로 $${seg(rest)}$부터 구해요.`, `$${seg(ask)}$는 $${seg(w2)}$에서 $${seg(rest)}$를 뺀 길이예요.`],
          explain: `$${seg(w1)} : ${seg(p1)} = ${seg(w2)} : ${seg(rest)}$이므로 $${n * u} : ${m * u} = ${n * v} : ${seg(rest)}$에서 $${seg(rest)} = ${m * v}$${is(m * v)}. 그래서 $${seg(ask)} = ${n * v} - ${m * v} = ${k * v}$${is(k * v)}.`,
        });
      },
    },
    {
      id: "three-lines-total",
      title: "평행선 사이: 전체 길이가 주어질 때",
      level: 2,
      make: (r) => {
        const [m, n] = coprime(r);
        const u = r.int(1, 4);
        const v = r.int(2, 6);
        need(u !== v);
        const askTop = r.bool();
        const ans = askTop ? m * v : n * v;
        return numeric({
          prompt: `평행한 세 직선 $l$, $m$, $n$이 두 직선과 만나요. 한 직선에 생긴 두 선분의 길이는 위부터 ${m * u}, ${n * u}이고, 다른 직선이 $l$과 $n$ 사이에 놓인 부분의 전체 길이는 ${(m + n) * v}${josaOnly((m + n) * v, "이에요/예요")}. 이 직선에서 ${askTop ? "위쪽($l$과 $m$ 사이)" : "아래쪽($m$과 $n$ 사이)"} 선분의 길이는 얼마일까요?`,
          answer: ans,
          hints: [`다른 직선도 위부터 $${m * u} : ${n * u}$의 비로 나뉘어요.`, `전체를 $${m} + ${n} = ${m + n}$묶음으로 보고 한 묶음의 길이를 구해요.`],
          explain: `두 선분의 길이의 비는 $${m * u} : ${n * u}${u === 1 ? "" : ` = ${m} : ${n}`}$${is(u === 1 ? n * u : n)}. 전체 ${(m + n) * v}${josaOnly((m + n) * v, "을/를")} $${m} : ${n}$${josaOnly(n, "으로/로")} 나누면 한 묶음이 $${(m + n) * v} \\div ${m + n} = ${v}$이므로 위쪽은 ${m * v}, 아래쪽은 ${n * v}${is(n * v)}. 구하는 길이는 ${ans}${is(ans)}.`,
        });
      },
    },
    {
      id: "notebook-lines",
      title: "공책 줄로 띠 나누기",
      level: 2,
      make: (r) => {
        const k = r.int(3, 9);
        const t = r.pick([1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5]);
        const L = round(k * t);
        const i = r.int(1, k - 1);
        const j = r.int(i + 1, k + 1);
        need(j - i < k && j - i >= 1);
        const ans = round((j - i) * t);
        return numeric({
          prompt: `간격이 같은 공책 줄 위에 길이가 ${num(L)} cm인 종이 띠를 비스듬히 놓았더니, 한쪽 끝은 ${ORD[0]} 줄에, 다른 쪽 끝은 ${ORD[k]} 줄에 닿았어요. 이 띠에서 ${ORD[i - 1]} 줄과 ${ORD[j - 1]} 줄 사이에 놓인 부분의 길이는 몇 cm일까요?${Number.isInteger(ans) ? "" : " 소수로 답하세요."}`,
          answer: ans,
          unit: "cm",
          hints: ["간격이 같은 평행선은 어떤 선분이든 똑같은 길이로 나눠요.", `${ORD[0]} 줄부터 ${ORD[k]} 줄까지는 ${k}칸이에요. 띠가 몇 도막으로 나뉘는지 세어 봐요.`],
          explain: `줄 사이의 칸은 ${k}개이므로 띠는 길이가 같은 ${k}도막으로 나뉘고, 한 도막은 $${num(L)} \\div ${k} = ${num(t)}\\text{ (cm)}$예요. ${ORD[i - 1]} 줄과 ${ORD[j - 1]} 줄 사이는 ${j - i}칸이므로 $${num(t)} \\times ${j - i} = ${num(ans)}\\text{ (cm)}$예요.`,
        });
      },
    },
    {
      id: "trapezoid",
      title: "사다리꼴 속의 평행선",
      level: 3,
      make: (r) => {
        const [m, n] = coprime(r);
        const s = m + n;
        const p = r.int(1, 6) * s;
        const q = r.int(2, 9) * s;
        need(p < q);
        const eg = (q * m) / s;
        const gf = (p * n) / s;
        return numeric({
          prompt: `$${seg("AD")} \\parallel ${seg("BC")}$인 사다리꼴 ABCD에서 $${seg("AD")} = ${p}$, $${seg("BC")} = ${q}$${is(q)}. 변 $AB$ 위의 점 E는 $${seg("AE")} : ${seg("EB")} = ${m} : ${n}$이고, 점 E를 지나 변 $BC$에 평행한 직선이 변 $DC$와 만나는 점을 F라고 할 때, $${seg("EF")}$의 길이는 얼마일까요?`,
          answer: eg + gf,
          hints: ["대각선 $AC$를 그어 $\\overline{EF}$와 만나는 점을 G라고 해 보세요. 삼각형 두 개로 나뉘어요.", `$\\triangle ABC$에서 $${seg("EG")} : ${seg("BC")} = ${seg("AE")} : ${seg("AB")}$, $\\triangle ACD$에서 $${seg("GF")} : ${seg("AD")} = ${seg("CF")} : ${seg("CD")}$예요.`],
          explain:
            `대각선 $AC$와 $${seg("EF")}$의 교점을 G라고 해요. $\\triangle ABC$에서 $${seg("EG")} \\parallel ${seg("BC")}$이므로 $${seg("EG")} : ${q} = ${seg("AE")} : ${seg("AB")} = ${m} : ${s}$, $${seg("EG")} = ${eg}$${is(eg)}. ` +
            `평행선 사이의 선분의 길이의 비에서 $${seg("DF")} : ${seg("FC")} = ${m} : ${n}$이므로 $\\triangle ACD$에서 $${seg("GF")} : ${p} = ${seg("CF")} : ${seg("CD")} = ${n} : ${s}$, $${seg("GF")} = ${gf}$${is(gf)}. 따라서 $${seg("EF")} = ${eg} + ${gf} = ${eg + gf}$${is(eg + gf)}.`,
        });
      },
    },
    {
      id: "perimeter",
      title: "닮은 삼각형의 둘레",
      level: 3,
      make: (r) => {
        const [m, k] = coprime(r);
        const n = m + k;
        const t = r.int(2, 9);
        const askBig = r.bool();
        const [gName, gv, aName, av] = askBig ? ["ADE", m * t, "ABC", n * t] : ["ABC", n * t, "ADE", m * t];
        return numeric({
          prompt: `${INTRO} $${seg("AD")} : ${seg("DB")} = ${m} : ${k}$이고 $\\triangle ${gName}$의 둘레의 길이가 ${gv}일 때, $\\triangle ${aName}$의 둘레의 길이는 얼마일까요?`,
          answer: av,
          hints: [`$${seg("AD")} : ${seg("AB")}$는 $${m} : ${k}$${josaOnly(k, "이/가")} 아니에요. $${seg("AB")}$는 $${seg("AD")}$와 $${seg("DB")}$를 더한 길이예요.`, "$\\triangle ADE$와 $\\triangle ABC$는 닮은 삼각형이고, 둘레의 길이의 비는 닮음비와 같아요."],
          explain: `$\\triangle ADE \\backsim \\triangle ABC$이고 닮음비는 $${seg("AD")} : ${seg("AB")} = ${m} : ${m} + ${k} = ${m} : ${n}$${is(n)}. 둘레의 길이의 비도 $${m} : ${n}$이므로 $${m} : ${n} = ${askBig ? `${gv} : x` : `x : ${gv}`}$에서 $x = ${av}$${is(av)}.`,
        });
      },
    },
  ],
};
export default set;
