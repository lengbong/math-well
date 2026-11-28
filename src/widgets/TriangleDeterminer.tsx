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
  josa,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "삼각형이 하나로 정해질까?",
  description: "변의 길이와 각의 크기를 몇 개 정해 주고 꼭짓점 A를 끌어 삼각형을 만들어 봐요. SSS·SAS·ASA는 하나, SSA는 둘이 될 수 있어요.",
  strand: "geometry",
  lab: true,
};

export type Cond = "SSS" | "SAS" | "ASA" | "SSA";

/**
 * 변 BC는 늘 아래에 고정. 꼭짓점 A를 끌어 주어진 조건을 모두 맞추면 그 삼각형이 "찾은 삼각형"으로 남는다.
 * params
 * - mode: "SSS"(세 변 a, b, c) | "SAS"(a, c와 끼인각 ∠B) | "ASA"(a와 양 끝각 ∠B, ∠C) | "SSA"(a, b와 끼이지 않은 ∠B). 기본 "SSS"
 * - a, b, c: BC, CA, AB의 길이(1칸 = 1cm). 기본 6, 4, 3.5(모드마다 쓰는 것만)
 * - B, C: ∠B, ∠C(도). 기본 40, 60
 * - adjust: 주어진 값을 슬라이더로 바꿀 수 있게. 기본 false
 * - loci: "가능한 자리 보기"를 처음부터 켤지. 기본 false
 * - lock: true | ["loci"] — loci가 잠기면 토글이 사라진다
 *
 * onState: { mode, solutions, found, complete, a, b, c, B, C, A }
 *   solutions = 조건을 만족하는 A의 자리 수(BC 위쪽만), found = 아이가 찾은 서로 다른 삼각형 수,
 *   complete = 지금 A가 조건을 모두 만족하는지
 */
type Params = {
  mode?: Cond;
  a?: number;
  b?: number;
  c?: number;
  B?: number;
  C?: number;
  adjust?: boolean;
  loci?: boolean;
  lock?: boolean | string[];
};

export type TriangleDeterminerState = {
  mode: Cond;
  solutions: number;
  found: number;
  complete: boolean;
  a: number;
  b: number;
  c: number;
  B: number;
  C: number;
  A: Vec2;
};

const BX: Vec2 = [-3, 0];
const rad = (d: number) => (d * Math.PI) / 180;
const SNAP = 0.3; // 키보드 한 걸음(0.3)과 같게: 답에서 한 걸음 떠나면 붙지 않는다

/** 조건을 만족하는 A의 자리(BC 위쪽, y > 0) */
export function solveA(mode: Cond, a: number, b: number, c: number, B: number, C: number): Vec2[] {
  const out: Vec2[] = [];
  if (mode === "SSS") {
    if (c + b > a + 1e-9 && a + b > c + 1e-9 && a + c > b + 1e-9) {
      const x = (a * a + c * c - b * b) / (2 * a);
      out.push([BX[0] + x, Math.sqrt(c * c - x * x)]);
    }
  } else if (mode === "SAS") {
    out.push([BX[0] + c * Math.cos(rad(B)), c * Math.sin(rad(B))]);
  } else if (mode === "ASA") {
    if (B + C < 180) {
      // 사인법칙 대신 두 반직선의 교점
      const t = (a * Math.sin(rad(C))) / Math.sin(rad(B + C));
      out.push([BX[0] + t * Math.cos(rad(B)), t * Math.sin(rad(B))]);
    }
  } else {
    // 반직선 B + t(cosB, sinB), t > 0 과 원 (C, b)
    const u: Vec2 = [Math.cos(rad(B)), Math.sin(rad(B))];
    const k = a * u[0]; // (C − B)·u
    const disc = b * b - (a * a - k * k);
    if (disc >= -1e-9) {
      const sq = Math.sqrt(Math.max(0, disc));
      const ts = sq < 1e-9 ? [k] : [k - sq, k + sq];
      for (const t of ts) if (t > 1e-6) out.push([BX[0] + t * u[0], t * u[1]]);
    }
  }
  return out;
}

/** 그림 영역 밖으로 나가는 원을 자른다(무대 밖으로 넘치면 모바일에서 값 표시줄을 덮는다) */
function Clip({ children }: { children: ReactNode }) {
  const s = useStage();
  return <g clipPath={`url(#${s.clipId})`}>{children}</g>;
}

const DEF = { a: 6, b: 4, c: 3.5, B: 40, C: 60 };

