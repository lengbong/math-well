"use client";
/**
 * 넓이로 만나는 제곱근(중3 제곱근과 실수).
 * - tilt: 모눈 위에서 꼭짓점 두 개를 끌어 기울어진 정사각형을 만든다. 넓이는 a² + b²로 셀 수 있지만
 *   한 변의 길이는 넓이가 제곱수일 때만 자연수다. 넓이 2, 5, 10인 정사각형의 한 변이 "제곱해서 그 넓이가 되는 수"다.
 * - area: 넓이를 바꾸면 한 변이 어떻게 바뀌는지, 그 길이가 어느 두 자연수 사이에 있는지 본다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  DragPoint,
  Label,
  Polygon,
  Readout,
  Slider,
  Stage,
  Tex,
  Toggle,
  WidgetFrame,
  clamp,
  fmtNum,
  isLocked,
  onHorizontal,
  onVertical,
  useReportState,
  withDefaults,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "넓이로 만나는 제곱근",
  description: "모눈 위에 기울어진 정사각형을 만들어 넓이를 세고, 한 변의 길이가 어떤 수인지 생각해요.",
  strand: "number",
  lab: true,
};

/**
 * params
 * - mode: "tilt"(기본) | "area"
 * - a, b: tilt의 처음 값(0~3 정수). 정사각형 한 변은 가로 b, 세로 a만큼 가는 선분. 기본 1, 1
 * - n: area의 처음 넓이(1~max). 기본 5
 * - max: area 슬라이더 최댓값(4~30). 기본 20
 * - enclose: tilt에서 둘러싼 정사각형을 처음부터 보일지. 기본 false
 * - showRoot: 한 변을 근호로 쓸지(false면 "□² = 넓이"로만). 기본 true
 * - lock: true | ["a", "b", "n", "enclose"]
 *
 * onState: { mode, a, b, area, natural, lower, upper }
 *   area = 정사각형의 넓이, natural = 한 변이 자연수이면 그 값 아니면 0,
 *   lower/upper = 한 변의 길이를 사이에 두는 두 자연수(자연수이면 둘 다 그 값)
 */
type Mode = "tilt" | "area";
type Params = { mode?: Mode; a?: number; b?: number; n?: number; max?: number; enclose?: boolean; showRoot?: boolean; lock?: boolean | string[] };
export type RootSquareTiltState = { mode: Mode; a: number; b: number; area: number; natural: number; lower: number; upper: number };

/** 수 뒤 조사 '과/와': 끝소리가 있으면 '과' */
const gwa = (n: number) => `${n}${[0, 1, 3, 6, 7, 8].includes(n % 10) ? "과" : "와"}`;

