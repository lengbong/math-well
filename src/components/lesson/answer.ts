/**
 * 숫자 답 해석. "3/4", "1 1/2"(대분수), "0.75", "-2", "1,200", "75%"(단위 붙여 써도 됨), "+5", "(-3)"를 숫자로 읽는다.
 * 읽을 수 없으면 null.
 */
export function parseNumeric(raw: string, unit?: string): number | null {
  // 전각 숫자·기호(３/４, －２, ７５％)는 NFKC로 반각으로 바꿔 읽는다
  let s = raw.normalize("NFKC").trim().replace(/[−–]/g, "-").replace(/,/g, "").replace(/\s+/g, " ");
  if (unit) {
    const u = unit.normalize("NFKC").trim();
    if (u && s.endsWith(u)) s = s.slice(0, -u.length).trim();
  }
  // 바깥 괄호 "(-3)"와 양의 부호 "+5"도 받는다
  const paren = s.match(/^\((.+)\)$/);
  if (paren) s = paren[1].trim();
  if (s.startsWith("+")) s = s.slice(1).trim();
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

/** 숫자 답을 채점한 결과. format·near는 틀린 것으로 세지 않는다(오답 노트에 넣지 않는다). */
export type NumericVerdict =
  | { kind: "right" }
  | { kind: "wrong" }
  /** 쓰는 법이 달라 읽지 못했어요 */
  | { kind: "format"; msg: string }
  /** 생각은 맞고 어림한(반올림한) 값이에요 */
  | { kind: "near"; msg: string };

export const FORMAT_MSG = "수로 읽을 수 없어요. 3/4처럼 분수로 쓰거나 0.75처럼 소수로 써 주세요.";
export const COMMA_MSG = "소수점은 쉼표(,)가 아니라 점(.)으로 써요. 예: 0.75";

/** 소수 여섯째 자리 안에서 끝나는 수인지(1/3, 18/67 같은 수는 아니다) */
export const isTerminating = (x: number) => Math.abs(Math.round(x * 1e6) / 1e6 - x) < 1e-9;

/**
 * 쉼표를 소수점으로 쓴 것 같은지: "0,75", "2,5". 천 단위 쉼표("1,200", "12,345.6")는 아니다.
 * 쉼표 뒤에 숫자가 정확히 셋이 아니거나, 쉼표 앞이 0이면 소수점으로 본다.
 */
export function looksLikeDecimalComma(raw: string): boolean {
  const s = raw.normalize("NFKC").trim().replace(/^[-+(]\s*/, "");
  if (!/^\d[\d,]*,\d/.test(s)) return false;
  const groups = s.split(",");
  if (/^0+$/.test(groups[0])) return true;
  return groups.slice(1).some((g) => (g.match(/^\d*/)?.[0].length ?? 0) !== 3);
}

/** "0.27" → 2, "27" → 0, "3/4" → null(분수는 어림한 값으로 보지 않는다) */
function decimalPlaces(text: string): number | null {
  const s = text.normalize("NFKC").trim().replace(/,/g, "");
  const m = s.match(/^[-+]?\(?[-+]?(\d*)(?:\.(\d+))?\)?$/);
  return m ? (m[2]?.length ?? 0) : null;
}

/**
 * QuestionCard의 숫자 답 채점.
 * - 단위가 없는 문제에 "27%"처럼 쓰면 0.27로도 읽는다(답이 27인 "몇 퍼센트" 문제도 맞는다).
 * - 정답이 분수(끝없는 소수)인데 소수로 어림해 쓰면 틀렸다고 하지 않고 정확한 값을 부탁한다:
 *   쓴 자리까지 반올림하면 정답과 같고(소수 첫째 자리 이상), 차이가 정답의 20% 안일 때.
 */
export function checkNumeric(raw: string, q: { answer: number; tolerance?: number; unit?: string }): NumericVerdict {
  if (looksLikeDecimalComma(raw)) return { kind: "format", msg: COMMA_MSG };
  let text = raw;
  let value = parseNumeric(raw, q.unit);
  let percent = false;
  if (value === null && !q.unit) {
    const m = raw.normalize("NFKC").trim().match(/^(.*?)\s*[%％]$/);
    const v = m ? parseNumeric(m[1]) : null;
    if (m && v !== null) {
      text = m[1];
      value = v;
      percent = true;
    }
  }
  if (value === null) return { kind: "format", msg: FORMAT_MSG };
  const candidates = percent ? [value / 100, value] : [value];
  if (candidates.some((v) => closeEnough(v, q.answer, q.tolerance))) return { kind: "right" };

  const places = decimalPlaces(text);
  if (places !== null) {
    const d = places + (percent ? 2 : 0);
    const v = percent ? value / 100 : value;
    const diff = Math.abs(v - q.answer);
    if (d >= 1 && v !== 0 && diff <= 0.5 * 10 ** -d + 1e-12 && diff <= 0.2 * Math.abs(q.answer)) {
      return {
        kind: "near",
        msg: isTerminating(q.answer)
          ? "거의 맞아요! 반올림한 값 같아요. 끝자리까지 정확하게 써 볼까요?"
          : "거의 맞아요! 어림한 값이에요. 끝없이 이어지는 소수라서, 정확한 값은 분수로 써 봐요.",
      };
    }
  }
  return { kind: "wrong" };
}
