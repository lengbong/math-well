/**
 * 중2 연립일차방정식의 풀이 — 가감법 ②: 계수를 맞춘 다음 없애기(elimination-scale).
 * 사과(x, 보라 네모)와 배(y, 파랑 동그라미)의 묶음 값: ① 사과 3 + 배 2 = 5800원, ② 사과 1 + 배 1 = 2300원.
 * (사과 1200원, 배 1100원 — 도입 묶음 3500원·2300원과 같은 값)
 * ②를 두 번 사면(양변 × 2) 사과 2 + 배 2 = 4600원. 같은 칸끼리 위아래로 맞춰 두면
 * 똑같이 든 것(사과 2, 배 2)을 덜어 낸 뒤 ①에는 사과 1개만 남는다: 5800 − 4600 = 1200.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Appear, C, Fade, Label, Line, MathLabel, ease, lerp, mix, pulse, r2, seg, stagger, type Color } from "@/anims/kit";

/** 장면 시각(초) */
const T = { bundles: 0, double: 3.5, remove: 8, result: 12, rule: 15.5, end: 19.5 };

export const meta: AnimMeta = {
  title: "② 묶음을 두 번 사서 배의 개수를 맞춘 뒤 덜어 내면 사과 1개만 남아요",
  strand: "algebra",
  duration: T.end,
  chapters: [
    { at: T.bundles, caption: "사과 $3$개와 배 $2$개는 $5800$원, 사과 $1$개와 배 $1$개는 $2300$원이에요." },
    { at: T.double, caption: "배가 $2$개와 $1$개로 달라요. ② 묶음을 두 번 사면 사과 $2$개, 배 $2$개에 $4600$원이에요." },
    { at: T.remove, caption: "이제 배가 $2$개씩 같아요. 위아래에 똑같이 든 사과 $2$개와 배 $2$개를 덜어 내요." },
    { at: T.result, caption: "남은 것은 사과 $1$개, 값은 $5800 - 4600 = 1200$원이에요." },
    { at: T.rule, caption: "묶음을 몇 배로 늘려 없앨 과일의 개수를 같게 맞추면, 빼서 그 과일을 없앨 수 있어요." },
  ],
  still: T.end,
};

/* ───── 자리 ───── */

const SLOT = 40; // 칸 간격
const TRAY_X = 70;
const TRAY_W = 44 + 4 * SLOT;
const TRAY_H = 46;
const colX = (k: number) => TRAY_X + 22 + SLOT * k; // 칸 k의 가운데
const ROW = { one: 82, two: 162, res: 248 };
const NUM_END = 460; // 값·식의 오른쪽 끝(세로 셈처럼 맞춘다)
const APPLE = 14; // 사과 네모 한 변의 절반
const PEAR = 14; // 동그라미 반지름

const PURPLE = C.algebra;
const BLUE = C.function;
const soft = (c: Color) => mix(C.surface, c, 0.35);

type Kind = "apple" | "pear";
/** ① 사과 3 · 배 2(칸 0~4) — 칸 0의 사과만 짝이 없다 */
const ONE: Kind[] = ["apple", "apple", "apple", "pear", "pear"];
/** ②의 처음 두 칸(칸 2, 3)과 두 번째 묶음이 들어갈 칸(1, 4) */
const TWO_FIRST: [number, Kind][] = [
  [2, "apple"],
  [3, "pear"],
];
const TWO_COPY: [number, Kind][] = [
  [1, "apple"],
  [4, "pear"],
];

/** 과일 하나(사과 = 네모, 배 = 동그라미). ghost면 덜어 낸 빈자리(점선) */
function Fruit({ kind, x, y, glow: g = 0, ghost = 0 }: { kind: Kind; x: number; y: number; glow?: number; ghost?: number }) {
  const glow = Math.min(1, g);
  const base = kind === "apple" ? PURPLE : BLUE;
  const stroke = mix(base, C.gold, glow);
  const fill = mix(soft(base), C.goldSoft, glow);
  const solid = 1 - ghost;
  const style = { fill: ghost > 0.001 ? mix(fill, C.surface, ghost) : fill, stroke: mix(stroke, mix(C.surface, base, 0.5), ghost), strokeWidth: 2.2 + 1.2 * glow };
  const dash = ghost > 0.5 ? "4 4" : undefined;
  return (
    <g>
      {kind === "apple" ? (
        <rect x={r2(x - APPLE)} y={r2(y - APPLE)} width={2 * APPLE} height={2 * APPLE} rx={6} strokeDasharray={dash} style={style} />
      ) : (
        <circle cx={r2(x)} cy={r2(y)} r={PEAR} strokeDasharray={dash} style={style} />
      )}
      {/* 꼭지 */}
      <line x1={r2(x)} y1={r2(y - 14)} x2={r2(x + 3)} y2={r2(y - 20)} strokeLinecap="round" opacity={r2(solid)} style={{ stroke: C.inkSoft, strokeWidth: 2 }} />
    </g>
  );
}

function Tray({ y, show = 1 }: { y: number; show?: number }) {
  return (
    <rect
      x={TRAY_X}
      y={r2(y - TRAY_H / 2)}
      width={TRAY_W}
      height={TRAY_H}
      rx={10}
      opacity={r2(show)}
      style={{ fill: C.sunken, stroke: C.line, strokeWidth: 1.5 }}
    />
  );
}

