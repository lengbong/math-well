/**
 * 고2 정적분의 활용 — '속도 그래프의 넓이가 왜 간 거리인가'와 '위치의 변화량 ≠ 움직인 거리'를 조각으로 본다.
 * 위: 속도 v = 4 − 2t (0~4초). 2초까지는 가로축 위(앞으로, 파랑), 그 뒤는 아래(뒤로, 빨강).
 * 0.5초마다 자른 조각(사다리꼴) 하나의 넓이 = 그 0.5초 동안 간 거리. 조각이 아래 수직선으로 내려가 길이가 같은 막대가 된다.
 *   앞으로: 1.75 + 1.25 + 0.75 + 0.25 = 4 → 파란 막대를 0에서 4까지 잇고, 점 P도 4까지 간다.
 *   뒤로: 0.25 + 0.75 + 1.25 + 1.75 = 4 → 빨간 막대를 4에서 0으로 잇고, P는 출발점 0으로 돌아온다.
 * 끝: 위치의 변화량(주황) 4 − 4 = 0, 막대를 한 줄로 모두 이은 움직인 거리(보라) 4 + 4 = 8 m.
 * 수직선 1 m = 46, 속도 그래프의 가로·세로는 따로 맞춘다(조각의 넓이 = 막대의 길이는 수로 맞춘다).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Axes, Brace, C, Dot, Label, Line, MathLabel, Plot, alpha, coordWindow, lerpPoint, pts, r2, seg, stagger, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { cover: 0, fwd: 2.6, back: 6.8, compare: 11, end: 14.6 };

export const meta: AnimMeta = {
  title: "속도 그래프를 0.5초 조각으로 잘라 막대로 이으면, 위치의 변화량은 4 − 4 = 0이고 움직인 거리는 4 + 4 = 8 m다",
  strand: "function",
  duration: T.end,
  chapters: [
    { at: T.cover, caption: "블랙박스의 속도 기록 $v = 4 - 2t$예요. 2초까지는 앞으로(파랑), 그 뒤에는 뒤로(빨강) 가요." },
    { at: T.fwd, caption: "0.5초마다 자른 조각의 넓이가 그동안 간 거리예요. 파란 조각을 이으면 앞으로 4 m예요." },
    { at: T.back, caption: "가로축 아래 조각은 뒤로 간 거리예요. 뒤로 4 m를 가서 P는 출발점으로 돌아와요." },
    { at: T.compare, caption: "위치의 변화량은 $4 - 4 = 0$이지만, 막대를 모두 이은 움직인 거리는 $4 + 4 = 8$ m예요." },
  ],
  still: T.end,
};

const W = coordWindow({ x: [-0.2, 4.4], y: [-4.8, 4.8], box: [44, 12, 300, 118] });
const v = (t: number) => 4 - 2 * t;
/** 수직선: 1 m = U, 0의 자리 X0 */
const U = 46;
const X0 = 40;
const tx = (p: number) => X0 + p * U;
const LINE = 160;
const ROW_F = 198;
const ROW_B = 218;
const ROW_D = 248;
const BAR = 6;
const DT = 0.5;
/** 0.5초 조각 8개: 넓이(부호 있음) */
const SLICES = Array.from({ length: 8 }, (_, i) => {
  const t0 = i * DT;
  const t1 = t0 + DT;
  return { t0, t1, a: ((v(t0) + v(t1)) / 2) * DT };
});
/** 막대 자리: 앞으로는 0에서 오른쪽으로, 뒤로는 4에서 왼쪽으로 이어 놓는다 */
const PLACE = (() => {
  let fwd = 0;
  let back = 4;
  return SLICES.map((s) => {
    if (s.a > 0) {
      const from = fwd;
      fwd += s.a;
      return { from, to: fwd };
    }
    const to = back;
    back += s.a;
    return { from: back, to };
  });
})();
/** 끝에 한 줄로 이을 때의 자리(빨간 막대는 4 뒤에 이어 붙인다) */
const DIST_PLACE = (() => {
  let at = 0;
  return SLICES.map((s) => {
    const from = at;
    at += Math.abs(s.a);
    return { from, to: at };
  });
})();

function slicePts(i: number): Pt[] {
  const s = SLICES[i];
  return [W.P(s.t0, 0), W.P(s.t0, v(s.t0)), W.P(s.t1, v(s.t1)), W.P(s.t1, 0)];
}
function barPts(from: number, to: number, row: number): Pt[] {
  return [
    [tx(from), row + BAR],
    [tx(from), row - BAR],
    [tx(to), row - BAR],
    [tx(to), row + BAR],
  ];
}

