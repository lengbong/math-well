"use client";
/**
 * 직육면체 겉 칠하기(겉넓이): 상자를 돌려 가며 면을 눌러 칠하면 칠한 면의 넓이가 더해진다.
 * 여섯 면을 다 칠하면 겉넓이. 면마다 1 cm 눈금이 있어 넓이를 셀 수 있고,
 * 마주 보는 면을 같은 색으로 보거나 전개도로 펼쳐 볼 수 있다.
 *
 * params
 * - a(가로), b(세로), c(높이): 기본 4, 3, 2. maxDim 기본 6
 * - lock: true(크기 고정) 또는 ["a","b","c"]
 * - pairs: 마주 보는 면 같은 색(처음값, 기본 false), areas: 면마다 넓이 쓰기(처음값, 기본 false)
 * - unfold: 펼치기 슬라이더를 둘지(기본 true), unfoldStart: 처음 펼친 정도 0~1
 * - showVolume: 부피도 보여 줄지(기본 false), showSurface: 겉넓이를 처음부터 보여 줄지(기본 false)
 * - allButton: '모두 칠하기' 단추를 둘지(기본 true)
 * - unit: 기본 "cm"
 *
 * onState: { a, b, c, painted, paintedArea, surface, volume, unfold }
 */
import { useMemo, useState, type ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  KitButton,
  Readout,
  Slider,
  Stepper,
  Toggle,
  WidgetFrame,
  clamp,
  isLocked,
  tone as toneOf,
  useReportState,
  withDefaults,
  type Tone,
} from "@/widgets/kit";
import {
  DEG,
  HaloText,
  RotateButtons,
  TAP_RING_CSS,
  applyAffine,
  applyLinear,
  centroid3,
  dot3,
  lerp3,
  makeScreen,
  netBounds,
  netFrames,
  planNet,
  ptsAttr,
  smooth,
  sub3,
  len3,
  useMeasuredWidth,
  useOrbit,
  viewDir,
  wrapAngle,
  type Solid,
  type V3,
  type View3,
} from "@/widgets/PrismPyramidViewer";

export const meta: WidgetMeta = {
  title: "직육면체 겉 칠하기",
  description: "상자를 돌려 가며 여섯 면을 칠하고, 칠한 넓이를 더해 겉넓이를 구해요. 전개도로 펼쳐 볼 수도 있어요.",
  strand: "geometry",
  lab: true,
};

export interface CuboidSurfaceState {
  a: number;
  b: number;
  c: number;
  painted: number;
  paintedArea: number;
  surface: number;
  volume: number;
  unfold: number;
}

/** 면: 0 앞, 1 뒤, 2 위, 3 아래, 4 오른쪽, 5 왼쪽. 짝: 앞뒤(0), 위아래(1), 오른쪽·왼쪽(2) */
const PAIR = [0, 0, 1, 1, 2, 2];
const PAIR_TONE: Tone[] = ["geometry", "function", "number"];
const FACE_NAME = ["앞", "뒤", "위", "아래", "오른쪽", "왼쪽"];

function makeCuboid(a: number, b: number, c: number): Solid {
  const v = (ix: number, iy: number, iz: number) => ix + 2 * iy + 4 * iz;
  const P: V3[] = [];
  for (let i = 0; i < 8; i++) P.push([(i & 1) * a, ((i >> 1) & 1) * c, ((i >> 2) & 1) * b]);
  return {
    P,
    faces: [
      { v: [v(0, 0, 1), v(1, 0, 1), v(1, 1, 1), v(0, 1, 1)] },
      { v: [v(0, 0, 0), v(1, 0, 0), v(1, 1, 0), v(0, 1, 0)], parent: 4 },
      { v: [v(0, 1, 1), v(1, 1, 1), v(1, 1, 0), v(0, 1, 0)], parent: 0 },
      { v: [v(0, 0, 1), v(1, 0, 1), v(1, 0, 0), v(0, 0, 0)], parent: 0 },
      { v: [v(1, 0, 1), v(1, 0, 0), v(1, 1, 0), v(1, 1, 1)], parent: 0 },
      { v: [v(0, 0, 1), v(0, 0, 0), v(0, 1, 0), v(0, 1, 1)], parent: 0 },
    ],
  };
}

