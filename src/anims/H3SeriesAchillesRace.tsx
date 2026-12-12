/**
 * 고3 급수 — 끝없이 더해도 유한할 수 있다(half-cup).
 * 도입의 아킬레스와 거북: 거북이 100 m 앞에서 출발하고 아킬레스는 거북보다 2배 빠르다.
 * k단계에 아킬레스는 100/2^(k−1) m를 달려 거북이 있던 곳에 닿고, 그사이 거북은 그 절반을 더 간다.
 * 아킬레스가 k단계까지 달린 거리 P(k) = 200(1 − 1/2^k) → 200. 1단계 시간을 1로 하면 걸린 시간도 1 + 1/2 + 1/4 + … → 2.
 * 마지막 장은 같은 경주를 일정한 빠르기로 다시 돌린다: 끝없는 단계의 끝점들은 200 m 앞에 몰려 있고, 시간 2에 그곳을 지나 따라잡는다.
 * 색: 아킬레스·지금까지 달린 거리 = 파랑(위젯 H3SeqLimitCup의 물 높이), 이번 단계 = 주황(위젯의 이번 조각),
 *     합(200 m, 2) = 초록 점선(위젯의 '끝까지 부으면'), 거북 = 초록 점, 걸린 시간 = 보라, 따라잡은 곳 = 주황.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, C, Dim, Dot, Fade, Label, Line, alpha, ease, lerp, seg, stagger } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, stages: 3.5, many: 9.5, time: 13.5, race: 17.5, end: 21.5 };

export const meta: AnimMeta = {
  title: "아킬레스가 달리는 거리 100 + 50 + 25 + …와 걸리는 시간 1 + 1/2 + 1/4 + …는 유한해서, 끝없는 단계를 지나 200 m에서 거북을 따라잡는다",
  strand: "function",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "거북이 $100$ m 앞에서 출발해요. 아킬레스는 거북보다 $2$배 빨라요." },
    { at: T.stages, caption: "아킬레스가 거북이 있던 곳에 닿으면 거북은 또 앞에 있어요. 간격은 반씩 줄어요." },
    { at: T.many, caption: "단계는 끝없이 이어져도, 달린 거리 $100 + 50 + 25 + \\cdots$는 $200$ m에 다가가요." },
    { at: T.time, caption: "1단계 시간을 $1$로 하면 걸린 시간은 $1 + \\frac{1}{2} + \\frac{1}{4} + \\cdots$, 모두 $2$ 안이에요." },
    { at: T.race, caption: "같은 경주를 다시 봐요. 끝없는 단계를 시간 $2$에 다 지나, $200$ m에서 따라잡아요." },
  ],
  still: T.end,
};

/* ───── 크기 ───── */

const X0 = 44; // 0 m
const PX = 1.6; // 1 m(또는 시간 0.01)의 길이
const xOf = (m: number) => X0 + m * PX;
const TRACK_Y = 64;
const DIST_Y = 128; // 달린 거리 막대 위
const TIME_Y = 210; // 걸린 시간 막대 위
const BAR_H = 22;
const STAGES = 14;

/** 아킬레스가 k단계를 마친 곳 = 거북이 (k−1)단계를 마친 곳 */
const P = (k: number) => 200 * (1 - 2 ** -k);

/** k단계의 진행(0~1). 한 단계 안에서는 빠르기가 일정하다 */
function stageP(t: number, k: number) {
  if (k === 1) return seg(t, 3.75, 5.25, ease.linear);
  if (k === 2) return seg(t, 5.7, 6.45, ease.linear);
  if (k === 3) return seg(t, 6.9, 7.28, ease.linear);
  const s = 9.75 + (k - 4) * 0.3;
  return seg(t, s, s + 0.22, ease.linear);
}

/** 지금 단계까지의 두 사람 자리(m) */
function stagePos(t: number) {
  let a = 0;
  let b = 100;
  let done = 0;
  for (let k = 1; k <= STAGES; k++) {
    const p = stageP(t, k);
    if (p <= 0) break;
    a = lerp(P(k - 1), P(k), p);
    b = lerp(P(k), P(k + 1), p);
    if (p >= 1) done = k;
  }
  return { a, b, done };
}

/** 마지막 장: 일정한 빠르기로 다시 달리기. τ = 1단계 시간을 1로 잰 시간 */
const RACE_END = 2.3;
const raceTau = (t: number) => RACE_END * seg(t, 18.0, 20.9, ease.linear);
const CATCH_T = 18.0 + (20.9 - 18.0) * (2 / RACE_END);

