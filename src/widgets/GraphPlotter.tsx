"use client";
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  DragPoint,
  FunctionPlot,
  Label,
  Point,
  Readout,
  Segment,
  Slider,
  Stage,
  Tex,
  Toggle,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtFrac,
  isLocked,
  onVertical,
  roundTo,
  texCoord,
  texFrac,
  texLinear,
  texPoly,
  useReportState,
  useStage,
  withDefaults,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "그래프 그리기",
  description: "y = ax + b, y = a/x, y = ax² 의 계수를 슬라이더나 그래프 위 점으로 바꾸며 표와 함께 봐요.",
  strand: "function",
  lab: true,
};

type Mode = "linear" | "inverse" | "quadratic" | "vertex";

/**
 * params
 * - mode: "linear"(y=ax+b, 기본) | "inverse"(y=a/x) | "quadratic"(y=ax²) | "vertex"(y=a(x−p)²+q)
 * - a, b, p, q: 처음 값
 * - aRange: [최소, 최대, 간격]  bRange·pRange·qRange도 같은 꼴(모드별 기본값이 있다)
 * - view: [xMin, xMax, yMin, yMax]. 기본 [-6, 6, -6, 6]
 * - tableX: 표에 넣을 x 값들. 기본: 모드에 맞게
 * - table: 표 보이기(기본 true), triangle: 기울기 삼각형(linear, 기본 true)
 * - marks: [[x, y], …] 지나가야 할 점(퍼즐용, 초록 고리)
 * - lock: true | ["a","b","p","q"] — 잠긴 계수는 슬라이더·손잡이가 사라진다
 *
 * onState: { mode, a, b, p, q, selectedX: number|null, throughMarks: boolean }
 */
type Params = {
  mode?: Mode;
  a?: number;
  b?: number;
  p?: number;
  q?: number;
  aRange?: [number, number, number];
  bRange?: [number, number, number];
  pRange?: [number, number, number];
  qRange?: [number, number, number];
  view?: [number, number, number, number];
  tableX?: number[];
  table?: boolean;
  triangle?: boolean;
  marks?: Vec2[];
  lock?: boolean | string[];
};

type State = { mode: Mode; a: number; b: number; p: number; q: number; selectedX: number | null; throughMarks: boolean };

const DEF: Record<Mode, { a: number; aRange: [number, number, number]; tableX: number[] }> = {
  linear: { a: 1, aRange: [-4, 4, 0.5], tableX: [-2, -1, 0, 1, 2] },
  inverse: { a: 4, aRange: [-6, 6, 1], tableX: [-4, -2, -1, 1, 2, 4] },
  quadratic: { a: 1, aRange: [-3, 3, 0.25], tableX: [-2, -1, 0, 1, 2] },
  vertex: { a: 1, aRange: [-2, 2, 0.25], tableX: [-2, -1, 0, 1, 2] },
};

const range3 = (v: unknown, d: [number, number, number]): [number, number, number] =>
  Array.isArray(v) && v.length === 3 && v.every((n) => typeof n === "number") && v[1] > v[0] && v[2] > 0 ? (v as [number, number, number]) : d;

