/**
 * 기기 간 맞추기가 쓰는 서버(Supabase). 여기 값은 브라우저에 그대로 실리는 공개 값이다 —
 * 누가 무엇을 읽고 쓸 수 있는지는 서버의 행 수준 보안(본인 줄만)이 지킨다. 비밀 키는 어디에도 두지 않는다.
 */
export const SYNC_URL = "https://abntaxzhhjezlkbkuxoz.supabase.co";
export const SYNC_KEY = "sb_publishable_FsIeX1vziFbVK6MeMsQ7iQ_naobxmnN";
/** 기록을 담는 표(계정 아래 아이 프로필마다 한 줄) */
export const SYNC_TABLE = "mathwell_records";
