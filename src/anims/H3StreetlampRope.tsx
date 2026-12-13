/**
 * 고3 삼수선 정리 — 초록이 수직이 되면 분홍도 수직(theorem, 정리를 말로 쓰기 바로 앞).
 * 가로등 꼭대기 P, 밑동 O(PO ⊥ 바닥), 바닥 위의 연석 l, l 위의 점 H. 세 선분은 위젯 H3SpaceThreePerp와 같은 색:
 * PO 금색, OH 초록(geometry), PH 분홍(data), l 파랑(function), 삼각형 POH 연한 금색.
 * 1) 줄 PH와 그 그림자 OH.
 * 2) H를 옮겨도 ∠POH = 90° → PH² = PO² + OH²: 오른쪽 막대(같은 눈금)로 OH가 짧을수록 PH도 짧은 것을 본다.
 * 3) OH가 가장 짧은 곳(OH ⊥ l)에서 PH도 가장 짧다.
 * 4) H에서 양쪽으로 같은 거리의 두 점 H₁, H₂: OH₁ = OH₂(초록 직각삼각형 둘이 합동) → PH₁ = PH₂(피타고라스).
 * 5) 삼각형 PH₁H₂는 이등변삼각형, H는 밑변의 중점 → PH ⊥ l.
 * 투영: 수학 좌표(x, y, z — z가 위)를 수평으로 돌리고 위에서 내려다본 평행 투영.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import {
  C,
  Dot,
  Fade,
  Label,
  MathLabel,
  alpha,
  mix,
  pts,
  pulse,
  r2,
  seg,
  type Pt,
} from "@/anims/kit";

/** 장면 시각(초) */
const T = { rope: 0, slide: 3.5, foot: 8, pair: 11.5, iso: 15, end: 19 };

export const meta: AnimMeta = {
  title:
    "줄 PH는 그림자 OH가 가장 짧을 때 가장 짧고, 그 점에서 H 양쪽의 같은 거리인 두 점까지 줄 길이가 같아 PH가 연석에 수직이에요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    {
      at: T.rope,
      caption:
        "가로등 꼭대기 P에서 연석 $l$ 위의 점 H까지 줄을 매요. 초록 OH는 바닥에 비친 줄의 그림자예요.",
    },
    {
      at: T.slide,
      caption:
        "H를 옮겨도 O의 직각은 그대로라 $PH^2 = PO^2 + OH^2$이에요. 막대를 보면 OH가 짧을수록 PH도 짧아요.",
    },
    {
      at: T.foot,
      caption:
        "OH가 가장 짧은 곳은 $OH \\perp l$인 점이에요. 줄 PH도 바로 여기서 가장 짧아요.",
    },
    {
      at: T.pair,
      caption:
        "H에서 양쪽으로 같은 거리의 두 점을 잡아요. 그림자 길이가 같으니 줄 길이도 같아요.",
    },
    {
      at: T.iso,
      caption:
        "P에서 두 점까지 거리가 같으니 이등변삼각형이에요. H는 밑변의 중점이라 $PH \\perp l$이에요.",
    },
  ],
  still: T.end,
};

/* ───── 투영 ───── */

type V3 = readonly [number, number, number];
const DEG = Math.PI / 180;
const YAW = -25 * DEG;
const PITCH = 26 * DEG;
const S = 42; // 수학 1 = 42
const CX = 168;
const CY = 200;
const cy = Math.cos(YAW),
  sy = Math.sin(YAW),
  cp = Math.cos(PITCH),
  sp = Math.sin(PITCH);
const P = (v: V3): Pt => {
  const x1 = v[1] * cy + v[0] * sy;
  const z1 = -v[1] * sy + v[0] * cy;
  const up = v[2] * cp - z1 * sp;
  return [r2(CX + S * x1), r2(CY - S * up)];
};

/* ───── 도형(수학 좌표) ───── */

