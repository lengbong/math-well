"use client";
/**
 * 원에 접선 긋기(고3 미적분Ⅱ, 여러 가지 삼각함수).
 * 단위원 위의 점 P(cos θ, sin θ)에서 접선을 그으면 x축과 T, y축과 S에서 만난다.
 * OT = sec θ(주황), PT = tan θ(파랑), OS = csc θ(분홍), PS = cot θ(보라).
 * 직각삼각형 OPT(P가 직각)에서 1² + tan²θ = sec²θ, OPS에서 1² + cot²θ = csc²θ가 피타고라스 정리로 보인다.
 */
import { useState, type ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  AngleMark,
  Arc,
  Label,
  Point,
  Polygon,
  Readout,
  Segment,
  Segmented,
  Slider,
  Stage,
  Tex,
  WidgetFrame,
  clamp,
  fmtNum,
  useReportState,
  useStage,
  withDefaults,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "원에 접선 긋기",
  description: "단위원의 접선이 x축·y축과 만나는 곳까지의 길이로 sec, csc, tan, cot를 보고, 피타고라스 정리로 그 관계를 확인해요.",
  strand: "function",
  lab: true,
};

/**
 * params
 * - theta: 처음 각(도). 기본 40
 * - range: [최소, 최대, 간격](도). 기본 [20, 70, 5]
 * - view: "sec" | "csc" | "all" 처음 보기. 기본 "sec"
 * - views: 보기 바꾸기 버튼을 둘지. 기본 true
 *
 * onState: { theta, cos, sin, tan, sec, csc, cot, view }
 */
type Params = { theta?: number; range?: number[]; view?: string; views?: boolean };
export interface H3FuncDerivTrigSegmentsState {
  theta: number;
  cos: number;
  sin: number;
  tan: number;
  sec: number;
  csc: number;
  cot: number;
  view: string;
}

type View = "sec" | "csc" | "all";
const r4 = (v: number) => Math.round(v * 1e4) / 1e4;
const f3 = (v: number) => fmtNum(v, { digits: 3, fixed: true });

