"use client";
/**
 * 지수 세기 판: 거듭제곱을 '같은 것을 곱한 낱개'로 풀어 놓고 개수를 센다.
 * - mul:  a^m × a^n  → 두 묶음을 이어 세면 m + n개
 * - pow:  (a^m)^n    → m개짜리 줄이 n줄, m × n개
 * - div:  a^m ÷ a^n  → 위아래 한 쌍씩 눌러 약분. 남는 쪽과 개수가 답
 * - prod: (ab)^n     → ab 묶음 n개를 같은 문자끼리 모으면 a가 n개, b가 n개
 * - quot: (a/b)^n    → 분수 n개를 곱하면 분자에 a가 n개, 분모에 b가 n개
 * 규칙을 외우기 전에 '세어 보니 그렇다'를 먼저 겪게 한다.
 */
import { useState, type ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { KitButton, Readout, Segmented, Stepper, Tex, Toggle, WidgetFrame, clamp, isLocked, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "지수 세기 판",
  description: "거듭제곱을 낱개로 풀어 놓고 세어 봐요. 곱하면, 거듭제곱하면, 나누면 지수는 어떻게 될까요?",
  strand: "algebra",
  lab: true,
};

type Mode = "mul" | "pow" | "div" | "prod" | "quot";
const MODES: Mode[] = ["mul", "pow", "div", "prod", "quot"];

/**
 * params
 * - mode: "mul" | "pow" | "div" | "prod" | "quot". 기본 "mul"
 * - base: 밑(문자 또는 수). 기본 "a".  base2: prod·quot의 둘째 문자. 기본 "b"
 * - m, n: 처음 지수. 기본 3, 2
 * - maxM, maxN: 지수의 최댓값. 기본 6, 5
 * - pickMode: 모드 고르기 단추를 보일지. 기본 false
 * - lock: true | ["m", "n"]
 */
type Params = { mode?: string; base?: string; base2?: string; m?: number; n?: number; maxM?: number; maxN?: number; pickMode?: boolean; lock?: boolean | string[] };

export interface ExponentTokenBoardState {
  mode: Mode;
  m: number;
  n: number;
  /** div: 약분한 쌍의 수 */
  cancelled: number;
  /** div: 약분할 수 있는 쌍을 모두 지웠는지. prod·quot: 같은 문자끼리 모았는지. mul·pow: 늘 true */
  done: boolean;
  /** 결과의 지수. mul: m+n, pow: m×n, div: m−n(음수면 분모에 남음), prod·quot: n */
  exp: number;
}

const pw = (b: string, e: number) => (e === 1 ? b : `${b}^{${e}}`);

function Tok({ ch, tone = "algebra", struck = false }: { ch: string; tone?: "algebra" | "function"; struck?: boolean }) {
  const look = struck
    ? "border-line bg-sunken text-ink-faint line-through decoration-bad decoration-2"
    : tone === "algebra"
      ? "border-strand-algebra bg-strand-algebra-soft text-strand-algebra"
      : "border-strand-function bg-strand-function-soft text-strand-function";
  return <span className={`flex size-9 shrink-0 items-center justify-center rounded-lg border text-base font-semibold italic ${look}`}>{ch}</span>;
}
const Op = ({ children }: { children: string }) => <span className="px-0.5 text-lg text-ink-soft">{children}</span>;

export default function ExponentTokenBoard({ params, onState }: WidgetProps<Params, ExponentTokenBoardState>) {
  const P = withDefaults(params, { mode: "mul", base: "a", base2: "b", m: 3, n: 2, maxM: 6, maxN: 5, pickMode: false, lock: false as boolean | string[] });
  const maxM = clamp(Math.round(P.maxM), 1, 9);
  const maxN = clamp(Math.round(P.maxN), 1, 9);
  const [mode, setModeRaw] = useState<Mode>(() => (MODES.includes(P.mode as Mode) ? (P.mode as Mode) : "mul"));
  const [m, setMRaw] = useState(() => clamp(Math.round(P.m), 1, maxM));
  const [n, setNRaw] = useState(() => clamp(Math.round(P.n), 1, maxN));
  const [cancelled, setCancelled] = useState(0);
  const [gathered, setGathered] = useState(false);
  const a = P.base;
  const b = P.base2;

  const setMode = (v: Mode) => {
    setModeRaw(v);
    setCancelled(0);
    setGathered(false);
  };
  const setM = (v: number) => {
    setMRaw(v);
    setCancelled(0);
  };
  const setN = (v: number) => {
    setNRaw(v);
    setCancelled(0);
  };

  const pairs = Math.min(m, n);
  const exp = mode === "mul" ? m + n : mode === "pow" ? m * n : mode === "div" ? m - n : n;
  const done = mode === "div" ? cancelled === pairs : mode === "prod" || mode === "quot" ? gathered : true;
  useReportState(onState, { mode, m, n, cancelled, done, exp });

  const numeric = /^\d+$/.test(a);
  const value = (e: number) => (numeric && Number(a) ** e <= 1_000_000 ? ` = ${Number(a) ** e}` : "");

  // 조사: 밑이 수일 때만 받침을 따진다(문자 a, b, x, y는 받침 없이 읽는다)
  const bat = (s: string) => /^\d+$/.test(s) && (Number(s) % 10 !== 0 ? [1, 3, 6, 7, 8].includes(Number(s) % 10) : true);
  const aReul = `${a}${bat(a) ? "을" : "를"}`;
  const aGa = `${a}${bat(a) ? "이" : "가"}`;
  const bGa = `${b}${bat(b) ? "이" : "가"}`;
  let tex: string;
  let board: ReactNode;
  let note: string;

  if (mode === "mul") {
    tex = `${pw(a, m)} \\times ${pw(a, n)} = ${pw(a, m + n)}${value(m + n)}`;
    note = `${aReul} ${m}번 곱한 것에 ${n}번 더 곱했어요. 모두 ${m + n}번이에요.`;
    board = (
      <div className="flex flex-wrap items-center gap-1.5">
        <Group label={pw(a, m)}>{Array.from({ length: m }, (_, i) => <Tok key={i} ch={a} />)}</Group>
        <Op>×</Op>
        <Group label={pw(a, n)} tone="function">{Array.from({ length: n }, (_, i) => <Tok key={i} ch={a} tone="function" />)}</Group>
      </div>
    );
  } else if (mode === "pow") {
    tex = `(${pw(a, m)})^{${n}} = ${pw(a, m * n)}${value(m * n)}`;
    note = `${m}개짜리 줄이 ${n}줄이에요. 모두 ${m} × ${n} = ${m * n}개예요.`;
    board = (
      <div className="flex flex-col items-start gap-1.5">
        {Array.from({ length: n }, (_, r) => (
          <div key={r} className="flex items-center gap-1.5">
            <Group label={pw(a, m)}>{Array.from({ length: m }, (_, i) => <Tok key={i} ch={a} />)}</Group>
            {r < n - 1 && <Op>×</Op>}
          </div>
        ))}
      </div>
    );
  } else if (mode === "div") {
    const rest = m - n;
    const resTex = rest > 0 ? pw(a, rest) : rest === 0 ? "1" : `\\dfrac{1}{${pw(a, -rest)}}`;
    tex = `${pw(a, m)} \\div ${pw(a, n)} = \\dfrac{${pw(a, m)}}{${pw(a, n)}}${done ? ` = ${resTex}` : ""}`;
    note = !done
      ? `위아래에서 ${aReul} 하나씩 짝지어 지워요. 아직 ${pairs - cancelled}쌍 더 지울 수 있어요.`
      : rest > 0
        ? `분자에 ${aGa} ${rest}개 남았어요.`
        : rest === 0
          ? "위아래가 모두 지워졌어요. 같은 수끼리 나누면 1이에요."
          : `분모에 ${aGa} ${-rest}개 남았어요. 분자에는 1이 남아요.`;
    const line = (count: number, label: string) => (
      <div className="flex flex-wrap items-center gap-1.5" aria-label={label}>
        {Array.from({ length: count }, (_, i) => (
          <Tok key={i} ch={a} struck={i < cancelled} />
        ))}
      </div>
    );
    board = (
      <div className="flex flex-wrap items-center gap-4">
        <div className="inline-flex flex-col gap-1.5">
          {line(m, `분자: ${a} ${m}개 가운데 ${cancelled}개 지움`)}
          <span className="h-0.5 w-full rounded bg-ink" />
          {line(n, `분모: ${a} ${n}개 가운데 ${cancelled}개 지움`)}
        </div>
        <div className="flex flex-wrap gap-2">
          <KitButton variant="primary" tone="algebra" disabled={done} onClick={() => setCancelled(cancelled + 1)}>
            한 쌍 약분하기
          </KitButton>
          <KitButton variant="ghost" disabled={cancelled === 0} onClick={() => setCancelled(0)}>
            되돌리기
          </KitButton>
        </div>
      </div>
    );
  } else if (mode === "prod") {
    const ab = numeric ? `${a} \\times ${b}` : `${a}${b}`;
    const abText = numeric ? `${a} × ${b}` : `${a}${b}`;
    tex = `(${ab})^{${n}} = ${pw(a, n)}${numeric ? " \\times " : ""}${pw(b, n)}`;
    note = gathered ? `${aGa} ${n}개, ${b}도 ${n}개예요.` : `${abText} 묶음이 ${n}개예요. 곱셈은 순서를 바꿔도 되니 같은 문자끼리 모아 보세요.`;
    board = gathered ? (
      <div className="flex flex-wrap items-center gap-1.5">
        <Group label={pw(a, n)}>{Array.from({ length: n }, (_, i) => <Tok key={i} ch={a} />)}</Group>
        <Op>×</Op>
        <Group label={pw(b, n)} tone="function">{Array.from({ length: n }, (_, i) => <Tok key={i} ch={b} tone="function" />)}</Group>
      </div>
    ) : (
      <div className="flex flex-wrap items-center gap-1.5">
        {Array.from({ length: n }, (_, i) => (
          <div key={i} className="flex items-center gap-1.5">
            <Group label={ab} tone="soft">
              <Tok ch={a} />
              <Tok ch={b} tone="function" />
            </Group>
            {i < n - 1 && <Op>×</Op>}
          </div>
        ))}
      </div>
    );
  } else {
    tex = `\\left(\\dfrac{${a}}{${b}}\\right)^{${n}} = \\dfrac{${pw(a, n)}}{${pw(b, n)}}`;
    note = gathered ? `분자에 ${aGa} ${n}개, 분모에 ${bGa} ${n}개예요.` : `분수 ${n}개의 곱이에요. 분자는 분자끼리, 분모는 분모끼리 곱해 보세요.`;
    board = gathered ? (
      <div className="inline-flex flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-1.5">{Array.from({ length: n }, (_, i) => <Tok key={i} ch={a} />)}</div>
        <span className="h-0.5 w-full rounded bg-ink" />
        <div className="flex flex-wrap items-center gap-1.5">{Array.from({ length: n }, (_, i) => <Tok key={i} ch={b} tone="function" />)}</div>
      </div>
    ) : (
      <div className="flex flex-wrap items-center gap-1.5">
        {Array.from({ length: n }, (_, i) => (
          <div key={i} className="flex items-center gap-1.5">
            <div className="inline-flex flex-col items-center gap-1">
              <Tok ch={a} />
              <span className="h-0.5 w-full rounded bg-ink" />
              <Tok ch={b} tone="function" />
            </div>
            {i < n - 1 && <Op>×</Op>}
          </div>
        ))}
      </div>
    );
  }

  const one = mode === "prod" || mode === "quot";
  return (
    <WidgetFrame
      hint="지수를 바꾸고 낱개를 세어 보세요"
      readout={
        <>
          <Readout tone="algebra" emphasis={done}>
            <Tex>{tex}</Tex>
          </Readout>
          {mode === "mul" && <Readout label="낱개 수"><Tex>{`${m} + ${n} = ${m + n}`}</Tex></Readout>}
          {mode === "pow" && <Readout label="낱개 수"><Tex>{`${m} \\times ${n} = ${m * n}`}</Tex></Readout>}
          {mode === "div" && done && <Readout label="남은 개수"><Tex>{m >= n ? `${m} - ${n} = ${m - n}` : `${n} - ${m} = ${n - m}`}</Tex></Readout>}
        </>
      }
      controls={
        <>
          {P.pickMode && (
            <Segmented
              label="계산 종류"
              value={mode}
              onChange={setMode}
              tone="algebra"
              options={[
                { value: "mul", label: "곱" },
                { value: "pow", label: "거듭제곱의 거듭제곱" },
                { value: "div", label: "나눗셈" },
                { value: "prod", label: "곱의 거듭제곱" },
                { value: "quot", label: "분수의 거듭제곱" },
              ]}
            />
          )}
          {!one && !isLocked(P.lock, "m") && <Stepper label={mode === "div" ? "나누어지는 쪽 지수" : mode === "pow" ? "안쪽 지수" : "앞의 지수"} value={m} onChange={setM} min={1} max={maxM} tone="algebra" />}
          {!isLocked(P.lock, "n") && <Stepper label={mode === "div" ? "나누는 쪽 지수" : mode === "pow" ? "바깥 지수" : one ? "지수" : "뒤의 지수"} value={n} onChange={setN} min={1} max={maxN} tone={mode === "mul" ? "function" : "algebra"} />}
          {one && <Toggle label={mode === "prod" ? "같은 문자끼리 모으기" : "분자끼리·분모끼리 곱하기"} checked={gathered} onChange={setGathered} tone="algebra" />}
        </>
      }
    >
      <div className="space-y-3 overflow-x-auto p-1">
        {board}
        <p className={`text-sm ${done ? "text-ink" : "text-ink-soft"}`}>{note}</p>
      </div>
    </WidgetFrame>
  );
}

function Group({ label, tone = "algebra", children }: { label: string; tone?: "algebra" | "function" | "soft"; children: ReactNode }) {
  const border = tone === "algebra" ? "border-strand-algebra/40" : tone === "function" ? "border-strand-function/40" : "border-line";
  const text = tone === "algebra" ? "text-strand-algebra" : tone === "function" ? "text-strand-function" : "text-ink-soft";
  return (
    <div className={`inline-flex flex-col items-center gap-0.5 rounded-xl border border-dashed ${border} px-1.5 pt-1.5 pb-0.5`}>
      <div className="flex flex-wrap items-center gap-1">{children}</div>
      <span className={`text-xs ${text}`}>
        <Tex>{label}</Tex>
      </span>
    </div>
  );
}
