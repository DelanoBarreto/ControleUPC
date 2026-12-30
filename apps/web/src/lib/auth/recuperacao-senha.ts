type Ambiente = Record<string, string | undefined>;

/** Fica desligada até o Supabase ter envio de e-mail configurado e RECUPERACAO_SENHA=ligada no Worker. */
export function recuperacaoSenhaAtiva(env: Ambiente): boolean {
  return env.RECUPERACAO_SENHA?.trim().toLowerCase() === "ligada";
}
