/**
 * 초6 원기둥 — 옆면의 가로는 밑면의 둘레(side-width 단계, 규칙을 말로 하기 직전).
 * 옆면에 물감을 바른 캔(원기둥)을 눕혀 종이 위에서 한 바퀴 굴리면, 옆면이 닿은 자리마다 찍혀 직사각형 자국이 남는다.
 * 자국의 세로 = 캔의 높이(두 밑면 사이), 가로 = 한 바퀴 구른 거리 = 밑면의 둘레. 지름을 대 보면 3개와 조금 더(× 3.14).
 * 그림: 앞 밑면이 화면과 나란한 빗각 그림(깊이는 오른쪽 위 45°, 절반 길이) — 앞 밑면의 원과 가로 길이는 참 크기다.
 *   반지름 42(지름 84), 높이 110 → 한 바퀴 2 × 3.14159… × 42 ≈ 263.9. 미끄러지지 않고 구르니 중심은 (구른 각) × (반지름)만큼 간다.
 *   옆면은 오른쪽 위 절반만 보인다(바닥에 닿은 줄은 캔 뒤에 숨는다) — 표시는 앞 밑면의 반지름(바퀴살)으로 보여 준다.
 * 색: 위젯(CylinderUnroller)과 같게 옆면 초록(geometry), 밑면은 옅은 파랑, 밑면의 둘레 = 옆면의 가로는 파란 굵은 선(function).
 *   지름은 주황(gold — E6RoundLabelWrap의 지름 눈금과 같은 색). 처음 바닥에 닿은 곳 표시(한 바퀴를 세는 것)는 brand.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Brace, C, Dot, Fade, Label, MathLabel, alpha, lerpPoint, mix, pulse, r2, seg, stagger, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, roll: 2.6, print: 8.0, measure: 11.6, end: 17.0 };

export const meta: AnimMeta = {
  title: "물감을 바른 캔을 한 바퀴 굴리면 찍힌 직사각형의 가로가 밑면의 둘레, 곧 지름 × 3.14가 돼요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "옆면에 초록 물감을 바른 캔을 종이 위에 눕혀요. 바닥에 닿은 곳에 표시를 했어요." },
    { at: T.roll, caption: "캔을 한 바퀴 굴려요. 옆면이 닿은 자리마다 물감이 찍히고, 표시가 다시 바닥에 닿으면 멈춰요." },
    { at: T.print, caption: "찍힌 자국은 직사각형이에요. 세로는 캔의 높이, 가로는 한 바퀴 구른 거리, 곧 밑면의 둘레예요." },
    { at: T.measure, caption: "가로에 지름을 대 보면 3개와 조금 더예요. 그래서 옆면의 가로는 지름 × 3.14예요." },
  ],
  still: T.end,
};

/* ───── 치수(논리 단위) ───── */

const R = 42;
const DIAM = 2 * R;
const CIRC = 2 * Math.PI * R;
/** 캔의 높이(눕혔으니 깊이 방향 길이) */
const H = 110;
/** 깊이 1 → 화면 (k cos45°, −k sin45°), k = 1/2 */
const DEPTH_K = 0.5 * Math.SQRT1_2;
const DEPTH: Pt = [H * DEPTH_K, -H * DEPTH_K];
/** 앞 밑면이 닿는 바닥 줄(앞 가장자리)의 높이와 처음 닿은 곳 */
const GROUND = 204;
const X0 = 62;
const X_END = X0 + CIRC;

const OUT: Pt = [Math.SQRT1_2, Math.SQRT1_2];
const IN: Pt = [-Math.SQRT1_2, -Math.SQRT1_2];

const LINE_BLUE = C.function;
const BASE_FILL = mix(C.surface, C.function, 0.13);
const SIDE_FILL = mix(C.surface, C.geometry, 0.42);
const PRINT_FILL = mix(C.surface, C.geometry, 0.36);

