/**
 * 고1 원과 직선의 위치 관계 — 대입하면 포물선이 나오는 까닭(substitute).
 * 직선 y = x + 3 위의 점 Q를 원의 식 x² + y² − 9에 넣은 값(= OQ² − 3²)을 아래 그래프에 같은 x로 찍는다.
 * 원 밖이면 양수, 원 위면 0, 원 안이면 음수 → 찍힌 점들이 포물선 2x² + 6x를 그리고, x축과 만나는 곳(−3, 0)이 교점의 x좌표.
 * OQ가 가장 짧은 곳은 수선의 발 H(−1.5, 1.5)라 꼭짓점의 높이는 d² − r² = −4.5.
 * 직선을 밀어 d = r(k = 3√2)이면 꼭짓점이 x축에 닿고(D = 0), d > r(k = 5)이면 뜬다(D < 0).
 * 색은 레슨의 위젯 CircleMeetGap과 같다: 직선 brand, 파란 틈 d, 초록 반지름 r, 분홍 교점, 파란 포물선.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Dot, Fade, Grid, Label, Line, MathLabel, Panel, RightAngle, alpha, arcPath, coordWindow, lerp, plotPath, seg } from "@/anims/kit";

/** 장면 시각(초) */
const T = { put: 0, trace: 3.5, zero: 8.5, low: 12, slide: 16, end: 20 };

export const meta: AnimMeta = {
  title: "직선 위의 점을 원의 식에 넣은 값을 찍으면 포물선이 되고, 그 꼭짓점의 높이가 d² − r²이라 판별식과 거리가 같은 답을 줘요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.put, caption: "직선 $y = x + 3$ 위의 점 Q를 원의 식에 넣은 값 $\\overline{OQ}^2 - 3^2$을 아래에 찍어요. 원 밖이면 양수예요." },
    { at: T.trace, caption: "Q가 원 안으로 들어가면 값이 음수예요. 값은 $x$의 이차식 $2x^2 + 6x$라 포물선을 그려요." },
    { at: T.zero, caption: "원 위에서는 값이 $0$이에요. 그래서 포물선이 $x$축과 만나는 곳이 교점의 $x$좌표예요." },
    { at: T.low, caption: "Q가 수선의 발에 오면 $\\overline{OQ}$가 가장 짧은 $d$가 돼요. 그래서 꼭짓점의 높이는 $d^2 - r^2$이에요." },
    { at: T.slide, caption: "$d = r$이면 꼭짓점이 $x$축에 닿고($D = 0$), $d > r$이면 떠요($D < 0$). 거리와 판별식이 같은 답을 줘요." },
  ],
  still: 18.1,
};

/* ───── 위: 원과 직선, 아래: 넣은 값의 그래프(가로 눈금이 같다) ───── */

const TW = coordWindow({ x: [-4.4, 3.4], y: [-3.3, 3.9], box: [8, 8, 172, 152], equal: true });
const BW = coordWindow({ x: [-4.4, 3.4], y: [-5.4, 6.6], box: [TW.left, 170, TW.right - TW.left, 122] });
const R = 3;
const O = TW.P(0, 0);
/** 초록 반지름: 직선에 수직인 방향(−1, 1)으로 */
const RB = TW.P(-R / Math.SQRT2, R / Math.SQRT2);
const K_TOUCH = R * Math.SQRT2;
/** 아래 그래프에 그릴 값의 위쪽 끝(창 안) */
const F_MAX = 6.08;
const Q_FROM = -3.8;
const Q_TO = 0.8;

