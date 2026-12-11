/**
 * 중1 방정식과 등식의 성질 — 양쪽에 똑같이(balance, same on both sides).
 * 왼쪽 접시에 상자 x 2개와 1 g 추 3개, 오른쪽 접시에 1 g 추 9개: 2x + 3 = 9.
 * 한쪽에서만 추를 내리면 저울이 기울고(2x ≠ 9), 오른쪽에서도 똑같이 3개를 내리면 다시 균형(2x = 6),
 * 양쪽을 똑같이 둘로 나눠 한 몫씩만 남겨도 균형 그대로(x = 3). 받침점 위 막대 끝에 기둥으로 접시를 올린 저울이다.
 * 2장의 쉬는 그림(동작 줄이기)에 기운 저울이 그대로 보이도록, 기운 채로 3장에 넘어가 오른쪽 추를 내리며 수평이 된다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { C, Fade, Label, Line, MathLabel, lerp, mix, pulse, r2, seg, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { balance: 0, oneSide: 3, both: 7, divide: 11, sum: 15, end: 18 };

export const meta: AnimMeta = {
  title: "저울 양쪽에 똑같이 하면 균형은 그대로예요",
  strand: "algebra",
  duration: T.end,
  chapters: [
    { at: T.balance, caption: "왼쪽에 상자 $x$ 2개와 1 g 추 3개, 오른쪽에 추 9개. 균형이니 $2x + 3 = 9$예요." },
    { at: T.oneSide, caption: "왼쪽에서만 추 3개를 내리면 저울이 기울어요. 한쪽만 바꾸면 등식이 깨져요." },
    { at: T.both, caption: "오른쪽에서도 똑같이 추 3개를 내리면 다시 균형이에요. $2x = 6$이 돼요." },
    { at: T.divide, caption: "양쪽을 똑같이 둘로 나눠 한 몫씩만 남겨도 균형이에요. $x = 3$이에요." },
    { at: T.sum, caption: "양쪽에 똑같이 빼거나 나누면 균형이 그대로예요. 상자 하나는 3 g이에요." },
  ],
  still: T.end,
};

/* ───── 저울 ───── */

const PIVOT: Pt = [240, 212];
const ARM = 140;
const TILT = (9 * Math.PI) / 180;
const PAN_W = 160;
const PAN_H = 8;
const POST = 14;
const BOX = 38;
const WT = 26;
const ROW = WT + 2;

/** 접시 위에 놓인 물건: 접시 가운데에서 dx, 아래에서 몇 번째 줄(row) */
type Item = { kind: "x" | "1"; dx: number; row: number };

/** 왼쪽: 상자 둘, 추 셋(두 개 위에 하나) */
const LEFT: Item[] = [
  { kind: "x", dx: -52, row: 0 },
  { kind: "x", dx: -12, row: 0 },
  { kind: "1", dx: 28, row: 0 },
  { kind: "1", dx: 57, row: 0 },
  { kind: "1", dx: 42.5, row: 1 },
];
/** 오른쪽: 세 줄 × 3 */
const RIGHT: Item[] = [0, 1, 2].flatMap((row) => [-29, 0, 29].map((dx) => ({ kind: "1" as const, dx, row })));

function Weight({ at, glow = 0 }: { at: Pt; glow?: number }) {
  const [x, y] = at; // 바닥 가운데
  return (
    <g>
      <rect
        x={r2(x - WT / 2)}
        y={r2(y - WT)}
        width={WT}
        height={WT}
        rx={4}
        style={{ fill: mix(C.numberSoft, C.gold, 0.35 * glow), stroke: C.number, strokeWidth: 2 + glow }}
      />
      <MathLabel tex="1" x={x} y={y - WT / 2} size={21} color={C.number} halo={false} valign="middle" />
    </g>
  );
}

