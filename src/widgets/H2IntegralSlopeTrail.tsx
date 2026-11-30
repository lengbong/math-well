"use client";
/**
 * 부정적분(고2 미적분Ⅰ). 그림 비유: "기울기 표지판을 따라 걷는 길".
 * - 아래 무대: 점마다 그 x에서의 기울기 f(x)를 짧은 선(표지판)으로 그린다. 같은 x에서는 높이와 상관없이 표지판이 모두 평행하다.
 *   보라 곡선 y = F(x)가 표지판을 그대로 따라가면 F'(x) = f(x), 곧 F는 f의 부정적분이다.
 * - 주황 점(출발점)을 위아래로 끌면 적분상수 C만 바뀌고, 곡선은 표지판을 여전히 따라간다(같은 표지판을 따르는 길이 여럿).
 * - build 모드: 위 무대에 기울기 그래프 y = f(x)(파랑)와 학생이 만든 F를 미분한 y = F'(x)(주황 점선)를 겹친다.
 *   항의 계수 슬라이더로 F를 만들어 두 그래프가 겹치게 하면 "미분을 거꾸로" 한 것이다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  DragPoint,
  FunctionPlot,
  Label,
  Point,
  Readout,
  Slider,
  Stage,
  Tex,
  Toggle,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtFrac,
  isLocked,
  roundTo,
  texFrac,
  texPoly,
  tone,
  useReportState,
  useStage,
  withDefaults,
} from "@/widgets/kit";
import type { Place } from "@/widgets/kit";
import { isPoly, pDer, pEqual, pEval, pInt, type Poly } from "./H2IntegralPoly";

export const meta: WidgetMeta = {
  title: "기울기 표지판을 따라 걷는 길",
  description: "점마다 기울기 표지판이 서 있을 때, 표지판을 따라가는 곡선(부정적분)을 만들고 출발점을 옮겨 적분상수 C를 알아봐요.",
  strand: "function",
  lab: true,
};

/**
 * params
 * - f: 기울기 함수 f(x)의 오름차순 계수. 기본 [0, 2] (= 2x)
 * - mode: "shift"(F = f의 부정적분 + C, C만 바꾼다) | "build"(F의 항 계수를 직접 만든다). 기본 "shift"
 * - terms: build 모드에서 슬라이더를 줄 F의 차수들. 기본 [2]
 * - k: build 모드 처음 계수. { "3": 1 } 꼴(차수 → 계수). 없으면 0
 * - kRange: [min, max, step] 계수 슬라이더 범위. 기본 [-3, 3, 0.5]
 * - C: 처음 적분상수. 기본 0 / cRange: [min, max, step]. 기본 [-4, 4, 0.5]
 * - lock: true | ["C"] — C를 잠그면 출발점·C 슬라이더가 없다
 * - anchorX: 출발점(주황)의 x. 기본 0
 * - target: [x, y] 곡선이 지나야 할 점(선택)
 * - field: 표지판 보이기(기본 true) / fieldStep: 표지판 x 간격(기본 0.5)
 * - slopePanel: 위 무대(기울기 그래프) 보이기. 기본: build면 true
 * - ghosts: C가 다른 길 몇 개를 흐리게 같이 그린다(shift 모드). 기본 false
 * - view: [xMin, xMax, yMin, yMax] 아래 무대. 기본 [-3, 3, -3, 6]
 * - slopeView: [yMin, yMax] 위 무대. 기본 [-6, 6]
 *
 * onState: { F, C, match, through }  F = 학생 곡선의 계수(C 포함, 오름차순), match = F'과 f가 같다,
 *          through = target을 지난다(target이 없으면 null)
 */
type Params = {
  f?: number[];
  mode?: string;
  terms?: number[];
  k?: Record<string, number>;
  kRange?: number[];
  C?: number;
  cRange?: number[];
  lock?: boolean | string[];
  anchorX?: number;
  target?: number[];
  field?: boolean;
  fieldStep?: number;
  slopePanel?: boolean;
  ghosts?: boolean;
  view?: number[];
  slopeView?: number[];
};

export interface H2IntegralSlopeTrailState {
  F: number[];
  C: number;
  match: boolean;
  through: boolean | null;
}

