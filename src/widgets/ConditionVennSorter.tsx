"use client";
/**
 * 조건으로 가르는 벤 다이어그램 — 고1 집합·명제.
 * 수 카드들을 두 조건(p, q)으로 갈라 그림의 제자리에 놓는다. 카드가 다 놓이면 두 모임의 포함 관계에 맞게
 * 그림이 스스로 모양을 바꾼다(겹침 / 한쪽이 다른 쪽 안 / 같음 / 떨어짐).
 *   - 집합: A ⊂ B 인지(예: 6의 약수는 모두 12의 약수)
 *   - 명제: p → q 는 P ⊂ Q 일 때 참, P에만 있는 원소가 반례
 *   - 필요·충분조건, 역과 대우(Q^C ⊂ P^C), "모든"/"어떤"
 *
 * params
 * - universe: 수 카드(전체집합). 기본 1~12. 많아야 24개
 * - p, q: 조건 부호. "div:12"(12의 약수) "mul:3"(3의 배수) "lt:5" "le:5" "gt:5" "ge:5" "eq:2"
 *         "sqeq:4"(x²=4) "abslt:3"(|x|<3) "prime" "even" "odd" "sqeven"(x²은 짝수) "sqodd"
 *         q가 ""이면 조건 하나만("모든"/"어떤")
 * - mode: "set"(집합 A, B) | "prop"(명제 p→q) | "cond"(필요·충분조건) | "quant"(모든·어떤). 기본 "prop"
 * - sort: "auto"(카드가 저절로 놓임) | "tap"(누른 카드만 놓임 — 반례 찾기). 기본 "auto"
 * - adjust: ["p","q"] 가운데 수를 바꿀 수 있는 조건. pRange, qRange: [최소, 최대]
 * - forms: 명제 / 역 / 대우를 골라 보는 단추. 기본 false
 * - common: (set) 둘 다에 속하는 원소를 값 표시줄에 보일지. 기본 false
 *
 * onState: ConditionVennSorterState
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { KitButton, Readout, Segmented, Stepper, Tex, WidgetFrame, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "조건으로 가르는 벤 다이어그램",
  description: "수 카드를 두 조건으로 갈라 놓아요. 한 모임이 다른 모임에 쏙 들어가는 때는 언제일까요?",
  strand: "algebra",
  lab: true,
};

export type ConditionVennSorterParams = {
  universe?: number[];
  p?: string;
  q?: string;
  mode?: "set" | "prop" | "cond" | "quant";
  sort?: "auto" | "tap";
  adjust?: string[];
  pRange?: number[];
  qRange?: number[];
  forms?: boolean;
  common?: boolean;
};

export interface ConditionVennSorterState {
  /** 지금 조건 부호 */
  p: string;
  q: string;
  /** 조건을 만족하는 원소 전체(카드를 놓았든 아니든) */
  P: number[];
  Q: number[];
  both: number[];
  pOnly: number[];
  qOnly: number[];
  neither: number[];
  /** 학생이 눌러 놓은 카드(누른 순서). auto에서는 전체 */
  sent: number[];
  allSent: boolean;
  pSubQ: boolean;
  qSubP: boolean;
  equal: boolean;
  /** p → q 의 반례 가운데 그림에 놓인 것 */
  foundCounter: number[];
  form: "pq" | "qp" | "contra";
  /** "모든 x에 대하여 p", "어떤 x에 대하여 p" */
  all: boolean;
  some: boolean;
}

