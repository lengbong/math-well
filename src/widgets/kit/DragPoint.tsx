"use client";
import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { useStage } from "./Stage";
import { useDrag } from "./useDrag";
import { applySnap, clamp, sameVec, type Constraint, type Snap, type Vec2 } from "./math";
import { fmtCoord, fmtNum } from "./format";
import { tone as toneOf, type Tone } from "./tones";
import { sfx } from "@/lib/sound";

export interface DragPointProps {
  x: number;
  y: number;
  /** 새 위치(snap·제약 적용 뒤). 위치가 실제로 바뀔 때만 불린다. */
  onChange: (p: Vec2) => void;
  /** 화면 낭독기 이름(필수). 예: "점 A" */
  label: string;
  /** 격자 간격 숫자, [x간격,y간격], 또는 함수. 키보드 한 걸음의 기본값도 된다. */
  snap?: Snap;
  /** onLine/onCircle/onGraph/onHorizontal… (math.ts) */
  constrain?: Constraint;
  /** 무대 밖으로 못 나가게(기본 true) */
  clampToStage?: boolean;
  /** 키보드 화살표 한 걸음(수학 단위). 기본: snap 간격, 없으면 0.1 */
  keyStep?: number;
  /** Shift/PageUp/PageDown 배수. 기본 5 */
  bigStepFactor?: number;
  /** aria-valuetext. 기본 "x 2, y 3" */
  valueText?: (p: Vec2) => string;
  /** 1차원 점이면 aria-valuenow/min/max를 직접(수직선 등) */
  aria?: { now: number; min: number; max: number };
  /** 끄는 동안·포커스 중에 좌표 말풍선. true면 (x, y) */
  bubble?: boolean | ((p: Vec2) => string);
  tone?: Tone;
  /** 보이는 점 반지름(px). 잡는 영역은 늘 22px 이상(지름 44px). */
  radius?: number;
  disabled?: boolean;
  onDragStart?: () => void;
  onDragEnd?: () => void;
  /** 점 모양을 바꾸고 싶을 때(SVG, 중심 0,0 기준) */
  children?: ReactNode;
}

const HIT = 22;

/**
 * 끌 수 있는 점. 마우스·터치·키보드(Tab으로 고른 뒤 화살표, Shift=큰 걸음, Esc=끌기 취소).
 * 상태는 부모가 가진다(제어 컴포넌트): x, y를 주고 onChange로 받는다.
 */
