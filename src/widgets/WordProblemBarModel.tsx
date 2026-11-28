"use client";
/**
 * 활용 문제 선분도: 문장 속 두 양을 막대(선분) 두 줄로 그린다.
 * 모르는 수 x를 바꾸면 x가 들어간 조각들이 함께 늘었다 줄었다 하고, 두 막대 끝이 딱 맞으면 등식이 참이 된다.
 * 막대 그림이 곧 방정식(위 막대 = 아래 막대)이라는 것을 보이고, 표(속력·시간·거리 등)도 x에 따라 함께 바뀐다.
 */
import { useState, type ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Label, Readout, Slider, Stage, Tex, WidgetFrame, fmtNum, texFrac, useReportState, useStage, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "활용 문제 선분도",
  description: "문장 속 양을 선분도로 그리고, x를 바꿔 두 막대가 딱 맞는 순간을 찾으며 방정식을 세워요.",
  strand: "algebra",
  lab: true,
};

/** 막대 한 조각: 길이 = a·x + b. b가 음수면 '모자람'으로 그린다. */
export interface BarPart {
  a?: number;
  b?: number;
  /** 막대 위에 쓸 이름. 예 "형" */
  label?: string;
  /** 방정식에 쓸 KaTeX. 기본은 a, b로 만든다 */
  tex?: string;
}
export type BarCell = string | { tex: string; a?: number; b?: number };

/**
 * params
 * - unknown: { label: "동생의 나이", unit: "살", min, max, step, init, letter: "x" }
 * - top / bottom: { label?: string, parts: BarPart[] } — 위 막대 = 아래 막대가 세울 방정식
 * - table: { cols: string[], rows: { label: string, cells: BarCell[] }[] } — 셀에 a, b가 있으면 x에 따른 값을 함께 보여 줌
 * - showEquation: 방정식 글 보이기. 기본 true
 *
 * onState: { x, top, bottom, equal }
 */
type Row = { label?: string; parts: BarPart[] };
type Params = {
  unknown?: { label?: string; unit?: string; min?: number; max?: number; step?: number; init?: number; letter?: string };
  top?: Row;
  bottom?: Row;
  table?: { cols: string[]; rows: { label: string; cells: BarCell[] }[] };
  showEquation?: boolean;
};

export interface WordProblemBarState {
  x: number;
  top: number;
  bottom: number;
  equal: boolean;
}

const DEFAULT_TOP: Row = { label: "두 사람 나이의 합", parts: [{ a: 1, label: "동생" }, { a: 1, b: 4, label: "형" }] };
const DEFAULT_BOTTOM: Row = { parts: [{ b: 30, label: "30살" }] };

const partVal = (p: BarPart, x: number) => (p.a ?? 0) * x + (p.b ?? 0);
const rowVal = (r: Row, x: number) => r.parts.reduce((s, p) => s + partVal(p, x), 0);

function autoTex(p: BarPart, letter: string) {
  if (p.tex) return p.tex;
  const a = p.a ?? 0, b = p.b ?? 0;
  const ax = a === 0 ? "" : a === 1 ? letter : a === -1 ? `-${letter}` : Number.isInteger(a) ? `${a}${letter}` : `${texFrac(a)}${letter}`;
  if (!ax) return texFrac(b);
  if (!b) return ax;
  return `${ax} ${b < 0 ? "-" : "+"} ${texFrac(Math.abs(b))}`;
}
function rowTex(r: Row, letter: string) {
  return r.parts
    .map((p, i) => {
      const t = autoTex(p, letter);
      const compound = (p.a ?? 0) !== 0 && (p.b ?? 0) !== 0 && !p.tex;
      if (i === 0) return compound && r.parts.length > 1 ? `(${t})` : t;
      if (!compound && t.startsWith("-")) return ` - ${t.slice(1)}`;
      return ` + ${compound ? `(${t})` : t}`;
    })
    .join("");
}

