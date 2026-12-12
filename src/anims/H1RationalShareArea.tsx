/**
 * 고1 유리함수 — 피자 4판을 x명이 나누면 몫 y = 4/x (asymptote).
 * 한 사람의 몫을 폭 1짜리 기둥으로 세우면, x명의 기둥을 합친 직사각형의 넓이는 늘 피자 4판이다(x × y = 4).
 * 사람이 1 → 2 → 4 → 8 → 16명으로 늘면 직사각형은 넓고 낮아지고, 오른쪽 위 꼭짓점이 곡선 y = 4/x를 그린다.
 * 세로로 4배 확대해도 기둥은 남아 있다. 높이가 0이면 넓이도 0이라 몫은 0이 될 수 없다 → x축은 점근선.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Axes, C, Dot, Label, Line, MathLabel, Plot, clamp01, coordWindow, pulse, seg, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { one: 0, grow: 2.6, more: 6.9, zoom: 11.4, never: 14.2, end: 17 };

export const meta: AnimMeta = {
  title: "피자 4판을 x명이 나누면 — 넓이가 늘 4판인 직사각형의 꼭짓점이 y = 4/x를 그리고, 높이는 0이 되지 않아요",
  strand: "function",
  duration: T.end,
  chapters: [
    { at: T.one, caption: "피자 $4$판을 $x$명이 나눠요. 한 사람의 몫을 기둥으로 세우면 $1$명은 $4$판이에요." },
    { at: T.grow, caption: "$2$명이면 $2$판씩, $4$명이면 $1$판씩이에요. 기둥을 합친 넓이는 늘 $4$판이에요." },
    { at: T.more, caption: "$8$명이면 $0.5$판, $16$명이면 $0.25$판이에요. 꼭짓점이 곡선 $y = \\frac{4}{x}$를 그려요." },
    { at: T.zoom, caption: "세로로 $4$배 크게 보면 낮아진 기둥이 또렷해요. 넓이는 여전히 $4$판이에요." },
    { at: T.never, caption: "높이가 $0$이면 넓이도 $0$이라 몫은 $0$이 될 수 없어요. 곡선은 $x$축에 닿지 않아요." },
  ],
  still: T.end,
};

/** 멈추는 사람 수와 움직이는 시간 */
const STOPS = [1, 2, 4, 8, 16];
const MOVES: { from: number; to: number; at: number; dur: number }[] = [
  { from: 1, to: 2, at: T.grow + 0.2, dur: 1.0 },
  { from: 2, to: 4, at: T.grow + 2.0, dur: 1.0 },
  { from: 4, to: 8, at: T.more + 0.2, dur: 1.0 },
  { from: 8, to: 16, at: T.more + 2.0, dur: 1.2 },
];
const SHARE: Record<number, string> = { 1: "4", 2: "2", 4: "1", 8: "0.5", 16: "0.25" };

/** 시각 t의 사람 수(기둥 폭). 두 멈춤 사이는 곱으로 고르게 늘어난다 */
function peopleAt(t: number): number {
  let w = 1;
  for (const m of MOVES) {
    const p = seg(t, m.at, m.at + m.dur);
    if (p > 0) w = m.from * Math.pow(m.to / m.from, p);
  }
  return w;
}

/** 멈춘 사람 수의 식(예: 2 × 2 = 4)이 보이는 정도: 닿으면 나타나고 떠나기 직전에 사라진다 */
function stopOpacity(t: number, i: number): number {
  const arrive = i === 0 ? null : MOVES[i - 1].at + MOVES[i - 1].dur;
  const leave = i < MOVES.length ? MOVES[i].at : null;
  const shown = arrive == null ? 1 : seg(t, arrive, arrive + 0.3);
  const gone = leave == null ? 0 : seg(t, leave - 0.25, leave);
  return Math.min(shown, 1 - gone);
}

const X_MAX = 20;
const Y_TOP = 4.7;
const ZOOM = 4;
const BOX = [46, 24, 410, 236] as const;

