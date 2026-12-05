"use client";
/**
 * 선생님 목소리 — 브라우저 음성(speechSynthesis)의 한국어 음성으로 읽는다. 서버·외부 음성 API 없음.
 *
 * 브라우저 음성의 버릇을 여기서 막는다:
 *   · 크롬은 한 번에 15초쯤 넘게 읽으면 끊는다 → 문장 단위로 잘라 차례로 읽는다(splitForSpeech)
 *   · 안드로이드는 onend가 오지 않을 때가 있다 → 조각마다 넉넉한 시간이 지나면 다음으로 넘어간다
 *   · cancel() 바로 뒤의 speak()가 소리 없이 사라질 때가 있다 → 끊은 뒤 조금 기다렸다가 읽는다
 *   · 음성 목록은 늦게 온다 → voiceschanged에서 다시 고른다
 *   · 처음 읽기는 누르는 순간 안에서 해야 하는 기기(iOS)가 있다 → unlock()을 단추 처리 안에서 부른다
 * 소리를 끄거나 한국어 음성이 없으면, 읽는 데 걸릴 시간만큼 기다려 자막을 넘긴다(말하는 시늉은 그대로).
 * 말하는 동안 3D 선생님의 입·손짓이 움직이도록 useTeacherStage.speaking을 켜고 끈다.
 */
import { useSyncExternalStore } from "react";
import { readingTimeMs, splitForSpeech } from "@/lib/teacher/speech";
import { chooseKoreanVoice } from "@/lib/teacher/voice";
import { useTeacherStage } from "@/components/teacher3d/store";

/* ───────── 소리 켬/끔(기기마다 기억) ───────── */

const MUTE_KEY = "mathwell:teacher-muted";
const muteListeners = new Set<() => void>();

function readMuted(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === "1";
  } catch {
    return false;
  }
}

export function setTeacherMuted(on: boolean) {
  try {
    if (on) localStorage.setItem(MUTE_KEY, "1");
    else localStorage.removeItem(MUTE_KEY);
  } catch {
    /* 저장 막힘 — 이번 화면에서만 */
  }
  muteListeners.forEach((l) => l());
}

const subscribeMuted = (l: () => void) => {
  muteListeners.add(l);
  return () => muteListeners.delete(l);
};
export const useTeacherMuted = () => useSyncExternalStore(subscribeMuted, readMuted, () => false);

/* ───────── 목소리 ───────── */

export type VoiceStatus = "ok" | "no-voice" | "unsupported";

const synth = (): SpeechSynthesis | null => (typeof window !== "undefined" && "speechSynthesis" in window ? window.speechSynthesis : null);

/** cancel() 뒤 다음 읽기까지 기다리는 시간(ms) */
const AFTER_CANCEL_MS = 80;

/** 읽을 조각 하나 — line은 speak()에 넘긴 글의 번호(흘려 받는 답은 -1) */
interface Chunk {
  text: string;
  line: number;
}

/** 소리가 나지 않은(오류) 조각이 이만큼 쌓이면 이 기기는 소리 없이(자막만) 진행한다 */
const MAX_FAILURES = 2;

export class TeacherVoice {
  private queue: Chunk[] = [];
  /** 더 들어올 조각이 없다(스트림이 닫혔다) */
  private closed = true;
  private onDone: (() => void) | null = null;
  /** 읽기를 새로 시작할 때마다 바뀐다 — 옛 읽기의 콜백(onend 등)을 무시한다 */
  private token = 0;
  private playing = false;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private voice: SpeechSynthesisVoice | null = null;
  private voicesLoaded = false;
  private failures = 0;
  rate = 1;

  private unsubMute: (() => void) | null = null;

  constructor() {
    const s = synth();
    if (!s) return;
    this.pickVoice();
    s.addEventListener?.("voiceschanged", this.pickVoice);
    this.unsubMute = subscribeMuted(this.applyMute);
  }

  dispose() {
    this.stop();
    synth()?.removeEventListener?.("voiceschanged", this.pickVoice);
    this.unsubMute?.();
    this.unsubMute = null;
  }

  /** 읽는 도중에 소리를 끄면 지금 문장을 끊는다 — 남은 문장은 자막만으로 넘어간다 */
  private applyMute = () => {
    const s = synth();
    if (readMuted() && this.playing && s && (s.speaking || s.pending)) s.cancel();
  };

  private pickVoice = () => {
    const voices = synth()?.getVoices() ?? [];
    if (voices.length) this.voicesLoaded = true;
    this.voice = chooseKoreanVoice(voices);
  };

