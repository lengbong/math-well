"use client";
import { ErrorScreen } from "@/components/common/ErrorScreen";

/** 페이지가 그리다 오류를 내면: 머리줄·아래 탭은 그대로 두고 본문 자리에만 */
export default function Error({ retry }: { error: unknown; retry: () => void }) {
  return <ErrorScreen retry={retry} />;
}
