"use client";
/**
 * 규칙과 대응: 한 양(□)을 바꾸면 그림이 자라고, 다른 양(○)이 따라 변한다.
 * 바꿔 본 값은 대응표에 쌓인다. 아래에서 "○ = □ × 4"처럼 규칙을 직접 만들어 표의 모든 칸에 맞는지 확인한다.
 *
 * params
 * - scene: "tables"(떨어진 탁자, ○ = □ × 4) | "joined"(이어 붙인 탁자, ○ = □ × 2 + 2)
 *          | "sticks"(막대로 만든 정사각형, ○ = □ × 3 + 1) | "candles"(나와 언니 나이, ○ = □ + 3)
 *          | "machine"(규칙 상자, rule로 규칙을 준다). 기본 "tables"
 * - rule: machine의 규칙 { op1: "+"|"-"|"×"|"÷", k, op2?: "+"|"-", c? }. 기본 × 5
 * - n: 처음 □. 기본 1
 * - maxN: □의 최댓값(표의 칸 수). 기본 장면마다 6~8
 * - labels: { in, out } 두 양의 이름. 기본은 장면마다
 * - guess: 규칙 만들기를 보일지. 기본 true
 * - guessInit: 처음 규칙 { op1, k, op2?, c? }. 기본 □ + 1
 * - revealAll: 표의 ○를 처음부터 다 보일지. 기본 false(바꿔 본 칸만 보인다)
 *
 * 색: joined의 양 끝 의자, sticks의 맨 왼쪽 막대, candles에서 언니 쪽에 더 있는 초 3개(식의 '+ 상수'에 해당)는 주황색(gold).
 *     탁자는 주황 의자와 헷갈리지 않게 회색.
 *
 * onState: { scene, n, out, visited, guess, guessText, matchesVisited, ruleCorrect }
 *   (ruleCorrect = 만든 규칙이 □ = 1..maxN 모두에서 맞음, matchesVisited = 바꿔 본 칸에서 모두 맞음)
 */
import { useState, type ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Readout, Segmented, Stage, Stepper, Toggle, WidgetFrame, cleanFloat, fmtNum, useReportState, useStage, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "대응 규칙 찾기",
  description: "탁자·막대·나이처럼 함께 변하는 두 양의 대응표를 만들고, 규칙을 식으로 세워 확인해요.",
  strand: "function",
  lab: true,
};

type Op1 = "+" | "-" | "×" | "÷";
type Op2 = "+" | "-";
export type Rule = { op1: Op1; k: number; op2?: Op2; c?: number };
type Scene = "tables" | "joined" | "sticks" | "candles" | "machine";

export type CorrespondenceBuilderParams = {
  scene?: Scene;
  rule?: Rule;
  n?: number;
  maxN?: number;
  labels?: { in?: string; out?: string };
  guess?: boolean;
  guessInit?: Rule;
  revealAll?: boolean;
};

export interface CorrespondenceBuilderState {
  scene: string;
  n: number;
  out: number;
  visited: number[];
  guess: { op1: Op1; k: number; op2: Op2 | null; c: number };
  guessText: string;
  matchesVisited: boolean;
  ruleCorrect: boolean;
}

const SCENES: Record<Exclude<Scene, "machine">, { rule: Rule; maxN: number; in: string; out: string }> = {
  tables: { rule: { op1: "×", k: 4 }, maxN: 6, in: "탁자 수", out: "의자 수" },
  joined: { rule: { op1: "×", k: 2, op2: "+", c: 2 }, maxN: 8, in: "탁자 수", out: "의자 수" },
  sticks: { rule: { op1: "×", k: 3, op2: "+", c: 1 }, maxN: 8, in: "정사각형 수", out: "막대 수" },
  candles: { rule: { op1: "+", k: 3 }, maxN: 8, in: "내 나이", out: "언니 나이" },
};

