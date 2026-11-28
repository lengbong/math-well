"use client";
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  AngleMark,
  DragPoint,
  Label,
  Polygon,
  Readout,
  Segment,
  Segmented,
  Slider,
  Stage,
  Tex,
  WidgetFrame,
  angleDeg,
  clamp,
  fmtNum,
  isLocked,
  useReportState,
  withDefaults,
  type Constraint,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "정삼각형과 정사각형 자르기",
  description: "정삼각형을 꼭짓점에서 밑변으로, 정사각형을 꼭짓점에서 맞은편 변으로 잘라 봐요. 30°, 45°, 60°가 있는 직각삼각형이 나오는 자리에서 세 변의 길이와 삼각비를 구해요.",
  strand: "geometry",
  lab: true,
};

/**
 * params
 * - mode: "equilateral"(기본. 정삼각형 ABC의 밑변 BC 위 점 D를 끌어 A에서 D로 자르기)
 *         | "square"(정사각형 ABCD의 윗변 AD 위 점 P를 끌어 B에서 P로 자르기)
 * - s: 한 변의 길이. equilateral은 2, 4, 6 중 하나(기본 2), square는 1~5의 자연수(기본 2)
 * - t: 처음 자리. equilateral은 BD, square는 AP의 길이(0.25 간격). 기본 equilateral s/4, square s/2
 * - adjust: 한 변의 길이를 슬라이더로 바꿀 수 있게. 기본 false
 * - focus: equilateral에서 삼각비를 볼 각 30 | 60. 기본 30
 * - lock: true | ["focus"]
 *
 * onState: { mode, s, t, special, focus }
 *   special = 30°·60°·90°(equilateral에서 D가 BC의 중점) 또는 45°·45°·90°(square에서 P = D)인 직각삼각형이 만들어졌는지
 */
type Mode = "equilateral" | "square";
type Params = { mode?: Mode; s?: number; t?: number; adjust?: boolean; focus?: number; lock?: boolean | string[] };
export type TrigSpecialTrianglesState = { mode: Mode; s: number; t: number; special: boolean; focus: number };

const SQ3 = Math.sqrt(3);
const q4 = (v: number) => Math.round(v * 4) / 4;
/** k√r 꼴의 TeX (k = 1이면 √r만) */
const surd = (k: number, r: number) => (k === 1 ? `\\sqrt{${r}}` : `${k}\\sqrt{${r}}`);

