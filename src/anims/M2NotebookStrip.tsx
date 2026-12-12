/**
 * 중2 평행선과 선분의 길이의 비 — 공책 줄로 종이 띠를 삼등분하는 까닭.
 * 공책 줄: y = 3, 2, 1, 0(간격 1)인 네 평행선.
 * 띠 1: 길이 4.2, 위 끝 (1, 3). 똑바로 세우면 아래 끝이 y = −1.2라 넷째 줄(y = 0)을 지나친다.
 *   위 끝을 중심으로 기울여 아래 끝을 y = 0에 맞추면 세로 기울기 cos φ = 3/4.2이고,
 *   줄과 만나는 점은 띠를 따라 1.4씩 떨어진 곳이다(각 줄이 띠를 따라 1.4 = 4.2/3씩 내려간 곳에 있으므로).
 *   첫 도막을 띠를 따라 1.4 밀면 두 끝이 정확히 한 칸(1)씩 내려가 다음 줄에 닿는다.
 * 띠 2: 길이 3.6, 위 끝 (6.9, 3), 반대쪽으로 기울여 cos φ = 3/3.6 — 도막은 1.2씩.
 * l(y = 3), m(y = 1), n(y = 0) 사이는 두 칸, 한 칸이라 두 띠 모두 2 : 1로 나뉜다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Dot, Fade, Label, Line, MathLabel, alpha, coordWindow, mix, pts, pulse, r2, seg, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { upright: 0, tilt: 3.5, slide: 7.5, second: 11.5, ratio: 15, end: 19 };

export const meta: AnimMeta = {
  title: "간격이 같은 공책 줄은 비스듬히 놓인 띠를 똑같은 길이로 나눠요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.upright, caption: "띠를 공책 줄에 똑바로 세우면 아래 끝이 넷째 줄을 지나쳐서 세 칸에 딱 맞지 않아요." },
    { at: T.tilt, caption: "위 끝을 첫째 줄에 댄 채 띠를 기울여 아래 끝을 넷째 줄에 맞추면, 가운데 두 줄이 띠를 세 도막으로 나눠요." },
    { at: T.slide, caption: "첫 도막을 띠를 따라 밀면 두 끝이 한 칸씩 내려가 다음 줄에 꼭 닿아요. 세 도막은 길이가 같아요." },
    { at: T.second, caption: "길이가 다른 띠를 다르게 기울여도, 간격이 같은 줄은 띠를 똑같은 길이로 나눠요." },
    { at: T.ratio, caption: "$l$, $m$, $n$ 사이가 두 칸, 한 칸이라 어느 띠든 $2 : 1$로 나뉘어요. 평행선은 선분을 같은 비로 나눠요." },
  ],
  still: T.end,
};

/* ───── 도형(수학 좌표, 줄 간격 = 1) ───── */

const W = coordWindow({ x: [-0.75, 7.75], y: [-1.35, 3.85], box: [8, 8, 464, 284], equal: true });
const P = (p: Pt): [number, number] => [r2(W.X(p[0])), r2(W.Y(p[1]))];
/** 화면에서 1만큼의 길이(px) */
const UNIT = W.X(1) - W.X(0);

const ROWS = [3, 2, 1, 0];
const X0 = -0.2;
const X1 = 7.5;

type Strip = { top: Pt; len: number; phi: number };
/** 띠의 방향(아래쪽): 세로에서 φ만큼 기운 단위벡터 */
const dirOf = (phi: number): Pt => [Math.sin(phi), -Math.cos(phi)];
/** 띠 위 길이 σ인 곳의 점 */
const at = (s: Strip, sigma: number): Pt => {
  const u = dirOf(s.phi);
  return [s.top[0] + u[0] * sigma, s.top[1] + u[1] * sigma];
};

const L1 = 4.2;
const L2 = 3.6;
const PHI1 = Math.acos(3 / L1);
const PHI2 = -Math.acos(3 / L2);
const TOP1: Pt = [1.0, 3];
const TOP2: Pt = [6.9, 3];

const STRIP_FILL = mix(C.surface, C.number, 0.2);
const LINE_BLUE = C.function;
const GOLD = C.gold;
const GOOD = C.good;
const HW = 0.19;

