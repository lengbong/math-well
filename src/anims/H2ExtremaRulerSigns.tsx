/**
 * 고2 증가·감소와 극값 — 산길 걷기. 걷는 사람(주황 점)이 산길 y = x³ − 3x를 왼쪽에서 오른쪽으로 걷고,
 * 손에 든 보라 자(접선)는 오르막이면 위로, 내리막이면 아래로 기운다. 걸으면서 다섯 곳에 자국(옅은 자)을 남기고
 * 그곳의 기울기 f′(x) = 3x² − 3의 부호를 아래 줄에 적는다: x = −1.6(+), −1(0, 꼭대기), 0(−), 1(0, 골짜기), 1.6(+).
 * 부호가 + → −로 바뀐 평평한 곳이 극대(▲), − → +로 바뀐 곳이 극소(▼).
 * 마지막: 오른쪽 산길 y = x³은 x = 0에서 평평하지만(f′(0) = 0) 앞뒤가 모두 +라 극값이 아니다.
 * 자는 화면에서 길이가 일정한 접선 조각이다(기울기는 수학 좌표로 계산해 화면 방향으로 옮긴다).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Axes, C, Dot, Label, Line, MathLabel, Panel, Plot, coordWindow, lerp, pts, seg, type CoordWindow } from "@/anims/kit";

/** 장면 시각(초) */
const T = { climb: 0, down: 4.2, up: 8.4, name: 11.4, cubic: 15, end: 19.6 };

export const meta: AnimMeta = {
  title: "산길 y = x³ − 3x를 걸으며 자의 기울기 부호를 적으면 +, 0, −, 0, +이고, + → −로 바뀐 곳이 극대, − → +로 바뀐 곳이 극소다. y = x³은 x = 0에서 평평해도 앞뒤가 모두 +라 극값이 아니다",
  strand: "function",
  duration: T.end,
  chapters: [
    { at: T.climb, caption: "걷는 사람이 산길을 올라요. 손에 든 자는 위로 기울고($+$), 꼭대기에서 평평해져요($0$). 부호는 아래에 적어요." },
    { at: T.down, caption: "내리막에서는 자가 아래로 기울어요($-$). 골짜기 바닥에서 다시 평평해져요($0$)." },
    { at: T.up, caption: "골짜기를 지나면 다시 오르막이라 자가 위로 기울어요($+$)." },
    { at: T.name, caption: "$+$에서 $-$로 바뀐 평평한 곳이 꼭대기(극대), $-$에서 $+$로 바뀐 곳이 골짜기(극소)예요." },
    { at: T.cubic, caption: "$y = x^3$은 $x = 0$에서 평평해도 앞뒤가 모두 $+$라 극값이 아니에요. 부호가 바뀌어야 극값이에요." },
  ],
  still: T.end,
};

/* ───── 좌표: 왼쪽 큰 산길 y = x³ − 3x, 오른쪽 작은 산길 y = x³ ───── */

const G = coordWindow({ x: [-2.2, 2.2], y: [-2.6, 2.9], box: [52, 14, 268, 196] });
const H = coordWindow({ x: [-1.45, 1.45], y: [-2.6, 2.9], box: [346, 24, 116, 186] });
const f = (x: number) => x * x * x - 3 * x;
const df = (x: number) => 3 * x * x - 3;
const g = (x: number) => x * x * x;
const dg = (x: number) => 3 * x * x;

/** 부호 줄의 높이 */
const ROW_Y = 240;
/** 극대·극소 이름의 높이 */
const NAME_Y = 272;

/* ───── 걷기: 구간마다 천천히 출발해 천천히 멈춘다 ───── */

type Leg = { x0: number; x1: number; t0: number; t1: number };
const LEG_A: Leg = { x0: -1.9, x1: -1, t0: 0.5, t1: 3.2 }; // 오르막 → 꼭대기
const LEG_B: Leg = { x0: -1, x1: 1, t0: 4.5, t1: 7.6 }; // 내리막 → 골짜기
const LEG_C: Leg = { x0: 1, x1: 1.9, t0: 8.7, t1: 10.2 }; // 다시 오르막
const LEG_D: Leg = { x0: -1.25, x1: 0, t0: 16.2, t1: 17.2 }; // y = x³: 평평한 곳까지
const LEG_E: Leg = { x0: 0, x1: 1.25, t0: 17.6, t1: 18.6 }; // y = x³: 평평한 곳 다음

