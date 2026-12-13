/**
 * 중2 부등식의 성질 — 수직선 위에서 보는 '음수를 곱하면 방향이 바뀐다'.
 * 2 < 4의 두 점(보라 2, 파랑 4)에 양변 × 2를 하면 0에서 두 배로 멀어져 4 < 8, 순서가 그대로다.
 * 양변 × (−1)을 하면 두 점이 0을 가운데 두고 반 바퀴 돌아 반대쪽으로 넘어가 −2, −4가 된다.
 * 이제 −2가 −4의 오른쪽이라 −2 > −4, 부등호 방향이 바뀐다.
 * 점의 자리는 수직선 위의 정확한 값이다(× (−1)은 0을 중심으로 한 반 바퀴 돌기와 같은 자리로 간다).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Fade, MathLabel, NumberLine, lerp, measureTex, numberLine, pulse, r2, seg } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, double: 3.5, negate: 8, result: 13, end: 18 };

export const meta: AnimMeta = {
  title: "양수를 곱하면 순서가 그대로, 음수를 곱하면 0을 사이에 두고 뒤집혀 부등호 방향이 바뀌어요",
  strand: "algebra",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "수직선에서 $2$는 $4$의 왼쪽에 있어요. 그래서 $2 < 4$예요." },
    { at: T.double, caption: "양변에 $2$를 곱하면 두 점이 $0$에서 두 배로 멀어져요. $4 < 8$, 순서가 그대로예요." },
    { at: T.negate, caption: "다시 $2 < 4$에서 $-1$을 곱해요. 두 점이 $0$을 가운데 두고 반대쪽으로 넘어가 $-2$, $-4$가 돼요." },
    { at: T.result, caption: "이제 $-2$가 $-4$의 오른쪽이라 $-2 > -4$예요. 음수를 곱하면 부등호 방향이 바뀌어요." },
  ],
  still: T.end,
};

const LINE = numberLine({ min: -9, max: 9, x0: 240 - 9 * 23, x1: 240 + 9 * 23, y: 214 });
const A = C.algebra;
const B = C.function;
const K = C.ink;
/** 반 바퀴 길의 납작한 정도(세로 / 가로) */
const SQUASH = 0.6;

/* ───── 색을 나눈 식 ───── */

type Piece = [tex: string, color: string, gapBefore: number];

function Row({ cx, y, items, size }: { cx: number; y: number; items: Piece[]; size: number }) {
  const xs: number[] = [];
  let at = 0;
  for (const [tex, , gap] of items) {
    xs.push(at + gap);
    at += gap + measureTex(tex, size).width;
  }
  const left = cx - at / 2;
  return (
    <g>
      {items.map(([tex, color], i) => (
        <MathLabel key={i} tex={tex} x={r2(left + xs[i])} y={y} size={size} anchor="start" color={color} />
      ))}
    </g>
  );
}

const ineq = (a: string, sign: string, b: string, signColor: string = K): Piece[] => [
  [a, A, 0],
  [sign, signColor, 10],
  [b, B, 10],
];

/** 반 바퀴 길(0을 가운데 두고) — 시작 값 v0, 돈 정도 p(0~1) */
function arcPoint(v0: number, p: number): [number, number] {
  const r = v0 * LINE.unit;
  return [LINE.X(0) + r * Math.cos(Math.PI * p), LINE.y - r * Math.sin(Math.PI * p) * SQUASH];
}

function arcPath(v0: number, p: number) {
  const n = Math.max(2, Math.ceil(24 * p));
  const pts = Array.from({ length: n + 1 }, (_, i) => arcPoint(v0, (p * i) / n));
  return "M" + pts.map(([x, y]) => `${r2(x)} ${r2(y)}`).join("L");
}

/** 점과 값 — 넘어간 뒤의 값은 흐려진 반 바퀴 길 위에 조금 더 높이 쓴다 */
function Point({ x, y, color, label, labelOpacity = 1, side = false }: { x: number; y: number; color: string; label: string; labelOpacity?: number; side?: boolean }) {
  return (
    <g>
      <circle cx={r2(x)} cy={r2(y)} r={7} style={{ fill: color, stroke: C.paper, strokeWidth: 2 }} />
      {labelOpacity > 0.001 && (
        <MathLabel
          tex={label}
          x={x}
          y={side ? y - 26 : y - 22}
          size={22}
          color={color}
          opacity={labelOpacity < 0.999 ? r2(labelOpacity) : undefined}
        />
      )}
    </g>
  );
}

