/**
 * 고3 이차곡선의 접선 — 직선을 밀어 스치는 순간(touch).
 * 위: 타원 x²/12 + y²/4 = 1과 직선 y = x + k. 아래: 직선의 식을 넣어 정리한 이차식 y = 4x² + 6kx + 3k² − 12의 그래프.
 * 두 그림은 가로(x) 눈금을 같이 써서, 위의 분홍 교점에서 내린 점선이 아래 그래프의 근에 닿는다.
 *   근: x = (−3k ± √(48 − 3k²))/4, D/4 = 48 − 3k².
 * k를 0 → 3.5 → 4로 밀면 두 교점과 두 근이 함께 가까워지다 k = 4에서 접점 (−3, 1), 중근 x = −3으로 겹친다.
 * 4.7까지 더 밀면 둘 다 없어지고(D < 0), 다시 4로 돌아와 "스치는 순간 = 중근 = D = 0"으로 맺는다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Dot, Fade, Label, Line, MathLabel, coordWindow, lerp, pathOf, r2, seg } from "@/anims/kit";

/** 장면 시각(초) */
const T = { intro: 0, roots: 3.0, slide: 6.4, touch: 10.2, beyond: 13.4, insight: 16.0, end: 19.6 };

export const meta: AnimMeta = {
  title: "직선 y = x + k를 밀어 타원과 만나는 두 점이 한 점으로 겹치는 순간, 대입한 이차식은 중근을 가지고 판별식이 0이다",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.intro, caption: "직선 $y = x + k$를 타원의 식에 넣은 이차식의 그래프를 아래에 그려요." },
    { at: T.roots, caption: "직선과 타원이 만나는 두 점의 $x$좌표가 아래 그래프가 $x$축과 만나는 두 근이에요." },
    { at: T.slide, caption: "$k$를 키우면 직선이 위로 밀려요. 두 점이 가까워지고 아래 두 근도 함께 가까워져요." },
    { at: T.touch, caption: "$k = 4$에서 두 점이 한 점으로 겹쳐요. 아래 그래프도 $x$축에 닿기만 해요." },
    { at: T.beyond, caption: "더 밀면 직선은 타원과 만나지 않고, 아래 그래프도 $x$축과 만나지 않아요." },
    { at: T.insight, caption: "스치는 순간은 두 근이 겹친 중근일 때, 곧 판별식 $D = 0$일 때예요." },
  ],
  still: T.end,
  size: [480, 330],
};

const AA = 12;
const BB = 4;
const XR: [number, number] = [-5.6, 7.0];
/** 위: 타원과 직선(같은 눈금) */
const G = coordWindow({ x: XR, y: [-2.3, 2.4], box: [13.2, 8, 453.6, 169.2], equal: true });
/** 아래: 대입한 이차식(가로 눈금은 위와 같다) */
const Q_TOP = 16;
const H = coordWindow({ x: XR, y: [-13.5, Q_TOP], box: [13.2, 196, 453.6, 128] });

const BLUE = C.function;
const GREEN = C.geometry;
const PURPLE = C.algebra;
const PINK = C.data;
/** 스치는 순간(만나는 점 1개 · D = 0) 강조 — 맞음/틀림이 아니라 "지금 볼 것"이라 gold */
const HOT = C.gold;

/** 직선 y = x + k를 넣은 이차식 4x² + 6kx + 3k² − 12 */
const quad = (k: number) => (x: number) => 4 * x * x + 6 * k * x + 3 * k * k - 12;
/** D/4 = 48 − 3k² (0 근처는 0으로) */
const quarterD = (k: number) => {
  const d = 48 - 3 * k * k;
  return Math.abs(d) < 1e-6 ? 0 : d;
};
/** 근(= 교점의 x좌표) */
const rootsOf = (k: number): number[] => {
  const d = quarterD(k);
  if (d < 0) return [];
  if (d === 0) return [(-3 * k) / 4];
  const s = Math.sqrt(d);
  return [(-3 * k - s) / 4, (-3 * k + s) / 4];
};

const fmtK = (k: number) => {
  const v = Math.round(k * 10) / 10;
  return Number.isInteger(v) ? String(v) : v.toFixed(1);
};

