"use client";
import { useState } from "react";
import { checkKey } from "@/lib/tutor/direct";
import {
  DEFAULT_TUTOR_MODEL,
  TUTOR_MODELS,
  maskKey,
  saveTutorSettings,
  useTutorSettings,
  type TutorModelId,
} from "@/lib/tutor/settings";

type Msg = { tone: "good" | "bad" | "info"; text: string } | null;

const RESULT_TEXT = {
  auth_failed: "키가 맞지 않아요. 복사할 때 앞뒤가 빠지지 않았는지 확인해 주세요.",
  network: "인터넷 연결을 확인하고 다시 시도해 주세요.",
  upstream: "지금 확인할 수 없어요. 잠시 뒤에 다시 시도해 주세요.",
} as const;

/** 내 기록 화면의 "AI 튜터 설정" — 부모님이 API 키와 모델을 정한다. */
export function TutorSettingsPanel() {
  const settings = useTutorSettings();
  const [key, setKey] = useState("");
  const [model, setModel] = useState<TutorModelId>(settings?.model ?? DEFAULT_TUTOR_MODEL);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<Msg>(null);
  const [editing, setEditing] = useState(false);

  const btn = "flex h-11 items-center rounded-xl border border-line bg-surface px-4 text-sm font-semibold text-ink hover:bg-sunken disabled:opacity-40";
  const showForm = !settings || editing;

  const connect = async () => {
    const k = key.trim();
    if (!k) return;
    setBusy(true);
    setMsg({ tone: "info", text: "확인하는 중이에요…" });
    const r = await checkKey(k, model);
    setBusy(false);
    if (r === "ok") {
      saveTutorSettings({ apiKey: k, model });
      setKey("");
      setEditing(false);
      setMsg({ tone: "good", text: "연결됐어요! 레슨 화면의 \"튜터에게 묻기\"로 물어볼 수 있어요." });
    } else setMsg({ tone: "bad", text: RESULT_TEXT[r] });
  };

  const recheck = async () => {
    if (!settings) return;
    setBusy(true);
    const r = await checkKey(settings.apiKey, settings.model);
    setBusy(false);
    setMsg(r === "ok" ? { tone: "good", text: "잘 연결되어 있어요." } : { tone: "bad", text: RESULT_TEXT[r] });
  };

  return (
    <section id="tutor" className="scroll-mt-20 rounded-card border border-line bg-surface p-4 shadow-card sm:p-5">
      <h2 className="text-base font-bold text-ink">AI 튜터 설정 <span className="text-sm font-medium text-ink-faint">· 부모님용</span></h2>
      <div className="mt-2 space-y-1 text-sm text-ink-soft">
        <p>
          아이가 준비된 설명으로 풀리지 않는 질문을 Claude에게 묻는 기능이에요. Anthropic API 키가 필요해요(
          <a href="https://platform.claude.com/" target="_blank" rel="noreferrer" className="text-brand-deep underline">
            platform.claude.com
          </a>
          에서 발급).
        </p>
        <ul className="list-disc space-y-0.5 pl-5 text-xs">
          <li>키는 <b>이 컴퓨터의 이 브라우저에만</b> 저장되고, 브라우저가 Anthropic에 바로 물어요. 사이트나 GitHub에는 올라가지 않아요.</li>
          <li>같은 컴퓨터의 모든 아이 프로필이 함께 써요. 다른 컴퓨터에서는 다시 넣어야 해요.</li>
          <li>질문할 때마다 키 주인 계정에 요금이 나가요. 콘솔에서 <b>월 사용 한도</b>를 걸어 두시길 권해요.</li>
          <li>아이들이 함께 쓰는 컴퓨터라면, 결제 한도가 낮은 전용 키를 만들어 쓰는 게 안전해요.</li>
        </ul>
      </div>

      {settings && !editing && (
        <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl bg-good-soft px-3 py-2.5 text-sm">
          <span className="font-semibold text-good-deep">● 연결됨</span>
          <span className="text-ink">
            키 <code className="rounded bg-surface px-1">{maskKey(settings.apiKey)}</code> · {TUTOR_MODELS.find((m) => m.id === settings.model)?.label}
          </span>
        </div>
      )}

      <fieldset className="mt-4">
        <legend className="mb-1.5 text-sm font-semibold text-ink">모델</legend>
        <div className="flex flex-col gap-1.5">
          {TUTOR_MODELS.map((m) => (
            <label key={m.id} className="flex min-h-11 cursor-pointer items-center gap-2 text-sm">
              <input
                type="radio"
                name="tutor-model"
                value={m.id}
                checked={(showForm ? model : settings!.model) === m.id}
                onChange={() => {
                  setModel(m.id);
                  if (settings && !editing) {
                    saveTutorSettings({ ...settings, model: m.id });
                    setMsg({ tone: "good", text: `${m.label}로 바꿨어요.` });
                  }
                }}
                className="accent-[var(--color-brand)]"
              />
              <span className="font-medium text-ink">{m.label}</span>
              <span className="text-xs text-ink-faint">{m.note}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {showForm ? (
        <form
          className="mt-4 flex flex-col gap-2 sm:flex-row"
          onSubmit={(e) => {
            e.preventDefault();
            connect();
          }}
        >
          <label className="flex-1">
            <span className="sr-only">Anthropic API 키</span>
            <input
              type="password"
              autoComplete="off"
              spellCheck={false}
              value={key}
              onChange={(e) => setKey(e.target.value)}
              placeholder="sk-ant-..."
              className="h-11 w-full rounded-xl border border-line bg-surface px-3 font-mono text-sm text-ink outline-none focus:border-brand"
            />
          </label>
          <button type="submit" disabled={busy || !key.trim()} className="flex h-11 items-center rounded-xl bg-brand px-4 text-sm font-semibold text-surface hover:bg-brand-deep disabled:opacity-40">
            연결 확인 후 저장
          </button>
          {editing && (
            <button type="button" className={btn} onClick={() => setEditing(false)}>
              취소
            </button>
          )}
        </form>
      ) : (
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" className={btn} onClick={recheck} disabled={busy}>
            연결 확인
          </button>
          <button type="button" className={btn} onClick={() => setEditing(true)}>
            키 바꾸기
          </button>
          <button
            type="button"
            className={`${btn} text-bad`}
            onClick={() => {
              saveTutorSettings(null);
              setMsg({ tone: "info", text: "이 컴퓨터에서 키를 지웠어요." });
            }}
          >
            키 지우기
          </button>
        </div>
      )}

      {msg && (
        <p
          role="status"
          className={`mt-3 text-sm ${msg.tone === "good" ? "text-good-deep" : msg.tone === "bad" ? "text-bad" : "text-ink-soft"}`}
        >
          {msg.text}
        </p>
      )}
    </section>
  );
}
