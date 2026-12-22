"use client";
/**
 * 채워지는 컵(고3 미적분Ⅱ 급수).
 * 왼쪽 컵에 수열의 항을 차례로 부어 넣는다(조각 하나 = 항 하나). 물 높이가 부분합 Sₙ이고,
 * 오른쪽에는 같은 높이로 Sₙ을 점 (n, Sₙ)으로 찍는다. 물 높이가 어떤 높이(초록 점선)에 한없이 다가가면 급수는 수렴하고,
 * 그 높이가 급수의 합이다. 항이 음수면 물을 덜어 내는 것이라 물 높이가 오르내린다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  Label,
  Point,
  Readout,
  Slider,
  Stage,
  Tex,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtFrac,
  fmtNum,
  roundTo,
  texFrac,
  tone,
  useReportState,
  useStage,
  withDefaults,
  josa,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "채워지는 컵",
  description: "수열의 항을 하나씩 컵에 부어 물 높이(부분합)가 어디로 가는지 봐요. 무한히 부어도 넘치지 않는 컵이 있어요.",
  strand: "function",
  lab: true,
};

interface Series {
  name: string;
  /** k번째 항 */
  term: (k: number, a: number, r: number) => number;
  /** 일반항 tex */
  tex: (a: number, r: number) => string;
  /** 합(발산하면 null) */
  sum: (a: number, r: number) => number | null;
}

const rt = (r: number) => texFrac(r, { maxDen: 24 });
const SERIES: Record<string, Series> = {
  half: { name: "반씩", term: (k) => Math.pow(0.5, k), tex: () => "a_n = \\left(\\frac{1}{2}\\right)^{n}", sum: () => 1 },
  geo: {
    name: "등비",
    term: (k, a, r) => a * Math.pow(r, k - 1),
    tex: (a, r) => `a_n = ${texFrac(a, { maxDen: 24 })} \\times \\left(${rt(r)}\\right)^{n-1}`,
    sum: (a, r) => (Math.abs(r) < 1 - 1e-12 ? a / (1 - r) : a === 0 ? 0 : null),
  },
  tele: { name: "1/(n(n+1))", term: (k) => 1 / (k * (k + 1)), tex: () => "a_n = \\frac{1}{n(n+1)}", sum: () => 1 },
  sqrt: { name: "√(n+1) − √n", term: (k) => Math.sqrt(k + 1) - Math.sqrt(k), tex: () => "a_n = \\sqrt{n+1} - \\sqrt{n}", sum: () => null },
};

/**
 * params
 * - series: "half" | "geo" | "tele" | "sqrt". 기본 "half"
 * - a, r: 등비급수의 첫째항과 공비(geo). 기본 1, 0.5
 * - aSlider: [최소, 최대, 간격]이면 a 슬라이더. rSlider: 같은 꼴로 r 슬라이더
 * - n: 처음 더한 항의 개수. 기본 1 / nMax: 최대. 기본 12
 * - yMax: 무대 높이. 기본 1.25
 * - rim: 컵 테두리 높이(이보다 높으면 넘친다). 기본 yMax
 * - showSum: 합(초록 점선)과 '남은 양'을 보일지. 기본 true
 * - digits: Sₙ을 소수 몇째 자리까지 보일지. 기본 4
 *
 * onState: { series, a, r, n, sn, an, sum, converges, remain }
 */
type Params = {
  series?: string;
  a?: number;
  r?: number;
  aSlider?: number[];
  rSlider?: number[];
  n?: number;
  nMax?: number;
  yMax?: number;
  rim?: number;
  showSum?: boolean;
  digits?: number;
};

export interface H3SeqLimitCupState {
  series: string;
  a: number;
  r: number;
  n: number;
  sn: number;
  an: number;
  sum: number | null;
  converges: boolean;
  remain: number | null;
}

/** 컵은 무대 왼쪽(음수 x) 구역: 그 구역의 비율로 잡아 항의 개수와 상관없이 같은 폭 */
const cupL = (xMin: number) => xMin * 0.94;
const cupR = (xMin: number) => xMin * 0.44;

