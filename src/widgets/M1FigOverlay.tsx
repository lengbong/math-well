"use client";
import { useRef, useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  DragPoint,
  KitButton,
  Label,
  Polygon,
  Readout,
  Segment,
  Stage,
  WidgetFrame,
  isLocked,
  useReportState,
  useStage,
  useStageDrag,
  withDefaults,
  type Tone,
  type Vec2,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "삼각형 포개기",
  description: "삼각형을 옮기고 돌리고 뒤집어서 다른 삼각형에 완전히 포개 봐요. 포개지는 변끼리 같은 색이에요.",
  strand: "geometry",
  lab: true,
};

/**
 * 왼쪽에 고정된 삼각형 ABC, 오른쪽에 움직이는 삼각형 DEF(= ABC를 돌리거나 뒤집어 옮긴 것).
 * 움직이는 삼각형은 가운데 손잡이(또는 몸통)를 끌어 옮기고, 버튼으로 30°씩 돌리거나 좌우로 뒤집는다.
 * 대응변은 처음부터 같은 색: AB·DE 청록, BC·EF 주황, CA·FD 초록.
 *
 * params
 * - at: 움직이는 삼각형 무게중심의 처음 위치 [x, y](0.5 격자). 기본 [4.5, 1] — 무게중심 높이가 1이면 어느 방향으로 돌려도 무대 안에 들어온다
 * - rot: 처음 돌아간 각(도, 30의 배수, 반시계). 기본 120
 * - flip: 처음에 뒤집혀 있는지. 기본 false
 * - colors: 대응변을 같은 색으로 칠할지. 기본 true (false면 모두 같은 색, 포개진 뒤에야 색이 드러난다)
 * - lock: true | ["move", "rot", "flip"]
 *
 * onState: { fitted, at, rot, flipped }  fitted = 완전히 포개어졌는지
 */
type Params = { at?: number[]; rot?: number; flip?: boolean; colors?: boolean; lock?: boolean | string[] };
export type M1FigOverlayState = { fitted: boolean; at: Vec2; rot: number; flipped: boolean };

/** 고정 삼각형(부등변). 무게중심 G = (−5, 1)이 0.5 격자 위에 오도록 골랐다 */
const FIXED: [Vec2, Vec2, Vec2] = [
  [-6, 3],
  [-8, 0],
  [-1, 0],
];
const G: Vec2 = [-5, 1];
const NAMES_FIXED = ["A", "B", "C"];
const NAMES_MOVE = ["D", "E", "F"];
/** 변 i = 꼭짓점 i → i+1 */
const SIDE_TONES: Tone[] = ["brand", "gold", "geometry"];
const SIDE_KO = ["청록", "주황", "초록"];

const X_MIN = -9, X_MAX = 9, Y_MIN = -3.9, Y_MAX = 6.1;
const clampTo = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const norm = (d: number) => ((d % 360) + 360) % 360;
const near = (a: number, b: number) => Math.abs(a - b) < 1e-6;

/** 고정 삼각형의 꼭짓점을 뒤집기·돌리기 한 뒤 at으로 옮긴다 */
function place(at: Vec2, rot: number, flipped: boolean): Vec2[] {
  const r = (rot * Math.PI) / 180;
  const c = Math.cos(r), s = Math.sin(r);
  return FIXED.map(([x, y]) => {
    let lx = x - G[0];
    const ly = y - G[1];
    if (flipped) lx = -lx;
    return [at[0] + lx * c - ly * s, at[1] + lx * s + ly * c] as Vec2;
  });
}

/** 이름표를 무게중심에서 바깥쪽으로 조금 밀어 낸 자리 */
const outward = (p: Vec2, g: Vec2, d = 0.45): Vec2 => {
  const vx = p[0] - g[0], vy = p[1] - g[1];
  const L = Math.hypot(vx, vy) || 1;
  // 무대 가장자리에서 잘리지 않도록 안쪽으로 붙잡아 둔다
  return [clampTo(p[0] + (vx / L) * d, X_MIN + 0.35, X_MAX - 0.35), clampTo(p[1] + (vy / L) * d, Y_MIN + 0.35, Y_MAX - 0.35)];
};

