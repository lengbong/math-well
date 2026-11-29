"use client";
/**
 * rⁿ 막대(고3 미적분Ⅱ 등비수열의 극한).
 * '매번 r배 하는 복사기'에 1을 넣고 n번 돌린 결과 rⁿ을 막대로 세운다. 주황 점선은 높이 1과 −1(크기 1의 벽).
 * r을 움직이면 막대가 줄어 0으로 가는지(|r| < 1), 그대로인지(r = 1), 커지는지(r > 1), 위아래로 오가는지(r ≤ −1) 보인다.
 * mode "x"에서는 r이 x의 식 (px + q)/d로 정해지고, 학생은 x를 움직인다(수렴 조건 문제).
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  Label,
  NumberLine,
  NumberLineInterval,
  NumberLinePoint,
  Readout,
  Segment,
  Slider,
  Stage,
  Tex,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtFrac,
  fmtNum,
  josa,
  roundTo,
  texFrac,
  tone,
  useReportState,
  useStage,
  withDefaults,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "rⁿ 막대",
  description: "1에 r을 계속 곱한 rⁿ을 막대로 세워요. r의 크기가 1보다 작은지 큰지에 따라 막대가 줄어들거나 커지거나 오가요.",
  strand: "function",
  lab: true,
};

/**
 * params
 * - r: 처음 공비. 기본 0.5
 * - rRange: [최소, 최대, 간격]. 기본 [-1.5, 1.5, 0.05]
 * - a: 첫째항(막대 = a·rⁿ⁻¹). 없으면 rⁿ을 그린다
 * - nMax: 막대 개수. 기본 12
 * - yMax: 무대 높이(위아래 대칭). 기본 2.2
 * - signed: 아래쪽(음수)도 보일지. 기본 true
 * - zones: 공비 수직선(−1 < r ≤ 1 구간)을 보일지. 기본 false
 * - verdict: 수렴·발산 판정 글을 보일지. 기본 true
 * - unit: 막대 값 뒤 단위(예: "mg"). 기본 ""
 * - rLabel: r 슬라이더 이름(예: "남는 비율"). percent: r을 %로 보이기. hint: 위쪽 안내 글
 * - x: { p, q, d, min, max, step, start } 가 있으면 r = (p·x + q)/d 이고 x를 움직인다
 *
 * onState: { r, x, kind, converges, limit, last }
 *   kind: "zero" | "one" | "plusInf" | "osc" (r = −1) | "oscInf" (r < −1) | "const0"(r = 0)
 */
type XMode = { p?: number; q?: number; d?: number; min?: number; max?: number; step?: number; start?: number };
type Params = {
  r?: number;
  rRange?: number[];
  a?: number;
  nMax?: number;
  yMax?: number;
  signed?: boolean;
  zones?: boolean;
  verdict?: boolean;
  unit?: string;
  x?: XMode;
  rLabel?: string;
  percent?: boolean;
  hint?: string;
};

export interface H3SeqLimitPowerBarsState {
  r: number;
  x: number | null;
  kind: string;
  converges: boolean;
  limit: number | null;
  last: number;
}

const near = (a: number, b: number) => Math.abs(a - b) < 1e-9;

export function classify(r: number): { kind: string; converges: boolean; limit: number | null } {
  if (near(r, 1)) return { kind: "one", converges: true, limit: 1 };
  if (near(r, 0)) return { kind: "const0", converges: true, limit: 0 };
  if (Math.abs(r) < 1) return { kind: "zero", converges: true, limit: 0 };
  if (r > 1) return { kind: "plusInf", converges: false, limit: null };
  if (near(r, -1)) return { kind: "osc", converges: false, limit: null };
  return { kind: "oscInf", converges: false, limit: null };
}

