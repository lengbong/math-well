"use client";
/**
 * 만화 칸들(도입 만화·마무리 만화).
 *
 * 좁은 화면(640px 아래)에서는 칸을 세로로 쌓지 않고 한 칸씩 옆으로 넘겨 본다(다음 칸이 조금 보이고, 아래 점이 자리를 알려 준다).
 * 세로로 쌓으면 세 칸이 한 화면을 다 차지해, 처음 만질 것이 두 화면 아래로 밀린다. 넓은 화면에서는 나란히 놓는다.
 *
 * 칸 하나 = 그림 층(SVG — 배경·사람·소품, 화면 낭독기에서는 숨김) + 글 층(HTML — 해설 상자·말풍선).
 * 그림은 칸 아래에 붙어 있고(가로 400 × 세로 300), 말풍선은 가장 높은 머리보다 위의 "말풍선 자리"에
 * HTML 격자로 놓인다. 글이 길면 칸이 위로 늘어나고 배경도 따라 늘어난다 → 말풍선끼리, 말풍선과 얼굴이 겹치지 않는다.
 * 말꼬리는 격자의 빈 세로 띠를 지나 말하는 사람의 머리 위를 가리킨다.
 */
import { useEffect, useRef, useState } from "react";
import type { ActorId, ComicLine, ComicPanel, ComicProp, GradeId } from "@/content/types";
import { AnimStill } from "@/anims/kit";
import { FAIL_TEXT, FailNote } from "@/components/common/Fail";
import { Guard } from "@/components/common/Guard";
import { MdInline } from "@/components/common/Md";
import { ActorFigure } from "./Actor";
import { lookOf, type Look } from "./cast";
import { ART_H, bubbleChunks, colsTemplate, cq, gridLine, layoutPanel, type BubblePlan, type PanelLayout, type TailPlan } from "./layout";
import { actorName, propPhrase, SCENE_NAMES } from "./names";
import { PropGroup } from "./props";
import { SceneBackdrop } from "./scenes";

export interface ComicStripProps {
  panels: ComicPanel[];
  /** 레슨 학년 → 친구들의 모습(초6 사복 · 중학생 · 고등학생) */
  grade: GradeId;
  /** 화면 낭독기에 읽힐 이름(예: "도입 만화") */
  label?: string;
  className?: string;
  /** 휴대폰에서도 넘기지 않고 세로로 쌓는다(작가용 점검 그림 `npm run sheet:lesson`이 모든 컷을 한 장에 찍을 때) */
  stack?: boolean;
}

/** 칸 하나가 오류를 내면 그 칸만, 틀(넘기기·점)이 내면 만화 자리만 안내로 바뀐다 */
export function ComicStrip(props: ComicStripProps) {
  return (
    <Guard resetKey={props.panels} fallback={(retry) => <FailNote message={FAIL_TEXT.broken} onRetry={retry} className={`min-h-40 ${props.className ?? ""}`} />}>
      <Strip {...props} />
    </Guard>
  );
}

function Strip({ panels, grade, label, className, stack = false }: ComicStripProps) {
  const listRef = useRef<HTMLOListElement>(null);
  const [at, setAt] = useState(0);
  const n = panels?.length ?? 0;

  // 옆으로 넘긴 자리: 가운데에 가장 가까운 칸
  useEffect(() => {
    const el = listRef.current;
    if (!el || n < 2) return;
    let raf = 0;
    const read = () => {
      raf = 0;
      const mid = el.scrollLeft + el.clientWidth / 2;
      let best = 0;
      let bestD = Infinity;
      Array.from(el.children).forEach((c, i) => {
        const k = c as HTMLElement;
        const d = Math.abs(k.offsetLeft - el.offsetLeft + k.offsetWidth / 2 - mid);
        if (d < bestD) {
          bestD = d;
          best = i;
        }
      });
      setAt(best);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      el.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [n]);

  if (!n) return null;
  const look = lookOf(grade);
  const cols = n === 1 ? "sm:max-w-md" : n === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2";
  const many = n > 1 && !stack;
  const go = (i: number) => {
    const el = listRef.current;
    const k = el?.children[i] as HTMLElement | undefined;
    if (!el || !k) return;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: k.offsetLeft - el.offsetLeft - (el.clientWidth - k.offsetWidth) / 2, behavior: smooth ? "smooth" : "auto" });
  };
  return (
    <div role="group" aria-label={label ?? "만화"} data-comic className={className}>
      <ol
        ref={listRef}
        role="list"
        className={
          many
            ? `flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain [scrollbar-width:none] sm:grid sm:overflow-visible [&::-webkit-scrollbar]:hidden ${cols}`
            : `grid gap-3 ${cols}`
        }
      >
        {panels.map((p, i) => {
          const size = many ? "w-[86%] shrink-0 snap-center sm:w-auto sm:shrink" : "";
          return (
            <Guard key={i} resetKey={p} fallback={(retry) => <FailNote as="li" message={FAIL_TEXT.broken} onRetry={retry} className={`min-h-40 ${size}`} />}>
              <Panel panel={p} look={look} className={size} />
            </Guard>
          );
        })}
      </ol>
      {many && (
        <div className="mt-1 flex items-center justify-center sm:hidden" data-comic-dots>
          {panels.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => go(i)}
              aria-label={`${n}칸 중 ${i + 1}번째 칸 보기`}
              aria-current={i === at ? "true" : undefined}
              className="grid h-11 w-11 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-brand"
            >
              <span aria-hidden className={`h-2 rounded-full transition-[width,background-color] ${i === at ? "w-5 bg-ink-soft" : "w-2 bg-line"}`} />
            </button>
          ))}
          <span aria-hidden className="ml-1 text-xs text-ink-soft tabular-nums">
            {at < n - 1 ? "옆으로 넘겨요 →" : `${n}/${n}`}
          </span>
        </div>
      )}
    </div>
  );
}

