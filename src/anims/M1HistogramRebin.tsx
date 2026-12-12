/**
 * 중1 히스토그램 — 같은 30명을 10회씩 담을 때와 20회씩 담을 때(bin-width, 빈 70회대를 묻는 확인 문제 다음·'계급의 크기' 정리 바로 앞 — 문제의 답을 미리 보이지 않게).
 * 도입·위젯(HistogramBinWidth)의 줄넘기 기록 30개(JUMP_ROPE_30)를 수직선 위 점으로 놓고, 상자에 담아 칸으로 쌓는다.
 * 1) 점 30개(한 점 = 한 명) — 첫 그림부터 놓여 있다.  2) 10회씩 상자에 담으면 칸이 쌓여 막대가 된다: 2, 6, 6, 0, 3, 7, 4, 2명.
 * 3) 70회대 상자는 비어 있다 — 기록이 14명, 16명 두 무리.  4) 20회씩 담으면 이웃한 두 상자의 칸이 한 상자에 다시 쌓인다: 8, 6, 10, 6명.
 * 5) 60~80 막대의 오른쪽 절반(70회대)에는 아무도 없다 — 빈자리가 막대 속에 가려진다. 점선은 10회씩 담았을 때의 막대.
 * 칸 하나 = 한 명이라 막대의 높이 = 도수(계급의 크기를 바꿔도 칸의 높이는 그대로).
 * 색: 점·칸·막대는 위젯과 같은 분홍(data), 빈 70회대를 가리키는 표시는 gold.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Brace, C, Label, Line, alpha, lerp, mix, r2, seg, stagger } from "@/anims/kit";

/** 장면 시각(초) */
const T = { dots: 0, ten: 3, valley: 8, twenty: 11, hidden: 15, end: 19 };

export const meta: AnimMeta = {
  title: "줄넘기 기록 30개를 10회씩 담으면 70회대가 비어 있지만, 20회씩 담으면 그 빈자리가 막대 속에 가려져요",
  strand: "data",
  duration: T.end,
  chapters: [
    { at: T.dots, caption: "점 하나가 친구 한 명의 1분 줄넘기 기록이에요. 모두 30명이에요." },
    { at: T.ten, caption: "기록을 10회씩 상자에 담아 한 칸씩 쌓아요. 쌓인 칸 수가 그 상자의 사람 수예요." },
    { at: T.valley, caption: "70회대 상자는 텅 비어 있어요. 기록이 14명과 16명, 두 무리로 나뉘어요." },
    { at: T.twenty, caption: "이번엔 20회씩 담아요. 이웃한 두 상자의 칸이 한 상자에 다시 쌓여요." },
    { at: T.hidden, caption: "같은 30명인데 20회씩 담으니 70회대의 빈자리가 60~80 막대 속에 가려졌어요. 점선은 10회씩일 때예요." },
  ],
  still: T.end,
};

/* ───── 자료와 자리 ───── */

/** 위젯 HistogramBinWidth 의 JUMP_ROPE_30 (작은 수부터) */
const DATA = [
  44, 48, 51, 53, 55, 56, 58, 58, 60, 61, 63, 64, 66, 69, 82, 86, 88, 90, 91, 93, 94, 95, 97, 98, 100, 103, 105, 108, 112, 117,
];

/** 가로축: 40회 → x 34, 1회 = 5px */
const X = (v: number) => 34 + 5 * (v - 40);
/** 가로축의 높이와 칸 하나(한 명)의 높이 */
const AY = 222;
const H = 16;
const DOT_R = 5;

/** 점 그림에서 겹치지 않게 쌓은 줄(0이 가로축 바로 위) */
const DOT_ROW = (() => {
  const last: number[] = [];
  return DATA.map((v) => {
    const x = X(v);
    let r = 0;
    while (last[r] !== undefined && x - last[r] < 11) r++;
    last[r] = x;
    return r;
  });
})();
const dotY = (r: number) => AY - 8 - 11 * r;

/** 크기 w로 담을 때 계급 번호와 그 안에서의 칸 자리(작은 수부터 아래에서 위로) */
const placeOf = (w: number) =>
  DATA.map((v, i) => {
    const c = Math.floor((v - 40) / w);
    const row = DATA.slice(0, i).filter((u) => Math.floor((u - 40) / w) === c).length;
    return { c, row };
  });
