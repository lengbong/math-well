"use client";
/**
 * 바닥에 세운 막대와 펼치는 두 판.
 *
 * mode "pole": 바닥(평면) 위의 점 O에 막대(직선)를 세운다. 막대를 앞뒤·좌우로 기울이며
 *   바닥 위의 빨강·파랑 두 직선, 그리고 마음대로 돌리는 회색 직선과 이루는 각을 본다.
 *   빨강·파랑과 모두 90°이면 회색 선을 어떻게 돌려도 90°다(직선과 평면의 수직).
 * mode "hinge": 교선(경첩)을 공유하는 두 반평면을 노트북처럼 펼친다. 교선 위의 점 O에서
 *   각 판 위에 교선과 수직인 반직선을 그어 그 사잇각(이면각의 크기)을 잰다. 두 평면이 이루는 각은
 *   이면각 θ와 180° − θ 가운데 크지 않은 쪽(0° ~ 90°)이다(교과서 정의). '비스듬히 긋기'를 켜면
 *   교선과 45°로 그은 두 반직선의 사잇각이 이면각과 달라지는 것을 볼 수 있다.
 *
 * params
 * - mode: "pole" | "hinge" (기본 "pole")
 * - tx, ty: 막대를 앞뒤·좌우로 기울인 각(도, 기본 20, −15), tiltMax(기본 45), tiltStep(기본 5)
 * - phi: 회색 선의 방향(도, 기본 120), gray: 회색 선을 보여 줄지(기본 true)
 * - blue: 파랑 선이 빨강 선과 이루는 각(도, 기본 60)
 * - shadow: 막대의 그림자(바닥에 수직으로 비친 모양) 처음값(기본 false), shadowToggle(기본 false)
 * - theta: 이면각 처음값(도, 기본 120), thetaStep(기본 5)
 * - slant: 비스듬히 긋기 처음값(기본 false), slantToggle(기본 true)
 * - lock: true 또는 ["tx","ty","phi","theta"]
 *
 * onState:
 * - pole: { mode, tx, ty, phi, angRed, angBlue, angGray, upright }
 * - hinge: { mode, theta, angle(두 평면이 이루는 각), slant, slantAngle }
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Readout, Slider, Toggle, WidgetFrame, clamp, isLocked, useReportState, withDefaults } from "@/widgets/kit";
import { DEG, RotateButtons, useOrbit } from "@/widgets/PrismPyramidViewer";
import {
  AngleArc,
  Dot,
  Poly,
  RightMark,
  Seg,
  SpaceStage,
  TEXTBOOK_VIEW,
  Txt,
  acuteDeg,
  angleDeg3,
  fmtDeg,
  padd,
  pmul,
  punit,
  round1,
  type P3,
} from "@/widgets/H3SpaceCubeLines";

export const meta: WidgetMeta = {
  title: "바닥에 세운 막대와 펼치는 판",
  description: "막대를 기울이며 바닥의 직선들과 이루는 각을 보고, 두 판을 펼치며 두 평면이 이루는 각을 재요.",
  strand: "geometry",
  lab: true,
};

export type H3SpacePoleFloorState =
  | { mode: "pole"; tx: number; ty: number; phi: number; angRed: number; angBlue: number; angGray: number; upright: boolean }
  | { mode: "hinge"; theta: number; angle: number; slant: boolean; slantAngle: number };

const dirAt = (deg: number): P3 => [Math.cos(deg * DEG), Math.sin(deg * DEG), 0];

export default function H3SpacePoleFloor({ params, onState }: WidgetProps<Record<string, unknown>, H3SpacePoleFloorState>) {
  const p = withDefaults(params, {
    mode: "pole" as string,
    tx: 20,
    ty: -15,
    tiltMax: 45,
    tiltStep: 5,
    phi: 120,
    gray: true,
    blue: 60,
    shadow: false,
    shadowToggle: false,
    theta: 120,
    thetaStep: 5,
    slant: false,
    slantToggle: true,
    lock: false as boolean | string[],
  });
  const mode = p.mode === "hinge" ? "hinge" : "pole";
  return mode === "pole" ? <Pole p={p} onState={onState} /> : <Hinge p={p} onState={onState} />;
}

type P = {
  tx: number;
  ty: number;
  tiltMax: number;
  tiltStep: number;
  phi: number;
  gray: boolean;
  blue: number;
  shadow: boolean;
  shadowToggle: boolean;
  theta: number;
  thetaStep: number;
  slant: boolean;
  slantToggle: boolean;
  lock: boolean | string[];
};

/* ─────────────── 막대 ─────────────── */

