/**
 * 중1 정비례 — 구슬 수가 2배·3배가 되면 왜 무게도 2배·3배일까.
 * 구슬 1개 = 3 g이라, 구슬 하나를 넣을 때마다 가로 1칸(주황)·세로 3 g(파랑)짜리 똑같은 계단을 오른다.
 * 구슬 2개(6 g)의 계단 덩어리를 통째로 하나 더 이어 붙이면 4개(12 g), 하나 더 붙이면 6개(18 g).
 * 덩어리가 모두 같으니 가로가 몇 배면 세로도 같은 배수다. x는 주황, y는 파랑(레슨의 약속).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Dot, Fade, Label, Line, alpha, ease, lerp, num, pulse, seg } from "@/anims/kit";

/** 장면 시각(초) */
const T = { build: 0, double: 3.5, triple: 7, sum: 10.5, end: 14.5 };

export const meta: AnimMeta = {
  title: "같은 계단 덩어리를 이어 붙이면",
  strand: "function",
  duration: T.end,
  chapters: [
    { at: T.build, caption: "구슬 1개를 넣을 때마다 가로로 1칸, 무게는 3 g씩 계단을 올라요. 구슬 2개면 6 g이에요." },
    { at: T.double, caption: "구슬 수를 2배로 하면 2개짜리 계단 덩어리를 하나 더 이어 붙여요. 무게도 2배인 12 g이에요." },
    { at: T.triple, caption: "3배면 똑같은 덩어리가 3개예요. 구슬 6개, 무게는 3배인 18 g이에요." },
    { at: T.sum, caption: "덩어리가 모두 똑같아서, 구슬 수가 몇 배가 되면 무게도 똑같이 몇 배가 돼요." },
  ],
  still: T.end,
};

/** 그래프: 원점, 구슬 1개의 가로 길이, 1 g의 세로 길이 */
const X0 = 60;
const Y0 = 262;
const UX = 34;
const UY = 12;
const gx = (n: number) => X0 + n * UX;
const gy = (g: number) => Y0 - g * UY;

/** 오른쪽 표: 구슬 수·무게 칸의 가운데, 줄 높이 */
const CX = 338;
const CY = 406;
const ROWS = [92, 142, 192];
const PAIRS: [number, number][] = [
  [2, 6],
  [4, 12],
  [6, 18],
];

/** 구슬 하나: 계단 디딤판 위에 앉는다(drop은 위에서 떨어져 앉는 정도) */
function Marble({ x, y, drop = 1 }: { x: number; y: number; drop?: number }) {
  if (drop <= 0) return null;
  const cy = y - 9 - 26 * (1 - drop);
  return (
    <g opacity={Math.min(1, drop * 3)}>
      <circle cx={x} cy={cy} r={7} style={{ fill: C.gold, stroke: C.paper, strokeWidth: 1.5 }} />
      <circle cx={x - 2.2} cy={cy - 2.2} r={2} style={{ fill: alpha(C.paper, 0.8) }} />
    </g>
  );
}

/** 계단 하나: 가로 1칸(구슬 1개, 주황) → 세로 3 g(파랑) */
function Step({ n, g, tread = 1, rise = 1, drop = 1 }: { n: number; g: number; tread?: number; rise?: number; drop?: number }) {
  const x0 = gx(n);
  const x1 = gx(n + 1);
  const y0 = gy(g);
  return (
    <g>
      <Line from={[x0, y0]} to={[x1, y0]} color={C.gold} width={4} progress={tread} />
      <Line from={[x1, y0]} to={[x1, gy(g + 3)]} color={C.function} width={4} progress={rise} />
      <Marble x={(x0 + x1) / 2} y={y0} drop={drop} />
    </g>
  );
}

/** 계단 덩어리(구슬 2개 = 6 g)의 테두리. hl이 1이면 옮기는 중이라 진하게 */
function BlockBox({ n, g, show = 1, hl = 0, glow = 0 }: { n: number; g: number; show?: number; hl?: number; glow?: number }) {
  if (show <= 0) return null;
  return (
    <rect
      x={gx(n)}
      y={gy(g + 6)}
      width={2 * UX}
      height={6 * UY}
      rx={4}
      opacity={show}
      style={{
        fill: alpha(C.brand, 0.07 + 0.05 * hl + 0.2 * glow),
        stroke: alpha(C.brand, 0.45 + 0.55 * hl),
        strokeWidth: 1.5 + hl,
        strokeDasharray: hl > 0.5 ? undefined : "5 4",
      }}
    />
  );
}

/** 다 그려진 덩어리 하나(테두리 + 계단 둘) */
function Block({ n, g, hl = 0, glow = 0 }: { n: number; g: number; hl?: number; glow?: number }) {
  return (
    <g>
      <BlockBox n={n} g={g} hl={hl} glow={glow} />
      <Step n={n} g={g} />
      <Step n={n + 1} g={g + 3} />
    </g>
  );
}

