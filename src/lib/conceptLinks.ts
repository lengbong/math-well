import { CONCEPTS } from "@/content/concepts";
import { gradeIndex } from "@/content/curriculum";
import { TERMS } from "@/content/terms";
import type { Concept } from "@/content/types";

/*
 * 설명 글 속 개념 낱말을 찾아 그 개념으로 가는 링크 자리를 알려 준다.
 * - 찾는 낱말: 개념 제목 + `content/terms.ts`의 핵심 용어. 겹치면 긴 낱말이 이긴다
 *   ('평균변화율'은 '평균'이 아니라 '평균변화율'로).
 * - 낱말 앞이 한글이면 건너뛴다('합성함수' 속 '함수'). 뒤에는 조사가 붙으므로 보지 않는다.
 * - 지금 보는 개념 자신, 더 높은 학년의 개념, 레슨이 아직 없는 개념으로는 걸지 않는다.
 * - 한 글 덩어리에서 같은 개념은 처음 한 번만 건다.
 */

export type Piece = string | { id: string; text: string };

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** 낱말 → 개념. 같은 낱말이 두 개념에 걸리면 먼저 나온(더 기초인) 쪽이 갖는다. */
export function buildIndex(concepts: Concept[], terms: Record<string, string[]>) {
  const byTerm = new Map<string, Concept>();
  for (const c of concepts)
    for (const t of [c.title, ...(terms[c.id] ?? [])]) if (!byTerm.has(t)) byTerm.set(t, c);
  const words = [...byTerm.keys()].sort((a, b) => b.length - a.length);
  const re = words.length ? new RegExp(`(?<![가-힣])(?:${words.map(esc).join("|")})`, "g") : null;
  const byId = new Map(concepts.map((c) => [c.id, c]));
  return { byTerm, byId, re };
}

export type Index = ReturnType<typeof buildIndex>;

const INDEX = buildIndex(CONCEPTS, TERMS);

/**
 * text를 일반 글과 링크 조각으로 나눈다.
 * @param from 지금 보는 개념 id
 * @param seen 이 글 덩어리에서 이미 링크한 개념 id(호출하며 채워진다)
 * @param ready 레슨이 있는 개념인지
 */
export function linkify(
  text: string,
  from: string,
  seen: Set<string>,
  ready: (id: string) => boolean,
  index: Index = INDEX,
): Piece[] {
  const { re, byTerm, byId } = index;
  const here = byId.get(from);
  if (!re || !here) return [text];
  const limit = gradeIndex(here.grade);
  const out: Piece[] = [];
  let last = 0;
  for (const m of text.matchAll(re)) {
    const c = byTerm.get(m[0])!;
    if (c.id === from || seen.has(c.id) || gradeIndex(c.grade) > limit || !ready(c.id)) continue;
    seen.add(c.id);
    if (m.index > last) out.push(text.slice(last, m.index));
    out.push({ id: c.id, text: m[0] });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}
