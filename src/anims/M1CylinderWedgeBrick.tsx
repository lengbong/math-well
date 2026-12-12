/**
 * 중1 기둥의 겉넓이와 부피 — 원기둥의 부피는 왜 πr²h일까(cylinder-volume, 위젯 다음·"동그란 판을 쌓은 거예요" 글 바로 앞).
 * 원기둥(반지름 r = 2, 높이 h = 5)을 케이크처럼 16조각으로 잘라, 앞쪽 반은 둥근 면이 앞으로, 뒤쪽 반은 둥근 면이 뒤로 가게
 * 엇갈려 늘어놓으면 직육면체에 가까워진다(6학년 원의 넓이를 구할 때 원을 잘라 붙인 것과 같다 — 판마다 그 일을 한 셈).
 * 32조각으로 자르면 더 꼭 맞는다. 가로 = 원 둘레의 반 πr(파란 호), 세로 = 반지름 r, 높이 = h
 * → 부피 = πr × r × h = πr²h. 윗면의 넓이 πr × r = πr²은 처음 밑면(원)의 넓이 그대로다.
 * 조각의 둥근 면이 이어지는 길이는 호의 길이(rΔ)로 놓는다 — 이웃한 호의 끝이 정확히 맞닿는다(현과 호의 차이는 0.5 % 아래).
 * 정사영(옆으로 24°, 위에서 45°)으로 그리고, 옆면은 멀리 있는 것부터 칠한 뒤 윗면을 마지막에 칠한다
 * (위에서 내려다보니 윗면은 옆면에 가려지지 않는다).
 * 색은 위젯(PrismCylinderUnroller)과 같다: 밑면 주황(gold), 옆면 초록(geometry), 밑면의 둘레 파랑(function).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Brace, C, Dim, Line, MathLabel, alpha, mix, pathOf, r2, seg, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { cut: 0, arrange: 3.5, finer: 8, dims: 11, volume: 14.5, end: 19 };

export const meta: AnimMeta = {
  title: "원기둥을 잘게 잘라 엇갈려 늘어놓으면 가로 πr, 세로 r, 높이 h인 직육면체에 가까워져서 부피가 πr²h예요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.cut, caption: "반지름 $r$, 높이 $h$인 원기둥을 케이크처럼 똑같이 16조각으로 잘라요." },
    { at: T.arrange, caption: "앞쪽 조각과 뒤쪽 조각을 엇갈려 늘어놓으면 직육면체에 가까운 모양이 돼요." },
    { at: T.finer, caption: "32조각으로 더 잘게 자르면 윗면의 톱니가 촘촘해져서 직육면체에 더 꼭 맞아요." },
    { at: T.dims, caption: "가로는 밑면 둘레의 반 $\\pi r$, 세로는 반지름 $r$, 높이는 $h$예요." },
    { at: T.volume, caption: "윗면은 원의 넓이 $\\pi r^2$ 그대로예요. 부피는 $\\pi r^2 \\times h$, 곧 (밑넓이) × (높이)예요." },
  ],
  still: T.end,
};

/* ───── 그림 자리 ───── */

const DEG = Math.PI / 180;
const R = 2;
const H = 5;
/** 화면: 가운데, 바닥 높이, 한 칸 길이, 옆으로 돌린 각, 내려다보는 각 */
const CX = 240;
const OY = 214;
const S = 27;
const PSI = 24 * DEG;
const RHO = 45 * DEG;

/** 공간의 점(x 오른쪽, y 깊이, z 위) → 화면(정사영) */
function proj(x: number, y: number, z: number): Pt {
  const x1 = x * Math.cos(PSI) + y * Math.sin(PSI);
  const y1 = -x * Math.sin(PSI) + y * Math.cos(PSI);
  return [CX + S * x1, OY - S * (z * Math.cos(RHO) + y1 * Math.sin(RHO))];
}
/** 보는 쪽에서 먼 정도(클수록 멀다) — 옆면은 높이가 같아서 바닥 자리로만 잰다 */
const depthOf = (x: number, y: number) => -x * Math.sin(PSI) + y * Math.cos(PSI);
/** 바깥쪽 법선이 각 a(도)인 세운 면이 보이는지 */
const facing = (a: number) => Math.sin(a * DEG - PSI) < 0;

