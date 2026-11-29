"use client";
/**
 * 조각 고르기(고3 치환적분법·부분적분법).
 * 적분 기호 안의 식을 조각으로 나눠 보여 주고, 학생이 조각 하나를 누른다.
 * - mode "subst": 누른 조각을 t로 놓는다. 그 조각의 미분(dt)이 남은 곳에 그대로 있으면 식 전체가 t만의 식으로 바뀐다.
 *   색: 보라(algebra) = t로 놓은 조각, 파랑(function) = dt가 된 조각.
 * - mode "parts": 누른 조각을 '미분할 쪽 f', 나머지를 '적분할 쪽 g′'으로 놓는다. 남은 적분 ∫f′g가 쉬워지면 성공.
 *   색: 보라 = f(미분할 쪽), 초록(geometry) = g′(적분할 쪽), 파랑 = 새로 생긴 적분 ∫f′g dx.
 */
import { useState, type ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Readout, Tex, WidgetFrame, tone, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "조각 고르기",
  description: "적분 속 식을 조각으로 나눠요. 치환할 조각이나 미분할 조각을 골라, 적분이 쉬워지는지 바로 확인해요.",
  strand: "function",
  lab: true,
};

interface Outcome {
  works: boolean;
  /** 고른 조각과 함께 색칠할 조각 id(치환: dt가 되는 조각) */
  partner?: string;
  /** 바꾸는 과정 TeX 줄들 */
  lines: string[];
  note: string;
}

/** 식 조각: 글자 TeX + 누를 수 있으면 id. "frac"은 분자·분모를 따로 칠하는 분수. */
type Seg = { tex: string; id?: string } | { frac: [Seg[], Seg[]] };

interface Preset {
  mode: "subst" | "parts";
  expr: Seg[];
  choices: { id: string; tex: string; say: string }[];
  outcomes: Record<string, Outcome>;
}

