/**
 * 초6 기초 다지기 약분과 통분 — 도입 만화의 소품 전용 정지 그림(본문 블록에는 쓰지 않는다).
 * 똑같은 막대 초콜릿 두 개: 위(하린)는 3조각 중 2조각, 아래(도윤)는 4조각 중 3조각을 칠했다. 칠한 부분 = 먹은 만큼.
 * 색은 위젯 FractionRefiner·E6CommonCuts와 같다(위 주황, 아래 파랑). 만화 칸 안에서 아주 작게 보이므로 글자 없이
 * 굵은 조각 선과 색만으로 그리고, 소품 상자 모양(거의 정사각형)에 맞춰 논리 크기를 정했다.
 */
import type { AnimMeta } from "@/content/types";
import { C, r2 } from "@/anims/kit";

export const meta: AnimMeta = {
  title: "똑같은 막대 초콜릿 두 개. 위는 3조각 중 2조각, 아래는 4조각 중 3조각을 먹었어요",
  strand: "number",
  duration: 0,
  chapters: [],
  size: [240, 230],
};

const BX = 14; // 막대 왼쪽 끝
const BW = 212; // 두 막대는 길이가 같다
const BH = 64;

const RX = 6;

/** 칠한 부분: 왼쪽 모서리만 둥글게(오른쪽 끝은 조각 선과 맞닿는다) */
const painted = (y: number, x: number) =>
  `M${r2(x)} ${y}H${BX + RX}A${RX} ${RX} 0 0 0 ${BX} ${y + RX}V${y + BH - RX}A${RX} ${RX} 0 0 0 ${BX + RX} ${y + BH}H${r2(x)}Z`;

const BARS = [
  { y: 36, den: 3, num: 2, fill: C.number, soft: C.numberSoft },
  { y: 130, den: 4, num: 3, fill: C.function, soft: C.functionSoft },
];

export default function E6TwoChocolates() {
  return (
    <g>
      {BARS.map((b) => {
        const piece = BW / b.den;
        return (
          <g key={b.den}>
            <rect x={BX} y={b.y} width={BW} height={BH} rx={RX} style={{ fill: b.soft }} />
            <path d={painted(b.y, BX + piece * b.num)} style={{ fill: b.fill }} />
            {Array.from({ length: b.den - 1 }, (_, i) => {
              const x = r2(BX + piece * (i + 1));
              return <line key={i} x1={x} x2={x} y1={b.y} y2={b.y + BH} style={{ stroke: C.surface, strokeWidth: 6 }} />;
            })}
            <rect x={BX} y={b.y} width={BW} height={BH} rx={RX} style={{ fill: "none", stroke: C.inkSoft, strokeWidth: 3 }} />
          </g>
        );
      })}
    </g>
  );
}
