import { describe, expect, it } from "vitest";
import { rascunhoPilotoSchema } from "./rol";

const pessoa = (extra: Record<string, unknown> = {}) => ({
  id: "a1",
  nome: "Maria Souza",
  funcao: "Dirigente máximo",
  inicio: "2026-01-01",
  fim: "2026-12-31",
  ato: "Portaria 10/2026",
  origem: "manual",
  ...extra
});

describe("rascunhoPilotoSchema", () => {
  it("aceita um rol válido", () => {
    expect(rascunhoPilotoSchema.safeParse({ responsaveis: [pessoa()], revisado: true }).success).toBe(true);
  });

  it("aceita rascunho vazio quando não está conferido", () => {
    expect(rascunhoPilotoSchema.safeParse({ responsaveis: [], revisado: false }).success).toBe(true);
  });

  it("recusa conferido sem responsáveis", () => {
    expect(rascunhoPilotoSchema.safeParse({ responsaveis: [], revisado: true }).success).toBe(false);
  });

  it("recusa início depois do fim", () => {
    const dados = { responsaveis: [pessoa({ inicio: "2026-12-31", fim: "2026-01-01" })], revisado: false };
    expect(rascunhoPilotoSchema.safeParse(dados).success).toBe(false);
  });

  it("recusa identificadores repetidos", () => {
    const dados = { responsaveis: [pessoa(), pessoa({ nome: "João" })], revisado: false };
    expect(rascunhoPilotoSchema.safeParse(dados).success).toBe(false);
  });

  it("recusa função desconhecida e origem diferente de manual", () => {
    expect(rascunhoPilotoSchema.safeParse({ responsaveis: [pessoa({ funcao: "Outra" })], revisado: false }).success).toBe(false);
    expect(rascunhoPilotoSchema.safeParse({ responsaveis: [pessoa({ origem: "sim" })], revisado: false }).success).toBe(false);
  });

  it("recusa mais de 100 responsáveis", () => {
    const lista = Array.from({ length: 101 }, (_, i) => pessoa({ id: `p${i}` }));
    expect(rascunhoPilotoSchema.safeParse({ responsaveis: lista, revisado: false }).success).toBe(false);
  });
});

describe("ehConflito", () => {
  it("reconhece o resultado de conflito e ignora os demais", async () => {
    const { ehConflito } = await import("./rol");
    const atual = { responsaveis: [], revisado: false };
    expect(ehConflito({ conflito: { rascunho: atual, versao: "v" } })).toBe(true);
    expect(ehConflito({ versao: "v" })).toBe(false);
    expect(ehConflito({ erro: "x" })).toBe(false);
  });
});
