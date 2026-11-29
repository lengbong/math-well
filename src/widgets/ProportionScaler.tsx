"use client";
/**
 * 몇 배 실험: x를 2배·3배·½배로 바꾸면 y는 몇 배가 되는지 바로 보여 준다.
 * 바꿀 때마다 (x, y) 점이 그래프와 표에 쌓인다. "y = 3x" 같은 규칙에서는 y도 똑같이 몇 배가 되고,
 * y ÷ x가 늘 같고, 점들이 원점을 지나는 직선 위에 놓인다. "y = x + 2" 같은 규칙과 견주어 차이를 알아챈다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  KitButton,
  Label,
  Point,
  Polygon,
  Readout,
  Segment,
  Segmented,
  Stage,
  Stepper,
  Tex,
  Toggle,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtFrac,
  fmtNum,
  useReportState,
  withDefaults,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "몇 배 실험",
  description: "x를 2배, 3배로 바꾸면 y는 몇 배가 되는지 보고, 점들이 어떻게 늘어서는지 봐요.",
  strand: "function",
  lab: true,
};

type Rule = { kind: "times" | "plus"; k: number };

/**
 * params
 * - rules: 고를 수 있는 규칙. { kind: "times", k: 3 } = y = 3x, { kind: "plus", k: 2 } = y = x + 2. 기본 [y = 3x]
 * - rule: 처음 규칙 번호(0부터). 기본 0
 * - x: 처음 x. 기본 1
 * - xMax: x의 최댓값(1부터 정수). 기본 8
 * - names: { x: "사탕 수", xUnit: "개", y: "무게", yUnit: "g" } — 상황 이름(없으면 x, y)
 * - join: "점 잇기" 처음 켜기. 기본 false
 * - ratio: y ÷ x 값 보여 주기. 기본 true
 *
 * onState: { kind, k, x, y, history: [x, y][], lastFactor: { x: number, y: number } | null, ratioConstant: boolean }
 *   lastFactor: 마지막으로 x를 바꿨을 때 x와 y가 각각 몇 배가 되었는지
 *   ratioConstant: 기록이 2개 이상이고 y ÷ x가 모두 같은지
 */
type Params = {
  rules?: Rule[];
  rule?: number;
  x?: number;
  xMax?: number;
  names?: { x?: string; xUnit?: string; y?: string; yUnit?: string };
  join?: boolean;
  ratio?: boolean;
};

export interface ProportionScalerState {
  kind: "times" | "plus";
  k: number;
  x: number;
  y: number;
  history: Vec2[];
  lastFactor: { x: number; y: number } | null;
  ratioConstant: boolean;
}

const isRule = (r: unknown): r is Rule =>
  !!r && typeof r === "object" && ((r as Rule).kind === "times" || (r as Rule).kind === "plus") && typeof (r as Rule).k === "number" && Number.isFinite((r as Rule).k);
const apply = (r: Rule, x: number) => cleanFloat(r.kind === "times" ? r.k * x : x + r.k);
const texRule = (r: Rule) => (r.kind === "times" ? `y = ${r.k === 1 ? "" : fmtNum(r.k).replace("−", "-")}x` : `y = x ${r.k >= 0 ? "+" : "-"} ${Math.abs(r.k)}`);
const times = (f: number) => (Math.abs(f - 1) < 1e-9 ? "그대로" : `${fmtFrac(f)}배`);

