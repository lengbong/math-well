"use client";
/**
 * 상자 세기(겨냥도): 직육면체를 겨냥도로 그리고, 모서리나 꼭짓점을 하나씩 눌러 센다.
 * 누른 모서리는 놓인 방향(가로·세로·높이)의 색으로 칠해져 "같은 방향 4개씩 3묶음"이 보인다.
 * "보이지 않는 부분" 스위치를 켜면 뒤에 숨은 모서리 3개가 점선, 숨은 꼭짓점 1개가 빈 점으로 나타난다.
 *
 * 그림: 가로(a)는 오른쪽, 세로(b, 안쪽 깊이)는 오른쪽 위로 비스듬히, 높이(c)는 위쪽.
 * 꼭짓점 번호 v = x + 2y + 4z (x, y, z는 0 또는 1). 보는 사람에게서 가려지는 꼭짓점은 (0, 1, 0) = 2번.
 *
 * params
 * - a, b, c: 가로·세로·높이(cm). 기본 4, 3, 2
 * - mode: "edges" | "vertices". 기본 "edges"
 * - modes: 고를 수 있는 모드(둘 이상이면 고르기 버튼). 기본 ["edges", "vertices"]
 * - hidden: 보이지 않는 부분을 처음부터 보일지. 기본 false
 * - lock: "dims"(크기 슬라이더 숨김), "hidden"(스위치 숨김), "mode"
 *
 * onState: { mode, a, b, c, showHidden, edges, vertices, edgeCount, vertexCount,
 *            visibleEdges, hiddenEdges, visibleVertices, hiddenVertices, byDir }
 */
import { useState, type KeyboardEvent } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  KitButton,
  Readout,
  Segmented,
  Slider,
  Stage,
  Toggle,
  WidgetFrame,
  isLocked,
  tone,
  useReportState,
  useStage,
  withDefaults,
  type Tone,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "상자 모서리·꼭짓점 세기",
  description: "직육면체 겨냥도에서 모서리와 꼭짓점을 하나씩 눌러 세고, 보이지 않는 부분을 점선으로 찾아봐요.",
  strand: "geometry",
  lab: true,
};

type Mode = "edges" | "vertices";

export type E6BasicShapeBoxCounterParams = {
  a?: number;
  b?: number;
  c?: number;
  mode?: Mode;
  modes?: Mode[];
  hidden?: boolean;
  lock?: boolean | string[];
};

export interface E6BasicShapeBoxCounterState {
  mode: Mode;
  a: number;
  b: number;
  c: number;
  showHidden: boolean;
  /** 고른 모서리 번호(정렬) */
  edges: number[];
  /** 고른 꼭짓점 번호(정렬) */
  vertices: number[];
  edgeCount: number;
  vertexCount: number;
  visibleEdges: number;
  hiddenEdges: number;
  visibleVertices: number;
  hiddenVertices: number;
  /** 고른 모서리를 방향별로 [가로, 세로, 높이] */
  byDir: [number, number, number];
}

const HIDDEN_V = 2;
const DIRS = ["가로", "세로", "높이"] as const;
const DIR_TONE: Tone[] = ["function", "data", "number"];
const K = 0.5;
const ANG = (40 * Math.PI) / 180;

/** 모서리 12개: [꼭짓점1, 꼭짓점2, 방향 0|1|2] */
const EDGES: [number, number, number][] = (() => {
  const out: [number, number, number][] = [];
  for (let d = 0; d < 3; d++)
    for (let v = 0; v < 8; v++) {
      const bit = 1 << d;
      if (!(v & bit)) out.push([v, v | bit, d]);
    }
  return out;
})();
const edgeHidden = (i: number) => EDGES[i][0] === HIDDEN_V || EDGES[i][1] === HIDDEN_V;
/** 방향 안에서 몇 번째(1..4) */
const edgeOrd = (i: number) => EDGES.slice(0, i + 1).filter((e) => e[2] === EDGES[i][2]).length;

const VIS_FACES: number[][] = [
  [0, 1, 5, 4], // 앞면
  [4, 5, 7, 6], // 윗면
  [1, 3, 7, 5], // 오른쪽 면
];