const HEIGHT = 3.2; // PO
const D = 2.4; // O에서 l까지의 거리
const O: V3 = [-D, 0, 0];
const TOP: V3 = [-D, 0, HEIGHT];
const onL = (s: number): V3 => [0, s, 0]; // l 위의 점(수선의 발에서 s만큼) — l은 y축 방향
const FLOOR: Pt[] = [
  P([-D - 1.3, -3.4, 0]),
  P([-D - 1.3, 3.4, 0]),
  P([1.5, 3.4, 0]),
  P([1.5, -3.4, 0]),
];
const L1 = P(onL(-3.3)),
  L2 = P(onL(3.3));
const PAIR = 2.4; // H에서 두 점까지의 거리

const ohLen = (s: number) => Math.hypot(D, s);
const phLen = (s: number) => Math.hypot(HEIGHT, ohLen(s));

/* ───── 길이 막대(같은 눈금) ───── */

const BAR_BASE = 262;
const BAR_K = 34; // 길이 1 = 34
const BAR_OH_X = 392;
const BAR_PH_X = 446;
const BAR_W = 30;

/** H의 위치(수선의 발에서 l을 따라 잰 거리) */
const sAt = (t: number) =>
  -2.4 +
  4.4 * seg(t, 3.8, 5.6) -
  3.6 * seg(t, 5.8, 7.5) +
  1.6 * seg(t, 8.3, 9.8);

/** 3D 직각 표시 */
function Mark3({
  at,
  u,
  v,
  k = 0.42,
  color,
}: {
  at: V3;
  u: V3;
  v: V3;
  k?: number;
  color: string;
}) {
  const a: V3 = [at[0] + u[0] * k, at[1] + u[1] * k, at[2] + u[2] * k];
  const b: V3 = [a[0] + v[0] * k, a[1] + v[1] * k, a[2] + v[2] * k];
  const c: V3 = [at[0] + v[0] * k, at[1] + v[1] * k, at[2] + v[2] * k];
  return (
    <g>
      <polygon
        points={pts([P(at), P(a), P(b), P(c)])}
        style={{ fill: alpha(color, 0.18), stroke: "none" }}
      />
      <polyline
        points={pts([P(a), P(b), P(c)])}
        fill="none"
        strokeLinejoin="round"
        style={{ stroke: color, strokeWidth: 2.2 }}
      />
    </g>
  );
}

const unit3 = (a: V3, b: V3): V3 => {
  const d: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const L = Math.hypot(d[0], d[1], d[2]) || 1;
  return [d[0] / L, d[1] / L, d[2] / L];
};

/** 같은 길이 표시(선분 가운데의 짧은 금 n개) */
function Ticks({ a, b, n, color }: { a: Pt; b: Pt; n: 1 | 2; color: string }) {
  const m: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const u: Pt = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
  const nrm: Pt = [-u[1], u[0]];
  const offs = n === 1 ? [0] : [-3.5, 3.5];
  return (
    <g>
      {offs.map((o) => {
        const c: Pt = [m[0] + u[0] * o, m[1] + u[1] * o];
        return (
          <line
            key={o}
            x1={r2(c[0] - nrm[0] * 8)}
            y1={r2(c[1] - nrm[1] * 8)}
            x2={r2(c[0] + nrm[0] * 8)}
            y2={r2(c[1] + nrm[1] * 8)}
            strokeLinecap="round"
            style={{ stroke: color, strokeWidth: 2.5 }}
          />
        );
      })}
    </g>
  );
}

