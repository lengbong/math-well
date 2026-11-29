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
  Toggle,
  WidgetFrame,
  clamp,
  fmtNum,
  isLocked,
  tone as toneOf,
  useReportState,
  withDefaults,
  type Constraint,
  type Tone,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "직각삼각형의 변의 비",
  description: "∠C가 직각인 삼각형 ABC의 꼭짓점 B를 끌어 크기를 바꿔 봐요. ∠A가 그대로이면 세 변의 길이가 달라져도 변의 비는 그대로예요. 이 비가 sin A, cos A, tan A예요.",
  strand: "geometry",
  lab: true,
};

/**
 * 꼭짓점 A는 왼쪽 아래(원점), C는 B에서 밑변에 내린 수선의 발이라 ∠C는 늘 직각이다. 1칸 = 1.
 * params
 * - mode: "angle"(기본. ∠A를 고정하고 B를 반직선 AB 위에서만 끌어 크기만 바꾸기)
 *         | "free"(B를 0.5칸 격자 위 어디로나 끌기: ∠A도 바뀐다)
 * - angle: angle 모드의 ∠A(도, 10~80). 기본 35
 * - hyp: angle 모드의 처음 빗변 AB의 길이(2~11). 기본 5
 * - B: free 모드의 처음 B 자리 [x, y]. 기본 [6, 4]
 * - names: 비 옆에 sin, cos, tan 이름을 보일지. 기본 true (false면 "BC ÷ AB"처럼 변 이름만)
 * - focus: 기준각 "A" | "B". 기본 "A"
 * - lock: true | ["angle", "focus", "ghosts"] — angle: ∠A 슬라이더 숨김, focus: 기준각 고르기 숨김, ghosts: 겹쳐 보기 스위치 숨김
 *
 * onState: { mode, angle, a, b, c, B, focus, sin, cos, tan }
 *   angle = ∠A(도), a = BC, b = CA, c = AB, sin/cos/tan = 기준각(focus)의 삼각비
 */
type Mode = "angle" | "free";
type Focus = "A" | "B";
type Params = { mode?: Mode; angle?: number; hyp?: number; B?: number[]; names?: boolean; focus?: Focus; lock?: boolean | string[] };
export type TrigRatioExplorerState = {
  mode: Mode;
  angle: number;
  a: number;
  b: number;
  c: number;
  B: Vec2;
  focus: Focus;
  sin: number;
  cos: number;
  tan: number;
};

const A: Vec2 = [0, 0];
const XMAX = 10, YMAX = 7;
const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
/** 빗변 길이 c의 B가 무대 안(x ≤ XMAX, y ≤ YMAX)에 들어가는 가장 큰 c */
const cMaxFor = (ang: number) => Math.min(XMAX / Math.cos(rad(ang)), YMAX / Math.sin(rad(ang)));

const TONE_HYP: Tone = "geometry";
const TONE_OPP: Tone = "function";
const TONE_ADJ: Tone = "algebra";

