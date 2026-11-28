"use client";
/**
 * 가능성 실험: 회전판(칸) 또는 주머니(구슬)를 실제로 여러 번 돌리거나 꺼내 본다.
 * 한 색에 주목하면 그 색이 나올 가능성(칸 수 ÷ 전체 칸 수)과 말(불가능하다 … 확실하다)을
 * 0~1 수직선에 보여 주고, 실제로 나온 횟수 ÷ 시행 횟수도 함께 찍는다.
 *
 * params
 * - mode: "spinner" | "bag". 기본 "spinner"
 * - items: [{ name, count, tone? }] 색(결과) 목록. 기본 분홍 1, 파랑 3
 * - target: 처음 주목할 결과 이름. 기본 첫 항목
 * - targetSelectable: 주목할 결과를 바꿀 수 있는지. 기본 true
 * - editable: 칸·구슬 수를 바꿀 수 있는지. 기본 false
 * - maxCount: 한 결과의 최대 칸·구슬 수. 기본 8
 * - showScale: 가능성 수직선. 기본 true
 * - showNumber: 가능성을 수(분수)로도 보일지. 기본 true. false면 말로만
 * - run: 실험(돌리기) 버튼을 보일지. 기본 true
 *
 * onState: { mode, items: [{ name, count, hits }], total, target, targetCount,
 *            possibility, word, trials, targetHits }
 */
import { useEffect, useMemo, useRef, useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  KitButton,
  Readout,
  Segmented,
  Stage,
  Stepper,
  WidgetFrame,
  gcd,
  tone as toneOf,
  useReducedMotion,
  useReportState,
  useStage,
  withDefaults,
  type Tone,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "가능성 실험",
  description: "회전판을 돌리고 주머니에서 구슬을 꺼내 보며, 일이 일어날 가능성을 말과 수로 나타내요.",
  strand: "data",
  lab: true,
};

export type ChanceItem = { name: string; count: number; tone?: Tone };

export type ChanceSpinnerParams = {
  mode?: "spinner" | "bag";
  items?: ChanceItem[];
  target?: string;
  targetSelectable?: boolean;
  editable?: boolean;
  maxCount?: number;
  showScale?: boolean;
  showNumber?: boolean;
  run?: boolean;
};

export interface ChanceSpinnerState {
  mode: "spinner" | "bag";
  items: { name: string; count: number; hits: number }[];
  total: number;
  target: string;
  targetCount: number;
  possibility: number;
  word: string;
  trials: number;
  targetHits: number;
}

const DEFAULT_TONES: Tone[] = ["data", "function", "number", "geometry", "algebra"];

/** 가능성을 말로(교과서의 다섯 단계) */
export function possibilityWord(k: number, total: number): string {
  if (total <= 0 || k <= 0) return "불가능하다";
  if (k >= total) return "확실하다";
  if (k * 2 === total) return "반반이다";
  return k * 2 < total ? "~아닐 것 같다" : "~일 것 같다";
}

/** 받침이 있으면 "이", 없으면 "가" */
const josa = (w: string) => {
  const c = w.charCodeAt(w.length - 1);
  return c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 === 0 ? "가" : "이";
};

const fracText = (k: number, t: number) => {
  if (k === 0) return "0";
  if (k === t) return "1";
  const g = gcd(k, t);
  return `${k / g}/${t / g}`;
};

