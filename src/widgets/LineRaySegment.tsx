"use client";
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  DragPoint,
  Label,
  Line,
  Point,
  Ray,
  Readout,
  Segment,
  Segmented,
  Stage,
  Tex,
  Toggle,
  WidgetFrame,
  fmtNum,
  isLocked,
  sameVec,
  useReportState,
  withDefaults,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "직선·반직선·선분",
  description: "두 점 A, B로 직선·반직선·선분을 그려 비교하고, 점 P가 그 위에 있는지, 두 점 사이의 거리와 중점을 알아봐요.",
  strand: "geometry",
  lab: true,
};

export type LineKind = "line" | "ray" | "segment";

/**
 * params
 * - A, B: 처음 위치 [x, y](정수 격자). 기본 [-2, 0], [2, 1]
 * - shape: 첫 도형 "line" | "ray" | "segment" (직선 AB, 반직선 AB, 선분 AB). 기본 "line"
 * - compare: 둘째 도형(직선 BA, 반직선 BA, 선분 BA)을 겹쳐 그려 비교. "line" | "ray" | "segment" 또는 생략
 * - showP: 끌 수 있는 점 P와 "위에 있나요?" 판정. 기본 false.  P: 처음 위치. 기본 [4, 2]
 * - measure: 선분 AB의 길이(1칸 = 1cm)와 중점 M 토글. 기본 false
 * - lock: true | ["A", "B", "P", "shape", "compare"]
 *
 * onState: { A, B, P, shape, compare, same, pOn: { line, rayAB, rayBA, segment }, length, midpoint }
 *   same: 두 도형이 같은 도형인지(compare가 없으면 null)
 */
type Params = {
  A?: Vec2;
  B?: Vec2;
  shape?: LineKind;
  compare?: LineKind;
  showP?: boolean;
  P?: Vec2;
  measure?: boolean;
  lock?: boolean | string[];
};

export type LineRaySegmentState = {
  A: Vec2;
  B: Vec2;
  P: Vec2 | null;
  shape: LineKind;
  compare: LineKind | null;
  same: boolean | null;
  pOn: { line: boolean; rayAB: boolean; rayBA: boolean; segment: boolean } | null;
  length: number;
  midpoint: Vec2;
};

const KO1: Record<LineKind, string> = { line: "직선 AB", ray: "반직선 AB", segment: "선분 AB" };
const KO2: Record<LineKind, string> = { line: "직선 BA", ray: "반직선 BA", segment: "선분 BA" };
const TEX1: Record<LineKind, string> = { line: "\\overleftrightarrow{AB}", ray: "\\overrightarrow{AB}", segment: "\\overline{AB}" };
const TEX2: Record<LineKind, string> = { line: "\\overleftrightarrow{BA}", ray: "\\overrightarrow{BA}", segment: "\\overline{BA}" };

const isKind = (v: unknown): v is LineKind => v === "line" || v === "ray" || v === "segment";

/** 점 P가 A, B로 정해지는 네 도형 위에 있는지 */
export function pointOn(A: Vec2, B: Vec2, P: Vec2) {
  const dx = B[0] - A[0], dy = B[1] - A[1];
  const cross = dx * (P[1] - A[1]) - dy * (P[0] - A[0]);
  const L = dx * dx + dy * dy || 1;
  const t = ((P[0] - A[0]) * dx + (P[1] - A[1]) * dy) / L;
  const on = Math.abs(cross) < 1e-9;
  return { line: on, rayAB: on && t >= -1e-9, rayBA: on && t <= 1 + 1e-9, segment: on && t >= -1e-9 && t <= 1 + 1e-9 };
}

function Shape({ kind, from, to, ...st }: { kind: LineKind; from: Vec2; to: Vec2; tone?: "geometry" | "brand" | "ink"; weight?: number; opacity?: number; dashed?: boolean }) {
  if (kind === "line") return <Line from={from} to={to} {...st} />;
  if (kind === "ray") return <Ray from={from} to={to} {...st} />;
  return <Segment from={from} to={to} {...st} />;
}

