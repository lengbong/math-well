/**
 * 초6 비례식 — 지도에서 2 cm가 실제 3 km라면, 지도에서 10 cm는 실제로 몇 km일까(도입의 캠핑장 지도).
 * ① 위 띠는 지도 거리, 아래 띠는 실제 거리. 지도 2 cm 조각 아래에 실제 3 km 조각.
 * ② 매점까지 지도에서 10 cm — 실제 거리는 아직 모른다(□ km).
 * ③ 2 cm 조각을 이어 붙이면 꼭 5개가 10 cm를 채운다.
 * ④ 지도 조각마다 실제 3 km 조각이 내려온다 — 3 km가 5개, 15 km.
 * ⑤ 2 : 3 = 10 : 15 — 두 항이 모두 5배라 비율이 같다.
 * 두 띠는 조각끼리 같은 길이로 맞춰 그린다(지도 2 cm 조각 = 실제 3 km 조각 = 64). 색: 지도 = 주황, 실제 = 파랑.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Brace, C, Fade, Label, Line, MathLabel, Panel, ease, lerp, seg } from "@/anims/kit";

/** 장면 시각(초) */
const T = { one: 0, ten: 3.4, copy: 6.6, real: 10.4, same: 14.2, end: 18.0 };

export const meta: AnimMeta = {
  title: "지도 2 cm가 실제 3 km라면 지도 10 cm는 실제 15 km",
  strand: "function",
  duration: T.end,
  chapters: [
    { at: T.one, caption: "지도에서 2 cm는 실제로 3 km예요. 위 띠는 지도 거리, 아래 띠는 실제 거리예요." },
    { at: T.ten, caption: "매점까지는 지도에서 10 cm예요. 실제로는 몇 km일까요?" },
    { at: T.copy, caption: "2 cm를 이어 붙이면 꼭 5개가 10 cm를 채워요." },
    { at: T.real, caption: "지도 2 cm마다 실제로 3 km이니, 실제 거리는 3 km가 5개, 15 km예요." },
    { at: T.same, caption: "$2 : 3$과 $10 : 15$는 두 항이 모두 5배라서 비율이 같아요." },
  ],
  still: T.end,
};

/* ───── 크기 ───── */

const X0 = 80; // 띠의 왼끝
const PW = 64; // 조각 하나(지도 2 cm · 실제 3 km)
const N = 5;
const X1 = X0 + N * PW; // 띠의 오른끝(지도 10 cm · 실제 15 km)
const H = 26; // 띠 두께
const MAP_Y = 96;
const REAL_Y = 192;
const LAB_X = 40;

/* ───── 시각 ───── */

const SLIDE = (i: number) => [T.copy + 0.4 + 0.6 * (i - 1), T.copy + 0.9 + 0.6 * (i - 1)] as const; // 지도 조각 i(1~4)가 앞 조각 밑에서 미끄러져 나오는 때
const DROP = (i: number) => [T.real + 0.2 + 0.6 * (i - 1), T.real + 0.6 + 0.6 * (i - 1)] as const; // 조각 i의 이음선이 내려오는 때
const GROW = (i: number) => [T.real + 0.5 + 0.6 * (i - 1), T.real + 1.0 + 0.6 * (i - 1)] as const; // 실제 조각 i가 자라는 때

/** 띠 한 조각 */
function Piece({ x, y, w, map, opacity = 1 }: { x: number; y: number; w: number; map: boolean; opacity?: number }) {
  if (w <= 0.5) return null;
  return <rect x={x} y={y - H / 2} width={w} height={H} opacity={opacity} style={{ fill: map ? C.number : C.function, stroke: C.surface, strokeWidth: 2 }} />;
}

/** 조각 안의 번호(몇 번째 조각인지) */
function Count({ x, y, n, map, show }: { x: number; y: number; n: number; map: boolean; show: number }) {
  return (
    <Fade show={show}>
      <Label x={x} y={y} size={18} color={C.surface} halo={map ? C.number : C.function} weight="bold">
        {String(n)}
      </Label>
    </Fade>
  );
}

