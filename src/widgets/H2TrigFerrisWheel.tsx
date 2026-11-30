"use client";
/**
 * 삼각함수의 뜻과 관계(고2 대수, 삼각함수): "관람차 칸의 높이".
 * 중심 O(관람차의 축)에서 반지름 r인 원 위를 칸 P가 돈다. 시초선(오른쪽)에서 θ만큼 돈 칸의 자리 P(x, y)로
 *   sin θ = y/r (파란 세로 막대 = 축보다 얼마나 높은가)
 *   cos θ = x/r (보라 가로 막대 = 축보다 얼마나 오른쪽인가)
 *   tan θ = y/x (주황: 동경을 늘여 x = r인 세로선과 만나는 높이 ÷ r)
 * 를 정한다. 축보다 아래면 높이가 음수, 왼쪽이면 가로가 음수라 사분면마다 부호가 바뀐다.
 * showIdentity면 (파랑)² + (보라)² = 1 (sin²θ + cos²θ = 1)을 보여 준다.
 *
 * params
 * - deg: 처음 각(도). 기본 30 · min, max(기본 −360, 720) · step(기본 15)
 * - r: 반지름. 기본 1 · rSlider: 반지름도 바꾸게(1~3). 기본 false
 * - unit: "deg" | "rad". 기본 "deg"
 * - showTan: tan 선을 처음부터 보이기. 기본 false · tanToggle: tan 토글 버튼을 보이기(false면 showTan 그대로 고정). 기본 true
 * - showIdentity: sin² + cos² 칸 보이기. 기본 false
 * - exact: 특수각이면 √ 꼴로 보이기. 기본 true
 * - lock: true | ["deg", "drag"]
 *
 * onState: { deg, base, quadrant, r, x, y, sin, cos, tan, showTan }
 *   base = 0 이상 360 미만으로 접은 각, quadrant = 1~4(축 위면 0), tan = 정의되지 않으면 null
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  Circle,
  DragPoint,
  Label,
  Point,
  Readout,
  Rect,
  Segment,
  Slider,
  Stage,
  Tex,
  Toggle,
  WidgetFrame,
  arrowHead,
  fmtNum,
  isLocked,
  tone,
  useReportState,
  useStage,
  withDefaults,
  type Constraint,
  type Vec2,
} from "@/widgets/kit";
import { clean, cosExact, mod360, quadrant, sinExact, tanExact, texPi, txtPi } from "./H2TrigShared";

export const meta: WidgetMeta = {
  title: "관람차 칸의 높이: 삼각함수",
  description: "관람차 칸이 축을 중심으로 돌 때, 칸의 높이(파랑)와 가로 위치(보라)로 sin, cos를 모든 각에 대해 정해요. tan와 sin²θ + cos²θ = 1도 그림으로 확인해요.",
  strand: "function",
  lab: true,
};

type Params = {
  deg?: number;
  min?: number;
  max?: number;
  step?: number;
  r?: number;
  rSlider?: boolean;
  unit?: "deg" | "rad";
  showTan?: boolean;
  tanToggle?: boolean;
  showIdentity?: boolean;
  exact?: boolean;
  lock?: boolean | string[];
};

export type H2TrigFerrisWheelState = {
  deg: number;
  base: number;
  quadrant: number;
  r: number;
  x: number;
  y: number;
  sin: number;
  cos: number;
  tan: number | null;
  showTan: boolean;
};

const n3 = (v: number) => fmtNum(v, { digits: 3 });
const n2 = (v: number) => fmtNum(v, { digits: 2 });

export default function H2TrigFerrisWheel({ params, onState }: WidgetProps<Params, H2TrigFerrisWheelState>) {
  const p = withDefaults(params, {
    deg: 30,
    min: -360,
    max: 720,
    step: 15,
    r: 1,
    rSlider: false,
    unit: "deg" as string,
    showTan: false,
    tanToggle: true,
    showIdentity: false,
    exact: true,
    lock: false as boolean | string[],
  });
  const step = p.step > 0 ? p.step : 15;
  const rad = p.unit === "rad";
  const [deg, setDeg] = useState(p.deg);
  const [r, setR] = useState(p.r > 0 ? p.r : 1);
  const [showTan, setShowTan] = useState(p.showTan);

  const th = (deg * Math.PI) / 180;
  const c = clean(Math.cos(th));
  const s = clean(Math.sin(th));
  const x = clean(r * c);
  const y = clean(r * s);
  const undefTan = Math.abs(c) < 1e-9;
  const t = undefTan ? null : clean(s / c);
  const base = mod360(deg);
  const q = quadrant(deg);
  useReportState(onState, { deg, base, quadrant: q, r, x, y, sin: s, cos: c, tan: t, showTan });

  const rMax = p.rSlider ? 3 : r;
  const V = rMax * 1.75;
  const P: Vec2 = [x, y];
  const fmtAngle = (d: number) => (rad ? txtPi(d) : `${d}°`);
  const texAngle = (d: number) => (rad ? texPi(d) : `${d}^\\circ`);

  // 정확한 값(특수각) 또는 소수
  const ex = p.exact && Number.isInteger(deg);
  const sinTex = ex && sinExact(deg) ? sinExact(deg)!.tex : n3(s).replace("−", "-");
  const cosTex = ex && cosExact(deg) ? cosExact(deg)!.tex : n3(c).replace("−", "-");
  const te = ex ? tanExact(deg) : null;
  const tanTex = t === null ? null : te && te !== "undef" ? te.tex : n3(t).replace("−", "-");
  const sign = (v: number) => (Math.abs(v) < 1e-9 ? "0" : v > 0 ? "+" : "−");

  // 원 위 step° 간격 손잡이(바퀴 수는 지금 각에서 가장 가까운 것으로)
  const snapDeg = (qq: Vec2) => Math.round(((Math.atan2(qq[1], qq[0]) * 180) / Math.PI) / step) * step;
  const onWheel: Constraint = Object.assign(
    (qq: Vec2): Vec2 => {
      const a = (snapDeg(qq) * Math.PI) / 180;
      return [r * Math.cos(a), r * Math.sin(a)];
    },
    {
      along: (qq: Vec2, d: 1 | -1): Vec2 => {
        const a = ((snapDeg(qq) + d * step) * Math.PI) / 180;
        return [r * Math.cos(a), r * Math.sin(a)];
      },
    },
  );
  const fromHandle = (qq: Vec2) => {
    const a = snapDeg(qq);
    let best = deg;
    let gap = Infinity;
    for (let k = -4; k <= 4; k++) {
      const cand = a + 360 * k;
      if (cand >= p.min && cand <= p.max && Math.abs(cand - deg) < gap) {
        best = cand;
        gap = Math.abs(cand - deg);
      }
    }
    if (gap <= 180) setDeg(best);
  };

  const tanY = t === null ? 0 : r * t;
  const tanClip = Math.max(-V + 0.1, Math.min(V - 0.1, tanY));
  // 동경(또는 그 반대쪽 연장선)을 늘인 점선: 화면 밖이면 같은 직선 위에서 무대 끝까지만
  const tanEnd: Vec2 = Math.abs(tanY) <= V - 0.1 ? [r, tanY] : [(r * (V - 0.1)) / Math.abs(tanY), tanClip];
  const qShade: Record<number, [number, number]> = { 1: [0, 0], 2: [-V, 0], 3: [-V, -V], 4: [0, -V] };

  return (
    <WidgetFrame
      hint="칸 P를 끌거나 슬라이더로 관람차를 돌려 보세요"
      readout={
        <>
          <Readout label="각" emphasis>
            <Tex>{`\\theta = ${texAngle(deg)}`}</Tex>
          </Readout>
          <Readout label="칸의 자리">{`P(${n2(x)}, ${n2(y)})`}</Readout>
          <Readout label="sin θ (높이)" tone="function">
            <Tex>{r === 1 ? sinTex : `\\tfrac{${n2(y).replace("−", "-")}}{${n2(r)}} = ${sinTex}`}</Tex>
          </Readout>
          <Readout label="cos θ (가로)" tone="algebra">
            <Tex>{r === 1 ? cosTex : `\\tfrac{${n2(x).replace("−", "-")}}{${n2(r)}} = ${cosTex}`}</Tex>
          </Readout>
          {showTan && (
            <Readout label="tan θ" tone="gold">
              {tanTex === null ? "정의되지 않아요(가로가 0)" : <Tex>{tanTex}</Tex>}
            </Readout>
          )}
          <Readout label="부호(sin, cos, tan)">{`${sign(s)}, ${sign(c)}, ${t === null ? "없음" : sign(t)}`}</Readout>
          {p.showIdentity && (
            <Readout label="(파랑)² + (보라)²" tone="good">
              {`${n3(s * s)} + ${n3(c * c)} = ${n3(s * s + c * c)}`}
            </Readout>
          )}
        </>
      }
      controls={
        <>
          {!isLocked(p.lock, "deg") && (
            <Slider
              label="돌린 각 θ"
              value={deg}
              onChange={setDeg}
              min={p.min}
              max={p.max}
              step={step}
              bigStep={step * 6}
              format={(v) => (rad ? <Tex>{texPi(v)}</Tex> : `${v}°`)}
              valueText={(v) => fmtAngle(v)}
              marks={[-360, 0, 360, 720].filter((m) => m >= p.min && m <= p.max)}
            />
          )}
          {p.rSlider && <Slider label="반지름 r" value={r} onChange={setR} min={1} max={3} step={0.5} format={(v) => n2(v)} />}
          {p.tanToggle && <Toggle label="tan 보기" checked={showTan} onChange={setShowTan} tone="gold" />}
        </>
      }
    >
      <Stage xMin={-V} xMax={V} yMin={-V} yMax={V} maxHeight={380} axes={{ labels: false, origin: false }} label={`반지름 ${n2(r)}인 관람차에서 ${fmtAngle(deg)} 돈 칸 P(${n2(x)}, ${n2(y)})`}>
        {q > 0 && <Rect x={qShade[q][0]} y={qShade[q][1]} width={V} height={V} tone="brand" weight={0} fillTone="brand" fillOpacity={0.05} />}
        {/* 바퀴살 */}
        {Array.from({ length: 8 }, (_, i) => (i * Math.PI) / 4).map((a, i) => (
          <Segment key={i} from={[0, 0]} to={[r * Math.cos(a), r * Math.sin(a)]} tone="faint" weight={1} opacity={0.5} />
        ))}
        <Circle center={[0, 0]} r={r} tone="soft" weight={2} />
        {showTan && (
          <>
            <Segment from={[r, -V]} to={[r, V]} tone="gold" weight={1} dashed opacity={0.6} />
            {t !== null && <Segment from={[0, 0]} to={tanEnd} tone="gold" weight={1.5} dashed />}
            {t !== null && <Segment from={[r, 0]} to={[r, tanClip]} tone="gold" weight={5} />}
            {t !== null && Math.abs(tanY) < V - 0.1 && <Point x={r} y={tanY} tone="gold" radius={4} />}
            {t !== null && (
              <Label x={r} y={0} place={tanY >= 0 ? "s" : "n"} gap={8} tone="gold" size={12} weight="bold">
                {Math.abs(tanY) < V - 0.1 ? `tan θ = ${n2(t)}` : "tan θ (화면 밖)"}
              </Label>
            )}
          </>
        )}
        {/* cos = 가로(보라), sin = 높이(파랑) */}
        {Math.abs(x) > 1e-9 && <Segment from={[0, 0]} to={[x, 0]} tone="algebra" weight={6} />}
        {Math.abs(y) > 1e-9 && <Segment from={[x, 0]} to={P} tone="function" weight={6} />}
        <LegLabels x={x} y={y} sinSide={showTan ? (x >= 0 ? "w" : "e") : x >= 0 ? "e" : "w"} inside={showTan} />
        <Segment from={[0, 0]} to={P} tone="ink" weight={2.5} />
        {deg !== 0 && <Sweep r={r * 0.28} to={th} />}
        <Point x={0} y={0} tone="ink" radius={3.5} />
        <Label x={0} y={0} place={x < 0 ? "se" : "sw"} tone="soft" size={12}>
          O
        </Label>
        {p.rSlider && (
          // 반지름 표시는 P의 맞은편 사분면 대각선 쪽 원 위에(가로·높이 숫자, O와 겹치지 않게)
          <Label x={(x > 0 ? -1 : 1) * r * Math.SQRT1_2} y={(y >= 0 ? -1 : 1) * r * Math.SQRT1_2} place={`${y >= 0 ? "s" : "n"}${x > 0 ? "w" : "e"}`} tone="soft" size={12}>
            {`r = ${n2(r)}`}
          </Label>
        )}
        {[1, 2, 3, 4].map((k) => (
          <Label key={k} x={(k === 1 || k === 4 ? 1 : -1) * V * 0.82} y={(k <= 2 ? 1 : -1) * V * 0.86} place="c" tone={k === q ? "brand" : "faint"} size={12} weight={k === q ? "bold" : "normal"}>
            {`제${k}사분면`}
          </Label>
        ))}
        <Cabin at={P} />
        {!isLocked(p.lock, "drag") && !isLocked(p.lock, "deg") ? (
          <DragPoint x={P[0]} y={P[1]} onChange={fromHandle} constrain={onWheel} tone="brand" label="칸 P" valueText={() => `${fmtAngle(deg)}, P(${n2(x)}, ${n2(y)})`} />
        ) : (
          <Point x={P[0]} y={P[1]} tone="brand" radius={5} />
        )}
        <Label x={P[0]} y={P[1]} place={y >= 0 ? (x >= 0 ? "ne" : "nw") : x >= 0 ? "e" : "w"} gap={y >= 0 ? 16 : 18} tone="brand" size={13} weight="bold">
          P
        </Label>
      </Stage>
    </WidgetFrame>
  );
}

