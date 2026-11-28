"use client";
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  AngleMark,
  Arc,
  DragPoint,
  Label,
  Point,
  Readout,
  Segment,
  Slider,
  Stage,
  Toggle,
  WidgetFrame,
  clamp,
  isLocked,
  tone as toneOf,
  useReportState,
  useStage,
  withDefaults,
  type Constraint,
  type Place,
  type Tone,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "사분원에서 삼각비 읽기",
  description: "반지름이 1인 사분원 위의 점 P를 끌어 각 x를 바꿔 봐요. sin x, cos x, tan x가 선분 하나의 길이로 보이고, 삼각비의 표에서 같은 값을 찾을 수 있어요.",
  strand: "geometry",
  lab: true,
};

/**
 * O = 원점, A = (1, 0), 반지름 1인 사분원 위의 점 P. ∠AOP = x(0°~90°, 1° 간격).
 * H = P에서 OA에 내린 수선의 발, T = A에서 그은 OA의 수선과 반직선 OP의 교점.
 * sin x = PH, cos x = OH, tan x = AT (OP = OA = 1이므로)
 * params
 * - angle: 처음 각 x(0~90). 기본 30
 * - table: "삼각비의 표 보기"를 처음부터 켤지. 기본 false
 * - values: 값 표시줄에 sin x, cos x, tan x의 값을 보일지. 기본 true
 * - lock: true | ["table", "slider"] — table: 표 스위치 숨김, slider: 각 슬라이더 숨김
 *
 * onState: { angle, sin, cos, tan, table }  (tan은 90°에서 null, 값은 소수 넷째 자리까지 반올림)
 */
type Params = { angle?: number; table?: boolean; values?: boolean; lock?: boolean | string[] };
export type TrigQuarterCircleState = { angle: number; sin: number; cos: number; tan: number | null; table: boolean };

const YMAX = 2.25;
const rad = (d: number) => (d * Math.PI) / 180;
const r4 = (v: number) => Math.round(v * 1e4) / 1e4;
/** 삼각비의 표처럼 소수 넷째 자리까지 */
const trig4 = (fn: "sin" | "cos" | "tan", x: number): string => {
  if (fn === "tan" && x === 90) return "—";
  const v = fn === "sin" ? (x === 0 ? 0 : x === 90 ? 1 : Math.sin(rad(x))) : fn === "cos" ? (x === 90 ? 0 : x === 0 ? 1 : Math.cos(rad(x))) : x === 0 ? 0 : x === 45 ? 1 : Math.tan(rad(x));
  return r4(v).toFixed(4);
};

const TONE_SIN: Tone = "function";
const TONE_COS: Tone = "algebra";
const TONE_TAN: Tone = "gold";

/** 선분 옆 이름표: 화면에서 선분이 충분히 길 때만 */
function SegLabel({ from, to, text, place, tone, min = 34 }: { from: Vec2; to: Vec2; text: string; place: Place; tone: Tone; min?: number }) {
  const s = useStage();
  const [x1, y1] = s.toSvg(from);
  const [x2, y2] = s.toSvg(to);
  if (Math.hypot(x2 - x1, y2 - y1) < min) return null;
  return <Label x={(from[0] + to[0]) / 2} y={(from[1] + to[1]) / 2} place={place} tone={tone} size={13} weight="bold">{text}</Label>;
}