export default function H3SeqLimitCup({ params, onState }: WidgetProps<Params, H3SeqLimitCupState>) {
  const p = withDefaults(params, {
    series: "half",
    a: 1,
    r: 0.5,
    aSlider: undefined as number[] | undefined,
    rSlider: undefined as number[] | undefined,
    n: 1,
    nMax: 12,
    yMax: 1.25,
    rim: undefined as number | undefined,
    showSum: true,
    digits: 4,
  });
  const key = p.series in SERIES ? p.series : "half";
  const S = SERIES[key];
  const nMax = clamp(Math.round(p.nMax), 2, 200);
  const [nRaw, setN] = useState(() => clamp(Math.round(p.n), 1, nMax));
  const [aRaw, setA] = useState(p.a);
  const [rRaw, setR] = useState(p.r);
  const aS = p.aSlider && p.aSlider.length === 3 ? p.aSlider : null;
  const rS = p.rSlider && p.rSlider.length === 3 ? p.rSlider : null;
  const a = aS ? cleanFloat(roundTo(aRaw, aS[2], aS[0])) : p.a;
  const r = rS ? cleanFloat(roundTo(rRaw, rS[2], rS[0])) : p.r;
  const n = clamp(nRaw, 1, nMax);

  const terms: number[] = [];
  const partial: number[] = [];
  let acc = 0;
  for (let k = 1; k <= n; k++) {
    const t = S.term(k, a, r);
    terms.push(t);
    acc += t;
    partial.push(acc);
  }
  const sn = cleanFloat(partial[n - 1]);
  const an = cleanFloat(terms[n - 1]);
  const sumRaw = S.sum(a, r);
  const sum = sumRaw === null ? null : cleanFloat(sumRaw);
  const remain = sum === null ? null : cleanFloat(sum - sn);
  const converges = sum !== null;
  useReportState(onState, { series: key, a, r, n, sn, an, sum, converges, remain });

  const allPos = terms.every((t) => t >= 0);
  const yMax = p.yMax;
  const yMin = Math.min(-0.05 * yMax, ...partial.map((v) => v - 0.05 * yMax));
  const yStep = niceStep(yMax - yMin);
  const digits = clamp(Math.round(p.digits), 1, 8);
  const fmtS = (v: number) => {
    if (Math.abs(v - Math.round(v)) < 1e-12) return String(Math.round(v)).replace("-", "−");
    // 1.999998이나 0.000002처럼 반올림하면 정수가 되는 값은 자릿수를 늘려 '아직 닿지 않음'이 보이게 한다
    let d = digits;
    while (d < 12 && Number(v.toFixed(d)) === Math.round(v)) d++;
    return v.toFixed(d).replace(/0+$/, "").replace(/\.$/, "").replace("-", "−");
  };
  // 마지막 눈금 숫자와 축 이름 n이 붙지 않게, 마지막 눈금이 축 끝에 가까우면 오른쪽 여백을 늘린다
  const lastTick = Math.floor(nMax / xStep(nMax)) * xStep(nMax);
  const xEnd = nMax + Math.max(0.8, 0.13 * nMax - (nMax - lastTick));
  const rim = typeof p.rim === "number" ? Math.min(p.rim, yMax) : yMax;
  const over = sn > rim + 1e-12;

  return (
    <WidgetFrame
      hint="n을 늘려 한 항씩 부어 보세요. 물 높이와 오른쪽 점이 어디로 가나요?"
      readout={
        <>
          <Readout tone="function">
            <Tex>{S.tex(a, r)}</Tex>
          </Readout>
          <Readout label={<>이번에 부은 양 <Tex>{`a_{${n}}`}</Tex></>} tone="gold">
            {fmtS(an)}
          </Readout>
          <Readout label={<>물 높이 <Tex>{`S_{${n}}`}</Tex></>} tone="function" emphasis>
            {fmtS(sn)}
          </Readout>
          {p.showSum && sum !== null && (
            <Readout label="끝까지 부으면" tone="good">
              <Tex>{`${texFrac(sum, { maxDen: 60 })}`}</Tex>
            </Readout>
          )}
          {p.showSum && remain !== null && (
            <Readout label="남은 양" tone="soft">
              {fmtS(remain)}
            </Readout>
          )}
          {p.showSum && sum === null && <Readout tone="bad">물 높이가 한 곳에 머물지 않아요</Readout>}
        </>
      }
      controls={
        <>
          <Slider label="더한 항의 개수 n" value={nRaw} onChange={(v) => setN(Math.round(v))} min={1} max={nMax} step={1} tone="function" />
          {aS && <Slider label={<Tex>a</Tex>} ariaLabel="첫째항 a" value={aRaw} onChange={setA} min={aS[0]} max={aS[1]} step={aS[2]} format={(v) => fmtFrac(cleanFloat(roundTo(v, aS[2], aS[0])), { maxDen: 24 })} tone="algebra" />}
          {rS && (
            <Slider
              label={<Tex>r</Tex>}
              ariaLabel="공비 r"
              value={rRaw}
              onChange={setR}
              min={rS[0]}
              max={rS[1]}
              step={rS[2]}
              format={(v) => fmtFrac(cleanFloat(roundTo(v, rS[2], rS[0])), { maxDen: 24 })}
              tone="algebra"
            />
          )}
        </>
      }
    >
      <Stage
        xMin={-0.36 * (nMax + 0.8)}
        xMax={xEnd}
        yMin={yMin}
        yMax={yMax}
        aspect={0.7}
        axes={{ xLabel: "n", yLabel: "", step: [xStep(nMax), yStep], format: (v, ax) => (ax === "x" ? (v > 0 ? String(v) : "") : fmtNum(v)) }}
        grid={false}
        label={`컵에 ${n}개의 항을 부은 물 높이 ${josa(fmtS(sn), "과/와")} 부분합의 점`}
      >
        <HGuides step={yStep} />
        {p.showSum && sum !== null && <SumLine y={sum} />}
        <Cup allPos={allPos} partial={partial} over={over} rim={rim} />
        <LevelLine y={sn} n={n} />
        {partial.map((v, i) => (
          <Point key={i} x={i + 1} y={clamp(v, yMin, yMax)} tone={i === n - 1 ? "function" : "faint"} radius={i === n - 1 ? 5.5 : 3.5} />
        ))}
        {over && (
          <Label x={-0.25 * (nMax + 0.8)} y={yMax} place="s" tone="bad" weight="bold">
            넘쳐요!
          </Label>
        )}
      </Stage>
    </WidgetFrame>
  );
}

