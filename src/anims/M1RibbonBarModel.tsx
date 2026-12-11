/**
 * 중1 일차방정식의 활용 — 리본 30 cm를 긴 도막이 4 cm 더 길게 두 도막으로 자르기.
 * ① 짧은 도막을 x로 놓으면 긴 도막은 x + 4(보라 x 조각 + 주황 4 조각).
 * ② 두 도막을 이은 막대와 처음 리본 막대의 길이가 같다 → x + (x + 4) = 30.
 * ③ 두 막대에서 4 cm씩 떼면 2x = 26, 반으로 나누면 x = 13.
 * ④ 13 cm·17 cm — 합 30, 차 4로 확인. 마지막엔 막대 두 줄과 식의 양변을 함께 짚는다.
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import { Brace, C, Fade, Label, Line, MathLabel, measureTex, mix, pulse, r2, seg, type Color, type Pt } from "@/anims/kit";

/** 장면 시각(초) */
const T = { pick: 0, equal: 4, solve: 8, check: 12.5, sum: 16, end: 19 };

export const meta: AnimMeta = {
  title: "막대 두 줄이 방정식이 돼요",
  strand: "algebra",
  duration: T.end,
  chapters: [
    { at: T.pick, caption: "짧은 도막을 $x$ cm라 하면 긴 도막은 그보다 4 cm 긴 $(x + 4)$ cm예요." },
    { at: T.equal, caption: "두 도막을 이으면 처음 리본 30 cm와 길이가 같아요. 그래서 $x + (x + 4) = 30$이에요." },
    { at: T.solve, caption: "두 막대에서 4 cm씩 떼면 $x$ 두 개가 26 cm예요. 반으로 나누면 $x = 13$이에요." },
    { at: T.check, caption: "짧은 도막 13 cm, 긴 도막 17 cm. 합이 30 cm, 차가 4 cm라 문제에 맞아요." },
    { at: T.sum, caption: "문장 속 같은 양을 막대 두 줄로 그리면, 그 그림이 곧 방정식이에요." },
  ],
  still: T.end,
};

/* ───── 막대 자리 ───── */

/** 1 cm의 길이 */
const U = 11;
const X0 = 110;
const xAt = (cm: number) => X0 + cm * U;
const TOP = 66;
const BOT = 128;
const BH = 34;
/** 1장에서 긴 도막이 비켜나는 거리 */
const SPLIT = 18;
/** 3장에서 4 cm 조각이 떠나는 거리 */
const AWAY = 26;

/* ───── 식 자리 ───── */

const ES = 30;
const EQ1 = 192;
const EQ2 = 236;
const FOOT = 280;
const REL = ES * 0.28;
const W_EQ = measureTex("=", ES).width;
const LHS1 = "\\textcolor{algebra}{x} + (\\textcolor{algebra}{x} + \\textcolor{number}{4})";
const RHS1 = "\\textcolor{number}{30}";
const W_L1 = measureTex(LHS1, ES).width;
const W_R1 = measureTex(RHS1, ES).width;
/** 첫 식의 등호 가운데 — 식 전체가 가운데(240)에 오게 */
const EQX = 240 - (W_L1 + W_R1 + 2 * REL + W_EQ) / 2 + W_L1 + REL + W_EQ / 2;

/** 등호를 EQX에 맞춘 한 줄 식 */
function EqRow({ lhs, rhs, y, show }: { lhs: string; rhs: string; y: number; show: number }) {
  return (
    <Fade show={show}>
      <MathLabel tex={lhs} x={EQX - W_EQ / 2 - REL} y={y} size={ES} anchor="end" />
      <MathLabel tex="=" x={EQX} y={y} size={ES} />
      <MathLabel tex={rhs} x={EQX + W_EQ / 2 + REL} y={y} size={ES} anchor="start" />
    </Fade>
  );
}

/** 막대 조각 */
function Piece({ x0, x1, y, fill, stroke, opacity = 1 }: { x0: number; x1: number; y: number; fill: Color; stroke?: Color; opacity?: number }) {
  return (
    <rect
      x={r2(x0)}
      y={r2(y - BH / 2)}
      width={r2(Math.max(0, x1 - x0))}
      height={BH}
      rx={4}
      opacity={opacity}
      style={stroke ? { fill, stroke, strokeWidth: 2 } : { fill }}
    />
  );
}

/** 초록 체크 표시 */
function Tick({ at }: { at: Pt }) {
  const [x, y] = at;
  return (
    <polyline
      points={`${r2(x - 8)},${r2(y)} ${r2(x - 2)},${r2(y + 6)} ${r2(x + 9)},${r2(y - 7)}`}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ stroke: C.good, strokeWidth: 3 }}
    />
  );
}