export default function GraphPlotter({ params, onState }: WidgetProps<Params, State>) {
  const raw = withDefaults(params, {
    mode: "linear" as string,
    a: undefined as number | undefined,
    b: 1,
    p: 0,
    q: 0,
    aRange: undefined as unknown,
    bRange: undefined as unknown,
    pRange: undefined as unknown,
    qRange: undefined as unknown,
    view: [-6, 6, -6, 6] as number[],
    tableX: undefined as number[] | undefined,
    table: true,
    triangle: true,
    marks: [] as Vec2[],
    lock: false as boolean | string[],
  });
  const mode: Mode = (["linear", "inverse", "quadratic", "vertex"] as const).includes(raw.mode as Mode) ? (raw.mode as Mode) : "linear";
  const d = DEF[mode];
  const [xMin, xMax, yMin, yMax] = raw.view.length === 4 && raw.view[1] > raw.view[0] && raw.view[3] > raw.view[2] ? raw.view : [-6, 6, -6, 6];
  const aR = range3(raw.aRange, d.aRange);
  const bR = range3(raw.bRange, [-5, 5, 1]);
  const pR = range3(raw.pRange, [-4, 4, 1]);
  const qR = range3(raw.qRange, [-4, 4, 1]);
  const q3 = (v: number, r: [number, number, number]) => clamp(roundTo(v, r[2], r[0]), r[0], r[1]);

  const [a, setA] = useState(() => q3(raw.a ?? d.a, aR));
  const [b, setB] = useState(() => q3(raw.b, bR));
  const [p, setP] = useState(() => q3(raw.p, pR));
  const [q, setQ] = useState(() => q3(raw.q, qR));
  const [sel, setSel] = useState<number | null>(null);
  const [showPts, setShowPts] = useState(true);
  const lk = (k: string) => isLocked(raw.lock, k);

  const f = (x: number): number =>
    mode === "linear" ? a * x + b : mode === "inverse" ? (x === 0 ? NaN : a / x) : mode === "quadratic" ? a * x * x : a * (x - p) ** 2 + q;
  const tableX = (raw.tableX ?? d.tableX).filter((x) => Number.isFinite(x));
  const marks = raw.marks.filter((m) => Array.isArray(m) && m.length === 2);
  const throughMarks = marks.length > 0 && marks.every(([mx, my]) => Math.abs(f(mx) - my) < 1e-9);

  useReportState(onState, { mode, a, b, p, q, selectedX: sel, throughMarks });

  const fy = (x: number) => {
    const y = cleanFloat(f(x));
    return Number.isFinite(y) ? y : null;
  };

  /* ── 식과 읽기 ── */
  let eq: string;
  if (mode === "linear") eq = texLinear(a, b, { frac: true });
  else if (mode === "inverse") eq = a === 0 ? "y = 0" : `y = ${a < 0 ? "-" : ""}\\frac{${texFrac(Math.abs(a))}}{x}`;
  else if (mode === "quadratic") eq = `y = ${texPoly([0, 0, a], { frac: true })}`;
  else {
    const inner = p === 0 ? "x" : `(x ${p > 0 ? "-" : "+"} ${texFrac(Math.abs(p))})`;
    const coef = a === 1 ? "" : a === -1 ? "-" : texFrac(a);
    const sq = a === 0 ? "" : `${coef}${inner}^{2}`;
    const tail = q === 0 ? (sq ? "" : "0") : sq ? ` ${q > 0 ? "+" : "-"} ${texFrac(Math.abs(q))}` : texFrac(q);
    eq = `y = ${sq}${tail}`;
  }

  const info =
    mode === "linear" && b === 0 && lk("b") ? (
      // 정비례(중1): '기울기'·'y절편'은 중2 용어라 쓰지 않는다
      <Readout label="a의 값">
        <Tex>{texFrac(a)}</Tex>
      </Readout>
    ) : mode === "linear" ? (
      <>
        <Readout label="기울기">
          <Tex>{texFrac(a)}</Tex>
        </Readout>
        <Readout label="y절편">
          <Tex>{texFrac(b)}</Tex>
        </Readout>
      </>
    ) : mode === "inverse" ? (
      <Readout label="xy의 값">
        <Tex>{texFrac(a)}</Tex>
      </Readout>
    ) : (
      <>
        <Readout label="꼭짓점">
          <Tex>{texCoord(mode === "vertex" ? [p, q] : [0, 0])}</Tex>
        </Readout>
        <Readout label="모양">{a > 0 ? "아래로 볼록" : a < 0 ? "위로 볼록" : "직선(a = 0)"}</Readout>
      </>
    );

  /* ── 손잡이 ── */
  // 모양(a) 손잡이의 x: 곡선 위에 있으면서 화면 안에 보이는 첫 후보(기울기가 가파르면 원점 쪽으로 다가온다)
  const base = mode === "vertex" ? p : 0;
  const cands = mode === "inverse" ? [1, 2, 4] : mode === "quadratic" ? [1, 0.5] : [2, 1, 0.5];
  const hx = base + (cands.find((c) => { const y = f(base + c); return y >= yMin + 0.3 && y <= yMax - 0.3; }) ?? cands[cands.length - 1]);
  const dxh = hx - base;
  const aFromY = (y: number) =>
    mode === "linear" ? (y - b) / dxh : mode === "inverse" ? y * hx : mode === "quadratic" ? y / (hx * hx) : (y - q) / (dxh * dxh);
  const yFromA = (na: number) => (mode === "linear" ? na * dxh + b : mode === "inverse" ? na / hx : mode === "quadratic" ? na * hx * hx : na * dxh * dxh + q);
  const aHandleY = f(hx);
  const handles = (
    <>
      {mode === "linear" && !lk("b") && (
        <DragPoint
          x={0}
          y={b}
          label="y절편 손잡이"
          tone="function"
          constrain={onVertical(0, bR[0], bR[1])}
          snap={(pt) => [0, q3(pt[1], bR)]}
          keyStep={bR[2]}
          valueText={() => `y절편 ${fmtFrac(b)}`}
          bubble={() => `(0, ${fmtFrac(b)})`}
          onChange={(pt) => setB(q3(pt[1], bR))}
        />
      )}
      {mode === "vertex" && !(lk("p") && lk("q")) && (
        <DragPoint
          x={p}
          y={q}
          label="꼭짓점 손잡이"
          tone="function"
          snap={(pt) => [lk("p") ? p : q3(pt[0], pR), lk("q") ? q : q3(pt[1], qR)]}
          keyStep={Math.min(pR[2], qR[2])}
          valueText={() => `꼭짓점 ${fmtFrac(p)}, ${fmtFrac(q)}`}
          bubble={() => `(${fmtFrac(p)}, ${fmtFrac(q)})`}
          onChange={(pt) => {
            setP(pt[0]);
            setQ(pt[1]);
          }}
        />
      )}
      {!lk("a") && Number.isFinite(aHandleY) && (
        <DragPoint
          x={hx}
          y={clamp(aHandleY, yMin, yMax)}
          label={mode === "linear" ? (b === 0 && lk("b") ? "a 손잡이" : "기울기 손잡이") : "모양 손잡이"}
          tone="function"
          constrain={onVertical(hx)}
          clampToStage={false}
          snap={(pt) => {
            const na = q3(aFromY(pt[1]), aR);
            return [hx, yFromA(na)];
          }}
          keyStep={Math.abs(yFromA(aR[2]) - yFromA(0))}
          valueText={() => `a ${fmtFrac(a)}`}
          bubble={() => `a = ${fmtFrac(a)}`}
          onChange={(pt) => setA(q3(aFromY(pt[1]), aR))}
        />
      )}
    </>
  );

  return (
    <WidgetFrame
      hint={
        (mode === "linear" ? ["a", "b"] : mode === "vertex" ? ["a", "p", "q"] : ["a"]).every(lk)
          ? raw.table
            ? "표의 x 칸을 눌러 그래프 위의 점을 확인해 보세요"
            : undefined
          : "슬라이더나 그래프 위 점(●)을 움직여 보세요"
      }
      readout={
        <>
          <Readout tone="function">
            <Tex>{eq}</Tex>
          </Readout>
          {info}
          {marks.length > 0 && (throughMarks ? <Readout tone="good" emphasis>모든 점을 지나요!</Readout> : <Readout label="초록 점">아직 다 지나지 않아요</Readout>)}
        </>
      }
      controls={
        <>
          {!lk("a") && (
            <Slider label={<Tex>a</Tex>} ariaLabel="a" value={a} onChange={setA} min={aR[0]} max={aR[1]} step={aR[2]} format={(v) => fmtFrac(v)} valueText={(v) => fmtFrac(v)} tone="function" />
          )}
          {mode === "linear" && !lk("b") && (
            <Slider label={<Tex>b</Tex>} ariaLabel="b" value={b} onChange={setB} min={bR[0]} max={bR[1]} step={bR[2]} format={(v) => fmtFrac(v)} tone="function" />
          )}
          {mode === "vertex" && !lk("p") && (
            <Slider label={<Tex>p</Tex>} ariaLabel="p" value={p} onChange={setP} min={pR[0]} max={pR[1]} step={pR[2]} format={(v) => fmtFrac(v)} tone="function" />
          )}
          {mode === "vertex" && !lk("q") && (
            <Slider label={<Tex>q</Tex>} ariaLabel="q" value={q} onChange={setQ} min={qR[0]} max={qR[1]} step={qR[2]} format={(v) => fmtFrac(v)} tone="function" />
          )}
          {raw.table && <Toggle label="표의 점 보기" checked={showPts} onChange={setShowPts} tone="function" />}
        </>
      }
      footer={
        raw.table ? (
          <ValueTable xs={tableX} fy={fy} sel={sel} onSelect={(x) => setSel((s) => (s === x ? null : x))} />
        ) : undefined
      }
    >
      <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} grid axes label={`좌표평면 위의 그래프 ${eq}`}>
        {mode === "linear" && raw.triangle && a !== 0 && <SlopeTriangle a={a} b={b} />}
        {mode === "vertex" && <Segment from={[p, yMin]} to={[p, yMax]} tone="faint" weight={1.25} dashed />}
        <FunctionPlot f={f} />
        {marks.map(([mx, my], i) => (
          <MarkRing key={i} x={mx} y={my} hit={Math.abs(f(mx) - my) < 1e-9} />
        ))}
        {raw.table &&
          showPts &&
          tableX.map((x) => {
            const y = fy(x);
            if (y == null || y < yMin || y > yMax || x < xMin || x > xMax) return null;
            return <TablePoint key={x} x={x} y={y} selected={sel === x} onSelect={() => setSel((s) => (s === x ? null : x))} />;
          })}
        {handles}
      </Stage>
    </WidgetFrame>
  );
}

