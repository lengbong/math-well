"use client";
/**
 * 계정: 로그인해야 앱을 쓸 수 있고, 로그인하면 아이들의 기록을 다른 기기와 맞춘다.
 * 로그인 화면(LoginScreen), 내 기록 화면, "누가 공부하나요?" 화면이 함께 쓴다.
 * 계정은 부모님(보호자)이 만든다 — 아이 프로필은 그 아래에 묶인다.
 */
import { useEffect, useId, useState, type FormEvent } from "react";
import { MAX_PROFILES } from "@/lib/progress/profiles";
import { AuthError, PASSWORD_MIN, sendPasswordReset, setPassword, signIn, signOut, signUp, useSession } from "@/lib/sync/auth";
import { eraseRemote, syncNow, useSyncStatus } from "@/lib/sync/sync";
import { useAccountNotice } from "./AccountBridge";

type Mode = "in" | "up" | "reset";
type Msg = { tone: "good" | "bad"; text: string } | null;

const btn = "flex h-11 items-center justify-center rounded-xl border px-4 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-brand disabled:opacity-50";
const primary = `${btn} border-brand bg-brand text-surface hover:bg-brand-deep`;
const plain = `${btn} border-line bg-surface text-ink hover:bg-sunken`;
const field = "h-11 w-full rounded-xl border border-line bg-surface px-3 text-base text-ink placeholder:text-ink-faint focus-visible:outline-2 focus-visible:outline-brand";

export function AccountPanel({ compact = false }: { compact?: boolean }) {
  const session = useSession();
  const notice = useAccountNotice((s) => s.notice);
  return (
    <div className="flex flex-col gap-3">
      {!compact && (
        <p className="text-sm leading-relaxed text-ink-soft">
          아이들의 기록은 서버에도 저장돼서, 다른 휴대폰이나 컴퓨터에서 같은 계정으로 로그인하면 이어서 할 수 있어요. 로그아웃하면 다시 로그인할 때까지 수학우물을 쓸 수 없어요.
        </p>
      )}
      {notice === "recovery" && session ? <NewPassword /> : session ? <SignedIn email={session.email} /> : <SignedOut />}
      {!compact && <Privacy />}
    </div>
  );
}

/* ───────── 로그인 전 ───────── */

function SignedOut() {
  const [mode, setMode] = useState<Mode>("in");
  const [email, setEmail] = useState("");
  const [password, setPw] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<Msg>(null);
  const id = useId();
  const notice = useAccountNotice((s) => s.notice);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setMsg(null);
    if (mode !== "reset" && password.length < PASSWORD_MIN) {
      setMsg({ tone: "bad", text: `비밀번호는 ${PASSWORD_MIN}자 이상이어야 해요.` });
      return;
    }
    setBusy(true);
    try {
      if (mode === "in") await signIn(email, password);
      else if (mode === "up") {
        if ((await signUp(email, password)) === "confirm") {
          setMsg({ tone: "good", text: "확인 메일을 보냈어요. 메일의 링크를 누른 다음, 여기서 로그인해 주세요. 메일이 안 보이면 스팸함도 확인해 주세요." });
          setMode("in");
          setPw("");
        }
      } else {
        await sendPasswordReset(email);
        setMsg({ tone: "good", text: "비밀번호를 다시 정하는 메일을 보냈어요. 메일의 링크를 눌러 주세요." });
      }
    } catch (err) {
      setMsg({ tone: "bad", text: err instanceof AuthError ? err.message : "잘 안 됐어요. 잠시 뒤에 다시 해 주세요." });
    } finally {
      setBusy(false);
    }
  };

  const tab = (m: Mode, label: string) => (
    <button
      type="button"
      role="tab"
      aria-selected={mode === m}
      onClick={() => {
        setMode(m);
        setMsg(null);
      }}
      className={`flex h-11 flex-1 items-center justify-center rounded-lg px-3 text-sm font-semibold ${
        mode === m ? "bg-surface text-brand-deep shadow-card" : "text-ink-soft hover:text-ink"
      }`}
    >
      {label}
    </button>
  );

  return (
    <form onSubmit={submit} className="flex max-w-md flex-col gap-3" data-account-form>
      {notice === "expired" && (
        <p role="status" className="rounded-xl bg-sunken px-3 py-2 text-sm text-ink">
          로그인이 풀렸어요. 다시 로그인하면 이어서 맞춰요. 이 기기의 기록은 그대로 있어요.
        </p>
      )}
      {mode !== "reset" && (
        <div role="tablist" aria-label="로그인 또는 가입" className="flex gap-1 rounded-xl bg-sunken p-1">
          {tab("in", "로그인")}
          {tab("up", "처음이에요(가입)")}
        </div>
      )}
      {mode === "reset" && <p className="text-sm text-ink-soft">가입한 이메일을 적으면 비밀번호를 다시 정하는 메일을 보내 드려요.</p>}
      <label htmlFor={`${id}-e`} className="text-sm font-medium text-ink">
        이메일
        <input
          id={`${id}-e`}
          type="email"
          name="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={`${field} mt-1`}
          placeholder="parent@example.com"
        />
      </label>
      {mode !== "reset" && (
        <label htmlFor={`${id}-p`} className="text-sm font-medium text-ink">
          비밀번호 <span className="font-normal text-ink-soft">({PASSWORD_MIN}자 이상)</span>
          <input
            id={`${id}-p`}
            type="password"
            name="password"
            autoComplete={mode === "up" ? "new-password" : "current-password"}
            required
            value={password}
            onChange={(e) => setPw(e.target.value)}
            className={`${field} mt-1`}
          />
        </label>
      )}
      {msg && (
        <p role={msg.tone === "bad" ? "alert" : "status"} className={`text-sm ${msg.tone === "bad" ? "text-bad" : "text-good-deep"}`}>
          {msg.text}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <button type="submit" disabled={busy} className={primary}>
          {busy ? "잠시만요…" : mode === "in" ? "로그인" : mode === "up" ? "가입하기" : "메일 보내기"}
        </button>
        {mode === "reset" ? (
          <button type="button" onClick={() => setMode("in")} className={plain}>
            돌아가기
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              setMode("reset");
              setMsg(null);
            }}
            className="flex min-h-11 items-center rounded-full px-2 text-sm text-ink-soft hover:underline"
          >
            비밀번호를 잊었어요
          </button>
        )}
      </div>
      {mode === "up" && <p className="text-xs leading-relaxed text-ink-soft">만 14세 미만 어린이는 직접 가입하지 말고 부모님께 부탁해 주세요.</p>}
    </form>
  );
}

