/**
 * 레슨 + 선생님 대본 → 수업 계획(순수 함수).
 *
 * 수업은 마디(segment)로 나뉜다: 0번은 도입, 1번부터는 단계(steps[i] = 마디 i+1).
 * 마디마다 박자(beat)가 차례로 놓인다. 박자 하나 = 선생님의 말 + 기다릴 것.
 *   - speech: 말을 마치면 다음 박자로
 *   - touch : 아이가 그 위젯을 만질 때까지(만지면 onTouch를 말하고 다음으로)
 *   - solve : 아이가 그 문제를 맞힐 때까지(맞히면 onSolve를 말하고 다음으로)
 *   - next-step: 단계 끝 — 아이가 "다음 단계"를 누를 때까지
 * 단계 안의 블록은 하나도 빠짐없이 차례로 박자가 된다(칠판에 하나씩 꺼낸다). 대본(TeacherScript)에 없는 말은
 * 블록 내용으로 채운다: 글은 읽고, 위젯은 caption, 문제는 prompt, 맞히면 풀이.
 */
import type { Block, Lesson, Question, TeacherLine, TeacherScript } from "@/content/types";
import { mdToSpeech, texToSpeech } from "./speech";

/** 자막(md)과 소리(say) */
export interface Line {
  md: string;
  say: string;
}

export type Wait = "speech" | "touch" | "solve" | "next-step";

export interface Beat {
  /** 칠판(단계 카드)에 이 박자에서 꺼내는 블록 번호. null이면 새로 꺼내지 않는다 */
  block: number | null;
  /** 블록의 자리(`<단계 id>.<번호>`, 도입은 "hook") — 아이의 행동(만지기·풀기)을 이 박자와 짝짓는다 */
  at: string | null;
  lines: Line[];
  wait: Wait;
  onTouch?: Line[];
  onSolve?: Line[];
  onMiss?: Line[];
}

export interface Segment {
  kind: "hook" | "step";
  /** 단계 id(도입은 null) */
  stepId: string | null;
  title: string;
  beats: Beat[];
}

/** 문제 하나(본문 확인 문제·도전 과제)에 대한 반응 재료 */
export interface QuestionCue {
  hints: Line[];
  onSolve: Line[];
  /** 대본에 쓴 격려(없으면 선생님이 기본 격려를 돌아가며 한다) */
  onMiss?: Line[];
  /** 막혔을 때 AI에게 함께 보낼 문제 글(md) */
  prompt: string;
}

export interface ClassPlan {
  conceptId: string;
  greeting: Line[];
  resume: Line[];
  segments: Segment[];
  closing: Line[];
  /** 자리(`<단계 id>.<번호>`, 도전 과제는 `c:<id>`) → 문제 반응 */
  questions: Record<string, QuestionCue>;
  /** 왜? 파고들기의 첫 질문들(막혔는데 AI가 없을 때 권한다) */
  whys: string[];
}

/* ───────── 말 만들기 ───────── */

export const line = (md: string, say?: string): Line => ({ md, say: say ?? mdToSpeech(md) });
const toLine = (l: TeacherLine): Line => (typeof l === "string" ? line(l) : line(l.md, l.say));
const toLines = (ls: readonly TeacherLine[] | undefined): Line[] | undefined => (ls ? ls.map(toLine) : undefined);

const DEFAULT_TOUCH = ["좋아요. 무엇이 바뀌는지 잘 보세요.", "잘했어요. 어떻게 달라지는지 봤나요?", "좋아요. 계속 만져 봐도 돼요."];

/** 풀이에 "맞았어요"를 붙인 기본 칭찬 */
const solveLines = (q: Question): Line[] => [line("맞았어요!"), line(q.explain)];

/** 블록을 꺼낼 때 하는 기본 말 */
function autoSay(b: Block, n: number): Line[] {
  switch (b.type) {
    case "text":
      return [line(b.md)];
    case "math":
      return [line(`식으로 쓰면 이래요. $${b.tex}$`, `식으로 쓰면 이래요. ${texToSpeech(b.tex)}.`)];
    case "widget":
      return [line(b.caption ?? "그림을 직접 움직여 보세요.")];
    case "anim":
      return [line(b.caption ?? "▶를 눌러 그림이 움직이는 것을 보세요.")];
    case "callout": {
      const lead = b.tone === "idea" ? "정리해 볼게요." : b.tone === "warn" ? "여기서 조심할 점이 있어요." : b.tone === "history" ? "옛날 이야기 하나 할게요." : "";
      const title = b.title ? `**${b.title}**. ` : "";
      return [...(lead ? [line(lead)] : []), line(`${title}${b.md}`)];
    }
    case "check":
      return [line(n === 0 ? "문제를 풀어 볼까요?" : "이번에는 이 문제예요."), line(b.question.prompt)];
    case "reveal":
      return [line(`더 궁금하면 '${b.label}'을 눌러 보세요.`)];
  }
}

const waitOf = (b: Block): Wait => (b.type === "widget" || b.type === "anim" ? "touch" : b.type === "check" ? "solve" : "speech");

function questionCue(q: Question, extra?: { onSolve?: Line[]; onMiss?: Line[] }): QuestionCue {
  return {
    hints: (q.hints ?? []).map((h) => line(h)),
    onSolve: extra?.onSolve ?? solveLines(q),
    onMiss: extra?.onMiss,
    prompt: q.prompt,
  };
}

/* ───────── 계획 ───────── */

