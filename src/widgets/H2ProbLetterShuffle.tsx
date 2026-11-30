"use client";
/**
 * 글자 카드 늘어놓기 — 고2 확률과 통계, 같은 것이 있는 순열.
 * 같은 글자 카드는 서로 바꿔 놓아도 같은 낱말로 보인다. "이름표 붙이기"를 켜면 같은 글자에 1, 2, …를 붙여
 * 모두 다른 카드로 보게 되고, 낱말 하나가 이름표 붙인 줄 (같은 글자 수)! × … 개로 갈라지는 것이 보인다.
 * 그래서 낱말의 수 = 전체 줄 n! ÷ (같은 것끼리 바꾸는 방법의 수).
 *
 * params
 * - letters: 카드 글자(최대 6). 기본 ["A", "A", "B"]
 * - tags: 처음에 이름표를 붙일지(기본 false), tagControl: 이름표 스위치를 보일지(기본 true)
 * - collect: 다 놓은 낱말을 모아 보여 줄지(기본 true)
 *
 * onState: { letters, slots, complete, words, wordCount, total, labeled, labeledCount, labeledTotal, tags }
 *  - slots: 칸마다 놓은 글자(없으면 null), words: 찾은 서로 다른 낱말, total: 서로 다른 낱말의 수
 *  - labeled: 찾은 이름표 줄(예: "A1A2B"), labeledTotal = n!
 */
import { useState } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { KitButton, Readout, Tex, Toggle, WidgetFrame, useReportState, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "글자 카드 늘어놓기",
  description: "같은 글자가 섞인 카드를 늘어놓으며, 같은 것끼리 바꾸면 같은 낱말이 되는 만큼 나누어 세요.",
  strand: "data",
  lab: true,
};

export type H2ProbLetterShuffleParams = {
  letters?: string[];
  tags?: boolean;
  tagControl?: boolean;
  collect?: boolean;
};

export interface H2ProbLetterShuffleState {
  letters: string;
  slots: (string | null)[];
  complete: boolean;
  words: string[];
  wordCount: number;
  total: number;
  labeled: string[];
  labeledCount: number;
  labeledTotal: number;
  tags: boolean;
}

/* 글자 종류마다 색(나온 순서대로) */
const KIND_TEXT = ["text-strand-function", "text-strand-data", "text-strand-geometry", "text-strand-number", "text-strand-algebra", "text-brand"];
const KIND_BORDER = ["border-strand-function", "border-strand-data", "border-strand-geometry", "border-strand-number", "border-strand-algebra", "border-brand"];
const KIND_SOFT = ["bg-strand-function-soft", "bg-strand-data-soft", "bg-strand-geometry-soft", "bg-strand-number-soft", "bg-strand-algebra-soft", "bg-brand-soft"];
const fact = (k: number): number => (k <= 1 ? 1 : k * fact(k - 1));
const MAX_LIST = 30;

