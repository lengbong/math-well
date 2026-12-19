"use client";
import { useEffect, useLayoutEffect } from "react";
import { Pago } from "@/story";
import { GRADES, STRANDS, gradeIndex } from "@/content/curriculum";
import type { Concept, GradeId, StrandId } from "@/content/types";
import { NODE_STATE_LABEL, type NodeState } from "@/lib/recommend";
import { Gem } from "./Gem";
import { spotlight } from "./spotlight";
import { STRAND_CLASS, nodeClass } from "./strandStyle";
import { LAMP_GLOW, WELL_PALETTE, stratumColor } from "./wellPalette";

/** 고른 개념이 보이도록 스크롤해 달라는 요청. n은 같은 id를 다시 요청할 때 쓰는 번호 */
export interface ScrollReq {
  id: string;
  n: number;
  center: boolean;
  /** 자리 잡기(처음 열 때 · 보기를 바꿀 때): 누른 것이 아니니 부드럽게 흘리지 않고 바로 맞춘다 */
  passive?: boolean;
  /** "내 자리로": 옮긴 뒤 그 칩에 초점을 주고 잠깐 반짝인다 */
  spot?: boolean;
}

/**
 * 칩이 편히 보이려면 창을 어디까지 내려야 하는지. 이미 보이면 null(움직이지 않는다).
 * 학년 머리가 위에 오게 맞추고, 그러면 칩이 화면 밖일 만큼 학년이 길 때는 칩을 가운데에 둔다.
 * 위아래에서 가려지는 폭(머리띠 · 탭바와 "내 자리로" 단추)은 scroll-margin 값에서 읽는다.
 */
function settleTop(chip: HTMLElement): number | null {
  const head = chip.closest("section") ?? chip;
  const top = parseFloat(getComputedStyle(head).scrollMarginTop) || 0;
  const bottom = window.innerHeight - (parseFloat(getComputedStyle(chip).scrollMarginBottom) || 0);
  const c = chip.getBoundingClientRect();
  if (c.top >= top && c.bottom <= bottom) return null;
  let delta = head.getBoundingClientRect().top - top;
  if (c.bottom - delta > bottom) delta = (c.top + c.bottom) / 2 - (top + bottom) / 2;
  return Math.max(0, window.scrollY + delta);
}

function follow(req: ScrollReq) {
  const chip = document.getElementById(`list-node-${req.id}`);
  if (!chip) return;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (req.passive || req.spot) {
    const top = settleTop(chip);
    if (top !== null) {
      const glide = !req.passive && !still;
      // 멀면(여러 화면 밖) 가까이까지는 바로 가고 마지막 반 화면쯤만 부드럽게 간다 — 긴 목록이 통째로 흘러가지 않게
      const reach = window.innerHeight * 0.6;
      if (glide && Math.abs(top - window.scrollY) > reach) window.scrollTo({ top: top - Math.sign(top - window.scrollY) * reach, behavior: "instant" });
      window.scrollTo({ top, behavior: glide ? "smooth" : "instant" });
    }
    if (req.spot) spotlight(chip);
  } else if (req.center) {
    chip.scrollIntoView({ block: "start", behavior: still ? "auto" : "smooth" });
  }
}

interface Props {
  concepts: Concept[];
  grades: GradeId[];
  strands: StrandId[];
  states: Map<string, NodeState>;
  selected: string | null;
  rootIds: Set<string>;
  nextIds: Set<string>;
  matchIds: Set<string> | null;
  onSelect: (id: string) => void;
  /** 이 요청이 바뀌면(패널의 뿌리·다음 개념을 눌렀을 때 등) 해당 개념이 보이도록 스크롤한다 */
  scrollReq: ScrollReq | null;
  /** 파고가 서 있는 개념(오늘 파 볼 곳) */
  pagoId: string | null;
}