export default function H3FuncDerivTrigSegments({ params, onState }: WidgetProps<Params, H3FuncDerivTrigSegmentsState>) {
  const p = withDefaults(params, { theta: 40, range: [20, 70, 5] as number[], view: "sec" as string, views: true });
  const R = p.range.length === 3 && p.range[0] > 0 && p.range[1] < 90 ? p.range : [20, 70, 5];
  const [theta, setTheta] = useState(() => clamp(p.theta, R[0], R[1]));
  const [view, setView] = useState<View>(() => (p.view === "csc" || p.view === "all" ? p.view : "sec"));
  const t = (theta * Math.PI) / 180;
  const c = Math.cos(t), s = Math.sin(t);
  const tan = s / c, sec = 1 / c, csc = 1 / s, cot = c / s;
  useReportState(onState, { theta, cos: r4(c), sin: r4(s), tan: r4(tan), sec: r4(sec), csc: r4(csc), cot: r4(cot), view });

  const O: [number, number] = [0, 0];
  const P: [number, number] = [c, s];
  const T: [number, number] = [sec, 0];
  const S: [number, number] = [0, csc];
  const showSec = view !== "csc";
  const showCsc = view !== "sec";
  // 빗변 이름을 쓸 자리: 삼각형 안에서 가장 넓은 곳 가까이(직각의 발 쪽으로 조금 치우쳐)
  const secX = sec * 0.62;
  const cscY = csc * 0.5;
  // T·S가 축 끝 가까이 가면 축 이름(x, y)과 붙으므로 그때만 이름표를 축 바깥쪽(아래·왼쪽)에 쓴다
  const max = Math.max(1.25, (1 / Math.sin((R[0] * Math.PI) / 180)) * 1.04, (1 / Math.cos((R[1] * Math.PI) / 180)) * 1.04);

  return (
    <WidgetFrame
      hint="각 θ를 바꿔 보세요. 접선이 축과 만나는 곳이 어떻게 움직이나요?"
      readout={
        <>
          {showSec && (
            <>
              <Readout label="OT" tone="gold">
                <Tex>{`\\sec\\theta = \\frac{1}{\\cos\\theta} = ${f3(sec)}`}</Tex>
              </Readout>
              <Readout label="PT" tone="function">
                <Tex>{`\\tan\\theta = ${f3(tan)}`}</Tex>
              </Readout>
            </>
          )}
          {showCsc && (
            <>
              <Readout label="OS" tone="data">
                <Tex>{`\\csc\\theta = \\frac{1}{\\sin\\theta} = ${f3(csc)}`}</Tex>
              </Readout>
              <Readout label="PS" tone="algebra">
                <Tex>{`\\cot\\theta = \\frac{1}{\\tan\\theta} = ${f3(cot)}`}</Tex>
              </Readout>
            </>
          )}
          {view === "sec" && (
            <Readout label="피타고라스">
              <Tex>{`1^2 + ${f3(tan)}^2 = ${f3(1 + tan * tan)} = ${f3(sec)}^2`}</Tex>
            </Readout>
          )}
          {view === "csc" && (
            <Readout label="피타고라스">
              <Tex>{`1^2 + ${f3(cot)}^2 = ${f3(1 + cot * cot)} = ${f3(csc)}^2`}</Tex>
            </Readout>
          )}
        </>
      }
      controls={
        <>
          <Slider label="각 θ" value={theta} onChange={setTheta} min={R[0]} max={R[1]} step={R[2]} unit="°" tone="brand" />
          {p.views && (
            <Segmented
              label="보기"
              value={view}
              onChange={setView}
              options={[
                { value: "sec", label: "x축 쪽(sec, tan)" },
                { value: "csc", label: "y축 쪽(csc, cot)" },
                { value: "all", label: "모두" },
              ]}
            />
          )}
        </>
      }
    >
      <Stage xMin={-0.35} xMax={max} yMin={-0.3} yMax={max} grid={{ step: 0.5 }} axes={{ step: 0.5 }} maxHeight={460} label={`단위원과 각 ${theta}도인 점 P에서의 접선`}>
        <Arc center={O} r={1} from={0} to={Math.PI / 2} tone="soft" weight={2} />
        {/* cos, sin 그림자(흐린 점선) */}
        <Segment from={[c, 0]} to={P} tone="faint" weight={1.5} dashed />
        <Segment from={[0, s]} to={P} tone="faint" weight={1.5} dashed />
        {showSec && <Polygon points={[O, P, T]} tone="gold" fillTone="gold" fillOpacity={0.08} weight={0} />}
        {showCsc && <Polygon points={[O, P, S]} tone="data" fillTone="data" fillOpacity={0.07} weight={0} />}
        {/* 반지름 OP = 1 */}
        <Segment from={O} to={P} tone="ink" weight={2.5} />
        <Label x={c / 2} y={s / 2} place={theta < 45 ? "nw" : "se"} tone="ink" weight="bold">
          1
        </Label>
        <AngleMark vertex={O} a={[1, 0]} b={P} radius={26} tex="\theta" tone="brand" />
        {showSec && (
          <>
            <Segment from={O} to={T} tone="gold" weight={6} />
            <Segment from={P} to={T} tone="function" weight={4} />
            <AngleMark vertex={P} a={O} b={T} radius={12} tone="soft" />
            <Point x={T[0]} y={0} tone="gold" radius={5} />
            <Label x={T[0]} y={0} place={sec > max - 0.4 ? "s" : "ne"} gap={sec > max - 0.4 ? 14 : undefined} tone="gold" weight="bold">
              T
            </Label>
            {/* 변이 짧거나 삼각형이 얇아 이름을 쓸 자리가 없으면 숨긴다(값 표시줄에 같은 색으로 있다) */}
            <IfRoom units={tan} px={64}>
              <Label x={(c + sec) / 2} y={s / 2} place="ne" tone="function" weight="bold">
                tan θ
              </Label>
            </IfRoom>
            <IfRoom units={Math.min(secX * tan, (sec - secX) / tan)} px={30}>
              <Label x={secX} y={0} place="n" tone="gold" weight="bold">
                sec θ
              </Label>
            </IfRoom>
          </>
        )}
        {showCsc && (
          <>
            <Segment from={O} to={S} tone="data" weight={6} />
            <Segment from={P} to={S} tone="algebra" weight={4} />
            <AngleMark vertex={P} a={S} b={O} radius={12} tone="soft" />
            <Point x={0} y={S[1]} tone="data" radius={5} />
            <Label x={0} y={S[1]} place={csc > max - 0.4 ? "w" : "ne"} tone="data" weight="bold">
              S
            </Label>
            <IfRoom units={cot} px={64}>
              <Label x={c / 2} y={(s + csc) / 2} place="ne" tone="algebra" weight="bold">
                cot θ
              </Label>
            </IfRoom>
            <IfRoom units={Math.min(cscY * cot, (csc - cscY) / cot)} px={58}>
              <Label x={0} y={cscY} place="e" tone="data" weight="bold">
                csc θ
              </Label>
            </IfRoom>
          </>
        )}
        <Point x={c} y={s} tone="ink" radius={5} />
        <Label x={c} y={s} place="ne" tone="ink" weight="bold">
          P
        </Label>
      </Stage>
    </WidgetFrame>
  );
}

/** 그 길이(수학 단위)가 화면에서 px 이상일 때만 그린다 */
function IfRoom({ units, px, children }: { units: number; px: number; children: ReactNode }) {
  const s = useStage();
  return units * s.unitX >= px ? <>{children}</> : null;
}
