"use client";
import { useState, type ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  AngleMark,
  Circle,
  DragPoint,
  Label,
  Point,
  Polygon,
  Ray,
  Readout,
  Segment,
  Slider,
  Stage,
  Toggle,
  WidgetFrame,
  angleDeg,
  dist,
  fmtNum,
  isLocked,
  useReportState,
  useStage,
  withDefaults,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "직각삼각형이 하나로 정해질까?",
  description: "빗변과 한 예각(RHA), 또는 빗변과 다른 한 변(RHS)만 정해 주고 꼭짓점 A를 끌어 직각삼각형을 만들어 봐요.",
  strand: "geometry",
  lab: true,
};

type Mode = "RHA" | "RHS";

/**
 * 꼭짓점 B는 왼쪽 아래에 고정, 꼭짓점 C는 A에서 바닥선에 내린 수선의 발이라 ∠C는 늘 직각이다.
 * 꼭짓점 A를 끌어 주어진 조건을 모두 맞춘다.
 * params
 * - mode: "RHA"(빗변 c = AB와 예각 ∠B) | "RHS"(빗변 c = AB와 다른 한 변 a = BC). 기본 "RHA"
 * - c: 빗변의 길이(3~5.5). 기본 5.  a: 변 BC의 길이. 기본 3.  B: ∠B(도, 20~70). 기본 35
 * - adjust: 주어진 값을 슬라이더로 바꿀 수 있게. 기본 false
 * - loci: "A가 놓일 수 있는 자리 보기"를 처음부터 켤지. 기본 false
 * - mirror: "뒤집어 붙이기"(변 AC에 대해 뒤집은 삼각형)를 처음부터 켤지. 기본 false
 * - lock: true | ["loci", "mirror"] — 잠기면 그 토글이 사라진다
 *
 * onState: { mode, c, a, B, A, complete, solutions, found, mirror }
 *   solutions = 조건을 만족하는 A의 자리 수(바닥선 위쪽), found = 아이가 찾은 삼각형 수, complete = 지금 조건을 모두 만족하는지
 */
type Params = {
  mode?: Mode;
  c?: number;
  a?: number;
  B?: number;
  adjust?: boolean;
  loci?: boolean;
  mirror?: boolean;
  lock?: boolean | string[];
};

export type RightTriangleMatcherState = {
  mode: Mode;
  c: number;
  a: number;
  B: number;
  A: Vec2;
  complete: boolean;
  solutions: number;
  found: number;
  mirror: boolean;
};

const BX: Vec2 = [-3, 0];
const rad = (d: number) => (d * Math.PI) / 180;
const SNAP = 0.3;

function solve(mode: Mode, c: number, a: number, B: number): Vec2[] {
  if (mode === "RHA") return [[BX[0] + c * Math.cos(rad(B)), c * Math.sin(rad(B))]];
  if (c > a + 1e-9) return [[BX[0] + a, Math.sqrt(c * c - a * a)]];
  return [];
}

function Clip({ children }: { children: ReactNode }) {
  const s = useStage();
  return <g clipPath={`url(#${s.clipId})`}>{children}</g>;
}

