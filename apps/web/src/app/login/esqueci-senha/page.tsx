import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { EsqueciSenhaForm } from "./EsqueciSenhaForm";

export default function EsqueciSenhaPage() {
  return (
    <main className="min-h-screen bg-[#f3f6fb] px-4 py-8 text-[var(--text-primary)] sm:px-6">
      <div className="mx-auto w-full max-w-md space-y-6 py-5">
        <Link
          className="inline-flex items-center gap-2 text-sm text-[var(--azul-institucional)] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--azul-institucional)]"
          href="/login"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Voltar ao login
        </Link>

        <div className="w-full rounded-2xl border border-[#e2e7ef] bg-white p-6 shadow-[0_20px_60px_rgba(31,35,41,0.08)] sm:p-9">
          <div className="mb-7 space-y-2">
            <h1 className="text-2xl font-semibold tracking-tight">Esqueci a senha</h1>
            <p className="text-sm leading-6 text-[#6b7280]">
              Informe o e-mail do seu convite. Enviaremos um link para criar uma nova senha.
            </p>
          </div>
          <EsqueciSenhaForm />
        </div>
      </div>
    </main>
  );
}