export default function CuboidSurfacePainter({ params, onState }: WidgetProps<Record<string, unknown>, CuboidSurfaceState>) {
  const p = withDefaults(params, {
    a: 4,
    b: 3,
    c: 2,
    maxDim: 6,
    lock: false as boolean | string[],
    pairs: false,
    areas: false,
    unfold: true,
    unfoldStart: 0,
    showVolume: false,
    showSurface: false,
    allButton: true,
    unit: "cm",
  });
  const maxDim = clamp(Math.round(p.maxDim), 1, 8);
  const [a, setA] = useState(() => clamp(Math.round(p.a), 1, maxDim));
  const [b, setB] = useState(() => clamp(Math.round(p.b), 1, maxDim));
  const [c, setC] = useState(() => clamp(Math.round(p.c), 1, maxDim));
  const [painted, setPainted] = useState<number[]>([]);
  const [pairs, setPairs] = useState(p.pairs);
  const [areas, setAreas] = useState(p.areas);
  const [t, setT] = useState(p.unfold ? clamp(p.unfoldStart, 0, 1) : 0);

  const onTap = (key: string) => {
    const [k, id] = key.split(":");
    if (k !== "f") return;
    const i = Number(id);
    setPainted((ps) => (ps.includes(i) ? ps.filter((x) => x !== i) : [...ps, i]));
  };
  const orbit = useOrbit({ yaw: -32 * DEG, pitch: 26 * DEG }, { onTap });

  const solid = useMemo(() => makeCuboid(a, b, c), [a, b, c]);
  const plan = useMemo(() => planNet(solid), [solid]);
  const bounds = useMemo(() => netBounds(solid, plan), [solid, plan]);
  const faceArea = [a * c, a * c, a * b, a * b, b * c, b * c];
  const dims: [number, number][] = [
    [a, c],
    [a, c],
    [a, b],
    [a, b],
    [b, c],
    [b, c],
  ];
  const surface = 2 * (a * b + b * c + a * c);
  const paintedArea = painted.reduce((s, i) => s + faceArea[i], 0);
  useReportState(onState, { a, b, c, painted: painted.length, paintedArea, surface, volume: a * b * c, unfold: Math.round(t * 100) / 100 });

  const [wrapRef, W] = useMeasuredWidth<HTMLDivElement>();
  const H = Math.round(clamp(W * 0.68, 240, 380));
  const e = smooth(t);
  const view: View3 = t > 0 ? { yaw: wrapAngle(orbit.view.yaw) * (1 - e), pitch: orbit.view.pitch * (1 - e) } : orbit.view;
  const center = lerp3(bounds.c0, bounds.c1, e);
  const R = bounds.r0 + (bounds.r1 - bounds.r0) * e;
  const scale = (Math.min(W, H) / (2 * R)) * (t > 0 ? 0.95 : 0.8);
  const S = makeScreen(view, center, scale, W, H);
  const vd = viewDir(view);
  const A = netFrames(solid, plan, t);
  const u = p.unit;

  const fillOf = (k: number, front: boolean) => {
    const on = painted.includes(k);
    if (on) return { cls: toneOf(pairs ? PAIR_TONE[PAIR[k]] : "gold").fill, op: front ? 0.55 : 0.3 };
    if (pairs) return { cls: toneOf(PAIR_TONE[PAIR[k]]).fill, op: front ? 0.14 : 0.07 };
    return { cls: "fill-brand", op: front ? 0.07 : 0.03 };
  };

  const items = solid.faces.map((f, k) => {
    const w3 = f.v.map((i) => applyAffine(A[k], solid.P[i]));
    const pts = w3.map(S);
    const nrm = applyLinear(A[k], plan.normals[k]);
    return { k, f, w3, pts, front: dot3(nrm, vd) > 1e-6, depth: pts.reduce((s, q) => s + q[2], 0) / 4 };
  });
  const hingeKeys = new Set(plan.hinge.filter(Boolean).map((h) => [Math.min(h![0], h![1]), Math.max(h![0], h![1])].join("-")));
  const drawn = t > 0 ? [...items].sort((x, y) => x.depth - y.depth) : items.filter((it) => it.front);
  const content: ReactNode[] = [];

  if (t === 0) {
    // 보이지 않는 모서리(점선)
    const edges = new Map<string, { a: number; b: number; vis: boolean }>();
    items.forEach((it) =>
      it.f.v.forEach((x, i) => {
        const y = it.f.v[(i + 1) % 4];
        const key = [Math.min(x, y), Math.max(x, y)].join("-");
        const ed = edges.get(key) ?? { a: x, b: y, vis: false };
        ed.vis ||= it.front;
        edges.set(key, ed);
      }),
    );
    for (const [key, ed] of edges) {
      if (ed.vis) continue;
      const P1 = S(solid.P[ed.a]),
        P2 = S(solid.P[ed.b]);
      content.push(<line key={`h${key}`} x1={P1[0]} y1={P1[1]} x2={P2[0]} y2={P2[1]} className="stroke-ink-faint" strokeWidth={1.2} strokeDasharray="5 4" />);
    }
  }

  for (const it of drawn) {
    const fill = fillOf(it.k, it.front);
    const [p0, p1, p2, p3] = it.w3;
    const [L1, L2] = [Math.round(len3(sub3(p1, p0))), Math.round(len3(sub3(p3, p0)))];
    const grid: ReactNode[] = [];
    for (let i = 1; i < L1; i++) {
      const q1 = S(lerp3(p0, p1, i / L1)),
        q2 = S(lerp3(p3, p2, i / L1));
      grid.push(<line key={`u${i}`} x1={q1[0]} y1={q1[1]} x2={q2[0]} y2={q2[1]} />);
    }
    for (let j = 1; j < L2; j++) {
      const q1 = S(lerp3(p0, p3, j / L2)),
        q2 = S(lerp3(p1, p2, j / L2));
      grid.push(<line key={`v${j}`} x1={q1[0]} y1={q1[1]} x2={q2[0]} y2={q2[1]} />);
    }
    content.push(
      <g key={`f${it.k}`} {...orbit.tap(`f:${it.k}`, `${FACE_NAME[it.k]} 면`, painted.includes(it.k))} className="cursor-pointer">
        <polygon points={ptsAttr(it.pts)} className="fill-surface" />
        <polygon points={ptsAttr(it.pts)} className={fill.cls} fillOpacity={fill.op} />
        <g className="stroke-ink-faint" strokeWidth={0.8} opacity={0.7}>
          {grid}
        </g>
        {it.f.v.map((x, i) => {
          const y = it.f.v[(i + 1) % 4];
          const fold = t > 0 && hingeKeys.has([Math.min(x, y), Math.max(x, y)].join("-"));
          const q1 = it.pts[i],
            q2 = it.pts[(i + 1) % 4];
          return (
            <line
              key={i}
              x1={q1[0]}
              y1={q1[1]}
              x2={q2[0]}
              y2={q2[1]}
              className={fold ? "stroke-ink-soft" : "stroke-ink"}
              strokeWidth={fold ? 1.3 : 1.8}
              strokeDasharray={fold ? "5 4" : undefined}
              strokeLinecap="round"
            />
          );
        })}
        <polygon points={ptsAttr(it.pts)} className="mw-tap-ring fill-none stroke-brand opacity-0" strokeWidth={4} strokeLinejoin="round" />
      </g>,
    );
  }
  // 넓이 글자
  for (const it of drawn) {
    if (!it.front) continue;
    const on = painted.includes(it.k);
    if (!on && !areas) continue;
    const cc = centroid3(it.pts);
    const [d1, d2] = dims[it.k];
    content.push(
      <g key={`l${it.k}`}>
        <HaloText x={cc[0]} y={cc[1] - 7} size={15} className="fill-ink">
          {faceArea[it.k]}
        </HaloText>
        <HaloText x={cc[0]} y={cc[1] + 9} size={10.5} className="fill-ink-soft">
          {`${d1}×${d2}`}
        </HaloText>
      </g>,
    );
  }
  // 모서리 길이(입체일 때)
  if (t === 0) {
    const c3 = S(centroid3(solid.P));
    const axisEdges: [number, number][][] = [
      [
        [0, 1],
        [2, 3],
        [4, 5],
        [6, 7],
      ],
      [
        [0, 4],
        [1, 5],
        [2, 6],
        [3, 7],
      ],
      [
        [0, 2],
        [1, 3],
        [4, 6],
        [5, 7],
      ],
    ];
    const word = [`가로 ${a}${u}`, `세로 ${b}${u}`, `높이 ${c}${u}`];
    const faceOfEdge = (x: number, y: number) => items.filter((it) => it.f.v.includes(x) && it.f.v.includes(y));
    axisEdges.forEach((list, ax) => {
      const vis = list.filter(([x, y]) => faceOfEdge(x, y).some((it) => it.front));
      if (!vis.length) return;
      // 화면에서 가장 바깥쪽(중심에서 먼) 모서리
      let best = vis[0],
        bd = -Infinity;
      for (const ed of vis) {
        const m = lerp3(S(solid.P[ed[0]]), S(solid.P[ed[1]]), 0.5);
        const d = ax === 2 ? m[0] - c3[0] : m[1] - c3[1];
        const score = ax === 2 ? Math.abs(d) + (d > 0 ? 1 : 0) : d;
        if (score > bd) {
          bd = score;
          best = ed;
        }
      }
      const m = lerp3(S(solid.P[best[0]]), S(solid.P[best[1]]), 0.5);
      const dx = m[0] - c3[0],
        dy = m[1] - c3[1];
      const L = Math.hypot(dx, dy) || 1;
      content.push(
        <HaloText key={`ax${ax}`} x={m[0] + (dx / L) * 22} y={m[1] + (dy / L) * 16} size={12} className="fill-brand">
          {word[ax]}
        </HaloText>,
      );
    });
  }

  const terms = painted
    .slice()
    .sort((x, y) => x - y)
    .map((i) => faceArea[i]);
  const all = painted.length === 6;

  return (
    <WidgetFrame
      hint={t > 0 ? "다 펼치면 전개도예요. 점선은 접히는 곳이에요" : "면을 눌러 칠해요. 끌어서 돌리면 뒤쪽 면도 보여요"}
      readout={
        <>
          <Readout label="칠한 면" tone="gold">{`${painted.length} / 6`}</Readout>
          <Readout label="칠한 넓이" tone={all ? "good" : "ink"} emphasis={all}>
            {terms.length ? `${terms.length > 1 ? terms.join(" + ") + " = " : ""}${paintedArea} ${u}²` : `0 ${u}²`}
          </Readout>
          {(all || p.showSurface) && <Readout label="겉넓이" tone="good" emphasis>{`${surface} ${u}²`}</Readout>}
          {p.showVolume && <Readout label="부피">{`${a * b * c} ${u}³`}</Readout>}
        </>
      }
      controls={
        <>
          {p.lock !== true && !isLocked(p.lock, "a") && <Stepper label="가로" value={a} onChange={setA} min={1} max={maxDim} unit={u} />}
          {p.lock !== true && !isLocked(p.lock, "b") && <Stepper label="세로" value={b} onChange={setB} min={1} max={maxDim} unit={u} />}
          {p.lock !== true && !isLocked(p.lock, "c") && <Stepper label="높이" value={c} onChange={setC} min={1} max={maxDim} unit={u} />}
          <Toggle label="마주 보는 면 같은 색" checked={pairs} onChange={setPairs} tone="geometry" />
          <Toggle label="넓이 쓰기" checked={areas} onChange={setAreas} />
          <KitButton
            variant="secondary"
            tone="gold"
            onClick={() => setPainted(all || !p.allButton ? [] : [0, 1, 2, 3, 4, 5])}
            disabled={!p.allButton && painted.length === 0}
          >
            {all || !p.allButton ? "모두 지우기" : "모두 칠하기"}
          </KitButton>
          {p.unfold && (
            <Slider
              label="펼치기"
              value={Math.round(t * 100)}
              onChange={(v) => setT(v / 100)}
              min={0}
              max={100}
              unit="%"
              tone="geometry"
              className="min-w-48 flex-1"
            />
          )}
          {t === 0 && <RotateButtons rotate={orbit.rotate} />}
        </>
      }
    >
      <div ref={wrapRef} className="w-full">
        <style href="mw-tap-ring" precedence="default">
          {TAP_RING_CSS}
        </style>
        <svg
          width="100%"
          height={H}
          viewBox={`0 0 ${W} ${H}`}
          role="group"
          aria-label={`가로 ${a}, 세로 ${b}, 높이 ${c}인 직육면체. 칠한 면 ${painted.map((i) => FACE_NAME[i]).join(", ") || "없음"}. 화살표 키로 돌리고, Tab으로 면을 골라 Enter로 칠해요.`}
          tabIndex={0}
          className={`block select-none focus:outline-hidden focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-brand ${orbit.dragging ? "cursor-grabbing" : "cursor-grab"}`}
          style={{ touchAction: "none" }}
          {...orbit.bind}
        >
          {content}
        </svg>
      </div>
    </WidgetFrame>
  );
}