export default function H3ConicTangentMerge({ t }: AnimProps) {
  // 장면 1: 타원은 처음부터, 직선과 아래 그래프를 그린다
  const lineIn = seg(t, 0.3, 1.0);
  const quadIn = seg(t, 1.2, 2.2);
  // 장면 2: 교점 → 점선 → 근
  const ptsIn = seg(t, 3.2, 3.5);
  const dropIn = seg(t, 3.6, 4.3);
  const rootIn = seg(t, 4.3, 4.6);
  const readIn = seg(t, 4.6, 5.0);
  // 장면 3~6: k를 민다
  const k = 3.5 * seg(t, 6.6, 9.6) + 0.5 * seg(t, 10.4, 11.6) + 0.7 * seg(t, 13.6, 14.8) - 0.7 * seg(t, 16.2, 17.2);
  // 장면 6: 중근 이름표
  const doubleIn = seg(t, 17.3, 17.7);

  const d4 = quarterD(k);
  const xs = rootsOf(k);
  const count = xs.length;
  /** 접할 때 직선을 굵게 */
  const touch = Math.max(0, 1 - Math.abs(k - 4) / 0.08);

  // 직선: 위 그림 안쪽만
  const xa = Math.max(XR[0], G.y[0] - k);
  const xb = Math.min(XR[1], G.y[1] - k);

  // 아래 그래프: 그림 위쪽 끝(Q_TOP)까지만
  const f = quad(k);
  const xv = (-3 * k) / 4;
  const minV = f(xv);
  const half = Math.sqrt(Math.max(0, (Q_TOP - minV) / 4));
  const q0 = xv - half;
  const q1 = q0 + 2 * half * quadIn;

  const ellipse = pathOf(
    Array.from({ length: 121 }, (_, i) => {
      const th = (2 * Math.PI * i) / 120;
      return G.P(Math.sqrt(AA) * Math.cos(th), Math.sqrt(BB) * Math.sin(th));
    }),
  );

  const countColor = count === 1 ? HOT : C.ink;
  const dTex = d4 > 0 ? "D > 0" : d4 === 0 ? "D = 0" : "D < 0";

  return (
    <g>
      {/* 위: 축 */}
      <line x1={r2(G.left)} y1={r2(G.Y(0))} x2={r2(G.right)} y2={r2(G.Y(0))} style={{ stroke: C.line, strokeWidth: 1.5 }} />
      <line x1={r2(G.X(0))} y1={r2(G.top)} x2={r2(G.X(0))} y2={r2(G.bottom)} style={{ stroke: C.line, strokeWidth: 1.5 }} />
      {/* 아래: 축 */}
      <line x1={r2(H.left)} y1={r2(H.Y(0))} x2={r2(H.right)} y2={r2(H.Y(0))} style={{ stroke: C.inkFaint, strokeWidth: 1.5 }} />
      <line x1={r2(H.X(0))} y1={r2(H.top)} x2={r2(H.X(0))} y2={r2(H.bottom)} style={{ stroke: C.line, strokeWidth: 1.5 }} />
      <MathLabel tex="x" x={H.right - 6} y={H.Y(0) + 16} size={18} anchor="end" color={C.inkSoft} />

      {/* 교점에서 근으로 내린 점선 */}
      <Fade show={dropIn * ptsIn}>
        {xs.map((x, i) => (
          <Line key={i} from={G.P(x, x + k)} to={H.P(x, 0)} color={PINK} width={1.6} dashed progress={dropIn} />
        ))}
      </Fade>

      {/* 타원 */}
      <path d={ellipse} fill="none" style={{ stroke: GREEN, strokeWidth: 3 }} />

      {/* 직선 y = x + k */}
      <Line from={G.P(xa, xa + k)} to={G.P(xb, xb + k)} color={BLUE} width={lerp(2.6, 3.8, touch)} progress={lineIn} />

      {/* 아래: 대입한 이차식 */}
      {quadIn > 0.001 ? (
        <path
          d={pathOf(Array.from({ length: 81 }, (_, i) => H.P(q0 + ((q1 - q0) * i) / 80, f(q0 + ((q1 - q0) * i) / 80))))}
          fill="none"
          strokeLinecap="round"
          style={{ stroke: PURPLE, strokeWidth: 3 }}
        />
      ) : null}

      {/* 교점과 근 */}
      <Fade show={ptsIn}>
        {xs.map((x, i) => (
          <Dot key={i} at={G.P(x, x + k)} r={6} color={PINK} />
        ))}
      </Fade>
      <Fade show={rootIn}>
        {xs.map((x, i) => (
          <Dot key={i} at={H.P(x, 0)} r={5} color={PINK} />
        ))}
      </Fade>

      {/* 중근 */}
      <Fade show={doubleIn}>
        <Label x={H.X(-3)} y={H.Y(0) + 22} size={18} color={PURPLE} weight="bold" halo>
          중근
        </Label>
      </Fade>

      {/* 읽는 값 */}
      <Fade show={readIn}>
        <MathLabel tex={`k = ${fmtK(k)}`} x={G.right - 4} y={G.Y(2.0)} size={22} anchor="end" color={BLUE} />
        <Label x={G.right - 4} y={G.Y(1.2)} size={18} anchor="end" color={countColor} weight={count === 1 ? "bold" : undefined}>
          {`만나는 점 ${count}개`}
        </Label>
        <Label x={H.right - 4} y={H.Y(11)} size={18} anchor="end" color={countColor} weight={count === 1 ? "bold" : undefined}>
          {`근 ${count}개`}
        </Label>
        <MathLabel tex={dTex} x={H.right - 4} y={H.Y(4)} size={22} anchor="end" color={d4 === 0 ? HOT : C.ink} />
      </Fade>
    </g>
  );
}
