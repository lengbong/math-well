"use client";
/**
 * 한 줄씩 비춰 보기(초6 쌓기나무 위·앞·옆 모양): 위에서 본 자리마다 쌓은 개수를 바꾸면서,
 * 앞(또는 옆)에서 보면 한 줄에 늘어선 탑들이 겹쳐 **가장 높은 탑만** 보인다는 것을 손으로 확인한다.
 * 줄마다 색이 달라서 위에서 본 칸 ↔ 앞에서 본 모양의 칸 ↔ 고른 줄을 돌려 본 그림이 같은 색으로 이어진다.
 *
 * 칸 좌표: heights[r][c], r=0이 뒤쪽, 마지막 행이 앞쪽, c=0이 왼쪽(StackBlockBuilder와 같다).
 *
 * params
 * - heights: 처음 모양(기본 3×3), rows·cols는 heights에서 정한다. maxH: 가장 높은 층(기본 3)
 * - dir: "front" | "side" 처음 보는 방향(기본 "front"), dirs: 고를 수 있는 방향(기본 ["front","side"])
 * - line: 처음 고른 줄 번호(앞: 왼쪽부터, 옆: 앞에서부터, 기본 0)
 * - lock: true면 개수를 바꿀 수 없다(보기만)
 *
 * onState: { heights, count, dir, line, front: 왼쪽 줄부터 가장 높은 층, side: 앞줄부터 가장 높은 층 }
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Readout, Segmented, WidgetFrame, clamp, josa, tone as toneOf, useReportState, withDefaults, type Tone } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "한 줄씩 비춰 보기",
  description: "앞이나 옆에서 보면 한 줄에 늘어선 쌓기나무 탑이 겹쳐서 가장 높은 탑만 보여요. 줄마다 색을 맞춰 확인해요.",
  strand: "geometry",
  lab: true,
};

export type E6SolidSightLineState = {
  heights: number[][];
  count: number;
  dir: "front" | "side";
  line: number;
  front: number[];
  side: number[];
};

const LINE_TONES: Tone[] = ["function", "data", "algebra", "number", "geometry"];
const DEFAULT_H = [
  [1, 0, 2],
  [3, 1, 0],
  [2, 1, 1],
];

const lineNames = (dir: "front" | "side", k: number): string[] => {
  if (k === 3) return dir === "front" ? ["왼쪽 줄", "가운데 줄", "오른쪽 줄"] : ["앞줄", "가운데 줄", "뒷줄"];
  if (k === 2) return dir === "front" ? ["왼쪽 줄", "오른쪽 줄"] : ["앞줄", "뒷줄"];
  return Array.from({ length: k }, (_, i) => (dir === "front" ? `왼쪽에서 ${i + 1}번째 줄` : `앞에서 ${i + 1}번째 줄`));
};
const orderNames = (k: number): string[] => (k === 3 ? ["맨 앞", "가운데", "맨 뒤"] : k === 2 ? ["앞", "뒤"] : Array.from({ length: k }, (_, i) => `${i + 1}번째`));

export default function E6SolidSightLine({ params, onState }: WidgetProps) {
  const p = withDefaults(params, {
    heights: DEFAULT_H as number[][],
    maxH: 3,
    dir: "front",
    dirs: ["front", "side"] as string[],
    line: 0,
    lock: false as boolean | string[],
  });
  const maxH = clamp(Math.round(p.maxH), 1, 5);
  const src = Array.isArray(p.heights) && p.heights.length ? p.heights : DEFAULT_H;
  const rows = clamp(src.length, 1, 5);
  const cols = clamp(Math.max(...src.map((r) => (Array.isArray(r) ? r.length : 0)), 1), 1, 5);
  const [h, setH] = useState<number[][]>(() =>
    Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => clamp(Math.round(Number(src[r]?.[c] ?? 0)) || 0, 0, maxH))),
  );
  const dirs = (p.dirs.filter((d) => d === "front" || d === "side") as ("front" | "side")[]).slice();
  if (!dirs.length) dirs.push("front");
  const [dir, setDirRaw] = useState<"front" | "side">(dirs.includes(p.dir as "front" | "side") ? (p.dir as "front" | "side") : dirs[0]);
  const nLines = dir === "front" ? cols : rows;
  const [lineRaw, setLine] = useState(() => clamp(Math.round(p.line), 0, 4));
  const line = clamp(lineRaw, 0, nLines - 1);
  const [act, setAct] = useState<"add" | "remove">("add");
  const locked = p.lock === true;

  const front = Array.from({ length: cols }, (_, c) => Math.max(0, ...h.map((row) => row[c])));
  // 옆(오른쪽)에서 본 모양: 왼쪽이 앞줄
  const side = Array.from({ length: rows }, (_, k) => Math.max(0, ...h[rows - 1 - k]));
  const count = h.flat().reduce((s, v) => s + v, 0);
  useReportState(onState, { heights: h, count, dir, line, front, side });

  const setDir = (d: "front" | "side") => {
    setDirRaw(d);
    setLine(0);
  };
  /** 칸 (r, c)가 속한 줄 번호 */
  const lineOf = (r: number, c: number) => (dir === "front" ? c : rows - 1 - r);
  const lineMax = dir === "front" ? front : side;
  const names = lineNames(dir, nLines);

  const press = (r: number, c: number) => {
    setLine(lineOf(r, c));
    if (locked) return;
    setH((prev) => prev.map((row, i) => row.map((v, j) => (i === r && j === c ? clamp(v + (act === "add" ? 1 : -1), 0, maxH) : v))));
  };

  /* ── 고른 줄의 탑들: 보는 사람에게 가까운 것부터 ── */
  const towers: number[] =
    dir === "front"
      ? Array.from({ length: rows }, (_, k) => h[rows - 1 - k][line]) // 앞줄부터 뒷줄로
      : Array.from({ length: cols }, (_, k) => h[rows - 1 - line][cols - 1 - k]); // 오른쪽부터 왼쪽으로
  const tl = toneOf(LINE_TONES[line % LINE_TONES.length]);
  const near = dir === "front" ? orderNames(towers.length) : towers.length === 3 ? ["맨 오른쪽", "가운데", "맨 왼쪽"] : orderNames(towers.length);

  /* 그림 크기 */
  const cell = 26;
  const eyeW = 46;
  const gap = 14;
  const stripW = eyeW + towers.length * (cell + gap) + 8;
  const stripH = maxH * cell + 40;
  const baseY = maxH * cell + 12;
  const viewW = nLines * cell + 2;
  const viewH = maxH * cell + 2;
  const viewOrder = Array.from({ length: nLines }, (_, k) => k);

  const dirWord = dir === "front" ? "앞" : "옆";
  const seenLevel = lineMax[line];

  return (
    <WidgetFrame
      hint={locked ? "칸을 누르면 그 줄을 골라요" : "칸을 누르면 그 자리에 쌓기나무를 쌓거나 빼요"}
      readout={
        <>
          <Readout label="쌓기나무">{`${count}개`}</Readout>
          <Readout label={`${dirWord}에서 본 모양`} tone="ink">
            {lineMax.map((v, k) => (
              <span key={k} className={toneOf(LINE_TONES[k % LINE_TONES.length]).text}>
                {k > 0 ? ", " : ""}
                {`${v}층`}
              </span>
            ))}
          </Readout>
          <Readout label={names[line]} tone={LINE_TONES[line % LINE_TONES.length]} emphasis>
            {seenLevel > 0 ? `가장 높은 탑 ${seenLevel}층만 보여요` : "비어 있어요"}
          </Readout>
        </>
      }
      controls={
        <>
          {dirs.length > 1 && (
            <Segmented
              label="보는 방향"
              value={dir}
              onChange={setDir}
              options={dirs.map((d) => ({ value: d, label: d === "front" ? "앞에서 보기" : "옆에서 보기" }))}
            />
          )}
          <Segmented
            label="줄 고르기"
            value={line}
            onChange={setLine}
            options={names.map((nm, k) => ({ value: k, label: nm }))}
          />
          {!locked && (
            <Segmented
              label="누르면"
              value={act}
              onChange={setAct}
              tone="number"
              options={[
                { value: "add", label: "쌓기" },
                { value: "remove", label: "빼기" },
              ]}
            />
          )}
        </>
      }
    >
      <div className="flex flex-wrap items-start justify-center gap-x-8 gap-y-4 py-2">
        {/* 위에서 본 자리 + 쌓은 개수 */}
        <div className="flex flex-col items-center gap-1">
          <span className="text-xs font-medium text-ink-soft">위에서 본 자리 (수 = 쌓은 개수)</span>
          <div className="flex items-center gap-1">
            <div>
              <div className="text-center text-[11px] text-ink-faint">뒤</div>
              <div role="group" aria-label="위에서 본 자리" className="grid gap-1" style={{ gridTemplateColumns: `repeat(${cols}, 2.9rem)` }}>
                {h.map((row, r) =>
                  row.map((v, c) => {
                    const L = lineOf(r, c);
                    const t = toneOf(LINE_TONES[L % LINE_TONES.length]);
                    const on = L === line;
                    const top = v > 0 && v === lineMax[L];
                    return (
                      <button
                        key={`${r}-${c}`}
                        type="button"
                        onClick={() => press(r, c)}
                        aria-label={`${names[L]}, ${r === rows - 1 ? "맨 앞" : r === 0 ? "맨 뒤" : "가운데"} ${c === 0 ? "왼쪽" : c === cols - 1 ? "오른쪽" : "가운데"} 자리: ${v}개${top ? ", 이 줄에서 가장 높아요" : ""}`}
                        className={`relative flex size-[2.9rem] items-center justify-center rounded-md text-lg font-bold outline-none transition-colors focus-visible:ring-4 ${t.ring} ${
                          v ? `${t.bgSoft} text-ink` : "bg-surface text-ink-faint"
                        } ${on ? `border-2 ${t.border}` : v ? `border ${t.border} opacity-60` : "border border-dashed border-line"} ${top && on ? "ring-2 ring-offset-1 " + t.ring : ""}`}
                        style={{ touchAction: "manipulation" }}
                      >
                        {v || ""}
                        {top && on && <span className={`absolute -top-1.5 -right-1.5 rounded-full px-1 text-[10px] leading-4 text-surface ${t.bg}`}>보임</span>}
                      </button>
                    );
                  }),
                )}
              </div>
              <div className={`text-center text-xs font-semibold ${dir === "front" ? "text-brand" : "text-ink-faint"}`}>{dir === "front" ? "▲ 앞 (여기서 봐요)" : "앞"}</div>
            </div>
            {dir === "side" && <div className="w-10 text-center text-xs leading-tight font-semibold text-brand">◀<br />옆<br />(여기서 봐요)</div>}
          </div>
        </div>

        {/* 앞(옆)에서 본 모양 */}
        <figure className="flex flex-col items-center gap-1">
          <figcaption className="text-xs font-medium text-ink-soft">{`${dirWord}에서 본 모양`}{dir === "side" ? " (왼쪽이 앞)" : ""}</figcaption>
          <svg width={viewW} height={viewH} viewBox={`0 0 ${viewW} ${viewH}`} className="block" aria-hidden="true">
            {viewOrder.map((k) =>
              Array.from({ length: maxH }, (_, lv) => {
                const filled = lv < lineMax[k];
                const t = toneOf(LINE_TONES[k % LINE_TONES.length]);
                return (
                  <rect
                    key={`${k}-${lv}`}
                    x={1 + k * cell}
                    y={1 + (maxH - 1 - lv) * cell}
                    width={cell}
                    height={cell}
                    className={filled ? `${t.fill} stroke-ink` : "fill-transparent stroke-line"}
                    fillOpacity={filled ? (k === line ? 0.7 : 0.35) : 0}
                    strokeWidth={filled ? (k === line ? 2 : 1.1) : 0.8}
                    strokeDasharray={filled ? undefined : "2 2"}
                  />
                );
              }),
            )}
          </svg>
        </figure>

        {/* 고른 줄을 옆으로 돌려 본 그림 */}
        <figure className="flex flex-col items-center gap-1">
          <figcaption className={`text-xs font-medium ${tl.text}`}>{`${josa(names[line], "을/를")} 옆으로 돌려 보면`}</figcaption>
          <svg width={stripW} height={stripH} viewBox={`0 0 ${stripW} ${stripH}`} className="block max-w-full" role="img" aria-label={`${names[line]}의 탑: ${near.map((nm, j) => `${nm} ${towers[j]}층`).join(", ")}. ${dirWord}에서는 ${seenLevel}층까지 보여요.`}>
            {/* 눈 */}
            <g transform={`translate(18, ${baseY - Math.max(seenLevel, 1) * cell + cell / 2})`}>
              <ellipse cx={0} cy={0} rx={13} ry={8} className="fill-surface stroke-ink" strokeWidth={1.5} />
              <circle cx={2} cy={0} r={4} className="fill-ink" />
            </g>
            {/* 시선: 층마다 가장 가까운 탑의 쌓기나무에 닿는다 */}
            {Array.from({ length: maxH }, (_, lv) => {
              const j = towers.findIndex((v) => v > lv);
              if (j < 0) return null;
              const y = baseY - lv * cell - cell / 2;
              const x2 = eyeW + j * (cell + gap);
              return <line key={`s${lv}`} x1={30} y1={y} x2={x2 - 2} y2={y} className={tl.stroke} strokeWidth={1.4} strokeDasharray="4 3" />;
            })}
            {/* 탑 */}
            {towers.map((v, j) => {
              const x = eyeW + j * (cell + gap);
              return (
                <g key={`t${j}`}>
                  {Array.from({ length: v }, (_, lv) => {
                    const first = towers.findIndex((w) => w > lv);
                    const seen = first === j;
                    return (
                      <rect
                        key={lv}
                        x={x}
                        y={baseY - (lv + 1) * cell}
                        width={cell}
                        height={cell}
                        className={seen ? `${tl.fill} stroke-ink` : `${tl.fill} stroke-ink-faint`}
                        fillOpacity={seen ? 0.7 : 0.12}
                        strokeWidth={seen ? 1.6 : 1}
                        strokeDasharray={seen ? undefined : "3 3"}
                      />
                    );
                  })}
                  <text x={x + cell / 2} y={baseY + 14} textAnchor="middle" className="fill-ink-soft" style={{ fontSize: 10 }}>
                    {near[j]}
                  </text>
                </g>
              );
            })}
            <line x1={eyeW - 6} y1={baseY} x2={stripW - 4} y2={baseY} className="stroke-ink-faint" strokeWidth={1} />
          </svg>
          <span className="text-[11px] text-ink-faint">흐린 쌓기나무는 앞의 것에 가려져요</span>
        </figure>
      </div>
    </WidgetFrame>
  );
}
