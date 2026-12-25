"use client";
import Link from "@/components/common/Link";
import { Md } from "@/components/common/Md";
import { Pago } from "@/story";
import { ArrowRightIcon, CloseIcon } from "@/components/shell/icons";
import { GRADES, gradeIndex, gradeOf, strandOf } from "@/content/curriculum";
import { nextOf, prereqsOf, rootsOf } from "@/content/graph";
import type { Concept } from "@/content/types";
import type { ConceptProgress } from "@/lib/progress/store";
import { NODE_STATE_LABEL, type NodeState } from "@/lib/recommend";
import { CardPreview, DEX_HREF } from "./CardPreview";
import { Gem } from "./Gem";
import { STRAND_CLASS, nodeClass } from "./strandStyle";

interface Props {
  concept: Concept;
  states: Map<string, NodeState>;
  progress?: ConceptProgress;
  /** 파고가 고른 오늘의 개념이면 그 까닭(홈의 말풍선과 같은 문장) */
  pagoReason?: string;
  onSelect: (id: string) => void;
  onClose: () => void;
}

function ConceptChip({ c, state, onSelect }: { c: Concept; state: NodeState; onSelect: (id: string) => void }) {
  return (
    <li>
      <button
        type="button"
        onClick={() => onSelect(c.id)}
        className={`flex min-h-11 w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[0.8rem] leading-snug ${nodeClass(c.strand, state)}`}
        aria-label={`${gradeOf(c.grade).short} ${c.title}, ${NODE_STATE_LABEL[state]}. 지도에서 보기`}
      >
        <span className="w-6 shrink-0 text-[0.68rem] text-ink-soft">{gradeOf(c.grade).short}</span>
        <span className="min-w-0 flex-1">{c.title}</span>
        <Gem strand={c.strand} state={state} size={11} />
      </button>
    </li>
  );
}

