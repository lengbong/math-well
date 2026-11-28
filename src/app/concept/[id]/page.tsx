import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getConcept } from "@/content/graph";
import { READY_IDS } from "@/content/lessons/registry.gen";
import { ComingSoon } from "@/components/lesson/ComingSoon";
import { LessonView } from "@/components/lesson/LessonView";

export async function generateMetadata({ params }: PageProps<"/concept/[id]">): Promise<Metadata> {
  const { id } = await params;
  const c = getConcept(decodeURIComponent(id));
  return c ? { title: c.title, description: c.summary } : { title: "찾을 수 없는 개념" };
}

export default async function ConceptPage({ params, searchParams }: PageProps<"/concept/[id]">) {
  const { id: raw } = await params;
  const id = decodeURIComponent(raw);
  const concept = getConcept(id);
  if (!concept) notFound();

  const sp = await searchParams;
  const f = typeof sp.from === "string" ? sp.from : null;
  const from = f && getConcept(f) ? f : null;

  return READY_IDS.includes(id) ? <LessonView key={id} id={id} from={from} /> : <ComingSoon key={id} id={id} from={from} />;
}
