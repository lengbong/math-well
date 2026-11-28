"use client";
/**
 * 동류항 타일: x 타일(긴 막대)과 1 타일(작은 정사각형)로 일차식을 늘어놓는다.
 * - 타일을 끌어 옮기면 위의 식이 타일이 놓인 순서대로 다시 읽힌다(같은 종류가 이웃하면 하나의 항으로 합쳐짐).
 * - x 타일을 −x 타일 위에 놓으면 둘이 0이 되어 사라진다. x 타일과 1 타일은 합쳐지지 않는다.
 * - k(…) 묶음은 "괄호 풀기"로 안쪽 타일이 k번 복사된다(k가 음수면 뒤집혀서). 분배법칙.
 */
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import type { WidgetMeta, WidgetProps } from "@/content/types";
import { KitButton, Readout, Stage, Tex, WidgetFrame, clamp, useReportState, useStage, useStageDrag, withDefaults } from "@/widgets/kit";

export const meta: WidgetMeta = {
  title: "동류항 타일",
  description: "x 타일과 1 타일을 옮겨 동류항끼리 모으고, 반대 타일을 겹쳐 0을 만들고, 괄호를 풀어 일차식을 간단히 해요.",
  strand: "algebra",
  lab: true,
};

/**
 * params
 * - expr: 일차식 글. 항은 (정수)x, 정수, 정수(…) 묶음. 예 "3x+2-x+4", "2(x+3)-x", "-(x-2)+3". 기본 "2x+3-x+1"
 * - allowTidy: "끼리끼리 모으기" 버튼. 기본 true
 * - lock: true면 보기만
 *
 * onState: { tex, xCoef, constant, tiles, zeroPairs, groups, simplest }
 *   zeroPairs = 같은 종류의 + 타일과 − 타일이 함께 남아 있는지, simplest = 묶음이 없고 zeroPairs도 없음
 */
type Params = { expr?: string; allowTidy?: boolean; lock?: boolean };

export interface LikeTermTilesState {
  tex: string;
  xCoef: number;
  constant: number;
  tiles: number;
  zeroPairs: boolean;
  groups: number;
  simplest: boolean;
}

type Kind = "x" | "1";
interface Tile {
  id: number;
  kind: Kind;
  sign: 1 | -1;
  x: number;
  y: number;
  group?: number;
}
interface Group {
  id: number;
  k: number;
  x: number;
  y: number;
  w: number;
  h: number;
}
type Chunk = { type: "tiles"; tiles: Omit<Tile, "id" | "x" | "y">[] } | { type: "group"; k: number; inner: Omit<Tile, "id" | "x" | "y">[] };

/* ───────── 식 읽기 ───────── */

function parseExpr(src: string): Chunk[] | null {
  const s = src.replace(/\s+/g, "").replace(/−/g, "-").replace(/[a-z]/gi, "x");
  let i = 0;
  const chunks: Chunk[] = [];
  const readTerm = (sign: 1 | -1, inner: boolean): Chunk | null => {
    const m = /^(\d*)/.exec(s.slice(i))!;
    const digits = m[1];
    i += digits.length;
    const n = digits ? Number(digits) : 1;
    if (s[i] === "x") {
      i++;
      return { type: "tiles", tiles: Array.from({ length: n }, () => ({ kind: "x" as Kind, sign })) };
    }
    if (s[i] === "(" && !inner) {
      i++;
      const innerTiles: Omit<Tile, "id" | "x" | "y">[] = [];
      let first = true;
      while (i < s.length && s[i] !== ")") {
        let sg: 1 | -1 = 1;
        if (s[i] === "+" || s[i] === "-") {
          sg = s[i] === "-" ? -1 : 1;
          i++;
        } else if (!first) return null;
        first = false;
        const t = readTerm(sg, true);
        if (!t || t.type !== "tiles") return null;
        innerTiles.push(...t.tiles);
      }
      if (s[i] !== ")") return null;
      i++;
      return { type: "group", k: sign * n, inner: innerTiles };
    }
    if (!digits) return null;
    return { type: "tiles", tiles: Array.from({ length: n }, () => ({ kind: "1" as Kind, sign })) };
  };
  let first = true;
  while (i < s.length) {
    let sign: 1 | -1 = 1;
    if (s[i] === "+" || s[i] === "-") {
      sign = s[i] === "-" ? -1 : 1;
      i++;
    } else if (!first) return null;
    first = false;
    const t = readTerm(sign, false);
    if (!t) return null;
    chunks.push(t);
  }
  return chunks.length ? chunks : null;
}

