"use client";
import { useRef, useState, type KeyboardEvent } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  KitButton,
  Readout,
  Slider,
  Stage,
  Toggle,
  WidgetFrame,
  isLocked,
  tone as toneOf,
  useReportState,
  useStage,
  useStageDrag,
  withDefaults,
  type Tone,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "직육면체 속 위치 관계",
  description: "직육면체를 돌려 보며 모서리끼리, 모서리와 면, 면끼리의 위치 관계(만난다·평행·꼬인 위치)를 찾아요.",
  strand: "geometry",
  lab: true,
};

/**
 * params
 * - mode: "edges"(모서리와 모서리, 기본) | "face"(면을 골라 모서리·면과의 관계)
 * - ref: 처음 기준. edges면 모서리 이름("AB"), face면 면 이름("ABCD"), "none"이면 기준 없이 시작. 기본 edges "AB", face 없음
 * - reveal: 처음부터 모든 모서리를 관계별 색으로 칠할지(아이가 토글로 바꿀 수 있다). 기본 false
 * - tell: 고른 모서리의 관계를 글로 알려 줄지. 기본 true (퍼즐에서 false로 두면 스스로 판단)
 * - yaw: 처음 돌아간 각(도). 기본 32
 * - lock: true | ["ref", "reveal"] — ref가 잠기면 기준을 바꿀 수 없다
 *
 * onState: { mode, ref, marked: string[], last: string|null, lastRelation, yaw, skewOfRef: string[] }
 *   edges 모드에서 기준이 정해진 뒤 누르는 모서리는 marked에 넣었다 뺐다 한다.
 *   lastRelation: "meet" | "parallel" | "skew" | "in" | null
 */
type Params = {
  mode?: "edges" | "face";
  ref?: string;
  reveal?: boolean;
  tell?: boolean;
  yaw?: number;
  lock?: boolean | string[];
};

type V3 = [number, number, number];
type Relation = "meet" | "parallel" | "skew" | "in";
export type CuboidRelationsState = {
  mode: "edges" | "face";
  ref: string | null;
  marked: string[];
  last: string | null;
  lastRelation: Relation | null;
  yaw: number;
  skewOfRef: string[];
};

const W = 3.2, D = 1.8, Hh = 2;
const VERT: Record<string, V3> = {
  A: [-W / 2, -D / 2, Hh / 2],
  B: [W / 2, -D / 2, Hh / 2],
  C: [W / 2, D / 2, Hh / 2],
  D: [-W / 2, D / 2, Hh / 2],
  E: [-W / 2, -D / 2, -Hh / 2],
  F: [W / 2, -D / 2, -Hh / 2],
  G: [W / 2, D / 2, -Hh / 2],
  H: [-W / 2, D / 2, -Hh / 2],
};
export const EDGES = ["AB", "BC", "CD", "DA", "EF", "FG", "GH", "HE", "AE", "BF", "CG", "DH"];
export const FACES = ["ABCD", "EFGH", "ABFE", "BFGC", "CGHD", "AEHD"];

const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const isZero = (a: V3) => Math.abs(a[0]) + Math.abs(a[1]) + Math.abs(a[2]) < 1e-9;
const dirOf = (e: string) => sub(VERT[e[1]], VERT[e[0]]);
const center: V3 = [0, 0, 0];
/** 면의 바깥쪽 법선 */
function normalOf(f: string): V3 {
  const [a, b, c] = [VERT[f[0]], VERT[f[1]], VERT[f[2]]];
  let n = cross(sub(b, a), sub(c, a));
  const mid: V3 = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2];
  if (dot(n, sub(mid, center)) < 0) n = [-n[0], -n[1], -n[2]];
  return n;
}

/** 두 모서리의 위치 관계 */
export function edgeRelation(e1: string, e2: string): Relation {
  if (e1 === e2) return "in";
  if ([...e1].some((v) => e2.includes(v))) return "meet";
  if (isZero(cross(dirOf(e1), dirOf(e2)))) return "parallel";
  return "skew";
}
/** 모서리와 면: in = 면에 포함, parallel, meet(직육면체에서는 수직으로 만남) */
export function edgeFaceRelation(e: string, f: string): Relation {
  if (f.includes(e[0]) && f.includes(e[1])) return "in";
  if (Math.abs(dot(dirOf(e), normalOf(f))) < 1e-9) return "parallel";
  return "meet";
}
/** 두 면: parallel 또는 meet(교선이 있음) */
export function faceRelation(f1: string, f2: string): Relation {
  if (f1 === f2) return "in";
  return isZero(cross(normalOf(f1), normalOf(f2))) ? "parallel" : "meet";
}
const skewOf = (e: string) => EDGES.filter((x) => edgeRelation(e, x) === "skew");

