/**
 * 고3 벡터 — 더하기 = 화살표 이어 붙이기(add, 덧셈 규칙을 말로 쓰기 바로 앞).
 * 도입의 배 이야기와 같은 수: 배가 젓는 만큼 a = 오른쪽 4칸(파랑), 물이 미는 만큼 b = 위로 3칸(주황),
 * 결과 a + b는 초록(위젯 H3VecArrowChain과 같은 색).
 * 1) 물이 멈춰 있다면 배는 a만큼 간다.
 * 2) 물살이 b만큼 떠민다 — a의 끝에 b를 이어 붙인다.
 * 3) 두 움직임이 함께 일어나면 배는 처음부터 초록 a + b를 따라 비스듬히 간다.
 * 4) b를 먼저, a를 나중에 가도(점선) 같은 곳 — 초록은 평행사변형의 대각선.
 * 5) 직각삼각형이라 초록의 길이는 √(4² + 3²) = 5, 4 + 3 = 7이 아니다.
 * kit의 MathLabel에는 \vec이 없어서 벡터 이름은 글자 위에 작은 화살표를 직접 얹는다(VecName).
 */
import type { AnimMeta, AnimProps } from "@/content/types";
import {
  Arrow,
  C,
  Dot,
  Fade,
  MathLabel,
  RightAngle,
  alpha,
  lerpPoint,
  measureTex,
  mix,
  pts,
  r2,
  seg,
  type Pt,
} from "@/anims/kit";

/** 장면 시각(초) */
const T = { row: 0, drift: 3.5, real: 7, swap: 10.5, len: 14, end: 18 };

export const meta: AnimMeta = {
  title:
    "배가 오른쪽으로 4칸 젓는 화살표와 물이 위로 3칸 미는 화살표를 이어 붙이면 실제로 간 길이 되고, 그 길이는 7이 아니라 5예요",
  strand: "geometry",
  duration: T.end,
  chapters: [
    {
      at: T.row,
      caption:
        "물이 멈춰 있다면 배는 파란 화살표 $\\vec{a}$만큼, 오른쪽으로 4칸 가요.",
    },
    {
      at: T.drift,
      caption:
        "강물은 배를 주황 화살표 $\\vec{b}$만큼 위로 3칸 떠밀어요. $\\vec{a}$의 끝에 $\\vec{b}$를 이어 붙여요.",
    },
    {
      at: T.real,
      caption:
        "두 움직임이 함께 일어나면 배는 처음부터 초록 화살표 $\\vec{a} + \\vec{b}$를 따라 비스듬히 가요.",
    },
    {
      at: T.swap,
      caption:
        "$\\vec{b}$를 먼저 가고 $\\vec{a}$를 나중에 가도(점선) 같은 곳에 닿아요. 초록은 평행사변형의 대각선이에요.",
    },
    {
      at: T.len,
      caption:
        "세 화살표가 직각삼각형을 이뤄 초록의 길이는 $\\sqrt{4^2 + 3^2} = 5$예요. $4 + 3 = 7$이 아니에요.",
    },
  ],
  still: T.end,
};

/* ───── 자리 ───── */

const U = 56; // 한 칸
const OX = 64;
const OY = 252;
const G = (x: number, y: number): Pt => [OX + U * x, OY - U * y];
const pO = G(0, 0);
const pA = G(4, 0); // a의 끝
const pAB = G(4, 3); // a + b의 끝
const pB = G(0, 3); // b를 먼저 갔을 때
const LEFT_BANK = OX;
const RIGHT_BANK = OX + 4 * U;

/* ───── 벡터 이름 ───── */

const TALL = /[A-Zbdfhklt]/;

