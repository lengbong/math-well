// 만화·움직이는 그림·한 장 정리 검사(`npm run validate`가 부른다). 규칙은 docs/VISUALS.md.
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { animLoaders } from "../src/anims/registry.gen";
import {
  FRIEND_IDS,
  GUEST_IDS,
  MOODS,
  POSES,
  PROP_IDS,
  SCENE_IDS,
  type AnimModule,
  type Block,
  type ComicPanel,
  type Lesson,
  type WhyNode,
} from "../src/content/types";

type Err = (m: string) => void;

const ACTORS = new Set<string>(["pago", ...FRIEND_IDS, ...GUEST_IDS]);
const MOOD_SET = new Set<string>(MOODS);
const POSE_SET = new Set<string>(POSES);
const SCENE_SET = new Set<string>(SCENE_IDS);
const PROP_SET = new Set<string>(PROP_IDS);

/** 글자 수(수식 `$…$`은 한 글자로, md 꾸밈은 빼고) */
export const visibleLength = (md: string) => md.replace(/\$[^$]*\$/g, "□").replace(/\*\*|\*/g, "").length;

const LIMIT = { line: 50, narration: 24, summary: 60, caption: 70 };

/* ───────── 움직이는 그림 모듈 ───────── */

const modules = new Map<string, AnimModule>();
export async function loadAnims(err: Err) {
  for (const [name, load] of Object.entries(animLoaders)) {
    try {
      const m = await load();
      if (!m.default || !m.meta) {
        err(`그림 ${name}: default(장면)와 meta를 내보내야 함`);
        continue;
      }
      modules.set(name, m);
      checkAnimMeta(name, m, err);
    } catch (e) {
      err(`그림 ${name}: 불러오지 못함 — ${String((e as Error)?.message ?? e).split("\n")[0]}`);
    }
  }
  return modules;
}

function checkAnimMeta(name: string, m: AnimModule, err: Err) {
  const { meta } = m;
  const where = `그림 ${name}`;
  if (!meta.title) err(`${where}: meta.title 없음`);
  if (!(meta.duration >= 0)) err(`${where}: duration은 0 이상`);
  if (meta.size && !(meta.size[0] > 0 && meta.size[1] > 0)) err(`${where}: size가 잘못됨`);
  if (meta.duration > 0) {
    if (!meta.chapters.length) err(`${where}: 장면(chapters)이 없음`);
    else if (meta.chapters[0].at !== 0) err(`${where}: 첫 장면은 at 0`);
    meta.chapters.forEach((c, i) => {
      if (!c.caption?.trim()) err(`${where}: ${i + 1}번째 장면 자막 없음`);
      else if (visibleLength(c.caption) > LIMIT.caption) err(`${where}: ${i + 1}번째 장면 자막이 김(${visibleLength(c.caption)}자 > ${LIMIT.caption})`);
      if (i > 0 && c.at <= meta.chapters[i - 1].at) err(`${where}: 장면 시각이 오름차순이 아님`);
      if (c.at >= meta.duration) err(`${where}: 장면 시각 ${c.at}이 길이 ${meta.duration}을 넘음`);
    });
  } else if (meta.chapters.length) err(`${where}: 정지 그림(duration 0)인데 장면이 있음`);
  if (meta.still != null && (meta.still < 0 || meta.still > meta.duration)) err(`${where}: still이 0~duration 밖`);
}

/** 장면을 여러 시각에 그려 본다(오류·같은 시각 다른 그림 = 순수하지 않음) */
const rendered = new Set<string>();
function renderCheck(where: string, name: string, params: Record<string, unknown> | undefined, err: Err) {
  const m = modules.get(name);
  if (!m) return;
  const key = name + JSON.stringify(params ?? null);
  if (rendered.has(key)) return;
  rendered.add(key);
  const { duration, chapters, still } = m.meta;
  const times = new Set<number>([0, duration, still ?? duration]);
  chapters.forEach((c, i) => {
    times.add(c.at);
    times.add((c.at + (chapters[i + 1]?.at ?? duration)) / 2);
  });
  for (const t of times) {
    try {
      const a = renderToStaticMarkup(createElement(m.default, { t, params }));
      const b = renderToStaticMarkup(createElement(m.default, { t, params }));
      if (a !== b) err(`${where}: 그림 ${name}이 같은 시각(${t}초)에 다르게 그려짐 — 무작위·상태 없이 t만으로 그려야 함`);
      if (/NaN|Infinity/.test(a)) err(`${where}: 그림 ${name}의 ${t}초 장면에 NaN/Infinity 좌표`);
    } catch (e) {
      err(`${where}: 그림 ${name}을 ${t}초에 그리다 오류 — ${String((e as Error)?.message ?? e).split("\n")[0]}`);
    }
  }
}

function needAnim(where: string, name: string, params: Record<string, unknown> | undefined, err: Err, opts: { moving?: boolean } = {}) {
  const m = modules.get(name);
  if (!animLoaders[name]) return err(`${where}: 없는 그림 ${name}`);
  if (!m) return;
  if (opts.moving && !(m.meta.duration > 0)) err(`${where}: 본문 블록의 그림 ${name}이 정지 그림(duration 0)`);
  renderCheck(where, name, params, err);
}

