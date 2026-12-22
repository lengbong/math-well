"use client";
import { useState, type ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  AngleMark,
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
  toFraction,
  useReportState,
  useStage,
  withDefaults,
  type Vec2,
  josa,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "닮은 삼각형 만들기",
  description: "정해진 조건(세 변의 비, 두 변의 비와 끼인각, 두 각)만 맞춰서 삼각형 DEF를 만들어 봐요. 나머지 변과 각은 어떻게 될까요?",
  strand: "geometry",
  lab: true,
};

export type SimCond = "SSS" | "SAS" | "AA" | "A";

/**
 * 왼쪽 △ABC는 고정. 오른쪽에서 변 EF가 고정되어 있고, 꼭짓점 D를 끌어 조건을 맞춘다.
 * params
 * - mode: "SSS"(세 쌍의 변의 비) | "SAS"(두 쌍의 변의 비와 끼인각 ∠E) | "AA"(두 각 ∠E, ∠F) | "A"(한 각 ∠E만). 기본 "AA"
 * - a, b, c: △ABC의 BC, CA, AB(1칸 = 1cm). 기본 4, 3.5, 2.5
 * - ef: EF의 길이. 기본 6(2~8)
 * - adjust: EF의 길이를 슬라이더로 바꿀 수 있게. 기본 false
 * - loci: "D가 놓일 수 있는 자리 보기"를 처음부터 켤지. 기본 false
 * - lock: true | ["loci"]
 *
 * onState: { mode, complete, similar, k, ef, D }
 *   complete = 지금 D가 주어진 조건을 모두 만족하는지, similar = △ABC ∽ △DEF인지, k = EF ÷ BC
 */
type Params = { mode?: SimCond; a?: number; b?: number; c?: number; ef?: number; adjust?: boolean; loci?: boolean; lock?: boolean | string[] };
export type SimilarTriangleMakerState = { mode: SimCond; complete: boolean; similar: boolean; k: number; ef: number; D: Vec2 };

const B: Vec2 = [0.5, 0.6];
const E: Vec2 = [5.6, 0.6];
const SNAP = 0.3;

function Clip({ children }: { children: ReactNode }) {
  const s = useStage();
  return <g clipPath={`url(#${s.clipId})`}>{children}</g>;
}

