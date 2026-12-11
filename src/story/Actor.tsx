/**
 * 등장인물 한 명: 파고·친구 넷·손님을 같은 방법으로 그린다.
 * - `ActorFigure`: 다른 SVG 안에 넣는 <g>(기준점은 허리 아래 가운데 — 칸 아래 가장자리에 놓는다)
 * - `Actor`: 혼자 쓰는 <svg>(소개 화면·미리보기 등)
 */
import type { ActorId, Mood, Pose } from "@/content/types";
import { actorSpec, figureMetrics, type Look } from "./cast";
import { actorName } from "./names";
import { PagoFigure } from "./Pago";
import { PersonFigure } from "./people";

export interface ActorFigureProps {
  who: ActorId;
  /** 학년에 따른 모습(친구만 달라진다). 기본 "kid" */
  look?: Look;
  x?: number;
  y?: number;
  scale?: number;
  /** 1 = 오른쪽을 본다, −1 = 왼쪽 */
  dir?: 1 | -1;
  mood?: Mood;
  /** peek은 파고만(다른 사람은 stand로 그린다) */
  pose?: Pose;
}

export function ActorFigure({ who, look = "kid", x = 0, y = 0, scale = 1, dir = 1, mood = "neutral", pose = "stand" }: ActorFigureProps) {
  const spec = actorSpec(who, look);
  if (!spec) return <PagoFigure x={x} y={y} scale={scale} mood={mood} pose={pose} flip={dir === 1} />;
  return <PersonFigure spec={spec} x={x} y={y} scale={scale} dir={dir} mood={mood} pose={pose === "peek" ? "stand" : pose} />;
}

export interface ActorProps {
  who: ActorId;
  look?: Look;
  mood?: Mood;
  pose?: Pose;
  dir?: 1 | -1;
  /** 이름표(손님) — 화면 낭독기 이름에 쓴다 */
  name?: string;
  className?: string;
  /** 주면 이 글로 이름을 붙이고, `decorative`면 숨긴다. 둘 다 없으면 인물 이름 */
  label?: string;
  decorative?: boolean;
}

/** 한 명을 혼자 쓰는 <svg>로(허리 위 모습, 가로 폭에 맞춰 늘어난다) */
export function Actor({ who, look = "kid", mood = "neutral", pose = "stand", dir = 1, name, className, label, decorative = false }: ActorProps) {
  const p: Pose = who !== "pago" && pose === "peek" ? "stand" : pose;
  const m = figureMetrics(who, look, p);
  const pad = 6;
  const left = (dir === 1 ? -m.far : -m.near) - pad;
  const right = (dir === 1 ? m.near : m.far) + pad;
  const top = m.top - pad;
  const bottom = who === "pago" && p !== "peek" ? 8 : 0;
  return (
    <svg
      viewBox={`${left} ${top} ${right - left} ${bottom - top}`}
      className={className ?? "block h-auto w-full"}
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : (label ?? actorName(who, name))}
      aria-hidden={decorative ? true : undefined}
      focusable="false"
    >
      <ActorFigure who={who} look={look} dir={dir} mood={mood} pose={p} />
    </svg>
  );
}