/* ───────── 배치 ───────── */

const MAT_W = 64;
const MAT_H = 56;
const LINE_H = 18;
const XW = 5, XH = 15, OW = 5, GAP = 1.4, TERM_GAP = 3.2;
const baseline = (line: number) => MAT_H - 19 - line * LINE_H;
const lineOf = (y: number) => clamp(Math.round((baseline(0) - y) / LINE_H), 0, 2);
const sizeOf = (k: Kind) => (k === "x" ? [XW, XH] : [OW, OW]);

function flow(chunks: Chunk[], startId = 1): { tiles: Tile[]; groups: Group[] } {
  const tiles: Tile[] = [];
  const groups: Group[] = [];
  let id = startId;
  let cx = 2, line = 0;
  const width = (ts: { kind: Kind }[]) => ts.reduce((w, t) => w + sizeOf(t.kind)[0], 0) + Math.max(ts.length - 1, 0) * GAP;
  for (const ch of chunks) {
    const list = ch.type === "tiles" ? ch.tiles : ch.inner;
    const label = ch.type === "group" ? 7 : 0;
    const pad = ch.type === "group" ? 1.4 : 0;
    const w = label + width(list) + pad * 2;
    if (cx + w > MAT_W - 1 && cx > 2) {
      cx = 2;
      line = Math.min(line + 1, 2);
    }
    const B = baseline(line);
    let tx = cx + label + pad;
    const gid = ch.type === "group" ? id++ : undefined;
    for (const t of list) {
      tiles.push({ id: id++, kind: t.kind, sign: t.sign, x: tx, y: B, group: gid });
      tx += sizeOf(t.kind)[0] + GAP;
    }
    if (ch.type === "group") groups.push({ id: gid!, k: ch.k, x: cx + label, y: B - pad, w: w - label, h: XH + pad * 2 });
    cx += w + TERM_GAP;
  }
  return { tiles, groups };
}

/** 타일이 놓인 순서(줄, 왼쪽→오른쪽) */
const order = (a: { x: number; y: number }, b: { x: number; y: number }) => lineOf(a.y) - lineOf(b.y) || a.x - b.x;

function texOf(tiles: Tile[], groups: Group[]): string {
  type Item = { x: number; y: number; t?: Tile; g?: Group };
  const items: Item[] = [...tiles.filter((t) => t.group == null).map((t) => ({ x: t.x, y: t.y, t })), ...groups.map((g) => ({ x: g.x, y: g.y + 1.4, g }))].sort(order);
  const parts: string[] = [];
  let i = 0;
  const termTex = (kind: Kind, n: number) => (kind === "x" ? (n === 1 ? "x" : `${n}x`) : `${n}`);
  while (i < items.length) {
    const it = items[i];
    if (it.g) {
      const g = it.g;
      const inner = tiles.filter((t) => t.group === g.id).sort((a, b) => a.x - b.x);
      const innerTex = runs(inner).map((r, j) => `${r.sign < 0 ? (j ? " - " : "-") : j ? " + " : ""}${termTex(r.kind, r.n)}`).join("");
      const kAbs = Math.abs(g.k);
      const sign = g.k < 0 ? (parts.length ? " - " : "-") : parts.length ? " + " : "";
      parts.push(`${sign}${kAbs === 1 ? "" : kAbs}(${innerTex})`);
      i++;
      continue;
    }
    let j = i;
    const t0 = it.t!;
    while (j < items.length && items[j].t && items[j].t!.kind === t0.kind && items[j].t!.sign === t0.sign) j++;
    const n = j - i;
    const sign = t0.sign < 0 ? (parts.length ? " - " : "-") : parts.length ? " + " : "";
    parts.push(`${sign}${termTex(t0.kind, n)}`);
    i = j;
  }
  return parts.length ? parts.join("") : "0";
}

function runs(ts: Tile[]) {
  const out: { kind: Kind; sign: number; n: number }[] = [];
  for (const t of ts) {
    const last = out[out.length - 1];
    if (last && last.kind === t.kind && last.sign === t.sign) last.n++;
    else out.push({ kind: t.kind, sign: t.sign, n: 1 });
  }
  return out;
}

