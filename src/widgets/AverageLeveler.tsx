"use client";
/**
 * 평균 고르기: 막대(자료)를 칸 단위로 보여 준다.
 * - mode "move": 한 막대의 맨 위 칸을 끌어 다른 막대에 놓는다(눌러서 고르고 다른 막대를 눌러도 된다).
 *   합계는 그대로이고, 모든 막대 높이가 같아지면 그 높이가 평균이다.
 * - mode "set": 막대를 위아래로 끌어 값을 바꾼다. 합계와 평균이 즉시 바뀐다.
 *
 * params
 * - values: 칸 수(정수) 배열. 기본 [3, 7, 4, 6]
 * - names: 막대 이름. 기본 "가", "나", …
 * - unit: 값의 단위(예: "권", "분"). 기본 ""
 * - unitSize: 한 칸이 나타내는 값(예: 10분). 기본 1. 상태의 values는 칸 수 × unitSize
 * - max: 세로축 최대 칸 수. 기본 values 최댓값 + 2(최소 8)
 * - mode: "move" | "set". 기본 "move"
 * - showLine: 평균 선을 처음부터 보일지. 기본 true
 * - lineToggle: 평균 선 켜고 끄는 스위치를 보일지. 기본 false
 * - showMean: 합계·평균 값 표시. 기본 true
 * - axisLabel: 세로축 이름(예: "읽은 책 수"). 기본 ""
 * - lock: true면 보기만, 이름 배열이면 그 막대만 고정
 *
 * onState: { values, names, total, count, mean, leveled, spread, moves }
 *   (values·total·mean·spread는 unitSize를 곱한 실제 값, leveled = 모든 값이 같음, spread = 최댓값 − 최솟값)
 */
import { useState, type KeyboardEvent } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  KitButton,
  Readout,
  Stage,
  Toggle,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtNum,
  isLocked,
  useReportState,
  useStage,
  useStageDrag,
  withDefaults,
  type Vec2,
  josa,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "평균 고르기",
  description: "막대의 칸을 옮겨 높이를 고르게 하거나, 막대 높이를 바꾸며 평균이 어떻게 변하는지 봐요.",
  strand: "data",
  lab: true,
};

export type AverageLevelerParams = {
  values?: number[];
  names?: string[];
  unit?: string;
  unitSize?: number;
  max?: number;
  mode?: "move" | "set";
  showLine?: boolean;
  lineToggle?: boolean;
  showMean?: boolean;
  axisLabel?: string;
  lock?: boolean | string[];
};

export interface AverageLevelerState {
  values: number[];
  names: string[];
  total: number;
  count: number;
  mean: number;
  leveled: boolean;
  spread: number;
  moves: number;
}

const LETTERS = ["가", "나", "다", "라", "마", "바", "사", "아"];

/** 평균 글: 소수 둘째 자리까지 딱 떨어지면 그대로, 아니면 "약 …" */
export function meanText(total: number, count: number) {
  const m = total / count;
  const r = Math.round(m * 100) / 100;
  return Math.abs(r - m) < 1e-9 ? fmtNum(r) : `약 ${fmtNum(r)}`;
}

type DragView = { from: number; point: Vec2 } | null;

