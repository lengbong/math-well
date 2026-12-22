"use client";
import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import {
  AngleMark,
  DragPoint,
  Label,
  Polygon,
  Readout,
  Slider,
  Stage,
  Stepper,
  Toggle,
  WidgetFrame,
  clamp,
  fmtNum,
  isLocked,
  onHorizontal,
  onVertical,
  tone as toneOf,
  useReportState,
  useStage,
  useStageDrag,
  withDefaults,
  type Constraint,
  type Tone,
  type Vec2,
  josa,
} from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "피타고라스 정리: 세 정사각형",
  description: "직각삼각형의 세 변 위에 정사각형을 그려 넓이를 비교하고, 삼각형 네 개를 밀어 옮겨 그 까닭을 눈으로 확인해요.",
  strand: "geometry",
  lab: true,
};

/**
 * params
 * - mode: "squares"(기본. 직각을 낀 두 변을 끌어 세 정사각형의 넓이 비교)
 *         | "rearrange"(큰 정사각형 안에서 직각삼각형 네 개를 밀어 옮기기)
 *         | "hinge"(두 변 a, b는 그대로 두고 끼인각 ∠C만 바꾸기)
 * - a, b: 직각을 낀 두 변의 길이(자연수 1~4). 기본 3, 2 (hinge는 4, 3)
 * - enclose: squares에서 "둘러싼 큰 정사각형 보기"를 처음부터 켤지. 기본 false
 * - angle: hinge에서 ∠C의 처음 크기(40~140, 5 간격). 기본 60
 * - lock: true | ["a", "b", "enclose"]
 *
 * onState: { mode, a, b, c2, cNatural, arranged, moved, angle, kind }
 *   c2 = 빗변(hinge에서는 변 AB) 위 정사각형의 넓이, cNatural = c가 자연수이면 그 값 아니면 0,
 *   arranged = 삼각형 세 개를 모두 끝까지 밀었는지, moved = 끝까지 민 삼각형 수,
 *   kind = "acute" | "right" | "obtuse"(∠C)
 */
type Mode = "squares" | "rearrange" | "hinge";
type Params = { mode?: Mode; a?: number; b?: number; enclose?: boolean; angle?: number; lock?: boolean | string[] };
export type PythagorasSquaresState = {
  mode: Mode;
  a: number;
  b: number;
  c2: number;
  cNatural: number;
  arranged: boolean;
  moved: number;
  angle: number;
  kind: "acute" | "right" | "obtuse";
};

function Clip({ children }: { children: ReactNode }) {
  const s = useStage();
  return <g clipPath={`url(#${s.clipId})`}>{children}</g>;
}

/** 정해진 길(path)을 따라 밀 수 있는 삼각형. t = 0(처음) ~ 1(끝) */
function SlideTriangle({ pts, path, t, onT, label, tone }: { pts: Vec2[]; path: Vec2; t: number; onT: (t: number) => void; label: string; tone: Tone }) {
  const s = useStage();
  const t0 = useRef(t);
  const L2 = path[0] * path[0] + path[1] * path[1];
  const along = (d: Vec2) => clamp(t0.current + (d[0] * path[0] + d[1] * path[1]) / L2, 0, 1);
  const drag = useStageDrag<SVGGElement>({
    onStart: () => {
      t0.current = t;
    },
    onMove: ({ delta }) => onT(along(delta)),
    onEnd: ({ delta }) => {
      const v = along(delta);
      onT(v < 0.15 ? 0 : v > 0.85 ? 1 : v);
    },
  });
  const onKey = (e: KeyboardEvent<SVGGElement>) => {
    if (e.key === "Enter" || e.key === " ") onT(t < 1 ? 1 : 0);
    else if (e.key === "ArrowRight" || e.key === "ArrowUp") onT(clamp(t + 0.25, 0, 1));
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") onT(clamp(t - 0.25, 0, 1));
    else return;
    e.preventDefault();
  };
  const tc = toneOf(tone);
  const svg = pts.map((q) => s.toSvg([q[0] + path[0] * t, q[1] + path[1] * t]).join(",")).join(" ");
  return (
    <g
      {...drag.bind}
      className="mw-draggable outline-none focus-visible:[&>polygon]:stroke-[4px]"
      tabIndex={0}
      role="slider"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(t * 100)}
      aria-valuetext={t >= 1 ? "끝까지 밀었어요" : t <= 0 ? "처음 자리" : "미는 중"}
      onKeyDown={onKey}
    >
      <polygon points={svg} className={`${tc.fill} ${tc.stroke}`} fillOpacity={drag.dragging ? 0.55 : 0.4} strokeWidth={2} strokeLinejoin="round" />
    </g>
  );
}

