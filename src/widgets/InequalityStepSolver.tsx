"use client";
/**
 * 일차부등식 풀이 판: 이항 → 정리 → x의 계수로 나누기.
 * 나눌 때 부등호를 그대로 둘지 바꿀지는 학생이 고른다. 잘못 고르면 수 하나를 넣어
 * "처음 부등식에서는 참인데 고른 식에서는 거짓"임을 보여 주고 다시 고르게 한다.
 * 다 풀면 해를 수직선에 그려 준다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { KitButton, NumberLine, NumberLineInterval, Readout, Tex, WidgetFrame, cleanFloat, texFrac, texParen, useReportState, withDefaults } from "@/widgets/kit";
import { REL_TEX, holds, ineqTex, linTex, parseInequality, solveInequality, type IneqRel, type Inequality } from "@/widgets/InequalitySolutionRay";

export const meta: WidgetMeta = {
  title: "일차부등식 풀이 판",
  description: "이항하고 x의 계수로 나누며 일차부등식을 풀어요. 나눌 때 부등호 방향을 어떻게 할지 직접 정해요.",
  strand: "algebra",
  lab: true,
};

/**
 * params
 * - inequality: "3x - 5 < x + 7" 같은 글(항은 (정수)x 또는 정수, 부등호는 < > <= >=). 기본 "3x - 5 < x + 7"
 * - showLine: 다 풀었을 때 해를 수직선에 그리기. 기본 true
 *
 * onState: { a, b, c, d, rel, solved, boundary, dir, closed, mistakes, moves, choosing }
 *   지금 식은 ax + b (rel) cx + d. solved면 boundary/dir/closed가 해(x rel boundary)를 말한다.
 */
type Params = { inequality?: string; showLine?: boolean };
export interface InequalityStepState extends Inequality {
  solved: boolean;
  boundary: number | null;
  dir: "left" | "right" | null;
  closed: boolean;
  mistakes: number;
  moves: number;
  choosing: boolean;
}

interface Row {
  q: Inequality;
  note: string;
}
const DEFAULT = "3x - 5 < x + 7";
const FLIP: Record<IneqRel, IneqRel> = { "<": ">", ">": "<", "<=": ">=", ">=": "<=" };
const lastDigit = (v: number) => Math.abs(Math.round(v)) % 10;
/** 숫자 뒤 조사: 3으로, 2로 / 3을, 2를 */
const ro = (v: number) => ([0, 3, 6].includes(lastDigit(v)) ? "으로" : "로");
const eul = (v: number) => ([0, 1, 3, 6, 7, 8].includes(lastDigit(v)) ? "을" : "를");
const termText = (v: number, x: boolean) => `${v < 0 ? "−" : ""}${Math.abs(v) === 1 && x ? "" : Math.abs(v)}${x ? "x" : ""}`;

