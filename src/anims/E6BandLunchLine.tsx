/**
 * 초6 띠그래프 — 반 20명이 100칸 띠 하나를 똑같이 나누어 가지기(도입: 떡볶이 8·짜장면 5·돈가스 4·카레 3).
 * ① 좋아하는 메뉴끼리 모여 선 20명. ② 띠 하나를 똑같은 100칸으로. ③ 한 명이 5칸씩 — 20명이 100칸을 꼭 채운다.
 * ④ 떡볶이 8명은 8 × 5 = 40칸. ⑤ 각 부분의 길이가 그 메뉴의 백분율(40·25·20·15, 합 100%).
 * 색은 레슨 위젯(BandPieGraph)의 항목 순서와 같다: 분홍·파랑·주황·초록.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Appear, Brace, C, Dim, Fade, Label, alpha, ease, lerp, r2, seg, stagger, type Color } from "@/anims/kit";

/** 장면 시각(초) */
const T = { line: 0, band: 3.4, share: 6.6, part: 11.4, all: 14.6, end: 18.4 };

export const meta: AnimMeta = {
  title: "20명이 100칸 띠를 나누어 가지면 한 명에 5칸",
  strand: "data",
  duration: T.end,
  chapters: [
    { at: T.line, caption: "반 친구 20명이 좋아하는 급식 메뉴끼리 모여 섰어요." },
    { at: T.band, caption: "띠 하나를 똑같은 100칸으로 나누었어요." },
    { at: T.share, caption: "20명이 띠를 똑같이 나누어 가지면 한 명에 5칸, 100칸이 꼭 차요." },
    { at: T.part, caption: "떡볶이 8명은 $8 \\times 5 = 40$칸, 띠 100칸 가운데 40칸이에요." },
    { at: T.all, caption: "띠 전체가 100%예요. 각 부분의 길이가 그 메뉴의 백분율이라 떡볶이는 40%예요." },
  ],
  still: T.end,
};

/* ───── 자료와 크기 ───── */

const MENUS: { name: string; count: number; color: Color }[] = [
  { name: "떡볶이", count: 8, color: C.data },
  { name: "짜장면", count: 5, color: C.function },
  { name: "돈가스", count: 4, color: C.number },
  { name: "카레", count: 3, color: C.geometry },
];
const TOTAL = 20;
const CELLS = 100;
const PER = CELLS / TOTAL; // 한 명의 몫(5칸)

const X0 = 40; // 띠 왼끝
const BAND_W = 400;
const CELL_W = BAND_W / CELLS; // 한 칸 4
const SLOT = PER * CELL_W; // 한 명의 몫 너비 20
const BAND_Y = 146;
const BAND_H = 36;
const GROUP_GAP = 16; // 처음에 메뉴끼리 떨어져 선 틈
const NAME_Y = 42;
const COUNT_Y = 65;
const HEAD_Y = 89;
const TICK_Y = 202; // 눈금 수
const BRACE_Y = 217;

/** 학생 k(0~19)의 메뉴 번호 */
const KIDS = MENUS.flatMap((m, g) => Array.from({ length: m.count }, () => g));
/** 메뉴 g의 첫 학생 번호 */
const FIRST = MENUS.map((_, g) => KIDS.indexOf(g));
/** 모여 섰을 때 맨 왼쪽(틈까지 넣어 가운데 맞춤) */
const GROUP_LEFT = 240 - (BAND_W + (MENUS.length - 1) * GROUP_GAP) / 2;

/** 학생 k의 가로 위치 — close=0이면 메뉴끼리 모여 선 자리, 1이면 띠의 제 몫 바로 위 */
const kidX = (k: number, close: number) => lerp(GROUP_LEFT + KIDS[k] * GROUP_GAP + SLOT * k + SLOT / 2, X0 + SLOT * k + SLOT / 2, close);
/** 메뉴 g 무리의 가운데 */
const groupX = (g: number, close: number) => (kidX(FIRST[g], close) + kidX(FIRST[g] + MENUS[g].count - 1, close)) / 2;
/** 띠에서 메뉴 g가 차지하는 왼끝·오른끝 */
const partX = (g: number): [number, number] => [X0 + FIRST[g] * SLOT, X0 + (FIRST[g] + MENUS[g].count) * SLOT];

