/**
 * 길잡이 두더지 '파고'. 헤드램프를 쓴 탐험가 두더지(갈색 배 모양 몸, 크림색 배,
 * 청록 헬멧과 금빛 램프, 분홍 코, 작은 삽).
 *
 * - `PagoFigure`: 다른 SVG 안에 넣는 <g>. 기준점은 발 아래 가운데(빼꼼이면 칸 아래 가장자리).
 * - `Pago`: 혼자 쓰는 <svg>(앱 화면의 20~160px). 32px보다 작으면 자잘한 것을 뺀다.
 *
 * 기본 방향은 왼쪽을 본다(삽은 오른손, 빈손은 왼쪽). flip이면 오른쪽을 본다.
 */
import type { Mood, Pose } from "@/content/types";
import { Sparkle } from "./face";
import { FACE, GLINT, MOLE, T } from "./palette";

export interface PagoFigureProps {
  /** 기준점 [x, y] — 발 아래 가운데(peek이면 가장자리 위의 점). x, y로 따로 줘도 된다 */
  position?: readonly [number, number];
  x?: number;
  y?: number;
  scale?: number;
  mood?: Mood;
  pose?: Pose;
  /** 좌우 뒤집기. 기본은 왼쪽(−x)을 보고, 뒤집으면 오른쪽을 본다 */
  flip?: boolean;
  /** 아주 작게 그릴 때: 삽·발톱·볼·반짝임을 뺀다 */
  simple?: boolean;
}

export function PagoFigure({ position, x, y, scale = 1, mood = "neutral", pose = "stand", flip = false, simple = false }: PagoFigureProps) {
  const px = position?.[0] ?? x ?? 0;
  const py = position?.[1] ?? y ?? 0;
  return (
    <g transform={`translate(${px} ${py}) scale(${flip ? -scale : scale} ${scale})`}>
      {pose === "peek" ? <Peek mood={mood} simple={simple} /> : <Whole mood={mood} pose={pose} simple={simple} />}
    </g>
  );
}

/* ───────── 몸 전체 ───────── */

const BODY = "M0 -145 C46 -145 60 -95 58 -57 C56 -19 32 -3 0 -3 C-32 -3 -56 -19 -58 -57 C-60 -95 -46 -145 0 -145 Z";

function Whole({ mood, pose, simple }: { mood: Mood; pose: Pose; simple: boolean }) {
  return (
    <g>
      <ellipse cx={0} cy={0} rx={54} ry={6} fill={T.ink} opacity={0.07} />
      <ellipse cx={-22} cy={-5} rx={15} ry={7} fill={MOLE.paw} />
      <ellipse cx={22} cy={-5} rx={15} ry={7} fill={MOLE.paw} />
      {/* 쳐든 팔은 몸 뒤에서 나온다 */}
      {pose === "cheer" && <Arm from={[40, -84]} to={[62, -112]} />}
      {pose === "cheer" && <Arm from={[-40, -84]} to={[-64, -114]} />}
      {pose === "point" && <Arm from={[-44, -80]} to={[-76, -100]} />}
      <path d={BODY} fill={MOLE.fur} />
      <circle cx={0} cy={-43} r={35} fill={MOLE.belly} />
      <Head mood={mood} simple={simple} />
      {/* 빈손(왼쪽) */}
      {pose === "stand" && <Paw x={-55} y={-57} claws={!simple} />}
      {pose === "point" && <PointPaw simple={simple} />}
      {pose === "think" && (
        <>
          <Arm from={[-50, -72]} to={[-32, -62]} />
          <Paw x={-27} y={-59} rot={-30} claws={!simple} />
        </>
      )}
      {pose === "cheer" && <Paw x={-66} y={-119} rot={20} claws={!simple} />}
      {/* 삽 든 손(오른쪽) */}
      {pose === "cheer" ? (
        <>
          {!simple && <Shovel x={64} y={-118} rot={168} />}
          <Paw x={64} y={-117} rot={-20} />
        </>
      ) : (
        <>
          {!simple && <Shovel x={60} y={-55} />}
          <Paw x={54} y={-55} />
        </>
      )}
    </g>
  );
}

function Arm({ from, to }: { from: readonly [number, number]; to: readonly [number, number] }) {
  return <path d={`M${from[0]} ${from[1]} L${to[0]} ${to[1]}`} stroke={MOLE.fur} strokeWidth={16} strokeLinecap="round" />;
}

function Paw({ x, y, rot = 0, claws = false }: { x: number; y: number; rot?: number; claws?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <ellipse cx={0} cy={0} rx={13} ry={11} fill={MOLE.paw} />
      {claws && <path d="M-9 -7 l-5 -6 M-3 -10 l-3 -7 M4 -10 l0 -7" stroke={MOLE.claw} strokeWidth={2.2} strokeLinecap="round" />}
    </g>
  );
}