export default function InequalityStepSolver({ params, onState }: WidgetProps<Params, InequalityStepState>) {
  const p = withDefaults(params, { inequality: DEFAULT, showLine: true });
  const [init] = useState<Inequality>(() => {
    const r = parseInequality(p.inequality);
    if (r && solveInequality(r)) return r;
    if (process.env.NODE_ENV !== "production") console.warn(`[InequalityStepSolver] inequality "${p.inequality}"을(를) 쓸 수 없어요. 기본값을 써요.`);
    return parseInequality(DEFAULT)!;
  });
  const [rows, setRows] = useState<Row[]>([{ q: init, note: "" }]);
  const [choosing, setChoosing] = useState(false);
  const [wrong, setWrong] = useState<{ pick: IneqRel; t: number } | null>(null);
  const [mistakes, setMistakes] = useState(0);

  const q = rows[rows.length - 1].q;
  const sol = solveInequality(init)!;
  const solved = q.a === 1 && q.b === 0 && q.c === 0;
  const canDivide = q.b === 0 && q.c === 0 && q.a !== 1 && q.a !== 0;

  useReportState(onState, {
    ...q,
    solved,
    boundary: solved ? sol.boundary : null,
    dir: solved ? sol.dir : null,
    closed: sol.closed,
    mistakes,
    moves: rows.length - 1,
    choosing,
  });

  const push = (nq: Inequality, note: string) => {
    setRows((r) => [...r, { q: nq, note }]);
    setChoosing(false);
    setWrong(null);
  };
  const moveX = () =>
    push({ ...q, a: q.a - q.c, c: 0 }, `우변의 ${termText(q.c, true)}를 좌변으로 이항했어요. 양변에 같은 것을 ${q.c > 0 ? "뺀" : "더한"} 셈이라 부등호 방향은 그대로예요.`);
  const moveN = () =>
    push({ ...q, b: 0, d: q.d - q.b }, `좌변의 ${termText(q.b, false)}${eul(q.b)} 우변으로 이항했어요. 양변에 같은 수를 ${q.b > 0 ? "뺀" : "더한"} 셈이라 부등호 방향은 그대로예요.`);
  const pick = (rel: IneqRel) => {
    const right = q.a < 0 ? FLIP[q.rel] : q.rel;
    if (rel === right) {
      push(
        { a: 1, b: 0, c: 0, d: cleanFloat(q.d / q.a), rel },
        q.a < 0
          ? `양변을 음수 ${termText(q.a, false)}${ro(q.a)} 나눴어요. 음수로 나누면 부등호 방향이 바뀌어요.`
          : `양변을 양수 ${q.a}${ro(q.a)} 나눴어요. 양수로 나누면 부등호 방향은 그대로예요.`,
      );
    } else {
      setMistakes((m) => m + 1);
      setWrong({ pick: rel, t: sol.dir === "right" ? Math.floor(sol.boundary) + 1 : Math.ceil(sol.boundary) - 1 });
    }
  };
  const undo = () => {
    if (!choosing) setRows((r) => (r.length > 1 ? r.slice(0, -1) : r));
    setChoosing(false);
    setWrong(null);
  };
  const reset = () => {
    setRows([{ q: init, note: "" }]);
    setChoosing(false);
    setWrong(null);
  };

  const B = sol.boundary;
  const lo = Math.floor(B) - 5, hi = Math.ceil(B) + 5;
  const last = rows[rows.length - 1];
  const quotient = texFrac(cleanFloat(q.d / (q.a || 1)));

  return (
    <WidgetFrame
      hint={solved ? undefined : "아래 단추로 한 걸음씩 풀어 보세요"}
      readout={
        <>
          <Readout tone="algebra">
            <Tex>{ineqTex(q)}</Tex>
          </Readout>
          {solved && (
            <Readout tone="good" emphasis>
              다 풀었어요!
            </Readout>
          )}
          {mistakes > 0 && <Readout label="다시 고른 횟수">{mistakes}</Readout>}
        </>
      }
      controls={
        <div className="flex w-full flex-col gap-3">
          {choosing && !solved ? (
            <div className="flex flex-col gap-2">
              <span className="text-sm text-ink">
                양변을 <Tex>{texParen(q.a)}</Tex>
                {ro(q.a)} 나누면 부등호는 어떻게 될까요?
              </span>
              <div className="flex flex-wrap gap-2">
                <KitButton tone="algebra" onClick={() => pick(q.rel)} aria-label="부등호 방향 그대로">
                  그대로 <Tex>{`x ${REL_TEX[q.rel]} ${quotient}`}</Tex>
                </KitButton>
                <KitButton tone="algebra" onClick={() => pick(FLIP[q.rel])} aria-label="부등호 방향 바꾸기">
                  바꾸기 <Tex>{`x ${REL_TEX[FLIP[q.rel]]} ${quotient}`}</Tex>
                </KitButton>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              <KitButton onClick={moveX} disabled={solved || q.c === 0}>
                x항을 좌변으로 이항
              </KitButton>
              <KitButton onClick={moveN} disabled={solved || q.b === 0}>
                상수항을 우변으로 이항
              </KitButton>
              <KitButton onClick={() => setChoosing(true)} disabled={!canDivide} aria-label="양변을 x의 계수로 나누기">
                {canDivide ? (
                  <>
                    양변 <Tex>{`\\div ${texParen(q.a)}`}</Tex>
                  </>
                ) : (
                  "양변을 x의 계수로 나누기"
                )}
              </KitButton>
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <KitButton variant="ghost" onClick={undo} disabled={rows.length < 2 && !choosing}>
              되돌리기
            </KitButton>
            <KitButton variant="ghost" onClick={reset} disabled={rows.length < 2 && !choosing}>
              처음으로
            </KitButton>
          </div>
        </div>
      }
      footer={
        wrong ? (
          <p className="text-ink">
            <Tex>{`x = ${texFrac(wrong.t)}`}</Tex>
            {`${eul(wrong.t)} 넣어 볼까요? 처음 부등식은 `}
            <Tex>{`${texFrac(cleanFloat(init.a * wrong.t + init.b))} ${REL_TEX[init.rel]} ${texFrac(cleanFloat(init.c * wrong.t + init.d))}`}</Tex>
            {holds(init.a * wrong.t + init.b, init.c * wrong.t + init.d, init.rel) ? ", 참이에요. " : ". "}
            {"그런데 고른 식 "}
            <Tex>{`x ${REL_TEX[wrong.pick]} ${quotient}`}</Tex>
            {"에서는 거짓이 돼요. 해가 달라졌으니 다시 골라 보세요."}
          </p>
        ) : last.note ? (
          <p className="text-ink">{last.note}</p>
        ) : (
          <p>x가 있는 항은 좌변으로, 수만 있는 항은 우변으로 모아 보세요.</p>
        )
      }
    >
      <ol className="flex flex-col items-center gap-1.5 px-1 py-4 sm:py-6" aria-label="풀이 과정">
        {rows.map((r, i) => (
          <li
            key={i}
            className={`rounded-card px-4 py-1.5 ${i === rows.length - 1 ? `text-xl font-semibold sm:text-2xl ${solved ? "bg-good-soft text-good" : "bg-strand-algebra-soft text-ink"}` : "text-base text-ink-faint"}`}
          >
            <Tex>{`${linTex(r.q.a, r.q.b)} ${REL_TEX[r.q.rel]} ${linTex(r.q.c, r.q.d)}`}</Tex>
          </li>
        ))}
      </ol>
      {solved && p.showLine && (
        <NumberLine min={lo} max={hi} above={44} label="해를 나타낸 수직선">
          <NumberLineInterval
            from={sol.dir === "left" ? -Infinity : B}
            to={sol.dir === "left" ? B : Infinity}
            includeFrom={sol.closed}
            includeTo={sol.closed}
            tone="algebra"
            lift={18}
          />
        </NumberLine>
      )}
    </WidgetFrame>
  );
}
