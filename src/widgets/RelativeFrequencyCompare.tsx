"use client";
/**
 * 상대도수로 견주기: 크기가 다른 두 집단의 분포를 한 그래프에 겹쳐 그린다.
 * "도수"로 보면 큰 집단이 늘 위에 있어 비교가 안 되고, "상대도수"(도수 ÷ 도수의 총합)로 바꾸면 공평하게 견줄 수 있다.
 * editable인 집단은 표의 −/+ 로 도수를 바꿀 수 있다(총합과 모든 상대도수가 함께 바뀐다).
 *
 * params
 * - start, width, unit: 계급(첫 계급 시작, 계급의 크기, 단위). 기본 10, 10, "분"
 * - a, b: { name, freqs, editable? } 두 집단. 기본: 우리 반 25명 / 1학년 전체 200명(가상의 학교)
 * - view: "count" | "relative". 기본 "count"
 * - lockView: 보기 전환을 숨김. 기본 false
 * - maxFreq: editable 집단의 한 계급 도수 상한. 기본 40
 * - table: 표를 보일지. 기본 true
 * - countUnit: 기본 "명"
 *
 * onState: { view, a: {name, freqs, total, rel}, b: {…} }
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Readout, Segmented, Stage, WidgetFrame, clamp, fmtNum, useReportState, useStage, withDefaults, josa } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "상대도수로 견주기",
  description: "인원이 다른 두 집단을 도수와 상대도수로 번갈아 그려 보며, 어느 쪽이 공평한 비교인지 알아봐요.",
  strand: "data",
  lab: true,
};

type View = "count" | "relative";

interface GroupIn {
  name?: string;
  freqs?: number[];
  editable?: boolean;
}

export interface RelGroupState {
  name: string;
  freqs: number[];
  total: number;
  rel: number[];
}

export interface RelativeFrequencyState {
  view: View;
  a: RelGroupState;
  b: RelGroupState;
}

type Params = {
  start?: number;
  width?: number;
  unit?: string;
  a?: GroupIn;
  b?: GroupIn;
  view?: string;
  lockView?: boolean;
  maxFreq?: number;
  table?: boolean;
  countUnit?: string;
};

const DEF_A = { name: "우리 반", freqs: [3, 6, 8, 5, 3], editable: false };
const DEF_B = { name: "1학년 전체", freqs: [30, 56, 48, 40, 26], editable: false };

const relOf = (freqs: number[]) => {
  const t = freqs.reduce((x, y) => x + y, 0);
  return freqs.map((f) => (t ? f / t : 0));
};
/** 상대도수 표기: 소수 둘째 자리까지 딱 떨어지면 그대로, 아니면 반올림하고 표시 */
const relText = (v: number) => {
  const r = Math.round(v * 100) / 100;
  return { text: v === 0 ? "0" : fmtNum(r, { digits: 2, fixed: true }), exact: Math.abs(r - v) < 1e-9 };
};

