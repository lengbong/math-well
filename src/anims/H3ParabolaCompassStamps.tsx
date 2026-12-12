/**
 * 고3 포물선 — 두 줄이 같은 곳에 도장 찍기(stamp).
 * 핀(초점) F(1, 0)과 자(준선) x = −1. 꼭짓점 O에서는 두 줄이 모두 1.
 * 길이 r마다 "F에서 r인 곳"(파란 원호, 컴퍼스 자국)과 "자에서 r인 곳"(자에서 r만큼 밀려난 주황 점선)을 그리면
 * 둘이 만나는 두 점 (r − 1, ±2√(r − 1))에 초록 도장이 찍힌다: r = 2 → (1, ±2), 3 → (2, ±2√2), 4 → (3, ±2√3), 5 → (4, ±4).
 * 마지막에 도장을 이은 곡선 y² = 4x를 그리고, (4, 4)에서 파란 줄 PF = 주황 줄 PH = 5(3·4·5 직각삼각형)를 보인다.
 * 색은 위젯 H3ConicParabolaPin과 같다: 파란 줄·핀 function, 주황 줄·자 gold, 도장·곡선 geometry.
 * 바로 뒤 확인 문제(F(3, 0), 자 x = −3, x = 5 → 8)와 수가 다르다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Axes, C, Dot, Fade, Grid, Label, Line, MathLabel, arcPath, coordWindow, lerp, pathOf, r2, seg } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, two: 3.2, more: 7.8, curve: 13.4, end: 17.8 };

export const meta: AnimMeta = {
  title: "초점 F까지의 거리와 준선까지의 거리가 같은 점을 길이 2, 3, 4, 5마다 원과 직선의 교점으로 찾아 이으면 포물선이 된다",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "핀 F와 자(준선) 한가운데의 점 O에서는 파란 줄과 주황 줄이 모두 $1$이에요." },
    { at: T.two, caption: "F에서 $2$인 곳은 원(파란 원호), 자에서 $2$인 곳은 주황 직선이에요. 둘이 만나는 두 곳에 도장을 찍어요." },
    { at: T.more, caption: "길이를 $3, 4, 5$로 늘려도 원과 직선은 두 곳에서 만나요. 도장이 늘어나요." },
    { at: T.curve, caption: "도장을 이으면 포물선이에요. 곡선 위 어디서나 파란 줄과 주황 줄이 같아요." },
  ],
  still: T.end,
};

const G = coordWindow({ x: [-3.6, 5.4], y: [-4.6, 4.6], box: [12, 10, 290, 290], equal: true });
const F = G.P(1, 0);
const DIR = -1;

const BLUE = C.function;
const ORANGE = C.gold;
const GREEN = C.geometry;

const SPAN = (18 * Math.PI) / 180;

/** 길이 r: F에서 r, 자에서 r인 두 점(r − 1, ±2√(r − 1))과 그 점의 각(F 기준) */
const LENGTHS = [2, 3, 4, 5].map((r) => {
  const x = r - 1;
  const y = 2 * Math.sqrt(r - 1);
  const th = Math.acos((r - 2) / r);
  // 원호가 그림 위·아래 끝(|y| = 4.45)을 넘지 않게 바깥쪽 끝을 줄인다
  const out = r <= 4.45 ? th + SPAN : Math.min(th + SPAN, Math.asin(4.45 / r));
  return { r, x, y, th, out };
});

/** 3·4·5의 시작 시각(장면 3) */
const MORE_AT = (i: number) => 8.3 + 1.5 * i;
/** 길이 r(2~5)을 그리기 시작하는 시각 */
const startOf = (k: number) => (k === 0 ? 3.5 : MORE_AT(k - 1));

/** 포물선 y² = 4x를 꼭짓점에서 위·아래로 — w는 y좌표 */
const BRANCH = (sign: 1 | -1, p: number) => {
  const n = 80;
  const W = 4.5 * p;
  return Array.from({ length: n + 1 }, (_, i) => {
    const w = (sign * W * i) / n;
    return G.P((w * w) / 4, w);
  });
};