/* ───────── 칸 하나 ───────── */

const BUBBLE_FONT = "clamp(12px, 4.3cqw, 15px)";
const SMALL_FONT = "clamp(10.5px, 3.4cqw, 12.5px)";

function Panel({ panel, look, className = "" }: { panel: ComicPanel; look: Look; className?: string }) {
  const L = layoutPanel(panel, look);
  const nameOf = (who: ActorId) => actorName(who, panel.actors.find((a) => a.who === who)?.name);
  const item = panel.prop && "item" in panel.prop ? panel.prop : undefined;
  const anim = panel.prop && "anim" in panel.prop ? panel.prop : undefined;
  return (
    <li className={`@container relative isolate flex flex-col overflow-hidden rounded-xl border-2 border-ink bg-surface ${className}`}>
      {/* 그림 층 */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <svg viewBox="0 0 400 300" className="absolute inset-x-0 bottom-0 block h-auto w-full overflow-visible" focusable="false">
          <SceneBackdrop scene={panel.scene} />
          {item && L.prop && !L.prop.front && <PropGroup item={item.item} spots={L.prop.spots} />}
          {L.actors.map((a, i) => (
            <ActorFigure key={i} who={a.who} look={look} x={a.x} y={a.y} scale={a.scale} dir={a.dir} mood={a.mood} pose={a.pose} />
          ))}
          {item && L.prop?.front && <PropGroup item={item.item} spots={L.prop.spots} />}
        </svg>
      </div>

      {/* 글 층 */}
      <div className="relative flex flex-1 flex-col" style={{ minHeight: cq(ART_H) }}>
        <span className="sr-only">
          {panel.scene && panel.scene !== "plain" ? `${SCENE_NAMES[panel.scene]}. ` : ""}
          {panel.actors.map((a) => nameOf(a.who)).join(", ")}.
          {item && (
            <>
              {" "}
              {propPhrase(item.item, item.count ?? 1)}
              {item.label && (
                <>
                  (<MdInline>{item.label}</MdInline>)
                </>
              )}
              .
            </>
          )}
        </span>
        {panel.narration && (
          <div
            className="relative self-start rounded-md border-[1.5px] border-ink bg-gold-soft px-[0.55em] py-[0.12em] font-semibold leading-snug text-ink"
            style={{ margin: `${cq(10)} ${cq(10)} 0`, fontSize: SMALL_FONT }}
          >
            <InlineText text={panel.narration} />
          </div>
        )}
        <Bubbles layout={L} nameOf={nameOf} />
        <div aria-hidden style={{ height: cq(ART_H - L.zoneTop) }} />
      </div>

      {/* 그림 위의 글: 이름표·소품 이름·움직이는 그림 한 장면 */}
      <Overlay layout={L} label={item?.label} anim={anim} />
    </li>
  );
}

const TAG = "whitespace-nowrap rounded-full border-[1.5px] border-ink bg-surface px-[0.65em] font-semibold leading-relaxed text-ink";
const PROP_LABEL = "whitespace-nowrap rounded-md border border-line bg-surface px-[0.5em] font-semibold leading-relaxed text-ink-soft";

/**
 * 그림 위에 얹는 글(화면 낭독기에서는 숨김 — 같은 내용을 칸 설명에 적었다).
 * 이름표는 칸 아래 가장자리에 붙인다. 사람들 앞에 놓인 소품 뒤의 사람은 이름표를 소품 바로 위로 올리고,
 * 소품 이름이 있으면 그 옆에 나란히 둔다(어린 사람의 얼굴을 가리지 않는 높이).
 */
function Overlay({ layout: L, label, anim }: { layout: PanelLayout; label?: string; anim?: Extract<ComicProp, { anim: string }> }) {
  const box = L.prop?.box;
  const named = L.actors.filter((a) => a.actor.name && a.who !== "pago");
  const behind = L.prop?.front && box ? named.find((a) => a.x > box.l - 24 && a.x < box.r + 24) : undefined;
  const centre = box ? Math.min(330, Math.max(70, (box.l + box.r) / 2)) / 4 : 50;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 aspect-[4/3]">
      {named
        .filter((a) => a !== behind)
        .map((a, i) => (
          <span key={i} className={`absolute -translate-x-1/2 ${TAG}`} style={{ left: `${Math.min(340, Math.max(60, a.x)) / 4}%`, bottom: cq(7), fontSize: SMALL_FONT }}>
            {a.actor.name}
          </span>
        ))}
      {box && (label || behind) && (
        <div
          className="absolute flex -translate-x-1/2 -translate-y-full items-center gap-[0.35em]"
          style={{ left: `${centre}%`, top: `${(box.t - 4) / 3}%`, fontSize: SMALL_FONT }}
        >
          {behind && <span className={TAG}>{behind.actor.name}</span>}
          {label && (
            <span className={PROP_LABEL}>
              <MdInline>{label}</MdInline>
            </span>
          )}
        </div>
      )}
      {anim && box && (
        <div
          className="absolute overflow-hidden rounded-lg border-2 border-ink bg-surface"
          style={{ left: `${box.l / 4}%`, top: `${box.t / 3}%`, width: `${(box.r - box.l) / 4}%`, height: `${(box.b - box.t) / 3}%` }}
        >
          <AnimStill anim={anim.anim} t={anim.t} params={anim.params} className="block h-full w-full" />
        </div>
      )}
    </div>
  );
}

