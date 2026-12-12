/**
 * 중1 뿔의 부피 — 왜 뿔은 같은 밑면·같은 높이인 기둥의 1/3일까(pyramid-volume, 물 붓기 퍼즐 다음·공식 바로 앞).
 * 정육면체(한 모서리 a)의 앞·오른쪽 위 꼭짓점 P에서 보이는 세 면에 대각선을 그으면 세 조각으로 나뉜다.
 * 조각마다 P와 만나지 않는 면(왼쪽·뒤·바닥) 하나가 밑면인 사각뿔이다 — 꼭짓점 P는 밑면의 한 꼭짓점 바로 위에 있고 높이는 a.
 * 1) 대각선을 긋고 세 조각을 색칠한다.  2) 조각을 밑면 쪽으로 떼어 낸다.
 * 3) P를 지나는 정육면체의 대각선을 축으로 ±120° 돌리면 세 조각이 똑같은 자세가 된다(세 조각은 이 회전으로 서로 겹친다).
 *    나란히 세운다.  4) 밑면(주황) 한 변 a, 높이 a.  5) 다시 모으면 정육면체 → 뿔 하나 = 1/3 × a² × a.
 * 정사영(옆으로 30°, 위에서 28°). 조각마다 보이는 면만 칠하고(볼록한 입체), 조각은 먼 것부터 칠한다.
 * 정육면체로 붙어 있을 때 맞닿는 안쪽 면은 떨어진 만큼만 보인다.
 * 색: 조각 셋은 초록(geometry)·파랑(function)·보라(algebra), 밑면 테두리는 레슨의 밑면 색 주황(gold).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Dot, Line, MathLabel, alpha, mix, pathOf, r2, seg, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { cut: 0, apart: 3.5, align: 7, measure: 10.5, back: 14, end: 19.5 };

export const meta: AnimMeta = {
  title: "정육면체는 밑면과 높이가 같은 똑같은 사각뿔 세 개로 나뉘어서 뿔의 부피는 기둥의 1/3이에요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.cut, caption: "정육면체의 한 꼭짓점에서 보이는 세 면에 대각선을 그으면 세 조각으로 나뉘어요." },
    { at: T.apart, caption: "떼어 보면 세 조각 모두 사각뿔이에요. 밑면은 그 꼭짓점과 만나지 않는 면이에요." },
    { at: T.align, caption: "돌려서 나란히 세우면 세 뿔은 모양과 크기가 똑같아요." },
    { at: T.measure, caption: "세 뿔 모두 밑면은 한 변이 $a$인 정사각형, 높이는 $a$예요. 정육면체와 같아요." },
    { at: T.back, caption: "똑같은 뿔 셋이 정육면체를 채우니, 뿔의 부피는 $\\frac{1}{3}$ × (밑넓이) × (높이)예요." },
  ],
  still: T.end,
};

/* ───── 공간과 화면 ───── */

type V3 = [number, number, number];
const DEG = Math.PI / 180;
const PSI = 30 * DEG;
const RHO = 28 * DEG;
const CX = 240;
const OY = 220;
const S = 92;

/** 공간의 점(x 오른쪽, y 깊이, z 위) → 화면(정사영) */
const proj = ([x, y, z]: V3): Pt => {
  const x1 = x * Math.cos(PSI) + y * Math.sin(PSI);
  const y1 = -x * Math.sin(PSI) + y * Math.cos(PSI);
  return [CX + S * x1, OY - S * (z * Math.cos(RHO) + y1 * Math.sin(RHO))];
};
/** 보는 사람 쪽 방향 */
const VIEW: V3 = [Math.sin(PSI) * Math.cos(RHO), -Math.cos(PSI) * Math.cos(RHO), Math.sin(RHO)];

const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const lerp3 = (a: V3, b: V3, p: number): V3 => add(a, mul(sub(b, a), p));

/** 축 u(단위벡터) 둘레로 θ만큼 돌리기(로드리게스) */
const rot = (v: V3, u: V3, th: number): V3 =>
  add(add(mul(v, Math.cos(th)), mul(cross(u, v), Math.sin(th))), mul(u, dot(u, v) * (1 - Math.cos(th))));

/* ───── 정육면체와 세 조각 ───── */

/** 정육면체: x, y는 -1/2 ~ 1/2, z는 0 ~ 1 (한 모서리 a = 1) */
const Q = (x: number, y: number, z: number): V3 => [x - 0.5, y - 0.5, z];
/** 세 뿔이 함께 쓰는 꼭짓점: 앞·오른쪽 위 */
const P = Q(1, 0, 1);
/** P를 지나는 정육면체의 대각선(P → 왼쪽 뒤 바닥) */
const AXIS: V3 = (() => {
  const d = sub(Q(0, 1, 0), P);
  return mul(d, 1 / Math.hypot(...d));
})();