export default function AverageLeveler({ params, onState }: WidgetProps<AverageLevelerParams, AverageLevelerState>) {
  const p = withDefaults(params, {
    values: [3, 7, 4, 6] as number[],
    names: [] as string[],
    unit: "",
    unitSize: 1,
    max: undefined as number | undefined,
    mode: "move" as string,
    showLine: true,
    lineToggle: false,
    showMean: true,
    axisLabel: "",
    lock: false as boolean | string[],
  });
  const init = p.values.slice(0, 8).map((v) => Math.max(0, Math.round(v)));
  const n = init.length || 1;
  const names = Array.from({ length: n }, (_, i) => p.names[i] ?? LETTERS[i] ?? `${i + 1}`);
  const maxBlocks = Math.max(4, Math.round(p.max ?? Math.max(8, Math.max(...init) + 2)));
  const mode: "move" | "set" = p.mode === "set" ? "set" : "move";
  const allLocked = p.lock === true;

  const [vals, setVals] = useState<number[]>(init);
  const [moves, setMoves] = useState(0);
  const [line, setLine] = useState(p.showLine);
  const [selected, setSelected] = useState<number | null>(null);
  const [drag, setDrag] = useState<DragView>(null);
  const [focus, setFocus] = useState<number | null>(null);

  const locked = (i: number) => allLocked || isLocked(p.lock, names[i]);
  const us = p.unitSize;
  const total = vals.reduce((a, b) => a + b, 0);
  const hi = Math.max(...vals);
  const lo = Math.min(...vals);
  const leveled = hi === lo;

  useReportState(onState, {
    values: vals.map((v) => cleanFloat(v * us)),
    names,
    total: cleanFloat(total * us),
    count: n,
    mean: cleanFloat((total * us) / n),
    leveled,
    spread: cleanFloat((hi - lo) * us),
    moves,
  });

  const moveOne = (from: number, to: number) => {
    if (from === to || to < 0 || to >= n || locked(from) || locked(to)) return false;
    if (vals[from] <= 0 || vals[to] >= maxBlocks) return false;
    setVals((v) => v.map((x, k) => (k === from ? x - 1 : k === to ? x + 1 : x)));
    setMoves((m) => m + 1);
    return true;
  };
  const setOne = (i: number, h: number) => {
    const nh = clamp(Math.round(h), 0, maxBlocks);
    if (locked(i) || nh === vals[i]) return;
    setVals((v) => v.map((x, k) => (k === i ? nh : x)));
    setMoves((m) => m + 1);
  };
  const reset = () => {
    setVals(init);
    setMoves(0);
    setSelected(null);
    setDrag(null);
  };

  const u = p.unit;
  const show = (blocks: number) => `${fmtNum(cleanFloat(blocks * us))}${u}`;
  const totalText = `${fmtNum(cleanFloat(total * us))}${u}`;
  const mText = meanText(total * us, n);

  let status: string;
  if (mode === "move") {
    if (leveled) status = `모든 막대가 ${josa(show(hi), "으로/로")} 같아졌어요. 이 높이가 평균이에요.`;
    else if (hi - lo === 1) status = "칸을 통째로 옮겨서는 더 고르게 할 수 없어요. 남는 칸을 똑같이 쪼개 나누면 평균이 돼요.";
    else if (selected != null) status = `${names[selected]}에서 한 칸을 골랐어요. 받을 막대를 누르세요.`;
    else status = "높은 막대의 칸을 끌어 낮은 막대에 놓아 보세요.";
  } else {
    status = leveled ? "모든 값이 같으면 평균도 그 값이에요." : "막대를 위아래로 끌어 값을 바꿔 보세요.";
  }

  return (
    <WidgetFrame
      hint={mode === "move" ? "칸을 끌어 옮기거나, 막대를 차례로 눌러요" : "막대를 위아래로 끌어요"}
      readout={
        <>
          {p.showMean && (
            <>
              <Readout label="합계">{totalText}</Readout>
              <Readout label="개수">{n}</Readout>
              <Readout label="평균" tone="gold" emphasis>
                {totalText} ÷ {n} = {mText}
                {u}
              </Readout>
            </>
          )}
          {mode === "move" && <Readout label="옮긴 횟수">{moves}</Readout>}
          <span className="w-full text-sm text-ink-soft">{status}</span>
        </>
      }
      controls={
        <>
          {p.lineToggle && <Toggle label="평균 선 보기" checked={line} onChange={setLine} tone="gold" />}
          {!allLocked && (
            <KitButton variant="ghost" onClick={reset}>
              처음으로
            </KitButton>
          )}
        </>
      }
    >
      <Stage
        xMin={0}
        xMax={n}
        yMin={0}
        yMax={maxBlocks}
        height={Math.min(300, 60 + maxBlocks * 22)}
        padding={{ left: 40, right: 12, top: 26, bottom: mode === "set" && vals.some((_, i) => locked(i)) ? 44 : 30 }}
        label={`막대 ${n}개: ${names.map((nm, i) => `${nm} ${show(vals[i])}`).join(", ")}. 평균 ${mText}${u}`}
      >
        <YAxis max={maxBlocks} unitSize={us} label={p.axisLabel} />
        {vals.map((v, i) => (
          <Bar
            key={i}
            i={i}
            value={v}
            name={names[i]}
            valueText={show(v)}
            max={maxBlocks}
            mode={mode}
            locked={locked(i)}
            selected={selected === i}
            target={drag != null && drag.from !== i && Math.floor(drag.point[0]) === i && !locked(i)}
            focused={focus === i}
            lifting={drag?.from === i}
            onFocus={() => setFocus(i)}
            onBlur={() => setFocus((f) => (f === i ? null : f))}
            onKey={(e) => {
              if (locked(i)) return;
              if (mode === "move") {
                const d = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
                if (!d) return;
                e.preventDefault();
                moveOne(i, i + d);
              } else {
                const d = e.key === "ArrowUp" || e.key === "ArrowRight" ? 1 : e.key === "ArrowDown" || e.key === "ArrowLeft" ? -1 : 0;
                if (!d) return;
                e.preventDefault();
                setOne(i, vals[i] + d);
              }
            }}
            onDragStart={(pt) => {
              if (mode === "set") {
                setOne(i, pt[1]);
                return true;
              }
              if (selected == null && vals[i] <= 0) return false;
              if (selected == null && !locked(i)) setDrag({ from: i, point: pt });
              return true;
            }}
            onDragMove={(pt) => {
              if (mode === "set") setOne(i, pt[1]);
              else setDrag((d) => (d ? { ...d, point: pt } : d));
            }}
            onDragEnd={(pt, moved, cancelled) => {
              if (mode === "set") return;
              setDrag(null);
              if (cancelled) return;
              if (!moved) {
                // 누르기: 고르기 → 받을 막대 누르기
                if (selected == null) {
                  if (vals[i] > 0 && !locked(i)) setSelected(i);
                } else if (selected === i) setSelected(null);
                else {
                  moveOne(selected, i);
                  setSelected(null);
                }
                return;
              }
              setSelected(null);
              moveOne(i, Math.floor(pt[0]));
            }}
          />
        ))}
        {line && <MeanLine mean={total / n} text={`평균 ${mText}${u}`} />}
        {drag && <FloatingBlock point={drag.point} />}
      </Stage>
    </WidgetFrame>
  );
}

