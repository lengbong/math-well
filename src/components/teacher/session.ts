"use client";
/**
 * 수업 한 번 — 수업 계획 + 진행 상태(lib/teacher/classroom.ts) + 목소리 + AI 도움을 잇는다.
 *
 * 화면(레슨·패널)은 아이의 행동을 send()로 보내고, 상태는 useSyncExternalStore로 읽는다.
 * 선생님이 할 말이 생기면 목소리가 읽고, 다 읽으면 "spoken"을 스스로 보낸다.
 *
 * 하이브리드(사용자 결정): 기본은 대본대로, 막히거나 질문하면 AI(기존 튜터 — 부모님이 넣은 키 또는 중계 주소)가 받는다.
 *   · 막혔어요: 그 문제의 힌트가 남았으면 대본의 힌트부터(호출 없음) → 힌트를 다 읽었으면 AI에게 문제를 함께 보낸다
 *     → AI가 없으면 '왜? 파고들기'를 권한다. 문제가 아닌 설명 중이면 방금 한 말을 더 쉽게 다시 설명해 달라고 AI에게.
 *   · 질문하기: AI가 답하고 선생님이 읽는다(문장이 끝나는 대로 흘려 읽는다).
 * AI 답은 이 수업 안에서만 기억한다(최근 6개) — 튜터 패널의 대화에는 섞지 않는다.
 */
import { askTutor, TutorError } from "@/lib/tutor/client";
import type { TutorMessage } from "@/lib/tutor/protocol";
import { readTutorSettings } from "@/lib/tutor/settings";
import { classReducer, initialClass, stuckTarget, type ClassEvent, type ClassState } from "@/lib/teacher/classroom";
import type { ClassPlan, Line } from "@/lib/teacher/plan";
import { mdToSpeech, speakableUntil } from "@/lib/teacher/speech";
import { useTeacherStage } from "@/components/teacher3d/store";
import type { TeacherVoice } from "./voice";

export interface AiState {
  status: "idle" | "thinking" | "answering" | "done" | "error";
  /** 아이가 한 질문(막혔어요면 그 뜻의 말) */
  question: string;
  /** 지금까지 온 답(md) */
  text: string;
}

export interface SessionSnapshot {
  cls: ClassState;
  ai: AiState;
}

const AI_IDLE: AiState = { status: "idle", question: "", text: "" };
const AI_MEMORY = 6;

/** AI 도움을 쓸 수 있는지(부모님이 키를 넣었거나 중계 주소가 있다) */
export const aiAvailable = () => !!readTutorSettings() || !!process.env.NEXT_PUBLIC_TUTOR_URL;

const ERROR_TEXT: Record<string, string> = {
  no_key: "AI 도움은 아직 연결되지 않았어요. 부모님이 설정에서 AI 튜터를 켜 주시면 물어볼 수 있어요.",
  auth_failed: "AI 튜터 키가 맞지 않는 것 같아요. 부모님께 설정을 확인해 달라고 해 주세요.",
  rate_limited: "AI 선생님이 잠깐 바빠요. 조금 있다가 다시 물어봐 주세요.",
  network: "인터넷 연결이 끊긴 것 같아요. 연결을 확인하고 다시 물어봐 주세요.",
};
const errorText = (code: string) => ERROR_TEXT[code] ?? "답을 받아 오지 못했어요. 다시 물어봐 줄래요?";

export class ClassSession {
  private snap: SessionSnapshot = { cls: initialClass, ai: AI_IDLE };
  private listeners = new Set<() => void>();
  private memory: TutorMessage[] = [];
  private abort: AbortController | null = null;

  constructor(
    readonly plan: ClassPlan,
    private voice: TeacherVoice,
  ) {}

  /** 선생님이 다루는 단계 제목(AI에게 맥락으로) */
  private stepTitle(): string | undefined {
    const seg = this.plan.segments[this.snap.cls.seg];
    return seg?.kind === "step" ? seg.title : undefined;
  }

  /* ── 구독 ── */
  subscribe = (l: () => void) => {
    this.listeners.add(l);
    return () => this.listeners.delete(l);
  };
  getSnapshot = () => this.snap;
  private set(next: Partial<SessionSnapshot>) {
    this.snap = { ...this.snap, ...next };
    this.listeners.forEach((l) => l());
  }

  /** 이 기기에서 선생님 목소리가 나오는지(한국어 음성이 없으면 자막만) */
  get voiceStatus() {
    return this.voice.status;
  }