/* ───────── 말풍선 ───────── */

function Bubbles({ layout, nameOf }: { layout: PanelLayout; nameOf: (who: ActorId) => string }) {
  const { grid, zoneTop } = layout;
  const span = (c: readonly [number, number]) => `${gridLine(grid.cols, c[0])} / ${gridLine(grid.cols, c[1])}`;
  return (
    <div className="relative grid flex-1" style={{ gridTemplateColumns: colsTemplate(grid.cols), gridTemplateRows: grid.rowsTemplate, paddingTop: cq(6) }}>
      {grid.bubbles.map((b, i) => (
        <div
          key={i}
          className="flex min-w-0 items-end"
          style={{
            gridColumn: span(b.col),
            gridRow: String(b.row),
            justifyContent: b.justify === "start" ? "flex-start" : b.justify === "end" ? "flex-end" : "center",
            paddingTop: cq(7),
          }}
        >
          <Bubble plan={b} name={nameOf(b.line.who)} />
        </div>
      ))}
      {/* 꼬리는 말풍선 다음에 그려 말풍선 테두리를 덮는다 */}
      {grid.bubbles.map((b, i) =>
        b.tail ? <Tail key={`t${i}`} tail={b.tail} span={span(b.tail.col)} zoneTop={zoneTop} kind={b.kind} pago={b.line.who === "pago"} /> : null,
      )}
    </div>
  );
}

const KIND_SR: Record<BubblePlan["kind"], string> = { say: "", think: "(생각)", shout: "(외침)" };

function Bubble({ plan, name }: { plan: BubblePlan; name: string }) {
  const pago = plan.line.who === "pago";
  const shape =
    plan.kind === "think" ? "rounded-[1.6em] border-2" : plan.kind === "shout" ? "rounded-[0.4em] border-[2.5px] font-semibold" : "rounded-[1.1em] border-2";
  return (
    <div
      className={`relative max-w-full border-ink px-[0.72em] py-[0.34em] text-center text-balance text-ink [overflow-wrap:anywhere] ${shape} ${pago ? "bg-gold-soft font-semibold" : "bg-surface"}`}
      style={{ minWidth: `min(100%, ${cq(plan.minW)})`, fontSize: BUBBLE_FONT, lineHeight: 1.38 }}
    >
      <span className="sr-only">
        {name}
        {KIND_SR[plan.kind]}:{" "}
      </span>
      <LineText line={plan.line} />
      {plan.kind === "shout" && <ShoutMarks />}
    </div>
  );
}