/** 띠(또는 띠의 한 도막): 길이 σ0 → σ1 부분을 너비 2·hw로 */
function Band({ s, s0, s1, hw = HW, fill, stroke, width = 1.6 }: { s: Strip; s0: number; s1: number; hw?: number; fill: string; stroke: string; width?: number }) {
  const a = at(s, s0);
  const b = at(s, s1);
  const n: Pt = [Math.cos(s.phi), Math.sin(s.phi)];
  const corners: Pt[] = [
    [a[0] + n[0] * hw, a[1] + n[1] * hw],
    [b[0] + n[0] * hw, b[1] + n[1] * hw],
    [b[0] - n[0] * hw, b[1] - n[1] * hw],
    [a[0] - n[0] * hw, a[1] - n[1] * hw],
  ];
  return <polygon points={pts(corners.map(P))} style={{ fill, stroke, strokeWidth: width }} />;
}

/** 같은 길이 표시: 도막 가운데에 띠를 가로지르는 짧은 금 k개 */
function Ticks({ s, s0, s1, k }: { s: Strip; s0: number; s1: number; k: number }) {
  const m = at(s, (s0 + s1) / 2);
  const [cx, cy] = P(m);
  const u = dirOf(s.phi);
  // 화면 좌표의 방향(y가 아래로)
  const ux = u[0];
  const uy = -u[1];
  const half = HW * UNIT + 5;
  const out = [];
  for (let i = 0; i < k; i++) {
    const off = (i - (k - 1) / 2) * 6;
    const x = cx + ux * off;
    const y = cy + uy * off;
    out.push(<line key={i} x1={r2(x - uy * half)} y1={r2(y + ux * half)} x2={r2(x + uy * half)} y2={r2(y - ux * half)} strokeLinecap="round" style={{ stroke: C.ink, strokeWidth: 2.4 }} />);
  }
  return <g>{out}</g>;
}

/** 띠에서 높이 y0(위 줄)부터 y1(아래 줄)까지의 부분: 띠 옆(side = −1 왼쪽, 1 오른쪽)에 나란한 선으로 묶고 이름을 단다.
 *  옆으로만 밀어서 묶는 선의 두 끝이 두 줄의 높이에 그대로 있다. 이름은 높이 labelY(기본: 가운데)에. */
function Part({ s, y0, y1, side, tex, color, labelY = (y0 + y1) / 2 }: { s: Strip; y0: number; y1: number; side: number; tex: string; color: string; labelY?: number }) {
  const c = Math.cos(s.phi);
  const dx = side * (HW / c + 0.3);
  const a = at(s, (s.top[1] - (y0 - 0.1)) / c);
  const b = at(s, (s.top[1] - (y1 + 0.1)) / c);
  const m = at(s, (s.top[1] - labelY) / c);
  const [lx, ly] = P([m[0] + dx + side * 0.32, m[1]]);
  return (
    <g>
      <Line from={P([a[0] + dx, a[1]])} to={P([b[0] + dx, b[1]])} color={color} width={2.6} />
      <MathLabel tex={tex} x={lx} y={ly} size={24} color={color} />
    </g>
  );
}

