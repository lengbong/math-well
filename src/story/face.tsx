/**
 * 사람 얼굴(눈·눈썹·입·볼·안경). 머리 공간(반지름 27인 원, 가운데가 0,0)에 그린다.
 * 여섯 표정이 작게 그려져도 구별되도록 눈썹과 입 모양을 크게 바꾼다.
 */
import type { Mood } from "@/content/types";
import type { Glasses } from "./cast";
import { FACE, GLINT, T, shade } from "./palette";

/** 머리 공간의 기준 자리 */
const EX = 10; // 눈 가로 자리(±)
const EY = 1.5; // 눈 높이
const BY = -8; // 눈썹 높이
const MY = 12.5; // 입 높이

export function Face({
  mood = "neutral",
  dir = 1,
  skin,
  glasses,
  brow = 2.3,
  beard,
}: {
  mood?: Mood;
  /** 바라보는 쪽(1 = 오른쪽, -1 = 왼쪽). 눈동자가 살짝 그쪽으로 간다 */
  dir?: 1 | -1;
  skin: string;
  glasses?: Glasses;
  /** 눈썹 두께(도윤은 굵게) */
  brow?: number;
  /** 수염이 입을 덮는 사람은 입을 조금 아래로 */
  beard?: boolean;
}) {
  const ink = T.ink;
  const lw = 2.3;
  const look = 0.9 * dir;
  const my = beard ? MY + 1.5 : MY;
  const proud = mood === "proud";
  const lift = proud ? -1.2 : 0; // 자랑스러울 때 턱을 살짝 든다

  /* 눈 */
  let eyes;
  if (mood === "happy") {
    eyes = [-1, 1].map((s) => (
      <path key={s} d={`M${s * EX - 4} ${EY + 1.2} Q${s * EX} ${EY - 4.2} ${s * EX + 4} ${EY + 1.2}`} stroke={ink} strokeWidth={lw} fill="none" strokeLinecap="round" />
    ));
  } else if (proud) {
    eyes = [-1, 1].map((s) => (
      <path key={s} d={`M${s * EX - 4} ${EY - 0.5 + lift} Q${s * EX} ${EY + 2.8 + lift} ${s * EX + 4} ${EY - 0.5 + lift}`} stroke={ink} strokeWidth={lw} fill="none" strokeLinecap="round" />
    ));
  } else if (mood === "surprised") {
    eyes = [-1, 1].map((s) => (
      <g key={s}>
        <circle cx={s * EX} cy={EY - 0.4} r={3.9} fill={ink} />
        <circle cx={s * EX + 1.3} cy={EY - 1.8} r={1.35} fill={GLINT} />
      </g>
    ));
  } else {
    const up = mood === "thinking" ? -1.6 : 0;
    const dx = mood === "thinking" ? 1.4 * dir : look;
    const r = mood === "worried" ? 2.6 : 2.9;
    eyes = [-1, 1].map((s) => (
      <g key={s}>
        <circle cx={s * EX + dx} cy={EY + up} r={r} fill={ink} />
        <circle cx={s * EX + dx + 1} cy={EY + up - 1.1} r={0.95} fill={GLINT} />
      </g>
    ));
  }

  /* 눈썹 */
  const bw = brow;
  let brows;
  switch (mood) {
    case "happy":
      brows = [-1, 1].map((s) => <path key={s} d={`M${s * EX - 4.3} ${BY - 0.6} Q${s * EX} ${BY - 4} ${s * EX + 4.3} ${BY - 0.6}`} />);
      break;
    case "surprised":
      brows = [-1, 1].map((s) => <path key={s} d={`M${s * EX - 4.2} ${BY - 2} Q${s * EX} ${BY - 6.4} ${s * EX + 4.2} ${BY - 2}`} />);
      break;
    case "worried":
      // 안쪽 끝이 올라간다
      brows = [-1, 1].map((s) => <path key={s} d={`M${s * (EX + 4.4)} ${BY + 0.6} Q${s * (EX + 0.5)} ${BY - 0.6} ${s * (EX - 4)} ${BY - 3.4}`} />);
      break;
    case "thinking":
      brows = [
        <path key="a" d={`M${-dir * (EX + 4.2)} ${BY + 0.4} L${-dir * (EX - 4)} ${BY + 1.2}`} />,
        <path key="b" d={`M${dir * (EX - 4.2)} ${BY - 1.6} Q${dir * EX} ${BY - 5.6} ${dir * (EX + 4.4)} ${BY - 2.4}`} />,
      ];
      break;
    case "proud":
      brows = [-1, 1].map((s) => <path key={s} d={`M${s * EX - 4.3} ${BY - 1.6 + lift} Q${s * EX} ${BY - 3.6 + lift} ${s * EX + 4.3} ${BY - 2.2 + lift}`} />);
      break;
    default:
      brows = [-1, 1].map((s) => <path key={s} d={`M${s * EX - 4.2} ${BY} Q${s * EX} ${BY - 2.2} ${s * EX + 4.2} ${BY}`} />);
  }

  /* 입 */
  let mouth;
  switch (mood) {
    case "happy":
      mouth = (
        <g>
          <path d={`M${-5.4} ${my - 1} Q0 ${my + 8.6} ${5.4} ${my - 1} Z`} fill={FACE.mouth} />
          <ellipse cx={0} cy={my + 3.6} rx={2.6} ry={1.4} fill={FACE.tongue} />
        </g>
      );
      break;
    case "surprised":
      mouth = <ellipse cx={0} cy={my + 1.2} rx={2.5} ry={3.3} fill={FACE.mouth} />;
      break;
    case "thinking":
      mouth = <path d={`M${-2.6 + 2 * dir} ${my + 1.4} Q${1 * dir} ${my + 0.4} ${3.4 + 2 * dir} ${my + 0.9}`} stroke={ink} strokeWidth={lw} fill="none" strokeLinecap="round" />;
      break;
    case "worried":
      mouth = <path d={`M-4.4 ${my + 2} Q-2.2 ${my - 0.4} 0 ${my + 1} Q2.2 ${my + 2.6} 4.4 ${my + 0.6}`} stroke={ink} strokeWidth={lw} fill="none" strokeLinecap="round" />;
      break;
    case "proud":
      mouth = <path d={`M-5.6 ${my - 0.6 + lift} Q0.4 ${my + 5.4 + lift} 6 ${my - 1.8 + lift}`} stroke={ink} strokeWidth={lw} fill="none" strokeLinecap="round" />;
      break;
    default:
      mouth = <path d={`M-3.6 ${my} Q0 ${my + 3.4} 3.6 ${my}`} stroke={ink} strokeWidth={lw} fill="none" strokeLinecap="round" />;
  }

  const blush = mood === "happy" || proud ? 0.62 : mood === "worried" ? 0.3 : 0.45;

  return (
    <g>
      {/* 볼 */}
      {[-1, 1].map((s) => (
        <ellipse key={s} cx={s * 16} cy={8.6} rx={4.4} ry={2.4} fill={FACE.blush} opacity={blush} />
      ))}
      {/* 코 */}
      <path d="M-1.4 6.6 Q0 8 1.4 6.6" stroke={shade(skin, -0.28)} strokeWidth={1.5} fill="none" strokeLinecap="round" />
      {eyes}
      <g stroke={ink} strokeWidth={bw} fill="none" strokeLinecap="round">
        {brows}
      </g>
      {mouth}
      {glasses && <GlassesShape kind={glasses} />}
      {mood === "worried" && <path d="M22 -13 C20 -9 19.6 -7 22 -6 C24.4 -7 24 -9 22 -13Z" fill={FACE.sweat} />}
      {proud && <Sparkle x={25} y={-24} r={4} />}
    </g>
  );
}

