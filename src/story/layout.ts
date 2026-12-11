/**
 * 만화 한 칸의 배치(그림 없이 계산만 — 단위 테스트 대상).
 *
 * 칸의 그림 좌표는 가로 400 × 세로 300(4:3). 사람은 아래 가장자리에서 허리가 잘리고,
 * 말풍선은 그림 위쪽 "말풍선 자리"(가장 높은 머리보다 위)에만 놓는다 → 얼굴을 가리지 않는다.
 * 말풍선 자리는 HTML 격자로 짜고, 격자의 칸 경계를 그림 좌표와 같은 비율(fr)로 맞춘다.
 */
import type { ActorId, ComicActor, ComicLine, ComicPanel, Mood, Pose } from "@/content/types";
import { figureMetrics, type Look } from "./cast";
import { arrangeItems, type ItemSpot } from "./props-data";

export const ART_W = 400;
export const ART_H = 300;

/** 그림 단위 → 칸 너비 기준 길이(cqw) */
export const cq = (u: number) => `${Math.round(u * (100 / ART_W) * 1000) / 1000}cqw`;

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/* ───────── 글 너비 어림(한글 한 글자 = 1) ───────── */

// KaTeX 글자는 둘레 글자의 1.21배 크기로 그려진다 — 아래 수는 그것까지 셈한 둘레 글자 기준 너비
const OPS = new Set(["+", "-", "=", "<", ">", "\u2212", "\u00d7", "\u00f7", "\u2260", "\u2264", "\u2265"]);
const OP_CMDS = /^\\(neq|ne|le|leq|ge|geq|lt|gt|times|div|pm|mp|cdot|approx|equiv|sim|to|rightarrow|Rightarrow|leftarrow|iff|in|notin|subset|subseteq|cup|cap)$/;
const SPACE_CMDS: Record<string, number> = { "\\,": 0.17, "\\:": 0.22, "\\;": 0.28, "\\ ": 0.3, "\\quad": 1, "\\qquad": 2, "\\!": 0 };
const FUNC_CMDS = /^\\(sin|cos|tan|log|ln|lim|max|min|exp|det|sec|csc|cot)$/;

