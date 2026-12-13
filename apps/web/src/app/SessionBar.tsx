"use client";

import { useState } from "react";
import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { encerrarSessao } from "./login/actions";

type Props = {
  email: string;
};

export function SessionBar({ email }: Props) {
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [error, setError] = useState("");

  async function sair() {
    setIsSigningOut(true);
    setError("");

    try {
      const { ok } = await encerrarSessao();
      if (!ok) {
        setError("Não foi possível encerrar a sessão. Tente novamente.");
        return;
      }

      router.replace("/login");
      router.refresh();
    } catch {
      setError("O serviço de acesso está indisponível. Tente novamente mais tarde.");
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <div className="flex min-h-11 items-center justify-end gap-3 border-b border-[#e2e7ef] bg-white px-4 sm:px-8">
      <span className="hidden max-w-[min(48vw,420px)] truncate text-xs text-[#667085] sm:inline" title={email}>
        {email}
      </span>
      {error ? <span aria-live="polite" className="text-xs text-[#b42318]">{error}</span> : null}
      <button
        className="inline-flex min-h-8 items-center gap-2 rounded-md px-2.5 text-xs font-semibold text-[#475467] transition hover:bg-[#f2f4f7] hover:text-[#1f2329] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1e4e8c] disabled:opacity-60"
        disabled={isSigningOut}
        onClick={() => void sair()}
        type="button"
      >
        <LogOut aria-hidden="true" className="size-3.5" />
        {isSigningOut ? "Saindo..." : "Sair"}
      </button>
    </div>
  );
}