export default function H3SeriesAchillesRace({ t }: AnimProps) {
  const replay = t >= 17.8;
  const st = stagePos(t);
  const tau = raceTau(t);
  const aM = replay ? 100 * tau : st.a;
  const bM = replay ? 100 + 50 * tau : st.b;
  const runnerOp = t < 17.6 ? 1 : t < 17.8 ? 1 - seg(t, 17.6, 17.8) : seg(t, 17.8, 17.95);

  const startShow = 1 - seg(t, 3.55, 3.75); // 처음 간격·빠르기 화살표
  const limitShow = seg(t, 9.55, 9.85); // 초록 점선(합 200)
  const timeShow = (i: number) => (i < 3 ? stagger(t, 13.75, 0.45, 0.4, i) : stagger(t, 15.1, 0.11, 0.12, i - 3));
  const timeSum = seg(t, 16.6, 16.9);
  const caught = seg(t, CATCH_T, CATCH_T + 0.3);

  /* 단계 막대(거리·시간): i번째 칸 = [P(i), P(i+1)] */
  const cells = Array.from({ length: STAGES }, (_, i) => ({ from: P(i), to: P(i + 1) }));

  /* 위 왼쪽 글: 단계 수·간격 → 다시 달릴 때는 시간 */
  const k = st.done;
  const gap = 100 / 2 ** k;
  const counter = replay
    ? `시간 ${tau.toFixed(1)}`
    : k === 0
      ? ""
      : k <= 3
        ? `${k}단계 뒤 간격 ${gap} m`
        : `${k}단계 …`;

  return (
    <g>
      {/* ── 경주로 ── */}
      <line x1={X0 - 8} x2={xOf(250)} y1={TRACK_Y} y2={TRACK_Y} strokeLinecap="round" style={{ stroke: C.line, strokeWidth: 8 }} />
      {[0, 100].map((m) => (
        <g key={m}>
          <line x1={xOf(m)} x2={xOf(m)} y1={TRACK_Y + 6} y2={TRACK_Y + 12} style={{ stroke: C.inkSoft, strokeWidth: 2 }} />
          <Label x={xOf(m)} y={TRACK_Y + 24} size={18} color={C.inkSoft}>
            {m}
          </Label>
        </g>
      ))}
      <line x1={xOf(200)} x2={xOf(200)} y1={TRACK_Y + 6} y2={TRACK_Y + 12} style={{ stroke: C.inkSoft, strokeWidth: 2 }} />
      <Label x={xOf(200)} y={TRACK_Y + 24} size={18} color={C.inkSoft}>
        200 m
      </Label>

      {/* 단계가 끝난 곳(아킬레스가 거북이 있던 곳에 닿은 곳) */}
      {cells.map((c, i) => (i < Math.max(k, replay ? STAGES : 0) ? <line key={i} x1={xOf(c.to)} x2={xOf(c.to)} y1={TRACK_Y - 9} y2={TRACK_Y + 9} style={{ stroke: C.ink, strokeWidth: 1.6 }} /> : null))}

      {/* 거북이 있던 곳(이번 단계의 목표) */}
      {!replay && k < 3 && stageP(t, k + 1) > 0 && stageP(t, k + 1) < 1 && (
        <circle cx={xOf(P(k + 1))} cy={TRACK_Y} r={8} style={{ fill: "none", stroke: C.geometry, strokeWidth: 2, strokeDasharray: "4 3" }} />
      )}
      <Fade show={seg(t, 3.75, 4.0) * (1 - seg(t, 5.3, 5.55))}>
        <Label x={xOf(100)} y={TRACK_Y - 26} size={18} color={C.geometry}>
          거북이 있던 곳
        </Label>
      </Fade>

      {/* 처음: 100 m 앞 · 빠르기 2 : 1 */}
      <Fade show={startShow}>
        <Dim from={[xOf(0), TRACK_Y - 40]} to={[xOf(100), TRACK_Y - 40]} label="100 m 앞" size={18} />
        {/* 빠르기 화살표: 아킬레스가 거북의 2배 */}
        <Arrow from={[xOf(0), TRACK_Y - 17]} to={[xOf(0) + 64, TRACK_Y - 17]} color={C.function} width={3} />
        <Arrow from={[xOf(100), TRACK_Y - 17]} to={[xOf(100) + 32, TRACK_Y - 17]} color={C.geometry} width={3} />
      </Fade>

      {/* 두 사람 */}
      <Fade show={runnerOp}>
        <Dot at={[xOf(bM), TRACK_Y]} r={8} color={C.geometry} />
        <Dot at={[xOf(aM), TRACK_Y]} r={8} color={C.function} />
      </Fade>

      {/* 따라잡은 곳 */}
      <Fade show={caught}>
        <circle cx={xOf(200)} cy={TRACK_Y} r={13} style={{ fill: "none", stroke: C.gold, strokeWidth: 3 }} />
        <Label x={xOf(200)} y={TRACK_Y - 30} size={18} color={C.gold} weight="bold">
          여기서 따라잡아요
        </Label>
      </Fade>

      {counter && (
        <Label x={X0} y={24} size={20} anchor="start" color={replay ? C.algebra : C.ink} weight="bold">
          {counter}
        </Label>
      )}

      {/* ── 달린 거리 ── */}
      <Label x={X0} y={DIST_Y - 14} size={18} anchor="start" color={C.inkSoft}>
        아킬레스가 달린 거리(m)
      </Label>
      <rect x={xOf(0)} y={DIST_Y} width={200 * PX} height={BAR_H} rx={3} style={{ fill: "none", stroke: C.line, strokeWidth: 1.5, strokeDasharray: "4 4" }} />
      {cells.map((c, i) => {
        const p = stageP(t, i + 1);
        if (p <= 0) return null;
        const w = (c.to - c.from) * PX * p;
        return (
          <rect
            key={i}
            x={xOf(c.from)}
            y={DIST_Y}
            width={w}
            height={BAR_H}
            style={{ fill: p < 1 && !replay ? C.number : alpha(C.function, 0.75), stroke: C.paper, strokeWidth: 1.5 }}
          />
        );
      })}
      {(["100", "50", "25"] as const).map((s, i) => (
        <Fade key={s} show={stageP(t, i + 1)}>
          <Label x={xOf((cells[i].from + cells[i].to) / 2)} y={DIST_Y + BAR_H + 16} size={18} color={C.function}>
            {s}
          </Label>
        </Fade>
      ))}

      {/* ── 걸린 시간 ── */}
      <Fade show={seg(t, 13.55, 13.8)}>
        <Label x={X0} y={TIME_Y - 14} size={18} anchor="start" color={C.inkSoft}>
          걸린 시간(1단계 시간을 1로)
        </Label>
        <rect x={xOf(0)} y={TIME_Y} width={200 * PX} height={BAR_H} rx={3} style={{ fill: "none", stroke: C.line, strokeWidth: 1.5, strokeDasharray: "4 4" }} />
      </Fade>
      {cells.map((c, i) => {
        const p = timeShow(i);
        if (p <= 0) return null;
        return (
          <rect
            key={i}
            x={xOf(c.from)}
            y={TIME_Y}
            width={(c.to - c.from) * PX * p}
            height={BAR_H}
            style={{ fill: alpha(C.algebra, 0.7), stroke: C.paper, strokeWidth: 1.5 }}
          />
        );
      })}
      {(["1", "0.5", "0.25"] as const).map((s, i) => (
        <Fade key={s} show={timeShow(i)}>
          <Label x={xOf((cells[i].from + cells[i].to) / 2)} y={TIME_Y + BAR_H + 16} size={18} color={C.algebra}>
            {s}
          </Label>
        </Fade>
      ))}

      {/* ── 합: 초록 점선 ── */}
      <Fade show={limitShow}>
        <Line from={[xOf(200), TRACK_Y + 34]} to={[xOf(200), TIME_Y + BAR_H + 8]} color={C.good} width={2.5} dashed />
        <Label x={xOf(200) + 8} y={DIST_Y + BAR_H / 2} size={20} anchor="start" color={C.good} weight="bold">
          → 200
        </Label>
      </Fade>
      <Fade show={timeSum}>
        <Label x={xOf(200) + 8} y={TIME_Y + BAR_H / 2} size={20} anchor="start" color={C.good} weight="bold">
          → 2
        </Label>
      </Fade>

      {/* 이름표 */}
      <Dot at={[X0 + 6, 282]} r={7} color={C.function} />
      <Label x={X0 + 20} y={282} size={18} anchor="start">
        아킬레스
      </Label>
      <Dot at={[X0 + 116, 282]} r={7} color={C.geometry} />
      <Label x={X0 + 130} y={282} size={18} anchor="start">
        거북(빠르기가 아킬레스의 절반)
      </Label>
    </g>
  );
}
