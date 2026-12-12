/**
 * 중1 대푯값 — 극단값이 있으면 왜 평균보다 중앙값이 '보통'에 가까울까(extreme, 확인 문제 다음·정리 바로 앞).
 * 도입의 모둠 6명이 읽은 책 2, 3, 3, 4, 5, 25권을 책 더미로 쌓는다(이미 크기순).
 * 1) 더미 여섯.  2) 25권 더미의 위 18권을 다른 더미로 옮겨 평평하게 고르면 모두 7권 — 평균 7권(주황 점선).
 * 3) 책을 제자리로 돌리면 7권보다 많은 친구는 한 명, 적은 친구는 다섯 명.
 * 4) 한가운데 두 더미(3권, 4권)를 파란 칸으로 — 중앙값 3.5권(파란 점선).
 * 5) 맨 끝 더미에 5권이 더 쌓여 30권이 되면 평균은 47 ÷ 6 = 7.83…권으로 오르고 중앙값은 그대로.
 * 색은 위젯과 같다: 책 분홍(data, AverageLeveler), 평균 주황(gold), 중앙값 파랑 점선(function).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Brace, C, Label, Line, mix, r2, seg, stagger, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { stacks: 0, level: 3.5, back: 8, median: 11.5, more: 15.5, end: 20 };

export const meta: AnimMeta = {
  title: "책 더미를 평평하게 고르면 평균 7권이지만, 줄 세운 한가운데인 중앙값은 3.5권이에요",
  strand: "data",
  duration: T.end,
  chapters: [
    { at: T.stacks, caption: "모둠 6명이 한 달 동안 읽은 책을 쌓았어요. 2, 3, 3, 4, 5권, 그리고 25권이에요." },
    { at: T.level, caption: "25권 더미의 책을 나눠 주어 평평하게 고르면 모두 7권이 돼요. 평균은 7권이에요." },
    { at: T.back, caption: "책을 제자리로 돌리면 평균 7권보다 많이 읽은 친구는 한 명뿐이에요." },
    { at: T.median, caption: "크기순으로 선 더미의 한가운데 두 더미는 3권과 4권이에요. 중앙값은 3.5권이에요." },
    { at: T.more, caption: "맨 끝 더미가 30권이 되면 평균은 따라 오르지만 중앙값은 3.5권 그대로예요." },
  ],
  still: T.end,
};

/* ───── 그림 자리 ───── */

const BOOKS = [2, 3, 3, 4, 5, 25];
/** 바닥, 책 한 권의 두께, 더미 가운데, 더미 너비 */
const BASE = 262;
const BH = 7;
const X = (i: number) => 46 + 54 * i;
const W = 40;
/** 오른쪽 이름표 자리 */
const LX = 346;

const yOf = (v: number) => BASE - BH * v;

/** 옮기는 책 18권: 위에서부터 꺼내 왼쪽 더미부터 채운다 */
interface Move {
  /** 25권 더미에서의 자리(0이 맨 아래) */
  from: number;
  to: number;
  slot: number;
}
const MOVES: Move[] = (() => {
  const out: Move[] = [];
  let top = 24;
  for (let i = 0; i < 5; i++) for (let k = BOOKS[i]; k < 7; k++) out.push({ from: top--, to: i, slot: k });
  return out;
})();

/** 책 한 권 */
function Book({ x, y, k, opacity }: { x: number; y: number; k: number; opacity?: number }) {
  return (
    <rect
      x={r2(x - W / 2)}
      y={r2(y - BH)}
      width={W}
      height={BH}
      rx={2}
      opacity={opacity}
      style={{ fill: mix(C.dataSoft, C.data, k % 2 === 0 ? 0.55 : 0.75), stroke: C.paper, strokeWidth: 1 }}
    />
  );
}

/* ───── 움직임 ───── */

const GO = { start: 3.8, gap: 0.15, dur: 0.7 };
const BACK = { start: 8.3, gap: 0.06, dur: 0.5 };
const meanIn = (t: number) => seg(t, 7.15, 7.5);
const fewIn = (t: number) => seg(t, 9.95, 10.4) * (1 - seg(t, 11.5, 11.8));
const boxIn = (t: number) => seg(t, 11.8, 12.4);
const medIn = (t: number) => seg(t, 12.7, 13.3);
const DROP = { start: 15.8, gap: 0.22, dur: 0.5 };
const meanUp = (t: number) => seg(t, 16.0, 17.6);