export default function ChanceSpinner({ params, onState }: WidgetProps<ChanceSpinnerParams, ChanceSpinnerState>) {
  const p = withDefaults(params, {
    mode: "spinner" as string,
    items: [
      { name: "분홍", count: 1 },
      { name: "파랑", count: 3 },
    ] as ChanceItem[],
    target: undefined as string | undefined,
    targetSelectable: true,
    editable: false,
    maxCount: 8,
    showScale: true,
    showNumber: true,
    run: true,
  });
  const mode: "spinner" | "bag" = p.mode === "bag" ? "bag" : "spinner";
  const piece = mode === "bag" ? "구슬" : "칸";
  const pieceUnit = mode === "bag" ? "개" : "칸";
  const base = p.items.slice(0, 5).map((it, i) => ({
    name: it.name,
    tone: it.tone ?? DEFAULT_TONES[i % DEFAULT_TONES.length],
    count: Math.max(0, Math.min(p.maxCount, Math.round(it.count))),
  }));

  const [counts, setCounts] = useState<number[]>(() => base.map((b) => b.count));
  const [hits, setHits] = useState<number[]>(() => base.map(() => 0));
  const [target, setTarget] = useState(() => Math.max(0, base.findIndex((b) => b.name === p.target)));
  const [last, setLast] = useState<{ item: number; piece: number; key: number } | null>(null);
  const [rot, setRot] = useState(0);
  const [busy, setBusy] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reduced = useReducedMotion();
  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

  const total = counts.reduce((a, b) => a + b, 0);
  const trials = hits.reduce((a, b) => a + b, 0);
  const tk = counts[target] ?? 0;
  const word = possibilityWord(tk, total);

  // 칸(또는 구슬) 하나하나가 어느 결과인지
  const pieces = useMemo(() => counts.flatMap((c, i) => Array.from({ length: c }, () => i)), [counts]);

  useReportState(onState, {
    mode,
    items: base.map((b, i) => ({ name: b.name, count: counts[i], hits: hits[i] })),
    total,
    target: base[target]?.name ?? "",
    targetCount: tk,
    possibility: total > 0 ? tk / total : 0,
    word,
    trials,
    targetHits: hits[target] ?? 0,
  });

  const pick = () => Math.floor(Math.random() * pieces.length);

  const runTimes = (times: number) => {
    if (busy || pieces.length === 0) return;
    const add = counts.map(() => 0);
    let lastPiece = 0;
    for (let k = 0; k < times; k++) {
      lastPiece = pick();
      add[pieces[lastPiece]]++;
    }
    const item = pieces[lastPiece];
    const commit = () => {
      setHits((h) => h.map((x, i) => x + add[i]));
      setLast((l) => ({ item, piece: lastPiece, key: (l?.key ?? 0) + 1 }));
      setBusy(false);
    };
    if (mode === "spinner") {
      // 고른 칸의 가운데 근처가 바늘(위쪽) 아래로 오도록 돌린다
      const N = pieces.length;
      const u = 0.2 + Math.random() * 0.6;
      const want = (((-(lastPiece + u) * 360) / N) % 360 + 360) % 360;
      const cur = ((rot % 360) + 360) % 360;
      const delta = ((want - cur) % 360 + 360) % 360;
      setRot((r) => r + delta + 360 * (times === 1 ? 3 : 2));
    }
    if (times === 1 && !reduced) {
      setBusy(true);
      setLast(null);
      timer.current = setTimeout(commit, mode === "spinner" ? 1300 : 450);
    } else commit();
  };

  const clear = () => {
    setHits(base.map(() => 0));
    setLast(null);
  };

  const setCount = (i: number, v: number) => {
    if (v === counts[i]) return;
    const next = counts.map((c, k) => (k === i ? v : c));
    if (next.reduce((a, b) => a + b, 0) === 0) return; // 하나는 남긴다
    setCounts(next);
    clear();
  };

  const tName = base[target]?.name ?? "";
  const tTone = base[target]?.tone ?? "data";

  return (
    <WidgetFrame
      hint={p.run ? (mode === "spinner" ? "회전판을 돌려 보세요" : "구슬을 꺼내 보세요(꺼낸 구슬은 다시 넣어요)") : undefined}
      readout={
        <>
          <Readout label={`${tName}${josa(tName)} 나올 가능성`} tone={tTone} emphasis>
            {word}
          </Readout>
          {p.showNumber && (
            <Readout label="수로">
              {tk}
              {pieceUnit} ÷ {total}
              {pieceUnit} = {fracText(tk, total)}
            </Readout>
          )}
          {p.run && (
            <Readout label="실험">
              {trials}번 중 {tName} {hits[target] ?? 0}번
            </Readout>
          )}
          {last && (
            <span className={`text-sm font-semibold ${toneOf(base[last.item].tone).text}`} aria-live="polite">
              방금: {base[last.item].name}
            </span>
          )}
        </>
      }
      controls={
        <div className="flex w-full flex-col gap-3">
          {p.run && (
            <div className="flex flex-wrap gap-2">
              <KitButton variant="primary" tone="data" onClick={() => runTimes(1)} disabled={busy || total === 0}>
                {mode === "spinner" ? "한 번 돌리기" : "한 번 꺼내기"}
              </KitButton>
              <KitButton onClick={() => runTimes(10)} disabled={busy || total === 0}>
                10번
              </KitButton>
              <KitButton onClick={() => runTimes(100)} disabled={busy || total === 0}>
                100번
              </KitButton>
              <KitButton variant="ghost" onClick={clear} disabled={busy || trials === 0}>
                기록 지우기
              </KitButton>
            </div>
          )}
          {p.targetSelectable && base.length > 1 && (
            <div className="flex flex-wrap items-center gap-2 text-sm text-ink-soft">
              <span>주목할 색</span>
              <Segmented
                label="주목할 결과"
                value={target}
                onChange={setTarget}
                tone={tTone}
                options={base.map((b, i) => ({ value: i, label: b.name }))}
              />
            </div>
          )}
          {p.editable && (
            <div className="flex flex-wrap gap-x-5 gap-y-2">
              {base.map((b, i) => (
                <Stepper
                  key={b.name}
                  label={`${b.name} ${piece}`}
                  ariaLabel={`${b.name} ${piece} 수`}
                  value={counts[i]}
                  onChange={(v) => setCount(i, v)}
                  min={0}
                  max={p.maxCount}
                  unit={pieceUnit}
                  tone={b.tone}
                  disabled={busy}
                />
              ))}
            </div>
          )}
        </div>
      }
      footer={
        <>
          {p.showScale && <PossibilityScale k={tk} total={total} trials={trials} hitsT={hits[target] ?? 0} tone={tTone} showNumber={p.showNumber} run={p.run} />}
          {p.run && trials > 0 && <Tally base={base} counts={counts} hits={hits} trials={trials} pieceUnit={pieceUnit} />}
        </>
      }
    >
      {mode === "spinner" ? (
        <Spinner pieces={pieces} base={base} rot={rot} spinning={busy} instant={reduced} />
      ) : (
        <Bag pieces={pieces} base={base} last={busy ? null : last} shaking={busy} />
      )}
    </WidgetFrame>
  );
}

