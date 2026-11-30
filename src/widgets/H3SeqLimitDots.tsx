"use client";
/**
 * 수열의 점과 '과녁 띠'(고3 미적분Ⅱ 수열의 극한).
 * 수열의 항 aₙ을 점 (n, aₙ)으로 찍는다. 극한값 주위에 주황 띠를 깔고 폭을 좁혀 가면서,
 * '문지기 N'을 옮겨 "N번째 항부터는 모두 띠 안"이 되는 자리를 찾는다. 띠를 아무리 좁혀도 문지기를 찾을 수 있으면 수렴.
 * 발산하는 수열은 점이 무대 밖으로 뚫고 나가거나(화살표), 띠를 옮겨도 모두 가둘 수 없다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  DragPoint,
  Label,
  Point,
  Readout,
  Segment,
  Segmented,
  Slider,
  Stage,
  Tex,
  Toggle,
  WidgetFrame,
  clamp,
  cleanFloat,
  fmtNum,
  onHorizontal,
  tone,
  useReportState,
  useStage,
  withDefaults,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "수열의 점과 과녁 띠",
  description: "수열의 항을 점으로 찍고, 극한값 둘레의 띠를 좁히면서 몇 번째 항부터 모두 띠 안에 들어오는지 찾아요.",
  strand: "function",
  lab: true,
};

interface Seq {
  tex: string;
  f: (n: number) => number;
  /** 극한값(수렴하지 않으면 null) */
  limit: number | null;
  /** 발산하는 모양 */
  kind: "conv" | "plus" | "minus" | "osc";
  y: [number, number];
  name: string;
  /** 샌드위치로 감싸는 두 수열 */
  squeeze?: [(n: number) => number, (n: number) => number, string, string];
}

const SEQS: Record<string, Seq> = {
  inv: { name: "1/n", tex: "a_n = \\frac{1}{n}", f: (n) => 1 / n, limit: 0, kind: "conv", y: [-0.3, 1.2] },
  nines: { name: "0.9, 0.99, …", tex: "a_n = 1 - \\left(\\frac{1}{10}\\right)^{n}", f: (n) => 1 - Math.pow(10, -n), limit: 1, kind: "conv", y: [-0.1, 1.3] },
  ratio: { name: "(2n−1)/(n+2)", tex: "a_n = \\frac{2n - 1}{n + 2}", f: (n) => (2 * n - 1) / (n + 2), limit: 2, kind: "conv", y: [-0.2, 2.6] },
  rootdiff: { name: "√(n²+n) − n", tex: "a_n = \\sqrt{n^2 + n} - n", f: (n) => Math.sqrt(n * n + n) - n, limit: 0.5, kind: "conv", y: [-0.1, 0.9] },
  alt: {
    name: "(−1)ⁿ/n",
    tex: "a_n = \\frac{(-1)^n}{n}",
    f: (n) => (n % 2 === 0 ? 1 : -1) / n,
    limit: 0,
    kind: "conv",
    y: [-1.2, 1.2],
    squeeze: [(n) => -1 / n, (n) => 1 / n, "-\\frac{1}{n}", "\\frac{1}{n}"],
  },
  square: { name: "n²", tex: "a_n = n^2", f: (n) => n * n, limit: null, kind: "plus", y: [-5, 60] },
  down: { name: "3 − n", tex: "a_n = 3 - n", f: (n) => 3 - n, limit: null, kind: "minus", y: [-14, 4] },
  osc: { name: "(−1)ⁿ", tex: "a_n = (-1)^n", f: (n) => (n % 2 === 0 ? 1 : -1), limit: null, kind: "osc", y: [-1.6, 1.6] },
};

const BANDS = [1, 0.5, 0.3, 0.2, 0.1, 0.05, 0.03];

