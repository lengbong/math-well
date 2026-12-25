"use client";
import { useRef, useState } from "react";
import { useProgress, type ProgressData } from "@/lib/progress/store";
import { useProfiles } from "@/lib/progress/profiles";

type Msg = { tone: "good" | "bad"; text: string } | null;

/** 내보낸 파일이든 localStorage에서 꺼낸 zustand 형식({state, version})이든 받아 준다 */
function parseBackup(text: string): ProgressData {
  const raw = JSON.parse(text);
  const data = raw && typeof raw === "object" && "state" in raw && raw.state ? raw.state : raw;
  if (!data || data.version !== 1 || typeof data.concepts !== "object" || data.concepts === null) {
    throw new Error("수학우물 기록 파일이 아닌 것 같아요");
  }
  return {
    version: 1,
    concepts: data.concepts,
    xp: Number(data.xp) || 0,
    days: typeof data.days === "object" && data.days ? data.days : {},
    widgetsTried: Array.isArray(data.widgetsTried) ? data.widgetsTried : [],
    tutorAsks: Number(data.tutorAsks) || 0,
  };
}

export function DataTools() {
  const exportData = useProgress((s) => s.exportData);
  const importData = useProgress((s) => s.importData);
  const reset = useProgress((s) => s.reset);
  const fileRef = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState<Msg>(null);
  const [pending, setPending] = useState<ProgressData | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const download = () => {
    const data = exportData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const d = new Date();
    a.href = url;
    a.download = `mathwell-${useProfiles.getState().profiles.find((x) => x.id === useProfiles.getState().activeId)?.name ?? "기록"}-${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMsg({ tone: "good", text: "기록 파일을 내려받았어요. 다른 기기에서 \"가져오기\"로 불러올 수 있어요." });
  };

  const onFile = async (f: File | undefined) => {
    if (!f) return;
    try {
      const data = parseBackup(await f.text());
      setPending(data);
      setConfirmReset(false);
      setMsg(null);
    } catch (e) {
      setMsg({ tone: "bad", text: e instanceof SyntaxError ? "파일을 읽을 수 없어요. JSON 파일인지 확인해 주세요." : (e as Error).message });
    } finally {
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const btn = "flex h-11 items-center rounded-xl border px-4 text-sm font-semibold";

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm leading-relaxed text-ink-soft">
        로그인하지 않았다면 기록은 이 브라우저에만 저장돼요. 기기를 바꾸거나 브라우저 데이터를 지우기 전에 파일로 내보내 두거나, 위의 계정으로 로그인해 두세요.
      </p>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={download} className={`${btn} border-brand bg-brand text-surface hover:bg-brand-deep`}>
          기록 내보내기
        </button>
        <button type="button" onClick={() => fileRef.current?.click()} className={`${btn} border-line bg-surface text-ink hover:bg-sunken`}>
          가져오기
        </button>
        <input ref={fileRef} type="file" accept="application/json,.json" className="sr-only" tabIndex={-1} aria-hidden onChange={(e) => onFile(e.target.files?.[0])} />
        <button
          type="button"
          onClick={() => {
            setConfirmReset(true);
            setPending(null);
            setMsg(null);
          }}
          className={`${btn} ml-auto border-line bg-surface text-bad hover:bg-bad-soft`}
        >
          기록 초기화
        </button>
      </div>

      {pending && (
        <div className="rounded-xl border border-gold bg-gold-soft p-4 text-sm" role="alertdialog" aria-labelledby="imp-h">
          <p id="imp-h" className="font-semibold text-ink">이 파일로 지금 기록을 바꿀까요?</p>
          <p className="mt-1 text-ink-soft">
            파일 안: 개념 {Object.keys(pending.concepts).length}개, {pending.xp} XP, 공부한 날 {Object.keys(pending.days).length}일. 지금 기록은 사라져요.
          </p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              autoFocus
              onClick={() => {
                try {
                  importData(pending);
                  setMsg({ tone: "good", text: "기록을 불러왔어요." });
                } catch (e) {
                  setMsg({ tone: "bad", text: (e as Error).message });
                }
                setPending(null);
              }}
              className={`${btn} border-brand bg-brand text-surface hover:bg-brand-deep`}
            >
              바꾸기
            </button>
            <button type="button" onClick={() => setPending(null)} className={`${btn} border-line bg-surface text-ink hover:bg-sunken`}>
              그만두기
            </button>
          </div>
        </div>
      )}

      {confirmReset && (
        <div className="rounded-xl border border-bad bg-bad-soft p-4 text-sm" role="alertdialog" aria-labelledby="reset-h">
          <p id="reset-h" className="font-semibold text-ink">정말 모든 기록을 지울까요?</p>
          <p className="mt-1 text-ink-soft">XP, 익힌 개념, 학습 달력이 모두 사라지고 되돌릴 수 없어요. 먼저 내보내 두면 안전해요.</p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              autoFocus
              onClick={() => setConfirmReset(false)}
              className={`${btn} border-line bg-surface text-ink hover:bg-sunken`}
            >
              그만두기
            </button>
            <button
              type="button"
              onClick={() => {
                reset();
                setConfirmReset(false);
                setMsg({ tone: "good", text: "기록을 모두 지웠어요. 새로 시작해요." });
              }}
              className={`${btn} border-bad bg-bad text-surface`}
            >
              모두 지우기
            </button>
          </div>
        </div>
      )}

      <p role="status" className={`min-h-5 text-sm ${msg?.tone === "bad" ? "text-bad" : "text-good-deep"}`}>
        {msg?.text}
      </p>
    </div>
  );
}
