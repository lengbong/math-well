/**
 * 홈의 "이어서 하기"·"오늘의 추천"과 지도의 노드 상태를 기록에서 계산한다.
 * 모두 순수 함수다(React·저장소에 의존하지 않음). 개념이 수백 개여도 O(N) 안팎으로 끝난다.
 */
import { GRADES, gradeIndex } from "@/content/curriculum";
import type { Concept, GradeId } from "@/content/types";
import type { ConceptProgress } from "@/lib/progress/store";

/** 지도·카드에 보이는 개념 상태 */
export type NodeState = "mastered" | "learning" | "ready" | "soon";

export function nodeStateOf(
  id: string,
  concepts: Record<string, ConceptProgress>,
  ready: ReadonlySet<string>,
): NodeState {
  const p = concepts[id];
  if (p?.mastered) return "mastered";
  if (!ready.has(id)) return "soon";
  if (p) return "learning";
  return "ready";
}

export const NODE_STATE_LABEL: Record<NodeState, string> = {
  mastered: "익혔어요",
  learning: "배우는 중",
  ready: "배울 수 있어요",
  soon: "레슨 준비 중",
};

/** 가장 최근에 들른(아직 남아 있는) 개념. 익힌 것보다 배우는 중인 것을 먼저 고른다. */
export function continueTarget(
  all: Concept[],
  concepts: Record<string, ConceptProgress>,
): { concept: Concept; progress: ConceptProgress } | null {
  const byId = new Map(all.map((c) => [c.id, c]));
  let best: { concept: Concept; progress: ConceptProgress } | null = null;
  let bestKey = "";
  for (const [id, progress] of Object.entries(concepts)) {
    const concept = byId.get(id);
    if (!concept) continue;
    // 배우는 중이면 앞에 "1"을 붙여 우선한다
    const key = (progress.mastered ? "0" : "1") + progress.lastVisited;
    if (key > bestKey) {
      bestKey = key;
      best = { concept, progress };
    }
  }
  return best;
}

export interface Recommendation {
  concept: Concept;
  /** 왜 추천했는지(화면에 그대로 보인다) */
  reason: string;
}

/** 추천에 쓰는 공통 판단: 익힌 것으로 보는지, 얕은 것 먼저 세우기 */
function frame(all: Concept[], concepts: Record<string, ConceptProgress>, grade?: GradeId) {
  const known = new Set(all.map((c) => c.id));
  const unlocks = new Map<string, number>();
  for (const c of all) for (const p of c.prereqs) unlocks.set(p, (unlocks.get(p) ?? 0) + 1);
  const gradeOfId = new Map(all.map((c) => [c.id, c.grade]));
  const floor = grade ? gradeIndex(grade) : 0;
  const below = (id: string) => gradeIndex(gradeOfId.get(id) ?? "e6") < floor;
  /** 익혔거나, 아이 학년보다 아래라 아는 것으로 보는(손대지 않은) 개념 */
  const mastered = (id: string) => !!concepts[id]?.mastered || (below(id) && !concepts[id]);
  const missing = (c: Concept) => c.prereqs.filter((p) => known.has(p) && !mastered(p)).length;
  /** 얕은 학년 → 이 개념이 열어 주는 다음 개념이 많은 순 */
  const byDepth = (a: Concept, b: Concept) =>
    gradeIndex(a.grade) - gradeIndex(b.grade) || (unlocks.get(b.id) ?? 0) - (unlocks.get(a.id) ?? 0);
  return { mastered, missing, byDepth };
}

/** 가장 최근에 들른 "익힌" 개념 — 방금 익힌 개념으로 본다 */
export function latestMastered(concepts: Record<string, ConceptProgress>): string | null {
  let best: string | null = null;
  let at = "";
  for (const [id, p] of Object.entries(concepts)) {
    if (p.mastered && p.lastVisited > at) {
      at = p.lastVisited;
      best = id;
    }
  }
  return best;
}

/**
 * 개념 from을 익힌 다음에 이어 갈 개념들: from을 뿌리로 둔, 레슨이 준비된, 아직 안 익힌 개념.
 * 나머지 뿌리도 다 익힌 것을 먼저, 그다음 얕은 순. 레슨의 익힘 알림·익힘 구역과 홈의 추천이 같은 것을 고르게 한다.
 */