export default function TrigQuarterCircle({ params, onState }: WidgetProps<Params, TrigQuarterCircleState>) {
  const p = withDefaults(params, { angle: 30, table: false, values: true, lock: false as boolean | string[] });
  const [x, setX] = useState(clamp(Math.round(p.angle), 0, 90));
  const [table, setTable] = useState(p.table);

  const c = x === 90 ? 0 : Math.cos(rad(x));
  const sn = x === 0 ? 0 : x === 90 ? 1 : Math.sin(rad(x));
  const tn = x === 90 ? null : x === 45 ? 1 : Math.tan(rad(x));
  useReportState(onState, { angle: x, sin: r4(sn), cos: r4(c), tan: tn === null ? null : r4(tn), table });

  const O: Vec2 = [0, 0], A: Vec2 = [1, 0];
  const P: Vec2 = [c, sn], H: Vec2 = [c, 0];
  const tVisible = tn !== null && tn <= YMAX - 0.05;
  const T: Vec2 = tn !== null ? [1, Math.min(tn, YMAX - 0.05)] : [1, YMAX - 0.05];
  const arcC: Constraint = Object.assign(
    (q: Vec2): Vec2 => {
      const d = clamp(Math.round((Math.atan2(Math.max(q[1], 0), Math.max(q[0], 0)) * 180) / Math.PI), 0, 90);
      return [Math.cos(rad(d)), Math.sin(rad(d))];
    },
    {
      along: (q: Vec2, dir: 1 | -1, step: number): Vec2 => {
        const d = clamp(Math.round((Math.atan2(q[1], q[0]) * 180) / Math.PI) + dir * Math.max(1, Math.round(step)), 0, 90);
        return [Math.cos(rad(d)), Math.sin(rad(d))];
      },
    },
  );
  const onP = (q: Vec2) => setX(clamp(Math.round((Math.atan2(q[1], q[0]) * 180) / Math.PI), 0, 90));

  const rows = [-2, -1, 0, 1, 2].map((k) => x + k).filter((v) => v >= 0 && v <= 90);
  const tanText = tn === null ? "정할 수 없어요" : trig4("tan", x);

  return (
    <WidgetFrame
      hint="사분원 위의 점 P를 끌어 보세요"
      readout={
        <>
          <Readout label="x" tone="ink" emphasis>{`${x}°`}</Readout>
          {p.values && (
            <>
              <Readout label="sin x = PH" tone={TONE_SIN}>{trig4("sin", x)}</Readout>
              <Readout label="cos x = OH" tone={TONE_COS}>{trig4("cos", x)}</Readout>
              <Readout label="tan x = AT" tone={TONE_TAN}>{tanText}</Readout>
            </>
          )}
        </>
      }
      controls={
        !isLocked(p.lock, "slider") || !isLocked(p.lock, "table") ? (
          <div className="flex w-full flex-col gap-3">
            {!isLocked(p.lock, "slider") && <Slider label="각 x" value={x} onChange={setX} min={0} max={90} step={1} unit="°" tone="geometry" />}
            {!isLocked(p.lock, "table") && <Toggle label="삼각비의 표 보기" checked={table} onChange={setTable} tone="geometry" />}
          </div>
        ) : undefined
      }
      footer={
        table ? (
          <table className="w-full max-w-md text-center" style={{ fontVariantNumeric: "tabular-nums" }}>
            <caption className="pb-1 text-left text-xs text-ink-faint">삼각비의 표 (일부, 소수 넷째 자리까지)</caption>
            <thead>
              <tr className="border-b border-line text-ink">
                <th className="py-1 font-semibold">각도</th>
                <th className={`py-1 font-semibold ${toneOf(TONE_SIN).text}`}>사인(sin)</th>
                <th className={`py-1 font-semibold ${toneOf(TONE_COS).text}`}>코사인(cos)</th>
                <th className={`py-1 font-semibold ${toneOf(TONE_TAN).text}`}>탄젠트(tan)</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((v) => (
                <tr key={v} className={v === x ? "bg-sunken font-semibold text-ink" : ""} aria-current={v === x ? "true" : undefined}>
                  <td className="py-1">{v}°</td>
                  <td className="py-1">{trig4("sin", v)}</td>
                  <td className="py-1">{trig4("cos", v)}</td>
                  <td className="py-1">{trig4("tan", v)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>
            <b className="text-ink">OP = OA = 1</b>이라서 <span className={toneOf(TONE_SIN).text}>sin x = PH ÷ OP = PH</span>,{" "}
            <span className={toneOf(TONE_COS).text}>cos x = OH ÷ OP = OH</span>, <span className={toneOf(TONE_TAN).text}>tan x = AT ÷ OA = AT</span>예요.
          </p>
        )
      }
    >
      <Stage xMin={-0.22} xMax={1.5} yMin={-0.24} yMax={YMAX} grid={{ step: 0.5 }} maxHeight={430} label={`반지름 1인 사분원. 각 x ${x}도, sin x ${trig4("sin", x)}, cos x ${trig4("cos", x)}, tan x ${tanText}`}>
        <Segment from={[0, 0]} to={[1.45, 0]} tone="soft" weight={1.5} />
        <Segment from={[0, 0]} to={[0, YMAX - 0.02]} tone="soft" weight={1.5} />
        <Arc center={O} r={1} from={0} to={Math.PI / 2} tone="ink" weight={2} />
        {/* 접선 x = 1 */}
        <Segment from={[1, 0]} to={[1, YMAX - 0.02]} tone="faint" weight={1.25} dashed />
        {/* 반직선 OP를 T까지 */}
        {tn !== null && <Segment from={O} to={T} tone="soft" weight={1.5} dashed={!tVisible} />}
        {x === 90 && <Segment from={O} to={[0, 1]} tone="soft" weight={1.5} />}
        <Segment from={O} to={P} tone="ink" weight={2.5} />
        {/* 세 선분 */}
        {x > 0 && tn !== null && <Segment from={A} to={T} tone={TONE_TAN} weight={5} />}
        <Segment from={O} to={H} tone={TONE_COS} weight={5} />
        {x > 0 && <Segment from={H} to={P} tone={TONE_SIN} weight={5} />}
        {x > 0 && x < 90 && <AngleMark vertex={H} a={O} b={P} radius={11} tone="soft" right />}
        {x > 0 && <AngleMark vertex={O} a={A} b={P} radius={30} tone="ink" label={x >= 12 ? "x" : undefined} right={false} />}
        <SegLabel from={H} to={P} text="sin x" place="w" tone={TONE_SIN} />
        <SegLabel from={O} to={H} text="cos x" place="n" tone={TONE_COS} min={110} />
        {tn !== null && tVisible && <SegLabel from={A} to={T} text="tan x" place="e" tone={TONE_TAN} min={56} />}
        {tn !== null && !tVisible && (
          <Label x={1} y={YMAX - 0.12} place="e" tone={TONE_TAN} size={12} weight="bold">
            ↑ 무대 밖
          </Label>
        )}
        <Point x={1} y={0} tone="ink" />
        {tn !== null && tVisible && x > 0 && <Point x={T[0]} y={T[1]} tone={TONE_TAN} />}
        <Label x={0} y={0} place="sw" weight="bold">O</Label>
        <Label x={1} y={0} place="se" weight="bold">A</Label>
        {x > 3 && x < 87 && <Label x={H[0]} y={0} place="s" gap={10} weight="bold">H</Label>}
        {tn !== null && tVisible && x > 3 && <Label x={1} y={T[1]} place="e" gap={10} weight="bold" tone={TONE_TAN}>T</Label>}
        <Label x={0} y={1} place="w" tone="soft" size={12}>1</Label>
        <Label x={P[0]} y={P[1]} place={x > 60 ? "ne" : "nw"} gap={14} weight="bold">P</Label>
        <DragPoint x={P[0]} y={P[1]} label="점 P" constrain={arcC} keyStep={1} onChange={onP} valueText={() => `각 x ${x}도`} />
      </Stage>
    </WidgetFrame>
  );
}
