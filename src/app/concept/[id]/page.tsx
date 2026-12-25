import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CONCEPTS } from "@/content/concepts";
import { gradeOf } from "@/content/curriculum";
import { getConcept } from "@/content/graph";
import { lessonLoaders } from "@/content/lessons/registry.gen";
import { LESSON_VIDEOS } from "@/content/videos";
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
  // 레슨 전체는 함수(퍼즐 goal)를 품고 있어 넘길 수 없지만, 도입에는 함수가 없다.
  // 도입을 빌드 때 넘겨 두면 HTML만 받아도 제목·"왜 배워요"·도입 이야기를 읽을 수 있다.
  const hook = (await lessonLoaders[id]?.())?.default.hook ?? null;
  return <ConceptBody id={id} hook={hook} videos={LESSON_VIDEOS[id] ?? []} />;
}
