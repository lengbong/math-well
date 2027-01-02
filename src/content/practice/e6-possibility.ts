import type { PracticeSet } from "@/content/types";
import { josa, josaOnly, need, numeric, pickOne, range } from "@/lib/practice";

/** 가능성을 나타내는 말(작은 쪽부터) */
const WORDS = ["불가능하다", "~아닐 것 같다", "반반이다", "~일 것 같다", "확실하다"];
/** 전체 n 가운데 k만큼일 때의 말 */
const wordOf = (k: number, n: number) => WORDS[k === 0 ? 0 : 2 * k < n ? 1 : 2 * k === n ? 2 : k < n ? 3 : 4];
const HALF = "$\\frac{1}{2}$";
/** 전체 n 가운데 k가 반과 견주어 어떤지 풀어 쓴 말 */
function versusHalf(k: number, n: number): string {
  if (k === 0) return "하나도 없어요";
  if (k === n) return "전체와 같아요";
  if (2 * k === n) return "전체의 꼭 반이에요";
  const half = n % 2 === 0 ? `(${n / 2})` : "";
  return 2 * k < n ? `전체의 반${half}보다 적어요` : `전체의 반${half}보다 많아요`;
}

/** 맞는지 틀리는지 가리는 문항 풀 */
const FACTS: { s: string; ok: boolean; hint: string; explain: string }[] = [
  { s: "동전을 4번 던져 모두 그림면이 나왔다면, 다섯 번째에는 숫자면이 나올 가능성이 더 높다.", ok: false, hint: "동전이 앞에서 무엇이 나왔는지 기억할까요?", explain: "동전은 앞의 결과를 기억하지 못해요. 다섯 번째에도 그림면과 숫자면이 나올 가능성은 똑같이 '반반이다'예요." },
  { s: "분홍이 나올 가능성이 '반반이다'인 회전판을 10번 돌리면 분홍이 꼭 5번 나온다.", ok: false, hint: "가능성은 '몇 번 나온다'는 약속일까요?", explain: "가능성은 얼마나 일어나기 쉬운지를 나타낼 뿐, 몇 번 나온다는 약속이 아니에요. 10번 돌리면 분홍이 7번 나올 수도, 4번 나올 수도 있어요." },
  { s: "일이 일어날 가능성을 수로 나타내면 1보다 큰 수가 될 수도 있다.", ok: false, hint: "가능성은 전체 가운데 그 결과가 차지하는 몫이에요.", explain: "전체를 다 차지하면 1이고, 전체보다 더 많이 차지할 수는 없어요. 그래서 가능성은 0부터 1까지의 수로만 나타내요." },
  { s: "절대로 일어나지 않는 일의 가능성을 수로 나타내면 0이다.", ok: true, hint: "'불가능하다'를 수로 나타내면 얼마였나요?", explain: "절대로 일어나지 않는 일은 '불가능하다'이고, 수로는 0이에요." },
  { s: "반드시 일어나는 일의 가능성을 수로 나타내면 1이다.", ok: true, hint: "'확실하다'를 수로 나타내면 얼마였나요?", explain: "반드시 일어나는 일은 '확실하다'이고, 수로는 1이에요." },
  { s: "회전판의 칸 크기가 서로 다르면, 칸의 수만 세어서는 가능성을 알 수 없다.", ok: true, hint: "바늘은 넓은 칸과 좁은 칸 가운데 어디에 더 잘 멈출까요?", explain: "칸 수로 가능성을 세는 것은 모든 칸의 크기가 같을 때만 맞아요. 크기가 다르면 칸이 차지하는 넓이를 봐야 해요." },
  { s: "칸의 크기가 모두 같을 때, 분홍 2칸·파랑 2칸인 회전판과 분홍 4칸·파랑 4칸인 회전판은 분홍이 나올 가능성이 같다.", ok: true, hint: "두 회전판에서 분홍이 전체의 얼마를 차지하는지 견줘요.", explain: "두 회전판 모두 분홍이 전체의 꼭 반을 차지해요. 그래서 둘 다 '반반이다'로 가능성이 같아요." },
  { s: "가능성이 '~일 것 같다'인 일은 반드시 일어난다.", ok: false, hint: "'~일 것 같다'와 '확실하다'는 같은 말일까요?", explain: "'~일 것 같다'는 일어날 때가 더 많을 것 같다는 뜻이에요. 반드시 일어나는 것은 '확실하다'예요." },
  { s: "가능성이 '~아닐 것 같다'인 일은 절대로 일어나지 않는다.", ok: false, hint: "'~아닐 것 같다'와 '불가능하다'는 같은 말일까요?", explain: "'~아닐 것 같다'는 일어나지 않을 때가 더 많을 것 같다는 뜻이라 가끔은 일어나요. 절대로 일어나지 않는 것은 '불가능하다'예요." },
  { s: "분홍과 파랑이 반반인 회전판을 아주 많이 돌리면, 분홍이 나온 횟수는 돌린 횟수의 절반에 가까워진다.", ok: true, hint: "10번 돌릴 때와 1000번 돌릴 때를 견줘 생각해요.", explain: "몇 번만 돌리면 한쪽으로 치우칠 수 있지만, 많이 돌릴수록 분홍이 나온 횟수는 돌린 횟수의 절반에 가까워져요." },
  { s: "주사위를 굴려 6의 눈이 세 번 이어서 나왔다면, 다음에는 6의 눈이 나올 가능성이 낮아진다.", ok: false, hint: "주사위가 앞에서 나온 눈을 기억할까요?", explain: "주사위는 앞의 결과를 기억하지 못해요. 다음에 6의 눈이 나올 가능성은 처음 굴릴 때와 똑같아요." },
  { s: "가능성을 나타낸 수가 0에 가까울수록 일어나기 어렵고, 1에 가까울수록 일어나기 쉽다.", ok: true, hint: "0은 '불가능하다', 1은 '확실하다'였어요.", explain: "0은 '불가능하다', 1은 '확실하다'예요. 그래서 0에 가까울수록 일어나기 어렵고 1에 가까울수록 일어나기 쉬워요." },
  { s: "분홍 구슬이 파랑 구슬보다 많이 든 주머니에서 구슬 하나를 꺼내면 반드시 분홍 구슬이 나온다.", ok: false, hint: "파랑 구슬이 하나라도 있으면 어떻게 될까요?", explain: "분홍이 더 많으면 분홍이 나올 가능성이 '~일 것 같다'일 뿐이에요. 파랑 구슬이 하나라도 있으면 파랑이 나올 수도 있어요." },
  { s: "당첨 제비만 들어 있는 상자에서 제비 하나를 뽑으면 당첨일 가능성은 '확실하다'이다.", ok: true, hint: "상자에 당첨이 아닌 제비가 있나요?", explain: "상자에는 당첨 제비뿐이라 무엇을 뽑아도 당첨이에요. 그래서 '확실하다'예요." },
];

