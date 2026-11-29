"use client";
/**
 * 단항식 약분 판: 단항식 ÷ 단항식을 분수 꼴로 놓고, 계수와 문자를 낱개 카드로 펼친다.
 * 수 카드를 누르면 계수끼리 약분되고, 문자 카드를 누르면 위아래에서 같은 문자가 한 쌍씩 지워진다.
 * '계수는 계수끼리, 같은 문자는 같은 문자끼리'가 규칙이 아니라 약분 그 자체임을 손으로 겪게 한다.
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { KitButton, Readout, Tex, WidgetFrame, clamp, gcd, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "단항식 약분 판",
  description: "단항식의 나눗셈을 분수로 놓고, 수는 수끼리 문자는 같은 문자끼리 눌러서 약분해요.",
  strand: "algebra",
  lab: true,
};

/**
 * params
 * - tc, tx, ty: 나누어지는 식(분자)의 계수, 첫째 문자의 지수, 둘째 문자의 지수. 기본 12, 3, 2
 * - bc, bx, by: 나누는 식(분모)의 계수와 지수. 기본 4, 1, 1
 * - vars: 두 문자. 기본 "xy"
 */
type Params = { tc?: number; tx?: number; ty?: number; bc?: number; bx?: number; by?: number; vars?: string };

export interface MonomialCancelBoardState {
  /** 계수를 약분했는지(약분할 것이 없으면 처음부터 true) */
  coefDone: boolean;
  /** 지운 쌍의 수 */
  cancelledX: number;
  cancelledY: number;
  /** 더 약분할 것이 없는지 */
  done: boolean;
  /** 결과: 계수는 coefNum/coefDen, 문자 지수는 (분자 − 분모). done일 때만 뜻이 있다 */
  coefNum: number;
  coefDen: number;
  expX: number;
  expY: number;
}

const mono = (c: number, ex: number, ey: number, X: string, Y: string) => {
  const letters = `${ex > 0 ? (ex === 1 ? X : `${X}^{${ex}}`) : ""}${ey > 0 ? (ey === 1 ? Y : `${Y}^{${ey}}`) : ""}`;
  if (!letters) return `${c}`;
  return `${c === 1 ? "" : c === -1 ? "-" : c}${letters}`;
};