/**
 * 가로(보라)·높이(파랑) 길이 숫자. 선분이 화면에서 짧으면(반지름이 작거나 각이 축에 가까울 때)
 * 가로 숫자는 원점 반대쪽 끝으로 밀어 O와 떼고, 높이 숫자는 매달린 칸(상자)을 비켜 간다.
 * inside(tan을 볼 때): 높이 숫자가 삼각형 안쪽에 오므로 빗변과 덜 겹치게 아래쪽(높이의 0.3)에 둔다.
 */
function LegLabels({ x, y, sinSide, inside }: { x: number; y: number; sinSide: "e" | "w"; inside: boolean }) {
  const s = useStage();
  const xPx = Math.abs(x) * s.unitX;
  const yPx = Math.abs(y) * s.unitY;
  const shortX = xPx < 56;
  const vert = y >= 0 ? "s" : "n";
  // 칸 상자는 P 아래 9~24px, 폭 22px에 걸린다
  const nearCabin = y > 0 && yPx < 66;
  return (
    <>
      {Math.abs(x) > 1e-9 && (
        <Label x={shortX ? x : x / 2} y={0} place={shortX ? (`${vert}${x < 0 ? "w" : "e"}` as "sw" | "se" | "nw" | "ne") : vert} gap={shortX ? 4 : undefined} tone="algebra" size={13} weight="bold">
          {n2(x)}
        </Label>
      )}
      {Math.abs(y) > 1e-9 && (
        <Label x={x} y={inside ? y * 0.3 : y / 2} place={sinSide} gap={nearCabin && !inside ? 15 : undefined} tone="function" size={13} weight="bold">
          {n2(y)}
        </Label>
      )}
    </>
  );
}