export default function E6BasicShapeBoxCounter({ params, onState }: WidgetProps<E6BasicShapeBoxCounterParams, E6BasicShapeBoxCounterState>) {
  const p = withDefaults(params, {
    a: 4,
    b: 3,
    c: 2,
    mode: "edges" as Mode,
    modes: ["edges", "vertices"] as Mode[],
    hidden: false,
    lock: false as boolean | string[],
  });
  const L = (k: string) => isLocked(p.lock, k);
  const clampDim = (v: number) => Math.max(1, Math.min(6, Math.round(v)));
  const [a, setA] = useState(clampDim(p.a));
  const [b, setB] = useState(clampDim(p.b));
  const [c, setC] = useState(clampDim(p.c));
  const [mode, setMode] = useState<Mode>(p.mode === "vertices" ? "vertices" : "edges");
  const [showHidden, setShowHidden] = useState(!!p.hidden);
  const [edges, setEdges] = useState<number[]>([]);
  const [verts, setVerts] = useState<number[]>([]);

  const toggleIn = (list: number[], i: number) => (list.includes(i) ? list.filter((x) => x !== i) : [...list, i].sort((x, y) => x - y));
  const pickEdge = (i: number) => setEdges((l) => toggleIn(l, i));
  const pickVert = (i: number) => setVerts((l) => toggleIn(l, i));
  const onHide = (v: boolean) => {
    setShowHidden(v);
    if (!v) {
      // 숨기면 고른 것 가운데 숨은 것은 빼요(안 보이는 것을 센 채로 두지 않게)
      setEdges((l) => l.filter((i) => !edgeHidden(i)));
      setVerts((l) => l.filter((i) => i !== HIDDEN_V));
    }
  };

  const hiddenEdges = edges.filter(edgeHidden).length;
  const hiddenVertices = verts.includes(HIDDEN_V) ? 1 : 0;
  const byDir: [number, number, number] = [0, 1, 2].map((d) => edges.filter((i) => EDGES[i][2] === d).length) as [number, number, number];

  useReportState(onState, {
    mode,
    a,
    b,
    c,
    showHidden,
    edges,
    vertices: verts,
    edgeCount: edges.length,
    vertexCount: verts.length,
    visibleEdges: edges.length - hiddenEdges,
    hiddenEdges,
    visibleVertices: verts.length - hiddenVertices,
    hiddenVertices,
    byDir,
  });

  const W = a + K * b * Math.cos(ANG);
  const H = c + K * b * Math.sin(ANG);
  const modeList = p.modes.filter((m) => m === "edges" || m === "vertices");

  return (
    <WidgetFrame
      hint={mode === "edges" ? "모서리를 하나씩 눌러 세어 보세요. 다시 누르면 빠져요" : "꼭짓점을 하나씩 눌러 세어 보세요. 다시 누르면 빠져요"}
      readout={
        mode === "edges" ? (
          <>
            <Readout label="센 모서리" emphasis>
              {edges.length}개
            </Readout>
            {DIRS.map((d, i) => (
              <Readout key={d} label={`${d} 방향`} tone={DIR_TONE[i]}>
                {byDir[i]}개
              </Readout>
            ))}
          </>
        ) : (
          <Readout label="센 꼭짓점" tone="geometry" emphasis>
            {verts.length}개
          </Readout>
        )
      }
      controls={
        <>
          <div className="flex w-full flex-wrap items-center gap-x-4 gap-y-2">
            {modeList.length > 1 && !L("mode") && (
              <Segmented
                label="세는 것"
                value={mode}
                onChange={setMode}
                tone="geometry"
                options={modeList.map((m) => ({ value: m, label: m === "edges" ? "모서리" : "꼭짓점" }))}
              />
            )}
            {!L("hidden") && <Toggle label="보이지 않는 부분" checked={showHidden} onChange={onHide} tone="geometry" />}
            <KitButton variant="ghost" onClick={() => (mode === "edges" ? setEdges([]) : setVerts([]))}>
              다시 세기
            </KitButton>
          </div>
          {!L("dims") && (
            <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-3">
              <Slider label="가로" value={a} onChange={setA} min={1} max={6} step={1} tone="function" format={(v) => `${v} cm`} />
              <Slider label="세로" value={b} onChange={setB} min={1} max={6} step={1} tone="data" format={(v) => `${v} cm`} />
              <Slider label="높이" value={c} onChange={setC} min={1} max={6} step={1} tone="number" format={(v) => `${v} cm`} />
            </div>
          )}
        </>
      }
    >
      <Stage xMin={-0.7} xMax={W + 0.7} yMin={-0.7} yMax={H + 0.7} maxHeight={300} label={`가로 ${a}cm, 세로 ${b}cm, 높이 ${c}cm인 직육면체의 겨냥도`}>
        <Box a={a} b={b} c={c} mode={mode} showHidden={showHidden} edges={edges} verts={verts} pickEdge={pickEdge} pickVert={pickVert} />
      </Stage>
    </WidgetFrame>
  );
}

/** 선분 둘레의 두께 2r 사각형(누르는 곳). 가로·세로 선도 넓이가 있어 잘 눌린다 */
function hitQuad(x1: number, y1: number, x2: number, y2: number, r: number): string {
  const len = Math.hypot(x2 - x1, y2 - y1) || 1;
  const ux = (x2 - x1) / len, uy = (y2 - y1) / len;
  const nx = -uy * r, ny = ux * r;
  // 양 끝은 꼭짓점 쪽으로 조금 줄여 이웃 모서리와 덜 겹치게
  const sx = x1 + ux * 6, sy = y1 + uy * 6, ex = x2 - ux * 6, ey = y2 - uy * 6;
  return [[sx + nx, sy + ny], [ex + nx, ey + ny], [ex - nx, ey - ny], [sx - nx, sy - ny]].map((q) => q.join(",")).join(" ");
}

