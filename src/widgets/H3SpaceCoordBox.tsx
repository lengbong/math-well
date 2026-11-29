"use client";
/**
 * 방 모서리의 좌표공간: 방의 한 모서리를 원점 O, 바닥과 벽이 만나는 세 줄눈을 x축·y축·z축으로 삼는다.
 *
 * mode "point": P(a, b, c)를 x(주황) → y(파랑) → z(초록) 순서로 걸어가 찍는다. 상자 모양 점선, 좌표평면 위의 발.
 * mode "distance": 두 점 A, B를 맞은편 꼭짓점으로 하는 상자. 바닥 대각선(피타고라스 한 번) → AB(한 번 더).
 * mode "section": 선분 AB를 m : n으로 내분하는 점 P. 각 좌표마다 따로 내분한다.
 * mode "sphere": 중심 C(a, b, c), 반지름 r인 구. 점 Q가 구 위·안·밖인지, 세 좌표평면에 닿는지.
 *
 * params
 * - mode(기본 "point")
 * - P: 처음 점(기본 [2, 3, 2]) — point
 * - A, B: 두 점(기본 [1, 1, 0], [3, 4, 2]) — distance(B를 움직인다), section(고정)
 * - m, n: 내분 비(기본 1, 1) — section
 * - C, r: 구의 중심과 반지름(기본 [0, 0, 0], 2), Q: 확인할 점(선택) — sphere
 * - min, max: 좌표를 고를 범위(기본 −2, 4), rMax(기본 4)
 * - feet: 좌표평면 위의 발 보이기 처음값(기본 false) — point
 * - section: xy평면과 만나는 원 보이기 처음값(기본 false) — sphere
 * - lock: true 또는 ["x","y","z","r","m","n"]
 *
 * onState:
 * - point: { mode, P }
 * - distance: { mode, A, B, d2 }
 * - section: { mode, A, B, m, n, P }
 * - sphere: { mode, C, r, Q, q2, onSphere, touch: { xy, yz, zx } }
 */
import { useState, type ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Readout, Stepper, Toggle, WidgetFrame, clamp, fmtFrac, fmtNum, isLocked, josa, useReportState, withDefaults } from "@/widgets/kit";
import { RotateButtons, useOrbit } from "@/widgets/PrismPyramidViewer";
import { Dot, Path3, Poly, Seg, SpaceStage, TEXTBOOK_VIEW, Txt, padd, pmul, psub, type P3, type Proj } from "@/widgets/H3SpaceCubeLines";

export const meta: WidgetMeta = {
  title: "방 모서리의 좌표공간",
  description: "세 좌표축으로 공간의 점을 찍고, 두 점 사이의 거리·내분점·구의 방정식을 상자와 공으로 확인해요.",
  strand: "geometry",
  lab: true,
};

export type H3SpaceCoordBoxState =
  | { mode: "point"; P: P3 }
  | { mode: "distance"; A: P3; B: P3; d2: number }
  | { mode: "section"; A: P3; B: P3; m: number; n: number; P: P3 }
  | { mode: "sphere"; C: P3; r: number; Q: P3 | null; q2: number | null; onSphere: boolean; touch: { xy: boolean; yz: boolean; zx: boolean } };

const isP3 = (v: unknown): v is P3 => Array.isArray(v) && v.length === 3 && v.every((x) => typeof x === "number");
const AX = ["x", "y", "z"] as const;
const AX_CLS = ["stroke-strand-number", "stroke-strand-function", "stroke-strand-geometry"];
const AX_FILL = ["fill-strand-number", "fill-strand-function", "fill-strand-geometry"];
const AX_TONE = ["number", "function", "geometry"] as const;
const coord = (p: P3) => `(${p.map((v) => fmtFrac(v)).join(", ")})`;
const sq = (x: number) => x * x;
/** 식 안의 수: 음수는 괄호 */
const par = (x: number) => (x < 0 ? `(${fmtNum(x)})` : fmtNum(x));
/** (x − a)² 꼴 */
const term = (v: string, a: number) => (a === 0 ? `${v}²` : a > 0 ? `(${v} − ${fmtNum(a)})²` : `(${v} + ${fmtNum(-a)})²`);

