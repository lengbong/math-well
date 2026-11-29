"use client";
/**
 * 거듭제곱 타일 줄(고2 대수 '지수와 로그'). 세 레슨 내내 한 그림을 쓴다:
 *   수 하나 = "같은 수 타일을 몇 장 곱한 줄". 64 = [2][2][2][2][2][2] (2 타일 6장)
 *
 * mode
 * - "root": 줄을 똑같이 n묶음으로 나눈다. 한 묶음 = n제곱근(n번 곱하면 처음 수).
 *     take: 한 묶음을 m개 가져오기(= (ⁿ√a)^m = a^(m/n)). 묶음이 모자라면 같은 줄을 한 장 더 꺼낸다.
 *     again: 한 묶음을 다시 똑같이 나누기(= ᵐ√ⁿ√a = ᵐⁿ√a).
 *     똑같이 나눠지지 않으면 줄 전체를 한 덩어리로 보고 n조각으로 쪼갠 크기(소수 근삿값)를 보여 준다.
 * - "exp": 1에서 출발해 지수 k만큼 ×밑 타일(k > 0) 또는 ÷밑 타일(k < 0)을 놓는다. k = 0이면 아무것도 없다 = 1.
 *     law: 두 지수를 이어 놓고, ×와 ÷ 타일 한 쌍은 지워진다(= a^m × a^n = a^(m+n)).
 * - "log": 목표 수가 될 때까지 ×밑 타일을 놓아 센다. 그 장수가 로그. bundle이면 타일 g장을 큰 타일 하나로 묶어 다시 센다.
 * - "logmul": 두 줄 M, N을 이어 붙이면(곱) 장수가 더해지고, 지우면(나누기) 빼진다.
 */
import { useState, type ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Readout, Segmented, Stepper, Tex, WidgetFrame, clamp, cleanFloat, fmtFrac, fmtNum, isLocked, josa, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "거듭제곱 타일 줄",
  description: "수를 같은 타일을 곱한 줄로 보고, 똑같이 묶어 나누거나(거듭제곱근) 장수를 세어(로그) 봐요.",
  strand: "number",
  lab: true,
};

type Mode = "root" | "exp" | "log" | "logmul";
const MODES: Mode[] = ["root", "exp", "log", "logmul"];

export type H2ExpLogTilesParams = {
  mode?: string;
  /** root: 처음 수를 [밑, 장수] 목록으로. 예: [[2, 6]] = 64, [[2, 3], [3, 3]] = 216 */
  factors?: number[][];
  /** root: 처음 묶음 수, 최대 묶음 수 */
  n?: number;
  nMax?: number;
  /** root: 가져올 묶음 수 m을 보일지(처음 값). 최대는 takeMax(기본 2n의 최대) */
  take?: number;
  takeMax?: number;
  /** root: "root" = ⁿ√a로 쓰기(기본), "power" = a^(m/n)으로 쓰기 */
  notation?: string;
  /** root: 한 묶음을 다시 나누는 단추를 보일지 */
  again?: boolean;
  /** exp·log·logmul: 밑(타일 하나의 값) */
  base?: number;
  /** exp: 처음 지수, 범위 */
  k?: number;
  kMin?: number;
  kMax?: number;
  /** exp: 두 지수를 이어 놓기(지수법칙). 둘째 지수의 처음 값 */
  law?: boolean;
  k2?: number;
  /** log: 목표 수, 고를 수 있는 밑, 처음 장수, 장수 범위 */
  target?: number;
  bases?: number[];
  x?: number;
  xMin?: number;
  xMax?: number;
  /** log: 큰 타일로 묶어 세기 단추를 보일지 */
  bundle?: boolean;
  /** logmul: M, N의 장수, 처음 연산 */
  p?: number;
  q?: number;
  op?: string;
  lockOp?: boolean;
  /** true | ["n", "take", "again", "k", "k2", "x", "base", "g", "p", "q"] */
  lock?: boolean | string[];
};

