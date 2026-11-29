"use client";
/**
 * 가로등과 연석(삼수선 정리): 바닥 α 밖의 점 P(가로등 꼭대기)와 그 수선의 발 O(가로등 밑동),
 * 바닥 위의 직선 l(연석)과 그 위를 움직이는 점 H.
 * H를 옮기며 OH와 l, PH와 l이 이루는 각을 함께 보면, 하나가 90°일 때 다른 하나도 90°가 된다.
 * 삼각형 POH는 늘 O에서 직각이라 PH² = PO² + OH².
 *
 * params
 * - h: PO의 길이(기본 4), d: O에서 l까지의 거리(기본 3), t: H의 처음 위치(l 위, 수선의 발에서 떨어진 정도, 기본 2.5)
 * - tMax(기본 4), tStep(기본 0.5), hMax(기본 6)
 * - lock: true 또는 ["t","h"] (h는 잠그지 않으면 슬라이더가 생긴다. 기본 ["h"])
 * - wall: 삼각형 POH를 색칠할지 처음값(기본 true), wallToggle(기본 true)
 * - angles: 각 표시줄을 보여 줄지(기본 true), lengths: 길이 표시줄(기본 true)
 *
 * onState: { t, h, d, angOH, angPH, PO, OH, PH, PH2, perp }
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Readout, Slider, Toggle, WidgetFrame, clamp, fmtNum, isLocked, useReportState, withDefaults } from "@/widgets/kit";
import { DEG, RotateButtons, useOrbit } from "@/widgets/PrismPyramidViewer";
import { AngleArc, Dot, Poly, RightMark, Seg, SpaceStage, Txt, acuteDeg, fmtDeg, psub, round1, type P3 } from "@/widgets/H3SpaceCubeLines";

export const meta: WidgetMeta = {
  title: "가로등과 연석: 세 수선",
  description: "평면 밖의 점에서 평면과 그 위의 직선에 내린 수선을 보며, 한쪽이 수직이면 다른 쪽도 수직이 되는 것을 확인해요.",
  strand: "geometry",
  lab: true,
};

export interface H3SpaceThreePerpState {
  t: number;
  h: number;
  d: number;
  angOH: number;
  angPH: number;
  PO: number;
  OH: number;
  PH: number;
  PH2: number;
  perp: boolean;
}

const r2 = (x: number) => Math.round(x * 100) / 100;
/** √n 꼴로(정수면 정수로) */
const fmtRoot = (sq: number) => {
  const s = r2(sq);
  const r = Math.sqrt(s);
  if (Math.abs(r - Math.round(r)) < 1e-9) return `${Math.round(r)}`;
  return `√${fmtNum(s)} ≈ ${fmtNum(r, { digits: 2 })}`;
};