/** 한 줄 md(줄바꿈 \n은 <br>) — 블록 요소를 만들지 않는다 */
function LineText({ line }: { line: ComicLine }) {
  const parts = line.text.split("\n");
  return (
    <>
      {parts.map((t, i) => (
        <span key={i}>
          {i > 0 && <br />}
          <InlineText text={t} />
        </span>
      ))}
    </>
  );
}

const KEEP = { always: "whitespace-nowrap", wide: "@min-[300px]:whitespace-nowrap" } as const;

/** md 한 줄: 수식이 든 낱말은 줄이 갈라지지 않게 묶는다 */
function InlineText({ text }: { text: string }) {
  return (
    <>
      {bubbleChunks(text).map((c, i) =>
        c.keep ? (
          <span key={i} className={KEEP[c.keep]}>
            <MdInline glue={false}>{c.text}</MdInline>
          </span>
        ) : (
          <MdInline key={i} glue={false}>
            {c.text}
          </MdInline>
        ),
      )}
    </>
  );
}

/** 외침: 말풍선 양쪽 위 모서리에 짧은 힘줄 */
function ShoutMarks() {
  const d = "M6 13 L1 11 M8 7 L4 2 M13 6 L13 0";
  return (
    <>
      <svg aria-hidden viewBox="0 0 14 14" className="absolute -left-[0.7em] -top-[0.7em] size-[0.9em] overflow-visible" focusable="false">
        <path d={d} stroke="var(--color-ink)" strokeWidth={2} strokeLinecap="round" fill="none" />
      </svg>
      <svg aria-hidden viewBox="0 0 14 14" className="absolute -right-[0.7em] -top-[0.7em] size-[0.9em] -scale-x-100 overflow-visible" focusable="false">
        <path d={d} stroke="var(--color-ink)" strokeWidth={2} strokeLinecap="round" fill="none" />
      </svg>
    </>
  );
}

/** 말꼬리: 말풍선 아래 가장자리 → 말하는 사람 머리 위. 생각 풍선은 작은 동그라미 셋 */
function Tail({ tail, span, zoneTop, kind, pago }: { tail: TailPlan; span: string; zoneTop: number; kind: BubblePlan["kind"]; pago: boolean }) {
  const [c0, c1] = tail.col;
  const w = Math.max(1, c1 - c0);
  const bx = tail.baseX - c0;
  const tx = tail.tipX - c0;
  const drop = Math.max(0, tail.tipY - zoneTop);
  const fill = pago ? "var(--color-gold-soft)" : "var(--color-surface)";
  if (kind === "think") {
    const dots: [number, number][] = [
      [0.22, 9],
      [0.56, 6.5],
      [0.86, 4.5],
    ];
    return (
      <div aria-hidden className="pointer-events-none relative" style={{ gridColumn: span, gridRow: `${tail.rows[0]} / ${tail.rows[1]}` }}>
        <div className="absolute inset-x-0 top-0" style={{ bottom: `-${cq(drop)}` }}>
          {dots.map(([f, r]) => (
            <span
              key={f}
              className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-ink"
              style={{ left: `${((bx + (tx - bx) * f) / w) * 100}%`, top: `${f * 100}%`, width: cq(r * 2), height: cq(r * 2), background: fill }}
            />
          ))}
        </div>
      </div>
    );
  }
  const hw = kind === "shout" ? 8 : 9.5;
  const d = `M${bx - hw} 0 Q${bx - hw * 0.4} 52 ${tx} 100 Q${bx + hw * 0.6} 46 ${bx + hw} 0`;
  return (
    <div aria-hidden className="pointer-events-none relative" style={{ gridColumn: span, gridRow: `${tail.rows[0]} / ${tail.rows[1]}` }}>
      <div className="absolute inset-x-0" style={{ top: kind === "shout" ? "-2.5px" : "-2px", bottom: `-${cq(drop)}` }}>
        <svg viewBox={`0 0 ${w} 100`} preserveAspectRatio="none" className="block h-full w-full overflow-visible" focusable="false">
          <path d={d} fill={fill} stroke="var(--color-ink)" strokeWidth={kind === "shout" ? 2.5 : 2} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
    </div>
  );
}