const REL_KO: Record<Relation, string> = { meet: "한 점에서 만나요", parallel: "평행해요", skew: "꼬인 위치에 있어요", in: "기준이에요" };
const REL_TONE: Record<Relation, Tone> = { meet: "geometry", parallel: "brand", skew: "algebra", in: "gold" };
const EF_KO: Record<Relation, string> = { in: "면에 포함돼요", parallel: "면과 평행해요", meet: "면과 한 점에서 만나요(수직)", skew: "" };
const EF_TONE: Record<Relation, Tone> = { in: "gold", parallel: "brand", meet: "geometry", skew: "algebra" };

const isEdge = (s: unknown): s is string => typeof s === "string" && EDGES.includes(s);
const isFace = (s: unknown): s is string => typeof s === "string" && FACES.includes(s);
/** "AB"와 "BA"를 같게 */
const normEdge = (s: unknown) => (typeof s === "string" ? EDGES.find((e) => e === s || e === [...s].reverse().join("")) : undefined);

export default function CuboidRelations({ params, onState }: WidgetProps<Params, CuboidRelationsState>) {
  const p = withDefaults(params, {
    mode: "edges" as string,
    ref: undefined as string | undefined,
    reveal: false,
    tell: true,
    yaw: 32,
    lock: false as boolean | string[],
  });
  const mode = p.mode === "face" ? "face" : "edges";
  const initRef = p.ref === "none" ? null : mode === "edges" ? (normEdge(p.ref) ?? "AB") : isFace(p.ref) ? p.ref : null;
  const [ref, setRef] = useState<string | null>(initRef);
  const [marked, setMarked] = useState<string[]>([]);
  const [last, setLast] = useState<string | null>(null);
  const [reveal, setReveal] = useState(p.reveal);
  const [yaw, setYaw] = useState(p.yaw);
  const [pitch, setPitch] = useState(24);
  const lockRef = isLocked(p.lock, "ref");

  const lastRelation: Relation | null =
    !ref || !last ? null : mode === "edges" ? edgeRelation(ref, last) : isEdge(last) ? edgeFaceRelation(last, ref) : faceRelation(ref, last);
  useReportState(onState, { mode, ref, marked, last, lastRelation, yaw, skewOfRef: mode === "edges" && ref ? skewOf(ref) : [] });

  const pickEdge = (e: string) => {
    if (mode === "edges") {
      if (!ref || (!lockRef && e === ref)) {
        if (lockRef) return;
        setRef(e === ref ? null : e);
        setMarked([]);
        setLast(null);
        return;
      }
      setLast(e);
      setMarked((m) => (m.includes(e) ? m.filter((x) => x !== e) : [...m, e]));
    } else {
      if (ref) setLast(e);
    }
  };
  const pickFace = (f: string) => {
    if (mode !== "face") return;
    if (!ref) {
      setRef(f);
      setLast(null);
    } else if (f === ref) {
      if (!lockRef) {
        setRef(null);
        setLast(null);
      }
    } else setLast(f);
  };

  /* 색칠: edges 모드 */
  const edgeTone = (e: string): Tone | null => {
    if (!ref) return null;
    if (mode === "edges") {
      if (e === ref) return "gold";
      const r = edgeRelation(ref, e);
      if (reveal) return REL_TONE[r];
      if (marked.includes(e)) return p.tell ? REL_TONE[r] : "data";
      return null;
    }
    const r = edgeFaceRelation(e, ref);
    if (reveal || e === last) return EF_TONE[r];
    return null;
  };
  const faceTone = (f: string): Tone | null => {
    if (mode !== "face" || !ref) return null;
    if (f === ref) return "gold";
    if (reveal || f === last) return faceRelation(ref, f) === "parallel" ? "brand" : "geometry";
    return null;
  };

  let readout;
  if (mode === "edges") {
    readout = !ref ? (
      <Readout>기준이 될 모서리를 하나 눌러 고르세요</Readout>
    ) : (
      <>
        <Readout label="기준 모서리" tone="gold" emphasis>
          {ref}
        </Readout>
        {last && p.tell && lastRelation && (
          <Readout tone={REL_TONE[lastRelation]} emphasis>
            모서리 {last}는 {ref}와 {REL_KO[lastRelation]}
          </Readout>
        )}
        {last && !p.tell && <Readout tone="data">고른 모서리 {marked.length}개: {marked.join(", ") || "없음"}</Readout>}
        {reveal && (
          <Readout>
            만남 {EDGES.filter((e) => e !== ref && edgeRelation(ref, e) === "meet").length} · 평행 {EDGES.filter((e) => e !== ref && edgeRelation(ref, e) === "parallel").length} · 꼬인 위치 {skewOf(ref).length}
          </Readout>
        )}
      </>
    );
  } else {
    readout = !ref ? (
      <Readout>아래에서 기준이 될 면을 고르세요</Readout>
    ) : (
      <>
        <Readout label="기준 면" tone="gold" emphasis>
          면 {ref}
        </Readout>
        {last && lastRelation && isEdge(last) && (
          <Readout tone={EF_TONE[lastRelation]} emphasis>
            모서리 {last}는 {EF_KO[lastRelation]}
          </Readout>
        )}
        {last && lastRelation && !isEdge(last) && (
          <Readout tone={lastRelation === "parallel" ? "brand" : "geometry"} emphasis>
            면 {last}는 면 {ref}와 {lastRelation === "parallel" ? "평행해요" : "한 직선(교선)에서 만나요"}
          </Readout>
        )}
        {reveal && (
          <Readout>
            포함 {EDGES.filter((e) => edgeFaceRelation(e, ref) === "in").length} · 평행 {EDGES.filter((e) => edgeFaceRelation(e, ref) === "parallel").length} · 수직 {EDGES.filter((e) => edgeFaceRelation(e, ref) === "meet").length}
          </Readout>
        )}
      </>
    );
  }

  return (
    <WidgetFrame
      hint="빈 곳을 끌면 상자가 돌아가요. 모서리를 눌러 보세요"
      readout={readout}
      controls={
        <div className="flex w-full flex-col gap-3">
          <div className="flex flex-wrap items-end gap-x-6 gap-y-2">
            <Slider label="돌려 보기" value={yaw} onChange={setYaw} min={-180} max={180} step={2} unit="°" />
            {!isLocked(p.lock, "reveal") && (
              <Toggle label={mode === "edges" ? "모든 관계 색칠하기" : "모든 모서리·면 색칠하기"} checked={reveal} onChange={setReveal} />
            )}
          </div>
          {mode === "face" && (
            <div className="flex flex-wrap gap-2" role="group" aria-label="면 고르기">
              {FACES.map((f) => (
                <KitButton key={f} variant={f === ref ? "primary" : "secondary"} tone={f === ref ? "gold" : "brand"} onClick={() => pickFace(f)} aria-pressed={f === ref}>
                  면 {f}
                </KitButton>
              ))}
            </div>
          )}
          {!lockRef && ref && (
            <div>
              <KitButton variant="ghost" onClick={() => (setRef(null), setMarked([]), setLast(null))}>
                기준 다시 고르기
              </KitButton>
            </div>
          )}
        </div>
      }
    >
      <Stage xMin={-3} xMax={3} yMin={-2.15} yMax={2.15} maxHeight={360} label={`직육면체 ABCD-EFGH${ref ? `, 기준 ${ref}` : ""}`}>
        <CuboidDrawing
          yaw={yaw}
          pitch={pitch}
          onRotate={(dy, dp) => {
            setYaw((y) => ((((y + dy + 180) % 360) + 360) % 360) - 180);
            setPitch((q) => Math.max(-10, Math.min(60, q + dp)));
          }}
          edgeTone={edgeTone}
          faceTone={faceTone}
          refEdge={mode === "edges" ? ref : null}
          markedEdges={mode === "edges" ? marked : []}
          onEdge={pickEdge}
          onFace={mode === "face" ? pickFace : undefined}
        />
      </Stage>
    </WidgetFrame>
  );
}

