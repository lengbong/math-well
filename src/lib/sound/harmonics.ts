/**
 * 수학우물의 소리 규칙: "수학이 곧 소리".
 * 모든 음은 밑음(F0 = 110Hz)의 정수배, 곧 배음렬(1배, 2배, 3배, …)에서만 고른다.
 * 그래서 두 음의 진동수 비가 언제나 정수비(3:2, 5:4 …)가 되고, 그 비가 간단할수록 잘 어울려 들린다.
 * 여기에는 소리를 내지 않는 순수 계산만 둔다(테스트하기 쉽게).
 */

/** 밑음(Hz). 1배음. */
export const F0 = 110;

/** n배음의 진동수(Hz) */
export const hz = (n: number) => F0 * n;

/** 조작 소리가 쓰는 배음 범위: 4배음(440Hz)부터 16배음(1760Hz)까지. 위로 갈수록 음 사이가 좁아진다. */
export const LOW = 4;
export const HIGH = 16;

/**
 * 연속 정답 수 → 쌓이는 배음들. 4배음에서 시작해 한 번 맞힐 때마다 한 칸 더 올라간다.
 * 1번: 4:5(장3도) · 2번: 4:5:6(장3화음) · 3번: 4:5:6:7 · … 최대 4~12배음.
 */
export function streakStack(streak: number): number[] {
  const n = Math.max(1, Math.min(Math.floor(streak) || 1, 8));
  return Array.from({ length: n + 1 }, (_, i) => LOW + i);
}

/** 0~1 사이 위치 → 배음 번호(LOW~HIGH). 범위를 벗어나면 끝에 붙인다. */
export function harmonicAt(t: number): number {
  if (!Number.isFinite(t)) return LOW;
  return Math.round(LOW + Math.max(0, Math.min(1, t)) * (HIGH - LOW));
}

/** 끝이 없는 값(±버튼 등) → 배음 번호. 칸 수를 세어 LOW~HIGH를 돌고 돈다. */
export function harmonicOfCount(count: number): number {
  const span = HIGH - LOW + 1;
  const k = Math.round(count);
  return LOW + (((k % span) + span) % span);
}

/** "왜?"의 깊이 → 배음. 깊이 팔수록 낮아진다: 6 → 4 → 3 → 2배음. */
export function depthHarmonic(depth: number): number {
  return [6, 4, 3, 2][Math.max(1, Math.min(Math.floor(depth) || 1, 4)) - 1];
}

/** 힌트 n번째 → 7, 11, 13배음. 2·3·5로는 만들 수 없는 소수 배음이라 "아직 안 풀린" 느낌이 난다. */
export function hintHarmonic(n: number): number {
  return [7, 11, 13][Math.max(1, Math.min(Math.floor(n) || 1, 3)) - 1];
}

/** 배지 소리: 소수 배음만 차례로 */
export const PRIMES = [2, 3, 5, 7, 11, 13];

/** 레벨 업: 8:9:10:12:15:16 — 정수비로 만든 음계(순정률)의 한 옥타브 */
export const JUST_SCALE = [8, 9, 10, 12, 15, 16];