export default function RelativeFrequencyCompare({ params, onState }: WidgetProps<Params, RelativeFrequencyState>) {
  const p = withDefaults(params, {
    start: 10,
    width: 10,
    unit: "분",
    a: undefined as GroupIn | undefined,
    b: undefined as GroupIn | undefined,
    view: "count" as string,
    lockView: false,
    maxFreq: 40,
    table: true,
    countUnit: "명",
  });
  const A = { ...DEF_A, ...p.a };
  const B = { ...DEF_B, ...p.b };
  const n = Math.max(A.freqs.length, B.freqs.length);
  const pad = (f: number[]) => Array.from({ length: n }, (_, i) => Math.max(0, Math.round(f[i] ?? 0)));

  const [fa, setFa] = useState(() => pad(A.freqs));
  const [fb, setFb] = useState(() => pad(B.freqs));
  const [view, setView] = useState<View>(p.view === "relative" ? "relative" : "count");
  const cu = p.countUnit;

  const ga: RelGroupState = { name: A.name, freqs: fa, total: fa.reduce((x, y) => x + y, 0), rel: relOf(fa) };
  const gb: RelGroupState = { name: B.name, freqs: fb, total: fb.reduce((x, y) => x + y, 0), rel: relOf(fb) };
  useReportState(onState, { view, a: ga, b: gb });

  const classes = Array.from({ length: n }, (_, i) => ({ from: p.start + i * p.width, to: p.start + (i + 1) * p.width }));
  const ya = view === "count" ? ga.freqs : ga.rel;
  const yb = view === "count" ? gb.freqs : gb.rel;
  const top = Math.max(...ya, ...yb, view === "count" ? 4 : 0.1);
  const yStep = view === "count" ? niceInt(top / 5) : top > 0.5 ? 0.2 : 0.1;
  const yTop = Math.ceil((top * 1.08) / yStep - 1e-9) * yStep;

  const anyRounded = [...ga.rel, ...gb.rel].some((v) => !relText(v).exact);

  const bump = (g: "a" | "b", i: number, d: number) => {
    const set = g === "a" ? setFa : setFb;
    set((f) => f.map((v, j) => (j === i ? clamp(v + d, 0, p.maxFreq) : v)));
  };

  return (
    <WidgetFrame
      hint={A.editable || B.editable ? "보기를 바꾸고, 표의 − / + 로 도수를 바꿔 보세요" : "세로축을 도수 ↔ 상대도수로 바꿔 보세요"}
      readout={
        <>
          <Readout label={ga.name} tone="brand">
            {ga.total}
            {cu}
          </Readout>
          <Readout label={gb.name} tone="data">
            {gb.total}
            {cu}
          </Readout>
          <span className="text-xs text-ink-faint">{view === "count" ? "세로축: 도수(명)" : "세로축: 상대도수 = 도수 ÷ 도수의 총합"}</span>
        </>
      }
      controls={
        !p.lockView && (
          <div className="flex flex-col gap-1">
            <span className="text-xs text-ink-faint">세로축으로 볼 값</span>
            <Segmented
              label="세로축으로 볼 값"
              value={view}
              onChange={setView}
              options={[
                { value: "count", label: "도수" },
                { value: "relative", label: "상대도수" },
              ]}
            />
          </div>
        )
      }
      footer={
        p.table ? (
          // w-0 min-w-full: 표가 바깥 틀을 밀어 넓히지 않고, 좁으면 표 안에서만 가로로 밀린다
          <div className="w-0 min-w-full overflow-x-auto">
            <table className="w-full border-collapse text-sm [&_td]:px-0.5 [&_th]:px-0.5 sm:[&_td]:px-1 sm:[&_th]:px-1">
              <caption className="sr-only">도수와 상대도수 표</caption>
              <thead>
                <tr className="border-b-2 border-ink-soft text-xs text-ink-soft">
                  <th scope="col" rowSpan={2} className="py-1 text-left font-medium">
                    계급({p.unit})
                  </th>
                  <th scope="colgroup" colSpan={2} className="py-1 text-center font-medium text-brand">
                    {ga.name}
                  </th>
                  <th scope="colgroup" colSpan={2} className="py-1 text-center font-medium text-strand-data">
                    {gb.name}
                  </th>
                </tr>
                <tr className="border-b border-line text-xs text-ink-faint">
                  <th scope="col" className="py-1 text-center font-normal">도수</th>
                  <th scope="col" className="py-1 text-right font-normal leading-tight">{REL_HEAD}</th>
                  <th scope="col" className={`py-1 text-center font-normal ${GROUP_GAP}`}>도수</th>
                  <th scope="col" className="py-1 text-right font-normal leading-tight">{REL_HEAD}</th>
                </tr>
              </thead>
              <tbody>
                {classes.map((c, i) => (
                  <tr key={i} className="border-b border-line">
                    <th scope="row" className="py-1 text-left text-[13px] font-normal whitespace-nowrap sm:text-sm tabular-nums text-ink-soft">
                      {c.from}~{c.to}
                      <span className="sr-only"> 미만</span>
                    </th>
                    <td className="py-1 text-center">
                      <Count v={fa[i]} editable={A.editable} onBump={(d) => bump("a", i, d)} max={p.maxFreq} name={`${ga.name} ${c.from}~${c.to}`} />
                    </td>
                    <td className="py-1 text-right tabular-nums text-brand">{relText(ga.rel[i]).text}</td>
                    <td className={`py-1 text-center ${GROUP_GAP}`}>
                      <Count v={fb[i]} editable={B.editable} onBump={(d) => bump("b", i, d)} max={p.maxFreq} name={`${gb.name} ${c.from}~${c.to}`} />
                    </td>
                    <td className="py-1 text-right tabular-nums text-strand-data">{relText(gb.rel[i]).text}</td>
                  </tr>
                ))}
                <tr className="border-t-2 border-ink-soft font-semibold text-ink">
                  <th scope="row" className="py-1 text-left">합계</th>
                  <td className="py-1 text-center tabular-nums">{ga.total}</td>
                  <td className="py-1 text-right tabular-nums">{ga.total ? "1" : "0"}</td>
                  <td className={`py-1 text-center tabular-nums ${GROUP_GAP}`}>{gb.total}</td>
                  <td className="py-1 text-right tabular-nums">{gb.total ? "1" : "0"}</td>
                </tr>
              </tbody>
            </table>
            <p className="mt-1 text-xs text-ink-faint">
              계급은 왼쪽 값 이상, 오른쪽 값 미만이에요.
              {anyRounded && " 상대도수는 소수 셋째 자리에서 반올림했어요."}
            </p>
          </div>
        ) : undefined
      }
    >
      <Stage
        xMin={p.start - p.width}
        xMax={p.start + (n + 1) * p.width}
        yMin={0}
        yMax={yTop}
        height={250}
        padding={{ top: 26, right: 14, bottom: 30, left: 40 }}
        label={`${view === "count" ? "도수" : "상대도수"}의 분포를 나타낸 그래프: ${josa(ga.name, "과/와")} ${gb.name}`}
      >
        <Axes2 yTop={yTop} yStep={yStep} view={view} classes={classes} width={p.width} unit={p.unit} cu={cu} />
        <Poly ys={yb} classes={classes} width={p.width} tone="data" />
        <Poly ys={ya} classes={classes} width={p.width} tone="brand" />
        <Legend a={ga.name} b={gb.name} />
      </Stage>
    </WidgetFrame>
  );
}

