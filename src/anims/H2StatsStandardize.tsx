/**
 * 고2 정규분포 — 표준화: σ 몇 칸인지로 읽기(standardize).
 * 키 X ~ N(170, 5²)의 곡선과 170~180 cm의 넓이(분홍). 눈금 아래에 줄을 더해 다시 읽는다:
 * ① x − 170(주황: 평균이 0으로) ② (x − 170) ÷ 5(보라: σ 몇 칸 = z).
 * 보라 눈금으로 읽으면 평균 0, 표준편차 1인 곡선 N(0, 1)이고, 곡선도 칠한 넓이도 그대로라
 * P(170 ≤ X ≤ 180) = P(0 ≤ Z ≤ 2). 넓이의 값(0.4772)은 뒤의 확인 문제라 쓰지 않는다.
 * 색은 위젯 H2StatsNormalArea와 같다: 곡선 파랑, 넓이 분홍, 평균 주황 점선, z 눈금 보라.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Fade, Label, MathLabel, ease, mix, pulse, seg, stagger } from "@/anims/kit";

/** 장면 시각(초) */
const T = { curve: 0, shift: 4, scale: 8, read: 12, same: 16, end: 20 };

export const meta: AnimMeta = {
  title: "키 170~180 cm의 넓이는 눈금을 평균을 빼고 σ로 나눠 읽으면 표준정규분포의 0~2 넓이와 같아요",
  strand: "data",
  duration: T.end,
  chapters: [
    { at: T.curve, caption: "키 $X$는 평균 170 cm, 표준편차 5 cm인 정규분포를 따라요. 170 cm부터 180 cm까지 칠했어요." },
    { at: T.shift, caption: "먼저 눈금마다 평균 170을 빼요. 평균 자리가 0이 되고, 180 cm는 10이 돼요." },
    { at: T.scale, caption: "다음에 $\\sigma = 5$로 나눠요. 180 cm는 평균에서 $\\sigma$ 두 칸, 곧 2예요." },
    { at: T.read, caption: "보라 눈금으로 읽으면 평균 0, 표준편차 1인 정규분포예요. 곡선도 칠한 넓이도 그대로예요." },
    { at: T.same, caption: "그래서 $\\mathrm{P}(170 \\le X \\le 180)$은 $\\mathrm{P}(0 \\le Z \\le 2)$와 같아요. 표준정규분포표 하나로 넓이를 읽어요." },
  ],
  still: T.end,
};

/* ───── 크기 ───── */

const M = 170;
const S = 5;
/** 1 cm의 가로 길이 */
const U = 11;
const CX = 285;
const px = (x: number) => CX + (x - M) * U;
const BASE = 176;
const PEAK = 124;
const py = (x: number) => BASE - PEAK * Math.exp(-((x - M) ** 2) / (2 * S * S));

const X_LO = M - 3.3 * S;
const X_HI = M + 3.3 * S;
const CURVE = (() => {
  const pts: string[] = [];
  for (let i = 0; i <= 132; i++) {
    const x = X_LO + ((X_HI - X_LO) * i) / 132;
    pts.push(`${i ? "L" : "M"}${px(x).toFixed(1)} ${py(x).toFixed(1)}`);
  }
  return pts.join("");
})();
const AREA = (() => {
  const pts: string[] = [`M${px(M).toFixed(1)} ${BASE}`];
  for (let i = 0; i <= 40; i++) {
    const x = M + (2 * S * i) / 40;
    pts.push(`L${px(x).toFixed(1)} ${py(x).toFixed(1)}`);
  }
  pts.push(`L${px(M + 2 * S).toFixed(1)} ${BASE}Z`);
  return pts.join("");
})();

/** 눈금: 평균에서 σ 칸 수 k = −3 … 3 */
const KS = [-3, -2, -1, 0, 1, 2, 3];
const ROW = { x: BASE + 20, shift: BASE + 48, z: BASE + 86 };
const HEAD_X = 46;
const minus = (v: number) => (v < 0 ? `−${-v}` : `${v}`);

