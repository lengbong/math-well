"use client";
/**
 * 모르는 수가 든 상자: 문자 x를 "아직 모르는 수가 든 상자"로 보여 준다.
 * 상자에 수를 넣으면 식 안의 모든 x 상자에 똑같은 수가 들어가고, 식의 값이 바로 바뀐다.
 * 음수를 넣으면 상자가 괄호로 감싸진다(대입할 때 괄호가 필요한 까닭).
 * right를 주면 등식 모드: 양쪽 값이 같아지는 x(해)를 찾고, 모든 x에서 같으면 항등식.
 */
import { useState, type ReactNode } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { Readout, Slider, Stage, Tex, Toggle, WidgetFrame, fmtNum, useReportState, useStage, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "모르는 수가 든 상자",
  description: "문자 x를 상자로 보고, 상자에 수를 넣어 식의 값을 구하거나 등식이 참이 되는 수를 찾아요.",
  strand: "algebra",
  lab: true,
};

/**
 * params
 * - left: 식 글. 예 "3x+2", "5-2x", "x+x+x". 항은 (정수)x 또는 정수. 기본 "3x+2"
 * - right: 주면 등식 모드(left = right)
 * - x: 처음 넣을 수(기본 1), min/max/step: 넣을 수의 범위(기본 -5..10, 1)
 * - letter: 문자 이름(기본 "x")
 * - picture: 상자·낱개 그림(left의 계수·상수가 0 이상 정수이고 작을 때만). 기본 false
 * - names: 그림 모드 이름 { box: "상자", one: "낱개", unit: "개" }
 * - lidClosed: 처음엔 뚜껑을 닫아 두기(상자에 문자만 보임) + 열기 토글. 그림 모드 기본 true, 식 모드는 true를 줄 때만
 * - showOmit: 곱셈 기호를 생략한 식도 보이기. 기본 true
 * - log: 넣어 본 수를 표로 남기기. 기본 true
 *
 * onState: { x, left, right: number|null, equal: boolean|null, tried: number[], opened }
 */
type Params = {
  left?: string;
  right?: string;
  x?: number;
  min?: number;
  max?: number;
  step?: number;
  letter?: string;
  picture?: boolean;
  names?: { box?: string; one?: string; unit?: string };
  lidClosed?: boolean;
  showOmit?: boolean;
  log?: boolean;
};

export interface MysteryBoxState {
  x: number;
  left: number;
  right: number | null;
  equal: boolean | null;
  tried: number[];
  opened: boolean;
}

interface Term {
  c: number;
  x: boolean;
}

function parseTerms(src: string): Term[] | null {
  const s = src.replace(/\s+/g, "").replace(/−/g, "-").replace(/[a-z]/gi, "x");
  if (!s) return null;
  const out: Term[] = [];
  for (const part of s.split(/(?=[+-])/)) {
    if (!part) continue;
    const m = /^([+-]?)(\d*)(x?)$/.exec(part);
    if (!m || (!m[2] && !m[3])) return null;
    const sign = m[1] === "-" ? -1 : 1;
    out.push({ c: sign * (m[2] ? Number(m[2]) : 1), x: !!m[3] });
  }
  return out.length ? out : null;
}

const evalTerms = (ts: Term[], x: number) => ts.reduce((s, t) => s + (t.x ? t.c * x : t.c), 0);
const isIdentity = (a: Term[], b: Term[]) => evalTerms(a, 0) === evalTerms(b, 0) && evalTerms(a, 1) === evalTerms(b, 1);

/** KaTeX 글: 곱셈 기호 생략(omit) / 기호 그대로(times) / 수를 대입(sub) */
function texTerms(ts: Term[], letter: string, mode: "omit" | "times" | "sub", v = 0): string {
  return ts
    .map((t, i) => {
      const sign = t.c < 0 ? "-" : i > 0 ? "+" : "";
      const a = Math.abs(t.c);
      let body: string;
      if (!t.x) body = `${a}`;
      else if (mode === "omit") body = a === 1 ? letter : `${a}${letter}`;
      else {
        const inner = mode === "sub" ? (v < 0 ? `(${texN(v)})` : texN(v)) : letter;
        body = a === 1 ? inner : `${a} \\times ${inner}`;
      }
      return `${i > 0 ? ` ${sign} ` : sign}${body}`;
    })
    .join("");
}
const texN = (v: number) => (v < 0 ? `-${fmtNum(-v)}` : fmtNum(v));

