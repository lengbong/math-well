/**
 * 수업 진행(순수 함수): 수업 계획(plan.ts) 위에서 선생님이 지금 어디까지 왔고 무엇을 기다리는지.
 *
 * 화면은 아이의 행동(위젯 만지기·문제 풀기·힌트 열기·다음 단계)과 "말을 마쳤다"를 사건으로 보내고,
 * 이 함수는 새 상태와 **선생님이 할 말**(say)을 돌려준다. 말이 있으면 화면은 하던 말을 끊고 그것을 읽는다.
 * 말을 다 읽으면 화면이 `spoken`을 보낸다. 끊긴 말은 `spoken`을 보내지 않는다.
 *
 * 수업 순서: 인사 → 도입(이야기 · 위젯 만지기) → 단계마다 블록을 하나씩 꺼내며 설명 → 단계 끝에서 "다음 단계" 기다리기
 * → … → 마무리(왜?·도전 과제 안내) → 자유(도전 과제에 반응, 질문 받기).
 */
import { line, type Beat, type ClassPlan, type Line, type Wait } from "./plan";

export interface ClassState {
  /** 마디 번호(0 = 도입, i+1 = 단계 i, segments.length = 마무리) */
  seg: number;
  beat: number;
  phase: "speaking" | "waiting" | "done";
  /** 지금 말을 마치면 다음 박자로 갈지 */
  after: "advance" | "stay";
  /** 이 박자에서 아이의 행동에 이미 반응했는지(만질 때마다 되풀이하지 않게) */
  reacted: boolean;
  touched: string[];
  solved: string[];
  /** 자리마다 선생님이 읽어 준 힌트 수 */
  hintsRead: Record<string, number>;
  misses: number;
  /** "막혔어요"의 대상 — 마지막으로 다룬 문제 자리 */
  focus: string | null;
  /** 마지막으로 한 말(자막) */
  caption: Line[];
}

export type ClassEvent =
  /** 수업 시작. step = 레슨에서 지금 할 단계 번호(다 마쳤으면 단계 수), fresh = 처음부터(도입부터) */
  | { t: "start"; step: number; fresh: boolean }
  /** 선생님이 말을 끝까지 마쳤다 */
  | { t: "spoken" }
  /** 선생님 말이 끊겼다(AI 답을 읽느라) — 그 자리에서 기다린다 */
  | { t: "paused" }
  | { t: "continue" }
  | { t: "replay" }
  | { t: "touch"; at: string }
  | { t: "miss"; at: string }
  | { t: "hint"; at: string; n: number }
  | { t: "solved"; at: string }
  | { t: "stuck" }
  /** 레슨의 지금 단계가 바뀌었다("다음 단계") */
  | { t: "next-step"; step: number };

export interface ClassResult {
  state: ClassState;
  /** 선생님이 지금 할 말(하던 말을 끊는다). null이면 하던 대로 */
  say: Line[] | null;
}

export const initialClass: ClassState = {
  seg: 0,
  beat: 0,
  phase: "waiting",
  after: "stay",
  reacted: false,
  touched: [],
  solved: [],
  hintsRead: {},
  misses: 0,
  focus: null,
  caption: [],
};

const MISS_LINES = [
  "괜찮아요, 틀리면서 알게 돼요. 한 번 더 생각해 볼까요?",
  "아깝네요. 힌트를 열어 봐도 좋아요.",
  "천천히 해도 돼요. 무엇을 무엇과 견주는지 다시 볼까요?",
];

const add = (list: string[], v: string) => (list.includes(v) ? list : [...list, v]);

export function beatOf(plan: ClassPlan, s: ClassState): Beat | null {
  return plan.segments[s.seg]?.beats[s.beat] ?? null;
}

const isClosing = (plan: ClassPlan, s: ClassState) => s.seg >= plan.segments.length;

/** 말하기 시작 */
function speak(s: ClassState, lines: Line[], after: "advance" | "stay"): ClassResult {
  return { state: { ...s, phase: "speaking", after, caption: lines }, say: lines };
}

/** 반응(칭찬·격려·힌트)을 말한다. 말을 마치면: 말로 넘어가는 박자였다면 다음으로, 아니면 그 자리에서 기다린다 */
function react(plan: ClassPlan, s: ClassState, lines: Line[]): ClassResult {
  const b = beatOf(plan, s);
  const after = b && b.wait === "speech" && s.phase === "speaking" && s.after === "advance" ? "advance" : "stay";
  return speak(s, lines, after);
}