/** 지도의 대체 보기: 학년(깊이)별 → 갈래별 목록. 좁은 화면과 화면 읽기 프로그램에 알맞다. */
export function MapList({ concepts, grades, strands, states, selected, rootIds, nextIds, matchIds, onSelect, scrollReq, pagoId }: Props) {
  // 자리 잡기는 그리기 전에 한 번(맨 위가 잠깐 보였다가 튀지 않게)
  useLayoutEffect(() => {
    if (scrollReq?.passive) follow(scrollReq);
  }, [scrollReq]);
  // 그린 뒤에 한 번 더: 탭으로 들어오면 그 사이에 라우터가 창을 맨 위로 올려놓는다(이미 보이면 아무 일도 없다)
  useEffect(() => {
    if (scrollReq) follow(scrollReq);
  }, [scrollReq]);
  return (
    <div className="flex flex-col gap-3">
      {GRADES.filter((g) => grades.includes(g.id)).map((g) => {
        const inGrade = concepts.filter((c) => c.grade === g.id);
        const mastered = inGrade.filter((c) => states.get(c.id) === "mastered").length;
        return (
          <section
            key={g.id}
            aria-labelledby={`grade-${g.id}`}
            className="scroll-mt-16 rounded-card border border-line border-l-[6px] p-3 sm:p-4"
            style={{ background: stratumColor(gradeIndex(g.id)), borderLeftColor: WELL_PALETTE.stone }}
          >
            <h2 id={`grade-${g.id}`} className="flex items-baseline gap-2 text-base font-bold text-ink">
              {g.label}
              <span className="text-xs font-normal text-ink-soft">
                {inGrade.length}개 중 {mastered}개 익힘
              </span>
            </h2>
            <div className="mt-2 flex flex-col gap-2.5">
              {STRANDS.filter((s) => strands.includes(s.id)).map((s) => {
                const list = inGrade.filter((c) => c.strand === s.id);
                if (!list.length) return null;
                return (
                  <div key={s.id}>
                    <p className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-ink-soft">
                      <span className={`h-2 w-2 rounded-full ${STRAND_CLASS[s.id].dot}`} aria-hidden />
                      {s.label}
                    </p>
                    <ul className="flex flex-wrap gap-1.5">
                      {list.map((c) => {
                        const state = states.get(c.id) ?? "soon";
                        const isPago = c.id === pagoId;
                        const dim =
                          (matchIds && !matchIds.has(c.id)) ||
                          (selected && c.id !== selected && !rootIds.has(c.id) && !nextIds.has(c.id));
                        return (
                          <li key={c.id}>
                            <button
                              id={`list-node-${c.id}`}
                              data-pago={isPago || undefined}
                              type="button"
                              onClick={() => onSelect(c.id)}
                              aria-pressed={c.id === selected}
                              aria-label={`${c.title}, ${NODE_STATE_LABEL[state]}${isPago ? ", 파고가 고른 오늘의 개념" : ""}`}
                              className={`mw-node flex min-h-11 scroll-mt-24 scroll-mb-[calc(8rem+env(safe-area-inset-bottom))] items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-left text-[0.8rem] leading-snug sm:scroll-mb-20 ${nodeClass(c.strand, state)} ${
                                dim ? "opacity-35" : ""
                              } ${c.id === selected ? `ring-2 ring-offset-1 ring-offset-paper ${STRAND_CLASS[c.strand].ring}` : ""}`}
                              style={isPago && !dim && c.id !== selected ? { boxShadow: LAMP_GLOW } : undefined}
                            >
                              <Gem strand={c.strand} state={state} size={11} />
                              <span>{c.title}</span>
                              {isPago && <Pago size={24} mood="happy" pose="point" className="-my-1 shrink-0" />}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}
              {!inGrade.length && <p className="text-sm text-ink-soft">이 조건에 맞는 개념이 없어요.</p>}
            </div>
          </section>
        );
      })}
    </div>
  );
}
