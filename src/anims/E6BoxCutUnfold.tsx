/**
 * 초6 기초 다지기 직육면체와 전개도 — 전개도는 상자의 모서리를 잘라 펼친 그림이다(net-edges).
 * 도입의 택배 상자: 가로 4, 세로 3, 높이 2(도입 위젯과 같은 크기). 모서리 12개 가운데 빨간 7개를 자르고 초록 5개는 남긴다.
 * 남긴 5개(아랫면 둘레 4개, 뒷면과 윗면 사이 1개)에서 접힌 채로 펼치면 위젯의 십자 모양 전개도가 된다.
 * 자른 모서리 하나는 전개도에서 변 두 개로 나뉜다 — 같은 번호 7쌍. 자르지 않은 5개는 접는 선(점선)이다. 7 + 5 = 12.
 * 그림은 3차원 좌표를 직접 평행 투영한다. 카메라는 비스듬한 겨냥도 쪽에서 바로 위로 옮겨 가고, 길이는 실제 비율이다.
 * 면은 먼 것부터 칠한다(아랫면은 늘 맨 먼저). 닫힌 상자에서 보이지 않는 모서리 3개는 점선으로 겹쳐 그린다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Fade, Label, lerp, mix, pulse, r2, seg, stagger } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, cut: 2.6, unfold: 6.6, pairs: 10.6, sum: 15.0, end: 19 };

export const meta: AnimMeta = {
  title: "택배 상자의 모서리 7개를 잘라 펼치면 전개도가 되고, 자른 모서리는 같은 번호의 변 7쌍이 돼요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "택배 상자예요. 모서리가 12개, 이대로는 납작하게 펼칠 수 없어요." },
    { at: T.cut, caption: "빨간 모서리 7개를 잘라요. 초록 모서리 5개는 자르지 않고 남겨요." },
    { at: T.unfold, caption: "펼치면 한 장의 전개도가 돼요. 자르지 않은 5개는 접는 선(점선)이에요." },
    { at: T.pairs, caption: "자른 모서리 하나는 전개도에서 변 두 개로 나뉘어요. 같은 번호끼리 7쌍이에요." },
    { at: T.sum, caption: "짝은 원래 한 모서리라 길이가 같아요. 자른 7개와 접는 선 5개, 모두 12개예요." },
  ],
  still: T.end,
};

/* ───── 상자와 카메라 ───── */

type V3 = readonly [number, number, number];
const BA = 4; // 가로
const BB = 3; // 세로
const BC = 2; // 높이
const DEG = Math.PI / 180;
/** 카메라가 도는 중심: 아랫면 가운데 */
const PIV: V3 = [BA / 2, BB / 2, 0];

interface Cam {
  yaw: number;
  pitch: number;
  s: number;
  ox: number;
  oy: number;
}

/** 펼친 정도(0 닫힘 ~ 1 납작) — 카메라도 같이 바로 위로 옮겨 간다 */
const unfoldAt = (t: number) => seg(t, 6.8, 9.8);

function cameraAt(t: number): Cam {
  const move = unfoldAt(t);
  const yaw0 = lerp(40, 28, seg(t, 0.3, 2.2)) * DEG;
  return { yaw: lerp(yaw0, 0, move), pitch: lerp(30 * DEG, 90 * DEG, move), s: lerp(32, 24, move), ox: 160, oy: lerp(210, 186, move) };
}

function project(p: V3, cam: Cam): [number, number] {
  const x = p[0] - PIV[0];
  const y = p[1] - PIV[1];
  const ca = Math.cos(cam.yaw);
  const sa = Math.sin(cam.yaw);
  const X = x * ca + y * sa;
  const up = (-x * sa + y * ca) * Math.sin(cam.pitch) + p[2] * Math.cos(cam.pitch);
  return [cam.ox + X * cam.s, cam.oy - up * cam.s];
}

/** 카메라에 가까울수록 크다 */
function depthOf(p: V3, cam: Cam) {
  const x = p[0] - PIV[0];
  const y = p[1] - PIV[1];
  const cp = Math.cos(cam.pitch);
  return x * Math.sin(cam.yaw) * cp - y * Math.cos(cam.yaw) * cp + p[2] * Math.sin(cam.pitch);
}