export default function MysteryBoxExpression({ params, onState }: WidgetProps<Params, MysteryBoxState>) {
  const p = withDefaults(params, {
    left: "3x+2",
    right: undefined as string | undefined,
    x: 1,
    min: -5,
    max: 10,
    step: 1,
    letter: "x",
    picture: false,
    names: undefined as { box?: string; one?: string; unit?: string } | undefined,
    lidClosed: true,
    showOmit: true,
    log: true,
  });
  const L = parseTerms(p.left) ?? [{ c: 3, x: true }, { c: 2, x: false }];
  const R = p.right ? parseTerms(p.right) : null;
  const letter = p.letter;
  const canPicture = p.picture && !R && L.every((t) => t.c >= 0 && t.c <= 6) && p.min >= 0;
  const names = { box: "상자", one: "낱개", unit: "개", ...p.names };

  const [x, setX] = useState(p.x);
  // 그림 모드는 기본으로 뚜껑을 닫고, 식 모드는 lidClosed: true를 줄 때만 닫는다
  const lidToggle = canPicture || params?.lidClosed === true;
  const [opened, setOpened] = useState(!(lidToggle && p.lidClosed));
  const [tried, setTried] = useState<number[]>([]);

  const lv = evalTerms(L, x);
  const rv = R ? evalTerms(R, x) : null;
  const equal = R ? lv === rv : null;
  const identity = R ? isIdentity(L, R) : false;

  useReportState(onState, { x, left: lv, right: rv, equal, tried, opened });

  const put = (v: number) => {
    setX(v);
    if (p.log) setTried((t) => (t.includes(v) ? t : [...t, v].slice(-8)));
  };

  const ltex = texTerms(L, letter, "sub", x);
  const rtex = R ? texTerms(R, letter, "sub", x) : "";

  return (
    <WidgetFrame
      hint={canPicture ? "상자에 넣을 수를 바꾸고, 뚜껑을 열어 보세요" : R ? "x에 여러 수를 넣어 양쪽 값을 견주어 보세요" : "상자에 여러 수를 넣어 보세요"}
      readout={
        opened ? (
          <>
            <Readout tone="algebra">
              <Tex>{`${ltex} = ${texN(lv)}`}</Tex>
            </Readout>
            {R && (
              <Readout tone="algebra">
                <Tex>{`${rtex} = ${texN(rv!)}`}</Tex>
              </Readout>
            )}
            {R && (
              <Readout tone={equal ? "good" : "bad"} emphasis>
                {equal ? (
                  <>
                    양쪽이 같아요: <Tex>{`${letter} = ${texN(x)}`}</Tex>일 때 참
                  </>
                ) : (
                  <>양쪽이 달라요 — 거짓</>
                )}
              </Readout>
            )}
          </>
        ) : (
          <Readout tone="soft">
            {canPicture ? (
              <>
                뚜껑이 닫혀 있어요. 모두 <Tex>{texTerms(L, letter, "omit")}</Tex>
                {names.unit}
              </>
            ) : (
              <>
                상자를 열면 식의 값이 보여요: <Tex>{texTerms(L, letter, "omit")}</Tex>
              </>
            )}
          </Readout>
        )
      }
      controls={
        <div className="flex w-full flex-col gap-3">
          <Slider
            label={canPicture ? `${names.box} 하나에 든 수` : `${letter}에 넣을 수`}
            value={x}
            onChange={put}
            min={p.min}
            max={p.max}
            step={p.step}
            tone="algebra"
            format={(v) => fmtNum(v)}
          />
          {lidToggle && <Toggle label={canPicture ? "뚜껑 열기" : "상자 열어 수 보기"} checked={opened} onChange={setOpened} />}
        </div>
      }
      footer={
        p.log && tried.length > 0 ? (
          <TriedTable tried={tried} L={L} R={R} letter={letter} identity={identity} onPick={put} />
        ) : undefined
      }
    >
      {canPicture && <BoxPicture terms={L} x={x} opened={opened} letter={letter} names={names} />}
      <div className="flex flex-col items-center gap-2 py-3">
        <BoxRow terms={L} right={R} x={x} opened={opened} letter={letter} />
        {p.showOmit && (
          <p className="text-sm text-ink-soft">
            곱셈 기호를 생략하면{" "}
            <span className="text-base text-ink">
              <Tex>{`${texTerms(L, letter, "omit")}${R ? ` = ${texTerms(R, letter, "omit")}` : ""}`}</Tex>
            </span>
          </p>
        )}
      </div>
    </WidgetFrame>
  );
}

/* ───────── 상자 식(HTML) ───────── */