export default function TrigRatioExplorer({ params, onState }: WidgetProps<Params, TrigRatioExplorerState>) {
  const p = withDefaults(params, {
    mode: "angle" as string,
    angle: 35,
    hyp: 5,
    B: [6, 4] as number[],
    names: true,
    focus: "A" as string,
    lock: false as boolean | string[],
  });
  const mode: Mode = p.mode === "free" ? "free" : "angle";
  const [ang, setAng] = useState(clamp(Math.round(p.angle), 10, 80));
  const [hyp, setHyp] = useState(clamp(Math.round(p.hyp * 2) / 2, 2, cMaxFor(clamp(Math.round(p.angle), 10, 80))));
  const [Bf, setBf] = useState<Vec2>([clamp(Math.round(p.B[0] * 2) / 2, 1, XMAX), clamp(Math.round(p.B[1] * 2) / 2, 0.5, YMAX)]);
  const [focus, setFocus] = useState<Focus>(p.focus === "B" ? "B" : "A");
  const [ghosts, setGhosts] = useState(false);

  const cMax = cMaxFor(ang);
  const cNow = Math.min(hyp, cMax);
  const Bv: Vec2 = mode === "angle" ? [cNow * Math.cos(rad(ang)), cNow * Math.sin(rad(ang))] : Bf;
  const C: Vec2 = [Bv[0], 0];
  const a = Bv[1], b = Bv[0], c = Math.hypot(a, b);
  const angA = mode === "angle" ? ang : deg(Math.atan2(a, b));
  const opp = focus === "A" ? a : b;
  const adj = focus === "A" ? b : a;
  const sin = opp / c, cos = adj / c, tan = opp / adj;
  useReportState(onState, {
    mode,
    angle: Math.round(angA * 1e6) / 1e6,
    a: Math.round(a * 1e6) / 1e6,
    b: Math.round(b * 1e6) / 1e6,
    c: Math.round(c * 1e6) / 1e6,
    B: Bv,
    focus,
    sin: Math.round(sin * 1e6) / 1e6,
    cos: Math.round(cos * 1e6) / 1e6,
    tan: Math.round(tan * 1e6) / 1e6,
  });

  const onAngle = (v: number) => {
    setAng(v);
    setHyp((h) => Math.min(h, Math.floor(cMaxFor(v) * 2) / 2));
  };

  // angle 모드: B는 반직선 AB 위, 빗변 0.5 간격
  const rayC: Constraint = Object.assign(
    (q: Vec2): Vec2 => {
      const u: Vec2 = [Math.cos(rad(ang)), Math.sin(rad(ang))];
      const t = clamp(Math.round((q[0] * u[0] + q[1] * u[1]) * 2) / 2, 2, Math.floor(cMax * 2) / 2);
      return [t * u[0], t * u[1]];
    },
    {
      along: (q: Vec2, dir: 1 | -1, step: number): Vec2 => {
        const u: Vec2 = [Math.cos(rad(ang)), Math.sin(rad(ang))];
        const t = Math.hypot(q[0], q[1]) + dir * 0.5 * Math.max(1, Math.round(step));
        return [t * u[0], t * u[1]];
      },
    },
  );
  const freeC = (q: Vec2): Vec2 => [clamp(q[0], 1, XMAX), clamp(q[1], 0.5, YMAX)];

  const len = (x: number) => fmtNum(x, { digits: 2 });
  const r3 = (x: number) => fmtNum(x, { digits: 3 });
  const oppName = focus === "A" ? "BC" : "CA";
  const adjName = focus === "A" ? "CA" : "BC";
  const ratioRow = (name: string, top: string, bottom: string, topV: number, botV: number, v: number, t: Tone) => (
    <Readout key={name} label={p.names ? `${name} ${focus} = ${top} ÷ ${bottom}` : `${top} ÷ ${bottom}`} tone={t} emphasis>
      {len(topV)} ÷ {len(botV)} = {r3(v)}
    </Readout>
  );

  const toneBC: Tone = focus === "A" ? TONE_OPP : TONE_ADJ;
  const toneCA: Tone = focus === "A" ? TONE_ADJ : TONE_OPP;
  const mAB: Vec2 = [Bv[0] / 2, Bv[1] / 2];
  const ghostList = mode === "angle" && ghosts ? [2, 4, 6, 8, 10, 12].filter((g) => g <= cMax + 1e-9 && Math.abs(g - cNow) > 0.25) : [];
  const angLabel = `${fmtNum(angA, { digits: 1 })}°`;
  const angBLabel = `${fmtNum(90 - angA, { digits: 1 })}°`;

  return (
    <WidgetFrame
      hint={mode === "angle" ? "꼭짓점 B를 끌어 삼각형의 크기를 바꿔 보세요" : "꼭짓점 B를 끌어 모양을 바꿔 보세요"}
      readout={
        <>
          <Readout label={`∠${focus}`} tone="ink">{focus === "A" ? angLabel : angBLabel}</Readout>
          <Readout label="빗변 AB" tone={TONE_HYP}>{len(c)}</Readout>
          <Readout label="BC" tone={toneBC}>{len(a)}</Readout>
          <Readout label="CA" tone={toneCA}>{len(b)}</Readout>
          {ratioRow("sin", oppName, "AB", opp, c, sin, TONE_OPP)}
          {ratioRow("cos", adjName, "AB", adj, c, cos, TONE_ADJ)}
          {ratioRow("tan", oppName, adjName, opp, adj, tan, "gold")}
        </>
      }
      controls={
        (mode === "angle" && !isLocked(p.lock, "angle")) || !isLocked(p.lock, "focus") || (mode === "angle" && !isLocked(p.lock, "ghosts")) ? (
          <div className="flex w-full flex-col gap-3">
            {mode === "angle" && !isLocked(p.lock, "angle") && (
              <Slider label="∠A" value={ang} onChange={onAngle} min={10} max={80} step={1} unit="°" tone="geometry" />
            )}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              {!isLocked(p.lock, "focus") && (
                <Segmented
                  label="기준각"
                  value={focus}
                  onChange={setFocus}
                  options={[
                    { value: "A", label: "∠A 기준" },
                    { value: "B", label: "∠B 기준" },
                  ]}
                />
              )}
              {mode === "angle" && !isLocked(p.lock, "ghosts") && (
                <Toggle label="크기가 다른 삼각형 겹쳐 보기" checked={ghosts} onChange={setGhosts} tone="geometry" />
              )}
            </div>
          </div>
        ) : undefined
      }
      footer={
        <p>
          <span className={`font-semibold ${toneOf(TONE_OPP).text}`}>━ </span>∠{focus}와 마주 보는 변 ({oppName}){" · "}
          <span className={`font-semibold ${toneOf(TONE_ADJ).text}`}>━ </span>∠{focus}를 낀 변 ({adjName}){" · "}
          <span className={`font-semibold ${toneOf(TONE_HYP).text}`}>━ </span>빗변 (AB)
        </p>
      }
    >
      <Stage
        xMin={-0.9}
        xMax={XMAX + 1.2}
        yMin={-1}
        yMax={YMAX + 0.8}
        grid={{ step: 1 }}
        maxHeight={380}
        label={`∠C가 직각인 삼각형 ABC. ∠A ${angLabel}, 빗변 AB ${len(c)}, BC ${len(a)}, CA ${len(b)}`}
      >
        {ghostList.map((g) => {
          const G: Vec2 = [g * Math.cos(rad(ang)), g * Math.sin(rad(ang))];
          return <Polygon key={g} points={[A, [G[0], 0], G]} tone="soft" weight={1.25} dashed fillOpacity={0} />;
        })}
        <Polygon points={[A, C, Bv]} tone="ink" weight={1} fillOpacity={0.07} />
        <Segment from={A} to={Bv} tone={TONE_HYP} weight={4} />
        <Segment from={C} to={Bv} tone={toneBC} weight={4} />
        <Segment from={A} to={C} tone={toneCA} weight={4} />
        <AngleMark vertex={C} a={A} b={Bv} radius={16} tone="ink" right />
        {focus === "A" ? (
          <AngleMark vertex={A} a={C} b={Bv} radius={30} tone="ink" right={false} />
        ) : (
          <AngleMark vertex={Bv} a={A} b={C} radius={30} tone="ink" right={false} />
        )}
        <Label x={A[0]} y={A[1]} place="sw" weight="bold">A</Label>
        <Label x={C[0]} y={C[1]} place="se" weight="bold">C</Label>
        <Label x={Bv[0]} y={Bv[1]} place="ne" gap={14} weight="bold">B</Label>
        <Label x={mAB[0]} y={mAB[1]} place="nw" tone={TONE_HYP} size={12} weight="bold">{len(c)}</Label>
        <Label x={C[0]} y={a / 2} place="e" tone={toneBC} size={12} weight="bold">{len(a)}</Label>
        <Label x={b / 2} y={0} place="s" gap={6} tone={toneCA} size={12} weight="bold">{len(b)}</Label>
        <DragPoint
          x={Bv[0]}
          y={Bv[1]}
          label="꼭짓점 B"
          constrain={mode === "angle" ? rayC : freeC}
          snap={mode === "angle" ? undefined : 0.5}
          keyStep={mode === "angle" ? 1 : 0.5}
          onChange={(q) => (mode === "angle" ? setHyp(Math.hypot(q[0], q[1])) : setBf(q))}
          valueText={() => `빗변 ${len(c)}, BC ${len(a)}, CA ${len(b)}, 각 A ${angLabel}`}
        />
      </Stage>
    </WidgetFrame>
  );
}
