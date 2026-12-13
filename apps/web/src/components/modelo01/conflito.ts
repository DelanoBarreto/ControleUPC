import type { RascunhoRol, Responsavel } from "./modelo01-rascunho";

const campos = (pessoa: Responsavel) =>
  [pessoa.nome, pessoa.funcao, pessoa.inicio, pessoa.fim, pessoa.ato].join("|");

/** Verdadeiro quando os dois rascunhos têm exatamente o mesmo conteúdo (a ordem da lista não importa). */
export function rascunhosIguais(a: RascunhoRol, b: RascunhoRol) {
  if (a.revisado !== b.revisado || a.responsaveis.length !== b.responsaveis.length) return false;
  const deB = new Map(b.responsaveis.map((pessoa) => [pessoa.id, campos(pessoa)]));
  return a.responsaveis.every((pessoa) => deB.get(pessoa.id) === campos(pessoa));
}

const lista = (nomes: string[]) =>
  nomes.length > 3 ? `${nomes.slice(0, 3).join(", ")} e mais ${nomes.length - 3}` : nomes.join(", ");

/** Frases curtas que dizem o que a outra pessoa mudou em relação ao que o editor estava vendo. */
export function descreverDiferencas(atual: RascunhoRol, minha: RascunhoRol) {
  const meus = new Map(minha.responsaveis.map((pessoa) => [pessoa.id, pessoa]));
  const dela = new Map(atual.responsaveis.map((pessoa) => [pessoa.id, pessoa]));
  const novos = atual.responsaveis.filter((pessoa) => !meus.has(pessoa.id)).map((pessoa) => pessoa.nome);
  const ausentes = minha.responsaveis.filter((pessoa) => !dela.has(pessoa.id)).map((pessoa) => pessoa.nome);
  const alterados = atual.responsaveis
    .filter((pessoa) => meus.has(pessoa.id) && campos(meus.get(pessoa.id)!) !== campos(pessoa))
    .map((pessoa) => pessoa.nome);
  const frases: string[] = [];
  if (novos.length) frases.push(`Na versão atual há responsáveis que você não tem: ${lista(novos)}.`);
  if (ausentes.length) frases.push(`Estes estão na sua edição, mas não na versão atual: ${lista(ausentes)}.`);
  if (alterados.length) frases.push(`Dados diferentes em: ${lista(alterados)}.`);
  if (atual.revisado !== minha.revisado) {
    frases.push(atual.revisado ? "A versão atual está marcada como revisada." : "A versão atual não está marcada como revisada.");
  }
  return frases;
}
