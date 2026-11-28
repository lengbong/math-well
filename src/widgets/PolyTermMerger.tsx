"use client";
/**
 * 다항식 동류항 합치기: 다항식의 항을 카드로 늘어놓는다.
 * - 괄호 묶음의 ‘괄호 풀기’를 누르면 괄호 앞의 수(또는 −)가 안의 모든 항에 곱해진다(− 괄호면 모든 항의 부호가 뒤집힌다).
 * - 항 카드를 하나 누르고 다른 카드를 누르면, 둘이 동류항일 때만 계수가 더해져 하나로 합쳐진다.
 *   x²과 x, x와 y처럼 동류항이 아닌 것은 합쳐지지 않는다.
 * 일차식(문자 2개)과 이차식의 덧셈·뺄셈에 쓴다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { KitButton, Readout, Tex, WidgetFrame, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "다항식 동류항 합치기",
  description: "괄호를 풀고, 동류항 카드를 짝지어 합쳐서 다항식을 간단히 해요. 어떤 항끼리 합쳐질까요?",
  strand: "algebra",
  lab: true,
};

/**
 * params
 * - expr: 다항식 글. 항은 (정수)(문자와 지수), 묶음은 (정수 또는 부호)(…).
 *   예 "(3x+2y)-(x-4y)", "2(x^2-3x+1)-(x^2+x-4)", "3a-2b+a+5b". 기본 "(3x+2y)-(x-4y)"
 */
type Params = { expr?: string };

export interface PolyTermMergerState {
  /** 지금 식을 모두 풀어 정리했을 때 항별 계수. 열쇠는 문자 부분("x", "x^{2}", "xy", 상수항은 "") */
  coefs: Record<string, number>;
  /** 아직 풀지 않은 괄호 수 */
  groups: number;
  /** 보이는 항 카드 수 */
  terms: number;
  /** 괄호가 없고 동류항이 모두 합쳐졌는지 */
  simplest: boolean;
  /** 합친 횟수, 동류항이 아닌 것을 합치려 한 횟수 */
  merges: number;
  wrong: number;
}

interface Term {
  id: number;
  key: string;
  coef: number;
  fresh?: boolean;
}
type Item = { t: "term"; term: Term } | { t: "group"; id: number; k: number; terms: Term[] };

