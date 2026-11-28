"use client";
/**
 * 이항 판: 일차방정식의 항을 눌러 등호 건너편으로 옮긴다.
 * 옮길 때마다 "사실은 양변에 같은 수를 더하거나 뺀 것"을 식으로 함께 보여 주어(사라지는 짝 = 0),
 * 항이 건너가면 왜 부호가 바뀌는지 보이게 한다.
 * slow 모드에서는 한 번에 건너가지 않고, 양변에 반대 항을 먼저 놓은 뒤 짝을 지워 0을 만든다.
 * 음수 계수, 분수 해도 다룬다(BalanceScale이 못 하는 부분).
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { KitButton, Readout, Tex, WidgetFrame, fracParts, texFrac, useReportState, withDefaults, josa } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "이항 판",
  description: "방정식의 항을 등호 건너편으로 옮기면서, 그것이 양변에 같은 수를 더하거나 빼는 일임을 봐요.",
  strand: "algebra",
  lab: true,
};

/**
 * params
 * - equation: "3x - 5 = x + 7" 같은 글. 항은 (정수)x 또는 정수. 기본 "2x + 3 = 9"
 * - slow: true면 이항을 두 단계(양변에 반대 항 놓기 → 짝 지우기)로. 기본 false
 * - allowDivide: "양변을 나누기" 버튼. 기본 true
 *
 * onState: { left: Term[], right: Term[], solved, solution: number|null, moves, pending: boolean }
 *   Term = { c: number, x: boolean }. solved = 한쪽에 x 하나(계수 1), 다른 쪽에 수 하나(또는 0)
 */
type Params = { equation?: string; slow?: boolean; allowDivide?: boolean };

export interface Term {
  c: number;
  x: boolean;
}
interface Chip extends Term {
  id: number;
  /** slow 모드: 아직 짝을 지우지 않은 반대 항 쌍 */
  pair?: number;
}
interface Board {
  L: Chip[];
  R: Chip[];
  /** 마지막에 한 일(설명용) */
  note?: { text: string; tex: string[] };
  /** 방금 건너간 칩 */
  moved?: number;
}

export interface TransposeFlipState {
  left: Term[];
  right: Term[];
  solved: boolean;
  solution: number | null;
  moves: number;
  pending: boolean;
}

let uid = 1;
function parseSide(side: string): Chip[] | null {
  const s = side.replace(/\s+/g, "").replace(/−/g, "-").replace(/[a-z]/gi, "x");
  if (!s) return [];
  const out: Chip[] = [];
  for (const part of s.split(/(?=[+-])/)) {
    if (!part) continue;
    const m = /^([+-]?)(\d*)(x?)$/.exec(part);
    if (!m || (!m[2] && !m[3])) return null;
    const c = (m[1] === "-" ? -1 : 1) * (m[2] ? Number(m[2]) : 1);
    if (c !== 0) out.push({ id: uid++, c, x: !!m[3] });
  }
  return out;
}
function parseEq(eq: string): Board | null {
  if (!eq.includes("=")) return null;
  const [l, r] = eq.split("=");
  const L = parseSide(l), R = parseSide(r);
  if (!L || !R) return null;
  const xs = [...L, ...R].filter((t) => t.x);
  if (!xs.length) return null;
  return { L, R };
}

/* ───────── 글 ───────── */

const absTex = (t: Term) => {
  const a = Math.abs(t.c);
  if (!t.x) return texFrac(a);
  if (a === 1) return "x";
  return `${texFrac(a)}x`;
};
const termTex = (t: Term, first: boolean) => `${t.c < 0 ? (first ? "-" : " - ") : first ? "" : " + "}${absTex(t)}`;
const sideTex = (ts: Term[]) => (ts.length ? ts.map((t, i) => termTex(t, i === 0)).join("") : "0");
const signedTex = (t: Term) => `${t.c < 0 ? "-" : "+"}${absTex(t)}`;
const chipText = (t: Term, first: boolean) => {
  const a = Math.abs(t.c);
  const fp = fracParts(a);
  const num = fp && fp.den !== 1 ? `${fp.num}/${fp.den}` : `${a}`;
  const body = t.x ? (a === 1 ? "x" : `${num}x`) : num;
  return `${t.c < 0 ? "−" : first ? "" : "+"}${body}`;
};

