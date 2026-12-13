/**
 * 고3 벡터로 평면 쓰기 — 깃대(법선벡터)와 수직인 화살표의 끝점을 모으면 판(plane, 평면의 벡터방정식을 말로 쓰기 바로 앞).
 * 레슨과 같은 색: 깃대 n 보라(algebra), 판과 AQ 초록(geometry). 판 밖으로 나가는 AR은 분홍(data).
 * 1) A에 꽂힌 깃대와 수직인 화살표 AQ 하나(직각 표시).
 * 2) AQ를 A 둘레로 한 바퀴 — 어느 쪽이든 직각, 지나간 자리에 화살표가 남는다.
 * 3) 끝점을 다 모으면 판. n · AQ = 0.
 * 4) 깃대와 수직이 아닌 AR은 판에서 떠오른다(R에서 판까지 회색 선).
 * 5) 깃대를 기울이면 판도 함께 기운다 — 한 점과 깃대 방향이면 판이 하나.
 * 투영: 수학 좌표(z가 위)를 수평으로 돌리고 위에서 내려다본 평행 투영. 판·화살표·직각 표시는 모두 3차원에서 계산한다.
 * kit의 MathLabel에는 \vec, \overrightarrow가 없어서 벡터 이름 위의 화살표는 직접 그린다(VecLine).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, C, Dot, Fade, MathLabel, alpha, lerp, measureTex, pts, r2, seg, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { one: 0, spin: 3.5, plane: 7.5, off: 11, tilt: 14.5, end: 18.5 };

export const meta: AnimMeta = {
  title: "점 A에 꽂힌 깃대(법선벡터)와 수직인 화살표의 끝점을 모두 모으면 A를 지나는 판(평면)이 되고, 깃대를 기울이면 판도 따라 기울어요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    {
      at: T.one,
      caption: "점 A에 보라 깃대 $\\vec{n}$이 꽂혀 있어요. A에서 깃대와 직각인 초록 화살표 $\\overrightarrow{AQ}$를 그려요.",
    },
    {
      at: T.spin,
      caption: "$\\overrightarrow{AQ}$를 A 둘레로 한 바퀴 돌려요. 어느 쪽을 향해도 깃대와 직각이에요.",
    },
    {
      at: T.plane,
      caption: "이런 끝점 Q를 모두 모으면 A를 지나는 초록 판이 돼요. 판 위의 Q마다 $\\vec{n}\\cdot\\overrightarrow{AQ} = 0$이에요.",
    },
    {
      at: T.off,
      caption: "깃대와 직각이 아닌 분홍 화살표 $\\overrightarrow{AR}$은 비스듬히 떠올라요. R은 판에서 회색 선만큼 떠 있어요.",
    },
    {
      at: T.tilt,
      caption: "깃대를 기울이면 판도 함께 기울어요. 한 점 A와 깃대 방향만 알면 판이 하나로 정해져요.",
    },
  ],
  still: T.end,
};

/* ───── 투영 ───── */

type V3 = readonly [number, number, number];
const DEG = Math.PI / 180;
const YAW = 35 * DEG;
const PITCH = 28 * DEG;
const S = 64; // 수학 1 = 64
const CX = 210;
const CY = 176;
const cyw = Math.cos(YAW);
const syw = Math.sin(YAW);
const cpt = Math.cos(PITCH);
const spt = Math.sin(PITCH);
const P = (v: V3): Pt => {
  const x1 = v[1] * cyw + v[0] * syw;
  const z1 = -v[1] * syw + v[0] * cyw;
  const up = v[2] * cpt - z1 * spt;
  return [r2(CX + S * x1), r2(CY - S * up)];
};

const add = (...vs: V3[]): V3 => [vs.reduce((s, v) => s + v[0], 0), vs.reduce((s, v) => s + v[1], 0), vs.reduce((s, v) => s + v[2], 0)];
const mul = (k: number, v: V3): V3 => [k * v[0], k * v[1], k * v[2]];

/** 기울이는 축: 화면 안쪽으로 뻗은 수평 방향(화면에서는 세로로만 보인다) */
const K: V3 = [Math.cos(YAW), -Math.sin(YAW), 0];

/** v를 축 K 둘레로 θ만큼 돌린다(로드리게스) */
function rot(v: V3, th: number): V3 {
  const c = Math.cos(th);
  const s = Math.sin(th);
  const kv = K[0] * v[0] + K[1] * v[1] + K[2] * v[2];
  const kx: V3 = [K[1] * v[2] - K[2] * v[1], K[2] * v[0] - K[0] * v[2], K[0] * v[1] - K[1] * v[0]];
  return add(mul(c, v), mul(s, kx), mul(kv * (1 - c), K));
}

