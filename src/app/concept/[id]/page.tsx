import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { CONCEPTS } from "@/content/concepts";
import { gradeOf } from "@/content/curriculum";
import { getConcept } from "@/content/graph";
import { READY_IDS } from "@/content/lessons/registry.gen";
import { ConceptBody } from "@/components/lesson/ConceptBody";
import { pageMetadata, SITE_NAME } from "@/lib/site";

/** 정적 사이트: 모든 개념의 페이지를 빌드 때 만든다(목록에 없는 id는 404). */
export const dynamicParams = false;
export function generateStaticParams() {
  return CONCEPTS.map((c) => ({ id: c.id }));
}

export async function generateMetadata({ params }: PageProps<"/concept/[id]">): Promise<Metadata> {
  const { id } = await params;
  const c = getConcept(decodeURIComponent(id));
  if (!c) return { title: "찾을 수 없는 개념" };
  return pageMetadata({
    title: c.title,
    // 링크를 받은 사람이 눌러 볼 까닭이 먼저 보이게
    description: c.why ?? c.summary,
    path: `concept/${c.id}/`,
    image: { file: `og-${c.grade}.png`, alt: `${SITE_NAME} — ${gradeOf(c.grade).label} 수학` },
  });
}

export default async function ConceptPage({ params }: PageProps<"/concept/[id]">) {
  const { id: raw } = await params;
  const id = decodeURIComponent(raw);
  if (!getConcept(id)) notFound();
  // ?from= (파고들기 경로)은 브라우저에서 읽는다
  return (
    <Suspense fallback={<main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6" />}>
      <ConceptBody id={id} ready={READY_IDS.includes(id)} />
    </Suspense>
  );
}