export default function H2IntAppTripSlices({ t }: AnimProps) {
  const hint = 1 - seg(t, T.fwd, T.fwd + 0.4);
  const showF = seg(t, T.fwd + 0.1, T.fwd + 0.5);
  const showB = seg(t, T.back + 0.1, T.back + 0.5);
  const fwdDone = seg(t, T.fwd + 3.05, T.fwd + 3.45);
  const backDone = seg(t, T.back + 3.05, T.back + 3.45);
  const toDist = seg(t, T.compare + 0.2, T.compare + 1.2);
  const distLabel = seg(t, T.compare + 1.2, T.compare + 1.7);
  const dispLabel = seg(t, T.compare + 0.3, T.compare + 0.8);

  // 조각마다 내려가는 정도
  const morph = SLICES.map((s, i) => (s.a > 0 ? stagger(t, T.fwd + 1, 0.45, 0.7, i) : stagger(t, T.back + 1, 0.45, 0.7, i - 4)));
  const pos = SLICES.reduce((sum, s, i) => sum + s.a * morph[i], 0);

  return (
    <g>
      {/* 속도 그래프 */}
      <polygon points={pts([W.P(0, 0), W.P(0, 4), W.P(2, 0)])} style={{ fill: alpha(C.function, 0.14) }} />
      <polygon points={pts([W.P(2, 0), W.P(4, 0), W.P(4, -4)])} style={{ fill: alpha(C.bad, 0.14) }} />
      <Axes win={W} color={C.inkSoft} width={1.5} xLabel="t" yLabel="v" yTicks={[4, -4]} />
      {[1, 2].map((k) => (
        <MathLabel key={k} tex={String(k)} x={W.X(k)} y={W.Y(0) + 16} size={18} color={C.inkSoft} valign="middle" />
      ))}
      {[3, 4].map((k) => (
        <MathLabel key={k} tex={String(k)} x={W.X(k)} y={W.Y(0) - 16} size={18} color={C.inkSoft} valign="middle" />
      ))}
      <Plot win={W} f={v} from={0} to={2} color={C.function} width={3} />
      <Plot win={W} f={v} from={2} to={4} color={C.bad} width={3} />
      <Line from={W.P(4, 0)} to={W.P(4, -4)} color={C.bad} width={1.5} dashed />
      <MathLabel tex="v = 4 - 2t" x={404} y={34} size={22} color={C.ink} />
      <g opacity={r2(hint)}>
        <Label x={W.X(0.62)} y={W.Y(1.25)} size={18} color={C.function}>
          앞으로
        </Label>
        <Label x={W.X(3.35)} y={W.Y(-1.3)} size={18} color={C.bad}>
          뒤로
        </Label>
      </g>

      <g opacity={r2(showF)}>
        <Label x={404} y={84} size={18} color={C.ink}>
          조각의 넓이
        </Label>
        <Label x={404} y={108} size={18} color={C.ink}>
          = 그동안 간 거리
        </Label>
      </g>

      {/* 수직선과 점 P */}
      <Line from={[tx(-0.5), LINE]} to={[tx(5.2), LINE]} color={C.inkSoft} width={1.5} />
      {[0, 1, 2, 3, 4, 5].map((k) => (
        <g key={k}>
          <Line from={[tx(k), LINE - 5]} to={[tx(k), LINE + 5]} color={C.inkSoft} width={1.5} />
          <MathLabel tex={String(k)} x={tx(k)} y={LINE + 17} size={18} color={C.inkSoft} valign="middle" />
        </g>
      ))}
      <Dot at={[tx(pos), LINE]} r={7} color={C.ink} />
      <Label x={tx(pos)} y={LINE - 18} size={20} color={C.ink}>
        P
      </Label>

      {/* 조각 → 막대 */}
      {SLICES.map((s, i) => {
        const forward = s.a > 0;
        const show = forward ? showF : showB;
        if (show < 0.001) return null;
        const row = forward ? ROW_F : ROW_B;
        const base = barPts(PLACE[i].from, PLACE[i].to, row);
        const dist = barPts(DIST_PLACE[i].from, DIST_PLACE[i].to, ROW_D);
        const src = slicePts(i);
        const m = morph[i];
        const at = src.map((p, k) => lerpPoint(p, base[k], m));
        const col = forward ? C.function : C.bad;
        const copy = base.map((p, k) => lerpPoint(p, dist[k], toDist));
        return (
          <g key={i} opacity={r2(show)}>
            <polygon points={pts(at)} strokeLinejoin="round" style={{ fill: alpha(col, 0.45), stroke: col, strokeWidth: 1.6 }} />
            {toDist > 0.001 && <polygon points={pts(copy)} strokeLinejoin="round" style={{ fill: alpha(col, 0.45), stroke: col, strokeWidth: 1.6 }} />}
          </g>
        );
      })}
      <Label x={tx(4) + 12} y={ROW_F} size={18} anchor="start" color={C.function} opacity={r2(fwdDone)}>
        앞으로 4 m
      </Label>
      <Label x={tx(4) + 12} y={ROW_B} size={18} anchor="start" color={C.bad} opacity={r2(backDone)}>
        뒤로 4 m
      </Label>

      {/* 위치의 변화량과 움직인 거리 */}
      <g opacity={r2(dispLabel)}>
        <Label x={404} y={146} size={18} color={C.gold}>
          위치의 변화량
        </Label>
        <MathLabel tex="4 - 4 = 0" x={404} y={172} size={22} color={C.gold} />
      </g>
      {distLabel > 0.001 && (
        <Brace from={[tx(0), ROW_D + BAR + 3]} to={[tx(8), ROW_D + BAR + 3]} depth={9} color={C.algebra} width={2} tex="\text{움직인 거리 } 4 + 4 = 8\text{ m}" labelSize={20} gap={3} opacity={r2(distLabel)} />
      )}
      {toDist > 0.001 && <Line from={[tx(4), ROW_D - BAR - 4]} to={[tx(4), ROW_D + BAR + 1]} color={C.algebra} width={1.5} opacity={r2(toDist)} />}
    </g>
  );
}
