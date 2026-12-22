"use client";
/** 화면 전체가 오류일 때(error.tsx · global-error.tsx가 함께 쓴다) */
import { Pago } from "@/story/Pago";

// 문서를 새로 여는 보통 링크를 쓴다 — 앱의 상태가 꼬였을 수 있어 처음부터 다시 여는 편이 안전하다
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function ErrorScreen({ retry }: { retry: () => void }) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-4 px-6 py-16 text-center">
      <Pago size={96} mood="worried" />
      <h1 className="text-xl font-bold text-ink">화면을 보여 주다가 문제가 생겼어요</h1>
      <p className="text-sm leading-relaxed text-ink-soft">공부한 기록은 그대로 있어요. 다시 시도해도 안 되면 홈이나 지도에서 이어 해요.</p>
      <button
        type="button"
        onClick={() => retry()}
        className="min-h-11 rounded-xl bg-brand px-6 text-sm font-semibold text-surface hover:bg-brand-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        다시 시도
      </button>
      <div className="flex gap-2">
        {[
          ["홈으로", "/"],
          ["개념 지도로", "/map/"],
        ].map(([label, href]) => (
          <a
            key={href}
            href={`${BASE}${href}`}
            className="flex min-h-11 items-center rounded-xl border border-line bg-surface px-5 text-sm font-semibold text-ink hover:bg-sunken"
          >
            {label}
          </a>
        ))}
      </div>
    </main>
  );
}
