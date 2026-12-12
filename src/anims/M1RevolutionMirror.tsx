/**
 * 중1 회전체 — 회전축을 품은 평면으로 자른 단면은 왜 선대칭도형일까(axial-section, 확인 문제 다음·정리 바로 앞).
 * 도입·위젯(RevolutionSpinner)의 직각삼각형(밑변 3, 높이 4, 높이 쪽 변이 회전축 위)을 쓴다.
 * 1) 한 바퀴 돌리면 밑변 끝이 원을 그리며 원뿔이 된다.
 * 2) 반 바퀴만 돌리면 삼각형은 축의 반대쪽, 처음과 같은 평면에 뒤집힌 모양으로 온다(처음 자리는 점선으로 남긴다).
 * 3) 그 평면(축을 품은 평면)으로 자르면 단면은 두 삼각형을 붙인 모양 — 두 빗변이 같은 이등변삼각형.
 * 4) 직사각형(원기둥)·사다리꼴(원뿔대)·반원(구)도 처음 도형과 뒤집은 도형을 붙인 모양이 단면이다.
 * 5) 왼쪽 반을 축에 대고 접으면 오른쪽 반에 꼭 겹친다 → 단면은 회전축이 대칭축인 선대칭도형.
 * 입체는 빗금 없이 비스듬히 본 그림(가로 그대로, 깊이는 위로 0.3배): 축을 품은 정면 평면은 찌그러지지 않는다.
 * 색은 위젯과 같다: 평면도형 주황(gold), 단면 청록(brand), 회전축 검은 점선. 원뿔 겉모양은 초록 옅게.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Label, Line, RightAngle, alpha, mix, pathOf, r2, seg, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { spin: 0, half: 4.5, cut: 8, more: 12, fold: 16, end: 20 };

export const meta: AnimMeta = {
  title: "직각삼각형을 반 바퀴 돌리면 축 반대쪽에 뒤집혀 오고, 축을 품은 평면으로 자른 단면은 두 삼각형을 붙인 선대칭도형이에요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.spin, caption: "직각삼각형을 회전축 둘레로 한 바퀴 돌리면 원뿔이 돼요." },
    { at: T.half, caption: "반 바퀴만 돌리면 삼각형은 회전축 반대쪽에 와요. 처음 모양을 뒤집은 모양이에요." },
    { at: T.cut, caption: "축을 품은 평면으로 자르면 두 삼각형을 붙인 단면이 나와요. 두 빗변이 같은 이등변삼각형이에요." },
    { at: T.more, caption: "직사각형, 사다리꼴, 반원을 돌린 입체도 단면은 처음 도형과 뒤집은 도형을 붙인 모양이에요." },
    { at: T.fold, caption: "왼쪽 반을 축에 대고 접으면 꼭 겹쳐요. 단면은 회전축이 대칭축인 선대칭도형이에요." },
  ],
  still: T.end,
};

/* ───── 그림 자리 ───── */

const DEG = Math.PI / 180;
/** 회전축의 x, 바닥(밑면의 중심) y, 한 칸 길이, 깊이를 위로 미는 비율 */
const AX = 150;
const OY = 248;
const S = 40;
const K = 0.3;
/** 직각삼각형: 밑변(축에서 떨어진 거리) 3, 높이 4 */
const R = 3;
const H = 4;

/** 공간의 점(x 오른쪽, y 깊이, z 위) → 화면 */
const P3 = (x: number, y: number, z: number): Pt => [AX + S * x, OY - S * (z + K * y)];
/** 회전각 phi(도)에서 밑변 끝(축에서 R만큼 떨어진 꼭짓점) */
const rim = (phi: number) => P3(R * Math.cos(phi * DEG), R * Math.sin(phi * DEG), 0);
const BASE = P3(0, 0, 0);
const APEX = P3(0, 0, H);
const triAt = (phi: number): Pt[] => [BASE, rim(phi), APEX];

/** 원뿔 옆모습 선이 밑면 둘레에 닿는 각: sin τ = (깊이로 눌린 반지름) / (높이) */
const TAU = Math.asin((S * K * R) / (S * H)) / DEG;
const rimPts = (from: number, to: number) => Array.from({ length: 49 }, (_, i) => rim(from + ((to - from) * i) / 48));
const rimPath = (from: number, to: number) => pathOf(rimPts(from, to));
/** 밑면 둘레의 보이는 앞쪽: 오른쪽 닿는 점에서 앞(아래)을 돌아 왼쪽 닿는 점까지 */
const FRONT = rimPts(TAU, -180 - TAU);