export function DragPoint({
  x,
  y,
  onChange,
  label,
  snap,
  constrain,
  clampToStage = true,
  keyStep,
  bigStepFactor = 5,
  valueText,
  aria,
  bubble,
  tone = "brand",
  radius = 7,
  disabled,
  onDragStart,
  onDragEnd,
  children,
}: DragPointProps) {
  const s = useStage();
  const t = toneOf(tone);
  const gRef = useRef<SVGGElement>(null);
  const grab = useRef<{ offset: Vec2; start: Vec2 } | null>(null);
  const [focusVisible, setFocusVisible] = useState(false);
  const [hover, setHover] = useState(false);

  const box = (p: Vec2): Vec2 =>
    clampToStage ? [clamp(p[0], s.xMin, s.xMax), clamp(p[1], s.yMin, s.yMax)] : p;

  const settle = (raw: Vec2, viaKeys = false): Vec2 => {
    let p = box(raw);
    if (!(viaKeys && constrain?.along && typeof snap !== "function")) p = applySnap(p, snap);
    if (constrain) p = constrain(p);
    return box(p);
  };

  const emit = (p: Vec2) => {
    if (sameVec(p, [x, y])) return;
    // 더 많이 움직인 쪽의 위치가 배음이 된다(오른쪽·위로 갈수록 높다). 좌우 위치는 소리의 방향도 정한다.
    const tx = (p[0] - s.xMin) / (s.xMax - s.xMin || 1);
    const ty = (p[1] - s.yMin) / (s.yMax - s.yMin || 1);
    const horizontal = Math.abs(p[0] - x) * s.unitX >= Math.abs(p[1] - y) * s.unitY;
    sfx.tone(horizontal ? tx : ty, { pan: clamp(tx * 2 - 1, -1, 1) * 0.7 });
    onChange(p);
  };

  const drag = useDrag<SVGGElement>({
    disabled,
    onStart: (i) => {
      const m = s.clientToMath(i.clientX, i.clientY);
      // 점 가운데를 정확히 안 눌러도 튀지 않게: 누른 곳과 점의 차이를 유지
      grab.current = { offset: [x - m[0], y - m[1]], start: [x, y] };
      gRef.current?.focus({ preventScroll: true });
      onDragStart?.();
    },
    onMove: (i) => {
      const g = grab.current;
      if (!g) return;
      const m = s.clientToMath(i.clientX, i.clientY);
      emit(settle([m[0] + g.offset[0], m[1] + g.offset[1]]));
    },
    onEnd: () => {
      grab.current = null;
      onDragEnd?.();
    },
  });

  const baseStep = keyStep ?? (typeof snap === "number" ? snap : Array.isArray(snap) ? Math.max(snap[0], snap[1]) : 0.1);

  const onKeyDown = (e: KeyboardEvent<SVGGElement>) => {
    if (disabled) return;
    if (e.key === "Escape" && drag.dragging && grab.current) {
      const start = grab.current.start;
      drag.cancel();
      emit(start);
      e.preventDefault();
      return;
    }
    const big = e.shiftKey || e.key === "PageUp" || e.key === "PageDown";
    const step = baseStep * (big ? bigStepFactor : 1);
    const dirs: Record<string, Vec2> = {
      ArrowRight: [1, 0],
      ArrowLeft: [-1, 0],
      ArrowUp: [0, 1],
      ArrowDown: [0, -1],
      PageUp: [0, 1],
      PageDown: [0, -1],
    };
    const d = dirs[e.key];
    if (!d) return;
    e.preventDefault();
    let cand: Vec2;
    if (constrain?.along) cand = constrain.along([x, y], d[0] + d[1] > 0 ? 1 : -1, step);
    else {
      const sx = Array.isArray(snap) && d[0] ? snap[0] * (big ? bigStepFactor : 1) : step;
      const sy = Array.isArray(snap) && d[1] ? snap[1] * (big ? bigStepFactor : 1) : step;
      cand = [x + d[0] * sx, y + d[1] * sy];
    }
    emit(settle(cand, true));
  };

  const [px, py] = s.toSvg([x, y]);
  const active = drag.dragging || focusVisible;
  const vt = valueText ? valueText([x, y]) : `x ${fmtNum(x)}, y ${fmtNum(y)}`;
  const bubbleText = bubble && (drag.dragging || focusVisible) ? (typeof bubble === "function" ? bubble([x, y]) : fmtCoord([x, y])) : null;

  return (
    <g
      ref={gRef}
      transform={`translate(${px} ${py})`}
      className={disabled ? "" : "mw-draggable"}
      style={{ outline: "none" }}
      tabIndex={disabled ? -1 : 0}
      role="slider"
      aria-roledescription="끌 수 있는 점"
      aria-label={label}
      aria-valuetext={vt}
      aria-valuenow={aria?.now ?? x}
      aria-valuemin={aria?.min ?? s.xMin}
      aria-valuemax={aria?.max ?? s.xMax}
      aria-disabled={disabled || undefined}
      onKeyDown={onKeyDown}
      onFocus={(e) => setFocusVisible(e.currentTarget.matches(":focus-visible"))}
      onBlur={() => setFocusVisible(false)}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
      onPointerLeave={() => setHover(false)}
      {...drag.bind}
    >
      {/* 잡는 영역(보이지 않음, 지름 44px) */}
      <circle r={Math.max(HIT, radius + 8)} fill="transparent" />
      {/* 후광: 끄는 중·포커스·마우스 올림 */}
      {!disabled && (active || hover) && (
        <circle r={radius + (drag.dragging ? 11 : 8)} className={t.fill} opacity={drag.dragging ? 0.18 : 0.13} />
      )}
      {focusVisible && <circle r={radius + 6} fill="none" className={t.stroke} strokeWidth={2} />}
      {children ?? (
        <circle
          r={drag.dragging ? radius + 1.5 : radius}
          className={`${disabled ? "fill-ink-faint" : t.fill} stroke-surface`}
          strokeWidth={2.5}
          style={{ transition: "r 120ms ease-out" }}
        />
      )}
      {bubbleText && <Bubble text={bubbleText} y={-(radius + 14)} />}
    </g>
  );
}

/** 점 위의 작은 말풍선(SVG). 글자 폭은 어림잡는다. */
export function Bubble({ text, x = 0, y = 0 }: { text: string; x?: number; y?: number }) {
  const w = Math.max(28, text.length * 7.2 + 14);
  return (
    <g transform={`translate(${x} ${y})`} className="pointer-events-none">
      <rect x={-w / 2} y={-13} width={w} height={22} rx={11} className="fill-ink" opacity={0.88} />
      <text y={2.5} textAnchor="middle" fontSize={12} className="fill-surface" style={{ fontVariantNumeric: "tabular-nums" }}>
        {text}
      </text>
    </g>
  );
}
