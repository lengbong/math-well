/**
 * 중3 곱셈 공식 — 넓어진 꽃밭 (x + 2)(x + 3).
 * 한 변이 x인 정사각형 꽃밭의 가로를 2, 세로를 3 늘리면 네 조각이 된다:
 * x × x = x², (가로 x) × (세로 3) = 3x, (가로 2) × (세로 x) = 2x, 모서리 2 × 3 = 6.
 * 앞끼리·뒤끼리만 곱한 x² + 6은 두 띠(2x, 3x)를 빠뜨린다. 네 조각을 모두 더해 x² + 3x + 2x + 6 = x² + 5x + 6.
 * 색은 레슨 위젯(QuadTileRectangle)과 같게: x² 보라, x 막대 파랑, 1 타일 금색. 수 1 = 25, x = 134(정수배가 아니게).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Fade, Line, MathLabel, ease, measureTex, mix, pulse, seg } from "@/anims/kit";

/** 장면 시각(초) */
const T = { square: 0, wide: 3, tall: 7, miss: 11, sum: 14.5, end: 19 };

export const meta: AnimMeta = {
  title: "한 변이 x인 정사각형 꽃밭을 가로 2, 세로 3 늘리면 x², 2x, 3x, 6 네 조각이 생겨 넓이가 x² + 5x + 6이에요",
  strand: "algebra",
  duration: T.end,
  chapters: [
    { at: T.square, caption: "한 변이 $x$ m인 정사각형 꽃밭이에요. 넓이는 $x^2$이에요." },
    { at: T.wide, caption: "가로를 $2$ m 늘리면 오른쪽에 가로 $2$, 세로 $x$인 띠가 붙어요. 넓이는 $2x$예요." },
    { at: T.tall, caption: "세로를 $3$ m 늘리면 아래에도 띠가 붙어요. $x$ 아래는 $3x$, 모서리는 $2 \\times 3 = 6$이에요." },
    { at: T.miss, caption: "$x^2 + 6$만 세면 두 띠 $2x$, $3x$가 빠져요. 새 꽃밭은 네 조각이에요." },
    { at: T.sum, caption: "네 조각을 모두 더하고 동류항을 모으면 $x^2 + 5x + 6$이에요." },
  ],
  still: T.end,
};

/* ───── 자리 ───── */

const U = 25; // 수 1
const XL = 134; // x
const X0 = 66; // 꽃밭 왼쪽
const Y0 = 50; // 꽃밭 위
const XM = X0 + XL; // x와 2의 경계
const YM = Y0 + XL; // x와 3의 경계
const XR = XM + 2 * U; // 오른쪽 끝
const YB = YM + 3 * U; // 아래 끝
const EQ = 280; // 오른쪽 식의 왼쪽 끝
const EQ_Y = [96, 140, 184];
const WRONG_W = measureTex("x^2 + 6", 26).width;

const SQ = C.algebra;
const BAR = C.function;
const ONE = C.gold;
const fillOf = (c: string) => mix(C.surface, c, 0.24);

function Cell({ x, y, w, h, color, opacity }: { x: number; y: number; w: number; h: number; color: string; opacity?: number }) {
  if (w <= 0.5 || h <= 0.5) return null;
  return <rect x={x} y={y} width={w} height={h} opacity={opacity} style={{ fill: fillOf(color), stroke: color, strokeWidth: 2 }} />;
}

