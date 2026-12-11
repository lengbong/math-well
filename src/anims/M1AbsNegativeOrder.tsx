/**
 * 중1 절댓값과 수의 대소 — 어느 쪽이 더 클까(compare).
 * 철원 −5 ℃, 서울 −2 ℃. 0까지의 막대(절댓값)는 −5 쪽이 더 길다 — 그래서 −5가 더 크다고 착각하기 쉽다.
 * 철원이 1 ℃씩 따뜻해지면 −4, −3, −2 ℃: 세 번 올라야 서울과 같다. 따뜻할수록(클수록) 오른쪽 → −5 < −2.
 * 두 막대를 0을 축으로 뒤집으면 5와 2: 양수는 막대가 긴 5가 더 오른쪽, 곧 더 크다(2 < 5).
 * 막대가 길수록 양수는 더 크고 음수는 더 작다: −5 < −2 < 0 < 2 < 5.
 * 색은 앞 레슨과 같게: 음수 쪽 파랑(function), 양수 쪽 주황(number), 0은 먹색.
 * 수직선 한 칸 = 34(−6 → x 36, 6 → x 444).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Appear, Arrow, C, Dot, Fade, Label, Line, MathLabel, lerp, pathOf, pulse, r2, seg, type Color, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, warm: 3.5, right: 8, mirror: 11.5, rule: 15.5, end: 19.5 };

export const meta: AnimMeta = {
  title: "음수는 0에서 멀수록 더 작아요",
  strand: "number",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "철원은 −5 ℃, 서울은 −2 ℃예요. 0까지의 막대는 −5 쪽이 더 길어요." },
    { at: T.warm, caption: "철원이 1 ℃씩 따뜻해지면 −4, −3, −2 ℃. 세 번 올라야 서울과 같아져요." },
    { at: T.right, caption: "따뜻할수록 오른쪽이에요. 오른쪽에 있는 −2가 −5보다 커요." },
    { at: T.mirror, caption: "두 막대를 0을 축으로 뒤집으면 5와 2예요. 양수는 막대가 긴 5가 더 커요." },
    { at: T.rule, caption: "막대(절댓값)가 길수록 양수는 더 크고, 음수는 더 작아요." },
  ],
  still: T.end,
};

/* ───── 자리 ───── */

const LINE_Y = 186;
const UNIT = 34;
const X = (v: number) => 240 + UNIT * v;
const TICKS = [-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6];
const MINUS = "−";
const numText = (v: number) => (v < 0 ? `${MINUS}${-v}` : `${v}`);
const toneOf = (v: number): Color => (v < 0 ? C.function : v > 0 ? C.number : C.ink);

/** 막대: 0에서 −5(긴 막대)는 선 가까이, −2(짧은 막대)는 그 위에 */
const BARS = [
  { a: 5, y: 156 },
  { a: 2, y: 132 },
];
const ARROW_Y = 96;
const TOP_Y = 40;
const HOP_H = 22;

/* ───── 움직임 ───── */

const grow = (t: number, i: number) => seg(t, 0.4 + 0.4 * i, 1.4 + 0.4 * i); // 막대가 0에서 자람
const barsBack = (t: number) => seg(t, 11.6, 12.0); // 뒤집기 앞에 다시 나타남
const barsShow = (t: number) => (t < T.mirror ? 1 - seg(t, 3.6, 4.0) : barsBack(t));
const HOPS = [4.2, 5.1, 6.0]; // 1 ℃씩 세 번(0.7초씩)
const hopsShow = (t: number) => 1 - seg(t, 10.5, 10.9); // −5 < −2 가 뜬 뒤에 걷어 냄
const flip = (t: number) => seg(t, 12.2, 13.4); // 0을 축으로 뒤집기

/* ───── 그리기 ───── */