/** 지도와 실제를 잇는 점선 */
function Link({ x, progress, opacity }: { x: number; progress: number; opacity: number }) {
  if (progress <= 0) return null;
  return (
    <g opacity={opacity}>
      <Line from={[x, MAP_Y + H / 2 + 2]} to={[x, REAL_Y - H / 2 - 2]} color={C.inkFaint} width={1.5} dashed progress={progress} />
    </g>
  );
}

const eqTex = `\\textcolor{number}{2} : \\textcolor{function}{3} = \\textcolor{number}{10} : \\textcolor{function}{15}`;

export default function E6MapScaleWalk({ t }: AnimProps) {
  const first = seg(t, -0.6, -0.1, ease.out); // 표지(t=0)에 지도 2 cm 조각이 이미 있다
  const firstReal = seg(t, 1.6, 2.4, ease.out);
  const linkFade = 1 - 0.7 * seg(t, T.same + 0.1, T.same + 0.6);
  const unknown = seg(t, T.ten + 1.8, T.ten + 2.3) * (1 - seg(t, T.real + 0.1, T.real + 0.4));
  const tenLabel = seg(t, T.ten + 0.6, T.ten + 1.2) * (1 - seg(t, T.copy + 2.7, T.copy + 3.1));
  const mapSum = seg(t, T.copy + 2.85, T.copy + 3.3);
  const realSum = seg(t, T.real + 2.9, T.real + 3.5);
  const eq = seg(t, T.same + 0.3, T.same + 0.9);

  return (
    <g>
      {/* 왼쪽 이름 */}
      <Fade show={seg(t, -0.6, -0.1)}>
        <Label x={LAB_X} y={MAP_Y} size={20} color={C.number} weight="medium">
          지도
        </Label>
        <Label x={LAB_X} y={REAL_Y} size={20} color={C.function} weight="medium">
          실제
        </Label>
      </Fade>

      {/* ② 매점까지 10 cm(점선 테두리) · 실제는 □ km */}
      <Fade show={seg(t, T.ten + 0.2, T.ten + 0.7)}>
        <rect x={X0} y={MAP_Y - H / 2} width={X1 - X0} height={H} strokeDasharray="5 4" style={{ fill: "none", stroke: C.inkSoft, strokeWidth: 1.5 }} />
      </Fade>
      <Fade show={seg(t, T.ten + 1.4, T.ten + 1.9)}>
        <rect x={X0} y={REAL_Y - H / 2} width={X1 - X0} height={H} strokeDasharray="5 4" style={{ fill: "none", stroke: C.inkSoft, strokeWidth: 1.5 }} />
      </Fade>
      <Fade show={unknown}>
        <MathLabel tex={`\\square\\text{ km}`} x={(X0 + PW + X1) / 2} y={REAL_Y} size={20} color={C.function} />
      </Fade>
      <Brace from={[X1, MAP_Y - 42]} to={[X0, MAP_Y - 42]} depth={10} opacity={seg(t, T.ten + 0.6, T.ten + 1.2)} />
      <Fade show={tenLabel}>
        <Label x={(X0 + X1) / 2} y={MAP_Y - 68} size={20} color={C.ink}>
          매점까지 10 cm
        </Label>
      </Fade>
      <Fade show={mapSum}>
        <MathLabel tex={`2\\text{ cm} \\times 5 = 10\\text{ cm}`} x={(X0 + X1) / 2} y={MAP_Y - 68} size={20} color={C.number} />
      </Fade>

      {/* 이음선(지도 조각의 양 끝 → 실제 조각의 양 끝) */}
      <Link x={X0} progress={seg(t, 1.1, 1.7)} opacity={linkFade} />
      <Link x={X0 + PW} progress={seg(t, 1.1, 1.7)} opacity={linkFade} />
      {[1, 2, 3, 4].map((i) => (
        <Link key={i} x={X0 + (i + 1) * PW} progress={seg(t, DROP(i)[0], DROP(i)[1])} opacity={linkFade} />
      ))}

      {/* ③ 2 cm를 이어 붙이기 — 조각 i는 앞 조각 밑에서 미끄러져 나온다(뒤 조각부터 그려 앞 조각이 위에 오게) */}
      {[4, 3, 2, 1].map((i) => {
        const p = seg(t, SLIDE(i)[0], SLIDE(i)[1], ease.inOut);
        if (p <= 0) return null;
        return <Piece key={i} x={lerp(X0 + (i - 1) * PW, X0 + i * PW, p)} y={MAP_Y} w={PW} map />;
      })}
      {/* ① 지도 2 cm · 실제 3 km */}
      <Piece x={X0} y={MAP_Y} w={PW * first} map />
      <Fade show={seg(t, -0.6, -0.1)}>
        <Label x={X0 + PW / 2} y={MAP_Y - 27} size={18} color={C.number}>
          2 cm
        </Label>
      </Fade>
      <Count x={X0 + PW / 2} y={MAP_Y} n={1} map show={seg(t, T.copy + 0.1, T.copy + 0.4)} />
      <Piece x={X0} y={REAL_Y} w={PW * firstReal} map={false} />
      <Fade show={seg(t, 2.2, 2.6)}>
        <Label x={X0 + PW / 2} y={REAL_Y + 27} size={18} color={C.function}>
          3 km
        </Label>
      </Fade>
      <Count x={X0 + PW / 2} y={REAL_Y} n={1} map={false} show={seg(t, T.real + 0.1, T.real + 0.4)} />

      {/* ③ 이어 붙인 조각의 글 · 번호 */}
      {[1, 2, 3, 4].map((i) => {
        const landed = seg(t, SLIDE(i)[1] - 0.1, SLIDE(i)[1] + 0.2);
        return (
          <g key={i}>
            <Fade show={landed}>
              <Label x={X0 + i * PW + PW / 2} y={MAP_Y - 27} size={18} color={C.number}>
                2 cm
              </Label>
            </Fade>
            <Count x={X0 + i * PW + PW / 2} y={MAP_Y} n={i + 1} map show={landed} />
          </g>
        );
      })}

      {/* ④ 조각마다 실제 3 km */}
      {[1, 2, 3, 4].map((i) => {
        const g = seg(t, GROW(i)[0], GROW(i)[1], ease.out);
        if (g <= 0) return null;
        const x = X0 + i * PW;
        return (
          <g key={i}>
            <Piece x={x} y={REAL_Y} w={PW * g} map={false} />
            <Fade show={seg(t, GROW(i)[1] - 0.2, GROW(i)[1] + 0.1)}>
              <Label x={x + PW / 2} y={REAL_Y + 27} size={18} color={C.function}>
                3 km
              </Label>
            </Fade>
            <Count x={x + PW / 2} y={REAL_Y} n={i + 1} map={false} show={seg(t, GROW(i)[1] - 0.2, GROW(i)[1] + 0.1)} />
          </g>
        );
      })}
      <Brace from={[X0, REAL_Y + 42]} to={[X1, REAL_Y + 42]} depth={10} opacity={realSum} />
      <Fade show={realSum}>
        <MathLabel tex={`3\\text{ km} \\times 5 = 15\\text{ km}`} x={(X0 + X1) / 2} y={REAL_Y + 68} size={20} color={C.function} />
      </Fade>

      {/* ⑤ 비례식 */}
      <Fade show={eq}>
        <Panel x={(X0 + X1) / 2 - 104} y={(MAP_Y + REAL_Y) / 2 - 22} w={208} h={44} />
        <MathLabel tex={eqTex} x={(X0 + X1) / 2} y={(MAP_Y + REAL_Y) / 2} size={24} />
      </Fade>
    </g>
  );
}