function xStep(nMax: number) {
  return nMax <= 12 ? 2 : nMax <= 30 ? 5 : nMax <= 60 ? 10 : 20;
}

function niceStep(range: number) {
  const raw = range / 5;
  const m = Math.pow(10, Math.floor(Math.log10(raw)));
  const k = raw / m;
  return (k < 1.5 ? 1 : k < 3.5 ? 2 : k < 7.5 ? 5 : 10) * m;
}

/** 가로 안내선(컵과 점 그래프에 같은 높이) */
function HGuides({ step }: { step: number }) {
  const s = useStage();
  const ys: number[] = [];
  for (let y = Math.ceil(s.yMin / step) * step; y <= s.yMax + 1e-9; y += step) ys.push(cleanFloat(y));
  return (
    <g pointerEvents="none">
      {ys.map((y) => (
        <line key={y} x1={s.plot.left} x2={s.plot.right} y1={s.sy(y)} y2={s.sy(y)} className="stroke-line" strokeWidth={1} />
      ))}
    </g>
  );
}

/** 합(초록 점선) */
function SumLine({ y }: { y: number }) {
  const s = useStage();
  if (y > s.yMax || y < s.yMin) return null;
  return (
    <g pointerEvents="none">
      {/* y축 눈금 숫자를 가리지 않게 컵 쪽과 점 쪽을 나눠 긋는다 */}
      <line x1={s.sx(cupL(s.xMin))} x2={s.sx(cupR(s.xMin))} y1={s.sy(y)} y2={s.sy(y)} className={tone("good").stroke} strokeWidth={2} strokeDasharray="7 5" />
      <line x1={s.sx(0) + 2} x2={s.plot.right} y1={s.sy(y)} y2={s.sy(y)} className={tone("good").stroke} strokeWidth={2} strokeDasharray="7 5" />
      <Label x={s.xMax - 0.1} y={y} place="nw" tone="good" weight="bold">
        합
      </Label>
    </g>
  );
}