/** 모서리 이름: 자르는 모서리는 번호 1~7, 남기는(접는) 모서리는 글자 */
type Edge = { cut: number } | { fold: string };
const cut = (n: number): Edge => ({ cut: n });
const fold = (id: string): Edge => ({ fold: id });

interface Face {
  id: string;
  pts: V3[];
  /** edges[i]는 pts[i] → pts[i+1] */
  edges: Edge[];
  /** 서 있을 때의 칠(앞뒤·좌우를 조금 다르게) */
  side: string;
}

const FLAT = mix(C.goldSoft, C.surface, 0.25);
const SIDE_FB = mix(C.goldSoft, C.gold, 0.3);
const SIDE_LR = mix(C.goldSoft, C.gold, 0.5);

/** 펼친 각 th(옆면 넷), ps(윗면이 뒷면에서 더 펼쳐진 각)일 때 면 여섯 */
function facesAt(th: number, ps: number): Face[] {
  const s = Math.sin(th);
  const c = Math.cos(th);
  const front = (x: number, z: number): V3 => [x, -z * s, z * c];
  const back = (x: number, z: number): V3 => [x, BB + z * s, z * c];
  const left = (y: number, z: number): V3 => [-z * s, y, z * c];
  const right = (y: number, z: number): V3 => [BA + z * s, y, z * c];
  const cs = Math.cos(th + ps);
  const sn = Math.sin(th + ps);
  // 윗면: 뒷면의 위 모서리에서 r만큼(닫혔을 때는 앞쪽으로, 다 펼치면 뒤쪽으로)
  const top = (x: number, r: number): V3 => [x, BB + BC * s - r * cs, BC * c + r * sn];
  return [
    { id: "bottom", pts: [[0, 0, 0], [BA, 0, 0], [BA, BB, 0], [0, BB, 0]], edges: [fold("BF"), fold("BR"), fold("BK"), fold("BL")], side: FLAT },
    { id: "front", pts: [front(0, 0), front(BA, 0), front(BA, BC), front(0, BC)], edges: [fold("BF"), cut(2), cut(5), cut(1)], side: SIDE_FB },
    { id: "back", pts: [back(0, 0), back(BA, 0), back(BA, BC), back(0, BC)], edges: [fold("BK"), cut(4), fold("KT"), cut(3)], side: SIDE_FB },
    { id: "left", pts: [left(0, 0), left(BB, 0), left(BB, BC), left(0, BC)], edges: [fold("BL"), cut(3), cut(6), cut(1)], side: SIDE_LR },
    { id: "right", pts: [right(0, 0), right(BB, 0), right(BB, BC), right(0, BC)], edges: [fold("BR"), cut(4), cut(7), cut(2)], side: SIDE_LR },
    { id: "top", pts: [top(0, 0), top(BA, 0), top(BA, BB), top(0, BB)], edges: [fold("KT"), cut(7), cut(5), cut(6)], side: FLAT },
  ];
}

/** 닫힌 상자에서 보이지 않는 모서리(뒤쪽 아래 꼭짓점에 붙은 셋) */
const HIDDEN: { e: Edge; a: V3; b: V3 }[] = [
  { e: fold("BK"), a: [0, BB, 0], b: [BA, BB, 0] },
  { e: fold("BL"), a: [0, 0, 0], b: [0, BB, 0] },
  { e: cut(3), a: [0, BB, 0], b: [0, BB, BC] },
];

/* ───── 모서리 색 ───── */

const CUT_ORDER = [1, 2, 3, 4, 5, 6, 7];
const FOLD_ORDER = ["BF", "BR", "BK", "BL", "KT"];
/** 자르는 정도(빨간 선이 그어진 정도) */
const cutP = (t: number, n: number) => stagger(t, 2.8, 0.33, 0.3, CUT_ORDER.indexOf(n));
/** 남기는 모서리가 초록이 되는 정도 */
const foldP = (t: number, id: string) => stagger(t, 5.3, 0.18, 0.25, FOLD_ORDER.indexOf(id));

