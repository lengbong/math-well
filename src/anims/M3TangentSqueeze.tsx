/**
 * 중3 원의 접선 — 접선은 접점을 지나는 반지름에 수직이다(perpendicular, 직접 찾아본 뒤).
 * 원 위의 점 T를 지나는 직선이 원과 S에서 한 번 더 만난다. 현 TS의 중점 M에서 OM ⊥ TS(앞 레슨: 현의 수직이등분).
 * 직선을 돌려 S를 T에 가깝게 하면 M도 T로 다가가고, S가 T와 겹치는 순간(접선) M = T라서 OT ⊥ 접선.
 * 끝에서 원을 바퀴, 접선을 도로로 보면 바퀴살 OT와 도로가 90°를 이룬다(도입의 질문).
 * 직선이 접선과 이루는 각 α일 때 TS = 2R sin α, M = T + R sin α·(cos α, −sin α).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Fade, MathLabel, RightAngle, ease, lerp, mix, r2, seg, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { line: 0, mid: 3.2, turn: 7.0, touch: 11.0, wheel: 15.0, end: 18.5 };

export const meta: AnimMeta = {
  title: "원의 접선은 접점을 지나는 반지름에 수직이에요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    { at: T.line, caption: "원 위의 점 T를 지나는 직선이 원과 점 S에서 한 번 더 만나요." },
    { at: T.mid, caption: "현 TS의 중점을 M이라 하면, 중심 O와 M을 이은 $\\overline{OM}$은 현 TS에 수직이에요." },
    { at: T.turn, caption: "직선을 돌려 S를 T에 가깝게 하면 M도 T로 다가가요. $\\overline{OM}$은 여전히 직선에 수직이에요." },
    { at: T.touch, caption: "S가 T와 겹치면 직선은 원에 접하고 M도 T에 와요. 그래서 $\\overline{OT}$는 접선에 수직이에요." },
    { at: T.wheel, caption: "원을 바퀴, 접선을 도로로 보면 바퀴살 OT와 도로는 $90^\\circ$를 이뤄요." },
  ],
  still: T.end,
};

/* ───── 자리 ───── */

const O: Pt = [150, 128];
const R = 112;
const TP: Pt = [O[0], O[1] + R];
const RX = 400;
const LINE = C.function;
const PERP = C.gold;
const deg = (d: number) => (d * Math.PI) / 180;
const SPOKES = Array.from({ length: 8 }, (_, i) => deg(22.5 + 45 * i));

/* ───── 움직임 ───── */

const draw = (t: number) => seg(t, 0.3, 1.3, ease.inOut);
const sIn = (t: number) => seg(t, 1.3, 1.6);
const perp = (t: number) => seg(t, 3.5, 4.3, ease.inOut);
const ticks = (t: number) => seg(t, 4.6, 5.0);
const text1 = (t: number) => seg(t, 5.2, 5.8) - seg(t, 11.3, 11.6);
const alpha = (t: number) => lerp(lerp(50, 24, seg(t, 7.3, 10.0, ease.inOut)), 0, seg(t, 11.3, 12.8, ease.inOut));
const touch = (t: number) => seg(t, 13.0, 13.5);
const text2 = (t: number) => seg(t, 13.6, 14.2);
const wheel = (t: number) => seg(t, 15.3, 16.2);

