"use client";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  KitButton,
  Readout,
  Stage,
  Tex,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtFrac,
  gcd,
  texPoly,
  useReducedMotion,
  useReportState,
  useStage,
  withDefaults,
  josa,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "양팔 저울",
  description: "x 상자와 1 추로 일차방정식을 만들고, 양쪽에서 같은 것을 빼거나 나눠 x를 찾아요.",
  strand: "algebra",
  lab: true,
};

/**
 * params
 * - equation: "3x + 2 = x + 8" 같은 글 또는 [a, b, c, d] (ax + b = cx + d). 계수는 0 이상의 정수.
 *   해가 양수가 아니면 기본 방정식을 쓴다. 기본 "2x + 3 = 9"
 * - allowOneSide: 접시의 물건을 눌러 한쪽에서만 빼기(균형이 깨지는 걸 보여 줌). 기본 true
 * - allowDivide: ÷ 조작. 기본 true
 * - lock: true면 조작 없이 보기만
 *
 * onState: { left: {x, n}, right: {x, n}, balanced, solved, solution: number|null, moves }
 *   (x = 상자 수, n = 1 추 수, solved = 한쪽에 x 하나만, 다른 쪽에 추만 남고 균형)
 */
type Params = {
  equation?: string | [number, number, number, number];
  allowOneSide?: boolean;
  allowDivide?: boolean;
  lock?: boolean;
};

interface Pan {
  x: number;
  n: number;
}
interface Scale {
  L: Pan;
  R: Pan;
}
type State = { left: Pan; right: Pan; balanced: boolean; solved: boolean; solution: number | null; moves: number };

const DEFAULT: [number, number, number, number] = [2, 3, 0, 9];
const MAX_X = 12;
const MAX_N = 30;

function parseSide(side: string): [number, number] | null {
  const s = side.replace(/\s+/g, "").replace(/−/g, "-");
  if (!s) return [0, 0];
  let a = 0, b = 0;
  for (const term of s.split(/(?=[+-])/)) {
    if (!term) continue;
    const m = /^([+-]?)(\d*)(x?)$/.exec(term);
    if (!m || (!m[2] && !m[3])) return null;
    const sign = m[1] === "-" ? -1 : 1;
    const k = m[2] ? Number(m[2]) : 1;
    if (m[3]) a += sign * k;
    else b += sign * k;
  }
  return [a, b];
}

function parseEquation(eq: unknown): [number, number, number, number] {
  let v: number[] | null = null;
  if (typeof eq === "string" && eq.includes("=")) {
    const [l, r] = eq.split("=");
    const L = parseSide(l), R = parseSide(r);
    if (L && R) v = [...L, ...R];
  } else if (Array.isArray(eq) && eq.length === 4 && eq.every((n) => typeof n === "number")) v = eq as number[];
  const ok =
    v &&
    v.every((n) => Number.isInteger(n) && n >= 0) &&
    v[0] <= MAX_X && v[2] <= MAX_X && v[1] <= MAX_N && v[3] <= MAX_N &&
    v[0] !== v[2] &&
    (v[3] - v[1]) / (v[0] - v[2]) > 0;
  if (!ok) {
    if (eq !== undefined && process.env.NODE_ENV !== "production")
      console.warn(`[BalanceScale] equation ${JSON.stringify(eq)}을(를) 쓸 수 없어요(0 이상 정수, 해는 양수). 기본값을 써요.`);
    return DEFAULT;
  }
  return v as [number, number, number, number];
}

const mass = (p: Pan, x: number) => p.x * x + p.n;

