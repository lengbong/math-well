"use client";
/**
 * 종이 쌓아 기둥 만들기(초6 각기둥·각뿔): 같은 다각형 종이를 한 장씩 똑바로 쌓아 올리면 각기둥이 되고,
 * 위로 갈수록 종이를 작게 줄여 맨 위를 한 점으로 오므리면 각뿔이 된다.
 * 모서리를 세 무리(아래 밑면 둘레·위 밑면 둘레·옆 모서리)로 색칠해 꼭짓점·모서리·면의 수가 어디서 오는지 보여 준다.
 *
 * params
 * - n: 밑면의 변의 수 3~maxN (기본 5), maxN 기본 8
 * - sheets: 처음 쌓은 종이 수 1~10 (기본 10). 1장이면 평면도형
 * - squeeze: 위 밑면을 오므린 정도 0~100(%) (기본 0). 100이면 각뿔
 * - sliders: 보여 줄 조절 ["sheets", "squeeze"] (기본 ["sheets"])
 * - lock: true 또는 ["n", "sheets", "squeeze"]
 * - groups: 모서리 세 무리 색칠 처음값(기본 false), groupToggle: 그 스위치를 보일지(기본 true)
 * - stack: 종이 한 장 한 장의 테두리 보이기 처음값(기본 true)
 *
 * onState: { n, sheets, squeeze, shape: "flat" | "prism" | "shrinking" | "pyramid", vertices, edges, faces }
 *   (flat이면 vertices·edges·faces는 0)
 */
import { useState, type ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Readout, Slider, Stepper, Toggle, WidgetFrame, clamp, isLocked, useReportState, withDefaults } from "@/widgets/kit";
import {
  DEG,
  HaloText,
  RotateButtons,
  centroid3,
  cross3,
  dot3,
  makeScreen,
  polygonName,
  ptsAttr,
  solidName,
  sub3,
  unit3,
  useMeasuredWidth,
  useOrbit,
  viewDir,
  type V3,
} from "@/widgets/PrismPyramidViewer";

export const meta: WidgetMeta = {
  title: "종이 쌓아 기둥 만들기",
  description: "같은 모양 종이를 쌓아 각기둥을 만들고, 위를 한 점으로 오므려 각뿔을 만들며 꼭짓점·모서리·면의 수를 세어요.",
  strand: "geometry",
  lab: true,
};

export type E6SolidStackPrismState = {
  n: number;
  sheets: number;
  squeeze: number;
  shape: "flat" | "prism" | "shrinking" | "pyramid";
  vertices: number;
  edges: number;
  faces: number;
};

const MAX_SHEETS = 10;
const FULL_H = 1.5;
const Y0 = -FULL_H / 2;

/** 앞쪽에 옆면 하나가 오도록 놓은 정다각형(외접원 반지름 1) — PrismPyramidViewer와 같은 배치 */
const basePt = (i: number, n: number): [number, number] => {
  const a = Math.PI / 2 + Math.PI / n - (2 * Math.PI * i) / n;
  return [Math.cos(a), Math.sin(a)];
};