/* ───── 조각 ───── */

interface Wedge {
  /** 꼭짓점(축이 있던 모서리)의 바닥 자리 */
  ax: number;
  ay: number;
  /** 가운데 방향(도)과 벌어진 각(도) */
  beta: number;
  delta: number;
  /** 둥근 면이 앞으로 가는 조각인지 */
  front: boolean;
}

/** n조각 중 i번째 조각: 원기둥 안(explode만큼 벌어짐) → 직육면체 자리(move) */
function wedge(n: number, i: number, explode: number, move: number): Wedge {
  const delta = 360 / n;
  const b0 = delta * (i + 0.5);
  const front = b0 > 180;
  const step = R * delta * DEG;
  const x0 = (-Math.PI * R) / 2 - step / 4;
  const j = front ? i - n / 2 : n / 2 - 1 - i;
  const tx = front ? x0 + (j + 0.5) * step : x0 + (j + 1) * step;
  const ty = front ? R / 2 : -R / 2;
  const b1 = front ? 270 : 90;
  const e = 0.14 * R * explode;
  const sx = e * Math.cos(b0 * DEG);
  const sy = e * Math.sin(b0 * DEG);
  return { ax: sx + (tx - sx) * move, ay: sy + (ty - sy) * move, beta: b0 + (b1 - b0) * move, delta, front };
}

const arcOf = (w: Wedge, m: number): [number, number][] =>
  Array.from({ length: m + 1 }, (_, k) => {
    const a = (w.beta - w.delta / 2 + (w.delta * k) / m) * DEG;
    return [w.ax + R * Math.cos(a), w.ay + R * Math.sin(a)];
  });

/** 칠할 세운 면 하나 */
interface Side {
  d: string;
  depth: number;
  fill: string;
  stroke?: string;
  width?: number;
}

const CUT_FILL = mix(C.paper, C.geometry, 0.16);
const TOP_FILL = mix(C.paper, C.gold, 0.42);
/** 둥근 옆면: 왼쪽 앞에서 빛이 오는 듯 진하기를 바꾼다 */
const curveFill = (a: number) => mix(C.paper, C.geometry, 0.3 + 0.32 * (0.5 + 0.5 * Math.cos(a * DEG - PSI - 235 * DEG)));

/** 조각들의 세운 면(먼 것부터)과 윗면 */
function solid(ws: Wedge[], cut: number, m: number) {
  const sides: Side[] = [];
  for (const w of ws) {
    const arc = arcOf(w, m);
    // 둥근 면: 보이는 마디만
    for (let k = 0; k < m; k++) {
      const a = w.beta - w.delta / 2 + (w.delta * (k + 0.5)) / m;
      if (!facing(a)) continue;
      const [p, q] = [arc[k], arc[k + 1]];
      const fill = curveFill(a);
      sides.push({
        d: pathOf([proj(p[0], p[1], 0), proj(q[0], q[1], 0), proj(q[0], q[1], H), proj(p[0], p[1], H)], true),
        depth: depthOf((p[0] + q[0]) / 2, (p[1] + q[1]) / 2),
        fill,
        stroke: fill,
      });
    }
    // 조각 사이 이음매(둥근 면의 양 끝) — 잘린 뒤에만
    if (cut > 0.001) {
      for (const k of [0, m]) {
        const a = w.beta - w.delta / 2 + (w.delta * (k === 0 ? 0.5 : m - 0.5)) / m;
        if (!facing(a)) continue;
        const p = arc[k];
        sides.push({
          d: pathOf([proj(p[0], p[1], 0), proj(p[0], p[1], H)]),
          depth: depthOf(p[0], p[1]) - 0.01,
          fill: "none",
          stroke: alpha(C.geometry, 0.7 * cut),
          width: 1.2,
        });
      }
    }
    // 자른 면 두 개(조각이 벌어졌을 때만)
    if (cut > 0.001) {
      const ends: [Pt, number][] = [
        [arc[0], w.beta - w.delta / 2 - 90],
        [arc[m], w.beta + w.delta / 2 + 90],
      ];
      for (const [e, na] of ends) {
        if (!facing(na)) continue;
        sides.push({
          d: pathOf([proj(w.ax, w.ay, 0), proj(e[0], e[1], 0), proj(e[0], e[1], H), proj(w.ax, w.ay, H)], true),
          depth: depthOf((w.ax + e[0]) / 2, (w.ay + e[1]) / 2),
          fill: alpha(CUT_FILL, cut),
          stroke: alpha(C.geometry, 0.55 * cut),
        });
      }
    }
  }
  sides.sort((a, b) => b.depth - a.depth);
  return sides;
}