/** 모서리 하나(a→b): 처음엔 검은 선, 자르면 빨간 실선, 남기면 초록(펼치면 점선) */
function EdgeLine({ e, a, b, t, dashed }: { e: Edge; a: [number, number]; b: [number, number]; t: number; dashed?: boolean }) {
  const ink = <line x1={r2(a[0])} y1={r2(a[1])} x2={r2(b[0])} y2={r2(b[1])} strokeLinecap="round" strokeDasharray={dashed ? "5 4" : undefined} style={{ stroke: C.ink, strokeWidth: 2 }} />;
  if ("cut" in e) {
    const p = cutP(t, e.cut);
    if (p <= 0.001) return ink;
    const end: [number, number] = [lerp(a[0], b[0], p), lerp(a[1], b[1], p)];
    return (
      <g>
        {p < 0.999 && ink}
        <line x1={r2(a[0])} y1={r2(a[1])} x2={r2(end[0])} y2={r2(end[1])} strokeLinecap="round" strokeDasharray={dashed ? "5 4" : undefined} style={{ stroke: C.bad, strokeWidth: 3 }} />
      </g>
    );
  }
  const p = foldP(t, e.fold);
  const flat = unfoldAt(t) > 0.6;
  return (
    <line
      x1={r2(a[0])}
      y1={r2(a[1])}
      x2={r2(b[0])}
      y2={r2(b[1])}
      strokeLinecap={dashed || flat ? "butt" : "round"}
      strokeDasharray={dashed || flat ? "5 4" : undefined}
      style={{ stroke: p > 0.001 ? mix(C.ink, C.geometry, p) : C.ink, strokeWidth: p > 0.5 ? 2.5 : 2 }}
    />
  );
}

/* ───── 전개도의 짝 번호 ───── */

/** 전개도(바닥) 좌표에서 자른 모서리의 두 변: 가운데 m, 바깥쪽 o, 길이 len */
const COPIES: { pair: number; m: [number, number]; o: [number, number]; len: number }[] = [
  { pair: 1, m: [0, -1], o: [-1, 0], len: BC },
  { pair: 1, m: [-1, 0], o: [0, -1], len: BC },
  { pair: 2, m: [BA, -1], o: [1, 0], len: BC },
  { pair: 2, m: [BA + 1, 0], o: [0, -1], len: BC },
  { pair: 3, m: [0, BB + 1], o: [-1, 0], len: BC },
  { pair: 3, m: [-1, BB], o: [0, 1], len: BC },
  { pair: 4, m: [BA, BB + 1], o: [1, 0], len: BC },
  { pair: 4, m: [BA + 1, BB], o: [0, 1], len: BC },
  { pair: 5, m: [BA / 2, -BC], o: [0, -1], len: BA },
  { pair: 5, m: [BA / 2, BB + BC + BB], o: [0, 1], len: BA },
  { pair: 6, m: [-BC, BB / 2], o: [-1, 0], len: BB },
  { pair: 6, m: [0, BB + BC + BB / 2], o: [-1, 0], len: BB },
  { pair: 7, m: [BA + BC, BB / 2], o: [1, 0], len: BB },
  { pair: 7, m: [BA, BB + BC + BB / 2], o: [1, 0], len: BB },
];
const pairP = (t: number, pair: number) => stagger(t, 10.8, 0.5, 0.35, pair - 1);

/* ───── 오른쪽 셈 ───── */

const PX = 280;
const PX_END = 470;
const ROW = [104, 144, 208];

