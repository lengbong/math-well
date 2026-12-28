"use client";
import { Pago } from "@/story/Pago";
import { AccountPanel, Privacy } from "./AccountPanel";

/** 로그인하지 않은 사람이 어느 주소로 오든 보는 화면. 로그인(또는 가입)하면 그 주소의 화면이 열린다 */
export function LoginScreen() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center px-4 pt-10 pb-16 sm:pt-16" data-login-screen>
      <Pago size={88} mood="happy" pose="cheer" />
      <h1 className="mt-3 text-center text-2xl font-bold tracking-tight text-ink sm:text-3xl">로그인하고 시작해요</h1>
      <p className="mt-2 max-w-md text-center text-ink-soft">
        수학우물은 로그인한 뒤에 쓸 수 있어요. 계정은 부모님이 하나만 만들면 되고, 아이들은 그 아래에 이름을 등록해요.
      </p>
      <section aria-label="로그인 또는 가입" className="mt-8 w-full max-w-md rounded-card border border-line bg-surface p-5 shadow-card sm:p-6">
        <AccountPanel compact />
      </section>
      <div className="mt-2 w-full max-w-md px-1">
        <Privacy />
      </div>
    </main>
  );
}
