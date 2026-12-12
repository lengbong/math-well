/**
 * 고2 수학적 귀납법 — 도미노와 자라는 정사각형.
 * 도미노 k가 명제 P(k): 1 + 3 + … + (2k − 1) = k². 도미노 k가 쓰러지면 k × k 정사각형이 완성된다.
 * (i) 첫 도미노를 민다: P(1)은 1 = 1²(파란 한 칸).
 * (ii) 간격이 모두 가깝다: k × k에 ㄱ자 2k + 1칸(초록)을 붙이면 (k + 1) × (k + 1) — k² + (2k + 1) = (k + 1)².
 * 두 가지가 있으니 P(2), P(3), …가 차례로 쓰러지고 정사각형도 한 겹씩 자란다.
 * 진짜 도미노·정사각형은 P(4)·4 × 4에서 멈추고 뒤는 흐린 도미노로만 쓰러진다 —
 * 바로 뒤 확인 문제가 4 × 4 → 5 × 5의 ㄱ자 블록 수(9)를 묻는다.
 * 색: P(1) 확인 = 파랑(function), 'P(k)이면 P(k+1)' = 초록(geometry) — 위젯 H2SeqDominoRow와 같다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Arrow, C, Fade, MathLabel, Panel, mix, pulse, r2, seg, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { start: 0, first: 3.5, step: 7.5, chain: 11.5, result: 16.5, end: 20 };

export const meta: AnimMeta = {
  title: "첫 도미노를 밀고 이웃 간격이 모두 가까우면 P(1), P(2), …가 차례로 쓰러지며 정사각형이 ㄱ자로 한 겹씩 자라는 수학적 귀납법",
  strand: "algebra",
  duration: T.end,
  chapters: [
    { at: T.start, caption: "도미노 $P(n)$은 '홀수를 $n$개 더하면 $n^2$'이라는 명제예요. 모두 참임을 보여요." },
    { at: T.first, caption: "(i) 첫 도미노를 밀어요. $P(1)$은 $1 = 1^2$이라 참이에요." },
    { at: T.step, caption: "(ii) $k \\times k$ 정사각형에 ㄱ자 $2k + 1$칸을 붙이면 한 변이 $k + 1$이에요. $P(k)$면 $P(k+1)$이에요." },
    { at: T.chain, caption: "간격이 모두 가까우니 도미노가 차례로 쓰러지고, 정사각형도 한 겹씩 커져요." },
    { at: T.result, caption: "(i)과 (ii)만 확인하면 하나하나 밀지 않아도 모든 자연수 $n$에서 $P(n)$이 참이에요." },
  ],
  still: T.end,
};

/* ───── 도미노 ───── */

const B = 124; // 바닥
const DW = 13;
const DH = 60;
const GAP = 51;
const DX0 = 34;
const COUNT = 4; // 진짜 도미노 P(1)~P(4)
const GHOSTS = 4; // 뒤의 흐린 도미노(앞의 셋은 쓰러진다)
const dx = (i: number) => DX0 + i * GAP; // i = 0부터
const LEAN = Math.asin((GAP - DW) / DH); // 다음 도미노에 기대는 각

/** 도미노 i가 쓰러지기 시작하는 시각(4~6은 흐린 도미노) */
const FALL = [4.4, 8.6, 11.8, 12.6, 13.4, 14.2, 16.9];
const FALL_DUR = 0.5;

/** 오른쪽 아래 모서리를 축으로 θ만큼(화면에서 시계 방향) 넘어진 도미노의 네 꼭짓점 */
function dominoPts(i: number, th: number): Pt[] {
  const px = dx(i) + DW;
  const c = Math.cos(th);
  const s = Math.sin(th);
  const rot = ([ox, oy]: Pt): Pt => [px + ox * c - oy * s, B + ox * s + oy * c];
  return [rot([-DW, 0]), rot([0, 0]), rot([0, -DH]), rot([-DW, -DH])];
}

