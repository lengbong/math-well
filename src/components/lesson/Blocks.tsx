"use client";
import { useContext, useState } from "react";
import type { Block } from "@/content/types";
import { Md, Tex } from "@/components/common/Md";
import { WidgetHost } from "@/components/common/WidgetHost";
import { Callout } from "./Callout";
import { QuestionCard } from "./QuestionCard";
import { LessonContext, useLesson } from "./LessonContext";
import { useProgress } from "@/lib/progress/store";
import { checkKey } from "@/lib/review/questions";
import { sfx } from "@/lib/sound";

/**
 * 본문 블록 렌더러. path는 확인 문제의 기록 키를 만드는 데 쓴다
 * (예: "s2.3" = 단계 s2의 네 번째 블록). 레슨을 고쳐 블록 순서가 바뀌면 키도 바뀌므로,
 * 공개된 레슨의 확인 문제를 옮길 때는 블록의 `key`에 옛 자리를 적어 기록을 잇는다.
 */
export function Blocks({ blocks, path }: { blocks: Block[]; path: string }) {
  return (
    <div className="space-y-3">
      {blocks.map((b, i) => (
        <BlockView key={i} block={b} path={`${path}.${i}`} />
      ))}
    </div>
  );
}

function BlockView({ block, path }: { block: Block; path: string }) {
  // 설명 글(본문·그림 설명·강조 상자)의 개념 낱말에는 링크를 건다. 문제에는 걸지 않는다
  const linkFrom = useContext(LessonContext)?.conceptId;
  switch (block.type) {
    case "text":
      return <Md className="text-[1.02rem] text-ink" linkFrom={linkFrom}>{block.md}</Md>;
    case "math":
      return <Tex block>{block.tex}</Tex>;
    case "widget":
      return (
        <figure className="my-4">
          <WidgetHost widget={block.widget} params={block.params} />
          {block.caption && (
            <figcaption className="mt-2 text-center text-sm text-ink-soft">
              <Md linkFrom={linkFrom}>{block.caption}</Md>
            </figcaption>
          )}
        </figure>
      );
    case "callout":
      return <Callout tone={block.tone} title={block.title} md={block.md} linkFrom={linkFrom} />;
    case "check":
      return <Check question={block.question} path={block.key ?? path} />;
    case "reveal":
      return <Reveal label={block.label} blocks={block.blocks} path={path} />;
  }
}

function Check({ question, path }: { question: Extract<Block, { type: "check" }>["question"]; path: string }) {
  const { onCheckSolved, checksDone, conceptId } = useLesson();
  return (
    <div className="my-4">
      <QuestionCard
        question={question}
        solvedBefore={checksDone.includes(path)}
        onSolved={() => onCheckSolved(path)}
        onAttempt={(ev) => useProgress.getState().recordAttempt(conceptId, checkKey(path), ev)}
      />
    </div>
  );
}

function Reveal({ label, blocks, path }: { label: string; blocks: Block[]; path: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="my-3 rounded-card border border-line bg-surface">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => (sfx.fold(!open), setOpen(!open))}
        className="flex min-h-11 w-full items-center gap-2 rounded-card px-4 py-2 text-left font-medium text-ink transition hover:bg-sunken focus-visible:outline-2 focus-visible:outline-brand"
      >
        <span className={`text-brand transition-transform ${open ? "rotate-90" : ""}`} aria-hidden>
          ▸
        </span>
        {label}
      </button>
      {open && (
        <div className="border-t border-line px-4 py-3">
          <Blocks blocks={blocks} path={path} />
        </div>
      )}
    </div>
  );
}
