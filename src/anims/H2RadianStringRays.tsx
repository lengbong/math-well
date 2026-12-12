/**
 * 고2 일반각과 호도법 — 반 바퀴에는 끈 몇 개?(half-turn)
 * 반지름 1, 2, 3인 세 반원(무지개 모양)에 저마다 제 반지름과 같은 길이의 끈을 감는다.
 * 첫 끈은 반지름 자리에서 일어나 원에 감긴다(감기는 동안 남은 끈은 접선 방향으로 곧게 — 실제 끈처럼).
 * 끈 1개, 2개, 3개의 끝은 세 원 모두 중심에서 뻗은 같은 반직선(각 1, 2, 3 라디안) 위에 놓인다.
 * 3개를 감으면 반 바퀴까지 π − 3(약 0.14)개가 남아서, 반 바퀴 = 끈 π개 = π 라디안 = 180°.
 * 모든 끝점·호는 실제 각(라디안)으로 계산한다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Dot, Fade, Label, Line, MathLabel, Panel, arcPath, ease, mix, polar, pulse, r2, seg, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { one: 0, all: 4, more: 8.5, rest: 12.5, pi: 15.5, end: 19 };

export const meta: AnimMeta = {
  title: "크기가 다른 세 원에 반지름 길이의 끈을 감으면 끝이 같은 반직선에 놓이고, 반 바퀴에는 끈 π개가 든다",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.one, caption: "반지름과 길이가 같은 끈을 원에 대고 감아요. 끈 $1$개가 만든 각이 $1$ 라디안이에요." },
    { at: T.all, caption: "작은 원, 큰 원에도 제 반지름만큼의 끈을 감아요. 세 끈의 끝이 한 반직선 위에 놓여요." },
    { at: T.more, caption: "끈을 이어 감아요. $2$개째, $3$개째의 끝도 세 원에서 같은 반직선 위에 놓여요." },
    { at: T.rest, caption: "끈 $3$개를 감으면 반 바퀴까지 조금 남아요. 남은 호는 끈 하나의 약 $0.14$배예요." },
    { at: T.pi, caption: "원의 크기와 상관없이 반 바퀴에는 끈 $\\pi$개(약 $3.14$개)가 들어요. 그래서 $180^\\circ = \\pi$ 라디안이에요." },
  ],
  still: T.end,
};

/* ───── 크기 ───── */

const O: Pt = [240, 224];
const U = 56; // 반지름 1
const RADII = [U, 2 * U, 3 * U]; // 작은 원, 가운데 원, 큰 원
const MID = 1; // 처음에 끈을 감는 원(가운데)
const RAY = 3 * U + 22; // 반직선 끝(큰 원 바깥)
const LABEL_R = 3 * U + 34;
const STRING_W = 6;

const DARK = C.geometry;
const LIGHT = mix(C.geometry, C.paper, 0.5);
/** k번째 끈(0부터)의 색 — 이웃한 끈이 구별되게 번갈아 */
const shade = (k: number) => (k % 2 === 0 ? DARK : LIGHT);

/** 화면 좌표의 원 위 점(수학처럼 반시계 +) */
const at = (r: number, a: number) => polar(O, r, a);

/**
 * 첫 끈: swing(0→1) 동안 반지름 자리(A에서 O 쪽)에서 일어나 접선으로 서고,
 * wrap(0→1) 동안 원에 감긴다. 감긴 부분은 호, 남은 부분은 감긴 끝에서 접선 방향으로 곧다.
 */
function firstString(r: number, swing: number, wrap: number): string {
  const A = at(r, 0);
  if (wrap <= 0.0005) {
    const psi = Math.PI - (Math.PI / 2) * swing; // 수학 방향: π(왼쪽, O 쪽) → π/2(위)
    const E: Pt = [A[0] + r * Math.cos(psi), A[1] - r * Math.sin(psi)];
    return `M${r2(A[0])} ${r2(A[1])}L${r2(E[0])} ${r2(E[1])}`;
  }
  const P = at(r, wrap);
  const left = (1 - wrap) * r; // 아직 감기지 않은 길이
  const E: Pt = [P[0] - left * Math.sin(wrap), P[1] - left * Math.cos(wrap)]; // 접선 (−sin, cos)을 화면 좌표로
  return `${arcPath(O, r, 0, wrap)}L${r2(E[0])} ${r2(E[1])}`;
}

