/**
 * 중1 정수의 뺄셈 — 음수 빼기: 없는 돌을 빼려면(subtract-negative).
 * 빼기는 더하기를 되돌린다: 2에 −3을 더하면 왼쪽으로 3칸(−1), 그걸 되돌리는 −(−3)은 오른쪽으로 3칸(다시 2).
 * 그러니 −3을 빼는 것은 오른쪽으로 3칸, 곧 +3을 더하는 것과 같은 움직임이고 2 − (−3) = 2 + (+3) = 5.
 * 마지막에는 2에서 양쪽으로: 2 − (+3) = 2 + (−3) = −1, 2 − (−3) = 2 + (+3) = 5.
 * 색은 바둑돌과 같게 움직임의 방향으로: 오른쪽(+) 주황(number), 왼쪽(−) 파랑(function). 수의 색도 같은 약속(0은 먹색).
 * 수직선 한 칸 = 48, 2가 가운데(−2 → x 48, 6 → x 432).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Appear, Arrow, Brace, C, Dot, Fade, Label, Line, MathLabel, pulse, r2, seg, type Color, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, undo: 3.5, same: 7.5, apply: 11.5, rule: 15.5, end: 19.5 };

export const meta: AnimMeta = {
  title: "빼기는 더하기를 되돌려요",
  strand: "number",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "2에 −3을 더하면 왼쪽으로 3칸 가요. 2 + (−3) = −1이에요." },
    { at: T.undo, caption: "빼기는 더하기를 되돌려요. −1에서 −3을 빼면 다시 2로 돌아와요." },
    { at: T.same, caption: "그러니 −3을 빼면 오른쪽으로 3칸 가요. +3을 더한 것과 같은 움직임이에요." },
    { at: T.apply, caption: "그래서 2에서 −3을 빼면 오른쪽으로 3칸, 2 − (−3) = 5예요." },
    { at: T.rule, caption: "빼기는 부호를 바꿔 더하기예요. −3을 빼면 +3을, +3을 빼면 −3을 더해요." },
  ],
  still: T.end,
};

/* ───── 자리 ───── */

const LINE_Y = 200;
const UNIT = 48;
const X = (v: number) => 240 + UNIT * (v - 2);
const P = (v: number): Pt => [X(v), LINE_Y];
const TICKS = [-2, -1, 0, 1, 2, 3, 4, 5, 6];
const MINUS = "−";
const numText = (v: number) => (v < 0 ? `${MINUS}${-v}` : `${v}`);
const toneOf = (v: number): Color => (v < 0 ? C.function : v > 0 ? C.number : C.ink);

const LEFT = C.function; // 왼쪽으로 가는 움직임
const RIGHT = C.number; // 오른쪽으로 가는 움직임
const EQ1_Y = 30;
const EQ2_Y = 64;
const BRACE_Y = 240;
const LOW_H = 40; // 낮은 화살 높이
const HIGH_H = 82; // 되돌리는 화살 높이(같은 구간 위에 겹쳐 그림)
const ARC_FROM = 9; // 점에서 조금 떨어져 시작·끝

/* ───── 그리기 ───── */

/** 수직선 위로 볼록한 점프 화살(a → b), 꼭대기 높이 h */
function Jump({ a, b, h, color, progress = 1, width = 3.5 }: { a: number; b: number; h: number; color: Color; progress?: number; width?: number }) {
  const dir = Math.sign(b - a);
  const from: Pt = [X(a) + dir * ARC_FROM * 0.4, LINE_Y - ARC_FROM];
  const to: Pt = [X(b) - dir * ARC_FROM * 0.4, LINE_Y - ARC_FROM];
  const L = Math.abs(to[0] - from[0]);
  // 오른쪽으로 가는 화살은 bend가 음수일 때 위로 볼록(kit Arrow의 법선 방향)
  const bend = (-dir * 2 * (h - ARC_FROM)) / L;
  return <Arrow from={from} to={to} bend={bend} color={color} width={width} headSize={13} progress={progress} />;
}

/** 꼭대기 위 이름표 자리 */
const tagAt = (a: number, b: number, h: number): [number, number] => [(X(a) + X(b)) / 2, LINE_Y - h - 16];

function ThreeSteps({ a, b, show }: { a: number; b: number; show: number }) {
  if (show <= 0.01) return null;
  const lo = Math.min(a, b);
  const hi = Math.max(a, b);
  return (
    <Fade show={show}>
      <Brace from={[X(lo), BRACE_Y]} to={[X(hi), BRACE_Y]} depth={10} color={C.inkSoft} label="3칸" labelSize={18} labelColor={C.inkSoft} />
    </Fade>
  );
}