function Bar({ x1, y, color, label, labelShow = 1 }: { x1: number; y: number; color: Color; label: string; labelShow?: number }) {
  const x0 = X(0);
  if (Math.abs(x1 - x0) < 0.5) return null;
  return (
    <g>
      <Line from={[x1, LINE_Y - 9]} to={[x1, y]} color={color} width={1.2} dashed opacity={0.7} />
      <Line from={[x0, y - 6]} to={[x0, y + 6]} color={color} width={2} />
      <Line from={[x1, y - 6]} to={[x1, y + 6]} color={color} width={2} />
      <Line from={[x0, y]} to={[x1, y]} color={color} width={5} />
      {labelShow > 0.01 && (
        <Label x={(x0 + x1) / 2} y={y - 13} size={18} weight="bold" color={color} opacity={labelShow < 0.99 ? labelShow : undefined}>
          {label}
        </Label>
      )}
    </g>
  );
}

/** 수직선 위 k → k+1 한 칸을 뛰는 호의 처음 p만큼 */
function hopPath(k: number, p: number): string {
  const n = 12;
  const out: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const v = (p * i) / n;
    out.push([X(k + v), LINE_Y - HOP_H * 4 * v * (1 - v)]);
  }
  return pathOf(out);
}

export default function M1AbsNegativeOrder({ t }: AnimProps) {
  const show = barsShow(t);
  const f = flip(t);

  // 1 ℃씩 오르는 철원(빈 점): −5 → −4 → −3 → −2
  const hopP = HOPS.map((h) => seg(t, h, h + 0.7));
  const warmV = -5 + hopP.reduce((s, p) => s + p, 0);
  const warmLift = hopP.reduce((s, p) => s + HOP_H * 4 * p * (1 - p), 0);
  const warmShow = seg(t, 4.0, 4.2) * (1 - seg(t, 7.0, 7.4)); // 서울에 닿으면 서울 점과 하나가 됨
  const meet = pulse(t, 6.8, 0.7);

  const arrow = seg(t, 8.4, 9.4);
  const arrowLabel = seg(t, 8.9, 9.4) * (1 - seg(t, 15.6, 15.95));
  const lessNeg = seg(t, 9.6, 10.2);
  const pairs = seg(t, 13.6, 14.1); // −5 < −2 왼쪽으로, 2 < 5 오른쪽에
  const pairsOut = seg(t, 15.6, 15.95);
  const chain = seg(t, 16.0, 16.5);
  const sides = seg(t, 16.6, 17.1);
  const glow = pulse(t, 17.3, 0.9);

  return (
    <g>
      {/* 수직선 */}
      <Arrow from={[X(-6.5), LINE_Y]} to={[X(6.5), LINE_Y]} head="both" color={C.inkSoft} width={2} headSize={10} />
      {TICKS.map((v) => (
        <g key={v}>
          <Line from={[X(v), LINE_Y - (v === 0 ? 9 : 6)]} to={[X(v), LINE_Y + (v === 0 ? 9 : 6)]} color={v === 0 ? C.ink : C.inkSoft} width={v === 0 ? 2.2 : 1.6} />
          <Label x={X(v)} y={LINE_Y + 21} size={18} color={toneOf(v)} weight={v === 0 ? "bold" : "medium"}>
            {numText(v)}
          </Label>
        </g>
      ))}
      <Label x={X(-5)} y={LINE_Y + 48} size={18} color={C.inkSoft}>
        철원
      </Label>
      <Label x={X(-2)} y={LINE_Y + 48} size={18} color={C.inkSoft}>
        서울
      </Label>

      {/* 0까지의 막대(음수 쪽) */}
      <Fade show={show}>
        {BARS.map((b, i) => (
          <Bar key={b.a} x1={lerp(X(0), X(-b.a), t < T.mirror ? grow(t, i) : 1)} y={b.y} color={C.function} label={`${b.a}`} labelShow={t < T.mirror ? seg(t, 1.2 + 0.4 * i, 1.6 + 0.4 * i) : 1} />
        ))}
      </Fade>
      {t < T.warm && pulse(t, 2.2, 0.8) > 0.01 && (
        <Line from={[X(-5), BARS[0].y]} to={[X(0), BARS[0].y]} color={C.function} width={r2(5 + 5 * pulse(t, 2.2, 0.8))} opacity={0.35} />
      )}

      {/* 뒤집은 막대(양수 쪽) */}
      {f > 0.001 &&
        BARS.map((b) => {
          const x1 = X(0) - UNIT * b.a * Math.cos(Math.PI * f);
          const color = f < 0.5 ? C.function : C.number;
          return (
            <g key={`flip${b.a}`}>
              <Bar x1={x1} y={b.y} color={color} label={`${b.a}`} labelShow={seg(t, 13.2, 13.5)} />
              <Dot at={[x1, LINE_Y]} r={7} color={color} />
            </g>
          );
        })}

      {/* 1 ℃씩 세 번 */}
      <Fade show={hopsShow(t)}>
        {HOPS.map((h, i) => {
          const p = hopP[i];
          if (p <= 0.001) return null;
          return (
            <g key={h}>
              <path d={hopPath(-5 + i, p)} fill="none" strokeLinecap="round" style={{ stroke: C.function, strokeWidth: 2.2 }} />
              <Appear p={seg(t, h + 0.25, h + 0.6)} dy={6}>
                <Label x={X(-4.5 + i)} y={LINE_Y - HOP_H - 14} size={18} weight="bold" color={C.function}>
                  +1
                </Label>
              </Appear>
            </g>
          );
        })}
      </Fade>

      {/* 점: 철원 −5, 서울 −2 */}
      <Dot at={[X(-5), LINE_Y]} r={8} color={C.function} />
      <Dot at={[X(-2), LINE_Y]} r={8} color={C.function} />
      {meet > 0.01 && <circle cx={X(-2)} cy={LINE_Y} r={r2(10 + 6 * meet)} opacity={r2(meet)} style={{ fill: "none", stroke: C.function, strokeWidth: 2 }} />}
      {warmShow > 0.01 && (
        <g opacity={warmShow < 0.99 ? r2(warmShow) : undefined}>
          <circle cx={r2(X(warmV))} cy={r2(LINE_Y - warmLift)} r={7} style={{ fill: C.paper, stroke: C.function, strokeWidth: 2.5 }} />
        </g>
      )}

      {/* 오른쪽일수록 큰 수 */}
      <Arrow from={[X(-6.2), ARROW_Y]} to={[X(6.2), ARROW_Y]} color={C.inkSoft} width={2.5} progress={arrow} />
      {arrowLabel > 0.01 && (
        <Label x={240} y={ARROW_Y - 20} size={18} color={C.inkSoft} opacity={arrowLabel < 0.99 ? arrowLabel : undefined}>
          오른쪽으로 갈수록 커요
        </Label>
      )}

      {/* 부등식 */}
      <Fade show={lessNeg * (1 - pairsOut)}>
        <MathLabel tex="\textcolor{function}{-5} < \textcolor{function}{-2}" x={lerp(240, 128, pairs)} y={TOP_Y} size={26} />
      </Fade>
      <Fade show={pairs * (1 - pairsOut)}>
        <MathLabel tex="\textcolor{number}{2} < \textcolor{number}{5}" x={352} y={TOP_Y} size={26} />
      </Fade>
      <Appear p={chain} dy={6}>
        <MathLabel tex="\textcolor{function}{-5} < \textcolor{function}{-2} < 0 < \textcolor{number}{2} < \textcolor{number}{5}" x={240} y={TOP_Y} size={26} />
      </Appear>

      {/* 0에서 멀수록 */}
      <Appear p={sides} dy={6}>
        <Label x={X(-3.5)} y={ARROW_Y - 20} size={18} weight="bold" color={C.function}>
          0에서 멀수록 작아요
        </Label>
        <Label x={X(3.5)} y={ARROW_Y - 20} size={18} weight="bold" color={C.number}>
          0에서 멀수록 커요
        </Label>
      </Appear>
      {glow > 0.01 && (
        <g opacity={r2(glow)}>
          <circle cx={X(-5)} cy={LINE_Y} r={14} style={{ fill: "none", stroke: C.function, strokeWidth: 2 }} />
          <circle cx={X(5)} cy={LINE_Y} r={14} style={{ fill: "none", stroke: C.number, strokeWidth: 2 }} />
        </g>
      )}
    </g>
  );
}
