"use client";
import { useState, type ReactNode } from "react";
import { WidgetHost } from "@/components/common/WidgetHost";
import NumberLineExplorer from "@/widgets/NumberLineExplorer";
import BalanceScale from "@/widgets/BalanceScale";
import GraphPlotter from "@/widgets/GraphPlotter";
import {
  AngleMark,
  Arc,
  Circle,
  DragPoint,
  FillBetween,
  FunctionPlot,
  JumpArrow,
  KitButton,
  Label,
  Line,
  NumberLine,
  NumberLineInterval,
  NumberLinePoint,
  ParametricPlot,
  PlaybackControls,
  Point,
  Polygon,
  Ray,
  Readout,
  Rect,
  Segment,
  Segmented,
  Slider,
  Stage,
  Stepper,
  Tex,
  Toggle,
  Vector,
  WidgetFrame,
  angleDeg,
  fmtCoord,
  fmtFrac,
  fmtNum,
  fmtSigned,
  josa,
  onCircle,
  onGraph,
  onHorizontal,
  onLine,
  texFrac,
  texLinear,
  texPoly,
  useAnimation,
  type Vec2,
} from "@/widgets/kit";

function Section({ id, title, note, children }: { id: string; title: string; note?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} data-testid={id} className="scroll-mt-4">
      <h2 className="mb-1 text-lg font-semibold text-ink">{title}</h2>
      {note && <p className="mb-3 text-sm text-ink-soft">{note}</p>}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-5">{children}</div>
    </section>
  );
}

export function KitDemo() {
  return (
    <main className="mx-auto w-full max-w-3xl space-y-12 px-4 py-8 sm:px-6">
      <header>
        <p className="text-xs font-semibold tracking-wide text-brand">개발용</p>
        <h1 className="text-2xl font-bold text-ink">위젯 kit 갤러리</h1>
        <p className="mt-1 text-sm text-ink-soft">
          <code>src/widgets/kit</code>의 도구와 본보기 위젯 3개. 마우스·터치·키보드(Tab → 화살표, Shift = 큰 걸음, Esc = 끌기 취소)로 만져 보세요.
        </p>
      </header>

      <Section id="stage" title="좌표 무대 · 끌 수 있는 점 · 기하" note="Stage(grid, axes) + DragPoint(snap 0.5) + Polygon + AngleMark + Label">
        <TriangleDemo />
        <ConstraintDemo />
      </Section>

      <Section id="plots" title="함수 그래프 · 영역" note="FunctionPlot은 불연속·발산을 끊어 그린다. FillBetween으로 정적분 넓이와 부등식 영역.">
        <PlotGallery />
        <IntegralDemo />
        <InequalityDemo />
      </Section>

      <Section id="controls" title="컨트롤 · 애니메이션" note="Slider, Stepper, Toggle, Segmented, KitButton, PlaybackControls + useAnimation">
        <ControlsDemo />
        <AnimationDemo />
      </Section>

      <Section id="numberline" title="수직선 도구" note="NumberLine, NumberLinePoint, JumpArrow, NumberLineInterval">
        <NumberLineDemo />
      </Section>

      <Section id="format" title="값 포맷 도우미">
        <FormatDemo />
      </Section>

      <Section id="checks" title="고친 것 확인용" note="좁은 그리드 칸의 Segmented, 0 눈금 숫자(zero), 평각 AngleMark, 받침에 맞는 조사(josa)">
        <NarrowSegmentedDemo />
        <ZeroAxesDemo />
        <StraightAngleDemo />
      </Section>

      <Section id="widgets" title="본보기 위젯" note="각 위젯 아래에 onState로 받은 마지막 상태와 호출 횟수를 보여 준다(무한 루프 확인용).">
        <Logged name="NumberLineExplorer · point, 1/4" render={(on) => <NumberLineExplorer params={{ min: -3, max: 3, denominator: 4, value: -0.75, target: 1.5 }} onState={on} />} />
        <Logged name="NumberLineExplorer · add" render={(on) => <NumberLineExplorer params={{ mode: "add", min: -10, max: 10, start: -3, change: 5 }} onState={on} />} />
        <Logged name="BalanceScale · 3x + 2 = x + 8" render={(on) => <BalanceScale params={{ equation: "3x + 2 = x + 8" }} onState={on} />} />
        <Logged name="GraphPlotter · linear (WidgetHost 경유)" render={(on) => <WidgetHost widget="GraphPlotter" params={{ mode: "linear", a: 0.5, b: 1, marks: [[2, 3]] }} onState={on} />} />
        <Logged name="GraphPlotter · inverse" render={(on) => <GraphPlotter params={{ mode: "inverse", a: 4 }} onState={on} />} />
        <Logged name="GraphPlotter · vertex" render={(on) => <GraphPlotter params={{ mode: "vertex", a: 1, p: 1, q: -2, lock: ["q"] }} onState={on} />} />
      </Section>
    </main>
  );
}

