"use client";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { Pago } from "@/story";
import { gradeIndex, gradeOf, strandOf } from "@/content/curriculum";
import type { Concept } from "@/content/types";
import { NODE_STATE_LABEL, type NodeState } from "@/lib/recommend";
import { Gem } from "./Gem";
import { edgePath, type MapLayout } from "./layout";
import type { ScrollReq } from "./MapList";
import { spotlight } from "./spotlight";
import { StoneWall } from "./StoneWall";
import { STRAND_CLASS, nodeClass } from "./strandStyle";
import { LAMP_GLOW, WELL_PALETTE, stratumColor } from "./wellPalette";

interface Props {
  layout: MapLayout;
  concepts: Concept[];
  states: Map<string, NodeState>;
  selected: string | null;
  rootIds: Set<string>;
  nextIds: Set<string>;
  /** 검색 중이면 맞는 개념 id, 아니면 null */
  matchIds: Set<string> | null;
  edgeMode: "all" | "focus";
  compact: boolean;
  onSelect: (id: string) => void;
  onClear: () => void;
  /** 바뀔 때마다 해당 노드가 보이도록 지도 상자 안에서 스크롤한다(n은 같은 id를 다시 요청할 때 쓰는 번호) */
  scrollReq: ScrollReq | null;
  /** 지도 상자 오른쪽을 덮고 있는 패널의 폭(px). 그만큼 오른쪽에 여유 공간을 둔다 */
  occludeRight: number;
  /** 파고가 서 있는 개념(오늘 파 볼 곳) */
  pagoId: string | null;
}

/** 우물 바닥 물결(한 물결 28px). h는 고인 물의 깊이 */
function footWave(w: number, h: number) {
  const n = Math.ceil(w / 28) + 1;
  return `M0 7${" q7 -2.6 14 0 t14 0".repeat(n)}V${h}H0Z`;
}

type EdgeKind = "root" | "next" | "hover" | "normal";