/* ───────── 그리기 ───────── */

function YAxis({ max, unitSize, label }: { max: number; unitSize: number; label: string }) {
  const s = useStage();
  const step = max <= 12 ? 1 : max <= 24 ? 2 : 5;
  const ticks: number[] = [];
  for (let v = 0; v <= max; v += step) ticks.push(v);
  return (
    <g aria-hidden="true" className="pointer-events-none">
      {ticks.map((v) => (
        <g key={v}>
          <line x1={s.plot.left} x2={s.plot.right} y1={s.sy(v)} y2={s.sy(v)} className="stroke-line" strokeWidth={v === 0 ? 1.5 : 0.75} />
          <text x={s.plot.left - 6} y={s.sy(v) + 4} textAnchor="end" className="fill-ink-faint text-[11px]">
            {fmtNum(cleanFloat(v * unitSize))}
          </text>
        </g>
      ))}
      {label && (
        <text x={4} y={14} className="fill-ink-soft text-[11px]">
          {label}
        </text>
      )}
    </g>
  );
}

function MeanLine({ mean, text }: { mean: number; text: string }) {
  const s = useStage();
  const y = s.sy(mean);
  return (
    <g aria-hidden="true" className="pointer-events-none">
      <line x1={s.plot.left} x2={s.plot.right} y1={y} y2={y} className="stroke-gold" strokeWidth={2} strokeDasharray="6 4" />
      <text x={s.plot.right} y={y - 6} textAnchor="end" className="fill-gold stroke-surface text-[12px] font-semibold" style={{ paintOrder: "stroke" }} strokeWidth={3}>
        {text}
      </text>
    </g>
  );
}

function FloatingBlock({ point }: { point: Vec2 }) {
  const s = useStage();
  const w = s.unitX * 0.6;
  const h = s.unitY;
  return (
    <rect
      x={s.sx(point[0]) - w / 2}
      y={s.sy(point[1]) - h / 2}
      width={w}
      height={h}
      rx={3}
      className="pointer-events-none fill-strand-data stroke-surface"
      strokeWidth={1.5}
      opacity={0.75}
    />
  );
}

