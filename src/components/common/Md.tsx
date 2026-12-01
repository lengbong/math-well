import katex from "katex";
import { Fragment, type ReactNode } from "react";
import { ConceptLink } from "@/components/lesson/ConceptLink";
import { READY_IDS } from "@/content/lessons/registry.gen";
import { linkify } from "@/lib/conceptLinks";

const tex = (src: string, display: boolean) =>
  katex.renderToString(src, { displayMode: display, throwOnError: false, strict: false });

/** 블록 수식 */
export function Tex({ children, block = false }: { children: string; block?: boolean }) {
  return block ? (
    <div className="my-3 overflow-x-auto text-center" dangerouslySetInnerHTML={{ __html: tex(children, true) }} />
  ) : (
    <span dangerouslySetInnerHTML={{ __html: tex(children, false) }} />
  );
}

// $수식$ | **굵게** | *기울임* | `코드`
const TOKEN = /(\$[^$\n]+\$|\*\*[^*\n]+\*\*|\*[^*\n]+\*|`[^`\n]+`)/g;

/** 개념 낱말에 링크를 걸 때의 맥락: 지금 개념과, 이 글에서 이미 건 개념들 */
type Links = { from: string; seen: Set<string> };
const READY = new Set(READY_IDS);
const links = (from?: string): Links | undefined => (from ? { from, seen: new Set() } : undefined);

function inline(text: string, ln?: Links): ReactNode[] {
  return text.split(TOKEN).map((part, i) => {
    if (part.length > 2 && part.startsWith("$") && part.endsWith("$")) return <Tex key={i}>{part.slice(1, -1)}</Tex>;
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4)
      return (
        <strong key={i} className="font-semibold">
          {inline(part.slice(2, -2), ln)}
        </strong>
      );
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) return <em key={i}>{inline(part.slice(1, -1), ln)}</em>;
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2)
      return (
        <code key={i} className="rounded bg-sunken px-1 py-0.5 text-[0.92em]">
          {part.slice(1, -1)}
        </code>
      );
    if (!ln) return <Fragment key={i}>{part}</Fragment>;
    return (
      <Fragment key={i}>
        {linkify(part, ln.from, ln.seen, (id) => READY.has(id)).map((p, j) =>
          typeof p === "string" ? (
            p
          ) : (
            <ConceptLink key={j} to={p.id} from={ln.from}>
              {p.text}
            </ConceptLink>
          ),
        )}
      </Fragment>
    );
  });
}

/** 제목·질문처럼 한 줄짜리 글. 수식과 굵게만 처리한다. */
export function MdInline({ children, linkFrom }: { children: string; linkFrom?: string }) {
  return <>{inline(children, links(linkFrom))}</>;
}

/**
 * 레슨·튜터 글에 쓰는 가벼운 마크다운.
 * 빈 줄 = 문단, 줄바꿈 = <br>, `$$수식$$`만 있는 문단 = 블록 수식, `- ` 로 시작하는 줄 = 목록.
 * linkFrom(지금 개념 id)을 주면 글 속 개념 낱말에 그 개념으로 가는 링크를 건다(설명 글에만 쓴다).
 */
export function Md({ children, className, linkFrom }: { children: string; className?: string; linkFrom?: string }) {
  const ln = links(linkFrom);
  const paras = children.trim().split(/\n\s*\n/);
  return (
    <div className={className}>
      {paras.map((p, i) => {
        const t = p.trim();
        if (t.startsWith("$$") && t.endsWith("$$") && t.length > 4)
          return (
            <Tex key={i} block>
              {t.slice(2, -2)}
            </Tex>
          );
        const lines = t.split("\n");
        if (lines.every((l) => /^\s*-\s+/.test(l)))
          return (
            <ul key={i} className="my-2 list-disc space-y-1 pl-5">
              {lines.map((l, j) => (
                <li key={j}>{inline(l.replace(/^\s*-\s+/, ""), ln)}</li>
              ))}
            </ul>
          );
        return (
          <p key={i} className="my-2 leading-relaxed first:mt-0 last:mb-0">
            {lines.map((l, j) => (
              <Fragment key={j}>
                {j > 0 && <br />}
                {inline(l, ln)}
              </Fragment>
            ))}
          </p>
        );
      })}
    </div>
  );
}