type Kind = { test: (x: number, n: number) => boolean; tex: (n: number) => string; word: boolean; blank?: string };
const isPrime = (x: number) => {
  if (x < 2 || !Number.isInteger(x)) return false;
  for (let d = 2; d * d <= x; d++) if (x % d === 0) return false;
  return true;
};
const KINDS: Record<string, Kind> = {
  div: { test: (x, n) => x > 0 && n % x === 0, tex: (n) => `x\\text{는 }${n}\\text{의 약수}`, word: true, blank: "□의 약수" },
  mul: { test: (x, n) => n !== 0 && x % n === 0, tex: (n) => `x\\text{는 }${n}\\text{의 배수}`, word: true, blank: "□의 배수" },
  lt: { test: (x, n) => x < n, tex: (n) => `x < ${n}`, word: false, blank: "x < □" },
  le: { test: (x, n) => x <= n, tex: (n) => `x \\le ${n}`, word: false, blank: "x ≤ □" },
  gt: { test: (x, n) => x > n, tex: (n) => `x > ${n}`, word: false, blank: "x > □" },
  ge: { test: (x, n) => x >= n, tex: (n) => `x \\ge ${n}`, word: false, blank: "x ≥ □" },
  eq: { test: (x, n) => x === n, tex: (n) => `x = ${n}`, word: false, blank: "x = □" },
  sqeq: { test: (x, n) => x * x === n, tex: (n) => `x^{2} = ${n}`, word: false, blank: "x² = □" },
  abslt: { test: (x, n) => Math.abs(x) < n, tex: (n) => `|x| < ${n}`, word: false, blank: "|x| < □" },
  prime: { test: (x) => isPrime(x), tex: () => "x\\text{는 소수}", word: true },
  even: { test: (x) => x % 2 === 0, tex: () => "x\\text{는 짝수}", word: true },
  odd: { test: (x) => Math.abs(x % 2) === 1, tex: () => "x\\text{는 홀수}", word: true },
  sqeven: { test: (x) => (x * x) % 2 === 0, tex: () => "x^{2}\\text{은 짝수}", word: true },
  sqodd: { test: (x) => (x * x) % 2 === 1, tex: () => "x^{2}\\text{은 홀수}", word: true },
};
const parse = (code: string): { kind: string; n: number } | null => {
  const [kind, raw] = code.split(":");
  if (!(kind in KINDS)) return null;
  const n = raw === undefined ? 0 : Number(raw);
  return Number.isFinite(n) ? { kind, n } : null;
};
const texSet = (xs: number[]) => (xs.length ? `\\{${xs.join(",\\, ")}\\}` : "\\varnothing");

type Ell = { cx: number; cy: number; rx: number; ry: number };
type Layout = {
  P: Ell;
  Q: Ell | null;
  /** 이름표 자리 */
  lp: [number, number];
  lq: [number, number];
  /** 영역별 카드 자리의 중심 x와 열 수 */
  pOnly: [number, number];
  both: [number, number];
  qOnly: [number, number];
};
const CY = 118;
const LAYOUTS: Record<string, Layout> = {
  overlap: { P: { cx: 148, cy: CY, rx: 118, ry: 94 }, Q: { cx: 252, cy: CY, rx: 118, ry: 94 }, lp: [52, 36], lq: [348, 36], pOnly: [81, 2], both: [200, 3], qOnly: [319, 2] },
  pInQ: { P: { cx: 138, cy: CY, rx: 86, ry: 74 }, Q: { cx: 200, cy: CY, rx: 184, ry: 100 }, lp: [138, 60], lq: [352, 44], pOnly: [138, 3], both: [138, 3], qOnly: [292, 3] },
  qInP: { P: { cx: 200, cy: CY, rx: 184, ry: 100 }, Q: { cx: 262, cy: CY, rx: 86, ry: 74 }, lp: [48, 44], lq: [262, 60], pOnly: [108, 3], both: [262, 3], qOnly: [262, 3] },
  equal: { P: { cx: 200, cy: CY, rx: 136, ry: 94 }, Q: { cx: 200, cy: CY, rx: 136, ry: 94 }, lp: [84, 40], lq: [84, 40], pOnly: [200, 4], both: [200, 4], qOnly: [200, 4] },
  disjoint: { P: { cx: 106, cy: CY, rx: 94, ry: 90 }, Q: { cx: 294, cy: CY, rx: 94, ry: 90 }, lp: [34, 40], lq: [366, 40], pOnly: [106, 3], both: [200, 1], qOnly: [294, 3] },
  single: { P: { cx: 200, cy: CY, rx: 136, ry: 94 }, Q: null, lp: [84, 40], lq: [0, 0], pOnly: [200, 4], both: [200, 4], qOnly: [200, 4] },
};
const W = 400;
const GAP = 29;
/** 중심 (cx, cy)에 cols열로 count개 */
const grid = (cx: number, cy: number, cols: number, count: number): [number, number][] => {
  const c = Math.min(cols, Math.max(1, count));
  const rows = Math.max(1, Math.ceil(count / c));
  return Array.from({ length: count }, (_, i) => {
    const r = Math.floor(i / c);
    const inRow = r === rows - 1 ? count - r * c : c;
    return [cx + ((i % c) - (inRow - 1) / 2) * GAP, cy + (r - (rows - 1) / 2) * GAP] as [number, number];
  });
};
const ellPath = (e: Ell) => `M${e.cx - e.rx} ${e.cy}a${e.rx} ${e.ry} 0 1 0 ${2 * e.rx} 0a${e.rx} ${e.ry} 0 1 0 ${-2 * e.rx} 0Z`;