function Bar({
  i,
  value,
  name,
  valueText,
  max,
  mode,
  locked,
  selected,
  target,
  focused,
  lifting,
  onFocus,
  onBlur,
  onKey,
  onDragStart,
  onDragMove,
  onDragEnd,
}: {
  i: number;
  value: number;
  name: string;
  valueText: string;
  max: number;
  mode: "move" | "set";
  locked: boolean;
  selected: boolean;
  target: boolean;
  focused: boolean;
  lifting: boolean;
  onFocus: () => void;
  onBlur: () => void;
  onKey: (e: KeyboardEvent<SVGRectElement>) => void;
  onDragStart: (p: Vec2) => boolean;
  onDragMove: (p: Vec2) => void;
  onDragEnd: (p: Vec2, moved: boolean, cancelled: boolean) => void;
}) {
  const s = useStage();
  const drag = useStageDrag<SVGRectElement>({
    disabled: locked && mode === "set",
    onStart: ({ point }) => onDragStart(point),
    onMove: ({ point }) => onDragMove(point),
    onEnd: ({ point, raw }, cancelled) => onDragEnd(point, Math.hypot(raw.dx, raw.dy) > 8, cancelled),
  });
  const x0 = s.sx(i + 0.18);
  const w = s.unitX * 0.64;
  const bh = s.unitY;
  const fillCls = locked ? "fill-ink-faint" : "fill-strand-data";
  const blocks = Array.from({ length: value }, (_, k) => k);
  return (
    <g>
      {(selected || target) && (
        <rect x={s.sx(i + 0.06)} y={s.plot.top} width={s.unitX * 0.88} height={s.plot.height} rx={8} className="fill-gold-soft pointer-events-none" />
      )}
      {blocks.map((k) => (
        <rect
          key={k}
          x={x0}
          y={s.sy(k + 1)}
          width={w}
          height={bh}
          rx={max <= 16 ? 3 : 0}
          className={`${fillCls} stroke-surface pointer-events-none transition-opacity`}
          strokeWidth={max <= 16 ? 1.5 : 0.5}
          opacity={lifting && k === value - 1 ? 0.35 : selected && k === value - 1 ? 0.6 : 1}
        />
      ))}
      <text x={x0 + w / 2} y={s.sy(value) - 6} textAnchor="middle" className="pointer-events-none fill-ink text-[12px] font-semibold">
        {valueText}
      </text>
      <text x={x0 + w / 2} y={s.plot.bottom + 18} textAnchor="middle" className="pointer-events-none fill-ink-soft text-[12px]">
        {name}
        {locked && mode === "set" && (
          <tspan x={x0 + w / 2} dy={14} className="text-[11px]">
            (고정)
          </tspan>
        )}
      </text>
      {focused && (
        <rect x={s.sx(i + 0.08)} y={s.plot.top - 4} width={s.unitX * 0.84} height={s.plot.height + 8} rx={8} className="fill-none stroke-brand pointer-events-none" strokeWidth={2} />
      )}
      <rect
        {...drag.bind}
        x={s.sx(i)}
        y={s.plot.top - 10}
        width={s.unitX}
        height={s.plot.height + 10}
        fill="transparent"
        tabIndex={0}
        role={mode === "set" ? "slider" : "button"}
        aria-label={
          mode === "set"
            ? `${name}의 값`
            : `${name} ${valueText}. 왼쪽·오른쪽 화살표로 옆 막대에 한 칸 옮기기`
        }
        aria-valuenow={mode === "set" ? value : undefined}
        aria-valuemin={mode === "set" ? 0 : undefined}
        aria-valuemax={mode === "set" ? max : undefined}
        aria-valuetext={mode === "set" ? valueText : undefined}
        aria-pressed={mode === "move" ? selected : undefined}
        aria-disabled={locked || undefined}
        onKeyDown={onKey}
        onFocus={onFocus}
        onBlur={onBlur}
        className={locked ? "outline-none" : "mw-draggable outline-none"}
      />
    </g>
  );
}