export default function H2ProbLetterShuffle({ params, onState }: WidgetProps<H2ProbLetterShuffleParams, H2ProbLetterShuffleState>) {
  const p = withDefaults(params, { letters: ["A", "A", "B"] as string[], tags: false, tagControl: true, collect: true });
  const letters = p.letters.slice(0, 6);
  const N = letters.length;
  const kinds = [...new Set(letters)];
  const kindOf = (L: string) => kinds.indexOf(L);
  const counts = kinds.map((k) => letters.filter((x) => x === k).length);
  // 카드마다 이름표 번호(같은 글자 중 몇 번째)
  const tagNo = letters.map((L, i) => letters.slice(0, i + 1).filter((x) => x === L).length);
  const cardName = (i: number) => (counts[kindOf(letters[i])] > 1 ? `${letters[i]}${tagNo[i]}` : letters[i]);

  const [tags, setTags] = useState(p.tags);
  const [slots, setSlots] = useState<(number | null)[]>(() => Array(N).fill(null));
  const [words, setWords] = useState<string[]>([]);
  const [labeled, setLabeled] = useState<string[]>([]);
  const [last, setLast] = useState<{ word: string; fresh: boolean; lab: string; labFresh: boolean } | null>(null);

  const used = new Set(slots.filter((x): x is number => x != null));
  const next = slots.findIndex((x) => x == null);
  const complete = next < 0;
  const total = fact(N) / counts.reduce((a, c) => a * fact(c), 1);
  const labeledTotal = fact(N);
  const slotLetters = slots.map((x) => (x == null ? null : letters[x]));

  useReportState(onState, {
    letters: letters.join(""),
    slots: slotLetters,
    complete,
    words,
    wordCount: words.length,
    total,
    labeled,
    labeledCount: labeled.length,
    labeledTotal,
    tags,
  });

  const put = (card: number) => {
    if (complete || used.has(card)) return;
    const s = [...slots];
    s[next] = card;
    setSlots(s);
    if (s.every((x) => x != null)) {
      const word = s.map((x) => letters[x as number]).join("");
      const lab = s.map((x) => cardName(x as number)).join("");
      const fresh = !words.includes(word);
      const labFresh = !labeled.includes(lab);
      if (fresh) setWords([...words, word]);
      if (labFresh) setLabeled([...labeled, lab]);
      setLast({ word, fresh, lab, labFresh });
    }
  };
  const putLetter = (L: string) => {
    const card = letters.findIndex((x, i) => x === L && !used.has(i));
    if (card >= 0) put(card);
  };
  const take = (i: number) => {
    if (slots[i] == null) return;
    const s = [...slots];
    s[i] = null;
    setSlots(s);
    setLast(null);
  };
  const clearSlots = () => {
    setSlots(Array(N).fill(null));
    setLast(null);
  };
  const restart = () => {
    clearSlots();
    setWords([]);
    setLabeled([]);
  };

  // 수식: n! / (a! b! …) — 나누는 수는 글자 색
  const repeated = kinds.map((k, j) => ({ k, j, c: counts[j] })).filter((x) => x.c > 1);
  const formula = (
    <span className="inline-flex flex-wrap items-baseline gap-x-1">
      <span className="font-bold text-ink">{N}!</span>
      {repeated.length > 0 && (
        <>
          <span className="text-ink-soft">÷</span>
          {repeated.length > 1 && <span className="text-ink-soft">(</span>}
          {repeated.map((x, i) => (
            <span key={x.k} className="inline-flex items-baseline gap-x-1">
              {i > 0 && <span className="text-ink-soft">×</span>}
              <span className={`font-bold ${KIND_TEXT[x.j]}`}>{x.c}!</span>
            </span>
          ))}
          {repeated.length > 1 && <span className="text-ink-soft">)</span>}
        </>
      )}
      <span className="text-ink-soft">=</span>
      {repeated.length > 0 && (
        <>
          <span className="text-ink-soft">{labeledTotal}</span>
          <span className="text-ink-soft">÷</span>
          <span className="text-ink-soft">{labeledTotal / total}</span>
          <span className="text-ink-soft">=</span>
        </>
      )}
      <span className="font-bold text-ink">{total}</span>
    </span>
  );

  const cardEl = (i: number, small?: boolean) => {
    const j = kindOf(letters[i]);
    const showTag = tags && counts[j] > 1;
    return (
      <span className={`font-bold ${KIND_TEXT[j]} ${small ? "" : "text-2xl"}`}>
        {letters[i]}
        {showTag && <sub className="text-[0.6em]">{tagNo[i]}</sub>}
      </span>
    );
  };

  // 찾은 낱말마다: 그 낱말이 되는 이름표 줄을 몇 개 찾았는지
  const perWord = (w: string) => labeled.filter((lab) => lab.replace(/[0-9]/g, "") === w).length;
  const perWordTotal = labeledTotal / total;

  return (
    <WidgetFrame
      hint={complete ? "칸을 누르면 카드를 빼요" : "아래 카드를 눌러 빈 칸에 놓아 보세요"}
      readout={
        <>
          <Readout label="서로 다른 낱말" tone="brand" emphasis>
            {formula}
          </Readout>
          {p.collect && (
            <Readout label="찾은 낱말" tone={words.length === total ? "good" : undefined} emphasis={words.length === total}>
              {words.length} / {total}
            </Readout>
          )}
          {p.collect && tags && (
            <Readout label="이름표 줄">
              {labeled.length} / {labeledTotal}
            </Readout>
          )}
          {last && (
            <span className={`text-xs ${last.fresh || (tags && last.labFresh) ? "text-good" : "text-ink-faint"}`}>
              {last.fresh ? "새 낱말을 찾았어요!" : tags && last.labFresh ? "낱말은 같지만 이름표 줄은 새것이에요." : "이미 찾은 낱말이에요."}
            </span>
          )}
        </>
      }
      controls={
        <div className="flex w-full flex-col gap-3">
          {p.tagControl && <Toggle label="같은 글자에 이름표 붙이기" checked={tags} onChange={setTags} />}
          <div className="flex flex-wrap gap-2">
            <KitButton onClick={clearSlots} disabled={used.size === 0}>
              칸 비우기
            </KitButton>
            {p.collect && (
              <KitButton variant="ghost" onClick={restart} disabled={words.length === 0 && used.size === 0}>
                처음부터
              </KitButton>
            )}
          </div>
        </div>
      }
    >
      <div className="flex flex-col gap-3 px-1 py-2">
        <div className="flex flex-wrap justify-center gap-1.5" role="group" aria-label={`칸 ${N}개`}>
          {slots.map((card, i) => (
            <button
              key={i}
              type="button"
              disabled={card == null}
              onClick={() => take(i)}
              aria-label={card == null ? `${i + 1}번째 칸: 비어 있음` : `${i + 1}번째 칸: ${tags ? cardName(card) : letters[card]}. 누르면 빼요`}
              className={`flex h-14 w-12 touch-manipulation items-center justify-center rounded-xl border-2 outline-none transition focus-visible:ring-4 focus-visible:ring-brand/30 active:scale-95 disabled:cursor-default ${
                card == null
                  ? i === next
                    ? "border-dashed border-ink-faint bg-surface text-ink-faint"
                    : "border-dashed border-line bg-surface text-ink-faint"
                  : `${KIND_BORDER[kindOf(letters[card])]} ${KIND_SOFT[kindOf(letters[card])]}`
              }`}
            >
              {card == null ? "?" : cardEl(card)}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap justify-center gap-1.5 border-t border-line pt-3" role="group" aria-label="놓을 카드">
          {tags
            ? letters.map((L, i) => {
                const gone = used.has(i);
                return (
                  <button
                    key={i}
                    type="button"
                    disabled={gone || complete}
                    onClick={() => put(i)}
                    aria-label={gone ? `${cardName(i)}: 이미 놓았어요` : `${cardName(i)} 놓기`}
                    className={`flex h-12 min-w-11 touch-manipulation items-center justify-center rounded-lg border-2 px-2 outline-none transition focus-visible:ring-4 focus-visible:ring-brand/30 active:scale-95 disabled:cursor-default ${
                      gone ? "border-line bg-sunken opacity-40" : `${KIND_BORDER[kindOf(L)]} bg-surface shadow-card disabled:opacity-60`
                    }`}
                  >
                    {cardEl(i, true)}
                  </button>
                );
              })
            : kinds.map((L, j) => {
                const left = letters.filter((x, i) => x === L && !used.has(i)).length;
                return (
                  <button
                    key={L}
                    type="button"
                    disabled={left === 0 || complete}
                    onClick={() => putLetter(L)}
                    aria-label={left === 0 ? `${L}: 다 놓았어요` : `${L} 놓기`}
                    className={`flex h-12 min-w-14 touch-manipulation items-center justify-center gap-1 rounded-lg border-2 px-2 outline-none transition focus-visible:ring-4 focus-visible:ring-brand/30 active:scale-95 disabled:cursor-default ${
                      left === 0 ? "border-line bg-sunken opacity-40" : `${KIND_BORDER[j]} bg-surface shadow-card disabled:opacity-60`
                    }`}
                  >
                    <span className={`text-lg font-bold ${KIND_TEXT[j]}`}>{L}</span>
                    <span className="text-xs text-ink-faint">×{left}</span>
                  </button>
                );
              })}
        </div>
        {p.collect && words.length > 0 && (
          <div className="rounded-lg bg-sunken px-2 py-2">
            <div className="mb-1 text-xs text-ink-faint">
              찾은 낱말 {words.length}개{words.length > MAX_LIST ? ` (앞의 ${MAX_LIST}개만 보여요)` : ""}
              {tags && ` · 낱말마다 이름표 줄 ${perWordTotal}개씩`}
            </div>
            <div className="flex flex-wrap gap-1">
              {words.slice(0, MAX_LIST).map((w) => (
                <span key={w} className={`rounded-md border px-1.5 py-0.5 text-sm tracking-wider ${last?.word === w ? "border-gold bg-gold-soft font-semibold text-ink" : "border-line bg-surface text-ink-soft"}`}>
                  {w.split("").map((ch, k) => (
                    <span key={k} className={KIND_TEXT[kindOf(ch)]}>
                      {ch}
                    </span>
                  ))}
                  {tags && (
                    <span className={`ml-1 text-[11px] tracking-normal ${perWord(w) === perWordTotal ? "text-good" : "text-ink-faint"}`}>
                      {perWord(w)}/{perWordTotal}
                    </span>
                  )}
                </span>
              ))}
            </div>
          </div>
        )}
        {tags && repeated.length > 0 && (
          <div className="text-center text-xs text-ink-soft">
            이름표를 떼면{" "}
            {repeated.map((x, i) => (
              <span key={x.k}>
                {i > 0 && ", "}
                <b className={KIND_TEXT[x.j]}>{x.k}</b> {x.c}장끼리 바꾸는 <Tex>{`${x.c}!=${fact(x.c)}`}</Tex>가지
              </span>
            ))}
            가 모두 한 낱말이 돼요.
          </div>
        )}
      </div>
    </WidgetFrame>
  );
}
