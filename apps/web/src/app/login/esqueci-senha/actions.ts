"use server";

import { z } from "zod";
import { recuperacaoSenhaAtiva } from "@/lib/auth/recuperacao-senha";
import { createSupabaseSessionClient } from "@/lib/supabase/server";

const MENSAGEM_ENVIADA = "Se este e-mail tiver acesso, enviamos o link para criar uma nova senha.";

export async function solicitarRecuperacao(email: string) {
  const dados = z.object({ email: z.email().max(254) }).safeParse({ email: email.trim().toLowerCase() });
  if (!dados.success) return { erro: "Informe um e-mail válido, como nome@prefeitura.gov.br." };
  if (!recuperacaoSenhaAtiva(process.env)) {
    return { erro: "A recuperação por e-mail ainda não está ativa. Peça uma nova senha ao administrador do sistema." };
  }
  try {
    const cliente = await createSupabaseSessionClient();
    await cliente.auth.resetPasswordForEmail(dados.data.email);
  } catch {
    return { erro: "O serviço de acesso está indisponível. Tente novamente mais tarde." };
  }
  // Mesma resposta para e-mail existente ou não, para não revelar quem tem conta.
  return { ok: MENSAGEM_ENVIADA };
}
