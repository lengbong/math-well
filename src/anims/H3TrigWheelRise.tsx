/**
 * 고3 삼각함수의 미분 — 높이 sin x가 변하는 빠르기는 cos x(sin-slope).
 * 도입의 관람차: 반지름 1인 바퀴의 각 x 자리 P의 높이는 sin x. P가 호를 따라 아주 조금 h만큼 가면
 * 그 길은 반지름 OP에 수직인 짧은 선과 거의 같고, 그 선은 세로선과 각 x를 이룬다 → 올라간 높이 ≈ h cos x.
 * 그래서 높이가 변하는 빠르기(기울기)는 cos x. 바퀴를 한 바퀴 돌며 위로 가는 빠르기(분홍)를 찍으면 y = cos x.
 * 확대해 보는 자리는 x = 35°(뒤 문제의 π/3을 피한다). 값은 쓰지 않고 기호로만.
 * 색: 높이 sin x = 파랑(위젯 H3FuncDerivSlopeTracer의 곡선), 움직이는 길·속도 = 주황(위젯의 접선),
 *     위로 가는 빠르기·그 그래프 = 분홍(위젯의 기울기 점), 각 = 보라.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, C, Fade, Label, Line, MathLabel, Panel, Plot, arcPath, coordWindow, ease, polar, seg, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, step: 3.5, rise: 8, around: 12.5, insight: 18, end: 22 };

export const meta: AnimMeta = {
  title: "바퀴 위의 점이 호를 따라 h만큼 가면 높이는 h cos x만큼 오른다 — 높이 sin x가 변하는 빠르기는 cos x",
  strand: "function",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "반지름 $1$인 관람차에서 각 $x$의 자리 P의 높이는 $\\sin x$예요." },
    { at: T.step, caption: "P가 호를 따라 아주 조금 $h$만큼 가요. 확대하면 그 길은 반지름에 수직인 곧은 선이에요." },
    { at: T.rise, caption: "그 선은 세로선과 각 $x$를 이뤄요. 올라간 높이는 약 $h\\cos x$, 오르는 빠르기는 $\\cos x$예요." },
    { at: T.around, caption: "한 바퀴 돌며 위로 가는 빠르기를 분홍으로 그려요. 가운데 높이를 올라갈 때 가장 크고, 꼭대기·바닥에서 $0$이에요." },
    { at: T.insight, caption: "분홍 그래프는 $y = \\cos x$예요. 그래서 $(\\sin x)' = \\cos x$예요." },
  ],
  still: T.end,
};

const DEG = Math.PI / 180;
const X0 = 35 * DEG; // 확대해 볼 자리
const O: Pt = [112, 152];
const R = 88;
const V = 58; // 바퀴 위 속도 화살표의 길이(빠르기 1)

/* 확대 창 */
const MAG: Pt = [350, 150];
const MAG_R = 92;
const HYP = 100; // 확대한 h의 길이
const S: Pt = [395, 195]; // 출발(P)
const E: Pt = [S[0] - HYP * Math.sin(X0), S[1] - HYP * Math.cos(X0)]; // h만큼 간 곳
const CORNER: Pt = [E[0], S[1]];

/* 오른쪽 그래프 */
const G = coordWindow({ x: [0, 2 * Math.PI], y: [-1, 1], box: [240, 90, 214, 120] });