export function followUps(
  all: Concept[],
  concepts: Record<string, ConceptProgress>,
  ready: ReadonlySet<string>,
  from: string,
  opts: { grade?: GradeId } = {},
): Concept[] {
  const f = frame(all, concepts, opts.grade);
  const done = (id: string) => id === from || f.mastered(id);
  const left = (c: Concept) => c.prereqs.filter((p) => !done(p)).length;
  return all
    .filter((c) => c.prereqs.includes(from) && ready.has(c.id) && !concepts[c.id]?.mastered)
    .sort((a, b) => Math.min(1, left(a)) - Math.min(1, left(b)) || f.byDepth(a, b) || left(a) - left(b));
}

/**
 * 오늘의 추천.
 * 1순위: 레슨이 준비됐고, 아직 안 익혔고, 선수 개념을 모두 익힌 개념(뿌리가 없는 개념 포함).
 *        배우다 멈춘 것 → 방금 익힌 개념에서 이어지는 것 → 얕은 학년 → 이 개념이 열어 주는 다음 개념이 많은 순.
 *        (방금 "약수와 배수"를 익혔는데 상관없는 "평면도형의 넓이"를 권하지 않게, 이어지는 것을 앞에 둔다.)
 * 2순위(1순위가 모자랄 때): 준비됐지만 선수 개념이 조금 남은 개념(남은 수가 적은 순).
 * 지금 "이어서 하기"에 나온 개념은 뺀다.
 */
export function recommend(
  all: Concept[],
  concepts: Record<string, ConceptProgress>,
  ready: ReadonlySet<string>,
  opts: { limit?: number; exclude?: string[]; /** 아이 학년: 그보다 아래 학년 개념은 아는 것으로 보고 추천하지 않는다(손댄 것은 예외) */ grade?: GradeId } = {},
): Recommendation[] {
  const limit = opts.limit ?? 3;
  const exclude = new Set(opts.exclude ?? []);
  const { mastered, missing, byDepth } = frame(all, concepts, opts.grade);
  const latest = latestMastered(concepts);
  const latestTitle = latest ? all.find((c) => c.id === latest)?.title : undefined;
  const follows = (c: Concept) => !!latest && c.prereqs.includes(latest);

  const open: { c: Concept; missing: number }[] = [];
  for (const c of all) {
    if (!ready.has(c.id) || mastered(c.id) || exclude.has(c.id)) continue;
    open.push({ c, missing: missing(c) });
  }

  const first = open
    .filter((x) => x.missing === 0)
    .sort((a, b) => {
      // 이미 손댄 개념을 조금 먼저
      const ta = concepts[a.c.id] ? 0 : 1;
      const tb = concepts[b.c.id] ? 0 : 1;
      return ta - tb || Number(follows(b.c)) - Number(follows(a.c)) || byDepth(a.c, b.c);
    })
    .map(({ c }): Recommendation => ({
      concept: c,
      reason: concepts[c.id]
        ? "배우다 멈춘 개념이에요"
        : follows(c) && latestTitle
          ? `익힌 ‘${latestTitle}’에서 이어져요`
          : c.prereqs.length
            ? "뿌리 개념을 모두 익혔어요"
            : "바로 시작할 수 있어요",
    }));
  if (first.length >= limit) return first.slice(0, limit);

  const second = open
    .filter((x) => x.missing > 0)
    .sort((a, b) => a.missing - b.missing || byDepth(a.c, b.c))
    .map(({ c, missing }): Recommendation => ({ concept: c, reason: `뿌리 개념 ${missing}개를 먼저 보면 좋아요` }));
  return [...first, ...second].slice(0, limit);
}

/** 처음 온 아이가 시작할 개념: 초6에서 레슨이 준비된, 뿌리가 가장 얕은 개념 */
export function startingConcept(all: Concept[], ready: ReadonlySet<string>, grade: GradeId = "e6"): Concept | null {
  // 그 학년 레슨이 아직 없으면, 레슨이 있는 가장 가까운 아래 학년에서 시작한다
  for (let i = gradeIndex(grade); i >= 0; i--) {
    const g = GRADES[i].id;
    const first = all.find((c) => c.grade === g && ready.has(c.id));
    if (first) return first;
  }
  return all.find((c) => ready.has(c.id)) ?? null;
}