/* ───────── 회전판 ───────── */

function Spinner({
  pieces,
  base,
  rot,
  spinning,
  instant,
}: {
  pieces: number[];
  base: { name: string; tone: Tone }[];
  rot: number;
  spinning: boolean;
  instant: boolean;
}) {
  const label = base.map((b, i) => `${b.name} ${pieces.filter((x) => x === i).length}칸`).join(", ");
  return (
    <Stage xMin={-1.25} xMax={1.25} yMin={-1.2} yMax={1.3} maxHeight={280} label={`회전판: ${label}`}>
      <SpinnerDisk pieces={pieces} base={base} rot={rot} spinning={spinning} instant={instant} />
    </Stage>
  );
}

function SpinnerDisk({
  pieces,
  base,
  rot,
  spinning,
  instant,
}: {
  pieces: number[];
  base: { name: string; tone: Tone }[];
  rot: number;
  spinning: boolean;
  instant: boolean;
}) {
  const s = useStage();
  const [cx, cy] = s.toSvg([0, 0]);
  const R = s.unitX * 1;
  const N = pieces.length;
  const pt = (deg: number, r: number) => {
    const a = (deg * Math.PI) / 180;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as const;
  };
  const sectors = pieces.map((item, j) => {
    const a0 = -90 + (j * 360) / N;
    const a1 = -90 + ((j + 1) * 360) / N;
    const [x0, y0] = pt(a0, R);
    const [x1, y1] = pt(a1, R);
    const large = a1 - a0 > 180 ? 1 : 0;
    const d = N === 1 ? "" : `M${cx} ${cy}L${x0} ${y0}A${R} ${R} 0 ${large} 1 ${x1} ${y1}Z`;
    const [lx, ly] = pt((a0 + a1) / 2, R * 0.66);
    return { item, d, lx, ly };
  });
  const tipY = cy - R - 2;
  const transition = instant ? "none" : spinning ? "transform 1.25s cubic-bezier(.15,.7,.2,1)" : "transform .5s cubic-bezier(.2,.7,.2,1)";
  return (
    <g>
      <g
        style={{
          transform: `rotate(${rot}deg)`,
          transformOrigin: `${cx}px ${cy}px`,
          transition,
        }}
      >
        {N === 1 ? (
          <circle cx={cx} cy={cy} r={R} className={toneOf(base[pieces[0]].tone).fill} opacity={0.85} />
        ) : (
          sectors.map((sc, j) => <path key={j} d={sc.d} className={`${toneOf(base[sc.item].tone).fill} stroke-surface`} strokeWidth={2} opacity={0.85} />)
        )}
        {N <= 12 &&
          sectors.map((sc, j) => (
            <text
              key={`t${j}`}
              x={sc.lx}
              y={sc.ly + 4}
              textAnchor="middle"
              className="pointer-events-none fill-surface text-[12px] font-semibold"
              // 판이 돌아도 글자는 똑바로 서 있게(판과 같은 속도로 반대로 돈다)
              style={{ transform: `rotate(${-rot}deg)`, transformBox: "fill-box", transformOrigin: "center", transition }}
            >
              {base[sc.item].name}
            </text>
          ))}
        <circle cx={cx} cy={cy} r={R} className="fill-none stroke-ink-soft" strokeWidth={2} />
      </g>
      <circle cx={cx} cy={cy} r={9} className="fill-surface stroke-ink-soft" strokeWidth={2} />
      {/* 바늘: 위에 고정 */}
      <path d={`M${cx - 11} ${tipY - 20}L${cx + 11} ${tipY - 20}L${cx} ${tipY + 10}Z`} className="fill-ink stroke-surface" strokeWidth={2} strokeLinejoin="round" />
    </g>
  );
}

