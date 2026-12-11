/**
 * 중3 인수분해 공식 — 곱이 12, 합이 7인 두 수 찾기 (x² + 7x + 12).
 * 1 타일 12개를 모서리에 1줄(12칸), 2줄(6칸씩), 3줄(4칸씩)로 놓아 본다.
 * 줄 수 × 칸 수 = 12(타일 수, 곱)는 그대로이고, 막대 자리는 칸 수 + 줄 수(합)라서 13 → 8 → 7로 바뀐다.
 * 막대는 7개뿐이라 자리가 남으면 구멍이 생긴다. 3줄 × 4칸일 때 꼭 맞아 x² + 7x + 12 = (x + 3)(x + 4).
 * 색은 레슨 위젯(QuadTileRectangle)과 같게: x² 보라, x 막대 파랑, 1 타일 금색. 수 1 = 16, x = 70(정수배가 아니게).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Brace, C, Fade, Label, MathLabel, Panel, alpha, ease, lerp, mix, pts, pulse, seg, stagger, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { one: 0, two: 4, three: 8, read: 12, end: 16.5 };

export const meta: AnimMeta = {
  title: "1 타일 12개를 1줄, 2줄, 3줄로 놓으면 막대 자리가 13, 8, 7개라서 막대 7개가 꼭 맞는 3줄 4칸으로 x² + 7x + 12 = (x + 3)(x + 4)예요",
  strand: "algebra",
  duration: T.end,
  chapters: [
    { at: T.one, caption: "1 타일 12개를 한 줄로 놓으면 막대 자리가 13개예요. 막대 7개로는 6자리가 비어요." },
    { at: T.two, caption: "두 줄로 놓으면 막대 자리가 $2 + 6 = 8$개예요. 아직 한 자리가 비어요." },
    { at: T.three, caption: "세 줄로 놓으면 막대 자리가 $3 + 4 = 7$개예요. 막대 7개가 빈틈없이 맞아요." },
    { at: T.read, caption: "가로 $x + 4$, 세로 $x + 3$이에요. 타일 수는 곱 $3 \\times 4$, 막대 수는 합 $3 + 4$예요." },
  ],
  still: T.end,
};

/* ───── 자리 ───── */

const U = 16; // 수 1
const XL = 70; // x
const X0 = 100; // x² 타일 왼쪽
const Y0 = 60; // x² 타일 위
const XM = X0 + XL;
const YM = Y0 + XL;

/** 모서리 타일 묶음: [칸 수, 줄 수] */
const ARR: [number, number][] = [
  [12, 1],
  [6, 2],
  [4, 3],
];

const SQ = C.algebra;
const BAR = C.function;
const ONE = C.gold;

/** 가운데와 돌린 각도(도) */
type Pose = { x: number; y: number; r: number };

const colPose = (c: number): Pose => ({ x: XM + U / 2 + c * U, y: Y0 + XL / 2, r: 0 });
const rowPose = (r: number): Pose => ({ x: X0 + XL / 2, y: YM + U / 2 + r * U, r: 90 });
const cellPose = ([c, r]: [number, number]): Pose => ({ x: XM + U / 2 + c * U, y: YM + U / 2 + r * U, r: 0 });

/** 막대 7개: 1줄일 때 → 2줄일 때 → 3줄일 때 자리 */
const BARS: { at: Pose[]; via?: Pt }[] = [
  ...[0, 1, 2, 3].map((c) => ({ at: [colPose(c), colPose(c), colPose(c)] })),
  { at: [colPose(4), colPose(4), rowPose(1)], via: [262, 196] },
  { at: [colPose(5), colPose(5), rowPose(2)], via: [280, 200] },
  { at: [colPose(6), rowPose(0), rowPose(0)], via: [262, 204] },
];

/** 타일 12개: 1줄일 때 → 2줄일 때 → 3줄일 때 칸(움직임이 가장 적게) */
const TILES: [number, number][][] = Array.from({ length: 12 }, (_, k) => {
  const one: [number, number] = [k, 0];
  const two: [number, number] = k < 6 ? [k, 0] : [k - 6, 1];
  const three: [number, number] = two[0] <= 3 ? two : [[4, 5, 10, 11].indexOf(k), 2];
  return [one, two, three];
});

/** 아래 카드 */
const CARD_Y = 202;
const CARD_H = 80;
const CARD_W = 122;
const CARD_X = [84, 214, 344];
const LINE_Y = [CARD_Y + 25, CARD_Y + 57];
const CARD_TEX: [string, string][] = [
  ["1 \\times 12 = 12", "1 + 12 = 13"],
  ["2 \\times 6 = 12", "2 + 6 = 8"],
  ["3 \\times 4 = 12", "3 + 4 = 7"],
];

/** 식 */
const EQ_X = 262;