export default function BalanceScale({ params, onState }: WidgetProps<Params, State>) {
  const p = withDefaults(params, {
    equation: undefined as unknown,
    allowOneSide: true,
    allowDivide: true,
    lock: false,
  });
  const [eq] = useState(() => parseEquation(p.equation));
  const X = cleanFloat((eq[3] - eq[1]) / (eq[0] - eq[2])); // 숨은 x 값(상자 하나의 무게)
  const init: Scale = { L: { x: eq[0], n: eq[1] }, R: { x: eq[2], n: eq[3] } };
  const [hist, setHist] = useState<Scale[]>([init]);
  const cur = hist[hist.length - 1];
  const locked = p.lock === true;

  const mL = mass(cur.L, X), mR = mass(cur.R, X);
  const balanced = Math.abs(mL - mR) < 1e-9;
  const isAlone = (a: Pan, b: Pan) => a.x === 1 && a.n === 0 && b.x === 0;
  const solved = balanced && (isAlone(cur.L, cur.R) || isAlone(cur.R, cur.L));
  const solution = solved ? (cur.L.x === 1 ? cur.R.n : cur.L.n) : null;

  useReportState(onState, { left: cur.L, right: cur.R, balanced, solved, solution, moves: hist.length - 1 });

  const push = (s: Scale) => setHist((h) => [...h, s]);
  const both = (fn: (q: Pan) => Pan) => push({ L: fn(cur.L), R: fn(cur.R) });
  const canSubX = cur.L.x > 0 && cur.R.x > 0;
  const canSubN = cur.L.n > 0 && cur.R.n > 0;
  const g = gcd(gcd(cur.L.x, cur.L.n), gcd(cur.R.x, cur.R.n));
  const divisors = g > 1 ? Array.from({ length: g - 1 }, (_, i) => i + 2).filter((d) => g % d === 0).slice(0, 3) : [];

  const removeOne = (side: "L" | "R", kind: "x" | "n") => {
    if (locked || !p.allowOneSide) return;
    const pan = cur[side];
    if (pan[kind] <= 0) return;
    push({ ...cur, [side]: { ...pan, [kind]: pan[kind] - 1 } });
  };

  // 기울기: 무거운 쪽이 내려간다(오른쪽이 무거우면 +)
  const diff = (mR - mL) / Math.max(mL + mR, 1);
  const target = clamp(diff * 30, -13, 13);
  const angle = useSpring(target);

  const rel = balanced ? "=" : mL > mR ? ">" : "<";
  const tex = `${texPoly([cur.L.n, cur.L.x])} ${rel} ${texPoly([cur.R.n, cur.R.x])}`;

  return (
    <WidgetFrame
      hint={locked ? undefined : p.allowOneSide ? "접시 위 물건을 누르면 그쪽에서만 빠져요" : undefined}
      readout={
        <>
          <Readout tone="algebra">
            <Tex>{tex}</Tex>
          </Readout>
          {solved ? (
            <Readout tone="good" emphasis>
              찾았어요! <Tex>{`x = ${fmtFrac(solution!)}`}</Tex>
            </Readout>
          ) : balanced ? (
            <Readout tone="good">균형</Readout>
          ) : (
            <Readout tone="bad" emphasis>
              균형이 깨졌어요 — {mL > mR ? "왼쪽" : "오른쪽"}이 더 무거워요
            </Readout>
          )}
        </>
      }
      controls={
        locked ? undefined : (
          <div className="flex w-full flex-col gap-2">
            <span className="text-sm text-ink-soft">양쪽에서 똑같이</span>
            <div className="flex flex-wrap gap-2">
              <KitButton onClick={() => both((q) => ({ ...q, x: q.x - 1 }))} disabled={!canSubX} aria-label="양쪽에서 x 상자 하나씩 빼기">
                <Tex>{"-\\,x"}</Tex> 빼기
              </KitButton>
              <KitButton onClick={() => both((q) => ({ ...q, n: q.n - 1 }))} disabled={!canSubN} aria-label="양쪽에서 1 추 하나씩 빼기">
                <Tex>{"-\\,1"}</Tex> 빼기
              </KitButton>
              {p.allowDivide &&
                (divisors.length ? divisors : [2]).map((d) => (
                  <KitButton
                    key={d}
                    onClick={() => both((q) => ({ x: q.x / d, n: q.n / d }))}
                    disabled={!divisors.includes(d)}
                    aria-label={`양쪽을 ${josa(d, "으로/로")} 나누기`}
                  >
                    <Tex>{`\\div ${d}`}</Tex> 나누기
                  </KitButton>
                ))}
              <span className="mx-1 hidden w-px self-stretch bg-line sm:block" />
              <KitButton variant="ghost" onClick={() => setHist((h) => h.slice(0, -1))} disabled={hist.length < 2}>
                되돌리기
              </KitButton>
              <KitButton variant="ghost" onClick={() => setHist([init])} disabled={hist.length < 2}>
                처음으로
              </KitButton>
            </div>
          </div>
        )
      }
    >
      <Stage xMin={0} xMax={100} yMin={0} yMax={56} padding={4} maxHeight={340} label={`양팔 저울: 왼쪽 접시 x 상자 ${cur.L.x}개와 추 ${cur.L.n}개, 오른쪽 접시 x 상자 ${cur.R.x}개와 추 ${cur.R.n}개`}>
        <ScaleDrawing scale={cur} angle={angle} onRemove={!locked && p.allowOneSide ? removeOne : undefined} />
      </Stage>
    </WidgetFrame>
  );
}