export default function M2NumberLineFlip({ t }: AnimProps) {
  // 1. × 2: 늘어났다가(4.0~5.6) 다시 돌아온다(8.2~8.9)
  const grow = seg(t, 4.0, 5.6);
  const back = seg(t, 8.2, 8.9);
  const m = lerp(1, 2, grow) - back;
  const ghost = seg(t, 4.0, 4.3) * (1 - back);
  // 2. × (−1): 반 바퀴
  const turn = seg(t, 9.4, 11.4);
  const pivot = pulse(t, 9.2, 0.9);
  // 길은 도는 동안 진하게, 내려앉으면 흐리게 남긴다(값을 가리지 않게)
  const arcs = seg(t, 9.4, 9.6) * (1 - 0.6 * seg(t, 11.4, 11.7));
  // 식
  const op2 = seg(t, 3.7, 4.0) * (1 - seg(t, 8.05, 8.25));
  const opNeg = seg(t, 8.25, 8.5);
  const s48 = seg(t, 5.6, 5.9) * (1 - seg(t, 8.2, 8.5));
  const sFlip = seg(t, 13.3, 13.8);
  const s24 = 1 - Math.max(s48, sFlip);
  const signGlow = pulse(t, 13.8, 1.0);

  // 점의 자리와 이름(바뀌는 이름은 겹쳐서 바꾼다)
  const flipped = turn > 0;
  const pa: [number, number] = flipped ? arcPoint(2, turn) : [LINE.X(2 * m), LINE.y];
  const pb: [number, number] = flipped ? arcPoint(4, turn) : [LINE.X(4 * m), LINE.y];
  // 늘어날 때는 이름을 겹쳐 바꾸고, 2와 4로 돌아가는 동안(8.2~8.9)과 돌 때는 옛 이름을 지웠다가 다 온 뒤 새 이름을 쓴다
  const oldShow = flipped ? 1 - seg(t, 9.4, 9.7) : 1 - seg(t, 5.55, 5.8) * (1 - seg(t, 8.85, 9.1));
  const newShow = flipped ? seg(t, 11.35, 11.6) : seg(t, 5.55, 5.8) * (1 - seg(t, 8.2, 8.4));
  const la = flipped ? ["2", "-2"] : ["2", "4"];
  const lb = flipped ? ["4", "-4"] : ["4", "8"];

  return (
    <g>
      <NumberLine line={LINE} labelStep={2} />

      {/* 0 — 돌기의 가운데 */}
      {pivot > 0.001 && (
        <circle cx={LINE.X(0)} cy={LINE.y} r={r2(9 + 6 * pivot)} style={{ fill: "none", stroke: C.inkSoft, strokeWidth: 2, opacity: r2(pivot) }} />
      )}

      {/* 늘어나기 전 자리 */}
      <Fade show={ghost}>
        <circle cx={LINE.X(2)} cy={LINE.y} r={7} style={{ fill: C.paper, stroke: A, strokeWidth: 2, strokeDasharray: "3 3" }} />
        <circle cx={LINE.X(4)} cy={LINE.y} r={7} style={{ fill: C.paper, stroke: B, strokeWidth: 2, strokeDasharray: "3 3" }} />
      </Fade>

      {/* 반 바퀴 길 */}
      {flipped && (
        <g opacity={r2(arcs)}>
          <path d={arcPath(2, turn)} style={{ fill: "none", stroke: A, strokeWidth: 2, strokeDasharray: "5 5" }} />
          <path d={arcPath(4, turn)} style={{ fill: "none", stroke: B, strokeWidth: 2, strokeDasharray: "5 5" }} />
        </g>
      )}

      <Point x={pb[0]} y={pb[1]} color={B} label={lb[0]} labelOpacity={oldShow} />
      <Point x={pb[0]} y={pb[1]} color={B} label={lb[1]} labelOpacity={newShow} side={flipped} />
      <Point x={pa[0]} y={pa[1]} color={A} label={la[0]} labelOpacity={oldShow} />
      <Point x={pa[0]} y={pa[1]} color={A} label={la[1]} labelOpacity={newShow} side={flipped} />

      {/* 무엇을 했나 */}
      <Fade show={op2}>
        <MathLabel tex="\text{양변에 } \times 2" x={240} y={28} size={20} color={C.inkSoft} />
      </Fade>
      <Fade show={opNeg}>
        <MathLabel tex="\text{양변에 } \times (-1)" x={240} y={28} size={20} color={C.inkSoft} />
      </Fade>

      {/* 두 수의 크기 */}
      <Fade show={s24}>
        <Row cx={240} y={70} size={32} items={ineq("2", "<", "4")} />
      </Fade>
      <Fade show={s48}>
        <Row cx={240} y={70} size={32} items={ineq("4", "<", "8")} />
      </Fade>
      <Fade show={sFlip}>
        <rect x={222} y={50} width={36} height={40} rx={8} style={{ fill: "none", stroke: C.number, strokeWidth: 2, opacity: r2(0.35 + 0.65 * signGlow) }} />
        <Row cx={240} y={70} size={32} items={ineq("-2", ">", "-4", C.number)} />
      </Fade>
    </g>
  );
}