const add = (a: Pt, b: Pt, k = 1): Pt => [a[0] + b[0] * k, a[1] + b[1] * k];
const P = (p: Pt) => `${r2(p[0])} ${r2(p[1])}`;
const poly = (ps: Pt[]) => ps.map((p) => `${r2(p[0])},${r2(p[1])}`).join(" ");

/** 구른 거리 */
const rolled = (t: number) => CIRC * seg(t, 2.9, 7.4);

/** 앞 밑면의 지름을 바닥으로 옮겨 대는 세 개 */
const ruler = (t: number, i: number) => stagger(t, 12.3, 0.75, 0.8, i);
const RULER_Y = GROUND + 11;

/** 깊이 방향 종이(z는 깊이, 바닥 줄 z = 0) */
const sheet = (x: number, z: number): Pt => [x + z * DEPTH_K, GROUND - z * DEPTH_K];

/* ───── 캔 ───── */

function Can({ s, t }: { s: number; t: number }) {
  const th = s / R;
  const F: Pt = [X0 + s, GROUND - R];
  const B = add(F, DEPTH);
  /** 바닥에 닿았던 표시: 처음엔 맨 아래, 굴러가면 시계 방향으로 돈다 */
  const M: Pt = [F[0] - R * Math.sin(th), F[1] + R * Math.cos(th)];
  const markSeen = Math.sin(th) + Math.cos(th) < -0.05;
  const hull =
    `M${P(add(F, IN, R))}L${P(add(B, IN, R))}A${R} ${R} 0 0 1 ${P(add(B, OUT, R))}` + `L${P(add(F, OUT, R))}A${R} ${R} 0 0 1 ${P(add(F, IN, R))}Z`;
  const glow = pulse(t, 9.6, 1.2);
  const mark = seg(t, 0.4, 0.9);
  return (
    <g>
      <path d={hull} strokeLinejoin="round" style={{ fill: SIDE_FILL, stroke: alpha(C.ink, 0.55), strokeWidth: 1.4 }} />
      {markSeen && <line x1={r2(M[0])} y1={r2(M[1])} x2={r2(M[0] + DEPTH[0])} y2={r2(M[1] + DEPTH[1])} strokeLinecap="round" style={{ stroke: C.brand, strokeWidth: 2.5 }} />}
      <circle cx={r2(F[0])} cy={r2(F[1])} r={R} style={{ fill: BASE_FILL, stroke: LINE_BLUE, strokeWidth: 3.2 + 2 * glow }} />
      <g opacity={mark}>
        <line x1={r2(F[0])} y1={r2(F[1])} x2={r2(M[0])} y2={r2(M[1])} strokeLinecap="round" style={{ stroke: C.brand, strokeWidth: 2.5 }} />
        <Dot at={F} r={3} color={C.brand} ring={false} />
        <Dot at={M} r={6} color={C.brand} />
      </g>
    </g>
  );
}