export default function M1RibbonBarModel({ t }: AnimProps) {
  // 1. 리본을 잘라 x와 x + 4로
  const rise = seg(t, 0.3, 1.1);
  const cutMark = seg(t, 1.2, 1.5) - seg(t, 2.0, 2.3);
  const part = seg(t, 1.5, 2.2);
  const unk = seg(t, 2.2, 2.7);
  // 2. 이어 붙이면 30 cm와 같다
  const join = seg(t, 4.2, 4.9);
  const guides = seg(t, 5.0, 5.4) - seg(t, 8.1, 8.4);
  const eq1 = seg(t, 5.5, 6.2);
  // 3. 4 cm씩 떼고 반으로
  const mark = seg(t, 8.2, 8.6) - seg(t, 13.3, 13.6);
  const leave = seg(t, 8.8, 9.6) - seg(t, 12.7, 13.3);
  const to26 = seg(t, 9.4, 9.8) - seg(t, 10.4, 10.8);
  const eq2a = seg(t, 9.4, 9.9) - seg(t, 10.8, 11.3);
  const half = seg(t, 10.2, 10.6) - seg(t, 12.7, 13.0);
  const to13 = seg(t, 10.4, 10.8) - seg(t, 12.8, 13.2);
  const eq2b = seg(t, 10.8, 11.3);
  // 4. 확인
  const braceLong = seg(t, 2.6, 3.1) - seg(t, 8.6, 8.9);
  const braceNum = seg(t, 13.5, 14.0);
  const chk1 = seg(t, 14.2, 14.7) - seg(t, 16.1, 16.4);
  const chk2 = seg(t, 14.6, 15.1) - seg(t, 16.1, 16.4);
  // 5. 막대 두 줄 = 방정식의 양변
  const motto = seg(t, 16.4, 16.8);
  const hiTop = pulse(t, 17.0, 0.9);
  const hiBot = pulse(t, 17.7, 0.9);

  const topY = BOT + (TOP - BOT) * rise;
  const dx = SPLIT * (part - join);
  const away = AWAY * leave;
  const xFill = mix(C.goldSoft, C.algebraSoft, unk);
  const xStroke = mix(C.gold, C.algebra, unk);
  // 처음 리본(아래 막대)의 오른쪽 끝 — 4 cm 조각이 떠나면 26 cm로 줄어든다
  const botRight = xAt(30) - 4 * U * leave;

  return (
    <g>
      {/* 줄 이름 */}
      <Fade show={unk}>
        <Label x={100} y={TOP} size={18} color={C.inkSoft} anchor="end">
          두 도막
        </Label>
      </Fade>
      <Label x={100} y={BOT} size={18} color={C.inkSoft} anchor="end">
        처음 리본
      </Label>

      {/* 강조 테두리(5장) */}
      <Fade show={hiTop}>
        <rect x={xAt(0) - 7} y={TOP - BH / 2 - 7} width={30 * U + 14} height={BH + 14} rx={9} style={{ fill: "none", stroke: C.brand, strokeWidth: 3 }} />
      </Fade>
      <Fade show={hiBot}>
        <rect x={xAt(0) - 7} y={BOT - BH / 2 - 7} width={30 * U + 14} height={BH + 14} rx={9} style={{ fill: "none", stroke: C.brand, strokeWidth: 3 }} />
      </Fade>

      {/* 아래: 처음 리본 30 cm */}
      <Piece x0={xAt(0)} x1={xAt(26)} y={BOT} fill={C.goldSoft} />
      <Piece x0={xAt(26) + away} x1={xAt(30) + away} y={BOT} fill={mix(C.goldSoft, C.gold, 0.25 * mark)} opacity={1 - leave} />
      <rect x={xAt(0)} y={BOT - BH / 2} width={r2(botRight - xAt(0))} height={BH} rx={4} style={{ fill: "none", stroke: C.gold, strokeWidth: 2 }} />
      <Fade show={mark * (1 - leave)}>
        <Line from={[xAt(26), BOT - BH / 2]} to={[xAt(26), BOT + BH / 2]} color={C.gold} width={2} dashed />
      </Fade>
      <Fade show={mark}>
        <rect x={r2(xAt(26) + away)} y={BOT - BH / 2} width={4 * U} height={BH} rx={4} opacity={1 - leave} style={{ fill: "none", stroke: C.gold, strokeWidth: 2 }} />
        <MathLabel tex="4" x={xAt(28) + away} y={BOT} size={22} color={C.number} opacity={1 - leave} />
      </Fade>
      <Fade show={half}>
        <Line from={[xAt(13), TOP - BH / 2 - 4]} to={[xAt(13), BOT + BH / 2 + 4]} color={C.good} width={2} dashed />
      </Fade>
      <Fade show={1 - to26 - to13}>
        <Label x={xAt(15)} y={BOT} size={20} color={C.number} halo={false} weight="bold">
          30 cm
        </Label>
      </Fade>
      <Fade show={to26}>
        <Label x={xAt(13)} y={BOT} size={20} color={C.number} halo={false} weight="bold">
          26 cm
        </Label>
      </Fade>
      <Fade show={to13}>
        <Label x={xAt(6.5)} y={BOT} size={20} color={C.number} halo={false} weight="bold">
          13 cm
        </Label>
        <Label x={xAt(19.5)} y={BOT} size={20} color={C.number} halo={false} weight="bold">
          13 cm
        </Label>
      </Fade>

      {/* 위: 두 도막(처음엔 리본을 그대로 들어 올린 모습) */}
      <Fade show={rise > 0 ? 1 : 0}>
        <Piece x0={xAt(0)} x1={xAt(13)} y={topY} fill={xFill} stroke={xStroke} />
        <Piece x0={xAt(13) + dx} x1={xAt(26) + dx} y={topY} fill={xFill} stroke={xStroke} />
        <Piece x0={xAt(26) + dx + away} x1={xAt(30) + dx + away} y={topY} fill={C.goldSoft} stroke={C.gold} opacity={1 - leave} />
        {/* 자르기 전에는 한 줄 리본으로 보이게 조각 사이 선을 덮는다 */}
        <Fade show={1 - part}>
          <rect x={xAt(13) - 3} y={r2(topY - BH / 2 + 2)} width={6} height={BH - 4} style={{ fill: C.goldSoft }} />
          <rect x={xAt(26) - 3} y={r2(topY - BH / 2 + 2)} width={6} height={BH - 4} style={{ fill: C.goldSoft }} />
        </Fade>
      </Fade>
      <Fade show={cutMark}>
        <Line from={[xAt(13), TOP - BH / 2 - 10]} to={[xAt(13), TOP + BH / 2 + 10]} color={C.gold} width={2.4} dashed />
      </Fade>
      <Fade show={unk}>
        <MathLabel tex="x" x={xAt(6.5)} y={TOP} size={26} color={C.algebra} />
        <MathLabel tex="x" x={xAt(19.5) + dx} y={TOP} size={26} color={C.algebra} />
        <MathLabel tex="4" x={xAt(28) + dx + away} y={TOP} size={22} color={C.number} opacity={1 - leave} />
      </Fade>

      {/* 긴 도막 = x + 4, 나중엔 13 cm·17 cm */}
      <Fade show={braceLong}>
        <Brace from={[xAt(30) + dx - 2, TOP - BH / 2 - 5]} to={[xAt(13) + dx + 2, TOP - BH / 2 - 5]} depth={9} color={C.inkSoft} tex="x + 4" labelSize={20} />
      </Fade>
      <Fade show={braceNum}>
        <Brace from={[xAt(13) - 2, TOP - BH / 2 - 5]} to={[xAt(0) + 2, TOP - BH / 2 - 5]} depth={9} color={C.inkSoft} label="13 cm" labelSize={19} />
        <Brace from={[xAt(30) - 2, TOP - BH / 2 - 5]} to={[xAt(13) + 2, TOP - BH / 2 - 5]} depth={9} color={C.inkSoft} label="17 cm" labelSize={19} />
      </Fade>

      {/* 길이가 같다 */}
      <Fade show={guides}>
        <Line from={[xAt(0), TOP - BH / 2 - 4]} to={[xAt(0), BOT + BH / 2 + 4]} color={C.good} width={2} dashed />
        <Line from={[xAt(30), TOP - BH / 2 - 4]} to={[xAt(30), BOT + BH / 2 + 4]} color={C.good} width={2} dashed />
      </Fade>

      {/* 식 */}
      <Fade show={hiTop}>
        <rect x={r2(EQX - W_EQ / 2 - REL - W_L1 - 8)} y={EQ1 - 22} width={r2(W_L1 + 16)} height={44} rx={8} style={{ fill: C.brandSoft }} />
      </Fade>
      <Fade show={hiBot}>
        <rect x={r2(EQX + W_EQ / 2 + REL - 8)} y={EQ1 - 22} width={r2(W_R1 + 16)} height={44} rx={8} style={{ fill: C.brandSoft }} />
      </Fade>
      <EqRow lhs={LHS1} rhs={RHS1} y={EQ1} show={eq1} />
      <EqRow lhs="\textcolor{algebra}{2x}" rhs="\textcolor{number}{26}" y={EQ2} show={eq2a} />
      <EqRow lhs="\textcolor{algebra}{x}" rhs="\textcolor{number}{13}" y={EQ2} show={eq2b} />

      {/* 확인 */}
      <Fade show={chk1}>
        <MathLabel tex="13 + 17 = 30" x={150} y={FOOT} size={22} />
        <Tick at={[228, FOOT]} />
      </Fade>
      <Fade show={chk2}>
        <MathLabel tex="17 - 13 = 4" x={326} y={FOOT} size={22} />
        <Tick at={[400, FOOT]} />
      </Fade>
      <Fade show={motto}>
        <Label x={240} y={FOOT} size={20} color={C.inkSoft}>
          막대 두 줄 = 방정식의 양변
        </Label>
      </Fade>
    </g>
  );
}