export default function M3GardenExpand({ t }: AnimProps) {
  // 2. 가로 +2
  const wide = seg(t, T.wide + 0.3, T.wide + 1.5);
  const wideSplit = seg(t, T.wide + 1.5, T.wide + 1.9);
  const twoTop = seg(t, T.wide + 1.6, T.wide + 2.0, ease.out);
  const twoX = seg(t, T.wide + 1.9, T.wide + 2.3, ease.out);
  // 3. 세로 +3
  const tall = seg(t, T.tall + 0.3, T.tall + 1.5);
  const tallSplit = seg(t, T.tall + 1.5, T.tall + 2.0);
  const threeLeft = seg(t, T.tall + 1.6, T.tall + 2.0, ease.out);
  const threeX = seg(t, T.tall + 2.0, T.tall + 2.4, ease.out);
  const six = seg(t, T.tall + 2.3, T.tall + 2.7, ease.out);
  // 4. 두 띠가 빠지면
  const dim = seg(t, T.miss + 0.3, T.miss + 0.7) - seg(t, T.miss + 1.6, T.miss + 2.0);
  const wrong = seg(t, T.miss + 0.5, T.miss + 0.9, ease.out) * (1 - seg(t, T.sum + 0.1, T.sum + 0.4));
  const strike = seg(t, T.miss + 2.0, T.miss + 2.4);
  const back = pulse(t, T.miss + 2.0, 0.8);
  // 5. 모두 더하기
  const eq1 = seg(t, T.sum + 0.5, T.sum + 0.9, ease.out);
  const eq2 = seg(t, T.sum + 1.1, T.sum + 1.5, ease.out);
  const eq3 = seg(t, T.sum + 1.9, T.sum + 2.3, ease.out);

  const strip = 1 - 0.75 * dim; // 두 띠의 진하기
  const w2 = 2 * U * wide;
  const h3 = 3 * U * tall;
  const inner = { stroke: mix(C.surface, BAR, 0.6), strokeWidth: 1.4 };
  const innerOne = { stroke: mix(C.surface, ONE, 0.65), strokeWidth: 1.4 };

  return (
    <g>
      {/* 네 조각 */}
      <Cell x={X0} y={Y0} w={XL} h={XL} color={SQ} />
      <Cell x={XM} y={Y0} w={w2} h={XL} color={BAR} opacity={strip} />
      <Cell x={X0} y={YM} w={XL} h={h3} color={BAR} opacity={strip} />
      <Cell x={XM} y={YM} w={w2 > 0.5 ? 2 * U : 0} h={h3} color={ONE} />

      {/* 막대·타일 나누는 선 */}
      <g opacity={strip}>
        <Line from={[XM + U, Y0]} to={[XM + U, YM]} color={inner.stroke} width={inner.strokeWidth} progress={wideSplit} />
        {[1, 2].map((k) => (
          <Line key={`r${k}`} from={[X0, YM + k * U]} to={[XM, YM + k * U]} color={inner.stroke} width={inner.strokeWidth} progress={tallSplit} />
        ))}
      </g>
      <Line from={[XM + U, YM]} to={[XM + U, YB]} color={innerOne.stroke} width={innerOne.strokeWidth} progress={tallSplit} />
      {[1, 2].map((k) => (
        <Line key={`c${k}`} from={[XM, YM + k * U]} to={[XR, YM + k * U]} color={innerOne.stroke} width={innerOne.strokeWidth} progress={tallSplit} />
      ))}

      {/* 되살아나는 두 띠 */}
      {back > 0 && (
        <g opacity={back}>
          <rect x={XM} y={Y0} width={2 * U} height={XL} style={{ fill: "none", stroke: BAR, strokeWidth: 4.5 }} />
          <rect x={X0} y={YM} width={XL} height={3 * U} style={{ fill: "none", stroke: BAR, strokeWidth: 4.5 }} />
        </g>
      )}

      {/* 조각 넓이 */}
      <MathLabel tex="x^2" x={X0 + XL / 2} y={Y0 + XL / 2} size={28} color={SQ} />
      <Fade show={twoX * strip}>
        <MathLabel tex="2x" x={XM + U} y={Y0 + XL / 2} size={22} color={BAR} halo />
      </Fade>
      <Fade show={threeX * strip}>
        <MathLabel tex="3x" x={X0 + XL / 2} y={YM + 1.5 * U} size={22} color={BAR} halo />
      </Fade>
      <Fade show={six}>
        <MathLabel tex="6" x={XM + U} y={YM + 1.5 * U} size={22} color={ONE} halo />
      </Fade>

      {/* 변의 길이 */}
      <MathLabel tex="x" x={X0 + XL / 2} y={Y0 - 16} size={22} />
      <MathLabel tex="x" x={X0 - 18} y={Y0 + XL / 2} size={22} />
      <Fade show={twoTop}>
        <MathLabel tex="2" x={XM + U} y={Y0 - 16} size={22} color={ONE} />
      </Fade>
      <Fade show={threeLeft}>
        <MathLabel tex="3" x={X0 - 18} y={YM + 1.5 * U} size={22} color={ONE} />
      </Fade>

      {/* 겉 테두리 */}
      <rect x={X0} y={Y0} width={XL + w2} height={XL + h3} style={{ fill: "none", stroke: C.ink, strokeWidth: 2.5, strokeLinejoin: "round" }} />

      {/* 틀린 셈 */}
      <Fade show={wrong}>
        <MathLabel tex="x^2 + 6" x={EQ} y={EQ_Y[1]} size={26} anchor="start" color={C.inkSoft} />
        <Line from={[EQ - 5, EQ_Y[1] + 5]} to={[EQ + WRONG_W + 5, EQ_Y[1] - 5]} color={C.bad} width={3} progress={strike} />
      </Fade>

      {/* 식 */}
      <Fade show={eq1}>
        <MathLabel tex="(x + 2)(x + 3)" x={EQ} y={EQ_Y[0]} size={26} anchor="start" />
      </Fade>
      <Fade show={eq2}>
        <MathLabel tex="= x^2 + 3x + 2x + 6" x={EQ} y={EQ_Y[1]} size={22} anchor="start" />
      </Fade>
      <Fade show={eq3}>
        <MathLabel tex="= x^2 + 5x + 6" x={EQ} y={EQ_Y[2]} size={26} anchor="start" />
      </Fade>
    </g>
  );
}
