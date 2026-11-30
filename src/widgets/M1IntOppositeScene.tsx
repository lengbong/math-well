"use client";
/**
 * 반대 방향의 양 → 부호 → 수직선(중1 정수와 유리수).
 * 세로로 선 눈금(온도계·바닷속·통장)에서 0을 기준으로 위는 +(주황), 아래는 −(파랑)이다.
 * "수직선으로 눕히기"를 누르면 같은 눈금이 옆으로 누워 위 → 오른쪽, 아래 → 왼쪽이 된다.
 * 점을 끌거나 화살표 키로 옮기면 말(영하 2 ℃)과 수(−2)가 함께 바뀐다.
 */
import { useRef, useState, type KeyboardEvent, type PointerEvent as RPointerEvent } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { useSvgFit } from "@/widgets/M1SvgFit";
import { KitButton, Readout, Segmented, Tex, WidgetFrame, clamp, isLocked, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "반대 방향과 수직선",
  description: "영상과 영하, 해발과 해저처럼 반대 방향의 양을 +와 −로 나타내고, 세로 눈금을 눕혀 수직선을 만들어요.",
  strand: "number",
  lab: true,
};

type Scene = "temp" | "sea" | "money" | "line";

/**
 * params
 * - scene: "temp"(기온) | "sea"(해발·해저) | "money"(가진 돈·빚) | "line"(그냥 수직선, 정수 점 표시). 기본 "temp"
 * - scenes: 고를 수 있는 장면 목록. 하나뿐이면 고르기 칸을 숨긴다. 기본 [scene]
 * - value: 처음 위치(눈금 칸 수). 기본 3
 * - min, max: 눈금 범위. 기본 -6, 6
 * - orientation: "vertical" | "horizontal". 기본: line이면 horizontal, 아니면 vertical
 * - target: 깃발 위치(퍼즐용)
 * - lock: true | ["value","rotate","scene"]
 */
export type M1IntOppositeSceneParams = {
  scene?: Scene;
  scenes?: Scene[];
  value?: number;
  min?: number;
  max?: number;
  orientation?: "vertical" | "horizontal";
  target?: number;
  lock?: boolean | string[];
};

export interface M1IntOppositeSceneState {
  scene: Scene;
  value: number;
  orientation: "vertical" | "horizontal";
  sign: "+" | "-" | "0";
}

const SCENES: Record<Scene, { name: string; up: string; down: string; unit: string; scale: number; word: (v: number) => string }> = {
  temp: {
    name: "기온",
    up: "영상",
    down: "영하",
    unit: "℃",
    scale: 1,
    word: (v) => (v > 0 ? `영상 ${v} ℃` : v < 0 ? `영하 ${-v} ℃` : "0 ℃ (물이 어는 온도)"),
  },
  sea: {
    name: "바다",
    up: "해발(해수면 위)",
    down: "해저(해수면 아래)",
    unit: "m",
    scale: 100,
    word: (v) => (v > 0 ? `해발 ${v * 100} m` : v < 0 ? `해저 ${-v * 100} m` : "해수면 (높이 0 m)"),
  },
  money: {
    name: "용돈",
    up: "가진 돈",
    down: "빚",
    unit: "원",
    scale: 1000,
    word: (v) => (v > 0 ? `${v * 1000}원 가짐` : v < 0 ? `${-v * 1000}원 빚짐` : "가진 돈도 빚도 없음"),
  },
  line: {
    name: "수직선",
    up: "양수",
    down: "음수",
    unit: "",
    scale: 1,
    word: (v) => (v > 0 ? `0에서 오른쪽으로 ${v}칸` : v < 0 ? `0에서 왼쪽으로 ${-v}칸` : "기준점 0"),
  },
};

const MINUS = "−";
const signed = (v: number) => (v > 0 ? `+${v}` : v < 0 ? `${MINUS}${-v}` : "0");