export function MapCanvas({
  layout,
  concepts,
  states,
  selected,
  rootIds,
  nextIds,
  matchIds,
  edgeMode,
  compact,
  onSelect,
  onClear,
  scrollReq,
  occludeRight,
  pagoId,
}: Props) {
  const refs = useRef(new Map<string, HTMLButtonElement>());
  const rootRef = useRef<HTMLDivElement>(null);
  const [focusId, setFocusId] = useState<string | null>(null);

  const edges = useMemo(() => {
    const out: { key: string; d: string; p: string; c: string }[] = [];
    for (const c of concepts) {
      const cb = layout.nodes.get(c.id);
      if (!cb) continue;
      for (const p of c.prereqs) {
        const pb = layout.nodes.get(p);
        if (pb) out.push({ key: `${p}>${c.id}`, d: edgePath(pb, cb), p, c: c.id });
      }
    }
    return out;
  }, [concepts, layout]);

  // 아무것도 고르지 않았을 때 마우스를 올린 개념의 바로 위아래 선을 미리 보여 준다
  const [hoverId, setHoverId] = useState<string | null>(null);
  const kindOf = (e: { p: string; c: string }): EdgeKind => {
    if (!selected) return hoverId && (e.p === hoverId || e.c === hoverId) ? "hover" : "normal";
    if (e.p === selected && nextIds.has(e.c)) return "next";
    if ((e.c === selected || rootIds.has(e.c)) && rootIds.has(e.p)) return "root";
    return "normal";
  };
  const classified = edges.map((e) => ({ ...e, kind: kindOf(e) }));
  const normal = classified.filter((e) => e.kind === "normal");
  const strong = classified.filter((e) => e.kind !== "normal");

  // 키보드 이동 순서: 위 띠부터, 같은 띠에서는 왼쪽부터
  const ordered = useMemo(
    () =>
      [...layout.nodes.values()].sort((a, b) => a.y - b.y || a.x - b.x),
    [layout],
  );
  const tabId = (focusId && layout.nodes.has(focusId) ? focusId : null) ?? (selected && layout.nodes.has(selected) ? selected : null) ?? ordered[0]?.id;

  const spotDone = useRef(-1);
  useEffect(() => {
    const box = scrollReq && layout.nodes.get(scrollReq.id);
    const sc = rootRef.current?.parentElement;
    if (!box || !sc || !scrollReq) return;
    const visW = sc.clientWidth - occludeRight;
    const visH = sc.clientHeight;
    let left = sc.scrollLeft;
    let top = sc.scrollTop;
    if (scrollReq.center) {
      left = box.x + box.w / 2 - (visW + layout.gutter) / 2;
      top = box.y + box.h / 2 - (visH + layout.header) / 2;
    } else {
      if (box.x - layout.gutter < left) left = box.x - layout.gutter - 12;
      else if (box.x + box.w > left + visW) left = box.x + box.w - visW + 12;
      if (box.y - layout.header < top) top = box.y - layout.header - 12;
      else if (box.y + box.h > top + visH) top = box.y + box.h - visH + 12;
    }
    // 처음 열 때(n = 0) · 보기를 바꿔 자리만 잡을 때(passive) · 움직임 줄이기를 켠 때는 바로, 그 밖에는 부드럽게
    const smooth = scrollReq.n > 0 && !scrollReq.passive && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    sc.scrollTo({ left: Math.max(0, left), top: Math.max(0, top), behavior: smooth ? "smooth" : "auto" });
    // "내 자리로": 요청마다 한 번만 반짝인다(같은 요청으로 다시 맞출 때는 그대로)
    if (scrollReq.spot && spotDone.current !== scrollReq.n) {
      spotDone.current = scrollReq.n;
      const el = refs.current.get(scrollReq.id);
      if (el) spotlight(el);
    }
    // occludeRight가 바뀌어도(패널이 열려도) 같은 요청이면 다시 맞춘다
  }, [scrollReq, layout, occludeRight]);

  const move = (id: string, e: KeyboardEvent) => {
    const cur = layout.nodes.get(id);
    if (!cur) return;
    let target: string | undefined;
    const i = ordered.findIndex((n) => n.id === id);
    if (e.key === "ArrowRight") target = ordered[i + 1]?.id;
    else if (e.key === "ArrowLeft") target = ordered[i - 1]?.id;
    else if (e.key === "Home") target = ordered[0]?.id;
    else if (e.key === "End") target = ordered[ordered.length - 1]?.id;
    else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      const down = e.key === "ArrowDown";
      const cx = cur.x + cur.w / 2;
      let best = Infinity;
      for (const n of ordered) {
        const dy = down ? n.y - cur.y : cur.y - n.y;
        if (dy <= 1) continue;
        const score = dy * 3 + Math.abs(n.x + n.w / 2 - cx);
        if (score < best) {
          best = score;
          target = n.id;
        }
      }
    } else if (e.key === "Escape") {
      onClear();
      return;
    } else return;
    e.preventDefault();
    if (target) {
      setFocusId(target);
      refs.current.get(target)?.focus();
    }
  };

  const dimmed = (id: string) => {
    if (matchIds && !matchIds.has(id)) return true;
    if (selected && id !== selected && !rootIds.has(id) && !nextIds.has(id)) return true;
    return false;
  };

  const { width: W, height: H, gutter, header, wall, foot } = layout;

  return (
    <div ref={rootRef} className="relative" style={{ width: W + occludeRight, height: H }}>
      {/* 지층(학년 띠): 아래로 갈수록 물빛이 짙어진다 */}
      {layout.bands.map((b) => (
        <div
          key={b.grade}
          className="absolute left-0 border-t border-brand-deep/10"
          style={{ top: b.y, height: b.h, width: W, background: stratumColor(gradeIndex(b.grade)) }}
          aria-hidden
        />
      ))}
      {/* 갈래 사이 세로선 */}
      {layout.lanes.slice(1).map((l) => (
        <div
          key={l.strand}
          className="absolute border-l border-dashed border-ink-faint/30"
          style={{ left: l.x, top: header, height: H - header - foot }}
          aria-hidden
        />
      ))}
      {/* 우물 바닥: 고인 물 */}
      <svg className="absolute left-0" style={{ top: H - foot }} width={W} height={foot} aria-hidden>
        <defs>
          <linearGradient id="mw-map-foot" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" style={{ stopColor: WELL_PALETTE.waterTop }} />
            <stop offset="1" style={{ stopColor: WELL_PALETTE.waterDeep }} />
          </linearGradient>
        </defs>
        <rect width={W} height={foot} style={{ fill: stratumColor(6) }} />
        <path d={footWave(W, foot)} fill="url(#mw-map-foot)" />
      </svg>
      {/* 오른쪽 돌벽 */}
      <div className="absolute border-l border-ink-faint/40" style={{ left: W - wall, top: header, width: wall, height: H - header }} aria-hidden>
        <StoneWall className="block" />
      </div>

      <svg className="pointer-events-none absolute top-0 left-0" width={W} height={H} aria-hidden>
        {edgeMode === "all" && (
          <g fill="none" className={selected || matchIds ? "stroke-line" : "stroke-ink-faint"} strokeWidth={1} opacity={selected || matchIds ? 0.6 : 0.4}>
            {normal.map((e) => (
              <path key={e.key} d={e.d} />
            ))}
          </g>
        )}
      </svg>
      {/* 강조한 선은 노드 위에 그려서 사이에 낀 노드에 가려지지 않게 한다 */}
      <svg className="pointer-events-none absolute top-0 left-0 z-[12]" width={W} height={H} aria-hidden>
        <g fill="none" strokeLinecap="round">
          {strong.map((e) =>
            e.kind === "root" ? (
              <path key={e.key} d={e.d} className="stroke-brand-deep" strokeWidth={2} />
            ) : e.kind === "next" ? (
              <path key={e.key} d={e.d} className="stroke-gold" strokeWidth={2} strokeDasharray="5 4" />
            ) : (
              <path key={e.key} d={e.d} className="stroke-brand" strokeWidth={1.5} opacity={0.8} />
            ),
          )}
        </g>
      </svg>

      {/* 갈래 머리(위에 붙어 있음) = 우물 입구의 테두리 */}
      <div
        className="sticky top-0 z-20 flex bg-paper/95 backdrop-blur"
        style={{ height: header, width: W, borderBottom: `5px solid ${WELL_PALETTE.stone}` }}
      >
        <div className="sticky left-0 z-10 shrink-0 overflow-hidden" style={{ width: gutter }} aria-hidden>
          <StoneWall className="block" />
        </div>
        {layout.lanes.map((l) => {
          const s = strandOf(l.strand);
          return (
            <div key={l.strand} className="flex shrink-0 items-center justify-center gap-1.5 px-1 text-xs font-semibold text-ink-soft" style={{ width: l.w }}>
              <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${STRAND_CLASS[l.strand].dot}`} aria-hidden />
              <span className="truncate">{s.label}</span>
            </div>
          );
        })}
      </div>

      {/* 왼쪽 돌벽과 학년 이름(왼쪽에 붙어 있음) */}
      <div className="sticky left-0 z-[15] border-r border-ink-faint/40" style={{ width: gutter, height: H - header }} aria-hidden>
        <StoneWall className="absolute inset-0 block" />
        {layout.bands.map((b) => {
          const g = gradeOf(b.grade);
          return (
            <div key={b.grade} className="absolute left-0 flex items-center justify-center" style={{ top: b.y - header, height: b.h, width: gutter }}>
              <span
                className={`flex flex-col items-center rounded-md bg-surface/95 leading-tight shadow-sm ${compact ? "px-1 py-0.5" : "px-1.5 py-1"}`}
              >
                <span className={`font-bold text-ink ${compact ? "text-xs" : "text-sm"}`}>{g.short}</span>
                {!compact && <span className="text-[0.65rem] text-ink-soft">{g.school}</span>}
              </span>
            </div>
          );
        })}
      </div>

      {/* 개념 노드 */}
      {concepts.map((c) => {
        const box = layout.nodes.get(c.id);
        if (!box) return null;
        const state = states.get(c.id) ?? "soon";
        const isSel = c.id === selected;
        const dim = dimmed(c.id);
        const isPago = c.id === pagoId;
        return (
          <button
            key={c.id}
            ref={(el) => {
              if (el) refs.current.set(c.id, el);
              else refs.current.delete(c.id);
            }}
            type="button"
            data-pago={isPago || undefined}
            tabIndex={c.id === tabId ? 0 : -1}
            aria-pressed={isSel}
            aria-label={`${gradeOf(c.grade).short} ${strandOf(c.strand).label}: ${c.title}, ${NODE_STATE_LABEL[state]}${
              isPago ? ", 파고가 고른 오늘의 개념" : ""
            }`}
            title={c.title}
            onClick={() => {
              setFocusId(c.id);
              onSelect(c.id);
            }}
            onFocus={() => setFocusId(c.id)}
            onMouseEnter={() => setHoverId(c.id)}
            onMouseLeave={() => setHoverId((h) => (h === c.id ? null : h))}
            onKeyDown={(e) => move(c.id, e)}
            className={`mw-node absolute z-10 flex items-center justify-center gap-1 rounded-lg px-1.5 text-center text-[0.72rem] leading-[1.2] transition-shadow duration-150 ${nodeClass(
              c.strand,
              state,
            )} ${isSel ? `z-[11] shadow-card ring-2 ring-offset-2 ring-offset-paper ${STRAND_CLASS[c.strand].ring}` : ""} ${
              matchIds?.has(c.id) ? "shadow-card" : ""
            } ${isPago ? (compact ? "pr-6" : "pr-7") : ""}`}
            style={{
              left: box.x,
              top: box.y,
              width: box.w,
              height: box.h,
              // 파고의 헤드램프가 비추는 칸
              ...(isPago && !isSel && !dim ? { boxShadow: LAMP_GLOW } : null),
            }}
          >
            <Gem strand={c.strand} state={state} size={compact ? 10 : 12} />
            <span className="line-clamp-2 min-w-0 break-keep">{c.title}</span>
            {isPago && (
              <span className="pointer-events-none absolute top-1/2 right-0.5 -translate-y-1/2" aria-hidden>
                <Pago size={compact ? 22 : 26} mood="happy" pose="point" />
              </span>
            )}
            {/* 흐리게: 투명도 대신 덮개를 씌워 뒤의 선이 비치지 않게 한다 */}
            {dim && <span className="pointer-events-none absolute -inset-px rounded-lg bg-paper/75" aria-hidden />}
          </button>
        );
      })}
    </div>
  );
}
