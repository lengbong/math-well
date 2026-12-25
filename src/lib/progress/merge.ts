/**
 * 두 탭의 기록 맞추기(순수 함수).
 *
 * 탭은 쓰기 직전에 저장된 기록을 먼저 읽으므로(cell.ts) 보통은 저장된 쪽(theirs)에 내 것(mine)이 이미 다 들어 있다.
 * 그렇지 않을 때만 — 두 탭이 거의 동시에 썼거나, 새로 고치지 않은 예전 화면이 옛 기록을 통째로 덮어썼을 때 —
 * 빠진 것을 내 것에서 채운다. 한 번 한 것은 없어지지 않는다(지우는 것은 초기화·가져오기뿐이고 그것은 store.ts가 가린다).
 */
import { isoToDay, todayKey } from "@/lib/review/dates";
import { XP, type ConceptProgress, type ProgressData, type QuestionStat, type ReviewSchedule } from "./store";

const missing = (from: readonly string[], into: readonly string[]) => from.filter((x) => !into.includes(x));

/** theirs에 mine의 빠진 것을 채운다. 채울 것이 없으면 theirs를 그대로 돌려준다(다시 쓸 필요가 없다는 뜻). */
export function mergeProgress(mine: ProgressData, theirs: ProgressData): ProgressData {
  let concepts = theirs.concepts;
  let xp = theirs.xp;
  const days = { ...theirs.days };

  for (const [id, m] of Object.entries(mine.concepts)) {
    const got = theirs.concepts[id] ? mergeConcept(m, theirs.concepts[id]) : { concept: m, gain: gainOf(m) };
    if (got.concept === theirs.concepts[id]) continue;
    concepts = { ...concepts, [id]: got.concept };
    if (got.gain) {
      const day = isoToDay(m.lastVisited) ?? todayKey();
      xp += got.gain;
      days[day] = (days[day] ?? 0) + got.gain;
    }
  }

  // 무엇으로 얻었는지 기록에 남지 않는 xp(도전의 난이도, 복습)가 있어 그날·전체 모두 적어도 내가 보던 만큼은 되게 한다
  xp = Math.max(xp, mine.xp);
  for (const [day, v] of Object.entries(mine.days)) days[day] = Math.max(days[day] ?? 0, v);

  const widgets = missing(mine.widgetsTried, theirs.widgetsTried);
  const tutorAsks = Math.max(mine.tutorAsks, theirs.tutorAsks);
  const tests = mergeTests(mine.tests, theirs.tests);
  const sameDays = Object.keys(days).every((d) => days[d] === theirs.days[d]);
  if (concepts === theirs.concepts && xp === theirs.xp && sameDays && !widgets.length && tutorAsks === theirs.tutorAsks && tests === theirs.tests) {
    return theirs;
  }
  return { version: 1, concepts, xp, days, widgetsTried: [...theirs.widgetsTried, ...widgets], tutorAsks, ...(tests ? { tests } : {}) };
}

/** 단원 평가: 더 많이 본 쪽의 마지막 점수, 둘 중 높은 최고 점수. 채울 것이 없으면 저장된 쪽을 그대로 돌려준다 */
function mergeTests(m: ProgressData["tests"], t: ProgressData["tests"]): ProgressData["tests"] {
  if (!m) return t;
  const pick: NonNullable<ProgressData["tests"]> = {};
  for (const [k, a] of Object.entries(m)) {
    const b = t?.[k];
    if (!b) pick[k] = a;
    else if (a.n > b.n || a.best > b.best) pick[k] = { ...(a.n > b.n ? a : b), best: Math.max(a.best, b.best) };
  }
  return Object.keys(pick).length ? { ...t, ...pick } : t;
}

/** 그 항목들로 얻었을 xp. 도전의 난이도는 기록에 없어 가장 낮은 것으로 센다 */
const gainOf = (c: Pick<ConceptProgress, "stepsDone" | "checksDone" | "whysOpened" | "challengesDone" | "mastered">) =>
  c.stepsDone.length * XP.step +
  c.checksDone.length * XP.check +
  c.whysOpened.length * XP.why +
  c.challengesDone.length * XP.challenge[1] +
  (c.mastered ? XP.master : 0);

function mergeConcept(m: ConceptProgress, t: ConceptProgress): { concept: ConceptProgress; gain: number } {
  const lost = {
    stepsDone: missing(m.stepsDone, t.stepsDone),
    checksDone: missing(m.checksDone, t.checksDone),
    challengesDone: missing(m.challengesDone, t.challengesDone),
    whysOpened: missing(m.whysOpened, t.whysOpened),
    mastered: m.mastered && !t.mastered,
  };
  const gain = gainOf(lost);
  const qs = mergeStats(m.qs, t.qs);
  const review = laterReview(m.review, t.review);
  const firstVisited = m.firstVisited < t.firstVisited ? m.firstVisited : t.firstVisited;
  const lastVisited = m.lastVisited > t.lastVisited ? m.lastVisited : t.lastVisited;
  if (!gain && qs === t.qs && review === t.review && firstVisited === t.firstVisited && lastVisited === t.lastVisited) {
    return { concept: t, gain };
  }
  const concept: ConceptProgress = {
    stepsDone: [...t.stepsDone, ...lost.stepsDone],
    checksDone: [...t.checksDone, ...lost.checksDone],
    challengesDone: [...t.challengesDone, ...lost.challengesDone],
    whysOpened: [...t.whysOpened, ...lost.whysOpened],
    mastered: m.mastered || t.mastered,
    firstVisited,
    lastVisited,
  };
  if (qs) concept.qs = qs;
  if (review) concept.review = review;
  return { concept, gain };
}

/** 같은 문제면 나중에 맞힌 쪽. 알 수 없으면 저장된 쪽을 따른다 */
function mergeStats(m: ConceptProgress["qs"], t: ConceptProgress["qs"]): ConceptProgress["qs"] {
  if (!m) return t;
  const pick: Record<string, QuestionStat> = {};
  for (const [k, q] of Object.entries(m)) {
    const theirs = t?.[k];
    if (!theirs || (q.ok ?? "") > (theirs.ok ?? "")) pick[k] = q;
    // 두 탭이 거의 동시에 틀렸다: 한쪽이라도 전부터 노트에 있던 문제로 보았으면 그것이 맞다(도로 빼지 않게)
    else if (theirs.fresh && q.note && !q.fresh && q.ok === theirs.ok && q.cleared === theirs.cleared) {
      pick[k] = { ...theirs };
      delete pick[k].fresh;
    }
  }
  return Object.keys(pick).length ? { ...t, ...pick } : t;
}

/** 나중에 복습한 쪽 */
function laterReview(m: ReviewSchedule | undefined, t: ReviewSchedule | undefined): ReviewSchedule | undefined {
  if (!m || !t) return t ?? m;
  return (m.last ?? "") > (t.last ?? "") ? m : t;
}