/** 깃대를 화면 오른쪽으로 φ만큼 기울인 틀: n(깃대 방향, 단위), e1·e2(판 위의 두 방향). 판과 깃대가 한 몸으로 돈다 */
function frame(phi: number) {
  const n = rot([0, 0, 1], -phi);
  const e1 = rot([1, 0, 0], -phi);
  const e2 = rot([0, 1, 0], -phi);
  return { n, e1, e2 };
}

const A3: V3 = [0, 0, 0];
const POLE = 2.1; // 깃대 길이
const ARM = 1.45; // AQ 길이
const HALF = 2.15; // 판의 반너비
const GHOSTS = [45, 90, 135, 180, 225, 270, 315].map((d) => d * DEG);
const OFF_DIR = -90 * DEG; // AR이 판 위로 기울기 전의 방향(왼쪽 앞)
const OFF_UP = 42 * DEG;
const OFF_LEN = 1.7;

/* ───── 벡터 이름 ───── */

const TALL = /[A-Zbdfhklt]/;

/** 수식 조각을 한 줄로 잇고, vec인 조각에만 위에 작은 화살표를 얹는다 */
function VecLine({
  parts,
  x,
  y,
  size = 22,
  color = C.ink,
  anchor = "middle",
  opacity,
}: {
  parts: { tex: string; vec?: boolean; color?: string }[];
  x: number;
  y: number;
  size?: number;
  color?: string;
  anchor?: "start" | "middle" | "end";
  opacity?: number;
}) {
  if (opacity !== undefined && opacity <= 0.001) return null;
  const gap = size * 0.04;
  const widths = parts.map((p) => measureTex(p.tex, size).width);
  const total = widths.reduce((s, w) => s + w, 0) + gap * 2 * (parts.length - 1);
  const start = anchor === "middle" ? x - total / 2 : anchor === "end" ? x - total : x;
  return (
    <g opacity={opacity}>
      {parts.map((p, i) => {
        const left = start + widths.slice(0, i).reduce((s, w) => s + w, 0) + gap * 2 * i;
        const c = p.color ?? color;
        const top = y + 0.25 * size - (TALL.test(p.tex) ? 0.7 : 0.45) * size;
        return (
          <g key={i}>
            <MathLabel tex={p.tex} x={left} y={y} size={size} anchor="start" color={c} halo />
            {p.vec && (
              <Arrow from={[left + size * 0.1 - 1, top - 4]} to={[left + widths[i] + size * 0.1 + 3, top - 4]} color={c} width={1.6} headSize={6} halo />
            )}
          </g>
        );
      })}
    </g>
  );
}

/* ───── 3차원 직각 표시 ───── */

function Mark3({ at, u, v, k = 0.3, color, opacity }: { at: V3; u: V3; v: V3; k?: number; color: string; opacity?: number }) {
  const a = add(at, mul(k, u));
  const b = add(a, mul(k, v));
  const c = add(at, mul(k, v));
  return (
    <g opacity={opacity}>
      <polygon points={pts([P(at), P(a), P(b), P(c)])} style={{ fill: alpha(color, 0.18), stroke: "none" }} />
      <polyline points={pts([P(a), P(b), P(c)])} fill="none" strokeLinejoin="round" style={{ stroke: color, strokeWidth: 2.2 }} />
    </g>
  );
}

