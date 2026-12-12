/**
 * 중1 상대도수 — 인원이 다른 두 집단의 띠를 같은 길이로 맞추면(relative, 띠그래프 위젯 다음·'상대도수'를 정의하는 글 바로 앞).
 * 도입·위젯(BandPieGraph)의 등교 시간: 우리 반 25명 [3, 6, 8, 5, 3], 1학년 전체 200명 [30, 56, 48, 40, 26].
 * 1) 한 명을 같은 길이(1.9)로 놓은 띠 두 개 — 30~40분 칸은 8명, 48명.  2) 띠 전체가 25명, 200명이라 길이부터 8배 차이.
 * 3) 우리 반 띠를 8배로 늘려 길이를 맞춘다(모든 칸이 똑같이 8배).  4) 띠 전체를 1로 보면 30~40분 칸은 8÷25 = 0.32, 48÷200 = 0.24.
 * 5) 두 칸을 아래로 옮겨 나란히 놓으면 우리 반 칸이 더 길다(0.32 > 0.24).
 * 색: 칸마다 위젯 BandPieGraph 와 같은 색(10~20 data, 20~30 function, 30~40 number, 40~50 geometry, 50~60 algebra).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Brace, C, Label, Line, alpha, lerp, r2, seg } from "@/anims/kit";

/** 장면 시각(초) */
const T = { counts: 0, totals: 3.5, stretch: 7, one: 11.5, compare: 15, end: 19 };

export const meta: AnimMeta = {
  title: "인원이 다른 두 집단도 띠의 길이를 1로 맞추면, 30~40분 칸은 우리 반 0.32가 1학년 전체 0.24보다 길어요",
  strand: "data",
  duration: T.end,
  chapters: [
    { at: T.counts, caption: "한 명을 같은 길이로 놓은 띠예요. 30~40분 칸은 우리 반 8명, 1학년 48명이에요." },
    { at: T.totals, caption: "그런데 전체가 25명과 200명이라 띠의 길이부터 8배나 달라요." },
    { at: T.stretch, caption: "우리 반 띠를 1학년 띠와 같은 길이로 늘려요. 칸들도 모두 똑같이 8배가 돼요." },
    { at: T.one, caption: "띠 전체를 1로 보면 30~40분 칸의 길이는 8÷25 = 0.32, 48÷200 = 0.24예요." },
    { at: T.compare, caption: "두 칸을 나란히 놓으니 우리 반 칸이 더 길어요. 30~40분은 우리 반이 더 많은 편이에요." },
  ],
  still: T.end,
};

/* ───── 자료와 자리 ───── */

const OURS = [3, 6, 8, 5, 3];
const ALL = [30, 56, 48, 40, 26];
/** 칸 색: 위젯 BandPieGraph 의 차례와 같다 */
const TONE = [C.data, C.function, C.number, C.geometry, C.algebra];
/** 30~40분 칸 */
const K = 2;

/** 띠의 왼쪽 끝과 1학년 띠(200명)의 길이 — 한 명 = 1.9 */
const X0 = 80;
const FULL = 380;
const PER = FULL / 200;
const BAND_H = 32;
const Y1 = 44;
const Y2 = 160;
/** 아래에 나란히 놓을 두 칸의 높이 */
const YB1 = 242;
const YB2 = 268;
const BAR_H = 20;

const cum = (f: number[]) => f.reduce<number[]>((a, v) => [...a, a[a.length - 1] + v], [0]);
const C1 = cum(OURS);
const C2 = cum(ALL);

/** 띠 하나: 칸들(30~40분 말고는 focus만큼 흐리게) */
function Band({ y, edges, total, width, dim }: { y: number; edges: number[]; total: number; width: number; dim: number }) {
  return (
    <g>
      {edges.slice(0, -1).map((e, i) => {
        const a = X0 + (width * e) / total;
        const b = X0 + (width * edges[i + 1]) / total;
        return (
          <rect
            key={i}
            x={r2(a)}
            y={y}
            width={r2(b - a)}
            height={BAND_H}
            opacity={i === K ? 0.9 : r2(lerp(0.85, 0.32, dim))}
            style={{ fill: TONE[i], stroke: C.surface, strokeWidth: 1.5 }}
          />
        );
      })}
      <rect x={X0} y={y} width={r2(width)} height={BAND_H} fill="none" style={{ stroke: C.inkSoft, strokeWidth: 1.5 }} />
    </g>
  );
}