/* ───── 시각 ───── */

const CLOSE = [T.share + 0.15, T.share + 0.95] as const; // 틈을 좁혀 제 몫 위로
const FIRST_DROP = T.share + 1.15; // 첫 학생의 몫이 띠로
const DROP_START = T.share + 2.0; // 나머지 19명
const DROP_GAP = 0.1;
const DROP_DUR = 0.4;

/** 메뉴 g의 사람 수가 나타나는 시각(그 무리가 한 번 콩 뛴다) */
const COUNT_AT = (g: number) => 0.4 + 0.55 * g;
/** 학생 k의 몫(5칸)이 띠에 들어간 정도 */
const dropOf = (t: number, k: number) => (k === 0 ? seg(t, FIRST_DROP, FIRST_DROP + 0.55, ease.out) : stagger(t, DROP_START, DROP_GAP, DROP_DUR, k - 1));

function Kid({ x, lift, color }: { x: number; lift: number; color: Color }) {
  const l = r2(x - 7.5);
  const r = r2(x + 7.5);
  const head = r2(HEAD_Y - lift);
  const top = r2(HEAD_Y + 10 - lift);
  const foot = r2(HEAD_Y + 28 - lift);
  return (
    <g>
      <circle cx={r2(x)} cy={head} r={6.5} style={{ fill: color }} />
      <path d={`M${l} ${foot}V${r2(top + 7)}Q${l} ${top} ${r2(x)} ${top}Q${r} ${top} ${r} ${r2(top + 7)}V${foot}Z`} style={{ fill: color }} />
    </g>
  );
}

