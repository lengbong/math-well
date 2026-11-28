"use client";
import { createContext, useContext, useEffect, useId, useMemo, useRef, useState, type PointerEvent as RPointerEvent, type ReactNode } from "react";
import { autoStep, ticks, type Vec2 } from "./math";
import { fmtNum } from "./format";

/* ───────── 좌표 변환 context ───────── */

export interface StageApi {
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  /** SVG(=CSS px) 전체 크기. Stage는 실제 폭을 재서 viewBox를 맞추므로 1 단위 = 화면 1px이다. */
  width: number;
  height: number;
  /** 그림 영역(padding 안쪽), SVG 좌표 */
  plot: { left: number; top: number; right: number; bottom: number; width: number; height: number };
  /** 수학 1 단위의 px */
  unitX: number;
  unitY: number;
  /** 수학 → SVG */
  sx: (x: number) => number;
  sy: (y: number) => number;
  toSvg: (p: Vec2) => Vec2;
  /** SVG → 수학 */
  mx: (px: number) => number;
  my: (py: number) => number;
  toMath: (px: number, py: number) => Vec2;
  /** 화면(clientX/Y) → 수학. 끌기에서 쓴다. */
  clientToMath: (clientX: number, clientY: number) => Vec2;
  /** 그림 영역 clipPath id: clipPath={`url(#${clipId})`} */
  clipId: string;
  /** HTML 겹침층(KaTeX 레이블용). 첫 렌더에서는 null. */
  overlay: HTMLDivElement | null;
}

const StageContext = createContext<StageApi | null>(null);

/** Stage 안에서 좌표 변환을 얻는다. */
export function useStage(): StageApi {
  const s = useContext(StageContext);
  if (!s) throw new Error("useStage()는 <Stage> 또는 <NumberLine> 안에서만 쓸 수 있어요.");
  return s;
}

/* ───────── Stage ───────── */

type Pad = number | Partial<{ top: number; right: number; bottom: number; left: number }>;

export interface StageProps {
  xMin?: number;
  xMax?: number;
  yMin?: number;
  yMax?: number;
  /**
   * 크기 정하기(셋 중 하나). 기본은 equalScale: x·y 1 단위가 같은 길이(원이 원으로 보인다).
   * height: 높이 px 고정 / aspect: 높이 = 폭 × aspect
   */
  height?: number;
  aspect?: number;
  /** equalScale일 때 높이가 이 값을 넘으면 폭을 줄여 가운데 둔다(데스크톱에서 너무 커지지 않게). 기본 520 */
  maxHeight?: number;
  /** 그림 영역 바깥 여백(px). 기본 10 */
  padding?: Pad;
  /** 격자. true 또는 <Grid>의 props */
  grid?: boolean | GridProps;
  /** 좌표축. true 또는 <Axes>의 props */
  axes?: boolean | AxesProps;
  /** 화면 낭독기용 설명(필수 권장) */
  label?: string;
  /** 빈 바탕을 눌렀을 때(점 찍기 등) */
  onBackgroundPointerDown?: (p: Vec2, e: RPointerEvent<SVGRectElement>) => void;
  className?: string;
  children?: ReactNode;
}

const pad4 = (p: Pad | undefined, d: number) =>
  typeof p === "number" || p == null
    ? { top: p ?? d, right: p ?? d, bottom: p ?? d, left: p ?? d }
    : { top: p.top ?? d, right: p.right ?? d, bottom: p.bottom ?? d, left: p.left ?? d };

const DEFAULT_WIDTH = 480; // 재기 전(서버 렌더) 폭

/**
 * 수학 좌표 무대. 폭 100%로 늘어나고, 실제 폭을 재서 viewBox를 맞춘다(글자·잡는 영역이 늘 같은 px).
 * 자식은 useStage()로 좌표 변환을 쓴다. 그리는 순서 = 쌓이는 순서이므로 끌 수 있는 점은 마지막에.
 */