function Box({ letter, v, opened }: { letter: string; v: number; opened: boolean }) {
  const neg = opened && v < 0;
  return (
    <span className="inline-flex items-center">
      {neg && <span className="text-xl text-bad">(</span>}
      <span
        className={`inline-grid min-w-9 place-items-center rounded-md border-2 px-1.5 py-0.5 text-lg font-semibold transition-colors ${
          opened ? "border-strand-algebra bg-surface text-ink" : "border-strand-algebra bg-strand-algebra text-surface"
        }`}
        style={{ fontVariantNumeric: "tabular-nums" }}
      >
        {opened ? fmtNum(v) : <i className="font-serif">{letter}</i>}
      </span>
      {neg && <span className="text-xl text-bad">)</span>}
    </span>
  );
}

function TermsRow({ terms, x, opened, letter }: { terms: Term[]; x: number; opened: boolean; letter: string }) {
  const items: ReactNode[] = [];
  terms.forEach((t, i) => {
    const sign = t.c < 0 ? "−" : i > 0 ? "+" : "";
    const a = Math.abs(t.c);
    if (sign) items.push(<span key={`s${i}`} className="text-xl text-ink-soft">{sign}</span>);
    if (!t.x) items.push(<span key={`n${i}`} className="text-xl font-semibold text-ink">{a}</span>);
    else {
      if (a !== 1)
        items.push(
          <span key={`c${i}`} className="text-xl font-semibold text-ink">
            {a}
            <span className="mx-1 text-ink-soft">×</span>
          </span>,
        );
      items.push(<Box key={`b${i}`} letter={letter} v={x} opened={opened} />);
    }
  });
  return <span className="inline-flex flex-wrap items-center justify-center gap-1.5">{items}</span>;
}

function BoxRow({ terms, right, x, opened, letter }: { terms: Term[]; right: Term[] | null; x: number; opened: boolean; letter: string }) {
  const lv = evalTerms(terms, x);
  const rv = right ? evalTerms(right, x) : null;
  const rel = rv === null ? null : lv === rv ? "=" : "≠";
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2" aria-label="상자가 든 식">
      <TermsRow terms={terms} x={x} opened={opened} letter={letter} />
      {right && (
        <>
          <span className={`text-2xl font-bold ${!opened ? "text-ink-soft" : rel === "=" ? "text-good" : "text-bad"}`}>{opened ? rel : "="}</span>
          <TermsRow terms={right} x={x} opened={opened} letter={letter} />
        </>
      )}
    </div>
  );
}

/* ───────── 넣어 본 수 표 ───────── */

