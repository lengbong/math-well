"use client";
import { useEffect } from "react";
import { GRADES, STRANDS, gradeIndex } from "@/content/curriculum";
import type { Concept, GradeId, StrandId } from "@/content/types";
import { NODE_STATE_LABEL, type NodeState } from "@/lib/recommend";
import { DEPTH_BG, STRAND_CLASS, nodeClass } from "./strandStyle";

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
  scrollReq: { id: string; n: number; center: boolean } | null;
}

/** 지도의 대체 보기: 학년(깊이)별 → 갈래별 목록. 좁은 화면과 화면 읽기 프로그램에 알맞다. */
export function MapList({ concepts, grades, strands, states, selected, rootIds, nextIds, matchIds, onSelect, scrollReq }: Props) {
  useEffect(() => {
    if (!scrollReq?.center) return;
    document.getElementById(`list-node-${scrollReq.id}`)?.scrollIntoView({ block: "start", behavior: "smooth" });
  }, [scrollReq]);
  return (
    <div className="flex flex-col gap-3">
      {GRADES.filter((g) => grades.includes(g.id)).map((g) => {
        const inGrade = concepts.filter((c) => c.grade === g.id);
        const mastered = inGrade.filter((c) => states.get(c.id) === "mastered").length;
        return (
          <section key={g.id} aria-labelledby={`grade-${g.id}`} className={`rounded-card border border-line p-3 sm:p-4 ${DEPTH_BG[gradeIndex(g.id)]}`}>
            <h2 id={`grade-${g.id}`} className="flex items-baseline gap-2 text-base font-bold text-ink">
              {g.label}
              <span className="text-xs font-normal text-ink-faint">
                {inGrade.length}개 중 {mastered}개 익힘
              </span>
            </h2>
            <div className="mt-2 flex flex-col gap-2.5">
              {STRANDS.filter((s) => strands.includes(s.id)).map((s) => {
                const list = inGrade.filter((c) => c.strand === s.id);
                if (!list.length) return null;
                return (
                  <div key={s.id}>
                    <p className={`mb-1 flex items-center gap-1.5 text-xs font-semibold ${STRAND_CLASS[s.id].text}`}>
                      <span className={`h-2 w-2 rounded-full ${STRAND_CLASS[s.id].dot}`} aria-hidden />
                      {s.label}
                    </p>
                    <ul className="flex flex-wrap gap-1.5">
                      {list.map((c) => {
                        const state = states.get(c.id) ?? "soon";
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
                              aria-label={`${c.title}, ${NODE_STATE_LABEL[state]}`}
                              className={`mw-node min-h-9 scroll-mt-24 rounded-lg px-2.5 py-1.5 text-left text-[0.8rem] leading-snug ${nodeClass(c.strand, state)} ${
                                dim ? "opacity-35" : ""
                              } ${c.id === selected ? `ring-2 ring-offset-1 ring-offset-paper ${STRAND_CLASS[c.strand].ring}` : ""}`}
                            >
                              {c.title}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}
              {!inGrade.length && <p className="text-sm text-ink-faint">이 조건에 맞는 개념이 없어요.</p>}
            </div>
          </section>
        );
      })}
    </div>
  );
}
