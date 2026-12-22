"use client";
/**
 * 공부한 기록이 저장되지 않는 브라우저(비공개 창, 저장할 자리가 가득 참)에서 그 사실을 알린다.
 * 말없이 넘어가면 학생은 창을 닫은 뒤에야 다 사라진 것을 안다. 공부는 막지 않는다.
 */
import Link from "@/components/common/Link";
import { useState } from "react";
import { tabStore, useStorageProblem, type StorageProblem } from "@/lib/progress/storage";

const SEEN_KEY = "mathwell:unsaved-seen";

const TITLE: Record<StorageProblem, string> = {
  blocked: "이 브라우저에는 공부한 기록이 저장되지 않아요. 창을 닫으면 사라져요.",
  full: "저장할 자리가 가득 차서 지금 하는 공부가 저장되지 않아요. 창을 닫으면 사라져요.",
};
const HELP: Record<StorageProblem, string> = {
  blocked: "비공개 창이라면 보통 창에서, 아니면 다른 브라우저에서 열면 저장돼요.",
  full: "내 기록에서 '기록 내보내기'를 누르면 지금까지 한 것을 파일로 남길 수 있어요.",
};

// 아래에 붙는 다른 것(탭바, 선생님 화상)의 위에 서고, 튜터 단추보다 앞에 온다(닫으면 다시 보인다)
const BAND =
  "sticky bottom-[calc(3.5rem+env(safe-area-inset-bottom)+var(--teacher-dock-h,0px))] z-[41] border-t border-gold bg-gold-soft sm:bottom-[var(--teacher-dock-h,0px)]";

/** 화면 아래의 띠. 닫으면 이 탭에서는 다시 나오지 않는다. */
export function StorageNotice() {
  const problem = useStorageProblem((s) => s.problem);
  const [closed, setClosed] = useState(false);
  // 처음 그릴 때(정적 HTML)는 늘 problem이 없어서 여기서 바로 읽어도 화면이 어긋나지 않는다
  const show = problem && !closed && !tabStore.get(SEEN_KEY) ? problem : null;
  const close = () => {
    tabStore.set(SEEN_KEY, "1");
    setClosed(true);
  };

  // role="status" 칸은 늘 있어야 글이 들어올 때 화면 읽기 프로그램이 읽는다
  return (
    <div
      role="status"
      data-storage-notice={show ?? undefined}
      className={show ? BAND : "sr-only"}
    >
      {show && (
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:gap-6 sm:px-6">
          <p className="text-sm leading-relaxed text-ink sm:flex-1">
            <b className="font-semibold">{TITLE[show]}</b> {HELP[show]}
          </p>
          <div className="flex shrink-0 gap-2">
            <button
              type="button"
              onClick={close}
              className="min-h-11 rounded-xl border border-line bg-surface px-4 text-sm font-semibold text-ink hover:bg-sunken focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
            >
              알겠어요
            </button>
            {show === "full" && (
              <Link
                href="/me"
                className="flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold text-brand-deep hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
              >
                내 기록 가기
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/** 등록 화면 안의 안내: 왜 열 때마다 이름을 묻는지 */
export function StorageProblemNote() {
  const problem = useStorageProblem((s) => s.problem);
  if (!problem) return null;
  return (
    <p role="status" className="mt-6 w-full max-w-md rounded-xl bg-gold-soft px-4 py-3 text-sm leading-relaxed text-ink">
      <b className="font-semibold">{TITLE[problem]}</b> 그래서 열 때마다 이름을 다시 물어봐요. {problem === "blocked" && HELP.blocked}
    </p>
  );
}
