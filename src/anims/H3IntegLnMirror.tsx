/**
 * 고3 여러 가지 함수의 적분 — '1/x의 부정적분은 왜 ln|x|인가'를 거울로 본다.
 * 파란 짧은 선 = 기울기 1/x 표지판(오른쪽 오르막, 왼쪽 내리막, 0 근처 가파름), 초록 = 표지판을 따라 걸은 길.
 * 1) 오른쪽 길 y = ln x는 표지판에 붙지만(x = 2에서 기울기 1/2) x < 0에는 길이 없다.
 * 2) 오른쪽 길을 y축에 비추면 기울기의 부호만 바뀐다(1/2 → −1/2). 왼쪽 표지판도 1/(−2) = −1/2로 부호만 반대.
 * 3) 두 길을 합친 y = ln|x|는 양쪽 표지판에 모두 붙는다 → ∫ 1/x dx = ln|x| + C.
 * 가로·세로 1의 길이가 같은 창(equal)이라 표지판의 기울기가 그대로 보인다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, Axes, C, Dot, Label, Line, MathLabel, Plot, coordWindow, labelWidth, measureTex, pts, r2, seg, stagger, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { field: 0, right: 3.2, mirror: 7.6, both: 12.4, end: 16.4 };

export const meta: AnimMeta = {
  title: "오른쪽 길 ln x를 y축에 비추면 왼쪽 표지판에도 붙어, 1/x의 부정적분은 ln|x| + C다",
  strand: "function",
  duration: T.end,
  chapters: [
    { at: T.field, caption: "표지판의 기울기는 $\\frac{1}{x}$예요. 오른쪽은 오르막, 왼쪽은 내리막이고 0 근처는 가팔라요." },
    { at: T.right, caption: "오른쪽 길 $y = \\ln x$는 표지판에 딱 붙어요. 그런데 $x < 0$에는 길이 없어요." },
    { at: T.mirror, caption: "길을 $y$축에 비추면 기울기는 부호만 바뀌어요. 왼쪽 표지판도 부호만 반대예요." },
    { at: T.both, caption: "두 길을 합친 $y = \\ln|x|$는 양쪽 표지판에 모두 붙어요." },
  ],
  still: T.end,
};

const W = coordWindow({ x: [-3.4, 3.4], y: [-2.7, 1.9], box: [10, 6, 460, 288], equal: true });
const f = (x: number) => 1 / x;
const LN_FROM = 0.068;
/** 표지판 자리 */
const XS = [-3, -2.5, -2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2, 2.5, 3];
const YS = [-2.5, -2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5];
const SIGN = 18;

/** 글자 뒤 바탕 [x, y, w, h] — 표지판이 글자 사이로 지나가 빼기 기호처럼 읽히지 않게 덮는다 */
type Box = [number, number, number, number];
const PAD = 5;
/** MathLabel(valign="axis")의 상자 */
function texBox(tex: string, size: number, x: number, y: number, anchor: "start" | "end"): Box {
  const m = measureTex(tex, size);
  const base = y + 0.25 * size;
  const x0 = anchor === "start" ? x : x - m.width;
  return [x0 - PAD, base - m.height - PAD, m.width + 2 * PAD, m.height + m.depth + 2 * PAD];
}
/** Label(가운데 맞춤)의 상자 */
function labelBox(text: string, size: number, x: number, y: number): Box {
  const w = labelWidth(text, size);
  return [x - w / 2 - 2 * PAD, y - size * 0.7 - PAD / 2, w + 4 * PAD, size * 1.4 + PAD];
}
/** 두 상자를 감싸는 상자 */
const union = (a: Box, b: Box): Box => {
  const x0 = Math.min(a[0], b[0]);
  const y0 = Math.min(a[1], b[1]);
  return [x0, y0, Math.max(a[0] + a[2], b[0] + b[2]) - x0, Math.max(a[1] + a[3], b[1] + b[3]) - y0];
};

