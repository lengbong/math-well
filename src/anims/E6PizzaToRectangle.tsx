/**
 * 초6 원의 넓이 — 피자를 16조각으로 잘라 위아래로 엇갈려 붙이면 직사각형에 가까워진다(도입의 피자).
 * ① 똑같이 16조각. 위쪽 반원 조각의 테두리는 초록, 아래쪽 반원은 파랑.
 * ② 위쪽 조각들과 아래쪽 조각들을 각각 한 줄로 펼친다.
 * ③ 위아래로 엇갈려 맞붙이면 직사각형에 가까운 모양.
 * ④ 가로 = 파란 테두리를 모은 원주의 반 = 반지름 × 원주율, 세로 = 반지름.
 * ⑤ 원의 넓이 = (반지름 × 원주율) × 반지름 — 가로 × 세로.
 * 색은 레슨 위젯(CircleSectorRearranger)과 같다: 위 조각 = 초록, 아래 조각 = 파랑, 반지름 = 주황. 초6이라 원주율 기호는 쓰지 않는다.
 * 조각의 꼴은 실제 부채꼴 그대로 옮긴다(꼭짓점 사이 = 현의 길이) — 그래서 붙인 모양의 가로는 원주의 반보다 아주 조금 짧다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Brace, C, Fade, Label, Line, MathLabel, Panel, ease, lerp, seg } from "@/anims/kit";

/** 장면 시각(초) */
const T = { cut: 0, open: 3.2, join: 7.4, sides: 11.0, area: 14.6, end: 18.8 };

export const meta: AnimMeta = {
  title: "원을 잘라 엇갈려 붙이면 가로가 반지름 × 원주율, 세로가 반지름인 직사각형",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.cut, caption: "피자를 똑같이 16조각으로 잘랐어요. 위쪽 반원은 초록, 아래쪽 반원은 파랑 테두리예요." },
    { at: T.open, caption: "위쪽 조각들과 아래쪽 조각들을 각각 한 줄로 펼쳐 놓았어요." },
    { at: T.join, caption: "위아래로 엇갈려 맞붙이면 직사각형에 가까운 모양이 돼요." },
    { at: T.sides, caption: "가로는 파란 테두리를 모은 원주의 반, 곧 반지름 × 원주율이고 세로는 반지름이에요." },
    { at: T.area, caption: "직사각형의 넓이는 가로 × 세로이니, 원의 넓이는 반지름 × 원주율 × 반지름이에요." },
  ],
  still: T.end,
};

/* ───── 크기 ───── */

const N = 16; // 조각 수
const HALF = N / 2;
const AL = (2 * Math.PI) / N; // 조각 하나의 각
const R = 64; // 반지름
const O: [number, number] = [90, 142]; // 피자의 중심
const S = R * Math.sin(AL / 2); // 현의 반
const CO = R * Math.cos(AL / 2);
const X0 = 262; // 위 조각 0의 꼭짓점
const Y1 = 176; // 위 조각들의 꼭짓점 줄(붙인 모양의 아래 변)
const GAP = 36; // 펼쳤을 때 위아래 줄이 떨어진 거리
const LEFT = X0 - S / 2; // 붙인 모양의 왼쪽 변(가운데 높이)
const RIGHT = X0 + 15.5 * S; // 오른쪽 변
const TOP = Y1 - R;

/** 조각 k(0~15)의 처음 자세와 붙인 자세. 위 조각은 화면 각 -π~0, 아래 조각은 π~0 쪽으로 왼쪽부터 */
function pose(k: number) {
  const upper = k < HALF;
  const j = upper ? k : k - HALF;
  const from = upper ? -Math.PI + (j + 0.5) * AL : Math.PI - (j + 0.5) * AL; // 원 안에서 조각의 축 방향
  const to = upper ? -Math.PI / 2 : Math.PI / 2; // 붙인 모양에서: 위 조각은 위로, 아래 조각은 아래로
  const apex: [number, number] = upper ? [X0 + 2 * S * j, Y1] : [X0 + S + 2 * S * j, Y1 - CO];
  return { upper, from, to, apex };
}

