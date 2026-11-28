import { CONCEPTS } from "./concepts";
import type { Concept } from "./types";

const byId = new Map<string, Concept>(CONCEPTS.map((c) => [c.id, c]));
const dependents = new Map<string, string[]>();
for (const c of CONCEPTS) {
  for (const p of c.prereqs) {
    if (!dependents.has(p)) dependents.set(p, []);
    dependents.get(p)!.push(c.id);
  }
}

export const getConcept = (id: string) => byId.get(id);

/** 바로 아래(먼저 알아야 하는) 개념들 */
export const prereqsOf = (id: string): Concept[] =>
  (byId.get(id)?.prereqs ?? []).map((p) => byId.get(p)).filter((c): c is Concept => !!c);

/** 바로 위(이 개념을 딛고 가는) 개념들 */
export const nextOf = (id: string): Concept[] =>
  (dependents.get(id) ?? []).map((p) => byId.get(p)).filter((c): c is Concept => !!c);

/** 뿌리까지 내려가며 만나는 모든 선수 개념(가까운 것부터, 중복 없음) */
export function rootsOf(id: string): Concept[] {
  const seen = new Set<string>();
  const out: Concept[] = [];
  let frontier = [id];
  while (frontier.length) {
    const next: string[] = [];
    for (const f of frontier) {
      for (const p of byId.get(f)?.prereqs ?? []) {
        if (seen.has(p)) continue;
        seen.add(p);
        const c = byId.get(p);
        if (c) {
          out.push(c);
          next.push(p);
        }
      }
    }
    frontier = next;
  }
  return out;
}