/** 좁은 2칸 그리드 안의 Segmented: 칸을 밀어 넓히지 않고 다음 줄로 내려가야 한다 */
function NarrowSegmentedDemo() {
  const [v, setV] = useState("a");
  const opts = ["가로 막대", "세로 막대", "꺾은선", "원그래프", "띠그래프"].map((l, i) => ({ value: "abcde"[i], label: l }));
  return (
    <WidgetFrame title="좁은 칸의 Segmented">
      <div data-testid="narrow-grid" className="grid grid-cols-2 gap-2" style={{ width: 300 }}>
        <div className="rounded-lg border border-dashed border-line p-1">
          <Segmented label="그래프" value={v} onChange={setV} options={opts} />
        </div>
        <div className="rounded-lg border border-dashed border-line p-1 text-xs text-ink-soft">옆 칸(150px 그대로여야 해요)</div>
      </div>
    </WidgetFrame>
  );
}

function ZeroAxesDemo() {
  return (
    <WidgetFrame title="0 눈금 숫자: zero">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        <Stage xMin={-1} xMax={6} yMin={-1} yMax={5} grid axes={{ zero: true, origin: false }} label="원점에 0" />
        <Stage xMin={0} xMax={6} yMin={2} yMax={7} grid axes={{ zero: true, origin: false }} label="x축은 y=2에서, 0은 x에만" />
        <Stage xMin={-3} xMax={3} yMin={-1} yMax={1} height={90} axes={{ show: "x", zero: "x", origin: false, yLabel: "" }} label="x축만" />
      </div>
    </WidgetFrame>
  );
}

function StraightAngleDemo() {
  const [t, setT] = useState(180);
  const B: Vec2 = [2 * Math.cos((t * Math.PI) / 180), 2 * Math.sin((t * Math.PI) / 180)];
  return (
    <WidgetFrame
      title="AngleMark: 평각과 직각"
      readout={<Readout label="조사">{`${josa(3, "으로/로")} 나누기 · ${josa(2, "으로/로")} 나누기 · ${josa("3/4", "을/를")} · ${josa("1학년 전체", "과/와")}`}</Readout>}
      controls={<Slider label="각" value={t} onChange={setT} min={10} max={180} step={10} unit="°" />}
    >
      <Stage xMin={-3} xMax={3} yMin={-0.8} yMax={2.6} label="각 AOB">
        <Ray from={[0, 0]} to={[2, 0]} />
        <Ray from={[0, 0]} to={B} tone="geometry" />
        <AngleMark vertex={[0, 0]} a={[2, 0]} b={B} label={`${t}°`} />
      </Stage>
    </WidgetFrame>
  );
}

/** onState 기록기. 부모가 매번 새 함수를 내리고 setState해도 위젯이 루프를 만들지 않는지 확인한다. */
function Logged({ name, render }: { name: string; render: (on: (s: unknown) => void) => ReactNode }) {
  const [log, setLog] = useState<{ n: number; last: unknown }>({ n: 0, last: null });
  return (
    <div className="min-w-0 space-y-2">
      <h3 className="text-sm font-semibold text-ink-soft">{name}</h3>
      {render((s) => setLog((l) => ({ n: l.n + 1, last: s })))}
      <pre data-testid="state-log" className="overflow-x-auto rounded-lg bg-sunken px-3 py-2 text-xs text-ink-soft">
        onState ×<span data-testid="state-count">{log.n}</span> {JSON.stringify(log.last)}
      </pre>
    </div>
  );
}

/* ───────── 무대 데모 ───────── */

