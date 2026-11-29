"use client";
/**
 * 부채꼴 탐구(중1): 중심각을 끌면 호의 길이와 넓이가 중심각에 정비례해 바뀌는 것을 본다.
 * 값은 π를 남긴 꼴(예: 4/3 π)로 보여 준다.
 *
 * params
 * - r: 반지름(정수, 기본 4), rMin/rMax(기본 1/6)
 * - angle: 중심각(도, 기본 60), angleStep(기본 5)
 * - show: 보일 값 ["arc","area","ratio","copies","halfRL","memory","chord"] (기본 ["arc","area","ratio"])
 *   chord = 현 AB와 활꼴, 현의 길이(어림값)
 *   fan = 부채꼴을 가느다란 삼각형 여러 개로 나눠 보기(조각 수 조절, 넓이 비교)
 * - labels: 그림 안에 "부채꼴", "호 AB", "현 AB", "활꼴", "중심각" 이름을 쓴다(기본 false)
 * - pieces: fan의 처음 조각 수(2~24, 기본 4)
 * - lock: true 또는 ["r","angle"]
 *
 * onState: { r, angle, arcPi, areaPi, fraction, chord }  (호의 길이 = arcPi·π, 넓이 = areaPi·π, fraction = angle/360, chord = 현의 길이)
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  Arc,
  Circle,
  DragPoint,
  KitButton,
  Label,
  Point,
  Polygon,
  Readout,
  Segment,
  Slider,
  Stage,
  Stepper,
  Tex,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtNum,
  isLocked,
  texFrac,
  useReportState,
  withDefaults,
  type Constraint,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "부채꼴 탐구",
  description: "중심각을 끌어 부채꼴의 호의 길이와 넓이가 중심각에 정비례하는지 확인해요.",
  strand: "geometry",
  lab: true,
};

type Show = "arc" | "area" | "ratio" | "copies" | "halfRL" | "memory" | "chord" | "fan";
type Params = {
  r?: number;
  rMin?: number;
  rMax?: number;
  angle?: number;
  angleStep?: number;
  show?: Show[];
  labels?: boolean;
  pieces?: number;
  lock?: boolean | string[];
};

export interface SectorArcState {
  r: number;
  angle: number;
  /** 호의 길이 = arcPi × π */
  arcPi: number;
  /** 넓이 = areaPi × π */
  areaPi: number;
  /** 중심각 ÷ 360 */
  fraction: number;
  /** 현 AB의 길이(소수) */
  chord: number;
}

/** 계수 × π 를 KaTeX로: 1 → π, 4/3 → \frac{4}{3}\pi */
export function texPi(coef: number): string {
  const c = cleanFloat(coef);
  if (c === 0) return "0";
  if (c === 1) return "\\pi";
  return `${texFrac(c, { maxDen: 360 })}\\pi`;
}

const DEG = Math.PI / 180;