/* ───────── 주머니 ───────── */

function Bag({
  pieces,
  base,
  last,
  shaking,
}: {
  pieces: number[];
  base: { name: string; tone: Tone }[];
  last: { item: number; piece: number; key: number } | null;
  shaking: boolean;
}) {
  const label = base.map((b, i) => `${b.name} 구슬 ${pieces.filter((x) => x === i).length}개`).join(", ");
  return (
    <Stage xMin={0} xMax={10} yMin={0} yMax={6} maxHeight={260} label={`주머니: ${label}`}>
      <BagDrawing pieces={pieces} base={base} last={last} shaking={shaking} />
    </Stage>
  );
}

function BagDrawing({
  pieces,
  base,
  last,
  shaking,
}: {
  pieces: number[];
  base: { name: string; tone: Tone }[];
  last: { item: number; piece: number; key: number } | null;
  shaking: boolean;
}) {
  const s = useStage();
  const u = s.unitX;
  // 주머니 몸통: 가운데 (3.6, 2.6)
  const bx = s.sx(3.6);
  const by = s.sy(2.5);
  const bw = u * 3.2;
  const bh = u * 2.3;
  // 구슬 섞어 놓기(그릴 때마다 같은 순서: 렌더 중에는 난수를 쓰지 않는다)
  const order = pieces.map((_, j) => j).sort((a, b) => ((a * 37 + 11) % 101) - ((b * 37 + 11) % 101));
  const perRow = 6;
  const rows = Math.ceil(order.length / perRow) || 1;
  const r = Math.min(u * 0.4, (bh * 1.3) / (rows * 2.3));
  const slots = order.map((j, k) => {
    const row = Math.floor(k / perRow);
    const inRow = Math.min(perRow, order.length - row * perRow);
    const col = k % perRow;
    const x = bx + (col - (inRow - 1) / 2) * r * 2.3;
    const y = by + bh * 0.55 - r - row * r * 2.2;
    return { j, x, y };
  });
  const outX = s.sx(8.2);
  const outY = s.sy(3.2);
  return (
    <g>
      <g className={shaking ? "mw-bag-shake" : undefined} style={{ transformOrigin: `${bx}px ${by + bh}px` }}>
        <style href="mathwell-chance-bag" precedence="default">
          {`@keyframes mwbag{0%,100%{transform:rotate(0)}25%{transform:rotate(-4deg)}75%{transform:rotate(4deg)}}.mw-bag-shake{animation:mwbag .3s ease-in-out infinite}`}
        </style>
        <path
          d={`M${bx - bw * 0.3} ${by - bh * 0.95}
              C${bx - bw * 0.95} ${by - bh * 0.5}, ${bx - bw * 0.75} ${by + bh * 0.85}, ${bx} ${by + bh * 0.85}
              C${bx + bw * 0.75} ${by + bh * 0.85}, ${bx + bw * 0.95} ${by - bh * 0.5}, ${bx + bw * 0.3} ${by - bh * 0.95} Z`}
          className="fill-sunken stroke-ink-soft"
          strokeWidth={2}
          strokeLinejoin="round"
        />
        <path d={`M${bx - bw * 0.36} ${by - bh * 0.98}Q${bx} ${by - bh * 0.86} ${bx + bw * 0.36} ${by - bh * 0.98}`} className="fill-none stroke-ink-soft" strokeWidth={3} strokeLinecap="round" />
        {slots.map(({ j, x, y }) => (
          <circle
            key={j}
            cx={x}
            cy={y}
            r={r}
            className={`${toneOf(base[pieces[j]].tone).fill} stroke-surface`}
            strokeWidth={1.5}
            opacity={last && last.piece === j ? 0.25 : 0.9}
          />
        ))}
      </g>
      <text x={outX} y={s.sy(5.2)} textAnchor="middle" className="fill-ink-faint text-[12px]">
        꺼낸 구슬
      </text>
      <circle cx={outX} cy={outY} r={u * 0.55} className="fill-none stroke-line" strokeWidth={1.5} strokeDasharray="4 3" />
      {last && (
        <g key={last.key}>
          <circle cx={outX} cy={outY} r={u * 0.45} className={`${toneOf(base[last.item].tone).fill} stroke-surface`} strokeWidth={2} />
          <text x={outX} y={outY + u * 0.95} textAnchor="middle" className={`${toneOf(base[last.item].tone).fill} text-[13px] font-semibold`}>
            {base[last.item].name}
          </text>
        </g>
      )}
    </g>
  );
}