/** 지금 물 높이를 컵에서 점까지 잇는 선 */
function LevelLine({ y, n }: { y: number; n: number }) {
  const s = useStage();
  const yy = s.sy(clamp(y, s.yMin, s.yMax));
  return <line x1={s.sx(cupR(s.xMin))} x2={s.sx(n)} y1={yy} y2={yy} className={tone("function").stroke} strokeWidth={1.25} strokeDasharray="3 3" opacity={0.8} pointerEvents="none" />;
}

/** 컵: 양수 항뿐이면 조각을 쌓고, 아니면 물 높이만 */
function Cup({ allPos, partial, over, rim }: { allPos: boolean; partial: number[]; over: boolean; rim: number }) {
  const s = useStage();
  const x1 = s.sx(cupL(s.xMin));
  const x2 = s.sx(cupR(s.xMin));
  const y0 = s.sy(0);
  const top = rim >= s.yMax ? s.plot.top + 2 : s.sy(rim);
  const pieces: { lo: number; hi: number; i: number }[] = [];
  if (allPos) {
    let prev = 0;
    partial.forEach((v, i) => {
      pieces.push({ lo: prev, hi: v, i });
      prev = v;
    });
  }
  const last = partial.length - 1;
  const lvl = clamp(partial[last], s.yMin, s.yMax);
  return (
    <g pointerEvents="none">
      {allPos ? (
        pieces.map(({ lo, hi, i }) => {
          const ya = s.sy(clamp(hi, s.yMin, s.yMax));
          const yb = s.sy(clamp(lo, s.yMin, s.yMax));
          const t = i === last ? tone("gold") : tone(i % 2 === 0 ? "function" : "brand");
          return <rect key={i} x={x1 + 2} y={ya} width={x2 - x1 - 4} height={Math.max(0, yb - ya)} className={`${t.fill} stroke-surface`} strokeWidth={yb - ya > 3 ? 1 : 0} opacity={i === last ? 0.85 : 0.55} />;
        })
      ) : (
        <rect x={x1 + 2} y={Math.min(s.sy(lvl), y0)} width={x2 - x1 - 4} height={Math.abs(y0 - s.sy(lvl))} className={tone("function").fill} opacity={0.45} />
      )}
      {!allPos && partial.length > 1 && <ChangeArrow from={partial[last - 1]} to={partial[last]} />}
      {/* 컵 테두리 */}
      <path d={`M${x1} ${top}L${x1} ${y0}L${x2} ${y0}L${x2} ${top}`} className={`${over ? tone("bad").stroke : "stroke-ink-soft"}`} strokeWidth={2.5} fill="none" strokeLinejoin="round" />
    </g>
  );
}

/** 지난번 물 높이 → 이번 물 높이 화살표(덜어 내면 아래로) */
function ChangeArrow({ from, to }: { from: number; to: number }) {
  const s = useStage();
  const x = s.sx(cupR(s.xMin)) + 10;
  const ya = s.sy(clamp(from, s.yMin, s.yMax));
  const yb = s.sy(clamp(to, s.yMin, s.yMax));
  if (Math.abs(yb - ya) < 4) return null;
  const dir = yb < ya ? -1 : 1;
  return (
    <g className={tone("gold").stroke} strokeWidth={2} fill="none">
      <line x1={x} x2={x} y1={ya} y2={yb} />
      <path d={`M${x - 5} ${yb - dir * 7}L${x} ${yb}L${x + 5} ${yb - dir * 7}`} />
    </g>
  );
}