/** 둘째 집단의 도수 칸 왼쪽 여백: 앞 집단의 상대도수와 붙어 "1 200"처럼 한 수로 읽히지 않게 한다 */
const GROUP_GAP = "pl-1.5! sm:pl-4!";

/** 좁은 화면에서는 "상대도수" 머리글을 두 줄로 접어 표가 처음 화면에 다 들어오게 한다 */
const REL_HEAD = (
  <>
    상대
    <br className="sm:hidden" />
    도수
  </>
);

function niceInt(raw: number) {
  for (const s of [1, 2, 5, 10, 20, 25, 50, 100]) if (raw <= s) return s;
  return 100;
}

function Count({ v, editable, onBump, max, name }: { v: number; editable: boolean; onBump: (d: number) => void; max: number; name: string }) {
  if (!editable) return <span className="tabular-nums text-ink">{v}</span>;
  const btn =
    "grid size-10 shrink-0 place-items-center sm:size-11 rounded-full border border-line bg-surface text-base text-ink outline-none transition hover:bg-sunken focus-visible:ring-4 focus-visible:ring-brand/30 disabled:opacity-35";
  return (
    <span className="inline-flex items-center">
      <button type="button" className={btn} onClick={() => onBump(-1)} disabled={v <= 0} aria-label={`${name} 도수 1 줄이기`} style={{ touchAction: "manipulation" }}>
        −
      </button>
      <span className="w-5 text-center font-semibold tabular-nums text-ink sm:w-6" aria-live="polite">
        {v}
      </span>
      <button type="button" className={btn} onClick={() => onBump(1)} disabled={v >= max} aria-label={`${name} 도수 1 늘리기`} style={{ touchAction: "manipulation" }}>
        +
      </button>
    </span>
  );
}

