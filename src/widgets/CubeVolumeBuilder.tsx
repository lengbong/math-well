"use client";
/**
 * 상자에 쌓기나무 채우기(직육면체의 부피): 가로·세로·높이를 정한 투명 상자에
 * 1 cm³ 쌓기나무를 하나씩, 한 줄씩, 한 층씩 채우며 개수(부피)를 센다.
 * 층마다 색이 달라 "한 층에 몇 개 × 몇 층"이 눈에 보인다.
 *
 * params
 * - a(가로), b(세로), c(높이): 상자 크기(기본 4, 3, 2), maxDim: 각 길이의 최댓값(기본 6)
 * - lock: true(크기 고정) 또는 ["a","b","c"]
 * - tools: 쓸 수 있는 채우기 버튼 ["one","row","layer","all"] (기본 ["row","layer"]; "one"은 면 누르기로 늘 가능)
 * - fill: 처음에 채워 둘 층 수(기본 0)
 * - formula: 가득 차면 가로×세로×높이 식을 보여 줄지(기본 true)
 * - unit: 길이 단위(기본 "cm")
 *
 * onState: { a, b, c, count, perLayer, fullLayers, full, volume }
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { KitButton, Readout, Segmented, Stepper, WidgetFrame, clamp, isLocked, useReportState, withDefaults } from "@/widgets/kit";
import { DEG, RotateButtons, useMeasuredWidth, useOrbit } from "@/widgets/PrismPyramidViewer";
import { CubeScene, countOf, type Heights } from "@/widgets/StackBlockBuilder";

export const meta: WidgetMeta = {
  title: "상자에 쌓기나무 채우기",
  description: "직육면체 상자에 1 cm³ 쌓기나무를 한 줄, 한 층씩 채우며 부피를 세어요.",
  strand: "geometry",
  lab: true,
};

export interface CubeVolumeState {
  a: number;
  b: number;
  c: number;
  count: number;
  perLayer: number;
  fullLayers: number;
  full: boolean;
  volume: number;
}

/** 크기가 바뀌면 쌓은 것을 새 상자에 맞춰 자른다 */
const fit = (h: Heights, a: number, b: number, c: number): Heights =>
  Array.from({ length: b }, (_, r) => Array.from({ length: a }, (_, k) => Math.min(c, h[r]?.[k] ?? 0)));