function Solid({ n, explode, move, cut, opacity }: { n: number; explode: number; move: number; cut: number; opacity: number }) {
  if (!(opacity > 0.001)) return null;
  const m = n > 20 ? 3 : 5;
  const ws = Array.from({ length: n }, (_, i) => wedge(n, i, explode, move));
  const sides = solid(ws, cut, m);
  return (
    <g opacity={opacity < 0.99 ? r2(opacity) : undefined}>
      {sides.map((s, i) => (
        <path key={`s${i}`} d={s.d} strokeLinejoin="round" style={{ fill: s.fill, stroke: s.stroke ?? "none", strokeWidth: s.width ?? 0.8 }} />
      ))}
      {/* 바닥의 둥근 테두리(보이는 앞쪽) */}
      {ws.map((w, i) => {
        const arc = arcOf(w, m).filter((_, k, all) => k === all.length - 1 || facing(w.beta - w.delta / 2 + (w.delta * (k + 0.5)) / m));
        return <path key={`b${i}`} d={pathOf(arc.map((p) => proj(p[0], p[1], 0)))} fill="none" style={{ stroke: alpha(C.geometry, 0.8), strokeWidth: 1.2 }} />;
      })}
      {/* 윗면 */}
      {ws.map((w, i) => {
        const arc = arcOf(w, m);
        return (
          <path key={`t${i}`} d={pathOf([proj(w.ax, w.ay, H), ...arc.map((p) => proj(p[0], p[1], H))], true)} style={{ fill: TOP_FILL, stroke: TOP_FILL, strokeWidth: 0.6 }} />
        );
      })}
      {ws.map((w, i) => {
        const arc = arcOf(w, m);
        const a = proj(w.ax, w.ay, H);
        return (
          <g key={`e${i}`}>
            <path d={pathOf(arc.map((p) => proj(p[0], p[1], H)))} fill="none" style={{ stroke: C.gold, strokeWidth: 1.6 }} />
            {cut > 0.001 && (
              <path
                d={pathOf([proj(arc[0][0], arc[0][1], H), a, proj(arc[m][0], arc[m][1], H)])}
                fill="none"
                strokeLinejoin="round"
                opacity={cut < 0.99 ? r2(cut) : undefined}
                style={{ stroke: C.gold, strokeWidth: 1.2 }}
              />
            )}
          </g>
        );
      })}
    </g>
  );
}

/* ───── 움직임 ───── */

const cutIn = (t: number) => seg(t, 0.6, 1.4);
const explodeOf = (t: number) => seg(t, 1.6, 2.8) * (1 - seg(t, 3.9, 7.3));
const moveOf = (t: number) => seg(t, 3.9, 7.3);
const cylDims = (t: number) => 1 - seg(t, 3.5, 3.8);
const finer = (t: number) => seg(t, 8.3, 9.3);
const blueIn = (t: number) => seg(t, 11.2, 11.6);
const braceIn = (t: number) => seg(t, 11.6, 12.0);
const rIn = (t: number) => seg(t, 12.2, 12.6);
const hIn = (t: number) => seg(t, 12.8, 13.2);
const topIn = (t: number) => seg(t, 14.8, 15.2);
const formulaIn = (t: number) => seg(t, 15.5, 16.0);
const wordsIn = (t: number) => seg(t, 16.4, 16.9);