/* ───────── 로그인 뒤 ───────── */

const ago = (at: number, now: number) => {
  const min = Math.floor((now - at) / 60000);
  if (min < 1) return "방금";
  if (min < 60) return `${min}분 전`;
  if (min < 60 * 24) return `${Math.floor(min / 60)}시간 전`;
  return `${Math.floor(min / 60 / 24)}일 전`;
};

function SignedIn({ email }: { email: string }) {
  const status = useSyncStatus();
  const [now, setNow] = useState(() => Date.now());
  const [confirmErase, setConfirmErase] = useState(false);
  const [msg, setMsg] = useState<Msg>(null);
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(t);
  }, []);

  const line =
    status.state === "syncing"
      ? "맞추는 중이에요…"
      : status.state === "offline"
        ? "인터넷에 연결되면 다시 맞출게요. 이 기기의 기록은 그대로 있어요."
        : status.state === "error"
          ? "지금은 맞추지 못했어요. 잠시 뒤에 다시 해 볼게요."
          : status.state === "ok"
            ? `${ago(status.at, Math.max(now, status.at))}에 맞췄어요.`
            : "곧 맞출게요.";

  return (
    <div className="flex flex-col gap-3" data-account-in>
      <p className="text-sm text-ink">
        <b className="font-semibold break-all">{email}</b> 계정으로 로그인했어요.
      </p>
      {status.state === "foreign" ? (
        <div className="rounded-xl border border-gold bg-gold-soft p-4 text-sm" role="alertdialog" aria-labelledby="foreign-h">
          <p id="foreign-h" className="font-semibold text-ink">이 기기의 기록은 다른 계정과 맞춰 온 것이에요</p>
          <p className="mt-1 text-ink-soft">합치면 이 기기의 아이들이 지금 계정에도 올라가요. 다른 가족의 계정이라면 로그아웃해 주세요.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => void syncNow(true)} className={primary}>
              이 계정에 합치기
            </button>
            <button type="button" onClick={() => void signOut()} className={plain}>
              로그아웃
            </button>
          </div>
        </div>
      ) : (
        <p className="text-sm text-ink-soft" role="status" data-sync-state={status.state}>
          {line}
          {status.skipped > 0 && ` 아이는 ${MAX_PROFILES}명까지라, 서버에 있는 ${status.skipped}명은 이 기기에 가져오지 못했어요.`}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => void syncNow()} disabled={status.state === "syncing" || status.state === "foreign"} className={plain}>
          지금 맞추기
        </button>
        <button type="button" onClick={() => void signOut()} className={plain}>
          로그아웃
        </button>
        <button
          type="button"
          onClick={() => {
            setConfirmErase(true);
            setMsg(null);
          }}
          className={`${btn} ml-auto border-line bg-surface text-bad hover:bg-bad-soft`}
        >
          서버 기록 지우기
        </button>
      </div>
      {confirmErase && (
        <div className="rounded-xl border border-bad bg-bad-soft p-4 text-sm" role="alertdialog" aria-labelledby="erase-h">
          <p id="erase-h" className="font-semibold text-ink">서버에 올린 기록을 모두 지우고 로그아웃할까요?</p>
          <p className="mt-1 text-ink-soft">이 기기의 기록은 그대로 남아요. 다른 기기에서도 로그아웃해 주세요 — 로그인해 둔 기기가 있으면 그 기기의 기록이 다시 올라가요.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={async () => {
                try {
                  await eraseRemote();
                  await signOut();
                } catch {
                  setMsg({ tone: "bad", text: "지우지 못했어요. 인터넷 연결을 확인하고 다시 해 주세요." });
                }
                setConfirmErase(false);
              }}
              className={`${btn} border-bad bg-bad text-surface`}
            >
              지우고 로그아웃
            </button>
            <button type="button" autoFocus onClick={() => setConfirmErase(false)} className={plain}>
              그만두기
            </button>
          </div>
        </div>
      )}
      {msg && (
        <p role="alert" className="text-sm text-bad">
          {msg.text}
        </p>
      )}
    </div>
  );
}