/** 칩을 없애려고 양변에 한 일: 양수 항은 빼기, 음수 항은 더하기 */
const didText = (t: Term) => (t.c > 0 ? `양변에서 똑같이 ${chipText(t, true)} 빼기` : `양변에 똑같이 ${chipText({ ...t, c: -t.c }, true)} 더하기`);

const isSolved = (A: Term[], B: Term[]) => A.length === 1 && A[0].x && Math.abs(A[0].c - 1) < 1e-12 && B.every((t) => !t.x) && B.length <= 1;

export default function TransposeFlipBoard({ params, onState }: WidgetProps<Params, TransposeFlipState>) {
  const p = withDefaults(params, { equation: "2x + 3 = 9", slow: false, allowDivide: true });
  const [init] = useState<Board>(() => parseEq(p.equation) ?? parseEq("2x + 3 = 9")!);
  const [hist, setHist] = useState<Board[]>([init]);
  const cur = hist[hist.length - 1];
  const push = (b: Board) => setHist((h) => [...h, b]);

  const pending = [...cur.L, ...cur.R].some((c) => c.pair != null);
  const solvedL = !pending && isSolved(cur.L, cur.R);
  const solvedR = !pending && isSolved(cur.R, cur.L);
  const solved = solvedL || solvedR;
  const solution = solved ? ((solvedL ? cur.R : cur.L)[0]?.c ?? 0) : null;
  const strip = (cs: Chip[]): Term[] => cs.map(({ c, x }) => ({ c, x }));

  useReportState(onState, { left: strip(cur.L), right: strip(cur.R), solved, solution, moves: hist.length - 1, pending });

  /* ── 이항(한 번에) ── */
  const transpose = (side: "L" | "R", id: number) => {
    const from = cur[side];
    const to = cur[side === "L" ? "R" : "L"];
    const chip = from.find((c) => c.id === id)!;
    const moved: Chip = { id: uid++, c: -chip.c, x: chip.x };
    const nFrom = from.filter((c) => c.id !== id);
    const nTo = [...to, moved];
    const op = didText(chip);
    const opp = signedTex(moved);
    // 옮기기 전 식에 반대 항을 양변에 붙인 모습: 원래 칩과 반대 항이 만나 0
    const withPair = (cs: Chip[], isFrom: boolean) => {
      if (!isFrom) return `${sideTex(cs)} ${opp.startsWith("-") ? "- " + opp.slice(1) : "+ " + opp.slice(1)}`;
      const idx = cs.findIndex((c) => c.id === id);
      const before = cs.slice(0, idx), after = cs.slice(idx + 1);
      const parts: string[] = [];
      before.forEach((c, i) => parts.push(termTex(c, i === 0)));
      const pairTex = `${termTex(chip, idx === 0)} ${opp.startsWith("-") ? "- " + opp.slice(1) : "+ " + opp.slice(1)}`;
      parts.push(`\\underbrace{${pairTex}}_{0}`);
      after.forEach((c) => parts.push(termTex(c, false)));
      return parts.join("");
    };
    const l1 = side === "L" ? `${withPair(cur.L, true)} = ${withPair(cur.R, false)}` : `${withPair(cur.L, false)} = ${withPair(cur.R, true)}`;
    const L2 = side === "L" ? nFrom : nTo;
    const R2 = side === "L" ? nTo : nFrom;
    push({
      L: L2,
      R: R2,
      moved: moved.id,
      note: { text: `건너간 항: ${chipText(chip, true)} → ${chipText(moved, false)}. 한 일은 ${op}와 같아요.`, tex: [l1, `${sideTex(L2)} = ${sideTex(R2)}`] },
    });
  };

  /* ── slow: 양변에 반대 항 놓기 ── */
  const addOpposite = (side: "L" | "R", id: number) => {
    const chip = cur[side].find((c) => c.id === id)!;
    const pair = uid++;
    const opp = (): Chip => ({ id: uid++, c: -chip.c, x: chip.x });
    const mark = (cs: Chip[]) => cs.map((c) => (c.id === id ? { ...c, pair } : c));
    const L = side === "L" ? [...mark(cur.L), { ...opp(), pair }] : [...cur.L, opp()];
    const R = side === "R" ? [...mark(cur.R), { ...opp(), pair }] : [...cur.R, opp()];
    push({ L, R, note: { text: `한 일: ${didText(chip)}. 같은 일을 양쪽에 했으니 등식은 그대로예요. 이제 짝을 지워 보세요.`, tex: [`${sideTex(L)} = ${sideTex(R)}`] } });
  };
  const clearPairs = () => {
    const L = cur.L.filter((c) => c.pair == null);
    const R = cur.R.filter((c) => c.pair == null);
    push({ L, R, note: { text: "짝지은 두 항은 더하면 0이라 지워도 돼요. 결국 그 항은 건너편으로 부호만 바뀌어 옮겨 간 셈이에요.", tex: [`${sideTex(L)} = ${sideTex(R)}`] } });
  };

  const onChip = (side: "L" | "R", c: Chip) => {
    if (pending) {
      if (c.pair != null) clearPairs();
      return;
    }
    if (p.slow) addOpposite(side, c.id);
    else transpose(side, c.id);
  };

  /* ── 동류항 정리 ── */
  const combine = (cs: Chip[]): Chip[] => {
    const xs = cs.filter((c) => c.x).reduce((s, c) => s + c.c, 0);
    const ns = cs.filter((c) => !c.x).reduce((s, c) => s + c.c, 0);
    const out: Chip[] = [];
    if (Math.abs(xs) > 1e-12) out.push({ id: uid++, c: xs, x: true });
    if (Math.abs(ns) > 1e-12) out.push({ id: uid++, c: ns, x: false });
    return out;
  };
  const needsCombine = (cs: Chip[]) => cs.filter((c) => c.x).length > 1 || cs.filter((c) => !c.x).length > 1;
  const canCombine = !pending && (needsCombine(cur.L) || needsCombine(cur.R));
  const doCombine = () => {
    const L = combine(cur.L), R = combine(cur.R);
    push({ L, R, note: { text: "각 변에서 동류항끼리 계산했어요.", tex: [`${sideTex(L)} = ${sideTex(R)}`] } });
  };

  /* ── 양변 나누기 ── */
  const divForm = (A: Chip[], B: Chip[]) => A.length === 1 && A[0].x && B.every((t) => !t.x) && B.length <= 1 && Math.abs(A[0].c - 1) > 1e-12;
  const divL = !pending && divForm(cur.L, cur.R);
  const divR = !pending && divForm(cur.R, cur.L);
  const k = divL ? cur.L[0].c : divR ? cur.R[0].c : null;
  const doDivide = () => {
    if (k == null) return;
    const xs: Chip = { id: uid++, c: 1, x: true };
    const other = (divL ? cur.R : cur.L)[0]?.c ?? 0;
    const val: Chip[] = other === 0 ? [] : [{ id: uid++, c: other / k, x: false }];
    const L = divL ? [xs] : val, R = divL ? val : [xs];
    const kt = texFrac(k);
    const frac = (t: string) => `\\frac{${t}}{${k < 0 ? `(${kt})` : kt}}`;
    const l1 = divL ? `${frac(sideTex(cur.L))} = ${frac(sideTex(cur.R))}` : `${frac(sideTex(cur.L))} = ${frac(sideTex(cur.R))}`;
    push({ L, R, note: { text: `한 일: 양변을 똑같이 x의 계수로 나누기(÷ ${k < 0 ? `(${chipText({ c: k, x: false }, true)})` : chipText({ c: k, x: false }, true)}).`, tex: [l1, `${sideTex(L)} = ${sideTex(R)}`] } });
  };

  const eqTex = `${sideTex(cur.L)} = ${sideTex(cur.R)}`;
  const solTex = solution != null ? `x = ${texFrac(solution)}` : "";

  return (
    <WidgetFrame
      hint={pending ? "짝지은 두 항 중 하나를 누르면 0이 되어 사라져요" : p.slow ? "옮길 항을 누르면 양변에 반대 항이 놓여요" : "항을 누르면 등호 건너편으로 옮겨 가요"}
      readout={
        <>
          <Readout tone="algebra">
            <Tex>{eqTex}</Tex>
          </Readout>
          {solved && (
            <Readout tone="good" emphasis>
              풀었어요! <Tex>{solTex}</Tex>
            </Readout>
          )}
        </>
      }
      controls={
        <div className="flex flex-wrap gap-2">
          {pending && (
            <KitButton variant="primary" tone="algebra" onClick={clearPairs}>
              짝 지우기(0 만들기)
            </KitButton>
          )}
          <KitButton onClick={doCombine} disabled={!canCombine}>
            동류항 정리
          </KitButton>
          {p.allowDivide && (
            <KitButton onClick={doDivide} disabled={k == null} aria-label={k != null ? `양변을 ${josa(chipText({ c: k, x: false }, true), "으로/로")} 나누기` : "양변을 x의 계수로 나누기"}>
              {k != null ? (
                <>
                  양변 <Tex>{`\\div ${k < 0 ? `(${texFrac(k)})` : texFrac(k)}`}</Tex>
                </>
              ) : (
                "양변을 x의 계수로 나누기"
              )}
            </KitButton>
          )}
          <span className="mx-1 hidden w-px self-stretch bg-line sm:block" />
          <KitButton variant="ghost" onClick={() => setHist((h) => h.slice(0, -1))} disabled={hist.length < 2}>
            되돌리기
          </KitButton>
          <KitButton variant="ghost" onClick={() => setHist([init])} disabled={hist.length < 2}>
            처음으로
          </KitButton>
        </div>
      }
      footer={
        cur.note ? (
          <div className="space-y-1.5">
            <p className="text-ink">{cur.note.text}</p>
            {cur.note.tex.map((t, i) => (
              <div key={i} className="overflow-x-auto text-base text-ink">
                {i > 0 && <span className="mr-2 text-ink-faint">→</span>}
                <Tex>{t}</Tex>
              </div>
            ))}
          </div>
        ) : (
          <p>항을 하나 골라 눌러 보세요. 무엇이 바뀌는지 아래에 식으로 보여 줄게요.</p>
        )
      }
    >
      <style href="mathwell-transpose-flip" precedence="default">
        {`@keyframes mw-tfb-flip{0%{transform:rotateY(90deg) scale(1.1)}60%{transform:rotateY(-10deg) scale(1.05)}100%{transform:none}}
.mw-tfb-moved{animation:mw-tfb-flip .5s ease-out}
@media (prefers-reduced-motion: reduce){.mw-tfb-moved{animation:none}}`}
      </style>
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 px-1 py-5 sm:gap-4 sm:py-8" aria-label={`방정식 ${eqTex.replace(/\\/g, "")}`}>
        <SideView chips={cur.L} side="L" moved={cur.moved} pending={pending} onChip={onChip} solved={solved} />
        <span className="text-3xl font-bold text-ink-soft sm:text-4xl" aria-hidden>
          =
        </span>
        <SideView chips={cur.R} side="R" moved={cur.moved} pending={pending} onChip={onChip} solved={solved} />
      </div>
    </WidgetFrame>
  );
}