interface Piece {
  color: string;
  /** 밑면의 네 꼭짓점(첫 점이 P 바로 아래의 발) */
  base: V3[];
  /** 떼어 낼 방향(밑면 쪽) */
  away: V3;
  /** 나란히 세울 때 돌리는 각 */
  turn: number;
  /** 나란히 세운 자리(가로로 옮기는 거리) */
  slot: number;
}

/** 아래(바닥이 밑면) 뿔의 모습으로 겹치게 하는 회전각: 밑면의 바깥 법선이 아래(−z)를 향하게 */
function turnFor(normal: V3): number {
  for (const th of [0, (120 * DEG), (-120 * DEG)]) {
    const n = rot(normal, AXIS, th);
    if (Math.abs(n[2] + 1) < 1e-6) return th;
  }
  return 0;
}

const PIECES: Piece[] = [
  // 왼쪽 면이 밑면(발은 P와 같은 높이·앞쪽의 왼쪽 위 꼭짓점)
  { color: C.algebra, base: [Q(0, 0, 1), Q(0, 0, 0), Q(0, 1, 0), Q(0, 1, 1)], away: [-0.55, 0, 0], turn: turnFor([-1, 0, 0]), slot: -1.75 },
  // 바닥이 밑면
  { color: C.geometry, base: [Q(1, 0, 0), Q(1, 1, 0), Q(0, 1, 0), Q(0, 0, 0)], away: [0, 0, -0.42], turn: 0, slot: 0 },
  // 뒷면이 밑면
  { color: C.function, base: [Q(1, 1, 1), Q(0, 1, 1), Q(0, 1, 0), Q(1, 1, 0)], away: [0, 0.75, 0], turn: turnFor([0, 1, 0]), slot: 1.75 },
];

/** 면 하나: 꼭짓점들과, 정육면체 안쪽에서 다른 조각과 맞닿는 면인지 */
interface Face {
  pts: V3[];
  inner: boolean;
  base: boolean;
}

function facesOf(pc: Piece): Face[] {
  const [f, b1, b2, b3] = pc.base;
  return [
    { pts: [f, b1, b2, b3], inner: false, base: true },
    // 발을 지나는 옆면 둘은 정육면체의 겉면, 나머지 둘은 안쪽(대각선 평면)
    { pts: [P, f, b1], inner: false, base: false },
    { pts: [P, b3, f], inner: false, base: false },
    { pts: [P, b1, b2], inner: true, base: false },
    { pts: [P, b2, b3], inner: true, base: false },
  ];
}

/** 정육면체의 겉테두리(가까운 꼭짓점 P를 둘러싼 육각형) */
const CUBE_RIM: V3[] = [Q(0, 0, 1), Q(0, 1, 1), Q(1, 1, 1), Q(1, 1, 0), Q(1, 0, 0), Q(0, 0, 0)];

const CENTER = (pc: Piece): V3 => mul(pc.base.reduce((s, v) => add(s, v), mul(P, 4 / 3)), 3 / 16);

/* ───── 움직임 ───── */

const lines = (t: number) => seg(t, 0.5, 1.6);
const paint = (t: number) => seg(t, 1.6, 2.6);
const apart = (t: number) => seg(t, 3.8, 5.6) * (1 - seg(t, 15.9, 17.0));
const align = (t: number) => seg(t, 7.3, 9.8) * (1 - seg(t, 14.3, 15.9));
const baseIn = (t: number) => seg(t, 10.8, 11.4) * (1 - seg(t, 14.3, 14.6));
const heightIn = (t: number) => seg(t, 11.6, 12.2) * (1 - seg(t, 14.3, 14.6));
const sideIn = (t: number) => seg(t, 12.4, 13.0) * (1 - seg(t, 14.3, 14.6));
const formulaIn = (t: number) => seg(t, 17.2, 17.7);
const wordsIn = (t: number) => seg(t, 17.9, 18.4);

const op = (x: number) => (x < 0.99 ? r2(x) : undefined);

/** 조각 위의 한 점이 지금 있는 자리 */
function placer(pc: Piece, t: number) {
  const e = apart(t);
  const s = align(t);
  const shift = lerp3(mul(pc.away, e), [pc.slot, 0, 0], s);
  const th = pc.turn * s;
  return (v: V3): V3 => add(add(rot(sub(v, P), AXIS, th), P), shift);
}

/** 면 칠하기: 왼쪽 앞 위에서 빛이 오는 듯 */
const LIGHT: V3 = (() => {
  const l: V3 = [-0.35, -0.75, 0.9];
  return mul(l, 1 / Math.hypot(...l));
})();