export default function SectorArcExplorer({ params, onState }: WidgetProps<Params, SectorArcState>) {
  const p = withDefaults(params, {
    r: 4,
    rMin: 1,
    rMax: 6,
    angle: 60,
    angleStep: 5,
    show: ["arc", "area", "ratio"] as string[],
    labels: false,
    pieces: 4,
    lock: false as boolean | string[],
  });
  const step = clamp(Math.round(p.angleStep), 1, 90);
  const rMin = clamp(Math.round(p.rMin), 1, 20);
  const rMax = Math.max(rMin, Math.round(p.rMax));
  const show = new Set(p.show as Show[]);
  const [r, setR] = useState(clamp(Math.round(p.r), rMin, rMax));
  const [angle, setAngle] = useState(clamp(Math.round(p.angle / step) * step, step, 360));
  const [memo, setMemo] = useState<{ r: number; angle: number } | null>(null);
  const [pieces, setPieces] = useState(clamp(Math.round(p.pieces), 2, 24));

  const fraction = angle / 360;
  const arcPi = cleanFloat((2 * r * angle) / 360);
  const areaPi = cleanFloat((r * r * angle) / 360);
  const chord = cleanFloat(2 * r * Math.sin((angle / 2) * DEG));
  useReportState(onState, { r, angle, arcPi, areaPi, fraction, chord });

  const lockR = isLocked(p.lock, "r");
  const lockA = isLocked(p.lock, "angle");

  // 그림 크기: 반지름 최댓값에 맞춘 고정 눈금(반지름을 바꾸면 실제로 커지고 작아진다)
  const M = rMax + 1.2;
  const B: Vec2 = [r * Math.cos(angle * DEG), r * Math.sin(angle * DEG)];
  const A: Vec2 = [r, 0];

  // 각을 step 단위로 맞추고, 0°/360° 경계에서 튀지 않게 이전 각에 가까운 쪽을 고른다
  const toAngle = (pt: Vec2) => {
    let d = Math.atan2(pt[1], pt[0]) / DEG;
    if (d < 0) d += 360;
    d = Math.round(d / step) * step;
    const cands = [d, d + 360, d - 360];
    let best = cands[0];
    for (const c of cands) if (Math.abs(c - angle) < Math.abs(best - angle)) best = c;
    return clamp(best, step, 360);
  };
  const constrain: Constraint = Object.assign(
    (pt: Vec2): Vec2 => {
      const a = Math.atan2(pt[1], pt[0]);
      const d = Math.round(a / DEG / step) * step * DEG;
      return [r * Math.cos(d), r * Math.sin(d)];
    },
    {
      along: (pt: Vec2, dir: 1 | -1): Vec2 => {
        const na = clamp(angle + dir * step, step, 360) * DEG;
        return [r * Math.cos(na), r * Math.sin(na)];
      },
    },
  );

  const copies = 360 % angle === 0 ? 360 / angle : null;
  const memoRatio =
    memo && show.has("memory")
      ? {
          angle: angle / memo.angle,
          arc: (r * angle) / (memo.r * memo.angle),
          area: (r * r * angle) / (memo.r * memo.r * memo.angle),
        }
      : null;
  const fmtRatio = (v: number) => {
    const c = cleanFloat(v);
    return texFrac(c, { maxDen: 72 }).includes("frac") || Number.isInteger(c) ? texFrac(c, { maxDen: 72 }) : c.toFixed(2);
  };

  return (
    <WidgetFrame
      hint={lockA ? undefined : "점 B를 원을 따라 끌어 중심각을 바꿔 보세요"}
      readout={
        <>
          <Readout label="중심각" tone="geometry">
            {angle}°
          </Readout>
          {show.has("arc") && (
            <Readout label="호의 길이" tone="function">
              <Tex>{texPi(arcPi)}</Tex>
            </Readout>
          )}
          {show.has("area") && (
            <Readout label="넓이" tone="number">
              <Tex>{texPi(areaPi)}</Tex>
            </Readout>
          )}
          {show.has("chord") && (
            <Readout label="현 AB의 길이" tone="data">
              약 {fmtNum(chord, { digits: 2 })}
            </Readout>
          )}
          {show.has("fan") && (
            <Readout label={`삼각형 ${pieces}개의 넓이 합`} tone="gold">
              약 {fmtNum(pieces * 0.5 * r * r * Math.sin((angle * DEG) / pieces), { digits: 2 })}
            </Readout>
          )}
          {show.has("fan") && (
            <Readout label="부채꼴의 넓이" tone="number">
              약 {fmtNum(areaPi * Math.PI, { digits: 2 })}
            </Readout>
          )}
          {show.has("halfRL") && (
            <Readout label="½ × 반지름 × 호">
              <Tex>{`\\tfrac{1}{2}\\times ${r}\\times ${texPi(arcPi)} = ${texPi(areaPi)}`}</Tex>
            </Readout>
          )}
        </>
      }
      controls={
        <>
          {!lockR && <Slider label="반지름" value={r} onChange={setR} min={rMin} max={rMax} step={1} unit="cm" tone="geometry" />}
          {!lockA && <Slider label="중심각" value={angle} onChange={setAngle} min={step} max={360} step={step} unit="°" tone="geometry" />}
          {show.has("fan") && <Stepper label="삼각형 조각 수" value={pieces} onChange={setPieces} min={2} max={24} tone="gold" />}
          {show.has("memory") && (
            <KitButton onClick={() => setMemo({ r, angle })} tone="geometry">
              {memo ? "다시 기억하기" : "지금 부채꼴 기억하기"}
            </KitButton>
          )}
        </>
      }
      footer={
        (show.has("ratio") || memoRatio) && (
          <div className="grid gap-2">
            {show.has("ratio") && (
              <div className="grid gap-1.5" aria-label="원 전체와 비교한 비율">
                <RatioBar label="중심각 ÷ 360°" value={fraction} cls="bg-strand-geometry" />
                {show.has("arc") && <RatioBar label="호 ÷ 원의 둘레" value={fraction} cls="bg-strand-function" />}
                {show.has("area") && <RatioBar label="넓이 ÷ 원의 넓이" value={fraction} cls="bg-strand-number" />}
                <p className="text-xs text-ink-faint">
                  셋 다 <Tex>{texFrac(fraction, { maxDen: 360 })}</Tex>
                  {copies && copies > 1 ? ` · 이 부채꼴 ${copies}개면 원 한 바퀴` : ""}
                </p>
              </div>
            )}
            {memoRatio && memo && (
              <p className="text-sm">
                기억한 부채꼴(반지름 {memo.r}, 중심각 {memo.angle}°)과 비교하면 중심각 <b><Tex>{`\\times ${fmtRatio(memoRatio.angle)}`}</Tex></b>, 호{" "}
                <b className="text-strand-function"><Tex>{`\\times ${fmtRatio(memoRatio.arc)}`}</Tex></b>, 넓이{" "}
                <b className="text-strand-number"><Tex>{`\\times ${fmtRatio(memoRatio.area)}`}</Tex></b>
              </p>
            )}
          </div>
        )
      }
    >
      <Stage xMin={-M} xMax={M} yMin={-M} yMax={M} maxHeight={360} label={`반지름 ${r}, 중심각 ${angle}도인 부채꼴`}>
        <Circle center={[0, 0]} r={r} tone="faint" weight={1.5} />
        {show.has("copies") &&
          copies &&
          copies > 1 &&
          copies <= 72 &&
          Array.from({ length: copies }, (_, i) => {
            const a = (i * angle) * DEG;
            return <Segment key={i} from={[0, 0]} to={[r * Math.cos(a), r * Math.sin(a)]} tone="faint" weight={1} dashed />;
          })}
        {memo && show.has("memory") && (
          <Arc center={[0, 0]} r={memo.r} from={0} to={memo.angle * DEG} sector tone="faint" dashed weight={1.5} fillOpacity={0.06} />
        )}
        <Arc center={[0, 0]} r={r} from={0} to={angle * DEG} sector tone="geometry" fillTone="number" fillOpacity={0.22} weight={1.5} />
        {show.has("fan") &&
          Array.from({ length: pieces }, (_, i) => {
            const a0 = (angle * DEG * i) / pieces, a1 = (angle * DEG * (i + 1)) / pieces;
            return (
              <Polygon
                key={`fan${i}`}
                points={[[0, 0], [r * Math.cos(a0), r * Math.sin(a0)], [r * Math.cos(a1), r * Math.sin(a1)]]}
                tone="gold"
                fillTone="number"
                fillOpacity={i % 2 ? 0.18 : 0.42}
                weight={1.25}
              />
            );
          })}
        <Arc center={[0, 0]} r={r} from={0} to={angle * DEG} tone="function" weight={4.5} />
        {show.has("chord") && angle < 360 && (
          <>
            <Polygon
              points={Array.from({ length: 41 }, (_, i) => [r * Math.cos((angle * DEG * i) / 40), r * Math.sin((angle * DEG * i) / 40)] as Vec2)}
              tone="data"
              fillOpacity={0.22}
              weight={0}
            />
            <Segment from={A} to={B} tone="data" weight={2.5} />
          </>
        )}
        <Arc center={[0, 0]} r={Math.min(0.9, r * 0.35)} from={0} to={angle * DEG} tone="geometry" weight={1.5} />
        <Segment from={[0, 0]} to={A} tone="ink" weight={2} />
        <Segment from={[0, 0]} to={B} tone="ink" weight={2} />
        <Label
          x={Math.min(0.9, r * 0.35) * 1.5 * Math.cos((angle / 2) * DEG)}
          y={Math.min(0.9, r * 0.35) * 1.5 * Math.sin((angle / 2) * DEG)}
          place="c"
          tone="geometry"
          size={13}
          weight="bold"
        >
          {`${angle}°`}
        </Label>
        <Label x={r / 2} y={0} place="s" size={12} tone="soft">
          {`${r}`}
        </Label>
        <Point x={0} y={0} tone="ink" />
        <Label x={0} y={0} place="sw" weight="bold">
          O
        </Label>
        <Point x={A[0]} y={A[1]} tone="ink" />
        <Label x={A[0]} y={A[1]} place="se" weight="bold">
          A
        </Label>
        {lockA ? (
          <Point x={B[0]} y={B[1]} tone="brand" />
        ) : (
          <DragPoint
            x={B[0]}
            y={B[1]}
            onChange={(pt) => setAngle(toAngle(pt))}
            label="점 B (중심각)"
            constrain={constrain}
            keyStep={step}
            valueText={() => `중심각 ${angle}도`}
            aria={{ now: angle, min: step, max: 360 }}
            tone="brand"
          />
        )}
        <Label x={B[0]} y={B[1]} place={B[1] >= -0.01 ? "ne" : "se"} gap={14} weight="bold" tone="brand">
          B
        </Label>
        {p.labels && <NameLabels r={r} angle={angle} chord={show.has("chord")} />}
      </Stage>
    </WidgetFrame>
  );
}