const PRESETS: Record<string, Preset> = {
  /* ── 치환 ── */
  poly: {
    mode: "subst",
    expr: [{ tex: "\\int" }, { tex: "2x", id: "2x" }, { tex: "(", id: "pow" }, { tex: "x^{2}+1", id: "inner" }, { tex: ")^{3}", id: "pow" }, { tex: "\\,dx" }],
    choices: [
      { id: "2x", tex: "2x", say: "2x" },
      { id: "inner", tex: "x^{2}+1", say: "괄호 속 x²+1" },
      { id: "pow", tex: "(x^{2}+1)^{3}", say: "(x²+1)³" },
    ],
    outcomes: {
      "2x": { works: false, lines: ["t = 2x,\\; dt = 2\\,dx", "\\int t\\left(\\tfrac{t^{2}}{4}+1\\right)^{3}\\cdot\\tfrac{1}{2}\\,dt"], note: "식이 오히려 더 복잡해졌어요." },
      pow: { works: false, lines: ["t = (x^{2}+1)^{3}", "dt = 6x(x^{2}+1)^{2}\\,dx"], note: "dt에 (x²+1)²이 붙어 있는데, 식에는 그런 조각이 없어요." },
      inner: { works: true, partner: "2x", lines: ["t = x^{2}+1,\\; dt = 2x\\,dx", "\\int t^{3}\\,dt = \\tfrac{1}{4}t^{4} + C"], note: "괄호 속 x²+1의 미분 2x가 바로 앞에 있어요. 식 전체가 t만의 식이 됐어요." },
    },
  },
  cosq: {
    mode: "subst",
    expr: [{ tex: "\\int" }, { tex: "2x", id: "2x" }, { tex: "\\cos(" }, { tex: "x^{2}", id: "inner" }, { tex: ")\\,dx" }],
    choices: [
      { id: "2x", tex: "2x", say: "2x" },
      { id: "inner", tex: "x^{2}", say: "cos 속 x²" },
    ],
    outcomes: {
      "2x": { works: false, lines: ["t = 2x,\\; dt = 2\\,dx", "\\int t\\cos\\left(\\tfrac{t^{2}}{4}\\right)\\cdot\\tfrac{1}{2}\\,dt"], note: "cos 속은 여전히 제곱이라 아는 모양이 아니에요." },
      inner: { works: true, partner: "2x", lines: ["t = x^{2},\\; dt = 2x\\,dx", "\\int \\cos t\\,dt = \\sin t + C"], note: "cos 속 x²의 미분 2x가 바깥에 있어요. 2x dx가 통째로 dt가 됐어요." },
    },
  },
  frac: {
    mode: "subst",
    expr: [{ tex: "\\int" }, { frac: [[{ tex: "2x", id: "num" }], [{ tex: "x^{2}+1", id: "den" }]] }, { tex: "\\,dx" }],
    choices: [
      { id: "num", tex: "2x", say: "분자 2x" },
      { id: "den", tex: "x^{2}+1", say: "분모 x²+1" },
    ],
    outcomes: {
      num: { works: false, lines: ["t = 2x,\\; dt = 2\\,dx", "\\int \\frac{t}{t^{2}/4+1}\\cdot\\frac{1}{2}\\,dt"], note: "모양이 그대로예요. 나아진 게 없어요." },
      den: { works: true, partner: "num", lines: ["t = x^{2}+1,\\; dt = 2x\\,dx", "\\int \\frac{1}{t}\\,dt = \\ln|t| + C"], note: "분모의 미분이 분자예요. 그래서 1/t의 적분, 곧 로그가 나와요." },
    },
  },
  /* ── 부분적분 ── */
  xex: {
    mode: "parts",
    expr: [{ tex: "\\int" }, { tex: "x", id: "x" }, { tex: "e^{x}", id: "ex" }, { tex: "\\,dx" }],
    choices: [
      { id: "x", tex: "x", say: "x" },
      { id: "ex", tex: "e^{x}", say: "e^x" },
    ],
    outcomes: {
      x: { works: true, lines: ["f = x,\\; g' = e^{x}", "f' = 1,\\; g = e^{x}", "xe^{x} - \\int 1\\cdot e^{x}\\,dx"], note: "x를 미분하니 1이 되어 남은 적분이 아주 쉬워요." },
      ex: { works: false, lines: ["f = e^{x},\\; g' = x", "f' = e^{x},\\; g = \\tfrac{1}{2}x^{2}", "\\tfrac{1}{2}x^{2}e^{x} - \\int \\tfrac{1}{2}x^{2}e^{x}\\,dx"], note: "x가 x²으로 커져서 남은 적분이 처음보다 어려워졌어요." },
    },
  },
  xcos: {
    mode: "parts",
    expr: [{ tex: "\\int" }, { tex: "x", id: "x" }, { tex: "\\cos x", id: "cos" }, { tex: "\\,dx" }],
    choices: [
      { id: "x", tex: "x", say: "x" },
      { id: "cos", tex: "\\cos x", say: "cos x" },
    ],
    outcomes: {
      x: { works: true, lines: ["f = x,\\; g' = \\cos x", "f' = 1,\\; g = \\sin x", "x\\sin x - \\int \\sin x\\,dx"], note: "남은 적분이 sin x 하나뿐이에요." },
      cos: { works: false, lines: ["f = \\cos x,\\; g' = x", "f' = -\\sin x,\\; g = \\tfrac{1}{2}x^{2}", "\\tfrac{1}{2}x^{2}\\cos x + \\int \\tfrac{1}{2}x^{2}\\sin x\\,dx"], note: "x가 x²으로 커져서 더 어려워졌어요." },
    },
  },
  lnx: {
    mode: "parts",
    expr: [{ tex: "\\int" }, { tex: "\\ln x", id: "ln" }, { tex: "\\cdot" }, { tex: "1", id: "one" }, { tex: "\\,dx" }],
    choices: [
      { id: "ln", tex: "\\ln x", say: "ln x" },
      { id: "one", tex: "1", say: "1" },
    ],
    outcomes: {
      ln: { works: true, lines: ["f = \\ln x,\\; g' = 1", "f' = \\tfrac{1}{x},\\; g = x", "x\\ln x - \\int x\\cdot\\tfrac{1}{x}\\,dx"], note: "ln x를 미분하니 1/x가 되어 x와 약분돼요. 남은 적분은 ∫1 dx예요." },
      one: { works: false, lines: ["f = 1,\\; g' = \\ln x", "g = \\;?"], note: "g′ = ln x이면 g를 구해야 하는데, ln x의 부정적분이 바로 지금 구하려는 것이에요." },
    },
  },
};

