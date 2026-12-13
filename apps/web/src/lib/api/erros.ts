/** Registra a causa de uma falha no servidor, sem devolvê-la ao navegador. */
export function logarErro(contexto: string, erro: unknown) {
  const detalhe = erro && typeof erro === "object" && "message" in erro ? (erro as { message: unknown }).message : erro;
  console.error(`[api] ${contexto}:`, typeof detalhe === "string" ? detalhe : "erro sem mensagem");
}

export const MENSAGEM_ERRO_GENERICA = "Não foi possível concluir a operação. Tente novamente.";