const AREA_FILL = mix(C.paper, C.data, 0.3);

export default function H2StatsStandardize({ t }: AnimProps) {
  const shiftRow = KS.map((k) => stagger(t, 4.3, 0.18, 0.45, Math.abs(k)));
  const shiftHead = seg(t, 4.2, 4.6);
  const zRow = KS.map((k) => stagger(t, 8.3, 0.22, 0.45, Math.abs(k)));
  const zHead = seg(t, 8.2, 8.6);
  const dimShift = seg(t, 12.2, 12.7);
  const nameSwap = seg(t, 12.4, 13.0);
  const same = seg(t, 16.2, 16.8, ease.out);
  const areaGlow = pulse(t, 12.8, 1.4);

  return (
    <g>
      {/* 넓이와 곡선 */}
      <path d={AREA} style={{ fill: mix(AREA_FILL, C.data, 0.25 * areaGlow), stroke: C.data, strokeWidth: 1.5 + 2 * areaGlow }} />
      <line x1={px(M)} x2={px(M)} y1={BASE} y2={BASE - PEAK - 6} strokeDasharray="5 4" style={{ stroke: C.gold, strokeWidth: 2 }} />
      <path d={CURVE} style={{ fill: "none", stroke: C.function, strokeWidth: 3, strokeLinejoin: "round" }} />
      <line x1={92} x2={472} y1={BASE} y2={BASE} strokeLinecap="round" style={{ stroke: C.inkSoft, strokeWidth: 2 }} />
      {KS.map((k) => (
        <line key={k} x1={px(M + k * S)} x2={px(M + k * S)} y1={BASE} y2={BASE + 6} style={{ stroke: C.inkSoft, strokeWidth: 2 }} />
      ))}

      {/* 곡선의 이름 */}
      <Fade show={1 - nameSwap}>
        <MathLabel tex="\text{N}(170, 5^2)" x={420} y={62} size={22} color={C.function} />
      </Fade>
      <Fade show={nameSwap}>
        <MathLabel tex="\text{N}(0, 1)" x={420} y={62} size={22} color={C.algebra} />
      </Fade>

      {/* 첫 줄: 키(cm) */}
      <Label x={HEAD_X} y={ROW.x} size={18} color={C.inkSoft}>
        키(cm)
      </Label>
      {KS.map((k) => (
        <Label key={k} x={px(M + k * S)} y={ROW.x} size={18} color={C.inkSoft} weight={k === 0 || k === 2 ? "bold" : "medium"}>
          {M + k * S}
        </Label>
      ))}

      {/* 둘째 줄: 평균을 뺀 값 */}
      <g opacity={1 - 0.6 * dimShift}>
        <Fade show={shiftHead}>
          <MathLabel tex="x - 170" x={HEAD_X} y={ROW.shift} size={18} color={C.gold} />
        </Fade>
        {KS.map((k, i) => (
          <Fade key={k} show={shiftRow[i]}>
            <Label x={px(M + k * S)} y={ROW.shift} size={18} color={C.gold} weight={k === 0 || k === 2 ? "bold" : "medium"}>
              {minus(k * S)}
            </Label>
          </Fade>
        ))}
      </g>

      {/* 셋째 줄: σ 몇 칸 = z */}
      <Fade show={zHead}>
        <MathLabel tex="\frac{x - 170}{5}" x={HEAD_X} y={ROW.z} size={18} color={C.algebra} />
      </Fade>
      {KS.map((k, i) => (
        <Fade key={k} show={zRow[i]}>
          <Label x={px(M + k * S)} y={ROW.z} size={20} color={C.algebra} weight="bold">
            {minus(k)}
          </Label>
        </Fade>
      ))}

      {/* 같은 넓이 */}
      <Fade show={same}>
        <MathLabel tex="\text{P}(170 \le X \le 180) = \text{P}(0 \le Z \le 2)" x={240} y={22} size={20} />
      </Fade>
    </g>
  );
}
