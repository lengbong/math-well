/**
 * AI 튜터의 서버·클라이언트 공용 계약. 튜터 주소(NEXT_PUBLIC_TUTOR_URL)가 받는 본문, 오류 코드, 상한값.
 * 서버(route.ts)와 패널(TutorPanel)이 같은 숫자를 쓰도록 여기 한곳에 둔다.
 */

export type TutorRole = "user" | "assistant";

export interface TutorMessage {
  role: TutorRole;
  content: string;
}

export interface TutorRequestContext {
  /** 지금 보고 있는 단계 제목 */
  stepTitle?: string;
  /** 방금 열어 본 "왜?" 질문들(바깥 → 안쪽 순서) */
  whyPath?: string[];
  /** "선생님과 함께" 수업 중 — 답을 3D 선생님이 소리 내어 읽는다(짧게, 말하기 좋게) */
  mode?: "class";
  /** 수업 중 아이가 막힌 문제의 글(md) */
  problem?: string;
}

export interface TutorRequest {
  conceptId: string;
  messages: TutorMessage[];
  context?: TutorRequestContext;
}

/** 오류 응답 본문 `{ code }`의 값들 */
export type TutorErrorCode =
  | "no_key" // 서버에 ANTHROPIC_API_KEY가 없음
  | "bad_content_type" // JSON이 아님
  | "too_large" // 본문이 너무 큼
  | "bad_json" // JSON을 읽을 수 없음
  | "bad_request" // 모양이 틀림(필드 누락, 형식 오류, 상한 초과)
  | "unknown_concept" // 그래프에 없는 conceptId
  | "forbidden_origin" // 다른 사이트에서 온 요청
  | "rate_limited" // Claude 쪽 속도 제한
  | "auth_failed" // 키가 잘못됨
  | "upstream" // Claude 쪽 오류·연결 실패
  | "refused" // 스트림 도중: 안전 분류기가 답을 거절함
  | "interrupted"; // 스트림 도중: 알 수 없는 이유로 끊김

export const TUTOR_LIMITS = {
  /** 요청 본문 최대 바이트 */
  bodyBytes: 48_000,
  /** 한 요청에 담을 수 있는 메시지 수 */
  messages: 40,
  /** 아이가 쓰는 한 메시지 최대 글자 수 */
  userChars: 1_200,
  /** 튜터 답 한 개 최대 글자 수(되돌려 보낼 때) */
  assistantChars: 6_000,
  /** Claude에게 실제로 보내는 최근 메시지 수 */
  sendRecent: 12,
  /** 맥락 문자열 최대 글자 수 */
  contextChars: 160,
  /** 막힌 문제 글 최대 글자 수 */
  problemChars: 400,
  /** whyPath 최대 개수 */
  whyPath: 8,
  /** conceptId 최대 길이 */
  conceptId: 80,
} as const;

/**
 * 스트림 끝에 붙는 제어 신호. 본문은 순수 텍스트이고, 도중에 문제가 생기면
 * 마지막에 `\u001e{"code":"..."}` 한 덩어리가 붙는다(\u001e = 레코드 구분 문자).
 */
export const STREAM_SIGNAL = "\u001e";