export function Stage({
  xMin = -5,
  xMax = 5,
  yMin = -5,
  yMax = 5,
  height,
  aspect,
  maxHeight = 520,
  padding,
  grid,
  axes,
  label,
  onBackgroundPointerDown,
  className,
  children,
}: StageProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [W, setW] = useState(DEFAULT_WIDTH);
  const [overlay, setOverlay] = useState<HTMLDivElement | null>(null);
  const rawId = useId();
  const clipId = `mwclip${rawId.replace(/[^a-zA-Z0-9]/g, "")}`;

  useEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver((entries) => {
      const w = Math.round(entries[0].contentRect.width);
      if (w > 0) setW(w);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const P = pad4(padding, 10);
  const xR = xMax - xMin || 1;
  const yR = yMax - yMin || 1;
  const equal = height == null && aspect == null;
  const plotW = Math.max(W - P.left - P.right, 10);
  const H =
    height != null ? height : aspect != null ? Math.round(W * aspect) : Math.round(plotW * (yR / xR) + P.top + P.bottom);
  // equalScale에서 너무 높아지지 않도록 폭 상한
  const maxW = equal ? Math.round((maxHeight - P.top - P.bottom) * (xR / yR) + P.left + P.right) : undefined;

  const api = useMemo<StageApi>(() => {
    const plot = { left: P.left, top: P.top, right: W - P.right, bottom: H - P.bottom, width: W - P.left - P.right, height: H - P.top - P.bottom };
    const unitX = plot.width / xR;
    const unitY = plot.height / yR;
    const sx = (x: number) => plot.left + (x - xMin) * unitX;
    const sy = (y: number) => plot.bottom - (y - yMin) * unitY;
    const mx = (px: number) => xMin + (px - plot.left) / unitX;
    const my = (py: number) => yMin + (plot.bottom - py) / unitY;
    return {
      xMin, xMax, yMin, yMax, width: W, height: H, plot, unitX, unitY, sx, sy, mx, my,
      toSvg: (p) => [sx(p[0]), sy(p[1])],
      toMath: (px, py) => [mx(px), my(py)],
      clientToMath: (cx, cy) => {
        const svg = svgRef.current;
        if (!svg) return [mx(cx), my(cy)];
        const ctm = svg.getScreenCTM();
        if (ctm) {
          const pt = new DOMPoint(cx, cy).matrixTransform(ctm.inverse());
          return [mx(pt.x), my(pt.y)];
        }
        const r = svg.getBoundingClientRect();
        return [mx(((cx - r.left) * W) / r.width), my(((cy - r.top) * H) / r.height)];
      },
      clipId,
      overlay,
    };
  }, [W, H, P.left, P.right, P.top, P.bottom, xMin, xMax, yMin, yMax, xR, yR, clipId, overlay]);

  return (
    <div ref={wrapRef} className={`relative mx-auto w-full select-none ${className ?? ""}`} style={{ maxWidth: maxW }}>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        role="group"
        aria-label={label}
        className="block overflow-visible"
        style={{ width: "100%", height: "auto", aspectRatio: `${W} / ${H}`, WebkitTapHighlightColor: "transparent" }}
      >
        <defs>
          <clipPath id={clipId}>
            <rect x={api.plot.left} y={api.plot.top} width={api.plot.width} height={api.plot.height} />
          </clipPath>
        </defs>
        <StageContext.Provider value={api}>
          {onBackgroundPointerDown && (
            <rect
              x={0}
              y={0}
              width={W}
              height={H}
              fill="transparent"
              onPointerDown={(e) => onBackgroundPointerDown(api.clientToMath(e.clientX, e.clientY), e)}
            />
          )}
          {grid && <Grid {...(grid === true ? {} : grid)} />}
          {axes && <Axes {...(axes === true ? {} : axes)} />}
          {children}
        </StageContext.Provider>
      </svg>
      <div ref={setOverlay} className="pointer-events-none absolute inset-0" aria-hidden="true" />
    </div>
  );
}

/* ───────── 격자 ───────── */

export interface GridProps {
  /** 격자 간격(수학 단위). 숫자 또는 [x간격, y간격]. 기본: 화면 밀도에 맞춰 자동 */
  step?: number | Vec2;
  /** 한 칸을 몇으로 더 나눌지(옅은 보조선). 기본 1(없음) */
  subdivisions?: number;
}

export function Grid({ step, subdivisions = 1 }: GridProps) {
  const s = useStage();
  const [stx, sty] = gridSteps(s, step);
  const lines = (major: boolean) => {
    const dx = major ? stx : stx / subdivisions;
    const dy = major ? sty : sty / subdivisions;
    let d = "";
    for (const x of ticks(s.xMin, s.xMax, dx)) d += `M${s.sx(x)} ${s.plot.top}V${s.plot.bottom}`;
    for (const y of ticks(s.yMin, s.yMax, dy)) d += `M${s.plot.left} ${s.sy(y)}H${s.plot.right}`;
    return d;
  };
  return (
    <g aria-hidden="true" className="pointer-events-none">
      {subdivisions > 1 && <path d={lines(false)} className="stroke-line" strokeWidth={0.5} opacity={0.6} fill="none" />}
      <path d={lines(true)} className="stroke-line" strokeWidth={1} fill="none" />
    </g>
  );
}

function gridSteps(s: StageApi, step: number | Vec2 | undefined): Vec2 {
  if (typeof step === "number") return [step, step];
  if (Array.isArray(step)) return step;
  return [autoStep(s.unitX, 18), autoStep(s.unitY, 18)];
}

/* ───────── 좌표축 ───────── */

export interface AxesProps {
  /** 축 이름. 빈 문자열이면 안 쓴다. 기본 "x", "y" */
  xLabel?: string;
  yLabel?: string;
  /** 눈금 간격. 기본: 숫자가 겹치지 않게 자동(격자 간격의 배수) */
  step?: number | Vec2;
  /** 눈금 숫자를 쓸지. 기본 true */
  labels?: boolean;
  /** 눈금 숫자 모양. 기본 fmtNum */
  format?: (v: number, axis: "x" | "y") => string;
  /** 원점 O 표시. 기본 true */
  origin?: boolean;
  /** x축만/y축만 */
  show?: "both" | "x" | "y";
  /**
   * 0 눈금에도 숫자를 쓸지. 기본 false(원점은 O로 나타낸다).
   * true = 두 축 모두, "x"/"y" = 그 축만. 두 축이 원점에서 만나면 겹치지 않게 원점 자리에 "0" 하나만 쓴다
   * (origin이 true면 그 자리는 O가 먼저). 통계 그래프·한 축만 보이는 무대에서 쓴다.
   */
  zero?: boolean | "x" | "y";
}

export function Axes({ xLabel = "x", yLabel = "y", step, labels = true, format, origin = true, show = "both", zero = false }: AxesProps) {
  const s = useStage();
  const { plot } = s;
  const fmt = format ?? ((v: number) => fmtNum(v));
  const [gx, gy] = gridSteps(s, undefined);
  // 숫자 간격: 지정값, 아니면 격자 간격의 배수 중 숫자가 안 겹치는 것
  const [stx, sty] =
    typeof step === "number"
      ? [step, step]
      : Array.isArray(step)
        ? step
        : [
            // 범위가 5 이상이면 숫자는 정수 간격부터(0.5마다 숫자가 붙으면 어지럽다)
            Math.max(gx, autoStep(s.unitX, 34), s.xMax - s.xMin >= 5 ? 1 : 0),
            Math.max(gy, autoStep(s.unitY, 26), s.yMax - s.yMin >= 5 ? 1 : 0),
          ];

  const ay = s.sy(Math.min(Math.max(0, s.yMin), s.yMax)); // x축의 SVG y
  const ax = s.sx(Math.min(Math.max(0, s.xMin), s.xMax)); // y축의 SVG x
  const labelBelow = ay + 20 < s.height;
  const labelLeft = ax - 28 > 0;
  const showX = show !== "y";
  const showY = show !== "x";
  const halo = "fill-ink-soft stroke-surface";
  const zx = labels && (zero === true || zero === "x");
  const zy = labels && (zero === true || zero === "y");
  // 두 축이 그림 안에서 원점(0, 0)에서 만나는지
  const atOrigin = showX && showY && s.xMin <= 0 && s.xMax >= 0 && s.yMin <= 0 && s.yMax >= 0;
  const originText = atOrigin ? (origin ? "O" : zx || zy ? fmt(0, zx ? "x" : "y") : null) : null;
  const txt = { fontSize: 12, strokeWidth: 3, paintOrder: "stroke" as const, style: { fontVariantNumeric: "tabular-nums" } };

  return (
    <g aria-hidden="true" className="pointer-events-none">
      {showX && (
        <>
          <path d={`M${plot.left} ${ay}H${plot.right}`} className="stroke-ink-soft" strokeWidth={1.25} />
          <path d={`M${plot.right + 2} ${ay}l-8 -4v8z`} className="fill-ink-soft" />
          {ticks(s.xMin, s.xMax, stx).map((v) => {
            const x = s.sx(v);
            if (v === 0 && (!zx || atOrigin)) return null;
            if (x > plot.right - 12 || x < plot.left + (v === 0 ? -1 : 4)) return null;
            // 0이 y축 위에 놓이면 축 선과 겹치지 않게 왼쪽으로 비켜 쓴다
            const onY = v === 0 && showY && Math.abs(x - ax) < 1;
            return (
              <g key={`x${v}`}>
                {!onY && <path d={`M${x} ${ay - 3}v6`} className="stroke-ink-soft" strokeWidth={1} />}
                {labels && (
                  <text x={onY ? x - 6 : x} y={labelBelow ? ay + 17 : ay - 8} textAnchor={onY ? "end" : "middle"} className={halo} {...txt}>
                    {fmt(v, "x")}
                  </text>
                )}
              </g>
            );
          })}
          {xLabel && (
            <text x={plot.right - 4} y={ay - 9} textAnchor="end" className="fill-ink-soft" fontSize={15} fontStyle="italic" fontFamily="KaTeX_Math, 'Times New Roman', serif">
              {xLabel}
            </text>
          )}
        </>
      )}
      {showY && (
        <>
          <path d={`M${ax} ${plot.bottom}V${plot.top}`} className="stroke-ink-soft" strokeWidth={1.25} />
          <path d={`M${ax} ${plot.top - 2}l-4 8h8z`} className="fill-ink-soft" />
          {ticks(s.yMin, s.yMax, sty).map((v) => {
            const y = s.sy(v);
            if (v === 0 && (!zy || atOrigin)) return null;
            if (y < plot.top + 12 || y > plot.bottom - (v === 0 ? -1 : 4)) return null;
            // 0이 x축 위에 놓이면(아래 끝) 축 선 위쪽으로 비켜 쓴다
            const onX = v === 0 && showX && Math.abs(y - ay) < 1;
            return (
              <g key={`y${v}`}>
                {!onX && <path d={`M${ax - 3} ${y}h6`} className="stroke-ink-soft" strokeWidth={1} />}
                {labels && (
                  <text x={labelLeft ? ax - 7 : ax + 7} y={onX ? y - 5 : y + 4} textAnchor={labelLeft ? "end" : "start"} className={halo} {...txt}>
                    {fmt(v, "y")}
                  </text>
                )}
              </g>
            );
          })}
          {yLabel && (
            <text x={ax + 9} y={plot.top + 11} className="fill-ink-soft" fontSize={15} fontStyle="italic" fontFamily="KaTeX_Math, 'Times New Roman', serif">
              {yLabel}
            </text>
          )}
        </>
      )}
      {originText && (
        <text x={ax - 6} y={ay + 15} textAnchor="end" className={halo} {...txt} fontStyle={origin ? "italic" : undefined}>
          {originText}
        </text>
      )}
    </g>
  );
}