export function buildClassPlan(lesson: Lesson, script: TeacherScript): ClassPlan {
  const questions: Record<string, QuestionCue> = {};

  const hook: Segment = {
    kind: "hook",
    stepId: null,
    title: lesson.hook.title,
    beats: [
      {
        block: null,
        at: lesson.hook.widget ? "hook" : null,
        lines: script.hook.say.map(toLine),
        wait: lesson.hook.widget ? "touch" : "speech",
        onTouch: toLines(script.hook.onTouch) ?? [line(DEFAULT_TOUCH[0])],
      },
      ...(script.hook.after?.length ? [{ block: null, at: null, lines: script.hook.after.map(toLine), wait: "speech" as const }] : []),
    ],
  };

  let touchN = 0;
  const steps: Segment[] = lesson.steps.map((step, si) => {
    const cue = script.steps[step.id] ?? {};
    let checks = 0;
    const beats: Beat[] = [];
    if (cue.intro?.length) beats.push({ block: null, at: null, lines: cue.intro.map(toLine), wait: "speech" });
    step.blocks.forEach((b, i) => {
      const bc = cue.blocks?.[i] ?? {};
      const at = `${step.id}.${i}`;
      const beat: Beat = { block: i, at, lines: toLines(bc.say) ?? autoSay(b, checks), wait: waitOf(b) };
      if (b.type === "widget" || b.type === "anim") beat.onTouch = toLines(bc.onTouch) ?? [line(DEFAULT_TOUCH[touchN++ % DEFAULT_TOUCH.length])];
      if (b.type === "check") {
        checks++;
        const qc = questionCue(b.question, { onSolve: toLines(bc.onSolve), onMiss: toLines(bc.onMiss) });
        questions[at] = qc;
        beat.onSolve = qc.onSolve;
        beat.onMiss = qc.onMiss;
      }
      beats.push(beat);
    });
    beats.push({
      block: null,
      at: null,
      lines:
        toLines(cue.outro) ??
        [line(si === lesson.steps.length - 1 ? "단계를 다 봤어요. '단계 모두 마치기'를 누르면 정리할게요." : "이 단계는 여기까지예요. 준비되면 '다음 단계'를 눌러요.")],
      wait: "next-step",
    });
    return { kind: "step", stepId: step.id, title: step.title, beats };
  });

  for (const ch of lesson.challenges) {
    const praise = ch.level === 3 ? "보스 문제를 해냈어요! 정말 멋져요." : ch.level === 2 ? "도전 문제를 풀었어요. 잘했어요!" : "맞았어요!";
    questions[`c:${ch.id}`] = questionCue(ch.question, { onSolve: [line(praise)] });
  }

  return {
    conceptId: lesson.conceptId,
    greeting: script.greeting.map(toLine),
    resume: toLines(script.resume) ?? [line("지난번에 하던 데서 이어서 해 볼게요.")],
    segments: [hook, ...steps],
    closing: script.closing.map(toLine),
    questions,
    whys: lesson.whys.map((w) => w.question),
  };
}

/* ───────── 대본 검사 ───────── */

/** 대본이 레슨과 맞는지(없는 단계 id, 블록 번호, 블록 종류와 맞지 않는 칸). 문제 목록을 돌려준다 */
export function checkTeacherScript(lesson: Lesson, script: TeacherScript): string[] {
  const errors: string[] = [];
  if (script.conceptId !== lesson.conceptId) errors.push(`conceptId가 레슨과 달라요: ${script.conceptId}`);
  if (!script.greeting.length) errors.push("greeting이 비었어요");
  if (!script.hook.say.length) errors.push("hook.say가 비었어요");
  if (!script.closing.length) errors.push("closing이 비었어요");
  if (script.board && (!script.board.length || script.board.length > 5)) errors.push("board는 1~5줄이에요");
  for (const b of script.board ?? []) if (/[$\\]/.test(b)) errors.push(`board에는 $·TeX를 쓰지 않아요: ${b}`);
  if (script.hook.onTouch && !lesson.hook.widget) errors.push("도입에 위젯이 없는데 hook.onTouch가 있어요");
  const stepIds = new Set(lesson.steps.map((s) => s.id));
  for (const [id, cue] of Object.entries(script.steps)) {
    if (!stepIds.has(id)) {
      errors.push(`없는 단계 id: ${id}`);
      continue;
    }
    const step = lesson.steps.find((s) => s.id === id)!;
    for (const [k, bc] of Object.entries(cue.blocks ?? {})) {
      const i = Number(k);
      const b = step.blocks[i];
      if (!Number.isInteger(i) || !b) {
        errors.push(`${id}: 없는 블록 번호 ${k}`);
        continue;
      }
      if (bc.onTouch && b.type !== "widget" && b.type !== "anim") errors.push(`${id}.${i}: 위젯·움직이는 그림이 아닌데 onTouch가 있어요(${b.type})`);
      if ((bc.onSolve || bc.onMiss) && b.type !== "check") errors.push(`${id}.${i}: 문제가 아닌데 onSolve/onMiss가 있어요(${b.type})`);
      if (bc.say && !bc.say.length) errors.push(`${id}.${i}: say가 비었어요`);
    }
  }
  const all = [
    ...script.greeting,
    ...(script.resume ?? []),
    ...script.hook.say,
    ...(script.hook.onTouch ?? []),
    ...(script.hook.after ?? []),
    ...script.closing,
    ...Object.values(script.steps).flatMap((c) => [
      ...(c.intro ?? []),
      ...(c.outro ?? []),
      ...Object.values(c.blocks ?? {}).flatMap((b) => [...(b.say ?? []), ...(b.onTouch ?? []), ...(b.onSolve ?? []), ...(b.onMiss ?? [])]),
    ]),
  ];
  for (const l of all) {
    const md = typeof l === "string" ? l : l.md;
    if (!md.trim()) errors.push("빈 말이 있어요");
    if ((md.match(/\$/g) ?? []).length % 2) errors.push(`수식 $가 닫히지 않았어요: ${md.slice(0, 40)}`);
  }
  return errors;
}