/** 좌표축과 눈금 */
function Axes({ pr, lo, hi }: { pr: Proj; lo: number; hi: number }) {
  const out: ReactNode[] = [];
  for (let i = 0; i < 3; i++) {
    const e: P3 = [0, 0, 0];
    const a = [...e] as P3;
    const b = [...e] as P3;
    a[i] = Math.min(lo, 0) - 0.3;
    b[i] = hi + 0.9;
    out.push(<Seg key={`ax${i}`} pr={pr} a={a} b={b} cls={AX_CLS[i]} w={1.8} />);
    // 화살촉 대신 끝에 축 이름
    out.push(
      <Txt key={`al${i}`} pr={pr} p={b} away={[0, 0, 0]} off={12} cls={AX_FILL[i]} size={14}>
        {AX[i]}
      </Txt>,
    );
    for (let k = Math.ceil(lo); k <= hi; k++) {
      if (k === 0) continue;
      const q = [0, 0, 0] as P3;
      q[i] = k;
      out.push(<Dot key={`t${i}${k}`} pr={pr} p={q} r={2.2} cls={AX_FILL[i]} />);
      out.push(
        <Txt key={`tl${i}${k}`} pr={pr} p={q} dx={i === 2 ? -11 : 0} dy={i === 2 ? 0 : 11} cls="fill-ink-faint" size={10}>
          {fmtNum(k)}
        </Txt>,
      );
    }
  }
  out.push(
    <Txt key="O" pr={pr} p={[0, 0, 0]} dx={-10} dy={10} size={12}>
      O
    </Txt>,
  );
  return <>{out}</>;
}

/** 두 점을 맞은편 꼭짓점으로 하는 상자의 모서리(점선) */
function BoxEdges({ pr, a, b }: { pr: Proj; a: P3; b: P3 }) {
  const v = (i: number): P3 => [i & 1 ? b[0] : a[0], i & 2 ? b[1] : a[1], i & 4 ? b[2] : a[2]];
  const segs: ReactNode[] = [];
  for (let i = 0; i < 8; i++)
    for (const bit of [1, 2, 4])
      if (!(i & bit)) segs.push(<Seg key={`${i}-${bit}`} pr={pr} a={v(i)} b={v(i | bit)} cls="stroke-ink-faint" w={1.2} dashed />);
  return <>{segs}</>;
}

/** 바닥(xy평면) 한 칸 */
function FloorQuad({ pr, lo, hi }: { pr: Proj; lo: number; hi: number }) {
  const a = Math.min(lo, 0);
  return (
    <Poly
      pr={pr}
      pts={[
        [a, a, 0],
        [hi + 0.5, a, 0],
        [hi + 0.5, hi + 0.5, 0],
        [a, hi + 0.5, 0],
      ]}
      cls="fill-sunken"
      op={0.55}
    />
  );
}

/** A에서 B까지 x → y → z 순서로 걷는 세 토막 */
function Walk({ pr, a, b }: { pr: Proj; a: P3; b: P3 }) {
  const p1: P3 = [b[0], a[1], a[2]];
  const p2: P3 = [b[0], b[1], a[2]];
  return (
    <>
      <Seg pr={pr} a={a} b={p1} cls={AX_CLS[0]} w={3.5} />
      <Seg pr={pr} a={p1} b={p2} cls={AX_CLS[1]} w={3.5} />
      <Seg pr={pr} a={p2} b={b} cls={AX_CLS[2]} w={3.5} />
    </>
  );
}

