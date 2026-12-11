"use client";
import { useEffect } from "react";
import { Pago } from "@/story";
import { GRADES, STRANDS, gradeIndex } from "@/content/curriculum";
import type { Concept, GradeId, StrandId } from "@/content/types";
import { NODE_STATE_LABEL, type NodeState } from "@/lib/recommend";
import { Gem } from "./Gem";
import { STRAND_CLASS, nodeClass } from "./strandStyle";
import { LAMP_GLOW, WELL_PALETTE, stratumColor } from "./wellPalette";

/** 고른 개념이 보이도록 스크롤해 달라는 요청. n은 같은 id를 다시 요청할 때 쓰는 번호, passive는 처음 열 때 지도 상자 안에서만 맞춘다는 뜻 */
export interface ScrollReq {
  id: string;
  n: number;
  center: boolean;
  passive?: boolean;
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
  useEffect(() => {
    if (!scrollReq?.center || scrollReq.passive) return;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById(`list-node-${scrollReq.id}`)?.scrollIntoView({ block: "start", behavior: smooth ? "smooth" : "auto" });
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
            className="rounded-card border border-line border-l-[6px] p-3 sm:p-4"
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
                              type="button"
                              onClick={() => onSelect(c.id)}
                              aria-pressed={c.id === selected}
                              aria-label={`${c.title}, ${NODE_STATE_LABEL[state]}${isPago ? ", 파고가 고른 오늘의 개념" : ""}`}
                              className={`mw-node flex min-h-11 scroll-mt-24 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-left text-[0.8rem] leading-snug ${nodeClass(c.strand, state)} ${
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