function CuboidDrawing({
  yaw,
  pitch,
  onRotate,
  edgeTone,
  faceTone,
  refEdge,
  markedEdges,
  onEdge,
  onFace,
}: {
  yaw: number;
  pitch: number;
  onRotate: (dYaw: number, dPitch: number) => void;
  edgeTone: (e: string) => Tone | null;
  faceTone: (f: string) => Tone | null;
  refEdge: string | null;
  markedEdges: string[];
  onEdge: (e: string) => void;
  onFace?: (f: string) => void;
}) {
  const s = useStage();
  const ps = (yaw * Math.PI) / 180, ph = (pitch * Math.PI) / 180;
  const proj = (v: V3): Vec2 => {
    const x1 = v[0] * Math.cos(ps) + v[1] * Math.sin(ps);
    const y1 = -v[0] * Math.sin(ps) + v[1] * Math.cos(ps);
    return s.toSvg([x1, v[2] * Math.cos(ph) + y1 * Math.sin(ph)]);
  };
  const depthGrad: V3 = [-Math.sin(ps) * Math.cos(ph), Math.cos(ps) * Math.cos(ph), -Math.sin(ph)];
  const front = (f: string) => dot(normalOf(f), depthGrad) < 0;
  const P: Record<string, Vec2> = Object.fromEntries(Object.entries(VERT).map(([k, v]) => [k, proj(v)]));
  const c0 = proj(center);

  const acc = useRef({ yaw: 0, pitch: 0 });
  const drag = useStageDrag<SVGRectElement>({
    onStart: () => {
      acc.current = { yaw: 0, pitch: 0 };
    },
    onMove: ({ raw }) => {
      const a = acc.current;
      const dy = raw.dx * 0.6 - a.yaw;
      const dp = raw.dy * 0.4 - a.pitch;
      acc.current = { yaw: raw.dx * 0.6, pitch: raw.dy * 0.4 };
      onRotate(-dy, dp);
    },
  });

  const key = (e: KeyboardEvent, fn: () => void) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      fn();
    }
  };
  const visibleEdge = (e: string) => FACES.some((f) => f.includes(e[0]) && f.includes(e[1]) && isFaceEdge(f, e) && front(f));

  return (
    <g>
      <rect x={0} y={0} width={s.width} height={s.height} fill="transparent" className="mw-draggable" {...drag.bind} />
      {/* 면(앞면만 누를 수 있다) */}
      {FACES.map((f) => {
        const t = faceTone(f);
        const isFront = front(f);
        if (!t && !(onFace && isFront)) return null;
        const pts = [...f].map((v) => P[v].join(",")).join(" ");
        return (
          <polygon
            key={f}
            points={pts}
            className={t ? toneOf(t).fill : "fill-ink-faint"}
            opacity={t ? (isFront ? 0.28 : 0.16) : 0.04}
            onClick={onFace && isFront ? () => onFace(f) : undefined}
            style={{ cursor: onFace && isFront ? "pointer" : undefined }}
            pointerEvents={onFace && isFront ? "auto" : "none"}
          />
        );
      })}
      {/* 모서리 */}
      {EDGES.map((e) => {
        const [a, b] = [P[e[0]], P[e[1]]];
        const t = edgeTone(e);
        const vis = visibleEdge(e);
        const tc = t ? toneOf(t) : null;
        const isRef = e === refEdge;
        const isMarked = markedEdges.includes(e);
        return (
          <g
            key={e}
            role="button"
            tabIndex={0}
            aria-label={`모서리 ${e}${isRef ? " (기준)" : isMarked ? " (고름)" : ""}`}
            aria-pressed={isRef || isMarked}
            onClick={() => onEdge(e)}
            onKeyDown={(ev) => key(ev, () => onEdge(e))}
            className="cursor-pointer outline-none [&:focus-visible>.ring]:opacity-100"
            style={{ touchAction: "manipulation", outline: "none" }}
          >
            <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="transparent" strokeWidth={24} strokeLinecap="round" />
            <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} className="ring stroke-brand opacity-0" strokeWidth={10} strokeLinecap="round" />
            <line
              x1={a[0]}
              y1={a[1]}
              x2={b[0]}
              y2={b[1]}
              className={tc ? tc.stroke : "stroke-ink"}
              strokeWidth={t ? (isRef ? 5 : 4) : 2}
              strokeDasharray={vis ? undefined : "6 5"}
              strokeLinecap="round"
              opacity={vis || t ? 1 : 0.55}
            />
          </g>
        );
      })}
      {/* 꼭짓점 이름 */}
      {Object.keys(VERT).map((k) => {
        const [x, y] = P[k];
        const dx = x - c0[0], dy = y - c0[1];
        const L = Math.hypot(dx, dy) || 1;
        return (
          <text
            key={k}
            x={x + (dx / L) * 15}
            y={y + (dy / L) * 15 + 5}
            textAnchor="middle"
            fontSize={15}
            fontWeight={600}
            className="fill-ink stroke-surface"
            strokeWidth={3.5}
            paintOrder="stroke"
            pointerEvents="none"
          >
            {k}
          </text>
        );
      })}
    </g>
  );
}

/** 면 f(꼭짓점 4개를 차례로)의 변인지 */
function isFaceEdge(f: string, e: string) {
  const i = f.indexOf(e[0]), j = f.indexOf(e[1]);
  if (i < 0 || j < 0) return false;
  const d = Math.abs(i - j);
  return d === 1 || d === 3;
}
