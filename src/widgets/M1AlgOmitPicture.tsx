"use client";
/**
 * 곱셈 기호 생략을 그림으로: 문자 a를 "길이가 a인 보라 막대(이름표 붙은 상자)"로 보고,
 * a×3(막대 3개 이어 붙이기), 1×a(막대 하나), a÷3(막대를 3조각 낸 하나), 0.1×a(10조각 낸 하나),
 * a×a(한 변이 a인 정사각형의 넓이), b×a(가로 a·세로 b 직사각형의 넓이)를 그림으로 보여 준 뒤
 * 그 그림에 붙이는 짧은 이름(3a, a, a/3, 0.1a, a², ab)을 함께 보여 준다.
 */
import { useState, type ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Readout, Segmented, Tex, WidgetFrame, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "곱셈 기호 생략 그림",
  description: "문자를 막대로 보고, a×3·a×a·a÷3 같은 곱셈과 나눗셈이 어떤 그림인지, 어떻게 짧게 쓰는지 봐요.",
  strand: "algebra",
  lab: true,
};

type Mode = "times3" | "one" | "ba" | "square" | "div3" | "tenth";

/**
 * params
 * - mode: 처음 고른 카드(기본 "times3")
 * - modes: 보일 카드 목록(기본 여섯 개 모두)
 *
 * onState: { mode, seen }
 */
type Params = { mode?: Mode; modes?: Mode[] };

export interface OmitPictureState {
  mode: Mode;
  seen: Mode[];
}

const CARDS: Record<Mode, { label: string; times: string; omit: string; extra?: string; rule: string }> = {
  times3: { label: "a × 3", times: "a \\times 3", extra: "a + a + a", omit: "3a", rule: "보라 막대 a가 3개 이어졌어요. 수 3은 문자 앞에 써서 3a라고 써요." },
  one: { label: "1 × a", times: "1 \\times a", omit: "a", rule: "막대가 딱 1개면 그냥 a예요. 1은 쓰지 않아요." },
  ba: { label: "b × a", times: "b \\times a", omit: "ab", rule: "가로 a, 세로 b인 직사각형의 넓이예요. 문자끼리는 알파벳 순서로 ab라고 써요." },
  square: { label: "a × a", times: "a \\times a", omit: "a^2", rule: "한 변이 a인 정사각형의 넓이예요. 같은 문자를 두 번 곱했으니 a²(a의 제곱)이라고 써요." },
  div3: { label: "a ÷ 3", times: "a \\div 3", extra: "a \\times \\frac{1}{3}", omit: "\\frac{a}{3}", rule: "막대 a를 똑같이 3조각 낸 하나예요. 나눗셈은 분수 꼴로 a/3이라고 써요." },
  tenth: { label: "0.1 × a", times: "0.1 \\times a", omit: "0.1a", rule: "막대 a를 똑같이 10조각 낸 하나예요. 0.1a라고 써요. 0.a로 쓰면 안 돼요." },
};
const ALL: Mode[] = ["times3", "one", "ba", "square", "div3", "tenth"];

export default function M1AlgOmitPicture({ params, onState }: WidgetProps<Params, OmitPictureState>) {
  const p = withDefaults(params, { mode: "times3" as Mode, modes: ALL as Mode[] });
  const modes = (p.modes as Mode[]).filter((m) => m in CARDS);
  const start = p.mode as Mode;
  const [mode, setMode] = useState<Mode>(modes.includes(start) ? start : modes[0]);
  const [seen, setSeen] = useState<Mode[]>([mode]);
  const pick = (m: Mode) => {
    setMode(m);
    setSeen((s) => (s.includes(m) ? s : [...s, m]));
  };
  useReportState(onState, { mode, seen });
  const c = CARDS[mode];

  return (
    <WidgetFrame
      hint="곱셈을 하나씩 골라 그림을 보세요"
      readout={
        <>
          <Readout tone="soft">
            <Tex>{`${c.times}${c.extra ? ` = ${c.extra}` : ""}`}</Tex>
          </Readout>
          <Readout tone="algebra" emphasis>
            곱셈 기호를 생략하면 <Tex>{c.omit}</Tex>
          </Readout>
        </>
      }
      controls={<Segmented label="곱셈 고르기" options={modes.map((m) => ({ value: m, label: CARDS[m].label }))} value={mode} onChange={pick} tone="algebra" />}
      footer={<p className="text-ink">{c.rule}</p>}
    >
      <svg viewBox="0 0 320 150" width="100%" className="mx-auto block max-h-64" role="img" aria-label={`${c.label}의 그림. ${c.rule}`}>
        <Picture mode={mode} />
      </svg>
    </WidgetFrame>
  );
}

/* ───────── 그림 ───────── */

const A = "fill-strand-algebra-soft stroke-strand-algebra";
const italic = { fontStyle: "italic" as const, fontFamily: "KaTeX_Math, 'Times New Roman', serif" };

