"use client";
import { useSearchParams } from "next/navigation";
import { getConcept } from "@/content/graph";
import { ComingSoon } from "./ComingSoon";
import { LessonView } from "./LessonView";

/** 주소의 ?from=(어느 개념에서 파고들어 왔는지)을 읽어 레슨 또는 준비 중 화면을 그린다. */
export function ConceptBody({ id, ready }: { id: string; ready: boolean }) {
  const f = useSearchParams().get("from");
  const from = f && getConcept(f) ? f : null;
  return ready ? <LessonView key={id} id={id} from={from} /> : <ComingSoon key={id} id={id} from={from} />;
}