export default function M2NotebookStrip({ t }: AnimProps) {
  // 1~2. 똑바로 세운 띠를 기울이기
  const tilt1 = seg(t, 3.9, 6.0);
  const s1: Strip = { top: TOP1, len: L1, phi: PHI1 * tilt1 };
  const cuts1 = seg(t, 6.2, 6.6);
  const landEnd = pulse(t, 6.0, 0.6);
  // 3. 첫 도막 밀기
  const piece = L1 / 3;
  const copyIn = seg(t, 7.7, 8.0) * (1 - seg(t, 10.9, 11.2));
  const sigma = piece * (seg(t, 8.1, 9.0) + seg(t, 9.6, 10.5));
  const land2 = pulse(t, 9.0, 0.6);
  const land3 = pulse(t, 10.5, 0.6);
  const tick1 = seg(t, 7.8, 8.1);
  const tick2 = seg(t, 9.0, 9.3);
  const tick3 = seg(t, 10.5, 10.8);
  // 4. 다른 띠
  const in2 = seg(t, 11.8, 12.1);
  const tilt2 = seg(t, 12.1, 13.3);
  const s2: Strip = { top: TOP2, len: L2, phi: PHI2 * tilt2 };
  const cuts2 = seg(t, 13.4, 13.8);
  // 5. l, m, n과 비
  const helperOut = seg(t, 15.3, 15.7);
  const names = seg(t, 15.3, 15.7);
  const ab = seg(t, 15.9, 16.3);
  const ab2 = seg(t, 16.4, 16.8);
  const row = seg(t, 17.0, 17.5);

  const piece2 = L2 / 3;
  const lineColor = (y: number) => (y === 2 ? mix(LINE_BLUE, C.inkFaint, helperOut) : mix(LINE_BLUE, C.ink, names * 0.35));

  return (
    <g strokeLinejoin="round">
      {/* 공책 줄 */}
      {ROWS.map((y) => (
        <Line key={y} from={P([X0, y])} to={P([X1, y])} color={lineColor(y)} width={y === 2 ? 2 - 0.6 * helperOut : 2 + 0.6 * names} dashed={y === 2 && helperOut > 0.5} />
      ))}
      <Fade show={names}>
        <MathLabel tex="l" x={P([X0, 3])[0] - 16} y={P([X0, 3])[1]} size={24} />
        <MathLabel tex="m" x={P([X0, 1])[0] - 16} y={P([X0, 1])[1]} size={24} />
        <MathLabel tex="n" x={P([X0, 0])[0] - 16} y={P([X0, 0])[1]} size={24} />
      </Fade>

      {/* 띠 1 */}
      <Band s={s1} s0={0} s1={L1} fill={STRIP_FILL} stroke={C.inkSoft} />
      <Fade show={tick1}>
        <Ticks s={s1} s0={0} s1={piece} k={1} />
      </Fade>
      <Fade show={tick2}>
        <Ticks s={s1} s0={piece} s1={2 * piece} k={1} />
      </Fade>
      <Fade show={tick3}>
        <Ticks s={s1} s0={2 * piece} s1={L1} k={1} />
      </Fade>
      <Dot at={P(at(s1, 0))} r={4.5} />
      <Dot at={P(at(s1, L1))} r={4.5 + 2.5 * landEnd} color={tilt1 >= 1 ? C.ink : C.inkSoft} />
      <Fade show={cuts1}>
        <Dot at={P(at(s1, piece))} r={4.5 + 2.5 * land2} />
        <Dot at={P(at(s1, 2 * piece))} r={4.5 + 2.5 * land3} />
      </Fade>

      {/* 밀어 보는 첫 도막 */}
      <Fade show={copyIn}>
        <Band s={s1} s0={sigma} s1={sigma + piece} hw={HW * 1.3} fill={alpha(mix(C.surface, GOLD, 0.45), 0.75)} stroke={GOLD} width={2.6} />
        <Dot at={P(at(s1, sigma))} r={4} color={GOLD} />
        <Dot at={P(at(s1, sigma + piece))} r={4} color={GOLD} />
      </Fade>

      {/* 띠 2 */}
      <Fade show={in2}>
        <Band s={s2} s0={0} s1={L2} fill={STRIP_FILL} stroke={C.inkSoft} />
        <Dot at={P(at(s2, 0))} r={4.5} />
        <Dot at={P(at(s2, L2))} r={4.5} />
        <Fade show={cuts2}>
          <Ticks s={s2} s0={0} s1={piece2} k={2} />
          <Ticks s={s2} s0={piece2} s1={2 * piece2} k={2} />
          <Ticks s={s2} s0={2 * piece2} s1={L2} k={2} />
          <Dot at={P(at(s2, piece2))} r={4.5} />
          <Dot at={P(at(s2, 2 * piece2))} r={4.5} />
        </Fade>
      </Fade>

      {/* a, b와 a′, b′ */}
      <Fade show={ab}>
        {/* a, a′의 이름은 가운데(y = 2)에 두면 점선이 된 둘째 줄에 걸쳐서 그 위 칸 가운데에 */}
        <Part s={s1} y0={3} y1={1} side={-1} tex="a" color={GOOD} labelY={2.5} />
        <Part s={s1} y0={1} y1={0} side={-1} tex="b" color={GOOD} />
      </Fade>
      <Fade show={ab2}>
        <Part s={s2} y0={3} y1={1} side={1} tex="a'" color={GOOD} labelY={2.5} />
        <Part s={s2} y0={1} y1={0} side={1} tex="b'" color={GOOD} />
      </Fade>
      <Fade show={row}>
        <MathLabel tex="a : b = a' : b' = 2 : 1" x={240} y={28} size={24} color={GOOD} />
      </Fade>

      {/* 줄 이름 대신 첫 장면의 안내 */}
      <Fade show={1 - seg(t, 3.6, 3.9)}>
        <Label x={P(at(s1, L1))[0] + 20} y={P(at(s1, L1))[1] - 6} size={18} color={C.inkSoft} anchor="start">
          넷째 줄을 지나쳐요
        </Label>
      </Fade>
    </g>
  );
}