/* ───────── 레슨 ───────── */

function checkPanels(where: string, panels: ComicPanel[], err: Err) {
  panels.forEach((p, i) => {
    const at = `${where} ${i + 1}컷`;
    if (p.scene && !SCENE_SET.has(p.scene)) err(`${at}: 없는 배경 ${p.scene}`);
    if (!p.actors?.length || p.actors.length > 3) err(`${at}: 사람은 1~3명`);
    const who = new Set<string>();
    for (const a of p.actors ?? []) {
      if (!ACTORS.has(a.who)) err(`${at}: 없는 등장인물 ${a.who}`);
      if (who.has(a.who)) err(`${at}: 같은 인물 ${a.who}이 두 번`);
      who.add(a.who);
      if (a.mood && !MOOD_SET.has(a.mood)) err(`${at}: 없는 표정 ${a.mood}`);
      if (a.pose && !POSE_SET.has(a.pose)) err(`${at}: 없는 몸짓 ${a.pose}`);
      if (a.pose === "peek" && a.who !== "pago") err(`${at}: peek은 파고만`);
    }
    if ((p.lines?.length ?? 0) > 2) err(`${at}: 말풍선은 칸마다 2개까지`);
    for (const l of p.lines ?? []) {
      if (!who.has(l.who)) err(`${at}: 말하는 ${l.who}이 칸에 없음`);
      if (!l.text?.trim()) err(`${at}: 빈 말풍선`);
      else if (visibleLength(l.text) > LIMIT.line) err(`${at}: 말풍선이 김(${visibleLength(l.text)}자 > ${LIMIT.line}) "${l.text.slice(0, 20)}…"`);
    }
    if (p.narration && visibleLength(p.narration) > LIMIT.narration) err(`${at}: 해설 상자가 김(${visibleLength(p.narration)}자 > ${LIMIT.narration})`);
    if (p.prop) {
      // 타입 검사보다 먼저 돌 때도 있어서, 글자 하나만 쓴 소품은 알아볼 수 있게 알린다
      if (typeof p.prop !== "object") err(`${at}: 소품은 { item: "…" } 이나 { anim: "…" } 모양으로 써요 (받은 값 ${JSON.stringify(p.prop)})`);
      else if ("item" in p.prop) {
        if (!PROP_SET.has(p.prop.item)) err(`${at}: 없는 소품 ${p.prop.item}`);
        if (p.prop.count != null && !(p.prop.count >= 1 && p.prop.count <= 12)) err(`${at}: 소품 개수는 1~12`);
      } else needAnim(at, p.prop.anim, p.prop.params, err);
    }
  });
}

function animBlocks(blocks: Block[]): Extract<Block, { type: "anim" }>[] {
  return blocks.flatMap((b) => (b.type === "anim" ? [b] : b.type === "reveal" ? animBlocks(b.blocks) : []));
}
const whyBlocks = (nodes: WhyNode[]): Block[] => nodes.flatMap((n) => [...n.answer, ...whyBlocks(n.children ?? [])]);

export function checkLessonVisuals(id: string, lesson: Lesson, err: Err, strict: boolean) {
  const comic = lesson.hook.comic;
  if (comic) {
    if (comic.length < 2 || comic.length > 4) err(`${id}/도입 만화: 2~4컷`);
    checkPanels(`${id}/도입 만화`, comic, err);
    const last = comic[comic.length - 1];
    if (last && !(last.lines ?? []).some((l) => /\?\s*[)”"']?\s*$/.test(l.text.trim())))
      err(`${id}/도입 만화: 마지막 컷은 질문(?)으로 끝나야 함`);
  } else if (strict) err(`${id}: 도입 만화(hook.comic) 없음`);

  if (lesson.outro) {
    if (lesson.outro.length < 1 || lesson.outro.length > 2) err(`${id}/마무리 컷: 1~2컷`);
    checkPanels(`${id}/마무리 컷`, lesson.outro, err);
  } else if (strict) err(`${id}: 마무리 컷(outro) 없음`);

  const blocks = [...lesson.steps.flatMap((s) => animBlocks(s.blocks)), ...animBlocks(whyBlocks(lesson.whys))];
  for (const b of blocks) needAnim(`${id}/본문`, b.anim, b.params, err, { moving: true });
  if (strict && !lesson.steps.some((s) => animBlocks(s.blocks).length)) err(`${id}: 단계 본문에 움직이는 그림(anim 블록) 없음`);

  if (lesson.summary) {
    const s = lesson.summary;
    needAnim(`${id}/한 장 정리`, s.picture.anim, s.picture.params, err);
    if (!s.line?.trim()) err(`${id}/한 장 정리: 한 줄 정리 없음`);
    else if (visibleLength(s.line) > LIMIT.summary) err(`${id}/한 장 정리: 한 줄이 김(${visibleLength(s.line)}자 > ${LIMIT.summary})`);
    if (s.tex !== undefined && !s.tex.trim()) err(`${id}/한 장 정리: 빈 식`);
  } else if (strict) err(`${id}: 한 장 정리(summary) 없음`);
}