function SideView({ chips, side, moved, pending, onChip, solved }: { chips: Chip[]; side: "L" | "R"; moved?: number; pending: boolean; onChip: (side: "L" | "R", c: Chip) => void; solved: boolean }) {
  const name = side === "L" ? "좌변" : "우변";
  return (
    <div className={`flex min-h-16 flex-wrap items-center gap-1.5 rounded-card bg-sunken/60 p-2 sm:gap-2 sm:p-3 ${side === "L" ? "justify-end" : "justify-start"}`}>
      <span className="sr-only">{name}</span>
      {chips.length === 0 && <span className="px-3 text-2xl font-semibold text-ink-faint">0</span>}
      {chips.map((c, i) => {
        const paired = c.pair != null;
        const disabled = solved || (pending && !paired);
        return (
          <button
            key={c.id}
            type="button"
            onClick={() => onChip(side, c)}
            disabled={disabled}
            aria-label={`${name}의 항 ${chipText(c, true)}${pending ? (paired ? ", 짝 지우기" : "") : ", 건너편으로 옮기기"}`}
            className={`min-h-11 min-w-11 touch-manipulation rounded-xl border-2 px-2.5 text-lg font-semibold outline-none transition focus-visible:ring-4 focus-visible:ring-brand/30 active:scale-95 disabled:cursor-default sm:px-3 sm:text-xl ${
              c.x ? "border-strand-algebra bg-strand-algebra-soft text-strand-algebra" : "border-gold bg-gold-soft text-ink"
            } ${paired ? "ring-4 ring-good/40" : ""} ${c.id === moved ? "mw-tfb-moved ring-4 ring-brand/30" : ""} ${disabled && !solved ? "opacity-50" : ""}`}
            style={{ fontVariantNumeric: "tabular-nums" }}
          >
            {chipText(c, i === 0).split("x").map((seg, j, arr) => (
              <span key={j}>
                {seg}
                {j < arr.length - 1 && <i className="font-serif">x</i>}
              </span>
            ))}
          </button>
        );
      })}
    </div>
  );
}
