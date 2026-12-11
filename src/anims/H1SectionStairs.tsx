/**
 * 고1 선분의 내분점 — 그림자로 좌표 구하기(shadow).
 * A(−2, 1)에서 B(4, 4)까지의 줄을 똑같은 3칸으로 나누고(주황 2칸 : 보라 1칸) 칸마다 작은 계단을 그리면
 * 세 계단이 모두 가로 2, 세로 1로 똑같다. 그래서 가로 조각을 x축으로 내리면 −2 ~ 4가 똑같은 3칸,
 * 세로 조각을 y축으로 옮기면 1 ~ 4가 똑같은 3칸으로 나뉜다. 그림자도 2 : 1이라 P(2, 3)을 좌표마다 따로 구한다.
 * y축이 그림 가운데(x = 0)를 지나므로 y축 눈금 글자는 계단·줄과 겹치지 않는 1, 3, 4만 쓴다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Axes, C, Dot, Fade, Grid, Label, Line, MathLabel, add, coordWindow, ease, lerp, mix, num, seg, stagger, sub, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { beads: 0, stairs: 4, xShadow: 8, yShadow: 12, read: 16, end: 20 };

export const meta: AnimMeta = {
  title: "똑같은 칸마다 작은 계단도 똑같아서, x축·y축 그림자도 같은 비로 나뉘어요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.beads, caption: "A$(-2, 1)$에서 B$(4, 4)$까지 줄을 똑같은 3칸으로 나눠요. A 쪽 2칸 끝이 P예요." },
    { at: T.stairs, caption: "칸마다 작은 계단을 그려요. 세 계단 모두 가로 $2$, 세로 $1$로 똑같아요." },
    { at: T.xShadow, caption: "가로 조각을 $x$축으로 내려요. $-2$부터 $4$까지가 $2$씩 똑같은 세 조각이 돼요." },
    { at: T.yShadow, caption: "세로 조각을 $y$축으로 옮겨요. $1$부터 $4$까지도 $1$씩 똑같은 세 조각이에요." },
    { at: T.read, caption: "그림자도 $2 : 1$로 나뉘어요. 좌표를 하나씩 구하면 P$(2, 3)$이에요." },
  ],
  still: T.end,
};

const W = coordWindow({ x: [-2.7, 4.8], y: [-0.9, 4.75], box: [14, 40, 300, 226], equal: true });
const U = W.ux; // 1칸(px)

/** 줄 위의 네 점: A, 1/3 지점, P(2/3 지점), B */
const KNOTS = [W.P(-2, 1), W.P(0, 2), W.P(2, 3), W.P(4, 4)];
const [A, , P, B] = KNOTS;
/** 칸 하나의 작은 계단: 가로 2칸, 세로 1칸 */
const RUN: Pt = [2 * U, 0];
const RISE: Pt = [0, -U];

const ORANGE = C.number;
const PURPLE = C.algebra;
const GREEN = C.geometry;
/** 칸 i의 색: A 쪽 두 칸은 주황, B 쪽 한 칸은 보라 */
const beadColor = (i: number) => (i < 2 ? ORANGE : PURPLE);

/** 선분을 양 끝에서 gap px씩 줄인다(같은 색 조각이 이어 붙어도 경계가 보이게) */
function inset(from: Pt, to: Pt, gap: number): [Pt, Pt] {
  const d = sub(to, from);
  const len = Math.hypot(d[0], d[1]);
  const u: Pt = [(d[0] / len) * gap, (d[1] / len) * gap];
  return [add(from, u), sub(to, u)];
}

/** 오른쪽 칸 */
const CX = 400;
const ROW = { a: 56, b: 88, xTag: 132, x: 160, yTag: 200, y: 228, p: 268 };

/** 숫자 조각 → 좌표 계산으로 바뀌는 식 한 줄 */
function Swap({ from, to, y, p }: { from: string; to: string; y: number; p: number }) {
  return (
    <>
      <Fade show={1 - p}>
        <MathLabel tex={from} x={CX} y={y} size={22} anchor="middle" />
      </Fade>
      <Fade show={p}>
        <MathLabel tex={to} x={CX} y={y} size={22} anchor="middle" />
      </Fade>
    </>
  );
}

/** 축 위의 짧은 경계 눈금 */
function Notch({ at, vertical }: { at: Pt; vertical?: boolean }) {
  const h = 7;
  return vertical ? (
    <Line from={[at[0] - h, at[1]]} to={[at[0] + h, at[1]]} color={C.ink} width={2} />
  ) : (
    <Line from={[at[0], at[1] - h]} to={[at[0], at[1] + h]} color={C.ink} width={2} />
  );
}