export default function TrigSpecialTriangles({ params, onState }: WidgetProps<Params, TrigSpecialTrianglesState>) {
  const p = withDefaults(params, {
    mode: "equilateral" as string,
    s: undefined as number | undefined,
    t: undefined as number | undefined,
    adjust: false,
    focus: 30,
    lock: false as boolean | string[],
  });
  const mode: Mode = p.mode === "square" ? "square" : "equilateral";
  const fixS = (v: number) => (mode === "equilateral" ? clamp(Math.round(v / 2) * 2, 2, 6) : clamp(Math.round(v), 1, 5));
  const [s, setS] = useState(fixS(p.s ?? 2));
  const [t, setT] = useState(() => {
    const s0 = fixS(p.s ?? 2);
    const t0 = q4(p.t ?? (mode === "equilateral" ? s0 / 4 : s0 / 2));
    return mode === "equilateral" ? clamp(t0, 0.25, s0 - 0.25) : clamp(t0, 0.25, s0);
  });
  const [focus, setFocus] = useState(p.focus === 60 ? 60 : 30);

  const special = mode === "equilateral" ? Math.abs(t - s / 2) < 1e-9 : Math.abs(t - s) < 1e-9;
  useReportState(onState, { mode, s, t, special, focus: mode === "equilateral" ? focus : 45 });

  const onS = (v: number) => {
    const ratio = t / s;
    setS(v);
    setT(mode === "equilateral" ? clamp(q4(ratio * v), 0.25, v - 0.25) : clamp(q4(ratio * v), 0.25, v));
  };

  // 길이를 바꿀 수 있으면 가장 큰 도형에 맞춘 무대(크기 비교), 아니면 지금 도형에 맞춘 무대
  const ext = p.adjust ? (mode === "equilateral" ? 6 : 5) : Math.max(s, 2);
  const n = (x: number) => fmtNum(x, { digits: 2 });

  /* ───── 정삼각형 ───── */
  if (mode === "equilateral") {
    const B: Vec2 = [0, 0], C: Vec2 = [s, 0], A: Vec2 = [s / 2, (s * SQ3) / 2];
    const D: Vec2 = [t, 0];
    const angBAD = angleDeg(A, B, D);
    const angADB = angleDeg(D, A, B);
    const h = s / 2; // BD (특수한 자리에서)
    const along: Constraint = Object.assign((q: Vec2): Vec2 => [clamp(q4(q[0]), 0.25, s - 0.25), 0], {
      along: (q: Vec2, dir: 1 | -1, step: number): Vec2 => [clamp(q4(q[0]) + dir * 0.25 * Math.max(1, Math.round(step)), 0.25, s - 0.25), 0],
    });
    const AD = surd(h, 3);
    const rows =
      focus === 30
        ? [
            { k: "sin", tex: `\\sin 30^\\circ = \\dfrac{\\overline{BD}}{\\overline{AB}} = \\dfrac{${h}}{${s}} = \\dfrac{1}{2}` },
            { k: "cos", tex: `\\cos 30^\\circ = \\dfrac{\\overline{AD}}{\\overline{AB}} = \\dfrac{${AD}}{${s}} = \\dfrac{\\sqrt{3}}{2}` },
            { k: "tan", tex: `\\tan 30^\\circ = \\dfrac{\\overline{BD}}{\\overline{AD}} = \\dfrac{${h}}{${AD}} = \\dfrac{\\sqrt{3}}{3}` },
          ]
        : [
            { k: "sin", tex: `\\sin 60^\\circ = \\dfrac{\\overline{AD}}{\\overline{AB}} = \\dfrac{${AD}}{${s}} = \\dfrac{\\sqrt{3}}{2}` },
            { k: "cos", tex: `\\cos 60^\\circ = \\dfrac{\\overline{BD}}{\\overline{AB}} = \\dfrac{${h}}{${s}} = \\dfrac{1}{2}` },
            { k: "tan", tex: `\\tan 60^\\circ = \\dfrac{\\overline{AD}}{\\overline{BD}} = \\dfrac{${AD}}{${h}} = \\sqrt{3}` },
          ];
    return (
      <WidgetFrame
        hint="밑변 위의 점 D를 끌어 정삼각형을 잘라 보세요"
        readout={
          <>
            <Readout label="BD" tone="function">{n(t)}</Readout>
            <Readout label="DC" tone="soft">{n(s - t)}</Readout>
            <Readout label="∠BAD" tone={special ? "good" : "ink"} emphasis={special}>{`${fmtNum(angBAD, { digits: 1 })}°`}</Readout>
            <Readout label="∠ADB" tone={special ? "good" : "ink"} emphasis={special}>{`${fmtNum(angADB, { digits: 1 })}°`}</Readout>
            {special && (
              <Readout tone="good" emphasis>
                두 조각이 합동인 직각삼각형이에요
              </Readout>
            )}
          </>
        }
        controls={
          p.adjust || (special && !isLocked(p.lock, "focus")) ? (
            <div className="flex w-full flex-wrap items-center gap-x-6 gap-y-3">
              {p.adjust && <Slider label="한 변의 길이" value={s} onChange={onS} min={2} max={6} step={2} tone="geometry" />}
              {special && !isLocked(p.lock, "focus") && (
                <Segmented
                  label="삼각비를 볼 각"
                  value={focus}
                  onChange={setFocus}
                  options={[
                    { value: 30, label: "30° (∠BAD)" },
                    { value: 60, label: "60° (∠ABD)" },
                  ]}
                />
              )}
            </div>
          ) : undefined
        }
        footer={
          special ? (
            <div className="flex flex-col gap-2">
              <p>
                <Tex>{`\\overline{AD}^2 = ${s}^2 - ${h}^2 = ${s * s - h * h}`}</Tex>이므로 <Tex>{`\\overline{AD} = ${AD}`}</Tex>
              </p>
              <div className="flex flex-col gap-1.5">
                {rows.map((r) => (
                  <p key={r.k}>
                    <Tex>{r.tex}</Tex>
                  </p>
                ))}
              </div>
            </div>
          ) : (
            <p>정삼각형의 세 각은 모두 60°예요. 두 조각이 합동이 되는 자리를 찾아보세요.</p>
          )
        }
      >
        <Stage xMin={-0.9} xMax={ext + 0.9} yMin={-0.9} yMax={(ext * SQ3) / 2 + 0.7} grid={{ step: 1 }} maxHeight={340} label={`한 변의 길이가 ${s}인 정삼각형 ABC와 밑변 위의 점 D. BD ${n(t)}`}>
          <Polygon points={[A, B, C]} tone="ink" weight={2} fillOpacity={0.04} />
          <Polygon points={[A, B, D]} tone={special ? "good" : "function"} weight={0} fillOpacity={special ? 0.2 : 0.1} />
          <Segment from={A} to={D} tone={special ? "good" : "function"} weight={3} dashed={!special} />
          {special && <Segment from={B} to={D} tone="good" weight={3.5} />}
          <AngleMark vertex={A} a={B} b={D} radius={26} tone={special ? "good" : "function"} label={special ? "30°" : undefined} />
          <AngleMark vertex={B} a={C} b={A} radius={22} tone="geometry" label={special ? "60°" : undefined} />
          <AngleMark vertex={D} a={B} b={A} radius={16} tone={special ? "good" : "soft"} right={special ? true : false} />
          <Label x={A[0]} y={A[1]} place="n" weight="bold">A</Label>
          <Label x={B[0]} y={B[1]} place="sw" weight="bold">B</Label>
          <Label x={C[0]} y={C[1]} place="se" weight="bold">C</Label>
          <Label x={D[0]} y={0} place="s" gap={16} weight="bold">D</Label>
          {special && (
            <>
              <Label x={(A[0] + B[0]) / 2} y={(A[1] + B[1]) / 2} place="nw" tone="good" tex={`${s}`} />
              <Label x={t / 2} y={0} place="s" gap={6} tone="good" tex={`${h}`} />
              <Label x={t} y={A[1] / 2} place="e" tone="good" tex={AD} />
            </>
          )}
          <DragPoint x={D[0]} y={D[1]} label="점 D" constrain={along} keyStep={1} onChange={(q) => setT(q4(q[0]))} valueText={() => `BD ${n(t)}, 각 BAD ${Math.round(angBAD)}도`} />
        </Stage>
      </WidgetFrame>
    );
  }

  /* ───── 정사각형 ───── */
  const B: Vec2 = [0, 0], C: Vec2 = [s, 0], D: Vec2 = [s, s], A: Vec2 = [0, s];
  const P: Vec2 = [t, s];
  const angABP = angleDeg(B, A, P);
  const BP = Math.hypot(t, s);
  const along: Constraint = Object.assign((q: Vec2): Vec2 => [clamp(q4(q[0]), 0.25, s), s], {
    along: (q: Vec2, dir: 1 | -1, step: number): Vec2 => [clamp(q4(q[0]) + dir * 0.25 * Math.max(1, Math.round(step)), 0.25, s), s],
  });
  const BD = surd(s, 2);
  const rows = [
    { k: "sin", tex: `\\sin 45^\\circ = \\dfrac{\\overline{AD}}{\\overline{BD}} = \\dfrac{${s}}{${BD}} = \\dfrac{\\sqrt{2}}{2}` },
    { k: "cos", tex: `\\cos 45^\\circ = \\dfrac{\\overline{AB}}{\\overline{BD}} = \\dfrac{${s}}{${BD}} = \\dfrac{\\sqrt{2}}{2}` },
    { k: "tan", tex: `\\tan 45^\\circ = \\dfrac{\\overline{AD}}{\\overline{AB}} = \\dfrac{${s}}{${s}} = 1` },
  ];
  return (
    <WidgetFrame
      hint="윗변 위의 점 P를 끌어 정사각형을 잘라 보세요"
      readout={
        <>
          <Readout label="AB" tone="algebra">{n(s)}</Readout>
          <Readout label="AP" tone="function">{n(t)}</Readout>
          <Readout label="BP" tone={special ? "good" : "soft"}>{special ? <Tex>{BD}</Tex> : `약 ${n(BP)}`}</Readout>
          <Readout label="∠ABP" tone={special ? "good" : "ink"} emphasis={special}>{`${fmtNum(angABP, { digits: 1 })}°`}</Readout>
          {special && (
            <Readout tone="good" emphasis>
              대각선 BD로 잘랐어요 · 직각이등변삼각형
            </Readout>
          )}
        </>
      }
      controls={p.adjust ? <Slider label="한 변의 길이" value={s} onChange={onS} min={1} max={5} step={1} tone="geometry" /> : undefined}
      footer={
        special ? (
          <div className="flex flex-col gap-2">
            <p>
              <Tex>{`\\overline{BD}^2 = ${s}^2 + ${s}^2 = ${2 * s * s}`}</Tex>이므로 <Tex>{`\\overline{BD} = ${BD}`}</Tex>
            </p>
            <div className="flex flex-col gap-1.5">
              {rows.map((r) => (
                <p key={r.k}>
                  <Tex>{r.tex}</Tex>
                </p>
              ))}
            </div>
          </div>
        ) : (
          <p>정사각형의 네 각은 모두 90°예요. 잘린 직각삼각형 ABP의 두 변 AB, AP가 같아지는 자리를 찾아보세요.</p>
        )
      }
    >
      <Stage xMin={-0.9} xMax={ext + 0.9} yMin={-0.7} yMax={ext + 0.8} grid={{ step: 1 }} maxHeight={340} label={`한 변의 길이가 ${s}인 정사각형 ABCD와 윗변 위의 점 P. AP ${n(t)}`}>
        <Polygon points={[A, B, C, D]} tone="ink" weight={2} fillOpacity={0.04} />
        <Polygon points={[A, B, P]} tone={special ? "good" : "function"} weight={0} fillOpacity={special ? 0.2 : 0.1} />
        <Segment from={B} to={P} tone={special ? "good" : "function"} weight={3} dashed={!special} />
        <Segment from={A} to={P} tone={special ? "good" : "function"} weight={3.5} />
        <AngleMark vertex={A} a={B} b={P} radius={16} tone="ink" right />
        <AngleMark vertex={B} a={A} b={P} radius={30} tone={special ? "good" : "function"} label={special ? "45°" : undefined} />
        <Label x={A[0]} y={A[1]} place="nw" weight="bold">A</Label>
        <Label x={B[0]} y={B[1]} place="sw" weight="bold">B</Label>
        <Label x={C[0]} y={C[1]} place="se" weight="bold">C</Label>
        <Label x={D[0]} y={D[1]} place="ne" weight="bold">{special ? "D = P" : "D"}</Label>
        {!special && <Label x={P[0]} y={P[1]} place="n" gap={16} tone="function" weight="bold">P</Label>}
        {special && (
          <>
            <Label x={0} y={s / 2} place="w" tone="good" tex={`${s}`} />
            <Label x={s / 2} y={s} place="n" gap={10} tone="good" tex={`${s}`} />
            <Label x={s / 2} y={s / 2} place="se" tone="good" tex={BD} />
          </>
        )}
        <DragPoint x={P[0]} y={P[1]} label="점 P" constrain={along} keyStep={1} onChange={(q) => setT(q4(q[0]))} valueText={() => `AP ${n(t)}, 각 ABP ${Math.round(angABP)}도`} />
      </Stage>
    </WidgetFrame>
  );
}