export default function H3SeqLimitPowerBars({ params, onState }: WidgetProps<Params, H3SeqLimitPowerBarsState>) {
  const p = withDefaults(params, {
    r: 0.5,
    rRange: [-1.5, 1.5, 0.05] as number[],
    a: undefined as number | undefined,
    nMax: 12,
    yMax: 2.2,
    signed: true,
    zones: false,
    verdict: true,
    unit: "",
    x: undefined as XMode | undefined,
    rLabel: undefined as string | undefined,
    percent: false,
    hint: undefined as string | undefined,
  });
  const [rMin, rMax, rStep] = p.rRange.length === 3 ? p.rRange : [-1.5, 1.5, 0.05];
  const xm = p.x ? { p: p.x.p ?? 1, q: p.x.q ?? 0, d: p.x.d ?? 1, min: p.x.min ?? -5, max: p.x.max ?? 5, step: p.x.step ?? 1, start: p.x.start ?? 0 } : null;
  const [rRaw, setR] = useState(() => clamp(p.r, rMin, rMax));
  const [xRaw, setX] = useState(() => (xm ? clamp(xm.start, xm.min, xm.max) : 0));
  const x = xm ? cleanFloat(roundTo(xRaw, xm.step, xm.min)) : null;
  const r = xm ? cleanFloat((xm.p * (x as number) + xm.q) / xm.d) : cleanFloat(roundTo(rRaw, rStep, rMin));
  const nMax = clamp(Math.round(p.nMax), 4, 30);
  const hasA = typeof p.a === "number";
  const a = hasA ? (p.a as number) : 1;
  const term = (n: number) => (hasA ? a * Math.pow(r, n - 1) : Math.pow(r, n));
  const vals = Array.from({ length: nMax }, (_, i) => cleanFloat(term(i + 1)));
  const c = classify(r);
  const limit = c.limit === null ? null : hasA ? (c.kind === "one" ? a : 0) : c.limit;
  useReportState(onState, { r, x, kind: c.kind, converges: c.converges, limit, last: vals[nMax - 1] });

  const yMax = p.yMax;
  const yMin = p.signed ? -yMax : -yMax * 0.08;
  // 간격이 0.05처럼 소수로 딱 떨어지면 r을 소수(1.1, −0.5)로, 1/12처럼 아니면 분수로 보인다
  const decimalR = !xm && Math.abs(rStep * 100 - Math.round(rStep * 100)) < 1e-9;
  const rTex = decimalR ? String(r) : texFrac(r, { maxDen: 20 });
  const fmtR = (v: number) => (decimalR ? fmtNum(v) : fmtFrac(v, { maxDen: 20 }));
  const termTex = hasA ? `${fmtNum(a)} \\times \\left(${rTex}\\right)^{n-1}` : `\\left(${rTex}\\right)^{n}`;
  const u = p.unit;

  const verdictText =
    c.kind === "zero"
      ? r < 0
        ? "부호가 바뀌면서 0에 다가가요 → 0으로 수렴"
        : "막대가 점점 줄어 0에 다가가요 → 0으로 수렴"
      : c.kind === "const0"
        ? "처음부터 모두 0이에요 → 0으로 수렴"
        : c.kind === "one"
          ? `막대가 그대로예요 → ${josa(u ? `${fmtNum(hasA ? a : 1)} ${u}` : fmtNum(hasA ? a : 1), "으로/로")} 수렴`
          : c.kind === "plusInf"
            ? "막대가 한없이 커져요 → 양의 무한대로 발산"
            : c.kind === "osc"
              ? "1과 −1을 번갈아 가요 → 발산(진동)"
              : "위아래로 오가며 점점 커져요 → 발산(진동)";
  const verdictTone = c.converges ? "good" : "bad";

  return (
    <WidgetFrame
      hint={p.hint ?? (xm ? "x를 움직여 보세요. r이 따라 바뀌어요" : "막대 = 1을 'r배 복사기'에 n번 돌린 결과예요. r을 움직여 보세요")}
      readout={
        <>
          <Readout tone="function">
            <Tex>{`${hasA ? "a_n" : "r^n"} = ${termTex}`}</Tex>
          </Readout>
          {xm && (
            <Readout label="r" tone="algebra">
              <Tex>{`r = ${xRTex(xm)} = ${rTex}`}</Tex>
            </Readout>
          )}
          <Readout label={`${nMax}번째 막대`} tone="function">
            {`${fmtBig(vals[nMax - 1])}${u ? ` ${u}` : ""}`}
          </Readout>
          {p.verdict && (
            <Readout tone={verdictTone} emphasis>
              {verdictText}
            </Readout>
          )}
        </>
      }
      controls={
        xm ? (
          <Slider label={<Tex>x</Tex>} ariaLabel="x" value={xRaw} onChange={setX} min={xm.min} max={xm.max} step={xm.step} format={(v) => fmtFrac(v)} tone="algebra" />
        ) : (
          <Slider
            label={p.rLabel ?? <Tex>r</Tex>}
            ariaLabel={p.rLabel ?? "공비 r"}
            value={rRaw}
            onChange={setR}
            min={rMin}
            max={rMax}
            step={rStep}
            format={(v) => (p.percent ? `${Math.round(cleanFloat(roundTo(v, rStep, rMin)) * 100)}%` : fmtR(cleanFloat(roundTo(v, rStep, rMin))))}
            marks={[-1, 0, 1].filter((m) => m >= rMin && m <= rMax)}
            tone="algebra"
          />
        )
      }
      footer={
        p.zones ? (
          <div className="min-w-0">
            <p className="mb-1 text-xs text-ink-soft">공비 r의 자리(초록 = 수렴하는 구간)</p>
            <NumberLine min={-2} max={2} step={1} subdivisions={2} labels="number" above={40} label="공비 r의 수직선">
              <NumberLineInterval from={-1} to={1} includeFrom={false} includeTo tone="good" lift={10} />
              <NumberLinePoint value={clamp(r, -2, 2)} label="지금의 r" tone="algebra" name="r" />
            </NumberLine>
          </div>
        ) : undefined
      }
    >
      <Stage
        xMin={-0.09 * (nMax + 0.8)}
        xMax={nMax + 0.8}
        yMin={yMin}
        yMax={yMax}
        aspect={0.7}
        grid={{ step: [1, yMax > 6 ? niceStep(yMax) : 0.5] }}
        axes={{ xLabel: "n", yLabel: "", step: [2, yMax > 6 ? niceStep(yMax) : 0.5], format: (v, ax) => (ax === "x" ? (v > 0 ? String(v) : "") : fmtNum(v)) }}
        label={`r = ${fmtNum(r)}일 때 막대 ${nMax}개`}
      >
        {vals.map((v, i) => (
          <Bar key={i} n={i + 1} v={v} />
        ))}
        {!hasA && <OneWalls signed={p.signed} />}
        {limit !== null && hasA && <Segment from={[0, limit]} to={[nMax + 0.8, limit]} tone="good" weight={1.5} dashed />}
      </Stage>
    </WidgetFrame>
  );
}

