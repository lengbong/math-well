/**
 * 초6 비의 성질 — 간장 : 물 = 0.4 : 1.2를 10번 부으면 4 : 12, 그것을 4그릇에 나누면 1 : 3(도입의 요리책).
 * ① 한 번 분량(0.4컵 · 1.2컵)과 오른쪽 '섞으면' 띠(섞었을 때 간장과 물이 차지하는 몫).
 * ② 한 번 분량 10개를 한데 모으면 간장 4컵 · 물 12컵(두 항 × 10).
 * ③ 큰 그릇을 똑같이 4그릇으로 나누면 한 그릇에 간장 1컵 · 물 3컵(두 항 ÷ 4).
 * ④ 세 '섞으면' 띠의 경계가 꼭 맞는다 — 맛(비율)이 그대로.
 * 띠 길이는 모두 같은 눈금(1컵 = 16)으로 그린다. 색은 레슨 위젯(RatioTermScaler)과 같다: 간장 = 주황, 물 = 파랑.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, C, Fade, Label, Line, MathLabel, alpha, ease, lerp, seg } from "@/anims/kit";

/** 장면 시각(초) */
const T = { one: 0, times: 3.0, split: 8.0, same: 12.6, end: 16.6 };

export const meta: AnimMeta = {
  title: "같은 분량을 10번 붓고 4그릇에 나누어도 맛은 그대로",
  strand: "function",
  duration: T.end,
  chapters: [
    { at: T.one, caption: "요리책 한 번 분량은 간장 0.4컵, 물 1.2컵이에요. 오른쪽은 둘을 섞었을 때의 몫이에요." },
    { at: T.times, caption: "같은 분량을 10번 부어 한데 모으면 간장 4컵, 물 12컵이에요." },
    { at: T.split, caption: "큰 그릇을 똑같이 4그릇으로 나누면 한 그릇에 간장 1컵, 물 3컵이에요." },
    { at: T.same, caption: "세 '섞으면' 띠의 경계가 꼭 맞아요. 두 항에 같은 수를 곱하거나 나누어도 맛이 그대로예요." },
  ],
  still: T.end,
};

/* ───── 크기 ───── */

const CUP = 16; // 1컵의 길이
const H = 26; // 띠 두께
const X0 = 100; // 양 띠의 왼끝
const ROW = [74, 152, 230]; // 줄 가운데(한 번 분량 · 10번 · 한 그릇)
const LAB_X = 52; // 왼쪽 비 글
const MIX_X = 406; // '섞으면' 띠
const MIX_W = 64;
const RULE_X = 392; // 양 띠와 '섞으면' 띠 사이 금
const SOY = 0.4 * CUP; // 한 번 분량의 간장
const WATER = 1.2 * CUP; // 한 번 분량의 물
const BATCH_GAP = 3; // 10번 부은 묶음 사이
const BOWL_GAP = 6; // 그릇 사이
const BOWL_W = 4 * CUP;

/* ───── 시각 ───── */

const COPY = (i: number) => [T.times + 0.2 + 0.12 * i, T.times + 0.8 + 0.12 * i] as const; // 묶음 i가 내려오는 때
const MERGE = [T.times + 2.2, T.times + 3.3] as const; // 간장끼리 · 물끼리 모으기
const POUR = (j: number) => [T.split + 0.2 + 0.45 * j, T.split + 1.1 + 0.45 * j] as const; // 그릇 j에 담기

/** 띠 한 조각(간장 또는 물) */
function Piece({ x, y, w, soy, opacity = 1, edge = 1 }: { x: number; y: number; w: number; soy: boolean; opacity?: number; edge?: number }) {
  return <rect x={x} y={y - H / 2} width={w} height={H} opacity={opacity} style={{ fill: soy ? C.number : C.function, stroke: C.surface, strokeWidth: edge }} />;
}

/** '섞으면' 띠: 간장이 차지하는 몫 + 물이 차지하는 몫 */
function MixBand({ y, show }: { y: number; show: number }) {
  const soyW = MIX_W * (0.4 / 1.6);
  return (
    <Fade show={show}>
      <rect x={MIX_X} y={y - H / 2} width={soyW} height={H} style={{ fill: C.number }} />
      <rect x={MIX_X + soyW} y={y - H / 2} width={MIX_W - soyW} height={H} style={{ fill: C.function }} />
      <rect x={MIX_X} y={y - H / 2} width={MIX_W} height={H} style={{ fill: "none", stroke: C.inkSoft, strokeWidth: 1.5 }} />
    </Fade>
  );
}

