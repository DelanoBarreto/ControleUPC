"use client";

import { FormEvent, useState } from "react";
import { LoaderCircle } from "lucide-react";
import { validarLogin } from "@/lib/auth/validar-login";
import { solicitarRecuperacao } from "./actions";

export function EsqueciSenhaForm() {
  const [email, setEmail] = useState("");
  const [erro, setErro] = useState("");
  const [ok, setOk] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErro("");
    setOk("");
    const aviso = validarLogin(email, "x", false);
    if (aviso) {
      setErro(aviso);
      return;
    }
    setEnviando(true);
    try {
      const resposta = await solicitarRecuperacao(email);
      if ("erro" in resposta && resposta.erro) setErro(resposta.erro);
      else if ("ok" in resposta && resposta.ok) setOk(resposta.ok);
    } catch {
      setErro("O serviço de acesso está indisponível. Tente novamente mais tarde.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form className="space-y-5" noValidate onSubmit={handleSubmit}>
      <div className="space-y-2">
        <label className="block text-sm font-medium text-[#293241]" htmlFor="email">
          E-mail
        </label>
        <input
          autoComplete="email"
          className="min-h-12 w-full rounded-lg border border-[#cfd7e3] bg-white px-4 text-sm outline-none transition placeholder:text-[#667085] focus:border-[var(--azul-institucional)] focus:ring-4 focus:ring-[var(--azul-institucional)]/10"
          id="email"
          name="email"
          onChange={(event) => setEmail(event.target.value)}
          placeholder="nome@prefeitura.gov.br"
          type="email"
          value={email}
        />
      </div>

      {erro ? (
        <p aria-live="polite" role="alert" className="rounded-lg border border-[#f2c9c5] bg-[#fbeae9] px-3 py-2.5 text-sm text-[#8f1d16]">
          {erro}
        </p>
      ) : null}
      {ok ? (
        <p aria-live="polite" role="status" className="rounded-lg border border-[#d5e3d8] bg-[#eef6f0] px-3 py-2.5 text-sm text-[#1f5130]">
          {ok}
        </p>
      ) : null}

      <button
        className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-[var(--azul-institucional)] px-4 text-sm font-semibold text-white transition hover:bg-[var(--azul-institucional-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--azul-institucional)] disabled:cursor-not-allowed disabled:opacity-60"
        disabled={enviando}
        type="submit"
      >
        {enviando ? <LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> : null}
        {enviando ? "Enviando..." : "Enviar link"}
      </button>
    </form>
  );
}