/** 직선 y = x + k 위의 점을 x² + y² − 9에 넣은 값 */
const value = (x: number, k: number) => x * x + (x + k) * (x + k) - R * R;
/** 값이 F_MAX 이하인 x 구간 */
const visible = (k: number): [number, number] => {
  const s = Math.sqrt(Math.max(0, 2 * (F_MAX + R * R) - k * k));
  return [(-k - s) / 2, (-k + s) / 2];
};
/** 교점(값이 0인 곳)의 x좌표 */
const roots = (k: number): number[] => {
  const disc = 2 * R * R - k * k;
  if (disc < -1e-9) return [];
  if (Math.abs(disc) < 1e-6) return [-k / 2];
  const s = Math.sqrt(disc);
  return [(-k - s) / 2, (-k + s) / 2];
};
/** 직선 y = x + k를 위 창 안에서 자른 두 끝 */
function lineEnds(k: number): [[number, number], [number, number]] {
  const [x0, x1] = TW.x;
  const [y0, y1] = TW.y;
  const cand: [number, number][] = [
    [x0, x0 + k],
    [x1, x1 + k],
    [y0 - k, y0],
    [y1 - k, y1],
  ];
  const inside = cand.filter(([x, y]) => x >= x0 - 1e-9 && x <= x1 + 1e-9 && y >= y0 - 1e-9 && y <= y1 + 1e-9).sort((a, b) => a[0] - b[0]);
  const a = inside[0];
  const b = inside[inside.length - 1];
  return [TW.P(a[0], a[1]), TW.P(b[0], b[1])];
}

const BLUE = C.function;
const GREEN = C.geometry;
const PINK = C.data;

/* ───── 오른쪽 칸(아래 그래프의 부호 글자와 겹치지 않게 y 206 위에만) ───── */

const COL = { left: 200, right: 466, mid: 333 };
const ROW = { name: 28, expr: 58, oq: 90, sub: 122, quad: 154, low: 190, lowUp: 92 };
const TABLE = [
  { y: 128, d: "\\textcolor{function}{d} < \\textcolor{geometry}{r}", D: "D > 0", n: "두 점" },
  { y: 160, d: "\\textcolor{function}{d} = \\textcolor{geometry}{r}", D: "D = 0", n: "한 점" },
  { y: 192, d: "\\textcolor{function}{d} > \\textcolor{geometry}{r}", D: "D < 0", n: "0개" },
];
const TCOL = { d: 240, D: 334, n: 424 };
/** 아래 그래프의 부호 글자: x축 오른쪽 끝 옆 */
const SIGN_X = BW.right + 8;

