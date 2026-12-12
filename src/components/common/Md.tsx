import katex from "katex";
import { Fragment, type ReactNode } from "react";
import { ConceptLink } from "@/components/lesson/ConceptLink";
import { READY_IDS } from "@/content/lessons/registry.gen";
import { linkify } from "@/lib/conceptLinks";
import { tuckPunct } from "@/lib/mathPunct";
import { textWidth } from "@/lib/textWidth";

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

/**
 * 짧은 식과, 식에 빈칸 없이 붙은 말(조사·단위·괄호 — "$a$의", "$-1$과", "$\frac{2}{3}$을")은 한 덩어리로 묶는다.
 * 그대로 두면 브라우저가 식 바로 뒤나 식 속 연산 기호 뒤에서 줄을 바꿔 "a / 의", "a + / b"처럼 갈라진다.
 * 이보다 넓은 덩어리(긴 식)는 묶지 않는다 — 한글 글자 수 어림으로, 가장 좁은 글 칸에도 한 줄로 들어가는 너비.
 */
const KEEP_MATH_WORD = 8;

/** 줄이 바뀌면 어색한 빈칸을 줄바꿈 없는 빈칸으로: 수와 단위("5 m", "$5$ cm", "20 °C", "3 %") */
const UNIT_AFTER_SPACE = /^ (?=[A-Za-z°%℃])/;
const glueUnits = (t: string) => t.replace(/(\d) (?=[A-Za-z°%℃])/g, "$1\u00a0");

/** 글 조각: 표시(수식·굵게…)와 그 앞뒤에 빈칸 없이 붙은 말은 붙은 조각(attached), 나머지는 떨어진 조각 */
type Piece = { text: string; token: boolean; attached: boolean };

function pieces(text: string): Piece[] {
  const parts = text.split(TOKEN);
  const out: Piece[] = [];
  parts.forEach((raw, i) => {
    if (i % 2 === 1) return void out.push({ text: raw, token: true, attached: true });
    if (!raw) return;
    const prevToken = i > 0;
    const nextToken = i < parts.length - 1;
    // 식 바로 뒤의 " cm"도 식에 붙인다. 줄바꿈 없는 빈칸(U+00A0)은 낱말 속 글자로 센다
    const part = glueUnits(prevToken && parts[i - 1].startsWith("$") ? raw.replace(UNIT_AFTER_SPACE, "\u00a0") : raw);
    if (!/[ \t]/.test(part)) return void out.push({ text: part, token: false, attached: prevToken || nextToken });
    const lead = prevToken ? /^[^ \t]*/.exec(part)![0] : "";
    const trail = nextToken ? /[^ \t]*$/.exec(part)![0] : "";
    if (lead) out.push({ text: lead, token: false, attached: true });
    out.push({ text: part.slice(lead.length, part.length - trail.length), token: false, attached: false });
    if (trail) out.push({ text: trail, token: false, attached: true });
  });
  return out;
}

function inline(text: string, ln?: Links, glue = true): ReactNode[] {
  // 묶지 않는 긴 식 뒤의 쉼표·마침표는 식 안으로 — 다음 줄 맨 앞에 혼자 떨어지지 않게
  if (glue) text = tuckPunct(text, (word) => textWidth(word) > KEEP_MATH_WORD);
  const nodes: ReactNode[] = [];
  let word: Piece[] = [];
  const flush = () => {
    if (!word.length) return;
    const keep = glue && word.some((w) => w.token && w.text.includes("$")) && textWidth(word.map((w) => w.text).join("")) <= KEEP_MATH_WORD;
    const rendered = word.map((w, j) => piece(w, j, ln, glue));
    nodes.push(
      keep ? (
        <span key={nodes.length} className="whitespace-nowrap">
          {rendered}
        </span>
      ) : (
        <Fragment key={nodes.length}>{rendered}</Fragment>
      ),
    );
    word = [];
  };
  for (const p of pieces(text)) {
    if (p.attached) word.push(p);
    else {
      flush();
      nodes.push(piece(p, nodes.length, ln, glue));
    }
  }
  flush();
  return nodes;
}

function piece({ text: part, token }: Piece, i: number, ln: Links | undefined, glue: boolean): ReactNode {
  if (token) {
    if (part.length > 2 && part.startsWith("$") && part.endsWith("$")) return <Tex key={i}>{part.slice(1, -1)}</Tex>;
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4)
      return (
        <strong key={i} className="font-semibold">
          {inline(part.slice(2, -2), ln, glue)}
        </strong>
      );
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) return <em key={i}>{inline(part.slice(1, -1), ln, glue)}</em>;
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2)
      return (
        <code key={i} className="rounded bg-sunken px-1 py-0.5 text-[0.92em]">
          {part.slice(1, -1)}
        </code>
      );
  }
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
}

/**
 * 제목·질문처럼 한 줄짜리 글. 수식과 굵게만 처리한다.
 * glue={false}: 수식과 붙은 말을 묶지 않는다(말풍선처럼 줄 나눌 곳을 따로 정하는 곳).
 */
export function MdInline({ children, linkFrom, glue = true }: { children: string; linkFrom?: string; glue?: boolean }) {
  return <>{inline(children, links(linkFrom), glue)}</>;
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
