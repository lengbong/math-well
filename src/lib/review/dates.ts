/**
 * 복습에 쓰는 날짜 도우미. 날짜는 모두 그 기기의 현지 날짜 "YYYY-MM-DD" 문자열로 다룬다
 * (문자열 비교가 곧 날짜 비교가 된다). 아무것도 import하지 않는 순수 함수들이다.
 */

export const dayKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export const todayKey = () => dayKey(new Date());

const parse = (key: string) => {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
};

/** key에서 n일 뒤(음수면 앞) */
export function addDays(key: string, n: number): string {
  const d = parse(key);
  d.setDate(d.getDate() + n);
  return dayKey(d);
}

/** a에서 b까지 며칠(b가 뒤면 양수) */
export function daysBetween(a: string, b: string): number {
  return Math.round((parse(b).getTime() - parse(a).getTime()) / 86_400_000);
}

/** ISO 시각(예: lastVisited)을 현지 날짜 키로. 읽을 수 없으면 null */
export function isoToDay(iso: string | undefined): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? null : dayKey(d);
}

/** "12월 3일 (수)" */
export function dayLabel(key: string): string {
  const d = parse(key);
  return `${d.getMonth() + 1}월 ${d.getDate()}일 (${"일월화수목금토"[d.getDay()]})`;
}

/** 오늘 기준 말로: 오늘, 내일, 모레, 3일 뒤 … */
export function relativeDay(key: string, today = todayKey()): string {
  const n = daysBetween(today, key);
  if (n <= 0) return "오늘";
  if (n === 1) return "내일";
  if (n === 2) return "모레";
  return `${n}일 뒤`;
}
