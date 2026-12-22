"use client";
import Link from "@/components/common/Link";
import { useMemo } from "react";
import { CardPreview, DEX_HREF } from "@/components/map/CardPreview";
import { getConcept } from "@/content/graph";
import type { Concept } from "@/content/types";
import type { ConceptProgress } from "@/lib/progress/store";

const SHOW = 4;

/** 최근에 익힌 개념(마지막으로 들른 날 순). 익힌 날은 따로 적지 않으므로 그날을 대신 쓴다 */
export function recentMastered(concepts: Record<string, ConceptProgress>, limit = SHOW): Concept[] {
  return Object.entries(concepts)
    .filter(([, p]) => p.mastered)
    .sort((a, b) => b[1].lastVisited.localeCompare(a[1].lastVisited))
    .map(([id]) => getConcept(id))
    .filter((c): c is Concept => !!c)
    .slice(0, limit);
}

/** 홈의 "최근 모은 카드". 익힌 개념이 없으면 아무것도 그리지 않는다. */
export function RecentCards({ concepts }: { concepts: Record<string, ConceptProgress> }) {
  const recent = useMemo(() => recentMastered(concepts), [concepts]);
  if (!recent.length) return null;
  return (
    <section aria-labelledby="recent-cards-h">
      <div className="flex items-center justify-between gap-3">
        <h2 id="recent-cards-h" className="text-base font-bold text-ink">
          최근 모은 카드
        </h2>
        <Link href={DEX_HREF} className="-my-2 -mr-1 inline-flex min-h-11 items-center rounded-lg px-1 text-sm font-medium text-brand-deep hover:underline">
          도감 보기
        </Link>
      </div>
      {/* relative: 카드 속 화면 낭독용 글(absolute)이 이 상자 밖으로 새어 나가 좁은 화면을 옆으로 밀지 않게 */}
      <ul className="mw-scroll relative -mx-4 mt-2.5 flex gap-3 overflow-x-auto px-4 pt-0.5 pb-3 sm:mx-0 sm:px-0.5">
        {recent.map((c) => (
          <li key={c.id} className="flex w-[10.5rem] shrink-0">
            <Link href={`/concept/${c.id}`} className="flex w-full rounded-xl" aria-label={`${c.title} 카드. 다시 보러 가기`}>
              <CardPreview concept={c} collected />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
