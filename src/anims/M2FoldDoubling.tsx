/**
 * 중2 지수법칙 — 종이 접기로 보는 aᵐ × aⁿ = aᵐ⁺ⁿ.
 * 종이를 반으로 접을 때마다 겹 수가 2배가 되고, 아래 줄에 곱한 2가 하나씩 놓인다.
 * 세 번 접으면 2를 3번 곱한 2³겹(8겹), 두 번 더 접으면 2를 2번 더 곱한다(2²배 → 32겹).
 * 곱한 2를 세면 3 + 2 = 5개라서 2³ × 2² = 2⁵이다.
 * 종이는 접을 때마다 가로·세로를 번갈아 정확히 반으로 줄인다(224×140 → … → 28×35).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Brace, C, Fade, MathLabel, mix, r2, seg, stagger } from "@/anims/kit";

/** 장면 시각(초) */
const T = { one: 0, three: 4, five: 9, count: 14, end: 18.5 };

export const meta: AnimMeta = {
  title: "종이를 3번 접고 2번 더 접으면, 곱한 2가 3 + 2 = 5개라서 2⁵겹이에요",
  strand: "algebra",
  duration: T.end,
  chapters: [
    { at: T.one, caption: "종이를 반으로 접으면 겹 수가 $2$배가 돼요. 한 번 접으니 $2$겹이에요." },
    { at: T.three, caption: "두 번 더 접으니 $4$겹, $8$겹이에요. $2$를 $3$번 곱한 $2^{3}$겹이에요." },
    { at: T.five, caption: "여기서 두 번 더 접으면 $2$를 $2$번 더 곱해요. $2^{2}$배가 되어 $32$겹이에요." },
    { at: T.count, caption: "곱한 $2$를 세면 모두 $3 + 2 = 5$개예요. 그래서 $2^{3} \\times 2^{2} = 2^{5}$이에요." },
  ],
  still: T.end,
};

/* ───── 종이 ───── */

const X0 = 36;
const Y0 = 22;
const W = 224;
const H = 140;
/** 접는 때(시작, 끝) — 홀수 번째는 오른쪽 반을 왼쪽으로, 짝수 번째는 아래 반을 위로 */
const FOLDS: [number, number][] = [
  [1.0, 2.3],
  [4.3, 5.3],
  [5.9, 6.9],
  [9.3, 10.3],
  [10.9, 11.9],
];
/** k번 접은 종이의 가로·세로 */
const sizeAfter = (k: number): [number, number] => [W / 2 ** Math.ceil(k / 2), H / 2 ** Math.floor(k / 2)];

const sheet = { fill: C.surface, stroke: C.inkSoft, strokeWidth: 1.5 };
const back = { fill: C.sunken, stroke: C.inkSoft, strokeWidth: 1.5 };

function Sheet({ x, y, w, h, layered, style = sheet }: { x: number; y: number; w: number; h: number; layered: boolean; style?: typeof sheet }) {
  return (
    <g>
      {layered && <rect x={r2(x + 3)} y={r2(y + 3)} width={r2(w)} height={r2(h)} rx={2} style={{ fill: C.sunken, stroke: C.inkFaint, strokeWidth: 1 }} />}
      <rect x={r2(x)} y={r2(y)} width={r2(w)} height={r2(h)} rx={2} style={style} />
    </g>
  );
}