export interface H2ExpLogTilesState {
  mode: Mode;
  /** root: 처음 수, 묶음 수, 가져온 묶음 수, 다시 나눈 수, 똑같이 나눠지는지 */
  a: number;
  n: number;
  m: number;
  again: number;
  divisible: boolean;
  /** exp·log·logmul: 밑 */
  base: number;
  /** exp: 지수(law면 첫째·둘째) */
  k: number;
  k2: number;
  /** log: 놓은 장수, 큰 타일 크기, 목표, 목표와 같은지 */
  x: number;
  g: number;
  target: number;
  hit: boolean;
  /** logmul: M, N의 장수와 연산 */
  p: number;
  q: number;
  op: "×" | "÷";
  /** 지금 줄이 나타내는 값(root: 가져온 묶음의 값, 다시 나눴으면 작은 묶음 하나의 값) */
  value: number;
}

/* ───────── 표기 도우미 ───────── */

const isInt = (v: number) => Math.abs(v - Math.round(v)) < 1e-9;
/** 정수면 그대로, 간단한 분수면 분수, 아니면 ≈ 소수 */
function valTxt(v: number): string {
  if (isInt(v)) return fmtNum(Math.round(v));
  const f = fmtFrac(v, { maxDen: 4096 });
  if (f.includes("/")) return f;
  return `약 ${fmtNum(v, { digits: 3 })}`;
}
function valTex(v: number): string {
  if (isInt(v)) return String(Math.round(v));
  const f = fmtFrac(v, { maxDen: 4096 });
  if (f.includes("/")) {
    const neg = f.startsWith("−");
    const [n, d] = f.replace("−", "").split("/");
    return `${neg ? "-" : ""}\\frac{${n}}{${d}}`;
  }
  return `\\approx ${fmtNum(v, { digits: 3 })}`;
}
/** = 를 붙여 쓸 때: 정확하면 "= 4", 근삿값이면 "\approx 1.26" */
const eqTex = (v: number) => (valTex(v).startsWith("\\approx") ? valTex(v) : `= ${valTex(v)}`);
const rootTex = (n: number, inner: string) => (n === 2 ? `\\sqrt{${inner}}` : `\\sqrt[${n}]{${inner}}`);
const fracTex = (m: number, n: number) => {
  if (n === 1) return String(m);
  return `${m < 0 ? "-" : ""}\\frac{${Math.abs(m)}}{${n}}`;
};
const powTex = (b: number, e: string) => `${b}^{${e}}`;

/* ───────── 타일 ───────── */

const BASE_TONES = [
  "border-strand-number bg-strand-number-soft text-strand-number",
  "border-strand-algebra bg-strand-algebra-soft text-strand-algebra",
  "border-strand-function bg-strand-function-soft text-strand-function",
];
const DIV_LOOK = "border-dashed border-strand-data bg-surface text-strand-data";
/** 지워진 타일: 원래 색을 흐리게 두고 빨간 줄을 긋는다(무엇과 무엇이 짝지어 지워졌는지 보이게) */
const struck = (look: string) => `${look} opacity-40 line-through decoration-bad decoration-2`;

function Tile({ label, look, small = false }: { label: string; look: string; small?: boolean }) {
  return (
    <span className={`flex shrink-0 items-center justify-center rounded-md border-2 font-semibold ${small ? "h-8 min-w-8 px-1 text-sm" : "h-10 min-w-10 px-1.5 text-base"} ${look}`}>
      {label}
    </span>
  );
}
const One = () => (
  <span className="flex h-10 min-w-10 shrink-0 items-center justify-center rounded-full border-2 border-ink-faint bg-surface px-2 text-base font-semibold text-ink-soft" title="출발: 1">
    1
  </span>
);

