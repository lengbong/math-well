"use client";
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { AngleMark, DragPoint, Label, Line, Point, Readout, Segment, Stage, Tex, Toggle, WidgetFrame, clamp, cleanFloat, fmtCoord, fmtNum, gcd, isLocked, useReportState, withDefaults, type Constraint, type Vec2 } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "점에서 직선까지 가장 짧은 길",
  description: "직선 위의 점 Q를 움직여 점 P에서 직선까지 가장 짧은 길을 찾고, 그 길이를 직선의 방정식의 계수로 구해요.",
  strand: "geometry",
  lab: true,
};

/**
 * params
 * - line: [a, b, c] — 직선 ax + by + c = 0 (정수, a와 b가 함께 0은 아님). 기본 [1, -2, 2]
 * - P: 점 P의 처음 자리(정수 격자). 기본 [3, -1]
 * - q: 점 Q의 처음 자리(직선을 따라 수선의 발에서 몇 걸음 떨어졌는지, 정수). 기본 4.  noQ: true면 Q 없이 수선만 보인다
 * - onLine2: 수 c2를 주면 평행한 직선 ax + by + c2 = 0을 그리고 P가 그 위에서만 움직인다(평행한 두 직선 사이의 거리)
 * - drop: "세로로 잰 길이"(P에서 y축에 평행하게 직선까지)를 처음부터 보일지. 기본 false
 * - formula: 공식에 넣은 계산을 보일지. 기본 true.  showDistance: 거리 값을 보일지. 기본 true
 * - view: [xMin, xMax, yMin, yMax]. 기본 [-6, 6, -6, 6]
 * - lock: true | ["P", "Q", "drop"]
 *
 * onState: { a, b, c, P, Q: [x, y]|null, pq: number|null, value, den, dist, isFoot }
 *   value = a·x₁ + b·y₁ + c, den = a² + b², dist = |value| / √den, isFoot = Q가 수선의 발인지(Q가 없으면 true)
 */
type Params = {
  line?: [number, number, number];
  P?: Vec2;
  q?: number;
  noQ?: boolean;
  onLine2?: number;
  drop?: boolean;
  formula?: boolean;
  showDistance?: boolean;
  view?: [number, number, number, number];
  lock?: boolean | string[];
};

export interface PointLineShortestPathState {
  a: number;
  b: number;
  c: number;
  P: Vec2;
  Q: Vec2 | null;
  pq: number | null;
  value: number;
  den: number;
  dist: number;
  isFoot: boolean;
}

const vec = (v: unknown, d: Vec2): Vec2 => (Array.isArray(v) && v.length === 2 && v.every((k) => typeof k === "number" && Number.isFinite(k)) ? [v[0], v[1]] : d);
const par = (v: number) => (v < 0 ? `(${v})` : `${v}`);

/** |v| / √den 을 가장 간단한 꼴로(분모의 유리화까지) */
function texOverRoot(v: number, den: number): string {
  const n = Math.abs(v);
  if (n === 0) return "0";
  let k = 1;
  for (let i = Math.floor(Math.sqrt(den)); i > 1; i--)
    if (den % (i * i) === 0) {
      k = i;
      break;
    }
  const r = den / (k * k); // √den = k√r
  // n / (k√r) = n√r / (k·r)
  const g = gcd(n, k * r);
  const top = n / g;
  const bot = (k * r) / g;
  const root = r === 1 ? "" : `\\sqrt{${r}}`;
  const numer = root ? `${top === 1 ? "" : top}${root}` : `${top}`;
  return bot === 1 ? numer : `\\frac{${numer}}{${bot}}`;
}
/** ax + by + c 에 점을 넣은 식 */
function texSub(a: number, b: number, c: number, P: Vec2): string {
  const parts: string[] = [];
  if (a !== 0) parts.push(`${a} \\times ${par(P[0])}`);
  if (b !== 0) parts.push(`${parts.length ? (b < 0 ? "- " : "+ ") + Math.abs(b) : b} \\times ${par(P[1])}`);
  if (c !== 0) parts.push(`${c < 0 ? "-" : "+"} ${Math.abs(c)}`);
  return parts.join(" ");
}

