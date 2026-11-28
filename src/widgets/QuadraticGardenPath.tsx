"use client";
/**
 * 길과 테두리: 폭 x가 바뀌는 넓이 문제를 그림으로 만지며 이차방정식을 세운다.
 * - cross: 가로 W, 세로 H인 땅에 폭 x인 길을 가로·세로로 하나씩 낸다. 길을 가장자리로 밀어 모으면
 *   남은 땅이 가로 W − x, 세로 H − x인 직사각형 하나가 된다 → (W − x)(H − x) = S
 * - border: 가로 W, 세로 H인 사진 둘레에 폭 x인 테두리를 두른다 → (W + 2x)(H + 2x) = S
 * x는 길이라서 양수여야 하고(cross에서는 H보다 작아야 한다), 방정식의 근 중 이것에 맞는 것만 답이 된다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Label, Readout, Rect, Slider, Stage, Tex, Toggle, WidgetFrame, clamp, cleanFloat, fmtNum, isLocked, texNum, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "길과 테두리",
  description: "땅에 길을 내거나 사진에 테두리를 두르며, 폭 x에 따라 넓이가 어떻게 바뀌는지 이차방정식으로 나타내요.",
  strand: "algebra",
  lab: true,
};

/**
 * params
 * - mode: "cross"(십자 길) | "border"(테두리). 기본 "cross"
 * - W, H: 땅(사진)의 가로·세로. 기본 20, 15
 * - x: 처음 폭. 기본 1
 * - max: 폭의 최댓값. 기본 cross는 H − 1, border는 H / 2
 * - step: 폭의 한 걸음. 기본 0.5
 * - target: 맞추려는 넓이 S. 없으면 표시하지 않는다
 * - unit: 길이 단위. 기본 "m"
 * - pushed: 처음에 길을 가장자리로 모아 둘지(cross). 기본 false
 * - lock: ["x", "push"]
 */
type Params = {
  mode?: string;
  W?: number;
  H?: number;
  x?: number;
  max?: number;
  step?: number;
  target?: number;
  unit?: string;
  pushed?: boolean;
  lock?: boolean | string[];
};

export interface QuadraticGardenPathState {
  mode: "cross" | "border";
  x: number;
  /** cross: 남은 땅의 넓이, border: 테두리까지 포함한 전체 넓이 */
  area: number;
  target: number | null;
  /** 넓이가 target과 같은지 */
  hit: boolean;
  pushed: boolean;
}

export default function QuadraticGardenPath({ params, onState }: WidgetProps<Params, QuadraticGardenPathState>) {
  const P = withDefaults(params, {
    mode: "cross",
    W: 20,
    H: 15,
    x: 1,
    max: undefined as number | undefined,
    step: 0.5,
    target: undefined as number | undefined,
    unit: "m",
    pushed: false,
    lock: false as boolean | string[],
  });
  const mode: "cross" | "border" = P.mode === "border" ? "border" : "cross";
  const W = Math.max(P.W, 1);
  const H = Math.max(P.H, 1);
  const step = P.step > 0 ? P.step : 0.5;
  const maxX = typeof P.max === "number" ? P.max : mode === "cross" ? Math.min(W, H) - step : H / 2;
  const target = typeof P.target === "number" ? P.target : null;
  const [x, setX] = useState(() => clamp(P.x, 0, maxX));
  const [pushed, setPushed] = useState(P.pushed);
  const area = cleanFloat(mode === "cross" ? (W - x) * (H - x) : (W + 2 * x) * (H + 2 * x));
  const hit = target !== null && Math.abs(area - target) < 1e-9;
  useReportState(onState, { mode, x, area, target, hit, pushed });

  const u = P.unit;
  const xs = texNum(x);
  const areaExpr = mode === "cross" ? `(${texNum(W)} - x)(${texNum(H)} - x)` : `(${texNum(W)} + 2x)(${texNum(H)} + 2x)`;
  const areaVal =
    mode === "cross"
      ? `= ${texNum(cleanFloat(W - x))} \\times ${texNum(cleanFloat(H - x))} = ${texNum(area)}`
      : `= ${texNum(cleanFloat(W + 2 * x))} \\times ${texNum(cleanFloat(H + 2 * x))} = ${texNum(area)}`;

  // 무대: cross는 땅 그대로, border는 테두리가 가장 넓을 때까지
  const m = mode === "border" ? maxX : 0;
  const pad = Math.max(W, H) * 0.1;

  return (
    <WidgetFrame
      hint={mode === "cross" ? "슬라이더로 길의 폭을 바꿔 보세요" : "슬라이더로 테두리의 폭을 바꿔 보세요"}
      readout={
        <>
          <Readout label={mode === "cross" ? "남은 땅" : "전체"} tone="geometry">
            <Tex>{areaExpr}</Tex>
          </Readout>
          <Readout tone={hit ? "good" : "geometry"} emphasis={hit}>
            <Tex>{areaVal}</Tex>
          </Readout>
          {target !== null && (
            <Readout label="목표" tone={hit ? "good" : "ink"} emphasis={hit}>
              {fmtNum(target)} {u}² {hit ? "✓" : area > target ? "(더 넓어요)" : "(더 좁아요)"}
            </Readout>
          )}
        </>
      }
      controls={
        <>
          {!isLocked(P.lock, "x") && (
            <Slider label={mode === "cross" ? "길의 폭 x" : "테두리의 폭 x"} value={x} onChange={setX} min={0} max={maxX} step={step} unit={u} tone="geometry" />
          )}
          {mode === "cross" && !isLocked(P.lock, "push") && <Toggle label="길을 가장자리로 모으기" checked={pushed} onChange={setPushed} tone="geometry" />}
        </>
      }
    >
      <Stage
        xMin={-m - pad * 1.4}
        xMax={W + m + pad * 0.6}
        yMin={-m - pad * 0.6}
        yMax={H + m + pad}
        maxHeight={360}
        label={
          mode === "cross"
            ? `가로 ${fmtNum(W)}, 세로 ${fmtNum(H)}인 땅에 폭 ${fmtNum(x)}인 길. 남은 땅 ${fmtNum(area)}`
            : `가로 ${fmtNum(W)}, 세로 ${fmtNum(H)}인 사진에 폭 ${fmtNum(x)}인 테두리. 전체 넓이 ${fmtNum(area)}`
        }
      >
        {mode === "cross" ? <Cross W={W} H={H} x={x} pushed={pushed} /> : <Border W={W} H={H} x={x} u={u} />}
        <Label x={W / 2} y={mode === "border" ? H + x : H} place="n" gap={6} tex={mode === "border" && x > 0 ? `${texNum(W)} + 2x` : texNum(W)} />
        <Label x={mode === "border" ? -x : 0} y={H / 2} place="w" gap={6} tex={mode === "border" && x > 0 ? `${texNum(H)} + 2x` : texNum(H)} />
        {x > 0 && mode === "cross" && <Label x={pushed ? W - x / 2 : (W - x) / 2 + x / 2} y={-0.01} place="s" gap={4} tex={`x = ${xs}`} tone="gold" size={12} />}
      </Stage>
    </WidgetFrame>
  );
}