function TriangleDemo() {
  const [A, setA] = useState<Vec2>([-3, -2]);
  const [B, setB] = useState<Vec2>([3, -2]);
  const [C, setC] = useState<Vec2>([0, 3]);
  return (
    <WidgetFrame
      title="삼각형"
      hint="꼭짓점을 끌어 보세요 (0.5 격자)"
      readout={
        <>
          <Readout label="A">{fmtCoord(A)}</Readout>
          <Readout label="B">{fmtCoord(B)}</Readout>
          <Readout label="C">{fmtCoord(C)}</Readout>
          <Readout label="세 각의 합" tone="geometry">
            {fmtNum(angleDeg(A, B, C) + angleDeg(B, C, A) + angleDeg(C, A, B), { digits: 1 })}°
          </Readout>
        </>
      }
    >
      <Stage xMin={-5} xMax={5} yMin={-4} yMax={5} grid={{ subdivisions: 2 }} axes label="삼각형 ABC">
        <Polygon points={[A, B, C]} tone="geometry" />
        <AngleMark vertex={A} a={B} b={C} label={`${fmtNum(angleDeg(A, B, C), { digits: 0 })}°`} />
        <AngleMark vertex={B} a={C} b={A} label={`${fmtNum(angleDeg(B, C, A), { digits: 0 })}°`} />
        <AngleMark vertex={C} a={A} b={B} label={`${fmtNum(angleDeg(C, A, B), { digits: 0 })}°`} />
        <Label x={A[0]} y={A[1]} place="sw" weight="bold">A</Label>
        <Label x={B[0]} y={B[1]} place="se" weight="bold">B</Label>
        <Label x={C[0]} y={C[1]} place="n" gap={12} weight="bold">C</Label>
        <DragPoint x={A[0]} y={A[1]} onChange={setA} label="꼭짓점 A" snap={0.5} tone="geometry" bubble />
        <DragPoint x={B[0]} y={B[1]} onChange={setB} label="꼭짓점 B" snap={0.5} tone="geometry" bubble />
        <DragPoint x={C[0]} y={C[1]} onChange={setC} label="꼭짓점 C" snap={0.5} tone="geometry" bubble />
      </Stage>
    </WidgetFrame>
  );
}

function ConstraintDemo() {
  const [P, setP] = useState<Vec2>([Math.cos(0.8) * 3, Math.sin(0.8) * 3]);
  const [Q, setQ] = useState<Vec2>([1, 0.5]);
  const [R, setR] = useState<Vec2>([-2, 1]);
  const ang = Math.atan2(P[1], P[0]);
  const g = (x: number) => (x * x) / 4 - 3;
  return (
    <WidgetFrame
      title="제약이 있는 점"
      hint="원 위(onCircle) · 직선 위(onLine) · 그래프 위(onGraph). 키보드 화살표도 길을 따라가요"
      readout={
        <>
          <Readout label="원 위 P" tone="brand">
            {fmtCoord(P)} · {fmtNum((((ang * 180) / Math.PI) + 360) % 360, { digits: 0 })}°
          </Readout>
          <Readout label="직선 위 Q" tone="algebra">{fmtCoord(Q)}</Readout>
          <Readout label="그래프 위 R" tone="function">{fmtCoord(R)}</Readout>
        </>
      }
    >
      <Stage xMin={-5} xMax={5} yMin={-4} yMax={4} grid axes label="제약 데모">
        <Circle center={[0, 0]} r={3} tone="brand" weight={1.5} dashed />
        <Arc center={[0, 0]} r={0.9} from={0} to={(ang + 2 * Math.PI) % (2 * Math.PI)} tone="brand" sector />
        <Vector from={[0, 0]} to={P} tone="brand" />
        <Line from={[-4, -1.5]} to={[4, 2.5]} tone="algebra" weight={1.5} />
        <Ray from={[-4, 3]} to={[-3, 2]} tone="soft" weight={1.5} dashed />
        <FunctionPlot f={g} weight={1.5} />
        <Label x={P[0]} y={P[1]} place="ne" gap={12} tex="P" tone="brand" />
        <Label x={-4.6} y={3.3} place="e" tex="\text{반직선}" tone="soft" size={12} />
        <DragPoint x={P[0]} y={P[1]} onChange={setP} label="원 위의 점 P" constrain={onCircle([0, 0], 3)} keyStep={0.25} />
        <DragPoint x={Q[0]} y={Q[1]} onChange={setQ} label="직선 위의 점 Q" constrain={onLine([-4, -1.5], [4, 2.5])} snap={0.5} tone="algebra" />
        <DragPoint x={R[0]} y={R[1]} onChange={setR} label="그래프 위의 점 R" constrain={onGraph(g)} keyStep={0.25} tone="function" bubble />
      </Stage>
    </WidgetFrame>
  );
}