export default function RightTriangleMatcher({ params, onState }: WidgetProps<Params, RightTriangleMatcherState>) {
  const p = withDefaults(params, {
    mode: "RHA" as string,
    c: 5,
    a: 3,
    B: 35,
    adjust: false,
    loci: false,
    mirror: false,
    lock: false as boolean | string[],
  });
  const mode: Mode = p.mode === "RHS" ? "RHS" : "RHA";
  const [v, setV] = useState({ c: p.c, a: p.a, B: p.B });
  const [A, setA] = useState<Vec2>([1.2, 1.4]);
  const [found, setFound] = useState(0);
  const [loci, setLoci] = useState(p.loci);
  const [mirror, setMirror] = useState(p.mirror);

  const sols = solve(mode, v.c, v.a, v.B);
  const complete = sols.some((s) => dist(s, A) < 1e-9);
  const C: Vec2 = [A[0], 0];
  useReportState(onState, { mode, ...v, A, complete, solutions: sols.length, found, mirror });

  const setVal = (k: keyof typeof v) => (x: number) => {
    setV((o) => ({ ...o, [k]: x }));
    setFound(0);
  };
  const onA = (q: Vec2) => {
    setA(q);
    if (sols.some((s) => dist(s, q) < 1e-9)) setFound(1);
  };

  const AB = dist(A, BX);
  const BC = A[0] - BX[0];
  const angB = angleDeg(BX, A, C);
  const okC = Math.abs(AB - v.c) < 1e-6;
  const okA = Math.abs(BC - v.a) < 1e-6;
  const okB = Math.abs(angB - v.B) < 1e-4;
  const len = (x: number) => `${fmtNum(x, { digits: 1 })}cm`;
  const given = mode === "RHA" ? `빗변 AB = ${fmtNum(v.c)}cm, 예각 ∠B = ${v.B}°` : `빗변 AB = ${fmtNum(v.c)}cm, 다른 한 변 BC = ${fmtNum(v.a)}cm`;
  const u: Vec2 = [Math.cos(rad(v.B)), Math.sin(rad(v.B))];
  const Bm: Vec2 = [2 * C[0] - BX[0], 0];
  const tri = complete ? "good" : "ink";

  return (
    <WidgetFrame
      hint="꼭짓점 A를 끌어 조건을 모두 맞춰 보세요"
      readout={
        <>
          <Readout label="∠C" tone="geometry">90° (늘 직각)</Readout>
          <Readout label={`빗변 AB 목표 ${len(v.c)}`} tone={okC ? "good" : "soft"} emphasis={okC}>
            {okC ? `✓ ${len(AB)}` : len(AB)}
          </Readout>
          {mode === "RHA" ? (
            <Readout label={`∠B 목표 ${v.B}°`} tone={okB ? "good" : "soft"} emphasis={okB}>
              {okB ? `✓ ${Math.round(angB)}°` : `${Math.round(angB)}°`}
            </Readout>
          ) : (
            <Readout label={`BC 목표 ${len(v.a)}`} tone={okA ? "good" : "soft"} emphasis={okA}>
              {okA ? `✓ ${len(BC)}` : len(BC)}
            </Readout>
          )}
          {loci && (
            <Readout tone={sols.length === 1 ? "good" : "bad"} emphasis>
              {sols.length === 1 ? "직각삼각형이 하나로 정해져요" : "이 조건으로는 직각삼각형이 만들어지지 않아요"}
            </Readout>
          )}
          {mirror && <Readout tone="algebra">△ABB′에서 AB = AB′</Readout>}
        </>
      }
      controls={
        <div className="flex w-full flex-col gap-3">
          <p className="text-sm text-ink-soft">주어진 것: 직각 ∠C, {given}</p>
          {p.adjust && (
            <div className="flex flex-wrap gap-x-6 gap-y-1">
              <Slider label="빗변 AB" value={v.c} onChange={setVal("c")} min={3} max={5.5} step={0.5} unit="cm" />
              {mode === "RHA" ? (
                <Slider label="∠B" value={v.B} onChange={setVal("B")} min={20} max={70} step={5} unit="°" />
              ) : (
                <Slider label="변 BC" value={v.a} onChange={setVal("a")} min={1} max={6} step={0.5} unit="cm" />
              )}
            </div>
          )}
          <div className="flex flex-wrap gap-x-6 gap-y-1">
            {!isLocked(p.lock, "loci") && <Toggle label="A가 놓일 수 있는 자리 보기" checked={loci} onChange={setLoci} tone="algebra" />}
            {!isLocked(p.lock, "mirror") && <Toggle label="변 AC에 대고 뒤집어 붙이기" checked={mirror} onChange={setMirror} tone="algebra" />}
          </div>
        </div>
      }
    >
      <Stage xMin={-4} xMax={5.5} yMin={-0.9} yMax={5.6} grid={{ step: 1 }} maxHeight={380} label={`직각삼각형 ABC. ${given}. 찾은 삼각형 ${found}개`}>
        <Segment from={[-3.9, 0]} to={[5.4, 0]} tone="faint" weight={1.5} />
        {loci && (
          <Clip>
            <Circle center={BX} r={v.c} tone="algebra" dashed weight={1.5} />
            {mode === "RHA" ? (
              <Ray from={BX} to={[BX[0] + u[0], u[1]]} tone="algebra" dashed weight={1.5} />
            ) : (
              <Segment from={[BX[0] + v.a, 0]} to={[BX[0] + v.a, 5.6]} tone="algebra" dashed weight={1.5} />
            )}
            {sols.map((s, i) => (
              <Point key={i} x={s[0]} y={s[1]} tone="algebra" hollow radius={7} />
            ))}
          </Clip>
        )}
        {mirror && Bm[0] <= 5.4 && (
          <>
            <Polygon points={[A, C, Bm]} tone="algebra" weight={2} dashed fillOpacity={0.08} />
            <Label x={Bm[0]} y={0} place="s" tone="algebra" weight="bold">B′</Label>
          </>
        )}
        <Polygon points={[A, BX, C]} tone={tri} weight={2.5} fillOpacity={complete ? 0.18 : 0.06} />
        <Segment from={A} to={BX} weight={3.5} tone={okC ? "good" : "geometry"} />
        <AngleMark vertex={C} a={A} b={BX} radius={20} tone="ink" right />
        <AngleMark vertex={BX} a={C} b={A} radius={26} tone={mode === "RHA" && okB ? "good" : "geometry"} right={false} />
        <Label x={BX[0]} y={0} place="sw" weight="bold">B</Label>
        <Label x={C[0]} y={0} place={mirror ? "s" : "se"} weight="bold">C</Label>
        <Label x={A[0]} y={A[1]} place="n" gap={14} weight="bold">A</Label>
        <DragPoint
          x={A[0]}
          y={A[1]}
          label="꼭짓점 A"
          snap={(q) => {
            const s = sols.find((x) => dist(x, q) < SNAP);
            return s ? [s[0], s[1]] : [Math.round(q[0] * 10) / 10, Math.round(q[1] * 10) / 10];
          }}
          constrain={(q) => [Math.max(BX[0] + 0.5, Math.min(5, q[0])), Math.max(0.3, q[1])]}
          keyStep={0.3}
          onChange={onA}
          valueText={() => `AB ${len(AB)}, BC ${len(BC)}, 각 B ${Math.round(angB)}도`}
        />
      </Stage>
    </WidgetFrame>
  );
}