/** 박자 하나에 들어간다 */
function enterBeat(plan: ClassPlan, s: ClassState, seg: number, beat: number, lead: Line[] = []): ClassResult {
  const next: ClassState = { ...s, seg, beat, reacted: false };
  if (seg >= plan.segments.length) return speak({ ...next, beat: 0 }, [...lead, ...plan.closing], "stay");
  const b = plan.segments[seg].beats[beat];
  if (b.wait === "solve" && b.at) next.focus = b.at;
  if (b.wait === "solve" && b.at && s.solved.includes(b.at)) {
    return speak({ ...next, reacted: true }, [...lead, line("이 문제는 벌써 풀었네요. 계속 가 볼게요.")], "advance");
  }
  if (b.wait === "touch" && b.at && s.touched.includes(b.at)) {
    return speak({ ...next, reacted: true }, [...lead, ...b.lines, ...(b.onTouch ?? [])], "advance");
  }
  return speak(next, [...lead, ...b.lines], b.wait === "speech" ? "advance" : "stay");
}

/** 다음 박자로(도입이 끝나면 첫 단계로) */
function advance(plan: ClassPlan, s: ClassState): ClassResult {
  const seg = plan.segments[s.seg];
  if (!seg) return { state: { ...s, phase: "done" }, say: null };
  if (s.beat + 1 < seg.beats.length) return enterBeat(plan, s, s.seg, s.beat + 1);
  if (seg.kind === "hook") return enterBeat(plan, s, 1, 0);
  // 단계의 끝(next-step)은 아이가 "다음 단계"를 눌러야 넘어간다
  return { state: { ...s, phase: "waiting", after: "stay" }, say: null };
}

/** "막혔어요"가 가리키는 문제 — 마지막으로 다룬 문제, 없으면 지금 기다리는 문제(이미 맞힌 것은 빼고) */
export function stuckTarget(plan: ClassPlan, s: ClassState): string | null {
  const b = beatOf(plan, s);
  const waiting = b?.wait === "solve" ? b.at : null;
  for (const at of [s.focus, waiting]) if (at && plan.questions[at] && !s.solved.includes(at)) return at;
  return null;
}