function TriedTable({ tried, L, R, letter, identity, onPick }: { tried: number[]; L: Term[]; R: Term[] | null; letter: string; identity: boolean; onPick: (v: number) => void }) {
  const sorted = [...tried].sort((a, b) => a - b);
  const allTrue = R && sorted.length >= 3 && sorted.every((v) => evalTerms(L, v) === evalTerms(R, v));
  return (
    <div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-0 border-collapse text-center text-sm">
          <thead>
            <tr className="text-ink-faint">
              <th className="px-2 py-1 text-left font-medium">
                <Tex>{letter}</Tex>
              </th>
              {sorted.map((v) => (
                <th key={v} className="px-1 py-1 font-semibold text-ink">
                  <button type="button" onClick={() => onPick(v)} className="min-h-8 min-w-8 rounded-full hover:bg-sunken" aria-label={`${letter}에 ${fmtNum(v)} 다시 넣기`}>
                    {fmtNum(v)}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="px-2 py-1 text-left text-ink-faint">
                <Tex>{texTerms(L, letter, "omit")}</Tex>
              </td>
              {sorted.map((v) => (
                <td key={v} className="px-1 py-1 tabular-nums text-ink">
                  {fmtNum(evalTerms(L, v))}
                </td>
              ))}
            </tr>
            {R && (
              <>
                <tr>
                  <td className="px-2 py-1 text-left text-ink-faint">
                    <Tex>{texTerms(R, letter, "omit")}</Tex>
                  </td>
                  {sorted.map((v) => (
                    <td key={v} className="px-1 py-1 tabular-nums text-ink">
                      {fmtNum(evalTerms(R, v))}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="px-2 py-1 text-left text-ink-faint">참/거짓</td>
                  {sorted.map((v) => {
                    const ok = evalTerms(L, v) === evalTerms(R, v);
                    return (
                      <td key={v} className={`px-1 py-1 font-semibold ${ok ? "text-good" : "text-bad"}`}>
                        {ok ? "참" : "거짓"}
                      </td>
                    );
                  })}
                </tr>
              </>
            )}
          </tbody>
        </table>
      </div>
      {allTrue && identity && <p className="mt-2 text-good">넣어 본 수마다 모두 참이에요. 어떤 수를 넣어도 참일까요?</p>}
    </div>
  );
}

/* ───────── 상자·낱개 그림(SVG) ───────── */

function BoxPicture({ terms, x, opened, letter, names }: { terms: Term[]; x: number; opened: boolean; letter: string; names: { box: string; one: string; unit: string } }) {
  const boxes = terms.filter((t) => t.x).reduce((s, t) => s + t.c, 0);
  const ones = terms.filter((t) => !t.x).reduce((s, t) => s + t.c, 0);
  return (
    <Stage
      xMin={0}
      xMax={100}
      yMin={0}
      yMax={30}
      padding={4}
      maxHeight={220}
      label={`${names.box} ${boxes}개와 ${names.one} ${ones}${names.unit}. ${opened ? `${names.box}마다 ${fmtNum(x)}${names.unit}씩 들어 있어요` : "뚜껑이 닫혀 있어요"}`}
    >
      <BoxArt boxes={boxes} ones={ones} x={x} opened={opened} letter={letter} />
    </Stage>
  );
}

function BoxArt({ boxes, ones, x, opened, letter }: { boxes: number; ones: number; x: number; opened: boolean; letter: string }) {
  const s = useStage();
  const u = s.unitX;
  const BW = 14, GAP = 3, OW = 4.2;
  const onesCols = Math.min(ones, 5);
  const totalW = boxes * BW + Math.max(boxes - 1, 0) * GAP + (ones ? 6 + onesCols * (OW + 1) : 0);
  const k = Math.min(1, 96 / Math.max(totalW, 1));
  const x0 = 50 - (totalW * k) / 2;
  const baseY = 3;
  const items: ReactNode[] = [];
  for (let i = 0; i < boxes; i++) {
    const bx = x0 + i * (BW + GAP) * k;
    const w = BW * k;
    const h = 15 * k;
    const X = s.sx(bx), Y = s.sy(baseY + h), W = w * u, H = h * u;
    const lidLift = opened ? 4 * k * u : 0;
    const dots: ReactNode[] = [];
    const n = Math.round(x);
    if (opened && Number.isInteger(x) && n > 0 && n <= 12) {
      const cols = n <= 4 ? n : n <= 9 ? 3 : 4;
      const rows = Math.ceil(n / cols);
      const r = Math.min(W / (cols * 2.8), H / (rows * 2.8));
      for (let d = 0; d < n; d++) {
        const cx = X + W * ((d % cols) + 0.5) / cols;
        const cy = Y + H * 0.42 + (Math.floor(d / cols) + 0.5) * (H * 0.55 / rows) - H * 0.2;
        dots.push(<circle key={d} cx={cx} cy={cy} r={r} className="fill-gold" />);
      }
    }
    items.push(
      <g key={`b${i}`}>
        <rect x={X} y={Y} width={W} height={H} rx={W * 0.08} className={opened ? "fill-strand-algebra-soft stroke-strand-algebra" : "fill-strand-algebra stroke-strand-algebra"} strokeWidth={1.5} />
        {dots}
        {opened && (dots.length === 0) && (
          <text x={X + W / 2} y={Y + H * 0.62} textAnchor="middle" fontSize={H * 0.38} fontWeight={700} className="fill-ink">
            {fmtNum(x)}
          </text>
        )}
        {!opened && (
          <text x={X + W / 2} y={Y + H * 0.68} textAnchor="middle" fontSize={H * 0.55} fontStyle="italic" fontFamily="KaTeX_Math, 'Times New Roman', serif" className="fill-surface">
            {letter}
          </text>
        )}
        {/* 뚜껑 */}
        <rect
          x={X - W * 0.06}
          y={Y - H * 0.16 - lidLift}
          width={W * 1.12}
          height={H * 0.16}
          rx={W * 0.05}
          className="fill-strand-algebra"
          style={{ transition: "y 0.35s ease" }}
          transform={opened ? `rotate(-12 ${X} ${Y - lidLift})` : undefined}
        />
      </g>,
    );
  }
  const ox = x0 + (boxes * BW + Math.max(boxes - 1, 0) * GAP + 6) * k;
  for (let j = 0; j < ones; j++) {
    const cx = ox + ((j % 5) + 0.5) * (OW + 1) * k;
    const cy = baseY + (Math.floor(j / 5) + 0.5) * (OW + 1) * k;
    items.push(<circle key={`o${j}`} cx={s.sx(cx)} cy={s.sy(cy)} r={(OW / 2) * k * u} className="fill-gold stroke-surface" strokeWidth={1} />);
  }
  return <g>{items}</g>;
}
