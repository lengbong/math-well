"use client";
import type { ReactNode } from "react";
import { Stage, useStage } from "./Stage";
import { DragPoint } from "./DragPoint";
import { arrowHead, SvgLabelAt } from "./draw";
import { onHorizontal, roundTo, ticks, cleanFloat } from "./math";
import { fmtFrac, fmtNum, fracParts, MINUS } from "./format";
import { tone as toneOf, type Tone } from "./tones";

/**
 * 수직선. 내부는 Stage이고, y 좌표는 "선에서 위로 몇 px"이다(y=0이 선, y=20은 선 위 20px).
 * 그래서 안에서 Point/Label/useStage도 그대로 쓸 수 있다.
 */
export interface NumberLineProps {
  min: number;
  max: number;
  /** 큰 눈금(숫자) 간격. 기본 1 */
  step?: number;
  /** 큰 눈금 한 칸을 몇으로 나눌지(작은 눈금). 3이면 1/3 간격 */
  subdivisions?: number;
  /** 큰 눈금 숫자 모양. "fraction"은 분수로(0.5 → ½ 꼴). 기본 "number" */
  labels?: "number" | "fraction" | "none" | ((v: number) => string);
  /** 작은 눈금에도 분수 숫자를 쓸지(자리가 될 때만). 기본 false */
  minorLabels?: boolean;
  /** 선 위쪽 공간(px, 점프 화살표 자리). 기본 64 */
  above?: number;
  /** 선 아래쪽 공간(px, 눈금 숫자 자리). 기본 40(분수면 52) */
  below?: number;
  /** 0 눈금을 진하게. 기본 true */
  highlightZero?: boolean;
  /** 화면 낭독기용 설명 */
  label?: string;
  children?: ReactNode;
}

export function NumberLine({
  min,
  max,
  step = 1,
  subdivisions = 1,
  labels = "number",
  minorLabels = false,
  above = 64,
  below,
  highlightZero = true,
  label,
  children,
}: NumberLineProps) {
  const fracMode = labels === "fraction" || minorLabels;
  const bl = below ?? (fracMode ? 52 : 40);
  return (
    <Stage xMin={min} xMax={max} yMin={-bl} yMax={above} height={above + bl} padding={{ left: 26, right: 26, top: 0, bottom: 0 }} label={label}>
      <NumberLineAxis step={step} subdivisions={subdivisions} labels={labels} minorLabels={minorLabels} highlightZero={highlightZero} />
      {children}
    </Stage>
  );
}

function NumberLineAxis({
  step,
  subdivisions,
  labels,
  minorLabels,
  highlightZero,
}: {
  step: number;
  subdivisions: number;
  labels: NonNullable<NumberLineProps["labels"]>;
  minorLabels: boolean;
  highlightZero: boolean;
}) {
  const s = useStage();
  const y0 = s.sy(0);
  const majorPx = step * s.unitX;
  const minorStep = step / Math.max(1, subdivisions);
  const minorPx = minorStep * s.unitX;
  const every = Math.max(1, Math.ceil((labels === "fraction" ? 30 : 26) / majorPx));
  const majors = ticks(s.xMin, s.xMax, step);
  const minors = subdivisions > 1 && minorPx >= 5 ? ticks(s.xMin, s.xMax, minorStep).filter((v) => Math.abs(v / step - Math.round(v / step)) > 1e-9) : [];
  const showMinorLabels = minorLabels && minorPx >= 30;
  const left = s.plot.left - 18;
  const right = s.plot.right + 18;

  const text = (v: number) => (typeof labels === "function" ? labels(v) : labels === "fraction" ? fmtFrac(v) : fmtNum(v));
  return (
    <g aria-hidden="true" className="pointer-events-none">
      <path d={`M${left + 4} ${y0}H${right - 4}`} className="stroke-ink-soft" strokeWidth={1.5} />
      <path d={arrowHead([right, y0], 1, 0, 9)} className="fill-ink-soft" />
      <path d={arrowHead([left, y0], -1, 0, 9)} className="fill-ink-soft" />
      {minors.map((v) => {
        const x = s.sx(v);
        return (
          <g key={`m${v}`}>
            <path d={`M${x} ${y0 - 4}V${y0 + 4}`} className="stroke-ink-faint" strokeWidth={1} />
            {showMinorLabels && <NumText x={x} y={y0 + 16} v={v} frac faint />}
          </g>
        );
      })}
      {majors.map((v, i) => {
        const x = s.sx(v);
        const zero = highlightZero && v === 0;
        const idx = Math.round(v / step);
        const showLabel = labels !== "none" && (zero || idx % every === 0 || (i === 0 && every === 1));
        return (
          <g key={`M${v}`}>
            <path d={`M${x} ${y0 - (zero ? 9 : 7)}V${y0 + (zero ? 9 : 7)}`} className={zero ? "stroke-ink" : "stroke-ink-soft"} strokeWidth={zero ? 2 : 1.25} />
            {showLabel &&
              (labels === "fraction" ? (
                <NumText x={x} y={y0 + 18} v={v} frac bold={zero} />
              ) : (
                <text x={x} y={y0 + 24} textAnchor="middle" fontSize={13} fontWeight={zero ? 600 : undefined} className={zero ? "fill-ink" : "fill-ink-soft"} style={{ fontVariantNumeric: "tabular-nums" }}>
                  {text(v)}
                </text>
              ))}
          </g>
        );
      })}
    </g>
  );
}