/**
 * params
 * - seq: 처음 수열(SEQS의 키). 기본 "inv"
 * - choices: 고를 수 있는 수열 키 목록. 기본 [seq] (하나면 고르기 칸을 숨긴다)
 * - nMax: 보이는 항의 개수. 기본 30
 * - band: 처음 띠의 반폭(BANDS 중 하나). 기본 0.5 / bandLock: 띠 폭 고정
 * - showBand: 띠를 보일지. 기본 true
 * - moveBand: 띠의 가운데를 옮기는 슬라이더(발산하는 수열을 가둬 보기). 기본 false
 * - center: 처음 띠 가운데(moveBand일 때). 기본 0
 * - gate: 문지기 N을 둘지. 기본 true / gateAt: 처음 자리. 기본 1
 * - squeeze: 샌드위치 두 수열을 함께 그릴지(SEQS에 있을 때). 기본 false
 * - showLimit: 극한값 점선과 글자. 기본 true
 * - zoom: '띠에 맞춰 확대' 스위치(세로를 띠 반폭의 4배까지만 보이게). 기본 true
 *
 * onState: { seq, limit, kind, band, center, gate, aGate, allInside, firstGood, atFirst }
 *   allInside = 문지기 N부터 끝(nMax)까지 모든 점이 띠 안(|aₙ − 가운데| < 반폭)
 *   firstGood = 그런 N 중 가장 작은 값(없으면 null), atFirst = gate === firstGood
 */
type Params = {
  seq?: string;
  choices?: string[];
  nMax?: number;
  band?: number;
  bandLock?: boolean;
  showBand?: boolean;
  moveBand?: boolean;
  center?: number;
  gate?: boolean;
  gateAt?: number;
  squeeze?: boolean;
  showLimit?: boolean;
  zoom?: boolean;
};

export interface H3SeqLimitDotsState {
  seq: string;
  limit: number | null;
  kind: string;
  band: number;
  center: number;
  gate: number;
  aGate: number;
  allInside: boolean;
  firstGood: number | null;
  atFirst: boolean;
}