function texSimplified(xc: number, c: number) {
  const xs = xc === 0 ? "" : xc === 1 ? "x" : xc === -1 ? "-x" : `${xc}x`;
  if (!xs) return `${c}`;
  if (c === 0) return xs;
  return `${xs} ${c < 0 ? "-" : "+"} ${Math.abs(c)}`;
}

/* ───────── 위젯 ───────── */

export default function LikeTermTiles({ params, onState }: WidgetProps<Params, LikeTermTilesState>) {
  const p = withDefaults(params, { expr: "2x+3-x+1", allowTidy: true, lock: false });
  const [initial] = useState(() => flow(parseExpr(p.expr) ?? parseExpr("2x+3-x+1")!));
  const [tiles, setTiles] = useState<Tile[]>(initial.tiles);
  const [groups, setGroups] = useState<Group[]>(initial.groups);
  const [msg, setMsg] = useState<{ text: string; tone: "good" | "bad" | "soft" } | null>(null);
  const [flashes, setFlashes] = useState<{ id: number; x: number; y: number }[]>([]);
  const nextId = useRef(1000);
  const locked = p.lock;

  const groupMul = (t: Tile) => (t.group == null ? 1 : groups.find((g) => g.id === t.group)?.k ?? 1);
  const xCoef = tiles.reduce((s, t) => s + (t.kind === "x" ? t.sign * groupMul(t) : 0), 0);
  const constant = tiles.reduce((s, t) => s + (t.kind === "1" ? t.sign * groupMul(t) : 0), 0);
  const free = tiles.filter((t) => t.group == null);
  const has = (k: Kind, sg: number) => free.some((t) => t.kind === k && t.sign === sg);
  const zeroPairs = (has("x", 1) && has("x", -1)) || (has("1", 1) && has("1", -1));
  const simplest = groups.length === 0 && !zeroPairs;
  const tex = texOf(tiles, groups);

  useReportState(onState, { tex, xCoef, constant, tiles: free.length, zeroPairs, groups: groups.length, simplest });

  useEffect(() => {
    if (!flashes.length) return;
    const t = setTimeout(() => setFlashes([]), 700);
    return () => clearTimeout(t);
  }, [flashes]);

  const cancelPair = (a: Tile, b: Tile) => {
    setTiles((ts) => ts.filter((t) => t.id !== a.id && t.id !== b.id));
    setFlashes((f) => [...f, { id: nextId.current++, x: b.x + sizeOf(b.kind)[0] / 2, y: b.y + sizeOf(b.kind)[1] / 2 }]);
    setMsg({ text: a.kind === "x" ? "x와 −x가 만나 0이 됐어요" : "1과 −1이 만나 0이 됐어요", tone: "good" });
  };

  const overlapArea = (a: { x: number; y: number; kind: Kind }, b: Tile) => {
    const [aw, ah] = sizeOf(a.kind), [bw, bh] = sizeOf(b.kind);
    const ox = Math.min(a.x + aw, b.x + bw) - Math.max(a.x, b.x);
    const oy = Math.min(a.y + ah, b.y + bh) - Math.max(a.y, b.y);
    return ox > 0 && oy > 0 ? (ox * oy) / Math.min(aw * ah, bw * bh) : 0;
  };

  /** 끌어 놓았을 때 */
  const drop = (id: number, x: number, y: number, start: { x: number; y: number }) => {
    const me = tiles.find((t) => t.id === id);
    if (!me) return;
    const [w] = sizeOf(me.kind);
    const nx = clamp(x, 0.5, MAT_W - w - 0.5);
    const cand = { x: nx, y, kind: me.kind };
    const hit = free.filter((t) => t.id !== id).map((t) => ({ t, a: overlapArea(cand, t) })).filter((h) => h.a > 0.25).sort((m, n) => n.a - m.a)[0]?.t;
    if (hit) {
      if (hit.kind === me.kind && hit.sign !== me.sign) return cancelPair(me, hit);
      if (hit.kind !== me.kind) {
        setMsg({ text: "x 타일과 1 타일은 종류가 달라서 하나로 합칠 수 없어요", tone: "bad" });
        return setTiles((ts) => ts.map((t) => (t.id === id ? { ...t, x: start.x, y: start.y } : t)));
      }
      // 같은 타일: 옆에 붙인다
      const bx = clamp(hit.x + sizeOf(hit.kind)[0] + GAP, 0.5, MAT_W - w - 0.5);
      setMsg(null);
      return setTiles((ts) => ts.map((t) => (t.id === id ? { ...t, x: bx, y: hit.y } : t)));
    }
    setMsg(null);
    setTiles((ts) => ts.map((t) => (t.id === id ? { ...t, x: nx, y: baseline(lineOf(y)) } : t)));
  };

  const move = (id: number, x: number, y: number) => setTiles((ts) => ts.map((t) => (t.id === id ? { ...t, x, y } : t)));

  /** 키보드: Enter = 반대 타일과 짝지어 없애기 */
  const pairByKey = (id: number) => {
    const me = free.find((t) => t.id === id);
    if (!me) return;
    const opp = free.find((t) => t.kind === me.kind && t.sign !== me.sign);
    if (opp) cancelPair(me, opp);
    else setMsg({ text: "짝지을 반대 타일이 없어요", tone: "soft" });
  };

  const expand = () => {
    if (!groups.length) return;
    // 지금 순서대로 다시 늘어놓되, 묶음 자리에 안쪽 타일을 k번(음수면 뒤집어) 넣는다
    type Item = { x: number; y: number; t?: Tile; g?: Group };
    const items: Item[] = [...free.map((t) => ({ x: t.x, y: t.y, t })), ...groups.map((g) => ({ x: g.x, y: g.y + 1.4, g }))].sort(order);
    const chunks: Chunk[] = [];
    for (const it of items) {
      if (it.t) chunks.push({ type: "tiles", tiles: [{ kind: it.t.kind, sign: it.t.sign }] });
      else {
        const g = it.g!;
        const inner = tiles.filter((t) => t.group === g.id).sort((a, b) => a.x - b.x);
        const sg = g.k < 0 ? -1 : 1;
        for (let r = 0; r < Math.abs(g.k); r++)
          for (const run of runs(inner))
            chunks.push({ type: "tiles", tiles: Array.from({ length: run.n }, () => ({ kind: run.kind, sign: (run.sign * sg) as 1 | -1 })) });
      }
    }
    // 이웃한 같은 타일은 한 덩어리로
    const merged: Chunk[] = [];
    for (const c of chunks) {
      const last = merged[merged.length - 1];
      if (c.type === "tiles" && last?.type === "tiles" && last.tiles[0].kind === c.tiles[0].kind && last.tiles[0].sign === c.tiles[0].sign) last.tiles.push(...c.tiles);
      else merged.push(c);
    }
    const f = flow(merged, nextId.current);
    nextId.current += f.tiles.length + 1;
    setTiles(f.tiles);
    setGroups([]);
    setMsg({ text: groups.some((g) => g.k < 0) ? "음수를 곱하니 안쪽 타일이 모두 뒤집혔어요" : "괄호 안의 항마다 똑같이 곱해졌어요", tone: "soft" });
  };

  const tidy = () => {
    const by = (k: Kind, sg: number) => free.filter((t) => t.kind === k && t.sign === sg).map((t) => ({ kind: t.kind, sign: t.sign }));
    const chunks: Chunk[] = [];
    for (const [k, sg] of [["x", 1], ["x", -1], ["1", 1], ["1", -1]] as const) {
      const list = by(k, sg);
      if (list.length) chunks.push({ type: "tiles", tiles: list });
    }
    const ordered: Chunk[] = [...chunks];
    // 묶음이 남아 있으면 맨 뒤에 그대로
    const f = flow(ordered, nextId.current);
    nextId.current += f.tiles.length + 1;
    const keepGroups = groups.length ? flowGroupsAfter(f.tiles, groups, tiles) : { tiles: [], groups: [] };
    setTiles([...f.tiles, ...keepGroups.tiles]);
    setGroups(keepGroups.groups);
    setMsg({ text: "같은 종류끼리 모았어요. 이제 반대 타일을 겹쳐 보세요", tone: "soft" });
  };

  const reset = () => {
    setTiles(initial.tiles);
    setGroups(initial.groups);
    setMsg(null);
  };

  const changed = tiles !== initial.tiles || groups !== initial.groups;

  return (
    <WidgetFrame
      hint={locked ? undefined : "타일을 끌어 옮겨 보세요. 반대 타일 위에 놓으면?"}
      readout={
        <>
          <Readout tone="algebra">
            <Tex>{tex}</Tex>
          </Readout>
          {simplest && (
            <Readout tone="good" emphasis>
              가장 간단히 하면 <Tex>{texSimplified(xCoef, constant)}</Tex>
            </Readout>
          )}
          {msg && (
            <Readout tone={msg.tone} emphasis={msg.tone !== "soft"}>
              {msg.text}
            </Readout>
          )}
        </>
      }
      controls={
        locked ? undefined : (
          <div className="flex flex-wrap gap-2">
            {groups.length > 0 && (
              <KitButton variant="primary" tone="algebra" onClick={expand}>
                괄호 풀기
              </KitButton>
            )}
            {p.allowTidy && (
              <KitButton onClick={tidy} disabled={free.length < 2}>
                끼리끼리 모으기
              </KitButton>
            )}
            <KitButton variant="ghost" onClick={reset} disabled={!changed}>
              처음으로
            </KitButton>
          </div>
        )
      }
    >
      <style href="mathwell-like-term-tiles" precedence="default">
        {`@keyframes mw-ltt-pop{from{opacity:1;transform:translateY(0)}to{opacity:0;transform:translateY(-14px)}}`}
      </style>
      <Stage xMin={0} xMax={MAT_W} yMin={0} yMax={MAT_H} padding={4} maxHeight={400} label={`타일 판: ${tex.replace(/\\/g, "")}`}>
        <Mat />
        {groups.map((g) => (
          <GroupFrame key={g.id} g={g} />
        ))}
        {tiles.map((t) => (
          <TileView
            key={t.id}
            t={t}
            draggable={!locked && t.group == null}
            onMove={move}
            onDrop={drop}
            onPair={pairByKey}
          />
        ))}
        {flashes.map((f) => (
          <Flash key={f.id} x={f.x} y={f.y} />
        ))}
      </Stage>
    </WidgetFrame>
  );
}

