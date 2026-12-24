/**
 * 고3 지수함수의 미분 — 기울기는 높이에 비례한다(slope-height).
 * y = 2ˣ 위 x = 0에서 그은 접선의 직각삼각형(초록 높이 1, 주황 밑변 1/ln 2 ≈ 1.44)을
 * 통째로 오른쪽으로 1 옮기고(곡선은 y = 2ˣ⁻¹) 세로로 2배 늘리면(2·2ˣ⁻¹ = 2ˣ) 곡선은 제자리에 겹치고,
 * 접선은 x = 1의 접선, 삼각형은 x = 1의 삼각형이 된다. 세로로 늘려도 가로 길이는 그대로라 밑변은 어디서나 같다.
 * 그래서 기울기 = 높이 ÷ 1.44 = 높이 × ln 2 (x = 0: 0.693, x = 1: 1.39). x = 2(뒤 문제의 답)는 보이지 않는다.
 * 색: 곡선 = 파랑, 높이 = 초록, 밑변·접선 = 주황(위젯 H3FuncDerivExpSlope와 같다). 옮긴 사본 = 점선.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, Brace, C, Fade, Label, Line, MathLabel, Panel, Plot, alpha, coordWindow, ease, lerp, seg } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, shift: 3.5, stretch: 8, insight: 12.5, end: 16.5 };

export const meta: AnimMeta = {
  title: "y = 2ˣ의 접선 삼각형을 오른쪽으로 1, 세로로 2배 하면 곡선은 제자리이고 삼각형은 높이만 2배 — 밑변은 어디서나 약 1.44라 기울기는 높이에 비례한다",
  strand: "function",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "$y = 2^x$의 $x = 0$에서 접선을 그었어요. 높이\u00a0$1$, 밑변 약\u00a0$1.44$인 직각삼각형이에요." },
    { at: T.shift, caption: "곡선과 삼각형을 통째로 오른쪽으로 $1$만큼 옮겨요. 밑변의 길이는 그대로예요." },
    { at: T.stretch, caption: "이제 세로로 $2$배 늘려요. 곡선은 $y = 2^x$에 꼭 겹치고, 삼각형은 높이만 $2$배가 돼요." },
    { at: T.insight, caption: "그래서 밑변은 어디서나 약 $1.44$예요. 기울기 $=$ 높이 $\\div\\ 1.44$, 곧 높이에 비례해요." },
  ],
  still: T.end,
};

const W = coordWindow({ x: [-2.8, 2.3], y: [-0.15, 4.6], box: [30, 14, 430, 236] });
const BASE = 1 / Math.LN2; // 밑변 ≈ 1.4427
const f = (x: number) => 2 ** x;

/** 접선 삼각형: 꼭짓점 P(a, h), 발 H(a, 0), 접선이 x축과 만나는 T(a − BASE, 0) */
function Tri({ a, h, op = 1, ghost = false, brace = 0, hLabel, hLabelOp = 1 }: { a: number; h: number; op?: number; ghost?: boolean; brace?: number; hLabel?: string; hLabelOp?: number }) {
  const P = W.P(a, h);
  const H = W.P(a, 0);
  const Tp = W.P(a - BASE, 0);
  // 접선을 P 너머로 조금 더(같은 기울기 h/BASE)
  const ext = 0.55;
  const E = W.P(a + ext, h + (h / BASE) * ext);
  return (
    <g opacity={op}>
      <polygon points={`${Tp[0]},${Tp[1]} ${H[0]},${H[1]} ${P[0]},${P[1]}`} style={{ fill: alpha(C.number, 0.14) }} />
      <Line from={Tp} to={E} color={C.number} width={2.5} dashed={ghost} />
      <Line from={Tp} to={H} color={C.number} width={5} />
      <Line from={H} to={P} color={C.geometry} width={5} />
      <circle cx={P[0]} cy={P[1]} r={5.5} style={{ fill: C.function, stroke: C.paper, strokeWidth: 2 }} />
      {hLabel && (
        <Fade show={hLabelOp}>
          {/* 높이의 값은 초록 선의 위 끝 왼쪽 위(곡선은 그 아래로 지나간다) */}
          <Label x={P[0] - 8} y={P[1] - 14} size={20} anchor="end" color={C.geometry} weight="bold">
            {hLabel}
          </Label>
        </Fade>
      )}
      <Fade show={brace}>
        <Brace from={[Tp[0], H[1] + 6]} to={[H[0], H[1] + 6]} depth={10} color={C.number} label="밑변 약 1.44" labelSize={18} />
      </Fade>
    </g>
  );
}