function RatioBar({ label, value, cls }: { label: string; value: number; cls: string }) {
  return (
    <div className="grid grid-cols-[7.5rem_minmax(0,1fr)] items-center gap-2 text-xs">
      <span className="text-ink-soft">{label}</span>
      <span className="relative h-3 overflow-hidden rounded-full bg-sunken">
        <span className={`absolute inset-y-0 left-0 rounded-full ${cls}`} style={{ width: `${value * 100}%`, transition: "width .15s" }} />
      </span>
    </div>
  );
}

/** 그림 안 이름표: 색은 그림과 같은 토큰 */
function NameLabels({ r, angle, chord }: { r: number; angle: number; chord: boolean }) {
  const mid = (angle / 2) * DEG;
  const at = (k: number): [number, number] => [k * Math.cos(mid), k * Math.sin(mid)];
  const [ax, ay] = at(r + 0.75);
  // 현이 있으면 "부채꼴"은 B 쪽으로 비켜 쓴다(각 표시·현 이름과 겹치지 않게)
  const sa = (chord ? angle * 0.75 : angle / 2) * DEG;
  const sr = chord ? r * 0.48 : r * 0.55;
  const [sx, sy] = [sr * Math.cos(sa), sr * Math.sin(sa)];
  const [gx, gy] = at((r + r * Math.cos(mid)) / 2);
  // 중심각이 180°를 넘으면 활꼴이 중심 O를 품어 이름표 자리가 O와 겹치므로 쓰지 않는다
  const showSeg = chord && angle >= 70 && angle <= 180;
  // 현 이름표: 180° 이하는 A 가까이(지름일 때는 반지름 숫자와 겹치지 않게 위로),
  // 180°를 넘으면 현의 가운데에서 O 반대쪽(현과 회색 호 사이 빈 곳)으로 비켜 쓴다
  const cm: [number, number] = [(r + r * Math.cos(angle * DEG)) / 2, (r * Math.sin(angle * DEG)) / 2];
  const cmL = Math.hypot(cm[0], cm[1]) || 1;
  const chordAt: [number, number] =
    angle > 180 ? [cm[0] + (cm[0] / cmL) * 0.6, cm[1] + (cm[1] / cmL) * 0.6] : [r * 0.78 + r * 0.22 * Math.cos(angle * DEG), r * 0.22 * Math.sin(angle * DEG)];
  const chordPlace = angle > 180 ? "c" : angle === 180 ? "n" : "sw";
  return (
    <>
      <Label x={ax} y={ay} place="c" tone="function" weight="bold" size={13}>
        {angle < 360 ? "호 AB" : "원 전체"}
      </Label>
      {angle >= 30 && (
        <Label x={sx} y={sy} place="c" tone="number" weight="bold" size={13}>
          부채꼴
        </Label>
      )}
      {showSeg && (
        <Label x={gx} y={gy} place="c" tone="data" weight="bold" size={12}>
          활꼴
        </Label>
      )}
      {chord && angle < 360 && angle >= 40 && (
        <Label x={chordAt[0]} y={chordAt[1]} place={chordPlace} tone="data" size={12} weight="bold">
          현 AB
        </Label>
      )}
    </>
  );
}