/** 지도에서 고른 개념의 자세한 정보. 넓은 화면에서는 옆, 좁은 화면에서는 아래에서 올라온다. */
export function ConceptPanel({ concept: c, states, progress, pagoReason, onSelect, onClose }: Props) {
  const state = states.get(c.id) ?? "soon";
  const strand = strandOf(c.strand);
  const sc = STRAND_CLASS[c.strand];
  const prereqs = prereqsOf(c.id);
  const next = nextOf(c.id);
  const direct = new Set(prereqs.map((p) => p.id));
  const deeper = rootsOf(c.id).filter((r) => !direct.has(r.id));
  const st = (id: string) => states.get(id) ?? "soon";

  // 더 깊은 뿌리는 학년별로 묶어 보여 준다(깊은 학년부터)
  const deeperByGrade = GRADES.map((g) => ({ g, list: deeper.filter((d) => d.grade === g.id) }))
    .filter((x) => x.list.length)
    .sort((a, b) => gradeIndex(b.g.id) - gradeIndex(a.g.id));

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-ink-soft">
            <span className={`inline-block h-2 w-2 rounded-full ${sc.dot}`} aria-hidden />
            <span className={sc.text}>{strand.label}</span>
            <span aria-hidden>·</span>
            <span>{gradeOf(c.grade).label}</span>
            {c.course && (
              <>
                <span aria-hidden>·</span>
                <span>{c.course}</span>
              </>
            )}
          </p>
          <h2 id="concept-panel-title" className="mt-1 text-lg font-bold leading-snug text-ink">
            {c.title}
          </h2>
          <p className="mt-0.5 text-xs text-ink-soft">단원: {c.unit}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="-mt-1.5 -mr-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-ink-faint hover:bg-sunken hover:text-ink"
          aria-label="닫기"
        >
          <CloseIcon />
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs ${nodeClass(c.strand, state)}`}>
          <Gem strand={c.strand} state={state} size={11} />
          {NODE_STATE_LABEL[state]}
        </span>
        {progress && !progress.mastered && progress.stepsDone.length > 0 && (
          <span className="text-xs text-ink-soft">단계 {progress.stepsDone.length}개 마쳤어요</span>
        )}
      </div>

      {pagoReason && (
        <div className="flex items-center gap-3 rounded-xl border border-gold/40 bg-gold-soft/50 py-2 pr-3 pl-2">
          <Pago size={40} mood="happy" pose="point" className="shrink-0" />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-ink">파고가 고른 오늘의 개념이에요.</p>
            <p className="mt-0.5 text-xs leading-relaxed text-ink-soft">{pagoReason}</p>
          </div>
        </div>
      )}

      {state === "mastered" && (
        <div className="flex items-center gap-4">
          <div className="w-32 shrink-0 sm:w-40">
            <CardPreview concept={c} collected />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-ink">모은 카드</p>
            <p className="mt-1 text-xs leading-relaxed text-ink-soft">익힌 개념의 한 장 정리예요. 도감에서 모두 모아 볼 수 있어요.</p>
            <Link
              href={DEX_HREF}
              className="-ml-1 mt-1 inline-flex min-h-11 items-center gap-1 rounded-lg px-1 text-xs font-semibold text-brand-deep hover:underline"
            >
              도감 보기
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}

      <Md className="text-[0.92rem] text-ink">{c.summary}</Md>

      {c.why && (
        <div className="rounded-xl bg-sunken px-3.5 py-3">
          <p className="text-xs font-semibold text-ink-soft">이걸 왜 배울까요?</p>
          <Md className="mt-1 text-sm text-ink">{c.why}</Md>
        </div>
      )}

      {state === "soon" ? (
        <button
          type="button"
          disabled
          className="flex h-11 cursor-not-allowed items-center justify-center rounded-xl border border-dashed border-line bg-paper text-sm font-semibold text-ink-faint"
        >
          레슨을 준비하고 있어요
        </button>
      ) : (
        <Link
          href={`/concept/${c.id}`}
          className="flex h-11 items-center justify-center gap-1.5 rounded-xl bg-brand text-sm font-semibold text-surface hover:bg-brand-deep"
        >
          {state === "mastered" ? "다시 보러 가기" : state === "learning" ? "이어서 배우기" : "배우러 가기"}
          <ArrowRightIcon />
        </Link>
      )}

      <section aria-labelledby="roots-h">
        <h3 id="roots-h" className="text-sm font-semibold text-ink">
          뿌리 개념 <span className="font-normal text-ink-soft">— 먼저 알면 좋아요</span>
        </h3>
        {prereqs.length ? (
          <ul className="mt-2 grid gap-1.5">
            {prereqs.map((p) => (
              <ConceptChip key={p.id} c={p} state={st(p.id)} onSelect={onSelect} />
            ))}
          </ul>
        ) : (
          <p className="mt-1.5 text-sm text-ink-soft">이 개념은 우물의 입구예요. 바로 시작할 수 있어요.</p>
        )}
        {deeperByGrade.length > 0 && (
          <details className="group mt-2">
            <summary className="flex min-h-11 cursor-pointer list-none items-center rounded-lg text-xs font-medium text-brand-deep hover:underline">
              <span className="group-open:hidden">더 깊은 뿌리 {deeper.length}개 보기</span>
              <span className="hidden group-open:inline">더 깊은 뿌리 접기</span>
            </summary>
            <div className="mt-1.5 flex flex-col gap-2">
              {deeperByGrade.map(({ g, list }) => (
                <div key={g.id}>
                  <p className="mb-1 text-[0.7rem] font-semibold text-ink-soft">{g.label}</p>
                  <ul className="grid gap-1.5">
                    {list.map((p) => (
                      <ConceptChip key={p.id} c={p} state={st(p.id)} onSelect={onSelect} />
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </details>
        )}
      </section>

      <section aria-labelledby="next-h">
        <h3 id="next-h" className="text-sm font-semibold text-ink">
          다음 개념 <span className="font-normal text-ink-soft">— 이걸 딛고 가요</span>
        </h3>
        {next.length ? (
          <ul className="mt-2 grid gap-1.5">
            {next.map((p) => (
              <ConceptChip key={p.id} c={p} state={st(p.id)} onSelect={onSelect} />
            ))}
          </ul>
        ) : (
          <p className="mt-1.5 text-sm text-ink-soft">아직 이 개념에서 이어지는 개념이 지도에 없어요.</p>
        )}
      </section>
    </div>
  );
}