/** 기울기 삼각형: (0,b) → (1,b) → (1,a+b). "x가 1 늘 때 y는 a만큼" */
function SlopeTriangle({ a, b }: { a: number; b: number }) {
  return (
    <>
      <Segment from={[0, b]} to={[1, b]} tone="gold" weight={2} dashed />
      <Segment from={[1, b]} to={[1, a + b]} tone="gold" weight={2.5} />
      <Label x={0.5} y={b} place={a > 0 ? "s" : "n"} gap={6} tone="gold" size={13}>
        1
      </Label>
      <Label x={1} y={b + a / 2} place="e" gap={6} tone="gold" size={13} weight="bold">
        {fmtFrac(a)}
      </Label>
    </>
  );
}

function MarkRing({ x, y, hit }: { x: number; y: number; hit: boolean }) {
  const s = useStage();
  return (
    <g pointerEvents="none">
      <circle cx={s.sx(x)} cy={s.sy(y)} r={9} className={hit ? "fill-good-soft stroke-good" : "fill-none stroke-good"} strokeWidth={2.5} />
      <circle cx={s.sx(x)} cy={s.sy(y)} r={2.5} className="fill-good" />
    </g>
  );
}

function TablePoint({ x, y, selected, onSelect }: { x: number; y: number; selected: boolean; onSelect: () => void }) {
  const s = useStage();
  const [px, py] = s.toSvg([x, y]);
  return (
    <g>
      {selected && (
        <>
          <Segment from={[x, 0]} to={[x, y]} tone="gold" weight={1.25} dashed />
          <Segment from={[0, y]} to={[x, y]} tone="gold" weight={1.25} dashed />
          <Label x={x} y={y} place={x >= 0 ? "nw" : "ne"} gap={10} tone="ink" size={13} weight="bold">
            {`(${fmtFrac(x)}, ${fmtFrac(y)})`}
          </Label>
        </>
      )}
      <Point x={x} y={y} tone="gold" radius={selected ? 6 : 4} />
      {/* 눌러서 표와 연결(마우스·터치). 키보드는 아래 표의 칸으로 */}
      <circle cx={px} cy={py} r={16} fill="transparent" className="cursor-pointer" onClick={onSelect} style={{ touchAction: "manipulation" }} aria-hidden="true" />
    </g>
  );
}