/** 손가락 대신 발톱 하나를 내밀어 가리킨다 */
function PointPaw({ simple }: { simple: boolean }) {
  return (
    <g transform="translate(-79 -102) rotate(-32)">
      {!simple && <path d="M-9 -1 L-22 -2" stroke={MOLE.claw} strokeWidth={3.2} strokeLinecap="round" />}
      <ellipse cx={0} cy={0} rx={12} ry={10} fill={MOLE.paw} />
      {!simple && <path d="M-6 6 l-3 4 M0 8 l-1 5" stroke={MOLE.claw} strokeWidth={2} strokeLinecap="round" />}
    </g>
  );
}

/** 삽. (x, y)는 손이 쥐는 자리, rot로 돌린다 */
function Shovel({ x, y, rot = 0 }: { x: number; y: number; rot?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <rect x={-3} y={-52} width={6} height={88} rx={3} fill={MOLE.shovelHandle} />
      <rect x={-9} y={-60} width={18} height={9} rx={4.5} fill={MOLE.shovelGrip} />
      <path d="M-12 34 H12 L8 51 Q0 59 -8 51 Z" fill={MOLE.shovelBlade} stroke={MOLE.shovelGrip} strokeWidth={2} strokeLinejoin="round" />
    </g>
  );
}

/* ───────── 머리(헬멧·얼굴) ───────── */

function Head({ mood, simple }: { mood: Mood; simple: boolean }) {
  return (
    <g>
      <path d="M-44 -110 C-44 -158 44 -158 44 -110 Z" fill={T.brand} />
      {!simple && <path d="M-31 -123 C-26 -133 -17 -139 -7 -140" stroke={MOLE.helmetShine} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.7} />}
      <rect x={-50} y={-117} width={100} height={11} rx={5.5} fill={T.brandDeep} />
      {!simple && <circle cx={0} cy={-134} r={21} fill={MOLE.lampGlow} opacity={0.22} />}
      <circle cx={0} cy={-134} r={11} fill={MOLE.lampLens} stroke={T.gold} strokeWidth={3} />
      <circle cx={0} cy={-134} r={5.5} fill={MOLE.lampGlow} />
      <MoleFace mood={mood} simple={simple} />
    </g>
  );
}