/** 글자 위에 작은 화살표를 얹은 벡터 이름. parts의 글자 하나짜리 소문자에만 화살표를 얹는다 */
function VecName({
  parts,
  x,
  y,
  color,
  size = 24,
  opacity,
}: {
  parts: string[];
  x: number;
  y: number;
  color: string;
  size?: number;
  opacity?: number;
}) {
  const gap = size * 0.22;
  const widths = parts.map((p) => measureTex(p, size).width);
  const total =
    widths.reduce((s, w) => s + w, 0) + gap * 2 * (parts.length - 1);
  const start = x - total / 2;
  const items = parts.map((p, i) => ({
    p,
    left: start + widths.slice(0, i).reduce((s, w) => s + w, 0) + gap * 2 * i,
    w: widths[i],
  }));
  return (
    <g opacity={opacity}>
      {items.map(({ p, left, w }, i) => {
        const isVec = /^[a-z]$/.test(p);
        const top = y + 0.25 * size - (TALL.test(p) ? 0.7 : 0.45) * size;
        const ay = top - 4;
        const shift = size * 0.08; // 기울임 글자라 화살표를 조금 오른쪽으로
        return (
          <g key={i}>
            <MathLabel
              tex={p}
              x={left}
              y={y}
              size={size}
              anchor="start"
              color={color}
              halo
            />
            {isVec && (
              <Arrow
                from={[left + shift - 1, ay]}
                to={[left + w + shift + 3, ay]}
                color={color}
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

/* ───── 배 ───── */

function Boat({ at, opacity }: { at: Pt; opacity: number }) {
  if (opacity <= 0.001) return null;
  const [x, y] = at;
  const hull = pts(
    [
      [x - 17, y - 3],
      [x + 18, y - 3],
      [x + 11, y + 6],
      [x - 13, y + 6],
    ].map(([a, b]) => [r2(a), r2(b)] as Pt),
  );
  return (
    <g opacity={opacity}>
      <polygon
        points={hull}
        strokeLinejoin="round"
        style={{ fill: C.surface, stroke: C.inkSoft, strokeWidth: 2 }}
      />
      <rect
        x={r2(x - 9)}
        y={r2(y - 12)}
        width={12}
        height={9}
        rx={2}
        style={{ fill: C.surface, stroke: C.inkSoft, strokeWidth: 2 }}
      />
    </g>
  );
}

/** 물살 표시(위로 향한 꺾쇠) */
function Chevron({ at, opacity }: { at: Pt; opacity: number }) {
  const [x, y] = at;
  return (
    <polyline
      points={pts([
        [x - 7, y + 4],
        [x, y - 4],
        [x + 7, y + 4],
      ])}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity={opacity}
      style={{ stroke: alpha(C.function, 0.45), strokeWidth: 2.5 }}
    />
  );
}

export default function H3BoatRiverArrows({ t }: AnimProps) {
  // 1장: a만큼 젓기
  const rowP = seg(t, 0.5, 2.8);
  const aName = seg(t, 2.5, 3.0);
  // 2장: 물살이 b만큼
  const flow = seg(t, 3.5, 3.9);
  const driftP = seg(t, 3.9, 6.2);
  const bName = seg(t, 5.9, 6.4);
  // 3장: 동시에 — 초록 a + b
  const swapBoat = 7.35;
  const realP = seg(t, 7.8, 10.0);
  const gName = seg(t, 9.8, 10.2);
  // 4장: 순서를 바꿔도
  const bFirst = seg(t, 10.8, 12.0);
  const aSecond = seg(t, 12.0, 13.2);
  const para = seg(t, 13.1, 13.7);
  // 5장: 길이
  const right = seg(t, 14.3, 14.7);
  const lens = seg(t, 14.5, 14.9);
  const eq1 = seg(t, 15.0, 15.6);
  const eq2 = seg(t, 15.9, 16.5);

  // 배: 3장 전에는 a → b 길로, 그다음에는 초록 길로
  const chainBoat: Pt =
    driftP > 0 ? lerpPoint(pA, pAB, driftP) : lerpPoint(pO, pA, rowP);
  const boatAt: Pt = t < swapBoat ? chainBoat : lerpPoint(pO, pAB, realP);
  // 4장부터는 화살표를 보도록 배를 흐리게
  const boatOpacity =
    (t < swapBoat ? 1 - seg(t, 7.0, swapBoat) : seg(t, swapBoat, 7.7)) *
    (1 - 0.7 * seg(t, 10.6, 11.0));

  const land = mix(C.paper, C.sunken, 0.8);
  const water = mix(C.paper, C.functionSoft, 0.55);

  return (
    <g>
      {/* 땅과 강 */}
      <rect x={0} y={0} width={LEFT_BANK} height={300} style={{ fill: land }} />
      <rect
        x={RIGHT_BANK}
        y={0}
        width={480 - RIGHT_BANK}
        height={300}
        style={{ fill: land }}
      />
      <rect
        x={LEFT_BANK}
        y={0}
        width={RIGHT_BANK - LEFT_BANK}
        height={300}
        style={{ fill: water }}
      />
      {/* 모눈(한 칸) */}
      <g style={{ stroke: alpha(C.function, 0.22), strokeWidth: 1 }}>
        {[1, 2, 3].map((k) => (
          <line
            key={`v${k}`}
            x1={OX + U * k}
            x2={OX + U * k}
            y1={r2(OY + 0.5 * U)}
            y2={r2(OY - 3.6 * U)}
          />
        ))}
        {[0, 1, 2, 3].map((k) => (
          <line
            key={`h${k}`}
            x1={LEFT_BANK}
            x2={RIGHT_BANK}
            y1={OY - U * k}
            y2={OY - U * k}
          />
        ))}
      </g>
      <line
        x1={LEFT_BANK}
        x2={LEFT_BANK}
        y1={0}
        y2={300}
        style={{ stroke: C.inkFaint, strokeWidth: 2 }}
      />
      <line
        x1={RIGHT_BANK}
        x2={RIGHT_BANK}
        y1={0}
        y2={300}
        style={{ stroke: C.inkFaint, strokeWidth: 2 }}
      />
      {/* 물살 */}
      {[0.5, 1.5, 2.5, 3.5].map((k) => (
        <Chevron key={k} at={[OX + U * k, 26]} opacity={flow} />
      ))}

      {/* 4장: 평행사변형 */}
      <polygon
        points={pts([pO, pA, pAB, pB])}
        opacity={para}
        style={{ fill: alpha(C.geometrySoft, 0.55) }}
      />

      <Boat at={boatAt} opacity={boatOpacity} />
      <Dot at={pO} r={4.5} color={C.ink} />

      {/* 4장: b 먼저, a 나중(점선) */}
      <Arrow
        from={pO}
        to={pB}
        color={C.number}
        width={3}
        dashed
        progress={bFirst}
      />
      <Arrow
        from={pB}
        to={pAB}
        color={C.function}
        width={3}
        dashed
        progress={aSecond}
      />
      <VecName
        parts={["b"]}
        x={40}
        y={168}
        color={C.number}
        opacity={seg(t, 11.6, 12.0)}
      />
      <VecName
        parts={["a"]}
        x={(pB[0] + pAB[0]) / 2}
        y={62}
        color={C.function}
        opacity={seg(t, 12.8, 13.2)}
      />

      {/* 1·2장: a, b */}
      <Arrow from={pO} to={pA} color={C.function} width={3.5} progress={rowP} />
      <Arrow
        from={pA}
        to={pAB}
        color={C.number}
        width={3.5}
        progress={driftP}
      />
      {/* 3장: a + b */}
      <Arrow from={pO} to={pAB} color={C.geometry} width={4} progress={realP} />

      <VecName
        parts={["a"]}
        x={(pO[0] + pA[0]) / 2}
        y={OY + 24}
        color={C.function}
        opacity={aName}
      />
      <VecName
        parts={["b"]}
        x={RIGHT_BANK + 22}
        y={168}
        color={C.number}
        opacity={bName}
      />
      <VecName
        parts={["a", "+", "b"]}
        x={142}
        y={140}
        color={C.geometry}
        opacity={gName}
      />

      {/* 5장: 직각과 길이 */}
      <g opacity={right}>
        <RightAngle at={pA} u={pO} v={pAB} size={22} color={C.inkSoft} />
      </g>
      <Fade show={lens}>
        <MathLabel
          tex="4"
          x={(pO[0] + pA[0]) / 2 + 20}
          y={OY - 16}
          size={22}
          color={C.function}
          halo
        />
        <MathLabel
          tex="3"
          x={RIGHT_BANK - 16}
          y={176}
          size={22}
          anchor="end"
          color={C.number}
          halo
        />
      </Fade>
      <Fade show={eq1}>
        <MathLabel
          tex="\sqrt{4^2 + 3^2} = 5"
          x={470}
          y={40}
          size={24}
          anchor="end"
          color={C.geometry}
          halo
        />
      </Fade>
      <Fade show={eq2}>
        <MathLabel
          tex="5 \ne 4 + 3"
          x={470}
          y={78}
          size={22}
          anchor="end"
          color={C.inkSoft}
          halo
        />
      </Fade>
    </g>
  );
}
