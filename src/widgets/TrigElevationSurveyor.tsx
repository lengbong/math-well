"use client";
import { useState, type ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  AngleMark,
  DragPoint,
  Label,
  Point,
  Polygon,
  Readout,
  Segment,
  Slider,
  Stage,
  Toggle,
  WidgetFrame,
  clamp,
  fmtNum,
  isLocked,
  onHorizontal,
  useReportState,
  useStage,
  withDefaults,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "올려본각으로 높이 재기",
  description: "건물에서 떨어진 거리와 꼭대기를 올려본각을 맞춰 봐요. 거리 × tan(올려본각) + 눈높이가 시선이 건물에 닿는 높이예요.",
  strand: "geometry",
  lab: true,
};

/**
 * 건물은 오른쪽에 고정. 관측자(왼쪽)를 끌어 건물까지의 거리 d(m, 1 간격)를 바꾸고, 슬라이더로 올려본각 θ(1° 간격)를 바꾼다.
 * 시선이 건물에 닿는 높이 = 눈높이 + d × tan θ (tan θ는 삼각비의 표처럼 소수 넷째 자리까지 반올림한 값).
 * params
 * - height: 건물의 실제 높이(m, 10~28). 기본 1.5 + 30 × tan 35°(약 22.5)
 * - eye: 눈높이(m). 기본 1.5
 * - d: 처음 거리(8~40). 기본 20
 * - theta: 처음 올려본각(1~80). 기본 20
 * - tol: 꼭대기를 겨냥했다고 볼 허용 오차(m). 기본 0.3
 * - reveal: 건물의 실제 높이를 처음부터 보일지. 기본 false
 * - lock: true | ["d", "theta", "reveal"]
 *
 * onState: { d, theta, tan, hit, height, aimed, revealed }
 *   tan = 표의 tan θ, hit = 시선이 건물에 닿는 높이, aimed = |hit − height| ≤ tol
 */
type Params = { height?: number; eye?: number; d?: number; theta?: number; tol?: number; reveal?: boolean; lock?: boolean | string[] };
export type TrigElevationSurveyorState = { d: number; theta: number; tan: number; hit: number; height: number; aimed: boolean; revealed: boolean };

const TX = 44; // 건물의 왼쪽 벽
const TW = 4;
const rad = (d: number) => (d * Math.PI) / 180;
const tan4 = (t: number) => Math.round(Math.tan(rad(t)) * 1e4) / 1e4;

function Clip({ children }: { children: ReactNode }) {
  const s = useStage();
  return <g clipPath={`url(#${s.clipId})`}>{children}</g>;
}