export default function M1IntSubtractUndo({ t }: AnimProps) {
  /* 1~3장: 2 → −1 → 2 */
  const early = 1 - seg(t, 11.6, 12.0); // 4장 앞에서 걷어 냄
  const down = seg(t, 0.4, 1.6); // +(−3)
  const downTag = seg(t, 1.0, 1.4);
  const dotM1 = seg(t, 1.5, 1.8);
  const brace1 = seg(t, 1.6, 2.0);
  const eqAdd = seg(t, 2.0, 2.5);
  const back = seg(t, 3.8, 5.0); // −(−3)
  const backTag = seg(t, 4.4, 4.8) * (1 - seg(t, 7.7, 8.0));
  const home = pulse(t, 5.0, 0.7);
  const eqUndo = seg(t, 5.6, 6.1);
  const sameTag = seg(t, 8.1, 8.5);
  const glow = pulse(t, 8.6, 0.9);

  /* 4~5장: 2에서 양쪽으로 */
  const right = seg(t, 12.2, 13.2);
  const rightTag = seg(t, 12.8, 13.2);
  const dot5 = seg(t, 13.0, 13.3);
  const brace2 = seg(t, 13.0, 13.4);
  const eqRight = seg(t, 13.4, 13.9);
  const left = seg(t, 15.7, 16.7);
  const leftTag = seg(t, 16.3, 16.7);
  const dotM1b = seg(t, 16.5, 16.8);
  const brace3 = seg(t, 16.5, 16.9);
  const eqLeft = seg(t, 16.9, 17.4);
  const both = pulse(t, 17.6, 0.8);

  const [dx, dy] = tagAt(2, -1, LOW_H);
  const [ux, uy] = tagAt(-1, 2, HIGH_H);
  const [rx, ry] = tagAt(2, 5, LOW_H);

  return (
    <g>
      {/* 수직선 */}
      <Arrow from={[X(-2.45), LINE_Y]} to={[X(6.45), LINE_Y]} head="both" color={C.inkSoft} width={2} headSize={10} />
      {TICKS.map((v) => (
        <g key={v}>
          <Line from={[X(v), LINE_Y - (v === 0 ? 9 : 6)]} to={[X(v), LINE_Y + (v === 0 ? 9 : 6)]} color={v === 0 ? C.ink : C.inkSoft} width={v === 0 ? 2.2 : 1.6} />
          <Label x={X(v)} y={LINE_Y + 21} size={18} color={toneOf(v)} weight={v === 0 ? "bold" : "medium"}>
            {numText(v)}
          </Label>
        </g>
      ))}

      {/* 1~3장 */}
      <Fade show={early}>
        {glow > 0.01 && <Jump a={-1} b={2} h={HIGH_H} color={RIGHT} width={r2(3.5 + 6 * glow)} progress={1} />}
        <Jump a={2} b={-1} h={LOW_H} color={LEFT} progress={down} />
        <Jump a={-1} b={2} h={HIGH_H} color={RIGHT} progress={back} />
        <Appear p={downTag} dy={6}>
          <MathLabel tex="\textcolor{function}{+(-3)}" x={dx} y={dy} size={22} halo />
        </Appear>
        <Fade show={backTag}>
          <MathLabel tex="\textcolor{number}{-(-3)}" x={ux} y={uy} size={22} halo />
        </Fade>
        <Appear p={sameTag} dy={6}>
          <MathLabel tex="\textcolor{number}{-(-3)} = \textcolor{number}{+(+3)}" x={ux} y={uy} size={22} halo />
        </Appear>
        <ThreeSteps a={-1} b={2} show={brace1} />
        <Dot at={P(-1)} r={7} color={C.function} opacity={dotM1 < 0.99 ? dotM1 : undefined} />
        <Appear p={eqAdd} dy={6}>
          <MathLabel tex="2 \textcolor{function}{\,+\,(-3)} = -1" x={240} y={EQ1_Y} size={24} />
        </Appear>
        <Appear p={eqUndo} dy={6}>
          <MathLabel tex="-1 \textcolor{number}{\,-\,(-3)} = 2" x={240} y={EQ2_Y} size={24} />
        </Appear>
      </Fade>
      {home > 0.01 && <circle cx={X(2)} cy={LINE_Y} r={r2(11 + 7 * home)} opacity={r2(home)} style={{ fill: "none", stroke: RIGHT, strokeWidth: 2.5 }} />}

      {/* 4~5장 */}
      <Jump a={2} b={5} h={LOW_H} color={RIGHT} progress={right} width={r2(3.5 + 2.5 * both)} />
      <Jump a={2} b={-1} h={LOW_H} color={LEFT} progress={left} width={r2(3.5 + 2.5 * both)} />
      <Appear p={rightTag} dy={6}>
        <MathLabel tex="\textcolor{number}{-(-3)}" x={rx} y={ry} size={22} halo />
      </Appear>
      <Appear p={leftTag} dy={6}>
        <MathLabel tex="\textcolor{function}{-(+3)}" x={dx} y={dy} size={22} halo />
      </Appear>
      <ThreeSteps a={2} b={5} show={brace2} />
      <ThreeSteps a={-1} b={2} show={brace3} />
      {dot5 > 0.01 && <Dot at={P(5)} r={7} color={C.number} opacity={dot5 < 0.99 ? dot5 : undefined} />}
      {dotM1b > 0.01 && <Dot at={P(-1)} r={7} color={C.function} opacity={dotM1b < 0.99 ? dotM1b : undefined} />}
      <Appear p={eqRight} dy={6}>
        <MathLabel tex="2 \textcolor{number}{\,-\,(-3)} = 2 \textcolor{number}{\,+\,(+3)} = 5" x={240} y={EQ1_Y} size={24} />
      </Appear>
      <Appear p={eqLeft} dy={6}>
        <MathLabel tex="2 \textcolor{function}{\,-\,(+3)} = 2 \textcolor{function}{\,+\,(-3)} = -1" x={240} y={EQ2_Y} size={24} />
      </Appear>

      {/* 출발점 2 */}
      <circle cx={X(2)} cy={LINE_Y} r={11} style={{ fill: "none", stroke: C.number, strokeWidth: 2 }} />
      <Dot at={P(2)} r={7} color={C.number} />
    </g>
  );
}