/**
 * SVG 숫자/분수 글자. frac이면 분수를 위아래로 쌓아 쓴다(정수는 그냥).
 * (x, y)는 글자 위쪽 가운데.
 */
export function NumText({
  x,
  y,
  v,
  frac = false,
  size = 13,
  tone,
  faint = false,
  bold = false,
}: {
  x: number;
  y: number;
  v: number;
  frac?: boolean;
  size?: number;
  tone?: Tone;
  faint?: boolean;
  bold?: boolean;
}) {
  const cls = `${tone ? toneOf(tone).fill : faint ? "fill-ink-faint" : bold ? "fill-ink" : "fill-ink-soft"} stroke-surface`;
  const common = { textAnchor: "middle" as const, className: cls, strokeWidth: 3, paintOrder: "stroke" as const, fontWeight: bold ? 600 : undefined, style: { fontVariantNumeric: "tabular-nums" } };
  const p = frac ? fracParts(v, { maxDen: 1000 }) : null;
  if (!p || p.den === 1) {
    return (
      <text x={x} y={y + size * 0.85} fontSize={size} {...common}>
        {frac && p ? `${p.neg ? MINUS : ""}${p.whole}` : fmtNum(v)}
      </text>
    );
  }
  const fs = size * 0.88;
  const w = Math.max(String(p.num).length, String(p.den).length) * fs * 0.62 + 4;
  return (
    <g>
      {p.neg && (
        <text x={x - w / 2 - 5} y={y + fs * 1.15} fontSize={fs} {...common}>
          {MINUS}
        </text>
      )}
      <text x={x} y={y + fs * 0.8} fontSize={fs} {...common}>
        {p.num}
      </text>
      <path d={`M${x - w / 2} ${y + fs + 1}h${w}`} className={tone ? toneOf(tone).stroke : faint ? "stroke-ink-faint" : "stroke-ink-soft"} strokeWidth={1.1} />
      <text x={x} y={y + fs * 2 + 2} fontSize={fs} {...common}>
        {p.den}
      </text>
    </g>
  );
}

export interface NumberLinePointProps {
  value: number;
  /** 없으면 끌 수 없는 고정점 */
  onChange?: (v: number) => void;
  /** 화면 낭독기 이름. 예: "점 P" */
  label: string;
  /** 맞춰지는 간격(키보드 한 걸음). 기본 1 */
  step?: number;
  /** 움직일 수 있는 범위. 기본: 수직선 전체 */
  min?: number;
  max?: number;
  tone?: Tone;
  /** 점 위에 값 표시: true=숫자, "fraction"=분수로, 함수=마음대로, false=안 보임. 기본 true */
  showValue?: boolean | "fraction" | ((v: number) => string);
  /** 점 위에 이름 글자(예: "A") — 값 표시 대신 */
  name?: string;
  hollow?: boolean;
  disabled?: boolean;
}

/** 수직선 위의 점. onChange가 있으면 끌 수 있다(←/→ 키, Shift로 5칸). */
export function NumberLinePoint({
  value,
  onChange,
  label,
  step = 1,
  min,
  max,
  tone = "brand",
  showValue = true,
  name,
  hollow,
  disabled,
}: NumberLinePointProps) {
  const s = useStage();
  const lo = Math.max(min ?? s.xMin, s.xMin);
  const hi = Math.min(max ?? s.xMax, s.xMax);
  const t = toneOf(tone);
  const px = s.sx(value);
  const y0 = s.sy(0);
  const fmt = (v: number) => (typeof showValue === "function" ? showValue(v) : showValue === "fraction" ? fmtFrac(v) : fmtNum(v));
  const tag = name ? (
    <SvgLabelAt px={px} py={y0 - 16} text={name} place="n" tone={tone} weight="bold" size={15} />
  ) : showValue ? (
    showValue === "fraction" ? (
      <NumText x={px} y={y0 - 46} v={value} frac tone={tone} bold size={14} />
    ) : (
      <SvgLabelAt px={px} py={y0 - 16} text={fmt(value)} place="n" tone={tone} weight="bold" size={14} />
    )
  ) : null;

  if (!onChange)
    return (
      <g pointerEvents="none">
        <circle cx={px} cy={y0} r={6} className={hollow ? `fill-surface ${t.stroke}` : `${t.fill} stroke-surface`} strokeWidth={hollow ? 2 : 1.5} />
        {tag}
      </g>
    );

  return (
    <>
      {tag}
      <DragPoint
        x={value}
        y={0}
        label={label}
        tone={tone}
        disabled={disabled}
        constrain={onHorizontal(0, lo, hi)}
        snap={(p) => [roundTo(p[0], step), 0]}
        keyStep={step}
        aria={{ now: value, min: lo, max: hi }}
        valueText={(p) => fmtFrac(cleanFloat(p[0]))}
        onChange={(p) => onChange(cleanFloat(p[0]))}
      />
    </>
  );
}