/* ───────── 그래프 데모 ───────── */

const FNS: Record<string, { tex: string; f: (x: number) => number }> = {
  inv: { tex: "y = \\frac{1}{x}", f: (x) => 1 / x },
  tan: { tex: "y = \\tan x", f: Math.tan },
  sqrt: { tex: "y = \\sqrt{x}", f: Math.sqrt },
  floor: { tex: "y = [x]", f: Math.floor },
  wild: { tex: "y = \\sin\\frac{1}{x}", f: (x) => Math.sin(1 / x) },
  cubic: { tex: "y = x^3 - 3x", f: (x) => x ** 3 - 3 * x },
};

function PlotGallery() {
  const [k, setK] = useState("inv");
  return (
    <WidgetFrame
      title="FunctionPlot"
      readout={
        <Readout tone="function">
          <Tex>{FNS[k].tex}</Tex>
        </Readout>
      }
      controls={
        <Segmented
          label="함수"
          value={k}
          onChange={setK}
          options={[
            { value: "inv", label: "1/x" },
            { value: "tan", label: "tan" },
            { value: "sqrt", label: "√x" },
            { value: "floor", label: "[x]" },
            { value: "wild", label: "sin(1/x)" },
            { value: "cubic", label: "x³−3x" },
          ]}
        />
      }
    >
      <Stage xMin={-6} xMax={6} yMin={-4} yMax={4} grid axes label="함수 그래프">
        <FunctionPlot f={FNS[k].f} />
      </Stage>
    </WidgetFrame>
  );
}

function IntegralDemo() {
  const [a, setA] = useState(-1);
  const [b, setB] = useState(2);
  const [n, setN] = useState(4);
  const [riemann, setRiemann] = useState(true);
  const f = (x: number) => 0.25 * x * x + 0.5;
  const lo = Math.min(a, b), hi = Math.max(a, b);
  const w = (hi - lo) / n;
  const exact = (x: number) => x ** 3 / 12 + 0.5 * x;
  const area = exact(hi) - exact(lo);
  const sum = Array.from({ length: n }, (_, i) => f(lo + i * w) * w).reduce((s, v) => s + v, 0);
  return (
    <WidgetFrame
      title="정적분 넓이 (FillBetween + Rect)"
      hint="x축 위의 두 점을 끌어 구간을 바꿔요"
      readout={
        <>
          <Readout label="넓이">{fmtNum(area, { digits: 3 })}</Readout>
          {riemann && <Readout label={`직사각형 ${n}개 (왼쪽 끝)`}>{fmtNum(sum, { digits: 3 })}</Readout>}
        </>
      }
      controls={
        <>
          <Stepper label="직사각형 수" value={n} onChange={setN} min={1} max={40} />
          <Toggle label="직사각형" checked={riemann} onChange={setRiemann} />
        </>
      }
    >
      <Stage xMin={-4} xMax={4} yMin={-1} yMax={5} grid axes label="정적분 넓이">
        <FillBetween f={f} from={lo} to={hi} />
        {riemann && Array.from({ length: n }, (_, i) => <Rect key={i} x={lo + i * w} y={0} width={w} height={f(lo + i * w)} tone="gold" fillOpacity={0.18} />)}
        <FunctionPlot f={f} />
        <Segment from={[a, 0]} to={[a, f(a)]} tone="function" weight={1.25} dashed />
        <Segment from={[b, 0]} to={[b, f(b)]} tone="function" weight={1.25} dashed />
        <DragPoint x={a} y={0} onChange={(p) => setA(p[0])} label="구간의 시작 a" constrain={onHorizontal(0)} snap={[0.25, 0]} bubble={(p) => `a = ${fmtNum(p[0])}`} tone="function" />
        <DragPoint x={b} y={0} onChange={(p) => setB(p[0])} label="구간의 끝 b" constrain={onHorizontal(0)} snap={[0.25, 0]} bubble={(p) => `b = ${fmtNum(p[0])}`} tone="function" />
      </Stage>
    </WidgetFrame>
  );
}

