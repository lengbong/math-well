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
  Stage,
  Toggle,
  WidgetFrame,
  clamp,
  fmtNum,
  gcd,
  isLocked,
  onHorizontal,
  useReportState,
  withDefaults,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "그림자로 높이 재기",
  description: "같은 시각에 막대와 나무에 생기는 그림자를 비교해요. 해의 높이가 바뀌어도 변하지 않는 것을 찾아 나무의 높이를 알아내요.",
  strand: "geometry",
  lab: true,
};

/**
 * params
 * - tree: 나무의 높이(m). 기본 6
 * - stick: 막대의 높이(m). 기본 2
 * - shadow: 막대 그림자의 처음 길이(m, 0.5 간격). 기본 3
 * - reveal: 나무의 높이를 처음부터 보일지. 기본 false
 * - lock: true | ["reveal", "sun"] — reveal: 높이 보기 스위치 숨김, sun: 그림자 고정
 *
 * onState: { stick, stickShadow, tree, treeShadow, revealed }
 */
type Params = { tree?: number; stick?: number; shadow?: number; reveal?: boolean; lock?: boolean | string[] };
export type ShadowHeightFinderState = { stick: number; stickShadow: number; tree: number; treeShadow: number; revealed: boolean };

const TX = 1.2, SX = 13.5;

export default function ShadowHeightFinder({ params, onState }: WidgetProps<Params, ShadowHeightFinderState>) {
  const p = withDefaults(params, { tree: 6, stick: 2, shadow: 3, reveal: false, lock: false as boolean | string[] });
  const tree = clamp(p.tree, 3, 6.5), stick = clamp(p.stick, 1, 3);
  const sMax = Math.min(5, Math.floor(((11.5 * stick) / tree) * 2) / 2);
  const [s, setS] = useState(clamp(Math.round(p.shadow * 2) / 2, 1, sMax));
  const [revealed, setRevealed] = useState(p.reveal);
  const treeShadow = (tree * s) / stick;
  useReportState(onState, { stick, stickShadow: s, tree, treeShadow, revealed });

  const m = (x: number) => `${fmtNum(x)} m`;
  const g = gcd(Math.round(stick * 2), Math.round(s * 2)) || 1;
  const ratio = `${Math.round(stick * 2) / g} : ${Math.round(s * 2) / g}`;
  const T: Vec2 = [TX, tree], Tt: Vec2 = [TX + treeShadow, 0];
  const S: Vec2 = [SX, stick], St: Vec2 = [SX + s, 0];
  const back = (top: Vec2, tip: Vec2, k: number): Vec2 => [top[0] - (tip[0] - top[0]) * k, top[1] + top[1] * k];

  return (
    <WidgetFrame
      hint="막대 그림자의 끝을 끌어 해의 높이를 바꿔 보세요"
      readout={
        <>
          <Readout label="막대의 높이 : 그림자" tone="geometry" emphasis>
            {m(stick)} : {m(s)} = {ratio}
          </Readout>
          <Readout label="나무의 높이 : 그림자" tone="good" emphasis>
            {revealed ? `${m(tree)} : ${m(treeShadow)} = ${ratio}` : `? : ${m(treeShadow)}`}
          </Readout>
        </>
      }
      controls={!isLocked(p.lock, "reveal") && <Toggle label="나무의 높이 확인하기" checked={revealed} onChange={setRevealed} tone="good" />}
    >
      <Stage xMin={0} xMax={19.5} yMin={-1.5} yMax={7.6} maxHeight={300} label={`높이 ${m(stick)}인 막대의 그림자 ${m(s)}, 나무의 그림자 ${m(treeShadow)}`}>
        <Segment from={[0.2, 0]} to={[19.3, 0]} tone="soft" weight={1.5} />
        {/* 햇빛 */}
        <Segment from={back(T, Tt, 0.12)} to={Tt} tone="gold" weight={1.5} dashed />
        <Segment from={back(S, St, 0.6)} to={St} tone="gold" weight={1.5} dashed />
        {/* 그림자 */}
        <Segment from={[TX, 0]} to={Tt} tone="ink" weight={6} opacity={0.3} />
        <Segment from={[SX, 0]} to={St} tone="ink" weight={6} opacity={0.3} />
        {/* 나무 */}
        <Segment from={[TX, 0]} to={[TX, tree * 0.45]} tone="ink" weight={5} />
        <Polygon points={[[TX - 1, tree * 0.3], [TX + 1, tree * 0.3], T]} tone="good" weight={2} fillOpacity={0.35} />
        {/* 막대 */}
        <Segment from={[SX, 0]} to={S} tone="geometry" weight={5} />
        <AngleMark vertex={Tt} a={[TX, 0]} b={T} radius={22} tone="gold" right={false} />
        <AngleMark vertex={St} a={[SX, 0]} b={S} radius={22} tone="gold" right={false} />
        <AngleMark vertex={[TX, 0]} a={Tt} b={T} radius={12} tone="soft" />
        <AngleMark vertex={[SX, 0]} a={St} b={S} radius={12} tone="soft" />
        <Label x={TX} y={tree / 2} place="e" tone="good" weight="bold" gap={30}>{revealed ? m(tree) : "? m"}</Label>
        <Label x={SX} y={stick / 2} place="w" tone="geometry" weight="bold">{m(stick)}</Label>
        <Label x={TX + treeShadow / 2} y={0} place="s" tone="ink">{m(treeShadow)}</Label>
        <Label x={SX + s / 2} y={0} place="s" tone="ink" gap={14}>{m(s)}</Label>
        {!isLocked(p.lock, "sun") && (
          <DragPoint
            x={St[0]}
            y={0}
            label="막대 그림자의 끝"
            snap={[0.5, 0]}
            constrain={onHorizontal(0, SX + 1, SX + sMax)}
            tone="gold"
            onChange={(q) => setS(clamp(Math.round((q[0] - SX) * 2) / 2, 1, sMax))}
            valueText={() => `막대 그림자 ${m(s)}, 나무 그림자 ${m(treeShadow)}`}
            aria={{ now: s, min: 1, max: sMax }}
          />
        )}
      </Stage>
    </WidgetFrame>
  );
}