export default function H3SpaceThreePerp({ params, onState }: WidgetProps<Record<string, unknown>, H3SpaceThreePerpState>) {
  const p = withDefaults(params, {
    h: 4,
    d: 3,
    t: 2.5,
    tMax: 4,
    tStep: 0.5,
    hMax: 6,
    lock: ["h"] as boolean | string[],
    wall: true,
    wallToggle: true,
    angles: true,
    lengths: true,
  });
  const tMax = clamp(p.tMax, 1, 6);
  const d = clamp(p.d, 1, 5);
  const [t, setT] = useState(() => clamp(p.t, -tMax, tMax));
  const [h, setH] = useState(() => clamp(p.h, 1, p.hMax));
  const [wall, setWall] = useState(p.wall);
  const orbit = useOrbit({ yaw: -62 * DEG, pitch: 24 * DEG }, { pitchMin: 5 * DEG, pitchMax: 85 * DEG });

  const O: P3 = [0, 0, 0];
  const P: P3 = [0, 0, h];
  const H: P3 = [d, t, 0];
  const lDir: P3 = [0, 1, 0];
  const angOH = round1(acuteDeg(psub(O, H), lDir));
  const angPH = round1(acuteDeg(psub(P, H), lDir));
  const OH2 = d * d + t * t;
  const PH2 = r2(h * h + OH2);
  const perp = t === 0;
  useReportState(onState, { t, h, d, angOH, angPH, PO: h, OH: r2(Math.sqrt(OH2)), PH: r2(Math.sqrt(PH2)), PH2, perp });

  const Y = tMax + 1;
  const floor: P3[] = [
    [-1.2, -Y, 0],
    [d + 1.6, -Y, 0],
    [d + 1.6, Y, 0],
    [-1.2, Y, 0],
  ];
  const lockT = isLocked(p.lock, "t");
  const lockH = isLocked(p.lock, "h");
  const along: P3 = t >= 0 ? [0, -1, 0] : [0, 1, 0]; // H에서 l을 따라 수선의 발 쪽(각을 그릴 쪽)
  const showArcs = !perp && p.angles;

  return (
    <WidgetFrame
      hint="슬라이더로 연석 위의 점 H를 옮겨 보세요. 그림을 끌면 돌려 볼 수 있어요"
      readout={
        <>
          {p.angles && (
            <>
              <Readout label="초록 OH와 l" tone="geometry" emphasis={angOH === 90}>
                {fmtDeg(angOH)}
              </Readout>
              <Readout label="분홍 PH와 l" tone="data" emphasis={angPH === 90}>
                {fmtDeg(angPH)}
              </Readout>
            </>
          )}
          {p.lengths && (
            <>
              <Readout label="PO">{fmtNum(h)}</Readout>
              <Readout label="OH">{fmtRoot(OH2)}</Readout>
              <Readout label="PH" tone="data" emphasis>
                {fmtRoot(PH2)}
              </Readout>
            </>
          )}
          {perp && (
            <Readout tone="good" emphasis>
              OH ⊥ l 이고 PH ⊥ l 이에요
            </Readout>
          )}
        </>
      }
      controls={
        <>
          {!lockT && <Slider label="점 H 옮기기" value={t} onChange={setT} min={-tMax} max={tMax} step={p.tStep} tone="data" />}
          {!lockH && <Slider label="높이 PO" value={h} onChange={setH} min={1} max={p.hMax} step={0.5} tone="gold" />}
          {p.wallToggle && <Toggle label="삼각형 POH 칠하기" checked={wall} onChange={setWall} />}
          <RotateButtons rotate={orbit.rotate} />
        </>
      }
    >
      <SpaceStage
        orbit={orbit}
        radius={Math.max(4.3, h * 0.75 + 1.5)}
        center={[d / 2, 0, h / 2.6]}
        label={`바닥 위 직선 l과 바닥 밖의 점 P. OH와 l이 ${fmtDeg(angOH)}, PH와 l이 ${fmtDeg(angPH)}.`}
      >
        {(pr) => (
          <>
            <Poly pr={pr} pts={floor} cls="fill-strand-geometry-soft" op={0.6} stroke="stroke-strand-geometry" w={1} />
            <Txt pr={pr} p={floor[1]} away={[d / 2, 0, 0]} off={16} cls="fill-strand-geometry" size={12}>
              바닥 α
            </Txt>
            {wall && <Poly pr={pr} pts={[P, O, H]} cls="fill-gold" op={0.18} />}
            {/* 직선 l(연석) */}
            <Seg pr={pr} a={[d, -Y, 0]} b={[d, Y, 0]} cls="stroke-strand-function" w={3.5} />
            <Txt pr={pr} p={[d, Y, 0]} dx={6} dy={-12} cls="fill-strand-function">
              l
            </Txt>
            {/* 세 수선 */}
            <Seg pr={pr} a={O} b={H} cls="stroke-strand-geometry" w={3} />
            <Seg pr={pr} a={P} b={H} cls="stroke-strand-data" w={3} />
            <Seg pr={pr} a={O} b={P} cls="stroke-gold" w={5} />
            <RightMark pr={pr} at={O} u={[0, 0, 1]} v={psub(H, O)} s={0.38} cls="stroke-gold" />
            {perp ? (
              <>
                <RightMark pr={pr} at={H} u={psub(O, H)} v={[0, 1, 0]} s={0.38} cls="stroke-strand-geometry" />
                <RightMark pr={pr} at={H} u={psub(P, H)} v={[0, 1, 0]} s={0.38} cls="stroke-strand-data" />
              </>
            ) : (
              showArcs && (
                <>
                  <AngleArc pr={pr} at={H} u={psub(O, H)} v={along} r={0.55} cls="stroke-strand-geometry" />
                  <AngleArc pr={pr} at={H} u={psub(P, H)} v={along} r={0.85} cls="stroke-strand-data" />
                </>
              )
            )}
            <Dot pr={pr} p={O} r={4.5} />
            <Dot pr={pr} p={P} r={5} cls="fill-gold" />
            <Dot pr={pr} p={H} r={5} cls="fill-strand-data" />
            <Txt pr={pr} p={O} dx={-12} dy={10}>
              O
            </Txt>
            <Txt pr={pr} p={P} dy={-14} cls="fill-gold">
              P
            </Txt>
            <Txt pr={pr} p={H} dx={12} dy={12} cls="fill-strand-data">
              H
            </Txt>
          </>
        )}
      </SpaceStage>
    </WidgetFrame>
  );
}