/* ───────── 가능성 수직선 ───────── */

function PossibilityScale({
  k,
  total,
  trials,
  hitsT,
  tone,
  showNumber,
  run,
}: {
  k: number;
  total: number;
  trials: number;
  hitsT: number;
  tone: Tone;
  showNumber: boolean;
  run: boolean;
}) {
  const t = toneOf(tone);
  const pos = total > 0 ? k / total : 0;
  const obs = trials > 0 ? hitsT / trials : null;
  const pct = (v: number) => `${v * 100}%`;
  return (
    <div className="px-2 pb-1">
      <div className="relative mx-3 mt-7 mb-14 h-2 rounded-full bg-sunken">
        <div className="absolute inset-y-0 left-0 rounded-full bg-line" style={{ width: "100%" }} />
        {[0, 0.5, 1].map((v) => (
          <div key={v} className="absolute top-1/2 h-4 w-0.5 -translate-x-1/2 -translate-y-1/2 bg-ink-faint" style={{ left: pct(v) }} />
        ))}
        {/* 가능성 */}
        <div className={`absolute top-1/2 size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-surface ${t.bg} shadow-card transition-[left] duration-300`} style={{ left: pct(pos) }} aria-hidden="true" />
        {/* 실제로 나온 비율 */}
        {run && obs != null && (
          <div className="absolute -top-6 -translate-x-1/2 text-center transition-[left] duration-300" style={{ left: pct(obs) }} aria-hidden="true">
            <span className={`block text-[11px] leading-none font-semibold ${t.text}`}>실험</span>
            <span className={`mx-auto block size-0 border-x-[6px] border-t-[8px] border-x-transparent ${t.border}`} />
          </div>
        )}
        <div className="absolute top-4 left-0 -translate-x-1/2 text-center text-[11px] leading-tight text-ink-soft">
          {showNumber && <b className="block text-ink">0</b>}불가능하다
        </div>
        <div className="absolute top-4 left-1/2 -translate-x-1/2 text-center text-[11px] leading-tight text-ink-soft">
          {showNumber && <b className="block text-ink">1/2</b>}반반이다
        </div>
        <div className="absolute top-4 left-full -translate-x-1/2 text-center text-[11px] leading-tight text-ink-soft">
          {showNumber && <b className="block text-ink">1</b>}확실하다
        </div>
        <div className="absolute top-10 left-1/4 -translate-x-1/2 whitespace-nowrap text-center text-[11px] text-ink-faint">~아닐 것 같다</div>
        <div className="absolute top-10 left-3/4 -translate-x-1/2 whitespace-nowrap text-center text-[11px] text-ink-faint">~일 것 같다</div>
      </div>
      {run && obs != null && (
        <p className="text-xs text-ink-faint">
          ▼ 실험: 나온 횟수 ÷ 돌린 횟수 = {hitsT} ÷ {trials} = {(Math.round(obs * 100) / 100).toString()}
        </p>
      )}
    </div>
  );
}