export default function E6BandLunchLine({ t }: AnimProps) {
  const close = seg(t, CLOSE[0], CLOSE[1], ease.inOut);
  const bandIn = seg(t, T.band + 0.1, T.band + 0.9, ease.inOut);
  /** 칸 줄: 한 명의 몫을 셀 때까지만(끝 그림은 한 명의 몫 경계만 남긴 띠그래프) */
  const cellsIn = seg(t, T.band + 0.8, T.band + 1.3) * (1 - seg(t, T.all + 0.1, T.all + 0.5));
  const ticksIn = seg(t, T.band + 1.1, T.band + 1.6);
  /** 떡볶이만 보는 동안 다른 메뉴를 흐리게 */
  const focus = seg(t, T.part + 0.1, T.part + 0.5) * (1 - seg(t, T.all + 0.1, T.all + 0.5));

  return (
    <g>
      {/* 메뉴 이름·사람 수(무리를 따라 움직인다) */}
      {MENUS.map((m, g) => (
        <g key={m.name} opacity={1 - (g > 0 ? 0.65 * focus : 0)}>
          <Label x={groupX(g, close)} y={NAME_Y} size={20} color={m.color} weight="bold">
            {m.name}
          </Label>
          <Fade show={seg(t, COUNT_AT(g), COUNT_AT(g) + 0.35)}>
            <Label x={groupX(g, close)} y={COUNT_Y} size={18} color={C.inkSoft}>
              {`${m.count}명`}
            </Label>
          </Fade>
        </g>
      ))}

      {/* 학생 20명 */}
      {KIDS.map((g, k) => (
        <g key={k} opacity={1 - (g > 0 ? 0.65 * focus : 0)}>
          <Kid x={kidX(k, close)} lift={7 * Math.sin(Math.PI * seg(t, COUNT_AT(g), COUNT_AT(g) + 0.4))} color={MENUS[g].color} />
        </g>
      ))}

      {/* 띠: 바탕 → 한 명의 몫 → 칸 줄 → 테두리 */}
      <Fade show={bandIn}>
        <rect x={X0} y={BAND_Y} width={r2(BAND_W * bandIn)} height={BAND_H} style={{ fill: C.surface }} />
      </Fade>
      {KIDS.map((g, k) => {
        const d = dropOf(t, k);
        if (d <= 0.001) return null;
        return (
          <g key={k} opacity={1 - (g > 0 ? 0.65 * focus : 0)}>
            <Appear p={d} dy={-26}>
              <rect x={X0 + SLOT * k} y={BAND_Y} width={SLOT} height={BAND_H} style={{ fill: MENUS[g].color, stroke: C.surface, strokeWidth: 1.5 }} />
            </Appear>
          </g>
        );
      })}
      <Fade show={cellsIn}>
        {Array.from({ length: CELLS - 1 }, (_, i) => {
          const x = X0 + CELL_W * (i + 1);
          return <line key={i} x1={x} x2={x} y1={BAND_Y} y2={BAND_Y + BAND_H} style={{ stroke: alpha(C.ink, 0.16), strokeWidth: 1 }} />;
        })}
      </Fade>
      {bandIn > 0.001 && (
        <rect
          x={X0}
          y={BAND_Y}
          width={r2(BAND_W * bandIn)}
          height={BAND_H}
          style={{ fill: "none", stroke: C.inkSoft, strokeWidth: 2 }}
          opacity={Math.min(1, bandIn * 4)}
        />
      )}

      {/* 눈금: 10칸마다 짧은 금, 20칸마다 수 */}
      <Fade show={ticksIn}>
        {Array.from({ length: 11 }, (_, i) => {
          const x = X0 + CELL_W * 10 * i;
          return (
            <g key={i}>
              <line x1={x} x2={x} y1={BAND_Y + BAND_H} y2={BAND_Y + BAND_H + (i % 2 === 0 ? 7 : 4)} style={{ stroke: C.inkSoft, strokeWidth: 1.5 }} />
              {i % 2 === 0 && (
                <Label x={x} y={TICK_Y} size={18} color={C.inkSoft}>
                  {10 * i}
                </Label>
              )}
            </g>
          );
        })}
      </Fade>

      {/* 띠 전체 = 100칸 */}
      <Fade show={seg(t, T.band + 1.4, T.band + 1.9) * (1 - seg(t, T.share + 0.1, T.share + 0.5))}>
        <Dim from={[X0, 240]} to={[X0 + BAND_W, 240]} label="100칸" size={20} />
      </Fade>

      {/* 한 명의 몫 = 5칸 */}
      <Fade show={seg(t, FIRST_DROP + 0.3, FIRST_DROP + 0.7) * (1 - seg(t, T.part + 0.1, T.part + 0.45))}>
        <rect x={X0} y={BAND_Y - 2} width={SLOT} height={BAND_H + 4} rx={2} style={{ fill: "none", stroke: C.ink, strokeWidth: 2.5 }} />
        <Brace from={[X0, BRACE_Y]} to={[X0 + SLOT, BRACE_Y]} depth={10} color={C.ink} />
        {/* 가운데 맞추면 왼쪽 가장자리에 붙는다 — 왼끝을 띠 왼끝 가까이에 맞춘다 */}
        <Label x={X0 - 6} y={BRACE_Y + 26} size={18} color={C.ink} anchor="start">
          한 명에 5칸
        </Label>
      </Fade>

      {/* 떡볶이 8명 = 40칸 */}
      <Fade show={seg(t, T.part + 0.3, T.part + 0.8) * (1 - seg(t, T.all + 0.1, T.all + 0.45))}>
        <Brace from={[partX(0)[0], BRACE_Y]} to={[partX(0)[1], BRACE_Y]} depth={12} color={C.data} tex="8 \times 5 = 40\text{칸}" labelSize={20} />
      </Fade>

      {/* 백분율 — 각 부분의 길이 */}
      {MENUS.map((m, g) => {
        const [a, b] = partX(g);
        return (
          <Fade key={m.name} show={stagger(t, T.all + 0.4, 0.3, 0.4, g)}>
            <Label x={(a + b) / 2} y={BAND_Y + BAND_H / 2} size={20} color={C.surface} halo={m.color} weight="bold">
              {`${m.count * PER}%`}
            </Label>
          </Fade>
        );
      })}
      <Fade show={seg(t, T.all + 1.8, T.all + 2.4)}>
        <Brace from={[X0, BRACE_Y]} to={[X0 + BAND_W, BRACE_Y]} depth={12} color={C.ink} tex="40\% + 25\% + 20\% + 15\% = 100\%" labelSize={20} />
      </Fade>
    </g>
  );
}