const SLOPE_TEX = "\\text{기울기} = \\frac{1}{x}";
const NAME_TEX = "y = \\ln|x|";
const R_AT = "x = 2\\text{에서}";
const R_SLOPE = "\\text{기울기 }\\frac{1}{2}";
const L_AT = "x = -2\\text{에서}";
const L_SLOPE = "\\text{기울기 }-\\frac{1}{2}";
const BOX_SLOPE = texBox(SLOPE_TEX, 20, W.X(-3.3), W.Y(1.55), "start");
const BOX_NAME = texBox(NAME_TEX, 24, W.X(0.9), W.Y(1.5), "start");
const BOX_R = union(texBox(R_AT, 20, W.X(3.35), W.Y(-1.4), "end"), texBox(R_SLOPE, 20, W.X(3.35), W.Y(-2.05), "end"));
const BOX_L = union(texBox(L_AT, 20, W.X(-3.35), W.Y(-1.4), "start"), texBox(L_SLOPE, 20, W.X(-3.35), W.Y(-2.05), "start"));
const BOX_NONE = labelBox("여기엔 길이 없어요", 18, W.X(-1.7), W.Y(0.5));
const BOX_DOWN = labelBox("내리막", 18, W.X(-2.1), W.Y(-2.1));
const BOX_UP = labelBox("오르막", 18, W.X(2.1), W.Y(-2.1));

function Plate({ box, opacity = 1 }: { box: Box; opacity?: number }) {
  if (opacity <= 0.001) return null;
  const [x, y, w, h] = box;
  return <rect x={r2(x)} y={r2(y)} width={r2(w)} height={r2(h)} rx={8} opacity={r2(opacity)} style={{ fill: C.paper }} />;
}

/** (x, y)에 기울기 m인 짧은 선(장면 길이 len) */
function tick(x: number, y: number, m: number, len: number): [Pt, Pt] {
  const [cx, cy] = W.P(x, y);
  const k = len / 2 / Math.hypot(1, m);
  return [
    [cx - k, cy + m * k],
    [cx + k, cy - m * k],
  ];
}

/** 오른쪽 길(ln x)을 y축에 비춘 정도 p(0 = 그대로, 1 = 왼쪽으로 다 비침) */
function mirrored(p: number): Pt[] {
  const out: Pt[] = [];
  const n = 120;
  for (let i = 0; i <= n; i++) {
    const x = LN_FROM * Math.pow(3.3 / LN_FROM, i / n);
    out.push(W.P(x * (1 - 2 * p), Math.log(x)));
  }
  return out;
}