export default function H3FlagpolePlane({ t }: AnimProps) {
  // 1장
  const armGrow = seg(t, 0.6, 1.6);
  const qName = seg(t, 1.6, 2.0);
  const mark = seg(t, 1.8, 2.2);
  // 2장: 한 바퀴
  const spin = seg(t, 3.8, 6.6);
  const alpha0 = spin * 2 * Math.PI;
  // 3장
  const grow = seg(t, 7.8, 9.0);
  const eq = seg(t, 9.3, 9.9);
  // 4장
  const offGrow = seg(t, 11.3, 12.2);
  const rName = seg(t, 12.1, 12.5);
  const drop = seg(t, 12.6, 13.2);
  // 5장
  const offFade = 1 - seg(t, 14.6, 14.9);
  const phi = lerp(0, 26 * DEG, seg(t, 15.0, 16.8));

  const { n, e1, e2 } = frame(phi);
  const dir = (a: number): V3 => add(mul(Math.cos(a), e1), mul(Math.sin(a), e2));
  const inPlane = (u: number, v: number): V3 => add(A3, mul(u, e1), mul(v, e2));

  const pA = P(A3);
  const nTip = add(A3, mul(POLE, n));
  const armDir = dir(alpha0);
  const qTip = add(A3, mul(ARM, armDir));

  // 판(가운데에서 자라난다)
  const h = HALF * grow;
  const corners = [inPlane(-h, -h), inPlane(h, -h), inPlane(h, h), inPlane(-h, h)].map(P);
  const g = grow; // 모눈(±1)도 판과 함께 자란다
  const gridLines = [-g, g].flatMap((k) => [
    [inPlane(k, -h), inPlane(k, h)],
    [inPlane(-h, k), inPlane(h, k)],
  ]);

  // AR
  const offDir = add(mul(Math.cos(OFF_UP), dir(OFF_DIR)), mul(Math.sin(OFF_UP), n));
  const rTip = add(A3, mul(OFF_LEN, offDir));
  const foot = add(A3, mul(OFF_LEN * Math.cos(OFF_UP), dir(OFF_DIR)));

  // 이름표 자리
  const pN = P(nTip);
  const pQ = P(add(A3, mul(ARM + 0.32, armDir)));
  const pR = P(rTip);
  const aLabel = P(inPlane(0.78 * Math.cos(-22.5 * DEG), 0.78 * Math.sin(-22.5 * DEG)));

  return (
    <g>
      {/* 판 */}
      {grow > 0.001 && (
        <g>
          <polygon points={pts(corners)} strokeLinejoin="round" style={{ fill: alpha(C.geometry, 0.16), stroke: C.geometry, strokeWidth: 1.8 }} />
          {gridLines.map(([a, b], i) => (
            <line key={i} x1={P(a)[0]} y1={P(a)[1]} x2={P(b)[0]} y2={P(b)[1]} style={{ stroke: alpha(C.geometry, 0.35), strokeWidth: 1 }} />
          ))}
        </g>
      )}

      {/* 지나간 자리의 화살표 */}
      {GHOSTS.map((g) => (
        <Fade key={g} show={alpha0 >= g ? 1 : 0}>
          <Arrow from={pA} to={P(add(A3, mul(ARM, dir(g))))} color={alpha(C.geometry, 0.5)} width={2} headSize={8} />
        </Fade>
      ))}

      {/* AQ */}
      <Arrow from={pA} to={P(qTip)} color={C.geometry} width={3} progress={armGrow} />
      <Mark3 at={A3} u={n} v={armDir} color={C.algebra} opacity={mark} />

      {/* 깃대 */}
      <Arrow from={pA} to={pN} color={C.algebra} width={3.5} />
      <Dot at={pA} r={5} color={C.ink} />

      {/* AR과 R에서 판까지 */}
      <g opacity={offFade}>
        {drop > 0 && (
          <line x1={pR[0]} y1={pR[1]} x2={lerp(pR[0], P(foot)[0], drop)} y2={lerp(pR[1], P(foot)[1], drop)} style={{ stroke: C.inkFaint, strokeWidth: 2 }} />
        )}
        <Fade show={drop}>
          <Dot at={P(foot)} r={3.5} color={C.inkFaint} />
        </Fade>
        <Arrow from={pA} to={pR} color={C.data} width={3} progress={offGrow} />
        <Fade show={rName}>
          <MathLabel tex="R" x={pR[0] - 12} y={pR[1] - 6} size={20} anchor="end" color={C.data} halo />
        </Fade>
      </g>

      {/* 이름표 */}
      <MathLabel tex="A" x={aLabel[0]} y={aLabel[1] + 4} size={20} color={C.ink} halo />
      <VecLine parts={[{ tex: "n", vec: true }]} x={pN[0] + 20} y={pN[1] + 6} color={C.algebra} />
      <Fade show={qName}>
        <MathLabel tex="Q" x={pQ[0]} y={pQ[1]} size={20} color={C.geometry} halo />
      </Fade>

      {/* n · AQ = 0 */}
      <g opacity={eq}>
        <rect x={330} y={22} width={138} height={52} rx={10} style={{ fill: alpha(C.surface, 0.92), stroke: C.line, strokeWidth: 1.5 }} />
        <VecLine
          parts={[{ tex: "n", vec: true, color: C.algebra }, { tex: "\\;\\cdot\\;" }, { tex: "AQ", vec: true, color: C.geometry }, { tex: "\\;= 0" }]}
          x={399}
          y={52}
        />
      </g>
    </g>
  );
}