/** 꼭짓점 a, 축 방향 phi인 조각의 몸통과 테두리 */
function slicePaths(a: [number, number], phi: number) {
  const h = AL / 2;
  const p1: [number, number] = [a[0] + R * Math.cos(phi - h), a[1] + R * Math.sin(phi - h)];
  const p2: [number, number] = [a[0] + R * Math.cos(phi + h), a[1] + R * Math.sin(phi + h)];
  const f = (v: number) => v.toFixed(2);
  const arc = `M${f(p1[0])} ${f(p1[1])}A${R} ${R} 0 0 1 ${f(p2[0])} ${f(p2[1])}`;
  return { body: `M${f(a[0])} ${f(a[1])}L${f(p1[0])} ${f(p1[1])}A${R} ${R} 0 0 1 ${f(p2[0])} ${f(p2[1])}Z`, arc };
}

export default function E6PizzaToRectangle({ t }: AnimProps) {
  const bump = 5 * (seg(t, 0.4, 1.0, ease.out) - seg(t, 1.2, 1.8, ease.inOut)); // 잘린 자리가 보이게 살짝 벌렸다 닫기
  const join = seg(t, T.join + 0.2, T.join + 1.6, ease.inOut);
  const ghost = seg(t, T.open + 2.6, T.open + 3.2);
  const sides = seg(t, T.sides + 0.2, T.sides + 0.8);
  const radius = seg(t, T.sides + 1.0, T.sides + 1.6);

  return (
    <g>
      {/* 조각이 떠난 자리: 처음 원 */}
      <Fade show={ghost}>
        <circle cx={O[0]} cy={O[1]} r={R} strokeDasharray="5 4" style={{ fill: "none", stroke: C.inkFaint, strokeWidth: 1.5 }} />
      </Fade>
      <Fade show={radius}>
        <Line from={O} to={[O[0] + R, O[1]]} color={C.number} width={3} />
        <Label x={O[0] + R / 2 - 4} y={O[1] + 15} size={18} color={C.number}>
          반지름
        </Label>
      </Fade>
      <Fade show={seg(t, 1.0, 1.5) * (1 - seg(t, T.open, T.open + 0.3))}>
        <Label x={O[0]} y={O[1] + R + 22} size={18} color={C.inkSoft}>
          16조각
        </Label>
      </Fade>

      {/* 조각들 */}
      {Array.from({ length: N }, (_, k) => {
        const { upper, from, to, apex } = pose(k);
        const p = seg(t, T.open + 0.2 + 0.06 * k, T.open + 2.0 + 0.06 * k, ease.inOut);
        const off = (upper ? -GAP : GAP) * (1 - join);
        const target: [number, number] = [apex[0], apex[1] + off];
        const start: [number, number] = [O[0] + bump * Math.cos(from), O[1] + bump * Math.sin(from)];
        const a: [number, number] = [lerp(start[0], target[0], p), lerp(start[1], target[1], p)];
        const phi = lerp(from, to, p);
        const { body, arc } = slicePaths(a, phi);
        return (
          <g key={k}>
            <path d={body} strokeLinejoin="round" style={{ fill: upper ? C.geometrySoft : C.functionSoft, stroke: C.inkSoft, strokeWidth: 1 }} />
            <path d={arc} fill="none" strokeLinecap="round" style={{ stroke: upper ? C.geometry : C.function, strokeWidth: 2.5 }} />
          </g>
        );
      })}

      {/* ③ 직사각형에 가까운 모양 */}
      <Fade show={seg(t, T.join + 1.8, T.join + 2.3)}>
        <rect x={LEFT} y={TOP} width={RIGHT - LEFT} height={R} strokeDasharray="5 4" style={{ fill: "none", stroke: C.ink, strokeWidth: 1.5 }} />
      </Fade>

      {/* ④ 가로 · 세로 */}
      <Brace from={[LEFT, Y1 + 12]} to={[RIGHT, Y1 + 12]} depth={10} color={C.function} label="원주의 반 = 반지름 × 원주율" labelSize={18} opacity={sides} />
      <Fade show={radius}>
        <Line from={[LEFT - 12, TOP]} to={[LEFT - 12, Y1]} color={C.number} width={3} />
        <Label x={LEFT - 18} y={Y1 - R / 2} size={18} color={C.number} anchor="end">
          반지름
        </Label>
      </Fade>

      {/* ⑤ 원의 넓이 */}
      <Fade show={seg(t, T.area + 0.2, T.area + 0.8)}>
        <Panel x={30} y={234} w={420} h={44} r={10} />
        <MathLabel
          tex={`(\\text{원의 넓이}) = \\textcolor{function}{(\\text{반지름}) \\times (\\text{원주율})} \\times \\textcolor{number}{(\\text{반지름})}`}
          x={240}
          y={256}
          size={19}
        />
      </Fade>
    </g>
  );
}
