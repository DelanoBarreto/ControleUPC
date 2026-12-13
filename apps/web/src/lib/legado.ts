// Telas e rotas do modelo antigo (acesso por município e chave administrativa). Ficam desligadas (404)
// no ambiente de testes até o modelo de contas substituí-las. Para religar: LEGADO_ATIVO=true.
const prefixos = ["/dashboard", "/importacoes", "/modelos", "/api/contextos", "/api/importacoes", "/api/modelos", "/api/anexos"];

export function rotaLegadaDesligada(pathname: string, ativo = process.env.LEGADO_ATIVO === "true") {
  if (ativo) return false;
  return prefixos.some((prefixo) => pathname === prefixo || pathname.startsWith(`${prefixo}/`));
}