/** 칸: P에 매달린 작은 상자(언제나 아래로 매달린다) */
function Cabin({ at }: { at: Vec2 }) {
  const s = useStage();
  const [px, py] = s.toSvg(at);
  return (
    <g pointerEvents="none">
      <line x1={px} y1={py} x2={px} y2={py + 9} className={tone("soft").stroke} strokeWidth={1.5} />
      <rect x={px - 11} y={py + 9} width={22} height={15} rx={4} className={`${tone("brand").fill} ${tone("brand").stroke}`} fillOpacity={0.18} strokeWidth={1.5} />
    </g>
  );
}

/** 각 표시 나선(한 바퀴가 넘으면 조금씩 커진다) */
function Sweep({ r, to }: { r: number; to: number }) {
  const s = useStage();
  const N = Math.max(8, Math.ceil(Math.abs(to) * 24));
  const grow = (u: number) => r * (1 + 0.3 * (Math.abs(u) / (2 * Math.PI)));
  let d = "";
  for (let i = 0; i <= N; i++) {
    const u = (to * i) / N;
    const [px, py] = s.toSvg([grow(u) * Math.cos(u), grow(u) * Math.sin(u)]);
    d += `${i ? "L" : "M"}${px.toFixed(1)} ${py.toFixed(1)}`;
  }
  const tip = s.toSvg([grow(to) * Math.cos(to), grow(to) * Math.sin(to)]);
  const sg = to >= 0 ? 1 : -1;
  return (
    <g pointerEvents="none">
      <path d={d} className={tone("ink").stroke} strokeWidth={1.5} fill="none" />
      <path d={arrowHead(tip, -Math.sin(to) * sg, -Math.cos(to) * sg, 7)} className={tone("ink").fill} />
    </g>
  );
}