export default function H3SpaceCoordBox({ params, onState }: WidgetProps<Record<string, unknown>, H3SpaceCoordBoxState>) {
  const p = withDefaults(params, {
    mode: "point" as string,
    P: [2, 3, 2] as unknown,
    A: [1, 1, 0] as unknown,
    B: [3, 4, 2] as unknown,
    m: 1,
    n: 1,
    C: [0, 0, 0] as unknown,
    r: 2,
    Q: undefined as unknown,
    min: -2,
    max: 4,
    rMax: 4,
    feet: false,
    section: false,
    lock: false as boolean | string[],
  });
  const lo = Math.round(Math.min(p.min, 0));
  const hi = Math.round(Math.max(p.max, 1));
  const cl = (v: number) => clamp(Math.round(v), lo, hi);
  const clP = (v: unknown, d: P3): P3 => (isP3(v) ? (v.map(cl) as P3) : d);
  const mode = (["point", "distance", "section", "sphere"].includes(p.mode) ? p.mode : "point") as H3SpaceCoordBoxState["mode"];

  const [P, setP] = useState<P3>(() => clP(p.P, [2, 3, 2]));
  const A0 = clP(p.A, [1, 1, 0]);
  const [B, setB] = useState<P3>(() => clP(p.B, [3, 4, 2]));
  const [m, setM] = useState(() => clamp(Math.round(p.m), 1, 6));
  const [n, setN] = useState(() => clamp(Math.round(p.n), 1, 6));
  const [C, setC] = useState<P3>(() => clP(p.C, [0, 0, 0]));
  const [r, setR] = useState(() => clamp(Math.round(p.r), 1, p.rMax));
  const [feet, setFeet] = useState(p.feet);
  const [cut, setCut] = useState(p.section);
  const Q = isP3(p.Q) ? p.Q : null;
  const orbit = useOrbit(TEXTBOOK_VIEW);

  // 상태
  const d = psub(B, A0);
  const d2 = sq(d[0]) + sq(d[1]) + sq(d[2]);
  const SP: P3 = [0, 1, 2].map((i) => (m * B[i] + n * A0[i]) / (m + n)) as P3;
  const q2 = Q ? sq(Q[0] - C[0]) + sq(Q[1] - C[1]) + sq(Q[2] - C[2]) : null;
  const touch = { xy: r === Math.abs(C[2]), yz: r === Math.abs(C[0]), zx: r === Math.abs(C[1]) };
  const state: H3SpaceCoordBoxState =
    mode === "point"
      ? { mode, P }
      : mode === "distance"
        ? { mode, A: A0, B, d2 }
        : mode === "section"
          ? { mode, A: A0, B, m, n, P: SP }
          : { mode, C, r, Q, q2, onSphere: q2 !== null && q2 === r * r, touch };
  useReportState(onState, state);

  const lk = (k: string) => isLocked(p.lock, k);
  const setI = (set: (f: (v: P3) => P3) => void, i: number) => (v: number) => set((old) => old.map((x, j) => (j === i ? v : x)) as P3);
  const coordSteppers = (name: string, v: P3, set: (f: (v: P3) => P3) => void) =>
    AX.map((ax, i) => !lk(ax) && <Stepper key={ax} label={`${name}의 ${ax}좌표`} value={v[i]} onChange={setI(set, i)} min={lo} max={hi} tone={AX_TONE[i]} />);

  let readout: ReactNode = null;
  let controls: ReactNode = null;
  let hint = "";
  let label = "";
  let body: (pr: Proj) => ReactNode;

  if (mode === "point") {
    hint = "단추로 x, y, z좌표를 바꿔 보세요. 그림을 끌면 돌려 볼 수 있어요";
    label = `점 P${coord(P)}.`;
    readout = (
      <>
        <Readout label="점" tone="data" emphasis>{`P${coord(P)}`}</Readout>
        <Readout label="걷는 길">{`x로 ${fmtNum(P[0])} → y로 ${fmtNum(P[1])} → z로 ${fmtNum(P[2])}`}</Readout>
        {feet && <Readout label="xy평면 위의 발">{`(${fmtNum(P[0])}, ${fmtNum(P[1])}, 0)`}</Readout>}
      </>
    );
    controls = (
      <>
        {coordSteppers("P", P, setP)}
        <Toggle label="좌표평면 위의 발 보기" checked={feet} onChange={setFeet} />
      </>
    );
    body = (pr) => (
      <>
        <FloorQuad pr={pr} lo={lo} hi={hi} />
        <Axes pr={pr} lo={lo} hi={hi} />
        <BoxEdges pr={pr} a={[0, 0, 0]} b={P} />
        <Walk pr={pr} a={[0, 0, 0]} b={P} />
        {feet && (
          <>
            <Dot pr={pr} p={[P[0], P[1], 0]} r={4} cls="fill-strand-algebra" hollow />
            <Dot pr={pr} p={[0, P[1], P[2]]} r={4} cls="fill-strand-algebra" hollow />
            <Dot pr={pr} p={[P[0], 0, P[2]]} r={4} cls="fill-strand-algebra" hollow />
            <Seg pr={pr} a={P} b={[P[0], P[1], 0]} cls="stroke-strand-algebra" w={1.4} dashed />
          </>
        )}
        <Dot pr={pr} p={P} r={5.5} cls="fill-strand-data" />
        <Txt pr={pr} p={P} dy={-15} cls="fill-strand-data">{`P${coord(P)}`}</Txt>
      </>
    );
  } else if (mode === "distance") {
    const floor2 = sq(d[0]) + sq(d[1]);
    const root = Math.sqrt(d2);
    hint = "단추로 B의 좌표를 바꿔 보세요. 주황·파랑·초록이 상자의 세 모서리예요";
    label = `A${coord(A0)}, B${coord(B)}, 거리의 제곱 ${d2}.`;
    readout = (
      <>
        <Readout label="두 점">{`A${coord(A0)}, B${coord(B)}`}</Readout>
        <Readout label="세 모서리" tone="number">{`${fmtNum(Math.abs(d[0]))}, ${fmtNum(Math.abs(d[1]))}, ${fmtNum(Math.abs(d[2]))}`}</Readout>
        <Readout label="바닥 대각선²" tone="algebra">{`${par(d[0])}² + ${par(d[1])}² = ${floor2}`}</Readout>
        <Readout label="AB²" tone="data" emphasis>{`${floor2} + ${par(d[2])}² = ${d2}`}</Readout>
        <Readout label="AB" tone="data" emphasis>
          {Math.abs(root - Math.round(root)) < 1e-9 ? fmtNum(root) : `√${d2} ≈ ${fmtNum(root, { digits: 2 })}`}
        </Readout>
      </>
    );
    controls = <>{coordSteppers("B", B, setB)}</>;
    body = (pr) => {
      const mid: P3 = [B[0], B[1], A0[2]];
      return (
        <>
          <FloorQuad pr={pr} lo={lo} hi={hi} />
          <Axes pr={pr} lo={lo} hi={hi} />
          <BoxEdges pr={pr} a={A0} b={B} />
          <Walk pr={pr} a={A0} b={B} />
          <Seg pr={pr} a={A0} b={mid} cls="stroke-strand-algebra" w={2.5} dashed />
          <Seg pr={pr} a={A0} b={B} cls="stroke-strand-data" w={4} />
          <Dot pr={pr} p={A0} r={5} cls="fill-ink" />
          <Dot pr={pr} p={B} r={5.5} cls="fill-strand-data" />
          <Txt pr={pr} p={A0} away={B} off={14}>
            A
          </Txt>
          <Txt pr={pr} p={B} away={A0} off={14} cls="fill-strand-data">
            B
          </Txt>
        </>
      );
    };
  } else if (mode === "section") {
    hint = "단추로 m과 n을 바꿔 보세요. 선분이 m + n칸으로 나뉘어요";
    label = `A${coord(A0)}, ${josa(`B${coord(B)}`, "을/를")} ${josa(`${m} : ${n}`, "으로/로")} 내분하는 점 P${coord(SP)}.`;
    readout = (
      <>
        <Readout label="m : n" tone="data">{`${m} : ${n}`}</Readout>
        {AX.map((ax, i) => (
          <Readout key={ax} label={`${ax}좌표`} tone={AX_TONE[i]}>
            {`(${m}×${par(B[i])} + ${n}×${par(A0[i])}) ÷ ${m + n} = ${fmtFrac(SP[i])}`}
          </Readout>
        ))}
        <Readout label="내분점" tone="data" emphasis>{`P${coord(SP)}`}</Readout>
      </>
    );
    controls = (
      <>
        {!lk("m") && <Stepper label="m (A 쪽 칸 수)" value={m} onChange={setM} min={1} max={6} tone="data" />}
        {!lk("n") && <Stepper label="n (B 쪽 칸 수)" value={n} onChange={setN} min={1} max={6} tone="function" />}
      </>
    );
    body = (pr) => {
      const k = m + n;
      const ticks = Array.from({ length: k - 1 }, (_, i) => padd(A0, pmul(psub(B, A0), (i + 1) / k)));
      return (
        <>
          <FloorQuad pr={pr} lo={lo} hi={hi} />
          <Axes pr={pr} lo={lo} hi={hi} />
          {/* 각 축 위의 그림자: 바닥에서도 같은 비로 나뉜다 */}
          <Seg pr={pr} a={[A0[0], A0[1], 0]} b={[B[0], B[1], 0]} cls="stroke-ink-faint" w={1.5} dashed />
          <Seg pr={pr} a={SP} b={[SP[0], SP[1], 0]} cls="stroke-ink-faint" w={1.2} dashed />
          <Dot pr={pr} p={[SP[0], SP[1], 0]} r={3} cls="fill-ink-faint" />
          <Seg pr={pr} a={A0} b={SP} cls="stroke-strand-data" w={4} />
          <Seg pr={pr} a={SP} b={B} cls="stroke-strand-function" w={4} />
          {ticks.map((q, i) => (
            <Dot key={i} pr={pr} p={q} r={2.6} cls="fill-surface" />
          ))}
          <Dot pr={pr} p={A0} r={5} />
          <Dot pr={pr} p={B} r={5} />
          <Dot pr={pr} p={SP} r={6} cls="fill-gold" />
          <Txt pr={pr} p={A0} dx={-14} dy={12}>{`A${coord(A0)}`}</Txt>
          <Txt pr={pr} p={B} dy={-15}>{`B${coord(B)}`}</Txt>
          <Txt pr={pr} p={SP} dx={16} dy={-14} cls="fill-gold">
            P
          </Txt>
        </>
      );
    };
  } else {
    const inside = q2 === null ? null : q2 < r * r ? "구의 안" : q2 === r * r ? "구 위" : "구의 밖";
    const crossR2 = r * r - sq(C[2]);
    hint = "단추로 중심과 반지름을 바꿔 보세요. 그림을 끌면 돌려 볼 수 있어요";
    label = `중심 C${coord(C)}, 반지름 ${r}인 구.`;
    readout = (
      <>
        <Readout label="구의 방정식" tone="brand" emphasis>
          {`${term("x", C[0])} + ${term("y", C[1])} + ${term("z", C[2])} = ${r * r}`}
        </Readout>
        {Q && q2 !== null && (
          <Readout label={`Q${coord(Q)}`} tone={q2 === r * r ? "good" : "soft"} emphasis={q2 === r * r}>
            {`CQ² = ${q2} → ${inside}`}
          </Readout>
        )}
        <Readout label="닿는 좌표평면">
          {[touch.xy && "xy평면", touch.yz && "yz평면", touch.zx && "zx평면"].filter(Boolean).join(", ") || "없음"}
        </Readout>
        {cut && <Readout label="xy평면과 만나는 곳">{crossR2 > 0 ? `반지름 √${crossR2}인 원` : crossR2 === 0 ? "한 점" : "만나지 않아요"}</Readout>}
      </>
    );
    controls = (
      <>
        {coordSteppers("중심 C", C, setC)}
        {!lk("r") && <Stepper label="반지름 r" value={r} onChange={setR} min={1} max={p.rMax} tone="brand" />}
        <Toggle label="xy평면과 만나는 곳 보기" checked={cut} onChange={setCut} />
      </>
    );
    body = (pr) => {
      const [cx, cy] = pr.pt(C);
      const circ = (ctr: P3, rad: number, plane: "xy" | "xz" | "yz") =>
        Array.from({ length: 65 }, (_, i) => {
          const a = (2 * Math.PI * i) / 64;
          const u = rad * Math.cos(a),
            v = rad * Math.sin(a);
          return padd(ctr, plane === "xy" ? [u, v, 0] : plane === "xz" ? [u, 0, v] : [0, u, v]);
        });
      return (
        <>
          <FloorQuad pr={pr} lo={lo} hi={hi} />
          <Axes pr={pr} lo={lo} hi={hi} />
          <circle cx={cx} cy={cy} r={r * pr.scale} className="fill-brand-soft stroke-brand" fillOpacity={0.35} strokeWidth={2} style={{ pointerEvents: "none" }} />
          <Path3 pr={pr} pts={circ(C, r, "xy")} cls="stroke-brand" w={1.2} dashed />
          <Path3 pr={pr} pts={circ(C, r, "yz")} cls="stroke-brand" w={1} dashed op={0.6} />
          {cut && crossR2 > 0 && <Path3 pr={pr} pts={circ([C[0], C[1], 0], Math.sqrt(crossR2), "xy")} cls="stroke-strand-algebra" w={3} />}
          {cut && crossR2 === 0 && <Dot pr={pr} p={[C[0], C[1], 0]} r={5} cls="fill-strand-algebra" />}
          <Seg pr={pr} a={C} b={[C[0], C[1], 0]} cls="stroke-ink-faint" w={1.2} dashed />
          <Seg pr={pr} a={C} b={padd(C, [0, r, 0])} cls="stroke-brand" w={2} />
          <Txt pr={pr} p={padd(C, [0, r / 2, 0])} dy={-10} cls="fill-brand" size={12}>
            r
          </Txt>
          <Dot pr={pr} p={C} r={4.5} cls="fill-brand" />
          <Txt pr={pr} p={C} dx={-14} dy={12} cls="fill-brand">
            C
          </Txt>
          {Q && (
            <>
              <Dot pr={pr} p={Q} r={5.5} cls={q2 === r * r ? "fill-good" : "fill-strand-data"} />
              <Txt pr={pr} p={Q} dx={14} dy={-12} cls={q2 === r * r ? "fill-good" : "fill-strand-data"}>
                Q
              </Txt>
            </>
          )}
        </>
      );
    };
  }

  const radius = Math.max(hi + 1.2, mode === "sphere" ? Math.max(...C.map(Math.abs)) + r + 0.6 : 0) * 0.85;
  return (
    <WidgetFrame hint={hint} readout={readout} controls={<>{controls}<RotateButtons rotate={orbit.rotate} /></>}>
      <SpaceStage orbit={orbit} radius={radius} center={[hi / 2.6, hi / 2.6, hi / 3]} label={label} aspect={0.78} minH={300} maxH={430}>
        {body}
      </SpaceStage>
    </WidgetFrame>
  );
}
