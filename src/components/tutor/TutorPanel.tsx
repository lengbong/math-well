"use client";

export interface TutorContext {
  /** 지금 보고 있는 단계 제목 */
  stepTitle?: string;
  /** 방금 열어 본 "왜?" 질문들 */
  whyPath?: string[];
  /** 처음 열릴 때 입력창에 미리 넣을 질문 */
  seedQuestion?: string;
}

/** AI 튜터 패널(자리 표시). 레슨 화면이 이 props로 부른다. */
export function TutorPanel({ conceptId }: { conceptId: string; context?: TutorContext; onClose?: () => void }) {
  return <div className="p-4 text-sm text-ink-faint">튜터 준비 중 ({conceptId})</div>;
}