function Cross({ W, H, x, pushed }: { W: number; H: number; x: number; pushed: boolean }) {
  const vx = pushed ? W - x : (W - x) / 2; // 세로 길의 왼쪽 끝
  const hy = pushed ? 0 : (H - x) / 2; // 가로 길의 아래 끝
  // 남은 땅 조각(길로 나뉜 네 조각)
  const xsPieces = [
    [0, vx],
    [vx + x, W],
  ].filter(([a, b]) => b - a > 1e-9);
  const ysPieces = [
    [0, hy],
    [hy + x, H],
  ].filter(([a, b]) => b - a > 1e-9);
  return (
    <>
      {xsPieces.flatMap(([x0, x1]) =>
        ysPieces.map(([y0, y1]) => <Rect key={`${x0}-${y0}`} x={x0} y={y0} width={x1 - x0} height={y1 - y0} tone="geometry" fillOpacity={0.3} weight={1} />),
      )}
      {x > 0 && (
        <>
          <Rect x={vx} y={0} width={x} height={H} tone="gold" fillOpacity={0.35} weight={0.75} />
          <Rect x={0} y={hy} width={W} height={x} tone="gold" fillOpacity={0.35} weight={0.75} />
        </>
      )}
      <Rect x={0} y={0} width={W} height={H} tone="ink" fillOpacity={0} weight={2} />
      {pushed && x > 0 && (
        <>
          <Rect x={0} y={x} width={W - x} height={H - x} tone="good" fillOpacity={0} weight={3} />
          <Label x={(W - x) / 2} y={(H + x) / 2} place="c" tex={`(${texNum(W)} - x) \\times (${texNum(H)} - x)`} tone="good" size={13} />
        </>
      )}
      {!pushed && <Label x={vx / 2} y={hy + x + (H - hy - x) / 2} place="c" tone="geometry" size={12}>남은 땅</Label>}
    </>
  );
}

function Border({ W, H, x, u }: { W: number; H: number; x: number; u: string }) {
  return (
    <>
      {x > 0 && <Rect x={-x} y={-x} width={W + 2 * x} height={H + 2 * x} tone="gold" fillOpacity={0.35} weight={1.5} />}
      <Rect x={0} y={0} width={W} height={H} tone="geometry" fillOpacity={0.28} weight={2} />
      <Label x={W / 2} y={H / 2} place="c" tone="geometry" size={13}>{`사진 ${fmtNum(W)}×${fmtNum(H)}`}</Label>
      {x > 0 && <Label x={W / 2} y={-x / 2} place="c" tone="gold" size={12}>{`테두리 폭 ${fmtNum(x)}${u}`}</Label>}
    </>
  );
}
