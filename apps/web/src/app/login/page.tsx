import { LockKeyhole, ShieldCheck } from "lucide-react";
import { safeRedirectPath } from "@/lib/auth/redirect";
import { loginTesteAtivo } from "@/lib/auth/login-teste";
import { recuperacaoSenhaAtiva } from "@/lib/auth/recuperacao-senha";
import { LoginForm } from "./LoginForm";

type LoginPageProps = {
  searchParams?: Promise<{ next?: string }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = searchParams ? await searchParams : undefined;
  const redirectTo = safeRedirectPath(params?.next);

  return (
    <main className="min-h-screen bg-[#f3f6fb] px-4 py-8 text-[var(--text-primary)] sm:px-6 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(420px,0.85fr)] lg:items-stretch lg:gap-10 lg:px-10 lg:py-10">
      <section className="mx-auto flex w-full max-w-xl flex-col justify-between py-5 lg:mx-0 lg:py-8">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-xl bg-[var(--azul-institucional)] text-white shadow-[0_8px_22px_rgba(30,78,140,0.2)]">
              <ShieldCheck className="size-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-bold tracking-tight text-[var(--text-primary)]">ContasGov360</p>
              <p className="text-xs text-[#6b7280]">Prestação de contas municipal</p>
            </div>
          </div>

          <div className="mt-16 max-w-lg space-y-5 lg:mt-24">
            <p className="inline-flex items-center gap-2 rounded-full border border-[#dbe5f1] bg-white px-3 py-1.5 text-xs font-semibold text-[var(--azul-institucional)]">
              <LockKeyhole className="size-3.5" aria-hidden="true" />
              Acesso restrito
            </p>
            <div className="space-y-3">
              <h1 className="text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
                Organize a prestação da sua UPC em um só lugar.
              </h1>
              <p className="max-w-md text-sm leading-6 text-[#596579] sm:text-base">
                Entre para acessar modelos da IN, documentos e pendências dos municípios autorizados para sua conta.
              </p>
            </div>
          </div>
        </div>

        <p className="mt-16 text-xs leading-5 text-[var(--texto-ajuda)]">
          O acesso é concedido pelo administrador do sistema. Se você ainda não tem uma conta, solicite um convite.
        </p>
      </section>

      <section className="mx-auto flex w-full max-w-xl items-center lg:mx-0 lg:max-w-none">
        <div className="w-full rounded-2xl border border-[#e2e7ef] bg-white p-6 shadow-[0_20px_60px_rgba(31,35,41,0.08)] sm:p-9">
          <div className="mb-7 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--azul-institucional)]">Área do usuário</p>
            <h2 className="text-2xl font-semibold tracking-tight">Entrar na plataforma</h2>
            <p className="text-sm leading-6 text-[#6b7280]">Use o e-mail associado ao seu convite.</p>
          </div>
          <LoginForm redirectTo={redirectTo} senhaOpcional={loginTesteAtivo(process.env)} recuperacaoAtiva={recuperacaoSenhaAtiva(process.env)} />
        </div>
      </section>
    </main>
  );
}
