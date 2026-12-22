/**
 * 오답 노트에 넣고 빼는 규칙(순수 함수). 저장소(recordAttempt)와 복습 화면이 모두 여기를 본다.
 *
 * - 틀리면 바로 넣는다. 풀지 않고 나가도 남아 있어야 한다.
 * - 그 실수로 막 들어온(fresh) 문제를 딱 한 번 틀리고 힌트 없이 맞히면 도로 뺀다. 잘못 누른 것까지 모으지 않으려는
 *   것이고, 정복한 것은 아니라서 cleared는 적지 않는다.
 * - 두 번 이상 틀림, 틀리고 힌트를 보고 맞힘, 힌트 2개 이상, 넘어감, 풀이 보기는 노트에 남는다.
 * - 전부터 노트에 있던 문제는 깨끗하게 연달아 두 번 맞혀야 빠진다.
 */
import type { AttemptEvent, QuestionStat } from "@/lib/progress/store";

type Solved = Extract<AttemptEvent, { t: "solved" }>;

/** 깨끗하게 맞힘. 노트의 연속 정답과 복습의 "잘 기억하고 있다"가 같은 기준을 쓴다 */
export const isClean = (ev: Solved) => ev.wrong === 0 && ev.hints < 2;

/** 한 번 틀렸지만 힌트 없이 바로 고침 */
const isSlip = (ev: Solved) => ev.wrong === 1 && ev.hints === 0;

/** 풀이 사건 하나를 겪은 뒤의 기록. day = 오늘(YYYY-MM-DD) */
export function applyAttempt(prev: QuestionStat | undefined, ev: AttemptEvent, day: string): QuestionStat {
  const q: QuestionStat = { ...prev };
  const put = (fresh = false) => {
    if (fresh) q.fresh = 1;
    else delete q.fresh;
    q.note = 1;
    delete q.run;
  };
  const takeOut = () => {
    delete q.note;
    delete q.fresh;
    delete q.run;
  };

  if (ev.t === "hint") {
    if (ev.n > (q.hints ?? 0)) q.hints = ev.n;
    if (ev.n >= 2) put();
  } else if (ev.t !== "solved") {
    if (!q.ok) q.miss = 1;
    // 지난번에 틀린 채 나가 노트에 남은 문제도 "전부터 있던 문제"다
    put(ev.t === "miss" && !q.note);
  } else {
    q.ok = day;
    if (ev.hints > (q.hints ?? 0)) q.hints = ev.hints;
    if (isSlip(ev) && (q.fresh || !q.note)) takeOut();
    else if (!isClean(ev)) put();
    else if (q.note) {
      delete q.fresh;
      const run = (q.run ?? 0) + 1;
      if (run >= 2) {
        takeOut();
        q.cleared = day;
      } else q.run = run;
    }
  }
  return q;
}

/** 저장된(또는 가져온) 기록의 fresh가 이상하면 버린다 — 전부터 있던 문제로 보아 노트에 남긴다 */
export function tidyStat(q: QuestionStat): QuestionStat {
  if (!("fresh" in q) || (q.fresh === 1 && q.note === 1)) return q;
  const rest = { ...q };
  delete rest.fresh;
  return rest;
}