/** 오른쪽: 다른 회전체의 단면(회전축 x, 가운데 높이, 한 칸 길이) */
const AX2 = 346;
const U = 18;
const SEMI: Pt[] = Array.from({ length: 25 }, (_, i) => {
  const a = (-90 + (180 * i) / 24) * DEG;
  return [1.4 * Math.cos(a), 1.4 * Math.sin(a)];
});
const OTHERS: { name: string; y: number; half: Pt[] }[] = [
  { name: "원기둥", y: 64, half: [[0, -1.2], [1.5, -1.2], [1.5, 1.2], [0, 1.2]] },
  { name: "원뿔대", y: 150, half: [[0, -1.2], [1.6, -1.2], [0.8, 1.2], [0, 1.2]] },
  { name: "구", y: 236, half: SEMI },
];
const otherAt = (i: number) => 12.3 + 1.1 * i;

/* ───── 움직임 ───── */

const spin = (t: number) => 360 * seg(t, 0.6, 3.6);
const coneIn = (t: number) => seg(t, 3.3, 3.9);
const coneDim = (t: number) => 1 - 0.65 * seg(t, 12.0, 12.4);
const ghostIn = (t: number) => seg(t, 4.6, 4.9);
const half = (t: number) => 180 * seg(t, 5.0, 7.0);
const planeIn = (t: number) => seg(t, 8.2, 8.7) * (1 - seg(t, 12.0, 12.4));
const toSection = (t: number) => seg(t, 9.0, 9.6);
const ticksIn = (t: number) => seg(t, 9.9, 10.3);
/** 접기: 1 → −1(왼쪽 반이 축 너머로 넘어가 겹침) → 다시 1 */
const foldK = (t: number) => 1 - 2 * (seg(t, 16.3, 17.3) - seg(t, 17.7, 18.7));
const axisNote = (t: number) => seg(t, 18.8, 19.2);

const op = (x: number) => (x < 0.99 ? r2(x) : undefined);

/** 선분 가운데의 짧은 눈금(길이가 같다는 표시) */
function tick(a: Pt, b: Pt, len = 9): [Pt, Pt] {
  const m: Pt = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n: Pt = [-(b[1] - a[1]) / L, (b[0] - a[0]) / L];
  return [
    [m[0] - (n[0] * len) / 2, m[1] - (n[1] * len) / 2],
    [m[0] + (n[0] * len) / 2, m[1] + (n[1] * len) / 2],
  ];
}

