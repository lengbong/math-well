/**
 * 초6 비례배분 — 준호 4000원, 민서 6000원을 내서 산 귤 20개를 낸 돈의 비로 나누기(도입의 귤 상자).
 * ① 준호의 1000원짜리 4장, 민서의 6장 · 귤 20개.
 * ② 돈을 2000원씩 묶으면 준호 2묶음, 민서 3묶음 — 모두 5묶음.
 * ③ 귤 20개도 똑같이 5묶음으로 나누면 한 묶음에 4개.
 * ④ 돈 한 묶음에 귤 한 묶음씩 — 준호 2묶음 8개, 민서 3묶음 12개.
 * ⑤ 8 : 12 = 2 : 3, 8 + 12 = 20.
 * 색은 레슨 위젯(ShareSplitter)과 같다: 앞사람(준호) = 주황, 뒷사람(민서) = 파랑. 나누기 전의 귤은 무채색.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, Brace, C, Fade, Label, MathLabel, alpha, ease, lerp, mix, seg } from "@/anims/kit";

/** 장면 시각(초) */
const T = { pay: 0, bundle: 3.4, split: 7.0, share: 10.6, check: 14.4, end: 18.0 };

export const meta: AnimMeta = {
  title: "귤 20개를 낸 돈의 비 2 : 3으로 나누면 8개와 12개",
  strand: "function",
  duration: T.end,
  chapters: [
    { at: T.pay, caption: "준호는 1000원짜리 4장, 민서는 6장을 내서 귤 20개를 샀어요." },
    { at: T.bundle, caption: "돈을 2000원씩 묶으면 준호는 2묶음, 민서는 3묶음, 모두 5묶음이에요." },
    { at: T.split, caption: "귤 20개도 똑같이 5묶음으로 나누면 한 묶음에 4개예요." },
    { at: T.share, caption: "돈 한 묶음에 귤 한 묶음씩, 준호는 2묶음 8개, 민서는 3묶음 12개예요." },
    { at: T.check, caption: "준호 8개, 민서 12개. $8 : 12 = 2 : 3$이고, 더하면 20개 그대로예요." },
  ],
  still: T.end,
};

/* ───── 크기 ───── */

const BX = [80, 160, 240, 320, 400]; // 묶음 다섯의 가운데(왼쪽 둘 = 준호, 오른쪽 셋 = 민서)
const NAME_Y = 30;
const BILL_Y = 62; // 지폐 줄 가운데
const BILL_W = 28;
const BILL_H = 18;
const COUNT_Y = 96; // "2묶음 · 3묶음"(화살표 사이)
const ROWS = [138, 160]; // 귤 두 줄
const R = 9; // 귤 반지름
const TIGHT = 22; // 나누기 전 귤 사이
const SPREAD = 22; // 묶음 안 귤 사이
const FOUR_Y = 192; // 묶음마다 "4개"
const BRACE_Y = 206;
const EQ_Y = 274;

/** 지폐 i(0~9)의 처음 자리 · 주인 · 묶음 */
const BILLS = Array.from({ length: 10 }, (_, i) => {
  const junho = i < 4;
  const x0 = junho ? 75 + 30 * i : 245 + 30 * (i - 4);
  const bundle = Math.floor(i / 2);
  const top = i % 2 === 1; // 묶음에서 위에 얹히는 장
  return { x0, junho, bundle, top };
});

/* ───── 시각 ───── */

const PAIR = (k: number) => [T.bundle + 0.2 + 0.25 * k, T.bundle + 1.0 + 0.25 * k] as const; // 지폐 두 장이 묶이는 때
const SPLIT = [T.split + 0.2, T.split + 1.4] as const; // 귤이 다섯 묶음으로 벌어지는 때
const GIVE = (k: number) => [T.share + 0.2 + 0.5 * k, T.share + 0.8 + 0.5 * k] as const; // 귤 묶음 k를 받는 때

const owner = (k: number) => (k < 2 ? C.number : C.function);

/** 1000원짜리 한 장 */
function Bill({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <g>
      <rect x={x - BILL_W / 2} y={y - BILL_H / 2} width={BILL_W} height={BILL_H} rx={3} style={{ fill: mix(C.surface, color, 0.22), stroke: color, strokeWidth: 1.5 }} />
      <circle cx={x} cy={y} r={4} style={{ fill: "none", stroke: color, strokeWidth: 1.2 }} />
    </g>
  );
}

/** 귤 하나 — 받기 전에는 무채색, 받으면 주인 색 */
function Tangerine({ x, y, color, p }: { x: number; y: number; color: string; p: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={R} style={{ fill: mix(C.sunken, mix(C.surface, color, 0.45), p), stroke: mix(C.inkSoft, color, p), strokeWidth: 1.5 }} />
      <line x1={x} x2={x + 2} y1={y - R} y2={y - R - 3} style={{ stroke: mix(C.inkSoft, color, p), strokeWidth: 1.5 }} />
    </g>
  );
}

