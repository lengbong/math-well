import { gradeOf } from "@/content/curriculum";
import { getConcept } from "@/content/graph";
import { STRAND_CLASS } from "@/components/map/strandStyle";
import { StrandGlyph } from "@/components/shell/StrandGlyph";

/** 문제 위에 붙는 "어느 개념 문제인지" 작은 표 */
export function ConceptTag({ id, className = "" }: { id: string; className?: string }) {
  const c = getConcept(id);
  if (!c) return null;
  const sc = STRAND_CLASS[c.strand];
  return (
    <span className={`inline-flex min-w-0 items-center gap-1.5 text-xs font-semibold ${sc.text} ${className}`}>
      <StrandGlyph strand={c.strand} className="h-4 w-4 shrink-0" />
      <span className="truncate">
        {gradeOf(c.grade).short} · {c.title}
      </span>
    </span>
  );
}