/** 글자 하나의 너비 */
const charWidth = (ch: string) =>
  /[\u1100-\u11ff\u3130-\u318f\uac00-\ud7a3\u4e00-\u9fff]/.test(ch) ? 1 : ch === " " ? 0.3 : /[A-Za-z0-9]/.test(ch) ? 0.58 : /[.,!?·:;'"()[\]~\-]/.test(ch) ? 0.35 : 0.8;

/** { … } 묶음 하나를 읽는다(괄호가 없으면 한 글자/명령) → [내용, 다음 위치] */
function group(tex: string, i: number): [string, number] {
  while (tex[i] === " ") i++;
  if (tex[i] === "{") {
    let depth = 0;
    for (let j = i; j < tex.length; j++) {
      if (tex[j] === "{") depth++;
      else if (tex[j] === "}" && --depth === 0) return [tex.slice(i + 1, j), j + 1];
    }
    return [tex.slice(i + 1), tex.length];
  }
  if (tex[i] === "\\") {
    const m = /^\\([a-zA-Z]+|.)/.exec(tex.slice(i));
    return [m ? m[0] : "\\", i + (m ? m[0].length : 1)];
  }
  return [tex[i] ?? "", i + 1];
}

/** 수식이 차지할 너비(한글 한 글자 = 1, 아주 대강). 분수는 위·아래 중 긴 쪽, 첨자는 작게 */
export function mathWidth(tex: string): number {
  let w = 0;
  let i = 0;
  while (i < tex.length) {
    const ch = tex[i];
    if (ch === "^" || ch === "_") {
      const [g, j] = group(tex, i + 1);
      w += mathWidth(g) * 0.7;
      i = j;
    } else if (ch === "{") {
      const [g, j] = group(tex, i);
      w += mathWidth(g);
      i = j;
    } else if (ch === "}" || ch === "&") {
      i++;
    } else if (ch === "\\") {
      const [cmd, j] = group(tex, i);
      i = j;
      if (/^\\[dt]?frac$/.test(cmd)) {
        const [a, k] = group(tex, i);
        const [b, l] = group(tex, k);
        w += Math.max(mathWidth(a), mathWidth(b)) * 0.75 + 0.2;
        i = l;
      } else if (cmd === "\\sqrt") {
        const [a, k] = group(tex, i);
        w += mathWidth(a) + 0.7;
        i = k;
      } else if (/^\\(text|mathrm|textbf|mathbf|operatorname)$/.test(cmd)) {
        const [a, k] = group(tex, i);
        for (const c of a) w += charWidth(c);
        i = k;
      } else if (/^\\(left|right|displaystyle|bigl|bigr|Bigl|Bigr)$/.test(cmd)) {
        // 크기·괄호 짝 명령은 다음 기호에 맡긴다
      } else if (cmd in SPACE_CMDS) w += SPACE_CMDS[cmd];
      else if (OP_CMDS.test(cmd)) w += 1.5;
      else if (FUNC_CMDS.test(cmd)) w += (cmd.length - 1) * 0.55 + 0.2;
      else w += 0.65;
    } else if (ch === " ") {
      i++;
    } else {
      // 맨 앞·여는 괄호·연산 기호 뒤의 -는 부호(양옆 여백 없음)
      const unary = (ch === "-" || ch === "\u2212") && /^$|[-+=<>(,[{\u2212]$/.test(tex.slice(0, i).trimEnd().slice(-1));
      w += unary ? 0.95 : OPS.has(ch) ? 1.5 : ch === "," ? 0.5 : /[()[\]|]/.test(ch) ? 0.45 : 0.62;
      i++;
    }
  }
  return w;
}

/** 말풍선 글의 너비 어림(한글 한 글자 = 1). 수식은 그려질 너비로, 라틴 글자·숫자·빈칸은 좁게 센다 */
export function textWidth(text: string): number {
  let w = 0;
  for (const part of text.split(/(\$[^$]*\$)/)) {
    if (part.length > 2 && part.startsWith("$") && part.endsWith("$")) w += mathWidth(part.slice(1, -1));
    else for (const ch of part.replace(/\*/g, "")) w += ch === "\n" ? 0 : charWidth(ch);
  }
  return w;
}

/** 말풍선 둘을 나란히 놓아도 되는 글 너비(한글 글자 수) — 넘으면 계단으로 */
export const SIDE_BY_SIDE_MAX = 15.5;

/** 이보다 좁은 수식은 한 덩어리로 묶어 중간에서 줄이 바뀌지 않게 한다(가장 좁은 말풍선 한 줄 ≈ 6.6글자) */
export const UNBREAKABLE_MATH = 6.5;
/** 칸이 넓을 때(300px 이상) 말풍선 한 줄의 최소 너비(글자) */
export const WIDE_LINE = 8.2;

/** 줄이 바뀌면 어색한 빈칸을 붙인다: 수와 단위("5 m", "20 °C", "3 %"), 짧은 따옴표 말("'얼마나 더'") */
const glue = (t: string) =>
  t
    .replace(/(\d) (?=[A-Za-z°%])/g, "$1\u00a0")
    .replace(/(['"\u2018\u201c])([^'"\u2018\u2019\u201c\u201d\n]{1,10})(['"\u2019\u201d])/g, (_, a: string, b: string, c: string) => a + b.replace(/ /g, "\u00a0") + c);

/** Md와 같은 토큰: $수식$ | **굵게** | *기울임* | `코드` */
const MD_TOKEN = /(\$[^$\n]+\$|\*\*[^*\n]+\*\*|\*[^*\n]+\*|`[^`\n]+`)/;
const isToken = (part: string) => MD_TOKEN.test(part) && part.replace(MD_TOKEN, "") === "";

export interface TextChunk {
  /** md 글 조각(토큰을 쪼개지 않는다) */
  text: string;
  /** 줄을 바꾸지 않는 묶음: always = 언제나, wide = 칸이 넓을 때만 */
  keep?: "always" | "wide";
}

/**
 * 말풍선·해설에 넣기 전 글 다듬기 → md 조각들.
 * - 짧은 수식은 {…}로 묶는다 → KaTeX가 + = 뒤에서 줄을 바꾸지 않는다(간격은 그대로).
 * - 수식이 든 낱말("$2\pi$마다")은 한 묶음으로 → 수식과 토씨가 다른 줄로 갈라지지 않는다.
 *   (KaTeX 수식은 inline-block이라 word-break: keep-all로도 붙지 않는다)
 * - 수식 밖의 "5 m", "20 °C", "3 %"(수와 단위)와 짧은 따옴표 말은 빈칸에서 줄을 바꾸지 않는다.
 */
export function bubbleChunks(text: string): TextChunk[] {
  const atoms: string[] = [];
  for (const part of text.split(MD_TOKEN)) {
    if (!part) continue;
    if (isToken(part)) {
      const tex = part.startsWith("$") ? part.slice(1, -1) : null;
      atoms.push(tex !== null && mathWidth(tex) <= UNBREAKABLE_MATH ? "${" + tex + "}$" : part);
    } else atoms.push(...(glue(part).match(/[ \t\n]+|[^ \t\n]+/g) ?? []));
  }
  // 낱말 = 빈칸 없이 붙은 조각들
  const chunks: TextChunk[] = [];
  const push = (t: string, keep?: TextChunk["keep"]) => {
    const last = chunks[chunks.length - 1];
    if (!keep && last && !last.keep) last.text += t;
    else chunks.push(keep ? { text: t, keep } : { text: t });
  };
  let word = "";
  let hasMath = false;
  const flush = () => {
    if (!word) return;
    const w = textWidth(word);
    push(word, hasMath && w <= UNBREAKABLE_MATH ? "always" : hasMath && w <= WIDE_LINE ? "wide" : undefined);
    word = "";
    hasMath = false;
  };
  for (const a of atoms) {
    if (/^[ \t\n]+$/.test(a)) {
      flush();
      push(a);
    } else {
      word += a;
      if (a.startsWith("$") || (isToken(a) && a.includes("$"))) hasMath = true;
    }
  }
  flush();
  return chunks;
}

/* ───────── 사람·소품 자리 ───────── */

export interface ActorSlot {
  actor: ComicActor;
  who: ActorId;
  mood: Mood;
  pose: Pose;
  x: number;
  y: number;
  scale: number;
  /** 1 = 오른쪽을 본다 */
  dir: 1 | -1;
  /** 맨 윗점(그림 좌표) */
  top: number;
  /** 말꼬리 끝 */
  tipX: number;
  tipY: number;
}

export interface PropSlot {
  /** 소품 자리(상자) */
  cx: number;
  bottom: number;
  w: number;
  h: number;
  /** 사람들 앞(칸 아래 가운데)에 놓이는가 */
  front: boolean;
  /** item 소품: 하나하나의 자리 */
  spots: ItemSpot[];
  /** 실제로 그려지는 범위(이름표는 이 위에) */
  box: { l: number; t: number; r: number; b: number };
}

const isPeek = (a: ComicActor) => a.who === "pago" && a.pose === "peek";

export function placeActors(panel: ComicPanel, look: Look): { actors: ActorSlot[]; prop?: PropSlot } {
  const all = panel.actors;
  const peeker = all.find(isPeek);
  const standing = all.filter((a) => !isPeek(a));
  const n = standing.length;
  const peekSide: "left" | "right" | null = peeker ? (all.indexOf(peeker) === 0 && all.length > 1 ? "left" : "right") : null;
  const L = peekSide === "left" ? 112 : 36;
  const R = peekSide === "right" ? 288 : 364;
  const W = R - L;
  const hasProp = !!panel.prop;
  const at = (f: number) => L + f * W;

  let fr: number[];
  if (n === 1) fr = hasProp ? [0.27] : [0.5];
  else if (n === 2) fr = hasProp ? [0.16, 0.84] : [0.24, 0.76];
  else fr = [0.13, 0.5, 0.87].slice(0, n);

  const crowd = n >= 3 ? 0.86 : 1;
  const tight = peeker && n >= 2 ? 0.94 : 1;

  const slots: ActorSlot[] = [];
  standing.forEach((a, i) => {
    const pose: Pose = a.pose === "peek" ? "stand" : (a.pose ?? "stand");
    const x = at(fr[i] ?? 0.5);
    const pago = a.who === "pago";
    const scale = (pago ? (n >= 3 ? 0.64 : 0.72) : 1) * crowd * tight;
    const y = pago ? 292 : 302;
    let dir: 1 | -1;
    if (n === 1) dir = hasProp ? 1 : peekSide === "left" ? -1 : 1;
    else if (i === 0) dir = 1;
    else if (i === n - 1) dir = -1;
    else {
      // 가운데 사람은 이 칸에서 말하는 다른 사람 쪽을 본다
      const other = (panel.lines ?? []).find((l) => l.who !== a.who);
      const oi = other ? standing.findIndex((s) => s.who === other.who) : -1;
      dir = oi >= 0 && oi < i ? -1 : 1;
    }
    const m = figureMetrics(a.who, look, pose);
    slots.push({ actor: a, who: a.who, mood: a.mood ?? "neutral", pose, x, y, scale, dir, top: y + m.top * scale, tipX: x + m.tipX * dir * scale, tipY: y + m.tipY * scale });
  });

  if (peeker) {
    const scale = 0.8;
    const x = peekSide === "left" ? 50 : 350;
    const m = figureMetrics("pago", look, "peek");
    slots.push({ actor: peeker, who: "pago", mood: peeker.mood ?? "neutral", pose: "peek", x, y: 300, scale, dir: peekSide === "left" ? 1 : -1, top: 300 + m.top * scale, tipX: x, tipY: 300 + m.tipY * scale });
  }
  // 그리는 순서 = 적힌 순서(겹치면 뒤 사람이 위)
  slots.sort((p, q) => all.indexOf(p.actor) - all.indexOf(q.actor));

  if (!panel.prop) return { actors: slots };
  let area: { cx: number; bottom: number; w: number; h: number; front: boolean };
  if (n === 0) area = { cx: peekSide === "right" ? 180 : peekSide === "left" ? 220 : 200, bottom: 272, w: 200, h: 150, front: false };
  else if (n === 1) area = { cx: at(0.74), bottom: 268, w: W * 0.4, h: 116, front: false };
  else if (n === 2) area = { cx: at(0.5), bottom: 268, w: W * 0.33, h: 104, front: false };
  else area = { cx: at(0.5), bottom: 297, w: 150, h: 60, front: true };

  const p = panel.prop;
  if ("item" in p) {
    const g = arrangeItems(p.item, p.count ?? 1, area);
    return { actors: slots, prop: { ...area, spots: g.spots, box: g.box } };
  }
  return { actors: slots, prop: { ...area, spots: [], box: { l: area.cx - area.w / 2, r: area.cx + area.w / 2, t: area.bottom - area.h, b: area.bottom } } };
}

/* ───────── 말풍선 ───────── */

export type LineKind = "say" | "think" | "shout";

export interface TailPlan {
  /** 꼬리가 지나가는 세로 띠(그림 x 범위)와 격자 줄 */
  col: [number, number];
  rows: [number, number];
  /** 말풍선 아래쪽에서 꼬리가 나오는 x, 꼬리 끝 */
  baseX: number;
  tipX: number;
  tipY: number;
}

export interface BubblePlan {
  line: ComicLine;
  kind: LineKind;
  /** 말풍선이 놓이는 격자 칸: 그림 x 범위와 줄 번호(1부터) */
  col: [number, number];
  row: number;
  justify: "start" | "center" | "end";
  /** 꼬리 자리가 말풍선 안에 들도록 하는 최소 너비(그림 단위) */
  minW: number;
  tail?: TailPlan;
}

export interface BubbleGrid {
  bubbles: BubblePlan[];
  /** 격자 세로줄 경계(0 … 400) */
  cols: number[];
  /** grid-template-rows */
  rowsTemplate: string;
}

const TOP_ROW = 1; // 맨 위의 여유 줄
const HB = 17; // 꼬리 밑동의 반폭 + 여유

function placeIn(band: [number, number], sx: number) {
  const [l, r] = band;
  const w = r - l;
  const rel = (sx - l) / w;
  const baseX = clamp(sx, l + HB, r - HB);
  let justify: BubblePlan["justify"];
  let minW: number;
  if (rel < 0.34) {
    justify = "start";
    minW = baseX + HB - l;
  } else if (rel > 0.66) {
    justify = "end";
    minW = r - (baseX - HB);
  } else {
    justify = "center";
    minW = 2 * (Math.abs(baseX - (l + r) / 2) + HB);
  }
  return { col: band, justify, minW: Math.min(minW, w), baseX };
}

/** 한 사람의 말풍선 하나가 쓸 띠: 말하는 사람 둘레로 넓게(칸의 3/4) */
function soloBand(sx: number): [number, number] {
  const B = 300;
  const l = clamp(sx - B / 2, 8, ART_W - 8 - B);
  return [l, l + B];
}

const kindOf = (l: ComicLine): LineKind => l.kind ?? "say";

export function planBubbles(lines: readonly ComicLine[], actors: readonly ActorSlot[], zoneTop: number): BubbleGrid {
  const speaker = (who: ActorId) => actors.find((a) => a.who === who);
  const sx = (l: ComicLine) => speaker(l.who)?.tipX ?? ART_W / 2;
  const tip = (l: ComicLine) => {
    const s = speaker(l.who);
    return { x: s?.tipX ?? ART_W / 2, y: Math.max(zoneTop + 4, (s?.tipY ?? zoneTop + 20) - 4) };
  };
  const shown = lines.slice(0, 2);
  const bubbles: BubblePlan[] = [];
  const rowOf = (i: number) => TOP_ROW + 1 + i;
  let nRows: number;

  if (shown.length === 1) {
    const [a] = shown;
    const p = placeIn(soloBand(sx(a)), sx(a));
    nRows = 1;
    const t = tip(a);
    bubbles.push({ line: a, kind: kindOf(a), col: p.col, row: rowOf(0), justify: p.justify, minW: p.minW, tail: tailFor(p.baseX, t, rowOf(0), nRows) });
  } else if (shown.length === 2) {
    const [a, b] = shown;
    const s1 = sx(a);
    const s2 = sx(b);
    if (a.who === b.who) {
      // 같은 사람이 두 번: 위아래로 붙이고 꼬리는 아래 것에만
      const p = placeIn(soloBand(s1), s1);
      nRows = 2;
      bubbles.push({ line: a, kind: kindOf(a), col: p.col, row: rowOf(0), justify: p.justify, minW: p.minW });
      bubbles.push({ line: b, kind: kindOf(b), col: p.col, row: rowOf(1), justify: p.justify, minW: p.minW, tail: tailFor(p.baseX, tip(b), rowOf(1), nRows) });
    } else if (s1 < s2 - 60 && textWidth(a.text) <= SIDE_BY_SIDE_MAX && textWidth(b.text) <= SIDE_BY_SIDE_MAX && (s1 + s2) / 2 - 13 >= 130 && ART_W - 13 - (s1 + s2) / 2 >= 130) {
      // 둘 다 짧고 왼쪽 사람이 먼저 말하면 나란히
      const m = (s1 + s2) / 2;
      const p1 = placeIn([8, m - 5], s1);
      const p2 = placeIn([m + 5, ART_W - 8], s2);
      nRows = 1;
      bubbles.push({ line: a, kind: kindOf(a), col: p1.col, row: rowOf(0), justify: p1.justify, minW: p1.minW, tail: tailFor(p1.baseX, tip(a), rowOf(0), nRows) });
      bubbles.push({ line: b, kind: kindOf(b), col: p2.col, row: rowOf(0), justify: p2.justify, minW: p2.minW, tail: tailFor(p2.baseX, tip(b), rowOf(0), nRows) });
    } else {
      // 계단: 첫 말풍선이 위, 둘째는 첫 꼬리를 비켜 아래 줄에
      nRows = 2;
      const p1 = placeIn(soloBand(s1), s1);
      const t1 = tailFor(p1.baseX, tip(a), rowOf(0), nRows);
      const band2: [number, number] = s2 > s1 ? [t1.col[1] + 5, ART_W - 8] : [8, t1.col[0] - 5];
      const p2 = placeIn(band2, s2);
      bubbles.push({ line: a, kind: kindOf(a), col: p1.col, row: rowOf(0), justify: p1.justify, minW: p1.minW, tail: t1 });
      bubbles.push({ line: b, kind: kindOf(b), col: p2.col, row: rowOf(1), justify: p2.justify, minW: p2.minW, tail: tailFor(p2.baseX, tip(b), rowOf(1), nRows) });
    }
  } else {
    nRows = 0;
  }

  const edges = new Set<number>([0, ART_W]);
  const r2 = (v: number) => Math.round(v * 100) / 100;
  for (const b of bubbles) {
    b.col = [r2(b.col[0]), r2(b.col[1])];
    edges.add(b.col[0]).add(b.col[1]);
    if (b.tail) {
      b.tail.col = [r2(b.tail.col[0]), r2(b.tail.col[1])];
      edges.add(b.tail.col[0]).add(b.tail.col[1]);
    }
  }
  const cols = [...edges].sort((p, q) => p - q);
  const rowsTemplate = ["minmax(0,0.45fr)", ...Array.from({ length: nRows }, () => "auto"), `minmax(${cq(14)},1fr)`].join(" ");
  return { bubbles, cols, rowsTemplate };
}

function tailFor(baseX: number, t: { x: number; y: number }, row: number, nRows: number): TailPlan {
  const lo = Math.min(baseX, t.x) - 13;
  const hi = Math.max(baseX, t.x) + 13;
  return { col: [clamp(lo, 0, ART_W), clamp(hi, 0, ART_W)], rows: [row + 1, TOP_ROW + nRows + 2], baseX, tipX: t.x, tipY: t.y };
}

/** 격자 칸 번호(1부터) */
export function gridLine(cols: readonly number[], x: number) {
  let best = 0;
  for (let i = 0; i < cols.length; i++) if (Math.abs(cols[i] - x) < Math.abs(cols[best] - x)) best = i;
  return best + 1;
}

/** grid-template-columns: 그림 단위 그대로의 비율 */
export const colsTemplate = (cols: readonly number[]) =>
  cols
    .slice(1)
    .map((c, i) => `minmax(0,${Math.max(0.001, Math.round((c - cols[i]) * 100) / 100)}fr)`)
    .join(" ");

/* ───────── 한 칸 전체 ───────── */

export interface PanelLayout {
  actors: ActorSlot[];
  prop?: PropSlot;
  /** 말풍선 자리의 아래 끝(그림 y). 이 아래는 얼굴·소품 자리 */
  zoneTop: number;
  grid: BubbleGrid;
}

export function layoutPanel(panel: ComicPanel, look: Look): PanelLayout {
  const { actors, prop } = placeActors(panel, look);
  const label = panel.prop && "item" in panel.prop && panel.prop.label;
  const tops = actors.map((a) => a.top);
  if (prop && !prop.front) tops.push(prop.box.t - (label ? 22 : 4));
  if (prop && prop.front && label) tops.push(prop.box.t - 22);
  const zoneTop = clamp(Math.min(ART_H - 40, ...tops) - 8, 40, ART_H - 40);
  return { actors, prop, zoneTop, grid: planBubbles(panel.lines ?? [], actors, zoneTop) };
}
