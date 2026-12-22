"use client";
/**
 * "왜?" 파고들기. 질문을 열면 답이 펼쳐지고, 그 아래로 더 깊은 질문이 이어진다.
 * 깊이가 깊어질수록 물빛이 짙어지는 "우물"처럼 보이게 한다.
 */
import { josaTail } from "@/widgets/kit/format";
import Link from "@/components/common/Link";
import { useState } from "react";
import type { WhyNode } from "@/content/types";
import { getConcept } from "@/content/graph";
import { Blocks } from "./Blocks";
import { useLesson } from "./LessonContext";
import { digHref } from "./strand";
import { MdInline } from "@/components/common/Md";
import { sfx } from "@/lib/sound";
import { Pago } from "@/story";
import { useTutorConnected } from "@/lib/tutor/settings";

/** 깊이별 우물 벽 색(1=얕음 → 3+=깊음) */
const WALL = ["border-brand-soft", "border-brand", "border-brand-deep"];
const DOT = ["bg-brand-soft text-brand-deep", "bg-brand text-surface", "bg-brand-deep text-surface"];

export function WhyTree({
  whys,
  opened,
  onOpen,
}: {
  whys: WhyNode[];
  /** 기록상 열어 본 노드 id */
  opened: string[];
  /** 노드를 열었을 때. path는 뿌리부터 이 노드까지의 질문들 */
  onOpen: (node: WhyNode, path: string[]) => void;
}) {
  const total = countNodes(whys);
  const seen = new Set(opened);
  const seenCount = flatten(whys).filter((n) => seen.has(n.id)).length;
  const deepest = maxDepth(whys, seen);
  return (
    <div>
      <div className="mb-3 flex items-center gap-3">
        {/* 우물 입구에서 헤드램프를 비추는 파고 — 깊이 팔수록 즐거워한다 */}
        <span className="flex shrink-0" aria-hidden>
          <Pago size={44} mood={deepest >= 3 ? "proud" : deepest > 0 ? "happy" : "thinking"} pose="point" />
        </span>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-soft">
          <span>
            열어 본 질문 <b className="tabular-nums text-ink">{seenCount}</b>/{total}
          </span>
          <WellGauge depth={deepest} />
        </div>
      </div>
      <ul className="space-y-2">
        {whys.map((w) => (
          <WhyItem key={w.id} node={w} depth={1} path={[]} seen={seen} onOpen={onOpen} />
        ))}
      </ul>
    </div>
  );
}

function WhyItem({
  node,
  depth,
  path,
  seen,
  onOpen,
}: {
  node: WhyNode;
  depth: number;
  path: string[];
  seen: Set<string>;
  onOpen: (node: WhyNode, path: string[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const { askTutor, conceptId } = useLesson();
  // 튜터가 연결되지 않았으면 "튜터에게 묻기"를 두지 않는다(수업 중 선생님도 같은 튜터로 답한다)
  const tutorConnected = useTutorConnected();
  const here = [...path, node.question];
  const lvl = Math.min(depth, 3) - 1;
  const root = node.leadsTo ? getConcept(node.leadsTo) : undefined;
  const panelId = `why-${node.id}`;

  return (
    <li className={depth === 1 ? "rounded-card border border-line bg-surface" : ""}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => {
          const next = !open;
          setOpen(next);
          if (next) sfx.why(depth);
          else sfx.fold(false);
          if (next) onOpen(node, here);
        }}
        className={`flex min-h-11 w-full items-center gap-3 px-3 py-2.5 text-left transition hover:bg-sunken focus-visible:outline-2 focus-visible:outline-brand ${
          depth === 1 ? "rounded-card" : "rounded-xl"
        }`}
      >
        <span className={`grid h-7 min-w-7 shrink-0 place-items-center rounded-full px-1.5 text-xs font-bold ${DOT[lvl]}`} aria-label={`깊이 ${depth}`}>
          왜{depth > 1 ? depth : ""}
        </span>
        <span className="min-w-0 flex-1 font-medium wrap-break-word text-ink"><MdInline>{node.question}</MdInline></span>
        {seen.has(node.id) && !open && <span className="text-xs text-ink-faint">읽음</span>}
        <span className={`text-ink-faint transition-transform ${open ? "rotate-90" : ""}`} aria-hidden>
          ▸
        </span>
      </button>

      {open && (
        <div id={panelId} className={`mb-2 ml-5 border-l-4 pl-4 pr-2 sm:ml-6 ${WALL[lvl]}`}>
          <div className="py-1">
            <Blocks blocks={node.answer} path={`why:${node.id}`} />
          </div>

          {node.children && node.children.length > 0 && (
            <div className="mt-3">
              <p className="mb-1 text-xs font-semibold text-brand-deep">↓ 한 칸 더 깊이</p>
              <ul className="space-y-1">
                {node.children.map((c) => (
                  <WhyItem key={c.id} node={c} depth={depth + 1} path={here} seen={seen} onOpen={onOpen} />
                ))}
              </ul>
            </div>
          )}

          <div className="mt-3 flex flex-wrap gap-2 pb-3">
            {root && (
              <Link
                href={digHref(root.id, conceptId)}
                onClick={() => sfx.dig()}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-brand-soft px-3.5 py-2 text-sm font-medium text-brand-deep transition hover:bg-brand hover:text-surface focus-visible:outline-2 focus-visible:outline-brand"
              >
                ↓ 뿌리 개념 ‘{root.title}’{josaTail(root.title, "으로/로")} 내려가기
              </Link>
            )}
            {tutorConnected && (
            <button
              type="button"
              onClick={() => askTutor(node.question, here)}
              className="inline-flex min-h-11 items-center gap-1 rounded-full px-2 py-2 text-sm text-ink-faint underline-offset-2 transition hover:text-brand-deep hover:underline focus-visible:outline-2 focus-visible:outline-brand"
            >
              그래도 모르겠어요 → 튜터에게 묻기
            </button>
            )}
          </div>
        </div>
      )}
    </li>
  );
}

/** 얼마나 깊이 내려가 봤는지 보여 주는 작은 우물 */
function WellGauge({ depth }: { depth: number }) {
  return (
    <span className="inline-flex items-center gap-1.5" title="가장 깊이 판 곳">
      <span className="flex flex-col gap-0.5" aria-hidden>
        {[1, 2, 3].map((d) => (
          <span key={d} className={`block h-1 w-6 rounded-full ${d <= depth ? (d === 1 ? "bg-brand-soft" : d === 2 ? "bg-brand" : "bg-brand-deep") : "bg-sunken"}`} />
        ))}
      </span>
      <span>{depth === 0 ? "아직 우물 입구예요" : `깊이 ${depth}까지 파 봤어요`}</span>
    </span>
  );
}

function flatten(ns: WhyNode[]): WhyNode[] {
  return ns.flatMap((n) => [n, ...flatten(n.children ?? [])]);
}
const countNodes = (ns: WhyNode[]) => flatten(ns).length;
function maxDepth(ns: WhyNode[], seen: Set<string>, d = 1): number {
  let m = 0;
  for (const n of ns) {
    if (!seen.has(n.id)) continue;
    m = Math.max(m, d, maxDepth(n.children ?? [], seen, d + 1));
  }
  return m;
}