/** 컵 경계(흰 금) */
function CupTicks({ x, y, n, show }: { x: number; y: number; n: number; show: number }) {
  return (
    <Fade show={show}>
      {Array.from({ length: n - 1 }, (_, i) => (
        <line key={i} x1={x + CUP * (i + 1)} x2={x + CUP * (i + 1)} y1={y - H / 2} y2={y + H / 2} style={{ stroke: C.surface, strokeWidth: 2 }} />
      ))}
    </Fade>
  );
}

const ratio = (a: string, b: string) => `\\textcolor{number}{${a}} : \\textcolor{function}{${b}}`;

export default function E6SoyRatioPour({ t }: AnimProps) {
  const merge = seg(t, MERGE[0], MERGE[1], ease.inOut);
  const potTicks = seg(t, MERGE[1] + 0.1, MERGE[1] + 0.5);
  const potLeft = 1 - 0.75 * seg(t, POUR(3)[1], POUR(3)[1] + 0.4); // 다 나눈 큰 그릇은 흐리게(빈 그릇 자리)
  const allPoured = seg(t, POUR(3)[1], POUR(3)[1] + 0.4);
  const line = seg(t, T.same + 0.2, T.same + 1.0, ease.inOut);
  const eq = seg(t, T.same + 0.9, T.same + 1.5);
  const soyEdge = MIX_X + MIX_W * (0.4 / 1.6);

  return (
    <g>
      <line x1={RULE_X} x2={RULE_X} y1={52} y2={252} style={{ stroke: C.line, strokeWidth: 1.5 }} />
      {/* 머리글 */}
      <Label x={MIX_X + MIX_W / 2} y={36} size={18} color={C.inkSoft}>
        섞으면
      </Label>

      {/* ① 한 번 분량 */}
      <Piece x={X0} y={ROW[0]} w={SOY} soy />
      <Piece x={X0 + SOY} y={ROW[0]} w={WATER} soy={false} />
      <Fade show={seg(t, 0.5, 0.9)}>
        <Line from={[X0 + SOY / 2, ROW[0] - H / 2 - 2]} to={[X0 + 14, ROW[0] - 30]} color={C.number} width={1.5} />
        <Label x={X0 + 18} y={ROW[0] - 30} size={18} color={C.number} anchor="start">
          간장 0.4컵
        </Label>
        <Label x={X0 + SOY + WATER + 10} y={ROW[0]} size={18} color={C.function} anchor="start">
          물 1.2컵
        </Label>
      </Fade>
      <MathLabel tex={ratio("0.4", "1.2")} x={LAB_X} y={ROW[0]} size={22} />
      <MixBand y={ROW[0]} show={seg(t, 1.2, 1.8)} />

      {/* ② 10번 부어 한데 모으기 */}
      {Array.from({ length: 10 }, (_, i) => {
        const [a, b] = COPY(i);
        const p = seg(t, a, b, ease.inOut);
        if (p <= 0.001) return null;
        const slot = X0 + i * (SOY + WATER + BATCH_GAP);
        const y = lerp(ROW[0], ROW[1], p);
        const xs = lerp(X0, slot, p);
        const soyX = lerp(xs, X0 + i * SOY, merge);
        const waterX = lerp(xs + SOY, X0 + 10 * SOY + i * WATER, merge);
        if (t >= MERGE[1]) return null; // 다 모으면 한 덩어리로 바꿔 그린다(아래)
        return (
          <g key={i}>
            <Piece x={soyX} y={y} w={SOY} soy opacity={Math.min(1, p * 3)} edge={1 - merge} />
            <Piece x={waterX} y={y} w={WATER} soy={false} opacity={Math.min(1, p * 3)} edge={1 - merge} />
          </g>
        );
      })}
      {t >= MERGE[1] && t < POUR(0)[0] && (
        <g>
          <Piece x={X0} y={ROW[1]} w={4 * CUP} soy edge={0} />
          <Piece x={X0 + 4 * CUP} y={ROW[1]} w={12 * CUP} soy={false} edge={0} />
        </g>
      )}
      {/* 모은 뒤의 큰 그릇(나눈 뒤에는 빈 자리만) */}
      {t >= POUR(0)[0] && (
        <g>
          <rect x={X0} y={ROW[1] - H / 2} width={16 * CUP} height={H} strokeDasharray="5 4" style={{ fill: "none", stroke: C.inkFaint, strokeWidth: 1.5 }} opacity={allPoured} />
        </g>
      )}
      <CupTicks x={X0} y={ROW[1]} n={4} show={potTicks * (1 - seg(t, POUR(0)[0], POUR(0)[0] + 0.05))} />
      <CupTicks x={X0 + 4 * CUP} y={ROW[1]} n={12} show={potTicks * (1 - seg(t, POUR(0)[0], POUR(0)[0] + 0.05))} />
      <Fade show={potTicks * potLeft}>
        <Label x={X0 + 2 * CUP} y={ROW[1] - 27} size={18} color={C.number}>
          4컵
        </Label>
        <Label x={X0 + 10 * CUP} y={ROW[1] - 27} size={18} color={C.function}>
          12컵
        </Label>
      </Fade>
      <Fade show={seg(t, MERGE[1] + 0.3, MERGE[1] + 0.8)}>
        <Arrow from={[LAB_X - 14, ROW[0] + 18]} to={[LAB_X - 14, ROW[1] - 18]} color={C.inkSoft} width={2} headSize={8} />
        <MathLabel tex="\times 10" x={LAB_X - 4} y={(ROW[0] + ROW[1]) / 2} size={20} anchor="start" color={C.inkSoft} />
        <MathLabel tex={ratio("4", "12")} x={LAB_X} y={ROW[1]} size={22} />
      </Fade>
      <MixBand y={ROW[1]} show={seg(t, MERGE[1] + 0.8, MERGE[1] + 1.4)} />

      {/* ③ 4그릇으로 나누기 */}
      {Array.from({ length: 4 }, (_, j) => {
        const [a, b] = POUR(j);
        const p = seg(t, a, b, ease.inOut);
        if (t < POUR(0)[0]) return null;
        const bowlX = X0 + j * (BOWL_W + BOWL_GAP);
        const y = lerp(ROW[1], ROW[2], p);
        const soyX = lerp(X0 + j * CUP, bowlX, p);
        const waterX = lerp(X0 + 4 * CUP + j * 3 * CUP, bowlX + CUP, p);
        return (
          <g key={j}>
            <Piece x={soyX} y={y} w={CUP} soy />
            <Piece x={waterX} y={y} w={3 * CUP} soy={false} />
            <CupTicks x={waterX} y={y} n={3} show={1} />
          </g>
        );
      })}
      <Fade show={seg(t, POUR(3)[1] + 0.1, POUR(3)[1] + 0.6)}>
        <Arrow from={[LAB_X - 14, ROW[1] + 18]} to={[LAB_X - 14, ROW[2] - 18]} color={C.inkSoft} width={2} headSize={8} />
        <MathLabel tex="\div 4" x={LAB_X - 4} y={(ROW[1] + ROW[2]) / 2} size={20} anchor="start" color={C.inkSoft} />
        <MathLabel tex={ratio("1", "3")} x={LAB_X} y={ROW[2]} size={22} />
        <Label x={X0 + BOWL_W / 2} y={ROW[2] - 28} size={18} color={C.inkSoft}>
          한 그릇
        </Label>
      </Fade>
      <MixBand y={ROW[2]} show={seg(t, POUR(3)[1] + 0.6, POUR(3)[1] + 1.2)} />

      {/* ④ 경계가 꼭 맞는다 */}
      <Line from={[soyEdge, ROW[0] - H / 2 - 10]} to={[soyEdge, ROW[2] + H / 2 + 10]} color={C.ink} width={2} dashed progress={line} />
      <Fade show={eq}>
        <rect x={MIX_X - 6} y={ROW[0] - H / 2 - 6} width={MIX_W + 12} height={ROW[2] - ROW[0] + H + 12} rx={8} style={{ fill: alpha(C.good, 0.08), stroke: C.good, strokeWidth: 2 }} />
        <MathLabel tex="0.4 : 1.2 = 4 : 12 = 1 : 3" x={240} y={280} size={22} color={C.ink} />
      </Fade>
    </g>
  );
}
