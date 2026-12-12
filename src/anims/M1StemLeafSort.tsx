/**
 * 중1 줄기와 잎 그림 — 흩어진 기록을 십의 자리끼리 모으면 무엇이 보일까(stem-leaf, 잎을 세는 확인 문제 다음·정리 바로 앞 — 문제의 답 7을 미리 보이지 않게).
 * 도입·위젯(StemLeafBuilder)의 줄넘기 기록 20개를 카드로 늘어놓고, 십의 자리 숫자가 적힌 줄로 하나씩 옮긴다.
 * 1) 카드 20장과 빈 표(왼쪽에 5~9).  2) 67이 6의 줄로 가면 6은 사라지고 7만 남는다.
 * 3) 나머지도 같은 방법으로(잎은 작은 수부터의 자리로 바로 간다 — 72 두 장은 잎 2가 두 번).
 * 4) 잎이 같은 간격이라 잎이 많은 줄이 길다 — 분홍 띠(위젯의 분홍 칸).  5) 줄마다 친구 수 2, 6, 7, 4, 1 — 70회대가 7명으로 가장 많다.
 * 카드가 모두 들어가면 표를 그림 가운데로 올린다.
 * 색: 카드 바탕 sunken, 잎 줄의 띠는 위젯과 같은 분홍(data).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Label, Line, alpha, r2, seg, stagger } from "@/anims/kit";

/** 장면 시각(초) */
const T = { cards: 0, first: 3, rest: 6.5, rows: 13, count: 16.5, end: 20 };

export const meta: AnimMeta = {
  title: "줄넘기 기록을 십의 자리끼리 모으면 일의 자리만 남고, 잎이 가장 많은 70회대 줄이 가장 길어요",
  strand: "data",
  duration: T.end,
  chapters: [
    { at: T.cards, caption: "줄넘기 기록 20개를 십의 자리 숫자가 같은 것끼리 한 줄에 모아요." },
    { at: T.first, caption: "67은 6이 적힌 줄로 가요. 6은 왼쪽에 이미 적혀 있으니 7만 남아요." },
    { at: T.rest, caption: "나머지 기록도 같은 방법으로 넣으면 줄마다 일의 자리 숫자만 작은 수부터 남아요." },
    { at: T.rows, caption: "잎이 같은 간격으로 놓여서, 잎이 많은 줄일수록 길어요." },
    { at: T.count, caption: "줄마다 2, 6, 7, 4, 1명이에요. 70회대가 7명으로 가장 많아요." },
  ],
  still: T.end,
};

/* ───── 자료와 자리 ───── */

const JUMP = [67, 72, 58, 80, 64, 75, 91, 69, 70, 83, 61, 77, 72, 86, 60, 79, 54, 73, 88, 65];
const STEMS = [5, 6, 7, 8, 9];

/** 카드 자리(위쪽 두 줄) */
const CARD_W = 40;
const CARD_H = 28;
const cardAt = (i: number): [number, number] => [40 + 44.4 * (i % 10), 34 + 40 * Math.floor(i / 10)];

/** 표: 줄기 칸, 세로선, 잎의 첫 자리와 간격, 줄의 높이 */
const STEM_X = 56;
const BAR_X = 80;
const LEAF_X = 102;
const LEAF_GAP = 24;
const rowY = (r: number) => 146 + 30 * r;
/** 한 자리 숫자의 반 너비(두 자리 카드에서 일의 자리가 가운데에서 떨어진 거리) */
const HALF = 5.5;

/** 카드마다 들어갈 줄과 잎의 자리(작은 수부터, 같은 값은 차례로) */
const PLACE = (() => {
  const sorted = JUMP.map((v, i) => ({ v, i })).sort((a, b) => a.v - b.v || a.i - b.i);
  const out: { row: number; slot: number }[] = [];
  for (const { v, i } of sorted) {
    const row = Math.floor(v / 10) - 5;
    const slot = sorted.filter((s) => Math.floor(s.v / 10) - 5 === row && (s.v < v || (s.v === v && s.i < i))).length;
    out[i] = { row, slot };
  }
  return out;
})();
const COUNTS = STEMS.map((_, r) => PLACE.filter((p) => p.row === r).length);

/* ───── 움직임 ───── */