const poly = (ps: Pt[]) => ps.map(([x, y]) => `${r2(x)},${r2(y)}`).join(" ");

/* ───── 정사각형 ───── */

const SQ = 28;
const SX = 40;
const SY = 290; // 아래 왼쪽 꼭짓점
const BLUE_FILL = mix(C.function, C.paper, 0.68);
const GREEN_A = mix(C.geometry, C.paper, 0.72);
const GREEN_B = mix(C.geometry, C.paper, 0.5);

/** 겹 k(0부터): max(행, 열) = k인 칸들. 겹 0은 1칸, 겹 k는 2k + 1칸 */
function layerCells(k: number): [number, number][] {
  const out: [number, number][] = [];
  for (let c = 0; c <= k; c++) out.push([k, c]);
  for (let r = k - 1; r >= 0; r--) out.push([r, k]);
  return out;
}

/** 정사각형 한 변 k일 때의 식 */
const INSTANCE = ["1 = 1^2", "1^2 + 3 = 2^2", "2^2 + 5 = 3^2", "3^2 + 7 = 4^2"];

export default function H2InductionDominoSquare({ t }: AnimProps) {
  const fall = (i: number) => seg(t, FALL[i], FALL[i] + FALL_DUR, (x) => x * x);
  const landed = (i: number) => seg(t, FALL[i] + FALL_DUR, FALL[i] + FALL_DUR + 0.35);
  const push = seg(t, 3.8, 4.3) * (1 - seg(t, 5.2, 5.6));
  const gaps = seg(t, 7.7, 8.2);
  const general = seg(t, 10.0, 10.5);
  const finalLine = seg(t, 16.7, 17.2);
  const intro = 1 - seg(t, 3.6, 4.0);
  const lineY = 224 + 28 * general;

  /* 지금 보이는 식: 마지막으로 내려앉은 도미노의 것 */
  let shown = -1;
  for (let i = 0; i < COUNT; i++) if (t >= FALL[i] + FALL_DUR) shown = i;

  return (
    <g>
      <MathLabel tex="P(n):\ 1 + 3 + \cdots + (2n - 1) = n^2" x={240} y={30} size={22} />

      {/* 처음: 명제 몇 개 */}
      <Fade show={intro}>
        <MathLabel tex="P(1):\ 1 = 1^2" x={40} y={180} size={20} anchor="start" color={C.inkSoft} />
        <MathLabel tex="P(2):\ 1 + 3 = 2^2" x={40} y={216} size={20} anchor="start" color={C.inkSoft} />
        <MathLabel tex="P(3):\ 1 + 3 + 5 = 3^2" x={40} y={252} size={20} anchor="start" color={C.inkSoft} />
        <MathLabel tex="\cdots" x={260} y={252} size={20} color={C.inkSoft} />
      </Fade>

      {/* 간격: 모두 가깝다(초록) */}
      <Fade show={gaps}>
        {Array.from({ length: COUNT + GHOSTS - 1 }, (_, i) => (
          <line key={i} x1={dx(i) + DW + 3} x2={dx(i + 1) - 3} y1={B + 6} y2={B + 6} strokeLinecap="round" opacity={i >= COUNT - 1 ? 0.45 : 1} style={{ stroke: C.geometry, strokeWidth: 3 + 2 * pulse(t, 8.0, 0.9) }} />
        ))}
      </Fade>

      {/* 바닥 */}
      <line x1={DX0 - 14} x2={dx(COUNT + GHOSTS - 1) + DW + 16} y1={B} y2={B} style={{ stroke: C.line, strokeWidth: 2 }} />

      {/* 도미노 */}
      {Array.from({ length: COUNT + GHOSTS }, (_, i) => {
        const ghost = i >= COUNT;
        const p = i < FALL.length ? fall(i) : 0;
        const down = i < FALL.length ? landed(i) : 0;
        const fill = ghost ? C.paper : i === 0 ? mix(C.surface, BLUE_FILL, down) : mix(C.surface, GREEN_A, down);
        const stroke = ghost ? C.inkFaint : i === 0 ? mix(C.inkSoft, C.function, down) : mix(C.inkSoft, C.geometry, down);
        return (
          <polygon
            key={i}
            points={poly(dominoPts(i, LEAN * p))}
            strokeDasharray={ghost ? "4 3" : undefined}
            strokeLinejoin="round"
            style={{ fill, stroke, strokeWidth: 2 }}
          />
        );
      })}
      <MathLabel tex="\cdots" x={dx(COUNT + GHOSTS) + 18} y={B - 18} size={22} color={C.inkFaint} />

      {/* 도미노 이름 */}
      {Array.from({ length: COUNT }, (_, i) => {
        const down = landed(i);
        const color = mix(C.inkSoft, i === 0 ? C.function : C.geometry, down);
        return <MathLabel key={i} tex={`P(${i + 1})`} x={dx(i) + DW / 2} y={B + 20} size={18} color={color} />;
      })}

      {/* 첫 도미노 밀기 */}
      <Fade show={push}>
        <Arrow from={[6, B - DH + 8]} to={[dx(0) - 4, B - DH + 8]} color={C.function} width={3} />
      </Fade>

      {/* 정사각형: 도미노 k가 쓰러지면 k × k */}
      {Array.from({ length: COUNT }, (_, k) => {
        const show = landed(k);
        if (show <= 0) return null;
        const fill = k === 0 ? BLUE_FILL : k % 2 === 1 ? GREEN_B : GREEN_A;
        const stroke = k === 0 ? C.function : C.geometry;
        const flash = pulse(t, FALL[k] + FALL_DUR, 1.0);
        return (
          <g key={k} opacity={show}>
            {layerCells(k).map(([r, c]) => (
              <rect key={`${r}-${c}`} x={SX + c * SQ} y={SY - (r + 1) * SQ} width={SQ} height={SQ} style={{ fill, stroke, strokeWidth: 1, strokeOpacity: 0.6 }} />
            ))}
            {flash > 0 && k > 0 && (
              <polyline
                points={poly([
                  [SX, SY - (k + 1) * SQ],
                  [SX + (k + 1) * SQ, SY - (k + 1) * SQ],
                  [SX + (k + 1) * SQ, SY],
                ])}
                opacity={flash}
                style={{ fill: "none", stroke: C.geometry, strokeWidth: 4 }}
              />
            )}
          </g>
        );
      })}
      {shown >= 0 && (
        <rect x={SX} y={SY - (shown + 1) * SQ} width={(shown + 1) * SQ} height={(shown + 1) * SQ} style={{ fill: "none", stroke: shown === 0 ? C.function : C.geometry, strokeWidth: 2 }} />
      )}

      {/* 식 */}
      <Fade show={seg(t, 5.0, 5.4)}>
        <Panel x={206} y={160} w={260} h={126} />
      </Fade>
      <Fade show={general}>
        <MathLabel tex="k^2 + (2k+1) = (k+1)^2" x={336} y={196} size={22} color={C.geometry} />
      </Fade>
      {INSTANCE.map((tex, i) => {
        const next = i + 1 < COUNT ? FALL[i + 1] + FALL_DUR : Infinity;
        const on = seg(t, FALL[i] + FALL_DUR, FALL[i] + FALL_DUR + 0.3) * (1 - seg(t, next, next + 0.2)) * (1 - finalLine);
        return on > 0 ? <MathLabel key={i} tex={tex} x={336} y={lineY} size={24} color={i === 0 ? C.function : C.ink} opacity={on} /> : null;
      })}
      <Fade show={finalLine}>
        <MathLabel tex="\text{모든 자연수 } n \text{에서 참}" x={336} y={lineY} size={22} color={C.brandDeep} />
      </Fade>
    </g>
  );
}