function InequalityDemo() {
  const [m, setM] = useState(0.5);
  const [c, setC] = useState(-1);
  return (
    <WidgetFrame
      title="부등식 영역"
      readout={
        <Readout tone="algebra">
          <Tex>{texLinear(m, c, { frac: true }).replace("=", ">")}</Tex>
        </Readout>
      }
      controls={
        <>
          <Slider label="기울기" value={m} onChange={setM} min={-3} max={3} step={0.25} tone="algebra" />
          <Slider label="y절편" value={c} onChange={setC} min={-4} max={4} step={0.5} tone="algebra" marks />
        </>
      }
    >
      <Stage xMin={-5} xMax={5} yMin={-5} yMax={5} grid axes label="부등식 영역">
        <FillBetween f={(x) => m * x + c} g={5} tone="algebra" opacity={0.16} />
        <FunctionPlot f={(x) => m * x + c} tone="algebra" dashed />
        <Label x={-4.6} y={4.3} place="e" tex="y > ax + b" tone="algebra" />
      </Stage>
    </WidgetFrame>
  );
}

/* ───────── 컨트롤 데모 ───────── */

function ControlsDemo() {
  const [len, setLen] = useState(12);
  const [temp, setTemp] = useState(-3);
  const [cnt, setCnt] = useState(3);
  const [on, setOn] = useState(true);
  const [seg, setSeg] = useState<"a" | "b" | "c">("a");
  const [clicks, setClicks] = useState(0);
  return (
    <WidgetFrame
      title="컨트롤"
      readout={
        <>
          <Readout label="길이">{fmtNum(len)}cm</Readout>
          <Readout label="기온">{fmtSigned(temp)}°C</Readout>
          <Readout label="개수">{cnt}</Readout>
          <Readout label="토글">{on ? "켜짐" : "꺼짐"}</Readout>
          <Readout label="선택">{seg}</Readout>
          <Readout label="버튼">{clicks}</Readout>
        </>
      }
      controls={
        <>
          <Slider label="길이" value={len} onChange={setLen} min={0} max={20} step={0.5} unit="cm" marks />
          <Slider label="기온(음수 범위)" value={temp} onChange={setTemp} min={-10} max={10} step={1} unit="°C" tone="bad" format={(v) => fmtSigned(v)} />
          <Stepper label="개수" value={cnt} onChange={setCnt} min={0} max={10} />
          <Toggle label="격자 보이기" checked={on} onChange={setOn} />
          <Segmented
            label="모드"
            value={seg}
            onChange={setSeg}
            options={[
              { value: "a", label: "가" },
              { value: "b", label: "나" },
              { value: "c", label: "다", disabled: false },
            ]}
          />
          <div className="flex gap-2">
            <KitButton variant="primary" onClick={() => setClicks((c) => c + 1)}>
              누르기
            </KitButton>
            <KitButton onClick={() => setClicks(0)}>초기화</KitButton>
            <KitButton variant="ghost" disabled>
              꺼진 버튼
            </KitButton>
          </div>
        </>
      }
    >
      <div className="px-2 py-3 text-sm text-ink-soft">아래 컨트롤은 모두 44px 이상의 터치 타깃이에요.</div>
    </WidgetFrame>
  );
}

function AnimationDemo() {
  const anim = useAnimation({ speed: 1, loop: true, duration: Math.PI * 2 });
  const t = anim.t;
  const P: Vec2 = [Math.cos(t), Math.sin(t)];
  return (
    <WidgetFrame
      title="useAnimation · 단위원"
      hint={anim.reducedMotion ? "동작 줄이기가 켜져 있어 자동 재생하지 않아요" : undefined}
      readout={
        <>
          <Readout label="θ">{fmtNum((t * 180) / Math.PI, { digits: 0 })}°</Readout>
          <Readout label="cos θ" tone="function">{fmtNum(P[0])}</Readout>
          <Readout label="sin θ" tone="data">{fmtNum(P[1])}</Readout>
        </>
      }
      controls={<PlaybackControls anim={anim} speeds={[0.5, 1, 2]} />}
    >
      <Stage xMin={-1.6} xMax={1.6} yMin={-1.3} yMax={1.3} grid={{ step: 0.5 }} axes={{ step: 0.5 }} maxHeight={300} label="단위원 위를 도는 점">
        <ParametricPlot xy={(s) => [Math.cos(s), Math.sin(s)]} t={[0, Math.PI * 2]} tone="faint" weight={1.5} />
        <Arc center={[0, 0]} r={0.3} from={0} to={t} tone="gold" sector />
        <Segment from={[0, 0]} to={P} tone="ink" weight={1.5} />
        <Segment from={[P[0], 0]} to={P} tone="data" weight={2.5} />
        <Segment from={[0, 0]} to={[P[0], 0]} tone="function" weight={2.5} />
        <Point x={P[0]} y={P[1]} tone="brand" radius={6} />
        <Label x={P[0]} y={P[1]} place="ne" tex="(\cos\theta, \sin\theta)" size={13} />
      </Stage>
    </WidgetFrame>
  );
}