  get status(): VoiceStatus {
    if (!synth()) return "unsupported";
    if (this.failures >= MAX_FAILURES) return "no-voice";
    // 목록이 아직 오지 않았으면 ko-KR로 부탁해 본다(대개 읽힌다)
    return this.voice || !this.voicesLoaded ? "ok" : "no-voice";
  }

  /** 누르는 순간 안에서 부른다 — 소리 권한을 연다(iOS) */
  unlock() {
    const s = synth();
    if (!s || readMuted()) return;
    try {
      const u = new SpeechSynthesisUtterance(" ");
      u.volume = 0;
      u.lang = "ko-KR";
      s.speak(u);
    } catch {
      /* 무시 */
    }
  }

  /** 하던 말을 끊고 이 글들을 읽는다. 다 읽으면 onDone(끊기면 부르지 않는다) */
  speak(texts: string[], onDone?: () => void) {
    this.reset();
    this.queue = texts.flatMap((t, line) => splitForSpeech(t).map((text) => ({ text, line })));
    this.closed = true;
    this.onDone = onDone ?? null;
    this.startSoon();
  }

  /** 흘러 들어오는 답 읽기 시작(하던 말은 끊는다) — push로 조각을 넣고 close로 닫는다 */
  open() {
    this.reset();
    this.closed = false;
    this.startSoon();
  }

  push(text: string) {
    const parts = splitForSpeech(text);
    if (!parts.length) return;
    this.queue.push(...parts.map((p) => ({ text: p, line: -1 })));
    if (!this.playing && !this.timer) this.pump();
  }

  /** 더 들어올 조각이 없다. 남은 것을 다 읽으면 onDone */
  close(onDone?: () => void) {
    this.closed = true;
    this.onDone = onDone ?? null;
    if (!this.playing && !this.timer && !this.queue.length) this.finish();
  }

  /** 말을 끊는다(onDone은 부르지 않는다) */
  stop() {
    this.reset();
    this.closed = true;
  }

  private reset() {
    this.token++;
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    this.queue = [];
    this.playing = false;
    this.onDone = null;
    const s = synth();
    if (s && (s.speaking || s.pending)) s.cancel();
    this.quiet();
  }

  /** 3D 선생님 입을 닫고 자막 강조를 끈다 */
  private quiet() {
    const stage = useTeacherStage.getState();
    stage.setSpeaking(false);
    stage.setLine(-1);
  }

  private startSoon() {
    const my = this.token;
    this.timer = setTimeout(() => {
      if (my !== this.token) return;
      this.timer = null;
      this.pump();
    }, AFTER_CANCEL_MS);
  }

  private pump() {
    if (this.playing) return;
    const next = this.queue.shift();
    if (next === undefined) {
      if (this.closed) this.finish();
      else this.quiet();
      return;
    }
    this.playing = true;
    const my = this.token;
    let fired = false;
    // onend·onerror·대기 시간이 함께 올 수 있다(끊으면 둘 다 오는 브라우저가 있다) — 한 번만 넘어간다
    const done = () => {
      if (fired || my !== this.token) return;
      fired = true;
      if (this.timer) clearTimeout(this.timer);
      this.timer = null;
      this.playing = false;
      this.pump();
    };
    const stage = useTeacherStage.getState();
    stage.setSpeaking(true);
    stage.setLine(next.line);
    const s = synth();
    const estimate = readingTimeMs(next.text, this.rate);
    if (!s || readMuted() || this.status === "no-voice") {
      // 소리 없이: 읽는 데 걸릴 만큼 자막을 보여 준다
      this.timer = setTimeout(done, estimate);
      return;
    }
    const u = new SpeechSynthesisUtterance(next.text);
    u.lang = "ko-KR";
    if (this.voice) u.voice = this.voice;
    u.rate = this.rate;
    const started = Date.now();
    u.onend = done;
    u.onerror = (e) => {
      const err = (e as SpeechSynthesisErrorEvent).error;
      if (err === "interrupted" || err === "canceled") return done();
      // 소리가 나지 않았다(음성 없음·권한 막힘) — 자막이 휙 넘어가지 않게 읽는 시간만큼은 보여 준다
      this.failures++;
      const left = estimate - (Date.now() - started);
      if (my !== this.token || left <= 50) return done();
      if (this.timer) clearTimeout(this.timer);
      this.timer = setTimeout(done, left);
    };
    // onend가 오지 않는 기기를 위해 — 넉넉히 기다린 뒤 넘어간다
    this.timer = setTimeout(done, estimate * 2 + 2500);
    s.resume();
    s.speak(u);
  }

  private finish() {
    const cb = this.onDone;
    this.onDone = null;
    this.quiet();
    cb?.();
  }
}