function Box(props: {
  a: number;
  b: number;
  c: number;
  mode: Mode;
  showHidden: boolean;
  edges: number[];
  verts: number[];
  pickEdge: (i: number) => void;
  pickVert: (i: number) => void;
}) {
  const { a, b, c, mode, showHidden, edges, verts, pickEdge, pickVert } = props;
  const s = useStage();
  const [focus, setFocus] = useState<string | null>(null);
  const P = (v: number): Vec2 => {
    const x = v & 1 ? a : 0;
    const y = v & 2 ? b : 0;
    const z = v & 4 ? c : 0;
    return s.toSvg([x + K * y * Math.cos(ANG), z + K * y * Math.sin(ANG)]);
  };
  const keyAct = (f: () => void) => (e: KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      f();
    }
  };
  const showEdge = (i: number) => showHidden || !edgeHidden(i);
  const showVert = (v: number) => showHidden || v !== HIDDEN_V;

  return (
    <g>
      {/* 보이는 면 */}
      {VIS_FACES.map((f, i) => (
        <polygon key={i} points={f.map((v) => P(v).join(",")).join(" ")} className="fill-strand-geometry-soft" opacity={0.75} />
      ))}
      {/* 모서리 그림 */}
      {EDGES.map(([u, v, d], i) => {
        if (!showEdge(i)) return null;
        const [x1, y1] = P(u);
        const [x2, y2] = P(v);
        const on = edges.includes(i);
        const hid = edgeHidden(i);
        return (
          <line
            key={i}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            className={on ? tone(DIR_TONE[d]).stroke : "stroke-ink"}
            strokeWidth={on ? 5 : 2}
            strokeDasharray={hid ? "7 6" : undefined}
            strokeLinecap="round"
          />
        );
      })}
      {/* 고른 모서리 번호(방향 안에서 몇 번째) */}
      {edges.filter(showEdge).map((i) => {
        const [u, v, d] = EDGES[i];
        const [x1, y1] = P(u);
        const [x2, y2] = P(v);
        return (
          <g key={`n${i}`} aria-hidden="true">
            <circle cx={(x1 + x2) / 2} cy={(y1 + y2) / 2} r={9} className={tone(DIR_TONE[d]).fill} />
            <text x={(x1 + x2) / 2} y={(y1 + y2) / 2 + 4} textAnchor="middle" className="fill-surface text-[11px] font-semibold">
              {edgeOrd(i)}
            </text>
          </g>
        );
      })}
      {/* 꼭짓점 */}
      {Array.from({ length: 8 }, (_, v) => {
        if (!showVert(v)) return null;
        const [x, y] = P(v);
        const on = verts.includes(v);
        const hid = v === HIDDEN_V;
        return (
          <circle
            key={`v${v}`}
            cx={x}
            cy={y}
            r={on ? 7 : mode === "vertices" ? 5 : 3}
            className={on ? "fill-strand-geometry stroke-surface" : hid ? "fill-surface stroke-ink" : "fill-ink"}
            strokeWidth={on ? 2 : 1.5}
          />
        );
      })}
      {/* 누르는 곳 */}
      {mode === "edges"
        ? EDGES.map(([u, v, d], i) => {
            if (!showEdge(i)) return null;
            const [x1, y1] = P(u);
            const [x2, y2] = P(v);
            const id = `e${i}`;
            const hid = edgeHidden(i);
            return (
              <g key={id}>
                {focus === id && <line x1={x1} y1={y1} x2={x2} y2={y2} className="stroke-brand" strokeOpacity={0.35} strokeWidth={14} strokeLinecap="round" />}
                <polygon
                  points={hitQuad(x1, y1, x2, y2, 11)}
                  fill="transparent"
                  role="button"
                  tabIndex={0}
                  aria-pressed={edges.includes(i)}
                  aria-label={`${DIRS[d]} 방향 모서리 ${edgeOrd(i)}${hid ? ", 보이지 않는 모서리" : ""}`}
                  className="cursor-pointer outline-none"
                  style={{ outline: "none" }}
                  onClick={() => pickEdge(i)}
                  onKeyDown={keyAct(() => pickEdge(i))}
                  onFocus={() => setFocus(id)}
                  onBlur={() => setFocus((f) => (f === id ? null : f))}
                />
              </g>
            );
          })
        : Array.from({ length: 8 }, (_, v) => {
            if (!showVert(v)) return null;
            const [x, y] = P(v);
            const id = `v${v}`;
            return (
              <g key={id}>
                {focus === id && <circle cx={x} cy={y} r={13} className="fill-brand" fillOpacity={0.25} />}
                <circle
                  cx={x}
                  cy={y}
                  r={20}
                  fill="transparent"
                  role="button"
                  tabIndex={0}
                  aria-pressed={verts.includes(v)}
                  aria-label={`꼭짓점 ${v + 1}${v === HIDDEN_V ? ", 보이지 않는 꼭짓점" : ""}`}
                  className="cursor-pointer outline-none"
                  style={{ outline: "none" }}
                  onClick={() => pickVert(v)}
                  onKeyDown={keyAct(() => pickVert(v))}
                  onFocus={() => setFocus(id)}
                  onBlur={() => setFocus((f) => (f === id ? null : f))}
                />
              </g>
            );
          })}
    </g>
  );
}