export function applyRule(r: Rule, n: number): number {
  let v = r.op1 === "+" ? n + r.k : r.op1 === "-" ? n - r.k : r.op1 === "×" ? n * r.k : n / r.k;
  if (r.op2 && r.c != null) v = r.op2 === "+" ? v + r.c : v - r.c;
  return cleanFloat(v);
}

const sym = (o: string) => (o === "-" ? "−" : o);
export const ruleText = (r: Rule) => `○ = □ ${sym(r.op1)} ${r.k}${r.op2 && r.c != null ? ` ${sym(r.op2)} ${r.c}` : ""}`;

export default function CorrespondenceBuilder({ params, onState }: WidgetProps<CorrespondenceBuilderParams, CorrespondenceBuilderState>) {
  const p = withDefaults(params, {
    scene: "tables" as string,
    rule: undefined as Rule | undefined,
    n: 1,
    maxN: undefined as number | undefined,
    labels: undefined as { in?: string; out?: string } | undefined,
    guess: true,
    guessInit: undefined as Rule | undefined,
    revealAll: false,
  });
  const scene: Scene = (["tables", "joined", "sticks", "candles", "machine"] as const).includes(p.scene as Scene) ? (p.scene as Scene) : "tables";
  const def = scene === "machine" ? { rule: p.rule ?? { op1: "×" as Op1, k: 5 }, maxN: 10, in: "넣는 수", out: "나오는 수" } : SCENES[scene];
  const rule = def.rule;
  const maxN = Math.max(3, Math.min(10, Math.round(p.maxN ?? def.maxN)));
  const inName = p.labels?.in ?? def.in;
  const outName = p.labels?.out ?? def.out;
  const n0 = Math.max(1, Math.min(maxN, Math.round(p.n)));

  const [n, setN] = useState(n0);
  const [visited, setVisited] = useState<number[]>(() => (p.revealAll ? Array.from({ length: maxN }, (_, i) => i + 1) : [n0]));
  const gi = p.guessInit ?? { op1: "+", k: 1 };
  const [op1, setOp1] = useState<Op1>(gi.op1);
  const [k, setK] = useState(gi.k);
  const [two, setTwo] = useState(gi.op2 != null);
  const [op2, setOp2] = useState<Op2>(gi.op2 ?? "+");
  const [c, setC] = useState(gi.c ?? 1);

  const go = (v: number) => {
    setN(v);
    setVisited((vs) => (vs.includes(v) ? vs : [...vs, v].sort((a, b) => a - b)));
  };
  const out = applyRule(rule, n);
  const guess: Rule = two ? { op1, k, op2, c } : { op1, k };
  const all = Array.from({ length: maxN }, (_, i) => i + 1);
  const ok = (m: number) => applyRule(guess, m) === applyRule(rule, m);
  const matchesVisited = visited.every(ok);
  const ruleCorrect = all.every(ok);

  useReportState(onState, {
    scene,
    n,
    out,
    visited,
    guess: { op1, k, op2: two ? op2 : null, c: two ? c : 0 },
    guessText: ruleText(guess),
    matchesVisited,
    ruleCorrect: p.guess ? ruleCorrect : false,
  });

  let status = "";
  if (p.guess) {
    if (visited.length < 3) status = `□를 바꿔 표를 세 칸 이상 채운 뒤, 규칙을 세워 보세요.`;
    else if (ruleCorrect && matchesVisited) status = "표의 모든 칸에서 맞아요! 두 양의 대응 관계를 찾았어요.";
    else if (matchesVisited) status = "채운 칸에서는 모두 맞아요. 다른 □도 넣어서 확인해 보세요.";
    else status = "✗ 표시가 있는 칸에서 맞지 않아요. 규칙을 고쳐 보세요.";
  }

  const fmtOut = (v: number) => (v < 0 ? "—" : fmtNum(v));

  return (
    <WidgetFrame
      hint={`□(${inName})를 바꾸면 ○(${outName})가 어떻게 변할까요?`}
      readout={
        <>
          <Readout label={`□ ${inName}`}>{n}</Readout>
          <Readout label={`○ ${outName}`} tone="function" emphasis>
            {fmtOut(out)}
          </Readout>
        </>
      }
      controls={
        <Stepper label={`□ ${inName}`} ariaLabel={inName} value={n} onChange={go} min={1} max={maxN} tone="function" />
      }
      footer={
        <div className="space-y-3">
          <div className="mw-scroll overflow-x-auto">
            <table className="w-full min-w-max border-collapse text-center text-sm">
              <tbody>
                <tr>
                  <th scope="row" className="border border-line bg-sunken px-2 py-1.5 text-left font-medium whitespace-nowrap text-ink-soft">
                    □ {inName}
                  </th>
                  {all.map((m) => (
                    <td key={m} className="border border-line p-0">
                      <button
                        type="button"
                        onClick={() => go(m)}
                        aria-label={`□를 ${m}(으)로`}
                        className={`h-11 w-full min-w-10 px-1 tabular-nums ${m === n ? "bg-strand-function-soft font-semibold text-strand-function" : "hover:bg-sunken"}`}
                      >
                        {m}
                      </button>
                    </td>
                  ))}
                </tr>
                <tr>
                  <th scope="row" className="border border-line bg-sunken px-2 py-1.5 text-left font-medium whitespace-nowrap text-ink-soft">
                    ○ {outName}
                  </th>
                  {all.map((m) => (
                    <td key={m} className={`border border-line px-1 py-1.5 tabular-nums ${m === n ? "font-semibold text-strand-function" : "text-ink"}`}>
                      {visited.includes(m) ? fmtOut(applyRule(rule, m)) : <span className="text-ink-faint">?</span>}
                    </td>
                  ))}
                </tr>
                {p.guess && (
                  <tr>
                    <th scope="row" className="border border-line bg-sunken px-2 py-1.5 text-left font-medium whitespace-nowrap text-ink-soft">
                      내 규칙
                    </th>
                    {all.map((m) => {
                      const v = applyRule(guess, m);
                      const seen = visited.includes(m);
                      return (
                        <td key={m} className={`border border-line px-1 py-1.5 tabular-nums ${seen ? (ok(m) ? "text-good" : "bg-bad-soft text-bad") : "text-ink-faint"}`}>
                          {fmtOut(v)}
                          {seen && <span className="ml-0.5 text-[11px]">{ok(m) ? "✓" : "✗"}</span>}
                        </td>
                      );
                    })}
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          {p.guess && (
            <div className="space-y-2">
              <p className="text-lg font-semibold text-ink" aria-live="polite">
                {ruleText(guess)}
              </p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <span className="text-sm text-ink-soft">○ = □</span>
                <Segmented
                  label="첫 번째 계산"
                  value={op1}
                  onChange={setOp1}
                  tone="function"
                  options={(["+", "-", "×", "÷"] as const).map((o) => ({ value: o, label: sym(o), ariaLabel: { "+": "더하기", "-": "빼기", "×": "곱하기", "÷": "나누기" }[o] }))}
                />
                <Stepper label="수" ariaLabel="첫 번째 수" value={k} onChange={setK} min={1} max={12} tone="function" />
                <Toggle label="한 번 더 계산" checked={two} onChange={setTwo} tone="function" />
                {two && (
                  <>
                    <Segmented
                      label="두 번째 계산"
                      value={op2}
                      onChange={setOp2}
                      tone="function"
                      options={(["+", "-"] as const).map((o) => ({ value: o, label: sym(o), ariaLabel: o === "+" ? "더하기" : "빼기" }))}
                    />
                    <Stepper label="수" ariaLabel="두 번째 수" value={c} onChange={setC} min={0} max={12} tone="function" />
                  </>
                )}
              </div>
              <p className={`text-sm ${ruleCorrect && matchesVisited && visited.length >= 3 ? "font-semibold text-good" : "text-ink-soft"}`}>{status}</p>
            </div>
          )}
        </div>
      }
    >
      <ScenePicture scene={scene} n={n} maxN={maxN} out={out} inName={inName} outName={outName} />
    </WidgetFrame>
  );
}

/* ───────── 그림 ───────── */

function sceneSize(scene: Scene, maxN: number): [number, number] {
  switch (scene) {
    case "tables":
      return [0.7 + maxN * 2.2, 2.9];
    case "joined":
      return [maxN + 2, 2.9];
    case "sticks":
      return [maxN + 1, 2];
    case "candles":
      return [1.6 + (maxN + 3) * 0.55, 3.95];
    default:
      return [10, 3];
  }
}

function ScenePicture(props: { scene: Scene; n: number; maxN: number; out: number; inName: string; outName: string }) {
  const [W, H] = sceneSize(props.scene, props.maxN);
  return (
    <Stage xMin={0} xMax={W} yMin={0} yMax={H} maxHeight={200} label={`${props.inName} ${props.n}, ${props.outName} ${props.out}`}>
      <SceneShapes {...props} />
    </Stage>
  );
}

function SceneShapes({ scene, n, out }: { scene: Scene; n: number; maxN: number; out: number; inName: string; outName: string }) {
  const s = useStage();
  const R = (x: number, y: number, w: number, h: number, cls: string, key: string | number, rx = 3) => (
    <rect key={key} x={s.sx(x)} y={s.sy(y + h)} width={w * s.unitX} height={h * s.unitY} rx={rx} className={cls} />
  );
  const chair = "fill-strand-function stroke-surface";
  const table = "fill-sunken stroke-ink-faint";

  if (scene === "tables" || scene === "joined") {
    const items: ReactNode[] = [];
    for (let i = 0; i < n; i++) {
      const x = scene === "tables" ? 0.7 + i * 2.2 : 1 + i;
      items.push(R(x + 0.2, 2.13, 0.6, 0.3, chair, `ct${i}`));
      items.push(R(x + 0.2, 0.57, 0.6, 0.3, chair, `cb${i}`));
      if (scene === "tables") {
        items.push(R(x - 0.43, 1.2, 0.3, 0.6, chair, `cl${i}`));
        items.push(R(x + 1.13, 1.2, 0.3, 0.6, chair, `cr${i}`));
      }
    }
    if (scene === "joined") {
      // 양 끝 의자(식의 '+ 2')는 주황색
      items.push(R(0.57, 1.2, 0.3, 0.6, "fill-gold stroke-surface", "cl"));
      items.push(R(1 + n + 0.13, 1.2, 0.3, 0.6, "fill-gold stroke-surface", "cr"));
    }
    for (let i = 0; i < n; i++) {
      const x = scene === "tables" ? 0.7 + i * 2.2 : 1 + i;
      items.push(
        <rect key={`t${i}`} x={s.sx(x)} y={s.sy(2)} width={s.unitX} height={s.unitY} rx={scene === "tables" ? 4 : 0} className={table} strokeWidth={1.5} />,
      );
    }
    return <g aria-hidden="true">{items}</g>;
  }

  if (scene === "sticks") {
    const segs: ReactNode[] = [];
    // 맨 왼쪽 세로 막대(식의 '+ 1')는 주황색, 정사각형마다 더하는 막대 3개는 파란색
    const line = (x1: number, y1: number, x2: number, y2: number, key: string, first = false) => (
      <line key={key} x1={s.sx(x1)} y1={s.sy(y1)} x2={s.sx(x2)} y2={s.sy(y2)} className={first ? "stroke-gold" : "stroke-strand-function"} strokeWidth={Math.max(4, s.unitX * 0.12)} strokeLinecap="round" />
    );
    const pad = 0.08;
    for (let i = 0; i <= n; i++) segs.push(line(0.5 + i, 0.5 + pad, 0.5 + i, 1.5 - pad, `v${i}`, i === 0));
    for (let i = 0; i < n; i++) {
      segs.push(line(0.5 + i + pad, 1.5, 1.5 + i - pad, 1.5, `t${i}`));
      segs.push(line(0.5 + i + pad, 0.5, 1.5 + i - pad, 0.5, `b${i}`));
    }
    return <g aria-hidden="true">{segs}</g>;
  }

  if (scene === "candles") {
    // 언니 쪽에서 '나'보다 더 있는 초(식의 '+ 3')는 주황색
    const row = (y: number, count: number, label: string, key: string, base = count) => (
      <g key={key}>
        <text x={s.sx(0.1)} y={s.sy(y + 0.35)} className="fill-ink-soft text-[12px]">
          {label}
        </text>
        <rect x={s.sx(1.2)} y={s.sy(y)} width={(count * 0.55 + 0.25) * s.unitX} height={0.3 * s.unitY} rx={4} className="fill-strand-data-soft stroke-strand-data" strokeWidth={1} />
        {Array.from({ length: count }, (_, i) => {
          const x = 1.4 + i * 0.55;
          return (
            <g key={i}>
              {R(x, y + 0.3, 0.16, 0.75, i >= base ? "fill-gold" : "fill-strand-function", `c${i}`, 1)}
              <ellipse cx={s.sx(x + 0.08)} cy={s.sy(y + 1.22)} rx={0.09 * s.unitX} ry={0.15 * s.unitY} className="fill-gold" />
            </g>
          );
        })}
        {count > base && (
          <text x={s.sx(1.4 + ((base + count - 1) / 2) * 0.55 + 0.08)} y={s.sy(y + 1.5)} textAnchor="middle" className="fill-gold text-[12px] font-semibold">
            {count - base}개 더
          </text>
        )}
      </g>
    );
    return (
      <g aria-hidden="true">
        {row(2.4, n, "나", "me")}
        {row(0.25, out, "언니", "sis", n)}
      </g>
    );
  }

  // 규칙 상자
  const cy = 1.5;
  return (
    <g aria-hidden="true">
      <rect x={s.sx(3.4)} y={s.sy(2.6)} width={3.2 * s.unitX} height={2.2 * s.unitY} rx={12} className="fill-strand-function-soft stroke-strand-function" strokeWidth={2} />
      <text x={s.sx(5)} y={s.sy(cy) + 8} textAnchor="middle" className="fill-strand-function text-[24px] font-semibold">
        ?
      </text>
      <text x={s.sx(5)} y={s.sy(2.25)} textAnchor="middle" className="fill-ink-soft text-[11px]">
        규칙 상자
      </text>
      <line x1={s.sx(2.2)} x2={s.sx(3.25)} y1={s.sy(cy)} y2={s.sy(cy)} className="stroke-ink-soft" strokeWidth={2} />
      <path d={`M${s.sx(3.25)} ${s.sy(cy)}l-8 -5v10z`} className="fill-ink-soft" />
      <line x1={s.sx(6.75)} x2={s.sx(7.8)} y1={s.sy(cy)} y2={s.sy(cy)} className="stroke-ink-soft" strokeWidth={2} />
      <path d={`M${s.sx(7.8)} ${s.sy(cy)}l-8 -5v10z`} className="fill-ink-soft" />
      <text x={s.sx(1.2)} y={s.sy(cy) + 8} textAnchor="middle" className="fill-ink text-[22px] font-semibold">
        {n}
      </text>
      <text x={s.sx(8.8)} y={s.sy(cy) + 8} textAnchor="middle" className="fill-strand-function text-[22px] font-semibold">
        {out < 0 ? "—" : fmtNum(out)}
      </text>
    </g>
  );
}