export default function M1IntOppositeScene({ params, onState }: WidgetProps<M1IntOppositeSceneParams, M1IntOppositeSceneState>) {
  const p = withDefaults(params, {
    scene: "temp" as Scene,
    scenes: undefined as Scene[] | undefined,
    value: 3,
    min: -6,
    max: 6,
    orientation: undefined as "vertical" | "horizontal" | undefined,
    target: undefined as number | undefined,
    lock: false as boolean | string[],
  });
  const min = Math.min(-1, Math.round(p.min));
  const max = Math.max(1, Math.round(p.max));
  const first = (p.scene in SCENES ? p.scene : "temp") as Scene;
  const sceneList = ((p.scenes && p.scenes.length ? p.scenes : [first]) as string[]).filter((s): s is Scene => s in SCENES);
  const [scene, setScene] = useState<Scene>(sceneList.includes(first) ? first : (sceneList[0] ?? "temp"));
  const [value, setValue] = useState(() => clamp(Math.round(p.value), min, max));
  const [orientation, setOrientation] = useState<"vertical" | "horizontal">(
    p.orientation === "vertical" || p.orientation === "horizontal" ? p.orientation : first === "line" ? "horizontal" : "vertical",
  );
  const sign = value > 0 ? "+" : value < 0 ? "-" : "0";
  useReportState(onState, { scene, value, orientation, sign });

  const sc = SCENES[scene];
  const vert = orientation === "vertical";
  const canMove = !isLocked(p.lock, "value");

  // 그림 좌표: 세로면 360×(칸×24+70), 가로면 360×150
  const n = max - min;
  const W = 360;
  const H = vert ? Math.max(260, n * 24 + 60) : 150;
  const A = vert ? { x: 150, y0: 30, y1: H - 30 } : { y: 78, x0: 30, x1: W - 30 };
  // 값 → 화면 위치(세로: 위가 큼, 가로: 오른쪽이 큼)
  const pos = (v: number): [number, number] =>
    vert ? [A.x!, A.y1! - ((v - min) / n) * (A.y1! - A.y0!)] : [A.x0! + ((v - min) / n) * (A.x1! - A.x0!), A.y!];
  const unitPx = vert ? (A.y1! - A.y0!) / n : (A.x1! - A.x0!) / n;
  const [zx, zy] = pos(0);
  const [px, py] = pos(value);

  const { ref: svgRef, fs } = useSvgFit(W);
  const dragging = useRef(false);
  const fromClient = (cx: number, cy: number) => {
    const svg = svgRef.current;
    if (!svg) return value;
    const r = svg.getBoundingClientRect();
    const k = W / r.width;
    const sx = (cx - r.left) * k;
    const sy = (cy - r.top) * k;
    const raw = vert ? min + ((A.y1! - sy) / (A.y1! - A.y0!)) * n : min + ((sx - A.x0!) / (A.x1! - A.x0!)) * n;
    return clamp(Math.round(raw), min, max);
  };
  const onDown = (e: RPointerEvent<SVGGElement>) => {
    if (!canMove) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* 합성 이벤트 */
    }
    dragging.current = true;
  };
  const onMove = (e: RPointerEvent<SVGGElement>) => {
    if (!dragging.current) return;
    setValue(fromClient(e.clientX, e.clientY));
  };
  const onUp = () => {
    dragging.current = false;
  };
  const onKey = (e: KeyboardEvent<SVGGElement>) => {
    if (!canMove) return;
    const d = e.key === "ArrowUp" || e.key === "ArrowRight" ? 1 : e.key === "ArrowDown" || e.key === "ArrowLeft" ? -1 : 0;
    if (d) {
      e.preventDefault();
      setValue((v) => clamp(v + d * (e.shiftKey ? 5 : 1), min, max));
    } else if (e.key === "Home") {
      e.preventDefault();
      setValue(min);
    } else if (e.key === "End") {
      e.preventDefault();
      setValue(max);
    }
  };

  const ticks: number[] = [];
  for (let v = min; v <= max; v++) ticks.push(v);
  // 가로에서 큰 수(−6000 등)는 글자가 넓어 겹치므로 더 넓은 칸을 요구한다
  const labelEvery = unitPx >= (!vert && sc.scale > 1 ? 34 : 22) ? 1 : 2;
  const tone = value > 0 ? "number" : value < 0 ? "function" : "ink";
  const dirWord = vert ? (value > 0 ? "위로" : "아래로") : value > 0 ? "오른쪽으로" : "왼쪽으로";

  return (
    <WidgetFrame
      hint={vert ? "점을 위아래로 끌거나, 점을 고른 뒤 ↑/↓ 키로 옮겨 보세요" : "점을 끌거나, 점을 고른 뒤 ←/→ 키로 옮겨 보세요"}
      readout={
        <>
          <Readout label="말로">{sc.word(value)}</Readout>
          <Readout label="수로" tone={tone} emphasis>
            <Tex>{`${value > 0 ? "+" : ""}${value * sc.scale}`}</Tex>
            {sc.unit && ` ${sc.unit}`}
          </Readout>
          <Readout label="0에서">{value === 0 ? "기준 그 자리" : `${dirWord} ${Math.abs(value)}칸`}</Readout>
          <Readout label="부호" tone={tone}>
            {value > 0 ? "+ (양수)" : value < 0 ? "− (음수)" : "없음 (양수도 음수도 아님)"}
          </Readout>
          {p.target != null && value === p.target && (
            <Readout tone="good" emphasis>
              깃발에 닿았어요!
            </Readout>
          )}
        </>
      }
      controls={
        (sceneList.length > 1 && !isLocked(p.lock, "scene")) || !isLocked(p.lock, "rotate") ? (
          <div className="flex w-full flex-wrap items-center gap-2">
            {sceneList.length > 1 && !isLocked(p.lock, "scene") && (
              <Segmented label="장면" value={scene} onChange={(v) => setScene(v as Scene)} options={sceneList.map((s) => ({ value: s, label: SCENES[s].name }))} />
            )}
            {!isLocked(p.lock, "rotate") && (
              <KitButton onClick={() => setOrientation(vert ? "horizontal" : "vertical")} aria-label={vert ? "눈금을 옆으로 눕혀 수직선으로 보기" : "수직선을 세로로 세우기"}>
                {vert ? "↷ 옆으로 눕히기" : "↶ 세로로 세우기"}
              </KitButton>
            )}
          </div>
        ) : undefined
      }
    >
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        className="mx-auto block h-auto w-full"
        style={{ maxWidth: vert ? 380 : 620 }}
        role="img"
        aria-label={`${sc.name} 눈금. 0을 기준으로 ${vert ? "위는" : "오른쪽은"} ${sc.up}, ${vert ? "아래는" : "왼쪽은"} ${sc.down}. 지금 ${sc.word(value)}, 수로 ${signed(value)}`}
      >
        {/* 두 영역: + 쪽 주황, − 쪽 파랑 */}
        {vert ? (
          <>
            <rect x={20} y={A.y0! - 14} width={W - 40} height={zy - A.y0! + 14} rx={12} className="fill-strand-number-soft" />
            <rect x={20} y={zy} width={W - 40} height={A.y1! - zy + 14} rx={12} className="fill-strand-function-soft" />
            <text x={W - 30} y={A.y0! + 6} textAnchor="end" fontSize={fs(14)} fontWeight={700} className="fill-strand-number">
              {sc.up} (+)
            </text>
            <text x={W - 30} y={A.y1! + 2} textAnchor="end" fontSize={fs(14)} fontWeight={700} className="fill-strand-function">
              {sc.down} (−)
            </text>
            <path d={`M28 ${zy}H${W - 28}`} className="stroke-ink" strokeWidth={1.5} strokeDasharray="6 4" />
            <text x={W - 30} y={zy - 6} textAnchor="end" fontSize={fs(12)} className="fill-ink-soft">
              기준 0
            </text>
          </>
        ) : (
          <>
            <rect x={14} y={14} width={zx - 14} height={H - 28} rx={12} className="fill-strand-function-soft" />
            <rect x={zx} y={14} width={W - 14 - zx} height={H - 28} rx={12} className="fill-strand-number-soft" />
            <text x={26} y={34} fontSize={fs(13)} fontWeight={700} className="fill-strand-function">
              ← {sc.down} (−)
            </text>
            <text x={W - 26} y={34} textAnchor="end" fontSize={fs(13)} fontWeight={700} className="fill-strand-number">
              {sc.up} (+) →
            </text>
          </>
        )}

        {/* 축 */}
        {vert ? (
          <path d={`M${A.x} ${A.y1! + 12}V${A.y0! - 12}M${A.x! - 6} ${A.y0! - 4}L${A.x} ${A.y0! - 14}L${A.x! + 6} ${A.y0! - 4}`} className="stroke-ink-soft fill-none" strokeWidth={1.6} />
        ) : (
          <path
            d={`M${A.x0! - 14} ${A.y}H${A.x1! + 14}M${A.x1! + 4} ${A.y! - 6}L${A.x1! + 14} ${A.y}L${A.x1! + 4} ${A.y! + 6}M${A.x0! - 4} ${A.y! - 6}L${A.x0! - 14} ${A.y}L${A.x0! - 4} ${A.y! + 6}`}
            className="stroke-ink-soft fill-none"
            strokeWidth={1.6}
          />
        )}

        {/* 0에서 점까지의 막대: 방향과 칸 수 */}
        {value !== 0 &&
          (vert ? (
            <path d={`M${zx} ${zy}V${py}`} className={value > 0 ? "stroke-strand-number" : "stroke-strand-function"} strokeWidth={10} strokeLinecap="round" opacity={0.55} />
          ) : (
            <path d={`M${zx} ${zy}H${px}`} className={value > 0 ? "stroke-strand-number" : "stroke-strand-function"} strokeWidth={10} strokeLinecap="round" opacity={0.55} />
          ))}

        {/* 눈금 */}
        {ticks.map((v) => {
          const [x, y] = pos(v);
          const zero = v === 0;
          const cls = v > 0 ? "fill-strand-number" : v < 0 ? "fill-strand-function" : "fill-ink";
          const showLabel = zero || v % labelEvery === 0;
          return (
            <g key={v} aria-hidden="true">
              {vert ? (
                <path d={`M${x - (zero ? 10 : 7)} ${y}H${x + (zero ? 10 : 7)}`} className={zero ? "stroke-ink" : "stroke-ink-soft"} strokeWidth={zero ? 2 : 1.2} />
              ) : (
                <path d={`M${x} ${y - (zero ? 10 : 7)}V${y + (zero ? 10 : 7)}`} className={zero ? "stroke-ink" : "stroke-ink-soft"} strokeWidth={zero ? 2 : 1.2} />
              )}
              {scene === "line" && !zero && <circle cx={x} cy={y} r={3.2} className={cls} />}
              {showLabel &&
                (vert ? (
                  <text x={x - 16} y={y + 4.5} textAnchor="end" fontSize={fs(13)} fontWeight={zero ? 700 : 600} className={cls} style={{ fontVariantNumeric: "tabular-nums" }}>
                    {signed(v * sc.scale)}
                  </text>
                ) : (
                  <text x={x} y={y + 26} textAnchor="middle" fontSize={fs(sc.scale > 1 ? 10 : 13)} fontWeight={zero ? 700 : 600} className={cls} style={{ fontVariantNumeric: "tabular-nums" }}>
                    {signed(v * sc.scale)}
                  </text>
                ))}
            </g>
          );
        })}
        {sc.unit && (
          <text x={vert ? A.x! - 16 : A.x1! + 10} y={vert ? Math.max(A.y0! - 18, fs(12)) : A.y! + 44} textAnchor="end" fontSize={fs(12)} className="fill-ink-faint">
            단위: {sc.unit}
          </text>
        )}

        {/* 깃발 */}
        {p.target != null &&
          (() => {
            const [fx, fy] = pos(clamp(p.target, min, max));
            return vert ? (
              <g aria-hidden="true">
                <path d={`M${fx} ${fy}H${fx + 34}`} className="stroke-good" strokeWidth={2} />
                <path d={`M${fx + 34} ${fy}l0 -12l14 6z`} className="fill-good" />
              </g>
            ) : (
              <g aria-hidden="true">
                <path d={`M${fx} ${fy}V${fy - 30}`} className="stroke-good" strokeWidth={2} />
                <path d={`M${fx} ${fy - 30}l12 5l-12 5z`} className="fill-good" />
              </g>
            );
          })()}

        {/* 움직이는 점 */}
        <g
          role="slider"
          tabIndex={canMove ? 0 : -1}
          aria-label="점"
          aria-orientation={vert ? "vertical" : "horizontal"}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={value}
          aria-valuetext={`${sc.word(value)}, ${signed(value)}`}
          aria-disabled={!canMove}
          className={`${canMove ? "mw-draggable cursor-grab" : ""} outline-none focus-visible:[&>circle:last-child]:stroke-brand`}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onKeyDown={onKey}
        >
          <circle cx={px} cy={py} r={24} fill="transparent" />
          <circle
            cx={px}
            cy={py}
            r={10}
            className={`${value > 0 ? "fill-strand-number" : value < 0 ? "fill-strand-function" : "fill-ink"} stroke-surface`}
            strokeWidth={3}
          />
          <text
            x={vert ? px + 18 : px}
            y={vert ? py + 5 : py - 16}
            textAnchor={vert ? "start" : "middle"}
            fontSize={fs(15)}
            fontWeight={700}
            className={`${value > 0 ? "fill-strand-number" : value < 0 ? "fill-strand-function" : "fill-ink"} stroke-surface`}
            strokeWidth={3}
            paintOrder="stroke"
          >
            {signed(value * sc.scale)}
          </text>
        </g>
      </svg>
    </WidgetFrame>
  );
}