export default function TrigElevationSurveyor({ params, onState }: WidgetProps<Params, TrigElevationSurveyorState>) {
  const p = withDefaults(params, {
    height: 1.5 + 30 * Math.tan(rad(35)),
    eye: 1.5,
    d: 20,
    theta: 20,
    tol: 0.3,
    reveal: false,
    lock: false as boolean | string[],
  });
  const H = clamp(p.height, 10, 28);
  const eye = clamp(p.eye, 1, 2);
  const [d, setD] = useState(clamp(Math.round(p.d), 8, 40));
  const [theta, setTheta] = useState(clamp(Math.round(p.theta), 1, 80));
  const [revealed, setRevealed] = useState(p.reveal);
  const tn = tan4(theta);
  const hit = eye + d * tn;
  const aimed = Math.abs(hit - H) <= p.tol + 1e-9;
  useReportState(onState, { d, theta, tan: tn, hit: Math.round(hit * 1e4) / 1e4, height: Math.round(H * 1e4) / 1e4, aimed, revealed });

  const ox = TX - d;
  const E: Vec2 = [ox, eye];
  const F: Vec2 = [TX, eye];
  const Hit: Vec2 = [TX, hit];
  const yTop = 30;
  const far: Vec2 = [ox + 60 * Math.cos(rad(theta)), eye + 60 * Math.sin(rad(theta))];
  const m = (x: number) => `${fmtNum(x, { digits: 2 })} m`;
  const status = aimed ? "꼭대기를 정확히 보고 있어요" : hit > H ? "시선이 꼭대기보다 위를 지나요" : "시선이 건물 벽에 닿아요(꼭대기보다 아래)";

  return (
    <WidgetFrame
      hint="사람을 끌어 거리를, 슬라이더로 올려본각을 바꿔 보세요"
      readout={
        <>
          <Readout label="거리" tone="algebra">{`${d} m`}</Readout>
          <Readout label="올려본각" tone="geometry">{`${theta}°`}</Readout>
          <Readout label={`tan ${theta}° (표)`} tone="gold">{tn.toFixed(4)}</Readout>
          <Readout label="시선이 닿는 높이" tone={aimed ? "good" : "ink"} emphasis>
            {`${fmtNum(eye)} + ${d} × ${tn.toFixed(4)} ≈ ${m(hit)}`}
          </Readout>
          <Readout tone={aimed ? "good" : hit > H ? "bad" : "soft"} emphasis={aimed}>
            {aimed ? `✓ ${status}` : status}
          </Readout>
          {revealed && <Readout label="실제 높이" tone="good">{`약 ${fmtNum(H, { digits: 1 })} m`}</Readout>}
        </>
      }
      controls={
        <div className="flex w-full flex-col gap-3">
          {!isLocked(p.lock, "theta") && <Slider label="올려본각" value={theta} onChange={setTheta} min={1} max={80} step={1} unit="°" tone="geometry" />}
          {!isLocked(p.lock, "reveal") && <Toggle label="건물의 실제 높이 보기" checked={revealed} onChange={setRevealed} tone="good" />}
          <p className="text-sm text-ink-soft">눈높이 {fmtNum(eye)} m · 시선이 건물에 닿는 높이 = (눈높이) + (거리) × tan(올려본각)</p>
        </div>
      }
    >
      <Stage xMin={-1} xMax={TX + TW + 1.5} yMin={-3.2} yMax={yTop} maxHeight={360} label={`건물에서 ${d} m 떨어진 곳에서 올려본각 ${theta}도로 바라봐요. 시선이 닿는 높이 ${m(hit)}`}>
        {/* 땅 */}
        <Segment from={[-1, 0]} to={[TX + TW + 1.5, 0]} tone="soft" weight={2} />
        {/* 건물 */}
        <Polygon points={[[TX, 0], [TX + TW, 0], [TX + TW, H], [TX, H]] as Vec2[]} tone="ink" weight={1.5} fillOpacity={0.12} />
        {[0.25, 0.5, 0.75].map((f) => (
          <Segment key={f} from={[TX + 0.8, H * f]} to={[TX + TW - 0.8, H * f]} tone="faint" weight={1} />
        ))}
        <Point x={TX} y={H} tone={aimed ? "good" : "ink"} radius={4} />
        <Label x={TX + TW} y={H} place="ne" weight="bold" size={13}>
          꼭대기
        </Label>
        {/* 시선 */}
        <Clip>
          <Segment from={E} to={hit <= H ? Hit : far} tone={aimed ? "good" : "geometry"} weight={2.5} dashed={!aimed} />
        </Clip>
        <Segment from={E} to={F} tone="algebra" weight={1.5} dashed />
        {hit <= yTop && <Segment from={F} to={Hit} tone="gold" weight={3.5} />}
        {hit <= yTop && <Point x={TX} y={hit} tone={aimed ? "good" : "gold"} radius={4.5} />}
        <AngleMark vertex={E} a={F} b={far} radius={34} tone="geometry" label={`${theta}°`} right={false} />
        {/* 사람 */}
        <Segment from={[ox, 0]} to={[ox, eye]} tone="ink" weight={3} />
        <Point x={ox} y={eye} tone="ink" radius={4} />
        <Label x={(ox + TX) / 2} y={0} place="s" tone="algebra" size={12} weight="bold">{`${d} m`}</Label>
        <DragPoint
          x={ox}
          y={0}
          label="관측자"
          constrain={onHorizontal(0, TX - 40, TX - 8)}
          snap={1}
          keyStep={1}
          onChange={(q) => setD(clamp(Math.round(TX - q[0]), 8, 40))}
          disabled={isLocked(p.lock, "d")}
          valueText={() => `건물까지 ${d} m`}
        />
      </Stage>
    </WidgetFrame>
  );
}
