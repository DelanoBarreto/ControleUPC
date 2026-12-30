"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff, LoaderCircle } from "lucide-react";
import { validarLogin } from "@/lib/auth/validar-login";
import { entrar } from "./actions";

type Props = {
  redirectTo: string;
  senhaOpcional?: boolean;
  recuperacaoAtiva?: boolean;
};

export function LoginForm({ redirectTo, senhaOpcional = false, recuperacaoAtiva = false }: Props) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    const aviso = validarLogin(email, password, senhaOpcional);
    if (aviso) {
      setMessage(aviso);
      return;
    }
    setIsSubmitting(true);

    try {
      const { erro } = await entrar(email.trim().toLowerCase(), password);
      if (erro) {
        setMessage(erro);
        return;
      }

      router.replace(redirectTo);
      router.refresh();
    } catch {
      setMessage("O serviço de acesso está indisponível. Tente novamente mais tarde.");
    } finally {
      setIsSubmitting(false);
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

      <div className="space-y-2">
        <label className="block text-sm font-medium text-[#293241]" htmlFor="password">
          Senha{senhaOpcional ? " (opcional no ambiente de teste)" : ""}
        </label>
        <div className="relative">
          <input
            autoComplete="current-password"
            className="min-h-12 w-full rounded-lg border border-[#cfd7e3] bg-white pl-4 pr-12 text-sm outline-none transition placeholder:text-[#667085] focus:border-[var(--azul-institucional)] focus:ring-4 focus:ring-[var(--azul-institucional)]/10"
            id="password"
            name="password"
            onChange={(event) => setPassword(event.target.value)}
            type={mostrarSenha ? "text" : "password"}
            value={password}
          />
          <button
            aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
            aria-pressed={mostrarSenha}
            className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-r-lg text-[#667085] transition hover:text-[var(--azul-institucional)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--azul-institucional)]"
            onClick={() => setMostrarSenha((atual) => !atual)}
            type="button"
          >
            {mostrarSenha ? <EyeOff aria-hidden="true" className="size-4" /> : <Eye aria-hidden="true" className="size-4" />}
          </button>
        </div>
        {recuperacaoAtiva ? (
          <Link className="inline-block text-sm text-[var(--azul-institucional)] hover:underline" href="/login/esqueci-senha">
            Esqueci a senha
          </Link>
        ) : null}
      </div>

      {message ? (
        <p aria-live="polite" role="alert" className="rounded-lg border border-[#f2c9c5] bg-[#fbeae9] px-3 py-2.5 text-sm text-[#8f1d16]">
          {message}
        </p>
      ) : null}

      <button
        className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-[var(--azul-institucional)] px-4 text-sm font-semibold text-white transition hover:bg-[var(--azul-institucional-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--azul-institucional)] disabled:cursor-not-allowed disabled:opacity-60"
        disabled={isSubmitting}
        type="submit"
      >
        {isSubmitting ? <LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> : null}
        {isSubmitting ? "Entrando..." : "Entrar"}
        {!isSubmitting ? <ArrowRight aria-hidden="true" className="size-4" /> : null}
      </button>

      <p className="text-center text-xs leading-5 text-[var(--texto-ajuda)]">
        Ainda sem acesso? Solicite um convite ao administrador do sistema.
      </p>
    </form>
  );
}