const op = (x: number) => (x < 0.99 ? r2(x) : undefined);

/* 32조각으로 늘어놓은 모양의 치수 자리 */
const N2 = 32;
const STEP2 = R * (360 / N2) * DEG;
const X0 = (-Math.PI * R) / 2 - STEP2 / 4;
const FRONT_L = proj(X0, -R / 2, 0);
const FRONT_R = proj(X0 + Math.PI * R, -R / 2, 0);
const LAST = wedge(N2, 0, 0, 1);
const LAST_RIM = arcOf(LAST, 3)[0];

export default function M1CylinderWedgeBrick({ t }: AnimProps) {
  const f = finer(t);
  const front2 = Array.from({ length: N2 / 2 }, (_, j) => wedge(N2, N2 / 2 + j, 0, 1));

  return (
    <g>
      <Solid n={16} explode={explodeOf(t)} move={moveOf(t)} cut={cutIn(t)} opacity={1 - f} />
      <Solid n={N2} explode={0} move={1} cut={1} opacity={f} />

      {/* 원기둥의 r, h */}
      <g opacity={op(cylDims(t))}>
        <Line from={proj(0, 0, H)} to={proj(R * Math.cos(PSI), R * Math.sin(PSI), H)} color={C.ink} width={2} />
        <MathLabel tex="r" x={CX + (S * R) / 2} y={proj(0, 0, H)[1] - 14} size={22} />
        <Dim from={proj(R * Math.cos(PSI), R * Math.sin(PSI), 0)} to={proj(R * Math.cos(PSI), R * Math.sin(PSI), H)} offset={16} tex="h" size={22} />
      </g>

      {/* 가로 = 밑면 둘레의 반(파란 호) */}
      <g opacity={op(blueIn(t))}>
        {front2.map((w, i) => (
          <path key={`f${i}`} d={pathOf(arcOf(w, 3).map((p) => proj(p[0], p[1], 0)))} fill="none" strokeLinecap="round" style={{ stroke: C.function, strokeWidth: 3 }} />
        ))}
      </g>
      <Brace from={FRONT_L} to={FRONT_R} tex="\pi r" labelColor={C.function} labelSize={22} opacity={op(braceIn(t))} />
      {/* 세로 = 반지름: 오른쪽 끝 조각의 자른 모서리(원기둥에서 그은 r과 같은 선) */}
      <g opacity={op(rIn(t))}>
        <Line from={proj(LAST.ax, LAST.ay, H)} to={proj(LAST_RIM[0], LAST_RIM[1], H)} color={C.ink} width={2.5} />
        <MathLabel tex="r" x={proj(LAST_RIM[0], LAST_RIM[1], H)[0] + 12} y={proj(LAST_RIM[0], LAST_RIM[1], H)[1] - 10} size={22} />
      </g>
      <Dim from={FRONT_L} to={proj(X0, -R / 2, H)} offset={-16} tex="h" size={22} opacity={op(hIn(t))} />

      {/* 부피 */}
      <MathLabel tex="\pi r^2" x={proj(0, 0, H)[0]} y={proj(0, 0, H)[1]} size={22} color={C.ink} halo opacity={op(topIn(t))} />
      <MathLabel tex="V = \pi r \times r \times h = \pi r^2 h" x={CX} y={30} size={24} opacity={op(formulaIn(t))} />
      <MathLabel tex="= (\text{밑넓이}) \times (\text{높이})" x={CX + 40} y={64} size={20} color={C.inkSoft} opacity={op(wordsIn(t))} />
    </g>
  );
}
