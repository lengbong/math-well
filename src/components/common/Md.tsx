import katex from "katex";
import { Fragment, type ReactNode } from "react";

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

function inline(text: string): ReactNode[] {
  return text.split(TOKEN).map((part, i) => {
    if (part.length > 2 && part.startsWith("$") && part.endsWith("$")) return <Tex key={i}>{part.slice(1, -1)}</Tex>;
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4)
      return (
        <strong key={i} className="font-semibold">
          {inline(part.slice(2, -2))}
        </strong>
      );
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) return <em key={i}>{inline(part.slice(1, -1))}</em>;
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2)
      return (
        <code key={i} className="rounded bg-sunken px-1 py-0.5 text-[0.92em]">
          {part.slice(1, -1)}
        </code>
      );
    return <Fragment key={i}>{part}</Fragment>;
  });
}

/** 제목·질문처럼 한 줄짜리 글. 수식과 굵게만 처리한다. */
export function MdInline({ children }: { children: string }) {
  return <>{inline(children)}</>;
}

/**
 * 레슨·튜터 글에 쓰는 가벼운 마크다운.
 * 빈 줄 = 문단, 줄바꿈 = <br>, `$$수식$$`만 있는 문단 = 블록 수식, `- ` 로 시작하는 줄 = 목록.
 */
export function Md({ children, className }: { children: string; className?: string }) {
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
                <li key={j}>{inline(l.replace(/^\s*-\s+/, ""))}</li>
              ))}
            </ul>
          );
        return (
          <p key={i} className="my-2 leading-relaxed first:mt-0 last:mb-0">
            {lines.map((l, j) => (
              <Fragment key={j}>
                {j > 0 && <br />}
                {inline(l)}
              </Fragment>
            ))}
          </p>
        );
      })}
    </div>
  );
}
