"use client";
/**
 * 수형도(나뭇가지 그림) 만들기 — 중2 경우의 수.
 * 단계마다 고를 수 있는 가짓수를 바꾸고, 한 단계씩 펼치며 가지 끝이 몇 개가 되는지 본다.
 * 가지 끝 하나가 경우 하나이고, 단계마다 가지가 똑같이 갈라지므로 경우의 수는 곱이 된다.
 *
 * params
 * - stages: [{ name, options: string[] }] 단계 목록(차례로 고르는 것). 기본 상의 3 × 하의 2
 * - counts: 처음에 쓰는 선택지 수(단계별). 기본은 options 전부
 * - editable: 단계별 선택지 수를 바꿀 수 있는지. 기본 false
 * - pool: string[] 을 주면 "한 묶음에서 차례로 뽑기" 모드(stages 무시). 예: 카드 ["1","2","3","4"]
 * - picks: pool 모드에서 뽑는 개수(1~3). 기본 2
 * - pickNames: pool 모드의 단계 이름. 기본 ["첫 번째", "두 번째", "세 번째"]
 * - poolSize: pool 모드에서 처음에 쓰는 카드 수. 기본 pool 전부
 * - repeat: pool 모드에서 같은 것을 다시 뽑을 수 있는지. 기본 false
 * - repeatToggle: repeat를 학생이 바꿀 수 있는지. 기본 false
 * - firstExclude: pool 모드에서 첫 자리에 올 수 없는 것(예: ["0"])
 * - depth: 처음에 펼쳐 둘 단계 수. 기본 전부
 * - depthControl: 펼친 단계 수를 바꿀 수 있는지. 기본 true
 * - unit: 경우를 세는 말. 기본 "가지"
 *
 * onState: { mode, counts, depth, shown, leaves, repeat, poolSize, picks, selected, selectedPath }
 *  - counts: 단계별 가지 수(전체 단계), leaves: 그 곱, shown: 지금 펼친 데까지의 가지 끝 수
 */
import { useState, type ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Readout, Stepper, Toggle, WidgetFrame, useReportState, withDefaults, type Tone } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "수형도 만들기",
  description: "단계마다 가지를 뻗어 보며, 경우의 수가 왜 곱셈으로 세어지는지 알아봐요.",
  strand: "data",
  lab: true,
};

export type CaseTreeStage = { name: string; options: string[] };

export type CaseTreeParams = {
  stages?: CaseTreeStage[];
  counts?: number[];
  editable?: boolean;
  pool?: string[];
  picks?: number;
  pickNames?: string[];
  poolSize?: number;
  repeat?: boolean;
  repeatToggle?: boolean;
  firstExclude?: string[];
  depth?: number;
  depthControl?: boolean;
  unit?: string;
};

export interface CaseTreeState {
  mode: "stages" | "pool";
  counts: number[];
  depth: number;
  shown: number;
  leaves: number;
  repeat: boolean;
  poolSize: number;
  picks: number;
  selected: number | null;
  selectedPath: string[];
}

type TreeNode = { label: string; depth: number; y: number; children: TreeNode[]; leaf: number; first: number; last: number };

const STAGE_TONES: Tone[] = ["data", "function", "geometry"];
const STAGE_TEXT = ["fill-strand-data", "fill-strand-function", "fill-strand-geometry"];
const STAGE_STROKE = ["stroke-strand-data", "stroke-strand-function", "stroke-strand-geometry"];
const MAX_DRAW = 64;

const textW = (t: string, size: number) => [...t].reduce((w, ch) => w + (ch.charCodeAt(0) > 0x2e7f ? size : size * 0.6), 0);
const clampInt = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, Math.round(v)));