function Bar({ x, y, w, h = 26, label = "a", strong = true }: { x: number; y: number; w: number; h?: number; label?: string; strong?: boolean }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={5} className={strong ? A : "fill-surface stroke-strand-algebra"} strokeWidth={2} />
      {label && (
        <text x={x + w / 2} y={y + h / 2 + 7} textAnchor="middle" fontSize={20} className="fill-strand-algebra" {...italic}>
          {label}
        </text>
      )}
    </g>
  );
}

function Brace({ x1, x2, y, children, tone = "algebra", math = false, start = false }: { x1: number; x2: number; y: number; children: ReactNode; tone?: "algebra" | "ink"; math?: boolean; start?: boolean }) {
  return (
    <g>
      <path d={`M${x1} ${y}V${y + 8}H${x2}V${y}`} fill="none" className={tone === "algebra" ? "stroke-strand-algebra" : "stroke-ink-faint"} strokeWidth={1.5} />
      <text
        x={start ? x1 : (x1 + x2) / 2}
        y={y + 28}
        textAnchor={start ? "start" : "middle"}
        fontSize={math ? 22 : 18}
        fontWeight={math ? 400 : 700}
        className={tone === "algebra" ? "fill-strand-algebra" : "fill-ink-soft"}
        {...(math ? italic : {})}
      >
        {children}
      </text>
    </g>
  );
}

function Cut({ n, x, y, w, h = 26, label }: { n: number; x: number; y: number; w: number; h?: number; label: string }) {
  const pw = w / n;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={5} className="fill-surface stroke-strand-algebra" strokeWidth={2} />
      <rect x={x} y={y} width={pw} height={h} className="fill-strand-algebra" opacity={0.85} />
      {Array.from({ length: n - 1 }, (_, i) => (
        <line key={i} x1={x + pw * (i + 1)} x2={x + pw * (i + 1)} y1={y} y2={y + h} className="stroke-strand-algebra" strokeWidth={1.5} strokeDasharray={n > 5 ? "3 3" : undefined} />
      ))}
      <path d={`M${x} ${y - 6}V${y - 12}H${x + w}V${y - 6}`} fill="none" className="stroke-strand-algebra" strokeWidth={1.5} />
      <text x={x + w / 2} y={y - 18} textAnchor="middle" fontSize={20} className="fill-strand-algebra" {...italic}>
        a
      </text>
      <Brace x1={x} x2={x + pw} y={y + h + 6} start>
        {label}
      </Brace>
    </g>
  );
}

function Picture({ mode }: { mode: Mode }) {
  switch (mode) {
    case "times3":
      return (
        <g>
          {[0, 1, 2].map((i) => (
            <Bar key={i} x={40 + i * 82} y={46} w={78} />
          ))}
          <Brace x1={40} x2={280} y={80} math>
            <tspan fontStyle="normal" fontFamily="KaTeX_Main, 'Times New Roman', serif">3</tspan>a
          </Brace>
        </g>
      );
    case "one":
      return (
        <g>
          <Bar x={121} y={46} w={78} />
          <Brace x1={121} x2={199} y={80} math>
            a
          </Brace>
        </g>
      );
    case "div3":
      return <Cut n={3} x={40} y={52} w={240} label="3조각 중 하나" />;
    case "tenth":
      return <Cut n={10} x={40} y={52} w={240} label="10조각 중 하나" />;
    case "square":
      return (
        <g>
          <rect x={115} y={14} width={100} height={100} className="fill-strand-algebra-soft stroke-strand-algebra" strokeWidth={2} />
          <text x={165} y={72} textAnchor="middle" fontSize={26} className="fill-strand-algebra" {...italic}>
            a<tspan fontSize={16} dy={-12}>2</tspan>
          </text>
          <text x={165} y={138} textAnchor="middle" fontSize={20} className="fill-strand-algebra" {...italic}>
            a
          </text>
          <text x={100} y={70} textAnchor="middle" fontSize={20} className="fill-strand-algebra" {...italic}>
            a
          </text>
        </g>
      );
    case "ba":
      return (
        <g>
          <rect x={80} y={24} width={160} height={84} className="fill-sunken stroke-ink-soft" strokeWidth={1.5} />
          <line x1={80} x2={240} y1={108} y2={108} className="stroke-strand-algebra" strokeWidth={4} />
          <line x1={80} x2={80} y1={24} y2={108} className="stroke-strand-function" strokeWidth={4} />
          <text x={160} y={74} textAnchor="middle" fontSize={26} className="fill-ink" {...italic}>
            ab
          </text>
          <text x={160} y={134} textAnchor="middle" fontSize={20} className="fill-strand-algebra" {...italic}>
            a
          </text>
          <text x={64} y={72} textAnchor="middle" fontSize={20} className="fill-strand-function" {...italic}>
            b
          </text>
        </g>
      );
  }
}