export default function RootSquareTilt({ params, onState }: WidgetProps<Params, RootSquareTiltState>) {
  const P = withDefaults(params, { mode: "tilt" as string, a: 1, b: 1, n: 5, max: 20, enclose: false, showRoot: true, lock: false as boolean | string[] });
  const mode: Mode = P.mode === "area" ? "area" : "tilt";
  const max = clamp(Math.round(P.max), 4, 30);
  const [a, setA] = useState(clamp(Math.round(P.a), 0, 3));
  const [b, setB] = useState(() => {
    const v = clamp(Math.round(P.b), 0, 3);
    return v === 0 && clamp(Math.round(P.a), 0, 3) === 0 ? 1 : v;
  });
  const [n, setN] = useState(clamp(Math.round(P.n), 1, max));
  const [enclose, setEnclose] = useState(P.enclose);

  const area = mode === "tilt" ? a * a + b * b : n;
  const root = Math.sqrt(area);
  const k = Math.floor(root + 1e-9);
  const natural = k * k === area ? k : 0;
  const lower = k;
  const upper = natural ? k : k + 1;
  useReportState(onState, { mode, a, b, area, natural, lower, upper });

  const sideTex = natural ? `${natural}` : `\\sqrt{${area}}`;
  const between = natural ? (
    <Readout tone="good">한 변은 자연수 {natural}</Readout>
  ) : (
    <Readout tone="number">
      {`${k * k} < ${area} < ${(k + 1) * (k + 1)} → ${gwa(k)} ${k + 1} 사이`}
    </Readout>
  );

  if (mode === "area") {
    const top = Math.ceil(Math.sqrt(max));
    return (
      <WidgetFrame
        hint="정사각형의 넓이를 바꿔 보세요. 한 변의 길이는 어떻게 바뀌나요?"
        readout={
          <>
            <Readout label="넓이" tone="gold" emphasis>
              {area}
            </Readout>
            <Readout label="한 변" tone="number" emphasis>
              <Tex>{natural ? sideTex : `${sideTex} \\approx ${fmtNum(root, { digits: 3 })}`}</Tex>
            </Readout>
            {between}
          </>
        }
        controls={!isLocked(P.lock, "n") && <Slider label="넓이" value={n} onChange={setN} min={1} max={max} step={1} tone="gold" />}
      >
        <Stage xMin={-0.6} xMax={top + 0.6} yMin={-0.6} yMax={top + 0.6} grid={{ step: 1 }} axes={{ step: 1 }} maxHeight={360} label={`넓이가 ${area}인 정사각형. 한 변은 ${natural || `제곱근 ${area}`}`}>
          {!natural && k >= 1 && <Polygon points={[[0, 0], [k, 0], [k, k], [0, k]]} tone="soft" weight={1.5} dashed fill={false} />}
          {!natural && <Polygon points={[[0, 0], [k + 1, 0], [k + 1, k + 1], [0, k + 1]]} tone="soft" weight={1.5} dashed fill={false} />}
          <Polygon points={[[0, 0], [root, 0], [root, root], [0, root]]} tone="gold" weight={2.5} fillOpacity={0.28} />
          <Label x={root / 2} y={root / 2} place="c" tone="gold" weight="bold" size={16}>{`${area}`}</Label>
          <Label x={root} y={root / 2} place="e" tex={sideTex} tone="number" />
        </Stage>
      </WidgetFrame>
    );
  }

  const s = a + b;
  const V: Vec2[] = [[a, 0], [s, a], [b, s], [0, b]];
  const lockA = isLocked(P.lock, "a");
  const lockB = isLocked(P.lock, "b");
  return (
    <WidgetFrame
      hint={lockA && lockB ? undefined : "두 점을 끌어 기울어진 정사각형을 만들어 보세요"}
      readout={
        <>
          <Readout label="넓이" tone="gold" emphasis>
            {enclose ? `${s * s} − ${2 * a * b} = ${area}` : area}
          </Readout>
          <Readout label="한 변" tone="number" emphasis>
            <Tex>{natural || P.showRoot ? sideTex : `\\square^2 = ${area}`}</Tex>
          </Readout>
          {between}
        </>
      }
      controls={!isLocked(P.lock, "enclose") && <Toggle label="둘러싼 정사각형으로 넓이 세기" checked={enclose} onChange={setEnclose} tone="gold" />}
    >
      <Stage xMin={-0.6} xMax={6.6} yMin={-0.6} yMax={6.6} grid={{ step: 1 }} maxHeight={380} label={`꼭짓점이 모눈점 위에 있는 정사각형. 넓이 ${area}`}>
        {enclose && (
          <>
            <Polygon points={[[0, 0], [s, 0], [s, s], [0, s]]} tone="soft" weight={1.5} dashed fill={false} />
            {a > 0 && b > 0 && (
              <>
                <Polygon points={[[0, 0], [a, 0], [0, b]]} tone="soft" weight={1} fillOpacity={0.22} />
                <Polygon points={[[a, 0], [s, 0], [s, a]]} tone="soft" weight={1} fillOpacity={0.22} />
                <Polygon points={[[s, a], [s, s], [b, s]]} tone="soft" weight={1} fillOpacity={0.22} />
                <Polygon points={[[b, s], [0, s], [0, b]]} tone="soft" weight={1} fillOpacity={0.22} />
              </>
            )}
          </>
        )}
        <Polygon points={V} tone="gold" weight={2.5} fillOpacity={0.3} />
        <Label x={s / 2} y={s / 2} place="c" tone="gold" weight="bold" size={16}>{`${area}`}</Label>
        {natural ? null : <Label x={(a + s) / 2} y={a / 2} place="se" tex={P.showRoot ? sideTex : "\\square"} tone="number" />}
        {lockA ? null : (
          <DragPoint x={a} y={0} label="아래쪽 꼭짓점" snap={1} constrain={onHorizontal(0, b === 0 ? 1 : 0, 3)} tone="number" onChange={(q) => setA(clamp(Math.round(q[0]), b === 0 ? 1 : 0, 3))} valueText={() => `가로 ${a}`} aria={{ now: a, min: 0, max: 3 }} />
        )}
        {lockB ? null : (
          <DragPoint x={0} y={b} label="왼쪽 꼭짓점" snap={1} constrain={onVertical(0, a === 0 ? 1 : 0, 3)} tone="algebra" onChange={(q) => setB(clamp(Math.round(q[1]), a === 0 ? 1 : 0, 3))} valueText={() => `세로 ${b}`} aria={{ now: b, min: 0, max: 3 }} />
        )}
      </Stage>
    </WidgetFrame>
  );
}