export default function MonomialCancelBoard({ params, onState }: WidgetProps<Params, MonomialCancelBoardState>) {
  const P = withDefaults(params, { tc: 12, tx: 3, ty: 2, bc: 4, bx: 1, by: 1, vars: "xy" });
  const X = P.vars[0] ?? "x";
  const Y = P.vars[1] ?? "y";
  const tc = Math.round(P.tc) || 1;
  const bc = Math.round(P.bc) || 1;
  const tx = clamp(Math.round(P.tx), 0, 6);
  const ty = clamp(Math.round(P.ty), 0, 6);
  const bx = clamp(Math.round(P.bx), 0, 6);
  const by = clamp(Math.round(P.by), 0, 6);

  const g = gcd(Math.abs(tc), Math.abs(bc));
  const coefNeeded = g > 1 || bc < 0;
  const [coefClicked, setCoefClicked] = useState(false);
  const [cx, setCx] = useState(0);
  const [cy, setCy] = useState(0);
  const [msg, setMsg] = useState("");

  const coefDone = coefClicked || !coefNeeded;
  const maxX = Math.min(tx, bx);
  const maxY = Math.min(ty, by);
  const done = coefDone && cx === maxX && cy === maxY;
  const coefNum = (tc / g) * (bc < 0 ? -1 : 1);
  const coefDen = Math.abs(bc) / g;
  const expX = tx - bx;
  const expY = ty - by;
  useReportState(onState, { coefDone, cancelledX: cx, cancelledY: cy, done, coefNum, coefDen, expX, expY });

  const curTop = coefClicked ? coefNum : tc;
  const curBot = coefClicked ? coefDen : bc;

  const tapCoef = () => {
    if (!coefNeeded) return setMsg("두 계수는 더 약분할 수 없어요.");
    if (coefClicked) return setMsg("계수는 이미 약분했어요.");
    setCoefClicked(true);
    setMsg(g > 1 ? `계수끼리 약분했어요. ${Math.abs(tc)} ÷ ${g} = ${Math.abs(tc) / g}, ${Math.abs(bc)} ÷ ${g} = ${Math.abs(bc) / g}` : "분모의 음의 부호를 분자로 옮겼어요.");
  };
  const tapLetter = (which: "x" | "y") => {
    const [c, max, name, set] = which === "x" ? ([cx, maxX, X, setCx] as const) : ([cy, maxY, Y, setCy] as const);
    if (c < max) {
      set(c + 1);
      setMsg(`위아래에서 ${name}를 하나씩 지웠어요. ${name} ÷ ${name} = 1이니까요.`);
    } else {
      const tn = which === "x" ? tx : ty;
      const bn = which === "x" ? bx : by;
      setMsg(tn - c === 0 || bn - c === 0 ? `${name}는 한쪽에만 남아 있어서 지울 짝이 없어요.` : "");
    }
  };
  const reset = () => {
    setCoefClicked(false);
    setCx(0);
    setCy(0);
    setMsg("");
  };

  const numTok = "flex h-10 min-w-10 items-center justify-center rounded-lg border px-2 text-base font-semibold";
  const letTok = "flex size-10 items-center justify-center rounded-lg border text-base font-semibold italic";
  const letters = (count: number, cancelledCount: number, which: "x" | "y", where: string) =>
    Array.from({ length: count }, (_, i) => {
      const name = which === "x" ? X : Y;
      const struck = i < cancelledCount;
      const live = which === "x" ? "border-strand-algebra bg-strand-algebra-soft text-strand-algebra" : "border-strand-function bg-strand-function-soft text-strand-function";
      return (
        <button
          key={`${which}${i}`}
          type="button"
          disabled={struck}
          onClick={() => tapLetter(which)}
          aria-label={`${where}의 ${name}${struck ? " (지워짐)" : ", 눌러서 약분"}`}
          className={`${letTok} touch-manipulation outline-none transition focus-visible:ring-4 focus-visible:ring-brand/30 ${
            struck ? "border-line bg-sunken text-ink-faint line-through decoration-bad decoration-2" : `${live} hover:brightness-95 active:scale-95`
          }`}
        >
          {name}
        </button>
      );
    });
  const coefBtn = (v: number, where: string) => (
    <button
      type="button"
      onClick={tapCoef}
      aria-label={`${where}의 계수 ${v}, 눌러서 약분`}
      className={`${numTok} touch-manipulation outline-none transition focus-visible:ring-4 focus-visible:ring-brand/30 active:scale-95 ${
        coefDone ? "border-line bg-sunken text-ink" : "border-gold bg-gold-soft text-gold hover:brightness-95"
      }`}
      style={{ fontVariantNumeric: "tabular-nums" }}
    >
      {String(v).replace("-", "−")}
    </button>
  );

  // 결과 식
  const topLetters = mono(1, Math.max(expX, 0), Math.max(expY, 0), X, Y);
  const botLetters = mono(1, Math.max(-expX, 0), Math.max(-expY, 0), X, Y);
  const hasTopL = expX > 0 || expY > 0;
  const hasBotL = expX < 0 || expY < 0;
  const absNum = Math.abs(coefNum);
  const topStr = hasTopL ? `${absNum === 1 ? "" : absNum}${topLetters}` : `${absNum}`;
  const botStr = hasBotL ? `${coefDen === 1 ? "" : coefDen}${botLetters}` : `${coefDen}`;
  const resTex = `${coefNum < 0 ? "-" : ""}${botStr === "1" ? topStr : `\\dfrac{${topStr}}{${botStr}}`}`;
  const top0 = mono(tc, tx, ty, X, Y);
  const bot0 = mono(bc, bx, by, X, Y);

  return (
    <WidgetFrame
      hint="수 카드와 문자 카드를 눌러 약분해요"
      readout={
        <>
          <Readout tone="algebra" emphasis={done}>
            <Tex>{`${top0} \\div ${bc < 0 ? `(${bot0})` : bot0} = \\dfrac{${top0}}{${bot0}}${done ? ` = ${resTex}` : ""}`}</Tex>
          </Readout>
          {done && <Readout tone="good">약분 끝</Readout>}
        </>
      }
      controls={
        <KitButton variant="ghost" disabled={!coefClicked && cx === 0 && cy === 0} onClick={reset}>
          처음부터
        </KitButton>
      }
    >
      <div className="space-y-3 overflow-x-auto p-1">
        <div className="inline-flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {coefBtn(curTop, "분자")}
            {letters(tx, cx, "x", "분자")}
            {letters(ty, cy, "y", "분자")}
          </div>
          <span className="h-0.5 w-full rounded bg-ink" />
          <div className="flex flex-wrap items-center gap-1.5">
            {coefBtn(curBot, "분모")}
            {letters(bx, cx, "x", "분모")}
            {letters(by, cy, "y", "분모")}
          </div>
        </div>
        <p className={`min-h-5 text-sm ${done ? "font-medium text-good" : "text-ink-soft"}`}>
          {done ? "더 지울 짝이 없어요. 남은 것을 읽으면 답이에요." : msg || "같은 것이 위아래에 함께 있으면 약분할 수 있어요."}
        </p>
      </div>
    </WidgetFrame>
  );
}