export default function CaseTreeBuilder({ params, onState }: WidgetProps<CaseTreeParams, CaseTreeState>) {
  const p = withDefaults(params, {
    stages: [
      { name: "상의", options: ["빨강", "파랑", "노랑"] },
      { name: "하의", options: ["청바지", "반바지"] },
    ] as CaseTreeStage[],
    counts: undefined as number[] | undefined,
    editable: false,
    pool: undefined as string[] | undefined,
    picks: 2,
    pickNames: ["첫 번째", "두 번째", "세 번째"] as string[],
    poolSize: undefined as number | undefined,
    repeat: false,
    repeatToggle: false,
    firstExclude: [] as string[],
    depth: undefined as number | undefined,
    depthControl: true,
    unit: "가지",
  });
  const mode: "stages" | "pool" = Array.isArray(p.pool) && p.pool.length > 0 ? "pool" : "stages";
  const stages = p.stages.slice(0, 3);
  const pool = (p.pool ?? []).slice(0, 6);

  const [stageCounts, setStageCounts] = useState<number[]>(() =>
    stages.map((s, i) => clampInt(p.counts?.[i] ?? s.options.length, 1, s.options.length)),
  );
  const [poolSize, setPoolSize] = useState(() => clampInt(p.poolSize ?? pool.length, 2, Math.max(2, pool.length)));
  const [picks, setPicks] = useState(() => clampInt(p.picks, 1, 3));
  const [repeat, setRepeat] = useState(p.repeat);
  const nStages = mode === "pool" ? picks : stages.length;
  const [depthRaw, setDepth] = useState(() => clampInt(p.depth ?? 3, 0, 3));
  const depth = Math.min(depthRaw, nStages);
  const [selected, setSelected] = useState<number | null>(null);

  const names = mode === "pool" ? Array.from({ length: picks }, (_, i) => p.pickNames[i] ?? `${i + 1}번째`) : stages.map((s) => s.name);
  const exclude = p.firstExclude;

  /** 어떤 길(path)까지 골랐을 때 다음에 고를 수 있는 것 */
  const optionsAt = (d: number, path: string[]): string[] => {
    if (mode === "stages") return stages[d].options.slice(0, stageCounts[d]);
    let opts = pool.slice(0, poolSize);
    if (d === 0) opts = opts.filter((o) => !exclude.includes(o));
    if (!repeat) opts = opts.filter((o) => !path.includes(o));
    return opts;
  };

  // 단계별 가지 수(어느 가지에서나 같다)
  const counts: number[] = [];
  {
    const path: string[] = [];
    for (let d = 0; d < nStages; d++) {
      const opts = optionsAt(d, path);
      counts.push(opts.length);
      if (opts.length === 0) break;
      path.push(opts[0]);
    }
    while (counts.length < nStages) counts.push(0);
  }
  const leaves = counts.reduce((a, b) => a * b, 1);
  const shown = counts.slice(0, depth).reduce((a, b) => a * b, 1);
  const drawable = shown <= MAX_DRAW;

  let leafNo = 0;
  const build = (d: number, path: string[], label: string): TreeNode => {
    const children = d === depth ? [] : optionsAt(d, path).map((o) => build(d + 1, [...path, o], o));
    if (children.length === 0) {
      const k = leafNo++;
      return { label, depth: d, y: k, children: [], leaf: k, first: k, last: k };
    }
    const first = children[0].first;
    const last = children[children.length - 1].last;
    return { label, depth: d, y: (children[0].y + children[children.length - 1].y) / 2, children, leaf: -1, first, last };
  };
  const tree = drawable && shown > 0 ? build(0, [], "") : null;

  const sel = selected != null && selected < shown && depth > 0 ? selected : null;

  // 고른 경우의 길
  const selectedPath: string[] = [];
  if (tree && sel != null) {
    let n = tree;
    while (n.children.length) {
      const c = n.children.find((ch) => ch.first <= sel && sel <= ch.last);
      if (!c) break;
      selectedPath.push(c.label);
      n = c;
    }
  }

  useReportState(onState, {
    mode,
    counts,
    depth,
    shown,
    leaves,
    repeat,
    poolSize,
    picks,
    selected: sel,
    selectedPath,
  });

  /* ── 그림 ── */
  const W = 340;
  const rowH = shown <= 12 ? 28 : shown <= 30 ? 21 : 15;
  const fs = shown <= 30 ? 13 : 11;
  const top = 34;
  const H = top + Math.max(shown, 1) * rowH + 8;
  const x0 = 16;
  const colW = depth > 0 ? (W - x0 - 8) / depth : 0;
  const colX = (d: number) => (d === 0 ? x0 : x0 + 22 + (d - 1) * colW);
  const yOf = (n: TreeNode) => top + (n.y + 0.5) * rowH;

  const edges: ReactNode[] = [];
  const labels: ReactNode[] = [];
  const walk = (n: TreeNode, onPath: boolean) => {
    const px = n.depth === 0 ? x0 + 4 : colX(n.depth) + textW(n.label, fs) + 5;
    for (const c of n.children) {
      const hot = onPath && sel != null && c.first <= sel && sel <= c.last;
      const cx = colX(c.depth) - 5;
      const midX = Math.max(px + 4, cx - Math.min(26, colW * 0.4));
      edges.push(
        <path
          key={`e${c.depth}-${c.first}`}
          d={`M${px} ${yOf(n)}L${midX} ${yOf(c)}L${cx} ${yOf(c)}`}
          className={`fill-none ${hot ? STAGE_STROKE[(c.depth - 1) % 3] : "stroke-ink-faint"}`}
          strokeWidth={hot ? 2.5 : 1.2}
          strokeLinejoin="round"
          opacity={sel != null && !hot ? 0.45 : 1}
        />,
      );
      labels.push(
        <text
          key={`t${c.depth}-${c.first}`}
          x={colX(c.depth)}
          y={yOf(c) + fs * 0.36}
          className={`${hot || sel == null ? STAGE_TEXT[(c.depth - 1) % 3] : "fill-ink-faint"} ${hot ? "font-bold" : "font-medium"}`}
          style={{ fontSize: fs }}
        >
          {c.label}
        </text>,
      );
      walk(c, hot || (onPath && sel == null));
    }
  };
  if (tree) walk(tree, true);

  const product = counts.slice(0, depth);
  const ariaTree = `수형도: ${names.slice(0, depth).map((n, i) => `${n} ${counts[i]}가지`).join(", ") || "아직 펼치지 않음"}. 가지 끝 ${shown}개`;

  return (
    <WidgetFrame
      hint={p.depthControl ? "단계를 하나씩 펼쳐 보세요" : "가지 끝을 눌러 경우를 하나씩 살펴보세요"}
      readout={
        <>
          <Readout label={depth < nStages ? "지금까지 가지 끝" : "경우의 수"} tone="data" emphasis>
            {depth === 0 ? `0${p.unit}` : `${product.length > 1 ? `${product.join(" × ")} = ` : ""}${shown}${p.unit}`}
          </Readout>
          {sel != null && selectedPath.length > 0 && (
            <Readout label={`${sel + 1}번째`}>{selectedPath.join(mode === "pool" ? " " : " – ")}</Readout>
          )}
          {depth < nStages && depth > 0 && (
            <span className="text-xs text-ink-faint">
              가지 끝마다 {names[depth]} {counts[depth]}가지가 더 붙어요
            </span>
          )}
        </>
      }
      controls={
        <div className="flex w-full flex-col gap-3">
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {p.depthControl && (
              <Stepper
                label="펼친 단계"
                ariaLabel="펼친 단계 수"
                value={depth}
                onChange={(v) => {
                  setDepth(v);
                  setSelected(null);
                }}
                min={0}
                max={nStages}
                unit="단계"
                tone="brand"
              />
            )}
            {depth > 0 && drawable && shown > 0 && (
              <Stepper
                label="경우 짚어 보기"
                ariaLabel="몇 번째 경우를 볼지"
                value={sel == null ? 0 : sel + 1}
                onChange={(v) => setSelected(v <= 0 ? null : v - 1)}
                min={0}
                max={shown}
                format={(v) => (v === 0 ? "–" : `${v}번째`)}
                tone="data"
              />
            )}
          </div>
          {p.editable && mode === "stages" && (
            <div className="flex flex-wrap gap-x-5 gap-y-2">
              {stages.map((s, i) => (
                <Stepper
                  key={s.name}
                  label={s.name}
                  ariaLabel={`${s.name} 가짓수`}
                  value={stageCounts[i]}
                  onChange={(v) => {
                    setStageCounts((c) => c.map((x, k) => (k === i ? v : x)));
                    setSelected(null);
                  }}
                  min={1}
                  max={s.options.length}
                  unit="가지"
                  tone={STAGE_TONES[i % 3]}
                />
              ))}
            </div>
          )}
          {p.editable && mode === "pool" && (
            <div className="flex flex-wrap gap-x-5 gap-y-2">
              <Stepper
                label="전체"
                ariaLabel="전체 개수"
                value={poolSize}
                onChange={(v) => {
                  setPoolSize(v);
                  setSelected(null);
                }}
                min={2}
                max={pool.length}
                unit="개"
                tone="data"
              />
              <Stepper
                label="뽑는 개수"
                value={picks}
                onChange={(v) => {
                  setPicks(v);
                  setDepth(v);
                  setSelected(null);
                }}
                min={1}
                max={3}
                unit="개"
                tone="function"
              />
            </div>
          )}
          {p.repeatToggle && mode === "pool" && (
            <Toggle
              label="같은 것을 다시 뽑아도 돼요"
              checked={repeat}
              onChange={(v) => {
                setRepeat(v);
                setSelected(null);
              }}
              tone="data"
            />
          )}
        </div>
      }
    >
      {mode === "pool" && (
        <div className="flex flex-wrap items-center justify-center gap-1.5 px-2 pt-1 pb-2" aria-label="뽑을 수 있는 것">
          {pool.slice(0, poolSize).map((c) => (
            <span key={c} className="inline-flex h-9 min-w-8 items-center justify-center rounded-lg border border-line bg-sunken px-2 text-sm font-semibold text-ink shadow-card">
              {c}
            </span>
          ))}
          <span className="ml-1 text-xs text-ink-faint">
            에서 {picks}개를 차례로 {repeat ? "(다시 뽑기 가능)" : "(뽑은 것은 빼고)"}
          </span>
        </div>
      )}
      {drawable ? (
        <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto block w-full" style={{ maxWidth: 520 }} role="img" aria-label={ariaTree}>
          {/* 단계 이름 */}
          {names.slice(0, depth).map((n, d) => (
            <text key={n + d} x={colX(d + 1)} y={16} className={`${STAGE_TEXT[d % 3]} font-semibold`} style={{ fontSize: 12 }}>
              {n}
              <tspan className="fill-ink-faint font-normal" dx={4} style={{ fontSize: 11 }}>
                {d === 0 ? `${counts[d]}가지` : `각 ${counts[d]}가지`}
              </tspan>
            </text>
          ))}
          {depth > 0 && <line x1={4} x2={W - 4} y1={24} y2={24} className="stroke-line" strokeWidth={1} />}
          {sel != null && <rect x={2} y={top + sel * rowH} width={W - 4} height={rowH} rx={6} className="fill-strand-data-soft" />}
          {edges}
          {labels}
          {tree && (
            <circle cx={x0} cy={depth === 0 ? top + rowH / 2 : yOf(tree)} r={4.5} className="fill-ink-soft" />
          )}
          {depth === 0 && (
            <text x={x0 + 14} y={top + rowH / 2 + 4} className="fill-ink-faint" style={{ fontSize: 12 }}>
              여기서 가지가 뻗어 나가요. 단계를 펼쳐 보세요.
            </text>
          )}
          {/* 가지 끝을 누르면 그 경우를 짚는다 */}
          {depth > 0 &&
            Array.from({ length: shown }, (_, k) => (
              <rect
                key={k}
                x={0}
                y={top + k * rowH}
                width={W}
                height={rowH}
                className="cursor-pointer fill-transparent"
                onClick={() => setSelected(sel === k ? null : k)}
              />
            ))}
        </svg>
      ) : (
        <div className="mx-auto my-4 max-w-md rounded-card bg-sunken px-4 py-6 text-center text-sm text-ink-soft">
          가지 끝이 <b className="text-ink">{shown}개</b>나 돼서 다 그리기 어려워요.
          <br />
          그래도 수는 알 수 있어요: {product.join(" × ")} = {shown}
        </div>
      )}
    </WidgetFrame>
  );
}