const P10 = placeOf(10);
const P20 = placeOf(20);
const freqs = (w: number) => Array.from({ length: 80 / w }, (_, c) => DATA.filter((v) => Math.floor((v - 40) / w) === c).length);
const F10 = freqs(10);
const F20 = freqs(20);

type Box = { x: number; y: number; w: number; h: number; rx: number };
const cellOf = (w: number, c: number, row: number): Box => ({ x: X(40 + w * c), y: AY - H * (row + 1), w: 5 * w, h: H, rx: 1.5 });
const dotBox = (i: number): Box => ({ x: X(DATA[i]) - DOT_R, y: dotY(DOT_ROW[i]) - DOT_R, w: 2 * DOT_R, h: 2 * DOT_R, rx: DOT_R });
const lerpBox = (a: Box, b: Box, p: number): Box => ({
  x: lerp(a.x, b.x, p),
  y: lerp(a.y, b.y, p),
  w: lerp(a.w, b.w, p),
  h: lerp(a.h, b.h, p),
  rx: lerp(a.rx, b.rx, p),
});

/** 막대 테두리(도수가 0인 계급은 그리지 않는다) */
function Bars({ w, f, opacity }: { w: number; f: number[]; opacity: number }) {
  if (opacity <= 0) return null;
  return (
    <g opacity={r2(opacity)}>
      {f.map((n, c) =>
        n > 0 ? (
          <rect
            key={c}
            x={X(40 + w * c)}
            y={AY - H * n}
            width={5 * w}
            height={H * n}
            fill="none"
            style={{ stroke: C.data, strokeWidth: 2.4 }}
          />
        ) : null,
      )}
    </g>
  );
}

/** 막대 위 사람 수 */
function Counts({ w, f, opacity }: { w: number; f: number[]; opacity: number }) {
  if (opacity <= 0) return null;
  return (
    <g>
      {f.map((n, c) =>
        n > 0 ? (
          <Label key={c} x={X(40 + w * c + w / 2)} y={AY - H * n - 13} size={18} color={C.ink} opacity={opacity}>
            {`${n}명`}
          </Label>
        ) : null,
      )}
    </g>
  );
}

