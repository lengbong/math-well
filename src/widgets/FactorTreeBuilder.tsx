"use client";
/**
 * 소인수분해 나무: 아직 쪼갤 수 있는 수(합성수)를 골라 두 수의 곱으로 가지를 친다.
 * 모든 잎이 소수가 되면 소인수분해가 끝난다. 첫 갈래를 다르게 골라도 잎(소인수)은 늘 같다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { KitButton, Readout, Stepper, Tex, WidgetFrame, isLocked, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "소인수분해 나무",
  description: "수를 두 수의 곱으로 쪼개 가지를 쳐요. 잎이 모두 소수가 될 때까지! 다르게 쪼개도 잎이 같을까요?",
  strand: "number",
  lab: true,
};

/**
 * params
 * - n: 뿌리 수. 기본 72
 * - min, max: n을 바꿀 수 있는 범위. 기본 4, 400
 * - lock: true | ["n"]
 */
export type FactorTreeBuilderParams = {
  n?: number;
  min?: number;
  max?: number;
  lock?: boolean | string[];
};

export interface FactorTreeBuilderState {
  n: number;
  /** 지금 잎들(작은 수부터) */
  leaves: number[];
  /** 잎이 모두 소수인지(소인수분해 끝) */
  done: boolean;
  /** 첫 갈래 [작은 수, 큰 수] (아직 안 쪼갰으면 null) */
  firstSplit: [number, number] | null;
  /** [소수, 지수] 목록. 끝났을 때만 채운다 */
  powers: [number, number][];
  /** 이 n으로 완성한 나무들의 첫 갈래(서로 다른 것만) */
  finishedFirstSplits: [number, number][];
}

type Node = { value: number; kids?: [number, number] };

const isPrime = (n: number) => {
  if (n < 2) return false;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
  return true;
};
/** 수 뒤 조사: 한자어 수 읽기의 끝소리에 받침이 있는지(일·삼·육·칠·팔·십·백) */
const hasBatchim = (n: number) => {
  const d = n % 10;
  if (d !== 0) return [1, 3, 6, 7, 8].includes(d);
  return n !== 0;
};
const pairsOf = (n: number) => {
  const out: [number, number][] = [];
  for (let a = 2; a * a <= n; a++) if (n % a === 0) out.push([a, n / a]);
  return out;
};
const powersOf = (leaves: number[]): [number, number][] => {
  const m = new Map<number, number>();
  for (const l of leaves) m.set(l, (m.get(l) ?? 0) + 1);
  return [...m.entries()].sort((a, b) => a[0] - b[0]);
};
const texPowers = (pw: [number, number][]) => pw.map(([b, e]) => (e === 1 ? `${b}` : `${b}^{${e}}`)).join(" \\times ");