/** 감쇠 용수철로 목표 각에 다가간다(살짝 출렁). 동작 줄이기면 바로. */
function useSpring(target: number) {
  const reduced = useReducedMotion();
  const [angle, setAngle] = useState(target);
  const st = useRef({ a: target, v: 0 });
  useEffect(() => {
    if (reduced) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const s = st.current;
      const acc = -70 * (s.a - target) - 9 * s.v;
      s.v += acc * dt;
      s.a += s.v * dt;
      if (Math.abs(s.a - target) < 0.02 && Math.abs(s.v) < 0.02) {
        s.a = target;
        s.v = 0;
        setAngle(target);
        return;
      }
      setAngle(s.a);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, reduced]);
  return reduced ? target : angle;
}

/* ───────── 그림 ───────── */

const PIVOT: [number, number] = [50, 20];
const HALF = 35;
const PAN_W = 34;

function ScaleDrawing({ scale, angle, onRemove }: { scale: Scale; angle: number; onRemove?: (side: "L" | "R", kind: "x" | "n") => void }) {
  const s = useStage();
  const u = s.unitX;
  const th = (angle * Math.PI) / 180;
  // 수학 좌표(y 위) 기준 끝점: 오른쪽이 무거우면(angle>0) 오른쪽 끝이 내려간다
  const endL: [number, number] = [PIVOT[0] - HALF * Math.cos(th), PIVOT[1] + HALF * Math.sin(th)];
  const endR: [number, number] = [PIVOT[0] + HALF * Math.cos(th), PIVOT[1] - HALF * Math.sin(th)];
  const [pX, pY] = s.toSvg(PIVOT);
  const [lx, ly] = s.toSvg(endL);
  const [rx, ry] = s.toSvg(endR);

  return (
    <g>
      {/* 받침 */}
      <path
        d={`M${s.sx(36)} ${s.sy(0.6)}L${s.sx(64)} ${s.sy(0.6)}L${s.sx(56)} ${s.sy(4)}L${s.sx(44)} ${s.sy(4)}Z`}
        className="fill-ink-soft"
      />
      <rect x={s.sx(48.6)} y={pY} width={2.8 * u} height={s.sy(4) - pY} className="fill-ink-soft" rx={1} />
      {/* 기울기 바늘 */}
      <path d={`M${pX} ${pY}L${pX + Math.sin(th) * 9 * u} ${pY + Math.cos(th) * 9 * u}`} className="stroke-surface" strokeWidth={1.5} />
      {/* 막대 */}
      <line x1={lx} y1={ly} x2={rx} y2={ry} className="stroke-ink" strokeWidth={2.4 * u} strokeLinecap="round" />
      <circle cx={pX} cy={pY} r={2.2 * u} className="fill-surface stroke-ink" strokeWidth={0.9 * u} />
      <PanGroup at={endL} pan={scale.L} side="L" onRemove={onRemove} />
      <PanGroup at={endR} pan={scale.R} side="R" onRemove={onRemove} />
    </g>
  );
}

interface Item {
  kind: "x" | "n";
  cx: number;
  cy: number;
  size: number;
}

/** 접시 위 물건 배치(수학 단위, 접시 윗면 가운데 기준). x 상자를 먼저 아래 줄에, 그 위에 추. */
function layout(pan: Pan, maxH: number): Item[] {
  const rows: { kind: "x" | "n"; count: number; size: number; perRow: number }[] = [];
  const BOX = 9, W = 6.4, GAP = 0.9;
  const pushRows = (kind: "x" | "n", count: number, size: number, perRow: number) => {
    for (let left = count; left > 0; left -= perRow) rows.push({ kind, count: Math.min(perRow, left), size, perRow });
  };
  pushRows("x", pan.x, BOX, 3);
  pushRows("n", pan.n, W, 5);
  const totalH = rows.reduce((h, r) => h + r.size + GAP, 0);
  const k = totalH > maxH ? maxH / totalH : 1;
  const items: Item[] = [];
  let y = GAP * k;
  for (const r of rows) {
    const sz = r.size * k;
    const w = r.count * sz + (r.count - 1) * GAP * k;
    for (let i = 0; i < r.count; i++) items.push({ kind: r.kind, size: sz, cx: -w / 2 + sz / 2 + i * (sz + GAP * k), cy: y + sz / 2 });
    y += sz + GAP * k;
  }
  return items;
}