/** 비밀번호 재설정 메일의 링크로 돌아왔을 때 */
function NewPassword() {
  const [password, setPw] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<Msg>(null);
  const id = useId();
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (password.length < PASSWORD_MIN) {
      setMsg({ tone: "bad", text: `비밀번호는 ${PASSWORD_MIN}자 이상이어야 해요.` });
      return;
    }
    setBusy(true);
    try {
      await setPassword(password);
      useAccountNotice.setState({ notice: null });
    } catch (err) {
      setMsg({ tone: "bad", text: err instanceof AuthError ? err.message : "잘 안 됐어요. 잠시 뒤에 다시 해 주세요." });
    } finally {
      setBusy(false);
    }
  };
  return (
    <form onSubmit={submit} className="flex max-w-md flex-col gap-3">
      <label htmlFor={id} className="text-sm font-medium text-ink">
        새 비밀번호 <span className="font-normal text-ink-soft">({PASSWORD_MIN}자 이상)</span>
        <input id={id} type="password" autoComplete="new-password" required value={password} onChange={(e) => setPw(e.target.value)} className={`${field} mt-1`} />
      </label>
      {msg && (
        <p role="alert" className="text-sm text-bad">
          {msg.text}
        </p>
      )}
      <div className="flex gap-2">
        <button type="submit" disabled={busy} className={primary}>
          {busy ? "잠시만요…" : "비밀번호 바꾸기"}
        </button>
        <button type="button" onClick={() => useAccountNotice.setState({ notice: null })} className={plain}>
          나중에
        </button>
      </div>
    </form>
  );
}

export function Privacy() {
  return (
    <details className="text-sm text-ink-soft">
      <summary className="cursor-pointer py-3 font-medium text-ink">서버에 무엇이 저장되나요?</summary>
      <ul className="mt-1 list-disc space-y-1 pl-5">
        <li>
          <b className="text-ink">저장하는 것</b>: 로그인 이메일, 아이의 이름(별명)·학년·색, 학습 기록(익힌 개념, 문제 풀이, 점수, 공부한 날).
        </li>
        <li>
          <b className="text-ink">저장하지 않는 것</b>: AI 튜터 키와 대화, 소리·화면 설정. 이것들은 이 기기에만 있어요.
        </li>
        <li>기록은 다른 기기와 맞추는 데만 쓰고, 로그인한 본인만 읽고 쓸 수 있어요. 서버는 Supabase(해외)에 있어요.</li>
        <li>아이 이름은 실명 대신 별명을 써도 돼요.</li>
        <li>&ldquo;서버 기록 지우기&rdquo;를 누르면 올린 기록이 모두 지워져요. 계정(이메일)까지 지우려면 운영자에게 알려 주세요.</li>
      </ul>
    </details>
  );
}
