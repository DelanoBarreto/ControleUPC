"use server";

import { z } from "zod";
import { resolverSenha } from "@/lib/auth/login-teste";
import { createSupabaseSessionClient } from "@/lib/supabase/server";

const credenciais = z.object({
  email: z.email().max(254),
  password: z.string().max(256)
});

export async function entrar(email: string, password: string) {
  const dados = credenciais.safeParse({ email, password });
  if (!dados.success) return { erro: "Confira o e-mail e a senha." };
  const senha = resolverSenha(dados.data.email, dados.data.password, process.env);
  if (!senha) return { erro: "Confira o e-mail e a senha." };
  try {
    const cliente = await createSupabaseSessionClient();
    const { error } = await cliente.auth.signInWithPassword({ email: dados.data.email, password: senha });
    return error ? { erro: "Não foi possível entrar. Confira o e-mail e a senha." } : {};
  } catch {
    return { erro: "O serviço de acesso está indisponível. Tente novamente mais tarde." };
  }
}

export async function encerrarSessao() {
  const cliente = await createSupabaseSessionClient();
  const { error } = await cliente.auth.signOut({ scope: "local" });
  return { ok: !error };
}