function niceStep(y: number) {
  const raw = y / 4;
  const m = Math.pow(10, Math.floor(Math.log10(raw)));
  const k = raw / m;
  return (k < 1.5 ? 1 : k < 3.5 ? 2 : k < 7.5 ? 5 : 10) * m;
}

function xRTex(x: { p: number; q: number; d: number }) {
  const px = x.p === 1 ? "x" : x.p === -1 ? "-x" : `${x.p}x`;
  const num = x.q === 0 ? px : `${px} ${x.q > 0 ? "+" : "-"} ${Math.abs(x.q)}`;
  return x.d === 1 ? num : `\\frac{${num}}{${x.d}}`;
}

function fmtBig(v: number) {
  if (Math.abs(v) >= 1000) return fmtNum(v, { digits: 0 });
  if (v !== 0 && Math.abs(v) < 0.01) return Number(v.toPrecision(3)).toString().replace("-", "−");
  return fmtNum(v, { digits: 4 });
}

/** 높이 1, −1 벽(주황 점선) */
function OneWalls({ signed }: { signed: boolean }) {
  const s = useStage();
  const x2 = s.plot.right;
  const els = [1, ...(signed ? [-1] : [])].filter((y) => y <= s.yMax && y >= s.yMin);
  return (
    <>
      {els.map((y) => (
        <g key={y} pointerEvents="none">
          <line x1={s.sx(0)} x2={x2} y1={s.sy(y)} y2={s.sy(y)} className={tone("gold").stroke} strokeWidth={1.5} strokeDasharray="6 4" />
        </g>
      ))}
      <Label x={s.xMax - 0.1} y={1} place="nw" tone="gold" weight="bold">
        높이 1
      </Label>
    </>
  );
}

/** 막대 하나(무대 밖으로 나가면 잘라 그리고 끝에 화살표) */
function Bar({ n, v }: { n: number; v: number }) {
  const s = useStage();
  const w = 0.62;
  const top = clamp(v, s.yMin, s.yMax);
  const over = v > s.yMax || v < s.yMin;
  const x1 = s.sx(n - w / 2);
  const x2 = s.sx(n + w / 2);
  const y0 = s.sy(0);
  const y1 = s.sy(top);
  const t = tone(v >= 0 ? "function" : "data");
  const cx = (x1 + x2) / 2;
  return (
    <g pointerEvents="none">
      <rect x={x1} y={Math.min(y0, y1)} width={x2 - x1} height={Math.max(Math.abs(y1 - y0), v === 0 ? 0 : 1)} className={t.fill} opacity={0.75} />
      {over && <path d={v > 0 ? `M${cx - 7} ${y1 + 10}L${cx} ${y1 + 1}L${cx + 7} ${y1 + 10}Z` : `M${cx - 7} ${y1 - 10}L${cx} ${y1 - 1}L${cx + 7} ${y1 - 10}Z`} className="fill-surface" />}
    </g>
  );
}