function GlassesShape({ kind }: { kind: Glasses }) {
  const ink = T.ink;
  const lens =
    kind === "round"
      ? [-1, 1].map((s) => <circle key={s} cx={s * EX} cy={EY} r={7.2} />)
      : [-1, 1].map((s) => <rect key={s} x={s * EX - 7} y={EY - 5} width={14} height={10} rx={3} />);
  return (
    <g stroke={ink} strokeWidth={1.7} fill={GLINT} fillOpacity={0.22}>
      {lens}
      <path d={`M${-EX + 7} ${EY - 0.5} Q0 ${EY - 3} ${EX - 7} ${EY - 0.5}`} fill="none" />
      <path d={`M${-EX - 7.2} ${EY - 1} L-25 ${EY - 2.6} M${EX + 7.2} ${EY - 1} L25 ${EY - 2.6}`} fill="none" />
    </g>
  );
}

/** 반짝(네 꼭지 별) */
export function Sparkle({ x, y, r }: { x: number; y: number; r: number }) {
  const k = r * 0.32;
  return <path d={`M${x} ${y - r} Q${x + k} ${y - k} ${x + r} ${y} Q${x + k} ${y + k} ${x} ${y + r} Q${x - k} ${y + k} ${x - r} ${y} Q${x - k} ${y - k} ${x} ${y - r}Z`} fill={FACE.sparkle} />;
}
