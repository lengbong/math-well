"use client";
/**
 * 내 기록의 "한 장 정리 도감": 최근 모은 카드 몇 장(누르면 크게 본다) + 도감으로 가는 길.
 * 아직 모은 카드가 없으면 파고가 한마디 하고 도감(빈 자리에 개념 이름이 적혀 있다)으로 잇는다.
 */
import Link from "@/components/common/Link";
import { useMemo, useRef, useState } from "react";
import { CardDialog } from "@/components/cards/CardDialog";
import { CardPreview, DEX_HREF } from "@/components/map/CardPreview";
import { recentMastered } from "@/components/shell/home/RecentCards";
import { CONCEPTS } from "@/content/concepts";
import { cardLabel } from "@/lib/cards";
import type { ConceptProgress } from "@/lib/progress/store";
import { Pago } from "@/story";

/** 넓은 창에서 보이는 카드 수(좁은 창은 앞의 4장) */
const SHOW = 6;

export function DexShelf({ concepts, className = "" }: { concepts: Record<string, ConceptProgress>; className?: string }) {
  const recent = useMemo(() => recentMastered(concepts, SHOW), [concepts]);
  const total = useMemo(() => Object.values(concepts).filter((p) => p.mastered).length, [concepts]);
  const [openId, setOpenId] = useState<string | null>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const openerRef = useRef<string | null>(null);

  return (
    <section className={className} aria-labelledby="dex-h">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h2 id="dex-h" className="font-bold text-ink">
          한 장 정리 도감
        </h2>
        <p className="text-xs text-ink-faint">
          모은 카드 <b className="font-semibold text-ink tabular-nums">{total}</b>
          <span className="tabular-nums"> / {CONCEPTS.length}</span>
        </p>
      </div>

      {recent.length ? (
        <>
          <p className="mt-0.5 mb-3 text-xs text-ink-faint">최근에 모은 카드 · 누르면 크게 볼 수 있어요</p>
          <ul ref={listRef} className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {recent.map((c, i) => (
              <li key={c.id} className={`flex ${i >= 4 ? "hidden lg:flex" : ""}`}>
                <button
                  type="button"
                  data-dex-open={c.id}
                  aria-haspopup="dialog"
                  aria-label={`${cardLabel(c.id)} ${c.title} 카드 크게 보기`}
                  onClick={() => {
                    openerRef.current = c.id;
                    setOpenId(c.id);
                  }}
                  className="flex w-full rounded-xl text-left transition-transform duration-150 hover:-translate-y-0.5"
                >
                  <CardPreview concept={c} collected />
                </button>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <div className="mt-3 flex items-end gap-2">
          <span className="flex shrink-0" aria-hidden>
            <Pago size={52} mood="happy" pose="point" />
          </span>
          <p className="mb-2 max-w-sm rounded-2xl rounded-bl-md border border-line bg-paper px-3.5 py-2.5 text-sm leading-relaxed text-ink">
            개념 하나를 끝까지 익히면 첫 카드가 도감에 모여요.
          </p>
        </div>
      )}

      <Link
        href={DEX_HREF}
        className="mt-3 inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line bg-surface px-4 text-sm font-medium text-ink transition-colors hover:border-brand hover:text-brand-deep"
      >
        {recent.length ? "도감 전체 보기" : "도감 둘러보기"} <span aria-hidden>→</span>
      </Link>

      {openId && (
        <CardDialog
          ids={recent.map((c) => c.id)}
          id={openId}
          onPick={setOpenId}
          onClose={(lastId) => {
            setOpenId(null);
            // 마지막으로 본 카드로 초점을 돌려준다. 좁은 창에서 숨긴 카드(5·6번째)였으면 열었던 카드로
            const find = (id: string | null) => listRef.current?.querySelector<HTMLElement>(`[data-dex-open="${id}"]`);
            const last = find(lastId);
            (last?.offsetParent ? last : find(openerRef.current))?.focus();
          }}
        />
      )}
    </section>
  );
}