export default function M2SimultaneousFruit({ t }: AnimProps) {
  // 2. 배의 개수가 다르다 → ②를 두 번
  const pearGlow = pulse(t, 3.8, 1.0);
  const copies = TWO_COPY.map((_, i) => stagger(t, 4.9, 0.5, 0.5, i, ease.back));
  const twoLabel = seg(t, 4.9, 5.3);
  const price2 = seg(t, 6.2, 6.6);
  // 3. 같은 칸끼리 짝 → 덜어 내기
  const links = [1, 2, 3, 4].map((_, i) => stagger(t, 8.3, 0.2, 0.4, i));
  const linkOut = 1 - seg(t, 10.4, 10.8);
  const matchGlow = seg(t, 8.3, 8.9) * (1 - seg(t, 9.4, 9.8));
  const ghost = seg(t, 9.4, 10.2);
  // 4. 남은 사과 → 아래 줄로
  const drop = seg(t, 12.3, 13.0, ease.out);
  const subLine = seg(t, 12.4, 12.8);
  const resultNum = seg(t, 13.2, 13.6);
  // 5. 값 → 식
  const toEq = seg(t, 15.8, 16.4);
  const leftoverGlow = pulse(t, 16.8, 1.0);

  const minusX = lerp(NUM_END - 108, NUM_END - 164, toEq);

  return (
    <g strokeLinejoin="round">
      {/* 범례 */}
      <rect x={76} y={11} width={22} height={22} rx={5} style={{ fill: soft(PURPLE), stroke: PURPLE, strokeWidth: 2 }} />
      <MathLabel tex="\text{사과 1개 } x\text{원}" x={106} y={22} size={20} anchor="start" valign="middle" />
      <circle cx={262} cy={22} r={11} style={{ fill: soft(BLUE), stroke: BLUE, strokeWidth: 2 }} />
      <MathLabel tex="\text{배 1개 } y\text{원}" x={281} y={22} size={20} anchor="start" valign="middle" />

      {/* 줄 이름 */}
      <Label x={60} y={ROW.one} anchor="end" size={22}>
        ①
      </Label>
      <Label x={60} y={ROW.two} anchor="end" size={22} opacity={r2(1 - twoLabel)}>
        ②
      </Label>
      <Fade show={twoLabel}>
        <Label x={62} y={ROW.two} anchor="end" size={20} color={C.gold} weight="bold">
          ②×2
        </Label>
      </Fade>

      {/* 묶음 */}
      <Tray y={ROW.one} />
      <Tray y={ROW.two} />
      {ONE.map((kind, k) => (
        <Fruit
          key={`a${k}`}
          kind={kind}
          x={colX(k)}
          y={ROW.one}
          glow={(kind === "pear" ? pearGlow : 0) + (k > 0 ? matchGlow : 0) + (k === 0 ? leftoverGlow : 0)}
          ghost={k > 0 ? ghost : 0}
        />
      ))}
      {TWO_FIRST.map(([k, kind]) => (
        <Fruit key={`b${k}`} kind={kind} x={colX(k)} y={ROW.two} glow={(kind === "pear" ? pearGlow : 0) + matchGlow} ghost={ghost} />
      ))}
      {TWO_COPY.map(([k, kind], i) => (
        <Appear key={`c${k}`} p={copies[i]} dy={0} scale={0.3} origin={[colX(k), ROW.two]}>
          <Fruit kind={kind} x={colX(k)} y={ROW.two} glow={matchGlow} ghost={ghost} />
        </Appear>
      ))}

      {/* 같은 칸끼리 짝(금색 점선) */}
      {[1, 2, 3, 4].map((k, i) => (
        <Line key={`l${k}`} from={[colX(k), ROW.one + 20]} to={[colX(k), ROW.two - 22]} color={C.gold} width={2.2} dashed progress={links[i]} opacity={linkOut} />
      ))}

      {/* 남은 것: 사과 1개 */}
      <Tray y={ROW.res} show={drop} />
      {drop > 0.001 && <Fruit kind="apple" x={colX(0)} y={lerp(ROW.one, ROW.res, drop)} glow={leftoverGlow} />}

      {/* 값(처음) → 식(마지막) — 세로 셈처럼 오른쪽 끝을 맞춘다 */}
      <g opacity={r2(1 - toEq)}>
        <Label x={NUM_END} y={ROW.one} anchor="end" size={24} weight="bold">
          5800원
        </Label>
        <Label x={NUM_END} y={ROW.two} anchor="end" size={24} weight="bold" opacity={r2(1 - price2)}>
          2300원
        </Label>
        <Fade show={price2}>
          <Label x={NUM_END} y={ROW.two} anchor="end" size={24} weight="bold" color={C.gold}>
            4600원
          </Label>
        </Fade>
        <Fade show={resultNum}>
          <Label x={NUM_END} y={ROW.res} anchor="end" size={24} weight="bold" color={PURPLE}>
            1200원
          </Label>
        </Fade>
      </g>
      <Fade show={toEq}>
        <MathLabel tex="3x + 2y = 5800" x={NUM_END} y={ROW.one} size={22} anchor="end" />
        <MathLabel tex="2x + 2y = 4600" x={NUM_END} y={ROW.two} size={22} anchor="end" color={C.gold} />
        <MathLabel tex="x = 1200" x={NUM_END} y={ROW.res} size={22} anchor="end" color={PURPLE} />
      </Fade>
      <Fade show={subLine}>
        <Label x={minusX} y={ROW.two} size={26} weight="bold" anchor="middle">
          −
        </Label>
        <Line from={[minusX - 14, 205]} to={[NUM_END + 4, 205]} color={C.ink} width={2.2} />
      </Fade>
    </g>
  );
}