/** 모으기 때 남은 묶음을 셋째 줄에 둔다 */
function flowGroupsAfter(placed: Tile[], groups: Group[], all: Tile[]) {
  const line = Math.min(2, Math.max(0, ...placed.map((t) => lineOf(t.y))) + 1);
  let cx = 2;
  const outT: Tile[] = [];
  const outG: Group[] = [];
  for (const g of groups) {
    const inner = all.filter((t) => t.group === g.id).sort((a, b) => a.x - b.x);
    const dx = cx + 7 - g.x;
    const dy = baseline(line) - 1.4 - g.y;
    outG.push({ ...g, x: g.x + dx, y: g.y + dy });
    for (const t of inner) outT.push({ ...t, x: t.x + dx, y: t.y + dy });
    cx += 7 + g.w + TERM_GAP;
  }
  return { tiles: outT, groups: outG };
}

/* ───────── 그림 ───────── */

function Mat() {
  const s = useStage();
  return (
    <g>
      <rect x={s.sx(0)} y={s.sy(MAT_H)} width={MAT_W * s.unitX} height={MAT_H * s.unitY} rx={10} className="fill-sunken" />
      {[0, 1, 2].map((l) => (
        <line key={l} x1={s.sx(1)} x2={s.sx(MAT_W - 1)} y1={s.sy(baseline(l) - 0.6)} y2={s.sy(baseline(l) - 0.6)} className="stroke-line" strokeWidth={1.5} strokeDasharray="4 5" />
      ))}
    </g>
  );
}