const halo = { stroke: "var(--color-surface)", strokeWidth: 3, paintOrder: "stroke" as const, fontVariantNumeric: "tabular-nums" as const };

function Axes2({
  yTop,
  yStep,
  view,
  classes,
  width,
  unit,
  cu,
}: {
  yTop: number;
  yStep: number;
  view: View;
  classes: { from: number; to: number }[];
  width: number;
  unit: string;
  cu: string;
}) {
  const s = useStage();
  const ax = s.plot.left;
  const ay = s.sy(0);
  const yt: number[] = [];
  for (let k = 0; k * yStep <= yTop + 1e-9; k++) yt.push(Math.round(k * yStep * 100) / 100);
  const bounds = [classes[0].from - width, ...classes.map((c) => c.from), classes[classes.length - 1].to];
  return (
    <g aria-hidden="true" className="pointer-events-none">
      {yt.map((v) => (
        <g key={v}>
          {v > 0 && <path d={`M${ax} ${s.sy(v)}H${s.plot.right}`} className="stroke-line" strokeWidth={1} />}
          <text x={ax - 6} y={s.sy(v) + 4} textAnchor="end" fontSize={11} className="fill-ink-soft" style={halo}>
            {view === "count" ? v : fmtNum(v, { digits: 2 })}
          </text>
        </g>
      ))}
      <path d={`M${ax} ${ay}H${s.plot.right}`} className="stroke-ink-soft" strokeWidth={1.5} />
      <path d={`M${ax} ${ay}V${s.plot.top}`} className="stroke-ink-soft" strokeWidth={1.5} />
      {bounds.map((b) =>
        b >= 0 ? (
          <g key={b}>
            <path d={`M${s.sx(b)} ${ay}v5`} className="stroke-ink-soft" strokeWidth={1} />
            <text x={s.sx(b)} y={ay + 17} textAnchor="middle" fontSize={11} className="fill-ink-soft" style={halo}>
              {b}
            </text>
          </g>
        ) : null,
      )}
      <text x={ax - 6} y={s.plot.top - 10} fontSize={11} className="fill-ink-soft">
        {view === "count" ? `(${cu})` : "(상대도수)"}
      </text>
      <text x={s.plot.right} y={ay - 6} textAnchor="end" fontSize={11} className="fill-ink-soft" style={halo}>
        ({unit})
      </text>
    </g>
  );
}

function Poly({ ys, classes, width, tone }: { ys: number[]; classes: { from: number; to: number }[]; width: number; tone: "brand" | "data" }) {
  const s = useStage();
  const pts: [number, number][] = [
    [classes[0].from - width / 2, 0],
    ...classes.map((c, i) => [(c.from + c.to) / 2, ys[i]] as [number, number]),
    [classes[classes.length - 1].to + width / 2, 0],
  ];
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${s.sx(x)} ${s.sy(y)}`).join("");
  const stroke = tone === "brand" ? "stroke-brand" : "stroke-strand-data";
  return (
    <g aria-hidden="true" className="pointer-events-none">
      <path d={d} fill="none" className={stroke} strokeWidth={2.5} strokeLinejoin="round" strokeDasharray={tone === "data" ? "7 4" : undefined} />
      {pts.map(([x, y], i) => (
        <circle key={i} cx={s.sx(x)} cy={s.sy(y)} r={tone === "brand" ? 4 : 3.5} className={`fill-surface ${stroke}`} strokeWidth={2} />
      ))}
    </g>
  );
}

function Legend({ a, b }: { a: string; b: string }) {
  const s = useStage();
  const x = s.plot.right - 4;
  const y = s.plot.top + 4;
  return (
    <g aria-hidden="true" className="pointer-events-none" transform={`translate(${x} ${y})`}>
      <text x={0} y={4} textAnchor="end" fontSize={12} fontWeight={600} className="fill-brand" style={halo}>
        {a} (실선)
      </text>
      <text x={0} y={22} textAnchor="end" fontSize={12} className="fill-strand-data" style={halo}>
        {b} (점선)
      </text>
    </g>
  );
}
