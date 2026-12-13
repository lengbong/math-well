/**
 * 고3 벡터의 내적 — 그림자 길이에 길이를 곱하기(shadow, 내적의 정의를 말로 쓰기 바로 앞).
 * 도입의 썰매: 썰매가 가는 쪽 a(파랑, 길이 4), 줄이 당기는 힘 b(주황, 길이 5 = (3, 4)).
 * 위에서 수직으로 비추면 b의 그림자(초록)가 a의 직선 위에 생긴다 — 길이 |b| cos θ = 3.
 * 1) 썰매는 a 쪽으로만, 줄은 b처럼 비스듬히.
 * 2) 수직으로 비춘 그림자(초록) = 앞으로 가는 몫.
 * 3) 직각삼각형: 그림자 = 빗변 × cos = 5 × 3/5 = 3.
 * 4) 줄을 눕히면 그림자가 길어지고, 세우면 짧아진다.
 * 5) 내적 a · b = |a| × (그림자) = 4 × 3 = 12.
 * kit의 MathLabel에는 \vec이 없어서 벡터 이름 위의 화살표는 직접 그린다(VecLine).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import {
  Arrow,
  C,
  Fade,
  MathLabel,
  RightAngle,
  alpha,
  arcPath,
  lerp,
  measureTex,
  mix,
  seg,
  type Pt,
} from "@/anims/kit";

/** 장면 시각(초) */
const T = { pull: 0, shadow: 3.5, cos: 7.5, turn: 11.5, dot: 15.5, end: 19.5 };

export const meta: AnimMeta = {
  title:
    "썰매를 비스듬히 끄는 힘을 위에서 비추면 썰매가 가는 쪽에 그림자가 생기고, 그 길이 |b|cos θ에 |a|를 곱한 수가 내적이에요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    {
      at: T.pull,
      caption:
        "썰매는 파란 $\\vec{a}$ 쪽으로만 가는데, 줄은 주황 $\\vec{b}$처럼 비스듬히 당겨요.",
    },
    {
      at: T.shadow,
      caption:
        "위에서 수직으로 빛을 비추면 $\\vec{b}$의 그림자(초록)가 $\\vec{a}$ 위에 생겨요. 앞으로 가는 몫이에요.",
    },
    {
      at: T.cos,
      caption:
        "직각삼각형에서 그림자는 빗변 × cos이라 $|\\vec{b}|\\cos\\theta = 5 \\times \\frac{3}{5} = 3$이에요.",
    },
    {
      at: T.turn,
      caption:
        "줄을 눕혀 $\\theta$가 작아지면 그림자가 길어지고, 세워서 커지면 짧아져요.",
    },
    {
      at: T.dot,
      caption:
        "그림자 길이에 $|\\vec{a}|$를 곱한 수가 내적 $\\vec{a} \\cdot \\vec{b}$예요. 여기서는 $4 \\times 3 = 12$예요.",
    },
  ],
  still: T.end,
};

/* ───── 자리 ───── */

const U = 38; // 한 칸
const O: Pt = [110, 196];
const GY = O[1];
const A_LEN = 4;
const B_LEN = 5;
const TH0 = Math.atan2(4, 3); // b = (3, 4)
const DEG = Math.PI / 180;
const pAtip: Pt = [O[0] + U * A_LEN, GY];

/* ───── 벡터 이름 ───── */

const TALL = /[A-Zbdfhklt]/;

/** 수식 조각을 한 줄로 잇고, vec인 조각(글자 하나)에만 위에 작은 화살표를 얹는다 */
function VecLine({
  parts,
  x,
  y,
  size = 22,
  color = C.ink,
  anchor = "middle",
  opacity,
}: {
  parts: { tex: string; vec?: boolean; color?: string }[];
  x: number;
  y: number;
  size?: number;
  color?: string;
  anchor?: "start" | "middle" | "end";
  opacity?: number;
}) {
  if (opacity !== undefined && opacity <= 0.001) return null;
  const gap = size * 0.04;
  const widths = parts.map((p) => measureTex(p.tex, size).width);
  const total =
    widths.reduce((s, w) => s + w, 0) + gap * 2 * (parts.length - 1);
  const start =
    anchor === "middle" ? x - total / 2 : anchor === "end" ? x - total : x;
  return (
    <g opacity={opacity}>
      {parts.map((p, i) => {
        const left =
          start + widths.slice(0, i).reduce((s, w) => s + w, 0) + gap * 2 * i;
        const c = p.color ?? color;
        const top = y + 0.25 * size - (TALL.test(p.tex) ? 0.7 : 0.45) * size;
        return (
          <g key={i}>
            <MathLabel
              tex={p.tex}
              x={left}
              y={y}
              size={size}
              anchor="start"
              color={c}
              halo
            />
            {p.vec && (
              <Arrow
                from={[left + size * 0.1 - 1, top - 4]}
                to={[left + widths[i] + size * 0.1 + 3, top - 4]}
                color={c}
                width={1.6}
                headSize={6}
                halo
              />
            )}
          </g>
        );
      })}
    </g>
  );
}