export default function FactorTreeBuilder({ params, onState }: WidgetProps<FactorTreeBuilderParams, FactorTreeBuilderState>) {
  const p = withDefaults(params, { n: 72, min: 4, max: 400, lock: false as boolean | string[] });
  const lo = Math.max(2, Math.round(p.min));
  const hi = Math.max(lo, Math.min(999, Math.round(p.max)));
  const [n, setN] = useState(() => Math.min(hi, Math.max(lo, Math.round(p.n))));
  const [nodes, setNodes] = useState<Node[]>(() => [{ value: n }]);
  const [sel, setSel] = useState(0);
  const [finished, setFinished] = useState<[number, number][]>([]);

  // 잎(왼쪽부터)과 배치 계산
  const leafIds: number[] = [];
  const depthOf: number[] = [];
  const walk = (id: number, d: number) => {
    depthOf[id] = d;
    const k = nodes[id].kids;
    if (k) {
      walk(k[0], d + 1);
      walk(k[1], d + 1);
    } else leafIds.push(id);
  };
  walk(0, 0);
  const leaves = leafIds.map((i) => nodes[i].value);
  const sortedLeaves = [...leaves].sort((a, b) => a - b);
  const done = leaves.every(isPrime);
  const root = nodes[0];
  const firstSplit: [number, number] | null = root.kids ? [nodes[root.kids[0]].value, nodes[root.kids[1]].value] : null;
  const powers = done ? powersOf(sortedLeaves) : [];

  // 완성되면 첫 갈래를 기록(같은 n에서 서로 다른 첫 갈래 비교용)
  const key = firstSplit ? `${Math.min(...firstSplit)}x${Math.max(...firstSplit)}` : "";
  if (done && firstSplit && !finished.some(([a, b]) => `${a}x${b}` === key)) {
    setFinished([...finished, [Math.min(...firstSplit), Math.max(...firstSplit)]]);
  }

  useReportState(onState, { n, leaves: sortedLeaves, done, firstSplit, powers, finishedFirstSplits: finished });

  const restart = (v = n) => {
    setNodes([{ value: v }]);
    setSel(0);
  };
  const changeN = (v: number) => {
    setN(v);
    setFinished([]);
    restart(v);
  };
  const split = (id: number, a: number, b: number) => {
    const ns = [...nodes, { value: a }, { value: b }];
    ns[id] = { ...ns[id], kids: [ns.length - 2, ns.length - 1] };
    setNodes(ns);
    // 다음에 쪼갤 잎: 왼쪽부터 첫 합성수 잎
    const nextLeaf = findFirstComposite(ns);
    setSel(nextLeaf ?? -1);
  };
  const merge = (id: number) => {
    // 그 아래 가지를 거둔다(노드 배열은 그대로 두고 연결만 끊는다)
    const ns = [...nodes];
    ns[id] = { value: ns[id].value };
    setNodes(ns);
    setSel(id);
  };

  /* ── 배치 ── */
  const maxDepth = Math.max(...leafIds.map((i) => depthOf[i]), 0);
  const COLW = 48;
  const ROWH = 62;
  const W = Math.max(320, leafIds.length * COLW + 16);
  const H = (maxDepth + 1) * ROWH + 10;
  const pos: Record<number, [number, number]> = {};
  const place = (id: number): number => {
    const k = nodes[id].kids;
    let x: number;
    if (k) x = (place(k[0]) + place(k[1])) / 2;
    else x = (W - leafIds.length * COLW) / 2 + (leafIds.indexOf(id) + 0.5) * COLW;
    pos[id] = [x, 30 + depthOf[id] * ROWH];
    return x;
  };
  place(0);

  const selNode = sel >= 0 ? nodes[sel] : undefined;
  const selIsLeaf = selNode && !selNode.kids && depthOf[sel] !== undefined;
  const selPairs = selNode && selIsLeaf && !isPrime(selNode.value) ? pairsOf(selNode.value) : [];
  const ids = Object.keys(pos).map(Number);

  return (
    <WidgetFrame
      hint="쪼갤 수를 누르고, 아래에서 어떻게 쪼갤지 골라요"
      readout={
        done ? (
          <>
            <Readout tone="good" emphasis>
              <Tex>{`${n} = ${sortedLeaves.join(" \\times ")}${powers.some(([, e]) => e > 1) ? ` = ${texPowers(powers)}` : ""}`}</Tex>
            </Readout>
            {finished.length > 1 && (
              <Readout label="완성한 나무" tone="number">
                첫 갈래 {finished.map(([a, b]) => `${a}×${b}`).join(", ")} — 잎은 모두 같아요
              </Readout>
            )}
          </>
        ) : (
          <>
            <Readout label="지금 잎" tone="number">
              <Tex>{`${n} = ${leaves.join(" \\times ")}`}</Tex>
            </Readout>
            <Readout label="더 쪼갤 수">{leaves.filter((l) => !isPrime(l)).join(", ")}</Readout>
          </>
        )
      }
      controls={
        <div className="flex w-full flex-col gap-3">
          {selNode && selIsLeaf && selPairs.length > 0 && (
            <div className="flex flex-col gap-1.5">
              <span className="text-sm text-ink-soft">
                <b className="text-ink">{selNode.value}</b>
                {hasBatchim(selNode.value) ? "을" : "를"} 어떻게 쪼갤까요?
              </span>
              <div className="flex flex-wrap gap-2">
                {selPairs.map(([a, b]) => (
                  <KitButton key={a} onClick={() => split(sel, a, b)} aria-label={`${selNode.value}${hasBatchim(selNode.value) ? "을" : "를"} ${a} 곱하기 ${b}${[3, 6, 0].includes(b % 10) ? "으로" : "로"} 쪼개기`}>
                    {a} × {b}
                  </KitButton>
                ))}
              </div>
            </div>
          )}
          {selNode && selNode.kids && (
            <div className="flex flex-wrap items-center gap-2 text-sm text-ink-soft">
              <span>
                <b className="text-ink">{selNode.value}</b> 아래 가지를
              </span>
              <KitButton onClick={() => merge(sel)}>거두기</KitButton>
            </div>
          )}
          {selNode && selIsLeaf && isPrime(selNode.value) && (
            <p className="text-sm text-ink-soft">
              <b className="text-ink">{selNode.value}</b>
              {hasBatchim(selNode.value) ? "은" : "는"} 소수예요. 1과 자기 자신의 곱으로밖에 쓸 수 없어서 더 쪼갤 수 없어요.
            </p>
          )}
          <div className="flex flex-wrap items-end gap-x-6 gap-y-2">
            {!isLocked(p.lock, "n") && <Stepper label="뿌리 수" value={n} onChange={changeN} min={lo} max={hi} />}
            <KitButton variant="ghost" onClick={() => restart()} disabled={!root.kids}>
              처음부터
            </KitButton>
          </div>
        </div>
      }
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto block h-auto w-full" style={{ maxWidth: Math.min(W * 1.5, 640) }} aria-label={`${n}의 소인수분해 나무`}>
        {ids.map((id) => {
          const k = nodes[id].kids;
          if (!k) return null;
          const [x, y] = pos[id];
          return k.map((c) => (
            <path key={`${id}-${c}`} d={`M${x} ${y + 16}L${pos[c][0]} ${pos[c][1] - 16}`} className="stroke-line" strokeWidth={2} />
          ));
        })}
        {ids.map((id) => {
          const [x, y] = pos[id];
          const v = nodes[id].value;
          const prime = isPrime(v);
          const leaf = !nodes[id].kids;
          const on = id === sel;
          const r = 17 + Math.max(0, String(v).length - 2) * 3;
          return (
            <g
              key={id}
              role="button"
              tabIndex={0}
              aria-label={`${v}${prime ? ", 소수" : leaf ? ", 더 쪼갤 수 있음" : ", 쪼갠 수"}${on ? ", 선택됨" : ""}`}
              aria-pressed={on}
              onClick={() => setSel(id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setSel(id);
                }
              }}
              className="cursor-pointer outline-none [&:focus-visible>.ring]:opacity-100"
              style={{ touchAction: "manipulation" }}
            >
              <circle cx={x} cy={y} r={24} className="fill-transparent" />
              <circle cx={x} cy={y} r={r + 6} className="ring fill-none stroke-brand opacity-0" strokeWidth={3} />
              {on && <circle cx={x} cy={y} r={r + 5} className="fill-none stroke-brand" strokeWidth={2.5} strokeDasharray="4 3" />}
              {prime && leaf ? (
                <circle cx={x} cy={y} r={r} className="fill-gold-soft stroke-gold" strokeWidth={2.5} />
              ) : (
                <rect
                  x={x - r}
                  y={y - 15}
                  width={2 * r}
                  height={30}
                  rx={8}
                  className={leaf ? "fill-surface stroke-strand-number" : "fill-sunken stroke-line"}
                  strokeWidth={leaf ? 2 : 1.5}
                />
              )}
              <text
                x={x}
                y={y + 5}
                textAnchor="middle"
                fontSize={15}
                fontWeight={prime && leaf ? 700 : 600}
                className={prime && leaf ? "fill-ink" : leaf ? "fill-ink" : "fill-ink-soft"}
                pointerEvents="none"
                style={{ fontVariantNumeric: "tabular-nums" }}
              >
                {v}
              </text>
            </g>
          );
        })}
      </svg>
    </WidgetFrame>
  );
}

function findFirstComposite(nodes: Node[]): number | null {
  const go = (id: number): number | null => {
    const k = nodes[id].kids;
    if (k) return go(k[0]) ?? go(k[1]);
    return isPrime(nodes[id].value) ? null : id;
  };
  return go(0);
}