export default function H3IntegLnMirror({ t }: AnimProps) {
  const field = 0.6;
  const words = 1 - seg(t, T.right, T.right + 0.4);
  const draw = seg(t, T.right + 0.1, T.right + 1.9);
  const tanR = seg(t, T.right + 2, T.right + 2.5);
  const none = seg(t, T.right + 2.8, T.right + 3.3) * (1 - seg(t, T.mirror, T.mirror + 0.4));
  const flip = seg(t, T.mirror + 0.3, T.mirror + 2.3);
  const tanL = seg(t, T.mirror + 2.5, T.mirror + 3);
  const axisHi = seg(t, T.mirror, T.mirror + 0.4) * (1 - seg(t, T.both, T.both + 0.4));
  const pair = 1 - seg(t, T.both, T.both + 0.4);
  const name = seg(t, T.both + 2.6, T.both + 3.1);

  const P2: Pt = W.P(2, Math.log(2));
  const M2: Pt = W.P(-2, Math.log(2));

  return (
    <g>
      <Axes win={W} color={C.inkSoft} width={1.5} xLabel="x" yLabel="y" />
      {[-2, -1, 1, 2].map((k) => (
        <MathLabel key={k} tex={String(k)} x={W.X(k)} y={W.Y(0) + 15} size={18} color={C.inkSoft} valign="middle" />
      ))}
      {/* y축 = 거울 */}
      <Line from={W.P(0, W.y[0])} to={W.P(0, W.y[1])} color={C.ink} width={2.5} dashed opacity={r2(axisHi)} />

      {/* 표지판 */}
      <g opacity={field}>
        {XS.map((x) =>
          YS.map((y) => {
            const [a, b] = tick(x, y, f(x), SIGN);
            return <Line key={`${x},${y}`} from={a} to={b} color={C.function} width={2} />;
          }),
        )}
      </g>
      {/* 글자 뒤 바탕(표지판 위, 길 아래) */}
      <Plate box={BOX_SLOPE} />
      <Plate box={BOX_DOWN} opacity={words} />
      <Plate box={BOX_UP} opacity={words} />
      <Plate box={BOX_NONE} opacity={none} />
      <Plate box={BOX_R} opacity={tanR * pair} />
      <Plate box={BOX_L} opacity={tanL * pair} />
      <Plate box={BOX_NAME} opacity={name} />
      <g opacity={r2(words)}>
        <Label x={W.X(2.1)} y={W.Y(-2.1)} size={18} color={C.function}>
          오르막
        </Label>
        <Label x={W.X(-2.1)} y={W.Y(-2.1)} size={18} color={C.function}>
          내리막
        </Label>
      </g>
      <MathLabel tex={SLOPE_TEX} x={W.X(-3.3)} y={W.Y(1.55)} size={20} anchor="start" color={C.function} />

      {/* 오른쪽 길 */}
      <Plot win={W} f={Math.log} from={LN_FROM} to={3.3} progress={draw} color={C.geometry} width={3.5} />
      {/* 비추는 길 */}
      {flip > 0.001 && <polyline points={pts(mirrored(flip))} fill="none" strokeLinejoin="round" style={{ stroke: C.geometry, strokeWidth: 3.5 }} />}
      <Label x={W.X(-1.7)} y={W.Y(0.5)} size={18} color={C.inkSoft} opacity={r2(none)}>
        여기엔 길이 없어요
      </Label>

      {/* x = 2, x = −2의 표지판 비교 */}
      {tanR > 0.001 && (
        <g opacity={r2(tanR * pair)}>
          <Line from={tick(2, Math.log(2), 0.5, 64)[0]} to={tick(2, Math.log(2), 0.5, 64)[1]} color={C.function} width={4} />
          <Dot at={P2} r={6} color={C.geometry} />
          <MathLabel tex={R_AT} x={W.X(3.35)} y={W.Y(-1.4)} size={20} anchor="end" color={C.ink} />
          <MathLabel tex={R_SLOPE} x={W.X(3.35)} y={W.Y(-2.05)} size={20} anchor="end" color={C.ink} />
        </g>
      )}
      {tanL > 0.001 && (
        <g opacity={r2(tanL * pair)}>
          <Line from={tick(-2, Math.log(2), -0.5, 64)[0]} to={tick(-2, Math.log(2), -0.5, 64)[1]} color={C.function} width={4} />
          <Dot at={M2} r={6} color={C.geometry} />
          <MathLabel tex={L_AT} x={W.X(-3.35)} y={W.Y(-1.4)} size={20} anchor="start" color={C.ink} />
          <MathLabel tex={L_SLOPE} x={W.X(-3.35)} y={W.Y(-2.05)} size={20} anchor="start" color={C.ink} />
          <Arrow from={[P2[0] - 14, P2[1] - 22]} to={[M2[0] + 14, M2[1] - 22]} color={C.inkSoft} width={2} bend={-0.18} dashed />
        </g>
      )}

      {/* 양쪽 모두 붙는다 */}
      {XS.map((x, i) => {
        const k = stagger(t, T.both + 0.4, 0.15, 0.4, i);
        if (k < 0.001) return null;
        const y = Math.log(Math.abs(x));
        const [a, b] = tick(x, y, f(x), 40);
        return (
          <g key={x} opacity={r2(k)}>
            <Line from={a} to={b} color={C.function} width={3.5} />
            <Dot at={W.P(x, y)} r={4} color={C.geometry} />
          </g>
        );
      })}
      <MathLabel tex={NAME_TEX} x={W.X(0.9)} y={W.Y(1.5)} size={24} anchor="start" color={C.geometry} opacity={r2(name)} />
    </g>
  );
}