/* ───────── 수직선 데모 ───────── */

function NumberLineDemo() {
  const [v, setV] = useState(0.75);
  return (
    <>
      <WidgetFrame title="분수 눈금 + 끌 수 있는 점" readout={<Readout label="P"><Tex>{texFrac(v)}</Tex></Readout>}>
        <NumberLine min={-2} max={2} subdivisions={4} labels="fraction" minorLabels label="−2부터 2까지, 1/4 간격 수직선">
          <NumberLinePoint value={v} onChange={setV} label="점 P" step={0.25} showValue="fraction" tone="number" />
        </NumberLine>
      </WidgetFrame>
      <WidgetFrame title="점프 화살표: 2 + 3 − 7" readout={<Readout><Tex>{"2 + 3 - 7 = -2"}</Tex></Readout>}>
        <NumberLine min={-5} max={6} above={80}>
          <JumpArrow from={0} to={2} label="+2" tone="soft" />
          <JumpArrow from={2} to={5} label="+3" tone="function" />
          <JumpArrow from={5} to={-2} label="−7" tone="algebra" level={1} />
          <NumberLinePoint value={-2} label="결과" tone="algebra" />
        </NumberLine>
      </WidgetFrame>
      <WidgetFrame title="구간: −2 ≤ x < 3, x > 4" readout={<Readout tone="algebra"><Tex>{"-2 \\le x < 3"}</Tex></Readout>}>
        <NumberLine min={-5} max={6} above={36}>
          <NumberLineInterval from={-2} to={3} includeTo={false} lift={14} />
          <NumberLineInterval from={4} to={Infinity} includeFrom={false} tone="data" lift={14} />
        </NumberLine>
      </WidgetFrame>
    </>
  );
}

/* ───────── 포맷 ───────── */

function FormatDemo() {
  const rows: [string, string][] = [
    ["fmtNum(-2.50)", fmtNum(-2.5)],
    ["fmtNum(0.1 + 0.2)", fmtNum(0.1 + 0.2)],
    ["fmtSigned(3)", fmtSigned(3)],
    ["fmtFrac(-0.75)", fmtFrac(-0.75)],
    ["fmtFrac(1/3)", fmtFrac(1 / 3)],
    ["fmtFrac(1.5, {mixed})", fmtFrac(1.5, { mixed: true })],
    ["fmtFrac(Math.PI)", fmtFrac(Math.PI)],
    ["fmtCoord([2, -1])", fmtCoord([2, -1])],
  ];
  const tex: [string, string][] = [
    ["texFrac(-0.75)", texFrac(-0.75)],
    ["texLinear(-1, 3)", texLinear(-1, 3)],
    ["texLinear(0.5, 0, {frac})", texLinear(0.5, 0, { frac: true })],
    ["texPoly([-4, 0, 1])", `y = ${texPoly([-4, 0, 1])}`],
  ];
  return (
    <div className="overflow-x-auto rounded-card border border-line bg-surface p-4 text-sm">
      <table className="w-full">
        <tbody>
          {rows.map(([k, v]) => (
            <tr key={k} className="border-b border-line last:border-0">
              <td className="py-1.5 pr-4 font-mono text-xs text-ink-soft">{k}</td>
              <td className="py-1.5 font-semibold">{v}</td>
            </tr>
          ))}
          {tex.map(([k, v]) => (
            <tr key={k} className="border-b border-line last:border-0">
              <td className="py-1.5 pr-4 font-mono text-xs text-ink-soft">{k}</td>
              <td className="py-1.5">
                <Tex>{v}</Tex>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