export default function ConditionVennSorter({ params, onState }: WidgetProps<ConditionVennSorterParams, ConditionVennSorterState>) {
  const cfg = withDefaults(params, {
    universe: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as number[],
    p: "div:12",
    q: "div:18",
    mode: "prop" as string,
    sort: "auto" as string,
    adjust: [] as string[],
    pRange: [1, 30] as number[],
    qRange: [1, 30] as number[],
    forms: false,
    common: false,
  });
  const U = [...new Set(cfg.universe.filter((x) => Number.isInteger(x)))].slice(0, 24);
  const mode = (["set", "prop", "cond", "quant"] as const).find((m) => m === cfg.mode) ?? "prop";
  const p0 = parse(cfg.p) ?? { kind: "div", n: 12 };
  const q0 = cfg.q === "" || mode === "quant" ? null : (parse(cfg.q) ?? { kind: "div", n: 18 });
  const tap = cfg.sort === "tap";
  const nameP = mode === "set" ? "A" : "p";
  const nameQ = mode === "set" ? "B" : "q";
  const setP = mode === "set" ? "A" : "P";
  const setQ = mode === "set" ? "B" : "Q";

  const [pn, setPn] = useState(p0.n);
  const [qn, setQn] = useState(q0?.n ?? 0);
  const [sent, setSent] = useState<number[]>([]);
  const [form, setForm] = useState<"pq" | "qp" | "contra">("pq");

  const kp = KINDS[p0.kind];
  const kq = q0 ? KINDS[q0.kind] : null;
  const inP = (x: number) => kp.test(x, pn);
  const inQ = (x: number) => !!kq && kq.test(x, qn);
  const P = U.filter(inP);
  const Q = U.filter(inQ);
  const both = U.filter((x) => inP(x) && inQ(x));
  const pOnly = U.filter((x) => inP(x) && !inQ(x));
  const qOnly = U.filter((x) => !inP(x) && inQ(x));
  const neither = U.filter((x) => !inP(x) && !inQ(x));
  const placed = tap ? sent.filter((x) => U.includes(x)) : U;
  const isPlaced = (x: number) => !tap || sent.includes(x);
  const allSent = placed.length === U.length;
  const pSubQ = pOnly.length === 0;
  const qSubP = qOnly.length === 0;
  const equal = pSubQ && qSubP;
  const foundCounter = pOnly.filter(isPlaced);
  const all = P.length === U.length;
  const some = P.length > 0;
  const code = (k: string, n: number) => (KINDS[k].blank ? `${k}:${n}` : k);

  useReportState(onState, {
    p: code(p0.kind, pn),
    q: q0 ? code(q0.kind, qn) : "",
    P,
    Q,
    both,
    pOnly,
    qOnly,
    neither,
    sent: placed,
    allSent,
    pSubQ,
    qSubP,
    equal,
    foundCounter,
    form,
    all,
    some,
  });

  /* ── 자리 ── */
  const layoutKey = !q0
    ? "single"
    : !allSent
      ? "overlap"
      : equal
        ? "equal"
        : pSubQ
          ? "pInQ"
          : qSubP
            ? "qInP"
            : both.length === 0
              ? "disjoint"
              : "overlap";
  const L = LAYOUTS[layoutKey];
  const waiting = U.filter((x) => !isPlaced(x));
  const TRAY_GAP = 48;
  const perTray = 8;
  const trayRows = tap ? Math.max(1, Math.ceil(U.length / perTray)) : 0;
  const oy = tap ? 14 + trayRows * TRAY_GAP : 0;
  const outRows = Math.max(1, Math.ceil(neither.length / 12));
  const uH = 262 + (outRows - 1) * GAP;
  const H = oy + uH + 6;
  const pos = new Map<number, [number, number]>();
  const put = (xs: number[], at: [number, number]) => {
    const shown = xs.filter(isPlaced);
    grid(at[0], oy + CY, at[1], shown.length).forEach((xy, i) => pos.set(shown[i], xy));
  };
  put(pOnly, L.pOnly);
  put(both, L.both);
  put(qOnly, L.qOnly);
  {
    const shown = neither.filter(isPlaced);
    shown.forEach((x, i) => {
      const r = Math.floor(i / 12);
      const inRow = Math.min(12, shown.length - r * 12);
      pos.set(x, [W / 2 + ((i % 12) - (inRow - 1) / 2) * 31, oy + 242 + r * GAP]);
    });
  }
  U.forEach((x, i) => {
    if (isPlaced(x)) return;
    const r = Math.floor(i / perTray);
    const inRow = Math.min(perTray, U.length - r * perTray);
    pos.set(x, [W / 2 + ((i % perTray) - (inRow - 1) / 2) * TRAY_GAP, 30 + r * TRAY_GAP]);
  });

  /* ── 참·거짓 ── */
  const knownPQ = allSent || foundCounter.length > 0;
  const knownQP = allSent || qOnly.some(isPlaced);
  const truth = (ok: boolean, known: boolean) =>
    !known ? <span className="text-ink-faint">아직 몰라요</span> : ok ? <span className="text-good">참</span> : <span className="text-bad">거짓</span>;
  const condTex = (k: Kind, n: number, sentence: boolean) => k.tex(n) + (sentence && k.word ? "\\text{이다}" : "");
  const notTex = (k: Kind, n: number) => (k.word ? k.tex(n) + "\\text{가 아니다}" : `${k.tex(n)}\\text{ 가 아니다}`);
  const shadeNot = cfg.forms && form === "contra" && !!L.Q;
  const counterIn = form === "qp" ? qOnly : pOnly;
  const showCounter = mode !== "set" && mode !== "quant";

  const send = (x: number) => setSent((s) => (s.includes(x) ? s : [...s, x]));
  const moved = () => setSent([]);
  const lockP = !cfg.adjust.includes("p") || !kp.blank;
  const lockQ = !cfg.adjust.includes("q") || !kq?.blank;

  const tokenClass = (x: number) => {
    if (!isPlaced(x)) return "fill-surface stroke-ink-soft";
    if (showCounter && counterIn.includes(x)) return "fill-bad-soft stroke-bad";
    if (inP(x) && inQ(x)) return "fill-gold-soft stroke-gold";
    if (inP(x)) return "fill-strand-algebra-soft stroke-strand-algebra";
    if (inQ(x)) return "fill-strand-function-soft stroke-strand-function";
    return "fill-sunken stroke-ink-faint";
  };

  const relationTex = () => {
    if (equal) return `${setP} = ${setQ}`;
    if (pSubQ) return `${setP} \\subset ${setQ}`;
    if (qSubP) return `${setQ} \\subset ${setP}`;
    return `${setP} \\not\\subset ${setQ},\\ ${setQ} \\not\\subset ${setP}`;
  };

  const readout =
    mode === "quant" ? (
      <>
        <Readout label="모든 x에 대하여 p">{truth(all, allSent || neither.some(isPlaced))}</Readout>
        <Readout label="어떤 x에 대하여 p">{truth(some, allSent || P.some(isPlaced))}</Readout>
        <Readout label="진리집합">
          <Tex>{`P = ${texSet(P.filter(isPlaced))}`}</Tex>
        </Readout>
      </>
    ) : mode === "set" ? (
      <>
        <Readout tone="algebra">
          <Tex>{`A = ${texSet(P.filter(isPlaced))}`}</Tex>
        </Readout>
        {kq ? (
          <>
            <Readout tone="function">
              <Tex>{`B = ${texSet(Q.filter(isPlaced))}`}</Tex>
            </Readout>
            {allSent && (
              <Readout tone={pSubQ || qSubP ? "good" : "soft"} emphasis={pSubQ || qSubP}>
                <Tex>{relationTex()}</Tex>
              </Readout>
            )}
          </>
        ) : (
          <Readout label="원소의 개수" tone="brand">
            <Tex>{`n(A) = ${P.filter(isPlaced).length}`}</Tex>
          </Readout>
        )}
        {cfg.common && kq && (
          <Readout label="둘 다에 속하는 원소" tone="gold">
            {both.length ? both.join(", ") : "없음"}
          </Readout>
        )}
      </>
    ) : cfg.forms ? (
      <>
        <Readout label={form === "pq" ? "명제 p → q" : form === "qp" ? "역 q → p" : "대우 ~q → ~p"}>{truth(form === "qp" ? qSubP : pSubQ, form === "qp" ? knownQP : knownPQ)}</Readout>
        {allSent && (
          <Readout>
            <Tex>
              {form === "pq"
                ? `P ${pSubQ ? "\\subset" : "\\not\\subset"} Q`
                : form === "qp"
                  ? `Q ${qSubP ? "\\subset" : "\\not\\subset"} P`
                  : `Q^{C} ${pSubQ ? "\\subset" : "\\not\\subset"} P^{C}`}
            </Tex>
          </Readout>
        )}
        {counterIn.filter(isPlaced).length > 0 && (
          <Readout label="반례" tone="bad" emphasis>
            {counterIn.filter(isPlaced).join(", ")}
          </Readout>
        )}
      </>
    ) : !kq ? (
      <>
        <Readout label="p의 진리집합" tone="algebra">
          <Tex>{`P = ${texSet(P.filter(isPlaced))}`}</Tex>
        </Readout>
        {allSent && (
          <Readout label="~p의 진리집합">
            <Tex>{`P^{C} = ${texSet(neither)}`}</Tex>
          </Readout>
        )}
      </>
    ) : (
      <>
        <Readout label="p → q">{truth(pSubQ, knownPQ)}</Readout>
        {mode === "cond" && <Readout label="q → p">{truth(qSubP, knownQP)}</Readout>}
        {foundCounter.length > 0 && (
          <Readout label={mode === "cond" ? "p → q의 반례" : "반례"} tone="bad" emphasis>
            {foundCounter.join(", ")}
          </Readout>
        )}
        {mode === "prop" && allSent && (
          <Readout>
            <Tex>{`P ${pSubQ ? "\\subset" : "\\not\\subset"} Q`}</Tex>
          </Readout>
        )}
        {mode === "cond" && allSent && (
          <Readout tone={pSubQ || qSubP ? "good" : "soft"} emphasis={pSubQ || qSubP}>
            {equal ? "p는 q이기 위한 필요충분조건" : pSubQ ? "p는 q이기 위한 충분조건" : qSubP ? "p는 q이기 위한 필요조건" : "필요조건도 충분조건도 아니에요"}
          </Readout>
        )}
      </>
    );

  const controls =
    !lockP || !lockQ || tap || cfg.forms ? (
      <>
        {cfg.forms && (
          <Segmented
            label="볼 명제"
            value={form}
            onChange={setForm}
            options={[
              { value: "pq", label: "명제" },
              { value: "qp", label: "역" },
              { value: "contra", label: "대우" },
            ]}
          />
        )}
        {!lockP && (
          <Stepper
            label={`${nameP}: ${kp.blank}`}
            ariaLabel={`${nameP}의 수`}
            value={pn}
            onChange={(v) => {
              setPn(v);
              moved();
            }}
            min={cfg.pRange[0] ?? 1}
            max={cfg.pRange[1] ?? 30}
            tone="algebra"
          />
        )}
        {!lockQ && kq && (
          <Stepper
            label={`${nameQ}: ${kq.blank}`}
            ariaLabel={`${nameQ}의 수`}
            value={qn}
            onChange={(v) => {
              setQn(v);
              moved();
            }}
            min={cfg.qRange[0] ?? 1}
            max={cfg.qRange[1] ?? 30}
            tone="function"
          />
        )}
        {tap && (
          <>
            <KitButton onClick={() => setSent((s) => [...s, ...U.filter((x) => !s.includes(x))])} disabled={allSent}>
              모두 놓기
            </KitButton>
            <KitButton variant="ghost" onClick={moved} disabled={!placed.length}>
              처음부터
            </KitButton>
          </>
        )}
      </>
    ) : undefined;

  const uPath = `M4 ${oy + 4}H${W - 4}V${oy + uH}H4Z`;

  return (
    <WidgetFrame
      hint={tap ? "수 카드를 누르면 조건에 맞는 자리로 가요" : !lockP || !lockQ ? "조건의 수를 바꿔 보세요" : undefined}
      readout={readout}
      controls={controls}
    >
      <div className="flex flex-wrap justify-center gap-x-5 gap-y-1 px-1 pb-1.5 text-sm text-ink">
        {mode === "set" ? (
          <>
            <span className="text-strand-algebra">
              <Tex>{`A = \\{x \\mid ${condTex(kp, pn, false)}\\}`}</Tex>
            </span>
            {kq && (
              <span className="text-strand-function">
                <Tex>{`B = \\{x \\mid ${condTex(kq, qn, false)}\\}`}</Tex>
              </span>
            )}
          </>
        ) : shadeNot && kq ? (
          <>
            <span className="text-strand-function">
              <Tex>{`{\\sim}q:\\ ${notTex(kq, qn)}`}</Tex>
            </span>
            <span className="text-strand-algebra">
              <Tex>{`{\\sim}p:\\ ${notTex(kp, pn)}`}</Tex>
            </span>
          </>
        ) : (
          <>
            <span className="text-strand-algebra">
              <Tex>{`p:\\ ${condTex(kp, pn, true)}`}</Tex>
            </span>
            {kq && (
              <span className="text-strand-function">
                <Tex>{`q:\\ ${condTex(kq, qn, true)}`}</Tex>
              </span>
            )}
          </>
        )}
      </div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="mx-auto block h-auto w-full"
        style={{ maxWidth: 620 }}
        role="group"
        aria-label={`수 카드 ${U.length}장을 조건 ${nameP}${kq ? `, ${nameQ}` : ""}로 가른 벤 다이어그램`}
      >
        <path d={uPath} className="fill-surface stroke-ink-faint" strokeWidth={1.5} />
        <g transform={`translate(0 ${oy})`}>
          {shadeNot && L.Q && (
            <>
              <path d={`M4 4H${W - 4}V${uH}H4Z${ellPath(L.P)}`} fillRule="evenodd" className="fill-strand-algebra" fillOpacity={0.13} />
              <path d={`M4 4H${W - 4}V${uH}H4Z${ellPath(L.Q)}`} fillRule="evenodd" className="fill-strand-function" fillOpacity={0.16} />
            </>
          )}
          <ellipse
            {...L.P}
            className={`stroke-strand-algebra ${shadeNot ? "fill-none" : "fill-strand-algebra-soft"}`}
            fillOpacity={0.5}
            strokeWidth={2}
            style={{ transition: "all .35s" }}
          />
          {L.Q && (
            <ellipse
              {...L.Q}
              className={`stroke-strand-function ${shadeNot ? "fill-none" : "fill-strand-function-soft"}`}
              fillOpacity={0.5}
              strokeWidth={2}
              strokeDasharray={layoutKey === "equal" ? "7 6" : undefined}
              style={{ transition: "all .35s" }}
            />
          )}
          <text x={14} y={24} fontSize={15} fontStyle="italic" className="fill-ink-soft">
            U
          </text>
          {layoutKey === "equal" ? (
            <text x={L.lp[0]} y={L.lp[1]} textAnchor="middle" fontSize={16} fontWeight={700} fontStyle="italic" className="fill-ink">
              {setP} = {setQ}
            </text>
          ) : (
            <>
              <text x={L.lp[0]} y={L.lp[1]} textAnchor="middle" fontSize={17} fontWeight={700} fontStyle="italic" className="fill-strand-algebra">
                {setP}
              </text>
              {L.Q && (
                <text x={L.lq[0]} y={L.lq[1]} textAnchor="middle" fontSize={17} fontWeight={700} fontStyle="italic" className="fill-strand-function">
                  {setQ}
                </text>
              )}
            </>
          )}
        </g>
        {U.map((x) => {
          const [tx, ty] = pos.get(x) ?? [0, 0];
          const waitingNow = !isPlaced(x);
          const label = String(x).replace("-", "−");
          const body = (
            <>
              <circle r={waitingNow ? 19 : 12.5} className={tokenClass(x)} strokeWidth={1.8} style={{ transition: "r .3s" }} />
              <text y={waitingNow ? 6 : 4.5} textAnchor="middle" fontSize={waitingNow ? 17 : 12.5} fontWeight={600} className="fill-ink" pointerEvents="none">
                {label}
              </text>
            </>
          );
          const style = { transform: `translate(${tx}px, ${ty}px)`, transition: "transform .4s" };
          return waitingNow ? (
            <g
              key={x}
              role="button"
              tabIndex={0}
              aria-label={`수 카드 ${label}, 눌러서 놓기`}
              onClick={() => send(x)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  send(x);
                }
              }}
              className="cursor-pointer outline-none motion-reduce:!transition-none [&:focus-visible>.ring]:opacity-100"
              style={{ ...style, touchAction: "manipulation", outline: "none" }}
            >
              <circle r={24} className="fill-transparent" />
              <circle r={22.5} className="ring fill-none stroke-brand opacity-0" strokeWidth={3} />
              {body}
            </g>
          ) : (
            <g key={x} className="motion-reduce:!transition-none" style={style} aria-label={`${label}`}>
              {body}
            </g>
          );
        })}
      </svg>
      {shadeNot && <p className="pb-1 text-center text-xs text-ink-soft">파란 칠: Q의 바깥(~q) · 보라 칠: P의 바깥(~p)</p>}
      {tap && waiting.length > 0 && <p className="pb-1 text-center text-xs text-ink-faint">남은 카드 {waiting.length}장</p>}
    </WidgetFrame>
  );
}