export default function SimilarTriangleMaker({ params, onState }: WidgetProps<Params, SimilarTriangleMakerState>) {
  const p = withDefaults(params, { mode: "AA" as string, a: 4, b: 3.5, c: 2.5, ef: 6, adjust: false, loci: false, lock: false as boolean | string[] });
  const mode: SimCond = (["SSS", "SAS", "AA", "A"] as const).includes(p.mode as SimCond) ? (p.mode as SimCond) : "AA";
  const { a, b, c } = p;
  const [ef, setEf] = useState(p.ef);
  const [D, setD] = useState<Vec2>([E[0] + 1.2, E[1] + 1.4]);
  const [loci, setLoci] = useState(p.loci);

  // △ABC
  const ax = (a * a + c * c - b * b) / (2 * a);
  const ah = Math.sqrt(Math.max(0, c * c - ax * ax));
  const A: Vec2 = [B[0] + ax, B[1] + ah];
  const C: Vec2 = [B[0] + a, B[1]];
  const angA = angleDeg(A, B, C), angB = angleDeg(B, A, C), angC = angleDeg(C, A, B);

  const k = ef / a;
  const F: Vec2 = [E[0] + ef, E[1]];
  const sol: Vec2 = [E[0] + k * ax, E[1] + k * ah];
  const u: Vec2 = [ax / c, ah / c]; // B→A 방향 = E에서 ∠E를 만드는 방향

  const DE = dist(D, E), FD = dist(D, F);
  const angD = angleDeg(D, E, F), angE = angleDeg(E, D, F), angF = angleDeg(F, D, E);
  const similar = dist(D, sol) < 1e-9;
  const onRay = Math.abs(angE - angB) < 1e-4;
  const complete = mode === "A" ? onRay : similar;
  useReportState(onState, { mode, complete, similar, k, ef, D });

  const snapD = (q: Vec2): Vec2 => {
    if (dist(q, sol) < SNAP) return sol;
    if (mode === "A") {
      const t = (q[0] - E[0]) * u[0] + (q[1] - E[1]) * u[1];
      const foot: Vec2 = [E[0] + t * u[0], E[1] + t * u[1]];
      if (t > 0.5 && dist(q, foot) < SNAP) {
        const tt = Math.max(0.6, Math.round(t * 5) / 5);
        return [E[0] + tt * u[0], E[1] + tt * u[1]];
      }
    }
    return [Math.round(q[0] * 10) / 10, Math.round(q[1] * 10) / 10];
  };

  const kf = toFraction(k, 100);
  const ratioText = kf.exact ? `${kf.d} : ${kf.n}` : `1 : ${fmtNum(k)}`;
  const r2 = (x: number) => fmtNum(x, { digits: 2 });
  const okR = (x: number) => Math.abs(x - k) < 1e-6;
  const okA = (x: number, t: number) => Math.abs(x - t) < 1e-4;
  type Item = { key: string; label: string; now: string; ok: boolean; cond: boolean };
  const items: Item[] = [
    { key: "DE", label: "DE ÷ AB", now: r2(DE / c), ok: okR(DE / c), cond: mode === "SSS" || mode === "SAS" },
    { key: "EF", label: "EF ÷ BC", now: r2(k), ok: true, cond: mode === "SSS" || mode === "SAS" },
    { key: "FD", label: "FD ÷ CA", now: r2(FD / b), ok: okR(FD / b), cond: mode === "SSS" },
    { key: "aD", label: `∠D (∠A = ${Math.round(angA)}°)`, now: `${Math.round(angD)}°`, ok: okA(angD, angA), cond: false },
    { key: "aE", label: `∠E (∠B = ${Math.round(angB)}°)`, now: `${Math.round(angE)}°`, ok: okA(angE, angB), cond: mode !== "SSS" },
    { key: "aF", label: `∠F (∠C = ${Math.round(angC)}°)`, now: `${Math.round(angF)}°`, ok: okA(angF, angC), cond: mode === "AA" },
  ];
  const given =
    mode === "SSS"
      ? `세 쌍의 변의 길이의 비를 모두 ${josa(ratioText, "으로/로")}`
      : mode === "SAS"
        ? `두 쌍의 변의 길이의 비를 ${josa(ratioText, "으로/로")}, 그 끼인각 ∠E를 ∠B와 같게`
        : mode === "AA"
          ? "두 각 ∠E, ∠F를 ∠B, ∠C와 같게"
          : "한 각 ∠E만 ∠B와 같게";

  const len = (x: number) => fmtNum(x, { digits: 2 });
  const mid = (P: Vec2, Q: Vec2): Vec2 => [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2];
  const mAB = mid(A, B), mAC = mid(A, C), mDE = mid(D, E), mDF = mid(D, F);

  return (
    <WidgetFrame
      hint="꼭짓점 D를 끌어 조건을 맞춰 보세요"
      readout={
        <>
          {items
            .filter((it) => it.cond)
            .map((it) => (
              <Readout key={it.key} label={it.label} tone={it.ok ? "good" : "soft"} emphasis={it.ok}>
                {it.ok ? `✓ ${it.now}` : it.now}
              </Readout>
            ))}
          {complete && (
            <Readout tone={similar ? "good" : "bad"} emphasis>
              {similar ? `△ABC ∽ △DEF · 닮음비 ${ratioText}` : "조건은 맞췄지만 닮음이 아니에요"}
            </Readout>
          )}
        </>
      }
      controls={
        <div className="flex w-full flex-col gap-3">
          <p className="text-sm text-ink-soft">맞출 조건: {given} (EF는 바닥에 고정)</p>
          {p.adjust && <Slider label="EF의 길이" value={ef} onChange={setEf} min={2} max={8} step={0.5} unit="cm" tone="geometry" />}
          {!isLocked(p.lock, "loci") && <Toggle label="D가 놓일 수 있는 자리 보기" checked={loci} onChange={setLoci} tone="algebra" />}
        </div>
      }
      footer={
        <p>
          <span className="text-ink-faint">맞추라고 하지 않은 나머지 </span>
          {items
            .filter((it) => !it.cond)
            .map((it) => (
              <span key={it.key} className="mr-3 inline-block whitespace-nowrap" style={{ fontVariantNumeric: "tabular-nums" }}>
                {it.label}: <b className={it.ok ? "text-good" : "text-ink"}>{it.now}</b>
              </span>
            ))}
        </p>
      }
    >
      <Stage xMin={0} xMax={14.2} yMin={0} yMax={5.8} grid={{ step: 1 }} maxHeight={380} label={`고정된 삼각형 ABC와 꼭짓점 D를 끌어 만드는 삼각형 DEF. ${given}`}>
        <Polygon points={[A, B, C]} tone="ink" weight={2.5} fillOpacity={0.07} />
        <AngleMark vertex={B} a={C} b={A} radius={18} tone="geometry" />
        <AngleMark vertex={C} a={A} b={B} radius={18} tone="algebra" />
        <Label x={A[0]} y={A[1]} place="n" weight="bold">A</Label>
        <Label x={B[0]} y={B[1]} place="sw" weight="bold">B</Label>
        <Label x={C[0]} y={C[1]} place="se" weight="bold">C</Label>
        <Label x={mAB[0]} y={mAB[1]} place="nw" tone="soft" size={12}>{len(c)}</Label>
        <Label x={mAC[0]} y={mAC[1]} place="ne" tone="soft" size={12}>{len(b)}</Label>
        <Label x={B[0] + a / 2} y={B[1]} place="s" tone="soft" size={12}>{len(a)}</Label>

        {loci && (
          <Clip>
            {mode !== "SSS" && <Ray from={E} to={[E[0] + u[0], E[1] + u[1]]} tone="algebra" dashed weight={1.5} />}
            {mode !== "A" && <Point x={sol[0]} y={sol[1]} tone="algebra" hollow radius={7} />}
          </Clip>
        )}
        <Polygon points={[D, E, F]} tone={similar ? "good" : complete ? "gold" : "ink"} weight={2.5} fillOpacity={similar ? 0.18 : 0.06} />
        <Segment from={E} to={F} weight={4} tone="geometry" />
        {mode !== "SSS" && <AngleMark vertex={E} a={F} b={D} radius={18} tone={okA(angE, angB) ? "good" : "geometry"} />}
        {mode === "AA" && <AngleMark vertex={F} a={D} b={E} radius={18} tone={okA(angF, angC) ? "good" : "algebra"} />}
        <Label x={E[0]} y={E[1]} place="sw" weight="bold">E</Label>
        <Label x={F[0]} y={F[1]} place="se" weight="bold">F</Label>
        <Label x={D[0]} y={D[1]} place="n" weight="bold" gap={12}>D</Label>
        <Label x={mDE[0]} y={mDE[1]} place="nw" tone="soft" size={12}>{len(DE)}</Label>
        <Label x={mDF[0]} y={mDF[1]} place="ne" tone="soft" size={12}>{len(FD)}</Label>
        <Label x={E[0] + ef / 2} y={E[1]} place="s" tone="geometry" size={12}>{len(ef)}</Label>
        <DragPoint
          x={D[0]}
          y={D[1]}
          label="꼭짓점 D"
          snap={snapD}
          constrain={(q) => [q[0], Math.max(E[1] + 0.3, q[1])]}
          keyStep={0.3}
          onChange={setD}
          valueText={() => items.map((it) => `${it.label} ${it.now}`).join(", ")}
        />
      </Stage>
    </WidgetFrame>
  );
}