const FIRST = { start: 3.3, dur: 2.0 };
const REST = { start: 6.8, gap: 0.26, dur: 0.7 };
const flight = (t: number, i: number) => (i === 0 ? seg(t, FIRST.start, FIRST.start + FIRST.dur) : stagger(t, REST.start, REST.gap, REST.dur, i - 1));
const barIn = (t: number, r: number) => stagger(t, 13.3, 0.25, 0.8, r);
const countIn = (t: number, r: number) => stagger(t, 16.8, 0.22, 0.4, r);
const ringIn = (t: number) => seg(t, 18.0, 18.5);

const op = (x: number) => (x < 0.99 ? r2(x) : undefined);

/** 카드가 모두 들어간 뒤 표를 그림 가운데로 올린다 */
const lift = (t: number) => -46 * seg(t, 13.05, 13.7);

export default function M1StemLeafSort({ t }: AnimProps) {
  const dy = lift(t);
  return (
    <g transform={dy < -0.01 ? `translate(0 ${r2(dy)})` : undefined}>
      {/* 표 */}
      <Label x={STEM_X} y={124} size={18} color={C.inkSoft}>
        줄기
      </Label>
      <Label x={LEAF_X + 2 * LEAF_GAP} y={124} size={18} color={C.inkSoft}>
        잎
      </Label>
      <Line from={[28, 136]} to={[300, 136]} color={C.inkSoft} width={2} />
      <Line from={[BAR_X, 136]} to={[BAR_X, rowY(4) + 16]} color={C.inkSoft} width={2} />

      {/* 잎 줄의 띠 */}
      {COUNTS.map((n, r) => {
        const p = barIn(t, r);
        if (!(p > 0.001)) return null;
        return (
          <rect
            key={r}
            x={LEAF_X - 12}
            y={rowY(r) - 12}
            width={r2(LEAF_GAP * n * p)}
            height={24}
            rx={6}
            style={{ fill: alpha(C.data, 0.22), stroke: alpha(C.data, 0.6), strokeWidth: 1.2 }}
          />
        );
      })}

      {STEMS.map((s, r) => (
        <Label key={s} x={STEM_X} y={rowY(r)} size={20} weight="bold">
          {String(s)}
        </Label>
      ))}

      {/* 카드 → 잎 */}
      {JUMP.map((v, i) => {
        const p = flight(t, i);
        const [cx0, cy0] = cardAt(i);
        const { row, slot } = PLACE[i];
        const lx = LEAF_X + LEAF_GAP * slot;
        const ly = rowY(row);
        // 일의 자리 숫자가 카드 안의 자리에서 잎 자리로 간다
        const ux = cx0 + HALF + (lx - cx0 - HALF) * p;
        const uy = cy0 + (ly - cy0) * p - 18 * Math.sin(Math.PI * p);
        const fade = 1 - seg(p, 0.7, 1);
        return (
          <g key={i}>
            {fade > 0.001 && (
              <rect
                x={r2(ux - HALF - CARD_W / 2)}
                y={r2(uy - CARD_H / 2)}
                width={CARD_W}
                height={CARD_H}
                rx={6}
                opacity={op(fade)}
                style={{ fill: C.sunken, stroke: C.line, strokeWidth: 1.2 }}
              />
            )}
            <Label x={ux - 2 * HALF} y={uy} size={18} opacity={op(fade)}>
              {String(Math.floor(v / 10))}
            </Label>
            <Label x={ux} y={uy} size={18}>
              {String(v % 10)}
            </Label>
          </g>
        );
      })}

      {/* 줄마다 친구 수 */}
      {COUNTS.map((n, r) => (
        <Label key={r} x={330} y={rowY(r)} size={18} color={C.inkSoft} anchor="start" opacity={op(countIn(t, r) * (r === 2 ? 1 - ringIn(t) : 1))}>
          {`${n}명`}
        </Label>
      ))}
      <g opacity={op(ringIn(t))}>
        <rect x={LEAF_X - 18} y={rowY(2) - 16} width={LEAF_GAP * 7 + 12} height={32} rx={9} fill="none" style={{ stroke: C.data, strokeWidth: 2.5 }} />
        <Label x={330} y={rowY(2)} size={18} color={C.data} anchor="start" weight="bold">
          7명
        </Label>
        <Label x={378} y={rowY(2)} size={18} color={C.data} anchor="start">
          가장 많아요
        </Label>
      </g>
    </g>
  );
}