export default function CubeVolumeBuilder({ params, onState }: WidgetProps<Record<string, unknown>, CubeVolumeState>) {
  const p = withDefaults(params, {
    a: 4,
    b: 3,
    c: 2,
    maxDim: 6,
    lock: false as boolean | string[],
    tools: ["row", "layer"] as string[],
    fill: 0,
    formula: true,
    unit: "cm",
  });
  const maxDim = clamp(Math.round(p.maxDim), 1, 8);
  const [a, setA] = useState(() => clamp(Math.round(p.a), 1, maxDim));
  const [b, setB] = useState(() => clamp(Math.round(p.b), 1, maxDim));
  const [c, setC] = useState(() => clamp(Math.round(p.c), 1, maxDim));
  const [raw, setRaw] = useState<Heights>(() => {
    const f = clamp(Math.round(p.fill), 0, 8);
    return Array.from({ length: 8 }, () => Array(8).fill(f));
  });
  const [tool, setTool] = useState<"add" | "remove">("add");
  const h = fit(raw, a, b, c);

  const set = (fn: (h: Heights) => Heights) =>
    setRaw((old) => {
      const next = fn(fit(old, a, b, c));
      // 상자 밖 칸은 그대로 두지 않고 비운다(크기를 다시 키우면 빈 칸)
      return Array.from({ length: 8 }, (_, r) => Array.from({ length: 8 }, (_, k) => (r < b && k < a ? next[r][k] : 0)));
    });
  const change = (r: number, k: number, d: number) => {
    if (r < 0 || r >= b || k < 0 || k >= a) return;
    set((g) => g.map((row, i) => (i !== r ? row : row.map((v, j) => (j !== k ? v : clamp(v + d, 0, c))))));
  };
  const onTap = (key: string) => {
    const [kind, ...nums] = key.split(":");
    const [r, k, r2, k2] = nums.map(Number);
    if (tool === "remove") {
      if (kind !== "f") change(r, k, -1);
    } else if (kind === "s") change(r2, k2, 1);
    else change(r, k, 1);
  };
  const orbit = useOrbit({ yaw: -30 * DEG, pitch: 28 * DEG }, { pitchMin: 8 * DEG, pitchMax: 88 * DEG, onTap });

  const count = countOf(h);
  const minH = Math.min(...h.flat());
  const fullLayers = minH;
  const full = count === a * b * c;
  const perLayer = a * b;
  useReportState(onState, { a, b, c, count, perLayer, fullLayers, full, volume: a * b * c });

  // 채우기 도구: 아직 덜 찬 가장 낮은 층에서
  const level = minH; // 0부터
  const fillRow = () =>
    set((g) => {
      if (level >= c) return g;
      const r = g.findIndex((row) => row.some((v) => v <= level));
      return g.map((row, i) => (i !== r ? row : row.map((v) => Math.max(v, level + 1))));
    });
  const fillLayer = () => set((g) => (level >= c ? g : g.map((row) => row.map((v) => Math.max(v, level + 1)))));
  const fillAll = () => set((g) => g.map((row) => row.map(() => c)));
  const fillOne = () =>
    set((g) => {
      if (level >= c) return g;
      for (let r = 0; r < b; r++)
        for (let k = 0; k < a; k++) if (g[r][k] <= level) return g.map((row, i) => (i !== r ? row : row.map((v, j) => (j === k ? v + 1 : v))));
      return g;
    });

  const [wrapRef, W] = useMeasuredWidth<HTMLDivElement>();
  const H = Math.round(clamp(W * 0.62, 230, 360));
  const u = p.unit;
  const tools = new Set(p.tools);
  const lockAll = p.lock === true;

  return (
    <WidgetFrame
      hint={tool === "add" ? "바닥이나 쌓기나무 면을 누르면 하나씩 들어가요. 끌면 돌아가요" : "누른 자리의 맨 위 쌓기나무가 빠져요"}
      readout={
        <>
          <Readout label="상자" tone="brand">{`가로 ${a}${u} · 세로 ${b}${u} · 높이 ${c}${u}`}</Readout>
          <Readout label="쌓기나무" tone="number" emphasis>{`${count}개 = ${count} ${u}³`}</Readout>
          <Readout label="한 층">{`${a} × ${b} = ${perLayer}개`}</Readout>
          <Readout label="다 채운 층">{`${fullLayers} / ${c}층`}</Readout>
          {full && p.formula && (
            <Readout tone="good" emphasis>
              {`부피 = ${a} × ${b} × ${c} = ${a * b * c} ${u}³`}
            </Readout>
          )}
        </>
      }
      controls={
        <>
          {!lockAll && !isLocked(p.lock, "a") && <Stepper label="가로" value={a} onChange={setA} min={1} max={maxDim} unit={u} />}
          {!lockAll && !isLocked(p.lock, "b") && <Stepper label="세로" value={b} onChange={setB} min={1} max={maxDim} unit={u} />}
          {!lockAll && !isLocked(p.lock, "c") && <Stepper label="높이" value={c} onChange={setC} min={1} max={maxDim} unit={u} />}
          <Segmented
            label="도구"
            value={tool}
            onChange={setTool}
            tone="number"
            options={[
              { value: "add", label: "넣기" },
              { value: "remove", label: "빼기" },
            ]}
          />
          <div className="flex flex-wrap gap-2">
            {tools.has("one") && (
              <KitButton variant="secondary" tone="number" onClick={fillOne} disabled={full}>
                하나 넣기
              </KitButton>
            )}
            {tools.has("row") && (
              <KitButton variant="secondary" tone="number" onClick={fillRow} disabled={full}>
                한 줄 넣기
              </KitButton>
            )}
            {tools.has("layer") && (
              <KitButton variant="secondary" tone="number" onClick={fillLayer} disabled={full}>
                한 층 넣기
              </KitButton>
            )}
            {tools.has("all") && (
              <KitButton variant="secondary" tone="number" onClick={fillAll} disabled={full}>
                가득 넣기
              </KitButton>
            )}
            <KitButton variant="ghost" onClick={() => set((g) => g.map((row) => row.map(() => 0)))} disabled={count === 0}>
              비우기
            </KitButton>
          </div>
          <RotateButtons rotate={orbit.rotate} />
        </>
      }
    >
      <div ref={wrapRef} className="w-full">
        <svg
          width="100%"
          height={H}
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={`가로 ${a}, 세로 ${b}, 높이 ${c}인 상자에 쌓기나무 ${count}개. 화살표 키로 돌릴 수 있어요.`}
          tabIndex={0}
          className={`block select-none focus:outline-hidden focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-brand ${orbit.dragging ? "cursor-grabbing" : "cursor-grab"}`}
          style={{ touchAction: "none" }}
          {...orbit.bind}
        >
          <CubeScene heights={h} maxH={c} view={orbit.view} W={W} H={H} colorByLayer container tappable frontMark={false} />
        </svg>
      </div>
    </WidgetFrame>
  );
}