export default function M1RelativeBands({ t }: AnimProps) {
  /* 1) 30~40분 칸에 눈길 */
  const dim = seg(t, 0.4, 1);
  const counts = seg(t, 0.6, 1.2) * (1 - seg(t, T.one, T.one + 0.4));
  /* 2) 전체 */
  const totals = seg(t, T.totals + 0.1, T.totals + 0.8) * (1 - seg(t, T.one, T.one + 0.4));
  /* 3) 우리 반 띠 늘리기 */
  const stretch = seg(t, T.stretch + 0.2, T.stretch + 2.6);
  const w1 = lerp(25 * PER, FULL, stretch);
  const guides = seg(t, T.stretch + 2.8, T.stretch + 3.4);
  /* 4) 전체 = 1 */
  const one = seg(t, T.one + 0.4, T.one + 1);
  /* 5) 나란히 */
  const move = seg(t, T.compare + 0.2, T.compare + 1.6);
  const values = seg(t, T.compare + 1.6, T.compare + 2.1);

  const s1 = [X0 + (w1 * C1[K]) / 25, X0 + (w1 * C1[K + 1]) / 25];
  const s2 = [X0 + (FULL * C2[K]) / 200, X0 + (FULL * C2[K + 1]) / 200];
  const mid1 = (s1[0] + s1[1]) / 2;
  const mid2 = (s2[0] + s2[1]) / 2;

  const braceLabelOurs = one > 0 ? "전체 = 1" : "전체 25명";
  const braceLabelAll = one > 0 ? "전체 = 1" : "전체 200명";
  const braceO = Math.max(totals, one);

  return (
    <g>
      {/* 왼쪽 이름 */}
      <Label x={12} y={Y1 + BAND_H / 2} size={18} color={C.ink} anchor="start" weight="medium">
        우리 반
      </Label>
      <Label x={12} y={Y2 + BAND_H / 2} size={18} color={C.ink} anchor="start" weight="medium">
        1학년
      </Label>

      <Band y={Y1} edges={C1} total={25} width={w1} dim={dim} />
      <Band y={Y2} edges={C2} total={200} width={FULL} dim={dim} />

      {/* 1) 30~40분 칸의 사람 수 */}
      {counts > 0 && (
        <>
          <Label x={r2(mid1)} y={Y1 - 16} size={18} color={C.ink} weight="bold" opacity={counts}>
            8명
          </Label>
          <Label x={r2(mid2)} y={Y2 - 16} size={18} color={C.ink} weight="bold" opacity={counts}>
            48명
          </Label>
        </>
      )}

      {/* 2) 띠 전체 — 4)에서 '전체 = 1' */}
      {braceO > 0 && (
        <>
          <Brace
            from={[X0, Y1 + BAND_H + 6]}
            to={[X0 + w1, Y1 + BAND_H + 6]}
            depth={8}
            label={braceLabelOurs}
            labelSize={18}
            labelColor={C.inkSoft}
            opacity={braceO}
          />
          <Brace
            from={[X0, Y2 + BAND_H + 6]}
            to={[X0 + FULL, Y2 + BAND_H + 6]}
            depth={8}
            label={braceLabelAll}
            labelSize={18}
            labelColor={C.inkSoft}
            opacity={braceO}
          />
        </>
      )}

      {/* 3) 30~40분 칸의 양 끝 */}
      {guides > 0 &&
        [s1[0], s1[1], s2[0], s2[1]].map((x, i) => (
          <Line key={i} from={[x, i < 2 ? Y1 : Y2]} to={[x, i < 2 ? Y1 + BAND_H : Y2 + BAND_H]} color={C.ink} width={2.4} opacity={guides} />
        ))}

      {/* 4) 칸의 길이 = 상대도수 */}
      {one > 0 && (
        <>
          <Label x={r2(mid1)} y={Y1 - 16} size={18} color={C.ink} weight="bold" opacity={one}>
            8 ÷ 25 = 0.32
          </Label>
          <Label x={r2(mid2)} y={Y2 - 16} size={18} color={C.ink} weight="bold" opacity={one}>
            48 ÷ 200 = 0.24
          </Label>
        </>
      )}

      {/* 5) 두 칸을 나란히 */}
      {move > 0 && (
        <>
          <rect
            x={r2(lerp(s1[0], X0, move))}
            y={r2(lerp(Y1, YB1, move))}
            width={r2(s1[1] - s1[0])}
            height={r2(lerp(BAND_H, BAR_H, move))}
            style={{ fill: alpha(C.number, 0.9), stroke: C.surface, strokeWidth: 1.5 }}
          />
          <rect
            x={r2(lerp(s2[0], X0, move))}
            y={r2(lerp(Y2, YB2, move))}
            width={r2(s2[1] - s2[0])}
            height={r2(lerp(BAND_H, BAR_H, move))}
            style={{ fill: alpha(C.number, 0.9), stroke: C.surface, strokeWidth: 1.5 }}
          />
          <Label x={12} y={YB1 + BAR_H / 2} size={18} color={C.ink} anchor="start" weight="medium" opacity={move}>
            우리 반
          </Label>
          <Label x={12} y={YB2 + BAR_H / 2} size={18} color={C.ink} anchor="start" weight="medium" opacity={move}>
            1학년
          </Label>
          <Line from={[X0, YB1 - 6]} to={[X0, YB2 + BAR_H + 6]} color={C.inkSoft} width={1.8} opacity={move} />
        </>
      )}
      {values > 0 && (
        <>
          <Label x={r2(X0 + s1[1] - s1[0] + 10)} y={YB1 + BAR_H / 2} size={18} color={C.ink} anchor="start" weight="bold" opacity={values}>
            0.32
          </Label>
          <Label x={r2(X0 + s2[1] - s2[0] + 10)} y={YB2 + BAR_H / 2} size={18} color={C.ink} anchor="start" weight="bold" opacity={values}>
            0.24
          </Label>
          <Line
            from={[X0 + s2[1] - s2[0], YB2]}
            to={[X0 + s2[1] - s2[0], YB1 - 4]}
            color={C.inkSoft}
            width={1.6}
            dashed
            opacity={values}
          />
        </>
      )}
    </g>
  );
}
