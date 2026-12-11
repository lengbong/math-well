/**
 * 파고가 오늘 권하는 개념 하나(순수 함수). 홈의 말풍선과 지도의 파고 자리가 같은 개념을 가리킨다.
 * 1) 배우다 멈춘 개념(레슨이 열려 있을 때) → "이어서"
 * 2) 오늘의 추천 첫째(recommend) → "다음"
 * 3) 아직 아무것도 열어 보지 않았으면 시작 개념(startingConcept) → "처음"
 */
import type { Concept, GradeId } from "@/content/types";
import type { ConceptProgress } from "@/lib/progress/store";
import { continueTarget, recommend, startingConcept } from "@/lib/recommend";

export type PickKind = "continue" | "next" | "start";

export interface PagoPick {
  concept: Concept;
  kind: PickKind;
  /** 왜 이 개념인지. 화면에 그대로 보이는 한 문장(해요체) */
  reason: string;
}

const sentence = (s: string) => (/[.?!]$/.test(s) ? s : `${s}.`);

export function pagoPick(
  all: Concept[],
  concepts: Record<string, ConceptProgress>,
  ready: ReadonlySet<string>,
  grade?: GradeId,
): PagoPick | null {
  const byId = new Map(all.map((c) => [c.id, c]));
  if (!Object.keys(concepts).some((id) => byId.has(id))) {
    const start = startingConcept(all, ready, grade);
    return start ? { concept: start, kind: "start", reason: "여기서 첫 삽을 떠요." } : null;
  }

  const cont = continueTarget(all, concepts);
  if (cont && !cont.progress.mastered && ready.has(cont.concept.id)) {
    const n = cont.progress.stepsDone.length;
    return {
      concept: cont.concept,
      kind: "continue",
      reason: n ? `단계 ${n}개를 마쳤어요. 멈춘 곳부터 이어 가요.` : "지난번에 열어 본 개념이에요. 처음부터 천천히 가요.",
    };
  }

  const [rec] = recommend(all, concepts, ready, { limit: 1, grade });
  if (!rec) return null;
  // 이 개념의 뿌리 가운데 가장 최근에 익힌 것과 이어 준다
  let from: { title: string; at: string } | null = null;
  for (const p of rec.concept.prereqs) {
    const pp = concepts[p];
    const pc = byId.get(p);
    if (pp?.mastered && pc && (!from || pp.lastVisited > from.at)) from = { title: pc.title, at: pp.lastVisited };
  }
  return {
    concept: rec.concept,
    kind: "next",
    // ’ 뒤의 낱말 잇기표(U+2060): 닫는 따옴표와 조사 사이에서 줄이 바뀌지 않게
    reason: from ? `지난번에 익힌 ‘${from.title}’\u2060에서 바로 이어져요.` : sentence(rec.reason),
  };
}
