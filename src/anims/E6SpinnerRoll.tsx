/**
 * 초6 기초 다지기 일이 일어날 가능성 — 회전판의 테두리를 줄에 찍으면 가능성이 0부터 1까지의 수가 된다(numbers).
 * 도입의 청소 당번 회전판: 크기가 같은 4칸 중 청소 1칸(파랑), 쉬기 3칸(초록). 색과 칸 배치(위에서 시계 방향)는 위젯 ChanceSpinner(도입)와 같다.
 * 반지름 R인 회전판을 줄 위에서 한 바퀴 굴리면 둘레 2πR = 줄 길이 L만큼 칸마다 테두리가 찍힌다 — 청소는 줄의 1/4.
 * 줄의 왼쪽 끝 0(불가능하다), 가운데 1/2(반반이다), 오른쪽 끝 1(확실하다). 청소는 1/4이라 '~아닐 것 같다' — 결과가 둘이어도 반반이 아니다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Appear, Brace, C, Fade, Label, Line, MathLabel, arcPath, ease, lerp, r2, seg, stagger } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, roll: 3.4, scale: 8.6, quarter: 12.0, share: 15.6, end: 19.5 };

export const meta: AnimMeta = {
  title: "회전판을 줄 위에서 한 바퀴 굴리면 테두리가 칸마다 찍혀요. 4칸 중 1칸인 청소는 0부터 1까지의 줄에서 4분의 1을 차지해요",
  strand: "data",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "도입의 청소 당번 회전판이에요. 크기가 같은 4칸 중 청소는 1칸, 쉬기는 3칸이에요." },
    { at: T.roll, caption: "회전판을 줄 위에 세우고 한 바퀴 굴려요. 테두리가 칸마다 줄에 그대로 찍혀요." },
    { at: T.scale, caption: "줄 전체가 회전판 한 바퀴예요. 왼쪽 끝은 0, 가운데는 $\\frac{1}{2}$, 오른쪽 끝은 1이에요." },
    { at: T.quarter, caption: "청소 칸은 줄의 $\\frac{1}{4}$까지만 찍혔어요. 반보다 짧아서 '~아닐 것 같다'예요." },
    { at: T.share, caption: "결과는 둘이어도 반반이 아니에요. 판에서 차지하는 몫이 가능성이라 청소는 $\\frac{1}{4}$이에요." },
  ],
  still: T.end,
};

/* ───────── 자리 ───────── */

const L = 340; // 줄 길이 = 회전판 둘레
const X0 = 70; // 줄 왼쪽 끝(0)
const X1 = X0 + L; // 줄 오른쪽 끝(1)
const R = L / (2 * Math.PI); // 회전판 반지름: 둘레가 줄 길이와 같다
const LY = 200; // 줄 가운데 높이
const BH = 6; // 줄 두께의 반
const CYW = LY - BH - R; // 줄 위에 선 회전판의 중심 높이
const P1X = 240; // 첫 장면에서 회전판 중심(가로)
const xAt = (v: number) => X0 + L * v; // 수 v(0~1)의 자리

/** 칸 j(0 = 청소, 1~3 = 쉬기): 화면 각(시계 방향, 도) −90 + 90j ~ 90j — 위젯처럼 위에서부터 */
const CELLS = [0, 1, 2, 3].map((j) => ({
  d: arcPath([0, 0], R, ((90 - 90 * j) * Math.PI) / 180, (-90 * j * Math.PI) / 180, true),
  color: j === 0 ? C.function : C.geometry,
  name: j === 0 ? "청소" : "쉬기",
  mid: -45 + 90 * j,
}));

/** 화면 각(시계 방향, 도)으로 중심에서 r만큼 */
const at = (cx: number, cy: number, r: number, deg: number): [number, number] => [
  cx + r * Math.cos((deg * Math.PI) / 180),
  cy + r * Math.sin((deg * Math.PI) / 180),
];

/** 바늘(첫 장면에만): 회전판 위에 고정 */
const TIP_Y = CYW - R - 2;
const NEEDLE = `M${r2(P1X - 11)} ${r2(TIP_Y - 20)}L${r2(P1X + 11)} ${r2(TIP_Y - 20)}L${P1X} ${r2(TIP_Y + 10)}Z`;

/* 굴리기: 3.8~4.8초에 줄 왼쪽 끝으로 옮기며 시계 방향으로 90° 돌려 청소 칸이 바닥에 닿게 하고,
   5.0~8.2초에 한 바퀴(길이 L) 굴린다. 굴러간 거리 d만큼 돌아간 각은 d ÷ R(라디안).
   셋째 장면에서는 오른쪽 위로 비켜서며 처음 모습(청소 칸이 오른쪽 위)으로 돌아간다 */