export default function M1FigOverlay({ params, onState }: WidgetProps<Params, M1FigOverlayState>) {
  const p = withDefaults(params, { at: [4.5, 1] as number[], rot: 120, flip: false, colors: true, lock: false as boolean | string[] });
  const [at, setAt] = useState<Vec2>([p.at[0] ?? 4.5, p.at[1] ?? 1]);
  const [rot, setRot] = useState(norm(Math.round(p.rot / 30) * 30));
  const [flipped, setFlipped] = useState(p.flip);
  const fitted = near(at[0], G[0]) && near(at[1], G[1]) && rot === 0 && !flipped;
  useReportState(onState, { fitted, at, rot, flipped });

  const lockMove = isLocked(p.lock, "move"), lockRot = isLocked(p.lock, "rot"), lockFlip = isLocked(p.lock, "flip");
  const moved = place(at, rot, flipped);
  const showColors = p.colors || fitted;

  const sideTone = (i: number): Tone => (showColors ? SIDE_TONES[i] : "soft");

  return (
    <WidgetFrame
      hint={lockMove ? undefined : "가운데 손잡이를 끌어 옮기고, 버튼으로 돌리거나 뒤집어 보세요"}
      readout={
        fitted ? (
          <>
            <Readout tone="good" emphasis>
              완전히 포개어졌어요!
            </Readout>
            <Readout label="대응점">A↔D · B↔E · C↔F</Readout>
          </>
        ) : (
          <>
            <Readout label="돌린 각">{`${rot}°`}</Readout>
            <Readout label="뒤집기">{flipped ? "뒤집힘" : "그대로"}</Readout>
            {!lockMove && !(near(at[0], G[0]) && near(at[1], G[1])) && <Readout tone="soft">아직 떨어져 있어요</Readout>}
            {near(at[0], G[0]) && near(at[1], G[1]) && <Readout tone="gold">자리는 맞았어요. 변의 색이 맞게 돌리거나 뒤집어요</Readout>}
          </>
        )
      }
      controls={
        (!lockRot || !lockFlip) && (
          <div className="flex flex-wrap gap-2">
            {!lockRot && (
              <>
                <KitButton onClick={() => setRot((r) => norm(r + 30))} aria-label="시계 반대 방향으로 30도 돌리기">
                  ↺ 30° 돌리기
                </KitButton>
                <KitButton onClick={() => setRot((r) => norm(r - 30))} aria-label="시계 방향으로 30도 돌리기">
                  ↻ 30° 돌리기
                </KitButton>
              </>
            )}
            {!lockFlip && (
              <KitButton onClick={() => setFlipped((f) => !f)} aria-label="좌우로 뒤집기">
                ↔ 뒤집기
              </KitButton>
            )}
          </div>
        )
      }
      footer={
        showColors && (
          <p className="text-xs leading-relaxed text-ink-soft">
            {SIDE_KO.map((ko, i) => (
              <span key={ko} className="mr-3 inline-block">
                <span className={`font-semibold ${["text-brand", "text-gold", "text-strand-geometry"][i]}`}>{ko}</span>{" "}
                {NAMES_FIXED[i]}
                {NAMES_FIXED[(i + 1) % 3]} ↔ {NAMES_MOVE[i]}
                {NAMES_MOVE[(i + 1) % 3]}
              </span>
            ))}
          </p>
        )
      }
    >
      <Stage
        xMin={X_MIN}
        xMax={X_MAX}
        yMin={Y_MIN}
        yMax={Y_MAX}
        maxHeight={360}
        label={`고정된 삼각형 ABC와 움직이는 삼각형 DEF. 돌린 각 ${rot}도, ${flipped ? "뒤집힘" : "뒤집지 않음"}. ${fitted ? "완전히 포개어졌어요." : "아직 포개어지지 않았어요."}`}
      >
        {/* 고정 삼각형: 옅은 바탕 + 색 변 */}
        <Polygon points={FIXED} fill fillTone="soft" fillOpacity={0.12} tone="faint" weight={1} />
        {FIXED.map((pt, i) => (
          <Segment key={`f${i}`} from={pt} to={FIXED[(i + 1) % 3]} tone={sideTone(i)} weight={4} />
        ))}
        {FIXED.map((pt, i) => {
          const q = outward(pt, G);
          return (
            <Label key={`fl${i}`} x={q[0]} y={q[1]} place="c" weight="bold">
              {NAMES_FIXED[i]}
            </Label>
          );
        })}
        <MovingTri pts={moved} at={at} disabled={lockMove} onMove={setAt} sideTone={sideTone} fitted={fitted} />
      </Stage>
    </WidgetFrame>
  );
}

function MovingTri({
  pts,
  at,
  disabled,
  onMove,
  sideTone,
  fitted,
}: {
  pts: Vec2[];
  at: Vec2;
  disabled: boolean;
  onMove: (p: Vec2) => void;
  sideTone: (i: number) => Tone;
  fitted: boolean;
}) {
  const s = useStage();
  const startAt = useRef<Vec2>(at);
  const snap = (v: number) => Math.round(v * 2) / 2;
  const drag = useStageDrag<SVGPolygonElement>({
    disabled,
    onStart: () => {
      startAt.current = at;
    },
    onMove: ({ delta }) => {
      const nx = clampTo(snap(startAt.current[0] + delta[0]), -8.5, 8.5);
      const ny = clampTo(snap(startAt.current[1] + delta[1]), -3, 5);
      if (nx !== at[0] || ny !== at[1]) onMove([nx, ny]);
    },
  });
  const poly = pts.map((q) => s.toSvg(q).join(",")).join(" ");
  return (
    <>
    <g clipPath={`url(#${s.clipId})`}>
      <polygon
        points={poly}
        {...drag.bind}
        className={`${disabled ? "" : "mw-draggable cursor-grab"} fill-strand-geometry-soft`}
        fillOpacity={fitted ? 0.25 : 0.55}
        stroke="none"
      />
      {pts.map((pt, i) => (
        <Segment key={`m${i}`} from={pt} to={pts[(i + 1) % 3]} tone={sideTone(i)} weight={fitted ? 2 : 3} dashed={!fitted} />
      ))}
      {pts.map((pt, i) => {
        const q = outward(pt, at, fitted ? 0.9 : 0.45);
        return (
          <Label key={`ml${i}`} x={q[0]} y={q[1]} place="c" weight="bold" tone="soft">
            {NAMES_MOVE[i]}
          </Label>
        );
      })}
    </g>
      <DragPoint
        x={at[0]}
        y={at[1]}
        onChange={onMove}
        snap={0.5}
        label="움직이는 삼각형 DEF의 손잡이"
        disabled={disabled}
        tone="geometry"
        valueText={() => (fitted ? "완전히 포개어졌어요" : `가운데 (${at[0]}, ${at[1]})`)}
      />
    </>
  );
}