export default function TriangleDeterminer({ params, onState }: WidgetProps<Params, TriangleDeterminerState>) {
  const p = withDefaults(params, {
    mode: "SSS" as string,
    a: DEF.a,
    b: DEF.b,
    c: DEF.c,
    B: DEF.B,
    C: DEF.C,
    adjust: false,
    loci: false,
    lock: false as boolean | string[],
  });
  const mode: Cond = (["SSS", "SAS", "ASA", "SSA"] as const).includes(p.mode as Cond) ? (p.mode as Cond) : "SSS";
  const [v, setV] = useState({ a: p.a, b: p.b, c: p.c, B: p.B, C: p.C });
  const [A, setA] = useState<Vec2>([0.5, 3.6]);
  const [found, setFound] = useState<Vec2[]>([]);
  const [loci, setLoci] = useState(p.loci);

  const sols = solveA(mode, v.a, v.b, v.c, v.B, v.C);
  const Cpt: Vec2 = [BX[0] + v.a, 0];
  const atSol = sols.find((s) => dist(s, A) < 1e-9) ?? null;
  const complete = !!atSol;
  useReportState(onState, { mode, solutions: sols.length, found: found.length, complete, ...v, A });

  const setVal = (k: keyof typeof v) => (x: number) => {
    setV((o) => ({ ...o, [k]: x }));
    setFound([]);
  };

  const onA = (q: Vec2) => {
    setA(q);
    const hit = sols.find((s) => dist(s, q) < 1e-9);
    if (hit) setFound((f) => (f.some((x) => dist(x, hit) < 1e-6) ? f : [...f, hit]));
  };

  const AB = dist(A, BX), AC = dist(A, Cpt);
  const angB = angleDeg(BX, A, Cpt), angC = angleDeg(Cpt, A, BX);
  const okLen = (x: number, t: number) => Math.abs(x - t) < 1e-6;
  const okAng = (x: number, t: number) => Math.abs(x - t) < 1e-4;
  type Chk = { label: string; now: string; target: string; ok: boolean };
  const checks: Chk[] = [];
  const len = (x: number) => `${fmtNum(x, { digits: 1 })}cm`;
  if (mode === "SSS" || mode === "SAS") checks.push({ label: "AB", now: len(AB), target: len(v.c), ok: okLen(AB, v.c) });
  if (mode === "SSS" || mode === "SSA") checks.push({ label: "AC", now: len(AC), target: len(v.b), ok: okLen(AC, v.b) });
  if (mode !== "SSS") checks.push({ label: "∠B", now: `${Math.round(angB)}°`, target: `${v.B}°`, ok: okAng(angB, v.B) });
  if (mode === "ASA") checks.push({ label: "∠C", now: `${Math.round(angC)}°`, target: `${v.C}°`, ok: okAng(angC, v.C) });

  const given =
    mode === "SSS"
      ? `세 변: a = ${fmtNum(v.a)}, b = ${fmtNum(v.b)}, c = ${fmtNum(v.c)}`
      : mode === "SAS"
        ? `두 변 a = ${fmtNum(v.a)}, ${josa(`c = ${fmtNum(v.c)}`, "과/와")} 끼인각 ∠B = ${v.B}°`
        : mode === "ASA"
          ? `한 변 ${josa(`a = ${fmtNum(v.a)}`, "과/와")} 양 끝각 ∠B = ${v.B}°, ∠C = ${v.C}°`
          : `두 변 a = ${fmtNum(v.a)}, ${josa(`b = ${fmtNum(v.b)}`, "과/와")} 끼이지 않은 ∠B = ${v.B}°`;

  const u: Vec2 = [Math.cos(rad(v.B)), Math.sin(rad(v.B))];
  const uC: Vec2 = [-Math.cos(rad(v.C)), Math.sin(rad(v.C))];
  const FT = ["gold", "algebra"] as const;

  return (
    <WidgetFrame
      hint="꼭짓점 A를 끌어 조건을 모두 맞춰 보세요"
      readout={
        <>
          {checks.map((k) => (
            <Readout key={k.label} label={`${k.label} 목표 ${k.target}`} tone={k.ok ? "good" : "soft"} emphasis={k.ok}>
              {k.ok ? `✓ ${k.now}` : k.now}
            </Readout>
          ))}
          <Readout tone={found.length ? "gold" : "soft"} emphasis={found.length > 0}>
            찾은 삼각형 {found.length}개
          </Readout>
          {loci && (
            <Readout tone={sols.length === 1 ? "good" : sols.length === 0 ? "bad" : "algebra"} emphasis>
              {sols.length === 0 ? "이 조건으로는 삼각형이 만들어지지 않아요" : sols.length === 1 ? "삼각형이 하나로 정해져요" : `삼각형이 ${sols.length}개 생겨요`}
            </Readout>
          )}
        </>
      }
      controls={
        <div className="flex w-full flex-col gap-3">
          <p className="text-sm text-ink-soft">주어진 것: {given} (BC = a는 바닥에 고정)</p>
          {p.adjust && (
            <div className="flex flex-wrap gap-x-6 gap-y-1">
              <Slider label="a (BC)" value={v.a} onChange={setVal("a")} min={3} max={7} step={0.5} unit="cm" />
              {(mode === "SSS" || mode === "SSA") && <Slider label="b (CA)" value={v.b} onChange={setVal("b")} min={1} max={7} step={0.5} unit="cm" />}
              {(mode === "SSS" || mode === "SAS") && <Slider label="c (AB)" value={v.c} onChange={setVal("c")} min={1} max={7} step={0.5} unit="cm" />}
              {mode !== "SSS" && <Slider label="∠B" value={v.B} onChange={setVal("B")} min={10} max={150} step={5} unit="°" />}
              {mode === "ASA" && <Slider label="∠C" value={v.C} onChange={setVal("C")} min={10} max={150} step={5} unit="°" />}
            </div>
          )}
          {!isLocked(p.lock, "loci") && <Toggle label="A가 놓일 수 있는 자리 보기" checked={loci} onChange={setLoci} tone="algebra" />}
        </div>
      }
    >
      <Stage xMin={-4} xMax={6} yMin={-0.9} yMax={4.8} grid={{ step: 1 }} maxHeight={380} label={`삼각형 ABC. ${given}. 찾은 삼각형 ${found.length}개`}>
        {loci && (
          <Clip>
            {(mode === "SSS" || mode === "SAS") && <Circle center={BX} r={v.c} tone="algebra" dashed weight={1.5} />}
            {(mode === "SSS" || mode === "SSA") && <Circle center={Cpt} r={v.b} tone="algebra" dashed weight={1.5} />}
            {mode !== "SSS" && <Ray from={BX} to={[BX[0] + u[0], u[1]]} tone="algebra" dashed weight={1.5} />}
            {mode === "ASA" && <Ray from={Cpt} to={[Cpt[0] + uC[0], uC[1]]} tone="algebra" dashed weight={1.5} />}
            {sols.map((s, i) => (
              <Point key={i} x={s[0]} y={s[1]} tone="algebra" hollow radius={7} />
            ))}
          </Clip>
        )}
        {found.map((f, i) => (
          <Polygon key={i} points={[f, BX, Cpt]} tone={FT[i % 2]} weight={2} fillOpacity={0.12} />
        ))}
        <Polygon points={[A, BX, Cpt]} tone={complete ? "good" : "ink"} weight={2.5} fillOpacity={complete ? 0.18 : 0.05} />
        <Segment from={BX} to={Cpt} weight={4} tone="geometry" />
        {mode !== "SSS" && <AngleMark vertex={BX} a={Cpt} b={A} radius={24} tone={okAng(angB, v.B) ? "good" : "geometry"} />}
        {mode === "ASA" && <AngleMark vertex={Cpt} a={A} b={BX} radius={24} tone={okAng(angC, v.C) ? "good" : "geometry"} />}
        <Label x={BX[0]} y={0} place="sw" weight="bold">B</Label>
        <Label x={Cpt[0]} y={0} place="se" weight="bold">C</Label>
        <Label x={(BX[0] + Cpt[0]) / 2} y={0} place="s" tone="geometry">a</Label>
        <Label x={A[0]} y={A[1]} place="n" weight="bold">A</Label>
        <Label x={(A[0] + BX[0]) / 2} y={A[1] / 2} place="nw" tone="soft">c</Label>
        <Label x={(A[0] + Cpt[0]) / 2} y={A[1] / 2} place="ne" tone="soft">b</Label>
        <DragPoint
          x={A[0]}
          y={A[1]}
          label="꼭짓점 A"
          snap={(q) => {
            const s = sols.find((x) => dist(x, q) < SNAP);
            return s ? [s[0], s[1]] : [Math.round(q[0] * 10) / 10, Math.round(q[1] * 10) / 10];
          }}
          constrain={(q) => [q[0], Math.max(0.3, q[1])]}
          keyStep={0.3}
          onChange={onA}
          valueText={() => checks.map((k) => `${k.label} ${k.now}`).join(", ")}
        />
      </Stage>
    </WidgetFrame>
  );
}
