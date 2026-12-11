import { describe, expect, it } from "vitest";
import { detectarCompetencia, detectarLayout } from "@controle-upc/shared";

describe("detectarLayout", () => {
  it.each([
    ["GE202601.BAS", "101"],
    ["or202601.bas", "103"],
    ["UO202601.BAS", "104"],
    ["UG202601.BAS", "108"],
    ["OD202601.BAS", "109"],
    ["CL202601.LCO", "503"],
    ["MC202601.LCO", "504"],
    ["AG202601.CPF", "951"],
    ["DS202601.CPF", "952"],
    ["RA202601.CPF", "953"],
    ["pasta/UG202601.BAS", "108"]
  ])("reconhece %s como layout %s", (nome, layout) => {
    expect(detectarLayout(nome)).toBe(layout);
  });

  it.each(["relatorio.pdf", "UG2026.BAS", "XUG202601.BAS1", "UG202601.TXT"])("não reconhece %s", (nome) => {
    expect(detectarLayout(nome)).toBeNull();
  });
});

describe("detectarCompetencia", () => {
  it("extrai a competência AAAAMM do nome", () => {
    expect(detectarCompetencia("UG202601.BAS")).toBe("202601");
  });

  it("devolve nulo sem competência", () => {
    expect(detectarCompetencia("lista.csv")).toBeNull();
    expect(detectarCompetencia("arquivo20260123456.csv")).toBeNull();
  });
});
