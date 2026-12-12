/**
 * 초6 직육면체의 겉넓이 — 마주 보는 면은 짝꿍(pairs 단계, "마주 보는 두 면은 같은 색" 글 바로 앞).
 * 도입의 선물 상자(가로 4 cm, 세로 3 cm, 높이 2 cm). 보이는 세 면(위 12, 앞 8, 오른쪽 6)을 떼어 윗줄에 펼치고,
 * 상자 속에 숨어 있던 세 면(아래, 뒤, 왼쪽)을 떼어 그 아래에 펼치면 같은 색·같은 넓이끼리 짝이 된다.
 * 보이는 세 면만 더한 26 cm²(도입 만화에서 준호가 낸 답)의 두 배인 52 cm²가 겉넓이. 식은 마지막 장면에서만.
 * 색은 레슨의 위젯(CuboidSurfacePainter)과 같다: 위·아래 파랑(가로 × 세로), 앞·뒤 초록(가로 × 높이),
 * 오른쪽·왼쪽 주황(세로 × 높이). 면마다 1 cm 눈금(한 칸 1 cm²).
 * 상자는 부피 레슨(E6CuboidVolumeCount)과 같은 겨냥도: 앞면이 정면이고 깊이(세로)는 0.7배로 38° 위로.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Fade, Label, MathLabel, alpha, ease, lerpPoints, mix, pulse, r2, seg, type Color, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, seen: 2.4, hidden: 6.4, pairs: 10.4, rule: 14.2, end: 17.8 };

export const meta: AnimMeta = {
  title: "직육면체의 보이는 세 면과 숨은 세 면을 떼어 펼치면 같은 면끼리 세 쌍이라 겉넓이는 세 면의 합의 2배예요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "가로 4 cm, 세로 3 cm, 높이 2 cm인 선물 상자예요. 보이는 면은 위, 앞, 오른쪽 세 개예요." },
    { at: T.seen, caption: "보이는 세 면을 떼어 펼쳐요. 넓이는 12 cm², 8 cm², 6 cm²로 모두 26 cm²예요." },
    { at: T.hidden, caption: "상자 속에 숨어 있던 아래, 뒤, 왼쪽 면도 떼어 펼쳐요. 마주 보는 면과 똑같아요." },
    { at: T.pairs, caption: "여섯 면은 색과 넓이가 같은 짝 세 쌍이에요. 26 cm²가 두 번이니 모두 52 cm²예요." },
    { at: T.rule, caption: "세 면의 넓이를 더해 2배 하면 겉넓이예요. $(12 + 8 + 6) \\times 2 = 52$" },
  ],
  still: T.end,
};

/* ───── 상자와 겨냥도 ───── */

type V3 = readonly [number, number, number];
const NX = 4;
const NY = 3;
const NZ = 2;
const DEG = Math.PI / 180;
/** 1 cm = 30 */
const S = 30;
const DX = 0.7 * S * Math.cos(38 * DEG);
const DY = 0.7 * S * Math.sin(38 * DEG);
/** 상자 앞 왼쪽 아래 꼭짓점 */
const O: Pt = [68, 212];
const P = ([x, y, z]: V3): Pt => [O[0] + S * x + DX * y, O[1] - S * z - DY * y];

/* ───── 여섯 면과 펼친 자리 ───── */

/** 펼친 면: 1 cm = 18 */
const F = 18;
/** 짝(열)마다 펼친 면의 왼쪽 끝 — 파랑(위·아래), 초록(앞·뒤), 주황(오른쪽·왼쪽) */
const COL_X = [250, 332, 414];
/** 줄마다 펼친 면의 아래 끝 — 윗줄은 보이는 면, 아랫줄은 숨은 면 */
const ROW_Y = [96, 170];

interface Face {
  /** 모서리 네 점(왼쪽 아래 → 오른쪽 아래 → 오른쪽 위 → 왼쪽 위, 바깥에서 본 차례) */
  corners: V3[];
  /** 첫 변(m칸)과 둘째 변(n칸) */
  m: number;
  n: number;
  color: Color;
  col: number;
  row: number;
  /** 떼어 내기 시작·끝(초) */
  from: number;
  to: number;
}

const BLUE = C.function;
const GREEN = C.geometry;
const ORANGE = C.number;
/** 짝(열)마다 색: 위·아래, 앞·뒤, 오른쪽·왼쪽. 강조 테두리도 제 색으로 — 금색이면 주황 짝(오른쪽·왼쪽)과 헷갈린다 */
const PAIR_COLOR = [BLUE, GREEN, ORANGE];

