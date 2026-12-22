"use client";
import { useState } from "react";
import type { Challenge } from "@/content/types";
import { XP, type AttemptEvent } from "@/lib/progress/store";
import { QuestionCard } from "./QuestionCard";
import { LEVEL_LABEL } from "./strand";
import { MdInline } from "@/components/common/Md";
import { sfx } from "@/lib/sound";

const LEVEL_STYLE = {
  1: "bg-good-soft text-good-deep",
  2: "bg-brand-soft text-brand-deep",
  3: "bg-gold-soft text-gold-deep",
} as const;

export function Challenges({
  challenges,
  done,
  onSolve,
  onAttempt,
  onWrong,
}: {
  challenges: Challenge[];
  done: string[];
  onSolve: (ch: Challenge) => void;
  /** 풀이 기록(복습·오답 노트용) */
  onAttempt?: (ch: Challenge, ev: AttemptEvent) => void;
  /** 틀릴 때마다(선생님과 함께 수업) */
  onWrong?: (ch: Challenge) => void;
}) {
  const [open, setOpen] = useState<string | null>(null);
  const need = Math.ceil(challenges.length / 2);
  const solved = challenges.filter((c) => done.includes(c.id)).length;

  return (
    <div>
      <p className="mb-3 text-sm text-ink-soft">
        <b className="tabular-nums text-ink">{solved}</b>/{challenges.length}개 해결
        {solved < need ? ` · 익히려면 ${need - solved}개 더 풀어요` : " · 익힘 기준을 넘었어요"}
      </p>
      <ul className="grid gap-2">
        {challenges.map((ch, i) => {
          const isDone = done.includes(ch.id);
          const isOpen = open === ch.id;
          return (
            <li key={ch.id} className={`min-w-0 rounded-card border bg-surface ${isDone ? "border-good" : "border-line"}`}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => (sfx.fold(!isOpen), setOpen(isOpen ? null : ch.id))}
                // 좁은 폭(390 미만)에서는 제목을 아랫줄에 통째로 둔다. 딱지·XP 사이에 끼면 낱말이 쪼개진다
                className="flex min-h-14 w-full items-center gap-3 rounded-card px-3 py-2.5 text-left transition hover:bg-sunken focus-visible:outline-2 focus-visible:outline-brand max-[390px]:flex-wrap max-[390px]:gap-y-1"
              >
                <span className="w-5 shrink-0 text-center text-sm tabular-nums text-ink-faint">{i + 1}</span>
                <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${LEVEL_STYLE[ch.level]}`}>
                  {LEVEL_LABEL[ch.level]}
                  <span className="ml-1 tracking-tighter" aria-hidden>
                    {"●".repeat(ch.level)}
                  </span>
                </span>
                <span className="min-w-0 flex-1 font-medium wrap-break-word text-ink max-[390px]:order-last max-[390px]:basis-full max-[390px]:pl-8"><MdInline>{ch.title}</MdInline></span>
                {isDone ? (
                  <span className="shrink-0 rounded-full bg-good-soft px-2 py-0.5 text-xs font-semibold text-good-deep max-[390px]:ml-auto">✓ +{XP.challenge[ch.level]} XP</span>
                ) : (
                  <span className="shrink-0 text-xs tabular-nums text-ink-faint max-[390px]:ml-auto">+{XP.challenge[ch.level]} XP</span>
                )}
              </button>
              {isOpen && (
                <div className="px-3 pb-3">
                  <QuestionCard question={ch.question} solvedBefore={isDone} onSolved={() => onSolve(ch)} onAttempt={onAttempt && ((ev) => onAttempt(ch, ev))} onWrong={onWrong && (() => onWrong(ch))} compact />
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