type R3 = [number, number, number];
const range3 = (v: number[], d: R3): R3 =>
  v.length === 3 && v.every((k) => typeof k === "number") && v[1] > v[0] && v[2] > 0 ? (v as R3) : d;
const q3 = (v: number, rg: R3) => cleanFloat(clamp(roundTo(v, rg[2], rg[0]), rg[0], rg[1]));
const termName = (e: number) => (e === 1 ? "x의 계수" : `x${e === 2 ? "²" : e === 3 ? "³" : e === 4 ? "⁴" : `^${e}`}의 계수`);
const termTex = (e: number) => (e === 1 ? "x" : `x^{${e}}`);

export default function H2IntegralSlopeTrail({ params, onState }: WidgetProps<Params, H2IntegralSlopeTrailState>) {
  const r = withDefaults(params, {
    f: [0, 2] as number[],
    mode: "shift",
    terms: [2] as number[],
    k: {} as Record<string, number>,
    kRange: [-3, 3, 0.5] as number[],
    C: 0,
    cRange: [-4, 4, 0.5] as number[],
    lock: false as boolean | string[],
    anchorX: 0,
    target: undefined as number[] | undefined,
    field: true,
    fieldStep: 0.5,
    slopePanel: undefined as boolean | undefined,
    ghosts: false,
    view: [-3, 3, -3, 6] as number[],
    slopeView: [-6, 6] as number[],
  });
  const f: Poly = isPoly(r.f) ? r.f : [0, 2];
  const build = r.mode === "build";
  const terms = (Array.isArray(r.terms) ? r.terms : [2]).filter((e) => Number.isInteger(e) && e >= 1 && e <= 6);
  const kR = range3(r.kRange, [-3, 3, 0.5]);
  const cR = range3(r.cRange, [-4, 4, 0.5]);
  const [xMin, xMax, yMin, yMax] = r.view.length === 4 && r.view[1] > r.view[0] && r.view[3] > r.view[2] ? r.view : [-3, 3, -3, 6];
  const [sMin, sMax] = r.slopeView.length === 2 && r.slopeView[1] > r.slopeView[0] ? r.slopeView : [-6, 6];
  const lockC = isLocked(r.lock, "C");
  const showSlope = r.slopePanel ?? build;

  const [k, setK] = useState<Record<number, number>>(() =>
    Object.fromEntries(terms.map((e) => [e, q3(typeof r.k?.[String(e)] === "number" ? r.k[String(e)] : 0, kR)])),
  );
  const [C, setC] = useState(() => q3(r.C, cR));
  const [field, setField] = useState(r.field);

  // 학생 곡선 F의 계수(C 포함)
  const F: Poly = build
    ? (() => {
        const deg = Math.max(1, ...terms);
        const out: Poly = Array.from({ length: deg + 1 }, () => 0);
        for (const e of terms) out[e] = k[e] ?? 0;
        out[0] = C;
        return out;
      })()
    : pInt(f, C);
  const Fp = pDer(F);
  const match = pEqual(Fp, f);
  const tgt = Array.isArray(r.target) && r.target.length === 2 && r.target.every((v) => typeof v === "number") ? (r.target as [number, number]) : null;
  const through = tgt ? Math.abs(pEval(F, tgt[0]) - tgt[1]) < 1e-9 : null;
  useReportState(onState, { F, C, match, through });

  const fTex = texPoly(f, { frac: true });
  const noC = [0, ...F.slice(1)];
  const FTex = `${texPoly(noC, { frac: true })}${C === 0 ? "" : C > 0 ? ` + ${texFrac(C)}` : ` - ${texFrac(-C)}`}`;
  const ax = clamp(r.anchorX, xMin, xMax);
  const base0 = pEval(noC, ax);
  const startIn = base0 + C >= yMin && base0 + C <= yMax;
  const tgtIn = !!tgt && tgt[0] >= xMin && tgt[0] <= xMax && tgt[1] >= yMin && tgt[1] <= yMax;
  /** 가장자리 이름표가 무대 옆으로 잘리지 않게: 오른쪽 끝 가까이면 글자를 왼쪽으로, 왼쪽 끝 가까이면 오른쪽으로 뻗는다 */
  const edgeSide = (x: number) => (x > xMax - 0.3 * (xMax - xMin) ? "w" : x < xMin + 0.3 * (xMax - xMin) ? "e" : "");
  const ghostCs = r.ghosts && !build ? [-3, -2, -1, 1, 2, 3].map((d) => C + d) : [];

  const hint = build
    ? "계수 슬라이더로 보라 곡선을 바꿔, 주황 점선이 파란 그래프와 겹치게 해 보세요"
    : lockC
      ? "보라 곡선이 표지판을 어떻게 따라가는지 보세요"
      : "주황 출발점을 위아래로 끌어 보세요";

  return (
    <WidgetFrame
      hint={hint}
      readout={
        <>
          <Readout label="기울기 f(x)" tone="function">
            <Tex>{`f(x) = ${fTex}`}</Tex>
          </Readout>
          <Readout label="보라 곡선" tone="algebra">
            <Tex>{`F(x) = ${FTex}`}</Tex>
          </Readout>
          {build && (
            <Readout label="F를 미분하면" tone="gold">
              <Tex>{`F'(x) = ${texPoly(Fp, { frac: true })}`}</Tex>
            </Readout>
          )}
          {build && (
            <Readout tone={match ? "good" : "bad"} emphasis>
              {match ? "F′(x) = f(x): 표지판을 따라가요" : "F′(x) ≠ f(x): 표지판과 어긋나요"}
            </Readout>
          )}
          {!lockC && (
            <Readout label="적분상수" tone="gold">
              <Tex>{`C = ${texFrac(C)}`}</Tex>
            </Readout>
          )}
          {tgt && (
            <Readout label={`점 (${fmtFrac(tgt[0])}, ${fmtFrac(tgt[1])})`} tone={through ? "good" : "soft"} emphasis={!!through}>
              {through ? "지나요" : `안 지나요 (F(${fmtFrac(tgt[0])}) = ${fmtFrac(pEval(F, tgt[0]))})`}
            </Readout>
          )}
        </>
      }
      controls={
        <>
          {build &&
            terms.map((e) => (
              <Slider
                key={e}
                label={<>{<Tex>{termTex(e)}</Tex>}의 계수</>}
                ariaLabel={termName(e)}
                value={k[e] ?? 0}
                onChange={(v) => setK((cur) => ({ ...cur, [e]: q3(v, kR) }))}
                min={kR[0]}
                max={kR[1]}
                step={kR[2]}
                format={(v) => <Tex>{texFrac(v)}</Tex>}
                valueText={(v) => fmtFrac(v)}
                tone="algebra"
              />
            ))}
          {!lockC && (
            <Slider
              label={<>적분상수 <Tex>C</Tex></>}
              ariaLabel="적분상수 C"
              value={C}
              onChange={(v) => setC(q3(v, cR))}
              min={cR[0]}
              max={cR[1]}
              step={cR[2]}
              format={(v) => <Tex>{texFrac(v)}</Tex>}
              valueText={(v) => fmtFrac(v)}
              tone="gold"
            />
          )}
          <Toggle label="기울기 표지판 보기" checked={field} onChange={setField} tone="function" />
        </>
      }
    >
      <div className="flex flex-col gap-2">
        {showSlope && (
          <div>
            <p className="mb-1 text-xs text-ink-soft">
              위: 기울기 그래프 <span className={tone("function").text}>y = f(x)</span>
              {build && (
                <>
                  {" "}와 <span className={tone("gold").text}>y = F′(x)</span>(점선)
                </>
              )}
            </p>
            <Stage xMin={xMin} xMax={xMax} yMin={sMin} yMax={sMax} aspect={0.42} grid axes label={`기울기 그래프 y = ${fTex}`}>
              <FunctionPlot f={(x) => pEval(f, x)} />
              {build && <FunctionPlot f={(x) => pEval(Fp, x)} tone="gold" dashed weight={2.5} />}
            </Stage>
          </div>
        )}
        <div>
          {showSlope && (
            <p className="mb-1 text-xs text-ink-soft">
              아래: 기울기 표지판과 <span className={tone("algebra").text}>y = F(x)</span>
            </p>
          )}
          <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} aspect={0.72} grid axes label={`기울기 표지판과 곡선 y = ${FTex}`}>
            {field && <SlopeField f={f} step={r.fieldStep > 0 ? r.fieldStep : 0.5} skip={tgt} />}
            {ghostCs.map((g) => (
              <FunctionPlot key={g} f={(x) => pEval(noC, x) + g} tone="algebra" weight={1.5} opacity={0.3} />
            ))}
            <FunctionPlot f={(x) => pEval(F, x)} tone="algebra" weight={3} />
            {tgt && tgtIn && <Point x={tgt[0]} y={tgt[1]} tone={through ? "good" : "brand"} radius={7} hollow={!through} />}
            {tgt && tgtIn && <Label x={tgt[0]} y={tgt[1]} place="se" tone={through ? "good" : "brand"} size={13}>{`(${fmtFrac(tgt[0])}, ${fmtFrac(tgt[1])})`}</Label>}
            {/* 무대 밖의 목표 점·출발점은 가장자리에 ▲▼로 어느 쪽에 있는지 알린다 */}
            {tgt && !tgtIn && (
              <Label x={clamp(tgt[0], xMin, xMax)} y={clamp(tgt[1], yMin, yMax)} place={tgt[1] > yMax ? (`s${edgeSide(tgt[0])}` as Place) : tgt[1] < yMin ? (`n${edgeSide(tgt[0])}` as Place) : tgt[0] > xMax ? "w" : "e"} tone="brand" size={13} weight="bold">
                {`${tgt[1] > yMax ? "▲" : tgt[1] < yMin ? "▼" : tgt[0] > xMax ? "▶" : "◀"} 점 (${fmtFrac(tgt[0])}, ${fmtFrac(tgt[1])})`}
              </Label>
            )}
            {!lockC && !startIn && (
              <Label x={ax} y={base0 + C > yMax ? yMax : yMin} place={`${base0 + C > yMax ? "s" : "n"}${edgeSide(ax) || "e"}` as Place} tone="gold" size={13} weight="bold">
                {`${base0 + C > yMax ? "▲" : "▼"} 출발점 (높이 ${fmtFrac(base0 + C)})`}
              </Label>
            )}
            {!lockC && startIn && (
              <DragPoint
                x={ax}
                y={base0 + C}
                label="출발점"
                tone="gold"
                snap={(p) => [ax, base0 + q3(p[1] - base0, cR)]}
                valueText={() => `x = ${fmtFrac(ax)}에서 높이 ${fmtFrac(base0 + C)}, C = ${fmtFrac(C)}`}
                onChange={([, y]) => setC(q3(y - base0, cR))}
              />
            )}
          </Stage>
        </div>
      </div>
    </WidgetFrame>
  );
}