export default function WordProblemBarModel({ params, onState }: WidgetProps<Params, WordProblemBarState>) {
  const p = withDefaults(params, {
    unknown: undefined as Params["unknown"],
    top: undefined as Row | undefined,
    bottom: undefined as Row | undefined,
    table: undefined as Params["table"],
    showEquation: true,
  });
  const u = { label: "x", unit: "", min: 0, max: 20, step: 1, init: 3, letter: "x", ...p.unknown };
  const top = p.top ?? DEFAULT_TOP;
  const bottom = p.bottom ?? DEFAULT_BOTTOM;
  const [x, setX] = useState(u.init);
  const tv = rowVal(top, x), bv = rowVal(bottom, x);
  const equal = Math.abs(tv - bv) < 1e-9;

  useReportState(onState, { x, top: tv, bottom: bv, equal });

  // 막대 눈금: x 범위 전체에서 가장 긴 막대(모자람 빼기 전)가 판에 들어가게
  const posLen = (r: Row, xx: number) =>
    r.parts.reduce((s, q) => s + ((q.a ?? 0) < 0 ? Math.max(0, partVal(q, xx)) : Math.max(0, (q.a ?? 0) * xx) + Math.max(0, q.b ?? 0)), 0);
  const maxLen = Math.max(posLen(top, u.min), posLen(top, u.max), posLen(bottom, u.min), posLen(bottom, u.max), 1);
  const eq = `${rowTex(top, u.letter)} = ${rowTex(bottom, u.letter)}`;
  const fmt = (v: number) => fmtNum(v, { digits: 2 });

  return (
    <WidgetFrame
      hint={`${u.letter}의 값을 바꿔 두 막대의 끝을 맞춰 보세요`}
      readout={
        <>
          {p.showEquation && (
            <Readout tone="algebra">
              <Tex>{eq}</Tex>
            </Readout>
          )}
          <Readout label="위">{fmt(tv)}</Readout>
          <Readout label="아래">{fmt(bv)}</Readout>
          <Readout tone={equal ? "good" : "bad"} emphasis>
            {equal ? (
              <>
                딱 맞아요! <Tex>{`${u.letter} = ${texFrac(x)}`}</Tex>
              </>
            ) : tv > bv ? (
              "위 막대가 더 길어요"
            ) : (
              "위 막대가 더 짧아요"
            )}
          </Readout>
        </>
      }
      controls={
        <Slider
          label={`${u.label} (${u.letter})`}
          value={x}
          onChange={setX}
          min={u.min}
          max={u.max}
          step={u.step}
          unit={u.unit}
          tone="algebra"
          className="w-full"
        />
      }
      footer={p.table ? <LiveTable table={p.table} x={x} /> : undefined}
    >
      <Stage xMin={0} xMax={100} yMin={0} yMax={188} height={200} padding={6} label={`선분도: 위 막대 ${fmt(tv)}, 아래 막대 ${fmt(bv)}`}>
        <BarRow row={top} x={x} y={TOP_Y} scale={92 / maxLen} letter={u.letter} name={top.label} />
        <BarRow row={bottom} x={x} y={BOT_Y} scale={92 / maxLen} letter={u.letter} name={bottom.label} />
        <EndLine x={tv} x2={bv} scale={92 / maxLen} equal={equal} />
      </Stage>
    </WidgetFrame>
  );
}

// 무대 높이를 px로 고정(세로 1단위 = 1px)해서 글자·막대가 폭과 상관없이 겹치지 않게 한다
const BAR_H = 30;
const TOP_Y = 106;
const BOT_Y = 26;
const X0 = 4;

function BarRow({ row, x, y, scale, letter, name }: { row: Row; x: number; y: number; scale: number; letter: string; name?: string }) {
  const s = useStage();
  let cx = X0;
  const segs: ReactNode[] = [];
  const short: { from: number; to: number; tex: string; label?: string }[] = [];
  row.parts.forEach((q, i) => {
    const a = q.a ?? 0, b = q.b ?? 0;
    if (a < 0) {
      // 예: 귤 (10 − x)개 → 한 조각으로 그린다
      const len = Math.max(0, a * x + b) * scale;
      segs.push(<rect key={`c${i}`} x={s.sx(cx)} y={s.sy(y + BAR_H)} width={len * s.unitX} height={BAR_H * s.unitY} rx={3} className="fill-strand-algebra-soft stroke-strand-algebra" strokeWidth={1.6} strokeDasharray="6 3" />);
      if (len > 10) segs.push(<Label key={`cl${i}`} x={cx + len / 2} y={y + BAR_H / 2} place="c" tex={autoTex(q, letter)} />);
      if (q.label) segs.push(<Brace key={`br${i}`} from={cx} to={cx + len} y={y + BAR_H} label={q.label} />);
      cx += len;
      return;
    }
    const xLen = Math.max(0, a * x) * scale;
    const bLen = Math.max(0, b) * scale;
    const start = cx;
    if (a !== 0) {
      segs.push(
        <rect key={`a${i}`} x={s.sx(cx)} y={s.sy(y + BAR_H)} width={Math.max(0, xLen * s.unitX)} height={BAR_H * s.unitY} rx={3} className="fill-strand-algebra-soft stroke-strand-algebra" strokeWidth={1.6} />,
      );
      if (xLen > 6) segs.push(<Label key={`al${i}`} x={cx + xLen / 2} y={y + BAR_H / 2} place="c" tex={q.tex && !b ? q.tex : a === 1 ? letter : Number.isInteger(a) ? `${a}${letter}` : `${texFrac(a)}${letter}`} />);
      cx += xLen;
    }
    if (b > 0) {
      segs.push(<rect key={`b${i}`} x={s.sx(cx)} y={s.sy(y + BAR_H)} width={bLen * s.unitX} height={BAR_H * s.unitY} rx={3} className="fill-gold-soft stroke-gold" strokeWidth={1.6} />);
      if (bLen > 4) segs.push(<Label key={`bl${i}`} x={cx + bLen / 2} y={y + BAR_H / 2} place="c" tex={texFrac(b)} />);
      cx += bLen;
    }
    if (b < 0) short.push({ from: cx, to: cx + b * scale, tex: texFrac(-b), label: q.label });
    if (q.label && b >= 0) {
      segs.push(<Brace key={`br${i}`} from={start} to={cx} y={y + BAR_H} label={q.label} />);
    }
  });
  return (
    <g>
      {name && (
        <text x={s.sx(X0)} y={s.sy(y + BAR_H + 26)} fontSize={12} className="fill-ink-soft">
          {name}
        </text>
      )}
      {segs}
      {short.map((m, i) => (
        <g key={`m${i}`}>
          <rect x={s.sx(m.to)} y={s.sy(y + BAR_H)} width={(m.from - m.to) * s.unitX} height={BAR_H * s.unitY} rx={3} className="fill-bad-soft stroke-bad" strokeWidth={1.6} strokeDasharray="5 3" />
          <Label x={(m.from + m.to) / 2} y={y - 11} place="c" tex={`-${m.tex}`} />
          {m.label && <Brace from={m.to} to={m.from} y={y + BAR_H} label={m.label} tone="bad" />}
        </g>
      ))}
    </g>
  );
}