export default function H3SeqLimitDots({ params, onState }: WidgetProps<Params, H3SeqLimitDotsState>) {
  const p = withDefaults(params, {
    seq: "inv",
    choices: undefined as string[] | undefined,
    nMax: 30,
    band: 0.5,
    bandLock: false,
    showBand: true,
    moveBand: false,
    center: 0,
    gate: true,
    gateAt: 1,
    squeeze: false,
    showLimit: true,
    zoom: true,
  });
  const choices = (p.choices ?? [p.seq]).filter((k) => k in SEQS);
  const [key, setKey] = useState(() => (p.seq in SEQS ? p.seq : "inv"));
  const [bandIdx, setBandIdx] = useState(() => {
    const i = BANDS.findIndex((b) => Math.abs(b - p.band) < 1e-9);
    return i < 0 ? 1 : i;
  });
  const nMax = clamp(Math.round(p.nMax), 5, 60);
  const [gateRaw, setGate] = useState(() => clamp(Math.round(p.gateAt), 1, nMax));
  const [centerRaw, setCenter] = useState(p.center);
  const [zoomed, setZoomed] = useState(false);

  const s = SEQS[key];
  const band = BANDS[bandIdx];
  const center = p.moveBand ? centerRaw : (s.limit ?? centerRaw);
  const gate = clamp(gateRaw, 1, nMax);
  const showBand = p.showBand && (s.limit !== null || p.moveBand);

  const ns = Array.from({ length: nMax }, (_, i) => i + 1);
  const vals = ns.map((n) => s.f(n));
  const inside = vals.map((v) => Math.abs(v - center) < band - 1e-12);
  // 끝에서부터 모두 안인 가장 앞 자리
  let firstGood: number | null = null;
  for (let i = nMax - 1; i >= 0; i--) {
    if (!inside[i]) break;
    firstGood = i + 1;
  }
  const allInside = showBand && inside.slice(gate - 1).every(Boolean);
  const outsideAfter = showBand ? ns.filter((n) => n >= gate && !inside[n - 1]) : [];
  const aGate = cleanFloat(vals[gate - 1]);

  useReportState(onState, {
    seq: key,
    limit: s.limit,
    kind: s.kind,
    band,
    center: cleanFloat(center),
    gate,
    aGate,
    allInside,
    firstGood: showBand ? firstGood : null,
    atFirst: showBand && firstGood !== null && gate === firstGood,
  });

  const zoomOn = zoomed && showBand && p.zoom;
  const [yMin, yMax] = zoomOn ? [center - 4 * band, center + 4 * band] : s.y;
  // 극한값이 0이면 점선이 x축 위에 놓여 묻힌다. 그때는 굵게 그려 축 위로 드러나게 한다
  const limitWeight = s.limit !== null && Math.abs(s.limit) < 1e-9 ? 3.5 : 1.5;
  const kindText =
    s.kind === "plus" ? "점이 한없이 위로 올라가요" : s.kind === "minus" ? "점이 한없이 아래로 내려가요" : s.kind === "osc" ? "점이 두 높이를 오가요" : null;

  return (
    <WidgetFrame
      hint={p.gate ? "아래쪽 문지기 N(◆)을 끌어 옮겨 보세요. 화살표 키로도 돼요" : "점들이 어디로 가는지 보세요"}
      readout={
        <>
          <Readout tone="function">
            <Tex>{s.tex}</Tex>
          </Readout>
          {p.gate && (
            <Readout label={`${gate}번째 항`} tone="function">
              {fmtLong(aGate)}
            </Readout>
          )}
          {showBand && (
            <Readout label="주황 띠" tone="gold">
              {`${fmtNum(center, { digits: 3 })} ± ${fmtNum(band, { digits: 3 })}`}
            </Readout>
          )}
          {p.gate && showBand && allInside && (
            <Readout tone="good" emphasis>
              {`${gate}번째 항부터는 보이는 점이 모두 띠 안이에요`}
            </Readout>
          )}
          {p.gate && showBand && !allInside && outsideAfter.length > 0 && (
            <Readout tone="bad">{`문지기 뒤에 띠 밖의 점이 ${outsideAfter.length}개 있어요`}</Readout>
          )}
          {kindText && !showBand && <Readout tone="soft">{kindText}</Readout>}
        </>
      }
      controls={
        <>
          {choices.length > 1 && (
            <Segmented
              label="수열 고르기"
              value={key}
              onChange={(k) => setKey(k)}
              options={choices.map((k) => ({ value: k, label: SEQS[k].name, ariaLabel: `수열 ${SEQS[k].name}` }))}
              tone="function"
            />
          )}
          {showBand && !p.bandLock && (
            <Slider
              label="띠의 반폭"
              value={bandIdx}
              onChange={(v) => setBandIdx(Math.round(v))}
              min={0}
              max={BANDS.length - 1}
              step={1}
              format={(v) => `± ${fmtNum(BANDS[Math.round(v)], { digits: 3 })}`}
              valueText={(v) => `띠의 반폭 ${fmtNum(BANDS[Math.round(v)], { digits: 3 })}`}
              tone="gold"
            />
          )}
          {showBand && p.zoom && <Toggle label="띠에 맞춰 확대" checked={zoomed} onChange={setZoomed} tone="gold" />}
          {p.moveBand && (
            <Slider
              label="띠의 가운데"
              value={centerRaw}
              onChange={setCenter}
              min={Math.ceil(s.y[0] * 2) / 2}
              max={Math.floor(s.y[1] * 2) / 2}
              step={0.1}
              format={(v) => fmtNum(v, { digits: 1 })}
              tone="gold"
            />
          )}
        </>
      }
    >
      <Stage
        xMin={-0.09 * (nMax + 0.8)}
        xMax={nMax + 0.8}
        yMin={yMin}
        yMax={yMax}
        aspect={0.7}
        grid={{ step: [5, niceY(yMax - yMin)] }}
        axes={{ xLabel: "n", yLabel: "aₙ", step: [5, niceY(yMax - yMin)], format: (v, ax) => (ax === "x" ? (v > 0 ? String(v) : "") : fmtNum(v, { digits: 3 })) }}
        label={`수열 ${s.name}의 항을 점 (n, aₙ)으로 찍은 그림`}
      >
        {showBand && <Band center={center} half={band} />}
        {showBand && p.showLimit && s.limit !== null && !p.moveBand && (
          <>
            <Segment from={[0, s.limit]} to={[nMax + 0.8, s.limit]} tone="gold" weight={limitWeight} dashed />
            <Label x={nMax + 0.6} y={Math.min(s.limit + band, yMax)} place="nw" tone="gold" weight="bold">
              {`극한값 ${fmtNum(s.limit)}`}
            </Label>
          </>
        )}
        {!showBand && p.showLimit && s.limit !== null && (
          <Segment from={[0, s.limit]} to={[nMax + 0.8, s.limit]} tone="gold" weight={limitWeight} dashed />
        )}
        {p.squeeze && s.squeeze && (
          <>
            {ns.map((n) => (
              <g key={`sq${n}`}>
                <Point x={n} y={s.squeeze![0](n)} tone="algebra" radius={3} hollow />
                <Point x={n} y={s.squeeze![1](n)} tone="algebra" radius={3} hollow />
              </g>
            ))}
            <Label x={2} y={s.squeeze[1](2)} place="ne" tex={s.squeeze[3]} tone="algebra" />
            <Label x={2} y={s.squeeze[0](2)} place="se" tex={s.squeeze[2]} tone="algebra" />
          </>
        )}
        {p.gate && <GateLine n={gate} />}
        {ns.map((n) => {
          const v = vals[n - 1];
          const t = !p.gate || !showBand ? "function" : n < gate ? "faint" : inside[n - 1] ? "good" : "bad";
          if (v > yMax || v < yMin) return <EdgeArrow key={n} n={n} up={v > yMax} />;
          return <Point key={n} x={n} y={v} tone={t} radius={n === gate && p.gate ? 5.5 : 4} />;
        })}
        {p.gate && (
          <DragPoint
            x={gate}
            y={yMin + (yMax - yMin) * 0.06}
            label="문지기 N"
            tone="brand"
            constrain={onHorizontal(yMin + (yMax - yMin) * 0.06, 1, nMax)}
            snap={[1, 0]}
            keyStep={1}
            aria={{ now: gate, min: 1, max: nMax }}
            valueText={() => `문지기 N은 ${gate}번째 항`}
            bubble={() => `N = ${gate}`}
            onChange={([x]) => setGate(clamp(Math.round(x), 1, nMax))}
          >
            <Diamond />
          </DragPoint>
        )}
      </Stage>
    </WidgetFrame>
  );
}

