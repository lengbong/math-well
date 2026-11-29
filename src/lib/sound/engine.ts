/**
 * 소리 엔진. 음원 파일 없이 Web Audio로 그 자리에서 만든다(정적 사이트라 내려받을 것이 없다).
 * 음높이 규칙은 harmonics.ts: 모든 음이 110Hz의 정수배다.
 *
 * 화면 쪽에서는 `sfx.correct()`처럼 부르기만 하면 된다. 소리가 꺼져 있거나, 브라우저가 막았거나,
 * 서버에서 그리는 중이면 아무 일도 일어나지 않는다(절대 던지지 않는다).
 */
import { F0, JUST_SCALE, PRIMES, depthHarmonic, harmonicAt, harmonicOfCount, hintHarmonic, streakStack } from "./harmonics";
import { readSoundSettings } from "./settings";

interface Rig {
  ac: AudioContext;
  out: GainNode;
  echo: GainNode;
  wave: PeriodicWave;
}

let rig: Rig | null = null;
let broken = false;

function build(): Rig | null {
  if (broken || typeof window === "undefined") return null;
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) {
    broken = true;
    return null;
  }
  try {
    const ac = new AC();
    const out = ac.createGain();
    // 여러 음이 겹쳐도 찢어지지 않게 살짝 눌러 준다
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.ratio.value = 5;
    out.connect(comp).connect(ac.destination);

    // 우물 벽에 부딪혀 돌아오는 메아리: 지연 → 어둡게 → 되먹임
    const echo = ac.createGain();
    const delay = ac.createDelay(1);
    delay.delayTime.value = 0.27;
    const dark = ac.createBiquadFilter();
    dark.type = "lowpass";
    dark.frequency.value = 2000;
    const back = ac.createGain();
    back.gain.value = 0.36;
    echo.connect(delay).connect(dark).connect(back).connect(delay);
    dark.connect(out);

    // 음색: 한 음 안에도 배음이 1, 1/2, 1/3 … 꼴로 들어 있다(뜯는 현에 가깝다)
    const n = 9;
    const real = new Float32Array(n);
    const imag = new Float32Array(n);
    for (let k = 1; k < n; k++) imag[k] = (k % 2 ? 1 : 0.55) / Math.pow(k, 1.25);
    const wave = ac.createPeriodicWave(real, imag);

    return (rig = { ac, out, echo, wave });
  } catch {
    broken = true;
    return null;
  }
}

/** 소리를 낼 준비가 됐을 때 fn을 부른다. 꺼져 있으면 부르지 않는다. */
function withRig(fn: (r: Rig) => void) {
  let s;
  try {
    s = readSoundSettings();
  } catch {
    return;
  }
  if (!s.on || s.volume <= 0) return;
  const r = rig ?? build();
  if (!r) return;
  const run = () => {
    try {
      r.out.gain.setTargetAtTime(s.volume * s.volume * 1.1, r.ac.currentTime, 0.02);
      fn(r);
    } catch {
      /* 소리 때문에 공부가 멈추면 안 된다 */
    }
  };
  if (r.ac.state === "running") return run();
  // 브라우저는 사용자가 화면을 누르기 전에는 소리를 막는다. 곧 풀리면 내고, 아니면 버린다(나중에 몰아서 나오지 않게).
  const asked = performance.now();
  r.ac
    .resume()
    .then(() => {
      if (performance.now() - asked < 400) run();
    })
    .catch(() => {});
}

/** 첫 터치·키 입력 때 불러 브라우저의 소리 잠금을 미리 푼다. */
export function unlockSound() {
  withRig(() => {});
}

interface NoteOpts {
  /** 지금부터 몇 초 뒤에 */
  at?: number;
  dur?: number;
  gain?: number;
  /** -1(왼쪽) ~ 1(오른쪽) */
  pan?: number;
  /** 메아리로 보내는 양 0~1 */
  echo?: number;
  /** 밝기 0~1 */
  bright?: number;
  /** 이 배음까지 미끄러진다 */
  glideTo?: number;
}

