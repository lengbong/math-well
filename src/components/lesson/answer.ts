/**
 * 숫자 답 해석. "3/4", "1 1/2"(대분수), "0.75", "-2", "1,200", "75%"(단위 붙여 써도 됨)를 숫자로 읽는다.
 * 읽을 수 없으면 null.
 */
export function parseNumeric(raw: string, unit?: string): number | null {
  let s = raw.trim().replace(/[−–]/g, "-").replace(/,/g, "").replace(/\s+/g, " ");
  if (unit) {
    const u = unit.trim();
    if (u && s.endsWith(u)) s = s.slice(0, -u.length).trim();
  }
  if (!s) return null;
  // 대분수: "1 1/2", "-2 3/4"
  let m = s.match(/^(-?)(\d+) (\d+)\s*\/\s*(\d+)$/);
  if (m) {
    const den = Number(m[4]);
    if (den === 0) return null;
    const v = Number(m[2]) + Number(m[3]) / den;
    return m[1] ? -v : v;
  }
  // 분수: "3/4", "-3/4", "1.5/3"
  m = s.match(/^(-?\d*\.?\d+)\s*\/\s*(-?\d*\.?\d+)$/);
  if (m) {
    const den = Number(m[2]);
    if (den === 0) return null;
    return Number(m[1]) / den;
  }
  if (/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return Number(s);
  return null;
}

/** 허용 오차 안에서 같은지. 오차 0이어도 부동소수 오차(1/3 등)는 봐준다. */
export function closeEnough(value: number, answer: number, tolerance = 0) {
  return Math.abs(value - answer) <= Math.max(tolerance, 1e-9 * Math.max(1, Math.abs(answer)));
}