const set: PracticeSet = {
  conceptId: "e6-possibility",
  templates: [
    {
      id: "bag-word",
      title: "가능성을 말로 나타내기",
      level: 1,
      make: (r) => {
        const t = r.pick([
          { a: "분홍 구슬", b: "파랑 구슬", where: "주머니", one: "구슬 하나를 꺼낼", u: "개" },
          { a: "흰 바둑돌", b: "검은 바둑돌", where: "통", one: "바둑돌 하나를 꺼낼", u: "개" },
          { a: "당첨 제비", b: "꽝 제비", where: "상자", one: "제비 하나를 뽑을", u: "장" },
          { a: "딸기 맛 사탕", b: "포도 맛 사탕", where: "봉지", one: "사탕 하나를 꺼낼", u: "개" },
        ]);
        const kind = r.int(0, 4);
        const total = kind === 2 ? 2 * r.int(2, 6) : r.int(4, 12);
        const k = kind === 0 ? 0 : kind === 4 ? total : kind === 2 ? total / 2 : kind === 1 ? r.int(1, Math.ceil(total / 2) - 1) : r.int(Math.floor(total / 2) + 1, total - 1);
        const other = total - k;
        const inside = k === 0 ? `${t.b}만 ${other}${t.u}` : other === 0 ? `${t.a}만 ${k}${t.u}` : r.bool() ? `${t.a} ${k}${t.u}, ${t.b} ${josa(`${other}${t.u}`, "이/가")}` : `${t.b} ${other}${t.u}, ${t.a} ${josa(`${k}${t.u}`, "이/가")}`;
        return pickOne({
          prompt: `${inside} 든 ${t.where}에서 ${t.one} 때, **${t.a}**${josaOnly(t.a, "이/가")} 나올 가능성을 말로 나타내면 무엇일까요?`,
          choices: WORDS,
          correct: wordOf(k, total),
          hints: [`전체 ${total}${t.u} 가운데 ${josa(t.a, "이/가")} 몇 ${t.u}인지 봐요.`, "전체의 반보다 많은지, 같은지, 적은지 따져요. 하나도 없거나 전부일 때는 따로 생각해요."],
          explain: `전체 ${total}${t.u} 가운데 ${josa(t.a, "은/는")} ${josa(`${k}${t.u}`, "으로/로")} ${versusHalf(k, total)}. 그래서 '${wordOf(k, total)}'예요.`,
        });
      },
    },
    {
      id: "cards-number",
      title: "가능성을 수로 나타내기",
      level: 1,
      make: (r) => {
        const n = 2 * r.int(3, 10);
        const h = n / 2;
        const ev = r.pick([
          { text: "짝수가 적힌 카드", k: h, why: `짝수는 ${h}장으로 전체의 꼭 반이에요` },
          { text: "홀수가 적힌 카드", k: h, why: `홀수는 ${h}장으로 전체의 꼭 반이에요` },
          { text: `${h} 이하인 수가 적힌 카드`, k: h, why: `1부터 ${h}까지 ${h}장으로 전체의 꼭 반이에요` },
          { text: `${h}보다 큰 수가 적힌 카드`, k: h, why: `${h + 1}부터 ${n}까지 ${h}장으로 전체의 꼭 반이에요` },
          { text: `${n} 이하인 수가 적힌 카드`, k: n, why: `카드 ${n}장이 모두 ${n} 이하라서 무엇을 뽑아도 돼요` },
          { text: "1 이상인 수가 적힌 카드", k: n, why: `카드 ${n}장이 모두 1 이상이라서 무엇을 뽑아도 돼요` },
          { text: `${n}보다 큰 수가 적힌 카드`, k: 0, why: `${n}보다 큰 수가 적힌 카드는 한 장도 없어요` },
          { text: "0이 적힌 카드", k: 0, why: "0이 적힌 카드는 한 장도 없어요" },
        ]);
        const num = ev.k === 0 ? "0" : ev.k === n ? "1" : HALF;
        return pickOne({
          prompt: `1부터 ${n}까지의 수가 하나씩 적힌 카드 ${n}장 가운데 한 장을 뽑을 때, **${ev.text}**가 나올 가능성을 수로 나타내면 얼마일까요?`,
          choices: ["0", HALF, "1"],
          correct: num,
          hints: [`카드 ${n}장 가운데 조건에 맞는 카드가 몇 장인지 세어요.`, `불가능하다 = 0, 반반이다 = ${HALF}, 확실하다 = 1이에요.`],
          explain: `${ev.why}. 말로는 '${wordOf(ev.k, n)}'이고, 수로는 ${num}이에요.`,
        });
      },
    },
    {
      id: "most-likely-colour",
      title: "가능성이 가장 높은 색, 낮은 색",
      level: 1,
      make: (r) => {
        const cols = r.sample(["빨강", "파랑", "노랑", "초록", "보라", "주황"], 3);
        const ks = r.sample(range(1, 7), 3);
        const total = ks[0] + ks[1] + ks[2];
        const askMost = r.bool();
        const idx = ks.indexOf(askMost ? Math.max(...ks) : Math.min(...ks));
        return pickOne({
          prompt: `크기가 같은 ${total}칸으로 나뉜 회전판에 ${cols.map((c, i) => `${c} ${ks[i]}칸`).join(", ")}이 칠해져 있어요. 회전판을 한 번 돌릴 때 바늘이 멈출 가능성이 가장 ${askMost ? "높은" : "낮은"} 색은 무엇일까요?`,
          choices: cols,
          correct: cols[idx],
          hints: ["칸의 크기가 모두 같으니 칸 수를 견주면 돼요.", "칸을 많이 차지할수록 그 색에 멈추기 쉬워요."],
          explain: `칸의 크기가 모두 같으니 칸이 ${askMost ? "가장 많은" : "가장 적은"} 색이 가능성도 가장 ${askMost ? "높아요" : "낮아요"}. ${josa(cols[idx], "이/가")} ${ks[idx]}칸으로 가장 ${askMost ? "많아요" : "적어요"}.`,
        });
      },
    },
    {
      id: "compare-bags",
      title: "어느 쪽이 유리할까",
      level: 2,
      make: (r) => {
        const same = r.bool(0.25);
        let A: [number, number];
        let B: [number, number];
        if (same) {
          const [x, y] = r.sample(range(2, 6), 2);
          A = [x, 2 * x];
          B = [y, 2 * y];
        } else {
          const t1 = r.int(3, 6);
          const p1 = r.int(Math.ceil(t1 / 2), t1 - 1);
          const t2 = r.int(7, 14);
          const p2 = r.int(p1 + 1, Math.ceil(t2 / 2) - 1);
          need(p2 >= 1);
          A = [p1, t1];
          B = [p2, t2];
          if (r.bool()) [A, B] = [B, A];
        }
        const line = ([p, t]: [number, number]) => `분홍 ${p}개, 파랑 ${t - p}개`;
        const say = ([p, t]: [number, number]) => `전체 ${t}개 가운데 분홍이 ${p}개로 ${versusHalf(p, t)}('${wordOf(p, t)}')`;
        const better = same ? "둘 다 똑같아요" : 2 * A[0] >= A[1] ? "(가)" : "(나)";
        return pickOne({
          prompt: `구슬이 든 주머니 두 개가 있어요.\n(가) ${line(A)}\n(나) ${line(B)}\n구슬 하나를 꺼내 분홍이 나오면 이기는 놀이라면 어느 주머니를 고르는 게 좋을까요?`,
          choices: ["(가)", "(나)", "둘 다 똑같아요", "구슬 수가 달라서 알 수 없어요"],
          correct: better,
          hints: ["분홍 구슬의 개수만 견주면 안 돼요. 주머니마다 전체 구슬 수가 달라요.", "분홍이 각 주머니 전체의 반보다 많은지, 같은지, 적은지 따져요."],
          explain: `(가)는 ${say(A)}. (나)는 ${say(B)}. ${same ? "두 주머니 모두 분홍이 전체의 꼭 반이라 가능성이 같아요." : `분홍이 나오기 더 쉬운 쪽은 ${better}예요. 분홍 구슬의 개수가 더 많다고 유리한 것은 아니에요.`}`,
        });
      },
    },
    {
      id: "make-half",
      title: "가능성을 반반으로 만들기",
      level: 2,
      make: (r) => {
        const kind = r.int(0, 2);
        if (kind === 0) {
          const b = r.int(1, 8);
          const p = b + r.int(2, 9);
          return numeric({
            prompt: `분홍 구슬 ${p}개와 파랑 구슬 ${b}개가 든 주머니가 있어요. 구슬 하나를 꺼낼 때 분홍이 나올 가능성이 '반반이다'가 되려면 파랑 구슬을 몇 개 더 넣어야 할까요?`,
            answer: p - b,
            unit: "개",
            hints: ["'반반이다'가 되려면 분홍이 전체의 꼭 반이어야 해요.", "분홍 구슬 수와 파랑 구슬 수가 같아지면 돼요."],
            explain: `분홍이 전체의 꼭 반이 되려면 파랑도 분홍과 같은 ${p}개여야 해요. 지금 파랑이 ${b}개이니 $${p} - ${b} = ${p - b}$(개)를 더 넣어요.`,
          });
        }
        if (kind === 1) {
          const n = 2 * r.int(3, 12);
          const col = r.pick(["빨강", "초록", "보라", "주황"]);
          return numeric({
            prompt: `크기가 같은 ${n}칸으로 나뉜 회전판이 있어요. 바늘이 ${col}에 멈출 가능성을 수로 나타내면 ${HALF}이 되게 하려면 ${josa(col, "을/를")} 몇 칸 칠해야 할까요?`,
            answer: n / 2,
            unit: "칸",
            hints: [`${HALF}은 '반반이다'예요.`, `${josa(col, "이/가")} 전체 칸의 꼭 반을 차지해야 해요.`],
            explain: `가능성이 ${HALF}이면 '반반이다'이니 ${josa(col, "이/가")} 전체의 꼭 반이어야 해요. $${n} \\div 2 = ${n / 2}$(칸)을 칠하면 돼요.`,
          });
        }
        const b = r.int(2, 8);
        const p = b + r.int(2, 8);
        return numeric({
          prompt: `구슬 ${p + b}개가 든 주머니에 분홍 구슬이 ${p}개, 나머지는 파랑 구슬이에요. 분홍이 나올 가능성이 '반반이다'가 되려면 분홍 구슬을 몇 개 빼야 할까요?`,
          answer: p - b,
          unit: "개",
          hints: [`파랑 구슬은 $${p + b} - ${p}$(개)예요.`, "분홍 구슬 수가 파랑 구슬 수와 같아지면 '반반이다'예요."],
          explain: `파랑 구슬은 $${p + b} - ${p} = ${b}$(개)예요. 분홍도 ${b}개가 되어야 전체의 꼭 반이니 $${p} - ${b} = ${p - b}$(개)를 빼요.`,
        });
      },
    },
    {
      id: "true-or-false",
      title: "가능성에 대한 맞는 말, 틀린 말",
      level: 2,
      make: (r) => {
        const it = r.pick(FACTS);
        return pickOne({
          prompt: `다음 설명이 맞는지 틀리는지 골라 보세요.\n\n“${it.s}”`,
          choices: ["맞아요", "틀려요"],
          correct: it.ok ? "맞아요" : "틀려요",
          hints: [it.hint],
          explain: it.explain,
        });
      },
    },
    {
      id: "number-spinner",
      title: "수가 적힌 회전판의 가능성",
      level: 3,
      make: (r) => {
        const n = r.int(6, 20);
        const all = range(1, n);
        const k = r.int(2, 5);
        const m = r.int(3, n - 2);
        const ev = r.pick([
          { text: `${k}의 배수`, hit: all.filter((x) => x % k === 0) },
          { text: `${n}의 약수`, hit: all.filter((x) => n % x === 0) },
          { text: `${m} 이상인 수`, hit: all.filter((x) => x >= m) },
          { text: `${m} 미만인 수`, hit: all.filter((x) => x < m) },
          { text: `${k}의 배수가 아닌 수`, hit: all.filter((x) => x % k !== 0) },
        ]);
        const c = ev.hit.length;
        need(c >= 1 && c < n);
        const shown = c <= 8 ? `${ev.hit.join(", ")}${josaOnly(ev.hit[c - 1], "으로/로")} 모두` : "하나씩 세어 보면 모두";
        return pickOne({
          prompt: `1부터 ${n}까지의 수가 하나씩 적힌, 크기가 같은 ${n}칸짜리 회전판을 한 번 돌려요. 바늘이 **${ev.text}**에 멈출 가능성을 말로 나타내면 무엇일까요?`,
          choices: WORDS,
          correct: wordOf(c, n),
          hints: [`1부터 ${n}까지의 수 가운데 ${ev.text}를 모두 찾아 몇 칸인지 세어요.`, `그 칸 수가 전체 ${n}칸의 반보다 많은지, 같은지, 적은지 따져요.`],
          explain: `${ev.text}는 ${shown} ${c}칸이에요. 전체 ${n}칸 가운데 ${c}칸은 ${versusHalf(c, n)}. 그래서 '${wordOf(c, n)}'예요.`,
        });
      },
    },
    {
      id: "design-spinner",
      title: "조건에 맞게 회전판 칠하기",
      level: 3,
      make: (r) => {
        const n = r.int(5, 24);
        const likely = r.bool();
        const col = r.pick(["빨강", "초록", "보라", "주황"]);
        const ans = likely ? Math.floor(n / 2) + 1 : Math.ceil(n / 2) - 1;
        const halfText = n % 2 === 0 ? `전체의 반은 $${n} \\div 2 = ${n / 2}$(칸)이에요` : `${n}칸의 반은 ${(n - 1) / 2}칸과 ${(n + 1) / 2}칸 사이예요`;
        return numeric({
          prompt: likely
            ? `크기가 같은 ${n}칸으로 나뉜 회전판을 ${josa(col, "과/와")} 파랑으로만 칠해요. 바늘이 ${col}에 멈출 가능성이 '~일 것 같다'가 되려면 ${josa(col, "을/를")} 적어도 몇 칸 칠해야 할까요?`
            : `크기가 같은 ${n}칸으로 나뉜 회전판을 ${josa(col, "과/와")} 파랑으로만 칠해요. 바늘이 ${col}에 멈출 가능성이 '~아닐 것 같다'가 되려면 ${josa(col, "을/를")} 많아야 몇 칸까지 칠할 수 있을까요?`,
          answer: ans,
          unit: "칸",
          hints: [likely ? "'~일 것 같다'는 전체의 반보다 많이 차지할 때예요." : "'~아닐 것 같다'는 전체의 반보다 적게(0칸은 아니게) 차지할 때예요.", `${n}칸의 반이 몇 칸인지부터 생각해요.`],
          explain: likely
            ? `${halfText}. 반보다 많아야 하니 적어도 ${ans}칸을 칠해야 해요. ${ans - 1}칸이면 ${2 * (ans - 1) === n ? "꼭 반이라 '반반이다'" : "반보다 적어서 '~아닐 것 같다'"}가 돼요.`
            : `${halfText}. 반보다 적어야 하니 많아야 ${ans}칸까지 칠할 수 있어요. ${ans + 1}칸이면 ${2 * (ans + 1) === n ? "꼭 반이라 '반반이다'" : "반보다 많아서 '~일 것 같다'"}가 돼요.`,
        });
      },
    },
  ],
};
export default set;