function Paper({ t }: { t: number }) {
  const done = FOLDS.filter(([, b]) => t >= b).length;
  const k = done + 1; // 지금 접는(또는 다음에 접을) 번째
  const p = k <= FOLDS.length ? seg(t, FOLDS[k - 1][0], FOLDS[k - 1][1]) : 0;
  const [w, h] = sizeAfter(done);
  if (p <= 0) return <Sheet x={X0} y={Y0} w={w} h={h} layered={done > 0} />;
  const c = Math.cos(Math.PI * p);
  const flapStyle = c >= 0 ? sheet : back;
  if (k % 2 === 1) {
    const xf = X0 + w / 2;
    const ww = (w / 2) * c;
    return (
      <g>
        <Sheet x={X0} y={Y0} w={w / 2} h={h} layered={done > 0} />
        <rect x={r2(Math.min(xf, xf + ww))} y={Y0} width={r2(Math.max(0.5, Math.abs(ww)))} height={r2(h)} rx={2} style={flapStyle} />
      </g>
    );
  }
  const yf = Y0 + h / 2;
  const hh = (h / 2) * c;
  return (
    <g>
      <Sheet x={X0} y={Y0} w={w} h={h / 2} layered={done > 0} />
      <rect x={X0} y={r2(Math.min(yf, yf + hh))} width={r2(w)} height={r2(Math.max(0.5, Math.abs(hh)))} rx={2} style={flapStyle} />
    </g>
  );
}

/* ───── 곱한 2 ───── */

const CY = 214;
const CH = 38;
const cx = (k: number) => 56 + 60 * (k - 1);
const groupColor = (k: number) => (k <= 3 ? C.algebra : C.function);
/** 칩 바탕 — 정리 카드(갈래 색 옅은 바탕) 위에서도 보이게 흰 바탕에 섞는다 */
const groupSoft = (k: number) => mix(C.surface, groupColor(k), 0.14);

export default function M2FoldDoubling({ t }: AnimProps) {
  const done = FOLDS.filter(([, b]) => t >= b).length;
  const chip = (k: number) => seg(t, FOLDS[k - 1][1], FOLDS[k - 1][1] + 0.3);
  const braceA = seg(t, 7.5, 8.0);
  const braceB = seg(t, 12.5, 13.0);
  const counted = (k: number) => stagger(t, 14.3, 0.35, 0.25, k - 1);
  const total = seg(t, 16.3, 16.7);

  return (
    <g>
      {/* 처음 종이의 자리 */}
      <rect x={X0} y={Y0} width={W} height={H} rx={2} style={{ fill: "none", stroke: C.line, strokeWidth: 1.5, strokeDasharray: "5 4" }} />
      <Paper t={t} />

      {/* 겹 수와 접은 횟수 */}
      <MathLabel tex={`${2 ** done}\\text{겹}`} x={372} y={70} size={34} />
      <MathLabel tex={`\\text{접은 횟수 ${done}번}`} x={372} y={114} size={20} color={C.inkSoft} />

      {/* 곱한 2 */}
      {[1, 2, 3, 4, 5].map((k) => {
        const s = chip(k);
        return (
          <Fade key={k} show={s}>
            {k > 1 && <MathLabel tex="\times" x={cx(k) - 30} y={CY} size={22} color={C.inkSoft} />}
            <rect x={cx(k) - CH / 2} y={CY - CH / 2} width={CH} height={CH} rx={8} style={{ fill: groupSoft(k), stroke: groupColor(k), strokeWidth: 2 }} />
            <MathLabel tex="2" x={cx(k)} y={CY} size={24} color={groupColor(k)} halo={false} />
            <Fade show={counted(k)}>
              <MathLabel tex={String(k)} x={cx(k)} y={CY - 36} size={18} color={C.inkSoft} />
            </Fade>
          </Fade>
        );
      })}
      <Fade show={braceA}>
        <Brace from={[cx(1) - CH / 2, CY + 24]} to={[cx(3) + CH / 2, CY + 24]} color={C.algebra} tex="2^{3}" labelSize={24} labelColor={C.algebra} />
      </Fade>
      <Fade show={braceB}>
        <Brace from={[cx(4) - CH / 2, CY + 24]} to={[cx(5) + CH / 2, CY + 24]} color={C.function} tex="2^{2}" labelSize={24} labelColor={C.function} />
      </Fade>
      <Fade show={total}>
        <MathLabel tex="= 2^{5}" x={cx(5) + CH / 2 + 14} y={CY} size={30} anchor="start" />
      </Fade>
    </g>
  );
}