const HOP = [3.8, 4.8] as const;
const ROLL = [5.0, 8.2] as const;
const ASIDE = [T.scale + 0.1, T.scale + 0.8] as const;
const WX = 418; // 비켜선 회전판 중심
const WY = 100;

/** 장면 4·5의 글 자리 */
const NOTE_Y = 96; // '~아닐 것 같다'
const BRACE_Y = LY - BH - 4; // 중괄호 밑변
const NUM_Y = LY + 42; // 수
const WORD_Y = LY + 76; // 말

export default function E6SpinnerRoll({ t }: AnimProps) {
  /* 회전판의 자리와 돌아간 각 */
  const hop = seg(t, HOP[0], HOP[1]);
  const d = L * seg(t, ROLL[0], ROLL[1]);
  const aside = seg(t, ASIDE[0], ASIDE[1]);
  const cx = t < ROLL[0] ? lerp(P1X, X0, hop) : lerp(X0 + d, WX, aside);
  const cy = lerp(CYW - 34 * Math.sin(Math.PI * hop), WY, aside);
  const rho = 90 * hop + (d / R) * (180 / Math.PI) - 90 * aside;

  /* 첫 장면: 칸 세기 */
  const leave = 1 - seg(t, T.roll + 0.05, T.roll + 0.35);
  const sideA = seg(t, 0.55, 0.85) * leave;
  const sideB = seg(t, 1.85, 2.15) * leave;

  /* 줄 */
  const track = seg(t, HOP[0], HOP[0] + 0.4);
  const painted = [0, 1, 2, 3].map((i) => Math.min(L / 4, Math.max(0, d - (i * L) / 4)));

  /* 셋째 장면: 눈금·수·말 */
  const major = [0, 0.5, 1];
  const whole = seg(t, T.scale + 0.7, T.scale + 1.1) * (1 - seg(t, T.quarter + 0.05, T.quarter + 0.35));

  /* 넷째 장면: 청소가 끝나는 곳 */
  const minor = seg(t, T.quarter + 0.1, T.quarter + 0.4);
  const dotShow = seg(t, T.quarter + 0.3, T.quarter + 0.45);
  const dotX = lerp(X0, xAt(1 / 4), seg(t, T.quarter + 0.45, T.quarter + 1.6));
  const quarterNum = seg(t, T.quarter + 1.6, T.quarter + 1.9);
  const guide = seg(t, T.quarter + 1.8, T.quarter + 2.2);
  const note = seg(t, T.quarter + 2.0, T.quarter + 2.3);

  /* 다섯째 장면: 차지하는 몫 */
  const braceA = seg(t, T.share + 0.1, T.share + 0.5, ease.out);
  const braceB = seg(t, T.share + 0.5, T.share + 0.9, ease.out);
  const law = seg(t, T.share + 1.3, T.share + 1.7);

  return (
    <g>
      {/* 줄(바탕) */}
      <Fade show={track}>
        <rect x={X0} y={LY - BH} width={L} height={BH * 2} rx={3} style={{ fill: C.sunken, stroke: C.line, strokeWidth: 1.5 }} />
      </Fade>
      {/* 찍힌 테두리 */}
      {painted.map((w, i) =>
        w > 0.01 ? (
          <rect key={`p${i}`} x={r2(X0 + (i * L) / 4)} y={LY - BH} width={r2(w)} height={BH * 2} style={{ fill: i === 0 ? C.function : C.geometry, opacity: 0.9 }} />
        ) : null,
      )}
      {[1, 2, 3].map((i) =>
        d > (i * L) / 4 ? <line key={`s${i}`} x1={r2(xAt(i / 4))} x2={r2(xAt(i / 4))} y1={LY - BH} y2={LY + BH} style={{ stroke: C.surface, strokeWidth: 2 }} /> : null,
      )}

      {/* 눈금: 0, 1/2, 1 (셋째 장면) · 1/4, 3/4 (넷째 장면) */}
      {major.map((v, i) => {
        const show = stagger(t, T.scale + 0.4, 0.15, 0.3, i);
        if (show <= 0.001) return null;
        return (
          <g key={`M${v}`} opacity={r2(show)}>
            <line x1={r2(xAt(v))} x2={r2(xAt(v))} y1={LY - BH - 5} y2={LY + BH + 4} style={{ stroke: C.ink, strokeWidth: 2 }} />
            <MathLabel x={xAt(v)} y={NUM_Y} size={20} tex={v === 0.5 ? "\\frac{1}{2}" : String(v)} />
          </g>
        );
      })}
      {["불가능하다", "반반이다", "확실하다"].map((w, i) => {
        const show = stagger(t, T.scale + 1.1, 0.15, 0.3, i);
        if (show <= 0.001) return null;
        return (
          <Label key={w} x={xAt(major[i])} y={WORD_Y} size={18} color={C.inkSoft} opacity={r2(show)}>
            {w}
          </Label>
        );
      })}
      <Fade show={minor}>
        {[0.25, 0.75].map((v) => (
          <line key={`m${v}`} x1={r2(xAt(v))} x2={r2(xAt(v))} y1={LY - BH - 3} y2={LY + BH + 3} style={{ stroke: C.inkSoft, strokeWidth: 2 }} />
        ))}
      </Fade>
      <Fade show={whole}>
        <Brace from={[X1, BRACE_Y]} to={[X0, BRACE_Y]} label="회전판 한 바퀴" labelColor={C.ink} />
      </Fade>

      {/* 회전판 */}
      <g>
        <g transform={`translate(${r2(cx)} ${r2(cy)}) rotate(${r2(rho)})`}>
          {CELLS.map((c, j) => (
            <path key={j} d={c.d} style={{ fill: c.color, opacity: 0.9, stroke: C.surface, strokeWidth: 2 }} />
          ))}
          <circle cx={0} cy={0} r={r2(R)} style={{ fill: "none", stroke: C.inkSoft, strokeWidth: 2 }} />
          <circle cx={0} cy={0} r={7} style={{ fill: C.surface, stroke: C.inkSoft, strokeWidth: 2 }} />
        </g>
        {CELLS.map((c, j) => {
          const [x, y] = at(cx, cy, R * 0.6, c.mid + rho);
          return (
            <Label key={`n${j}`} x={x} y={y} size={18} weight="bold" color={C.surface} halo={false}>
              {c.name}
            </Label>
          );
        })}
      </g>
      <Fade show={leave}>
        <path d={NEEDLE} strokeLinejoin="round" style={{ fill: C.ink, stroke: C.surface, strokeWidth: 2 }} />
      </Fade>
      {/* 첫 장면: 1, 2, 3, 4 — 크기가 같은 칸 4개 */}
      {CELLS.map((c, j) => {
        const p = stagger(t, 0.3, 0.4, 0.3, j, ease.out) * leave;
        if (p <= 0.001) return null;
        const [x, y] = at(P1X, CYW, R + 17, c.mid);
        return (
          <Appear key={`c${j}`} p={p} dy={0} scale={0.6} origin={[x, y]}>
            <Label x={x} y={y} size={18} weight="bold" color={C.inkSoft}>
              {String(j + 1)}
            </Label>
          </Appear>
        );
      })}
      <Fade show={sideA}>
        <Label x={P1X + R + 18} y={CYW - 36} anchor="start" size={20} weight="bold" color={C.function}>
          청소 1칸
        </Label>
      </Fade>
      <Fade show={sideB}>
        <Label x={P1X - R - 18} y={CYW + 40} anchor="end" size={20} weight="bold" color={C.geometry}>
          쉬기 3칸
        </Label>
      </Fade>

      {/* 넷째 장면: 청소가 끝나는 곳 = 1/4 */}
      <Fade show={guide}>
        <Line from={[xAt(1 / 4), LY - BH - 12]} to={[xAt(1 / 4), NOTE_Y + 16]} color={C.function} width={2} dashed progress={guide} />
      </Fade>
      <Fade show={note}>
        <Label x={xAt(1 / 4)} y={NOTE_Y} size={20} weight="bold" color={C.function}>
          ~아닐 것 같다
        </Label>
      </Fade>
      <Fade show={quarterNum}>
        <MathLabel x={xAt(1 / 4)} y={NUM_Y} size={20} tex="\textcolor{function}{\frac{1}{4}}" />
      </Fade>
      <Fade show={dotShow}>
        <circle cx={r2(dotX)} cy={LY} r={9} style={{ fill: C.function, stroke: C.surface, strokeWidth: 3 }} />
      </Fade>

      {/* 다섯째 장면: 청소 1/4, 쉬기 3/4 */}
      <Appear p={braceA} dy={8}>
        <Brace from={[xAt(1 / 4) - 2, BRACE_Y]} to={[X0 + 2, BRACE_Y]} color={C.function} />
        <MathLabel x={(X0 + xAt(1 / 4)) / 2} y={BRACE_Y - 18} valign="bottom" size={20} tex="\textcolor{function}{\text{청소} \; \frac{1}{4}}" />
      </Appear>
      <Appear p={braceB} dy={8}>
        <Brace from={[X1 - 2, BRACE_Y]} to={[xAt(1 / 4) + 2, BRACE_Y]} color={C.geometry} />
        <MathLabel x={(xAt(1 / 4) + X1) / 2} y={BRACE_Y - 18} valign="bottom" size={20} tex="\textcolor{geometry}{\text{쉬기} \; \frac{3}{4}}" />
      </Appear>
      <Fade show={law}>
        <MathLabel x={240} y={40} size={24} tex="\textcolor{function}{1\text{칸}} \div 4\text{칸} = \textcolor{function}{\frac{1}{4}}" />
      </Fade>
    </g>
  );
}