function Tally({
  base,
  counts,
  hits,
  trials,
  pieceUnit,
}: {
  base: { name: string; tone: Tone }[];
  counts: number[];
  hits: number[];
  trials: number;
  pieceUnit: string;
}) {
  const max = Math.max(1, ...hits);
  return (
    <table className="mt-3 w-full text-sm">
      <thead>
        <tr className="text-xs text-ink-faint">
          <th className="py-1 text-left font-normal">결과</th>
          <th className="py-1 text-right font-normal">{pieceUnit === "칸" ? "칸 수" : "구슬 수"}</th>
          <th className="py-1 pl-3 text-left font-normal">나온 횟수({trials}번 중)</th>
        </tr>
      </thead>
      <tbody>
        {base.map((b, i) => (
          <tr key={b.name}>
            <td className={`py-1 font-semibold ${toneOf(b.tone).text}`}>{b.name}</td>
            <td className="py-1 text-right tabular-nums">
              {counts[i]}
              {pieceUnit}
            </td>
            <td className="py-1 pl-3">
              <div className="flex items-center gap-2">
                <div className="h-3 min-w-0 flex-1 rounded-full bg-sunken">
                  <div className={`h-3 rounded-full ${toneOf(b.tone).bg}`} style={{ width: `${(hits[i] / max) * 100}%`, opacity: 0.8 }} />
                </div>
                <span className="w-10 text-right tabular-nums">{hits[i]}번</span>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