export default function H1RationalShareArea({ t }: AnimProps) {
  const z = seg(t, T.zoom + 0.2, T.zoom + 1.5);
  const yTop = Y_TOP / Math.pow(ZOOM, z);
  const W = coordWindow({ x: [0, X_MAX], y: [0, yTop], box: BOX });
  const f = (x: number) => 4 / x;

  const w = peopleAt(t);
  const h = f(w);
  const corner: Pt = W.P(w, h);

  /* 꼭짓점 반짝(1명일 때와 멈출 때마다) */
  const glow = Math.max(pulse(t, 0.4, 1.4), ...MOVES.map((m) => pulse(t, m.at + m.dur, 0.6)));

  /* 마지막 장면: 곡선을 오른쪽 끝까지 잇고 x축을 점근선으로 */
  const extend = seg(t, T.never + 0.2, T.never + 1.1);
  const asym = seg(t, T.never + 0.5, T.never + 1.1);

  /* 세로 눈금: 확대 전 1~4, 확대 후 0.25~1(큰 눈금은 위로 밀려 나가기 전에, 작은 눈금은 사이가 벌어진 뒤에) */
  const big = clamp01(1 - z / 0.35);
  const small = clamp01((z - 0.45) / 0.55);
  const yTicks: { v: number; text: string; opacity: number }[] = [
    { v: 4, text: "4", opacity: big },
    { v: 3, text: "3", opacity: big },
    { v: 2, text: "2", opacity: big },
    { v: 1, text: "1", opacity: 1 },
    { v: 0.75, text: "0.75", opacity: small },
    { v: 0.5, text: "0.5", opacity: small },
    { v: 0.25, text: "0.25", opacity: small },
  ];

  const ay = W.Y(0);
  const dividers: number[] = [];
  for (let k = 1; k < w - 1e-6; k++) dividers.push(k);

  /** 곡선은 창 안에서만(맨 위 y 이름과 겹치지 않게 조금 아래까지) */
  const curveFrom = Math.max(1, 4 / (yTop * 0.92));

  return (
    <g>
      {/* 축 */}
      <Axes win={W} yLabel="y\text{(판)}" xTicks={[4, 8, 12, 16]} />
      <MathLabel tex="x\text{(명)}" x={W.right + 8} y={ay + 8} size={20} anchor="end" valign="top" color={C.inkSoft} />
      {yTicks.map((k) => {
        const y = W.Y(k.v);
        if (y < W.top + 8 || k.opacity <= 0.01) return null;
        return (
          <g key={k.text} opacity={k.opacity}>
            <line x1={W.left - 5} x2={W.left + 5} y1={y} y2={y} style={{ stroke: C.inkSoft, strokeWidth: 2 }} />
            <Label x={W.left - 9} y={y} size={18} anchor="end" color={C.inkSoft}>
              {k.text}
            </Label>
          </g>
        );
      })}

      {/* 몫 기둥을 합친 직사각형(넓이 = 피자 4판) */}
      <rect x={W.X(0)} y={W.Y(h)} width={W.X(w) - W.X(0)} height={ay - W.Y(h)} style={{ fill: C.geometrySoft, stroke: C.geometry, strokeWidth: 2.5 }} />
      {dividers.map((k) => (
        <Line key={k} from={[W.X(k), ay]} to={[W.X(k), W.Y(h)]} color={C.geometry} width={1.2} opacity={0.55} />
      ))}

      {/* 꼭짓점이 그린 곡선 */}
      <Plot win={W} f={f} from={curveFrom} to={w} />
      {extend > 0 && <Plot win={W} f={f} from={w} to={X_MAX} progress={extend} />}

      {/* x축 = 점근선 */}
      {asym > 0 && (
        <g opacity={asym}>
          <Line from={[W.X(0), ay]} to={[W.right + 6, ay]} color={C.gold} width={3.5} dashed />
          <Label x={W.X(18)} y={ay - 16} size={18} color={C.gold} weight="bold">
            점근선
          </Label>
        </g>
      )}

      <Dot at={corner} r={6 + 2 * glow} color={C.function} ring />

      {/* 사람 수 × 몫 = 4 */}
      <MathLabel tex="x \times y = 4" x={380} y={52} size={26} color={C.ink} />
      {STOPS.map((s, i) => {
        const o = stopOpacity(t, i);
        return o > 0.01 ? <MathLabel key={s} tex={`${s} \\times ${SHARE[s]} = 4`} x={380} y={90} size={24} color={C.geometry} opacity={o} /> : null;
      })}
      {z > 0 && (
        <Label x={380} y={124} size={18} color={C.inkSoft} opacity={z}>
          세로 4배 확대
        </Label>
      )}
    </g>
  );
}