export default function H2ExpLogTiles({ params, onState }: WidgetProps<H2ExpLogTilesParams, H2ExpLogTilesState>) {
  const P = withDefaults(params, {
    mode: "root",
    factors: [[2, 6]] as number[][],
    n: 2,
    nMax: 6,
    take: undefined as number | undefined,
    takeMax: undefined as number | undefined,
    notation: "root",
    again: false,
    base: 2,
    k: 3,
    kMin: -4,
    kMax: 6,
    law: false,
    k2: -2,
    target: 32,
    bases: undefined as number[] | undefined,
    x: 0,
    xMin: 0,
    xMax: 8,
    bundle: false,
    p: 3,
    q: 2,
    op: "×",
    lockOp: false,
    lock: false as boolean | string[],
  });
  const mode: Mode = MODES.includes(P.mode as Mode) ? (P.mode as Mode) : "root";
  const lk = (key: string) => isLocked(P.lock, key);

  // root
  const factors = (Array.isArray(P.factors) && P.factors.length ? P.factors : [[2, 6]])
    .filter((f) => Array.isArray(f) && f.length === 2)
    .map(([b, c]) => [Math.max(2, Math.round(b)), clamp(Math.round(c), 1, 12)] as [number, number]);
  const a = factors.reduce((acc, [b, c]) => acc * b ** c, 1);
  const nMax = clamp(Math.round(P.nMax), 2, 12);
  const showTake = P.take != null;
  const takeMax = clamp(Math.round(P.takeMax ?? 2 * nMax), 1, 12);
  const [n, setN] = useState(() => clamp(Math.round(P.n), 1, nMax));
  const [m, setM] = useState(() => (showTake ? clamp(Math.round(P.take!), 0, takeMax) : 1));
  const [again, setAgain] = useState(1);

  // exp / log / logmul
  const bases = Array.isArray(P.bases) && P.bases.length ? P.bases.map((b) => Math.round(b)) : [Math.round(P.base)];
  const [base, setBase] = useState(() => (bases.includes(Math.round(P.base)) ? Math.round(P.base) : bases[0]));
  const kMin = Math.round(P.kMin);
  const kMax = Math.round(P.kMax);
  const [k, setK] = useState(() => clamp(Math.round(P.k), kMin, kMax));
  const [k2, setK2] = useState(() => clamp(Math.round(P.k2), kMin, kMax));
  const xMin = Math.round(P.xMin);
  const xMax = Math.round(P.xMax);
  const [x, setX] = useState(() => clamp(Math.round(P.x), xMin, xMax));
  const [g, setG] = useState(1);
  const [p, setP] = useState(() => clamp(Math.round(P.p), 0, 8));
  const [q, setQ] = useState(() => clamp(Math.round(P.q), 0, 8));
  const [op, setOp] = useState<"×" | "÷">(P.op === "÷" ? "÷" : "×");

  /* ───────── 계산 ───────── */
  const divisible = factors.every(([, c]) => c % n === 0);
  const groupCounts = divisible ? factors.map(([b, c]) => [b, c / n] as [number, number]) : null;
  const groupValue = a ** (1 / n);
  const againOk = !!groupCounts && groupCounts.every(([, c]) => c % again === 0);
  const target = P.target;
  let value: number;
  if (mode === "root") value = again > 1 ? a ** (1 / (n * again)) : groupValue ** m;
  else if (mode === "exp") value = base ** (P.law ? k + k2 : k);
  else if (mode === "log") value = base ** x;
  else value = base ** (op === "×" ? p + q : p - q);
  value = cleanFloat(isInt(value) ? Math.round(value) : value);
  const hit = mode === "log" && Math.abs(value - target) < 1e-9;

  useReportState(onState, {
    mode,
    a,
    n,
    m,
    again,
    divisible,
    base,
    k,
    k2,
    x,
    g,
    target,
    hit,
    p,
    q,
    op,
    value,
  });

  /* ───────── 모드별 그림·값·조작 ───────── */
  let board: ReactNode;
  let readout: ReactNode;
  let controls: ReactNode;
  let footer: ReactNode;
  let hint = "";

  if (mode === "root") {
    hint = showTake ? "묶음 수와 가져올 묶음 수를 바꿔 보세요" : "몇 묶음으로 똑같이 나눌지 바꿔 보세요";
    const toneOfBase = (b: number) => BASE_TONES[factors.findIndex(([fb]) => fb === b) % BASE_TONES.length];
    const rows = showTake ? Math.max(1, Math.ceil(m / Math.max(1, n))) : 1;
    const aTex = String(a);
    const rootT = rootTex(n, aTex);
    board = (
      <div className="flex flex-col gap-3">
        {Array.from({ length: rows }, (_, r) => (
          <div key={r} className="flex flex-col gap-1">
            <span className="text-xs text-ink-faint">
              {r === 0 ? `${a} = ${factors.map(([b, c]) => Array(c).fill(b).join(" × ")).join(" × ")}` : `${a} 한 줄 더`}
            </span>
            {divisible && groupCounts ? (
              <div className="flex flex-wrap gap-2">
                {Array.from({ length: n }, (_, j) => {
                  const idx = r * n + j;
                  const picked = showTake ? idx < m : idx === 0 && n > 1;
                  const split = again > 1 && idx === 0 && againOk;
                  return (
                    <div
                      key={j}
                      className={`flex min-w-0 flex-wrap items-center gap-1 rounded-xl border-2 p-1.5 ${picked ? "border-good bg-good-soft" : "border-line bg-surface"}`}
                      aria-label={`${idx + 1}번째 묶음${picked ? "(가져옴)" : ""}`}
                    >
                      {split
                        ? Array.from({ length: again }, (_, s) => (
                            <div key={s} className={`flex flex-wrap gap-1 rounded-lg border-2 border-dashed p-1 ${s === 0 ? "border-brand bg-brand-soft" : "border-line"}`}>
                              {groupCounts.flatMap(([b, c]) => Array.from({ length: c / again }, (_, t) => <Tile key={`${b}-${t}`} label={String(b)} look={toneOfBase(b)} small />))}
                            </div>
                          ))
                        : groupCounts.flatMap(([b, c]) => Array.from({ length: c }, (_, t) => <Tile key={`${b}-${t}`} label={String(b)} look={toneOfBase(b)} />))}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-col gap-1.5">
                {r === 0 && (
                  <div className="flex flex-wrap gap-1">
                    {factors.flatMap(([b, c]) => Array.from({ length: c }, (_, t) => <Tile key={`${b}-${t}`} label={String(b)} look={toneOfBase(b)} small />))}
                  </div>
                )}
              <div className="flex min-w-0 overflow-hidden rounded-xl border-2 border-line">
                {Array.from({ length: n }, (_, j) => {
                  const idx = r * n + j;
                  const picked = showTake ? idx < m : idx === 0;
                  return (
                    <div
                      key={j}
                      className={`flex h-12 min-w-0 flex-1 items-center justify-center border-r-2 border-dashed border-line text-xs font-semibold last:border-r-0 ${picked ? "bg-good-soft text-good" : "bg-strand-number-soft text-strand-number"}`}
                    >
                      {fmtNum(groupValue, { digits: 2 })}
                    </div>
                  );
                })}
              </div>
              </div>
            )}
          </div>
        ))}
        {!divisible && (
          <p className="text-xs text-ink-soft">
            {factors.length > 1 ? `${factors.map(([b, c]) => `${b} 타일 ${c}장`).join(", ")}을 각각` : `타일 ${factors[0][1]}장을`} 똑같이 {n}묶음으로 나눌 수 없어요. 그래도 {josa(a, "을/를")} 한 덩어리로 보고 {n}조각으로 쪼개면, 한 조각은{" "}
            <b>{`약 ${josa(fmtNum(groupValue, { digits: 3 }), "이에요/예요")}`}</b>. 정수는 아니지만 {n}번 곱하면 {josa(a, "이/가")} 되는 수예요.
          </p>
        )}
      </div>
    );
    const notationPow = P.notation === "power";
    const groupEq = `${rootT} ${eqTex(groupValue)}`;
    readout = (
      <>
        {again > 1 ? (
          <Readout label="작은 묶음 하나" tone="brand" emphasis>
            <Tex>{`${rootTex(again, rootT)} = ${rootTex(n * again, aTex)} ${eqTex(value)}`}</Tex>
          </Readout>
        ) : showTake ? (
          <Readout label={`묶음 ${m}개`} tone="good" emphasis>
            <Tex>{`${notationPow ? `${powTex(a, fracTex(m, n))} = ` : ""}(${rootT})^{${m}} ${eqTex(value)}`}</Tex>
          </Readout>
        ) : (
          <Readout label="한 묶음" tone="good" emphasis>
            <Tex>{n === 1 ? `${a}` : groupEq}</Tex>
          </Readout>
        )}
        {again === 1 && !showTake && n > 1 && (
          <Readout label="확인">
            <Tex>{`${divisible ? valTex(groupValue) : `(${fmtNum(groupValue, { digits: 3 })})`}^{${n}} ${divisible ? "=" : "\\approx"} ${a}`}</Tex>
          </Readout>
        )}
        {again > 1 && !againOk && <Readout tone="bad">이 묶음은 {again}묶음으로 똑같이 나눠지지 않아요</Readout>}
      </>
    );
    controls = (
      <>
        {!lk("n") && <Stepper label="묶음 수 n" value={n} onChange={(v) => (setN(v), setAgain(1))} min={showTake ? 1 : 2} max={nMax} />}
        {showTake && !lk("take") && <Stepper label="가져올 묶음 수 m" value={m} onChange={setM} min={0} max={takeMax} tone="good" />}
        {P.again && !lk("again") && <Stepper label="한 묶음을 다시 나누기" value={again} onChange={setAgain} min={1} max={6} tone="brand" format={(v) => (v === 1 ? "안 함" : `${v}묶음`)} />}
      </>
    );
  } else if (mode === "exp") {
    hint = P.law ? "두 지수를 바꿔 보세요. ×와 ÷ 한 쌍은 지워져요" : "지수를 하나씩 줄여 보세요. 타일이 하나 빠질 때마다 어떻게 되나요?";
    const tiles = (cnt: number, look: string, keyp: string, struckN = 0) =>
      Array.from({ length: Math.abs(cnt) }, (_, i) => <Tile key={`${keyp}${i}`} label={`${cnt > 0 ? "×" : "÷"}${base}`} look={i < struckN ? struck(cnt > 0 ? look : DIV_LOOK) : cnt > 0 ? look : DIV_LOOK} />);
    if (P.law) {
      // 첫째 줄과 둘째 줄의 부호가 반대면 min(|k|, |k2|)쌍이 지워진다
      const cancel = Math.sign(k) * Math.sign(k2) < 0 ? Math.min(Math.abs(k), Math.abs(k2)) : 0;
      board = (
        <div className="flex flex-wrap items-center gap-1.5">
          <One />
          {tiles(k, BASE_TONES[0], "a", cancel)}
          <span className="mx-1 h-8 w-px bg-line" aria-hidden />
          {Array.from({ length: Math.abs(k2) }, (_, i) => (
            <Tile key={`b${i}`} label={`${k2 > 0 ? "×" : "÷"}${base}`} look={i < cancel ? struck(k2 > 0 ? BASE_TONES[1] : DIV_LOOK) : k2 > 0 ? BASE_TONES[1] : DIV_LOOK} />
          ))}
          {k === 0 && k2 === 0 && <span className="text-sm text-ink-faint">아무 타일도 없어요</span>}
        </div>
      );
      readout = (
        <>
          <Readout label="지수법칙" tone="good" emphasis>
            <Tex>{`${powTex(base, String(k))} \\times ${powTex(base, String(k2))} = ${powTex(base, String(k + k2))} ${eqTex(value)}`}</Tex>
          </Readout>
          <Readout label="남은 타일">{Math.abs(k + k2) === 0 ? "없음(= 1)" : `${k + k2 > 0 ? "×" : "÷"}${base} ${Math.abs(k + k2)}장`}</Readout>
        </>
      );
      controls = (
        <>
          {!lk("k") && <Stepper label="첫째 지수" value={k} onChange={setK} min={kMin} max={kMax} tone="number" />}
          {!lk("k2") && <Stepper label="둘째 지수" value={k2} onChange={setK2} min={kMin} max={kMax} tone="algebra" />}
        </>
      );
    } else {
      board = (
        <div className="flex flex-wrap items-center gap-1.5">
          <One />
          {tiles(k, BASE_TONES[0], "t")}
          {k === 0 && <span className="text-sm text-ink-faint">아무것도 곱하지 않았어요</span>}
        </div>
      );
      readout = (
        <>
          <Readout label="값" tone="good" emphasis>
            <Tex>{`${powTex(base, String(k))} ${eqTex(value)}`}</Tex>
          </Readout>
          <Readout label="타일">{k === 0 ? "0장" : k > 0 ? `×${base} ${k}장` : `÷${base} ${-k}장`}</Readout>
        </>
      );
      controls = !lk("k") && <Stepper label="지수 k" value={k} onChange={setK} min={kMin} max={kMax} tone="number" />;
      const span = Array.from({ length: kMax - kMin + 1 }, (_, i) => kMin + i);
      footer = (
        <div className="flex flex-col gap-1">
          <div className="overflow-x-auto">
            <table className="mx-auto border-separate border-spacing-1 text-center text-sm">
              <tbody>
                <tr>
                  {span.map((j) => (
                    <td key={j} className={`rounded-lg px-2 py-1 ${j === k ? "bg-good-soft font-semibold text-good ring-2 ring-good" : j < 0 ? "bg-strand-data-soft text-strand-data" : "bg-sunken text-ink-soft"}`}>
                      <Tex>{powTex(base, String(j))}</Tex>
                    </td>
                  ))}
                </tr>
                <tr>
                  {span.map((j) => (
                    <td key={j} className={`px-2 py-1 ${j === k ? "font-semibold text-good" : "text-ink-soft"}`}>
                      <Tex>{valTex(base ** j)}</Tex>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-xs text-ink-faint">
            오른쪽으로 한 칸 = ×{base}, 왼쪽으로 한 칸 = ÷{base}
          </p>
        </div>
      );
    }
  } else if (mode === "log") {
    hint =
      P.bundle && lk("x")
        ? "작은 타일 몇 장을 큰 타일 하나로 묶을지 바꿔 보세요"
        : `${josa(target === Math.round(target) ? target : fmtFrac(target), "이/가")} 될 때까지 ×${base} 타일을 놓아 보세요`;
    const gg = P.bundle ? g : 1;
    const cnt = Math.abs(x);
    const groups: number[][] = [];
    for (let i = 0; i < cnt; i += gg) groups.push(Array.from({ length: Math.min(gg, cnt - i) }, (_, t) => i + t));
    board = (
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <One />
          {groups.map((grp, gi) =>
            gg > 1 ? (
              <div key={gi} className={`flex gap-1 rounded-lg border-2 p-1 ${grp.length === gg ? "border-brand bg-brand-soft" : "border-dashed border-line"}`}>
                {grp.map((i) => (
                  <Tile key={i} label={`${x > 0 ? "×" : "÷"}${base}`} look={x > 0 ? BASE_TONES[0] : DIV_LOOK} small />
                ))}
              </div>
            ) : (
              grp.map((i) => <Tile key={i} label={`${x > 0 ? "×" : "÷"}${base}`} look={x > 0 ? BASE_TONES[0] : DIV_LOOK} />)
            ),
          )}
          {x === 0 && <span className="text-sm text-ink-faint">아직 타일이 없어요</span>}
        </div>
        <p className={`text-sm font-semibold ${hit ? "text-good" : "text-ink-soft"}`}>
          {hit ? "딱 맞아요!" : value < target ? `${valTxt(value)}: 목표 ${valTxt(target)}보다 작아요` : `${valTxt(value)}: 목표 ${valTxt(target)}보다 커요`}
        </p>
      </div>
    );
    const tgt = valTex(target);
    readout = (
      <>
        <Readout label="지금" tone="brand">
          <Tex>{`${powTex(base, String(x))} ${eqTex(value)}`}</Tex>
        </Readout>
        <Readout label="목표">
          <Tex>{tgt}</Tex>
        </Readout>
        {hit && (
          <Readout label="그래서" tone="good" emphasis>
            <Tex>{`\\log_{${base}} ${tgt.startsWith("\\frac") ? `\\left(${tgt}\\right)` : tgt} = ${x}`}</Tex>
          </Readout>
        )}
        {hit && gg > 1 && (
          <Readout label={`큰 타일(×${base ** gg})로 세면`} tone="brand" emphasis>
            <Tex>{`\\log_{${base ** gg}} ${tgt} = ${fracTex(x / gcdInt(x, gg), gg / gcdInt(x, gg))}`}</Tex>
          </Readout>
        )}
      </>
    );
    controls = (
      <>
        {bases.length > 1 && !lk("base") && (
          <Segmented label="밑(타일 하나의 값)" value={base} onChange={(v) => (setBase(v), setX(clamp(0, xMin, xMax)), setG(1))} options={bases.map((b) => ({ value: b, label: `밑 ${b}` }))} />
        )}
        {!lk("x") && <Stepper label="타일 수" value={x} onChange={setX} min={xMin} max={xMax} tone="number" />}
        {P.bundle && !lk("g") && <Stepper label="큰 타일 하나 = 작은 타일 몇 장" value={g} onChange={setG} min={1} max={3} tone="brand" />}
      </>
    );
  } else {
    hint = "두 줄을 이어 붙이면(곱하기) 타일 수는 어떻게 되나요?";
    const cancel = op === "÷" ? Math.min(p, q) : 0;
    const M = base ** p;
    const N = base ** q;
    board = (
      <div className="flex flex-col gap-2">
        <Row label={`M = ${M}`}>
          {Array.from({ length: p }, (_, i) => (
            <Tile key={i} label={`×${base}`} look={BASE_TONES[0]} small />
          ))}
        </Row>
        <Row label={`N = ${N}`}>
          {Array.from({ length: q }, (_, i) => (
            <Tile key={i} label={`×${base}`} look={BASE_TONES[1]} small />
          ))}
        </Row>
        <Row label={op === "×" ? `M × N = ${valTxt(value)}` : `M ÷ N = ${valTxt(value)}`} strong>
          {Array.from({ length: p }, (_, i) => (
            <Tile key={`m${i}`} label={`×${base}`} look={i < cancel ? struck(BASE_TONES[0]) : BASE_TONES[0]} small />
          ))}
          {Array.from({ length: q }, (_, i) => (
            <Tile key={`n${i}`} label={`${op}${base}`} look={op === "×" ? BASE_TONES[1] : i < cancel ? struck(DIV_LOOK) : DIV_LOOK} small />
          ))}
        </Row>
      </div>
    );
    const r = op === "×" ? p + q : p - q;
    readout = (
      <Readout label="타일 수" tone="good" emphasis>
        <Tex>{`\\log_{${base}}(M ${op === "×" ? "\\times" : "\\div"} N) = ${p} ${op === "×" ? "+" : "-"} ${q} = ${r}`}</Tex>
      </Readout>
    );
    controls = (
      <>
        {!P.lockOp && (
          <Segmented
            label="연산"
            value={op}
            onChange={setOp}
            options={[
              { value: "×", label: "곱하기 (이어 붙이기)" },
              { value: "÷", label: "나누기 (지우기)" },
            ]}
          />
        )}
        {!lk("p") && <Stepper label="M의 타일 수" value={p} onChange={setP} min={0} max={6} tone="number" />}
        {!lk("q") && <Stepper label="N의 타일 수" value={q} onChange={setQ} min={0} max={6} tone="algebra" />}
      </>
    );
  }

  return (
    <WidgetFrame hint={hint} readout={readout} controls={controls} footer={footer}>
      <div className="min-w-0 rounded-xl bg-sunken/50 p-3" role="img" aria-label={ariaOf(mode, { a, n, m, base, k, k2, x, target, value, law: P.law })}>
        {board}
      </div>
    </WidgetFrame>
  );
}

function Row({ label, strong = false, children }: { label: string; strong?: boolean; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <span className={`text-xs ${strong ? "font-semibold text-ink" : "text-ink-faint"}`}>{label}</span>
      <div className={`flex min-h-10 flex-wrap items-center gap-1 rounded-lg p-1 ${strong ? "border-2 border-good" : ""}`}>{children}</div>
    </div>
  );
}

function gcdInt(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a || 1;
}

function ariaOf(mode: Mode, s: { a: number; n: number; m: number; base: number; k: number; k2: number; x: number; target: number; value: number; law: boolean }): string {
  if (mode === "root") return `${s.a}의 타일 줄을 ${s.n}묶음으로 나눔. 지금 값 ${valTxt(s.value)}`;
  if (mode === "exp") return s.law ? `${s.base}의 ${s.k}제곱 곱하기 ${s.base}의 ${s.k2}제곱 = ${valTxt(s.value)}` : `${s.base}의 ${s.k}제곱 = ${valTxt(s.value)}`;
  if (mode === "log") return `×${s.base} 타일 ${s.x}장, 값 ${valTxt(s.value)}, 목표 ${valTxt(s.target)}`;
  return `타일 줄 곱하기·나누기, 값 ${valTxt(s.value)}`;
}