/** h배음 한 음을 뜯는다 */
function pluck(r: Rig, h: number, o: NoteOpts = {}) {
  const { ac } = r;
  const t = ac.currentTime + 0.012 + (o.at ?? 0);
  const f = F0 * h;
  const dur = o.dur ?? 0.7;
  // 높은 음은 같은 크기여도 더 크게 들려서 조금 줄인다
  const peak = (o.gain ?? 0.2) * Math.pow(Math.min(1, 4 / h), 0.4);

  const osc = ac.createOscillator();
  osc.setPeriodicWave(r.wave);
  osc.frequency.setValueAtTime(f, t);
  if (o.glideTo) osc.frequency.exponentialRampToValueAtTime(F0 * o.glideTo, t + dur * 0.7);

  // 뜯는 순간에는 밝고, 곧 둥글어진다
  const lp = ac.createBiquadFilter();
  lp.type = "lowpass";
  lp.Q.value = 0.8;
  lp.frequency.setValueAtTime(Math.min(f * (2 + 9 * (o.bright ?? 0.5)), 11000), t);
  lp.frequency.exponentialRampToValueAtTime(Math.max(f * 1.3, 240), t + Math.min(dur * 0.5, 0.5));

  const env = ac.createGain();
  env.gain.setValueAtTime(0.0001, t);
  env.gain.exponentialRampToValueAtTime(peak, t + 0.007);
  env.gain.exponentialRampToValueAtTime(0.0001, t + dur);

  let tail: AudioNode = osc.connect(lp).connect(env);
  if (o.pan && ac.createStereoPanner) {
    const p = ac.createStereoPanner();
    p.pan.value = Math.max(-1, Math.min(1, o.pan));
    tail = tail.connect(p);
  }
  tail.connect(r.out);
  let send: GainNode | null = null;
  if (o.echo) {
    send = ac.createGain();
    send.gain.value = o.echo;
    tail.connect(send).connect(r.echo);
  }
  osc.start(t);
  osc.stop(t + dur + 0.05);
  osc.onended = () => {
    tail.disconnect();
    send?.disconnect();
  };
}

/** 살짝 어긋난 두 음이 만드는 맥놀이(울렁임). 어긋난 만큼(Hz)이 1초에 울렁이는 횟수다. */
function beat(r: Rig, h: number, off: number, dur: number, gain: number) {
  const { ac } = r;
  const t = ac.currentTime + 0.012;
  const env = ac.createGain();
  env.gain.setValueAtTime(0.0001, t);
  env.gain.exponentialRampToValueAtTime(gain, t + 0.03);
  env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  env.connect(r.out);
  for (const f of [F0 * h, F0 * h + off]) {
    const o = ac.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(f * 0.955, t + dur);
    o.connect(env);
    o.start(t);
    o.stop(t + dur + 0.05);
    o.onended = () => o.disconnect();
  }
  setTimeout(() => env.disconnect(), (dur + 0.3) * 1000);
}

/* ───────── 차례 지키기 ───────── */

// 축하 소리(익힘·레벨 업·배지)는 앞 소리가 끝난 뒤에 이어서 낸다(한꺼번에 뭉개지지 않게).
let busyUntil = 0;
let lastAt = 0;

const mark = (r: Rig, len: number) => {
  lastAt = performance.now();
  busyUntil = Math.max(busyUntil, r.ac.currentTime + len);
};

/** 앞 소리가 끝나기를 기다리는 시간(초) */
const queue = (r: Rig, len: number) => {
  const wait = Math.max(0, busyUntil - r.ac.currentTime);
  lastAt = performance.now();
  busyUntil = r.ac.currentTime + wait + len;
  return wait;
};

/** 배음들을 차례로 뜯는다 */
function run(r: Rig, hs: number[], gap: number, o: NoteOpts & { spread?: boolean } = {}) {
  hs.forEach((h, i) => {
    const pan = o.spread && hs.length > 1 ? -0.6 + (1.2 * i) / (hs.length - 1) : o.pan;
    pluck(r, h, { ...o, at: (o.at ?? 0) + i * gap, pan });
  });
}

