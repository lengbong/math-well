"use client";
import { ErrorScreen } from "@/components/common/ErrorScreen";
import "./globals.css";

/** 레이아웃(머리줄 등)에서 오류가 나면 문서가 통째로 바뀌는 자리 — html·body·스타일을 직접 갖춘다 */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-paper text-ink">
        <title>문제가 생겼어요 · 수학우물</title>
        <ErrorScreen retry={retry} />
      </body>
    </html>
  );
}
