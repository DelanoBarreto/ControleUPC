import { describe, expect, it } from "vitest";
import { descreverDiferencas, rascunhosIguais } from "./conflito";
import type { RascunhoRol, Responsavel } from "./modelo01-rascunho";

const pessoa = (id: string, nome: string, extra: Partial<Responsavel> = {}): Responsavel => ({
  id, nome, funcao: "Dirigente máximo", inicio: "2026-01-01", fim: "2026-12-31", ato: "", origem: "manual", ...extra
});
const rascunho = (responsaveis: Responsavel[], revisado = false): RascunhoRol => ({ responsaveis, revisado });

describe("conflito de rascunho", () => {
  it("considera iguais rascunhos com o mesmo conteúdo, mesmo em outra ordem", () => {
    const a = rascunho([pessoa("1", "Ana"), pessoa("2", "Bia")]);
    const b = rascunho([pessoa("2", "Bia"), pessoa("1", "Ana")]);
    expect(rascunhosIguais(a, b)).toBe(true);
  });

  it("detecta diferença de dado, de quantidade e de revisão", () => {
    const base = rascunho([pessoa("1", "Ana")]);
    expect(rascunhosIguais(base, rascunho([pessoa("1", "Ana", { ato: "Portaria 1" })]))).toBe(false);
    expect(rascunhosIguais(base, rascunho([]))).toBe(false);
    expect(rascunhosIguais(base, rascunho([pessoa("1", "Ana")], true))).toBe(false);
  });

  it("descreve em palavras o que a outra pessoa mudou", () => {
    const minha = rascunho([pessoa("1", "Ana"), pessoa("2", "Bia")]);
    const atual = rascunho([pessoa("1", "Ana", { fim: "2026-06-30" }), pessoa("3", "Caio")], true);
    const frases = descreverDiferencas(atual, minha).join(" ");
    expect(frases).toContain("que você não tem: Caio");
    expect(frases).toContain("não na versão atual: Bia");
    expect(frases).toContain("Dados diferentes em: Ana");
    expect(frases).toContain("marcada como revisada");
  });
});