export default function H3ExpTriangleStretch({ t }: AnimProps) {
  const ghostIn = seg(t, 3.7, 4.0);
  const d = seg(t, 4.2, 6.4); // 오른쪽으로 옮긴 양
  const s = lerp(1, 2, seg(t, 8.3, 10.6)); // 세로 배율
  const ghostCurve = ghostIn * (1 - seg(t, 10.8, 11.2));
  const origOp = lerp(1, 0.35, seg(t, 3.7, 4.0)) + 0.65 * seg(t, 12.7, 13.0);
  const origBrace = 1 - seg(t, 3.7, 4.0);
  const stretchArrow = seg(t, 8.1, 8.35) * (1 - seg(t, 12.6, 12.85));
  const formula1 = seg(t, 4.2, 4.5) * (1 - seg(t, 8.1, 8.3));
  const formula2 = seg(t, 8.3, 8.6) * (1 - seg(t, 12.55, 12.75));
  const panel = seg(t, 12.8, 13.3);

  const ga = d; // 사본 삼각형의 꼭짓점 x
  const gh = s; // 사본의 높이(처음 1)

  return (
    <g>
      {/* x축(눈금은 정수) */}
      <Arrow from={[W.left, W.Y(0)]} to={[W.right + 8, W.Y(0)]} color={C.inkSoft} width={2} headSize={10} />
      {[-2, -1, 0, 1, 2].map((k) => (
        <line key={k} x1={W.X(k)} x2={W.X(k)} y1={W.Y(0) - 4} y2={W.Y(0) + 4} style={{ stroke: C.inkSoft, strokeWidth: 2 }} />
      ))}
      <MathLabel tex="x" x={W.right + 4} y={W.Y(0) - 10} size={22} anchor="end" valign="bottom" color={C.inkSoft} />

      {/* 곡선 y = 2ˣ */}
      <Plot win={W} f={f} color={C.function} width={3.5} />
      <MathLabel tex="y = 2^x" x={W.X(1.55)} y={W.Y(3.9)} size={24} anchor="end" color={C.function} />

      {/* 옮긴 사본의 곡선: y = s·2^(x−d) */}
      <Fade show={ghostCurve}>
        <Plot win={W} f={(x) => s * 2 ** (x - d)} color={C.function} width={2.5} dashed opacity={0.75} />
      </Fade>

      {/* 처음 삼각형(x = 0) */}
      <Tri a={0} h={1} op={origOp} brace={origBrace} hLabel="높이 1" />

      {/* 사본 삼각형 */}
      <Fade show={ghostIn}>
        <Tri a={ga} h={gh} ghost={t < 11} brace={seg(t, 4.0, 4.2)} hLabel={s < 1.5 ? "높이 1" : "높이 2"} hLabelOp={s < 1.5 ? 1 - seg(s, 1.3, 1.5, ease.linear) : seg(s, 1.5, 1.7, ease.linear)} />
      </Fade>

      {/* 세로 2배 화살표 */}
      <Fade show={stretchArrow}>
        <Arrow from={[W.X(1) + 22, W.Y(1)]} to={[W.X(1) + 22, W.Y(2)]} color={C.inkSoft} width={2.5} />
        <Label x={W.X(1) + 32} y={W.Y(1.5)} size={18} anchor="start" color={C.inkSoft}>
          세로 2배
        </Label>
      </Fade>

      {/* 식 */}
      <Fade show={formula1}>
        <MathLabel tex="y = 2^{x-1}" x={56} y={44} size={24} anchor="start" color={C.function} />
        <Label x={56} y={78} size={18} anchor="start" color={C.inkSoft}>
          오른쪽으로 1 옮긴 곡선
        </Label>
      </Fade>
      <Fade show={formula2}>
        <MathLabel tex="2 \times 2^{x-1} = 2^x" x={56} y={44} size={24} anchor="start" color={C.function} />
        <Label x={56} y={78} size={18} anchor="start" color={C.inkSoft}>
          세로로 2배 하면 처음 곡선
        </Label>
      </Fade>

      {/* 정리 */}
      <Fade show={panel}>
        <Panel x={40} y={22} w={262} h={104} />
        <Label x={54} y={44} size={18} anchor="start" color={C.number} weight="bold">
          밑변은 어디서나 약 1.44
        </Label>
        <Label x={54} y={74} size={18} anchor="start">
          x = 0: 높이 1 → 기울기 0.693
        </Label>
        <Label x={54} y={104} size={18} anchor="start">
          x = 1: 높이 2 → 기울기 1.39
        </Label>
      </Fade>
    </g>
  );
}