  dispose() {
    this.cancelAi();
    this.voice.dispose();
  }

  /* ── 수업 진행 ── */
  send = (ev: ClassEvent) => {
    if (ev.t === "solved") useTeacherStage.getState().nod();
    const r = classReducer(this.plan, this.snap.cls, ev);
    if (r.state !== this.snap.cls) this.set({ cls: r.state });
    if (r.say) this.say(r.say);
  };

  /** 선생님이 다시 수업 말을 하면 AI 답(자막·흘려 받기)은 거둔다 */
  private say(lines: Line[]) {
    if (this.snap.ai.status !== "idle") {
      this.cancelAi();
      this.set({ ai: AI_IDLE });
    }
    this.voice.speak(
      lines.map((l) => l.say),
      () => this.send({ t: "spoken" }),
    );
  }

  /** 막혔어요 — 대본의 힌트 → AI → 왜? 파고들기 */
  stuck() {
    const { cls } = this.snap;
    const at = stuckTarget(this.plan, cls);
    const cue = at ? this.plan.questions[at] : undefined;
    const hintsLeft = !!at && !!cue && (cls.hintsRead[at] ?? 0) < cue.hints.length;
    if (hintsLeft || !aiAvailable()) return this.send({ t: "stuck" });
    if (cue) return this.ask("이 문제가 어려워요. 어디서부터 생각하면 될까요?", { problem: cue.prompt, shown: "이 문제가 어려워요" });
    const said = cls.caption.map((l) => l.md).join(" ");
    return this.ask("방금 설명이 잘 이해되지 않아요. 더 쉽게 다시 설명해 주세요.", { problem: said || undefined, shown: "방금 설명이 어려워요" });
  }

  /** 아이의 질문을 AI에게 — 답을 흘려 받으며 문장이 끝나는 대로 읽는다 */
  async ask(question: string, opts: { problem?: string; shown?: string } = {}) {
    const q = question.trim();
    if (!q) return;
    this.cancelAi();
    const ac = new AbortController();
    this.abort = ac;
    // 하던 말을 끊고, 수업은 그 자리에서 기다린다
    this.voice.open();
    this.send({ t: "paused" });
    this.set({ ai: { status: "thinking", question: opts.shown ?? q, text: "" } });

    let spoken = 0;
    const speakUpTo = (text: string, end: number) => {
      if (end <= spoken) return;
      this.voice.push(mdToSpeech(text.slice(spoken, end)));
      spoken = end;
    };
    const messages: TutorMessage[] = [...this.memory, { role: "user", content: q }];
    try {
      const full = await askTutor({
        conceptId: this.plan.conceptId,
        messages,
        context: { mode: "class", stepTitle: this.stepTitle(), problem: opts.problem },
        signal: ac.signal,
        onText: (text) => {
          if (ac.signal.aborted) return;
          this.set({ ai: { ...this.snap.ai, status: "answering", text } });
          speakUpTo(text, speakableUntil(text, spoken));
        },
      });
      if (ac.signal.aborted) return;
      speakUpTo(full, full.length);
      this.memory = [...messages, { role: "assistant" as const, content: full }].slice(-AI_MEMORY);
      this.set({ ai: { ...this.snap.ai, status: "done", text: full } });
      this.voice.close();
    } catch (err) {
      if (ac.signal.aborted) return;
      const code = err instanceof TutorError ? err.code : "network";
      const partial = (err as { partial?: string }).partial;
      if (partial) {
        speakUpTo(partial, partial.length);
        this.voice.close();
        this.set({ ai: { ...this.snap.ai, status: "done", text: partial } });
        return;
      }
      const msg = errorText(code);
      this.set({ ai: { ...this.snap.ai, status: "error", text: msg } });
      this.voice.push(mdToSpeech(msg));
      this.voice.close();
    } finally {
      if (this.abort === ac) this.abort = null;
    }
  }

  private cancelAi() {
    this.abort?.abort();
    this.abort = null;
  }

  /** AI 답을 거두고 수업으로 — 끊긴 자리의 말을 다시 한다(문제·그림이면 다시 안내하고 기다린다) */
  backToClass() {
    this.cancelAi();
    this.set({ ai: AI_IDLE });
    if (this.snap.cls.phase === "done") return this.voice.stop();
    this.send({ t: "replay" });
  }

  /** 수업을 마친다 */
  end() {
    this.cancelAi();
    this.voice.stop();
  }
}