export default function E6SolidStackPrism({ params, onState }: WidgetProps) {
  const p = withDefaults(params, {
    n: 5,
    maxN: 8,
    sheets: MAX_SHEETS,
    squeeze: 0,
    sliders: ["sheets"] as string[],
    lock: false as boolean | string[],
    groups: false,
    groupToggle: true,
    stack: true,
  });
  const maxN = clamp(Math.round(p.maxN), 3, 10);
  const [n, setN] = useState(() => clamp(Math.round(p.n), 3, maxN));
  const [sheets, setSheets] = useState(() => clamp(Math.round(p.sheets), 1, MAX_SHEETS));
  const [squeeze, setSqueeze] = useState(() => clamp(Math.round(p.squeeze / 10) * 10, 0, 100));
  const [groups, setGroups] = useState(p.groups);
  const [stack, setStack] = useState(p.stack);
  const orbit = useOrbit({ yaw: -28 * DEG, pitch: 24 * DEG });

  const lockAll = p.lock === true;
  const flat = sheets <= 1;
  const pyramid = !flat && squeeze >= 100;
  const shape: E6SolidStackPrismState["shape"] = flat ? "flat" : pyramid ? "pyramid" : squeeze > 0 ? "shrinking" : "prism";
  const V = flat ? 0 : pyramid ? n + 1 : 2 * n;
  const E = flat ? 0 : pyramid ? 2 * n : 3 * n;
  const F = flat ? 0 : pyramid ? n + 1 : n + 2;
  useReportState(onState, { n, sheets, squeeze, shape, vertices: V, edges: E, faces: F });

  /* ── 좌표 ── */
  const y1 = Y0 + (FULL_H * (sheets - 1)) / (MAX_SHEETS - 1);
  const k = 1 - squeeze / 100;
  const B: V3[] = Array.from({ length: n }, (_, i) => {
    const [x, z] = basePt(i, n);
    return [x, Y0, z];
  });
  const T: V3[] = pyramid
    ? Array.from({ length: n }, () => [0, y1, 0] as V3)
    : Array.from({ length: n }, (_, i) => {
        const [x, z] = basePt(i, n);
        return [x * k, y1, z * k];
      });

  const [wrapRef, W] = useMeasuredWidth<HTMLDivElement>();
  const H = Math.round(clamp(W * 0.62, 240, 340));
  const scale = (Math.min(W, H) / (2 * 1.3)) * 0.88;
  const toS = makeScreen(orbit.view, [0, 0, 0], scale, W, H);
  const vd = viewDir(orbit.view);
  const SB = B.map(toS);
  const ST = T.map(toS);

  // 면: 0 = 아래 밑면, 1 = 위 밑면, 2+i = 옆면 i (B_i, B_i+1, T_i+1, T_i)
  const C: V3 = centroid3([...B, ...T]);
  const outward = (pts: V3[]) => {
    let nv = unit3(cross3(sub3(pts[1], pts[0]), sub3(pts[2], pts[0])));
    if (dot3(nv, sub3(centroid3(pts), C)) < 0) nv = [-nv[0], -nv[1], -nv[2]];
    return nv;
  };
  const sideFront = B.map((_, i) => {
    const i1 = (i + 1) % n;
    const pts = pyramid ? [B[i], B[i1], T[0]] : [B[i], B[i1], T[i1], T[i]];
    return dot3(outward(pts), vd) > 1e-6;
  });
  const bottomFront = flat ? vd[1] > 0 : vd[1] < -1e-6;
  const topFront = !flat && !pyramid && vd[1] > 1e-6;

  const content: ReactNode[] = [];
  const baseFill = "fill-strand-geometry";
  const sideFill = "fill-strand-function";

  if (flat) {
    content.push(<polygon key="paper" points={ptsAttr(SB)} className={baseFill} fillOpacity={0.4} />);
    content.push(<polygon key="paperE" points={ptsAttr(SB)} className={groups ? "fill-none stroke-strand-geometry" : "fill-none stroke-ink"} strokeWidth={groups ? 3 : 1.8} strokeLinejoin="round" />);
  } else {
    // 1) 뒤쪽 면(옅게)
    if (!bottomFront) content.push(<polygon key="bB" points={ptsAttr(SB)} className={baseFill} fillOpacity={0.12} />);
    B.forEach((_, i) => {
      if (sideFront[i]) return;
      const i1 = (i + 1) % n;
      content.push(<polygon key={`bs${i}`} points={ptsAttr([SB[i], SB[i1], ST[i1], ST[i]])} className={sideFill} fillOpacity={0.06} />);
    });
    // 2) 쌓은 종이 한 장 한 장(사이층)
    if (stack) {
      for (let s = 1; s < sheets - 1; s++) {
        const f = s / (sheets - 1);
        const y = Y0 + (y1 - Y0) * f;
        const kk = 1 - (1 - (pyramid ? 0 : k)) * f;
        const pts = Array.from({ length: n }, (_, i) => {
          const [x, z] = basePt(i, n);
          return toS([x * kk, y, z * kk]);
        });
        content.push(<polygon key={`sh${s}`} points={ptsAttr(pts)} className="fill-strand-geometry stroke-strand-geometry" fillOpacity={0.05} strokeOpacity={0.45} strokeWidth={1} />);
      }
    }
    // 3) 앞쪽 면
    B.forEach((_, i) => {
      if (!sideFront[i]) return;
      const i1 = (i + 1) % n;
      content.push(<polygon key={`fs${i}`} points={ptsAttr(pyramid ? [SB[i], SB[i1], ST[0]] : [SB[i], SB[i1], ST[i1], ST[i]])} className={sideFill} fillOpacity={0.16} />);
    });
    if (bottomFront) content.push(<polygon key="fB" points={ptsAttr(SB)} className={baseFill} fillOpacity={0.4} />);
    if (!pyramid) content.push(<polygon key="fT" points={ptsAttr(ST)} className={baseFill} fillOpacity={topFront ? 0.4 : 0.12} />);

    // 4) 모서리: 숨은 것 먼저(점선), 보이는 것 나중
    type Ed = { key: string; a: V3; b: V3; group: "bottom" | "top" | "side"; vis: boolean };
    const eds: Ed[] = [];
    for (let i = 0; i < n; i++) {
      const i1 = (i + 1) % n;
      const im = (i - 1 + n) % n;
      eds.push({ key: `b${i}`, a: SB[i], b: SB[i1], group: "bottom", vis: bottomFront || sideFront[i] });
      if (!pyramid) eds.push({ key: `t${i}`, a: ST[i], b: ST[i1], group: "top", vis: topFront || sideFront[i] });
      eds.push({ key: `s${i}`, a: SB[i], b: ST[i], group: "side", vis: sideFront[i] || sideFront[im] });
    }
    const groupCls = { bottom: "stroke-strand-geometry", top: "stroke-strand-algebra", side: "stroke-strand-number" };
    for (const pass of [false, true]) {
      for (const ed of eds) {
        if (ed.vis !== pass) continue;
        const cls = groups ? groupCls[ed.group] : pass ? "stroke-ink" : "stroke-ink-faint";
        content.push(
          <line
            key={`e${ed.key}`}
            x1={ed.a[0]}
            y1={ed.a[1]}
            x2={ed.b[0]}
            y2={ed.b[1]}
            className={cls}
            strokeOpacity={groups && !pass ? 0.6 : 1}
            strokeWidth={groups ? (pass ? 3.2 : 2) : pass ? 1.8 : 1.3}
            strokeDasharray={pass ? undefined : "5 4"}
            strokeLinecap="round"
          />,
        );
      }
    }
    // 5) 꼭짓점
    if (groups) {
      SB.forEach((q, i) => content.push(<circle key={`vb${i}`} cx={q[0]} cy={q[1]} r={4} className="fill-strand-geometry stroke-surface" strokeWidth={1.5} />));
      if (pyramid) {
        content.push(<circle key="apex" cx={ST[0][0]} cy={ST[0][1]} r={6} className="fill-strand-algebra stroke-surface" strokeWidth={2} />);
        content.push(
          <HaloText key="apexL" x={ST[0][0]} y={ST[0][1] - 16} size={12} className="fill-strand-algebra">
            각뿔의 꼭짓점
          </HaloText>,
        );
      } else ST.forEach((q, i) => content.push(<circle key={`vt${i}`} cx={q[0]} cy={q[1]} r={4} className="fill-strand-algebra stroke-surface" strokeWidth={1.5} />));
    }
  }

  const name = flat ? `${polygonName(n)} 종이 한 장` : pyramid ? solidName("pyramid", n) : squeeze > 0 ? "위 밑면을 줄이는 중" : solidName("prism", n);
  const desc = flat
    ? `${polygonName(n)} 종이 한 장이에요. 아직 평면도형이에요.`
    : `${polygonName(n)} 종이 ${sheets}장을 쌓았어요. ${name}. 꼭짓점 ${V}개, 모서리 ${E}개, 면 ${F}개.`;

  const show = (key: string) => p.sliders.includes(key) && !isLocked(p.lock, key);
  const topEdges = flat || pyramid ? 0 : n;

  return (
    <WidgetFrame
      hint="끌어서 돌려 보세요"
      readout={
        <>
          <Readout tone="geometry" emphasis>
            {name}
          </Readout>
          {flat ? (
            <Readout label="종이">1장 — 아직 평면도형</Readout>
          ) : groups ? (
            <>
              <Readout label="꼭짓점" tone="ink">{pyramid ? `${n} + 1 = ${V}` : `${n} + ${n} = ${V}`}</Readout>
              <Readout label="모서리" tone="ink">
                <span className="text-strand-geometry">{n}</span>
                {" + "}
                <span className="text-strand-algebra">{topEdges}</span>
                {" + "}
                <span className="text-strand-number">{n}</span>
                {` = ${E}`}
              </Readout>
              <Readout label="면" tone="ink">{pyramid ? `밑면 1 + 옆면 ${n} = ${F}` : `밑면 2 + 옆면 ${n} = ${F}`}</Readout>
            </>
          ) : (
            <>
              <Readout label="꼭짓점">{V}</Readout>
              <Readout label="모서리">{E}</Readout>
              <Readout label="면">{F}</Readout>
            </>
          )}
        </>
      }
      controls={
        !lockAll && (
          <>
            {!isLocked(p.lock, "n") && <Stepper label="밑면 모양" value={n} onChange={setN} min={3} max={maxN} format={(v) => polygonName(v)} tone="geometry" />}
            {show("sheets") && (
              <Slider label="쌓은 종이" value={sheets} onChange={setSheets} min={1} max={MAX_SHEETS} step={1} unit="장" tone="geometry" className="min-w-44 flex-1" />
            )}
            {show("squeeze") && (
              <Slider
                label="위 밑면 오므리기"
                value={squeeze}
                onChange={setSqueeze}
                min={0}
                max={100}
                step={10}
                unit="%"
                tone="algebra"
                className="min-w-44 flex-1"
              />
            )}
            {p.groupToggle && <Toggle label="모서리 무리 색칠" checked={groups} onChange={setGroups} tone="number" />}
            <Toggle label="종이 한 장씩 보기" checked={stack} onChange={setStack} tone="geometry" />
            <RotateButtons rotate={orbit.rotate} />
          </>
        )
      }
      footer={
        groups && !flat ? (
          <span>
            <b className="text-strand-geometry">초록</b>: {pyramid ? "밑면 둘레" : "아래 밑면 둘레"} · <b className="text-strand-algebra">보라</b>: {pyramid ? "위 밑면이 한 점이 되어 사라졌어요" : "위 밑면 둘레"} ·{" "}
            <b className="text-strand-number">주황</b>: {pyramid ? "밑면의 꼭짓점과 각뿔의 꼭짓점을 잇는 옆 모서리" : "아래와 위를 잇는 옆 모서리"}
          </span>
        ) : undefined
      }
    >
      <div ref={wrapRef} className="w-full">
        <svg
          width="100%"
          height={H}
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={`${desc} 화살표 키로 돌릴 수 있어요.`}
          tabIndex={0}
          className={`block select-none rounded-xl focus:outline-hidden focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-brand ${orbit.dragging ? "cursor-grabbing" : "cursor-grab"}`}
          style={{ touchAction: "none" }}
          {...orbit.bind}
        >
          {content}
        </svg>
      </div>
    </WidgetFrame>
  );
}