/** 0.99999처럼 자릿수가 중요한 값은 길게 */
function fmtLong(v: number) {
  if (Number.isInteger(v)) return String(v).replace("-", "−");
  if (Math.abs(v) >= 10) return fmtNum(v, { digits: 3 }).replace("-", "−");
  // 0.9999999처럼 반올림하면 정수가 되어 버리는 값은 자릿수를 늘려 '아직 1이 아님'이 보이게 한다
  let d = 6;
  while (d < 12 && Number(v.toFixed(d)) === Math.round(v)) d++;
  return v.toFixed(d).replace(/0+$/, "").replace(/\.$/, "").replace("-", "−");
}

function niceY(range: number) {
  const raw = range / 5;
  const m = Math.pow(10, Math.floor(Math.log10(raw)));
  const k = raw / m;
  return (k < 1.5 ? 1 : k < 3.5 ? 2 : k < 7.5 ? 5 : 10) * m;
}

/** 주황 띠: 가운데 ± 반폭 */
function Band({ center, half }: { center: number; half: number }) {
  const s = useStage();
  const y1 = s.sy(Math.min(s.yMax, center + half));
  const y2 = s.sy(Math.max(s.yMin, center - half));
  if (y2 <= y1) return null;
  const x1 = s.sx(0.4);
  const x2 = s.plot.right;
  return (
    <g pointerEvents="none">
      <rect x={x1} y={y1} width={x2 - x1} height={y2 - y1} className={tone("gold").fill} opacity={0.18} />
      <line x1={x1} x2={x2} y1={y1} y2={y1} className={tone("gold").stroke} strokeWidth={1} opacity={0.7} />
      <line x1={x1} x2={x2} y1={y2} y2={y2} className={tone("gold").stroke} strokeWidth={1} opacity={0.7} />
    </g>
  );
}

/** 문지기 N의 세로 점선 */
function GateLine({ n }: { n: number }) {
  const s = useStage();
  const x = s.sx(n - 0.5);
  return (
    <g pointerEvents="none">
      <line x1={x} x2={x} y1={s.plot.top} y2={s.plot.bottom} className={tone("brand").stroke} strokeWidth={1.5} strokeDasharray="5 4" />
      <rect x={s.plot.left} y={s.plot.top} width={Math.max(0, x - s.plot.left)} height={s.plot.height} className={tone("faint").fill} opacity={0.08} />
    </g>
  );
}

/** 무대 밖으로 나간 점: 가장자리의 화살표 */
function EdgeArrow({ n, up }: { n: number; up: boolean }) {
  const s = useStage();
  const x = s.sx(n);
  const y = up ? s.plot.top + 2 : s.plot.bottom - 2;
  const d = up ? `M${x - 5} ${y + 9}L${x} ${y}L${x + 5} ${y + 9}Z` : `M${x - 5} ${y - 9}L${x} ${y}L${x + 5} ${y - 9}Z`;
  return <path d={d} className={tone("function").fill} pointerEvents="none" />;
}

/** 문지기 손잡이 모양 */
function Diamond() {
  return (
    <g pointerEvents="none">
      <path d="M0 -10L9 0L0 10L-9 0Z" className={`${tone("brand").fill} stroke-surface`} strokeWidth={2} />
    </g>
  );
}
