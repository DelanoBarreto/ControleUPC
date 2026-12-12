type Ambiente = Record<string, string | undefined>;

/** Só existe no ambiente de testes: os dois segredos precisam estar definidos no Worker. */
export function loginTesteAtivo(env: Ambiente): boolean {
  return Boolean(env.LOGIN_TESTE_EMAIL?.trim() && env.LOGIN_TESTE_SENHA);
}

/**
 * Devolve a senha a usar no login. Com a senha em branco, só o e-mail de teste configurado
 * entra com a senha interna; qualquer outro e-mail, ou ambiente sem os segredos, continua exigindo senha.
 */
export function resolverSenha(email: string, senha: string, env: Ambiente): string | null {
  if (senha) return senha;
  if (!loginTesteAtivo(env)) return null;
  return email.trim().toLowerCase() === env.LOGIN_TESTE_EMAIL!.trim().toLowerCase() ? env.LOGIN_TESTE_SENHA! : null;
}