function Crate({ at, glow = 0 }: { at: Pt; glow?: number }) {
  const [x, y] = at;
  return (
    <g>
      <rect
        x={r2(x - BOX / 2)}
        y={r2(y - BOX)}
        width={BOX}
        height={BOX}
        rx={5}
        style={{ fill: mix(C.surface, C.algebra, 0.28 + 0.2 * glow), stroke: C.algebra, strokeWidth: 2.5 }}
      />
      <MathLabel tex="x" x={x} y={y - BOX / 2} size={28} color={C.algebra} halo={false} valign="middle" />
    </g>
  );
}

const EQ = {
  start: "\\textcolor{algebra}{2x} + 3 = 9",
  tilt: "\\textcolor{algebra}{2x} \\textcolor{bad}{\\ne} 9",
  minus: "\\textcolor{algebra}{2x} + 3 - \\textcolor{gold}{3} = 9 - \\textcolor{gold}{3}",
  twoX: "\\textcolor{algebra}{2x} = 6",
  half: "\\frac{\\textcolor{algebra}{2x}}{\\textcolor{gold}{2}} = \\frac{6}{\\textcolor{gold}{2}}",
  x: "\\textcolor{algebra}{x} = 3",
};

export default function M1BalanceSameBoth({ t }: AnimProps) {
  // 2. 한쪽에서만 — 왼쪽 추 3개를 들어 올린 채 저울이 기운다(3장까지 그대로)
  const liftOne = seg(t, 3.2, 3.8);
  const eqTilt = seg(t, 3.8, 4.2) - seg(t, 7.2, 7.5);
  // 3. 오른쪽에서도 똑같이 3개 — 저울이 다시 수평이 된다
  const liftRight = seg(t, 7.2, 7.8);
  const tilt = seg(t, 3.6, 4.4) - seg(t, 7.6, 8.4);
  const goneBoth = seg(t, 8.7, 9.2);
  const slideL = seg(t, 9.3, 9.9);
  const eqMinus = seg(t, 7.4, 7.8) - seg(t, 9.9, 10.3);
  const eqTwoX = seg(t, 9.9, 10.3) - seg(t, 11.4, 11.8);
  // 4. 양쪽을 똑같이 둘로
  const divider = seg(t, 11.2, 11.6) - seg(t, 12.6, 13.0);
  const eqHalf = seg(t, 11.4, 11.8) - seg(t, 13.6, 14.1);
  const liftHalf = seg(t, 12.2, 12.9);
  const slideHalf = seg(t, 13.0, 13.6);
  const eqX = seg(t, 13.6, 14.1);
  // 5. 정리
  const shine = pulse(t, 15.4, 0.8);
  const motto = seg(t, 15.6, 16.1);
  const eqStart = 1 - seg(t, 3.8, 4.2);

  const th = TILT * tilt;
  const lEnd: Pt = [PIVOT[0] - ARM * Math.cos(th), PIVOT[1] - ARM * Math.sin(th)];
  const rEnd: Pt = [PIVOT[0] + ARM * Math.cos(th), PIVOT[1] + ARM * Math.sin(th)];
  const panTop = (e: Pt) => e[1] - POST - PAN_H;
  const rowY = (e: Pt, row: number) => panTop(e) - row * ROW;

  // 왼쪽 물건의 자리. 들어 올린 추는 저울과 함께 기울지 않는다(손에 들고 있다)
  const levelTop = PIVOT[1] - POST - PAN_H;
  const leftItems = LEFT.map((it, i) => {
    let dx = it.dx;
    let y = rowY(lEnd, it.row);
    let show = 1;
    let glow = 0;
    if (it.kind === "1") {
      // 기울면 왼쪽 접시가 올라오므로(약 22) 오른쪽보다 높이 든다 — 접시에서 떨어진 것이 보이게
      y = lerp(y, levelTop - it.row * ROW - 56, liftOne);
      show = 1 - goneBoth;
      glow = liftOne;
    } else {
      dx = lerp(it.dx, i === 0 ? -23 : 23, slideL);
      if (i === 0) dx = lerp(dx, 0, slideHalf);
      else {
        y -= 36 * liftHalf;
        show = 1 - liftHalf;
        glow = liftHalf;
      }
    }
    return { kind: it.kind, at: [lEnd[0] + dx, y] as Pt, show, glow };
  });

  // 오른쪽: 맨 위 줄은 3장에서(왼쪽과 똑같이 3개), 가운데 줄은 둘로 나눌 때 내린다. 들어 올린 추는 손에 있어 저울과 함께 움직이지 않는다
  const rightItems = RIGHT.map((it) => {
    const lift = it.row === 2 ? liftRight : it.row === 1 ? liftHalf : 0;
    const gone = it.row === 2 ? goneBoth : it.row === 1 ? liftHalf : 0;
    const y = lerp(rowY(rEnd, it.row), levelTop - it.row * ROW - 36, lift);
    return { kind: it.kind, at: [rEnd[0] + it.dx, y] as Pt, show: 1 - gone, glow: lift };
  });

  const pan = (e: Pt) => (
    <g>
      <Line from={e} to={[e[0], e[1] - POST]} color={C.inkSoft} width={3} />
      <rect x={r2(e[0] - PAN_W / 2)} y={r2(e[1] - POST - PAN_H)} width={PAN_W} height={PAN_H} rx={3} style={{ fill: C.sunken, stroke: C.inkSoft, strokeWidth: 2 }} />
    </g>
  );

  return (
    <g>
      {/* 받침 */}
      <polygon points={`${PIVOT[0]},${PIVOT[1]} ${PIVOT[0] - 26},${PIVOT[1] + 36} ${PIVOT[0] + 26},${PIVOT[1] + 36}`} style={{ fill: C.sunken, stroke: C.inkSoft, strokeWidth: 2 }} />
      <rect x={PIVOT[0] - 62} y={PIVOT[1] + 36} width={124} height={8} rx={3} style={{ fill: C.sunken, stroke: C.inkSoft, strokeWidth: 2 }} />

      {/* 막대와 접시 */}
      <Line from={lEnd} to={rEnd} color={C.ink} width={6} />
      <circle cx={PIVOT[0]} cy={PIVOT[1]} r={6} style={{ fill: C.paper, stroke: C.ink, strokeWidth: 2.5 }} />
      {pan(lEnd)}
      {pan(rEnd)}

      {/* 둘로 나누는 선 */}
      <Fade show={divider}>
        <Line from={[lEnd[0], panTop(lEnd) - 2]} to={[lEnd[0], panTop(lEnd) - 50]} color={C.gold} width={2.5} dashed />
        <Line from={[rEnd[0] - 52, panTop(rEnd) - ROW + 1]} to={[rEnd[0] + 52, panTop(rEnd) - ROW + 1]} color={C.gold} width={2.5} dashed />
      </Fade>

      {[...leftItems, ...rightItems].map((it, i) => (
        <Fade key={i} show={it.show}>
          {it.kind === "x" ? <Crate at={it.at} glow={Math.max(it.glow, shine)} /> : <Weight at={it.at} glow={Math.max(it.glow, shine)} />}
        </Fade>
      ))}

      {/* 식 */}
      <Fade show={eqStart}>
        <MathLabel tex={EQ.start} x={240} y={46} size={32} />
      </Fade>
      <Fade show={eqTilt}>
        <MathLabel tex={EQ.tilt} x={240} y={46} size={32} />
      </Fade>
      <Fade show={eqMinus}>
        <MathLabel tex={EQ.minus} x={240} y={46} size={32} />
      </Fade>
      <Fade show={eqTwoX}>
        <MathLabel tex={EQ.twoX} x={240} y={46} size={32} />
      </Fade>
      <Fade show={eqHalf}>
        <MathLabel tex={EQ.half} x={240} y={46} size={32} />
      </Fade>
      <Fade show={eqX}>
        <MathLabel tex={EQ.x} x={240} y={46} size={32} />
      </Fade>

      <Fade show={motto}>
        <Label x={240} y={276} size={20} color={C.inkSoft}>
          양쪽에 똑같이 하면 균형은 그대로
        </Label>
      </Fade>
    </g>
  );
}
