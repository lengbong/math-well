"use client";
/**
 * 갈톤 보드 — 고2 정규분포.
 * 구슬이 핀을 만날 때마다 왼쪽·오른쪽으로 반반 튕겨 바닥 칸에 쌓인다. 칸 번호 = 오른쪽으로 튕긴 횟수.
 * 아래 막대(분홍)는 칸마다 쌓인 구슬의 비율(상대도수). 막대 폭이 1이라 막대 넓이의 합은 늘 1이다.
 * 곡선 켜기(파랑)를 누르면 같은 평균·표준편차를 가진 종 모양 곡선(정규분포)을 겹쳐 본다.
 *
 * params
 * - rows: 핀의 줄 수(기본 6), rowsMin(2), rowsMax(12), lockRows
 * - curve: 처음부터 곡선을 보일지(기본 false), curveToggle: 곡선 스위치(기본 true)
 * - seed: 난수 씨앗(기본 7)
 *
 * onState: { kind: "galton", rows, dropped, counts, rel, curve, middleShare }
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { KitButton, Readout, Slider, Stage, Toggle, WidgetFrame, useReportState, useStage, withDefaults } from "@/widgets/kit";
import { binomialProbs, makeRng, normalPdf, tidy } from "./H2StatsCore";

export const meta: WidgetMeta = {
  title: "갈톤 보드",
  description: "구슬을 떨어뜨려 바닥에 쌓이는 모양이 종 모양(정규분포)에 가까워지는 것을 봐요.",
  strand: "data",
  lab: true,
};

export interface H2StatsGaltonState {
  kind: "galton";
  rows: number;
  dropped: number;
  counts: number[];
  rel: number[];
  curve: boolean;
  middleShare: number;
}

type Params = { rows?: number; rowsMin?: number; rowsMax?: number; lockRows?: boolean; curve?: boolean; curveToggle?: boolean; seed?: number };

export default function H2StatsGaltonBoard({ params, onState }: WidgetProps<Params, H2StatsGaltonState>) {
  const p = withDefaults(params, { rows: 6, rowsMin: 2, rowsMax: 12, lockRows: false, curve: false, curveToggle: true, seed: 7 });
  const [rows, setRowsRaw] = useState(p.rows);
  const [counts, setCounts] = useState<number[]>(() => Array(p.rows + 1).fill(0));
  const [path, setPath] = useState<number[] | null>(null);
  const [curve, setCurve] = useState(p.curve);
  const [rng] = useState(() => makeRng(p.seed));

  const setRows = (r: number) => {
    setRowsRaw(r);
    setCounts(Array(r + 1).fill(0));
    setPath(null);
  };
  const drop = (k: number) => {
    const c = [...counts];
    let last: number[] = [];
    for (let i = 0; i < k; i++) {
      const steps: number[] = [];
      let right = 0;
      for (let r = 0; r < rows; r++) {
        const go = rng() < 0.5 ? 1 : 0;
        right += go;
        steps.push(go);
      }
      c[right] += 1;
      last = steps;
    }
    setCounts(c);
    setPath(last);
  };

  const dropped = counts.reduce((a, b) => a + b, 0);
  const rel = counts.map((v) => (dropped ? tidy(v / dropped) : 0));
  const mid = rows / 2;
  const middleShare = dropped ? tidy(counts.filter((_, k) => Math.abs(k - mid) <= 1).reduce((a, b) => a + b, 0) / dropped) : 0;
  useReportState(onState, { kind: "galton", rows, dropped, counts, rel, curve, middleShare });

  const theory = binomialProbs(rows, 0.5);
  const yTop = Math.max(...theory, ...rel) * 1.25;
  const pinH = yTop * 1.15;

  return (
    <WidgetFrame
      hint="구슬을 떨어뜨려 보세요"
      readout={
        <>
          <Readout label="떨어뜨린 구슬">{dropped}개</Readout>
          <Readout label="가운데 쪽 칸의 비율" tone="data">
            {dropped ? `${Math.round(middleShare * 100)}%` : "—"}
          </Readout>
        </>
      }
      controls={
        <>
          <div className="flex flex-wrap gap-1.5">
            <KitButton tone="data" onClick={() => drop(1)}>
              구슬 1개
            </KitButton>
            <KitButton tone="data" onClick={() => drop(10)}>
              구슬 10개
            </KitButton>
            <KitButton variant="primary" tone="data" onClick={() => drop(100)}>
              구슬 100개
            </KitButton>
            <KitButton variant="ghost" onClick={() => setRows(rows)}>
              비우기
            </KitButton>
          </div>
          <div className="grid items-end gap-3 sm:grid-cols-2">
            {!p.lockRows && <Slider label="핀의 줄 수" ariaLabel="핀의 줄 수" value={rows} min={p.rowsMin} max={p.rowsMax} step={1} tone="ink" onChange={setRows} />}
            {p.curveToggle && <Toggle label="종 모양 곡선 겹치기" checked={curve} onChange={setCurve} tone="function" />}
          </div>
        </>
      }
    >
      <Stage
        xMin={-0.8}
        xMax={rows + 0.8}
        yMin={0}
        yMax={yTop + pinH}
        height={340}
        padding={{ top: 10, right: 8, bottom: 22, left: 8 }}
        label={`갈톤 보드: 핀 ${rows}줄, 구슬 ${dropped}개, 칸별 구슬 ${counts.join(", ")}`}
      >
        <Board rows={rows} yTop={yTop} pinH={pinH} path={path} />
        <Hist rel={rel} counts={counts} />
        {curve && <Curve rows={rows} />}
      </Stage>
    </WidgetFrame>
  );
}

const halo = { stroke: "var(--color-surface)", strokeWidth: 3, paintOrder: "stroke" as const, fontVariantNumeric: "tabular-nums" as const };

function Board({ rows, yTop, pinH, path }: { rows: number; yTop: number; pinH: number; path: number[] | null }) {
  const s = useStage();
  const dy = pinH / (rows + 1);
  const yRow = (r: number) => yTop + pinH - (r + 1) * dy;
  const pins: [number, number][] = [];
  for (let r = 0; r < rows; r++) for (let j = 0; j <= r; j++) pins.push([rows / 2 - r / 2 + j, yRow(r)]);
  let d = "";
  if (path) {
    let x = rows / 2;
    d = `M${s.sx(x)} ${s.sy(yTop + pinH)}`;
    for (let r = 0; r < rows; r++) {
      d += `L${s.sx(x)} ${s.sy(yRow(r)) - 5}`;
      x += path[r] ? 0.5 : -0.5;
    }
    d += `L${s.sx(x)} ${s.sy(yTop * 0.95)}`;
  }
  const pr = Math.max(2, Math.min(4, s.unitX * 0.08));
  return (
    <g aria-hidden="true" className="pointer-events-none">
      {Array.from({ length: rows + 2 }, (_, k) => (
        <path key={k} d={`M${s.sx(k - 0.5)} ${s.sy(0)}V${s.sy(yTop * 1.02)}`} className="stroke-line" strokeWidth={1} />
      ))}
      {pins.map(([x, y], i) => (
        <circle key={i} cx={s.sx(x)} cy={s.sy(y)} r={pr} className="fill-ink-soft" />
      ))}
      {path && (
        <>
          <path d={d} fill="none" className="stroke-gold" strokeWidth={2.5} strokeLinejoin="round" />
          <circle cx={s.sx(path.reduce((a, b) => a + b, 0))} cy={s.sy(yTop * 0.95)} r={5} className="fill-gold" />
        </>
      )}
    </g>
  );
}

function Hist({ rel, counts }: { rel: number[]; counts: number[] }) {
  const s = useStage();
  const y0 = s.sy(0);
  return (
    <g aria-hidden="true" className="pointer-events-none">
      <path d={`M${s.plot.left} ${y0}H${s.plot.right}`} className="stroke-ink-soft" strokeWidth={1.5} />
      {rel.map((v, k) => (
        <g key={k}>
          {v > 0 && (
            <rect
              x={s.sx(k - 0.5)}
              y={s.sy(v)}
              width={s.unitX}
              height={y0 - s.sy(v)}
              className="fill-strand-data-soft stroke-strand-data"
              strokeWidth={1}
              style={{ transition: "y 200ms, height 200ms" }}
            />
          )}
          {counts[k] > 0 && s.unitX >= 22 && (
            <text x={s.sx(k)} y={s.sy(v) - 4} textAnchor="middle" fontSize={11} className="fill-strand-data" style={halo}>
              {counts[k]}
            </text>
          )}
          <text x={s.sx(k)} y={y0 + 15} textAnchor="middle" fontSize={11} className="fill-ink-soft" style={halo}>
            {k}
          </text>
        </g>
      ))}
    </g>
  );
}

function Curve({ rows }: { rows: number }) {
  const s = useStage();
  const m = rows / 2;
  const sd = Math.sqrt(rows) / 2;
  const pts: string[] = [];
  for (let i = 0; i <= 120; i++) {
    const x = -0.8 + ((rows + 1.6) * i) / 120;
    pts.push(`${i ? "L" : "M"}${s.sx(x)} ${s.sy(normalPdf(x, m, sd))}`);
  }
  return <path d={pts.join("")} fill="none" className="stroke-strand-function pointer-events-none" strokeWidth={2.5} aria-hidden="true" />;
}