export default function H1SectionStairs({ t }: AnimProps) {
  // 1. 똑같은 3칸, A 쪽 2칸 끝이 P
  const cuts = seg(t, 0.4, 1.0);
  const paint = (i: number) => stagger(t, 1.2, 0.45, 0.5, i);
  const showP = seg(t, 2.7, 3.2);
  // 2. 작은 계단(첫 계단을 그리고, 그대로 밀어 다음 칸에 맞춘다)
  const run0 = seg(t, 4.3, 4.9);
  const rise0 = seg(t, 4.9, 5.4);
  const slide1 = seg(t, 5.6, 6.4);
  const slide2 = seg(t, 6.6, 7.4);
  // 3. 가로 조각 → x축
  const drop = (i: number) => stagger(t, 8.3, 0.4, 1.1, i);
  const xEnds = seg(t, 10.3, 10.7);
  const xRow = seg(t, 10.8, 11.3);
  // 4. 세로 조각 → y축
  const slide = (i: number) => stagger(t, 12.3, 0.4, 1.1, i);
  const yEnds = seg(t, 14.3, 14.7);
  const yRow = seg(t, 14.8, 15.3);
  // 5. P의 그림자 읽기
  const guide = seg(t, 16.3, 17.0);
  const shadowP = seg(t, 17.0, 17.4);
  const calc = seg(t, 17.6, 18.1);
  const name = seg(t, 18.3, 18.8);

  /** 칸 i의 작은 계단이 놓인 자리(왼쪽 아래 시작점). 2·3번째 계단은 앞 계단을 밀어 와서 놓인다 */
  const stairStart = (i: number): Pt => (i === 0 ? KNOTS[0] : i === 1 ? [lerp(KNOTS[0][0], KNOTS[1][0], slide1), lerp(KNOTS[0][1], KNOTS[1][1], slide1)] : [lerp(KNOTS[1][0], KNOTS[2][0], slide2), lerp(KNOTS[1][1], KNOTS[2][1], slide2)]);
  const stairShow = (i: number) => (i === 0 ? 1 : i === 1 ? seg(t, 5.4, 5.6) : seg(t, 6.4, 6.6));
  const stairColor = (i: number) => (i === 2 ? mix(ORANGE, PURPLE, slide2) : ORANGE);
  /** 계단 원본은 조각이 축으로 옮겨 가면 옅어진다 */
  const runFade = (i: number) => 1 - 0.65 * drop(i);
  const riseFade = (i: number) => 1 - 0.65 * slide(i);

  return (
    <g>
      <Grid win={W} />
      <Axes win={W} xLabel="x" yLabel="y" origin xTicks={[-2, -1, 1, 2, 3, 4]} yTicks={[1, 2, 3, 4].map((at) => ({ at }))} />

      {/* 작은 계단(칸마다 가로 2, 세로 1) */}
      {[0, 1, 2].map((i) => {
        const s = stairStart(i);
        const k = add(s, RUN);
        const e = add(k, RISE);
        const c = stairColor(i);
        const first = i === 0;
        return (
          <Fade key={i} show={stairShow(i)}>
            <g opacity={runFade(i)}>
              <Line from={s} to={k} color={c} width={2.5} progress={first ? run0 : 1} />
              <Fade show={first ? run0 : 1}>
                <Label x={lerp(s[0], k[0], 0.6)} y={k[1] + 13} size={18} color={c} weight="bold">
                  2
                </Label>
              </Fade>
            </g>
            <g opacity={riseFade(i)}>
              <Line from={k} to={e} color={c} width={2.5} progress={first ? rise0 : 1} />
              <Fade show={first ? rise0 : 1}>
                <Label x={k[0] + 9} y={(k[1] + e[1]) / 2} size={18} anchor="start" color={c} weight="bold">
                  1
                </Label>
              </Fade>
            </g>
          </Fade>
        );
      })}

      {/* 줄: 처음엔 회색, 나누면 주황 2칸 + 보라 1칸 */}
      <Line from={A} to={B} color={C.inkSoft} width={3} />
      {[0, 1, 2].map((i) => {
        const [from, to] = inset(KNOTS[i], KNOTS[i + 1], 2);
        return <Line key={i} from={from} to={to} color={beadColor(i)} width={5} progress={paint(i)} />;
      })}
      <Fade show={cuts}>
        {[1, 2].map((i) => {
          // 줄에 수직인 짧은 눈금
          const n: Pt = [0.4472 * 8, 0.8944 * 8];
          return <Line key={i} from={sub(KNOTS[i], n)} to={add(KNOTS[i], n)} color={C.ink} width={2} />;
        })}
      </Fade>

      {/* 가로 조각을 x축으로: 칸 i의 가로는 높이 i + 1에서 0으로 내려앉는다 */}
      {[0, 1, 2].map((i) => {
        const p = drop(i);
        const s = add(KNOTS[i], [0, (i + 1) * U * p]);
        const [from, to] = inset(s, add(s, RUN), 2);
        return (
          <Fade key={i} show={seg(p, 0, 0.15, ease.linear)}>
            <Line from={from} to={to} color={beadColor(i)} width={5} />
          </Fade>
        );
      })}
      <Fade show={xEnds}>
        <Notch at={W.P(0, 0)} />
        <Notch at={W.P(2, 0)} />
        <Label x={W.X(-2)} y={W.Y(0) + 8} size={18} valign="top" color={ORANGE} weight="bold" halo>
          {num(-2)}
        </Label>
        <Label x={W.X(4)} y={W.Y(0) + 8} size={18} valign="top" color={PURPLE} weight="bold" halo>
          4
        </Label>
      </Fade>

      {/* 세로 조각을 y축으로: 칸 i의 세로는 x = 2i에서 0으로 옮겨 간다 */}
      {[0, 1, 2].map((i) => {
        const p = slide(i);
        const k = add(KNOTS[i], RUN);
        const s = add(k, [-2 * i * U * p, 0]);
        const [from, to] = inset(s, add(s, RISE), 2);
        return (
          <Fade key={i} show={seg(p, 0, 0.15, ease.linear)}>
            <Line from={from} to={to} color={beadColor(i)} width={5} />
          </Fade>
        );
      })}
      <Fade show={yEnds}>
        <Notch at={W.P(0, 2)} vertical />
        <Notch at={W.P(0, 3)} vertical />
        <Label x={W.X(0) - 10} y={W.Y(1)} size={18} anchor="end" color={ORANGE} weight="bold" halo>
          1
        </Label>
        <Label x={W.X(0) - 10} y={W.Y(4)} size={18} anchor="end" color={PURPLE} weight="bold" halo>
          4
        </Label>
      </Fade>

      {/* P에서 두 축으로 내린 그림자 */}
      <Line from={P} to={W.P(2, 0)} color={GREEN} width={2} dashed progress={guide} />
      <Line from={P} to={W.P(0, 3)} color={GREEN} width={2} dashed progress={guide} />
      <Fade show={shadowP}>
        <Dot at={W.P(2, 0)} r={5} color={GREEN} />
        <Dot at={W.P(0, 3)} r={5} color={GREEN} />
        <Label x={W.X(2)} y={W.Y(0) + 8} size={18} valign="top" color={GREEN} weight="bold" halo>
          2
        </Label>
        <Label x={W.X(0) - 10} y={W.Y(3)} size={18} anchor="end" color={GREEN} weight="bold" halo>
          3
        </Label>
      </Fade>

      {/* 두 끝점과 P */}
      <Dot at={A} r={5.5} color={C.ink} />
      <Dot at={B} r={5.5} color={C.ink} />
      <Label x={A[0] - 10} y={A[1] + 16} size={20} anchor="end" weight="bold">
        A
      </Label>
      <Label x={B[0] + 12} y={B[1] - 8} size={20} anchor="start" weight="bold">
        B
      </Label>
      <Fade show={showP}>
        <Dot at={P} r={6.5} color={GREEN} />
        <Label x={P[0] - 12} y={P[1] - 16} size={20} anchor="end" color={GREEN} weight="bold">
          P
        </Label>
      </Fade>

      {/* 오른쪽: 좌표 → 그림자 조각 → P의 좌표 */}
      <MathLabel tex="\text{A}(-2, 1)" x={CX} y={ROW.a} size={22} anchor="middle" />
      <MathLabel tex="\text{B}(4, 4)" x={CX} y={ROW.b} size={22} anchor="middle" />
      <Fade show={xRow}>
        <Label x={CX} y={ROW.xTag} size={18} color={C.inkSoft}>
          x축 그림자
        </Label>
        <Swap from="\textcolor{number}{2} + \textcolor{number}{2} + \textcolor{algebra}{2}" to="-2 + \textcolor{number}{4} = \textcolor{geometry}{2}" y={ROW.x} p={calc} />
      </Fade>
      <Fade show={yRow}>
        <Label x={CX} y={ROW.yTag} size={18} color={C.inkSoft}>
          y축 그림자
        </Label>
        <Swap from="\textcolor{number}{1} + \textcolor{number}{1} + \textcolor{algebra}{1}" to="1 + \textcolor{number}{2} = \textcolor{geometry}{3}" y={ROW.y} p={calc} />
      </Fade>
      <Fade show={name}>
        <MathLabel tex="\text{P}(2, 3)" x={CX} y={ROW.p} size={24} anchor="middle" color={GREEN} />
      </Fade>
    </g>
  );
}