const hingeCircle = (b: number): Constraint => {
  const fix = (deg: number): Vec2 => {
    const d = clamp(Math.round(deg / 5) * 5, 40, 140);
    return d === 90 ? [0, b] : [b * Math.cos((d * Math.PI) / 180), b * Math.sin((d * Math.PI) / 180)];
  };
  const degOf = (q: Vec2) => (Math.atan2(q[1], q[0]) * 180) / Math.PI;
  const c: Constraint = (q) => fix(q[1] < 0 ? (q[0] > 0 ? 40 : 140) : degOf(q));
  c.along = (q, dir) => fix(degOf(q) - dir * 5);
  return c;
};

export default function PythagorasSquares({ params, onState }: WidgetProps<Params, PythagorasSquaresState>) {
  const raw = withDefaults(params, { mode: "squares" as string, a: undefined as number | undefined, b: undefined as number | undefined, enclose: false, angle: 60, lock: false as boolean | string[] });
  const mode: Mode = (["squares", "rearrange", "hinge"] as const).includes(raw.mode as Mode) ? (raw.mode as Mode) : "squares";
  const int = (v: unknown, d: number) => (typeof v === "number" && Number.isFinite(v) ? clamp(Math.round(v), 1, 4) : d);
  const [a, setA] = useState(int(raw.a, mode === "hinge" ? 4 : 3));
  const [b, setB] = useState(int(raw.b, mode === "hinge" ? 3 : 2));
  const [enclose, setEnclose] = useState(raw.enclose);
  const [ts, setTs] = useState<[number, number, number]>([0, 0, 0]);
  const [angle, setAngle] = useState(clamp(Math.round(raw.angle / 5) * 5, 40, 140));

  const s = a + b;
  const sum = a * a + b * b;
  const rad = (angle * Math.PI) / 180;
  const Ah: Vec2 = angle === 90 ? [0, b] : [b * Math.cos(rad), b * Math.sin(rad)];
  const c2h = angle === 90 ? sum : (Ah[0] - a) * (Ah[0] - a) + Ah[1] * Ah[1];
  const c2 = mode === "hinge" ? Math.round(c2h * 10) / 10 : sum;
  const root = Math.round(Math.sqrt(sum));
  const cNatural = root * root === sum ? root : 0;
  const moved = ts.filter((t) => t >= 1).length;
  const arranged = moved === 3;
  const kind = angle < 90 ? "acute" : angle === 90 ? "right" : "obtuse";
  useReportState(onState, { mode, a, b, c2, cNatural, arranged, moved, angle, kind });

  const lockA = isLocked(raw.lock, "a"), lockB = isLocked(raw.lock, "b");
  const setLeg = (which: "a" | "b") => (v: number) => {
    (which === "a" ? setA : setB)(v);
    setTs([0, 0, 0]);
  };
  const cText = cNatural ? `c = ${cNatural}` : `c는 제곱하면 ${josa(sum, "이/가")} 되는 수`;

  if (mode === "rearrange") {
    const tri: { pts: Vec2[]; path: Vec2; label: string; tone: Tone }[] = [
      { pts: [[s, 0], [s, a], [a, 0]], path: [0, b], label: "오른쪽 아래 삼각형", tone: "algebra" },
      { pts: [[s, s], [b, s], [s, a]], path: [-b, -a], label: "오른쪽 위 삼각형", tone: "function" },
      { pts: [[0, s], [0, b], [b, s]], path: [a, 0], label: "왼쪽 위 삼각형", tone: "data" },
    ];
    const none = ts.every((t) => t <= 0);
    const setOne = (i: number) => (v: number) => setTs((o) => o.map((x, j) => (j === i ? v : x)) as [number, number, number]);
    const all = Math.min(...ts);
    return (
      <WidgetFrame
        hint="색칠된 삼각형 세 개를 끌어서 밀어 보세요. 빈 곳의 모양이 어떻게 바뀌나요?"
        readout={
          <>
            <Readout label="큰 정사각형" tone="ink">
              {s} × {s} = {s * s}
            </Readout>
            <Readout label="삼각형 네 개" tone="ink">
              {2 * a * b}
            </Readout>
            <Readout label="빈 곳의 넓이" tone="gold" emphasis>
              {arranged ? `${a * a} + ${b * b} = ${sum}` : none ? `${sum} (한 변이 c인 정사각형)` : sum}
            </Readout>
            {arranged && (
              <Readout tone="good" emphasis>
                c² = a² + b²
              </Readout>
            )}
          </>
        }
        controls={
          <>
            <Slider label="세 개 한꺼번에 밀기" value={all} onChange={(v) => setTs([v, v, v])} min={0} max={1} step={0.05} format={(v) => `${Math.round(v * 100)}%`} tone="geometry" />
            {!lockA && <Stepper label="a" value={a} onChange={setLeg("a")} min={1} max={4} tone="geometry" />}
            {!lockB && <Stepper label="b" value={b} onChange={setLeg("b")} min={1} max={4} tone="geometry" />}
          </>
        }
      >
        <Stage xMin={-0.7} xMax={s + 0.7} yMin={-0.7} yMax={s + 0.7} maxHeight={400} label={`한 변이 ${s}인 정사각형 안의 직각삼각형 네 개. ${arranged ? "빈 곳은 정사각형 두 개" : "빈 곳은 빗변 위 정사각형"}`}>
          <Polygon points={[[0, 0], [s, 0], [s, s], [0, s]]} tone="ink" weight={2.5} fillTone="gold" fillOpacity={0.22} />
          <Polygon points={[[0, 0], [a, 0], [0, b]]} tone="geometry" weight={2} fillOpacity={0.4} />
          {tri.map((t, i) => (
            <SlideTriangle key={i} {...t} t={ts[i]} onT={setOne(i)} />
          ))}
          <Label x={a / 2} y={0} place="s" tone="geometry">a</Label>
          <Label x={0} y={b / 2} place="w" tone="geometry">b</Label>
          {none && (
            <>
              <Label x={s / 2} y={s / 2} place="c" tone="gold" weight="bold" size={17}>{`c² = ${sum}`}</Label>
              <Label x={a / 2} y={b / 2} place="ne" tone="geometry" gap={2}>c</Label>
            </>
          )}
          {arranged && (
            <>
              <Label x={a / 2} y={b + a / 2} place="c" tone="gold" weight="bold" size={a < 2 ? 12 : 16}>{a < 2 ? `${a * a}` : `a² = ${a * a}`}</Label>
              <Label x={a + b / 2} y={b / 2} place="c" tone="gold" weight="bold" size={b < 2 ? 12 : 16}>{b < 2 ? `${b * b}` : `b² = ${b * b}`}</Label>
            </>
          )}
        </Stage>
      </WidgetFrame>
    );
  }

  if (mode === "hinge") {
    const Bp: Vec2 = [a, 0];
    const nb: Vec2 = [-Ah[1], Ah[0]];
    const nc: Vec2 = [Ah[1], a - Ah[0]];
    const cmp = kind === "right" ? "=" : kind === "acute" ? "<" : ">";
    return (
      <WidgetFrame
        hint="꼭짓점 A를 끌어 ∠C의 크기를 바꿔 보세요. 두 변 a, b의 길이는 그대로예요"
        readout={
          <>
            <Readout label="∠C" tone={kind === "right" ? "good" : "geometry"} emphasis>
              {angle}° ({kind === "right" ? "직각" : kind === "acute" ? "예각" : "둔각"})
            </Readout>
            <Readout label="a² + b²" tone="ink">
              {a * a} + {b * b} = {sum}
            </Readout>
            <Readout label="c²" tone="gold" emphasis>
              {kind === "right" ? sum : `약 ${fmtNum(c2, { digits: 1 })}`}
            </Readout>
            <Readout tone={kind === "right" ? "good" : "bad"} emphasis>
              c² {cmp} a² + b²
            </Readout>
          </>
        }
      >
        <Stage xMin={-4.6} xMax={8.6} yMin={-4.6} yMax={8.6} grid={{ step: 1 }} maxHeight={420} label={`두 변이 ${a}, ${b}이고 끼인각 C가 ${angle}도인 삼각형과 세 변 위의 정사각형`}>
          <Clip>
            <Polygon points={[[0, 0], [a, 0], [a, -a], [0, -a]]} tone="geometry" weight={1.5} fillOpacity={0.14} />
            <Polygon points={[[0, 0], Ah, [Ah[0] + nb[0], Ah[1] + nb[1]], nb]} tone="algebra" weight={1.5} fillOpacity={0.14} />
            <Polygon points={[Bp, Ah, [Ah[0] + nc[0], Ah[1] + nc[1]], [a + nc[0], nc[1]]]} tone="gold" weight={1.5} fillOpacity={0.2} />
          </Clip>
          <Polygon points={[[0, 0], Bp, Ah]} tone={kind === "right" ? "good" : "ink"} weight={2.5} fillOpacity={0.1} />
          <AngleMark vertex={[0, 0]} a={Bp} b={Ah} radius={20} tone={kind === "right" ? "good" : "geometry"} />
          <Label x={a / 2} y={-a / 2} place="c" tone="geometry" weight="bold">{`${a * a}`}</Label>
          <Label x={(Ah[0] + nb[0]) / 2} y={(Ah[1] + nb[1]) / 2} place="c" tone="algebra" weight="bold">{`${b * b}`}</Label>
          <Label x={(a + Ah[0] + nc[0]) / 2} y={(Ah[1] + nc[1]) / 2} place="c" tone="gold" weight="bold" size={16}>
            {kind === "right" ? `${sum}` : `약 ${fmtNum(c2, { digits: 1 })}`}
          </Label>
          <Label x={0} y={0} place="sw" weight="bold" gap={4}>C</Label>
          <Label x={a} y={0} place="se" weight="bold" gap={4}>B</Label>
          <Label x={Ah[0]} y={Ah[1]} place="n" weight="bold" gap={13}>A</Label>
          <DragPoint
            x={Ah[0]}
            y={Ah[1]}
            label="꼭짓점 A"
            constrain={hingeCircle(b)}
            onChange={(q) => setAngle(clamp(Math.round((Math.atan2(q[1], q[0]) * 180) / Math.PI / 5) * 5, 40, 140))}
            valueText={() => `각 C ${angle}도`}
            aria={{ now: angle, min: 40, max: 140 }}
          />
        </Stage>
      </WidgetFrame>
    );
  }

  const A: Vec2 = [0, b], Bq: Vec2 = [a, 0];
  return (
    <WidgetFrame
      hint={lockA && lockB ? undefined : "점 A와 B를 끌어 직각삼각형의 모양을 바꿔 보세요"}
      readout={
        <>
          <Readout label="a² + b²" tone="geometry" emphasis>
            {a * a} + {b * b} = {sum}
          </Readout>
          <Readout label="c²" tone="gold" emphasis>
            {sum}
          </Readout>
          <Readout tone={cNatural ? "good" : "soft"}>{cText}</Readout>
          {enclose && (
            <Readout label="큰 정사각형 − 삼각형 4개" tone="ink">
              {s * s} − {2 * a * b} = {sum}
            </Readout>
          )}
        </>
      }
      controls={!isLocked(raw.lock, "enclose") && <Toggle label="빗변 위 정사각형을 둘러싼 큰 정사각형 보기" checked={enclose} onChange={setEnclose} tone="geometry" />}
    >
      <Stage xMin={-4.6} xMax={8.6} yMin={-4.6} yMax={8.6} grid={{ step: 1 }} maxHeight={420} label={`직각을 낀 두 변이 ${a}, ${b}인 직각삼각형과 세 변 위의 정사각형. 넓이 ${a * a}, ${b * b}, ${sum}`}>
        {enclose && (
          <>
            <Polygon points={[[0, 0], [s, 0], [s, s], [0, s]]} tone="soft" weight={1.5} dashed fillOpacity={0} />
            <Polygon points={[[s, 0], [s, a], [a, 0]]} tone="soft" weight={1} fillOpacity={0.22} />
            <Polygon points={[[s, s], [b, s], [s, a]]} tone="soft" weight={1} fillOpacity={0.22} />
            <Polygon points={[[0, s], [0, b], [b, s]]} tone="soft" weight={1} fillOpacity={0.22} />
          </>
        )}
        <Polygon points={[[0, 0], [a, 0], [a, -a], [0, -a]]} tone="geometry" weight={1.5} fillOpacity={0.16} />
        <Polygon points={[[0, 0], [0, b], [-b, b], [-b, 0]]} tone="algebra" weight={1.5} fillOpacity={0.16} />
        <Polygon points={[Bq, A, [b, s], [s, a]]} tone="gold" weight={2} fillOpacity={0.24} />
        <Polygon points={[[0, 0], Bq, A]} tone="ink" weight={2.5} fillOpacity={enclose ? 0.22 : 0.08} fillTone={enclose ? "soft" : "ink"} />
        <AngleMark vertex={[0, 0]} a={Bq} b={A} radius={16} />
        <Label x={a / 2} y={-a / 2} place="c" tone="geometry" weight="bold" size={a < 2 ? 12 : 15}>{a < 2 ? `${a * a}` : `a² = ${a * a}`}</Label>
        <Label x={-b / 2} y={b / 2} place="c" tone="algebra" weight="bold" size={b < 2 ? 12 : 15}>{b < 2 ? `${b * b}` : `b² = ${b * b}`}</Label>
        <Label x={s / 2} y={s / 2} place="c" tone="gold" weight="bold" size={16}>{s < 4 ? `${sum}` : `c² = ${sum}`}</Label>
        {lockA ? <Label x={a} y={0} place="se" weight="bold" gap={4}>B</Label> : null}
        {lockB ? <Label x={0} y={b} place="nw" weight="bold" gap={4}>A</Label> : null}
        {!lockA && (
          <DragPoint x={a} y={0} label="점 B (변 a의 길이)" snap={1} constrain={onHorizontal(0, 1, 4)} onChange={(q) => setA(clamp(Math.round(q[0]), 1, 4))} valueText={() => `a는 ${a}`} aria={{ now: a, min: 1, max: 4 }}>
            <circle r={8} className="fill-strand-geometry stroke-surface" strokeWidth={2.5} />
            <text y={4} textAnchor="middle" fontSize={11} fontWeight={700} className="pointer-events-none fill-surface">B</text>
          </DragPoint>
        )}
        {!lockB && (
          <DragPoint x={0} y={b} label="점 A (변 b의 길이)" snap={1} constrain={onVertical(0, 1, 4)} tone="algebra" onChange={(q) => setB(clamp(Math.round(q[1]), 1, 4))} valueText={() => `b는 ${b}`} aria={{ now: b, min: 1, max: 4 }}>
            <circle r={8} className="fill-strand-algebra stroke-surface" strokeWidth={2.5} />
            <text y={4} textAnchor="middle" fontSize={11} fontWeight={700} className="pointer-events-none fill-surface">A</text>
          </DragPoint>
        )}
      </Stage>
    </WidgetFrame>
  );
}