export default function E6TangerineShare({ t }: AnimProps) {
  const spread = seg(t, SPLIT[0], SPLIT[1], ease.inOut);
  const boxes = seg(t, SPLIT[1], SPLIT[1] + 0.4);
  const arrowFade = 1 - 0.6 * seg(t, T.check + 0.1, T.check + 0.5);
  const eq = seg(t, T.check + 0.2, T.check + 0.8);

  return (
    <g>
      {/* 이름과 낸 돈 */}
      <Fade show={seg(t, 0.2, 0.7)}>
        <Label x={(BX[0] + BX[1]) / 2} y={NAME_Y} size={20} color={C.number} weight="medium">
          준호 4000원
        </Label>
        <Label x={BX[3]} y={NAME_Y} size={20} color={C.function} weight="medium">
          민서 6000원
        </Label>
      </Fade>

      {/* ①② 지폐 — 두 장씩 묶음 자리로 */}
      {BILLS.map((b, i) => {
        const p = seg(t, PAIR(b.bundle)[0], PAIR(b.bundle)[1], ease.inOut);
        const x = lerp(b.x0, BX[b.bundle] + (b.top ? 5 : -5), p);
        const y = lerp(BILL_Y, BILL_Y + (b.top ? -3 : 3), p);
        return <Bill key={i} x={x} y={y} color={b.junho ? C.number : C.function} />;
      })}
      <Fade show={seg(t, PAIR(4)[1] + 0.1, PAIR(4)[1] + 0.6)}>
        <Label x={(BX[0] + BX[1]) / 2} y={COUNT_Y} size={18} color={C.number}>
          2묶음
        </Label>
        <Label x={(BX[2] + BX[3]) / 2} y={COUNT_Y} size={18} color={C.function}>
          3묶음
        </Label>
      </Fade>

      {/* ③ 귤 — 한데 있다가 다섯 묶음으로 */}
      <Fade show={seg(t, 1.0, 1.5) * (1 - seg(t, T.split, T.split + 0.3))}>
        <Label x={BX[4] - 8} y={(ROWS[0] + ROWS[1]) / 2} size={18} color={C.inkSoft} anchor="start">
          귤 20개
        </Label>
      </Fade>
      {BX.map((cx, k) => (
        <g key={k}>
          <Fade show={boxes}>
            <rect x={cx - SPREAD / 2 - R - 5} y={ROWS[0] - R - 7} width={SPREAD + 2 * R + 10} height={ROWS[1] - ROWS[0] + 2 * R + 12} rx={8} strokeDasharray="4 3" style={{ fill: "none", stroke: C.inkFaint, strokeWidth: 1.5 }} />
          </Fade>
          <Fade show={seg(t, SPLIT[1] + 0.3 + 0.15 * k, SPLIT[1] + 0.7 + 0.15 * k)}>
            <Label x={cx} y={FOUR_Y} size={18} color={C.inkSoft}>
              4개
            </Label>
          </Fade>
        </g>
      ))}
      {Array.from({ length: 20 }, (_, n) => {
        const col = Math.floor(n / 2); // 0~9
        const row = n % 2;
        const k = Math.floor(col / 2); // 묶음
        const side = col % 2 === 0 ? -1 : 1;
        const x = lerp(240 + (col - 4.5) * TIGHT, BX[k] + (side * SPREAD) / 2, spread);
        const p = seg(t, GIVE(k)[0] + 0.2, GIVE(k)[1], ease.out);
        return <Tangerine key={n} x={x} y={ROWS[row]} color={owner(k)} p={p} />;
      })}

      {/* ④ 돈 한 묶음 → 귤 한 묶음 */}
      {BX.map((cx, k) => (
        <g key={k} opacity={arrowFade}>
          <Arrow from={[cx, BILL_Y + 18]} to={[cx, ROWS[0] - R - 9]} color={owner(k)} width={2} headSize={7} progress={seg(t, GIVE(k)[0], GIVE(k)[0] + 0.35)} />
        </g>
      ))}
      <Brace from={[BX[0] - 22, BRACE_Y]} to={[BX[1] + 22, BRACE_Y]} depth={10} color={C.number} label="준호 8개" labelSize={20} opacity={seg(t, GIVE(1)[1], GIVE(1)[1] + 0.4)} />
      <Brace from={[BX[2] - 22, BRACE_Y]} to={[BX[4] + 22, BRACE_Y]} depth={10} color={C.function} label="민서 12개" labelSize={20} opacity={seg(t, GIVE(4)[1], GIVE(4)[1] + 0.4)} />

      {/* ⑤ 비와 합 */}
      <Fade show={eq}>
        <rect x={60} y={EQ_Y - 20} width={360} height={40} rx={10} style={{ fill: alpha(C.brandSoft, 0.5), stroke: C.line, strokeWidth: 1.5 }} />
        <MathLabel tex={`\\textcolor{number}{8} : \\textcolor{function}{12} = \\textcolor{number}{2} : \\textcolor{function}{3}, \\quad \\textcolor{number}{8} + \\textcolor{function}{12} = 20`} x={240} y={EQ_Y} size={22} />
      </Fade>
    </g>
  );
}