function GroupFrame({ g }: { g: Group }) {
  const s = useStage();
  const u = s.unitX;
  const X = s.sx(g.x), Y = s.sy(g.y + g.h), W = g.w * u, H = g.h * u;
  const k = Math.abs(g.k);
  const label = `${g.k < 0 ? "−" : ""}${k === 1 ? "" : k}`;
  return (
    <g>
      <text x={X - 1.2 * u} y={Y + H * 0.62} textAnchor="end" fontSize={Math.max(14, 4.6 * u)} fontWeight={700} className="fill-strand-algebra">
        {label}
        {label && "×"}
      </text>
      <rect x={X} y={Y} width={W} height={H} rx={2 * u} className="fill-surface stroke-strand-algebra" strokeWidth={2} strokeDasharray="6 4" />
    </g>
  );
}

function Flash({ x, y }: { x: number; y: number }) {
  const s = useStage();
  return (
    <text x={s.sx(x)} y={s.sy(y)} textAnchor="middle" dominantBaseline="central" fontSize={6 * s.unitX} fontWeight={800} className="fill-good" style={{ animation: "mw-ltt-pop 0.7s ease-out forwards" }}>
      0
    </text>
  );
}

function TileView({
  t,
  draggable,
  onMove,
  onDrop,
  onPair,
}: {
  t: Tile;
  draggable: boolean;
  onMove: (id: number, x: number, y: number) => void;
  onDrop: (id: number, x: number, y: number, start: { x: number; y: number }) => void;
  onPair: (id: number) => void;
}) {
  const s = useStage();
  const u = s.unitX;
  const start = useRef({ x: t.x, y: t.y });
  const [w, h] = sizeOf(t.kind);
  const drag = useStageDrag<SVGGElement>({
    disabled: !draggable,
    onStart: () => {
      start.current = { x: t.x, y: t.y };
    },
    onMove: ({ delta }) => {
      onMove(t.id, clamp(start.current.x + delta[0], 0, MAT_W - w), clamp(start.current.y + delta[1], 0, MAT_H - h));
    },
    onEnd: ({ delta }, cancelled) => {
      if (cancelled) return onMove(t.id, start.current.x, start.current.y);
      onDrop(t.id, start.current.x + delta[0], clamp(start.current.y + delta[1], 0, MAT_H - h), start.current);
    },
  });
  const key = (e: KeyboardEvent) => {
    if (!draggable) return;
    const step = e.shiftKey ? 6 : 2;
    const mv: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, LINE_H], ArrowDown: [0, -LINE_H] };
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onPair(t.id);
    } else if (mv[e.key]) {
      e.preventDefault();
      const [dx, dy] = mv[e.key];
      onDrop(t.id, t.x + dx, clamp(t.y + dy, 0, MAT_H - h), { x: t.x, y: t.y });
    }
  };
  const X = s.sx(t.x), Y = s.sy(t.y + h), W = w * u, H = h * u;
  const neg = t.sign < 0;
  const name = `${neg ? "−" : ""}${t.kind === "x" ? "x" : "1"}`;
  const pad = Math.max(1.2 * u, (44 - Math.min(W, H)) / 2); // 잡는 영역을 44px 가까이
  return (
    <g
      {...drag.bind}
      tabIndex={draggable ? 0 : undefined}
      role={draggable ? "button" : undefined}
      aria-label={draggable ? `${name} 타일. 화살표로 옮기고 Enter로 반대 타일과 짝지어 없애요` : `${name} 타일`}
      onKeyDown={key}
      className={`${draggable ? "mw-draggable cursor-grab outline-none [&:focus-visible>.ring]:opacity-100" : ""}`}
      style={{ opacity: drag.dragging ? 0.85 : 1 }}
    >
      <rect x={X - pad} y={Y - pad} width={W + pad * 2} height={H + pad * 2} fill="transparent" />
      <rect className="ring stroke-brand opacity-0" x={X - 3} y={Y - 3} width={W + 6} height={H + 6} rx={4} fill="none" strokeWidth={2} />
      <rect
        x={X}
        y={Y}
        width={W}
        height={H}
        rx={Math.min(W, H) * 0.15}
        className={neg ? (t.kind === "x" ? "fill-bad-soft stroke-bad" : "fill-bad-soft stroke-bad") : t.kind === "x" ? "fill-strand-algebra stroke-strand-algebra" : "fill-gold stroke-gold"}
        strokeWidth={1.6}
        strokeDasharray={neg ? "4 2" : undefined}
      />
      <text
        x={X + W / 2}
        y={Y + H / 2}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={Math.min(W * 0.62, 18)}
        fontWeight={700}
        fontStyle={t.kind === "x" ? "italic" : undefined}
        fontFamily={t.kind === "x" ? "KaTeX_Math, 'Times New Roman', serif" : undefined}
        className={neg ? "fill-bad" : "fill-surface"}
        pointerEvents="none"
      >
        {name}
      </text>
    </g>
  );
}