function corners(p: Pose, w: number, h: number): Pt[] {
  const a = (p.r * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  return [
    [-w / 2, -h / 2],
    [w / 2, -h / 2],
    [w / 2, h / 2],
    [-w / 2, h / 2],
  ].map(([x, y]): Pt => [p.x + x * c - y * s, p.y + x * s + y * c]);
}

const mixPose = (a: Pose, b: Pose, p: number): Pose => ({ x: lerp(a.x, b.x, p), y: lerp(a.y, b.y, p), r: lerp(a.r, b.r, p) });
const curvePose = (a: Pose, v: Pt, b: Pose, q: number): Pose => ({
  x: (1 - q) * (1 - q) * a.x + 2 * q * (1 - q) * v[0] + q * q * b.x,
  y: (1 - q) * (1 - q) * a.y + 2 * q * (1 - q) * v[1] + q * q * b.y,
  r: lerp(a.r, b.r, q),
});

/** 빈 막대 자리(점선) */
function Slot({ pose, color, fill }: { pose: Pose; color: string; fill?: string }) {
  return (
    <polygon
      points={pts(corners(pose, U, XL))}
      strokeDasharray="4 3"
      style={{ fill: fill ?? "none", stroke: color, strokeWidth: 1.6, strokeLinejoin: "round" }}
    />
  );
}

function Piece({ pose, w, h, color, lift }: { pose: Pose; w: number; h: number; color: string; lift: number }) {
  const poly = corners(pose, w, h);
  return (
    <g>
      {lift > 0.02 && <polygon points={pts(poly.map(([x, y]): Pt => [x + 3 * lift, y + 4 * lift]))} style={{ fill: alpha(C.ink, 0.14 * lift) }} />}
      <polygon points={pts(poly)} style={{ fill: mix(C.surface, color, 0.24), stroke: color, strokeWidth: 1.8, strokeLinejoin: "round" }} />
    </g>
  );
}

export default function M3TileProductSum({ t }: AnimProps) {
  // 1. 한 줄
  const holes1 = seg(t, T.one + 2.2, T.one + 2.6) * (1 - seg(t, T.two + 0.2, T.two + 0.5));
  const slots1 = 1 - seg(t, T.two + 0.2, T.two + 0.5);
  // 2. 두 줄
  const toTwoBar = seg(t, T.two + 1.3, T.two + 2.3);
  const hole2 = seg(t, T.two + 2.4, T.two + 2.8) * (1 - seg(t, T.three + 0.2, T.three + 0.5));
  // 3. 세 줄
  const toThreeBar = [seg(t, T.three + 1.3, T.three + 2.3), seg(t, T.three + 1.5, T.three + 2.5)];
  const done = seg(t, T.three + 2.7, T.three + 3.1, ease.out);
  // 4. 두 변 읽기
  const braces = seg(t, T.read + 0.3, T.read + 0.8, ease.out);
  const eq1 = seg(t, T.read + 1.0, T.read + 1.4, ease.out);
  const eq2 = seg(t, T.read + 1.6, T.read + 2.0, ease.out);
  const glowTiles = pulse(t, T.read + 2.3, 0.9);
  const glowBars = pulse(t, T.read + 3.1, 0.9);

  const cards = [seg(t, T.one + 2.7, T.one + 3.1, ease.out), seg(t, T.two + 2.9, T.two + 3.3, ease.out), seg(t, T.three + 3.0, T.three + 3.4, ease.out)];

  // 막대
  const bars = BARS.map((b, i) => {
    const drop = stagger(t, T.one + 0.5, 0.18, 0.5, i, ease.out);
    let pose = b.at[0];
    let lift = 0;
    if (i === 6) {
      pose = curvePose(b.at[0], b.via!, b.at[1], toTwoBar);
      lift = Math.sin(Math.PI * toTwoBar);
    } else if (i === 4 || i === 5) {
      const q = toThreeBar[i - 4];
      pose = curvePose(b.at[1], b.via!, b.at[2], q);
      lift = Math.sin(Math.PI * q);
    }
    pose = { ...pose, y: pose.y - 36 * (1 - drop) };
    return { pose, lift, show: drop, i };
  });

  // 타일
  const tiles = TILES.map((cells, k) => {
    const p2 = k >= 6 ? stagger(t, T.two + 0.4, 0.06, 0.8, k - 6) : 0;
    const order3 = [4, 5, 10, 11].indexOf(k);
    const p3 = order3 >= 0 ? stagger(t, T.three + 0.4, 0.1, 0.8, order3) : 0;
    let pose = mixPose(cellPose(cells[0]), cellPose(cells[1]), p2);
    pose = mixPose(pose, cellPose(cells[2]), p3);
    return { pose, lift: Math.max(Math.sin(Math.PI * p2), Math.sin(Math.PI * p3)), i: k };
  });

  const [cols3, rows3] = ARR[2];
  const XR = XM + cols3 * U;
  const YB = YM + rows3 * U;
  const moving = [...bars.map((b) => ({ ...b, kind: "bar" as const })), ...tiles.map((p) => ({ ...p, kind: "one" as const, show: 1 }))].sort(
    (a, b) => a.lift - b.lift,
  );

  return (
    <g>
      {/* 1줄일 때 막대 자리 13개(점선) — 7개는 막대로 채워지고 6개는 빈다 */}
      <Fade show={slots1}>
        {Array.from({ length: ARR[0][0] }, (_, c) => (
          <Slot key={`c${c}`} pose={colPose(c)} color={C.inkFaint} />
        ))}
        <Slot pose={rowPose(0)} color={C.inkFaint} />
      </Fade>
      <Fade show={holes1}>
        {Array.from({ length: ARR[0][0] - 7 }, (_, j) => (
          <Slot key={`h${j}`} pose={colPose(7 + j)} color={C.bad} fill={alpha(C.bad, 0.08)} />
        ))}
        <Slot pose={rowPose(0)} color={C.bad} fill={alpha(C.bad, 0.08)} />
      </Fade>
      <Fade show={hole2}>
        <Slot pose={rowPose(1)} color={C.bad} fill={alpha(C.bad, 0.08)} />
      </Fade>

      {/* x² 타일 */}
      <Piece pose={{ x: X0 + XL / 2, y: Y0 + XL / 2, r: 0 }} w={XL} h={XL} color={SQ} lift={0} />
      <MathLabel tex="x^2" x={X0 + XL / 2} y={Y0 + XL / 2} size={24} color={SQ} />

      {/* 막대·1 타일(들어 올린 것이 위에) */}
      {moving.map((m) =>
        m.kind === "bar" ? (
          <Fade key={`b${m.i}`} show={m.show}>
            <Piece pose={m.pose} w={U} h={XL} color={BAR} lift={m.lift} />
          </Fade>
        ) : (
          <Piece key={`t${m.i}`} pose={m.pose} w={U} h={U} color={ONE} lift={m.lift} />
        ),
      )}

      {/* 반짝: 타일 묶음(곱)·막대(합) */}
      {glowTiles > 0 && (
        <rect x={XM} y={YM} width={cols3 * U} height={rows3 * U} opacity={glowTiles} style={{ fill: "none", stroke: ONE, strokeWidth: 5 }} />
      )}
      {glowBars > 0 && (
        <g opacity={glowBars} style={{ fill: "none", stroke: BAR, strokeWidth: 5 }}>
          <rect x={XM} y={Y0} width={cols3 * U} height={XL} />
          <rect x={X0} y={YM} width={XL} height={rows3 * U} />
        </g>
      )}

      {/* 빈틈없는 직사각형 */}
      <Fade show={done}>
        <rect x={X0} y={Y0} width={XR - X0} height={YB - Y0} style={{ fill: "none", stroke: C.good, strokeWidth: 2.5, strokeLinejoin: "round" }} />
      </Fade>
      <Fade show={braces}>
        <Brace from={[XR, Y0 - 6]} to={[X0, Y0 - 6]} depth={10} tex="x + 4" labelSize={22} labelColor={C.ink} />
        <Brace from={[X0 - 8, Y0]} to={[X0 - 8, YB]} depth={10} tex="x + 3" labelSize={22} labelColor={C.ink} />
      </Fade>
      <Fade show={eq1}>
        <MathLabel tex="x^2 + 7x + 12" x={EQ_X} y={Y0 + 40} size={24} anchor="start" />
      </Fade>
      <Fade show={eq2}>
        <MathLabel tex="= (x + 3)(x + 4)" x={EQ_X} y={Y0 + 84} size={24} anchor="start" />
      </Fade>

      {/* 카드: 타일 수(곱)·막대 자리 수(합) */}
      <Fade show={cards[0]}>
        <Label x={50} y={LINE_Y[0]} size={18} color={ONE} weight="bold">
          타일
        </Label>
        <Label x={50} y={LINE_Y[1]} size={18} color={BAR} weight="bold">
          막대
        </Label>
      </Fade>
      {CARD_TEX.map(([prod, sum], i) => {
        const good = i === 2;
        const cx = CARD_X[i] + CARD_W / 2;
        return (
          <Fade key={i} show={cards[i]}>
            <Panel x={CARD_X[i]} y={CARD_Y} w={CARD_W} h={CARD_H} stroke={good ? C.good : C.line} fill={good ? mix(C.surface, C.good, 0.08) : C.surface} />
            <MathLabel tex={prod} x={cx} y={LINE_Y[0]} size={20} color={ONE} />
            <MathLabel tex={sum} x={cx} y={LINE_Y[1]} size={20} color={good ? C.good : BAR} />
          </Fade>
        );
      })}
    </g>
  );
}