export default function H3StreetlampRope({ t }: AnimProps) {
  const s = sAt(t);
  const H = onL(s);
  const pP = P(TOP),
    pO = P(O),
    pH = P(H);

  const wall = 1 - 0.6 * seg(t, 11.6, 12.0);
  const greenMark = seg(t, 10.0, 10.4);
  const glow = pulse(t, 9.9, 0.8);
  const pairDots = seg(t, 11.8, 12.2);
  const pairGreen = seg(t, 12.3, 13.0);
  const greenTicks = seg(t, 13.1, 13.4);
  const pairPink = seg(t, 13.5, 14.1);
  const pinkTicks = seg(t, 14.2, 14.5);
  const isoFill = seg(t, 15.3, 15.8);
  const pinkMark = seg(t, 16.2, 16.6);
  const pinkGlow = pulse(t, 16.2, 0.8);

  const H1 = onL(s - PAIR),
    H2 = onL(s + PAIR);
  const pH1 = P(H1),
    pH2 = P(H2);
  const lDir: V3 = [0, 1, 0];
  const up: V3 = [0, 0, 1];

  const oh = ohLen(s),
    ph = phLen(s);
  const minOh = ohLen(0),
    minPh = phLen(0);
  const minLine = seg(t, 9.9, 10.3);

  return (
    <g>
      {/* 바닥과 연석 */}
      <polygon
        points={pts(FLOOR)}
        strokeLinejoin="round"
        style={{
          fill: mix(C.paper, C.geometrySoft, 0.55),
          stroke: C.geometry,
          strokeWidth: 1.5,
        }}
      />
      <line
        x1={L1[0]}
        y1={L1[1]}
        x2={L2[0]}
        y2={L2[1]}
        strokeLinecap="round"
        style={{ stroke: C.function, strokeWidth: 3.5 }}
      />
      <MathLabel
        tex="l"
        x={L2[0] - 4}
        y={L2[1] - 8}
        size={24}
        anchor="end"
        valign="bottom"
        color={C.function}
      />

      {/* 이등변삼각형 PH₁H₂ */}
      <Fade show={isoFill}>
        <polygon
          points={pts([pP, pH1, pH2])}
          strokeLinejoin="round"
          style={{ fill: alpha(C.dataSoft, 0.7), stroke: "none" }}
        />
      </Fade>

      {/* 삼각형 POH(연한 금색 벽) */}
      <polygon
        points={pts([pP, pO, pH])}
        strokeLinejoin="round"
        opacity={wall}
        style={{ fill: alpha(C.goldSoft, 0.75), stroke: "none" }}
      />

      {/* 두 점까지: 그림자(초록) → 줄(분홍) */}
      <Fade show={pairGreen}>
        {[pH1, pH2].map((q, i) => (
          <line
            key={i}
            x1={pO[0]}
            y1={pO[1]}
            x2={q[0]}
            y2={q[1]}
            strokeDasharray="7 5"
            style={{ stroke: C.geometry, strokeWidth: 2.5 }}
          />
        ))}
      </Fade>
      <Fade show={greenTicks}>
        <Ticks a={pO} b={pH1} n={1} color={C.geometry} />
        <Ticks a={pO} b={pH2} n={1} color={C.geometry} />
      </Fade>
      <Fade show={pairPink}>
        {[pH1, pH2].map((q, i) => (
          <line
            key={i}
            x1={pP[0]}
            y1={pP[1]}
            x2={q[0]}
            y2={q[1]}
            strokeDasharray="7 5"
            style={{ stroke: C.data, strokeWidth: 2.5 }}
          />
        ))}
      </Fade>
      <Fade show={pinkTicks}>
        <Ticks a={pP} b={pH1} n={2} color={C.data} />
        <Ticks a={pP} b={pH2} n={2} color={C.data} />
      </Fade>

      {/* 세 선분 */}
      <Mark3 at={O} u={unit3(O, H)} v={up} k={0.38} color={C.gold} />
      <line
        x1={pO[0]}
        y1={pO[1]}
        x2={pH[0]}
        y2={pH[1]}
        strokeLinecap="round"
        style={{ stroke: C.geometry, strokeWidth: 4 }}
      />
      <line
        x1={pP[0]}
        y1={pP[1]}
        x2={pH[0]}
        y2={pH[1]}
        strokeLinecap="round"
        style={{ stroke: C.data, strokeWidth: 4 }}
      />
      <line
        x1={pO[0]}
        y1={pO[1]}
        x2={pP[0]}
        y2={pP[1]}
        strokeLinecap="round"
        style={{ stroke: C.gold, strokeWidth: 6 }}
      />

      {/* H에서의 직각: 초록(OH ⊥ l) → 분홍(PH ⊥ l) */}
      <Fade show={greenMark}>
        <Mark3 at={H} u={unit3(H, O)} v={lDir} color={C.geometry} />
      </Fade>
      <Fade show={pinkMark}>
        <Mark3 at={H} u={unit3(H, TOP)} v={lDir} k={0.5} color={C.data} />
      </Fade>
      {glow > 0.01 && (
        <circle
          cx={pH[0]}
          cy={pH[1]}
          r={10 + 6 * glow}
          opacity={glow}
          style={{ fill: "none", stroke: C.geometry, strokeWidth: 2.5 }}
        />
      )}
      {pinkGlow > 0.01 && (
        <circle
          cx={pH[0]}
          cy={pH[1]}
          r={10 + 6 * pinkGlow}
          opacity={pinkGlow}
          style={{ fill: "none", stroke: C.data, strokeWidth: 2.5 }}
        />
      )}

      {/* 점 */}
      <Fade show={pairDots}>
        <Dot at={pH1} r={5} color={C.function} />
        <Dot at={pH2} r={5} color={C.function} />
      </Fade>
      <Dot at={pO} r={5} color={C.ink} />
      <Dot at={pP} r={6} color={C.gold} />
      <Dot at={pH} r={6} color={C.data} />
      <Label
        x={pP[0] - 12}
        y={pP[1] - 4}
        size={20}
        anchor="end"
        color={C.ink}
        weight="bold"
      >
        P
      </Label>
      <Label
        x={pO[0] + 10}
        y={pO[1] - 13}
        size={20}
        anchor="start"
        color={C.ink}
        weight="bold"
      >
        O
      </Label>
      <Label x={pH[0] + 4} y={pH[1] + 22} size={20} color={C.ink} weight="bold">
        H
      </Label>

      {/* 길이 막대 */}
      <Fade show={seg(t, 3.6, 4.0)}>
        <line
          x1={BAR_OH_X - 26}
          x2={BAR_PH_X + 26}
          y1={BAR_BASE}
          y2={BAR_BASE}
          style={{ stroke: C.inkSoft, strokeWidth: 2 }}
        />
        <rect
          x={BAR_OH_X - BAR_W / 2}
          y={r2(BAR_BASE - oh * BAR_K)}
          width={BAR_W}
          height={r2(oh * BAR_K)}
          rx={3}
          style={{
            fill: alpha(C.geometry, 0.35),
            stroke: C.geometry,
            strokeWidth: 2,
          }}
        />
        <rect
          x={BAR_PH_X - BAR_W / 2}
          y={r2(BAR_BASE - ph * BAR_K)}
          width={BAR_W}
          height={r2(ph * BAR_K)}
          rx={3}
          style={{ fill: alpha(C.data, 0.35), stroke: C.data, strokeWidth: 2 }}
        />
        <Fade show={minLine}>
          {[
            [BAR_OH_X, minOh],
            [BAR_PH_X, minPh],
          ].map(([x, v]) => (
            <line
              key={x}
              x1={x - 22}
              x2={x + 22}
              y1={r2(BAR_BASE - v * BAR_K)}
              y2={r2(BAR_BASE - v * BAR_K)}
              strokeDasharray="4 4"
              style={{ stroke: C.ink, strokeWidth: 1.5 }}
            />
          ))}
        </Fade>
        <Label
          x={BAR_OH_X}
          y={BAR_BASE + 18}
          size={18}
          color={C.geometry}
          weight="bold"
        >
          OH
        </Label>
        <Label
          x={BAR_PH_X}
          y={BAR_BASE + 18}
          size={18}
          color={C.data}
          weight="bold"
        >
          PH
        </Label>
        <Label x={(BAR_OH_X + BAR_PH_X) / 2} y={22} size={18} color={C.inkSoft}>
          길이
        </Label>
      </Fade>
    </g>
  );
}