export default function H1CircleLineValue({ t }: AnimProps) {
  // 1. 직선 위의 점 Q, 넣은 값 = OQ² − 3²을 아래에 찍기
  const oq = seg(t, 0.5, 1.0);
  const oqRow = seg(t, 1.0, 1.4);
  const drop = seg(t, 1.5, 2.1);
  const firstDot = seg(t, 2.1, 2.4);
  // 2. Q가 직선을 따라가며 포물선을 그린다
  const inSign = seg(t, 3.9, 4.3);
  const subRow = seg(t, 4.2, 4.6);
  const quadRow = seg(t, 5.2, 5.6);
  // 3. 값이 0인 곳 = 교점
  const meet = seg(t, 9.0, 9.3);
  const meetDrop = seg(t, 9.3, 9.9);
  const zeros = seg(t, 9.9, 10.2);
  const zeroRow = seg(t, 10.2, 10.6) * (1 - seg(t, 12.1, 12.4));
  // 4. Q가 수선의 발로 → 꼭짓점의 높이 d² − r²
  const dLine = seg(t, 13.8, 14.3);
  const foot = seg(t, 14.3, 14.6);
  const rBar = seg(t, 14.6, 15.1);
  const lowRow = seg(t, 15.1, 15.5);
  // 5. 직선을 밀면
  const old = 1 - seg(t, 16.0, 16.3);
  const lift = seg(t, 16.1, 16.5);
  const table = seg(t, 16.5, 16.9);
  const k = t < 18.4 ? lerp(3, K_TOUCH, seg(t, 17.0, 17.9)) : lerp(K_TOUCH, 5, seg(t, 18.4, 19.3));

  // Q: 1·2장은 직선을 따라 오른쪽으로, 3장에서 사라졌다가 4장에서 다시 나와 수선의 발로 간다(5장은 수선의 발을 따라간다)
  const hx = -k / 2; // 수선의 발 H(−k/2, k/2)
  const late = t >= T.low;
  const qx = late ? lerp(0.5, hx, seg(t, 12.6, 13.6)) : lerp(Q_FROM, Q_TO, seg(t, 3.8, 8.1));
  const qShow = late ? seg(t, 12.2, 12.5) : 1 - seg(t, 8.6, 8.9);
  const qLabel = late ? qShow * (1 - seg(t, 13.4, 13.7)) : qShow;
  const Q = TW.P(qx, qx + k);
  const qBottom: [number, number] = [Q[0], BW.Y(value(qx, k))];

  const [l0, l1] = lineEnds(k);
  const [v0, v1] = visible(k);
  const H = TW.P(hx, k / 2);
  const d = k / Math.SQRT2;
  const xs = roots(k);
  const row = Math.abs(d - R) < 0.01 ? 1 : d < R ? 0 : 2;
  const traced = t < T.zero;
  const dMid: [number, number] = [(O[0] + H[0]) / 2 + 9, (O[1] + H[1]) / 2 - 9];
  /** r 글자: 초록 막대와 x축 사이(움직이는 직선과 Q의 세로 점선을 피해서) */
  const rAt = TW.P(-1.1, 0.5);
  const lowY = lerp(ROW.low, ROW.lowUp, lift);

  return (
    <g>
      {/* 위: 원과 직선 */}
      <Grid win={TW} />
      <Line from={[TW.left, TW.Y(0)]} to={[TW.right, TW.Y(0)]} color={C.inkSoft} width={1.6} />
      <Line from={[TW.X(0), TW.top]} to={[TW.X(0), TW.bottom]} color={C.inkSoft} width={1.6} />
      <path d={arcPath(O, R * TW.ux, 0, 2 * Math.PI)} style={{ fill: alpha(GREEN, 0.07), stroke: C.ink, strokeWidth: 2.5 }} />
      <Line from={l0} to={l1} color={C.brand} width={3} />

      {/* 아래: 넣은 값의 그래프 */}
      {[-4, -3, -2, -1, 0, 1, 2, 3].map((x) => (
        <Line key={x} from={[BW.X(x), BW.top]} to={[BW.X(x), BW.bottom]} color={C.line} width={1} />
      ))}
      <Line from={[BW.left, BW.Y(0)]} to={[BW.right, BW.Y(0)]} color={C.inkSoft} width={2} />
      <Fade show={firstDot}>
        <Label x={SIGN_X} y={BW.Y(0) - 13} size={18} color={C.inkSoft} anchor="start">
          원 밖 (+)
        </Label>
      </Fade>
      <Fade show={inSign}>
        <Label x={SIGN_X} y={BW.Y(0) + 15} size={18} color={C.inkSoft} anchor="start">
          원 안 (−)
        </Label>
      </Fade>
      {traced ? (
        qx > Q_FROM + 1e-6 && <path d={plotPath(BW, (x) => value(x, 3), Q_FROM, qx)} fill="none" strokeLinecap="round" style={{ stroke: BLUE, strokeWidth: 2.8 }} />
      ) : (
        <path d={plotPath(BW, (x) => value(x, k), v0, v1)} fill="none" strokeLinecap="round" style={{ stroke: BLUE, strokeWidth: 2.8 }} />
      )}

      {/* 4·5. 수선(틈 d)과 반지름 r */}
      <Line from={O} to={RB} color={GREEN} width={7} opacity={0.5} progress={rBar} />
      <Fade show={qShow}>
        <Line from={O} to={Q} color={C.inkSoft} width={1.6} progress={late ? 1 : oq} />
      </Fade>
      <Line from={O} to={H} color={BLUE} width={2.6} dashed progress={dLine} />
      <Fade show={foot}>
        <RightAngle at={H} u={O} v={TW.P(hx + 1, k / 2 + 1)} size={9} color={BLUE} width={1.6} />
        <Label x={dMid[0]} y={dMid[1]} size={18} color={BLUE} weight="bold" halo>
          d
        </Label>
      </Fade>
      <Fade show={rBar}>
        <Label x={rAt[0]} y={rAt[1]} size={18} color={GREEN} weight="bold" halo>
          r
        </Label>
      </Fade>

      {/* 1·2·4·5. 점 Q와 넣은 값 */}
      <Fade show={qShow}>
        <Line from={Q} to={qBottom} color={C.inkSoft} width={1.4} dashed progress={late ? 1 : drop} />
        <Fade show={late ? 1 : firstDot}>
          <Dot at={qBottom} r={5} color={BLUE} />
        </Fade>
        <Dot at={Q} r={5.5} color={C.ink} />
      </Fade>
      <Fade show={qLabel}>
        <Label x={Q[0] + 9} y={Q[1] + 13} size={18} anchor="start" weight="bold" halo>
          Q
        </Label>
      </Fade>

      {/* 3·5. 교점과 값이 0인 곳(위에 겹쳐 그린다: 접할 때 한 점이 분홍으로 보이게) */}
      {xs.map((x, i) => (
        <g key={i}>
          <Line from={TW.P(x, x + k)} to={[BW.X(x), BW.Y(0)]} color={PINK} width={1.4} dashed progress={meetDrop} />
          <Fade show={meet}>
            <Dot at={TW.P(x, x + k)} r={5.5} color={PINK} />
          </Fade>
          <Fade show={zeros}>
            <Dot at={[BW.X(x), BW.Y(0)]} r={5.5} color={PINK} />
          </Fade>
        </g>
      ))}
      <Dot at={O} r={4.5} color={C.ink} />

      {/* 오른쪽 칸 */}
      <Label x={COL.mid} y={ROW.name} size={18} color={C.inkSoft}>
        Q를 원의 식에 넣은 값
      </Label>
      <MathLabel tex="x^2 + y^2 - 9" x={COL.mid} y={ROW.expr} size={22} anchor="middle" />
      <Fade show={old}>
        <Fade show={oqRow}>
          <MathLabel tex="= \overline{OQ}^2 - 3^2" x={COL.mid} y={ROW.oq} size={20} anchor="middle" />
        </Fade>
        <Fade show={subRow}>
          <MathLabel tex="= x^2 + (x + 3)^2 - 9" x={COL.mid} y={ROW.sub} size={20} anchor="middle" />
        </Fade>
        <Fade show={quadRow}>
          <MathLabel tex="= \textcolor{function}{2x^2 + 6x}" x={COL.mid} y={ROW.quad} size={22} anchor="middle" />
        </Fade>
      </Fade>
      <Fade show={zeroRow}>
        <Label x={COL.left} y={ROW.low} size={18} anchor="start">
          값이 0인 곳
        </Label>
        <MathLabel tex="x = \textcolor{data}{-3}, \ \textcolor{data}{0}" x={COL.right} y={ROW.low} size={20} anchor="end" />
      </Fade>
      <Fade show={lowRow}>
        <Label x={COL.left} y={lowY} size={18} anchor="start">
          꼭짓점의 높이
        </Label>
        <MathLabel tex="\textcolor{function}{d}^2 - \textcolor{geometry}{r}^2" x={COL.right} y={lowY} size={22} anchor="end" />
      </Fade>
      <Fade show={table}>
        {TABLE.map((r, i) => (
          <g key={i}>
            <Fade show={row === i ? 1 : 0}>
              <Panel x={COL.left - 2} y={r.y - 14} w={COL.right - COL.left + 4} h={28} fill={alpha(C.gold, 0.14)} stroke={alpha(C.gold, 0.6)} />
            </Fade>
            <MathLabel tex={r.d} x={TCOL.d} y={r.y} size={20} anchor="middle" />
            <MathLabel tex={r.D} x={TCOL.D} y={r.y} size={20} anchor="middle" />
            <Label x={TCOL.n} y={r.y} size={18}>
              {r.n}
            </Label>
          </g>
        ))}
      </Fade>
    </g>
  );
}
