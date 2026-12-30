const FORMATO_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validarLogin(email: string, password: string, senhaOpcional: boolean) {
  const limpo = email.trim();
  if (!limpo) return "Informe o e-mail.";
  if (!FORMATO_EMAIL.test(limpo)) return "Informe um e-mail válido, como nome@prefeitura.gov.br.";
  if (!password && !senhaOpcional) return "Informe a senha.";
  return "";
}