function parse(src: string): Item[] {
  const s = src.replace(/\s+/g, "").replace(/−/g, "-");
  let i = 0;
  let id = 1;
  const readTerm = (): Term | null => {
    let sign = 1;
    if (s[i] === "+") i++;
    else if (s[i] === "-") {
      sign = -1;
      i++;
    }
    const dm = /^\d+/.exec(s.slice(i));
    if (dm) i += dm[0].length;
    const exps: Record<string, number> = {};
    let any = !!dm;
    while (i < s.length && /[a-z]/i.test(s[i])) {
      const l = s[i++];
      let e = 1;
      if (s[i] === "^") {
        i++;
        const em = /^\d+/.exec(s.slice(i));
        if (!em) return null;
        e = Number(em[0]);
        i += em[0].length;
      }
      exps[l] = (exps[l] ?? 0) + e;
      any = true;
    }
    if (!any) return null;
    const key = Object.keys(exps)
      .sort()
      .map((l) => (exps[l] === 1 ? l : `${l}^{${exps[l]}}`))
      .join("");
    return { id: id++, key, coef: sign * (dm ? Number(dm[0]) : 1) };
  };
  const items: Item[] = [];
  while (i < s.length) {
    // 묶음인지 미리 본다: [부호][수](
    const gm = /^([+-]?)(\d*)\(/.exec(s.slice(i));
    if (gm) {
      i += gm[0].length;
      const k = (gm[1] === "-" ? -1 : 1) * (gm[2] ? Number(gm[2]) : 1);
      const terms: Term[] = [];
      while (i < s.length && s[i] !== ")") {
        const t = readTerm();
        if (!t) return items;
        terms.push(t);
      }
      i++;
      items.push({ t: "group", id: id++, k, terms });
    } else {
      const t = readTerm();
      if (!t) return items;
      items.push({ t: "term", term: t });
    }
  }
  return items;
}

const body = (c: number, key: string) => {
  const a = Math.abs(c);
  return key ? `${a === 1 ? "" : a}${key}` : `${a}`;
};
const signed = (c: number, key: string, first: boolean) => `${c < 0 ? "-" : first ? "" : "+"}${body(c, key)}`;

const PALETTE = [
  "border-strand-algebra bg-strand-algebra-soft text-strand-algebra",
  "border-strand-function bg-strand-function-soft text-strand-function",
  "border-strand-geometry bg-strand-geometry-soft text-strand-geometry",
  "border-strand-number bg-strand-number-soft text-strand-number",
  "border-strand-data bg-strand-data-soft text-strand-data",
];

export default function PolyTermMerger({ params, onState }: WidgetProps<Params, PolyTermMergerState>) {
  const P = withDefaults(params, { expr: "(3x+2y)-(x-4y)" });
  const [items, setItems] = useState<Item[]>(() => parse(P.expr));
  const [keyOrder] = useState<string[]>(() => {
    const out: string[] = [];
    for (const it of parse(P.expr)) for (const t of it.t === "term" ? [it.term] : it.terms) if (!out.includes(t.key)) out.push(t.key);
    return out;
  });
  const [selected, setSelected] = useState<number | null>(null);
  const [msg, setMsg] = useState("");
  const [merges, setMerges] = useState(0);
  const [wrong, setWrong] = useState(0);

  const coefs: Record<string, number> = {};
  let termCount = 0;
  let groups = 0;
  const looseKeys: string[] = [];
  for (const it of items) {
    if (it.t === "group") groups++;
    for (const t of it.t === "term" ? [it.term] : it.terms) {
      termCount++;
      coefs[t.key] = (coefs[t.key] ?? 0) + t.coef * (it.t === "group" ? it.k : 1);
      if (it.t === "term") looseKeys.push(t.key);
    }
  }
  const simplest = groups === 0 && new Set(looseKeys).size === looseKeys.length;
  useReportState(onState, { coefs, groups, terms: termCount, simplest, merges, wrong });

  const colorOf = (key: string) => PALETTE[Math.max(0, keyOrder.indexOf(key)) % PALETTE.length];

  const openGroup = (gid: number) => {
    const g = items.find((it) => it.t === "group" && it.id === gid);
    if (!g || g.t !== "group") return;
    setItems(
      items.flatMap((it): Item[] => {
        if (it.t === "group" && it.id === gid) return it.terms.map((t) => ({ t: "term", term: { ...t, coef: t.coef * it.k, fresh: true } }));
        if (it.t === "term") return [{ t: "term", term: { ...it.term, fresh: false } }];
        return [it];
      }),
    );
    setSelected(null);
    setMsg(g.k === -1 ? "괄호 앞이 −라서 안의 모든 항의 부호가 바뀌었어요." : g.k === 1 ? "괄호 앞이 +라서 부호가 그대로예요." : "괄호 앞의 수를 안의 모든 항에 곱했어요. 부호도 함께 곱해져요.");
  };

  const tapTerm = (tid: number) => {
    if (selected === null) {
      setSelected(tid);
      setMsg("합칠 동류항을 하나 더 눌러요.");
      return;
    }
    if (selected === tid) {
      setSelected(null);
      setMsg("");
      return;
    }
    const find = (id: number) => items.find((it) => it.t === "term" && it.term.id === id);
    const A = find(selected);
    const B = find(tid);
    if (!A || !B || A.t !== "term" || B.t !== "term") return setSelected(null);
    if (A.term.key !== B.term.key) {
      setWrong(wrong + 1);
      setSelected(null);
      setMsg("이 둘은 동류항이 아니라서 합칠 수 없어요. 문자와 차수가 모두 같아야 해요.");
      return;
    }
    const sum = A.term.coef + B.term.coef;
    setItems(
      items.flatMap((it): Item[] => {
        if (it.t !== "term") return [it];
        if (it.term.id === tid) return [];
        if (it.term.id === selected) return sum === 0 ? [] : [{ t: "term", term: { ...it.term, coef: sum, fresh: true } }];
        return [{ t: "term", term: { ...it.term, fresh: false } }];
      }),
    );
    setMerges(merges + 1);
    setSelected(null);
    const p = (c: number) => (c < 0 ? `(−${Math.abs(c)})` : `${c}`);
    setMsg(`계수끼리 더했어요: ${p(A.term.coef)} + ${p(B.term.coef)} = ${String(sum).replace("-", "−")}${sum === 0 ? ". 0이 되어 사라졌어요." : ""}`);
  };

  const reset = () => {
    setItems(parse(P.expr));
    setSelected(null);
    setMsg("");
  };

  // 지금 식의 TeX
  const parts: string[] = [];
  items.forEach((it, idx) => {
    const first = idx === 0;
    if (it.t === "term") parts.push(signed(it.term.coef, it.term.key, first));
    else {
      const inner = it.terms.map((t, j) => signed(t.coef, t.key, j === 0)).join("");
      const pre = it.k === 1 ? (first ? "" : "+") : it.k === -1 ? "-" : `${it.k < 0 ? "-" : first ? "" : "+"}${Math.abs(it.k)}`;
      parts.push(`${pre}(${inner})`);
    }
  });
  const tex = parts.length ? parts.join(" ") : "0";

  const chip = "flex min-h-11 min-w-11 items-center justify-center rounded-xl border px-2.5 text-base font-semibold";

  return (
    <WidgetFrame
      hint="괄호를 풀고, 동류항 카드 둘을 차례로 눌러 합쳐요"
      readout={
        <>
          <Readout tone="algebra" emphasis={simplest}>
            <Tex>{tex}</Tex>
          </Readout>
          {simplest && <Readout tone="good">더 합칠 것이 없어요</Readout>}
        </>
      }
      controls={
        <KitButton variant="ghost" onClick={reset}>
          처음부터
        </KitButton>
      }
    >
      <div className="space-y-3 p-1">
        <div className="flex flex-wrap items-center gap-2">
          {items.length === 0 && <span className={`${chip} border-line bg-sunken text-ink`}>0</span>}
          {items.map((it, idx) => {
            if (it.t === "term") {
              const t = it.term;
              const sel = selected === t.id;
              return (
                <button
                  key={`t${t.id}`}
                  type="button"
                  onClick={() => tapTerm(t.id)}
                  aria-pressed={sel}
                  className={`${chip} ${colorOf(t.key)} touch-manipulation outline-none transition focus-visible:ring-4 focus-visible:ring-brand/30 active:scale-95 ${
                    sel ? "ring-4 ring-brand/40" : t.fresh ? "ring-2 ring-gold/60" : ""
                  }`}
                >
                  <Tex>{signed(t.coef, t.key, idx === 0)}</Tex>
                </button>
              );
            }
            const pre = it.k === 1 ? (idx === 0 ? "" : "+") : it.k === -1 ? "-" : `${it.k < 0 ? "-" : idx === 0 ? "" : "+"}${Math.abs(it.k)}`;
            return (
              <div key={`g${it.id}`} className="flex flex-col items-stretch gap-1 rounded-2xl border border-dashed border-ink-faint bg-sunken/50 p-1.5">
                <div className="flex flex-wrap items-center gap-1 text-xl font-semibold text-ink">
                  {pre && <Tex>{pre}</Tex>}
                  <span aria-hidden="true">(</span>
                  {it.terms.map((t, j) => (
                    <span key={t.id} className={`${chip} ${colorOf(t.key)} opacity-90`}>
                      <Tex>{signed(t.coef, t.key, j === 0)}</Tex>
                    </span>
                  ))}
                  <span aria-hidden="true">)</span>
                </div>
                <KitButton tone="algebra" onClick={() => openGroup(it.id)}>
                  괄호 풀기
                </KitButton>
              </div>
            );
          })}
        </div>
        <p className={`min-h-5 text-sm ${simplest ? "font-medium text-good" : "text-ink-soft"}`}>
          {simplest ? `${msg ? msg + " " : ""}동류항이 모두 합쳐졌어요.` : msg || (groups ? "먼저 괄호를 풀어 보세요. 괄호 앞의 부호를 잘 보세요." : "같은 색 카드가 동류항이에요. 둘을 차례로 눌러 합쳐요.")}
        </p>
      </div>
    </WidgetFrame>
  );
}