export default function M1MarbleStairs({ t }: AnimProps) {
  // 1. 구슬 2개 = 6 g: 계단 둘을 차례로
  const tread1 = seg(t, 0.3, 0.8);
  const drop1 = seg(t, 0.5, 0.9, ease.out);
  const rise1 = seg(t, 0.9, 1.3);
  const label3g = seg(t, 1.1, 1.4);
  const tread2 = seg(t, 1.5, 2.0);
  const drop2 = seg(t, 1.7, 2.1, ease.out);
  const rise2 = seg(t, 2.1, 2.5);
  const box0 = seg(t, 2.5, 2.9);
  // 2. ×2: 덩어리를 하나 더 이어 붙인다
  const copy1 = seg(t, 3.6, 3.9);
  const slide1 = seg(t, 4.0, 5.4);
  const hl1 = seg(t, 3.6, 3.9) - seg(t, 5.5, 5.9);
  // 3. ×3: 하나 더
  const copy2 = seg(t, 7.1, 7.4);
  const slide2 = seg(t, 7.5, 8.9);
  const hl2 = seg(t, 7.1, 7.4) - seg(t, 9.0, 9.4);
  // 4. 덩어리가 모두 같다
  const glows = [pulse(t, 10.7, 0.9), pulse(t, 11.4, 0.9), pulse(t, 12.1, 0.9)];
  const tagGlow = pulse(t, 12.8, 1.2);

  const dots = [seg(t, 2.6, 2.9), seg(t, 5.4, 5.7), seg(t, 8.9, 9.2)];
  const rows = [seg(t, 2.7, 3.1), seg(t, 5.7, 6.3), seg(t, 9.2, 9.8)];

  return (
    <g>
      {/* 모눈과 축 */}
      {[1, 2, 3, 4, 5, 6].map((n) => (
        <Line key={`v${n}`} from={[gx(n), Y0]} to={[gx(n), gy(18.8)]} color={C.line} width={1} />
      ))}
      {[3, 6, 9, 12, 15, 18].map((g) => (
        <Line key={`h${g}`} from={[X0, gy(g)]} to={[gx(6.5), gy(g)]} color={C.line} width={1} />
      ))}
      <Line from={[X0, Y0]} to={[gx(6.6), Y0]} color={C.inkSoft} width={2} />
      <path d={`M${gx(6.6) + 9} ${Y0} l-11 -5.5 v11 z`} style={{ fill: C.inkSoft }} />
      <Line from={[X0, Y0]} to={[X0, gy(19.4)]} color={C.inkSoft} width={2} />
      <path d={`M${X0} ${gy(19.4) - 9} l-5.5 11 h11 z`} style={{ fill: C.inkSoft }} />
      {[0, 1, 2, 3, 4, 5, 6].map((n) => (
        <Label key={`x${n}`} x={gx(n)} y={Y0 + 8} size={18} valign="top" color={C.inkSoft}>
          {num(n)}
        </Label>
      ))}
      {[6, 12, 18].map((g) => (
        <Label key={`y${g}`} x={X0 - 8} y={gy(g)} size={18} anchor="end" color={C.inkSoft}>
          {num(g)}
        </Label>
      ))}
      <Label x={X0 + 12} y={gy(19.4) - 4} size={18} anchor="start" color={C.inkSoft}>
        무게(g)
      </Label>
      <Label x={gx(6.6) + 14} y={Y0} size={18} anchor="start" color={C.inkSoft}>
        구슬 수(개)
      </Label>

      {/* 덩어리 1: 차례로 쌓는다 */}
      <BlockBox n={0} g={0} show={box0} glow={glows[0]} />
      <Step n={0} g={0} tread={tread1} rise={rise1} drop={drop1} />
      <Step n={1} g={3} tread={tread2} rise={rise2} drop={drop2} />
      <Fade show={label3g}>
        <Label x={gx(1) + 7} y={gy(1.5)} size={18} anchor="start" color={C.function} weight="bold">
          3 g
        </Label>
      </Fade>

      {/* 덩어리 2·3: 앞 덩어리를 통째로 옮겨 붙인다 */}
      {copy1 > 0 && (
        <g opacity={copy1}>
          <Block n={lerp(0, 2, slide1)} g={lerp(0, 6, slide1)} hl={hl1} glow={glows[1]} />
        </g>
      )}
      {copy2 > 0 && (
        <g opacity={copy2}>
          <Block n={lerp(2, 4, slide2)} g={lerp(6, 12, slide2)} hl={hl2} glow={glows[2]} />
        </g>
      )}

      {/* 덩어리 끝점 (2, 6), (4, 12), (6, 18) */}
      {PAIRS.map(([n, g], i) => (
        <Fade key={`d${i}`} show={dots[i]}>
          <Dot at={[gx(n), gy(g)]} r={6} color={C.brand} />
        </Fade>
      ))}

      {/* 오른쪽 표 */}
      <Fade show={rows[0]}>
        <Label x={CX} y={48} size={18} color={C.inkSoft}>
          구슬 수
        </Label>
        <Label x={CY} y={48} size={18} color={C.inkSoft}>
          무게
        </Label>
        <Line from={[CX - 40, 64]} to={[CY + 40, 64]} color={C.line} width={1.5} />
      </Fade>
      {PAIRS.map(([n, g], i) => (
        <Fade key={`r${i}`} show={rows[i]}>
          <Label x={CX} y={ROWS[i]} size={22} color={C.gold} weight="bold">
            {`${num(n)}개`}
          </Label>
          <Label x={(CX + CY) / 2} y={ROWS[i]} size={18} color={C.inkSoft}>
            →
          </Label>
          <Label x={CY} y={ROWS[i]} size={22} color={C.function} weight="bold">
            {`${num(g)} g`}
          </Label>
          {i > 0 && (
            <>
              <Label x={CX - 28} y={ROWS[i]} size={20} anchor="end" color={C.gold} weight="bold">
                {`×${i + 1}`}
              </Label>
              <Label x={CY + 32} y={ROWS[i]} size={20} anchor="start" color={C.function} weight="bold">
                {`×${i + 1}`}
              </Label>
            </>
          )}
        </Fade>
      ))}
      {tagGlow > 0 && (
        <g opacity={tagGlow}>
          <rect x={CX - 61} y={ROWS[2] - 16} width={CY - CX + 126} height={32} rx={8} style={{ fill: "none", stroke: C.brand, strokeWidth: 2.5 }} />
        </g>
      )}
    </g>
  );
}