export default function PointLineShortestPath({ params, onState }: WidgetProps<Params, PointLineShortestPathState>) {
  const pr = withDefaults(params, {
    line: [1, -2, 2] as number[],
    P: [3, -1] as number[],
    q: 4,
    noQ: false,
    onLine2: undefined as number | undefined,
    drop: false,
    formula: true,
    showDistance: true,
    view: [-6, 6, -6, 6] as number[],
    lock: false as boolean | string[],
  });
  const [xMin, xMax, yMin, yMax] = pr.view.length === 4 && pr.view[1] > pr.view[0] && pr.view[3] > pr.view[2] ? pr.view : [-6, 6, -6, 6];
  const ok = pr.line.length === 3 && pr.line.every((k) => Number.isInteger(k)) && (pr.line[0] !== 0 || pr.line[1] !== 0);
  const [a, b, c] = ok ? pr.line : [1, -2, 2];
  const den = a * a + b * b;
  const lk = (k: string) => isLocked(pr.lock, k);
  const c2 = typeof pr.onLine2 === "number" && Number.isInteger(pr.onLine2) ? pr.onLine2 : null;
  const hasQ = !pr.noQ;

  // 직선 위의 방향(오른쪽, 세로 직선이면 위쪽)
  const u: Vec2 = b !== 0 ? (b > 0 ? [b, -a] : [-b, a]) : [0, Math.abs(a)];
  const inside = (v: Vec2) => v[0] >= xMin && v[0] <= xMax && v[1] >= yMin && v[1] <= yMax;
  /** 평행한 직선 ax + by + c2 = 0 위의 격자점 가운데 v에 가장 가까운 것 */
  const lattice2 = (v: Vec2): Vec2 | null => {
    if (c2 == null) return null;
    let best: Vec2 | null = null;
    for (let x = Math.ceil(xMin); x <= Math.floor(xMax); x++)
      for (let y = Math.ceil(yMin); y <= Math.floor(yMax); y++)
        if (a * x + b * y + c2 === 0 && (!best || (x - v[0]) ** 2 + (y - v[1]) ** 2 < (best[0] - v[0]) ** 2 + (best[1] - v[1]) ** 2)) best = [x, y];
    return best;
  };
  const fitP = (v: Vec2): Vec2 => lattice2(v) ?? [clamp(Math.round(v[0]), Math.ceil(xMin), Math.floor(xMax)), clamp(Math.round(v[1]), Math.ceil(yMin), Math.floor(yMax))];

  const [P, setP] = useState<Vec2>(() => fitP(vec(pr.P, [3, -1])));
  // Q = H + k·u/den (k는 정수 걸음). P가 움직여도 Q는 제자리에 있도록 직선 위 좌표 s = (Q·u)를 정수로 기억한다.
  const sOf = (v: Vec2) => v[0] * u[0] + v[1] * u[1]; // 격자점이면 정수
  const [s, setS] = useState(() => sOf(fitP(vec(pr.P, [3, -1]))) + Math.round(pr.q));

  const value = a * P[0] + b * P[1] + c;
  const H: Vec2 = [P[0] - (a * value) / den, P[1] - (b * value) / den];
  const F: Vec2 = [(-c * a) / den, (-c * b) / den]; // 원점에서 내린 수선의 발
  const at = (sv: number): Vec2 => [cleanFloat(F[0] + (sv * u[0]) / den), cleanFloat(F[1] + (sv * u[1]) / den)];
  const Q = at(s);
  const sH = sOf(P);
  const isFoot = !hasQ || s === sH;
  const dist = Math.abs(value) / Math.sqrt(den);
  const pq = hasQ ? Math.hypot(P[0] - Q[0], P[1] - Q[1]) : null;

  useReportState(onState, { a, b, c, P, Q: hasQ ? Q : null, pq: pq == null ? null : cleanFloat(pq), value, den, dist: cleanFloat(dist), isFoot });

  // Q의 제약: 직선 위 정수 걸음, 화면 안
  const snapQ = (v: Vec2): number => {
    let sv = Math.round(sOf(v));
    for (let i = 0; i < 400 && !inside(at(sv)); i++) sv += sv > sOf([0, 0]) ? -1 : 1;
    return sv;
  };
  const constrainQ: Constraint = Object.assign((v: Vec2): Vec2 => at(snapQ(v)), {
    along: (_p: Vec2, dir: 1 | -1) => {
      const nx = s + dir;
      return inside(at(nx)) ? at(nx) : at(s);
    },
  });
  const [drop, setDrop] = useState(pr.drop);
  const V: Vec2 | null = b !== 0 ? [P[0], cleanFloat(-(a * P[0] + c) / b)] : null;
  const showDrop = drop && V && value !== 0 && a !== 0 && inside(V);
  const end = hasQ ? Q : H;
  const far: Vec2 = [F[0] + u[0], F[1] + u[1]];
  const F2: Vec2 | null = c2 == null ? null : [(-c2 * a) / den, (-c2 * b) / den];
  const lineTex = (cc: number) => {
    let out = "";
    const add = (k: number, sym: string) => {
      if (k === 0) return;
      const mag = Math.abs(k);
      const body = sym ? (mag === 1 ? sym : `${mag}${sym}`) : `${mag}`;
      out += out ? ` ${k < 0 ? "-" : "+"} ${body}` : `${k < 0 ? "-" : ""}${body}`;
    };
    add(a, "x");
    add(b, "y");
    add(cc, "");
    return `${out} = 0`;
  };
  // 이름표: P는 직선 반대쪽으로
  const awayN = value * b >= 0;

  return (
    <WidgetFrame
      hint={hasQ && !lk("Q") ? "직선 위의 점 Q(●)를 끌어 선분 PQ가 가장 짧아지는 곳을 찾아보세요" : "점 P(●)를 끌어 보세요"}
      readout={
        <>
          <Readout label="직선 l" tone="function">
            <Tex>{lineTex(c)}</Tex>
          </Readout>
          {hasQ && (
            <Readout label="선분 PQ의 길이" tone={isFoot ? "good" : "brand"} emphasis={isFoot}>
              {`${isFoot && Math.abs((pq as number) - Math.round(pq as number)) > 1e-9 ? "약 " : ""}${fmtNum(pq as number, { digits: 2 })}${isFoot ? " (가장 짧아요)" : ""}`}
            </Readout>
          )}
          {showDrop && V && (
            <Readout label="세로로 잰 길이 PV" tone="gold">
              <Tex>{`\\frac{${Math.abs(value)}}{${Math.abs(b)}}`}</Tex>
            </Readout>
          )}
          {pr.formula && (!hasQ || isFoot) && (
            <Readout label="거리 PH" tone="brand" emphasis>
              <Tex>{`\\frac{|${texSub(a, b, c, P)}|}{\\sqrt{${par(a)}^2 + ${par(b)}^2}} = ${Number.isInteger(Math.sqrt(den)) ? "" : `\\frac{${Math.abs(value)}}{\\sqrt{${den}}} = `}${texOverRoot(value, den)}`}</Tex>
            </Readout>
          )}
          {!pr.formula && pr.showDistance && (!hasQ || isFoot) && (
            <Readout label="거리 PH" tone="brand" emphasis>
              <Tex>{texOverRoot(value, den)}</Tex>
            </Readout>
          )}
        </>
      }
      controls={!lk("drop") && b !== 0 && a !== 0 ? <Toggle label="세로로 잰 길이 보기" checked={drop} onChange={setDrop} /> : undefined}
    >
      <Stage xMin={xMin} xMax={xMax} yMin={yMin} yMax={yMax} grid axes label="좌표평면 위의 직선 l과 점 P">
        <Line from={F} to={far} tone="function" weight={2.5} />
        {F2 && <Line from={F2} to={[F2[0] + u[0], F2[1] + u[1]]} tone="soft" weight={2} />}
        {showDrop && V && (
          <>
            <Segment from={P} to={V} tone="gold" weight={2.5} />
            <Segment from={V} to={H} tone="gold" weight={2.5} opacity={0.5} />
            <Point x={V[0]} y={V[1]} tone="gold" radius={4} />
            <Label x={V[0]} y={V[1]} place={awayN ? "s" : "n"} gap={9} tone="gold" size={13} weight="bold">
              V
            </Label>
          </>
        )}
        {value !== 0 && <Segment from={P} to={end} tone={isFoot ? "good" : "brand"} weight={3} />}
        {isFoot && value !== 0 && <AngleMark vertex={H} a={P} b={[H[0] + u[0], H[1] + u[1]]} radius={14} tone="good" />}
        {(!hasQ || isFoot) && <Point x={H[0]} y={H[1]} tone="good" radius={4.5} />}
        {hasQ &&
          (lk("Q") ? (
            <Point x={Q[0]} y={Q[1]} tone="brand" radius={6} />
          ) : (
            <DragPoint
              x={Q[0]}
              y={Q[1]}
              label="직선 위의 점 Q"
              tone={isFoot ? "good" : "brand"}
              constrain={constrainQ}
              keyStep={1}
              bigStepFactor={1}
              valueText={() => `Q(${fmtNum(Q[0], { digits: 2 })}, ${fmtNum(Q[1], { digits: 2 })}), 선분 PQ의 길이 ${fmtNum(pq as number, { digits: 2 })}`}
              onChange={(v) => setS(snapQ(v))}
            />
          ))}
        {lk("P") ? (
          <Point x={P[0]} y={P[1]} tone="ink" radius={6} />
        ) : (
          <DragPoint x={P[0]} y={P[1]} label="점 P" tone="ink" snap={c2 == null ? 1 : (v) => fitP(v)} keyStep={c2 == null ? 1 : Math.max(1, Math.abs(u[0]) / (gcd(Math.abs(a), Math.abs(b)) || 1))} bubble={(v) => `P${fmtCoord(v)}`} valueText={(v) => `P${fmtCoord(v)}`} onChange={(v) => setP(fitP(v))} />
        )}
        <Label x={P[0]} y={P[1]} place={awayN ? "n" : "s"} gap={13} tone="ink" size={13} weight="bold">
          {`P${fmtCoord(P)}`}
        </Label>
        {hasQ ? (
          <Label x={Q[0]} y={Q[1]} place={awayN ? "s" : "n"} gap={13} tone={isFoot ? "good" : "brand"} size={13} weight="bold">
            {isFoot ? "Q = H" : "Q"}
          </Label>
        ) : (
          <Label x={H[0]} y={H[1]} place={awayN ? "s" : "n"} gap={11} tone="good" size={13} weight="bold">
            H
          </Label>
        )}
      </Stage>
    </WidgetFrame>
  );
}