export default function LineRaySegment({ params, onState }: WidgetProps<Params, LineRaySegmentState>) {
  const p = withDefaults(params, {
    A: [-2, 0] as Vec2,
    B: [2, 1] as Vec2,
    shape: "line" as string,
    compare: undefined as LineKind | undefined,
    showP: false,
    P: [4, 2] as Vec2,
    measure: false,
    lock: false as boolean | string[],
  });
  const [A, setA] = useState<Vec2>(p.A);
  const [B, setB] = useState<Vec2>(sameVec(p.A, p.B) ? [p.A[0] + 2, p.A[1]] : p.B);
  const [P, setP] = useState<Vec2>(p.P);
  const [shape, setShape] = useState<LineKind>(isKind(p.shape) ? p.shape : "line");
  const [cmp, setCmp] = useState<LineKind | null>(isKind(p.compare) ? p.compare : null);
  const [showMid, setShowMid] = useState(false);

  const length = Math.hypot(B[0] - A[0], B[1] - A[1]);
  const M: Vec2 = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
  const pOn = p.showP ? pointOn(A, B, P) : null;
  const same = cmp ? cmp === shape : null;
  useReportState(onState, { A, B, P: p.showP ? P : null, shape, compare: cmp, same, pOn, length, midpoint: M });

  const onShape = (k: LineKind) => (k === "line" ? pOn?.line : k === "ray" ? pOn?.rayAB : pOn?.segment);
  const onShape2 = (k: LineKind) => (k === "line" ? pOn?.line : k === "ray" ? pOn?.rayBA : pOn?.segment);
  const intLen = Math.abs(length - Math.round(length)) < 1e-9;
  const lenText = intLen ? `${fmtNum(length)} cm` : `약 ${fmtNum(length, { digits: 1 })} cm`;

  const opts = (ko: Record<LineKind, string>) => (["line", "ray", "segment"] as LineKind[]).map((k) => ({ value: k, label: ko[k] }));

  return (
    <WidgetFrame
      hint="점을 끌어 보세요"
      readout={
        <>
          <Readout tone="geometry">
            <Tex>{TEX1[shape]}</Tex> <span className="ml-1 font-normal">{KO1[shape]}</span>
          </Readout>
          {cmp && (
            <Readout tone="brand">
              <Tex>{TEX2[cmp]}</Tex> <span className="ml-1 font-normal">{KO2[cmp]}</span>
            </Readout>
          )}
          {same !== null && (
            <Readout tone={same ? "good" : "bad"} emphasis>
              {same ? "두 도형은 같아요" : "두 도형은 달라요"}
            </Readout>
          )}
          {pOn && (
            <Readout tone={onShape(shape) ? "good" : "soft"} emphasis={!!onShape(shape)}>
              P는 {KO1[shape]} 위에 {onShape(shape) ? "있어요" : "있지 않아요"}
            </Readout>
          )}
          {pOn && cmp && (
            <Readout tone={onShape2(cmp) ? "good" : "soft"}>
              P는 {KO2[cmp]} 위에 {onShape2(cmp) ? "있어요" : "있지 않아요"}
            </Readout>
          )}
          {p.measure && (
            <Readout label="두 점 A, B 사이의 거리" tone="geometry">
              {lenText}
            </Readout>
          )}
          {p.measure && showMid && (
            <Readout label="AM = MB">{intLen ? `${fmtNum(length / 2)} cm` : "AB의 절반"}</Readout>
          )}
        </>
      }
      controls={
        <>
          {!isLocked(p.lock, "shape") && (
            <Segmented label="첫 도형" value={shape} onChange={setShape} options={opts(KO1)} tone="geometry" />
          )}
          {cmp && !isLocked(p.lock, "compare") && <Segmented label="둘째 도형" value={cmp} onChange={setCmp} options={opts(KO2)} />}
          {p.measure && <Toggle label="중점 M 보기" checked={showMid} onChange={setShowMid} tone="geometry" />}
        </>
      }
    >
      <Stage xMin={-5.5} xMax={5.5} yMin={-3} yMax={3} grid={{ step: 1 }} maxHeight={330} label={`점 A ${A.join(",")}, 점 B ${B.join(",")}, ${KO1[shape]}`}>
        <Shape kind={shape} from={A} to={B} tone="geometry" weight={cmp ? 9 : 3} opacity={cmp ? 0.35 : 1} />
        {cmp && <Shape kind={cmp} from={B} to={A} tone="brand" weight={2.5} />}
        {p.measure && showMid && (
          <>
            <Point x={M[0]} y={M[1]} tone="gold" radius={5} />
            <Label x={M[0]} y={M[1]} place="s" tone="gold" weight="bold">M</Label>
          </>
        )}
        <Label x={A[0]} y={A[1]} place="nw" weight="bold">A</Label>
        <Label x={B[0]} y={B[1]} place="ne" weight="bold">B</Label>
        <DragPoint
          x={A[0]}
          y={A[1]}
          snap={1}
          label="점 A"
          tone="ink"
          disabled={isLocked(p.lock, "A")}
          bubble
          onChange={(q) => !sameVec(q, B) && setA(q)}
        />
        <DragPoint
          x={B[0]}
          y={B[1]}
          snap={1}
          label="점 B"
          tone="ink"
          disabled={isLocked(p.lock, "B")}
          bubble
          onChange={(q) => !sameVec(q, A) && setB(q)}
        />
        {p.showP && (
          <>
            <Label x={P[0]} y={P[1]} place="se" tone="bad" weight="bold">P</Label>
            <DragPoint x={P[0]} y={P[1]} snap={1} label="점 P" tone="bad" disabled={isLocked(p.lock, "P")} bubble onChange={setP} />
          </>
        )}
      </Stage>
    </WidgetFrame>
  );
}