/** 막대 위 이름표(작은 꺾쇠 + 글) */
function Brace({ from, to, y, label, tone }: { from: number; to: number; y: number; label: string; tone?: "bad" }) {
  const s = useStage();
  const x1 = s.sx(from) + 2, x2 = s.sx(to) - 2, yy = s.sy(y + 5);
  if (x2 - x1 < 4) return null;
  // 글자가 조각보다 훨씬 길면 꺾쇠만 그린다(좁은 화면에서 이웃 이름표와 겹치지 않게)
  const fits = x2 - x1 >= label.length * 9.5;
  return (
    <g>
      <path d={`M${x1} ${yy + 4}V${yy}H${x2}V${yy + 4}`} fill="none" className={tone === "bad" ? "stroke-bad" : "stroke-ink-faint"} strokeWidth={1.2} />
      {fits && <text x={(x1 + x2) / 2} y={yy - 3} textAnchor="middle" fontSize={11.5} className={tone === "bad" ? "fill-bad" : "fill-ink-soft"}>
        {label}
      </text>}
    </g>
  );
}

function EndLine({ x, x2, scale, equal }: { x: number; x2: number; scale: number; equal: boolean }) {
  const s = useStage();
  const a = s.sx(X0 + x * scale), b = s.sx(X0 + x2 * scale);
  const top = s.sy(TOP_Y + BAR_H + 4), bot = s.sy(BOT_Y - 4);
  return (
    <g pointerEvents="none">
      <line x1={a} x2={a} y1={top} y2={bot} className={equal ? "stroke-good" : "stroke-ink-faint"} strokeWidth={equal ? 2.5 : 1.2} strokeDasharray={equal ? undefined : "3 4"} />
      {!equal && <line x1={b} x2={b} y1={top} y2={bot} className="stroke-ink-faint" strokeWidth={1.2} strokeDasharray="3 4" />}
      {!equal && Math.abs(a - b) > 6 && (
        <path d={`M${Math.min(a, b)} ${(top + bot) / 2}H${Math.max(a, b)}`} className="stroke-bad" strokeWidth={2} />
      )}
    </g>
  );
}

function LiveTable({ table, x }: { table: NonNullable<Params["table"]>; x: number }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-center text-sm">
        <thead>
          <tr>
            <th className="border-b border-line px-2 py-1.5" />
            {table.cols.map((c) => (
              <th key={c} className="border-b border-line px-2 py-1.5 font-semibold text-ink">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((r) => (
            <tr key={r.label}>
              <th className="border-b border-line px-2 py-1.5 text-left font-medium text-ink">{r.label}</th>
              {r.cells.map((c, i) => (
                <td key={i} className="border-b border-line px-2 py-1.5 text-ink">
                  {typeof c === "string" ? (
                    c
                  ) : (
                    <span className="inline-flex flex-wrap items-baseline justify-center gap-x-1.5">
                      <Tex>{c.tex}</Tex>
                      {(c.a !== undefined || c.b !== undefined) && (
                        <span className="text-xs font-semibold text-strand-algebra">= {fmtNum((c.a ?? 0) * x + (c.b ?? 0), { digits: 2 })}</span>
                      )}
                    </span>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
