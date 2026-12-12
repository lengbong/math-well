/**
 * 중1 부채꼴 — 부채꼴의 넓이는 왜 ½ × r × l일까(half-rl, 위젯 다음·"잘게 자를수록…" 글 바로 앞).
 * 위젯(반지름 6, 중심각 120°, 가느다란 조각)과 같은 부채꼴을 조각 8개(15°씩)로 잘라 옮긴다.
 * 1) 반지름 r, 호의 길이 l인 부채꼴을 가느다란 조각 8개로 자른다.
 * 2) 조각을 돌려 세워 바닥에 나란히 놓는다(돌리고 옮기기만 — 모양·넓이 그대로): 높이는 모두 r, 바닥의 파란 호를 이으면 l.
 * 3) 꼭짓점을 왼쪽 한 점으로 모은다: 가로로 미는 것(밀림)이라 조각마다 밑변·높이가 그대로 → 넓이도 그대로.
 * 4) 밑변 l, 높이 r인 직각삼각형에 거의 꼭 맞는다 → S = ½ × r × l. (조각 15°: 밑변 합은 l의 99.7%, 바닥이 굽은 정도는 1 px 아래)
 * 색은 레슨과 같게: 부채꼴(넓이) 주황(number), 호 파랑(function).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Dim, Line, MathLabel, alpha, arcPath, lerp, pathOf, r2, seg, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, line: 3, gather: 8.5, area: 12.5, end: 16 };

export const meta: AnimMeta = {
  title:
    "부채꼴을 가느다란 조각 8개로 잘라 바닥에 나란히 세운 뒤 꼭짓점을 한 점으로 모으면, 밑변이 호의 길이 l, 높이가 반지름 r인 삼각형이 되어 넓이가 ½ × r × l이에요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "반지름이 $r$, 호의 길이가 $l$인 부채꼴을 가느다란 조각 8개로 잘랐어요." },
    { at: T.line, caption: "조각을 하나씩 세워 바닥에 나란히 놓아요. 높이는 모두 $r$, 바닥의 파란 호를 이으면 $l$이에요." },
    { at: T.gather, caption: "꼭짓점을 왼쪽 한 점으로 모아도 조각마다 밑변과 높이가 그대로라 넓이도 그대로예요." },
    { at: T.area, caption: "밑변 $l$, 높이 $r$인 삼각형에 거의 꼭 맞아요. 잘게 자를수록 꼭 맞으니 넓이는 $\\frac{1}{2} \\times r \\times l$이에요." },
  ],
  still: T.end,
};

/* ───── 그림 자리 ───── */

const DEG = Math.PI / 180;
/** 부채꼴: 꼭짓점 O, 반지름 R, 아래로 벌어진 120°(210°~330°) */
const O: Pt = [120, 96];
const R = 100;
const N = 8;
const PHI = 120 / N;
/** 조각 하나의 밑변(현)의 길이 */
const W = 2 * R * Math.sin((PHI / 2) * DEG);
/** 바닥: 왼쪽 끝 X0, 높이 Y */
const X0 = 254;
const Y = 236;
/** 조각의 호를 몇 마디로 그릴지 */
const STEPS = 6;

/** 조각 하나(꼭짓점이 원점, 아래를 향함): 꼭짓점과 호 위의 점들 */
const ARC: Pt[] = Array.from({ length: STEPS + 1 }, (_, j) => {
  const psi = (-PHI / 2 + (PHI * j) / STEPS) * DEG;
  return [R * Math.sin(psi), R * Math.cos(psi)];
});

/** 화면 좌표에서 수학처럼 반시계 +로 돌리기(도) */
function turn(p: Pt, deg: number): Pt {
  const c = Math.cos(deg * DEG);
  const s = Math.sin(deg * DEG);
  return [p[0] * c + p[1] * s, -p[0] * s + p[1] * c];
}

/** 부채꼴 안에서 조각 i의 돌림(도): 아래 방향(270°)에서 조각의 가운데 방향까지 */
const tilt = (i: number) => 210 + PHI * (i + 0.5) - 270;
/** 바닥에 선 조각 i의 꼭짓점 */
const standAt = (i: number): Pt => [X0 + (i + 0.5) * W, Y - R];

/* ───── 움직임 ───── */