function Pole({ p, onState }: { p: P; onState?: (s: H3SpacePoleFloorState) => void }) {
  const tmax = clamp(p.tiltMax, 5, 80);
  const [tx, setTx] = useState(() => clamp(p.tx, -tmax, tmax));
  const [ty, setTy] = useState(() => clamp(p.ty, -tmax, tmax));
  const [phi, setPhi] = useState(() => clamp(p.phi, 0, 180));
  const [shadow, setShadow] = useState(p.shadow);
  const orbit = useOrbit(TEXTBOOK_VIEW, { pitchMin: 5 * DEG, pitchMax: 85 * DEG });

  const d = punit([Math.tan(tx * DEG), Math.tan(ty * DEG), 1]);
  const red: P3 = [1, 0, 0];
  const blue = dirAt(p.blue);
  const gray = dirAt(phi);
  const angRed = round1(acuteDeg(d, red));
  const angBlue = round1(acuteDeg(d, blue));
  const angGray = round1(acuteDeg(d, gray));
  const upright = tx === 0 && ty === 0;
  useReportState(onState, { mode: "pole", tx, ty, phi, angRed, angBlue, angGray, upright });

  const O: P3 = [0, 0, 0];
  const L = 3;
  const top = pmul(d, L);
  const foot: P3 = [top[0], top[1], 0];
  const R = 3;
  const floor: P3[] = [
    [R, -R, 0],
    [R, R, 0],
    [-R, R, 0],
    [-R, -R, 0],
  ];
  const lineEnds = (u: P3, r = 2.9): [P3, P3] => [pmul(u, -r), pmul(u, r)];

  const lockT = isLocked(p.lock, "tx");
  const lockY = isLocked(p.lock, "ty");
  const lockP = isLocked(p.lock, "phi");

  return (
    <WidgetFrame
      hint="슬라이더로 막대를 기울여 보세요. 그림을 끌면 돌려 볼 수 있어요"
      readout={
        <>
          <Readout label="막대와 빨강 선" tone="bad" emphasis={angRed === 90}>
            {fmtDeg(angRed)}
          </Readout>
          <Readout label="막대와 파랑 선" tone="function" emphasis={angBlue === 90}>
            {fmtDeg(angBlue)}
          </Readout>
          {p.gray && (
            <Readout label="막대와 회색 선" tone="soft" emphasis={angGray === 90}>
              {fmtDeg(angGray)}
            </Readout>
          )}
          {upright && (
            <Readout tone="good" emphasis>
              막대가 바닥에 수직이에요
            </Readout>
          )}
        </>
      }
      controls={
        <>
          {!lockT && <Slider label="앞뒤로 기울기" value={tx} onChange={setTx} min={-tmax} max={tmax} step={p.tiltStep} unit="°" />}
          {!lockY && <Slider label="좌우로 기울기" value={ty} onChange={setTy} min={-tmax} max={tmax} step={p.tiltStep} unit="°" tone="algebra" />}
          {p.gray && !lockP && <Slider label="회색 선 돌리기" value={phi} onChange={setPhi} min={0} max={180} step={15} unit="°" tone="geometry" />}
          {p.shadowToggle && <Toggle label="막대의 그림자 보기" checked={shadow} onChange={setShadow} />}
          <RotateButtons rotate={orbit.rotate} />
        </>
      }
    >
      <SpaceStage orbit={orbit} radius={3.6} center={[0, 0, 1.1]} label={`바닥에 세운 막대. 빨강 선과 ${fmtDeg(angRed)}, 파랑 선과 ${fmtDeg(angBlue)}.`}>
        {(pr) => {
          const [r1, r2] = lineEnds(red);
          const [b1, b2] = lineEnds(blue);
          const [g1, g2] = lineEnds(gray);
          const marks: [P3, number, string][] = [
            [red, angRed, "stroke-bad"],
            [blue, angBlue, "stroke-strand-function"],
          ];
          if (p.gray) marks.push([gray, angGray, "stroke-ink-soft"]);
          return (
            <>
              <Poly pr={pr} pts={floor} cls="fill-strand-geometry-soft" op={0.7} stroke="stroke-strand-geometry" w={1.2} />
              <Txt pr={pr} p={[R, R, 0]} dx={-14} dy={-10} cls="fill-strand-geometry" size={12}>
                바닥 α
              </Txt>
              <Seg pr={pr} a={r1} b={r2} cls="stroke-bad" w={2.5} />
              <Seg pr={pr} a={b1} b={b2} cls="stroke-strand-function" w={2.5} />
              {p.gray && <Seg pr={pr} a={g1} b={g2} cls="stroke-ink-soft" w={2} dashed />}
              {shadow && (
                <>
                  <Seg pr={pr} a={O} b={foot} cls="stroke-ink" w={5} op={0.35} />
                  <Seg pr={pr} a={top} b={foot} cls="stroke-gold" w={1.2} dashed />
                </>
              )}
              {marks.map(([u, ang, cls], i) => {
                // 막대 쪽으로 향한 바닥 방향을 골라 직각 표시를 막대 곁에 그린다
                const s = d[0] * u[0] + d[1] * u[1] >= 0 ? u : pmul(u, -1);
                return ang === 90 ? <RightMark key={i} pr={pr} at={O} u={s} v={d} s={0.42} cls={cls} /> : null;
              })}
              <Seg pr={pr} a={O} b={top} cls="stroke-gold" w={6} />
              <Dot pr={pr} p={top} r={5} cls="fill-gold" />
              <Dot pr={pr} p={O} r={4} cls="fill-ink" />
              <Txt pr={pr} p={O} dx={-12} dy={12}>
                O
              </Txt>
              <Txt pr={pr} p={top} dy={-14} cls="fill-gold">
                막대
              </Txt>
              <Txt pr={pr} p={r2} dy={14} cls="fill-bad" size={12}>
                빨강
              </Txt>
              <Txt pr={pr} p={b2} dy={14} cls="fill-strand-function" size={12}>
                파랑
              </Txt>
              {p.gray && (
                <Txt pr={pr} p={padd(g2, [0, 0, 0])} dy={14} cls="fill-ink-soft" size={12}>
                  회색
                </Txt>
              )}
            </>
          );
        }}
      </SpaceStage>
    </WidgetFrame>
  );
}