export default function M1RevolutionMirror({ t }: AnimProps) {
  const sp = spin(t);
  const hf = half(t);
  // 지금 삼각형의 각: 한 바퀴(0 → 360)를 마친 뒤 반 바퀴(0 → 180)
  const phi = t < 4.2 ? sp : hf;
  const sec = toSection(t);
  const k = foldK(t);
  const cone = coneIn(t) * coneDim(t);
  const triFill = mix(alpha(C.gold, 0.35), alpha(C.brand, 0.4), sec);
  const triStroke = mix(C.gold, C.brand, sec);
  const fold = (p: Pt): Pt => [AX + (p[0] - AX) * k, p[1]];
  const ghost = triAt(0);
  const mirror = triAt(180).map(fold);
  const right = rim(0);
  const left = fold(rim(180));

  return (
    <g>
      {/* 축을 품은 평면 */}
      <rect
        x={AX - 140}
        y={OY - S * H - 26}
        width={280}
        height={S * H + 50}
        rx={4}
        strokeDasharray="7 5"
        opacity={op(planeIn(t))}
        style={{ fill: alpha(C.brand, 0.07), stroke: C.brand, strokeWidth: 1.5 }}
      />

      {/* 원뿔 겉모양 */}
      <g opacity={op(cone)}>
        <path d={pathOf([APEX, ...FRONT], true)} style={{ fill: alpha(C.geometry, 0.08), stroke: "none" }} />
        <path d={pathOf(FRONT)} fill="none" style={{ stroke: C.geometry, strokeWidth: 2 }} />
        <path d={rimPath(TAU, 180 - TAU)} fill="none" strokeDasharray="5 5" style={{ stroke: C.geometry, strokeWidth: 1.5 }} />
        <Line from={APEX} to={rim(TAU)} color={C.geometry} width={2} />
        <Line from={APEX} to={rim(180 - TAU)} color={C.geometry} width={2} />
        <Label x={250} y={128} size={20} color={C.geometry}>
          원뿔
        </Label>
      </g>
      {/* 밑변 끝이 지나간 자리(한 바퀴 도는 동안) */}
      {t < 4.2 && sp > 0.5 && <path d={rimPath(0, sp)} fill="none" style={{ stroke: C.gold, strokeWidth: 2 }} opacity={op(1 - coneIn(t))} />}

      {/* 처음 자리(반 바퀴 돌리는 동안 점선으로 남김) → 단면의 오른쪽 반 */}
      <path
        d={pathOf(ghost, true)}
        strokeLinejoin="round"
        strokeDasharray={sec > 0.5 ? undefined : "6 5"}
        opacity={op(ghostIn(t))}
        style={{ fill: alpha(C.brand, 0.4 * sec), stroke: mix(C.gold, C.brand, sec), strokeWidth: 2.5 }}
      />

      {/* 도는 삼각형 → 단면의 왼쪽 반(접으면 축 너머로) */}
      <path
        d={pathOf(t < 7.1 ? triAt(phi) : mirror, true)}
        strokeLinejoin="round"
        style={{ fill: triFill, stroke: triStroke, strokeWidth: 2.5 }}
      />
      <g opacity={op(1 - seg(t, 0.4, 0.7))}>
        <RightAngle at={BASE} u={right} v={APEX} size={14} color={C.ink} />
      </g>

      {/* 두 빗변이 같다 */}
      <g opacity={op(ticksIn(t))}>
        <Line from={tick(APEX, right)[0]} to={tick(APEX, right)[1]} color={C.brandDeep} width={2.5} />
        <Line from={tick(APEX, left)[0]} to={tick(APEX, left)[1]} color={C.brandDeep} width={2.5} />
      </g>

      {/* 회전축 */}
      <Line from={[AX, OY - S * H - 34]} to={[AX, OY + 36]} color={C.ink} width={1.8} dashed />
      <Label x={AX} y={OY - S * H - 46} size={18} color={C.inkSoft} opacity={op(1 - axisNote(t))}>
        회전축
      </Label>
      <Label x={AX} y={OY - S * H - 46} size={18} color={C.brandDeep} opacity={op(axisNote(t))}>
        회전축 = 대칭축
      </Label>

      {/* 다른 회전체의 단면 */}
      {OTHERS.map((o, i) => {
        const at = otherAt(i);
        const pHalf = seg(t, at, at + 0.3);
        if (!(pHalf > 0.001)) return null;
        const pMirror = seg(t, at + 0.35, at + 0.65);
        const pFill = seg(t, at + 0.7, at + 1.0);
        const toScreen = (p: Pt, sx: number): Pt => [AX2 + U * p[0] * sx, o.y - U * p[1]];
        const rightHalf = o.half.map((p) => toScreen(p, 1));
        const leftHalf = o.half.map((p) => toScreen(p, -k));
        return (
          <g key={o.name} opacity={op(pHalf)}>
            <Line from={[AX2, o.y - 36]} to={[AX2, o.y + 36]} color={C.ink} width={1.5} dashed />
            <path
              d={pathOf(leftHalf, true)}
              strokeLinejoin="round"
              strokeDasharray={pFill > 0.5 ? undefined : "5 4"}
              opacity={op(pMirror)}
              style={{ fill: alpha(C.brand, 0.4 * pFill), stroke: C.brand, strokeWidth: 2 }}
            />
            <path
              d={pathOf(rightHalf, true)}
              strokeLinejoin="round"
              style={{ fill: mix(alpha(C.gold, 0.35), alpha(C.brand, 0.4), pFill), stroke: mix(C.gold, C.brand, pFill), strokeWidth: 2 }}
            />
            <Label x={AX2 + 50} y={o.y} size={20} anchor="start" color={C.inkSoft}>
              {o.name}
            </Label>
          </g>
        );
      })}
    </g>
  );
}