export function classReducer(plan: ClassPlan, s: ClassState, ev: ClassEvent): ClassResult {
  const b = beatOf(plan, s);
  switch (ev.t) {
    case "start": {
      const steps = plan.segments.length - 1;
      const base: ClassState = { ...initialClass };
      if (ev.fresh && ev.step === 0) return enterBeat(plan, base, 0, 0, plan.greeting);
      const lead = [...plan.greeting, ...plan.resume];
      return enterBeat(plan, base, Math.min(ev.step, steps) + 1, 0, lead);
    }
    case "spoken": {
      if (s.phase !== "speaking") return { state: s, say: null };
      if (isClosing(plan, s)) return { state: { ...s, phase: "done", after: "stay" }, say: null };
      if (s.after === "advance") return advance(plan, s);
      return { state: { ...s, phase: "waiting" }, say: null };
    }
    case "paused":
      return { state: { ...s, phase: isClosing(plan, s) ? "done" : "waiting", after: "stay" }, say: null };
    case "continue": {
      if (isClosing(plan, s) || !b || b.wait === "next-step") return { state: s, say: null };
      return advance(plan, s);
    }
    case "replay": {
      if (isClosing(plan, s) || !b) return speak(s, s.caption.length ? s.caption : plan.closing, "stay");
      // 이미 반응한 박자(만졌다·맞혔다)에서 칭찬이 끊겼으면 칭찬을 다시 하고 넘어간다 — 같은 활동을 또 기다리지 않게
      if (s.reacted && b.wait === "touch") return speak(s, b.onTouch ?? [], "advance");
      if (s.reacted && b.wait === "solve") return speak(s, b.onSolve ?? [], "advance");
      return speak(s, b.lines, b.wait === "speech" ? "advance" : "stay");
    }
    case "touch": {
      const next = { ...s, touched: add(s.touched, ev.at) };
      if (b && b.wait === "touch" && b.at === ev.at && !s.reacted) {
        return speak({ ...next, reacted: true }, b.onTouch ?? [], "advance");
      }
      // 끌 때마다 사건이 온다 — 이미 만진 자리면 상태를 그대로 돌려줘 화면이 다시 그리지 않게
      return { state: s.touched.includes(ev.at) ? s : next, say: null };
    }
    case "solved": {
      const next = { ...s, solved: add(s.solved, ev.at) };
      if (b && b.wait === "solve" && b.at === ev.at && !s.reacted) {
        return speak({ ...next, reacted: true }, b.onSolve ?? [line("맞았어요!")], "advance");
      }
      const cue = plan.questions[ev.at];
      return react(plan, next, cue?.onSolve.slice(0, ev.at.startsWith("c:") ? 1 : 2) ?? [line("맞았어요!")]);
    }
    case "miss": {
      const next = { ...s, misses: s.misses + 1, focus: ev.at };
      const authored = b && b.at === ev.at ? b.onMiss : plan.questions[ev.at]?.onMiss;
      // 대본에 쓴 말은 그대로, 없으면 기본 격려를 돌아가며
      const lines = authored ?? [line(MISS_LINES[s.misses % MISS_LINES.length])];
      return react(plan, next, lines);
    }
    case "hint": {
      const hint = plan.questions[ev.at]?.hints[ev.n - 1];
      const next = { ...s, focus: ev.at, hintsRead: { ...s.hintsRead, [ev.at]: Math.max(s.hintsRead[ev.at] ?? 0, ev.n) } };
      if (!hint) return { state: next, say: null };
      return react(plan, next, [line(ev.n === 1 ? "힌트를 같이 볼까요?" : "힌트 하나 더요."), hint]);
    }
    case "stuck": {
      const at = stuckTarget(plan, s);
      const cue = at ? plan.questions[at] : undefined;
      const read = at ? (s.hintsRead[at] ?? 0) : 0;
      if (at && cue && read < cue.hints.length) {
        return react(plan, { ...s, hintsRead: { ...s.hintsRead, [at]: read + 1 } }, [line("그럼 힌트를 하나 줄게요."), cue.hints[read]]);
      }
      if (plan.whys.length) {
        const why = plan.whys[s.misses % plan.whys.length];
        return react(plan, s, [
          line("막힐 때는 한 걸음 아래로 내려가 보면 좋아요."),
          line(`아래 '왜? 파고들기'에서 "${why}"를 같이 읽어 볼까요?`),
        ]);
      }
      return react(plan, s, [line("잠깐 쉬었다가 다시 봐도 괜찮아요. 천천히 해요.")]);
    }
    case "next-step": {
      if (ev.step + 1 === s.seg && !isClosing(plan, s)) return { state: s, say: null };
      return enterBeat(plan, s, Math.min(ev.step, plan.segments.length - 1) + 1, 0);
    }
  }
}

/** 화면이 그리는 데 필요한 것 */
export interface ClassView {
  /** 선생님이 다루는 단계 번호(도입·마무리면 null) */
  step: number | null;
  /** 그 단계에서 칠판에 꺼낸 마지막 블록 번호(-1 = 아직 없음) */
  revealUpTo: number;
  /** 지금 가리키는 자리(블록 `<단계 id>.<번호>`, 도입 "hook", 단계 첫머리 "<단계 id>.start", 단계 끝 "<단계 id>.end") */
  pointAt: string | null;
  /** 지금 기다리는 것 */
  waitingFor: Wait | "done";
}

export function classView(plan: ClassPlan, s: ClassState): ClassView {
  if (isClosing(plan, s)) return { step: null, revealUpTo: -1, pointAt: null, waitingFor: "done" };
  const seg = plan.segments[s.seg];
  const b = seg.beats[s.beat];
  if (seg.kind === "hook") return { step: null, revealUpTo: -1, pointAt: "hook", waitingFor: b.wait };
  let up = -1;
  for (let i = 0; i <= s.beat; i++) {
    const k = seg.beats[i].block;
    if (k !== null && k > up) up = k;
  }
  const pointAt =
    b.wait === "next-step" ? `${seg.stepId}.end` : b.block !== null ? `${seg.stepId}.${b.block}` : up >= 0 ? `${seg.stepId}.${up}` : `${seg.stepId}.start`;
  return { step: s.seg - 1, revealUpTo: up, pointAt, waitingFor: b.wait };
}