export default function H3TrigWheelRise({ t }: AnimProps) {
  const magIn = seg(t, 3.7, 4.2) * (1 - seg(t, 12.6, 12.9));
  const stepP = seg(t, 4.6, 6.4);
  const riseIn = seg(t, 8.2, 8.7);
  const angleQ = seg(t, 9.0, 9.4);
  const graphIn = seg(t, 12.9, 13.3);
  const insight = seg(t, 18.2, 18.7);

  // 바퀴 위 P의 각: 처음에는 35°, 한 바퀴 장면에서는 0 → 2π
  const around = t >= 12.9;
  const run = 2 * Math.PI * seg(t, 13.4, 17.4, ease.linear);
  const x = around ? run : X0;
  const pOp = around ? seg(t, 12.9, 13.2) : 1 - seg(t, 12.6, 12.9);
  const P = polar(O, R, x);
  const foot: Pt = [P[0], O[1]];
  const vel: Pt = [P[0] - V * Math.sin(x), P[1] - V * Math.cos(x)]; // 접선 방향(반시계)
  const up: Pt = [P[0], P[1] - V * Math.cos(x)];

  const dir = [Math.sin(X0), Math.cos(X0)]; // E → S 방향(화면)
  const toO: Pt = [-Math.cos(X0), Math.sin(X0)]; // S에서 중심 쪽(화면)

  return (
    <g>
      {/* ── 바퀴 ── */}
      <circle cx={O[0]} cy={O[1]} r={R} style={{ fill: "none", stroke: C.inkSoft, strokeWidth: 2.5 }} />
      <line x1={O[0] - R - 10} x2={O[0] + R + 10} y1={O[1]} y2={O[1]} style={{ stroke: C.line, strokeWidth: 1.5, strokeDasharray: "4 4" }} />
      <circle cx={O[0]} cy={O[1]} r={4} style={{ fill: C.inkSoft }} />
      <Fade show={pOp}>
        <Line from={O} to={P} color={C.inkSoft} width={2} />
        <Line from={foot} to={P} color={C.function} width={4.5} />
        {x > 0.05 && x < 2 * Math.PI - 0.05 && <path d={arcPath(O, 24, 0, x)} fill="none" style={{ stroke: C.algebra, strokeWidth: 2.5 }} />}
        {!around && (
          <>
            <MathLabel tex="x" x={polar(O, 36, X0 / 2)[0]} y={polar(O, 36, X0 / 2)[1]} size={20} color={C.algebra} />
            <MathLabel tex="\sin x" x={foot[0] + 8} y={(foot[1] + P[1]) / 2} size={20} anchor="start" color={C.function} />
            <Label x={P[0] + 6} y={P[1] - 14} size={20} anchor="start">
              P
            </Label>
          </>
        )}
        {around && (
          <>
            {Math.abs(Math.cos(x)) > 0.08 && <Arrow from={P} to={up} color={C.data} width={5} />}
            <Arrow from={P} to={vel} color={C.number} width={2.5} />
          </>
        )}
        <circle cx={P[0]} cy={P[1]} r={6} style={{ fill: C.ink, stroke: C.paper, strokeWidth: 2 }} />
      </Fade>
      <Fade show={graphIn}>
        <Label x={O[0]} y={O[1] - R - 16} size={18} color={C.inkSoft}>
          꼭대기
        </Label>
        <Label x={O[0]} y={O[1] + R + 16} size={18} color={C.inkSoft}>
          바닥
        </Label>
      </Fade>

      {/* ── 확대 창 ── */}
      <Fade show={magIn}>
        <circle cx={P[0]} cy={P[1]} r={13} style={{ fill: "none", stroke: C.inkSoft, strokeWidth: 2.5 }} />
        <Line from={[P[0] + 12, P[1] - 4]} to={[MAG[0] - MAG_R * 0.94, MAG[1] - MAG_R * 0.34]} color={C.inkSoft} width={1.8} />
        <circle cx={MAG[0]} cy={MAG[1]} r={MAG_R} style={{ fill: C.surface, stroke: C.inkSoft, strokeWidth: 2.5 }} />
        {/* 바퀴의 테(확대하면 곧은 선) */}
        <Line from={[S[0] + 22 * dir[0], S[1] + 22 * dir[1]]} to={[E[0] - 26 * dir[0], E[1] - 26 * dir[1]]} color={C.inkFaint} width={2} />
        {/* 반지름 쪽과 직각 */}
        <Line from={S} to={[S[0] + 50 * toO[0], S[1] + 50 * toO[1]]} color={C.inkSoft} width={2} dashed />
        <polyline
          points={[
            [S[0] + 12 * toO[0], S[1] + 12 * toO[1]],
            [S[0] + 12 * toO[0] - 12 * dir[0], S[1] + 12 * toO[1] - 12 * dir[1]],
            [S[0] - 12 * dir[0], S[1] - 12 * dir[1]],
          ]
            .map((p) => p.join(","))
            .join(" ")}
          fill="none"
          style={{ stroke: C.inkSoft, strokeWidth: 1.8 }}
        />
        <Label x={S[0] + 50 * toO[0] - 6} y={S[1] + 50 * toO[1] - 2} size={18} anchor="end" color={C.inkSoft}>
          O 쪽
        </Label>
        {/* 간 길 h */}
        <Line from={S} to={[S[0] - HYP * dir[0] * stepP, S[1] - HYP * dir[1] * stepP]} color={C.number} width={5} />
        <Fade show={seg(t, 6.2, 6.5)}>
          <MathLabel tex="h" x={(S[0] + E[0]) / 2 + 14} y={(S[1] + E[1]) / 2 - 8} size={22} color={C.number} />
        </Fade>
        <circle cx={S[0] - HYP * dir[0] * stepP} cy={S[1] - HYP * dir[1] * stepP} r={5.5} style={{ fill: C.ink, stroke: C.paper, strokeWidth: 2 }} />

        {/* 올라간 높이 */}
        <Fade show={riseIn}>
          <Line from={S} to={CORNER} color={C.inkFaint} width={1.8} dashed />
          <Line from={CORNER} to={E} color={C.data} width={5} />
          <MathLabel tex="h\cos x" x={CORNER[0] - 8} y={(CORNER[1] + E[1]) / 2} size={22} anchor="end" color={C.data} />
        </Fade>
        <Fade show={angleQ}>
          <path d={arcPath(E, 26, -Math.PI / 2, -Math.PI / 2 + X0)} fill="none" style={{ stroke: C.algebra, strokeWidth: 2.5 }} />
          <MathLabel tex="x" x={polar(E, 40, -Math.PI / 2 + X0 / 2)[0]} y={polar(E, 40, -Math.PI / 2 + X0 / 2)[1]} size={20} color={C.algebra} />
        </Fade>
      </Fade>

      {/* ── 그래프: 높이 sin x(파랑)와 위로 가는 빠르기(분홍) ── */}
      <Fade show={graphIn}>
        <Arrow from={[G.left, G.Y(0)]} to={[G.right + 10, G.Y(0)]} color={C.inkSoft} width={2} headSize={9} />
        <line x1={G.left} x2={G.left} y1={G.Y(1) - 10} y2={G.Y(-1) + 10} style={{ stroke: C.inkSoft, strokeWidth: 2 }} />
        <MathLabel tex="x" x={G.right + 8} y={G.Y(0) - 10} size={20} anchor="end" valign="bottom" color={C.inkSoft} />
        <Plot win={G} f={Math.sin} color={C.function} width={2.5} opacity={0.55} />
        <MathLabel tex="y = \sin x" x={G.X(Math.PI / 2)} y={G.Y(1) - 18} size={20} color={C.function} />
        {run > 0.02 && <Plot win={G} f={Math.cos} to={Math.min(run, 2 * Math.PI)} color={C.data} width={3.5} />}
        {around && run > 0 && (
          <>
            <circle cx={G.X(run)} cy={G.Y(Math.sin(run))} r={5} style={{ fill: C.function, stroke: C.paper, strokeWidth: 2 }} />
            <circle cx={G.X(run)} cy={G.Y(Math.cos(run))} r={6} style={{ fill: C.data, stroke: C.paper, strokeWidth: 2 }} />
          </>
        )}
      </Fade>
      <Fade show={graphIn * (1 - insight)}>
        <Arrow from={[262, 244]} to={[290, 244]} color={C.number} width={2.5} />
        <Label x={298} y={244} size={18} anchor="start" color={C.inkSoft}>
          P가 가는 쪽
        </Label>
        <Arrow from={[262, 272]} to={[290, 272]} color={C.data} width={5} />
        <Label x={298} y={272} size={18} anchor="start" color={C.inkSoft}>
          위로 가는 빠르기
        </Label>
      </Fade>
      <Fade show={insight}>
        <MathLabel tex="y = \cos x" x={G.X((7 * Math.PI) / 4)} y={G.Y(1) - 18} size={20} color={C.data} />
        <Panel x={300} y={232} w={160} h={50} />
        <MathLabel tex="(\sin x)' = \cos x" x={380} y={257} size={24} />
      </Fade>
    </g>
  );
}