export default function M1HistogramRebin({ t }: AnimProps) {
  /* 1) 점 하나 = 한 명 */
  const note = seg(t, 0.3, 0.9) * (1 - seg(t, T.ten, T.ten + 0.4));
  /* 2) 상자 벽(10회마다) — 20회씩 담을 때 50·70·90·110의 벽은 사라진다 */
  const walls = seg(t, T.ten, T.ten + 0.5);
  const oddGone = seg(t, T.twenty, T.twenty + 0.4);
  const bars10 = seg(t, T.ten + 3.3, T.ten + 3.8) * (1 - oddGone);
  /* 3) 빈 상자와 두 무리 */
  const gap = seg(t, T.valley, T.valley + 0.5) * (1 - oddGone);
  const zero = seg(t, T.valley + 0.3, T.valley + 0.8) * (1 - oddGone);
  const braceL = seg(t, T.valley + 0.9, T.valley + 1.5) * (1 - oddGone);
  const braceR = seg(t, T.valley + 1.4, T.valley + 2) * (1 - oddGone);
  /* 4) 20회씩 */
  const bars20 = seg(t, T.twenty + 2.6, T.twenty + 3.1);
  /* 5) 가려진 빈자리 */
  const ghost = seg(t, T.hidden, T.hidden + 0.6);
  const hide = seg(t, T.hidden + 0.6, T.hidden + 1.2);

  const yTop = AY - H * F20[1];

  return (
    <g>
      {/* 상자 벽 */}
      {walls > 0 &&
        Array.from({ length: 9 }, (_, k) => {
          const v = 40 + 10 * k;
          const o = (k % 2 === 1 ? 1 - oddGone : 1) * walls;
          return o > 0 ? <Line key={v} from={[X(v), AY]} to={[X(v), AY - 8 * H]} color={C.line} width={1.5} dashed opacity={o} /> : null;
        })}

      {/* 가로축과 눈금 */}
      <Line from={[X(40) - 12, AY]} to={[X(120) + 12, AY]} color={C.ink} width={2} />
      {Array.from({ length: 9 }, (_, k) => {
        const v = 40 + 10 * k;
        return (
          <g key={v}>
            <Line from={[X(v), AY]} to={[X(v), AY + 6]} color={C.ink} width={1.6} />
            <Label x={X(v)} y={AY + 22} size={18} color={C.inkSoft}>
              {String(v)}
            </Label>
          </g>
        );
      })}
      <Label x={X(120) + 20} y={AY + 22} size={18} color={C.inkSoft} anchor="start">
        회
      </Label>

      {note > 0 && (
        <Label x={240} y={140} size={20} color={C.inkSoft} opacity={note}>
          점 하나 = 친구 한 명
        </Label>
      )}

      {/* 빈 70회대 상자: 가로축 위 표시 */}
      {Math.max(gap, hide) > 0 && (
        <Line from={[X(70), AY]} to={[X(80), AY]} color={C.gold} width={6} opacity={Math.max(gap, hide)} />
      )}

      {/* 점 → 10회 칸 → 20회 칸 */}
      {DATA.map((_, i) => {
        const m1 = stagger(t, T.ten + 0.6, 0.07, 0.6, i);
        const m2 = stagger(t, T.twenty + 0.4, 0.25, 1.4, P20[i].c);
        const c10 = cellOf(10, P10[i].c, P10[i].row);
        const c20 = cellOf(20, P20[i].c, P20[i].row);
        const b = m2 > 0 ? lerpBox(c10, c20, m2) : lerpBox(dotBox(i), c10, m1);
        return (
          <rect
            key={i}
            x={r2(b.x)}
            y={r2(b.y)}
            width={r2(b.w)}
            height={r2(b.h)}
            rx={r2(b.rx)}
            style={{ fill: mix(C.data, C.dataSoft, m1), stroke: C.data, strokeWidth: m1 > 0 ? 1.2 : 0 }}
          />
        );
      })}

      <Bars w={10} f={F10} opacity={bars10} />
      <Counts w={10} f={F10} opacity={bars10} />
      <Bars w={20} f={F20} opacity={bars20} />
      <Counts w={20} f={F20} opacity={bars20} />

      {/* 3) 빈 상자와 두 무리 */}
      {zero > 0 && (
        <Label x={X(75)} y={AY - 14} size={18} color={C.ink} weight="bold" opacity={zero}>
          0명
        </Label>
      )}
      {braceL > 0 && (
        <Brace from={[X(70) - 2, 82]} to={[X(40) + 2, 82]} depth={10} label="14명" labelSize={18} labelColor={C.inkSoft} opacity={braceL} />
      )}
      {braceR > 0 && (
        <Brace from={[X(120) - 2, 82]} to={[X(80) + 2, 82]} depth={10} label="16명" labelSize={18} labelColor={C.inkSoft} opacity={braceR} />
      )}

      {/* 5) 10회씩 담았을 때의 막대(점선)와 가려진 70회대 */}
      {ghost > 0 &&
        F10.map((n, c) =>
          n > 0 ? (
            <g key={c}>
              <Line from={[X(40 + 10 * c), AY - H * n]} to={[X(50 + 10 * c), AY - H * n]} color={C.inkSoft} width={1.8} dashed opacity={ghost} />
              <Line from={[X(40 + 10 * c), AY]} to={[X(40 + 10 * c), AY - H * n]} color={C.inkSoft} width={1.8} dashed opacity={ghost} />
              <Line from={[X(50 + 10 * c), AY]} to={[X(50 + 10 * c), AY - H * n]} color={C.inkSoft} width={1.8} dashed opacity={ghost} />
            </g>
          ) : null,
        )}
      {hide > 0 && (
        <g opacity={r2(hide)}>
          <rect x={X(70)} y={yTop} width={50} height={AY - yTop} style={{ fill: alpha(C.gold, 0.22), stroke: C.gold, strokeWidth: 2.5 }} />
          <Label x={X(75)} y={(yTop + AY) / 2} size={18} color={C.ink} weight="bold" halo>
            0명
          </Label>
        </g>
      )}
    </g>
  );
}