const fly = (start: number, i: number) => ({ from: start + 0.45 * i, to: start + 0.45 * i + 0.9 });

const FACES: Face[] = [
  // 보이는 면: 위 · 앞 · 오른쪽
  { corners: [[0, 0, NZ], [NX, 0, NZ], [NX, NY, NZ], [0, NY, NZ]], m: NX, n: NY, color: BLUE, col: 0, row: 0, ...fly(2.7, 0) },
  { corners: [[0, 0, 0], [NX, 0, 0], [NX, 0, NZ], [0, 0, NZ]], m: NX, n: NZ, color: GREEN, col: 1, row: 0, ...fly(2.7, 1) },
  { corners: [[NX, 0, 0], [NX, NY, 0], [NX, NY, NZ], [NX, 0, NZ]], m: NY, n: NZ, color: ORANGE, col: 2, row: 0, ...fly(2.7, 2) },
  // 숨은 면: 아래 · 뒤 · 왼쪽
  { corners: [[0, 0, 0], [NX, 0, 0], [NX, NY, 0], [0, NY, 0]], m: NX, n: NY, color: BLUE, col: 0, row: 1, ...fly(7.0, 0) },
  { corners: [[0, NY, 0], [NX, NY, 0], [NX, NY, NZ], [0, NY, NZ]], m: NX, n: NZ, color: GREEN, col: 1, row: 1, ...fly(7.0, 1) },
  { corners: [[0, 0, 0], [0, NY, 0], [0, NY, NZ], [0, 0, NZ]], m: NY, n: NZ, color: ORANGE, col: 2, row: 1, ...fly(7.0, 2) },
];

/** 펼친 직사각형(왼쪽 아래 → 오른쪽 아래 → 오른쪽 위 → 왼쪽 위) */
const flatOf = (f: Face): Pt[] => {
  const x = COL_X[f.col];
  const y = ROW_Y[f.row];
  return [
    [x, y],
    [x + f.m * F, y],
    [x + f.m * F, y - f.n * F],
    [x, y - f.n * F],
  ];
};

/* 상자 모서리 */
const BOX_SEEN: [V3, V3][] = [
  [[0, 0, 0], [NX, 0, 0]],
  [[NX, 0, 0], [NX, 0, NZ]],
  [[NX, 0, NZ], [0, 0, NZ]],
  [[0, 0, NZ], [0, 0, 0]],
  [[0, 0, NZ], [0, NY, NZ]],
  [[NX, 0, NZ], [NX, NY, NZ]],
  [[0, NY, NZ], [NX, NY, NZ]],
  [[NX, 0, 0], [NX, NY, 0]],
  [[NX, NY, 0], [NX, NY, NZ]],
];
const BOX_HIDDEN: [V3, V3][] = [
  [[0, NY, 0], [0, 0, 0]],
  [[0, NY, 0], [NX, NY, 0]],
  [[0, NY, 0], [0, NY, NZ]],
];

const ptsAttr = (p: readonly Pt[]) => p.map(([x, y]) => `${r2(x)},${r2(y)}`).join(" ");
const segAttr = (a: Pt, b: Pt) => ({ x1: r2(a[0]), y1: r2(a[1]), x2: r2(b[0]), y2: r2(b[1]) });
const lp = (a: Pt, b: Pt, k: number): Pt => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

/** 면 하나(네 점 q)를 칠하고 1 cm 눈금을 긋는다 */
function FaceShape({ q, f, shade }: { q: Pt[]; f: Face; shade: number }) {
  const grid: [Pt, Pt][] = [];
  for (let i = 1; i < f.m; i++) grid.push([lp(q[0], q[1], i / f.m), lp(q[3], q[2], i / f.m)]);
  for (let j = 1; j < f.n; j++) grid.push([lp(q[0], q[3], j / f.n), lp(q[1], q[2], j / f.n)]);
  return (
    <g>
      <polygon points={ptsAttr(q)} strokeLinejoin="round" style={{ fill: mix(C.surface, f.color, shade), stroke: alpha(C.ink, 0.7), strokeWidth: 1.4 }} />
      {grid.map(([a, b], k) => (
        <line key={k} {...segAttr(a, b)} style={{ stroke: alpha(C.ink, 0.22), strokeWidth: 1 }} />
      ))}
    </g>
  );
}

const mid4 = (q: Pt[]): Pt => [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2];

/** 짝(열) 하나를 두르는 테두리 */
const pairBox = (col: number) => {
  const w = (col === 2 ? NY : NX) * F;
  const top = ROW_Y[0] - (col === 0 ? NY : NZ) * F;
  return { x: COL_X[col] - 6, y: top - 6, w: w + 12, h: ROW_Y[1] - top + 12 };
};

