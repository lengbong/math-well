"use client";
/**
 * 함수 기계 이어 붙이기(고1 합성함수·역함수).
 * 수를 넣으면 첫 기계를 지나 나온 수가 그대로 다음 기계에 들어간다. 순서를 바꾸면 결과가 달라지고(교환법칙 ×),
 * 세 대를 어떻게 묶어도 결과는 같다(결합법칙 ○). 마지막 기계를 직접 만들어 '넣은 수가 그대로 나오게' 하면 역함수가 된다.
 */
import { Fragment, useState, type ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { KitButton, Readout, Segmented, Stepper, Tex, WidgetFrame, clamp, cleanFloat, fmtFrac, josa, texFrac, texPoly, tone as toneOf, useReportState, withDefaults, type Tone } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "함수 기계 이어 붙이기",
  description: "함수 기계를 두세 대 이어 붙여 수를 넣어 보고, 순서를 바꾸거나 묶는 법을 바꿔 봐요. 넣은 수가 그대로 나오게 하는 기계도 직접 만들어요.",
  strand: "function",
  lab: true,
};

/**
 * params
 * - machines: [{ name, ops: [{ op: "+"|"-"|"*"|"/"|"sq", n }], tone? }] 2~3대. 기본 f(x) = x + 3, g(x) = 2x
 *   (적힌 순서대로 지나간다. 첫 기계가 먼저)
 * - x: 처음 넣는 수, xRange: [최소, 최대]. 기본 1, [-5, 10]
 * - swap: '순서 바꾸기' 버튼(두 대일 때). 기본 false
 * - algebra: 식으로 이어 붙이는 과정을 보일지. 기본 false
 * - group: 세 대일 때 묶는 법 고르기. 기본 false
 * - build: 학생이 직접 만드는 기계의 번호(0부터). 기본 -1(없음)
 * - buildOps: 만드는 기계의 계산 칸 수(1~2). 기본 2
 * - table: 아래 표에 여러 x를 한꺼번에 넣어 본 결과를 보일 x 목록. 기본 []
 * - hideRules: 기계의 규칙을 가린다(앞 기계는 보인다). 기본 false
 *
 * onState: { order: string[], x, values: number[], out, composite: number[], identity, swapped, grouping, built }
 *   values[0] = x, values[i] = i번째 기계를 지난 수. composite는 이어 붙인 기계의 다항식 계수(낮은 차수부터).
 *   identity = 이어 붙인 기계가 넣은 수를 그대로 내놓는지(모든 x에서). built = 학생이 만든 계산 [{ op, n }]
 */
type Op = { op: string; n?: number };
type Machine = { name: string; ops: Op[]; tone?: string };
type Params = {
  machines?: Machine[];
  x?: number;
  xRange?: number[];
  swap?: boolean;
  algebra?: boolean;
  group?: boolean;
  build?: number;
  buildOps?: number;
  table?: number[];
  hideRules?: boolean;
};

export interface FuncMachineChainState {
  order: string[];
  x: number;
  values: number[];
  out: number;
  composite: number[];
  identity: boolean;
  swapped: boolean;
  grouping: number;
  built: Op[];
}

const DEFAULT_MACHINES: Machine[] = [
  { name: "f", ops: [{ op: "+", n: 3 }] },
  { name: "g", ops: [{ op: "*", n: 2 }] },
];
const TONES: Tone[] = ["function", "algebra", "geometry"];
const OPS = ["+", "-", "*", "/", "sq"];

/* ── 다항식(계수 배열, 낮은 차수부터) ── */
const trim = (p: number[]) => {
  const q = p.map((c) => cleanFloat(Math.round(c * 1e9) / 1e9));
  while (q.length > 1 && q[q.length - 1] === 0) q.pop();
  return q;
};
const add = (a: number[], b: number[]) => trim(Array.from({ length: Math.max(a.length, b.length) }, (_, i) => (a[i] ?? 0) + (b[i] ?? 0)));
const mul = (a: number[], b: number[]) => {
  const out = Array.from({ length: a.length + b.length - 1 }, () => 0);
  a.forEach((x, i) => b.forEach((y, j) => (out[i + j] += x * y)));
  return trim(out);
};
const compose = (G: number[], F: number[]) => {
  let out = [0];
  let pow = [1];
  for (let k = 0; k < G.length; k++) {
    out = add(out, pow.map((c) => c * G[k]));
    pow = mul(pow, F);
  }
  return trim(out);
};
const evalP = (p: number[], x: number) => cleanFloat(p.reduce((s, c, i) => s + c * x ** i, 0));