/**
 * params
 * - preset: 치환 "poly" | "cosq" | "frac", 부분적분 "xex" | "xcos" | "lnx". 기본 "poly"
 *
 * onState: { preset, mode, pick, works }  (pick = 고른 조각 id, 아직 안 골랐으면 "")
 */
type Params = { preset?: string };

export interface H3IntegPiecePickerState {
  preset: string;
  mode: string;
  pick: string;
  works: boolean;
}

export default function H3IntegPiecePicker({ params, onState }: WidgetProps<Params, H3IntegPiecePickerState>) {
  const p = withDefaults(params, { preset: "poly" as string });
  const key = p.preset in PRESETS ? p.preset : "poly";
  const P = PRESETS[key];
  const [pick, setPick] = useState("");
  const out = pick ? P.outcomes[pick] : undefined;
  const works = !!out?.works;
  useReportState(onState, { preset: key, mode: P.mode, pick, works });

  const subst = P.mode === "subst";
  const colorOf = (id?: string) => {
    if (!id || !pick) return "";
    if (id === pick || (pick === "pow" && id === "inner")) return tone("algebra").text;
    if (subst) return out?.partner === id ? tone("function").text : "";
    return tone("geometry").text; // 부분적분: 고르지 않은 쪽 = g′
  };
  const render = (segs: Seg[]): ReactNode =>
    segs.map((q, i) =>
      "frac" in q ? (
        <span key={i} className="mx-1 inline-flex flex-col items-center align-middle text-[0.8em] leading-tight">
          <span className="px-1">{render(q.frac[0])}</span>
          <span className="border-t-2 border-current px-1">{render(q.frac[1])}</span>
        </span>
      ) : (
        <span key={i} className={colorOf(q.id)}>
          <Tex>{q.tex}</Tex>
        </span>
      ),
    );

  return (
    <WidgetFrame
      hint={subst ? "t로 놓을 조각을 눌러 보세요" : "미분할 쪽(f)을 눌러 보세요. 나머지는 적분할 쪽(g′)이 돼요"}
      readout={
        out ? (
          <Readout tone={works ? "good" : "bad"} emphasis>
            {works ? "쉬워졌어요" : "아직 어려워요"}
          </Readout>
        ) : (
          <Readout tone="soft">아직 고르지 않았어요</Readout>
        )
      }
      controls={
        <div role="group" aria-label={subst ? "t로 놓을 조각" : "미분할 쪽 f"} className="flex flex-wrap gap-2">
          {P.choices.map((ch) => (
            <button
              key={ch.id}
              type="button"
              aria-pressed={pick === ch.id}
              aria-label={`${subst ? "t로 놓기" : "미분할 쪽"}: ${ch.say}`}
              onClick={() => setPick(ch.id)}
              className={`min-h-11 rounded-xl border-2 px-3 py-1.5 text-base transition-colors focus-visible:ring-4 focus-visible:outline-none ${
                pick === ch.id ? `${tone("algebra").border} ${tone("algebra").bgSoft} ${tone("algebra").ring}` : `border-line bg-surface ${tone("brand").ring}`
              }`}
            >
              <span className="mr-1 text-sm text-ink-soft">{subst ? "t =" : "f ="}</span>
              <Tex>{ch.tex}</Tex>
            </button>
          ))}
        </div>
      }
    >
      <div className="flex min-h-40 flex-col items-center justify-center gap-3 rounded-xl bg-sunken px-3 py-4 text-center">
        <div className="text-2xl">{render(P.expr)}</div>
        {out && (
          <div className="flex w-full min-w-0 flex-col items-center gap-1 overflow-x-auto">
            {out.lines.map((ln, i) => (
              <div key={i} className={i === out.lines.length - 1 && !subst ? tone("function").text : ""}>
                <Tex>{ln}</Tex>
              </div>
            ))}
            <p className={`mt-1 text-sm ${works ? tone("good").text : tone("bad").text}`}>{out.note}</p>
          </div>
        )}
      </div>
    </WidgetFrame>
  );
}