export default function ProportionScaler({ params, onState }: WidgetProps<Params, ProportionScalerState>) {
  const p = withDefaults(params, {
    rules: [{ kind: "times", k: 3 }] as unknown[],
    rule: 0,
    x: 1,
    xMax: 8,
    names: {} as Record<string, string>,
    join: false,
    ratio: true,
  });
  const rules = (p.rules as unknown[]).filter(isRule);
  const list = rules.length ? rules : [{ kind: "times", k: 3 } as Rule];
  const xMax = clamp(Math.round(p.xMax), 2, 12);
  const nm = { x: p.names.x ?? "x", xUnit: p.names.xUnit ?? "", y: p.names.y ?? "y", yUnit: p.names.yUnit ?? "" };

  const [ri, setRi] = useState(() => clamp(Math.round(p.rule), 0, list.length - 1));
  const R = list[ri];
  const [x, setX] = useState(() => clamp(Math.round(p.x), 1, xMax));
  const [hist, setHist] = useState<Vec2[]>(() => [[x, apply(R, x)]]);
  const [last, setLast] = useState<{ from: number; to: number } | null>(null);
  const [join, setJoin] = useState(p.join);

  const y = apply(R, x);
  const go = (nx: number) => {
    if (nx === x || nx < 1 || nx > xMax || !Number.isInteger(nx)) return;
    setLast({ from: x, to: nx });
    setX(nx);
    setHist((h) => (h.some(([hx]) => hx === nx) ? h : [...h, [nx, apply(R, nx)]]));
  };
  const switchRule = (i: number) => {
    setRi(i);
    setHist([[x, apply(list[i], x)]]);
    setLast(null);
  };

  const sorted = [...hist].sort((a, b) => a[0] - b[0]);
  const ratios = sorted.map(([hx, hy]) => hy / hx);
  const ratioConstant = sorted.length >= 2 && ratios.every((r) => Math.abs(r - ratios[0]) < 1e-9);
  const yFrom = last ? apply(R, last.from) : null;
  const lastFactor = last && yFrom ? { x: cleanFloat(last.to / last.from), y: cleanFloat(y / yFrom) } : null;

  useReportState(onState, { kind: R.kind, k: R.k, x, y, history: sorted, lastFactor, ratioConstant });

  const yTop = Math.max(...list.map((r) => apply(r, xMax)), 1);
  const yMaxStage = Math.ceil((yTop * 1.08) / (yTop > 20 ? 5 : 1)) * (yTop > 20 ? 5 : 1);
  const xs = (v: number) => `${fmtNum(v)}${nm.xUnit}`;
  const ys = (v: number) => `${fmtNum(v)}${nm.yUnit}`;

  return (
    <WidgetFrame
      hint="x를 2배, 3배로 바꿔 보세요"
      readout={
        <>
          <Readout tone="function">
            <Tex>{texRule(R)}</Tex>
          </Readout>
          <Readout label={nm.x === "x" ? "x" : `${nm.x} x`} tone="gold">
            {xs(x)}
          </Readout>
          <Readout label={nm.y === "y" ? "y" : `${nm.y} y`} tone="function">
            {ys(y)}
          </Readout>
          {p.ratio && <Readout label="y ÷ x">{fmtFrac(y / x, { maxDen: 12 })}</Readout>}
          {lastFactor && (
            <Readout tone={Math.abs(lastFactor.x - lastFactor.y) < 1e-9 ? "good" : "bad"} emphasis>
              {`x가 ${times(lastFactor.x)} → y는 ${times(lastFactor.y)}`}
            </Readout>
          )}
        </>
      }
      controls={
        <>
          <Stepper label={nm.x === "x" ? "x" : `${nm.x}(x)`} value={x} onChange={go} min={1} max={xMax} unit={nm.xUnit} />
          <div className="flex flex-wrap gap-2" role="group" aria-label="x를 몇 배로">
            {[2, 3].map((m) => (
              <KitButton key={m} onClick={() => go(x * m)} disabled={x * m > xMax} aria-label={`x를 ${m}배로`}>
                {`×${m}`}
              </KitButton>
            ))}
            <KitButton onClick={() => go(x / 2)} disabled={x % 2 !== 0} aria-label="x를 2분의 1배로">
              ×½
            </KitButton>
          </div>
          {list.length > 1 && (
            <Segmented
              label="규칙 고르기"
              value={ri}
              onChange={switchRule}
              tone="function"
              options={list.map((r, i) => ({ value: i, label: <Tex>{texRule(r)}</Tex>, ariaLabel: texRule(r) }))}
            />
          )}
          <Toggle label="점 잇기" checked={join} onChange={setJoin} tone="function" />
          <KitButton
            variant="ghost"
            onClick={() => {
              setHist([[x, y]]);
              setLast(null);
            }}
            disabled={hist.length < 2}
          >
            기록 지우기
          </KitButton>
        </>
      }
      footer={
        <div className="w-0 min-w-full overflow-x-auto">
          <table className="min-w-max border-collapse text-center text-sm" style={{ fontVariantNumeric: "tabular-nums" }}>
            <caption className="sr-only">지금까지 만든 x와 y의 짝</caption>
            <tbody>
              <tr>
                <th scope="row" className="w-14 border border-line bg-sunken px-2 py-1.5 font-semibold text-ink">
                  x
                </th>
                {sorted.map(([hx]) => (
                  <td key={hx} className={`min-w-11 border border-line px-2 py-1.5 ${hx === x ? "bg-gold-soft font-semibold text-ink" : ""}`}>
                    {fmtNum(hx)}
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row" className="border border-line bg-sunken px-2 py-1.5 font-semibold text-ink">
                  y
                </th>
                {sorted.map(([hx, hy]) => (
                  <td key={hx} className={`border border-line px-2 py-1.5 ${hx === x ? "bg-gold-soft font-semibold text-ink" : ""}`}>
                    {fmtNum(hy)}
                  </td>
                ))}
              </tr>
              {p.ratio && (
                <tr>
                  <th scope="row" className="border border-line bg-sunken px-2 py-1.5 text-xs font-semibold text-ink">
                    y ÷ x
                  </th>
                  {sorted.map(([hx, hy]) => (
                    <td key={hx} className={`border border-line px-2 py-1.5 ${ratioConstant ? "text-good" : ""}`}>
                      {fmtFrac(hy / hx, { maxDen: 12 })}
                    </td>
                  ))}
                </tr>
              )}
            </tbody>
          </table>
        </div>
      }
    >
      <Stage
        xMin={0}
        xMax={xMax + 0.5}
        yMin={0}
        yMax={yMaxStage}
        aspect={0.62}
        padding={{ top: 14, right: 14, bottom: 24, left: 34 }}
        grid={{ step: [1, yMaxStage > 20 ? 5 : yMaxStage > 10 ? 2 : 1] }}
        axes={{ step: [1, yMaxStage > 20 ? 5 : yMaxStage > 10 ? 2 : 1] }}
        label={`${texRule(R)}의 점 ${sorted.length}개. 지금 점은 (${fmtNum(x)}, ${fmtNum(y)})`}
      >
        {join && sorted.length >= 2 && (
          <>
            <Segment from={[0, apply(R, 0)]} to={sorted[0]} tone="function" weight={2} dashed opacity={0.8} />
            <Polygon points={sorted} closed={false} fill={false} tone="function" weight={2.5} />
          </>
        )}
        {join && sorted.length >= 2 && <Point x={0} y={apply(R, 0)} tone={apply(R, 0) === 0 ? "good" : "bad"} radius={5} hollow />}
        <Segment from={[x, 0]} to={[x, y]} tone="function" weight={1.5} dashed />
        <Segment from={[0, y]} to={[x, y]} tone="gold" weight={1.5} dashed />
        {sorted.map(([hx, hy]) => (
          <Point key={hx} x={hx} y={hy} tone={hx === x ? "gold" : "function"} radius={hx === x ? 7 : 5} />
        ))}
        <Label x={x} y={y} place={x > xMax / 2 ? "nw" : "ne"} gap={10} tone="ink" weight="bold" size={13}>
          {`(${fmtNum(x)}, ${fmtNum(y)})`}
        </Label>
      </Stage>
    </WidgetFrame>
  );
}