function MoleFace({ mood, simple }: { mood: Mood; simple: boolean }) {
  const ink = T.ink;
  const look = -1.2; // 기본 방향(왼쪽)으로 살짝
  const brow = { stroke: MOLE.brow, strokeWidth: 3, fill: "none", strokeLinecap: "round" } as const;
  const line = { stroke: ink, strokeWidth: 3.2, fill: "none", strokeLinecap: "round" } as const;

  let eyes;
  if (mood === "happy") {
    eyes = <path d="M-26 -85 Q-20 -93 -14 -85 M14 -85 Q20 -93 26 -85" {...line} />;
  } else if (mood === "proud") {
    eyes = <path d="M-26 -89 Q-20 -82 -14 -89 M14 -89 Q20 -82 26 -89" {...line} />;
  } else {
    const big = mood === "surprised";
    const r = simple ? 8 : big ? 8 : 6.5;
    const up = mood === "thinking" ? -2.5 : 0;
    const dx = mood === "thinking" ? -2.5 : look;
    eyes = [-20, 20].map((cx) => (
      <g key={cx}>
        <circle cx={cx + dx} cy={-87 + up + (big ? -1 : 0)} r={r} fill={ink} />
        <circle cx={cx + dx + r * 0.38} cy={-87 + up + (big ? -1 : 0) - r * 0.38} r={r * 0.34} fill={GLINT} />
      </g>
    ));
  }

  let brows = null;
  if (mood === "surprised") brows = <path d="M-28 -101 Q-20 -108 -12 -102 M12 -102 Q20 -108 28 -101" {...brow} />;
  else if (mood === "thinking") brows = <path d="M-28 -100 Q-20 -107 -12 -102 M13 -99 L27 -98" {...brow} />;
  else if (mood === "worried") brows = <path d="M-28 -97 Q-21 -97 -13 -102 M13 -102 Q21 -97 28 -97" {...brow} />;
  else if (mood === "proud") brows = <path d="M-27 -99 Q-20 -103 -13 -100 M13 -100 Q20 -103 27 -99" {...brow} />;

  let mouth;
  switch (mood) {
    case "happy":
      mouth = (
        <g>
          <path d="M-8 -62 Q0 -49 8 -62 Q0 -59.5 -8 -62 Z" fill={FACE.mouth} />
          <ellipse cx={0} cy={-56} rx={3.2} ry={1.8} fill={FACE.tongue} />
        </g>
      );
      break;
    case "surprised":
      mouth = <ellipse cx={0} cy={-58} rx={4} ry={5} fill={FACE.mouth} />;
      break;
    case "thinking":
      mouth = <path d="M-3 -60 Q2 -62.5 8 -60" stroke={ink} strokeWidth={2.4} fill="none" strokeLinecap="round" />;
      break;
    case "worried":
      mouth = <path d="M-7 -59 Q-3.5 -62.5 0 -59.5 Q3.5 -56.5 7 -60" stroke={ink} strokeWidth={2.4} fill="none" strokeLinecap="round" />;
      break;
    case "proud":
      mouth = <path d="M-9 -62 Q0 -52 9 -62" stroke={ink} strokeWidth={2.6} fill="none" strokeLinecap="round" />;
      break;
    default:
      mouth = <path d="M-7 -61 Q0 -55 7 -61" stroke={ink} strokeWidth={2.4} fill="none" strokeLinecap="round" />;
  }

  return (
    <g>
      {eyes}
      {brows}
      {!simple && (
        <>
          <ellipse cx={-33} cy={-68} rx={8} ry={4.5} fill={FACE.blush} opacity={mood === "happy" || mood === "proud" ? 0.7 : 0.55} />
          <ellipse cx={33} cy={-68} rx={8} ry={4.5} fill={FACE.blush} opacity={mood === "happy" || mood === "proud" ? 0.7 : 0.55} />
        </>
      )}
      <ellipse cx={0} cy={-67} rx={17} ry={12} fill={MOLE.muzzle} />
      <ellipse cx={0} cy={-74} rx={8.5} ry={6} fill={MOLE.nose} />
      {!simple && <ellipse cx={-3} cy={-76} rx={2.5} ry={1.6} fill={GLINT} opacity={0.7} />}
      {mouth}
      {mood === "worried" && <path d="M38 -108 C35.5 -103 35 -100 38 -98.5 C41 -100 40.5 -103 38 -108 Z" fill={FACE.sweat} />}
      {mood === "proud" && !simple && <Sparkle x={56} y={-140} r={7} />}
      {mood === "thinking" && !simple && (
        <g fill={T.inkFaint}>
          <circle cx={-52} cy={-138} r={2.6} />
          <circle cx={-60} cy={-150} r={3.6} />
        </g>
      )}
    </g>
  );
}

/* ───────── 빼꼼: 머리와 두 손만 가장자리 위로 ───────── */

function Peek({ mood, simple }: { mood: Mood; simple: boolean }) {
  return (
    <g>
      <g transform="translate(0 56)">
        <path d={BODY} fill={MOLE.fur} />
        <Head mood={mood} simple={simple} />
      </g>
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${s * 40} -4)`}>
          <ellipse cx={0} cy={0} rx={14} ry={10} fill={MOLE.paw} />
          {!simple && <path d="M-7 -1 l0 6 M0 0 l0 6.5 M7 -1 l0 6" stroke={MOLE.claw} strokeWidth={2.2} strokeLinecap="round" />}
        </g>
      ))}
    </g>
  );
}

/* ───────── 혼자 쓰는 그림 ───────── */

/** 자세마다 그림이 가운데 오는 정사각형 viewBox */
const VIEW: Record<Pose, readonly [number, number, number]> = {
  // [왼쪽 x, 위 y, 한 변]
  stand: [-84, -164, 172],
  think: [-84, -164, 172],
  point: [-100, -167, 178],
  cheer: [-92, -188, 194],
  peek: [-60, -120, 120],
};

/** 뒤집으면 viewBox도 좌우로 옮긴다 */
export function pagoViewBox(pose: Pose, flip = false) {
  const [x, y, s] = VIEW[pose];
  return `${flip ? -x - s : x} ${y} ${s} ${s}`;
}

export interface PagoProps {
  mood?: Mood;
  pose?: Pose;
  /** 한 변의 크기(px). 기본 48 */
  size?: number;
  className?: string;
  /** 주면 그림에 이름을 붙이고(role="img"), 없으면 꾸밈으로 숨긴다 */
  label?: string;
  /** 오른쪽을 보게 */
  flip?: boolean;
}

export function Pago({ mood = "neutral", pose = "stand", size = 48, className, label, flip = false }: PagoProps) {
  const simple = size < 32;
  return (
    <svg
      viewBox={pagoViewBox(pose, flip)}
      width={size}
      height={size}
      className={className ? `shrink-0 ${className}` : "shrink-0"}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      <PagoFigure mood={mood} pose={pose} flip={flip} simple={simple} />
    </svg>
  );
}