export default function H2RadianStringRays({ t }: AnimProps) {
  // 1. 가운데 원에 끈 1개
  const swing = seg(t, 0.5, 1.3);
  const wrapMid = seg(t, 1.5, 3.0, ease.inOut);
  const ray1 = seg(t, 3.0, 3.4);
  const angleMark = seg(t, 3.0, 3.4) * (1 - seg(t, 8.6, 9.0));
  // 2. 작은 원·큰 원에 끈 1개
  const standOthers = seg(t, 4.2, 4.6);
  const wrapOthers = seg(t, 4.8, 6.6, ease.inOut);
  const rayGlow = pulse(t, 7.0, 0.9);
  // 3. 끈 2개째, 3개째
  const wrap2 = seg(t, 8.8, 9.9);
  const wrap3 = seg(t, 10.6, 11.7);
  const ray2 = seg(t, 9.9, 10.3);
  const ray3 = seg(t, 11.7, 12.1);
  // 4. 남은 조각
  const rest = seg(t, 12.8, 13.8);
  const restLabel = seg(t, 13.8, 14.2);
  // 5. π
  const piLabel = seg(t, 15.8, 16.2);
  const panel = seg(t, 16.3, 16.8);

  const firstWrap = (i: number) => (i === MID ? wrapMid : wrapOthers);
  const firstShow = (i: number) => (i === MID ? 1 : standOthers);
  const rays = [ray1, ray2, ray3];
  const ends = [
    (i: number) => (firstWrap(i) >= 0.999 ? 1 : 0),
    () => (wrap2 >= 0.999 ? 1 : 0),
    () => (wrap3 >= 0.999 ? 1 : 0),
  ];

  return (
    <g>
      {/* 지름(바닥선)과 세 반원 */}
      <line x1={O[0] - RAY} x2={O[0] + RAY} y1={O[1]} y2={O[1]} strokeDasharray="5 5" style={{ stroke: C.line, strokeWidth: 1.5 }} />
      {RADII.map((r) => (
        <path key={r} d={arcPath(O, r, 0, Math.PI)} style={{ fill: "none", stroke: C.inkFaint, strokeWidth: 1.5 }} />
      ))}

      {/* 중심에서 뻗은 반직선(각 1, 2, 3 라디안) */}
      {rays.map((p, k) => (
        <Line key={k} from={O} to={at(RAY, k + 1)} color={C.inkSoft} width={1.5} dashed progress={p} />
      ))}
      {rayGlow > 0.001 && <Line from={O} to={at(RAY, 1)} color={C.gold} width={4} opacity={rayGlow * 0.8} />}

      {/* 각 1 라디안 표시 */}
      <Fade show={angleMark}>
        <path d={arcPath(O, 30, 0, 1)} style={{ fill: "none", stroke: C.ink, strokeWidth: 2 }} />
      </Fade>

      {/* 끈 */}
      {RADII.map((r, i) => (
        <g key={r} strokeLinecap="butt" style={{ fill: "none", strokeWidth: STRING_W }}>
          <Fade show={firstShow(i)}>
            <path d={firstString(r, i === MID ? swing : 1, firstWrap(i))} style={{ fill: "none", stroke: shade(0), strokeWidth: STRING_W }} />
          </Fade>
          {wrap2 > 0.001 && <path d={arcPath(O, r, 1, 1 + wrap2)} style={{ fill: "none", stroke: shade(1), strokeWidth: STRING_W }} />}
          {wrap3 > 0.001 && <path d={arcPath(O, r, 2, 2 + wrap3)} style={{ fill: "none", stroke: shade(2), strokeWidth: STRING_W }} />}
          {rest > 0.001 && <path d={arcPath(O, r, 3, 3 + (Math.PI - 3) * rest)} style={{ fill: "none", stroke: C.gold, strokeWidth: STRING_W }} />}
        </g>
      ))}

      {/* 끈의 끝(이음매) */}
      {RADII.map((r, i) =>
        ends.map((done, k) => {
          const show = done(i);
          return show ? <Dot key={`${i}-${k}`} at={at(r, k + 1)} r={4.5} color={C.ink} /> : null;
        }),
      )}

      {/* 중심 O */}
      <Dot at={O} r={4.5} color={C.ink} />
      <Label x={O[0] - 8} y={O[1] + 8} size={18} anchor="end" valign="top" color={C.inkSoft}>
        O
      </Label>

      {/* 끈 수 */}
      {[1, 2, 3].map((k) => {
        const [x, y] = at(LABEL_R, k);
        return (
          <Fade key={k} show={k === 1 ? seg(t, 3.2, 3.6) : k === 2 ? seg(t, 10.0, 10.4) : seg(t, 11.8, 12.2)}>
            <Label x={x} y={y} size={22} color={C.geometry} weight="bold">
              {k}
            </Label>
          </Fade>
        );
      })}

      {/* 남은 조각과 π */}
      <Fade show={restLabel}>
        <Label x={O[0] - 2 * U} y={O[1] + 30} size={18} color={C.gold} weight="bold">
          약 0.14개 남음
        </Label>
      </Fade>
      <Fade show={piLabel}>
        <MathLabel tex="\pi" x={O[0] - LABEL_R - 4} y={O[1] + 2} size={28} color={C.geometry} valign="middle" />
      </Fade>
      <Fade show={panel}>
        <Panel x={300} y={242} w={166} h={46} />
        <MathLabel tex="180^\circ = \pi" x={383} y={265} size={24} />
      </Fade>
    </g>
  );
}