const legX = (L: Leg, t: number) => lerp(L.x0, L.x1, seg(t, L.t0, L.t1));
/** 기본 결(inOut)의 역함수: 진행도 y에 닿는 시간 비율 */
const inOutInv = (y: number) => (y < 0.5 ? Math.cbrt(y / 4) : 1 - Math.cbrt(2 * (1 - y)) / 2);
/** 걷는 사람이 x를 지나는 시각 */
const passAt = (L: Leg, x: number) => L.t0 + (L.t1 - L.t0) * inOutInv((x - L.x0) / (L.x1 - L.x0));

const mainX = (t: number) => (t < LEG_B.t0 ? legX(LEG_A, t) : t < LEG_C.t0 ? legX(LEG_B, t) : legX(LEG_C, t));
const cubicX = (t: number) => (t < LEG_E.t0 ? legX(LEG_D, t) : legX(LEG_E, t));

/** 자국을 남기는 곳: 그때의 시각과 기울기 부호 */
const MAIN_MARKS = [
  { x: -1.6, at: passAt(LEG_A, -1.6), sign: "+" },
  { x: -1, at: LEG_A.t1, sign: "0" },
  { x: 0, at: passAt(LEG_B, 0), sign: "-" },
  { x: 1, at: LEG_B.t1, sign: "0" },
  { x: 1.6, at: passAt(LEG_C, 1.6), sign: "+" },
];
const CUBIC_MARKS = [
  { x: -0.9, at: passAt(LEG_D, -0.9), sign: "+" },
  { x: 0, at: LEG_D.t1, sign: "0" },
  { x: 0.9, at: passAt(LEG_E, 0.9), sign: "+" },
];

/* ───── 그리기 부품 ───── */

/** 점 (x, y)에 댄 기울기 m의 자: 화면에서 길이 2·half인 조각 */
function Ruler({ win, x, y, m, half, width, opacity }: { win: CoordWindow; x: number; y: number; m: number; half: number; width: number; opacity?: number }) {
  const len = Math.hypot(win.ux, win.uy * m);
  const dx = (win.ux / len) * half;
  const dy = ((-win.uy * m) / len) * half;
  const [px, py] = win.P(x, y);
  return <Line from={[px - dx, py - dy]} to={[px + dx, py + dy]} color={C.algebra} width={width} opacity={opacity} />;
}

/** 꼭대기 위 ▲, 골짜기 아래 ▼ */
function PeakMark({ at, up, opacity }: { at: readonly [number, number]; up: boolean; opacity: number }) {
  const [px, py] = at;
  const s = up ? -1 : 1;
  return (
    <polygon
      points={pts([
        [px, py + s * 30],
        [px - 8, py + s * 17],
        [px + 8, py + s * 17],
      ])}
      style={{ fill: C.data }}
      opacity={opacity}
    />
  );
}

/** 자의 기울기 숫자(소수 한 자리, 양수면 + 붙여서) */
const fmt = (m: number) => {
  const r = Math.round(m * 10) / 10;
  if (Math.abs(r) < 0.05) return "0";
  return r > 0 ? `+${r.toFixed(1)}` : `-${Math.abs(r).toFixed(1)}`;
};

const PANEL_X = 348;

