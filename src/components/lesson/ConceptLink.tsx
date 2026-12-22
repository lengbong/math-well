"use client";
import Link from "@/components/common/Link";
import type { ReactNode } from "react";
import { getConcept } from "@/content/graph";
import { digHref } from "./strand";
import { sfx } from "@/lib/sound";

/** 설명 글 속 개념 낱말. 누르면 그 개념 레슨으로 파고든다(지나온 길에 남는다). */
export function ConceptLink({ to, from, children }: { to: string; from: string; children: ReactNode }) {
  return (
    <Link
      href={digHref(to, from)}
      onClick={() => sfx.dig()}
      title={`‘${getConcept(to)?.title ?? to}’ 개념으로 가기`}
      className="rounded-sm text-brand-deep underline decoration-brand/50 decoration-dotted underline-offset-4 transition hover:decoration-brand hover:decoration-solid focus-visible:outline-2 focus-visible:outline-brand"
    >
      {children}
    </Link>
  );
}