/* ─────────────── 펼치는 두 판(이면각) ─────────────── */

function Hinge({ p, onState }: { p: P; onState?: (s: H3SpacePoleFloorState) => void }) {
  const [theta, setTheta] = useState(() => clamp(p.theta, 0, 180));
  const [slant, setSlant] = useState(p.slant);
  const orbit = useOrbit({ yaw: -64 * DEG, pitch: 18 * DEG }, { pitchMin: -30 * DEG, pitchMax: 85 * DEG });

  const t = theta * DEG;
  const nA: P3 = [1, 0, 0];
  const nB: P3 = [Math.cos(t), 0, Math.sin(t)];
  const e: P3 = [0, 1, 0];
  const c45 = Math.SQRT1_2;
  const sA = padd(pmul(nA, c45), pmul(e, c45));
  const sB = padd(pmul(nB, c45), pmul(e, c45));
  const slantAngle = round1(angleDeg3(sA, sB));
  const angle = Math.min(theta, 180 - theta);
  useReportState(onState, { mode: "hinge", theta, angle, slant, slantAngle });

  const U = 3,
    V = 2.4;
  const plate = (n: P3): P3[] => [
    [0, -V, 0],
    [0, V, 0],
    padd(pmul(n, U), [0, V, 0]),
    padd(pmul(n, U), [0, -V, 0]),
  ];
  const O: P3 = [0, 0, 0];
  const r = 2.3;
  const lockTh = isLocked(p.lock, "theta");

  return (
    <WidgetFrame
      hint="슬라이더로 판을 펼쳐 보세요. 그림을 끌면 돌려 볼 수 있어요"
      readout={
        <>
          <Readout label="이면각 ∠AOB" tone="gold" emphasis>
            {fmtDeg(theta)}
          </Readout>
          <Readout label="두 평면이 이루는 각" tone="brand" emphasis>
            {theta > 90 ? `${fmtDeg(angle)} (= 180° − ${fmtDeg(theta)})` : fmtDeg(angle)}
          </Readout>
          {slant && (
            <Readout label="비스듬한 두 반직선의 사잇각" tone="data">
              {fmtDeg(slantAngle)}
            </Readout>
          )}
        </>
      }
      controls={
        <>
          {!lockTh && <Slider label="판 펼치기" value={theta} onChange={setTheta} min={0} max={180} step={p.thetaStep} unit="°" tone="gold" />}
          {p.slantToggle && <Toggle label="교선과 비스듬히 긋기(45°)" checked={slant} onChange={setSlant} />}
          <RotateButtons rotate={orbit.rotate} />
        </>
      }
    >
      <SpaceStage orbit={orbit} radius={3.3} center={[0.6, 0, 1.1]} label={`교선을 공유하는 두 판. 이면각 ${fmtDeg(theta)}, 두 평면이 이루는 각 ${fmtDeg(angle)}.`}>
        {(pr) => {
          const A = pmul(nA, r);
          const B = pmul(nB, r);
          const SA = pmul(sA, r * 1.25);
          const SB = pmul(sB, r * 1.25);
          return (
            <>
              <Poly pr={pr} pts={plate(nA)} cls="fill-strand-geometry-soft" op={0.75} stroke="stroke-strand-geometry" />
              <Poly pr={pr} pts={plate(nB)} cls="fill-strand-function-soft" op={0.6} stroke="stroke-strand-function" />
              <Txt pr={pr} p={padd(pmul(nA, U), [0, -V, 0])} dx={4} dy={14} cls="fill-strand-geometry" size={12}>
                평면 α
              </Txt>
              <Txt pr={pr} p={padd(pmul(nB, U), [0, -V, 0])} dy={-12} cls="fill-strand-function" size={12}>
                평면 β
              </Txt>
              <Seg pr={pr} a={[0, -V - 0.5, 0]} b={[0, V + 0.5, 0]} cls="stroke-ink" w={3} />
              <Txt pr={pr} p={[0, V + 0.5, 0]} dx={10} dy={-10} size={12}>
                교선 l
              </Txt>
              {/* 교선에 수직인 두 반직선 */}
              <Seg pr={pr} a={O} b={A} cls="stroke-strand-geometry" w={3.5} />
              <Seg pr={pr} a={O} b={B} cls="stroke-strand-function" w={3.5} />
              <RightMark pr={pr} at={O} u={e} v={nA} s={0.3} cls="stroke-strand-geometry" />
              <RightMark pr={pr} at={O} u={e} v={nB} s={0.3} cls="stroke-strand-function" />
              {theta > 0 && theta < 180 && theta !== 90 && <AngleArc pr={pr} at={O} u={nA} v={nB} r={0.85} cls="stroke-gold" fill="fill-gold" label={fmtDeg(theta)} labelCls="fill-gold" />}
              {theta === 90 && <RightMark pr={pr} at={O} u={nA} v={nB} s={0.45} cls="stroke-gold" />}
              {slant && (
                <>
                  <Seg pr={pr} a={O} b={SA} cls="stroke-strand-data" w={2.5} dashed />
                  <Seg pr={pr} a={O} b={SB} cls="stroke-strand-data" w={2.5} dashed />
                  <AngleArc pr={pr} at={O} u={sA} v={sB} r={1.5} cls="stroke-strand-data" />
                </>
              )}
              <Dot pr={pr} p={O} r={4} />
              <Txt pr={pr} p={O} dx={-12} dy={10}>
                O
              </Txt>
              <Txt pr={pr} p={A} dy={14} cls="fill-strand-geometry">
                A
              </Txt>
              <Txt pr={pr} p={B} dy={-12} cls="fill-strand-function">
                B
              </Txt>
            </>
          );
        }}
      </SpaceStage>
    </WidgetFrame>
  );
}
