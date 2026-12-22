"use client";
import { saveSoundSettings, sfx, useSoundSettings } from "@/lib/sound";

const LEVELS = [
  { v: 0.35, label: "작게" },
  { v: 0.7, label: "보통" },
  { v: 1, label: "크게" },
];

/** 내 기록 화면의 "소리" — 켬/끔, 음량, 그리고 이 소리가 어떻게 만들어지는지. */
export function SoundSettingsPanel() {
  const { on, volume } = useSoundSettings();
  const btn = "flex h-11 items-center rounded-xl border px-4 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-brand";
  const idle = "border-line bg-surface text-ink hover:bg-sunken";
  const picked = "border-brand bg-brand-soft text-brand-deep";
  return (
    <section className="rounded-card border border-line bg-surface p-5" aria-labelledby="sound-h">
      <h2 id="sound-h" className="font-bold text-ink">소리</h2>
      <p className="mt-1 text-sm text-ink-soft">이 컴퓨터를 쓰는 모두에게 같이 적용돼요. 넓은 화면에서는 위쪽 메뉴의 물결 단추로도 켜고 끌 수 있어요.</p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          role="switch"
          aria-checked={on}
          onClick={() => {
            saveSoundSettings({ on: !on });
            if (!on) sfx.preview();
          }}
          className={`${btn} ${on ? picked : idle}`}
        >
          {on ? "켜져 있어요" : "꺼져 있어요"}
        </button>
        <div role="radiogroup" aria-label="음량" className={`flex gap-2 ${on ? "" : "opacity-40"}`}>
          {LEVELS.map((l) => (
            <button
              key={l.v}
              type="button"
              role="radio"
              aria-checked={volume === l.v}
              disabled={!on}
              onClick={() => {
                saveSoundSettings({ volume: l.v });
                sfx.preview();
              }}
              className={`${btn} ${volume === l.v ? picked : idle}`}
            >
              {l.label}
            </button>
          ))}
        </div>
      </div>
      <details className="mt-4 text-sm text-ink-soft">
        <summary className="cursor-pointer py-3 font-medium text-ink">이 소리는 어떻게 만들었을까요?</summary>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>수학우물의 모든 소리는 1초에 110번 떨리는 음 하나와, 그 <b className="text-ink">2배·3배·4배…</b>로 떨리는 음(배음)만으로 만들어요.</li>
          <li>정답을 맞히면 4배, 5배 음이 함께 울려요. 연달아 맞히면 6배, 7배…가 하나씩 더 쌓여요. 떨림 수의 비가 4:5:6처럼 간단한 정수비일수록 잘 어울려 들려요.</li>
          <li>슬라이더나 점을 끌면 그 위치가 4배~16배 음이 돼요. 위로 갈수록 음 사이가 좁아지는 걸 들어 보세요(이웃한 음의 비가 5/4, 6/5, 7/6…으로 1에 가까워져요).</li>
          <li>틀렸을 때의 울렁이는 소리는 330번과 337번 떨리는 두 음이에요. 차이가 7이라서 1초에 7번 울렁여요.</li>
          <li>“왜?”를 깊이 팔수록 6배 → 4배 → 3배 → 2배로 낮아지고, 우물처럼 메아리가 길어져요.</li>
        </ul>
      </details>
    </section>
  );
}
