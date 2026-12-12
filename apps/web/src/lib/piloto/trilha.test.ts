import { describe, expect, it } from "vitest";
import { montarTrilha } from "./trilha";

const base = { conta: "c1", contaNome: "Escritório Modelo", municipio: "m1", municipioNome: "Fortaleza", exercicio: "2026", upc: "u1", upcRotulo: "101 - Secretaria" };

describe("montarTrilha", () => {
  it("sem conta escolhida mostra só o início, sem link", () => {
    expect(montarTrilha({})).toEqual([{ rotulo: "Contas" }]);
  });

  it("na carteira de municípios o último passo é a conta e não tem link", () => {
    expect(montarTrilha({ conta: "c1", contaNome: "Escritório Modelo" })).toEqual([
      { rotulo: "Contas", query: {} },
      { rotulo: "Escritório Modelo" }
    ]);
  });

  it("no Modelo 01 cada passo anterior leva ao filtro correspondente", () => {
    const trilha = montarTrilha({ ...base, modelo: "01" });
    expect(trilha.map((p) => p.rotulo)).toEqual(["Contas", "Escritório Modelo", "Fortaleza", "2026", "101 - Secretaria", "Modelo 01"]);
    expect(trilha[2].query).toEqual({ conta: "c1", municipio: "m1" });
    expect(trilha[4].query).toEqual({ conta: "c1", municipio: "m1", exercicio: "2026", upc: "u1" });
    expect(trilha[5].query).toBeUndefined();
  });

  it("no Dossiê o último passo é a UPC", () => {
    const trilha = montarTrilha(base);
    expect(trilha.at(-1)).toEqual({ rotulo: "101 - Secretaria" });
  });
});
