"use client";
/**
 * 한낮의 그림자(정사영): 빛이 바닥에 수직으로 내리쬘 때 바닥에 생기는 그림자를 본다.
 *
 * mode "segment": 바닥의 점 A에 한 끝을 둔 막대 AB를 θ만큼 세운다. 그림자 AB'의 길이 = AB × cos θ.
 * mode "plate": 바닥 위의 경첩(교선)에 붙은 판을 θ만큼 들어 올린다. θ는 판과 바닥이 이루는 각.
 *   그림자는 경첩에 수직인 방향으로만 cos θ배 줄어 넓이가 S × cos θ가 된다.
 *
 * params
 * - mode: "segment" | "plate" (기본 "plate")
 * - theta: 처음 각(도, 기본 30), step(기본 5)
 * - L: 막대 길이(기본 4)
 * - shape: "rect" | "triangle" | "circle" (기본 "rect"), shapes: 고를 수 있는 모양 목록(기본 [shape])
 * - rays: 빛줄기(수직 점선) 보이기(기본 true)
 * - cos: cos θ 값을 보여 줄지(기본 true)
 * - lock: true 또는 ["theta"]
 *
 * onState: { mode, theta, cos, L, shadowLen, shape, S, Sp, ratio }
 *   (segment이면 S·Sp·ratio는 길이 기준: S = L, Sp = 그림자 길이)
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Readout, Segmented, Slider, WidgetFrame, clamp, fmtNum, isLocked, useReportState, withDefaults } from "@/widgets/kit";
import { DEG, RotateButtons, useOrbit } from "@/widgets/PrismPyramidViewer";
import { AngleArc, Dot, Path3, Poly, RightMark, Seg, SpaceStage, Txt, padd, type P3 } from "@/widgets/H3SpaceCubeLines";

export const meta: WidgetMeta = {
  title: "한낮의 그림자: 정사영",
  description: "막대와 판을 기울이며 바닥에 수직으로 비친 그림자의 길이와 넓이가 cos θ배가 되는 것을 확인해요.",
  strand: "geometry",
  lab: true,
};

export interface H3SpaceShadowState {
  mode: "segment" | "plate";
  theta: number;
  cos: number;
  L: number;
  shadowLen: number;
  shape: string;
  S: number;
  Sp: number;
  ratio: number;
}

type Shape = "rect" | "triangle" | "circle";
const SHAPE_NAME: Record<Shape, string> = { rect: "직사각형", triangle: "삼각형", circle: "원" };
/** 판 위 좌표 (u, v): u = 경첩에서 수직으로 떨어진 거리, v = 경첩 방향 */
const outline = (s: Shape): [number, number][] => {
  if (s === "rect")
    return [
      [0, -2],
      [3, -2],
      [3, 2],
      [0, 2],
    ];
  if (s === "triangle")
    return [
      [0, -2],
      [3, 0],
      [0, 2],
    ];
  return Array.from({ length: 48 }, (_, i) => {
    const a = (2 * Math.PI * i) / 48;
    return [1.6 + 1.5 * Math.cos(a), 1.5 * Math.sin(a)] as [number, number];
  });
};
const areaOf = (s: Shape) => (s === "rect" ? 12 : s === "triangle" ? 6 : 2.25 * Math.PI);
const r3 = (x: number) => Math.round(x * 1000) / 1000;