export default function H3ParabolaCompassStamps({ t }: AnimProps) {
  // 1. 꼭짓점
  const vStamp = seg(t, 0.5, 0.9);
  const vPF = seg(t, 1.0, 1.6);
  const vPH = seg(t, 1.7, 2.3);
  // 2. 길이 2의 줄
  const twoLines = seg(t, 6.1, 6.8) * (1 - seg(t, 8.0, 8.3));
  // 4. 곡선
  const clear = 1 - seg(t, 13.6, 14.0);
  const curve = seg(t, 14.1, 15.1);
  const lastPF = seg(t, 15.3, 15.7);
  const lastPH = seg(t, 15.7, 16.1);
  const fives = seg(t, 16.1, 16.4);

  // 지금 보여 주는 길이(오른쪽 읽기판)
  let r = 1;
  LENGTHS.forEach((L, k) => {
    if (t >= startOf(k)) r = L.r;
  });

  const top = LENGTHS[3];

  return (
    <g>
      <Grid win={G} color={C.line} />
      <Axes win={G} />

      {/* 자(준선) */}
      <line x1={r2(G.X(DIR))} y1={r2(G.top)} x2={r2(G.X(DIR))} y2={r2(G.bottom)} style={{ stroke: ORANGE, strokeWidth: 6, opacity: 0.3 }} />
      <line x1={r2(G.X(DIR))} y1={r2(G.top)} x2={r2(G.X(DIR))} y2={r2(G.bottom)} style={{ stroke: ORANGE, strokeWidth: 2.2 }} />
      <Label x={G.X(DIR) - 10} y={G.Y(4.1)} size={20} anchor="end" color={ORANGE} weight="bold">
        준선(자)
      </Label>

      {/* 길이 r마다: 파란 원호(F에서 r) · 주황 점선(자에서 r) · 도장 */}
      {LENGTHS.map((L, k) => {
        const s = startOf(k);
        const arc = seg(t, s, s + 0.5);
        const slide = seg(t, s + 0.55, s + 1.05);
        const next = k < 3 ? startOf(k + 1) : 99;
        const dim = 1 - 0.7 * seg(t, next, next + 0.3);
        const show = dim * clear;
        if (arc <= 0) return null;
        const R = L.r * G.ux;
        // 위쪽은 반시계로, 아래쪽은 시계로(가로축에 대칭)
        const a = (sign: 1 | -1) => {
          const a0 = L.th - SPAN;
          const a1 = lerp(a0, L.out, arc);
          return arcPath(F, R, sign * a0, sign * a1);
        };
        const lx = lerp(DIR, L.x, slide);
        return (
          <g key={L.r} opacity={show}>
            <path d={a(1)} fill="none" strokeLinecap="round" style={{ stroke: BLUE, strokeWidth: 2.5 }} />
            <path d={a(-1)} fill="none" strokeLinecap="round" style={{ stroke: BLUE, strokeWidth: 2.5 }} />
            {slide > 0 && (
              <line x1={r2(G.X(lx))} y1={r2(G.Y(4.5))} x2={r2(G.X(lx))} y2={r2(G.Y(-4.5))} strokeDasharray="6 6" style={{ stroke: ORANGE, strokeWidth: 2 }} />
            )}
          </g>
        );
      })}

      {/* 길이 2의 두 줄(위쪽 도장) */}
      <Fade show={twoLines}>
        <Line from={G.P(1, 2)} to={F} color={BLUE} width={3.5} />
        <Line from={G.P(1, 2)} to={G.P(DIR, 2)} color={ORANGE} width={3.5} />
      </Fade>

      {/* 포물선 */}
      <path d={pathOf(BRANCH(1, curve))} fill="none" strokeLinecap="round" style={{ stroke: GREEN, strokeWidth: 3.5 }} />
      <path d={pathOf(BRANCH(-1, curve))} fill="none" strokeLinecap="round" style={{ stroke: GREEN, strokeWidth: 3.5 }} />

      {/* 꼭짓점의 두 줄 */}
      <Line from={G.P(0, 0)} to={F} color={BLUE} width={4} progress={vPF} opacity={1 - seg(t, 3.3, 3.6)} />
      <Line from={G.P(0, 0)} to={G.P(DIR, 0)} color={ORANGE} width={4} progress={vPH} opacity={1 - seg(t, 3.3, 3.6)} />

      {/* (4, 4)의 두 줄: 5와 5 */}
      <Line from={G.P(top.x, top.y)} to={F} color={BLUE} width={3.5} progress={lastPF} />
      <Line from={G.P(top.x, top.y)} to={G.P(DIR, top.y)} color={ORANGE} width={3.5} progress={lastPH} />
      <Fade show={fives}>
        <MathLabel tex="5" x={G.X(2.95)} y={G.Y(1.65)} size={24} color={BLUE} />
        <MathLabel tex="5" x={G.X(1.5)} y={G.Y(top.y) + 18} size={24} color={ORANGE} />
      </Fade>

      {/* 도장 */}
      <Fade show={vStamp}>
        <Dot at={G.P(0, 0)} r={6} color={GREEN} />
      </Fade>
      {LENGTHS.map((L, k) => {
        const p = seg(t, startOf(k) + 1.1, startOf(k) + 1.35);
        return (
          <Fade key={L.r} show={p}>
            <Dot at={G.P(L.x, L.y)} r={6} color={GREEN} />
            <Dot at={G.P(L.x, -L.y)} r={6} color={GREEN} />
          </Fade>
        );
      })}

      <Fade show={vStamp}>
        <MathLabel tex="O" x={G.X(0) - 10} y={G.Y(0) + 18} size={22} color={C.inkSoft} />
      </Fade>

      {/* 핀 F */}
      <Dot at={F} r={6} color={BLUE} />
      <MathLabel tex="F" x={F[0] + 12} y={F[1] + 18} size={24} color={BLUE} />

      {/* 읽기판 */}
      <Fade show={vPF}>
        <Label x={382} y={86} size={20} color={C.inkSoft}>
          도장에서 잰 길이
        </Label>
        <Label x={392} y={130} size={20} anchor="end" color={BLUE} weight="bold">
          파란 줄
        </Label>
        <MathLabel tex={String(r)} x={410} y={130} size={30} anchor="start" color={BLUE} />
      </Fade>
      <Fade show={vPH}>
        <Label x={392} y={176} size={20} anchor="end" color={ORANGE} weight="bold">
          주황 줄
        </Label>
        <MathLabel tex={String(r)} x={410} y={176} size={30} anchor="start" color={ORANGE} />
      </Fade>
    </g>
  );
}
