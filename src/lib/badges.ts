/**
 * 배지. 저장하지 않고 기록(ProgressData)에서 매번 계산하는 순수 함수다.
 * 조건을 바꾸거나 배지를 더해도 이전 기록에 그대로 적용된다.
 */
import { GRADES, STRANDS } from "@/content/curriculum";
import type { Concept } from "@/content/types";
import type { ProgressData } from "@/lib/progress/store";
import { clearedCount, reviewDays } from "@/lib/review/schedule";

export type BadgeIcon = "step" | "well" | "flame" | "why" | "flag" | "flask" | "chat" | "compass" | "stairs";

export interface Badge {
  id: string;
  title: string;
  /** 얻는 조건(해요체) */
  rule: string;
  icon: BadgeIcon;
  earned: boolean;
  /** 진행 정도. 표시용 */
  now: number;
  goal: number;
}

const dayKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** 지금까지 가장 길게 이어진 연속 학습일 */
export function longestStreak(days: Record<string, number>): number {
  const keys = Object.keys(days)
    .filter((k) => days[k] > 0 && /^\d{4}-\d{2}-\d{2}$/.test(k))
    .sort();
  let best = 0;
  let run = 0;
  let prev: string | null = null;
  for (const k of keys) {
    if (prev) {
      const [y, m, d] = prev.split("-").map(Number);
      const next = dayKey(new Date(y, m - 1, d + 1));
      run = next === k ? run + 1 : 1;
    } else run = 1;
    best = Math.max(best, run);
    prev = k;
  }
  return best;
}

export function computeBadges(data: ProgressData, all: Concept[]): Badge[] {
  const entries = Object.entries(data.concepts);
  const byId = new Map(all.map((c) => [c.id, c]));
  const masteredIds = entries.filter(([, p]) => p.mastered).map(([id]) => id);
  const mastered = masteredIds.length;
  const steps = entries.reduce((n, [, p]) => n + p.stepsDone.length, 0);
  const whys = entries.reduce((n, [, p]) => n + p.whysOpened.length, 0);
  const challenges = entries.reduce((n, [, p]) => n + p.challengesDone.length, 0);
  const longest = longestStreak(data.days);
  // 복습·오답 노트 기록은 개념 기록(concepts[id].review / .qs) 안에 있다
  const reviewedDays = reviewDays(data.concepts).size;
  const notesCleared = clearedCount(data.concepts);

  const strandsMastered = new Set(masteredIds.map((id) => byId.get(id)?.strand).filter(Boolean)).size;

  // 한 학년의 모든 개념을 익혔는지(개념이 있는 학년만)
  const masteredSet = new Set(masteredIds);
  let bestGradeRatio = 0;
  let gradeDone = false;
  for (const g of GRADES) {
    const list = all.filter((c) => c.grade === g.id);
    if (!list.length) continue;
    const done = list.filter((c) => masteredSet.has(c.id)).length;
    bestGradeRatio = Math.max(bestGradeRatio, done / list.length);
    if (done === list.length) gradeDone = true;
  }

  const b = (id: string, title: string, rule: string, icon: BadgeIcon, now: number, goal: number): Badge => ({
    id,
    title,
    rule,
    icon,
    now: Math.min(now, goal),
    goal,
    earned: now >= goal,
  });

  return [
    b("first-step", "첫 걸음", "레슨에서 단계 하나를 끝내요.", "step", steps, 1),
    b("first-well", "첫 우물", "개념 하나를 끝까지 익혀요.", "well", mastered, 1),
    b("ten-wells", "열 개의 우물", "개념 10개를 익혀요.", "well", mastered, 10),
    b("fifty-wells", "깊은 샘", "개념 50개를 익혀요.", "well", mastered, 50),
    b("streak-3", "사흘 연속", "사흘 연달아 공부해요.", "flame", longest, 3),
    b("streak-7", "일주일 연속", "7일 연달아 공부해요.", "flame", longest, 7),
    b("streak-30", "한 달 연속", "30일 연달아 공부해요.", "flame", longest, 30),
    b("why-30", "깊이 파는 사람", "\"왜?\"를 30개 열어 봐요.", "why", whys, 30),
    b("challenge-20", "끈기 있는 탐험가", "도전 과제를 20개 풀어요.", "flag", challenges, 20),
    b("review-7", "다시 꺼내 보는 사람", "7일 동안 복습해요(날짜가 이어지지 않아도 돼요).", "step", reviewedDays, 7),
    b("notes-10", "오답 노트 정복", "오답 노트에서 문제 10개를 빼내요.", "flag", notesCleared, 10),
    b("lab-5", "실험가", "실험실에서 도구 5개를 만져 봐요.", "flask", data.widgetsTried.length, 5),
    b("tutor-10", "묻는 용기", "AI 튜터에게 10번 물어봐요.", "chat", data.tutorAsks, 10),
    b("all-strands", "다섯 갈래 탐험가", `${STRANDS.length}갈래에서 개념을 하나씩 익혀요.`, "compass", strandsMastered, STRANDS.length),
    {
      id: "grade-complete",
      title: "한 학년 완주",
      rule: "한 학년의 개념을 모두 익혀요.",
      icon: "stairs",
      earned: gradeDone,
      now: Math.round(bestGradeRatio * 100),
      goal: 100,
    },
  ];
}