const op = (x: number) => (x < 0.99 ? r2(x) : undefined);

/** 옮기는 책 k가 지금 있는 곳: 0이면 25권 더미, 1이면 새 자리 */
function movePos(t: number, k: number): number {
  return stagger(t, GO.start, GO.gap, GO.dur, k) * (1 - stagger(t, BACK.start, BACK.gap, BACK.dur, MOVES.length - 1 - k));
}

export default function M1BooksLevelMedian({ t }: AnimProps) {
  const counts = [...BOOKS];
  const flying: { p: Pt; k: number }[] = [];
  MOVES.forEach((m, k) => {
    const p = movePos(t, k);
    if (p >= 1) {
      counts[m.to] += 1;
      counts[5] -= 1;
    } else if (p > 0) {
      counts[5] -= 1;
      const a: Pt = [X(5), yOf(m.from)];
      const b: Pt = [X(m.to), yOf(m.slot)];
      const lift = 34 * Math.sin(Math.PI * p);
      flying.push({ p: [a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p - lift], k: m.slot });
    }
  });
  // 맨 끝 더미에 더 쌓이는 5권
  const extra = [0, 1, 2, 3, 4].map((j) => stagger(t, DROP.start, DROP.gap, DROP.dur, j));
  const landed = extra.filter((e) => e >= 1).length;
  counts[5] += landed;

  const mean = 7 + (47 / 6 - 7) * meanUp(t);
  const yMean = yOf(mean);
  const yMed = yOf(3.5);
  const meanText = meanUp(t) > 0.5 ? "평균 약 7.8권" : "평균 7권";

  return (
    <g>
      {/* 더미 */}
      {counts.map((c, i) => (
        <g key={i}>
          {Array.from({ length: c }, (_, j) => (
            <Book key={j} x={X(i)} y={yOf(j)} k={j} />
          ))}
        </g>
      ))}
      {/* 떨어지는 5권 */}
      {extra.map((e, j) =>
        e > 0 && e < 1 ? <Book key={`x${j}`} x={X(5)} y={yOf(25 + j) - 60 * (1 - e)} k={25 + j} opacity={op(Math.min(1, e * 3))} /> : null,
      )}
      {flying.map((f, i) => (
        <Book key={`f${i}`} x={f.p[0]} y={f.p[1]} k={f.k} />
      ))}

      {/* 바닥과 권 수 */}
      <Line from={[18, BASE]} to={[LX - 6, BASE]} color={C.ink} width={2} />
      {counts.map((c, i) => (
        <Label key={i} x={X(i)} y={BASE + 18} size={18} color={C.inkSoft}>
          {String(c)}
        </Label>
      ))}

      {/* 중앙값: 한가운데 두 더미와 파란 점선 */}
      <g opacity={op(boxIn(t))}>
        {[2, 3].map((i) => (
          <rect key={i} x={X(i) - W / 2 - 5} y={yOf(4) - 12} width={W + 10} height={BASE - yOf(4) + 42} rx={8} fill="none" style={{ stroke: C.function, strokeWidth: 2.5 }} />
        ))}
      </g>
      <g opacity={op(medIn(t))}>
        <Line from={[18, yMed]} to={[LX - 6, yMed]} color={C.function} width={2.5} dashed />
        <Label x={LX} y={yMed + 4} size={18} color={C.function} anchor="start" weight="bold">
          중앙값 3.5권
        </Label>
      </g>

      {/* 평균: 주황 점선 */}
      <g opacity={op(meanIn(t))}>
        <Line from={[18, yMean]} to={[LX - 6, yMean]} color={C.gold} width={2.5} dashed />
        <Label x={LX} y={yMean - 8} size={18} color={C.gold} anchor="start" weight="bold">
          {meanText}
        </Label>
      </g>

      {/* 7권보다 적은 친구 다섯 */}
      <g opacity={op(fewIn(t))}>
        <Brace from={[X(4) + W / 2, yMean - 10]} to={[X(0) - W / 2, yMean - 10]} depth={10} label="7권보다 적어요: 5명" labelSize={18} labelColor={C.inkSoft} />
        <Label x={X(5) + W / 2 + 10} y={yOf(16)} size={18} color={C.inkSoft} anchor="start">
          1명
        </Label>
      </g>
    </g>
  );
}
