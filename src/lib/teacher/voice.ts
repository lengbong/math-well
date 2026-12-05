/**
 * 선생님 목소리 고르기(순수 함수) — 브라우저 음성(speechSynthesis) 가운데 한국어 음성.
 *
 * 기기마다 한국어 음성이 다르다. 자연스러운 순서로 고른다:
 *   1) 신경망 음성(엣지의 "… Online (Natural)", 크롬 OS·안드로이드의 고급 음성)
 *   2) 구글 음성(크롬의 "Google 한국의")
 *   3) 애플의 유나(Yuna) · 시리
 *   4) 그 밖의 한국어 음성(윈도의 Heami 등)
 * 선생님은 여자 모습이라 여자 음성을 조금 앞에 둔다(이름으로 짐작 — 브라우저 음성에는 성별 정보가 없다).
 */

export interface VoiceLike {
  name: string;
  lang: string;
  localService?: boolean;
  default?: boolean;
}

/** 이름에 들어 있으면 남자 음성으로 보는 말 */
const MALE_HINTS = ["injoon", "hyunsu", "bongjin", "gookmin", "minsu", "male", "남성"];
/** 이름에 들어 있으면 여자 음성으로 보는 말 */
const FEMALE_HINTS = ["sunhi", "yuna", "heami", "jimin", "seoyeon", "yujin", "sora", "female", "여성", "google"];

const isKorean = (v: VoiceLike) => /^ko([-_]|$)/i.test(v.lang);

/** 높을수록 먼저 고른다 */
export function voiceScore(v: VoiceLike): number {
  const n = v.name.toLowerCase();
  let score = 0;
  if (n.includes("natural") || n.includes("neural") || n.includes("online")) score += 40;
  if (n.includes("google")) score += 30;
  if (n.includes("yuna") || n.includes("유나") || n.includes("siri")) score += 25;
  if (n.includes("premium") || n.includes("enhanced") || n.includes("고급")) score += 10;
  if (MALE_HINTS.some((h) => n.includes(h))) score -= 8;
  else if (FEMALE_HINTS.some((h) => n.includes(h))) score += 4;
  if (v.default) score += 1;
  return score;
}

/** 한국어 음성 가운데 가장 자연스러운 것. 없으면 null(자막만 보여 준다) */
export function chooseKoreanVoice<V extends VoiceLike>(voices: readonly V[]): V | null {
  let best: V | null = null;
  let bestScore = -Infinity;
  for (const v of voices) {
    if (!isKorean(v)) continue;
    const s = voiceScore(v);
    if (s > bestScore) {
      best = v;
      bestScore = s;
    }
  }
  return best;
}