export default function H3SpaceShadow({ params, onState }: WidgetProps<Record<string, unknown>, H3SpaceShadowState>) {
  const p = withDefaults(params, {
    mode: "plate" as string,
    theta: 30,
    step: 5,
    L: 4,
    shape: "rect" as string,
    shapes: undefined as unknown,
    rays: true,
    cos: true,
    lock: false as boolean | string[],
  });
  const mode = p.mode === "segment" ? "segment" : "plate";
  const okShape = (v: unknown): v is Shape => v === "rect" || v === "triangle" || v === "circle";
  const shapes: Shape[] = Array.isArray(p.shapes) ? (p.shapes as unknown[]).filter(okShape) : [];
  const [theta, setTheta] = useState(() => clamp(p.theta, 0, 90));
  const [shape, setShape] = useState<Shape>(okShape(p.shape) ? p.shape : "rect");
  const orbit = useOrbit({ yaw: (p.mode === "segment" ? -50 : 140) * DEG, pitch: (p.mode === "segment" ? 20 : 30) * DEG }, { pitchMin: 5 * DEG, pitchMax: 88 * DEG });

  const t = theta * DEG;
  const c = theta === 90 ? 0 : theta === 60 ? 0.5 : Math.cos(t);
  const L = clamp(p.L, 1, 5);
  const shadowLen = r3(L * c);
  const S = mode === "segment" ? L : areaOf(shape);
  const Sp = r3(S * c);
  useReportState(onState, { mode, theta, cos: r3(c), L, shadowLen, shape, S: r3(S), Sp, ratio: r3(c) });

  const lockT = isLocked(p.lock, "theta");
  const fmtArea = (x: number) => (shape === "circle" ? `약 ${fmtNum(x, { digits: 2 })}` : fmtNum(x, { digits: 2 }));

  return (
    <WidgetFrame
      hint={mode === "segment" ? "슬라이더로 막대를 세워 보세요. 그림을 끌면 돌려 볼 수 있어요" : "슬라이더로 판을 들어 올려 보세요. 그림을 끌면 돌려 볼 수 있어요"}
      readout={
        mode === "segment" ? (
          <>
            <Readout label="기울어진 각 θ" tone="gold">{`${theta}°`}</Readout>
            <Readout label="막대 AB" tone="data">
              {fmtNum(L)}
            </Readout>
            <Readout label="그림자 AB′" tone="ink" emphasis>
              {fmtNum(shadowLen, { digits: 2 })}
            </Readout>
            {p.cos && <Readout label="그림자 ÷ 막대 = cos θ">{fmtNum(c, { digits: 3 })}</Readout>}
          </>
        ) : (
          <>
            <Readout label="판과 바닥이 이루는 각 θ" tone="gold">{`${theta}°`}</Readout>
            <Readout label="판의 넓이 S" tone="function">
              {fmtArea(S)}
            </Readout>
            <Readout label="그림자 넓이 S′" tone="ink" emphasis>
              {fmtArea(Sp)}
            </Readout>
            {p.cos && <Readout label="S′ ÷ S = cos θ">{fmtNum(c, { digits: 3 })}</Readout>}
          </>
        )
      }
      controls={
        <>
          {!lockT && <Slider label={mode === "segment" ? "막대 세우기 θ" : "판 들어 올리기 θ"} value={theta} onChange={setTheta} min={0} max={90} step={p.step} unit="°" tone="gold" />}
          {mode === "plate" && shapes.length > 1 && (
            <Segmented label="판의 모양" value={shape} onChange={(v) => setShape(v as Shape)} options={shapes.map((s) => ({ value: s, label: SHAPE_NAME[s] }))} />
          )}
          <RotateButtons rotate={orbit.rotate} />
        </>
      }
    >
      {mode === "segment" ? (
        <SpaceStage orbit={orbit} radius={3.3} center={[0, 0, 1.3]} label={`막대 AB가 바닥과 ${theta}° 기울어져 있어요. 그림자 길이 ${fmtNum(shadowLen, { digits: 2 })}.`}>
          {(pr) => {
            const A: P3 = [0, -L / 2, 0];
            const B: P3 = [0, -L / 2 + L * c, L * Math.sin(t)];
            const Bp: P3 = [B[0], B[1], 0];
            const floor: P3[] = [
              [2, -3, 0],
              [2, 3, 0],
              [-2, 3, 0],
              [-2, -3, 0],
            ];
            return (
              <>
                <Poly pr={pr} pts={floor} cls="fill-strand-geometry-soft" op={0.6} stroke="stroke-strand-geometry" w={1} />
                {p.rays &&
                  [-1, 0, 1].map((k) => (
                    <Seg key={k} pr={pr} a={[k * 1.2, 2.4, 4.4]} b={[k * 1.2, 2.4, 3.4]} cls="stroke-gold" w={1.5} dashed />
                  ))}
                <Seg pr={pr} a={A} b={Bp} cls="stroke-ink" w={7} op={0.55} />
                <Seg pr={pr} a={B} b={Bp} cls="stroke-gold" w={1.6} dashed />
                {theta > 0 && theta < 90 && <RightMark pr={pr} at={Bp} u={[0, -1, 0]} v={[0, 0, 1]} s={0.28} cls="stroke-gold" />}
                <Seg pr={pr} a={A} b={B} cls="stroke-strand-data" w={4} />
                {theta > 0 && <AngleArc pr={pr} at={A} u={[0, 1, 0]} v={[0, c, Math.sin(t)]} r={0.7} cls="stroke-gold" label="θ" labelCls="fill-gold" />}
                <Dot pr={pr} p={A} />
                <Dot pr={pr} p={B} cls="fill-strand-data" />
                <Dot pr={pr} p={Bp} r={4} />
                <Txt pr={pr} p={A} dx={-12} dy={10}>
                  A
                </Txt>
                <Txt pr={pr} p={B} dy={-14} cls="fill-strand-data">
                  B
                </Txt>
                <Txt pr={pr} p={Bp} dx={12} dy={12}>
                  B′
                </Txt>
                <Txt pr={pr} p={[0, 2.4, 4.4]} dy={-12} cls="fill-gold" size={12}>
                  빛(수직)
                </Txt>
              </>
            );
          }}
        </SpaceStage>
      ) : (
        <SpaceStage orbit={orbit} radius={3.4} center={[1.4, 0, 1.1]} label={`${SHAPE_NAME[shape]} 판이 바닥과 ${theta}°를 이뤄요. 판의 넓이 ${fmtArea(S)}, 그림자 넓이 ${fmtArea(Sp)}.`}>
          {(pr) => {
            const pts = outline(shape);
            const up = pts.map(([u, v]) => [u * c, v, u * Math.sin(t)] as P3);
            const down = pts.map(([u, v]) => [u * c, v, 0] as P3);
            const corners = shape === "circle" ? [0, 12, 24, 36].map((i) => i) : pts.map((_, i) => i);
            const floor: P3[] = [
              [-0.8, -3, 0],
              [3.8, -3, 0],
              [3.8, 3, 0],
              [-0.8, 3, 0],
            ];
            const mid: P3 = [0, -2.6, 0];
            return (
              <>
                <Poly pr={pr} pts={floor} cls="fill-strand-geometry-soft" op={0.6} stroke="stroke-strand-geometry" w={1} />
                <Poly pr={pr} pts={down} cls="fill-ink" op={0.4} />
                <Seg pr={pr} a={[0, -3, 0]} b={[0, 3, 0]} cls="stroke-ink" w={2.5} />
                <Txt pr={pr} p={[0, 3, 0]} dx={-8} dy={-12} size={12}>
                  경첩(교선)
                </Txt>
                {p.rays &&
                  corners.map((i) => (
                    <Seg key={i} pr={pr} a={up[i]} b={down[i]} cls="stroke-gold" w={1.4} dashed />
                  ))}
                <Poly pr={pr} pts={up} cls="fill-strand-function" op={0.3} stroke="stroke-strand-function" w={2} />
                {theta > 0 && (
                  <>
                    <Path3 pr={pr} pts={[padd(mid, [3.2 * c, 0, 3.2 * Math.sin(t)]), mid, padd(mid, [3.2, 0, 0])]} cls="stroke-gold" w={1.4} dashed />
                    <AngleArc pr={pr} at={mid} u={[1, 0, 0]} v={[c, 0, Math.sin(t)]} r={0.8} cls="stroke-gold" label="θ" labelCls="fill-gold" />
                  </>
                )}
                <Txt pr={pr} p={up[Math.floor(up.length / 2)]} dx={14} dy={-10} cls="fill-strand-function" size={12}>
                  판
                </Txt>
                <Txt pr={pr} p={[1.5 * c + 0.2, 0, 0]} size={12} cls="fill-ink">
                  그림자
                </Txt>
              </>
            );
          }}
        </SpaceStage>
      )}
    </WidgetFrame>
  );
}