/* ───────── 화면에서 부르는 소리들 ───────── */

let streak = 0;
let lastRight = 0;
let lastTone = { h: 0, at: 0 };

export const sfx = {
  /**
   * 정답. 연달아 맞힐수록 배음이 하나씩 더 쌓인다(4:5 → 4:5:6 → 4:5:6:7 …).
   * 틀리거나 한참(10분) 쉬면 처음으로.
   */
  correct() {
    const now = Date.now();
    streak = now - lastRight > 600_000 ? 1 : streak + 1;
    lastRight = now;
    const hs = streakStack(streak);
    withRig((r) => {
      mark(r, hs.length * 0.075 + 0.5);
      pluck(r, 2, { dur: 1.1, gain: 0.13, bright: 0.2 });
      run(r, hs, 0.075, { dur: 0.95, gain: 0.17, echo: 0.2, bright: 0.6, spread: true });
    });
  },

  /** 아직 아니에요. 벌 주는 소리가 아니라, 조율이 살짝 덜 된 두 음의 울렁임. */
  wrong() {
    streak = 0;
    withRig((r) => {
      mark(r, 0.4);
      beat(r, 3, 7, 0.55, 0.1);
    });
  },

  /** 힌트 n번째: 7 → 11 → 13배음. 물음표처럼 떠 있는 음. */
  hint(n: number) {
    withRig((r) => {
      mark(r, 0.3);
      pluck(r, 4, { dur: 0.5, gain: 0.09, bright: 0.3 });
      pluck(r, hintHarmonic(n), { at: 0.09, dur: 0.9, gain: 0.12, echo: 0.45, bright: 0.4 });
    });
  },

  /** 단계 하나 마침: 2:3:4. last면 옥타브를 끝까지(…:6:8). */
  step(last = false) {
    const hs = last ? [4, 6, 8, 12, 16] : [4, 6, 8];
    withRig((r) => {
      mark(r, hs.length * 0.07 + 0.4);
      run(r, hs, 0.07, { dur: 0.8, gain: 0.15, echo: 0.25, bright: 0.5 });
    });
  },

  /** 도전 과제 해결: 정답 소리 밑에 밑음(1·2배음)이 받쳐 주고, 난이도만큼 높은 배음이 반짝인다. */
  challenge(level: 1 | 2 | 3) {
    withRig((r) => {
      const wait = queue(r, 0.25 + level * 0.09);
      pluck(r, 1, { dur: 1.4, gain: 0.2, bright: 0.15 });
      for (let i = 0; i < level; i++) pluck(r, 16 + 4 * i, { at: wait + i * 0.09, dur: 0.6, gain: 0.1, echo: 0.4, bright: 0.8, pan: 0.5 - i * 0.5 });
    });
  },

  /** 개념을 익힘: 1배음부터 16배음까지 배음렬을 통째로 훑고, 2:4:5:6:8 화음에 내려앉는다. */
  master() {
    withRig((r) => {
      const wait = queue(r, 2.4);
      const series = Array.from({ length: 16 }, (_, i) => i + 1);
      run(r, series, 0.058, { at: wait, dur: 0.6, gain: 0.13, echo: 0.3, bright: 0.7, spread: true });
      const land = wait + 16 * 0.058 + 0.06;
      [2, 4, 5, 6, 8].forEach((h, i) => pluck(r, h, { at: land + i * 0.012, dur: 2.6, gain: 0.15, echo: 0.3, bright: 0.45, pan: -0.4 + i * 0.2 }));
    });
  },

  /** 레벨 업: 8:9:10:12:15:16 — 정수비 음계를 한 옥타브 오른다. */
  levelUp() {
    withRig((r) => {
      const wait = queue(r, 1.3);
      run(r, JUST_SCALE, 0.085, { at: wait, dur: 0.7, gain: 0.15, echo: 0.3, bright: 0.65 });
      const land = wait + JUST_SCALE.length * 0.085;
      pluck(r, 4, { at: land, dur: 1.6, gain: 0.15, bright: 0.4 });
      pluck(r, 16, { at: land, dur: 1.6, gain: 0.14, echo: 0.35, bright: 0.6 });
    });
  },

  /** 배지: 소수 배음(2, 3, 5, 7, 11, 13)만 차례로. */
  badge() {
    withRig((r) => {
      const wait = queue(r, 1.3);
      run(r, PRIMES, 0.1, { at: wait, dur: 1.1, gain: 0.15, echo: 0.45, bright: 0.6, spread: true });
    });
  },

  /** 복습 세트 끝: 6:5:4:3:2로 내려와 2:3:4에 앉는다. */
  reviewDone() {
    withRig((r) => {
      const wait = queue(r, 1.6);
      run(r, [12, 10, 8, 6, 4], 0.09, { at: wait, dur: 0.7, gain: 0.14, echo: 0.3, bright: 0.5 });
      [2, 3, 4].forEach((h) => pluck(r, h, { at: wait + 0.5, dur: 1.8, gain: 0.14, bright: 0.35 }));
    });
  },

  /** "왜?"를 연다. 깊이 팔수록 낮은 배음, 더 긴 메아리. */
  why(depth: number) {
    withRig((r) => {
      mark(r, 0.2);
      const d = Math.max(1, Math.min(depth, 4));
      pluck(r, depthHarmonic(d), { dur: 0.5 + d * 0.15, gain: 0.14, echo: 0.2 + d * 0.17, bright: 0.55 - d * 0.1 });
    });
  },

  /** 뿌리 개념으로 내려간다: 4배음에서 2배음으로(한 옥타브 = 진동수 절반) 미끄러진다. */
  dig() {
    withRig((r) => {
      mark(r, 0.5);
      pluck(r, 4, { dur: 0.75, gain: 0.16, echo: 0.55, bright: 0.4, glideTo: 2 });
    });
  },

  /** 화면 이동: 아주 짧은 16배음. 다른 소리가 막 난 뒤면 쉰다. */
  nav() {
    if (performance.now() - lastAt < 300) return;
    withRig((r) => pluck(r, 16, { dur: 0.09, gain: 0.05, bright: 0.3 }));
  },

  /** 접었다 폈다: open이면 3 → 4, 닫으면 4 → 3 */
  fold(open: boolean) {
    withRig((r) => {
      mark(r, 0.1);
      pluck(r, open ? 8 : 6, { dur: 0.16, gain: 0.06, bright: 0.3 });
    });
  },

  /**
   * 위젯 조작: 위치 t(0~1)가 4~16배음이 된다. 같은 배음에 머무는 동안은 다시 울리지 않아서,
   * 슬라이더를 죽 끌면 배음렬을 손가락으로 훑는 소리가 난다.
   */
  tone(t: number, o: { pan?: number; bright?: number } = {}) {
    sfx.harmonic(harmonicAt(t), o);
  },

  /** 끝이 없는 값(±버튼)용: 칸 수 → 배음 */
  count(k: number) {
    sfx.harmonic(harmonicOfCount(k));
  },

  harmonic(h: number, o: { pan?: number; bright?: number; force?: boolean } = {}) {
    const now = performance.now();
    if (!o.force && ((h === lastTone.h && now - lastTone.at < 400) || now - lastTone.at < 35)) return;
    lastTone = { h, at: now };
    withRig((r) => pluck(r, h, { dur: 0.22, gain: 0.07, pan: o.pan, bright: o.bright ?? 0.45, echo: 0.08 }));
  },

  /** 스위치: 켜면 4:6(위로), 끄면 6:4(아래로) */
  toggle(on: boolean) {
    withRig((r) => run(r, on ? [4, 6] : [6, 4], 0.06, { dur: 0.2, gain: 0.07, bright: 0.4 }));
  },

  /** 음량을 고를 때 들려 주는 본보기: 4:5:6 */
  preview() {
    withRig((r) => run(r, [4, 5, 6], 0.08, { dur: 0.8, gain: 0.17, echo: 0.2, bright: 0.6, spread: true }));
  },
};