/** 점마다 기울기 f(x)인 짧은 선. 같은 x의 선은 모두 평행하다. 화면 길이가 같도록 px로 정규화한다. skip 자리(목표 점)는 비운다. */
function SlopeField({ f, step, skip }: { f: Poly; step: number; skip?: [number, number] | null }) {
  const s = useStage();
  const xs: number[] = [];
  for (let x = Math.ceil(s.xMin / step) * step; x <= s.xMax + 1e-9; x += step) xs.push(cleanFloat(x));
  const ys: number[] = [];
  for (let y = Math.ceil(s.yMin); y <= s.yMax + 1e-9; y += 1) ys.push(y);
  const L = Math.min(12, Math.max(6, (s.unitX * step) / 2 - 2));
  const cls = tone("function").stroke;
  return (
    <g pointerEvents="none" clipPath={`url(#${s.clipId})`} opacity={0.55}>
      {xs.map((x) => {
        const m = pEval(f, x);
        const dx = s.unitX;
        const dy = m * s.unitY;
        const len = Math.hypot(dx, dy) || 1;
        const ux = (dx / len) * L;
        const uy = (dy / len) * L;
        return ys.map((y) => {
          if (skip && Math.abs(skip[0] - x) < 1e-9 && Math.abs(skip[1] - y) < 1e-9) return null;
          const px = s.sx(x);
          const py = s.sy(y);
          return <line key={`${x},${y}`} x1={px - ux} y1={py + uy} x2={px + ux} y2={py - uy} className={cls} strokeWidth={1.75} strokeLinecap="round" />;
        });
      })}
    </g>
  );
}