export default function E6CylinderRollPrint({ t }: AnimProps) {
  const s = rolled(t);
  const glow = pulse(t, 9.6, 1.2);
  const endTick = seg(t, 7.35, 7.65);
  const dims = seg(t, 8.2, 8.6) * (1 - seg(t, 11.6, 11.9));
  const tall = seg(t, 8.8, 9.2) * (1 - seg(t, 11.6, 11.9));
  const diam = seg(t, 11.8, 12.2);
  const F_END: Pt = [X_END, GROUND - R];
  const rest = seg(t, 14.8, 15.2);
  const formula = seg(t, 15.5, 16.0);
  return (
    <g>
      {/* 종이 */}
      <polygon points={poly([sheet(26, -12), sheet(412, -12), sheet(412, H + 14), sheet(26, H + 14)])} style={{ fill: C.surface, stroke: C.line, strokeWidth: 1.5 }} />
      {/* 찍힌 자국: 앞 가장자리는 앞 밑면의 둘레가 찍힌 파란 선 */}
      {s > 0.5 && (
        <g>
          <polygon points={poly([sheet(X0, 0), sheet(X0 + s, 0), sheet(X0 + s, H), sheet(X0, H)])} style={{ fill: PRINT_FILL, stroke: mix(PRINT_FILL, C.geometry, 0.5), strokeWidth: 1.2 }} />
          <line x1={X0} y1={GROUND} x2={r2(X0 + s)} y2={GROUND} strokeLinecap="round" style={{ stroke: LINE_BLUE, strokeWidth: 3.2 + 2 * glow }} />
        </g>
      )}
      {/* 처음 닿은 곳 · 한 바퀴 뒤 닿은 곳 */}
      <Fade show={seg(t, 0.4, 0.9)}>
        <line x1={X0} y1={GROUND - 4} x2={X0} y2={GROUND + 15} strokeLinecap="round" style={{ stroke: C.brand, strokeWidth: 3 }} />
      </Fade>
      <Fade show={endTick}>
        <line x1={r2(X_END)} y1={GROUND - 4} x2={r2(X_END)} y2={GROUND + 15} strokeLinecap="round" style={{ stroke: C.brand, strokeWidth: 3 }} />
      </Fade>

      <Can s={s} t={t} />

      {/* 세로 = 높이, 가로 = 한 바퀴(밑면의 둘레) */}
      <Fade show={tall}>
        <Brace from={sheet(X0, H)} to={sheet(X0, 0)} depth={12} label="높이" labelSize={18} gap={8} />
      </Fade>
      <Fade show={dims}>
        <Brace from={[X0, GROUND + 20]} to={[X_END, GROUND + 20]} depth={12} label="밑면의 둘레" labelSize={18} color={LINE_BLUE} />
      </Fade>

      {/* 지름 재기: 앞 밑면의 지름(주황)을 바닥 줄 아래에 세 번 대고, 조금 남는다 */}
      <Fade show={diam}>
        <line x1={r2(F_END[0] - R)} y1={F_END[1]} x2={r2(F_END[0] + R)} y2={F_END[1]} strokeLinecap="round" style={{ stroke: C.gold, strokeWidth: 3.5 }} />
        <Label x={F_END[0]} y={F_END[1] - 15} size={18} weight="bold" color={C.gold} halo>
          지름
        </Label>
      </Fade>
      {[0, 1, 2].map((i) => {
        const p = ruler(t, i);
        if (p <= 0) return null;
        const a = lerpPoint([F_END[0] - R, F_END[1]], [X0 + i * DIAM, RULER_Y], p);
        const b = lerpPoint([F_END[0] + R, F_END[1]], [X0 + (i + 1) * DIAM, RULER_Y], p);
        const landed = seg(t, 12.3 + 0.75 * i + 0.8, 12.3 + 0.75 * i + 1.0);
        return (
          <g key={i}>
            <line x1={r2(a[0] + 1.5)} y1={r2(a[1])} x2={r2(b[0] - 1.5)} y2={r2(b[1])} strokeLinecap="round" style={{ stroke: C.gold, strokeWidth: 3.5 }} />
            {[a, b].map((q, k) => (
              <line key={k} x1={r2(q[0])} y1={r2(q[1] - 6)} x2={r2(q[0])} y2={r2(q[1] + 6)} strokeLinecap="round" style={{ stroke: C.gold, strokeWidth: 2 }} />
            ))}
            <Fade show={landed}>
              <Label x={X0 + (i + 0.5) * DIAM} y={RULER_Y + 17} size={18} weight="bold" color={C.gold}>
                {String(i + 1)}
              </Label>
            </Fade>
          </g>
        );
      })}
      <Fade show={rest}>
        <line x1={r2(X0 + 3 * DIAM + 1)} y1={RULER_Y} x2={r2(X_END)} y2={RULER_Y} strokeLinecap="round" style={{ stroke: C.ink, strokeWidth: 3.5 }} />
        <Label x={X_END + 10} y={RULER_Y + 17} size={18} anchor="start" color={C.ink}>
          조금 더
        </Label>
      </Fade>
      <Fade show={formula}>
        <MathLabel tex="(\text{옆면의 가로}) = (\text{지름}) \times 3.14" x={240} y={272} size={24} />
      </Fade>
    </g>
  );
}