/** 교과서식 가로 표: x 줄 / y 줄. 칸을 누르면 그래프 위 점이 강조된다. */
function ValueTable({ xs, fy, sel, onSelect }: { xs: number[]; fy: (x: number) => number | null; sel: number | null; onSelect: (x: number) => void }) {
  return (
    <div className="w-0 min-w-full overflow-x-auto">
      <table className="w-full min-w-max border-collapse text-center text-sm" style={{ fontVariantNumeric: "tabular-nums" }}>
        <caption className="sr-only">x와 y의 대응표. 칸을 누르면 그래프에서 그 점이 강조돼요.</caption>
        <tbody>
          {(["x", "y"] as const).map((row) => (
            <tr key={row}>
              <th scope="row" className="w-10 border border-line bg-sunken px-2 py-1.5 font-semibold italic text-ink" style={{ fontFamily: "KaTeX_Math, 'Times New Roman', serif" }}>
                {row}
              </th>
              {xs.map((x) => {
                const y = fy(x);
                const on = sel === x;
                return (
                  <td key={x} className={`border border-line p-0 ${on ? "bg-gold-soft" : ""}`}>
                    <button
                      type="button"
                      onClick={() => onSelect(x)}
                      aria-pressed={on}
                      aria-label={`x가 ${fmtFrac(x)}일 때 y는 ${y == null ? "없음" : fmtFrac(y)}`}
                      tabIndex={row === "x" ? 0 : -1}
                      className={`block min-h-11 w-full min-w-11 px-2 outline-none focus-visible:ring-4 focus-visible:ring-gold/40 ${on ? "font-semibold text-ink" : "text-ink-soft"}`}
                      style={{ touchAction: "manipulation" }}
                    >
                      {row === "x" ? fmtFrac(x) : y == null ? "—" : fmtFrac(y)}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