function PanGroup({ at, pan, side, onRemove }: { at: [number, number]; pan: Pan; side: "L" | "R"; onRemove?: (side: "L" | "R", kind: "x" | "n") => void }) {
  const s = useStage();
  const u = s.unitX;
  const top = at[1] + 5.5; // 접시 윗면(수학 y)
  const items = layout(pan, s.yMax - top - 1.5);
  const [ax, ay] = s.toSvg(at);
  const panY = s.sy(top);
  const sideName = side === "L" ? "왼쪽" : "오른쪽";
  // 종류별 맨 위 물건만 Tab으로 갈 수 있게(탭 정지가 너무 많아지지 않도록)
  const lastIdx = { x: -1, n: -1 };
  items.forEach((it, i) => (lastIdx[it.kind] = i));
  const key = (e: KeyboardEvent, kind: "x" | "n") => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onRemove?.(side, kind);
    }
  };
  return (
    <g>
      {/* 기둥과 접시 */}
      <rect x={ax - 0.8 * u} y={panY} width={1.6 * u} height={ay - panY} className="fill-ink-soft" />
      <path
        d={`M${s.sx(at[0] - PAN_W / 2)} ${panY}H${s.sx(at[0] + PAN_W / 2)}l${-2.5 * u} ${2.6 * u}H${s.sx(at[0] - PAN_W / 2 + 2.5)}Z`}
        className="fill-ink-soft"
      />
      {items.map((it, i) => {
        const x = s.sx(at[0] + it.cx);
        const y = s.sy(top + it.cy);
        const h = it.size * u;
        const focusable = !!onRemove && lastIdx[it.kind] === i;
        const common = {
          onClick: onRemove ? () => onRemove(side, it.kind) : undefined,
          onKeyDown: focusable ? (e: KeyboardEvent) => key(e, it.kind) : undefined,
          tabIndex: focusable ? 0 : undefined,
          role: focusable ? "button" : undefined,
          "aria-label": focusable ? `${sideName} 접시에서만 ${it.kind === "x" ? "x 상자" : "1 추"} 하나 빼기` : undefined,
          className: `${onRemove ? "cursor-pointer" : ""} outline-none [&:focus-visible>.ring]:opacity-100`,
          style: { touchAction: "manipulation" as const },
        };
        return it.kind === "x" ? (
          <g key={`${it.kind}${i}`} {...common}>
            <rect className="ring stroke-brand opacity-0" x={x - h / 2 - 3} y={y - h / 2 - 3} width={h + 6} height={h + 6} rx={h * 0.2 + 3} fill="none" strokeWidth={2} />
            <rect x={x - h / 2} y={y - h / 2} width={h} height={h} rx={h * 0.16} className="fill-strand-algebra stroke-surface" strokeWidth={1.2} />
            <text x={x} y={y + h * 0.2} textAnchor="middle" fontSize={h * 0.6} fontStyle="italic" fontFamily="KaTeX_Math, 'Times New Roman', serif" className="fill-surface" pointerEvents="none">
              x
            </text>
          </g>
        ) : (
          <g key={`${it.kind}${i}`} {...common}>
            <rect className="ring stroke-brand opacity-0" x={x - h / 2 - 3} y={y - h / 2 - 3} width={h + 6} height={h + 6} rx={h / 2 + 3} fill="none" strokeWidth={2} />
            <path
              d={`M${x - h * 0.42} ${y + h / 2}L${x - h * 0.32} ${y - h * 0.28}H${x + h * 0.32}L${x + h * 0.42} ${y + h / 2}Z`}
              className="fill-gold stroke-surface"
              strokeWidth={1}
              strokeLinejoin="round"
            />
            <rect x={x - h * 0.14} y={y - h * 0.5} width={h * 0.28} height={h * 0.26} rx={h * 0.08} className="fill-gold" />
            <text x={x} y={y + h * 0.34} textAnchor="middle" fontSize={h * 0.5} fontWeight={700} className="fill-surface" pointerEvents="none">
              1
            </text>
          </g>
        );
      })}
    </g>
  );
}