export default function E6BoxCutUnfold({ t }: AnimProps) {
  const cam = cameraAt(t);
  const u = unfoldAt(t);
  const th = (Math.PI / 2) * u;
  const faces = facesAt(th, th);
  const order = faces
    .map((f, i) => ({ f, i, d: f.id === "bottom" ? -Infinity : f.pts.reduce((s, p) => s + depthOf(p, cam), 0) / 4 }))
    .sort((a, b) => a.d - b.d);
  const hidden = 1 - seg(t, 6.8, 7.1);
  const cutsDone = CUT_ORDER.filter((n) => cutP(t, n) >= 0.999).length;
  const foldsDone = FOLD_ORDER.filter((id) => foldP(t, id) >= 0.999).length;

  return (
    <g>
      {/* 면: 먼 것부터 칠하고 그 면의 모서리를 그 위에 */}
      {order.map(({ f }) => {
        const sp = f.pts.map((p) => project(p, cam));
        const n = normalZ(f.pts);
        const fill = f.side === FLAT ? FLAT : mix(f.side, FLAT, n);
        return (
          <g key={f.id}>
            <polygon points={sp.map(([x, y]) => `${r2(x)},${r2(y)}`).join(" ")} strokeLinejoin="round" style={{ fill, stroke: fill, strokeWidth: 0.5 }} />
            {f.edges.map((e, i) => (
              <EdgeLine key={i} e={e} a={sp[i]} b={sp[(i + 1) % 4]} t={t} />
            ))}
          </g>
        );
      })}

      {/* 닫힌 상자의 보이지 않는 모서리(점선) */}
      <Fade show={hidden}>
        {HIDDEN.map((h, i) => (
          <EdgeLine key={i} e={h.e} a={project(h.a, cam)} b={project(h.b, cam)} t={t} dashed />
        ))}
      </Fade>

      {/* 같은 번호의 두 변 — 차례로 반짝이며 번호가 붙는다 */}
      {COPIES.map((k, i) => {
        const p = pairP(t, k.pair);
        if (p <= 0.001) return null;
        const flash = pulse(t, 10.8 + 0.5 * (k.pair - 1) + 0.1, 0.6);
        const dir: [number, number] = [-k.o[1], k.o[0]];
        const a = project([k.m[0] - (dir[0] * k.len) / 2, k.m[1] - (dir[1] * k.len) / 2, 0], cam);
        const b = project([k.m[0] + (dir[0] * k.len) / 2, k.m[1] + (dir[1] * k.len) / 2, 0], cam);
        const at = project([k.m[0] - k.o[0] * 0.5, k.m[1] - k.o[1] * 0.5, 0], cam);
        return (
          <g key={`c${i}`}>
            {flash > 0.001 && <line x1={r2(a[0])} y1={r2(a[1])} x2={r2(b[0])} y2={r2(b[1])} strokeLinecap="round" opacity={r2(flash)} style={{ stroke: C.gold, strokeWidth: 7 }} />}
            <Fade show={p}>
              <Label x={r2(at[0])} y={r2(at[1])} size={18} weight="bold" color={C.bad}>
                {k.pair}
              </Label>
            </Fade>
          </g>
        );
      })}

      {/* 오른쪽: 자른 모서리·접는 선·모두 */}
      <Fade show={seg(t, 2.7, 3.0)}>
        <line x1={PX} x2={PX + 20} y1={ROW[0]} y2={ROW[0]} strokeLinecap="round" style={{ stroke: C.bad, strokeWidth: 3 }} />
        <Label x={PX + 28} y={ROW[0]} anchor="start">
          자른 모서리
        </Label>
        <Label x={PX_END} y={ROW[0]} anchor="end" weight="bold" color={C.bad}>
          {`${cutsDone}개`}
        </Label>
      </Fade>
      <Fade show={seg(t, 5.2, 5.4)}>
        <line x1={PX} x2={PX + 20} y1={ROW[1]} y2={ROW[1]} strokeDasharray="5 4" style={{ stroke: C.geometry, strokeWidth: 2.5 }} />
        <Label x={PX + 28} y={ROW[1]} anchor="start">
          접는 선
        </Label>
        <Label x={PX_END} y={ROW[1]} anchor="end" weight="bold" color={C.geometry}>
          {`${foldsDone}개`}
        </Label>
      </Fade>
      <Fade show={seg(t, 15.2, 15.5)}>
        <line x1={PX} x2={PX_END} y1={(ROW[1] + ROW[2]) / 2 + 4} y2={(ROW[1] + ROW[2]) / 2 + 4} style={{ stroke: C.inkSoft, strokeWidth: 1.5 }} />
      </Fade>
      <Fade show={seg(t, 15.6, 16.0)}>
        <Label x={PX + 28} y={ROW[2]} anchor="start">
          모서리 모두
        </Label>
        <Label x={PX_END} y={ROW[2]} anchor="end" weight="bold">
          12개
        </Label>
      </Fade>
    </g>
  );
}

/** 면이 얼마나 누워 있나(0 서 있음 ~ 1 누움) */
function normalZ(p: V3[]) {
  const u = [p[1][0] - p[0][0], p[1][1] - p[0][1], p[1][2] - p[0][2]];
  const v = [p[3][0] - p[0][0], p[3][1] - p[0][1], p[3][2] - p[0][2]];
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const len = Math.hypot(n[0], n[1], n[2]) || 1;
  return Math.abs(n[2]) / len;
}