/** 아래 글 자리 */
const TX = 358;

export default function E6CuboidSurfacePairs({ t }: AnimProps) {
  const cover = seg(t, -0.6, -0.1);
  const hiddenGlow = pulse(t, 6.5, 0.8);
  const seenSum = seg(t, 5.0, 5.4);
  const hiddenSum = seg(t, 9.2, 9.6);
  const total = seg(t, 12.6, 13.0) * (1 - seg(t, 14.4, 14.7));
  const rule = seg(t, 14.75, 15.2);

  const state = FACES.map((f) => {
    const p = seg(t, f.from, f.to, ease.inOut);
    const q = lerpPoints(f.corners.map(P), flatOf(f), p);
    return { f, p, q, num: seg(t, f.to - 0.1, f.to + 0.2) };
  });
  const resting = state.filter((s) => s.p <= 0.001);
  const moving = state.filter((s) => s.p > 0.001);

  return (
    <g>
      <Fade show={cover}>
        {/* 상자 속 면(숨은 면) — 보이는 면이 떨어져 나가면 들여다보인다 */}
        {resting
          .filter((s) => s.f.row === 1)
          .map((s, k) => (
            <FaceShape key={`in${k}`} q={s.q} f={s.f} shade={0.22} />
          ))}
        {resting
          .filter((s) => s.f.row === 1)
          .map((s, k) =>
            hiddenGlow > 0.001 ? <polygon key={`g${k}`} points={ptsAttr(s.q)} strokeLinejoin="round" style={{ fill: "none", stroke: alpha(s.f.color, hiddenGlow), strokeWidth: 3.5 }} /> : null,
          )}
        {BOX_HIDDEN.map(([a, b], k) => (
          <line key={`h${k}`} {...segAttr(P(a), P(b))} strokeDasharray="5 4" strokeLinecap="round" style={{ stroke: alpha(C.brand, 0.6), strokeWidth: 1.4 }} />
        ))}
        {/* 보이는 면 */}
        {resting
          .filter((s) => s.f.row === 0)
          .map((s, k) => (
            <FaceShape key={`out${k}`} q={s.q} f={s.f} shade={0.5} />
          ))}
        {BOX_SEEN.map(([a, b], k) => (
          <line key={`e${k}`} {...segAttr(P(a), P(b))} strokeLinecap="round" style={{ stroke: C.brand, strokeWidth: 1.8 }} />
        ))}
        <Label x={P([NX / 2, 0, 0])[0]} y={O[1] + 18} color={C.inkSoft}>
          4 cm
        </Label>
        <Label x={O[0] - 10} y={P([0, 0, NZ / 2])[1]} anchor="end" color={C.inkSoft}>
          2 cm
        </Label>
        <Label x={P([0, NY / 2, NZ])[0] - 10} y={P([0, NY / 2, NZ])[1] - 12} anchor="end" color={C.inkSoft}>
          3 cm
        </Label>
      </Fade>

      {/* 떼어 낸 면: 날아가는 중이거나 펼친 자리에 놓인 것 */}
      {moving.map((s, k) => (
        <g key={`m${k}`}>
          <FaceShape q={s.q} f={s.f} shade={0.45} />
          <Fade show={s.num}>
            <Label x={mid4(s.q)[0]} y={mid4(s.q)[1]} weight="bold">
              {s.f.m * s.f.n}
            </Label>
          </Fade>
        </g>
      ))}

      {/* 짝 세 쌍 */}
      {[0, 1, 2].map((c) => {
        const g = pulse(t, 10.7 + 0.6 * c, 1.0);
        if (!(g > 0.001)) return null;
        const b = pairBox(c);
        return <rect key={`p${c}`} x={b.x} y={b.y} width={b.w} height={b.h} rx={8} style={{ fill: "none", stroke: alpha(PAIR_COLOR[c], g), strokeWidth: 3 }} />;
      })}

      <Fade show={seenSum}>
        <Label x={TX} y={200}>
          보이는 세 면 26 cm²
        </Label>
      </Fade>
      <Fade show={hiddenSum}>
        <Label x={TX} y={228}>
          숨은 세 면 26 cm²
        </Label>
      </Fade>
      <Fade show={total}>
        <Label x={TX} y={264} size={22} weight="bold">
          모두 52 cm²
        </Label>
      </Fade>
      <Fade show={rule}>
        <MathLabel tex="(12 + 8 + 6) \times 2 = 52" x={TX} y={264} size={24} />
      </Fade>
    </g>
  );
}