const explode = (t: number) => seg(t, 1.0, 1.8);
const moveOf = (t: number, i: number) => seg(t, 3.3 + 0.25 * i, 4.9 + 0.25 * i);
const ghostIn = (t: number) => seg(t, 3.2, 3.6);
const floorIn = (t: number) => seg(t, 3.0, 3.4);
const markIn = (t: number) => seg(t, 7.0, 7.5);
const shear = (t: number) => seg(t, 8.8, 11.0);
const levelIn = (t: number) => seg(t, 8.6, 8.9) * (1 - seg(t, 11.3, 11.7));
const outline = (t: number) => seg(t, 12.8, 13.4);
const formula = (t: number) => seg(t, 13.6, 14.1);

/** 조각 i의 지금 모습: 꼭짓점과 호 위의 점들(화면 좌표) */
function pieceAt(i: number, t: number): { apex: Pt; arc: Pt[] } {
  const m = moveOf(t, i);
  const e = explode(t) * 6;
  const dir = turn([0, 1], tilt(i));
  const from: Pt = [O[0] + dir[0] * e, O[1] + dir[1] * e];
  const to = standAt(i);
  const apex: Pt = [lerp(from[0], to[0], m), lerp(from[1], to[1], m)];
  const rot = lerp(tilt(i), 0, m);
  const k = shear(t) * (X0 - to[0]);
  const place = (p: Pt): Pt => {
    const q = turn(p, rot);
    const x = apex[0] + q[0];
    const y = apex[1] + q[1];
    // 바닥(Y)은 그대로 두고 높이에 비례해 가로로 민다 → 꼭짓점이 X0 위로
    return [x + (k * (Y - y)) / R, y];
  };
  return { apex: place([0, 0]), arc: ARC.map(place) };
}

const op = (x: number) => (x < 0.99 ? r2(x) : undefined);

export default function M1SectorToTriangle({ t }: AnimProps) {
  const pieces = Array.from({ length: N }, (_, i) => pieceAt(i, t));
  const sectorLabels = 1 - seg(t, 3.2, 3.6);
  // 삼각형의 높이·빗변(밑변은 파란 호가 보이게 비워 둔다)
  const tri: Pt[] = [
    [X0, Y],
    [X0, Y - R],
    [X0 + N * W, Y],
  ];

  return (
    <g>
      {/* 처음 부채꼴 자리(옮긴 뒤 점선으로) */}
      <path
        d={arcPath(O, R, 210 * DEG, 330 * DEG, true)}
        fill="none"
        strokeDasharray="6 5"
        style={{ stroke: C.inkFaint, strokeWidth: 1.5 }}
        opacity={op(ghostIn(t))}
      />
      {/* 바닥 */}
      <Line from={[X0 - 10, Y]} to={[X0 + N * W + 10, Y]} color={C.inkFaint} width={1.5} opacity={op(floorIn(t))} />
      {/* 꼭짓점이 미끄러지는 높이 */}
      <Line from={[X0, Y - R]} to={[X0 + N * W, Y - R]} color={C.inkSoft} width={1.5} dashed opacity={op(levelIn(t))} />

      {/* 조각들 */}
      {pieces.map((p, i) => (
        <path
          key={`p${i}`}
          d={pathOf([p.apex, ...p.arc], true)}
          strokeLinejoin="round"
          style={{ fill: alpha(C.number, 0.42), stroke: alpha(C.ink, 0.55), strokeWidth: 1 }}
        />
      ))}
      {pieces.map((p, i) => (
        <path key={`a${i}`} d={pathOf(p.arc)} fill="none" strokeLinecap="round" style={{ stroke: C.function, strokeWidth: 3.5 }} />
      ))}
      <circle cx={r2(pieces[0].apex[0])} cy={r2(pieces[0].apex[1])} r={3} style={{ fill: C.ink }} opacity={op(1 - seg(t, 3.3, 3.6))} />

      {/* 부채꼴의 r, l */}
      <MathLabel tex="r" x={70} y={109} size={22} opacity={op(sectorLabels)} />
      <MathLabel tex="l" x={O[0]} y={O[1] + R + 18} size={22} color={C.function} opacity={op(sectorLabels)} />

      {/* 바닥에 선 조각들의 r, l */}
      <Dim from={[X0 - 14, Y]} to={[X0 - 14, Y - R]} tex="r" size={22} opacity={op(markIn(t))} />
      <MathLabel tex="l" x={X0 + (N * W) / 2} y={Y + 18} size={22} color={C.function} opacity={op(markIn(t))} />

      {/* 삼각형과 넓이 */}
      <path d={pathOf(tri)} fill="none" strokeLinejoin="round" strokeLinecap="round" style={{ stroke: C.ink, strokeWidth: 2.5 }} opacity={op(outline(t))} />
      <MathLabel tex="S = \frac{1}{2} \times r \times l" x={372} y={74} size={24} opacity={op(formula(t))} />
    </g>
  );
}