export default function H2ExtremaRulerSigns({ t }: AnimProps) {
  const x = mainX(t);
  const m = df(x);
  const walkerOn = 1 - seg(t, 11.5, 11.9);
  const word = Math.abs(m) < 0.05 ? (x < 0 ? "꼭대기" : "골짜기") : m > 0 ? "오르막" : "내리막";

  const peakOn = seg(t, 11.8, 12.2);
  const valleyOn = seg(t, 12.6, 13.0);

  const inset = seg(t, 15.2, 15.6);
  const cx = cubicX(t);
  const cubicWalker = seg(t, 15.9, 16.2) * (1 - seg(t, 18.7, 19.1));
  const notExtremum = seg(t, 18.7, 19.1);

  return (
    <g>
      {/* 왼쪽: 산길 y = x³ − 3x */}
      <Axes win={G} xLabel="x" yLabel="y" xTicks={[-1, 1]} />
      <Plot win={G} f={f} from={-2.05} to={2.05} color={C.function} width={3} />
      <MathLabel tex="y = x^3 - 3x" x={196} y={50} size={20} color={C.function} anchor="start" />

      {/* 자국과 부호 */}
      <MathLabel tex="f'(x)" x={16} y={ROW_Y} size={20} color={C.inkSoft} anchor="start" />
      {MAIN_MARKS.map((k) => {
        const o = seg(t, k.at, k.at + 0.35);
        if (o <= 0) return null;
        return (
          <g key={k.x}>
            <Ruler win={G} x={k.x} y={f(k.x)} m={df(k.x)} half={34} width={3.5} opacity={0.65 * o} />
            <Dot at={G.P(k.x, f(k.x))} r={3.5} color={C.algebra} ring={false} opacity={0.7 * o} />
            <MathLabel tex={k.sign} x={G.X(k.x)} y={ROW_Y} size={24} color={C.algebra} opacity={o} />
          </g>
        );
      })}

      {/* 꼭대기 ▲ 극대, 골짜기 ▼ 극소 */}
      <PeakMark at={G.P(-1, 2)} up opacity={peakOn} />
      <PeakMark at={G.P(1, -2)} up={false} opacity={valleyOn} />
      <circle cx={G.X(-1)} cy={ROW_Y} r={15} style={{ fill: "none", stroke: C.data, strokeWidth: 2 }} opacity={peakOn} />
      <circle cx={G.X(1)} cy={ROW_Y} r={15} style={{ fill: "none", stroke: C.data, strokeWidth: 2 }} opacity={valleyOn} />
      <Label x={G.X(-1)} y={NAME_Y} size={18} color={C.data} weight="bold" opacity={peakOn}>
        극대
      </Label>
      <Label x={G.X(1)} y={NAME_Y} size={18} color={C.data} weight="bold" opacity={valleyOn}>
        극소
      </Label>

      {/* 걷는 사람과 손에 든 자 */}
      {walkerOn > 0 && (
        <g opacity={walkerOn}>
          <Line from={G.P(x, f(x))} to={[G.X(x), ROW_Y - 18]} color={C.inkFaint} width={1.5} dashed />
          <Ruler win={G} x={x} y={f(x)} m={m} half={36} width={4.5} />
          <Dot at={G.P(x, f(x))} r={7} color={C.number} />
        </g>
      )}

      {/* 오른쪽: 자의 기울기(걷는 동안) */}
      <g opacity={walkerOn}>
        <Label x={PANEL_X} y={40} size={18} color={C.inkSoft} anchor="start">
          자의 기울기
        </Label>
        <MathLabel tex={fmt(m)} x={PANEL_X} y={78} size={30} color={C.algebra} anchor="start" />
        <Label x={PANEL_X} y={118} size={20} color={C.ink} anchor="start">
          {word}
        </Label>
      </g>

      {/* 오른쪽: 산길 y = x³ */}
      {inset > 0 && (
        <g opacity={inset}>
          <Panel x={334} y={8} w={140} h={284} />
          <Axes win={H} />
          <Plot win={H} f={g} from={-1.37} to={1.37} color={C.function} width={3} progress={seg(t, 15.4, 16.0)} />
          <MathLabel tex="y = x^3" x={344} y={60} size={20} color={C.function} anchor="start" />
          {CUBIC_MARKS.map((k) => {
            const o = seg(t, k.at, k.at + 0.35);
            if (o <= 0) return null;
            return (
              <g key={k.x}>
                <Ruler win={H} x={k.x} y={g(k.x)} m={dg(k.x)} half={26} width={3.5} opacity={0.65 * o} />
                <Dot at={H.P(k.x, g(k.x))} r={3.5} color={C.algebra} ring={false} opacity={0.7 * o} />
                <MathLabel tex={k.sign} x={H.X(k.x)} y={ROW_Y} size={24} color={C.algebra} opacity={o} />
              </g>
            );
          })}
          <circle cx={H.X(0)} cy={ROW_Y} r={15} style={{ fill: "none", stroke: C.inkSoft, strokeWidth: 2 }} opacity={notExtremum} />
          <Label x={H.X(0)} y={NAME_Y} size={18} color={C.inkSoft} weight="bold" opacity={notExtremum}>
            극값 아님
          </Label>
          {cubicWalker > 0 && (
            <g opacity={cubicWalker}>
              <Line from={H.P(cx, g(cx))} to={[H.X(cx), ROW_Y - 18]} color={C.inkFaint} width={1.5} dashed />
              <Ruler win={H} x={cx} y={g(cx)} m={dg(cx)} half={30} width={4.5} />
              <Dot at={H.P(cx, g(cx))} r={7} color={C.number} />
            </g>
          )}
        </g>
      )}
    </g>
  );
}