function PieceView({ pc, t, cut }: { pc: Piece; t: number; cut: number }) {
  const at = placer(pc, t);
  const sep = Math.max(apart(t), align(t));
  const innerOp = seg(sep, 0, 0.12);
  return (
    <g>
      {facesOf(pc).map((f, i) => {
        const w = f.pts.map(at);
        const n = cross(sub(w[1], w[0]), sub(w[2], w[0]));
        // 바깥쪽을 향하게(조각의 가운데에서 먼 쪽)
        const c = at(CENTER(pc));
        const out = dot(n, sub(w[0], c)) > 0 ? n : mul(n, -1);
        if (dot(out, VIEW) <= 1e-9) return null;
        if (f.inner && innerOp <= 0.001) return null;
        const lam = Math.max(0, dot(out, LIGHT) / Math.hypot(...out));
        const fill = mix(C.paper, pc.color, (0.16 + 0.26 * lam) * cut);
        return (
          <path
            key={i}
            d={pathOf(w.map(proj), true)}
            strokeLinejoin="round"
            opacity={f.inner ? op(innerOp) : undefined}
            style={{ fill, stroke: cut > 0.001 ? alpha(mix(C.ink, pc.color, 0.7), cut) : "none", strokeWidth: 1.6 }}
          />
        );
      })}
    </g>
  );
}

/** 밑면 테두리(주황): 보이는 모서리는 실선, 가려진 모서리는 점선 */
function BaseOutline({ pc, t, opacity }: { pc: Piece; t: number; opacity: number }) {
  if (!(opacity > 0.001)) return null;
  const at = placer(pc, t);
  const b = pc.base.map(at).map(proj);
  // 나란히 선 자세에서는 밑면이 바닥: 앞 모서리(발→b1 반대쪽)와 오른쪽 모서리가 보인다
  return (
    <g opacity={op(opacity)}>
      {b.map((p, i) => {
        const q = b[(i + 1) % 4];
        const visible = i === 0 || i === 3;
        return <Line key={i} from={p} to={q} color={C.gold} width={visible ? 3.2 : 2} dashed={!visible} />;
      })}
    </g>
  );
}

export default function M1CubeThreePyramids({ t }: AnimProps) {
  const cut = paint(t);
  const order = [...PIECES].sort((a, b) => dot(placer(a, t)(CENTER(a)), VIEW) - dot(placer(b, t)(CENTER(b)), VIEW));
  // 대각선(조각의 경계)을 긋는 동안: 정육면체 겉면 위의 세 선
  const diag = lines(t) * (1 - cut);
  const slotMid = placer(PIECES[1], t);
  const showLines = diag > 0.001 && apart(t) < 0.001;

  // 가운데 뿔의 높이(P와 발)와 밑면 한 변
  const g = PIECES[1];
  const top = proj(slotMid(P));
  const foot = proj(slotMid(g.base[0]));
  const b3 = proj(slotMid(g.base[3]));

  return (
    <g>
      {order.map((pc) => (
        <PieceView key={pc.color} pc={pc} t={t} cut={cut} />
      ))}

      {/* 칠하기 전 정육면체의 보이는 모서리 */}
      {cut < 0.999 && (
        <g opacity={op(1 - cut)}>
          <path d={pathOf(CUBE_RIM.map(proj), true)} fill="none" strokeLinejoin="round" style={{ stroke: C.ink, strokeWidth: 1.8 }} />
          {[Q(0, 0, 1), Q(1, 1, 1), Q(1, 0, 0)].map((v, i) => (
            <Line key={i} from={proj(P)} to={proj(v)} color={C.ink} width={1.8} />
          ))}
        </g>
      )}

      {showLines && (
        <g>
          {[Q(0, 0, 0), Q(1, 1, 0), Q(0, 1, 1)].map((v, i) => (
            <Line key={i} from={proj(P)} to={proj(v)} color={C.ink} width={2} progress={diag} />
          ))}
        </g>
      )}

      {PIECES.map((pc) => (
        <BaseOutline key={pc.color} pc={pc} t={t} opacity={baseIn(t)} />
      ))}

      {/* 높이 a: 꼭짓점에서 밑면의 발까지(정육면체의 모서리) */}
      <g opacity={op(heightIn(t))}>
        <Line from={top} to={foot} color={C.ink} width={3} />
        <MathLabel tex="a" x={top[0] - 10} y={top[1] + 0.45 * (foot[1] - top[1])} size={22} anchor="end" halo />
      </g>
      {/* 밑면 한 변 a */}
      <g opacity={op(sideIn(t))}>
        <MathLabel tex="a" x={(foot[0] + b3[0]) / 2 - 4} y={(foot[1] + b3[1]) / 2 + 18} size={22} />
      </g>

      {/* 함께 쓰는 꼭짓점 */}
      <Dot at={proj(placer(PIECES[1], t)(P))} r={5} opacity={op(1 - seg(t, 3.8, 4.2) + seg(t, 16.6, 17.0))} />

      <MathLabel tex="(\text{뿔의 부피}) = \frac{1}{3} \times a^2 \times a" x={CX} y={30} size={22} opacity={op(formulaIn(t))} />
      <MathLabel tex="= \frac{1}{3} \times (\text{밑넓이}) \times (\text{높이})" x={CX + 30} y={78} size={20} color={C.inkSoft} opacity={op(wordsIn(t))} />
    </g>
  );
}