/* ───── 썰매 ───── */

function Sled() {
  // 썰매 앞코가 O(줄을 맨 곳)
  const [x, y] = O;
  return (
    <g>
      <rect
        x={x - 56}
        y={y - 24}
        width={50}
        height={17}
        rx={3}
        style={{
          fill: mix(C.paper, C.numberSoft, 0.6),
          stroke: C.inkSoft,
          strokeWidth: 2,
        }}
      />
      <path
        d={`M${x - 62} ${y - 2} L${x - 10} ${y - 2} Q${x} ${y - 2} ${x} ${y - 12}`}
        fill="none"
        strokeLinecap="round"
        style={{ stroke: C.inkSoft, strokeWidth: 2.5 }}
      />
      {[x - 50, x - 14].map((lx) => (
        <line
          key={lx}
          x1={lx}
          x2={lx}
          y1={y - 7}
          y2={y - 2}
          style={{ stroke: C.inkSoft, strokeWidth: 2 }}
        />
      ))}
    </g>
  );
}

export default function H3SledShadowDot({ t }: AnimProps) {
  // 1장
  const aGrow = seg(t, 0.4, 1.6);
  const aName = seg(t, 1.5, 1.9);
  const bGrow = seg(t, 2.0, 3.0);
  const bName = seg(t, 2.8, 3.2);
  // 2장
  const rays = seg(t, 3.6, 4.0);
  const drop = seg(t, 4.1, 5.1);
  const shadowGrow = seg(t, 5.2, 6.4);
  // 3장
  const rightMark = seg(t, 7.7, 8.0);
  const arc = seg(t, 8.0, 8.4);
  const bLen = seg(t, 8.5, 8.9);
  const greenNum = seg(t, 9.4, 10.0);
  // 4장: 줄 돌리기
  const turn1 = seg(t, 11.8, 13.0);
  const turn2 = seg(t, 13.3, 14.9);
  // 5장
  const turn3 = seg(t, 15.6, 16.4);
  const aLen = seg(t, 16.8, 17.2);
  const eq1 = seg(t, 17.3, 17.9);
  const eq2 = seg(t, 18.2, 18.8);

  const th =
    turn3 > 0
      ? lerp(72 * DEG, TH0, turn3)
      : turn2 > 0
        ? lerp(25 * DEG, 72 * DEG, turn2)
        : lerp(TH0, 25 * DEG, turn1);
  const tip: Pt = [
    O[0] + U * B_LEN * Math.cos(th),
    GY - U * B_LEN * Math.sin(th),
  ];
  const foot: Pt = [tip[0], GY];
  const shadowEnd: Pt = [lerp(O[0], foot[0], shadowGrow), GY];
  const bMid: Pt = [(O[0] + tip[0]) / 2, (GY + tip[1]) / 2];
  // b의 왼쪽 위(법선) 방향
  const nrm: Pt = [-Math.sin(th), -Math.cos(th)];

  // 초록 이름표: 3장·5장은 "= 3"까지, 4장은 식만
  const generic = seg(t, 11.5, 11.8) * (1 - seg(t, 16.4, 16.7));
  const withNum = greenNum * (1 - seg(t, 11.5, 11.8)) + seg(t, 16.4, 16.8);
  const greenX = (O[0] + foot[0]) / 2;

  const snow = mix(C.paper, C.sunken, 0.7);
  const arcR = 24;

  return (
    <g>
      {/* 눈밭 */}
      <rect x={0} y={GY} width={480} height={300 - GY} style={{ fill: snow }} />
      <line
        x1={0}
        x2={480}
        y1={GY}
        y2={GY}
        style={{ stroke: C.inkFaint, strokeWidth: 2 }}
      />

      {/* 2장: 위에서 내리쬐는 빛 */}
      <g opacity={rays}>
        {[150, 224, 290].map((x) => (
          <Arrow
            key={x}
            from={[x, 6]}
            to={[x, 30]}
            color={C.gold}
            width={2}
            headSize={7}
            dashed
          />
        ))}
      </g>
      <Arrow
        from={tip}
        to={foot}
        color={C.gold}
        width={2}
        head="none"
        dashed
        progress={drop}
      />

      <Sled />

      {/* 그림자(초록) — a의 직선 위 */}
      {shadowGrow > 0 && (
        <line
          x1={O[0]}
          x2={shadowEnd[0]}
          y1={GY}
          y2={GY}
          strokeLinecap="butt"
          style={{ stroke: C.geometry, strokeWidth: 9 }}
        />
      )}

      {/* a, b */}
      <Arrow
        from={O}
        to={pAtip}
        color={C.function}
        width={3}
        progress={aGrow}
      />
      <Arrow from={O} to={tip} color={C.number} width={3.5} progress={bGrow} />

      {/* 3장: 직각, 각 */}
      <g opacity={rightMark}>
        <RightAngle at={foot} u={O} v={tip} size={10} color={C.inkSoft} />
      </g>
      <g opacity={arc}>
        <path
          d={arcPath(O, arcR, 0, th)}
          fill="none"
          style={{ stroke: C.inkSoft, strokeWidth: 1.8 }}
        />
        <MathLabel
          tex="\theta"
          x={O[0] + (arcR + 14) * Math.cos(th / 2)}
          y={GY - (arcR + 14) * Math.sin(th / 2)}
          size={20}
          color={C.inkSoft}
          halo
        />
      </g>

      {/* 이름표 */}
      <VecLine
        parts={[{ tex: "a", vec: true }]}
        x={pAtip[0] + 10}
        y={GY - 2}
        anchor="start"
        color={C.function}
        opacity={aName}
      />
      <VecLine
        parts={[{ tex: "b", vec: true }]}
        x={bMid[0] + nrm[0] * 22}
        y={bMid[1] + nrm[1] * 22}
        color={C.number}
        opacity={bName * (1 - bLen)}
      />
      <VecLine
        parts={[{ tex: "|" }, { tex: "b", vec: true }, { tex: "| = 5" }]}
        x={bMid[0] + nrm[0] * 18}
        y={bMid[1] + nrm[1] * 18}
        anchor="end"
        color={C.number}
        opacity={bLen}
      />
      <VecLine
        parts={[
          { tex: "|" },
          { tex: "b", vec: true },
          { tex: "|\\cos\\theta" },
        ]}
        x={greenX}
        y={GY + 26}
        color={C.geometry}
        opacity={generic}
      />
      <VecLine
        parts={[
          { tex: "|" },
          { tex: "b", vec: true },
          { tex: "|\\cos\\theta = 3" },
        ]}
        x={greenX}
        y={GY + 26}
        color={C.geometry}
        opacity={withNum}
      />

      {/* 5장: |a| = 4, 내적 */}
      <VecLine
        parts={[{ tex: "|" }, { tex: "a", vec: true }, { tex: "| = 4" }]}
        x={(O[0] + pAtip[0]) / 2}
        y={GY + 62}
        color={C.function}
        opacity={aLen}
      />
      <g opacity={eq1}>
        <rect
          x={282}
          y={36}
          width={188}
          height={86}
          rx={10}
          style={{
            fill: alpha(C.surface, 0.9),
            stroke: C.line,
            strokeWidth: 1.5,
          }}
        />
        <VecLine
          parts={[
            { tex: "a", vec: true, color: C.function },
            { tex: "\\;\\cdot\\;" },
            { tex: "b", vec: true, color: C.number },
            { tex: "\\;= |" },
            { tex: "a", vec: true, color: C.function },
            { tex: "| \\times\\;" },
            { tex: "3", color: C.geometry },
          ]}
          x={376}
          y={64}
        />
      </g>
      <Fade show={eq2}>
        <MathLabel
          tex="= 4 \times 3 = 12"
          x={376}
          y={100}
          size={22}
          color={C.ink}
          halo
        />
      </Fade>
    </g>
  );
}