/** 점프 화살표: from에서 to로 수직선 위를 넘는 곡선 화살표(덧셈·뺄셈, 뛰어 세기). */
export function JumpArrow({
  from,
  to,
  label,
  tex,
  level = 0,
  tone = "function",
  side = "above",
}: {
  from: number;
  to: number;
  /** 꼭대기에 쓸 글자. 예: "+3" */
  label?: string;
  tex?: string;
  /** 여러 개를 겹쳐 그릴 때 위로 쌓는 층 */
  level?: number;
  tone?: Tone;
  /** 선 위로(기본) 또는 아래로 */
  side?: "above" | "below";
}) {
  const s = useStage();
  const t = toneOf(tone);
  const x1 = s.sx(from);
  const x2 = s.sx(to);
  const dx = x2 - x1;
  if (Math.abs(dx) < 1) return null;
  const sign = side === "above" ? -1 : 1;
  const room = side === "above" ? s.sy(0) - s.plot.top : s.plot.bottom - s.sy(0);
  const h = Math.min(Math.max(Math.abs(dx) * 0.42, 16), Math.max(room - 26, 16)) + level * 14;
  const b = s.sy(0) + sign * 7;
  const k = h * 1.33;
  const c1x = x1 + dx * 0.08, c2x = x2 - dx * 0.08;
  const c2y = b + sign * k;
  // 끝 접선 방향
  const tx = x2 - c2x, ty = b - c2y;
  const tl = Math.hypot(tx, ty) || 1;
  const hs = 9;
  const ex = x2 - (tx / tl) * hs * 0.7, ey = b - (ty / tl) * hs * 0.7;
  return (
    <g pointerEvents="none">
      <path d={`M${x1} ${b}C${c1x} ${b + sign * k} ${c2x} ${c2y} ${ex} ${ey}`} className={t.stroke} strokeWidth={2.25} fill="none" strokeLinecap="round" />
      <path d={arrowHead([x2, b], tx / tl, ty / tl, hs)} className={t.fill} />
      {(label || tex) && (
        <SvgLabelAt px={(x1 + x2) / 2} py={b + sign * (h + 4)} text={label} tex={tex} place={side === "above" ? "n" : "s"} tone={tone} weight="bold" size={14} />
      )}
    </g>
  );
}

/** 구간(부등식의 해): from~to 굵은 막대, 끝점은 포함이면 ●, 아니면 ○. ±Infinity면 화살표로 끝까지. */
export function NumberLineInterval({
  from,
  to,
  includeFrom = true,
  includeTo = true,
  tone = "algebra",
  lift = 0,
}: {
  from: number;
  to: number;
  includeFrom?: boolean;
  includeTo?: boolean;
  tone?: Tone;
  /** 선에서 띄울 높이(px). 여러 구간을 겹칠 때 */
  lift?: number;
}) {
  const s = useStage();
  const t = toneOf(tone);
  const y = s.sy(lift);
  const L = s.plot.left - 14, R = s.plot.right + 14;
  const a = from === -Infinity ? L : s.sx(from);
  const b = to === Infinity ? R : s.sx(to);
  return (
    <g pointerEvents="none">
      <path d={`M${a} ${y}H${b}`} className={t.stroke} strokeWidth={5} strokeLinecap="butt" opacity={0.85} />
      {from === -Infinity && <path d={arrowHead([L - 6, y], -1, 0, 12)} className={t.fill} />}
      {to === Infinity && <path d={arrowHead([R + 6, y], 1, 0, 12)} className={t.fill} />}
      {Number.isFinite(from) && <circle cx={a} cy={y} r={6} className={includeFrom ? `${t.fill} stroke-surface` : `fill-surface ${t.stroke}`} strokeWidth={2.25} />}
      {Number.isFinite(to) && <circle cx={b} cy={y} r={6} className={includeTo ? `${t.fill} stroke-surface` : `fill-surface ${t.stroke}`} strokeWidth={2.25} />}
    </g>
  );
}