export default function M3TangentSqueeze({ t }: AnimProps) {
  const a = deg(alpha(t));
  const w: Pt = [Math.cos(a), -Math.sin(a)];
  const L = 2 * R * Math.sin(a); // 현 TS
  const S: Pt = [TP[0] + L * w[0], TP[1] + L * w[1]];
  const M: Pt = [TP[0] + (L / 2) * w[0], TP[1] + (L / 2) * w[1]];
  const back = 130;
  const P0: Pt = [TP[0] - back * w[0], TP[1] - back * w[1]];
  const front = back - 90 * (Math.sin(a) / Math.sin(deg(50))); // 기울면 짧게 — 오른쪽 식과 겹치지 않게, 접할 때는 좌우 같게
  const P1: Pt = [TP[0] + (L + front) * w[0], TP[1] + (L + front) * w[1]];
  const d = draw(t);
  const open = L > 14; // M, S를 T와 따로 그릴 만큼 떨어졌는지
  const mo: Pt = [M[0] - O[0], M[1] - O[1]];
  const moLen = Math.hypot(mo[0], mo[1]);
  const pe = perp(t);
  const tk = ticks(t) * Math.min(1, Math.max(0, (L - 20) / 30));
  const tc = touch(t);
  const wh = wheel(t);
  const tick = (p: Pt, q: Pt) => {
    const m: Pt = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    const n: Pt = [-w[1] * 7, w[0] * 7];
    return <line x1={r2(m[0] - n[0])} y1={r2(m[1] - n[1])} x2={r2(m[0] + n[0])} y2={r2(m[1] + n[1])} strokeLinecap="round" style={{ stroke: C.inkSoft, strokeWidth: 2.5 }} />;
  };

  return (
    <g strokeLinejoin="round">
      {/* 도로(마지막 장면) */}
      <Fade show={wh}>
        <rect x={10} y={TP[1]} width={290} height={22} style={{ fill: mix(C.paper, C.sunken, 0.9) }} />
        {SPOKES.map((s, i) => (
          <line key={i} x1={O[0]} y1={O[1]} x2={r2(O[0] + R * Math.cos(s))} y2={r2(O[1] + R * Math.sin(s))} style={{ stroke: C.line, strokeWidth: 2 }} />
        ))}
        <circle cx={O[0]} cy={O[1]} r={R - 4} style={{ fill: "none", stroke: C.line, strokeWidth: 6 }} />
      </Fade>

      {/* 원 */}
      <circle cx={O[0]} cy={O[1]} r={R} style={{ fill: "none", stroke: C.inkSoft, strokeWidth: 2 + 2 * wh }} />

      {/* T를 지나는 직선 */}
      {d > 0 && (
        <line x1={r2(lerp(TP[0], P0[0], d))} y1={r2(lerp(TP[1], P0[1], d))} x2={r2(lerp(TP[0], P1[0], d))} y2={r2(lerp(TP[1], P1[1], d))} strokeLinecap="round" style={{ stroke: LINE, strokeWidth: 3 + wh }} />
      )}

      {/* 현 TS의 중점 M과 수선 OM */}
      {pe > 0 && open && (
        <line x1={O[0]} y1={O[1]} x2={r2(lerp(O[0], M[0], pe))} y2={r2(lerp(O[1], M[1], pe))} strokeLinecap="round" style={{ stroke: PERP, strokeWidth: 3 }} />
      )}
      {pe >= 1 && open && <RightAngle at={M} u={O} v={S} size={10} color={C.ink} width={1.5} />}
      {tk > 0 && (
        <g opacity={tk}>
          {tick(TP, M)}
          {tick(M, S)}
        </g>
      )}
      {pe >= 1 && open && (
        <>
          <circle cx={r2(M[0])} cy={r2(M[1])} r={4} style={{ fill: C.ink }} />
          {L > 40 && <MathLabel tex="M" x={M[0] + (mo[0] / moLen) * 18} y={M[1] + (mo[1] / moLen) * 18} size={20} valign="middle" color={C.inkSoft} />}
        </>
      )}

      {/* 접할 때: OT ⊥ 접선 */}
      {!open && pe >= 1 && <line x1={O[0]} y1={O[1]} x2={TP[0]} y2={TP[1]} strokeLinecap="round" style={{ stroke: PERP, strokeWidth: 3 }} />}
      <Fade show={tc}>
        <RightAngle at={TP} u={O} v={[TP[0] + 20, TP[1]]} size={14} color={C.ink} width={1.8} />
        <MathLabel tex="90^\circ" x={TP[0] + 22} y={TP[1] - 26} size={20} anchor="start" valign="middle" color={C.ink} />
      </Fade>

      {/* 점과 이름 */}
      {open && (
        <Fade show={sIn(t)}>
          <circle cx={r2(S[0])} cy={r2(S[1])} r={5} style={{ fill: C.ink }} />
          {L > 30 && <MathLabel tex="S" x={S[0] + ((S[0] - O[0]) / R) * 18} y={S[1] + ((S[1] - O[1]) / R) * 18} size={20} valign="middle" color={C.inkSoft} />}
        </Fade>
      )}
      <circle cx={TP[0]} cy={TP[1]} r={5} style={{ fill: C.ink }} />
      <MathLabel tex="T" x={TP[0] - 12} y={TP[1] - 6} size={20} anchor="end" valign="bottom" color={C.ink} />
      <circle cx={O[0]} cy={O[1]} r={4.5} style={{ fill: C.ink }} />
      <MathLabel tex="O" x={O[0] - 10} y={O[1] - 8} size={20} anchor="end" valign="bottom" color={C.inkSoft} />

      {/* 오른쪽 식 */}
      <Fade show={Math.max(0, text1(t))}>
        <MathLabel tex="\overline{OM} \perp \overline{TS}" x={RX} y={96} size={26} color={PERP} />
        <MathLabel tex="\overline{TM} = \overline{MS}" x={RX} y={150} size={26} color={C.ink} />
      </Fade>
      <Fade show={text2(t)}>
        <MathLabel tex="\overline{OT} \perp \text{접선}" x={RX} y={120} size={28} color={PERP} />
      </Fade>
    </g>
  );
}