function opPoly(p: number[], o: Op): number[] {
  const n = typeof o.n === "number" && Number.isFinite(o.n) ? o.n : 1;
  switch (o.op) {
    case "+":
      return add(p, [n]);
    case "-":
      return add(p, [-n]);
    case "*":
      return trim(p.map((c) => c * n));
    case "/":
      return n === 0 ? p : trim(p.map((c) => c / n));
    case "sq":
      return mul(p, p);
    default:
      return p;
  }
}
const polyOf = (ops: Op[]) => ops.reduce(opPoly, [0, 1]);
const opText = (o: Op) => (o.op === "sq" ? "제곱" : `${o.op === "+" ? "+" : o.op === "-" ? "−" : o.op === "*" ? "×" : "÷"} ${fmtFrac(o.n ?? 1)}`);

const Arrow = () => (
  <svg viewBox="0 0 28 16" className="h-4 w-6 shrink-0 rotate-90 text-ink-faint sm:rotate-0" aria-hidden="true">
    <path d="M1 8h20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
    <path d="M27 8l-8-5v10z" fill="currentColor" />
  </svg>
);

export default function FuncMachineChain({ params, onState }: WidgetProps<Params, FuncMachineChainState>) {
  const p = withDefaults(params, {
    machines: DEFAULT_MACHINES as Machine[],
    x: 1,
    xRange: [-5, 10] as number[],
    swap: false,
    algebra: false,
    group: false,
    build: -1,
    buildOps: 2,
    table: [] as number[],
    hideRules: false,
  });
  const ms0 = p.machines.filter((m) => m && typeof m.name === "string" && Array.isArray(m.ops)).slice(0, 3);
  const ms = ms0.length >= 2 ? ms0 : DEFAULT_MACHINES;
  const lo = Math.round(p.xRange[0] ?? -5);
  const hi = Math.max(lo + 1, Math.round(p.xRange[1] ?? 10));
  const buildIdx = Number.isInteger(p.build) && p.build >= 0 && p.build < ms.length ? p.build : -1;
  const nOps = clamp(Math.round(p.buildOps), 1, 2);

  const [x, setX] = useState(() => clamp(Math.round(p.x), lo, hi));
  const [swapped, setSwapped] = useState(false);
  const [grouping, setGrouping] = useState(0);
  const [built, setBuilt] = useState<Op[]>(() => {
    const init = buildIdx >= 0 ? ms[buildIdx].ops.filter((o) => OPS.includes(o.op) && o.op !== "sq") : [];
    const out = init.slice(0, nOps).map((o) => ({ op: o.op, n: clamp(Math.round(o.n ?? 1), 1, 9) }));
    while (out.length < nOps) out.push({ op: "+", n: 1 });
    return out;
  });

  const machines = ms.map((m, i) => ({
    name: m.name,
    ops: i === buildIdx ? built : m.ops.filter((o) => OPS.includes(o.op)),
    tone: (TONES.includes(m.tone as Tone) ? m.tone : TONES[i]) as Tone,
    built: i === buildIdx,
  }));
  const order = swapped && machines.length === 2 ? [machines[1], machines[0]] : machines;
  const polys = order.map((m) => polyOf(m.ops));
  const values = [x];
  for (const P of polys) values.push(evalP(P, values[values.length - 1]));
  const out = values[values.length - 1];
  const composite = polys.reduce((acc, P) => compose(P, acc), [0, 1]);
  const identity = composite.length === 2 && composite[0] === 0 && composite[1] === 1;
  const compName = [...order].reverse().map((m) => m.name).join("\\circ ");

  useReportState(onState, { order: order.map((m) => m.name), x, values, out, composite, identity, swapped, grouping, built });

  const rule = (m: (typeof machines)[number], P: number[]) => `${m.name}(x) = ${texPoly(P, { frac: true })}`;
  const chip = "inline-flex min-h-10 min-w-10 items-center justify-center rounded-full px-3 text-base font-semibold";

  // 묶음(세 대): 0 = h∘(g∘f) → 앞 두 대, 1 = (h∘g)∘f → 뒤 두 대
  const three = order.length === 3 && p.group;
  const groupRange = three ? (grouping === 0 ? [0, 1] : [1, 2]) : null;
  const groupName = groupRange ? `${order[groupRange[1]].name}\\circ ${order[groupRange[0]].name}` : "";

  const machineBox = (m: (typeof machines)[number], i: number) => {
    const t = toneOf(m.tone);
    const P = polys[i];
    return (
      <div className={`flex min-h-16 min-w-28 max-w-48 flex-col items-center justify-center gap-0.5 rounded-card border-2 ${t.border} ${t.bgSoft} px-3 py-2 text-center`}>
        <span className={`text-xs font-semibold ${t.text}`}>기계 {m.name}</span>
        {m.built ? (
          <span className="text-sm text-ink">{m.ops.map(opText).join(" → ")}</span>
        ) : p.hideRules && i > 0 ? (
          <span className="text-sm text-ink">?</span>
        ) : (
          <span className="text-sm text-ink">
            <Tex>{rule(m, P)}</Tex>
          </span>
        )}
      </div>
    );
  };
  const valueChip = (v: number, i: number) => {
    const last = i === values.length - 1;
    const t = i === 0 ? null : toneOf(order[i - 1].tone);
    return (
      <div className="flex flex-col items-center gap-0.5">
        <span className="text-xs text-ink-faint">{i === 0 ? "넣는 수" : last ? "나온 수" : "중간"}</span>
        <span className={`${chip} ${i === 0 ? "bg-sunken text-ink" : last ? `${t!.bg} text-surface` : `${t!.bgSoft} ${t!.text}`}`}>
          <Tex>{texFrac(v)}</Tex>
        </span>
      </div>
    );
  };

  // 늘어놓기: chip0 → M0 → chip1 → M1 → chip2 …
  const nodes: ReactNode[] = [];
  values.forEach((v, i) => {
    nodes.push(<Fragment key={`v${i}`}>{valueChip(v, i)}</Fragment>);
    if (i < order.length) {
      nodes.push(<Arrow key={`a${i}`} />);
      nodes.push(<Fragment key={`m${i}`}>{machineBox(order[i], i)}</Fragment>);
      nodes.push(<Arrow key={`b${i}`} />);
    }
  });
  // 묶음 범위: 기계 i의 노드 위치 = 2 + 4i (0: chip0, 1: arrow, 2: M0, 3: arrow, 4: chip1, …)
  let row: ReactNode;
  if (groupRange) {
    const s = 2 + 4 * groupRange[0];
    const e = 2 + 4 * groupRange[1];
    row = (
      <>
        {nodes.slice(0, s)}
        <div className="relative flex flex-col items-center gap-1.5 rounded-card border-2 border-dashed border-strand-data px-2 pt-5 pb-2 sm:flex-row">
          <span className="absolute top-0.5 left-3 text-xs font-semibold text-strand-data">
            한 덩어리 <Tex>{groupName}</Tex>
          </span>
          {nodes.slice(s, e + 1)}
        </div>
        {nodes.slice(e + 1)}
      </>
    );
  } else row = nodes;

  // 식으로 이어 붙이기(두 대)
  const algebra =
    p.algebra && order.length === 2 ? (
      <div className="space-y-1.5 text-sm text-ink">
        <div>
          <Tex>{`(${compName})(x) = ${order[1].name}(${order[0].name}(x))`}</Tex>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span>기계 {order[1].name}</span>
          <Tex>{rule(order[1], polys[1])}</Tex>
          <span>의</span>
          <Tex>x</Tex>
          <span>자리에 통째로 넣기:</span>
          <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 ${toneOf(order[0].tone).bgSoft} ${toneOf(order[0].tone).text} font-semibold`}>
            <Tex>{texPoly(polys[0], { frac: true })}</Tex>
          </span>
        </div>
        <div>
          <Tex>{`(${compName})(x) = ${texPoly(polys[1], { frac: true, variable: polys[0].length > 1 && polys[0].some((c, i) => i !== 1 && c !== 0) ? `\\left(${texPoly(polys[0], { frac: true })}\\right)` : texPoly(polys[0], { frac: true }) })} = ${texPoly(composite, { frac: true })}`}</Tex>
        </div>
      </div>
    ) : null;

  const tableXs = p.table.filter((v) => typeof v === "number" && Number.isFinite(v)).slice(0, 8);

  return (
    <WidgetFrame
      hint={buildIdx >= 0 ? `기계 ${machines[buildIdx].name}의 계산을 골라, 넣은 수가 그대로 나오게 해 보세요` : "넣는 수를 바꿔 보세요"}
      readout={
        <>
          <Readout label="이어 붙인 기계" tone="data" emphasis>
            <Tex>{`(${compName})(${texFrac(x)}) = ${texFrac(out)}`}</Tex>
          </Readout>
          {(buildIdx >= 0 || tableXs.length > 0) && (
            <Readout label="넣은 수 = 나온 수?" tone={identity ? "good" : "soft"} emphasis={identity}>
              {identity ? "어떤 수를 넣어도 그대로 나와요" : out === x ? "이 수는 그대로지만 다른 수는?" : "아니에요"}
            </Readout>
          )}
        </>
      }
      controls={
        <>
          <Stepper label={<Tex>x</Tex>} ariaLabel="넣는 수 x" value={x} onChange={setX} min={lo} max={hi} tone="ink" />
          {p.swap && machines.length === 2 && (
            <KitButton onClick={() => setSwapped((s) => !s)} aria-pressed={swapped}>
              ⇄ 순서 바꾸기
            </KitButton>
          )}
          {three && (
            <Segmented
              label="묶는 법"
              value={grouping}
              onChange={setGrouping}
              tone="data"
              options={[
                { value: 0, label: <Tex>{`${order[2].name}\\circ(${order[1].name}\\circ ${order[0].name})`}</Tex>, ariaLabel: "뒤 기계 따로, 앞 두 기계 한 덩어리" },
                { value: 1, label: <Tex>{`(${order[2].name}\\circ ${order[1].name})\\circ ${order[0].name}`}</Tex>, ariaLabel: "앞 기계 따로, 뒤 두 기계 한 덩어리" },
              ]}
            />
          )}
          {buildIdx >= 0 &&
            built.map((o, k) => (
              <div key={k} className="flex min-w-0 flex-col gap-1">
                <span className={`text-sm font-semibold ${toneOf(machines[buildIdx].tone).text}`}>
                  기계 {machines[buildIdx].name}의 {k + 1}번째 칸
                </span>
                <div className="flex min-w-0 flex-wrap items-end gap-2">
                  <Segmented
                    label={`${k + 1}번째 계산`}
                    value={o.op}
                    onChange={(v) => setBuilt((b) => b.map((q, j) => (j === k ? { ...q, op: v } : q)))}
                    tone={machines[buildIdx].tone}
                    options={[
                      { value: "+", label: "+", ariaLabel: "더하기" },
                      { value: "-", label: "−", ariaLabel: "빼기" },
                      { value: "*", label: "×", ariaLabel: "곱하기" },
                      { value: "/", label: "÷", ariaLabel: "나누기" },
                    ]}
                  />
                  <Stepper
                    label="수"
                    ariaLabel={`${k + 1}번째 수`}
                    value={o.n ?? 1}
                    onChange={(v) => setBuilt((b) => b.map((q, j) => (j === k ? { ...q, n: v } : q)))}
                    min={1}
                    max={9}
                    tone={machines[buildIdx].tone}
                  />
                </div>
              </div>
            ))}
        </>
      }
      footer={
        algebra || tableXs.length ? (
          <div className="space-y-3">
            {algebra}
            {tableXs.length > 0 && (
              <div className="w-0 min-w-full overflow-x-auto">
                <table className="w-full min-w-max border-collapse text-center text-sm" style={{ fontVariantNumeric: "tabular-nums" }}>
                  <caption className="sr-only">여러 수를 넣어 본 결과</caption>
                  <tbody>
                    <tr>
                      <th scope="row" className="border border-line bg-sunken px-2 py-1.5 font-semibold text-ink">
                        넣은 수
                      </th>
                      {tableXs.map((t) => (
                        <td key={t} className="min-w-11 border border-line px-2 py-1.5">
                          {fmtFrac(t)}
                        </td>
                      ))}
                    </tr>
                    {order.map((m, i) => (
                      <tr key={m.name}>
                        <th scope="row" className={`border border-line bg-sunken px-2 py-1.5 font-semibold ${toneOf(m.tone).text}`}>
                          {m.name} 지난 뒤
                        </th>
                        {tableXs.map((t) => {
                          const v = polys.slice(0, i + 1).reduce((acc, P) => evalP(P, acc), t);
                          const final = i === order.length - 1;
                          return (
                            <td key={t} className={`border border-line px-2 py-1.5 ${final ? (v === t ? "bg-good-soft font-semibold text-good" : "bg-bad-soft text-bad") : "text-ink-soft"}`}>
                              {fmtFrac(v)}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : undefined
      }
    >
      <div
        className="flex flex-col flex-wrap items-center justify-center gap-1.5 px-1 py-3 sm:flex-row sm:gap-2"
        role="img"
        aria-label={`${josa(fmtFrac(x), "을/를")} 넣으면 ${values.slice(1).map((v, i) => `기계 ${order[i].name}에서 ${fmtFrac(v)}`).join(", ")}`}
      >
        {row}
      </div>
    </WidgetFrame>
  );
}
